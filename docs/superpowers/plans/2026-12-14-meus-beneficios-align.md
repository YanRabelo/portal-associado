# Meus Benefícios Align Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Alinhar a tela Meus benefícios em `app/src` ao frame Figma `2537:296` (listagem + menu visual + paginação mock), sem wiring de ações do menu.

**Architecture:** Ajuste focado na página existente: remover filtros e expansão/drawer da listagem; adicionar título do card, menu `⋯` (UI only), formato de parcelas/saldo do Figma e paginação client-side sobre o mock. Header e componentes `ParcelasConcessao` / `ReembolsoDrawer` permanecem no repo fora do fluxo.

**Tech Stack:** React 19, TypeScript, Vite, CSS modules/plain CSS (sem Tailwind), lucide-react para ícones.

**Spec:** `docs/superpowers/specs/2026-12-14-meus-beneficios-align-design.md`

## Global Constraints

- Escopo só em `app/src` (não alterar `src/` legado na raiz).
- Menu Parcelas / Contrato / Extrato: fechar menu, sem abrir painéis.
- Clique na linha: sem expansão e sem drawer.
- Remover filtros Todos / Concessão / Reembolso.
- Paginação funcional no mock.
- Sem framework de testes no app — verificar com `npm run build` em `app/` + checklist manual.
- Commits só se o usuário pedir explicitamente (repo pode estar sem histórico).

---

## File map

| File | Responsibility |
|------|----------------|
| `app/src/data/beneficios.ts` | Tipos, mock expandido, helpers `formatarMoeda` / `formatarParcelas` |
| `app/src/components/StatusBadge.tsx` + `.css` | Badge “Nova solicitação” + tons Concessão/Reembolso do Figma |
| `app/src/pages/MeusBeneficios.tsx` | Página: listagem, menu, paginação |
| `app/src/pages/MeusBeneficios.css` | Layout card/tabela/menu/footer |

Não criar arquivos novos de feature; manter tudo na página atual (abordagem A).

---

### Task 1: Dados mock + situação “Nova solicitação”

**Files:**
- Modify: `app/src/data/beneficios.ts`
- Modify: `app/src/components/StatusBadge.tsx`
- Modify: `app/src/components/StatusBadge.css`

**Interfaces:**
- Consumes: nenhum (base)
- Produces:
  - `SituacaoBeneficio = 'Nova solicitação' | 'Ativo' | 'Concluído' | 'Quitado'`
  - `formatarParcelas(pagas: number, total: number): string` → `"02 de 06"`
  - `beneficios: Beneficio[]` com ≥ 25 itens para paginação testável
  - `StatusBadge` aceita `'Nova solicitação'` com tom neutro

- [ ] **Step 1: Atualizar tipos e helper em `beneficios.ts`**

Substituir/estender o arquivo para:

```ts
export type Etapa = 'Concessão' | 'Reembolso'
export type SituacaoBeneficio = 'Nova solicitação' | 'Ativo' | 'Concluído' | 'Quitado'
export type SituacaoParcela = 'Para pagamento' | 'Aberto' | 'Pago'

// ... Parcela, Beneficio, gerarParcelas inalterados na assinatura ...

function criarBeneficio(
  dados: Omit<Beneficio, 'saldo' | 'situacao'> & { situacao?: SituacaoBeneficio },
): Beneficio {
  const saldo = dados.parcelas
    .filter((p) => p.situacao !== 'Pago')
    .reduce((soma, p) => soma + p.valor, 0)
  const situacao: SituacaoBeneficio =
    dados.situacao ??
    (saldo > 0 ? 'Ativo' : dados.etapa === 'Concessão' ? 'Concluído' : 'Quitado')
  return { ...dados, saldo, situacao }
}

export const formatarMoeda = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarParcelas = (pagas: number, total: number) =>
  `${String(pagas).padStart(2, '0')} de ${String(total).padStart(2, '0')}`
```

- [ ] **Step 2: Expandir o mock**

Manter os 5 benefícios atuais (opcionalmente alinhar os dois primeiros ao Figma: `1310001/2026` / “Ajuda Mútua - RB1” Concessão + “Aquisição de veículos” Reembolso, ambos com `situacao: 'Nova solicitação'`).

Gerar itens extras até ≥ 25 entradas, por exemplo:

