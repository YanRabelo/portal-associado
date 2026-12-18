export type Etapa = 'Concessão' | 'Reembolso'
export type SituacaoBeneficio = 'Concessão' | 'Aberto' | 'Concluído'
export type SituacaoParcela = 'Para pagamento' | 'Aberto' | 'Em atraso' | 'Pago'

/** Situações do fluxo de prorrogação (demo). */
export type SituacaoProrrogacao =
  | 'disponivel'
  | 'aguardando_assinatura'
  | 'assinatura_concluida'
  | 'em_analise'
  | 'aguardando_termo'
  | 'efetivada'

export interface Prorrogacao {
  situacao: SituacaoProrrogacao
  /** Link mock da Carta de Intenção no Mútua Signer. */
  linkAssinatura: string
  notificadoEm: string
  /** Data limite da manifestação (dd/mm/aaaa). */
  prazoLimite: string
}

export type FormaPagamentoParcela = 'pix' | 'boleto' | 'desconto_folha'

export interface Parcela {
  numero: number
  data: string
  situacao: SituacaoParcela
  valor: number
  correcao: number
  multa: number
  juros: number
  desconto: number
  descontoEmFolha: boolean
  /** Data de pagamento; null quando ainda não pago. */
  pagamento: string | null
  /** Meio usado no pagamento (parcelas quitadas). */
  formaPagamento: FormaPagamentoParcela | null
}

export interface Beneficio {
  contrato: string
  nome: string
  etapa: Etapa
  valor: number
  saldo: number
  situacao: SituacaoBeneficio
  parcelas: Parcela[]
  /** Presente quando o contrato é elegível à prorrogação (demo). */
  prorrogacao?: Prorrogacao
}

function gerarParcelas(
  etapa: Etapa,
  total: number,
  valorParcela: number,
  primeiraData: [mes: number, ano: number],
  pagas: number,
  descontoEmFolha: (numero: number) => boolean = () => false,
  comCorrecao = true,
): Parcela[] {
  const [mes, ano] = primeiraData
  const pendente: SituacaoParcela = etapa === 'Concessão' ? 'Para pagamento' : 'Aberto'
  const passoCorrecao = (valorParcela * 0.72) / Math.max(total - 1, 1)
  return Array.from({ length: total }, (_, i) => {
    const vencimento = new Date(ano, mes - 1 + i, 10)
    const pago = i < pagas
    const emFolha = etapa === 'Reembolso' && descontoEmFolha(i + 1)
    const formaPagamento: FormaPagamentoParcela | null = !pago
      ? null
      : emFolha
        ? 'desconto_folha'
        : etapa === 'Reembolso'
          ? i % 2 === 0
            ? 'pix'
            : 'boleto'
          : null
    return {
      numero: i + 1,
      data: vencimento.toLocaleDateString('pt-BR'),
      situacao: pago ? 'Pago' : pendente,
      // Valor da parcela é fixo no contrato; a correção (e o valor a pagar) diminui ao longo das parcelas.
      valor: valorParcela,
      correcao: comCorrecao
        ? Math.round(Math.max(0, valorParcela * 0.72 - i * passoCorrecao) * 100) / 100
        : 0,
      multa: 0,
      juros: 0,
      desconto: 0,
      descontoEmFolha: emFolha,
      pagamento: pago
        ? new Date(ano, mes - 1 + i, 20 - (i % 5)).toLocaleDateString('pt-BR')
        : null,
      formaPagamento,
    }
  })
}

export const valorTotalParcela = (parcela: Parcela) =>
  parcela.valor + parcela.correcao + parcela.multa + parcela.juros - parcela.desconto

/**
 * Demo: ao antecipar 2+ parcelas em lote, aplica desconto de 50% sobre a correção
 * das parcelas além da primeira (abate o custo de correção futura).
 */
export function descontoAntecipacaoLote(parcelas: Parcela[]): number {
  const ordenadas = [...parcelas].sort((a, b) => a.numero - b.numero)
  const descontoBase = ordenadas.reduce((s, p) => s + p.desconto, 0)
  if (ordenadas.length <= 1) return descontoBase

  const correcaoAntecipadas = ordenadas.slice(1).reduce((s, p) => s + p.correcao, 0)
  const descontoAntecipacao = Math.round(correcaoAntecipadas * 0.5 * 100) / 100
  return Math.round((descontoBase + descontoAntecipacao) * 100) / 100
}

export function resumoValoresLote(parcelas: Parcela[]) {
  const valor = parcelas.reduce((s, p) => s + p.valor, 0)
  const correcao = parcelas.reduce((s, p) => s + p.correcao, 0)
  const multa = parcelas.reduce((s, p) => s + p.multa, 0)
  const juros = parcelas.reduce((s, p) => s + p.juros, 0)
  const desconto = descontoAntecipacaoLote(parcelas)
  const total = Math.round((valor + correcao + multa + juros - desconto) * 100) / 100
  return { valor, correcao, multa, juros, desconto, total }
}

export function valorTotalLote(parcelas: Parcela[]) {
  return resumoValoresLote(parcelas).total
}

/** Converte data dd/mm/aaaa para Date local. */
function parseDataBr(valor: string): Date | null {
  const [dia, mes, ano] = valor.split('/').map(Number)
  if (!dia || !mes || !ano) return null
  return new Date(ano, mes - 1, dia)
}

export const formatarDataBr = (data: Date) => data.toLocaleDateString('pt-BR')

