# Termo Aditivo — Signatários Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Incluir 02 testemunhas e composição de renda na assinatura do Termo Aditivo; o associado assina, acompanha pendências e a prorrogação só efetiva quando todos assinarem.

**Architecture:** Três modais em sequência orquestrados em `MeusBeneficios.tsx`. Dados e validação ficam em `signatariosTermo.ts`. Novo estado `aguardando_assinaturas` separa a assinatura do associado da efetivação. Notificações novas cobrem assinatura de signatário, acompanhamento pendente e prorrogação efetivada.

**Tech Stack:** React 19, TypeScript, Vite, CSS em `app/src`. Sem suíte de testes no projeto: helpers puros verificados com `npx tsx`; UI verificada com `npm run build` e fluxo no browser.

**Spec:** `docs/superpowers/specs/2026-12-22-termo-aditivo-signatarios-design.md`

## Global Constraints

- Escopo de código: só `app/src` (não alterar `src/` legado).
- Contrato demo: `1320002/2026` com 2 testemunhas + 1 composição de renda.
- Testemunhas e composição: Nome completo, CPF, E-mail; todos editáveis.
- Continuar só com dados válidos (nome+sobrenome, CPF com dígitos verificadores, e-mail válido, CPF/e-mail únicos incluindo o associado).
- Assinatura do associado **não** efetiva a prorrogação.
- Primeiro Fechar do acompanhamento só fecha; reabrir pelo menu ou notificação mostra todos assinados; Fechar efetiva.
- Menu: `aguardando_termo` tem **Assinar**; `aguardando_assinaturas` troca por **Acompanhamento das assinaturas**; `efetivada` sem Cancelar.
- Copy de Detalhes em `aguardando_assinaturas`: **Aguardando assinatura das testemunhas e da composição de renda.**
- Notificações: **Testemunha assinou o Termo Aditivo**, **Composição de renda assinou o Termo Aditivo**, **Acompanhamento das assinaturas pendente**, **Prorrogação efetivada**.
- Mock CPFs válidos: `390.533.447-05`, `153.509.460-56`, `529.982.247-25`.
- Commits só se o usuário pedir.

## File map

| File | Responsibility |
|------|----------------|
| Create `app/src/data/signatariosTermo.ts` | Tipos, mocks, máscara/validação, status mistos/todos assinados |
| Create `app/src/data/signatariosTermo.check.ts` | Asserts dos helpers (rodar com `npx tsx`) |
| Modify `app/src/data/beneficios.ts` | `aguardando_assinaturas` em `SituacaoProrrogacao` |
| Create `app/src/components/SignatariosTermoModal.tsx` + `.css` | Formulário dos signatários |
| Create `app/src/components/AcompanhamentoAssinaturasModal.tsx` + `.css` | Lista Assinado / Aguardando |
| Modify `app/src/context/NotificacoesContext.tsx` | Novas variants + campo `signatarioNome` |
| Modify `app/src/components/AppHeader.tsx` + `.css` | Títulos, prazo, meta, ícone |
| Modify `app/src/components/DetalhesProrrogacaoModal.tsx` | Etapa atual em `aguardando_assinaturas` |
| Modify `app/src/pages/MeusBeneficios.tsx` | Orquestração, menu, tooltip, notificações, cliques |
| `AssinaturaEletronicaModal.tsx` | Sem mudança de UI; caller deixa de efetivar |

---

### Task 1: Modelo, mocks e validação

**Files:**
- Create: `app/src/data/signatariosTermo.ts`
- Create: `app/src/data/signatariosTermo.check.ts`
- Modify: `app/src/data/beneficios.ts:5-10`

**Interfaces:**
- Consumes: `ASSOCIADO` de `app/src/data/associado.ts`
- Produces:
  - `PapelSignatario`, `Signatario`
  - `criarSignatariosIniciais(): Signatario[]`
  - `mascaraCpf(valor: string): string`
  - `cpfValido(valor: string): boolean`
  - `emailValido(valor: string): boolean`
  - `nomeCompletoValido(valor: string): boolean`
  - `signatariosEditaveisValidos(signatarios: Signatario[]): boolean`
  - `aplicarStatusPrimeiraAbertura(signatarios: Signatario[]): Signatario[]`
  - `marcarTodosAssinados(signatarios: Signatario[]): Signatario[]`
  - `rotuloPapel(signatario: Signatario, testemunhas: Signatario[]): string`
  - `SituacaoProrrogacao` inclui `'aguardando_assinaturas'`

- [ ] **Step 1: Write the failing check**

