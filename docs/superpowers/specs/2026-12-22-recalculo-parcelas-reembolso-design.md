# Recálculo das parcelas de reembolso — contrato 1320001/2026

**Data:** 2026-12-22  
**Escopo:** demo em `app/src` — contrato `1320001/2026`  
**Fonte:** `REGRAS_CALCULO_BENEFICIOS.pdf`, seções 7, 8 e 11  
**API:** nenhuma. O portal calcula os valores localmente.

## Objetivo

Substituir a divisão demo 55/45 das parcelas de reembolso pela regra de cálculo do documento. Detalhes do valor, cards, extrato, lote e quitação passam a mostrar esses valores.

## Parâmetros do demo

| Parâmetro | Valor |
|-----------|--------|
| Contrato | `1320001/2026` |
| `valorAprovado` / saldo devedor | R$ 60.000,00 |
| Parcelas | 60 |
| INPC médio | 0,35% ao mês |
| Taxa de juros | 0,5% ao mês |
| Carência | 0 |
| Encargos de concessão | 0 |
| Parcelas pagas | 9 |
| Parcela 11 | desconto em folha |

Os demais contratos da listagem permanecem como estão.

## Fórmula

Pré-cálculos:

- `parcelaBase = truncar(valorAprovado / totalParcelas, 2)`
- `totalINPC = valorAprovado × (inpcMedio / 100)`
- `totalTaxa = valorAprovado × (taxa / 100)`
- `inpcPorParcela = totalINPC / totalParcelas`
- `taxaPorParcela = totalTaxa / totalParcelas`
- `totalCarencia = 0`
- `concessaoPorParcela = 0`

Parcela `i`:

- amortização = `parcelaBase`, ou o residual na última parcela
- `valorINPC = totalINPC − (inpcPorParcela × (i − 1))`
- `valorTaxa = totalTaxa − (taxaPorParcela × (i − 1))`
- carência da parcela = 0

Mapeamento para a UI:

- **Valor da parcela** = amortização
- **Correção indexador** = INPC
- **Valor juros** = taxa
- **Valor total** = amortização + INPC + juros + multa − desconto

Os componentes gravados na parcela são arredondados em centavos para a soma das linhas fechar com o total.

## Valores de referência

- Parcela 01: R$ 1.000,00 + R$ 210,00 + R$ 300,00 = R$ 1.510,00
- Parcela 10: R$ 1.000,00 + R$ 178,50 + R$ 255,00 = R$ 1.433,50
- Parcela 11: R$ 1.000,00 + R$ 175,00 + R$ 250,00 = R$ 1.425,00
- Parcela 60: R$ 1.000,00 + R$ 3,50 + R$ 5,00 = R$ 1.008,50

O desconto de antecipação em lote continua 50% sobre indexador + juros das parcelas antecipadas além da primeira. A quitação do extrato continua igual ao total ao selecionar todas as parcelas em aberto.

## Fora de escopo

- Chamada de API
- Recalcular RB1, concessão e contrato concluído
- Incluir carência ou concessão neste contrato demo
- Alterar multa
