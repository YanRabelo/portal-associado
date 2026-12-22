# Detalhes do valor — Correção indexador e juros

**Data:** 2026-12-22  
**Escopo:** demo em `app/src` — modal **Detalhes do valor**, extrato do benefício e soma de **Valor das parcelas** na confirmação de lote  
**Abordagem:** 1 — cada parcela guarda correção indexador e juros em campos separados

## Objetivo

Substituir o valor único de correção por dois componentes do contrato:

- **Correção indexador**
- **Valor juros**

A soma dos dois continua igual ao antigo **Valor correção**. O valor a pagar da parcela, o saldo e o total do extrato permanecem os mesmos.

Na parcela 10 do contrato `1320001/2026`, o antigo valor era **R$ 618,89**. Depois da divisão: **Correção indexador R$ 340,39** + **Valor juros R$ 278,50** = **R$ 618,89**. O total da parcela continua **R$ 1.633,19**.

## Decisões

| Tema | Decisão |
|------|---------|
| Modelo | `Parcela.correcao` passa a ser só a correção indexador; `Parcela.juros` passa a ser os juros do contrato |
| Divisão demo | Cerca de 55% indexador e 45% juros sobre o valor combinado atual |
| Arredondamento | Indexador arredondado em centavos; juros = combinado − indexador, para a soma fechar |
| Sem correção | Os dois campos ficam `0` |
| Total da parcela | `valor + correcao + juros + multa − desconto` (fórmula atual) |
| Desconto de antecipação | Continua 50% sobre **indexador + juros** das parcelas antecipadas além da primeira |
| Modal | Mostra os dois campos; **Valor juros** fica logo abaixo de **Correção indexador** |
| Extrato | Duas colunas e dois totais: **Correção indexador** e **Juros** |
| Confirmação de lote | Sem linhas novas: **Valor das parcelas** já soma principal + indexador + juros |
| Código | Só `app/src` |

## Dados

`gerarParcelas` calcula o combinado atual da correção demo. Em seguida divide:

1. `correcao` = arredondar(`combinado * 0.55`)
2. `juros` = arredondar(`combinado − correcao`)

Quando `comCorrecao` é falso, `correcao` e `juros` permanecem `0`.

Helper de correção combinada, usado no desconto de lote e na confirmação:

`correcao combinada = parcela.correcao + parcela.juros`

`valorTotalParcela` não muda de fórmula. Como a soma dos dois campos replica o combinado antigo, saldo e totais ficam iguais.

`descontoAntecipacaoLote` aplica os 50% sobre a correção combinada das parcelas antecipadas.

`resumoValoresLote` continua devolvendo `correcao` e `juros` separados. A confirmação de lote exibe `valor + correcao + juros` em **Valor das parcelas**.

## Telas

### Detalhes do valor

Ordem das linhas:

1. Valor da parcela
2. Correção indexador
3. Valor juros
4. Valor multa
5. Valor desconto
6. Valor total

Rótulos e valores vêm de `parcela.valor`, `parcela.correcao`, `parcela.juros`, `parcela.multa` e `parcela.desconto`. O modal é o mesmo para qualquer parcela que abra **Detalhes do valor**.

### Extrato

Tabela, nesta ordem de colunas:

1. Parcelas
2. Valor
3. Correção indexador
4. Juros
5. Multa
6. Vencimento
7. Pagamento
8. Total

Rodapé de totais:

- Valor
- Correção indexador
- Juros
- Multa
- Total

### Confirmação de lote

Layout atual permanece:

- Valor da(s) parcela(s) = principal + correção indexador + juros
- Valor desconto
- Valor total

Correção indexador e juros não aparecem como linhas próprias nessa tela.

## Fora de escopo

- Fórmula real de indexador e juros do backend
- Linhas de correção ou juros na confirmação de lote
- Alterar multa, desconto de parcela ou o valor principal
- Portal legado em `src/` na raiz
- Recalcular histórico de parcelas já pagas com regra diferente da divisão demo

## Verificação

- Parcela 10: **Correção indexador** + **Valor juros** = **R$ 618,89**; total **R$ 1.633,19**
- Modal na ordem combinada
- Extrato com as duas colunas; soma das colunas fecha com o total antigo de correção
- Confirmação de lote sem linhas extras; **Valor das parcelas** inclui juros
- Antecipação em lote: desconto e total iguais aos de hoje
