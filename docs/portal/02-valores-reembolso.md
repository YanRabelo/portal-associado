# Valores do reembolso

**Escopo:** `app/src/data/beneficios.ts`  
**Fonte das regras de cálculo:** `REGRAS_CALCULO_BENEFICIOS.pdf`, seções 7, 8 e 11  
**API:** nenhuma. O portal calcula localmente.

## O que esta parte faz

Define como cada parcela guarda amortização, correção indexador, juros, multa e desconto, e como esses campos viram o valor a pagar, o saldo e o total do lote.

## Campos da parcela

| Campo | Significado na interface |
|-------|--------------------------|
| `valor` | **Valor da parcela** (amortização) |
| `correcao` | **Correção indexador** (INPC) |
| `juros` | **Valor juros** |
| `multa` | **Valor multa** |
| `desconto` | **Valor desconto** da própria parcela |

Valor total da parcela:

```
valor + correção indexador + juros + multa − desconto
```

No demo, multa e desconto da parcela ficam `0`. O desconto de antecipação entra só no pagamento em lote.

## Contrato `1320001/2026`

Este é o único contrato calculado pela regra do documento.

| Parâmetro | Valor |
|-----------|--------|
| Valor aprovado | R$ 60.000,00 |
| Parcelas | 60 |
| INPC médio | 0,35% ao mês |
| Taxa de juros | 0,5% ao mês |
| Carência | 0 |
| Encargos de concessão | 0 |
| Parcelas pagas | 9 |
| Parcela 11 | desconto em folha |

### Pré-cálculo

- `parcelaBase = truncar(valorAprovado / totalParcelas, 2)`
- `totalINPC = arredondar(valorAprovado × INPC / 100, 2)`
- `totalTaxa = arredondar(valorAprovado × taxa / 100, 2)`
- `inpcPorParcela = arredondar(totalINPC / totalParcelas, 2)`
- `taxaPorParcela = arredondar(totalTaxa / totalParcelas, 2)`

Truncar corta em centavos. Arredondar usa o centavo mais próximo.

### Parcela `i`

- Amortização = `parcelaBase`, ou o residual na última parcela: `truncar(valorAprovado − parcelaBase × (n − 1), 2)`
- Correção indexador = `arredondar(totalINPC − inpcPorParcela × (i − 1), 2)`
- Juros = `arredondar(totalTaxa − taxaPorParcela × (i − 1), 2)`

INPC e juros diminuem a cada parcela. A amortização permanece fixa, salvo o residual da última.

Carência e concessão, quando existirem no helper, entram somadas em **Valor juros**. Neste contrato demo os dois são zero.

### Valores de referência

| Parcela | Valor da parcela | Correção indexador | Valor juros | Valor total |
|---------|------------------|--------------------|-------------|-------------|
| 01 | R$ 1.000,00 | R$ 210,00 | R$ 300,00 | R$ 1.510,00 |
| 10 | R$ 1.000,00 | R$ 178,50 | R$ 255,00 | R$ 1.433,50 |
| 11 | R$ 1.000,00 | R$ 175,00 | R$ 250,00 | R$ 1.425,00 |
| 12 | R$ 1.000,00 | R$ 171,50 | R$ 245,00 | R$ 1.416,50 |
| 60 | R$ 1.000,00 | R$ 3,50 | R$ 5,00 | R$ 1.008,50 |

Vencimento: dia 10 de cada mês, a partir de janeiro/2026.  
Pagamento das parcelas pagas: o demo grava o dia `20 − (índice % 5)` do mês de vencimento, ou seja, um dia entre 16 e 20.

Forma de pagamento das 9 parcelas pagas: Pix nas parcelas 01, 03, 05, 07 e 09; boleto nas parcelas 02, 04, 06 e 08. A parcela 11, quando quitada, usaria desconto em folha. No estado inicial ela ainda está em aberto.

## Demais contratos

Os outros contratos continuam com o gerador demo anterior:

- Valor da parcela fixo
- Correção combinada começa em 72% do valor da parcela e cai até zero na última
- Essa correção combinada é dividida em cerca de 55% indexador e 45% juros
- Indexador arredonda em centavos; juros fecha a diferença

`1320002/2026` (RB1) e `1310001/2026` (concluído) foram gerados **sem correção**: indexador e juros ficam `0`.

`1310002/2026` e `1310003/2026` têm correção demo. O drawer de concessão mostra só o valor da parcela. O saldo da listagem soma valor + indexador + juros das parcelas ainda não pagas. Por isso o saldo desses dois contratos fica maior que a soma dos valores a receber visíveis no drawer.

## Saldo

```
saldo = soma do valor total das parcelas que não estão Pago
```

O saldo **não** aplica o desconto de antecipação do lote.

No `1320001/2026`, o saldo em aberto é **R$ 62.271,00**. Esse é o valor da listagem e do campo **Valor a reembolsar** do extrato.

## Desconto de antecipação em lote

Vale para 2 ou mais parcelas:

```
desconto = 50% × (correção indexador + juros) das parcelas antecipadas, exceto a primeira do lote
```

O resultado arredonda em centavos. Com uma parcela só, o desconto de antecipação é zero.

Exemplo no `1320001/2026`:

- Parcelas 10 e 11
- Combinado da 11 = 175,00 + 250,00 = 425,00
- Desconto = 50% de 425,00 = **R$ 212,50**
- Total do lote = 1.433,50 + 1.425,00 − 212,50 = **R$ 2.646,00**

## Quitação

No extrato de reembolso, o valor para quitação na data de hoje é o total do lote de todas as parcelas **Aberto** ou **Em atraso**.

No `1320001/2026`, com as 51 parcelas abertas:

**R$ 56.852,25**

Esse valor é o mesmo da barra de lote ao selecionar todas as parcelas em aberto. Ele é menor que o saldo porque o lote aplica o desconto de antecipação.

## Conferência do helper com o exemplo do PDF

O helper `calcularParcelasReembolso` reproduz o exemplo do documento:

| Entrada | Valor |
|---------|--------|
| Valor aprovado | 9.966,72 |
| Parcelas | 24 |
| INPC | 0,35% |
| Juros | 0,5% |
| Concessão | 1.805,30 |
| Carência | 0 |

Resultados conferidos: amortização 415,28; INPC da parcela 1 = 34,88; taxa da parcela 1 = 49,83; concessão por parcela = 75,22; INPC da parcela 2 = 33,43; taxa da parcela 2 = 47,75; INPC da parcela 24 = 1,53; taxa da parcela 24 = 1,99.

Esse exemplo serve para validar a fórmula. O contrato visível no portal continua sendo o `1320001/2026`.

## Onde os valores aparecem

Os mesmos campos da parcela alimentam:

- Card do drawer de reembolso (**Valor a pagar** / **Valor pago**)
- **Detalhes do valor**
- Extrato
- Confirmação e cobrança de lote

Detalhes de tela: [03-parcelas-reembolso.md](./03-parcelas-reembolso.md) e [04-extrato.md](./04-extrato.md).
