import {
  beneficios,
  calcularParcelasReembolso,
  correcaoCombinada,
  descontoAntecipacaoLote,
  dividirCorrecaoDemo,
  resumoValoresLote,
  valorTotalLote,
  valorTotalParcela,
} from './beneficios'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

const split618 = dividirCorrecaoDemo(618.89)
assert(split618.correcao === 340.39, 'indexador 55% de 618.89')
assert(split618.juros === 278.5, 'juros = combinado − indexador')
assert(Math.round((split618.correcao + split618.juros) * 100) / 100 === 618.89, 'soma fecha 618.89')

const splitZero = dividirCorrecaoDemo(0)
assert(splitZero.correcao === 0 && splitZero.juros === 0, 'combinado 0')

const reembolso = beneficios.find((b) => b.contrato === '1320001/2026')
assert(reembolso, 'contrato reembolso')
const p1 = reembolso!.parcelas[0]
assert(p1.valor === 1000, 'parcela 1 amortização')
assert(p1.correcao === 210, 'parcela 1 INPC')
assert(p1.juros === 300, 'parcela 1 juros')
assert(Math.round(valorTotalParcela(p1) * 100) / 100 === 1510, 'parcela 1 total')

const p10 = reembolso!.parcelas[9]
assert(p10.numero === 10, 'parcela 10')
assert(p10.valor === 1000, 'parcela 10 amortização')
assert(p10.correcao === 178.5, 'parcela 10 indexador')
assert(p10.juros === 255, 'parcela 10 juros')
assert(correcaoCombinada(p10) === 433.5, 'parcela 10 combinado')
assert(Math.round(valorTotalParcela(p10) * 100) / 100 === 1433.5, 'parcela 10 total')

const p11 = reembolso!.parcelas[10]
assert(p11.valor === 1000, 'parcela 11 amortização')
assert(p11.correcao === 175, 'parcela 11 indexador')
assert(p11.juros === 250, 'parcela 11 juros')
assert(correcaoCombinada(p11) === 425, 'parcela 11 combinado')

const p60 = reembolso!.parcelas[59]
assert(p60.correcao === 3.5 && p60.juros === 5, 'parcela 60 encargos finais')
assert(Math.round(valorTotalParcela(p60) * 100) / 100 === 1008.5, 'parcela 60 total')

const exemplo = calcularParcelasReembolso({
  valorAprovado: 9966.72,
  totalParcelas: 24,
  inpcMedio: 0.35,
  taxaJuros: 0.5,
  periodoCarencia: 0,
  totalValorConcessao: 1805.3,
})
assert(exemplo[0].valor === 415.28, 'exemplo amortização')
assert(exemplo[0].correcao === 34.88, 'exemplo INPC parcela 1')
assert(exemplo[0].juros === 49.83, 'exemplo taxa parcela 1')
assert(exemplo[0].concessao === 75.22, 'exemplo concessão por parcela')
assert(exemplo[1].correcao === 33.43, 'exemplo INPC parcela 2')
assert(exemplo[1].juros === 47.75, 'exemplo taxa parcela 2')
assert(exemplo[23].correcao === 1.53, 'exemplo INPC parcela 24')
assert(exemplo[23].juros === 1.99, 'exemplo taxa parcela 24')

const semCorrecao = beneficios.find((b) => b.contrato === '1320002/2026')
assert(semCorrecao, 'contrato sem correção')
assert(
  semCorrecao!.parcelas.every((p) => p.correcao === 0 && p.juros === 0),
  'sem correção: indexador e juros 0',
)

const desconto = descontoAntecipacaoLote([p10, p11])
assert(desconto === 212.5, '50% do combinado da parcela 11')

const resumo = resumoValoresLote([p10, p11])
assert(
  Math.round(resumo.juros * 100) / 100 === Math.round((p10.juros + p11.juros) * 100) / 100,
  'resumo juros',
)
assert(
  Math.round((resumo.valor + resumo.correcao + resumo.juros) * 100) / 100 ===
    Math.round((p10.valor + p11.valor + 433.5 + 425) * 100) / 100,
  'valor das parcelas inclui juros',
)

const abertas = reembolso!.parcelas.filter((p) => p.situacao === 'Aberto')
assert(abertas.length === 51, '51 parcelas abertas')
assert(valorTotalLote(abertas) === 56852.25, 'quitação = lote de todas as parcelas abertas')

console.log('beneficios.check.ts ok')