```ts
const extras: Beneficio[] = Array.from({ length: 20 }, (_, i) =>
  criarBeneficio({
    contrato: `1310${String(i + 2).padStart(3, '0')}/2026`,
    nome: i % 2 === 0 ? `Benefício mock ${i + 1}` : `Reembolso mock ${i + 1}`,
    etapa: i % 2 === 0 ? 'Concessão' : 'Reembolso',
    valor: 5000 + i * 250,
    situacao: 'Nova solicitação',
    parcelas: gerarParcelas(
      i % 2 === 0 ? 'Concessão' : 'Reembolso',
      6 + (i % 5),
      500,
      [1, 2026],
      Math.min(2, 5),
    ),
  }),
)

export const beneficios: Beneficio[] = [/* seeds do Figma + atuais */, ...extras]
```

Garantir contratos únicos.

- [ ] **Step 3: Atualizar `StatusBadge`**

Em `StatusBadge.tsx`:

```ts
const tons: Record<Status, string> = {
  'Nova solicitação': 'neutral',
  Ativo: 'info',
  Concluído: 'success',
  Quitado: 'success',
  'Para pagamento': 'warning',
  Aberto: 'warning',
  Pago: 'success',
  Concessão: 'concessao',
  Reembolso: 'reembolso',
}
```

Em `StatusBadge.css`, alinhar cores ao Figma e adicionar neutro:

```css
.status-badge--neutral {
  background: rgba(98, 107, 134, 0.08);
  color: #626b86;
}

.status-badge--concessao {
  background: rgba(24, 123, 240, 0.08);
  color: #187bf0;
}

.status-badge--reembolso {
  background: rgba(247, 144, 9, 0.08);
  color: #c2620a;
}
```

(Remover o `::before` só se conflitar visualmente com o Figma nos badges de etapa/situação desta tela; se remover, faça globalmente neste componente.)

- [ ] **Step 4: Verificar build**

Run:

```bash
cd "/Users/mac/portal associado/app" && npm run build
```

Expected: exit 0, sem erros de TypeScript.

- [ ] **Step 5: Commit (só se o usuário pedir)**

```bash
git add app/src/data/beneficios.ts app/src/components/StatusBadge.tsx app/src/components/StatusBadge.css
git commit -m "$(cat <<'EOF'
feat(beneficios): expand mock and add Nova solicitação badge

EOF
)"
```

---

### Task 2: Listagem alinhada ao Figma (sem filtros / sem painéis)

**Files:**
- Modify: `app/src/pages/MeusBeneficios.tsx`
- Modify: `app/src/pages/MeusBeneficios.css`

**Interfaces:**
- Consumes: `beneficios`, `formatarMoeda`, `formatarParcelas`, `StatusBadge`, tipos `Beneficio`
- Produces: página com card “Listagem dos benefícios” e linhas estáticas (menu/paginação na Task 3–4)

- [ ] **Step 1: Reescrever a estrutura da página**

Substituir o conteúdo de `MeusBeneficios.tsx` por uma versão sem filtros, sem `concessaoAberta` / `reembolso`, sem imports de `ParcelasConcessao` / `ReembolsoDrawer` / `ChevronDown` / `PanelRightOpen`:

```tsx
import { beneficios, formatarMoeda, formatarParcelas, type Beneficio } from '../data/beneficios'
import { StatusBadge } from '../components/StatusBadge'
import './MeusBeneficios.css'

export function MeusBeneficios() {
  return (
    <main>
      <section className="page-header">
        <div className="page-header__title">
          <h1>Meus benefícios</h1>
          <p>Listagem dos meus benefícios</p>
        </div>
        <div className="page-header__help">
          <p>
            Precisando de ajuda ou visualizar algum tutorial do nosso sistema? veja agora nosso{' '}
            <a href="#">Manual do sistema</a>
          </p>
          <img src="/assets/icon-help.svg" alt="" width={28} height={28} />
        </div>
      </section>

      <section className="page-content">
        <div className="beneficios-card">
          <h2 className="beneficios-card__title">Listagem dos benefícios</h2>
          <div className="beneficios-table">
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
            {beneficios.map((b) => (
              <BeneficioItem key={b.contrato} beneficio={b} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

function BeneficioItem({ beneficio }: { beneficio: Beneficio }) {
  const concessao = beneficio.etapa === 'Concessão'
  const pagas = beneficio.parcelas.filter((p) => p.situacao === 'Pago').length
  const total = beneficio.parcelas.length

  return (
    <div className="beneficio">
      <div className="beneficios-grid beneficio__row" role="row">
        <span className="beneficio__menu-slot" />
        <span className="beneficio__contrato">{beneficio.contrato}</span>
        <span className="beneficio__nome">{beneficio.nome}</span>
        <span>
          <StatusBadge status={beneficio.etapa} />
        </span>
        <span>{formatarMoeda(beneficio.valor)}</span>
        <span className="beneficio__saldo">
          <strong>{formatarMoeda(beneficio.saldo)}</strong>
          <small>{concessao ? 'a receber' : 'a reembolsar'}</small>
        </span>
        <span className="beneficio__parcelas">{formatarParcelas(pagas, total)}</span>
        <span>
          <StatusBadge status={beneficio.situacao} />
        </span>
      </div>
    </div>
  )
}
```

