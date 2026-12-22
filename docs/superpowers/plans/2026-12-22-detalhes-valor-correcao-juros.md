# Detalhes do valor — Correção indexador e juros Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Separar o antigo **Valor correção** em **Correção indexador** e **Valor juros**, mantendo a soma, o total da parcela, o saldo e o desconto de antecipação.

**Architecture:** `Parcela.correcao` passa a ser só o indexador; `Parcela.juros` recebe os juros do contrato. `gerarParcelas` divide o combinado demo em 55/45. Modal e extrato leem os dois campos. A confirmação de lote continua sem linhas extras e soma `valor + correcao + juros` em **Valor das parcelas**. O desconto de lote usa a correção combinada (`correcao + juros`).

**Tech Stack:** React 19, TypeScript, Vite, CSS em `app/src`. Sem suíte de testes no projeto: helpers puros verificados com `npx tsx`; UI verificada com `npm run build` e fluxo no browser.

**Spec:** `docs/superpowers/specs/2026-12-22-detalhes-valor-correcao-juros-design.md`

## Global Constraints

- Escopo de código: só `app/src` (não alterar `src/` legado).
- `Parcela.correcao` = correção indexador; `Parcela.juros` = juros do contrato.
- Divisão demo: `correcao = arredondar(combinado * 0.55)`; `juros = arredondar(combinado − correcao)`.
- Sem correção (`comCorrecao === false`): os dois campos ficam `0`.
- Total da parcela: `valor + correcao + juros + multa − desconto`.
- Parcela 10 de `1320001/2026`: indexador **R$ 340,39** + juros **R$ 278,50** = **R$ 618,89**; total **R$ 1.633,19**.
- Desconto de antecipação: 50% sobre **indexador + juros** das parcelas antecipadas além da primeira.
- Modal, nesta ordem: Valor da parcela, Correção indexador, Valor juros, Valor multa, Valor desconto, Valor total.
- Extrato: colunas e totais **Correção indexador** e **Juros**.
- Confirmação de lote: sem linhas novas de correção ou juros.
- Commits só se o usuário pedir.

## File map

| File | Responsibility |
|------|----------------|
| Modify `app/src/data/beneficios.ts` | Dividir correção demo; helper `correcaoCombinada`; desconto de lote sobre combinado |
| Create `app/src/data/beneficios.check.ts` | Asserts da divisão, totais e desconto (rodar com `npx tsx`) |
| Modify `app/src/components/DetalhesValorModal.tsx` | Rótulo **Correção indexador**; juros logo abaixo |
| Modify `app/src/components/ExtratoBeneficio.tsx` | Colunas e totais de indexador e juros |
| Modify `app/src/components/ExtratoBeneficio.css` | Largura da tabela e do bloco de totais |
| Modify `app/src/components/ConfirmacaoLoteModal.tsx` | **Valor das parcelas** = `valor + correcao + juros` |

---

### Task 1: Divisão demo, helper e desconto de lote

**Files:**
- Create: `app/src/data/beneficios.check.ts`
- Modify: `app/src/data/beneficios.ts:52-123`

**Interfaces:**
- Consumes: `beneficios`, `valorTotalParcela`, `descontoAntecipacaoLote`, `resumoValoresLote`, `Parcela`
- Produces:
  - `dividirCorrecaoDemo(combinado: number): { correcao: number; juros: number }`
  - `correcaoCombinada(parcela: Parcela): number`
  - `gerarParcelas` grava `correcao` (indexador) e `juros` (contrato)
  - `descontoAntecipacaoLote` usa `correcaoCombinada`

- [ ] **Step 1: Write the failing check**

Create `app/src/data/beneficios.check.ts`:

```ts
import {
  beneficios,
  correcaoCombinada,
  descontoAntecipacaoLote,
  dividirCorrecaoDemo,
  resumoValoresLote,
  valorTotalParcela,
} from './beneficios'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

const split618 = dividirCorrecaoDemo(618.89)
assert(split618.correcao === 340.39, 'indexador 55% de 618.89')
assert(split618.juros === 278.5, 'juros = combinado − indexador')
assert(Math.round((split618.correcao + split618.juros) * 100) / 100 === 618.89, 'soma fecha 618.89')

const splitZero = dividirCorrecaoDemo(0)
assert(splitZero.correcao === 0 && splitZero.juros === 0, 'combinado 0')

const reembolso = beneficios.find((b) => b.contrato === '1320001/2026')
assert(reembolso, 'contrato reembolso')
const p10 = reembolso!.parcelas[9]
assert(p10.numero === 10, 'parcela 10')
assert(p10.correcao === 340.39, 'parcela 10 indexador')
assert(p10.juros === 278.5, 'parcela 10 juros')
assert(correcaoCombinada(p10) === 618.89, 'parcela 10 combinado')
assert(Math.round(valorTotalParcela(p10) * 100) / 100 === 1633.19, 'parcela 10 total')

const p11 = reembolso!.parcelas[10]
assert(correcaoCombinada(p11) === 606.52, 'parcela 11 combinado antigo')

const semCorrecao = beneficios.find((b) => b.contrato === '1320002/2026')
assert(semCorrecao, 'contrato sem correção')
assert(
  semCorrecao!.parcelas.every((p) => p.correcao === 0 && p.juros === 0),
  'sem correção: indexador e juros 0',
)

const desconto = descontoAntecipacaoLote([p10, p11])
assert(desconto === 303.26, '50% do combinado da parcela 11')

const resumo = resumoValoresLote([p10, p11])
assert(resumo.juros === Math.round((p10.juros + p11.juros) * 100) / 100, 'resumo juros')
assert(
  Math.round((resumo.valor + resumo.correcao + resumo.juros) * 100) / 100 ===
    Math.round((p10.valor + p11.valor + 618.89 + 606.52) * 100) / 100,
  'valor das parcelas inclui juros',
)

console.log('beneficios.check.ts ok')
```

- [ ] **Step 2: Run check to verify it fails**

Run from `app/`:

```bash
npx tsx src/data/beneficios.check.ts
```

Expected: FAIL (`dividirCorrecaoDemo` / `correcaoCombinada` is not exported, or parcela 10 still has `juros === 0`).

- [ ] **Step 3: Write minimal implementation**

In `app/src/data/beneficios.ts`, add after the `Parcela` interface:

```ts
const round2 = (valor: number) => Math.round(valor * 100) / 100

/** Demo: 55% indexador e 45% juros; juros fecha o combinado em centavos. */
export function dividirCorrecaoDemo(combinado: number): { correcao: number; juros: number } {
  const correcao = round2(combinado * 0.55)
  const juros = round2(combinado - correcao)
  return { correcao, juros }
}

export function correcaoCombinada(parcela: Parcela): number {
  return round2(parcela.correcao + parcela.juros)
}
```

Replace the `gerarParcelas` return block that sets `valor` / `correcao` / `juros`:

```ts
    const combinado = comCorrecao
      ? round2(Math.max(0, valorParcela * 0.72 - i * passoCorrecao))
      : 0
    const { correcao, juros } = dividirCorrecaoDemo(combinado)
    return {
      numero: i + 1,
      data: vencimento.toLocaleDateString('pt-BR'),
      situacao: pago ? 'Pago' : pendente,
      // Valor da parcela é fixo no contrato; a correção (e o valor a pagar) diminui ao longo das parcelas.
      valor: valorParcela,
      correcao,
      multa: 0,
      juros,
      desconto: 0,
      descontoEmFolha: emFolha,
      pagamento: pago
        ? new Date(ano, mes - 1 + i, 20 - (i % 5)).toLocaleDateString('pt-BR')
        : null,
      formaPagamento,
    }
```

Keep `valorTotalParcela` as:

```ts
export const valorTotalParcela = (parcela: Parcela) =>
  parcela.valor + parcela.correcao + parcela.multa + parcela.juros - parcela.desconto
```

In `descontoAntecipacaoLote`, replace the antecipadas sum:

```ts
  const correcaoAntecipadas = ordenadas.slice(1).reduce((s, p) => s + correcaoCombinada(p), 0)
```

Leave `resumoValoresLote` summing `p.correcao` and `p.juros` separately — after the split those fields are already the two components.

- [ ] **Step 4: Run check to verify it passes**

Run from `app/`:

```bash
npx tsx src/data/beneficios.check.ts
```

Expected: `beneficios.check.ts ok`

- [ ] **Step 5: Commit**

Skip unless the user asks. If asked:

```bash
git add app/src/data/beneficios.ts app/src/data/beneficios.check.ts
git commit -m "$(cat <<'EOF'
Split demo installment correction into indexer and interest.

EOF
)"
```

