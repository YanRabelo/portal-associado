import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Mail, Send } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import {
  formatarMoeda,
  valorTotalParcela,
  type Beneficio,
  type Parcela,
  type SituacaoParcela,
} from '../data/beneficios'
import { StatusBadge } from './StatusBadge'
import { PagamentoModal, type TipoPagamento } from './PagamentoModal'
import { DetalhesValorModal } from './DetalhesValorModal'
import './ReembolsoDrawer.css'

const TOOLTIP_VALOR = 'Visualizar detalhes do valor'

type Filtro = 'Aberto' | 'Em atraso' | 'Quitado' | 'Todas'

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
  const [pagamento, setPagamento] = useState<{ tipo: TipoPagamento; parcela: Parcela } | null>(null)
  const [detalhes, setDetalhes] = useState<Parcela | null>(null)
  const [enviarAberto, setEnviarAberto] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const abertas = beneficio.parcelas.filter((p) => p.situacao === 'Aberto')
  const atrasadas = beneficio.parcelas.filter((p) => p.situacao === 'Em atraso')
  const quitadas = beneficio.parcelas.filter((p) => p.situacao === 'Pago')
  const total = beneficio.parcelas.length

  const visiveis =
    filtro === 'Todas'
      ? beneficio.parcelas
      : filtro === 'Quitado'
        ? quitadas
        : filtro === 'Em atraso'
          ? atrasadas
          : abertas

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (detalhes || pagamento) return
      onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, detalhes, pagamento])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])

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

        <div className="drawer__body">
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

          {visiveis.map((p) => (
            <ParcelaCard
              key={p.numero}
              parcela={p}
              total={total}
              enviarAberto={enviarAberto === p.numero}
              onToggleEnviar={() =>
                setEnviarAberto((atual) => (atual === p.numero ? null : p.numero))
              }
              onCloseEnviar={() => setEnviarAberto(null)}
              onPix={() => setPagamento({ tipo: 'pix', parcela: p })}
              onBoleto={() => setPagamento({ tipo: 'boleto', parcela: p })}
              onDetalhes={() => setDetalhes(p)}
              onToast={setToast}
            />
          ))}
        </div>
      </aside>

      {pagamento && (
        <PagamentoModal
          tipo={pagamento.tipo}
          parcela={pagamento.parcela}
          contrato={beneficio.contrato}
          onClose={() => setPagamento(null)}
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

      {toast && (
        <div className="toast" role="status">
          <Check size={16} />
          {toast}
        </div>
      )}
    </>
  )
}

function badgeParcela(situacao: SituacaoParcela): 'Aberto' | 'Em atraso' | 'Quitado' | 'Para pagamento' {
  if (situacao === 'Pago') return 'Quitado'
  return situacao
}

function ParcelaCard({
  parcela,
  total,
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
  enviarAberto: boolean
  onToggleEnviar: () => void
  onCloseEnviar: () => void
  onPix: () => void
  onBoleto: () => void
  onDetalhes: () => void
  onToast: (msg: string) => void
}) {
  const quitada = parcela.situacao === 'Pago'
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

  return (
    <article className="parcela-card">
      <div className="parcela-card__top">
        <span className="parcela-card__numero">
          Parcela {String(parcela.numero).padStart(2, '0')} de {String(total).padStart(2, '0')}
        </span>
        <StatusBadge status={badgeParcela(parcela.situacao)} />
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
              onClick={() => {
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
          <span>
            <img src="/assets/icon-calendar-sm.svg" alt="" width={14} height={14} />
            {quitada ? 'Pagamento' : 'Vencimento'}
          </span>
          <strong>{parcela.data}</strong>
        </div>
      </div>

      {!quitada && (
        <>
          <div className="parcela-card__divider" />
          {parcela.descontoEmFolha ? (
            <p className="parcela-card__folha">Cobrança: Desconto em folha</p>
          ) : (
            <div className="parcela-card__acoes">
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
