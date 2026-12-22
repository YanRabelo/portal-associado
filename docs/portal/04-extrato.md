# Extrato do benefício

**Escopo:** `ExtratoBeneficio`  
**Comportamento:** estado atual do demo

## O que a tela faz

O extrato substitui a listagem e mostra os dados do contrato, a tabela de parcelas e os totais. Abre pelo menu **Extrato** quando a situação é **Aberto** ou **Concluído**.

**Voltar**, Escape ou o botão de retorno devolvem a listagem.

## Cabeçalho da página

- Título: **Extrato de benefício**
- Texto: **Consulte os dados do contrato e confira a evolução financeira do seu benefício.**
- **Imprimir** chama a impressão do navegador
- **Enviar** abre **Enviar por e-mail** e **Enviar por WhatsApp**. No demo, a escolha só fecha o menu.

Essas ações somem na impressão.

## Dados do contrato

- Contrato, nome do benefício e tipo: **Reembolsável** ou **Concessão**
- Associado: nome, CPF, inscrição, tipo e e-mail
- Parcelas: quantidade total
- Concessão: data fixa do demo `30/01/2026`
- Valor contratado
- Situação do extrato: badge **Regular**
- Saldo: **Valor a reembolsar** no reembolso, **Valor a receber** nos demais

No `1320001/2026`, **Valor a reembolsar** é o saldo **R$ 62.271,00**.

## Tabela

Uma linha por parcela, pagas e em aberto.

Colunas, nesta ordem:

1. Parcelas
2. Valor da parcela
3. Correção indexador
4. Valor juros
5. Valor multa
6. Valor desconto
7. Vencimento
8. Pagamento
9. Valor total

Pagamento vazio aparece como `—`. Desconto aparece com sinal de menos.

Em tela larga, a tabela cabe no card e a coluna **Valor total** aparece junto das demais. Em tela estreita, a tabela rola na horizontal até essa coluna.

Os valores da linha são os mesmos de **Detalhes do valor**. No `1320001/2026`, a parcela 10 mostra R$ 1.000,00, R$ 178,50, R$ 255,00 e total R$ 1.433,50.

## Totais

O rodapé soma **todas** as parcelas do contrato, inclusive as já pagas:

- Valor da parcela
- Correção indexador
- Valor juros
- Valor multa
- Valor desconto
- Valor total

No `1320001/2026`:

| Total | Valor |
|-------|--------|
| Valor da parcela | R$ 60.000,00 |
| Correção indexador | R$ 6.405,00 |
| Valor juros | R$ 9.150,00 |
| Valor multa | R$ 0,00 |
| Valor desconto | − R$ 0,00 |
| Valor total | R$ 75.555,00 |

## Quitação

Texto:

> Obs.: O valor para quitação na data de hoje é de **R$ …**. Para quitar o benefício, entre em contato com a Mútua do seu Estado.

No reembolso, esse valor é o total do lote de todas as parcelas **Aberto** ou **Em atraso**, com o desconto de antecipação. No `1320001/2026`: **R$ 56.852,25**, o mesmo total ao selecionar todas as parcelas em aberto.

Nos demais casos, a observação usa o saldo do benefício.

A quitação e o **Valor a reembolsar** podem ser diferentes: o saldo não desconta a antecipação; a quitação desconta.

## Rodapé

- `Extrato de benefício emitido em dd/mm/aaaa às hh:mm`
- `www.mutua.com.br`
- Telefone `(61) 3348-0222`