function dataPagamentoPenultima(beneficio: Beneficio): Date | null {
  if (beneficio.parcelas.length < 2) return null
  const penultima = beneficio.parcelas[beneficio.parcelas.length - 2]
  return parseDataBr(penultima.pagamento ?? penultima.data)
}

/**
 * Data limite da manifestação.
 * Usa `prorrogacao.prazoLimite` quando definido; senão, 30 dias após o pagamento
 * (ou vencimento) da penúltima parcela de concessão.
 */
export function dataLimiteProrrogacao(beneficio: Beneficio): string | null {
  if (beneficio.prorrogacao?.prazoLimite) return beneficio.prorrogacao.prazoLimite
  const base = dataPagamentoPenultima(beneficio)
  if (!base) return null
  const limite = new Date(base)
  limite.setDate(limite.getDate() + 30)
  return formatarDataBr(limite)
}

/**
 * Prazo para reconsiderar após “Não tenho interesse”:
 * 15 dias após o pagamento da penúltima parcela de concessão.
 */
export function dataReconsiderarProrrogacao(beneficio: Beneficio): string | null {
  const base = dataPagamentoPenultima(beneficio)
  if (!base) return null
  const limite = new Date(base)
  limite.setDate(limite.getDate() + 15)
  return formatarDataBr(limite)
}

function criarBeneficio(
  dados: Omit<Beneficio, 'saldo' | 'situacao'> & { situacao?: SituacaoBeneficio },
): Beneficio {
  const saldo = dados.parcelas
    .filter((p) => p.situacao !== 'Pago')
    .reduce((soma, p) => soma + valorTotalParcela(p), 0)
  const situacao: SituacaoBeneficio =
    dados.situacao ??
    (saldo === 0
      ? 'Concluído'
      : dados.etapa === 'Concessão'
        ? 'Concessão'
        : 'Aberto')
  const { situacao: _omit, ...rest } = dados
  return { ...rest, saldo, situacao }
}

const NOMES_BENEFICIOS = [
  'Ajuda mútua',
  'Equipe Bem - Aquisição de veículo',
  'Equipa Bem - Aquisição de imóveis',
  'Equipe Bem - Catástrofes',
  'Equipa BIM',
  'Férias mais',
  'Auxílio Creche',
  'Auxílio Maternidade',
] as const

/** Listagem temporária com 5 contratos (mix das 3 situações). */
export const beneficios: Beneficio[] = [
  criarBeneficio({
    contrato: '1320001/2026',
    nome: NOMES_BENEFICIOS[1],
    etapa: 'Reembolso',
    valor: 60000,
    // Parcela 10: Pix/boleto; parcela 11: desconto em folha (demo)
    parcelas: gerarParcelas('Reembolso', 60, 1014.3, [1, 2026], 9, (n) => n === 11),
  }),
  // Ajuda Mútua RB1 · elegível à prorrogação (demo — penúltima paga em 24/11/2026)
  criarBeneficio({
    contrato: '1320002/2026',
    nome: 'Ajuda Mútua - RB1',
    etapa: 'Concessão',
    valor: 6060,
    parcelas: (() => {
      const parcelas = gerarParcelas('Concessão', 6, 1010, [10, 2026], 5, () => false, false)
      const penultima = parcelas[parcelas.length - 2]
      penultima.pagamento = '24/11/2026'
      return parcelas
    })(),
    prorrogacao: {
      situacao: 'disponivel',
      linkAssinatura: 'https://mutuasigner.com/ABC123XYZ',
      notificadoEm: '24/11/2026',
      prazoLimite: '24/12/2026',
    },
  }),
  criarBeneficio({
    contrato: '1310002/2026',
    nome: NOMES_BENEFICIOS[2],
    etapa: 'Concessão',
    valor: 7420,
    parcelas: gerarParcelas('Concessão', 7, 1060, [10, 2026], 2),
  }),
  criarBeneficio({
    contrato: '1310003/2026',
    nome: NOMES_BENEFICIOS[6],
    etapa: 'Concessão',
    valor: 8880,
    parcelas: gerarParcelas('Concessão', 8, 1110, [10, 2026], 2),
  }),
  criarBeneficio({
    contrato: '1310001/2026',
    nome: NOMES_BENEFICIOS[5],
    etapa: 'Concessão',
    valor: 6060,
    parcelas: gerarParcelas('Concessão', 6, 1010, [10, 2026], 6, () => false, false),
  }),
]

export const formatarMoeda = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatarParcelas = (pagas: number, total: number) =>
  `${String(pagas).padStart(2, '0')} de ${String(total).padStart(2, '0')}`

/**
 * Demo: após assinatura do Termo Aditivo, contrato passa a 12 parcelas com 5 pagas (05 de 12).
 */
export function aplicarProrrogacaoEfetivada(beneficio: Beneficio): Beneficio {
  const valorParcela = beneficio.parcelas[0]?.valor ?? beneficio.valor / 12
  const parcelas = gerarParcelas(
    beneficio.etapa,
    12,
    valorParcela,
    [10, 2026],
    5,
    () => false,
    beneficio.etapa === 'Concessão' ? false : true,
  )
  const saldo = parcelas
    .filter((p) => p.situacao !== 'Pago')
    .reduce((soma, p) => soma + valorTotalParcela(p), 0)
  return {
    ...beneficio,
    parcelas,
    saldo,
    prorrogacao: beneficio.prorrogacao
      ? { ...beneficio.prorrogacao, situacao: 'efetivada' }
      : beneficio.prorrogacao,
  }
}
