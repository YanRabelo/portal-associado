import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Mail, Send, X } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import {
  formatarMoeda,
  valorTotalLote,
  valorTotalParcela,
  type Beneficio,
  type Parcela,
  type SituacaoParcela,
} from '../data/beneficios'
import {
  formatarIntervaloParcelas,
  numerosElegiveisLote,
  toggleSelecaoParcela,
} from '../utils/selecaoParcelas'
import { StatusBadge } from './StatusBadge'
import { PagamentoModal, type TipoPagamento } from './PagamentoModal'
import { DetalhesValorModal } from './DetalhesValorModal'
import { ConfirmacaoLoteModal } from './ConfirmacaoLoteModal'
import { AvisoDialog } from './AvisoDialog'
import { SuccessToast } from './SuccessToast'
import './ReembolsoDrawer.css'

const AVISO_COBRANCA_PENDENTE =
  'Quite a cobrança em aberto antes de gerar uma nova antecipação.'

const TOOLTIP_VALOR = 'Visualizar detalhes do valor'

type Filtro = 'Aberto' | 'Em atraso' | 'Quitado' | 'Todas'
type ConfirmacaoLote = { tipo: TipoPagamento; parcelas: Parcela[] }
type CobrancaGerada = { tipo: TipoPagamento; numeros: number[] }

