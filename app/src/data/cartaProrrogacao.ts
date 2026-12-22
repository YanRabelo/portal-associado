import { ASSOCIADO } from './associado'
import { dataLimiteProrrogacao, type Beneficio } from './beneficios'

export function dataPorExtenso(data: Date): string {
  return data.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function dataCreditoPenultima(beneficio: Beneficio): string | null {
  if (beneficio.parcelas.length < 2) return null
  const penultima = beneficio.parcelas[beneficio.parcelas.length - 2]
  return penultima.pagamento ?? penultima.data
}

export type CartaProrrogacao = {
  mutuaRegional: string
  cidadeUf: string
  dataCarta: string
  processo: string
  nomeAssociado: string
  dataQuintaParcela: string
  dataSextaParcela: string
}

export function montarCartaProrrogacao(
  beneficio: Beneficio,
  agora = new Date(),
): CartaProrrogacao {
  return {
    mutuaRegional: ASSOCIADO.mutuaRegional,
    cidadeUf: ASSOCIADO.cidadeUf,
    dataCarta: dataPorExtenso(agora),
    processo: beneficio.contrato,
    nomeAssociado: ASSOCIADO.nomeCompleto,
    dataQuintaParcela: dataCreditoPenultima(beneficio) ?? '—',
    dataSextaParcela: dataLimiteProrrogacao(beneficio) ?? '—',
  }
}