Create `app/src/data/signatariosTermo.check.ts`:

```ts
import { ASSOCIADO } from './associado'
import {
  aplicarStatusPrimeiraAbertura,
  cpfValido,
  criarSignatariosIniciais,
  emailValido,
  marcarTodosAssinados,
  mascaraCpf,
  nomeCompletoValido,
  signatariosEditaveisValidos,
} from './signatariosTermo'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

assert(mascaraCpf('39053344705') === '390.533.447-05', 'mascara CPF')
assert(cpfValido('390.533.447-05'), 'CPF testemunha 1')
assert(cpfValido('153.509.460-56'), 'CPF testemunha 2')
assert(cpfValido('529.982.247-25'), 'CPF composição')
assert(!cpfValido('123.456.789-00'), 'CPF inválido')
assert(emailValido('ana.mendes@email.com'), 'email ok')
assert(!emailValido('ana.mendes'), 'email inválido')
assert(nomeCompletoValido('Ana Paula Mendes'), 'nome ok')
assert(!nomeCompletoValido('Ana'), 'nome incompleto')

const iniciais = criarSignatariosIniciais()
assert(iniciais.length === 4, '4 signatários')
assert(iniciais[0].papel === 'associado' && iniciais[0].cpf === ASSOCIADO.cpf, 'associado')
assert(iniciais.filter((s) => s.papel === 'testemunha').length === 2, '2 testemunhas')
assert(iniciais.some((s) => s.papel === 'composicao_renda'), 'composição')
assert(signatariosEditaveisValidos(iniciais), 'mocks válidos')

const mistos = aplicarStatusPrimeiraAbertura(iniciais)
assert(mistos.find((s) => s.papel === 'associado')?.assinado === true, 'associado assinado')
assert(mistos.filter((s) => s.papel === 'testemunha')[0].assinado === true, 't1 assinada')
assert(mistos.filter((s) => s.papel === 'testemunha')[1].assinado === false, 't2 pendente')
assert(mistos.find((s) => s.papel === 'composicao_renda')?.assinado === false, 'renda pendente')
assert(marcarTodosAssinados(mistos).every((s) => s.assinado), 'todos assinados')

const duplicado = iniciais.map((s, i) =>
  i === 2 ? { ...s, cpf: iniciais[1].cpf } : s,
)
assert(!signatariosEditaveisValidos(duplicado), 'CPF duplicado bloqueia')

console.log('signatariosTermo.check ok')
```

- [ ] **Step 2: Run check to verify it fails**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npx --yes tsx src/data/signatariosTermo.check.ts`

Expected: FAIL cannot find module `./signatariosTermo`

- [ ] **Step 3: Implement helpers and extend situacao**

In `app/src/data/beneficios.ts` replace the union:

```ts
export type SituacaoProrrogacao =
  | 'disponivel'
  | 'em_analise'
  | 'aguardando_termo'
  | 'aguardando_assinaturas'
  | 'efetivada'
```

Create `app/src/data/signatariosTermo.ts`:

```ts
import { ASSOCIADO } from './associado'

export type PapelSignatario = 'associado' | 'testemunha' | 'composicao_renda'

export type Signatario = {
  id: string
  papel: PapelSignatario
  nomeCompleto: string
  cpf: string
  email: string
  assinado: boolean
}

export function mascaraCpf(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function cpfValido(valor: string): boolean {
  const d = valor.replace(/\D/g, '')
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  let s = 0
  for (let i = 0; i < 9; i++) s += Number(d[i]) * (10 - i)
  let r = (s * 10) % 11
  if (r === 10) r = 0
  if (r !== Number(d[9])) return false
  s = 0
  for (let i = 0; i < 10; i++) s += Number(d[i]) * (11 - i)
  r = (s * 10) % 11
  if (r === 10) r = 0
  return r === Number(d[10])
}

export function emailValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())
}

export function nomeCompletoValido(valor: string): boolean {
  return valor.trim().split(/\s+/).filter(Boolean).length >= 2
}

export function criarSignatariosIniciais(): Signatario[] {
  return [
    {
      id: 'associado',
      papel: 'associado',
      nomeCompleto: ASSOCIADO.nomeCompleto,
      cpf: ASSOCIADO.cpf,
      email: ASSOCIADO.email,
      assinado: false,
    },
    {
      id: 'testemunha-1',
      papel: 'testemunha',
      nomeCompleto: 'Ana Paula Mendes',
      cpf: '390.533.447-05',
      email: 'ana.mendes@email.com',
      assinado: false,
    },
    {
      id: 'testemunha-2',
      papel: 'testemunha',
      nomeCompleto: 'Carlos Eduardo Souza',
      cpf: '153.509.460-56',
      email: 'carlos.souza@email.com',
      assinado: false,
    },
    {
      id: 'composicao-renda',
      papel: 'composicao_renda',
      nomeCompleto: 'Maria Silva Oliveira',
      cpf: '529.982.247-25',
      email: 'maria.oliveira@email.com',
      assinado: false,
    },
  ]
}

