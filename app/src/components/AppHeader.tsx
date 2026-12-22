import { Check } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNotificacoes, type NotificacaoAssinatura } from '../context/NotificacoesContext'
import './AppHeader.css'

const navItems = [
  { label: 'Inicio', icon: '/assets/nav-inicio.svg', hasMenu: false },
  { label: 'Associado', icon: '/assets/nav-associado.svg', hasMenu: true, active: true },
  { label: 'Beneficios', icon: '/assets/nav-beneficios.svg', hasMenu: true },
  { label: 'Serviços', icon: '/assets/nav-servicos.svg', hasMenu: true },
  { label: 'Outros', icon: '/assets/nav-outros.svg', hasMenu: true },
]

function tituloNotificacao(item: NotificacaoAssinatura) {
  if (item.variant === 'termo') return 'Assinatura do Termo Aditivo pendente'
  if (item.variant === 'acompanhamento') return 'Acompanhamento das assinaturas pendente'
  if (item.variant === 'efetivada') return 'Prorrogação efetivada'
  if (item.variant === 'assinatura_signatario') {
    return item.papelSignatario === 'composicao_renda'
      ? 'Composição de renda assinou o Termo Aditivo'
      : 'Testemunha assinou o Termo Aditivo'
  }
  return 'Prorrogação disponível'
}

function rotuloPrazo(variant: NotificacaoAssinatura['variant'], dataLimite: string) {
  if (variant === 'disponivel') return `Manifestar interesse até ${dataLimite}`
  if (variant === 'assinatura_signatario' || variant === 'efetivada') return null
  return `Assinar até ${dataLimite}`
}

function ListaNotificacoes({
  items,
  isLida,
  onSelecionar,
  onClose,
}: {
  items: NotificacaoAssinatura[]
  isLida: (id: string) => boolean
  onSelecionar: (item: NotificacaoAssinatura) => void
  onClose: () => void
}) {
  return (
    <ul className="notificacoes__lista">
      {items.map((item) => {
        const lida = isLida(item.id)
        const isInformativa =
          item.variant === 'disponivel' ||
          item.variant === 'efetivada' ||
          item.variant === 'assinatura_signatario'
        const prazo = item.dataLimite ? rotuloPrazo(item.variant, item.dataLimite) : null
        return (
          <li key={item.id}>
            <button
              type="button"
              className={`notificacoes__item${lida ? ' is-lida' : ''}${
                isInformativa ? ' is-disponivel' : ''
              }`}
              role="menuitem"
              onClick={() => {
                onClose()
                onSelecionar(item)
              }}
            >
              <span className="notificacoes__item-status" aria-hidden>
                {!lida && <span className="notificacoes__dot" />}
              </span>
              <span className="notificacoes__item-icon" aria-hidden>
                <img
                  src={
                    isInformativa
                      ? '/assets/icon-info-prorrogacao-notif.svg'
                      : '/assets/icon-info-notificacao.svg'
                  }
                  alt=""
                  width={16}
                  height={16}
                />
              </span>
              <span className="notificacoes__item-main">
                <span className="notificacoes__item-top">
                  <span className="notificacoes__item-title">{tituloNotificacao(item)}</span>
                  {item.data && <time className="notificacoes__item-data">{item.data}</time>}
                </span>
                <span className="notificacoes__item-meta">
                  {item.signatarioNome ?? item.nome} · Contrato nº {item.contrato}
                </span>
                {prazo && <span className="notificacoes__item-prazo">{prazo}</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function AppHeader() {
  const {
    notificacoes,
    naoLidas,
    isLida,
    marcarTodasComoLidas,
    onSelecionar,
  } = useNotificacoes()
  const [painelAberto, setPainelAberto] = useState(false)
  const painelRef = useRef<HTMLDivElement>(null)

  const novas = useMemo(
    () => notificacoes.filter((item) => !isLida(item.id)),
    [notificacoes, isLida],
  )
  const visualizadas = useMemo(
    () => notificacoes.filter((item) => isLida(item.id)),
    [notificacoes, isLida],
  )

  useEffect(() => {
    if (!painelAberto) return
    const onPointerDown = (event: PointerEvent) => {
      if (!painelRef.current?.contains(event.target as Node)) {
        setPainelAberto(false)
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPainelAberto(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [painelAberto])

  return (
    <header className="app-header">
      <div className="app-header__left">
        <img className="app-header__logo" src="/assets/logo-mutua360.png" alt="Mútua 360" />
        <span className="app-header__divider" />
        <nav className="app-header__nav">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`app-header__nav-item${item.active ? ' is-active' : ''}`}
            >
              <img src={item.icon} alt="" width={16} height={16} />
              <span>{item.label}</span>
              {item.hasMenu && (
                <img
                  src={item.active ? '/assets/chevron-active.svg' : '/assets/chevron.svg'}
                  alt=""
                  width={16}
                  height={16}
                />
              )}
            </button>
          ))}
        </nav>
      </div>

      <div className="app-header__right">
        <div className="app-header__session">
          <div className="theme-switch" role="group" aria-label="Tema">
            <span className="theme-switch__thumb" />
            <img className="theme-switch__sun" src="/assets/timer-sun.svg" alt="" width={16} height={16} />
            <img className="theme-switch__moon" src="/assets/timer-moon.svg" alt="" width={16} height={16} />
          </div>
          <div className="app-header__icons">
            <button type="button" className="icon-circle" aria-label="Configurações">
              <img src="/assets/icon-config.svg" alt="" width={30} height={30} />
            </button>
            <div className="notificacoes" ref={painelRef}>
              <button
                type="button"
                className="icon-circle notificacoes__trigger"
                aria-label={
                  naoLidas > 0
                    ? `Notificações, ${naoLidas} não lidas`
                    : 'Notificações'
                }
                aria-expanded={painelAberto}
                aria-haspopup="true"
                onClick={() => setPainelAberto((aberto) => !aberto)}
              >
                <img src="/assets/icon-notification.svg" alt="" width={30} height={30} />
                {naoLidas > 0 && (
                  <span className="notificacoes__badge" aria-hidden>
                    {naoLidas > 9 ? '9+' : naoLidas}
                  </span>
                )}
              </button>

              {painelAberto && (
                <div className="notificacoes__painel" role="menu" aria-label="Notificações">
                  <header className="notificacoes__header">
                    <h2>Notificações</h2>
                    {naoLidas > 0 && (
                      <button
                        type="button"
                        className="notificacoes__marcar"
                        onClick={marcarTodasComoLidas}
                      >
                        <Check size={14} strokeWidth={2.5} />
                        Marcar como lidas
                      </button>
                    )}
                  </header>

                  {notificacoes.length === 0 ? (
                    <p className="notificacoes__vazio">Nenhuma notificação no momento</p>
                  ) : (
                    <div className="notificacoes__corpo">
                      <ListaNotificacoes
                        items={[...novas, ...visualizadas]}
                        isLida={isLida}
                        onSelecionar={onSelecionar}
                        onClose={() => setPainelAberto(false)}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <span className="app-header__divider" />
        <button type="button" className="cta-button">
          <img src="/assets/icon-plus.svg" alt="" width={16} height={16} />
          Solicitar Benefício
        </button>
        <span className="app-header__divider" />
        <div className="user-info">
          <img className="user-info__avatar" src="/assets/avatar.png" alt="" />
          <div className="user-info__text">
            <p className="user-info__name">Pedro Lauro</p>
            <p className="user-info__role">Associado</p>
          </div>
          <img className="user-info__chevron" src="/assets/chevron-user.svg" alt="" width={20} height={20} />
        </div>
      </div>
    </header>
  )
}