Nota: o slot do menu é placeholder; Task 3 preenche o botão `⋯`.

- [ ] **Step 2: Atualizar CSS da listagem**

Em `MeusBeneficios.css`:

1. Remover regras `.etapa-filtros`, `.etapa-filtro*`, `.progress*`, `.beneficio__chevron`, `.beneficio__panel`, `.beneficio.is-open*`, `.beneficio.is-drawer`.
2. Ajustar grid e card:

```css
.beneficios-card {
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  padding: 24px 0 0;
}

.beneficios-card__title {
  margin: 0 24px 16px;
  font-size: 16px;
  font-weight: 500;
  line-height: 1;
  color: var(--color-text-muted);
}

.beneficios-table {
  margin: 0 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--color-surface);
}

.beneficios-grid {
  display: grid;
  grid-template-columns: 36px 140px minmax(160px, 1.4fr) 120px 120px 140px 100px 160px;
  min-width: 1100px;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 0 16px;
}

.beneficios-grid--head {
  height: 46px;
  background: #fafafa;
  border-bottom: 1px solid var(--color-border);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-muted);
  text-transform: none;
  letter-spacing: 0;
}

.beneficio + .beneficio .beneficio__row {
  border-top: 1px solid var(--color-border);
}

.beneficio__row {
  min-height: 53px;
  padding-top: 10px;
  padding-bottom: 10px;
  font-size: 14px;
  color: #505050;
}

.beneficio__nome {
  font-weight: 500;
  color: var(--color-text);
}

.beneficio__saldo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
}

.beneficio__saldo strong {
  font-weight: 500;
  color: var(--color-text);
}

.beneficio__saldo small {
  font-size: 14px;
  color: #505050;
}

.beneficio__parcelas {
  color: #505050;
  font-variant-numeric: tabular-nums;
}

.beneficio__menu-slot {
  width: 20px;
  height: 20px;
}
```

Manter estilos de `.page-header*` e `.page-content` existentes.

- [ ] **Step 3: Verificar build + UI**

```bash
cd "/Users/mac/portal associado/app" && npm run build
```

Expected: exit 0.

Manual: `npm run dev` — sem filtros; card com título; parcelas `NN de TT`; sem expansão ao clicar.

- [ ] **Step 4: Commit (só se o usuário pedir)**

```bash
git add app/src/pages/MeusBeneficios.tsx app/src/pages/MeusBeneficios.css
git commit -m "$(cat <<'EOF'
feat(beneficios): align listing layout to Figma frame

EOF
)"
```

---

### Task 3: Menu `⋯` (UI only)

**Files:**
- Modify: `app/src/pages/MeusBeneficios.tsx`
- Modify: `app/src/pages/MeusBeneficios.css`

**Interfaces:**
- Consumes: estado da listagem da Task 2
- Produces: `menuAberto: string | null`; dropdown Parcelas / Contrato / Extrato sem side effects além de fechar

- [ ] **Step 1: Adicionar estado e botão do menu**

No topo de `MeusBeneficios`:

```tsx
import { useEffect, useRef, useState } from 'react'
import { EllipsisVertical, FileText, CircleDollarSign, CalendarClock } from 'lucide-react'
```

```tsx
const [menuAberto, setMenuAberto] = useState<string | null>(null)
```

Passar `menuAberto` / `setMenuAberto` para `BeneficioItem`.

