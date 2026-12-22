# Termo Aditivo — Signatários, acompanhamento e notificações

**Data:** 2026-12-22  
**Escopo:** fluxo demo em `app/src` da assinatura do Termo Aditivo até a efetivação  
**Abordagem:** 1 — três modais em sequência (signatários → assinatura eletrônica → acompanhamento)

## Objetivo

Ajustar a assinatura do Termo Aditivo para refletir todos os signatários:

1. O associado inclui **02 testemunhas** (pré-preenchidas com as do contrato aprovado, editáveis).
2. Se houver **composição de renda**, essa pessoa também assina (dados editáveis).
3. O associado assina no Mútua Signer.
4. Depois disso, acompanha quem assinou e quem está pendente.
5. A prorrogação só é efetivada quando **todos** assinarem.

## Decisões

| Tema | Decisão |
|------|---------|
| Entrada | Notificação do Termo **e** **Assinar** no menu abrem o mesmo fluxo (hoje o menu pula o modal) |
| Layout | Três modais em sequência; formulário e acompanhamento no padrão de Detalhes da prorrogação |
| Testemunhas | Sempre 02; vêm do contrato anterior; associado edita nome completo, CPF e e-mail |
| Composição de renda | Presente no contrato demo `1320002/2026`; mesmos três campos, também editáveis |
| Continuar | Só com os três blocos válidos |
| Após assinar | Situação `aguardando_assinaturas`; prorrogação ainda não efetiva |
| Primeiro Fechar do acompanhamento | Só fecha o modal |
| Menu após assinar | **Assinar** sai; entra **Acompanhamento das assinaturas** |
| Reabrir pelo menu | Demo marca todos como assinados; ao Fechar, efetiva a prorrogação |
| Notificações | Aviso por signatário que assinou + aviso de prorrogação efetivada |
| Escopo de código | Só `app/src` |

## Fora de escopo

- Integração real com Mútua Signer / backend / envio de e-mail
- Portal das testemunhas ou da composição de renda
- Alterações em `src/` legado na raiz
- Caso sem composição de renda (o contrato demo terá composição)
- Redesign do modal de assinatura eletrônica além de passar a ser o passo 2

## Modelo de estados

Estender `SituacaoProrrogacao`:

| Estado | Significado |
|--------|-------------|
| `disponivel` | Elegível, ainda não solicitou |
| `em_analise` | Solicitação em análise |
| `aguardando_termo` | Termo disponível; associado ainda não assinou |
| `aguardando_assinaturas` | **novo** — associado assinou; faltam testemunhas e/ou composição de renda |
| `efetivada` | Todos assinaram; prorrogação concluída |

### Signatário

```ts
type PapelSignatario = 'associado' | 'testemunha' | 'composicao_renda'

type Signatario = {
  id: string
  papel: PapelSignatario
  nomeCompleto: string
  cpf: string
  email: string
  assinado: boolean
}
```

O contrato prorrogável carrega:

- Associado logado (`ASSOCIADO`), sempre signatário, não editável neste fluxo
- 2 testemunhas do contrato aprovado (mock)
- 1 composição de renda (mock)

Estado local da página guarda os signatários editados e o flag de acompanhamento já visto (`acompanhamentoVisto`).

### Mock demo (`1320002/2026`)

Testemunhas (pré-preenchidas, editáveis):

| Papel | Nome completo | CPF | E-mail |
|-------|---------------|-----|--------|
| Testemunha 1 | Ana Paula Mendes | 390.533.447-05 | ana.mendes@email.com |
| Testemunha 2 | Carlos Eduardo Souza | 153.509.460-56 | carlos.souza@email.com |

Composição de renda (pré-preenchida, editável):

| Nome completo | CPF | E-mail |
|---------------|-----|--------|
| Maria Silva Oliveira | 529.982.247-25 | maria.oliveira@email.com |

## Fluxo de interação

```
aguardando_termo
  notificação Termo OU menu Assinar
       │
       ▼
  Modal Signatários (testemunhas + composição)
       │ Continuar
       ▼
  Modal Assinatura eletrônica (atual)
       │ Assinar → abre Signer
       ▼
  aguardando_assinaturas
  Modal Acompanhamento (status mistos)
       │ primeiro Fechar
       ▼
  listagem pendente
  menu: Acompanhamento das assinaturas
  sino: quem já assinou + acompanhamento pendente
       │ reabrir pelo menu ou notificação
       ▼
  Modal Acompanhamento (todos Assinado)
       │ Fechar
       ▼
  efetivada + modal sucesso + parcelas 05/12
  sino: assinaturas restantes + prorrogação efetivada
```

### Status mistos na primeira abertura do acompanhamento

| Signatário | Status |
|------------|--------|
| Associado | Assinado |
| Testemunha 1 | Assinado |
| Testemunha 2 | Aguardando assinatura |
| Composição de renda | Aguardando assinatura |

## UI

### Modal — Signatários do Termo Aditivo

Padrão visual de `DetalhesProrrogacaoModal` (cabeçalho, corpo rolável, rodapé).

- Título: **Signatários do Termo Aditivo**
- Texto: para assinar o Termo Aditivo, é necessário incluir **02 testemunhas**. As testemunhas do contrato aprovado já estão preenchidas; você pode editar as informações.
- Blocos **Testemunha 1**, **Testemunha 2** e **Composição de renda**
- Campos em cada bloco: **Nome completo**, **CPF**, **E-mail**
- Rodapé: **Cancelar** (fecha, permanece `aguardando_termo`) e **Continuar**

Validação para habilitar **Continuar**:

- Nome completo com pelo menos nome e sobrenome
- CPF no formato `000.000.000-00` com dígitos verificadores válidos
- E-mail com formato válido
- CPF e e-mail únicos entre testemunhas, composição de renda e associado

