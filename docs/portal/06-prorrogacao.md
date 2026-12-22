# Prorrogação

**Escopo:** aviso da listagem, solicitação, recusa, análise, cancelamento e detalhes  
**Contrato demo:** `1320002/2026` — Ajuda Mútua - RB1  
**Comportamento:** estado atual do demo

A assinatura do Termo Aditivo está em [07-termo-aditivo.md](./07-termo-aditivo.md). As notificações estão em [08-notificacoes.md](./08-notificacoes.md).

## Estados

| Estado | Significado no demo |
|--------|---------------------|
| `disponivel` | Contrato elegível; ainda não solicitou, ou a solicitação foi cancelada |
| `em_analise` | Solicitação enviada |
| `aguardando_termo` | Termo disponível para o associado assinar |
| `aguardando_assinaturas` | Associado já abriu o Signer; faltam as demais assinaturas |
| `efetivada` | Prorrogação concluída; contrato passa a 05 de 12 |

## Prazos do RB1

- Penúltima parcela paga em `24/11/2026`
- Prazo limite da prorrogação: `24/12/2026` (valor gravado no mock)
- Prazo para reconsiderar: 15 dias após o pagamento da penúltima → `09/12/2026`

A carta usa a data da 5ª parcela como `24/11/2026` e a data da 6ª como o prazo limite `24/12/2026`.

## Aviso na listagem

Aparece só quando existe pelo menos um contrato `disponivel` e ainda não recusado.

- Título: **Prorrogação disponível**
- Um contrato: `O contrato nº 1320002/2026 permite prorrogação.`
- Vários contratos: `N contratos permitem prorrogação.`
- Única ação: **Ver na listagem** — rola até a tabela e destaca as linhas elegíveis

O aviso não tem **Solicitar prorrogação** nem **Não tenho interesse**. Essas ações ficam no menu da linha.

## Menu enquanto `disponivel`

Além de Parcelas, Contrato e, se couber, Extrato:

- **Solicitar prorrogação**
- **Não tenho interesse**

Depois de recusar ou cancelar, essas duas ações somem nesta sessão. Não há botão para reconsiderar, embora os modais mostrem a data limite de reconsideração.

## Solicitar prorrogação

Abre uma página no lugar da listagem.

- **Voltar**, **Cancelar** ou Escape voltam à listagem sem enviar
- Carta com dados do associado, processo = número do contrato e textos da prorrogação de 6 meses
- Orientações: documentos atualizados, legíveis, até 25 MB
- Anexo obrigatório: **Documentação de ausência de renda**
- Arquivos aceitos: PDF, JPG, JPEG, PNG
- Com arquivo: **Visualizar** e **Excluir**
- **Enviar solicitação** fica desabilitado sem arquivo
- O demo não valida de fato o tamanho de 25 MB

Ao enviar:

1. A página fecha
2. A situação vira `em_analise`
3. Abre o modal **Solicitação enviada**
4. Toast: **Solicitação de prorrogação enviada.**

**Fechar** no modal mantém `em_analise`. **Detalhes da prorrogação** abre os detalhes.

## Não tenho interesse

Modal **Não deseja prorrogar seu benefício?**

- **Cancelar** fecha sem mudar o estado
- **Sim, não tenho interesse** registra a recusa nesta sessão
- Rodapé: `*Você ainda pode reconsiderar até 09/12/2026.`

A recusa tira o contrato do aviso e do menu de solicitação. A situação da prorrogação continua `disponivel`.

## Em análise

Menu:

- **Detalhes da prorrogação**
- **Cancelar solicitação**

Não há **Assinar** neste estado.

## Detalhes da prorrogação

Título: **Detalhes da prorrogação**.  
Quatro etapas:

1. Documentação enviada
2. Análise da solicitação
3. Assinatura do Termo Aditivo
4. Prorrogação efetivada

| Estado | Etapa atual | Demais |
|--------|-------------|--------|
| `em_analise` | Análise da solicitação | 1 concluída; 3 e 4 pendentes |
| `aguardando_termo` | Assinatura do Termo Aditivo | 1 e 2 concluídas; 4 pendente |
| `aguardando_assinaturas` | Assinatura do Termo Aditivo, com texto **Aguardando assinatura das testemunhas e da composição de renda.** | 1 e 2 concluídas; 4 pendente |
| `efetivada` | Nenhuma; as quatro concluídas | — |

Regra do demo: fechar os detalhes enquanto a situação é `em_analise` avança o contrato para `aguardando_termo`. Sem abrir e fechar os detalhes, o Termo não é liberado.

## Cancelar solicitação

Disponível em `em_analise`, `aguardando_termo` e em `aguardando_assinaturas` enquanto o associado ainda não estiver marcado como assinado.

Modal **Cancelar solicitação de prorrogação?**

- **Sim, cancelar solicitação** volta a situação para `disponivel`, marca o contrato como recusado nesta sessão, limpa signatários e o acompanhamento visto
- Rodapé: `*Você ainda pode reconsiderar até 09/12/2026.`
- O texto do modal diz que uma nova solicitação pode ser iniciada enquanto o prazo estiver disponível; no demo atual o menu de solicitar não volta depois do cancelamento

Em `efetivada`, **Cancelar solicitação** não aparece.

## Efetivação no contrato

Quando a prorrogação chega a `efetivada`:

- Parcelas passam a **05 de 12**
- O saldo é recalculado pelas novas parcelas
- O menu ganha **Termo Aditivo**
- **Detalhes da prorrogação** continua disponível
- Toast: **A prorrogação do benefício Ajuda Mútua - RB1 foi efetivada com sucesso.**

As novas parcelas usam o gerador demo da concessão, sem a fórmula de reembolso do `1320001/2026`.