No slot:

```tsx
<div className="beneficio__menu">
  <button
    type="button"
    className="beneficio__menu-btn"
    aria-label="Ações do benefício"
    aria-expanded={menuAberto === beneficio.contrato}
    aria-haspopup="menu"
    onClick={(e) => {
      e.stopPropagation()
      setMenuAberto((atual) =>
        atual === beneficio.contrato ? null : beneficio.contrato,
      )
    }}
  >
    <EllipsisVertical size={20} />
  </button>
  {menuAberto === beneficio.contrato && (
    <BeneficioMenu onClose={() => setMenuAberto(null)} />
  )}
</div>
```

- [ ] **Step 2: Componente `BeneficioMenu` + fechar ao clicar fora**

```tsx
function BeneficioMenu({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [onClose])

  const items = [
    { label: 'Parcelas', icon: CalendarClock },
    { label: 'Contrato', icon: FileText },
    { label: 'Extrato', icon: CircleDollarSign },
  ] as const

  return (
    <div className="beneficio-menu" role="menu" ref={ref}>
      {items.map(({ label, icon: Icon }) => (
        <button
          key={label}
          type="button"
          role="menuitem"
          className="beneficio-menu__item"
          onClick={onClose}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: CSS do menu**

```css
.beneficio__menu {
  position: relative;
  display: grid;
  place-items: center;
}

.beneficio__menu-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  border-radius: 4px;
}

.beneficio__menu-btn:hover,
.beneficio__menu-btn[aria-expanded='true'] {
  background: var(--color-neutral-soft);
}

.beneficio-menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 10;
  width: 144px;
  padding: 8px 1px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 2px;
  box-shadow: 0 4px 4px rgba(0, 0, 0, 0.16);
}

.beneficio-menu__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 38px;
  padding: 12px 16px;
  border: 0;
  background: #fff;
  color: var(--color-text-muted);
  font-size: 14px;
  text-align: left;
}

.beneficio-menu__item:hover {
  background: #fafafa;
}
```

- [ ] **Step 4: Verificar**

```bash
cd "/Users/mac/portal associado/app" && npm run build
```

Manual: abrir/fechar `⋯`; itens só fecham o menu; um menu por vez.

- [ ] **Step 5: Commit (só se o usuário pedir)**

```bash
git add app/src/pages/MeusBeneficios.tsx app/src/pages/MeusBeneficios.css
git commit -m "$(cat <<'EOF'
feat(beneficios): add row actions menu UI without wiring

EOF
)"
```

---

### Task 4: Paginação funcional no mock

**Files:**
- Modify: `app/src/pages/MeusBeneficios.tsx`
- Modify: `app/src/pages/MeusBeneficios.css`

**Interfaces:**
- Consumes: `beneficios` (≥ 25 itens da Task 1)
- Produces: `page: number`, `pageSize: number`, slice `lista`, footer Exibir / páginas / Anterior / Próximo

- [ ] **Step 1: Estado e slice**

```tsx
const PAGE_SIZES = [10, 25, 50] as const
const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10)
const [page, setPage] = useState(1)

const total = beneficios.length
const totalPages = Math.max(1, Math.ceil(total / pageSize))
const pageSafe = Math.min(page, totalPages)
const start = (pageSafe - 1) * pageSize
const lista = beneficios.slice(start, start + pageSize)

