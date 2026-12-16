# Benefícios Situação Listagem Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remover a coluna Etapa da listagem de Meus benefícios e fazer Situação exibir só Para pagamento / Aberto / Concluído com cores laranja / azul / verde.

**Architecture:** Abordagem B do spec: atualizar `SituacaoBeneficio` e a lógica de `criarBeneficio` no mock; manter `etapa` interno para routers dos drawers; ajustar grid e badges só na listagem. Sem arquivos novos.

**Tech Stack:** React 19, TypeScript, Vite, CSS plain em `app/src`.

**Spec:** `docs/superpowers/specs/2026-12-14-beneficios-situacao-listagem-design.md`

## Global Constraints

- Escopo só em `app/src` (não alterar `src/` legado na raiz).
- Campo `etapa` permanece no modelo para abrir ConcessaoDrawer / ReembolsoDrawer.
- Badges de parcela nos drawers: sem mudança de regras de negócio; tons compartilhados de `Para pagamento` / `Aberto` podem ficar laranja/azul (consistência OK).
- Sem framework de testes no app — verificar com `npm run build` em `app/` + checklist manual.
- Commits só se o usuário pedir explicitamente.

---

## File map

| File | Responsibility |
|------|----------------|
| `app/src/data/beneficios.ts` | Tipo `SituacaoBeneficio`, deriva situacao em `criarBeneficio`, mock com 3 estados |
| `app/src/components/StatusBadge.tsx` + `.css` | Tons: Para pagamento laranja, Aberto azul, Concluído verde |
| `app/src/pages/MeusBeneficios.tsx` | Remover coluna Etapa; um badge de Situação |
| `app/src/pages/MeusBeneficios.css` | Grid de 7 colunas |

---

### Task 1: Dados — SituacaoBeneficio e mock

**Files:**
- Modify: `app/src/data/beneficios.ts`

**Interfaces:**
- Consumes: nenhum
- Produces:
  - `export type SituacaoBeneficio = 'Para pagamento' | 'Aberto' | 'Concluído'`
  - `criarBeneficio` deriva situacao: saldo>0+Concessão→Para pagamento; saldo>0+Reembolso→Aberto; saldo===0→Concluído
  - `beneficios` contém pelo menos um item de cada situacao (incl. Concluído na 1ª página idealmente)
  - `Etapa` e campo `etapa` em `Beneficio` inalterados

- [x] **Step 1: Atualizar tipo e lógica de `criarBeneficio`**

Em `app/src/data/beneficios.ts`, substituir:

```ts
export type SituacaoBeneficio = 'Nova solicitação' | 'Ativo' | 'Concluído' | 'Quitado'
```

por:

```ts
export type SituacaoBeneficio = 'Para pagamento' | 'Aberto' | 'Concluído'
```

Substituir o corpo de `criarBeneficio` para:

```ts
function criarBeneficio(
  dados: Omit<Beneficio, 'saldo' | 'situacao'> & { situacao?: SituacaoBeneficio },
): Beneficio {
  const saldo = dados.parcelas
    .filter((p) => p.situacao !== 'Pago')
    .reduce((soma, p) => soma + p.valor, 0)
  const situacao: SituacaoBeneficio =
    dados.situacao ??
    (saldo === 0
      ? 'Concluído'
      : dados.etapa === 'Concessão'
        ? 'Para pagamento'
        : 'Aberto')
  const { situacao: _omit, ...rest } = dados
  return { ...rest, saldo, situacao }
}
```

- [x] **Step 2: Ajustar seeds do mock**

Remover `situacao: 'Nova solicitação'` dos seeds (deixar a derivação automática), **exceto** onde quiser forçar um estado.

Garantir um Concluído na primeira página: por exemplo, no primeiro item de `concessoes`, pagar todas as parcelas:

```ts
const concessoes: Beneficio[] = NOMES_BENEFICIOS.map((nome, i) => {
  const totalParcelas = 6 + (i % 3)
  const valorParcela = 1010 + i * 50
  const pagas = i === 0 ? totalParcelas : Math.min(2, totalParcelas)
  return criarBeneficio({
    contrato: `131${String(i + 1).padStart(4, '0')}/2026`,
    nome,
    etapa: 'Concessão',
    valor: valorParcela * totalParcelas,
    parcelas: gerarParcelas('Concessão', totalParcelas, valorParcela, [10, 2026], pagas),
  })
})
```