---

### Task 2: Modal Detalhes do valor

**Files:**
- Modify: `app/src/components/DetalhesValorModal.tsx:51-71`

**Interfaces:**
- Consumes: `parcela.valor`, `parcela.correcao` (indexador), `parcela.juros`, `parcela.multa`, `parcela.desconto`, `valorTotalParcela`
- Produces: modal rows in the spec order

- [ ] **Step 1: Reorder and relabel the rows**

Replace the rows block in `DetalhesValorModal.tsx` with:

```tsx
            <div className="detalhes-card__rows">
              <div className="detalhes-row">
                <span>Valor da parcela</span>
                <strong>{formatarMoeda(parcela.valor)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Correção indexador</span>
                <strong>{formatarMoeda(parcela.correcao)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Valor juros</span>
                <strong>{formatarMoeda(parcela.juros)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Valor multa</span>
                <strong>{formatarMoeda(parcela.multa)}</strong>
              </div>
              <div className="detalhes-row detalhes-row--desconto">
                <span>Valor desconto</span>
                <strong>- {formatarMoeda(parcela.desconto)}</strong>
              </div>
              <div className="detalhes-card__divider" />
              <div className="detalhes-row detalhes-row--total">
                <span>Valor total</span>
                <strong>{formatarMoeda(total)}</strong>
              </div>
            </div>
```

Do not change `DetalhesValorModal.css`.

- [ ] **Step 2: Confirm TypeScript still builds**

Run from `app/`:

```bash
npx tsc -b --pretty false
```

Expected: exit 0.

- [ ] **Step 3: Commit**

Skip unless the user asks. If asked:

```bash
git add app/src/components/DetalhesValorModal.tsx
git commit -m "$(cat <<'EOF'
Show indexer correction and interest as separate installment lines.

EOF
)"
```

---

### Task 3: Extrato — colunas e totais

**Files:**
- Modify: `app/src/components/ExtratoBeneficio.tsx:33-36,181-235`
- Modify: `app/src/components/ExtratoBeneficio.css:306-310,371-376`

**Interfaces:**
- Consumes: `beneficio.parcelas[].correcao`, `beneficio.parcelas[].juros`
- Produces: table columns **Correção indexador** and **Juros**; footer totals with the same labels

- [ ] **Step 1: Split the extract totals and columns**

In `ExtratoBeneficio.tsx`, replace the total helpers:

```ts
  const totalValor = beneficio.parcelas.reduce((s, p) => s + p.valor, 0)
  const totalCorrecao = beneficio.parcelas.reduce((s, p) => s + p.correcao, 0)
  const totalJuros = beneficio.parcelas.reduce((s, p) => s + p.juros, 0)
  const totalMulta = beneficio.parcelas.reduce((s, p) => s + p.multa, 0)
```

Replace the table header and body cells:

```tsx
                <tr>
                  <th>Parcelas</th>
                  <th>Valor</th>
                  <th>Correção indexador</th>
                  <th>Juros</th>
                  <th>Multa</th>
                  <th>Vencimento</th>
                  <th>Pagamento</th>
                  <th>Total</th>
                </tr>
```

```tsx
                    <td>{formatarMoeda(p.valor)}</td>
                    <td>{formatarMoeda(p.correcao)}</td>
                    <td>{formatarMoeda(p.juros)}</td>
                    <td>{formatarMoeda(p.multa)}</td>
```

Replace the footer totals:

```tsx
              <div className="extrato__totais-row">
                <span>Valor:</span>
                <span>{formatarMoeda(totalValor)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Correção indexador:</span>
                <span>{formatarMoeda(totalCorrecao)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Juros:</span>
                <span>{formatarMoeda(totalJuros)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Multa:</span>
                <span>{formatarMoeda(totalMulta)}</span>
              </div>
```

- [ ] **Step 2: Widen table and totals for the extra column**

In `ExtratoBeneficio.css`:

```css
.extrato__table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1080px;
}
```

```css
.extrato__totais {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 280px;
  margin-left: auto;
}
```

- [ ] **Step 3: Confirm TypeScript still builds**

Run from `app/`:

```bash
npx tsc -b --pretty false
```

Expected: exit 0.

- [ ] **Step 4: Commit**

Skip unless the user asks. If asked:

```bash
git add app/src/components/ExtratoBeneficio.tsx app/src/components/ExtratoBeneficio.css
git commit -m "$(cat <<'EOF'
Split extract correction into indexer and interest columns.

EOF
)"
```

---

### Task 4: Confirmação de lote — soma com juros

**Files:**
- Modify: `app/src/components/ConfirmacaoLoteModal.tsx:64-69`

**Interfaces:**
- Consumes: `resumoValoresLote` → `{ valor, correcao, juros, desconto, total }`
- Produces: **Valor das parcelas** = `resumo.valor + resumo.correcao + resumo.juros`; no extra rows

- [ ] **Step 1: Include juros in the combined installment line**

Replace the first summary row value:

```tsx
                <strong>{formatarMoeda(resumo.valor + resumo.correcao + resumo.juros)}</strong>
```

Do not add rows for **Correção indexador** or **Valor juros**. Keep **Valor desconto** and **Valor total** as they are.

- [ ] **Step 2: Confirm TypeScript still builds**

Run from `app/`:

```bash
npx tsc -b --pretty false
```

Expected: exit 0.

- [ ] **Step 3: Commit**

Skip unless the user asks. If asked:

```bash
git add app/src/components/ConfirmacaoLoteModal.tsx
git commit -m "$(cat <<'EOF'
Keep batch confirmation totals including contractual interest.

EOF
)"
```

---

### Task 5: Build e verificação no browser

**Files:**
- Verify only: `app/src` flows above

**Interfaces:**
- Consumes: Tasks 1–4 complete
- Produces: evidence that modal, extract, and batch confirmation match the spec

- [ ] **Step 1: Run the data check and production build**

Run from `app/`:

```bash
npx tsx src/data/beneficios.check.ts
npm run build
```

Expected: `beneficios.check.ts ok` and Vite build success.

- [ ] **Step 2: Verify Detalhes do valor**

Dev server is already at `http://127.0.0.1:5175/` if the existing Vite process is running; otherwise `npm run dev -- --host 127.0.0.1 --port 5175` from `app/`.

1. Open **Meus benefícios**.
2. Open the **Aberto** contract `1320001/2026` (Equipe Bem - Aquisição de veículo).
3. Filter **Aberto**, open parcela **10** via the eye icon (**Visualizar detalhes do valor**).
4. Confirm rows, in order:
   - Valor da parcela → `R$ 1.014,30`
   - Correção indexador → `R$ 340,39`
   - Valor juros → `R$ 278,50`
   - Valor multa → `R$ 0,00`
   - Valor desconto → `- R$ 0,00`
   - Valor total → `R$ 1.633,19`
5. Confirm there is no row labeled **Valor correção**.

- [ ] **Step 3: Verify extrato**

1. From the same contract menu, open **Extrato**.
2. Confirm columns **Correção indexador** and **Juros** (no single **Correção** column).
3. Parcela 10: `R$ 340,39` and `R$ 278,50`; total da linha `R$ 1.633,19`.
4. Footer shows **Correção indexador:** and **Juros:** separately.
5. A contract without correction (`1320002/2026` or `1310001/2026`) shows `R$ 0,00` in both columns.

- [ ] **Step 4: Verify confirmação de lote**

1. On `1320001/2026`, enter **Selecionar parcelas**, select parcelas 10 and 11, choose Pix or boleto.
2. Confirm the modal still has only:
   - Valor das parcelas
   - Valor desconto
   - Valor total
3. Confirm **Valor das parcelas** equals `1014.30 + 1014.30 + 618.89 + 606.52` = `R$ 3.254,01`.
4. Confirm **Valor desconto** is `- R$ 303,26` (50% of parcela 11 combinado `606,52`).
5. Confirm **Valor total** equals `R$ 2.950,75`.

- [ ] **Step 5: Commit**

Skip unless the user asks.

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|------------------|------|
| `correcao` = indexador, `juros` = contrato | Task 1 |
| 55/45 split and rounding | Task 1 |
| Sem correção → zeros | Task 1 |
| Total da parcela unchanged | Task 1 + Task 5 |
| Desconto 50% sobre combinado | Task 1 + Task 5 |
| Modal order and labels | Task 2 + Task 5 |
| Extrato columns and totals | Task 3 + Task 5 |
| Lote confirmation without extra rows; sum includes juros | Task 4 + Task 5 |
| Only `app/src` | All tasks |
| Out of scope: backend formula, lote detail rows, legacy `src/` | Not tasked |