const irPara = (p: number) => setPage(Math.min(totalPages, Math.max(1, p)))
```

Renderizar `lista` em vez de `beneficios`. Ao mudar `pageSize`, resetar `page` para `1`:

```tsx
onChange={(e) => {
  setPageSize(Number(e.target.value) as (typeof PAGE_SIZES)[number])
  setPage(1)
}}
```

- [ ] **Step 2: Helper de números de página com elipse**

```tsx
function paginasVisiveis(atual: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  if (atual <= 4) return [1, 2, 3, 4, 5, '…', totalPages]
  if (atual >= totalPages - 3) {
    return [1, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, '…', atual - 1, atual, atual + 1, '…', totalPages]
}
```

- [ ] **Step 3: Markup do footer**

Dentro de `.beneficios-card`, após `.beneficios-table`:

```tsx
<footer className="beneficios-footer">
  <div className="beneficios-pagination-meta">
    <span>Exibir:</span>
    <label className="beneficios-page-size">
      <select
        value={pageSize}
        onChange={(e) => {
          setPageSize(Number(e.target.value) as (typeof PAGE_SIZES)[number])
          setPage(1)
        }}
        aria-label="Itens por página"
      >
        {PAGE_SIZES.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
    </label>
    <span>
      de <strong>{total}</strong> resultados
    </span>
  </div>

  <nav className="beneficios-pages" aria-label="Paginação">
    <button type="button" className="beneficios-pages__nav" disabled={pageSafe <= 1} onClick={() => irPara(pageSafe - 1)}>
      Anterior
    </button>
    {paginasVisiveis(pageSafe, totalPages).map((p, i) =>
      p === '…' ? (
        <span key={`e-${i}`} className="beneficios-pages__dots">
          …
        </span>
      ) : (
        <button
          key={p}
          type="button"
          className={`beneficios-pages__page${p === pageSafe ? ' is-active' : ''}`}
          aria-current={p === pageSafe ? 'page' : undefined}
          onClick={() => irPara(p)}
        >
          {p}
        </button>
      ),
    )}
    <button type="button" className="beneficios-pages__nav is-next" disabled={pageSafe >= totalPages} onClick={() => irPara(pageSafe + 1)}>
      Próximo
    </button>
  </nav>
</footer>
```

- [ ] **Step 4: CSS do footer**

```css
.beneficios-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;
  flex-wrap: wrap;
}

.beneficios-pagination-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: #64646d;
}

.beneficios-pagination-meta strong {
  color: var(--color-text-muted);
  font-weight: 500;
}

.beneficios-page-size select {
  height: 32px;
  padding: 0 28px 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 2px;
  background: #fff;
  color: var(--color-text-muted);
  font-size: 14px;
  font-weight: 500;
}

.beneficios-pages {
  display: flex;
  align-items: center;
  gap: 8px;
}

.beneficios-pages__nav {
  border: 0;
  background: transparent;
  color: #909090;
  font-size: 14px;
  padding: 4px 8px;
}

.beneficios-pages__nav.is-next:not(:disabled) {
  color: var(--color-primary);
  font-weight: 500;
}

.beneficios-pages__nav:disabled {
  opacity: 0.5;
  cursor: default;
}

.beneficios-pages__page {
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #707070;
  font-size: 14px;
}

.beneficios-pages__page.is-active {
  background: var(--color-primary);
  color: #fff;
}

.beneficios-pages__dots {
  color: #707070;
  padding: 0 4px;
}
```

- [ ] **Step 5: Verificar**

```bash
cd "/Users/mac/portal associado/app" && npm run build
```

Manual checklist (spec):

- [ ] Sem filtros de etapa
- [ ] Card + colunas alinhados
- [ ] Menu abre/fecha; itens não abrem painéis
- [ ] Paginação e page size alteram a lista
- [ ] Header intacto
- [ ] Drawer/expansão não aparecem

- [ ] **Step 6: Commit (só se o usuário pedir)**

```bash
git add app/src/pages/MeusBeneficios.tsx app/src/pages/MeusBeneficios.css
git commit -m "$(cat <<'EOF'
feat(beneficios): add client-side pagination for benefits list

EOF
)"
```

---

## Spec coverage (self-review)

| Spec requirement | Task |
|------------------|------|
| Remover filtros | Task 2 |
| Card “Listagem dos benefícios” | Task 2 |
| Colunas + saldo + parcelas `NN de TT` | Task 2 |
| Sem clique-linha → painéis | Task 2 |
| Menu `⋯` UI only + fechar fora | Task 3 |
| Paginação funcional mock | Task 4 (+ mock Task 1) |
| Badge Nova solicitação / cores etapa | Task 1 |
| Header intacto / drawer fora do fluxo | Tasks 2–4 (não importam drawer) |
| Escopo só `app/src` | Todas |

## Placeholder scan

Nenhum TBD / “implement later” restante.

## Type consistency

- `SituacaoBeneficio` inclui `'Nova solicitação'` na Task 1; usado por `StatusBadge` e linhas.
- `formatarParcelas(pagas, total)` definido na Task 1, usado na Task 2.
- `menuAberto: string | null` keyed por `beneficio.contrato`.
- `pageSize` ∈ `{10,25,50}`, `page` 1-based.
