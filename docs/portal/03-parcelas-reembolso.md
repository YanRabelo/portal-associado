# Parcelas de reembolso, pagamento e lote

**Escopo:** `ReembolsoDrawer`, `DetalhesValorModal`, `ConfirmacaoLoteModal`, `PagamentoModal`  
**Comportamento:** estado atual do demo

## O que a tela faz

O drawer de reembolso lista as parcelas do contrato, permite ver o detalhe do valor, pagar a parcela atual e antecipar parcelas em aberto em lote.

Abre pelo menu **Parcelas** de um benefício em reembolso ou concluído. No concluído, o filtro inicial é **Quitado**. Nos demais, **Aberto**.

## Cabeçalho e filtros

- Nome do benefício e `Contrato N° …`
- Fechar no X, no fundo escuro ou com Escape
- Abas com contagem: **Aberto**, **Em atraso**, **Quitado**, **Todas**

O mock atual não tem parcela **Em atraso**. A aba existe e, sem itens, mostra **Nenhuma parcela em atraso.**

Estados vazios:

- Aberto: **Nenhuma parcela em aberto.**
- Quitado: **Nenhuma parcela quitada.**
- Todas: **Nenhuma parcela encontrada.**

## Card da parcela

Cada card mostra:

- `Parcela NN de TT`
- Badge da situação
- **Valor a pagar** ou **Valor pago**, com o total da parcela
- **Vencimento** ou **Pagamento**

Badges:

| Situação da parcela | Badge |
|---------------------|-------|
| Aberto | Aberto |
| Em atraso | Em atraso |
| Pago | Quitado |
| Pix ou boleto gerado na sessão | Aguardando pagamento |

Parcela quitada mostra também:

- Pix: **Pagamento via pix**
- Boleto: **Pagamento via boleto**
- Folha: **Pagamento via desconto em folha**
- Sem forma gravada: **Pagamento confirmado** — caso do contrato concluído `1310001/2026`

O olho ao lado do valor abre **Detalhes do valor**. O tooltip do olho é **Visualizar detalhes do valor**.

## Detalhes do valor

Ordem das linhas:

1. Valor da parcela
2. Correção indexador
3. Valor juros
4. Valor multa
5. Valor desconto (sempre com sinal de menos)
6. Valor total

Mostra o número da parcela, o vencimento e o botão **Fechar**. Escape e o fundo fecham só o modal.

Referência da parcela 10 do `1320001/2026`:

- Valor da parcela: R$ 1.000,00
- Correção indexador: R$ 178,50
- Valor juros: R$ 255,00
- Valor multa: R$ 0,00
- Valor desconto: − R$ 0,00
- Valor total: R$ 1.433,50

## Quem pode pagar individualmente

Ações de Pix, boleto e envio aparecem só na parcela atual, ou na parcela 11 quando o contrato tem 60 parcelas.

**Parcela atual** = menor número ainda não pago.

No `1320001/2026`, a parcela atual inicial é a **10**. A **11** também mostra ações por causa da exceção das 60 parcelas.

Regras adicionais:

- Parcela com **desconto em folha** mostra **Cobrança: Desconto em folha** no lugar de Pix e boleto.
- Parcela já paga não mostra ações de pagamento.
- Depois de gerar Pix ou boleto, o card troca as ações por **Acessar Pix** ou **Acessar boleto**.

## Pagamento individual

**Gerar Pix** ou **Emitir boleto** na parcela:

1. Marca a cobrança como gerada nesta sessão
2. Abre o modal de pagamento com o valor total daquela parcela
3. Ao fechar um modal recém-gerado, mostra o toast **Pix gerado para a parcela** ou **Boleto gerado para a parcela**

O modal de Pix permite copiar o código. O de boleto permite **Baixar PDF** (toast **Download do boleto iniciado**) e copiar o código de barras. Os códigos são demonstrativos.

**Enviar** abre **Enviar por e-mail** e **Enviar por WhatsApp**. O demo só mostra um toast com destino mascarado. Não envia mensagem real.

## Seleção para lote

Não existe botão **Selecionar parcelas**. Parcelas **Aberto** já nascem selecionáveis, com checkbox.

Regras da seleção:

- Só parcela **Aberto** entra no lote
- A seleção é sempre contínua, a partir da primeira parcela elegível
- Marcar uma parcela mais à frente inclui automaticamente as elegíveis anteriores
- Desmarcar uma parcela no meio mantém só as de número menor
- Clique no card, no checkbox, Enter ou Espaço alterna a seleção
- Com seleção, o clique no card não abre os detalhes; o olho continua abrindo

A barra inferior aparece com a seleção e mostra:

- Quantidade: `1 parcela selecionada` ou `N parcelas selecionadas`
- **Total do pagamento**, já com o desconto de antecipação
- **Limpar seleção**
- **Gerar Pix**
- **Emitir boleto**

A barra de lote atual não tem **Enviar**.

Escape com seleção limpa a seleção. Um segundo Escape fecha o drawer. Se um modal estiver aberto, o Escape do drawer não fecha o drawer.

## Confirmação do lote

**Gerar Pix** ou **Emitir boleto** na barra abre a confirmação.

- Título: **Confirmar pagamento via Pix** ou **Confirmar pagamento via boleto**
- Intervalo das parcelas
- **Valor da parcela** ou **Valor das parcelas** = soma de valor + indexador + juros
- **Valor desconto**
- **Valor total**
- Nota com 2+ parcelas: `*Desconto de antecipação aplicado sobre as parcelas antecipadas.`
- Nota com 1 parcela: `*Será gerada uma cobrança com identificação da parcela selecionada.`
- **Cancelar** volta à seleção
- **Confirmar** gera a cobrança e abre o modal de pagamento

O desconto de antecipação está descrito em [02-valores-reembolso.md](./02-valores-reembolso.md).

Ao selecionar as 51 parcelas abertas do `1320001/2026`, o total é **R$ 56.852,25**.

## Depois de gerar a cobrança

- As parcelas do lote passam a **Aguardando pagamento**
- Lote com mais de uma parcela vira um único card: `Parcelas 10 e 11 de 60` ou `Parcelas 10 a 12 de 60`
- O card do lote mostra **Valor do pagamento**, vencimento da primeira parcela e **Pagamento único referente a N parcelas antecipadas.**
- **Acessar Pix** / **Acessar boleto** reabre a mesma cobrança, sem novo toast de geração

## Cobrança pendente

Enquanto existir Pix ou boleto gerado e ainda não pago nesta sessão:

- Nova seleção de parcela em aberto abre o aviso **Antecipação indisponível**
- Texto: **Quite a cobrança em aberto antes de gerar uma nova antecipação.**
- **Entendi**, X, Escape ou o fundo fecham o aviso

O demo não marca a parcela como paga depois do Pix ou do boleto. A cobrança permanece pendente até recarregar a página.

## Clique no card quando não dá para selecionar

Parcela paga, em atraso, ou já em cobrança: o clique no card abre **Detalhes do valor**.

## Persistência

Seleção, cobrança gerada e toasts valem só enquanto o drawer e a sessão da página existirem. Recarregar volta ao mock inicial.