export function signatariosEditaveisValidos(signatarios: Signatario[]): boolean {
  const editaveis = signatarios.filter((s) => s.papel !== 'associado')
  if (editaveis.length !== 3) return false
  if (
    !editaveis.every(
      (s) =>
        nomeCompletoValido(s.nomeCompleto) && cpfValido(s.cpf) && emailValido(s.email),
    )
  ) {
    return false
  }
  const cpfs = signatarios.map((s) => s.cpf.replace(/\D/g, ''))
  const emails = signatarios.map((s) => s.email.trim().toLowerCase())
  return new Set(cpfs).size === cpfs.length && new Set(emails).size === emails.length
}

export function aplicarStatusPrimeiraAbertura(signatarios: Signatario[]): Signatario[] {
  let testemunhaIndex = 0
  return signatarios.map((s) => {
    if (s.papel === 'associado') return { ...s, assinado: true }
    if (s.papel === 'testemunha') {
      const assinado = testemunhaIndex === 0
      testemunhaIndex += 1
      return { ...s, assinado }
    }
    return { ...s, assinado: false }
  })
}

export function marcarTodosAssinados(signatarios: Signatario[]): Signatario[] {
  return signatarios.map((s) => ({ ...s, assinado: true }))
}

export function rotuloPapel(signatario: Signatario, testemunhas: Signatario[]): string {
  if (signatario.papel === 'associado') return 'Associado'
  if (signatario.papel === 'composicao_renda') return 'Composição de renda'
  const n = testemunhas.findIndex((t) => t.id === signatario.id) + 1
  return `Testemunha ${n}`
}
```

- [ ] **Step 4: Run check to verify it passes**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npx --yes tsx src/data/signatariosTermo.check.ts`

Expected: `signatariosTermo.check ok`

- [ ] **Step 5: Commit only if the user asked**

```bash
git add app/src/data/signatariosTermo.ts app/src/data/signatariosTermo.check.ts app/src/data/beneficios.ts
git commit -m "Add signatários model and validation for Termo Aditivo."
```

---

### Task 2: Modal de signatários

**Files:**
- Create: `app/src/components/SignatariosTermoModal.tsx`
- Create: `app/src/components/SignatariosTermoModal.css`

**Interfaces:**
- Consumes: `Beneficio`, `Signatario`, `mascaraCpf`, `signatariosEditaveisValidos`, `rotuloPapel`
- Produces: `SignatariosTermoModal({ beneficio, signatarios, onChange, onClose, onContinuar })`

- [ ] **Step 1: Create the modal component**

`app/src/components/SignatariosTermoModal.tsx`:

