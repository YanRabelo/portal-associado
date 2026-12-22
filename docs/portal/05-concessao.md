# Concessão e contrato concluído

**Escopo:** `ConcessaoDrawer` e o uso do drawer de reembolso no contrato concluído  
**Comportamento:** estado atual do demo

## Drawer de concessão

Abre pelo menu **Parcelas** quando a etapa interna é **Concessão** e o benefício ainda não está **Concluído**.

O drawer mostra:

- Nome do benefício e `Contrato N° …`
- Um card por parcela, na ordem do contrato
- `Parcela NN de TT`
- Badge **Pago** ou **Para pagamento**
- **Valor a receber** = valor da parcela, sem indexador e sem juros
- **Prev. de pagamento**

Não há filtro, pagamento, detalhes do valor nem seleção em lote.

Fecha no X, no fundo escuro ou com Escape.

## Contratos de concessão no demo

| Contrato | Parcelas | Valor da parcela no drawer | Correção no saldo da listagem |
|----------|----------|----------------------------|-------------------------------|
| `1320002/2026` | 05 de 06 | R$ 1.010,00 | Não |
| `1310002/2026` | 02 de 07 | R$ 1.060,00 | Sim, regra demo antiga |
| `1310003/2026` | 02 de 08 | R$ 1.110,00 | Sim, regra demo antiga |
| `1310001/2026` | 06 de 06 | — | Contrato concluído |

No RB1, a penúltima parcela foi paga em `24/11/2026`. Essa data alimenta os prazos da prorrogação.

## Contrato concluído

`1310001/2026` está **Concluído**, com saldo zero e rótulo **a reembolsar**.

- **Parcelas** abre o drawer de **reembolso**, já no filtro **Quitado**
- **Extrato** aparece no menu
- Todas as parcelas estão pagas. Como a etapa interna é concessão, o mock não grava Pix, boleto nem folha; o card quitado mostra **Pagamento confirmado**.

O drawer de concessão não é usado nesse contrato.

## Extrato do contrato concluído

Contratos em situação **Concessão** não têm **Extrato** no menu. O concluído `1310001/2026` tem.

Nesse extrato:

- Tipo do benefício: **Concessão**
- Saldo: **Valor a receber**, mesmo com a listagem usando o rótulo **a reembolsar**
- Quitação: usa o saldo, porque a regra de lote vale só para etapa **Reembolso**
