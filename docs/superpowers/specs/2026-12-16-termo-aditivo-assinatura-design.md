# Prorrogação — Assinatura do Termo Aditivo (feedback demo)

**Data:** 2026-12-16  
**Escopo:** fluxo demo em `app/src` após “Solicitação enviada” até “Prorrogação efetivada”  
**Figma:** [Meus benefícios — Assinatura pendente (Termo Aditivo)](https://www.figma.com/design/jUwfW0IPqZQ4NpehjUxdXK/UI---Portal-do-associado?node-id=2629-54505)  
**Abordagem:** 1 — estender estados e UI existentes

## Objetivo

Completar o fluxo demo de prorrogação:

1. Ao **fechar** o modal **Solicitação enviada**, mostrar a listagem com banner **Assinatura pendente** do Termo Aditivo (Figma `2629:54505`).
2. Em **Detalhes da prorrogação**, a etapa atual passa a ser **Assinatura do Termo Aditivo**.
3. Ao clicar **Acessar Mútua Signer** (banner ou menu):
   - exibir modal de **Prorrogação efetivada com sucesso**;
   - remover o banner;
   - atualizar parcelas para **05 de 12**;
   - Detalhes: **todas** as etapas como concluídas;
   - **não** exibir **Cancelar solicitação**.

## Decisões

| Tema | Decisão |
|------|---------|
| Momento do banner Termo | Ao fechar “Solicitação enviada” (pula espera real de análise) |
| Feedback pós-Signer | Modal de sucesso + estado efetivado (parcelas 05/12, sem banner) |
| Banner | Reutilizar visual de `AssinaturaPendenteInformativo` com copy do Termo (variante ou props) |
| Cancelar no estado Termo | Visível enquanto `aguardando_termo` (como no Figma); oculto em `efetivada` |
| Detalhes | Etapas derivadas de `SituacaoProrrogacao` (não mais array fixo “em análise”) |
| Parcelas pós-efetivação | Mock: 5 pagas de 12 totais no contrato prorrogável |
| Escopo de código | Só `app/src` |

## Fora de escopo

- Integração real com Mútua Signer / backend
- Alterações em `src/` legado na raiz
- Redesign do modal “Solicitação enviada” ou da Carta de Intenção
- Mudança de situação do benefício na listagem (continua “Aberto” / etc. conforme mock)

## Modelo de estados

Estender `SituacaoProrrogacao` em `app/src/data/beneficios.ts`:

| Estado | Significado |
|--------|-------------|
| `disponivel` | (já existe) elegível, ainda não solicitou |
| `aguardando_assinatura` | (já existe) Carta de Intenção pendente |
| `em_analise` | (já existe) após Signer da Carta; modal “Solicitação enviada” aberto |
| `aguardando_termo` | **novo** — Termo Aditivo pendente (pós fechar “Solicitação enviada”) |
| `efetivada` | **novo** — Termo assinado; prorrogação concluída |

Remover ou manter `assinatura_concluida` se não for usado no fluxo atual (não introduzir uso novo).

## Fluxo de interação

```
Carta Signer → em_analise + modal Solicitação enviada
       │
       ▼ fechar modal
aguardando_termo + banner Termo + menu (Signer, Detalhes, Cancelar)
       │
       ▼ Acessar Mútua Signer
efetivada + modal sucesso + parcelas 05/12 + Detalhes tudo concluído
         (sem Cancelar; sem banner)
```

### Transições em `MeusBeneficios.tsx`

1. **`acessarMutuaSigner` (Carta)** — permanece: `em_analise` + abre `SolicitacaoEnviadaModal` (não pular direto para Termo).
2. **Fechar `SolicitacaoEnviadaModal`** — setar `aguardando_termo` e `informativoVisivel = true` (em vez de esconder o informativo).
3. **Acessar Signer no Termo** (`aguardando_termo`) — setar `efetivada`, aplicar parcelas 05/12 no benefício prorrogável, esconder banner, abrir modal de sucesso.
4. **Cancelar** — disponível em `aguardando_assinatura`, `em_analise` e `aguardando_termo`; **não** em `efetivada`.

## UI

### Banner Termo Aditivo

Mesmo layout/CSS do banner laranja atual. Copy (Figma):

- Título: **Assinatura pendente**
- Corpo: solicitação do benefício **{nome}**, contrato **nº {contrato}**, foi **aprovada**. O Termo Aditivo de Prorrogação já está disponível e aguarda assinatura digital.
- Nota: *A prorrogação será efetivada após a confirmação da assinatura digital do Termo Aditivo. Conclua essa etapa até **{prazoLimite}**.*
- CTA: **Acessar Mútua Signer**

Implementação preferida: props/variante em `AssinaturaPendenteInformativo` (`variant: 'carta' | 'termo'`), sem duplicar CSS.

### Menu da linha

| Estado | Acessar Mútua Signer | Detalhes da prorrogação | Cancelar solicitação |
|--------|----------------------|-------------------------|----------------------|
| `aguardando_assinatura` | sim | não (atual) | sim |
| `em_analise` | não | sim | sim |
| `aguardando_termo` | sim | sim | sim |
| `efetivada` | não | sim | **não** |

### Detalhes da prorrogação

`DetalhesProrrogacaoModal` recebe `situacao: SituacaoProrrogacao` (ou deriva de `beneficio.prorrogacao.situacao`) e calcula status das 5 etapas:

| Etapa | `em_analise` | `aguardando_termo` | `efetivada` |
|-------|--------------|--------------------|-------------|
| 1 Documentação enviada | concluída | concluída | concluída |
| 2 Carta de Intenção assinada | concluída | concluída | concluída |
| 3 Análise da solicitação | **atual** | concluída | concluída |
| 4 Assinatura do Termo Aditivo | pendente | **atual** | concluída |
| 5 Prorrogação efetivada | pendente | pendente | concluída |

Ajustar descrições das etapas 3–5 quando concluídas (ex.: análise aprovada; Termo assinado; contrato atualizado) se já houver copy no Figma/código; senão manter texto atual com status correto.

### Modal de sucesso (efetivada)

Novo modal no padrão de `SolicitacaoEnviadaModal` (ilustração + check + ações):

- Título: **Prorrogação efetivada** (ou copy equivalente de sucesso)
- Texto: prorrogação do benefício **{nome}** efetivada com sucesso
- Ações: **Fechar** e **Detalhes da prorrogação**
- Rodapé opcional: acompanhar em Detalhes

Pode ser componente novo (`ProrrogacaoEfetivadaModal`) ou modal genérico parametrizado — preferir novo arquivo espelhando o existente para não regressar “Solicitação enviada”.

### Parcelas

No benefício prorrogável (`1320002/2026` / Ajuda Mútua - RB1), ao entrar em `efetivada`:

- Totais: **12** parcelas
- Pagas: **5** → exibição **05 de 12**
- Gerar/atualizar array `parcelas` no estado local da página (não precisa persistir em `beneficios.ts` estático, mas pode haver helper `aplicarProrrogacaoEfetivada(beneficio)` em `data/beneficios.ts`)

Saldo/valor: recalcular com a mesma lógica de `criarBeneficio` / `valorTotalParcela` a partir das novas parcelas (demo aceitável).

## Arquivos previstos

| Arquivo | Mudança |
|---------|---------|
| `app/src/data/beneficios.ts` | Novos estados; helper de parcelas 5/12 |
| `app/src/pages/MeusBeneficios.tsx` | Transições; menus; fechar Solicitação → Termo; Signer Termo → efetivada |
| `app/src/components/AssinaturaPendenteInformativo.tsx` (+ css se preciso) | Variante Termo |
| `app/src/components/DetalhesProrrogacaoModal.tsx` | Etapas por situação |
| `app/src/components/ProrrogacaoEfetivadaModal.tsx` (+ css) | Modal de sucesso |
| `app/src/components/SolicitacaoEnviadaModal.tsx` | Sem mudança de UI; caller muda onClose |

## Critérios de aceite

- [ ] Fechar “Solicitação enviada” → banner Termo + copy do Figma + prazo
- [ ] Detalhes com etapa atual = Assinatura do Termo Aditivo
- [ ] Menu: Signer + Detalhes + Cancelar em `aguardando_termo`
- [ ] Signer → modal sucesso; banner some; parcelas **05 de 12**
- [ ] Detalhes pós-sucesso: 5 etapas concluídas
- [ ] Sem “Cancelar solicitação” em `efetivada`
- [ ] Fluxo Carta → Solicitação enviada intacto
- [ ] `npm run build` em `app/` ok