```tsx
import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import {
  mascaraCpf,
  rotuloPapel,
  signatariosEditaveisValidos,
  type Signatario,
} from '../data/signatariosTermo'
import './SignatariosTermoModal.css'

type Props = {
  beneficio: Beneficio
  signatarios: Signatario[]
  onChange: (signatarios: Signatario[]) => void
  onClose: () => void
  onContinuar: () => void
}

export function SignatariosTermoModal({
  beneficio,
  signatarios,
  onChange,
  onClose,
  onContinuar,
}: Props) {
  const testemunhas = signatarios.filter((s) => s.papel === 'testemunha')
  const editaveis = signatarios.filter((s) => s.papel !== 'associado')
  const podeContinuar = signatariosEditaveisValidos(signatarios)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const atualizar = (id: string, campo: 'nomeCompleto' | 'cpf' | 'email', valor: string) => {
    onChange(
      signatarios.map((s) =>
        s.id === id ? { ...s, [campo]: campo === 'cpf' ? mascaraCpf(valor) : valor } : s,
      ),
    )
  }

  return (
    <div className="signatarios-termo-backdrop" onClick={onClose}>
      <div
        className="signatarios-termo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signatarios-termo-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="signatarios-termo-modal__header">
          <div>
            <h2 id="signatarios-termo-titulo">Signatários do Termo Aditivo</h2>
            <p>
              Contrato n° {beneficio.contrato} · {beneficio.nome}
            </p>
          </div>
          <button type="button" aria-label="Fechar" onClick={onClose}>
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="signatarios-termo-modal__body">
          <p className="signatarios-termo-modal__intro">
            Para assinar o Termo Aditivo, é necessário incluir <strong>02 testemunhas</strong>.
            As testemunhas do contrato aprovado já estão preenchidas; você pode editar as
            informações.
          </p>

          {editaveis.map((s) => (
            <fieldset key={s.id} className="signatarios-termo-bloco">
              <legend>{rotuloPapel(s, testemunhas)}</legend>
              <label>
                Nome completo
                <input
                  value={s.nomeCompleto}
                  onChange={(e) => atualizar(s.id, 'nomeCompleto', e.target.value)}
                />
              </label>
              <label>
                CPF
                <input
                  value={s.cpf}
                  inputMode="numeric"
                  onChange={(e) => atualizar(s.id, 'cpf', e.target.value)}
                />
              </label>
              <label>
                E-mail
                <input
                  type="email"
                  value={s.email}
                  onChange={(e) => atualizar(s.id, 'email', e.target.value)}
                />
              </label>
            </fieldset>
          ))}
        </div>

        <footer className="signatarios-termo-modal__footer">
          <button type="button" className="signatarios-termo-modal__btn" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="signatarios-termo-modal__btn signatarios-termo-modal__btn--primary"
            disabled={!podeContinuar}
            onClick={onContinuar}
          >
            Continuar
          </button>
        </footer>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create CSS matching DetalhesProrrogacaoModal**

Create `app/src/components/SignatariosTermoModal.css`:

```css
.signatarios-termo-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(31, 31, 31, 0.45);
}

.signatarios-termo-modal {
  display: flex;
  flex-direction: column;
  width: min(731px, 100%);
  max-height: min(760px, calc(100vh - 48px));
  overflow: hidden;
  background: #fafafa;
  border-radius: 12px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.18);
}

.signatarios-termo-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
}

.signatarios-termo-modal__header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.signatarios-termo-modal__header p {
  margin: 11px 0 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.signatarios-termo-modal__header button {
  padding: 0;
  border: 0;
  background: transparent;
}

.signatarios-termo-modal__body {
  flex: 1;
  overflow-y: auto;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.signatarios-termo-modal__intro {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: #505050;
}

.signatarios-termo-bloco {
  margin: 0;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: #fff;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.signatarios-termo-bloco legend {
  padding: 0 4px;
  font-size: 14px;
  font-weight: 600;
}

.signatarios-termo-bloco label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12px;
  color: var(--color-text-muted);
}

.signatarios-termo-bloco label:first-of-type {
  grid-column: 1 / -1;
}

.signatarios-termo-bloco input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font: inherit;
  color: var(--color-text);
}

.signatarios-termo-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 24px;
  background: #fff;
  border-top: 1px solid var(--color-border);
}

.signatarios-termo-modal__btn {
  height: 40px;
  padding: 0 24px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: #fff;
  font-size: 14px;
  font-weight: 500;
}

