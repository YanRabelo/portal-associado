# Notificações

**Escopo:** sino do header e o clique que abre o fluxo correspondente  
**Comportamento:** estado atual do demo

## Sino

- Badge com a quantidade de não lidas; acima de 9 mostra `9+`
- Painel **Notificações**
- **Marcar como lidas** quando houver não lidas
- Sem itens: **Nenhuma notificação no momento**
- Não lidas aparecem antes das já vistas
- Clique no item marca como lida, fecha o painel e abre o fluxo
- A notificação continua na lista depois de lida
- Clique fora ou Escape fecha o painel

Itens históricos de etapas anteriores nascem já como visualizados.

## Tipos

| Tipo | Quando aparece | Título | Prazo | Clique |
|------|----------------|--------|-------|--------|
| `disponivel` | Contrato `disponivel` e não recusado | Prorrogação disponível | Manifestar interesse até `09/12/2026` no RB1 | Destaca a linha e abre **Solicitar prorrogação**, se ainda estiver disponível |
| `termo` | `aguardando_termo` ou `aguardando_assinaturas` | Assinatura do Termo Aditivo pendente | Assinar até `24/12/2026` no RB1 | Em `aguardando_termo`, abre signatários. Em `aguardando_assinaturas`, abre acompanhamento |
| `assinatura_signatario` | Testemunha ou composição de renda marcada como assinada, em `aguardando_assinaturas` ou `efetivada` | Testemunha assinou o Termo Aditivo / Composição de renda assinou o Termo Aditivo | Sem prazo | Abre acompanhamento |
| `efetivada` | Prorrogação efetivada | Prorrogação efetivada | Sem prazo | Destaca a linha |
| `acompanhamento` | Existe no modelo do sino | Acompanhamento das assinaturas pendente | Assinar até a data limite | Não é gerado pela listagem atual |

A linha da notificação mostra benefício ou nome do signatário, `Contrato nº …` e a data `notificadoEm` do mock (`24/11/2026` no RB1).

## Ordem e histórico

A montagem atual coloca primeiro os contratos efetivados, depois quem está aguardando assinaturas, depois o Termo, depois a prorrogação ainda disponível.

Quando o contrato avança:

- `disponivel` deixa de ser notificação nova se o associado recusou, cancelou ou já solicitou
- Ao entrar em `aguardando_termo`, entra a notificação do Termo e a de prorrogação disponível fica histórica
- Em `aguardando_assinaturas`, a notificação do Termo continua na lista; notificações de signatário só entram depois que aquela pessoa estiver marcada como assinada
- Na efetivação, entram **Prorrogação efetivada**, as assinaturas que faltavam e o histórico da disponibilidade

Enquanto a solicitação está só em `em_analise`, o sino não cria uma notificação específica de análise.

## Clique com a situação já avançada

Se a notificação de disponibilidade for aberta depois que o contrato saiu de `disponivel`:

- `aguardando_termo`: destaca e abre signatários
- `aguardando_assinaturas`: destaca e abre acompanhamento
- Outros estados restantes: destaca e abre **Detalhes da prorrogação**

Notificação **Prorrogação efetivada** só destaca o contrato na listagem. Não abre os detalhes.

## Relação com o aviso da página

O aviso **Prorrogação disponível** e a notificação de disponibilidade somem juntos quando não resta contrato elegível sem recusa. O aviso da página não substitui o sino: os dois podem aparecer ao mesmo tempo no estado inicial do RB1.