**Assinar** no menu hoje chama o Signer direto. Passa a abrir este modal, igual à notificação.

Enquanto `aguardando_termo`, novo clique em **Assinar** reabre os signatários (com o que já foi editado, se houver). Fechar o modal de assinatura eletrônica sem assinar também permanece em `aguardando_termo`.

### Modal — Assinatura eletrônica

Mantém `AssinaturaEletronicaModal` como passo 2. **Assinar** abre o link do Signer. Em vez de efetivar na hora, passa para `aguardando_assinaturas` e abre o acompanhamento.

### Modal — Acompanhamento das assinaturas

Mesmo padrão de Detalhes.

- Título: **Acompanhamento das assinaturas**
- Subtítulo: contrato nº {contrato} · {nome}
- Lista: associado, testemunha 1, testemunha 2, composição de renda
- Cada linha: nome, papel, badge **Assinado** ou **Aguardando assinatura**
- Rodapé: **Fechar**

Primeira abertura (`acompanhamentoVisto === false`): status mistos; **Fechar**, X ou Escape só fecham e marcam `acompanhamentoVisto = true`.

Reabertura pelo menu **ou** pela notificação (`aguardando_assinaturas` e `acompanhamentoVisto === true`): todos **Assinado**; **Fechar** efetiva a prorrogação, aplica parcelas 05/12, abre `ProrrogacaoEfetivadaModal`.

### Menu da linha

| Estado | Assinar | Acompanhamento das assinaturas | Detalhes | Cancelar |
|--------|---------|--------------------------------|----------|----------|
| `aguardando_termo` | sim | não | sim | sim |
| `aguardando_assinaturas` | não | sim | sim | sim |
| `efetivada` | não | não | sim | não |

### Detalhes da prorrogação

Em `aguardando_assinaturas`, a etapa **Assinatura do Termo Aditivo** permanece **atual**, com texto: **Aguardando assinatura das testemunhas e da composição de renda.**

Em `efetivada`, etapa concluída como hoje.

Ícone/tooltip da linha: em `aguardando_termo` e `aguardando_assinaturas`, pendência de assinatura.

### Notificações

Estender `NotificacaoVariant`:

| Variant | Quando | Título | Clique |
|---------|--------|--------|--------|
| `termo` | `aguardando_termo` | Assinatura do Termo Aditivo pendente | Abre signatários |
| `assinatura_signatario` | signatário (exceto o próprio associado, já coberto pelo fluxo) passou a assinado | `{papel} assinou o Termo Aditivo` | Abre acompanhamento |
| `acompanhamento` | `aguardando_assinaturas` | Acompanhamento das assinaturas pendente | Abre acompanhamento |
| `efetivada` | `efetivada` | Prorrogação efetivada | Abre Detalhes da prorrogação |
| `disponivel` | como hoje | Prorrogação disponível | como hoje |

Regras:

- Ao entrar em `aguardando_assinaturas`, some a notificação `termo`. Entram `acompanhamento` e `assinatura_signatario` da testemunha 1.
- Prazo **Assinar até {data}** permanece nas notificações de pendência (`termo` e `acompanhamento`).
- Na efetivação, somem `termo` e `acompanhamento`. Entram as notificações dos signatários que faltavam (testemunha 2 e composição de renda) e `efetivada`. As notificações de assinatura anteriores permanecem.
- Notificações históricas de etapas anteriores continuam como já vistas, no padrão atual.

Copy dos títulos de assinatura:

- Testemunha: **Testemunha assinou o Termo Aditivo**
- Composição de renda: **Composição de renda assinou o Termo Aditivo**

Meta da linha: `{nome do signatário} · Contrato nº {contrato}`.

## Arquivos previstos

| Arquivo | Mudança |
|---------|---------|
| `app/src/data/beneficios.ts` | Estado `aguardando_assinaturas`; mock de testemunhas e composição |
| `app/src/data/associado.ts` | Sem mudança de campos; associado entra como signatário |
| `app/src/pages/MeusBeneficios.tsx` | Transições; menu; notificações; orquestração dos 3 modais |
| `app/src/components/SignatariosTermoModal.tsx` (+ css) | Formulário de testemunhas e composição |
| `app/src/components/AcompanhamentoAssinaturasModal.tsx` (+ css) | Lista de status |
| `app/src/components/AssinaturaEletronicaModal.tsx` | Continua no passo 2; caller deixa de efetivar |
| `app/src/components/DetalhesProrrogacaoModal.tsx` | Copy da etapa em `aguardando_assinaturas` |
| `app/src/context/NotificacoesContext.tsx` | Novas variants |
| `app/src/components/AppHeader.tsx` | Títulos, prazo e meta das novas notificações |

## Critérios de aceite

- [ ] Notificação do Termo e **Assinar** no menu abrem o modal de signatários
- [ ] Duas testemunhas e composição de renda vêm pré-preenchidas e editáveis (nome, CPF, e-mail)
- [ ] **Continuar** só avança com dados válidos
- [ ] Depois de **Continuar**, abre o modal atual de assinatura eletrônica
- [ ] Assinatura do associado **não** efetiva a prorrogação
- [ ] Primeiro acompanhamento mostra status mistos; Fechar só fecha
- [ ] Menu troca **Assinar** por **Acompanhamento das assinaturas**
- [ ] Sino notifica testemunha 1 assinada e acompanhamento pendente
- [ ] Reabrir acompanhamento mostra todos assinados; Fechar efetiva, parcelas **05 de 12**, detalhes concluídos
- [ ] Sino notifica as assinaturas restantes e **Prorrogação efetivada**
- [ ] Cancelar some em `efetivada`
- [ ] `npm run build` em `app/` ok