.signatarios-termo-modal__btn--primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.signatarios-termo-modal__btn--primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .signatarios-termo-bloco {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Typecheck**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npx tsc -b --pretty false`

Expected: no errors from the new files (página ainda não importa o modal).

- [ ] **Step 4: Commit only if the user asked**

```bash
git add app/src/components/SignatariosTermoModal.tsx app/src/components/SignatariosTermoModal.css
git commit -m "Add Termo Aditivo signatários modal."
```

---

### Task 3: Modal de acompanhamento

**Files:**
- Create: `app/src/components/AcompanhamentoAssinaturasModal.tsx`
- Create: `app/src/components/AcompanhamentoAssinaturasModal.css`

**Interfaces:**
- Consumes: `Beneficio`, `Signatario`, `rotuloPapel`
- Produces: `AcompanhamentoAssinaturasModal({ beneficio, signatarios, onClose })`

- [ ] **Step 1: Create the tracking modal**

`app/src/components/AcompanhamentoAssinaturasModal.tsx`:

```tsx
import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import { rotuloPapel, type Signatario } from '../data/signatariosTermo'
import './AcompanhamentoAssinaturasModal.css'

type Props = {
  beneficio: Beneficio
  signatarios: Signatario[]
  onClose: () => void
}

export function AcompanhamentoAssinaturasModal({ beneficio, signatarios, onClose }: Props) {
  const testemunhas = signatarios.filter((s) => s.papel === 'testemunha')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="acompanhamento-assinaturas-backdrop" onClick={onClose}>
      <div
        className="acompanhamento-assinaturas-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="acompanhamento-assinaturas-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="acompanhamento-assinaturas-modal__header">
          <div>
            <h2 id="acompanhamento-assinaturas-titulo">Acompanhamento das assinaturas</h2>
            <p>
              Contrato n° {beneficio.contrato} · {beneficio.nome}
            </p>
          </div>
          <button type="button" aria-label="Fechar" onClick={onClose}>
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="acompanhamento-assinaturas-modal__body">
          <ul className="acompanhamento-assinaturas-lista">
            {signatarios.map((s) => (
              <li key={s.id}>
                <div>
                  <p className="acompanhamento-assinaturas-lista__nome">{s.nomeCompleto}</p>
                  <p className="acompanhamento-assinaturas-lista__papel">
                    {rotuloPapel(s, testemunhas)}
                  </p>
                </div>
                <span
                  className={`acompanhamento-assinaturas-badge${
                    s.assinado ? ' is-assinado' : ' is-pendente'
                  }`}
                >
                  {s.assinado ? 'Assinado' : 'Aguardando assinatura'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <footer className="acompanhamento-assinaturas-modal__footer">
          <button type="button" className="acompanhamento-assinaturas-modal__cta" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create CSS**

Create `app/src/components/AcompanhamentoAssinaturasModal.css`:

```css
.acompanhamento-assinaturas-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(31, 31, 31, 0.45);
}

.acompanhamento-assinaturas-modal {
  display: flex;
  flex-direction: column;
  width: min(731px, 100%);
  max-height: min(760px, calc(100vh - 48px));
  overflow: hidden;
  background: #fafafa;
  border-radius: 12px;
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.18);
}

.acompanhamento-assinaturas-modal__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  background: #fff;
  border-bottom: 1px solid var(--color-border);
}

.acompanhamento-assinaturas-modal__header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.acompanhamento-assinaturas-modal__header p {
  margin: 11px 0 0;
  font-size: 14px;
  color: var(--color-text-muted);
}

.acompanhamento-assinaturas-modal__header button {
  padding: 0;
  border: 0;
  background: transparent;
}

.acompanhamento-assinaturas-modal__body {
  flex: 1;
  overflow-y: auto;
  padding: 32px 24px;
}

.acompanhamento-assinaturas-lista {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.acompanhamento-assinaturas-lista li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  background: #fff;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.acompanhamento-assinaturas-lista__nome {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.acompanhamento-assinaturas-lista__papel {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--color-text-muted);
}

.acompanhamento-assinaturas-badge {
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 500;
}

.acompanhamento-assinaturas-badge.is-assinado {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.acompanhamento-assinaturas-badge.is-pendente {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.acompanhamento-assinaturas-modal__footer {
  display: flex;
  justify-content: flex-end;
  padding: 24px;
  background: #fff;
  border-top: 1px solid var(--color-border);
}

.acompanhamento-assinaturas-modal__cta {
  height: 40px;
  padding: 0 24px;
  border: 0;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}
```

- [ ] **Step 3: Typecheck**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npx tsc -b --pretty false`

Expected: no errors from the new files.

- [ ] **Step 4: Commit only if the user asked**

```bash
git add app/src/components/AcompanhamentoAssinaturasModal.tsx app/src/components/AcompanhamentoAssinaturasModal.css
git commit -m "Add signature tracking modal for Termo Aditivo."
```

---

### Task 4: Notificações e Detalhes

**Files:**
- Modify: `app/src/context/NotificacoesContext.tsx`
- Modify: `app/src/components/AppHeader.tsx`
- Modify: `app/src/components/AppHeader.css`
- Modify: `app/src/components/DetalhesProrrogacaoModal.tsx`

**Interfaces:**
- Consumes: variants da spec
- Produces:
  - `NotificacaoVariant = 'termo' | 'disponivel' | 'assinatura_signatario' | 'acompanhamento' | 'efetivada'`
  - `NotificacaoAssinatura.signatarioNome?: string`
  - `NotificacaoAssinatura.papelSignatario?: 'testemunha' | 'composicao_renda'`

- [ ] **Step 1: Extend notification types**

In `NotificacoesContext.tsx`:

```ts
export type NotificacaoVariant =
  | 'termo'
  | 'disponivel'
  | 'assinatura_signatario'
  | 'acompanhamento'
  | 'efetivada'

export type NotificacaoAssinatura = {
  id: string
  contrato: string
  nome: string
  variant: NotificacaoVariant
  dataLimite: string | null
  data: string | null
  historica?: boolean
  signatarioNome?: string
  papelSignatario?: 'testemunha' | 'composicao_renda'
}
```

- [ ] **Step 2: Update AppHeader copy and click affordance**

Replace helpers in `AppHeader.tsx`:

```ts
function tituloNotificacao(item: NotificacaoAssinatura) {
  if (item.variant === 'termo') return 'Assinatura do Termo Aditivo pendente'
  if (item.variant === 'acompanhamento') return 'Acompanhamento das assinaturas pendente'
  if (item.variant === 'efetivada') return 'Prorrogação efetivada'
  if (item.variant === 'assinatura_signatario') {
    return item.papelSignatario === 'composicao_renda'
      ? 'Composição de renda assinou o Termo Aditivo'
      : 'Testemunha assinou o Termo Aditivo'
  }
  return 'Prorrogação disponível'
}

function rotuloPrazo(variant: NotificacaoAssinatura['variant'], dataLimite: string) {
  if (variant === 'disponivel') return `Manifestar interesse até ${dataLimite}`
  if (variant === 'assinatura_signatario' || variant === 'efetivada') return null
  return `Assinar até ${dataLimite}`
}
```

Meta da linha:

```ts
{item.signatarioNome ?? item.nome} · Contrato nº {item.contrato}
```

`tituloNotificacao(item)` no JSX. Prazo só se `item.dataLimite && rotuloPrazo(...)`.

Ícone: `disponivel` e `efetivada` usam `/assets/icon-info-prorrogacao-notif.svg`; demais usam `/assets/icon-info-notificacao.svg`. Classe `is-disponivel` também em `efetivada` (azul). Em `AppHeader.css`, repetir as regras de `.is-disponivel` para `.is-efetivada` **ou** aplicar `is-disponivel` quando `variant === 'disponivel' || variant === 'efetivada'`.

- [ ] **Step 3: Update Detalhes etapas**

In `etapasPorSituacao`:

```ts
const fase: 'analise' | 'termo' | 'efetivada' =
  situacao === 'efetivada'
    ? 'efetivada'
    : situacao === 'aguardando_termo' || situacao === 'aguardando_assinaturas'
      ? 'termo'
      : 'analise'
```

Descrição da etapa Assinatura:

```ts
fase === 'termo'
  ? situacao === 'aguardando_assinaturas'
    ? 'Aguardando assinatura das testemunhas e da composição de renda.'
    : 'Termo Aditivo disponível para assinatura no Mútua Signer.'
  : fase === 'efetivada'
    ? 'Assinatura digital do Termo Aditivo confirmada.'
    : 'Será disponibilizado após a aprovação da solicitação.',
```

Passar `situacao` para a descrição (já está no parâmetro da função).

- [ ] **Step 4: Typecheck**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npx tsc -b --pretty false`

Expected: errors only if `MeusBeneficios` ainda monta notificações sem os novos campos opcionais — campos opcionais não devem quebrar o build. Se `tituloNotificacao` antigo for chamado com string, atualizar todos os usos.

- [ ] **Step 5: Commit only if the user asked**

```bash
git add app/src/context/NotificacoesContext.tsx app/src/components/AppHeader.tsx app/src/components/AppHeader.css app/src/components/DetalhesProrrogacaoModal.tsx
git commit -m "Add signature tracking notifications and details copy."
```

---

### Task 5: Orquestrar o fluxo em MeusBeneficios

**Files:**
- Modify: `app/src/pages/MeusBeneficios.tsx`

**Interfaces:**
- Consumes: tasks 1–4
- Produces: fluxo completo da spec

- [ ] **Step 1: Add state and helpers in `MeusBeneficios`**

Imports:

```ts
import { SignatariosTermoModal } from '../components/SignatariosTermoModal'
import { AcompanhamentoAssinaturasModal } from '../components/AcompanhamentoAssinaturasModal'
import {
  aplicarStatusPrimeiraAbertura,
  criarSignatariosIniciais,
  marcarTodosAssinados,
  type Signatario,
} from '../data/signatariosTermo'
```

State:

```ts
const [modalSignatarios, setModalSignatarios] = useState<Beneficio | null>(null)
const [modalAcompanhamento, setModalAcompanhamento] = useState<Beneficio | null>(null)
const [signatariosPorContrato, setSignatariosPorContrato] = useState<Record<string, Signatario[]>>(
  {},
)
const [acompanhamentoVisto, setAcompanhamentoVisto] = useState<Record<string, boolean>>({})
```

Helpers:

```ts
const signatariosDoContrato = (contrato: string) =>
  signatariosPorContrato[contrato] ?? criarSignatariosIniciais()

const abrirSignatarios = (beneficio: Beneficio) => {
  setMenuAberto(null)
  setModalAssinatura(null)
  setModalAcompanhamento(null)
  setSignatariosPorContrato((prev) =>
    prev[beneficio.contrato] ? prev : { ...prev, [beneficio.contrato]: criarSignatariosIniciais() },
  )
  setModalSignatarios(beneficio)
}

const abrirAcompanhamento = (beneficio: Beneficio) => {
  setMenuAberto(null)
  const visto = acompanhamentoVisto[beneficio.contrato]
  if (visto) {
    setSignatariosPorContrato((prev) => ({
      ...prev,
      [beneficio.contrato]: marcarTodosAssinados(signatariosDoContrato(beneficio.contrato)),
    }))
  }
  setModalAcompanhamento(beneficio)
}

const fecharAcompanhamento = () => {
  const beneficio = modalAcompanhamento
  if (!beneficio) return
  const visto = acompanhamentoVisto[beneficio.contrato]
  setModalAcompanhamento(null)
  if (!visto) {
    setAcompanhamentoVisto((prev) => ({ ...prev, [beneficio.contrato]: true }))
    return
  }
  atualizarSituacaoProrrogacao(beneficio.contrato, 'efetivada')
  setModalProrrogacaoEfetivada(beneficio)
}
```

Ao cancelar solicitação, limpar `signatariosPorContrato` e `acompanhamentoVisto` daquele contrato.

- [ ] **Step 2: Change signature transitions**

`onAcessarSigner` do menu em `aguardando_termo` chama `abrirSignatarios(b)` em vez de `acessarMutuaSigner(b)`.

`acessarMutuaSigner`:

```ts
const acessarMutuaSigner = (beneficio: Beneficio) => {
  const link = beneficio.prorrogacao?.linkAssinatura
  if (link) window.open(link, '_blank', 'noopener,noreferrer')
  setModalAssinatura(null)
  setMenuAberto(null)

  const situacaoAtual =
    situacoesProrrogacao[beneficio.contrato] ?? beneficio.prorrogacao?.situacao

  if (situacaoAtual === 'aguardando_termo') {
    setSignatariosPorContrato((prev) => ({
      ...prev,
      [beneficio.contrato]: aplicarStatusPrimeiraAbertura(signatariosDoContrato(beneficio.contrato)),
    }))
    atualizarSituacaoProrrogacao(beneficio.contrato, 'aguardando_assinaturas')
    setModalAcompanhamento(beneficio)
  }
}
```

Render:

```tsx
{modalSignatarios && (
  <SignatariosTermoModal
    beneficio={modalSignatarios}
    signatarios={signatariosDoContrato(modalSignatarios.contrato)}
    onChange={(lista) =>
      setSignatariosPorContrato((prev) => ({ ...prev, [modalSignatarios.contrato]: lista }))
    }
    onClose={() => setModalSignatarios(null)}
    onContinuar={() => {
      setModalAssinatura(modalSignatarios)
      setModalSignatarios(null)
    }}
  />
)}
{modalAcompanhamento && (
  <AcompanhamentoAssinaturasModal
    beneficio={modalAcompanhamento}
    signatarios={signatariosDoContrato(modalAcompanhamento.contrato)}
    onClose={fecharAcompanhamento}
  />
)}
```

Menu da linha:

- `onAcessarSigner` só em `aguardando_termo` → `abrirSignatarios`
- novo `onAcompanharAssinaturas` em `aguardando_assinaturas` → `abrirAcompanhamento`
- `onCancelarSolicitacao` também em `aguardando_assinaturas`
- `onDetalhesProrrogacao` também em `aguardando_assinaturas`

`BeneficioMenu` recebe `onAcompanharAssinaturas?: () => void` e item **Acompanhamento das assinaturas** com `/assets/icon-menu-signer.svg`.

Tooltip/ícone: `assinaturaPendente` verdadeiro em `aguardando_termo` **ou** `aguardando_assinaturas`. Texto:

- `aguardando_termo` → `Assinatura do Termo Aditivo pendente`
- `aguardando_assinaturas` → `Acompanhamento das assinaturas pendente`

`elegivelProrrogacao` inclui `aguardando_assinaturas`.

- [ ] **Step 3: Build notifications and click routing**

Incluir `beneficiosAguardandoAssinaturas` (`situacao === 'aguardando_assinaturas'`) e `beneficiosEfetivados`.

Ordem no array `itens` (novas primeiro):

1. Para cada `efetivada`: `{ id: efetivada-${contrato}, variant: 'efetivada', dataLimite: null }` e, para cada signatário com `papel !== 'associado'` e `assinado`, `{ id: assinou-${contrato}-${id}, variant: 'assinatura_signatario', signatarioNome, papelSignatario }`.
2. Para cada `aguardando_assinaturas`: `{ id: acompanhamento-${contrato}, variant: 'acompanhamento', dataLimite: dataLimiteProrrogacao(b) }` e signatários já assinados exceto associado (`testemunha-1` na primeira abertura).
3. Para cada `aguardando_termo`: notificação `termo` como hoje.
4. Disponíveis / históricas como hoje.

No `registerSelecionar`, fechar também `modalSignatarios` e `modalAcompanhamento`. Rotas:

- `termo` + `aguardando_termo` → `abrirSignatarios`
- `acompanhamento` ou `assinatura_signatario` + `aguardando_assinaturas` → `abrirAcompanhamento`
- `assinatura_signatario` + `efetivada` → `abrirDetalhesProrrogacao` (já efetivada)
- `efetivada` → `setModalDetalhesProrrogacao`
- `disponivel` permanece; se situação já for `aguardando_termo`, abrir signatários; se `aguardando_assinaturas`, abrir acompanhamento.

Atualizar o array de deps do effect de notificações para incluir `situacoesProrrogacao`, `signatariosPorContrato`.

No handler de disponível que hoje abre `setModalAssinatura` em `aguardando_termo`, trocar para `abrirSignatarios`.

- [ ] **Step 4: Build**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npm run build`

Expected: `tsc` e Vite concluem sem erro.

- [ ] **Step 5: Commit only if the user asked**

```bash
git add app/src/pages/MeusBeneficios.tsx
git commit -m "Wire Termo Aditivo signatories, tracking, and notifications."
```

---

### Task 6: Verificação no browser

**Files:**
- Verify: fluxo em `app/` (`npm run dev`)

- [ ] **Step 1: Start the app**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npm run dev`

Expected: Vite em `http://localhost:5173` (ou porta seguinte).

- [ ] **Step 2: Walk the happy path**

1. Avançar prorrogação até `aguardando_termo` (solicitar → detalhes em análise → fechar detalhes).
2. Clicar na notificação do Termo: modal **Signatários do Termo Aditivo** com 2 testemunhas + composição preenchidas.
3. Limpar o e-mail da testemunha 1: **Continuar** desabilitado. Restaurar: habilita.
4. **Continuar** → modal **Assine seu Termo Aditivo**.
5. **Assinar**: Signer abre; acompanhamento com associado e testemunha 1 **Assinado**; testemunha 2 e composição **Aguardando assinatura**. Parcelas ainda **não** viram 05 de 12.
6. **Fechar**: listagem; menu tem **Acompanhamento das assinaturas**; sino tem testemunha 1 assinou + acompanhamento pendente.
7. Reabrir pelo menu: todos **Assinado**. **Fechar**: modal **Prorrogação efetivada**, parcelas **05 de 12**, Detalhes concluídos, sem Cancelar.
8. Sino: testemunha 2 e composição assinaram + **Prorrogação efetivada**. Clique na efetivação abre Detalhes.
9. Repetir entrada pelo menu **Assinar** (após reset/reload do fluxo) e confirmar que também abre signatários, não o Signer direto.
10. Conferir o mesmo fluxo em viewport estreita (~375px): modal usável, botões visíveis.

- [ ] **Step 3: Run lint**

Run: `cd "/Users/mac/Desktop/portal associado/app" && npm run lint`

Expected: sem erros novos nos arquivos tocados.

## Spec coverage

| Spec item | Task |
|-----------|------|
| Notificação e Assinar abrem signatários | 5 |
| 02 testemunhas + composição pré-preenchidas e editáveis | 1, 2, 5 |
| Continuar só com dados válidos | 1, 2 |
| Modal de assinatura eletrônica no passo 2 | 5 |
| Associado assinar não efetiva | 5 |
| Acompanhamento misto; primeiro Fechar só fecha | 3, 5 |
| Menu com Acompanhamento | 5 |
| Notificações de assinatura e efetivação | 4, 5 |
| Reabrir mostra todos; Fechar efetiva 05/12 | 5, 6 |
| Detalhes copy em aguardando_assinaturas | 4 |
| Cancelar some em efetivada | 5 |
| `npm run build` | 5 |