export function ReembolsoDrawer({
  beneficio,
  onClose,
  filtroInicial = 'Aberto',
}: {
  beneficio: Beneficio
  onClose: () => void
  filtroInicial?: Filtro
}) {
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial)
  const [pagamento, setPagamento] = useState<{
    tipo: TipoPagamento
    parcelas: Parcela[]
    recemGerado?: boolean
  } | null>(null)
  const [detalhes, setDetalhes] = useState<Parcela | null>(null)
  const [enviarAberto, setEnviarAberto] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [toastSucesso, setToastSucesso] = useState<string | null>(null)
  const [selecionadas, setSelecionadas] = useState<number[]>([])
  const [confirmacao, setConfirmacao] = useState<ConfirmacaoLote | null>(null)
  const [avisoCobrancaPendente, setAvisoCobrancaPendente] = useState(false)
  /** Parcelas com Pix/boleto já gerado na sessão (demo), com o lote associado. */
  const [cobrancasGeradas, setCobrancasGeradas] = useState<Record<number, CobrancaGerada>>({})

  const abertas = beneficio.parcelas.filter((p) => p.situacao === 'Aberto')
  const atrasadas = beneficio.parcelas.filter((p) => p.situacao === 'Em atraso')
  const quitadas = beneficio.parcelas.filter((p) => p.situacao === 'Pago')
  const total = beneficio.parcelas.length
  const temCobrancaPendente = Object.keys(cobrancasGeradas).length > 0
  const elegiveis = useMemo(() => {
    if (temCobrancaPendente) return []
    return numerosElegiveisLote(beneficio.parcelas).filter((n) => !cobrancasGeradas[n])
  }, [beneficio.parcelas, cobrancasGeradas, temCobrancaPendente])

  /** Próxima parcela a pagar: menor número ainda não quitado (ordem sequencial). */
  const numeroParcelaAtual = beneficio.parcelas
    .filter((p) => p.situacao !== 'Pago')
    .sort((a, b) => a.numero - b.numero)[0]?.numero

  const visiveis =
    filtro === 'Todas'
      ? beneficio.parcelas
      : filtro === 'Quitado'
        ? quitadas
        : filtro === 'Em atraso'
          ? atrasadas
          : abertas

  const parcelasSelecionadas = useMemo(
    () =>
      beneficio.parcelas
        .filter((p) => selecionadas.includes(p.numero) && p.situacao === 'Aberto')
        .sort((a, b) => a.numero - b.numero),
    [beneficio.parcelas, selecionadas],
  )

  const valorLote = valorTotalLote(parcelasSelecionadas)
  const temSelecao = parcelasSelecionadas.length > 0

  /** Lista da UI: parcelas do mesmo lote viram um único card de cobrança. */
  const itensVisiveis = useMemo(() => {
    const vistos = new Set<number>()
    const itens: Array<
      | { tipo: 'parcela'; parcela: Parcela }
      | { tipo: 'cobranca'; cobranca: CobrancaGerada; parcelas: Parcela[] }
    > = []

    for (const parcela of visiveis) {
      if (vistos.has(parcela.numero)) continue

      const cobranca = cobrancasGeradas[parcela.numero]
      if (cobranca && cobranca.numeros.length > 1) {
        const parcelasLote = beneficio.parcelas
          .filter((p) => cobranca.numeros.includes(p.numero))
          .sort((a, b) => a.numero - b.numero)
        for (const n of cobranca.numeros) vistos.add(n)
        itens.push({ tipo: 'cobranca', cobranca, parcelas: parcelasLote })
        continue
      }

      vistos.add(parcela.numero)
      itens.push({ tipo: 'parcela', parcela })
    }

    return itens
  }, [visiveis, cobrancasGeradas, beneficio.parcelas])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (detalhes || pagamento || confirmacao || avisoCobrancaPendente) return
      if (selecionadas.length > 0) {
        setSelecionadas([])
        return
      }
      onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, detalhes, pagamento, confirmacao, avisoCobrancaPendente, selecionadas.length])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

  const alternarSelecao = (numero: number) => {
    if (temCobrancaPendente) {
      setAvisoCobrancaPendente(true)
      return
    }
    setSelecionadas(toggleSelecaoParcela(selecionadas, numero, elegiveis))
  }

  const validarLoteAtual = (): Parcela[] | null => {
    const validas = beneficio.parcelas
      .filter((p) => selecionadas.includes(p.numero) && p.situacao === 'Aberto')
      .sort((a, b) => a.numero - b.numero)

    if (validas.length === 0) {
      setToast('Nenhuma parcela em aberto na seleção. Atualize e tente novamente.')
      setSelecionadas([])
      return null
    }

    if (validas.length !== selecionadas.length) {
      const validasNums = validas.map((p) => p.numero)
      setSelecionadas(validasNums)
      setToast('Algumas parcelas mudaram de situação e foram removidas da seleção.')
      return null
    }

    return validas
  }

  const marcarCobrancaGerada = (parcelas: Parcela[], tipo: TipoPagamento) => {
    const numeros = parcelas.map((p) => p.numero).sort((a, b) => a - b)
    const cobranca: CobrancaGerada = { tipo, numeros }
    setCobrancasGeradas((atual) => {
      const proxima = { ...atual }
      for (const n of numeros) proxima[n] = cobranca
      return proxima
    })
    setSelecionadas((atual) => atual.filter((n) => !numeros.includes(n)))
  }

  const abrirCobrancaGerada = (cobranca: CobrancaGerada) => {
    const parcelas = beneficio.parcelas
      .filter((p) => cobranca.numeros.includes(p.numero))
      .sort((a, b) => a.numero - b.numero)
    if (parcelas.length === 0) return
    setPagamento({ tipo: cobranca.tipo, parcelas, recemGerado: false })
  }

  const iniciarAcaoLote = (tipo: TipoPagamento) => {
    const validas = validarLoteAtual()
    if (!validas) return
    setConfirmacao({ tipo, parcelas: validas })
  }

  const confirmarLote = () => {
    if (!confirmacao) return
    const validas = beneficio.parcelas
      .filter(
        (p) =>
          confirmacao.parcelas.some((c) => c.numero === p.numero) && p.situacao === 'Aberto',
      )
      .sort((a, b) => a.numero - b.numero)

    if (validas.length !== confirmacao.parcelas.length) {
      setConfirmacao(null)
      setSelecionadas(validas.map((p) => p.numero))
      setToast('A seleção foi atualizada. Confira as parcelas e tente novamente.')
      return
    }

    const tipo = confirmacao.tipo
    setConfirmacao(null)
    marcarCobrancaGerada(validas, tipo)
    setPagamento({ tipo, parcelas: validas, recemGerado: true })
  }

  const tabs: { id: Filtro; label: string; count: number }[] = [
    { id: 'Aberto', label: 'Aberto', count: abertas.length },
    { id: 'Em atraso', label: 'Em atraso', count: atrasadas.length },
    { id: 'Quitado', label: 'Quitado', count: quitadas.length },
    { id: 'Todas', label: 'Todas', count: total },
  ]

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-titulo">
        <header className="drawer__header">
          <div className="drawer__heading">
            <div className="drawer__title-row">
              <div>
                <h2 id="drawer-titulo">{beneficio.nome}</h2>
                <p className="drawer__contrato">Contrato N° {beneficio.contrato}</p>
              </div>
              <button type="button" className="drawer__close" aria-label="Fechar" onClick={onClose}>
                <img src="/assets/icon-close-drawer.svg" alt="" width={20} height={20} />
              </button>
            </div>

            <div className="drawer__tabs" role="tablist" aria-label="Filtrar parcelas">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filtro === tab.id}
                  className={`drawer__tab${filtro === tab.id ? ' is-active' : ''}`}
                  onClick={() => setFiltro(tab.id)}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>
          </div>
        </header>

        <div className={`drawer__body${temSelecao ? ' has-lote-bar' : ''}`}>
          {visiveis.length === 0 && (
            <p className="drawer__vazio">
              {filtro === 'Aberto'
                ? 'Nenhuma parcela em aberto.'
                : filtro === 'Em atraso'
                  ? 'Nenhuma parcela em atraso.'
                  : filtro === 'Quitado'
                    ? 'Nenhuma parcela quitada.'
                    : 'Nenhuma parcela encontrada.'}
            </p>
          )}

          {itensVisiveis.map((item) =>
            item.tipo === 'cobranca' ? (
              <CobrancaLoteCard
                key={`cobranca-${item.cobranca.numeros.join('-')}`}
                cobranca={item.cobranca}
                parcelas={item.parcelas}
                totalParcelas={total}
                onVerCobranca={() => abrirCobrancaGerada(item.cobranca)}
              />
            ) : (
              <ParcelaCard
                key={item.parcela.numero}
                parcela={item.parcela}
                total={total}
                selecionada={selecionadas.includes(item.parcela.numero)}
                podeSelecionar={
                  item.parcela.situacao === 'Aberto' &&
                  !cobrancasGeradas[item.parcela.numero] &&
                  !temCobrancaPendente
                }
                onToggleSelecao={() => alternarSelecao(item.parcela.numero)}
                onSelecaoBloqueada={
                  temCobrancaPendente &&
                  item.parcela.situacao === 'Aberto' &&
                  !cobrancasGeradas[item.parcela.numero]
                    ? () => setAvisoCobrancaPendente(true)
                    : undefined
                }
                cobrancaGerada={cobrancasGeradas[item.parcela.numero]}
                onVerCobranca={
                  cobrancasGeradas[item.parcela.numero]
                    ? () => abrirCobrancaGerada(cobrancasGeradas[item.parcela.numero])
                    : undefined
                }
                podePagar={
                  !temCobrancaPendente &&
                  (item.parcela.numero === numeroParcelaAtual ||
                    (item.parcela.numero === 11 &&
                      total === 60 &&
                      item.parcela.situacao !== 'Pago'))
                }
                enviarAberto={enviarAberto === item.parcela.numero}
                onToggleEnviar={() =>
                  setEnviarAberto((atual) =>
                    atual === item.parcela.numero ? null : item.parcela.numero,
                  )
                }
                onCloseEnviar={() => setEnviarAberto(null)}
                onPix={() => {
                  marcarCobrancaGerada([item.parcela], 'pix')
                  setPagamento({
                    tipo: 'pix',
                    parcelas: [item.parcela],
                    recemGerado: true,
                  })
                }}
                onBoleto={() => {
                  marcarCobrancaGerada([item.parcela], 'boleto')
                  setPagamento({
                    tipo: 'boleto',
                    parcelas: [item.parcela],
                    recemGerado: true,
                  })
                }}
                onDetalhes={() => setDetalhes(item.parcela)}
                onToast={setToast}
              />
            ),
          )}
        </div>

        {temSelecao && (
          <footer className="drawer__lote-bar" aria-live="polite">
            <div className="drawer__lote-resumo">
              <div className="drawer__lote-linha">
                <strong className="drawer__lote-titulo">
                  {parcelasSelecionadas.length}{' '}
                  {parcelasSelecionadas.length === 1 ? 'parcela selecionada' : 'parcelas selecionadas'}
                </strong>
                <button
                  type="button"
                  className="drawer__lote-limpar"
                  aria-label="Limpar seleção"
                  onClick={() => setSelecionadas([])}
                >
                  <X size={18} strokeWidth={2} aria-hidden />
                </button>
              </div>
              <div className="drawer__lote-linha drawer__lote-linha--total">
                <span className="drawer__lote-total-label">Total do pagamento</span>
                <strong className="drawer__lote-total-valor">{formatarMoeda(valorLote)}</strong>
              </div>
            </div>
            <div className="drawer__lote-acoes">
              <button
                type="button"
                className="drawer__lote-btn drawer__lote-btn--primary"
                onClick={() => iniciarAcaoLote('pix')}
              >
                Gerar Pix
              </button>
              <button
                type="button"
                className="drawer__lote-btn drawer__lote-btn--secondary"
                onClick={() => iniciarAcaoLote('boleto')}
              >
                Emitir boleto
              </button>
            </div>
          </footer>
        )}
      </aside>

      {confirmacao && (
        <ConfirmacaoLoteModal
          parcelas={confirmacao.parcelas}
          tipo={confirmacao.tipo}
          onCancelar={() => setConfirmacao(null)}
          onConfirmar={confirmarLote}
        />
      )}

      {pagamento && (
        <PagamentoModal
          tipo={pagamento.tipo}
          parcelas={pagamento.parcelas}
          contrato={beneficio.contrato}
          onClose={() => {
            const tipo = pagamento.tipo
            const qtd = pagamento.parcelas.length
            const avisouGeracao = pagamento.recemGerado
            setPagamento(null)
            setSelecionadas([])
            if (!avisouGeracao) return
            setToastSucesso(
              tipo === 'pix'
                ? qtd > 1
                  ? 'Pix gerado para as parcelas selecionadas'
                  : 'Pix gerado para a parcela'
                : qtd > 1
                  ? 'Boleto gerado para as parcelas selecionadas'
                  : 'Boleto gerado para a parcela',
            )
          }}
          onToast={setToast}
        />
      )}

      {detalhes && (
        <DetalhesValorModal
          parcela={detalhes}
          totalParcelas={total}
          onClose={() => setDetalhes(null)}
        />
      )}

      {avisoCobrancaPendente && (
        <AvisoDialog
          titulo="Antecipação indisponível"
          mensagem={AVISO_COBRANCA_PENDENTE}
          onClose={() => setAvisoCobrancaPendente(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}

      {toastSucesso && (
        <SuccessToast message={toastSucesso} onClose={() => setToastSucesso(null)} />
      )}
    </>
  )
}

function badgeParcela(
  situacao: SituacaoParcela,
  cobrancaGerada?: CobrancaGerada,
): 'Aberto' | 'Em atraso' | 'Quitado' | 'Para pagamento' | 'Aguardando pagamento' {
  if (situacao === 'Pago') return 'Quitado'
  if (cobrancaGerada) return 'Aguardando pagamento'
  return situacao
}

function rotuloPagamentoQuitado(parcela: Parcela): string {
  if (parcela.formaPagamento === 'pix') return 'Pagamento via pix'
  if (parcela.formaPagamento === 'boleto') return 'Pagamento via boleto'
  if (parcela.formaPagamento === 'desconto_folha' || parcela.descontoEmFolha) {
    return 'Pagamento via desconto em folha'
  }
  return 'Pagamento confirmado'
}

function CobrancaLoteCard({
  cobranca,
  parcelas,
  totalParcelas,
  onVerCobranca,
}: {
  cobranca: CobrancaGerada
  parcelas: Parcela[]
  totalParcelas: number
  onVerCobranca: () => void
}) {
  const intervalo = formatarIntervaloParcelas(cobranca.numeros)
  const total = valorTotalLote(parcelas)
  const vencimento = parcelas[0]?.data

  return (
    <article className="parcela-card" aria-label={`Cobrança das parcelas ${intervalo}`}>
      <div className="parcela-card__top">
        <div className="parcela-card__titulo">
          <span className="parcela-card__numero">
            Parcelas {intervalo} de {String(totalParcelas).padStart(2, '0')}
          </span>
        </div>
        <StatusBadge status="Aguardando pagamento" />
      </div>

      <div className="parcela-card__info">
        <div className="parcela-card__valor-block">
          <span>Valor do pagamento</span>
          <strong>{formatarMoeda(total)}</strong>
        </div>
        <div className="parcela-card__vencimento">
          <span>Vencimento</span>
          <strong>{vencimento}</strong>
        </div>
      </div>

      <p className="parcela-card__lote-nota">
        Pagamento único referente a {parcelas.length} parcelas antecipadas.
      </p>

      <div className="parcela-card__divider" />
      <div className="parcela-card__cobranca">
        <button type="button" className="parcela-btn parcela-btn--primary" onClick={onVerCobranca}>
          {cobranca.tipo === 'pix' ? (
            <img src="/assets/icon-pix-qr.svg" alt="" width={14} height={14} />
          ) : (
            <img src="/assets/icon-boleto.svg" alt="" width={14} height={14} />
          )}
          {cobranca.tipo === 'pix' ? 'Acessar Pix' : 'Acessar boleto'}
        </button>
      </div>
    </article>
  )
}

function ParcelaCard({
  parcela,
  total,
  selecionada,
  podeSelecionar,
  onToggleSelecao,
  onSelecaoBloqueada,
  cobrancaGerada,
  onVerCobranca,
  podePagar,
  enviarAberto,
  onToggleEnviar,
  onCloseEnviar,
  onPix,
  onBoleto,
  onDetalhes,
  onToast,
}: {
  parcela: Parcela
  total: number
  selecionada: boolean
  podeSelecionar: boolean
  onToggleSelecao: () => void
  onSelecaoBloqueada?: () => void
  cobrancaGerada?: CobrancaGerada
  onVerCobranca?: () => void
  podePagar: boolean
  enviarAberto: boolean
  onToggleEnviar: () => void
  onCloseEnviar: () => void
  onPix: () => void
  onBoleto: () => void
  onDetalhes: () => void
  onToast: (msg: string) => void
}) {
  const quitada = parcela.situacao === 'Pago'
  const mostrarAcoes = !quitada && podePagar && !cobrancaGerada
  const menuRef = useRef<HTMLDivElement>(null)
  const eyeRef = useRef<HTMLButtonElement>(null)
  const [tooltipPos, setTooltipPos] = useState<{ left: number; top: number } | null>(null)

  useEffect(() => {
    if (!enviarAberto) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onCloseEnviar()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [enviarAberto, onCloseEnviar])

  useEffect(() => {
    if (!tooltipPos) return
    const hide = () => setTooltipPos(null)
    window.addEventListener('scroll', hide, true)
    window.addEventListener('resize', hide)
    return () => {
      window.removeEventListener('scroll', hide, true)
      window.removeEventListener('resize', hide)
    }
  }, [tooltipPos])

  const showTooltip = () => {
    const el = eyeRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setTooltipPos({
      left: rect.left + rect.width / 2,
      top: rect.top - 8,
    })
  }

  const hideTooltip = () => setTooltipPos(null)

  const onCardClick = () => {
    if (podeSelecionar) onToggleSelecao()
    else if (onSelecaoBloqueada) onSelecaoBloqueada()
    else onDetalhes()
  }

  const stop = (e: React.MouseEvent) => e.stopPropagation()

  return (
    <article
      className={`parcela-card${selecionada ? ' is-selected' : ''}${
        podeSelecionar ? ' is-selectable' : ' is-clickable'
      }`}
      onClick={onCardClick}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        onCardClick()
      }}
      role="button"
      tabIndex={0}
      aria-pressed={podeSelecionar ? selecionada : undefined}
      aria-label={
        podeSelecionar
          ? `${selecionada ? 'Desmarcar' : 'Selecionar'} parcela ${parcela.numero}`
          : `Ver detalhes da parcela ${parcela.numero}`
      }
    >
      <div className="parcela-card__top">
        <div className="parcela-card__titulo">
          {podeSelecionar && (
            <label className="parcela-card__check" onClick={stop}>
              <input
                type="checkbox"
                checked={selecionada}
                onChange={onToggleSelecao}
                aria-label={`Selecionar parcela ${parcela.numero}`}
              />
              <span aria-hidden />
            </label>
          )}
          <span className="parcela-card__numero">
            Parcela {String(parcela.numero).padStart(2, '0')} de {String(total).padStart(2, '0')}
          </span>
        </div>
        <StatusBadge status={badgeParcela(parcela.situacao, cobrancaGerada)} />
      </div>

      <div className="parcela-card__info">
        <div className="parcela-card__valor-block">
          <span>{quitada ? 'Valor pago' : 'Valor a pagar'}</span>
          <strong>
            <button
              ref={eyeRef}
              type="button"
              className="parcela-eye"
              aria-label={TOOLTIP_VALOR}
              onMouseEnter={showTooltip}
              onMouseLeave={hideTooltip}
              onFocus={showTooltip}
              onBlur={hideTooltip}
              onClick={(e) => {
                stop(e)
                hideTooltip()
                onDetalhes()
              }}
            >
              <img src="/assets/icon-eye-valor.svg" alt="" width={14} height={14} />
            </button>
            {tooltipPos &&
              createPortal(
                <span
                  className="parcela-eye-tooltip"
                  role="tooltip"
                  style={{ left: tooltipPos.left, top: tooltipPos.top }}
                >
                  {TOOLTIP_VALOR}
                </span>,
                document.body,
              )}
            {formatarMoeda(valorTotalParcela(parcela))}
          </strong>
        </div>
        <div className="parcela-card__vencimento">
          <span>{quitada ? 'Pagamento' : 'Vencimento'}</span>
          <strong>{parcela.data}</strong>
        </div>
      </div>

      {quitada && (
        <>
          <div className="parcela-card__divider" />
          <p className="parcela-card__confirmado">{rotuloPagamentoQuitado(parcela)}</p>
        </>
      )}

      {!quitada && cobrancaGerada && onVerCobranca && (
        <>
          <div className="parcela-card__divider" />
          <div className="parcela-card__cobranca" onClick={stop}>
            <button
              type="button"
              className="parcela-btn parcela-btn--primary"
              onClick={onVerCobranca}
            >
              {cobrancaGerada.tipo === 'pix' ? (
                <img src="/assets/icon-pix-qr.svg" alt="" width={14} height={14} />
              ) : (
                <img src="/assets/icon-boleto.svg" alt="" width={14} height={14} />
              )}
              {cobrancaGerada.tipo === 'pix' ? 'Acessar Pix' : 'Acessar boleto'}
            </button>
          </div>
        </>
      )}

      {mostrarAcoes && (
        <>
          <div className="parcela-card__divider" />
          {parcela.descontoEmFolha ? (
            <p className="parcela-card__folha">Cobrança: Desconto em folha</p>
          ) : (
            <div className="parcela-card__acoes" onClick={stop}>
              <div className="parcela-card__pagamentos">
                <button type="button" className="parcela-btn parcela-btn--primary" onClick={onPix}>
                  <img src="/assets/icon-pix-qr.svg" alt="" width={14} height={14} />
                  Gerar Pix
                </button>
                <button type="button" className="parcela-btn" onClick={onBoleto}>
                  <img src="/assets/icon-boleto.svg" alt="" width={14} height={14} />
                  Emitir boleto
                </button>
              </div>

              <div className="parcela-enviar" ref={menuRef}>
                <button
                  type="button"
                  className="parcela-btn"
                  aria-expanded={enviarAberto}
                  aria-haspopup="menu"
                  onClick={onToggleEnviar}
                >
                  <Send size={14} strokeWidth={2} aria-hidden />
                  Enviar
                  <ChevronDown
                    size={14}
                    strokeWidth={2}
                    aria-hidden
                    className={enviarAberto ? 'parcela-enviar__chevron is-open' : 'parcela-enviar__chevron'}
                  />
                </button>
                {enviarAberto && (
                  <div className="parcela-enviar__menu" role="menu">
                    <button
                      type="button"
                      role="menuitem"
                      className="parcela-enviar__item"
                      onClick={() => {
                        onToast(`Cobrança da parcela ${parcela.numero} enviada para pe•••@email.com`)
                        onCloseEnviar()
                      }}
                    >
                      <Mail size={16} strokeWidth={2} aria-hidden />
                      Enviar por e-mail
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="parcela-enviar__item"
                      onClick={() => {
                        onToast(
                          `Cobrança da parcela ${parcela.numero} enviada para (61) 9••••-4321 via WhatsApp`,
                        )
                        onCloseEnviar()
                      }}
                    >
                      <FaWhatsapp size={16} aria-hidden />
                      Enviar por WhatsApp
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </article>
  )
}