E nos reembolsos, remover `situacao: 'Nova solicitação'` dos `criarBeneficio(...)` para derivar `Aberto` (saldo > 0).

Resultado esperado no array:

- ≥1 `Concluído` (ex.: primeiro contrato)
- vários `Para pagamento` (demais concessões)
- vários `Aberto` (reembolsos)

- [x] **Step 3: Verificar TypeScript no pacote app**

Run (cwd `app/`):

```bash
npx tsc -b --pretty false
```

Expected: erros só se StatusBadge / páginas ainda referenciam `'Nova solicitação' | 'Ativo' | 'Quitado'` como `SituacaoBeneficio` — isso é ok neste passo; Task 2 e 3 fecham. Se `beneficios.ts` sozinho tipa limpo, seguir. Se `tsc -b` falhar por StatusBadge, seguir para Task 2 sem reverter o tipo.

- [ ] **Step 4: Commit só se o usuário pedir**

Não commitar automaticamente.

---

### Task 2: StatusBadge — cores da Situação

**Files:**
- Modify: `app/src/components/StatusBadge.tsx`
- Modify: `app/src/components/StatusBadge.css`

**Interfaces:**
- Consumes: `SituacaoBeneficio` atualizado (`Para pagamento` | `Aberto` | `Concluído`)
- Produces: `StatusBadge` com tons listagem: Para pagamento→warning (laranja), Aberto→info/azul, Concluído→success (verde); drawers continuam compilando

- [x] **Step 1: Atualizar mapa de tons em `StatusBadge.tsx`**

Substituir o arquivo por:

```tsx
import type { Etapa, SituacaoBeneficio, SituacaoParcela } from '../data/beneficios'
import './StatusBadge.css'

type Status = SituacaoBeneficio | SituacaoParcela | Etapa | 'Quitado' | 'Nova solicitação' | 'Ativo'

const tons: Record<Status, string> = {
  'Para pagamento': 'warning',
  Aberto: 'info',
  Concluído: 'success',
  'Nova solicitação': 'neutral',
  Ativo: 'info',
  Quitado: 'quitado',
  'Em atraso': 'atraso',
  Pago: 'pago',
  Concessão: 'concessao',
  Reembolso: 'reembolso',
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-badge--${tons[status]}`}>{status}</span>
}
```

Notas:

- `Aberto` deixa de ser `neutral` e passa a `info` (azul) — compartilhado com parcelas; alinhado ao spec.
- `Para pagamento` permanece `warning` (laranja).
- Labels legados / drawers (`Quitado`, `Em atraso`, `Pago`, opcionalmente `Nova solicitação`/`Ativo`) ficam no mapa para não quebrar `ReembolsoDrawer`.
- `Concessão` / `Reembolso` podem permanecer no mapa mesmo sem uso na listagem (inofensivo).

- [x] **Step 2: Garantir CSS dos três tons**

Em `StatusBadge.css`, confirmar (ou ajustar para estes valores):

```css
.status-badge--info {
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

.status-badge--success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.status-badge--warning {
  background: rgba(247, 144, 9, 0.08);
  color: #c2620a;
}
```

Se `--color-primary` / `--color-success` não forem azul/verde claros no tema, usar fallbacks explícitos equivalentes a Reembolso azul / Concluído verde já usados no arquivo:

```css
.status-badge--info {
  background: rgba(24, 123, 240, 0.08);
  color: #187bf0;
}

.status-badge--success {
  background: rgba(0, 125, 58, 0.08);
  color: #007d3a;
}
```

Não é necessário criar classes novas `status-badge--concessao` para a listagem — Situação usa warning/info/success.

- [x] **Step 3: Build check**

Run (cwd `app/`):

```bash
npm run build
```

Expected: build passa, ou falha só se `MeusBeneficios` ainda tipar situação antiga — Task 3 resolve. Preferir que StatusBadge + data já compile.

- [ ] **Step 4: Commit só se o usuário pedir**

---

### Task 3: Listagem — remover Etapa e ajustar grid

**Files:**
- Modify: `app/src/pages/MeusBeneficios.tsx`
- Modify: `app/src/pages/MeusBeneficios.css`

**Interfaces:**
- Consumes: `Beneficio.situacao` com os 3 valores; `Beneficio.etapa` só para `onParcelas`
- Produces: tabela com colunas (ação) | Contrato | Benefício | Valor | Saldo | Parcelas | Situação

- [x] **Step 1: Remover coluna Etapa no cabeçalho e na linha**

Em `MeusBeneficios.tsx`, no head, trocar:

```tsx
<div className="beneficios-grid beneficios-grid--head" role="row">
  <span aria-hidden />
  <span>Contrato</span>
  <span>Benefício</span>
  <span>Etapa</span>
  <span>Valor</span>
  <span>Saldo</span>
  <span>Parcelas</span>
  <span>Situação</span>
</div>
```

por:

```tsx
<div className="beneficios-grid beneficios-grid--head" role="row">
  <span aria-hidden />
  <span>Contrato</span>
  <span>Benefício</span>
  <span>Valor</span>
  <span>Saldo</span>
  <span>Parcelas</span>
  <span>Situação</span>
</div>
```

Em `BeneficioItem`, remover o bloco do badge de etapa:

```tsx
<span>
  <StatusBadge status={beneficio.etapa} />
</span>
```

Manter apenas:

```tsx
<span>
  <StatusBadge status={beneficio.situacao} />
</span>
```

Manter `beneficio.etapa` no `onParcelas` do parent (não remover essa lógica):

```tsx
onParcelas={() => {
  setMenuAberto(null)
  if (b.etapa === 'Reembolso') setReembolso(b)
  else if (b.etapa === 'Concessão') setConcessao(b)
}}
```

Manter o subtítulo de saldo (`a receber` / `a reembolsar`) baseado em `etapa`.

- [x] **Step 2: Ajustar grid CSS para 7 colunas**

Em `MeusBeneficios.css`, substituir `grid-template-columns` de `.beneficios-grid` (hoje 8 faixas) por:

```css
.beneficios-grid {
  display: grid;
  grid-template-columns:
    48px
    minmax(120px, 0.9fr)
    minmax(180px, 1.6fr)
    minmax(110px, 0.9fr)
    minmax(120px, 1fr)
    minmax(90px, 0.7fr)
    minmax(140px, 1fr);
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
  box-sizing: border-box;
}
```

Se existir media query que redefine as mesmas 8 colunas, reduzir para as mesmas 7 faixas.

- [x] **Step 3: Build + checklist manual**

Run (cwd `app/`):

```bash
npm run build
```

Expected: sucesso (`tsc -b` + `vite build`).

Checklist manual (`npm run dev` em `app/`):

- [x] Coluna Etapa ausente no head e nas linhas
- [x] Concessão em andamento → badge **Para pagamento** laranja
- [x] Reembolso em andamento → badge **Aberto** azul
- [x] Item finalizado → badge **Concluído** verde
- [ ] Menu Parcelas abre drawer certo conforme etapa
- [x] Grid/paginação legíveis

- [ ] **Step 4: Commit só se o usuário pedir**

---

## Spec coverage (self-review)

| Spec requirement | Task |
|------------------|------|
| Remover coluna Etapa | Task 3 |
| Situação = Para pagamento / Aberto / Concluído | Task 1 |
| Cores laranja / azul / verde | Task 2 |
| Manter `etapa` interno / drawers | Task 1 (dados) + Task 3 (onParcelas) |
| Mock com os 3 estados | Task 1 Step 2 |
| Grid 7 colunas | Task 3 Step 2 |
| Sem mudança de regras de parcela nos drawers | Sem task de drawer (intencional) |
| Só `app/src` | Global Constraints |

Placeholder scan: nenhum TBD/TODO vago.  
Type consistency: `SituacaoBeneficio` e tons alinhados entre Tasks 1–3.
