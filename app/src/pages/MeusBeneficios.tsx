import { useEffect, useMemo, useRef, useState } from 'react'
import {
  aplicarProrrogacaoEfetivada,
  beneficios,
  formatarMoeda,
  formatarParcelas,
  type Beneficio,
  type SituacaoProrrogacao,
} from '../data/beneficios'
import { StatusBadge } from '../components/StatusBadge'
import { ReembolsoDrawer } from '../components/ReembolsoDrawer'
import { ConcessaoDrawer } from '../components/ConcessaoDrawer'
import { ExtratoBeneficio } from '../components/ExtratoBeneficio'
import { ProrrogacaoInformativo } from '../components/ProrrogacaoInformativo'
import { AssinaturaPendenteInformativo } from '../components/AssinaturaPendenteInformativo'
import { RecusarProrrogacaoModal } from '../components/RecusarProrrogacaoModal'
import { CancelarSolicitacaoModal } from '../components/CancelarSolicitacaoModal'
import { AssinaturaEletronicaModal } from '../components/AssinaturaEletronicaModal'
import { DetalhesProrrogacaoModal } from '../components/DetalhesProrrogacaoModal'
import { SolicitacaoEnviadaModal } from '../components/SolicitacaoEnviadaModal'
import { ProrrogacaoEfetivadaModal } from '../components/ProrrogacaoEfetivadaModal'
import { SuccessToast } from '../components/SuccessToast'
import { SolicitarProrrogacao } from './SolicitarProrrogacao'
import './MeusBeneficios.css'

const PAGE_SIZES = [10, 25, 50] as const

const MENU_ITEMS = [
  { label: 'Parcelas', icon: '/assets/icon-menu-parcelas.svg' },
  { label: 'Contrato', icon: '/assets/icon-menu-contrato.svg' },
  { label: 'Extrato', icon: '/assets/icon-menu-extrato.svg' },
] as const

const MENU_PRORROGACAO = {
  label: 'Solicitar prorrogação',
  icon: '/assets/icon-menu-plus.svg',
} as const

const MENU_RECUSAR = {
  label: 'Não tenho interesse',
  icon: '/assets/icon-menu-recusar.svg',
} as const

const MENU_SIGNER = {
  label: 'Acessar Mútua Signer',
  icon: '/assets/icon-menu-signer.svg',
} as const

const MENU_CANCELAR = {
  label: 'Cancelar solicitação',
  icon: '/assets/icon-menu-cancelar.svg',
} as const

const MENU_DETALHES_PRORROGACAO = {
  label: 'Detalhes da prorrogação',
  icon: '/assets/icon-menu-detalhes-prorrogacao.svg',
} as const

const beneficioProrrogavelBase = beneficios.find(
  (b) => b.prorrogacao?.situacao === 'disponivel' || b.prorrogacao?.situacao === 'aguardando_assinatura',
)

const ORDEM_SITUACAO = {
  Aberto: 0,
  Concessão: 1,
  Concluído: 2,
} as const

const CONTRATO_PDF_URL = '/assets/contrato-exemplo.pdf'

const beneficiosOrdenados = [...beneficios].sort(
  (a, b) => ORDEM_SITUACAO[a.situacao] - ORDEM_SITUACAO[b.situacao],
)

function abrirContratoPdf() {
  window.open(CONTRATO_PDF_URL, '_blank', 'noopener,noreferrer')
}

export function MeusBeneficios() {
  const [menuAberto, setMenuAberto] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10)
  const [page, setPage] = useState(1)
  const [reembolso, setReembolso] = useState<Beneficio | null>(null)
  const [concessao, setConcessao] = useState<Beneficio | null>(null)
  const [extrato, setExtrato] = useState<Beneficio | null>(null)
  const [solicitarProrrogacao, setSolicitarProrrogacao] = useState<Beneficio | null>(null)
  const [informativoVisivel, setInformativoVisivel] = useState(true)
  const [recusouProrrogacao, setRecusouProrrogacao] = useState(false)
  const [modalRecusar, setModalRecusar] = useState<Beneficio | null>(null)
  const [modalCancelar, setModalCancelar] = useState<Beneficio | null>(null)
  const [modalAssinatura, setModalAssinatura] = useState<Beneficio | null>(null)
  const [modalDetalhesProrrogacao, setModalDetalhesProrrogacao] = useState<Beneficio | null>(null)
  const [modalSolicitacaoEnviada, setModalSolicitacaoEnviada] = useState<Beneficio | null>(null)
  const [modalProrrogacaoEfetivada, setModalProrrogacaoEfetivada] = useState<Beneficio | null>(null)
  const [toastSucesso, setToastSucesso] = useState<string | null>(null)
  const [situacaoProrrogacao, setSituacaoProrrogacao] = useState<SituacaoProrrogacao>(
    () => beneficioProrrogavelBase?.prorrogacao?.situacao ?? 'disponivel',
  )

  const beneficiosComEstado = useMemo(
    () =>
      beneficiosOrdenados.map((b) => {
        if (!beneficioProrrogavelBase || b.contrato !== beneficioProrrogavelBase.contrato || !b.prorrogacao) {
          return b
        }
        const comSituacao: Beneficio = {
          ...b,
          prorrogacao: { ...b.prorrogacao, situacao: situacaoProrrogacao },
        }
        if (situacaoProrrogacao === 'efetivada') {
          return aplicarProrrogacaoEfetivada(comSituacao)
        }
        return comSituacao
      }),
    [situacaoProrrogacao],
  )

  const beneficioProrrogavel = beneficiosComEstado.find(
    (b) => b.contrato === beneficioProrrogavelBase?.contrato,
  )
  const assinaturaCartaPendente = situacaoProrrogacao === 'aguardando_assinatura'
  const assinaturaTermoPendente = situacaoProrrogacao === 'aguardando_termo'

  const total = beneficiosComEstado.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pageSafe = Math.min(page, totalPages)
  const start = (pageSafe - 1) * pageSize
  const lista = beneficiosComEstado.slice(start, start + pageSize)

  const irPara = (p: number) => setPage(Math.min(totalPages, Math.max(1, p)))
  const abrirRecusar = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalRecusar(beneficio)
  }
  const confirmarRecusa = () => {
    setRecusouProrrogacao(true)
    setInformativoVisivel(false)
    setModalRecusar(null)
  }
  const abrirSolicitarProrrogacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setSolicitarProrrogacao(beneficio)
  }

  const continuarParaAssinatura = (beneficio: Beneficio) => {
    setSolicitarProrrogacao(null)
    setSituacaoProrrogacao('aguardando_assinatura')
    setInformativoVisivel(true)
    setModalAssinatura(beneficio)
    setToastSucesso('Carta de intenção pronta para assinatura.')
  }

  const acessarMutuaSigner = (beneficio: Beneficio) => {
    const link = beneficio.prorrogacao?.linkAssinatura
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
    setModalAssinatura(null)
    setMenuAberto(null)

    if (situacaoProrrogacao === 'aguardando_termo') {
      setSituacaoProrrogacao('efetivada')
      setInformativoVisivel(false)
      setModalProrrogacaoEfetivada(beneficio)
      return
    }

    setSituacaoProrrogacao('em_analise')
    setInformativoVisivel(false)
    setModalSolicitacaoEnviada(beneficio)
  }

  const fecharSolicitacaoEnviada = () => {
    setModalSolicitacaoEnviada(null)
    setSituacaoProrrogacao('aguardando_termo')
    setInformativoVisivel(true)
  }

  const abrirDetalhesProrrogacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalDetalhesProrrogacao(beneficio)
  }

  const abrirCancelarSolicitacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalCancelar(beneficio)
  }

  const confirmarCancelarSolicitacao = () => {
    setSituacaoProrrogacao('disponivel')
    setInformativoVisivel(false)
    setRecusouProrrogacao(true)
    setModalAssinatura(null)
    setModalCancelar(null)
  }

  const beneficioParaDetalhes =
    modalDetalhesProrrogacao &&
    beneficioProrrogavel &&
    modalDetalhesProrrogacao.contrato === beneficioProrrogavel.contrato
      ? beneficioProrrogavel
      : modalDetalhesProrrogacao

  if (solicitarProrrogacao) {
    return (
      <SolicitarProrrogacao
        beneficio={solicitarProrrogacao}
        onClose={() => setSolicitarProrrogacao(null)}
        onContinuarAssinatura={() => continuarParaAssinatura(solicitarProrrogacao)}
      />
    )
  }

  if (extrato) {
    return (
      <>
        <ExtratoBeneficio beneficio={extrato} onClose={() => setExtrato(null)} />
        {reembolso && (
          <ReembolsoDrawer
            beneficio={reembolso}
            onClose={() => setReembolso(null)}
            filtroInicial={reembolso.situacao === 'Concluído' ? 'Quitado' : 'Aberto'}
          />
        )}
        {concessao && <ConcessaoDrawer beneficio={concessao} onClose={() => setConcessao(null)} />}
      </>
    )
  }

  return (
    <>
    <main>
      <section className="page-header">
        <div className="page-header__title">
          <h1>Meus benefícios</h1>
          <p>Listagem dos meus benefícios</p>
        </div>
        <div className="page-header__help">
          <p>
            Precisando de ajuda ou visualizar algum tutorial do nosso sistema? veja agora nosso{' '}
            <a href="#">Manual do sistema</a>
          </p>
          <img src="/assets/icon-help.svg" alt="" width={28} height={28} />
        </div>
      </section>

      <section className="page-content">
        {beneficioProrrogavel && informativoVisivel && assinaturaCartaPendente && (
          <AssinaturaPendenteInformativo
            beneficio={beneficioProrrogavel}
            variant="carta"
            onAcessarSigner={() => acessarMutuaSigner(beneficioProrrogavel)}
          />
        )}
        {beneficioProrrogavel && informativoVisivel && assinaturaTermoPendente && (
          <AssinaturaPendenteInformativo
            beneficio={beneficioProrrogavel}
            variant="termo"
            onAcessarSigner={() => acessarMutuaSigner(beneficioProrrogavel)}
          />
        )}
        {beneficioProrrogavel &&
          informativoVisivel &&
          situacaoProrrogacao === 'disponivel' &&
          !recusouProrrogacao && (
          <ProrrogacaoInformativo
            beneficio={beneficioProrrogavel}
            onSolicitar={() => abrirSolicitarProrrogacao(beneficioProrrogavel)}
            onRecusar={() => abrirRecusar(beneficioProrrogavel)}
          />
        )}

        <div className="beneficios-card">
          <h2 className="beneficios-card__title">Listagem dos benefícios</h2>

          <div className="beneficios-table">
            <div className="beneficios-grid beneficios-grid--head" role="row">
              <span aria-hidden />
              <span>Contrato</span>
              <span>Benefício</span>
              <span>Valor</span>
              <span>Saldo</span>
              <span>Parcelas</span>
              <span>Situação</span>
            </div>

            {lista.map((b) => (
              <BeneficioItem
                key={b.contrato}
                beneficio={b}
                menuAberto={menuAberto === b.contrato}
                onToggleMenu={() =>
                  setMenuAberto((atual) => (atual === b.contrato ? null : b.contrato))
                }
                onCloseMenu={() => setMenuAberto(null)}
                onParcelas={() => {
                  setMenuAberto(null)
                  if (b.situacao === 'Concluído' || b.etapa === 'Reembolso') setReembolso(b)
                  else if (b.etapa === 'Concessão') setConcessao(b)
                }}
                onContrato={() => {
                  setMenuAberto(null)
                  abrirContratoPdf()
                }}
                onExtrato={
                  b.situacao === 'Aberto' || b.situacao === 'Concluído'
                    ? () => {
                        setMenuAberto(null)
                        setExtrato(b)
                      }
                    : undefined
                }
                onSolicitarProrrogacao={
                  b.prorrogacao?.situacao === 'disponivel'
                    ? () => abrirSolicitarProrrogacao(b)
                    : undefined
                }
                onRecusarProrrogacao={
                  b.prorrogacao?.situacao === 'disponivel' && !recusouProrrogacao
                    ? () => abrirRecusar(b)
                    : undefined
                }
                onAcessarSigner={
                  b.prorrogacao?.situacao === 'aguardando_assinatura' ||
                  b.prorrogacao?.situacao === 'aguardando_termo'
                    ? () => {
                        setMenuAberto(null)
                        acessarMutuaSigner(b)
                      }
                    : undefined
                }
                onCancelarSolicitacao={
                  b.prorrogacao?.situacao === 'aguardando_assinatura' ||
                  b.prorrogacao?.situacao === 'em_analise' ||
                  b.prorrogacao?.situacao === 'aguardando_termo'
                    ? () => abrirCancelarSolicitacao(b)
                    : undefined
                }
                onDetalhesProrrogacao={
                  b.prorrogacao?.situacao === 'em_analise' ||
                  b.prorrogacao?.situacao === 'aguardando_termo' ||
                  b.prorrogacao?.situacao === 'efetivada'
                    ? () => abrirDetalhesProrrogacao(b)
                    : undefined
                }
              />
            ))}
          </div>

          <footer className="beneficios-footer">
            <div className="beneficios-pagination-meta">
              <span>Exibir:</span>
              <label className="beneficios-page-size">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value) as (typeof PAGE_SIZES)[number])
                    setPage(1)
                  }}
                  aria-label="Itens por página"
                >
                  {PAGE_SIZES.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
                <img src="/assets/icon-select-chevron.svg" alt="" width={14} height={14} />
              </label>
              <span>
                de <strong>{total}</strong> resultados
              </span>
            </div>

            <nav className="beneficios-pages" aria-label="Paginação">
              <button
                type="button"
                className="beneficios-pages__nav"
                disabled={pageSafe <= 1}
                onClick={() => irPara(pageSafe - 1)}
              >
                <img
                  className="beneficios-pages__chevron is-prev"
                  src="/assets/icon-page-prev.svg"
                  alt=""
                  width={18}
                  height={18}
                />
                Anterior
              </button>
              {paginasVisiveis(pageSafe, totalPages).map((p, i) =>
                p === '…' ? (
                  <span key={`e-${i}`} className="beneficios-pages__dots">
                    …
                  </span>
                ) : (
                  <button
                    key={p}
                    type="button"
                    className={`beneficios-pages__page${p === pageSafe ? ' is-active' : ''}`}
                    aria-current={p === pageSafe ? 'page' : undefined}
                    onClick={() => irPara(p)}
                  >
                    {p}
                  </button>
                ),
              )}
              <button
                type="button"
                className="beneficios-pages__nav is-next"
                disabled={pageSafe >= totalPages}
                onClick={() => irPara(pageSafe + 1)}
              >
                Próximo
                <img
                  className="beneficios-pages__chevron is-next"
                  src="/assets/icon-page-next.svg"
                  alt=""
                  width={18}
                  height={18}
                />
              </button>
            </nav>
          </footer>
        </div>
      </section>

      {reembolso && (
        <ReembolsoDrawer
          beneficio={reembolso}
          onClose={() => setReembolso(null)}
          filtroInicial={reembolso.situacao === 'Concluído' ? 'Quitado' : 'Aberto'}
        />
      )}
      {concessao && <ConcessaoDrawer beneficio={concessao} onClose={() => setConcessao(null)} />}
      {modalRecusar && (
        <RecusarProrrogacaoModal
          beneficio={modalRecusar}
          onClose={() => setModalRecusar(null)}
          onConfirm={confirmarRecusa}
        />
      )}
      {modalCancelar && (
        <CancelarSolicitacaoModal
          beneficio={modalCancelar}
          onClose={() => setModalCancelar(null)}
          onConfirm={confirmarCancelarSolicitacao}
        />
      )}
      {modalAssinatura && (
        <AssinaturaEletronicaModal
          beneficio={modalAssinatura}
          onClose={() => setModalAssinatura(null)}
          onAcessarSigner={() => acessarMutuaSigner(modalAssinatura)}
        />
      )}
      {beneficioParaDetalhes && (
        <DetalhesProrrogacaoModal
          beneficio={beneficioParaDetalhes}
          onClose={() => setModalDetalhesProrrogacao(null)}
        />
      )}
      {modalSolicitacaoEnviada && (
        <SolicitacaoEnviadaModal
          beneficio={modalSolicitacaoEnviada}
          onClose={fecharSolicitacaoEnviada}
          onDetalhes={() => {
            const beneficio = modalSolicitacaoEnviada
            fecharSolicitacaoEnviada()
            abrirDetalhesProrrogacao(beneficio)
          }}
        />
      )}
      {modalProrrogacaoEfetivada && beneficioProrrogavel && (
        <ProrrogacaoEfetivadaModal
          beneficio={beneficioProrrogavel}
          onClose={() => setModalProrrogacaoEfetivada(null)}
          onVisualizarParcelas={() => {
            const b = beneficioProrrogavel
            setModalProrrogacaoEfetivada(null)
            if (b.situacao === 'Concluído' || b.etapa === 'Reembolso') setReembolso(b)
            else if (b.etapa === 'Concessão') setConcessao(b)
          }}
        />
      )}
    </main>
    {toastSucesso && (
      <SuccessToast message={toastSucesso} onClose={() => setToastSucesso(null)} />
    )}
    </>
  )
}

function paginasVisiveis(atual: number, totalPages: number): (number | '…')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  if (atual <= 4) return [1, 2, 3, 4, 5, '…', totalPages]
  if (atual >= totalPages - 3) {
    return [1, '…', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, '…', atual - 1, atual, atual + 1, '…', totalPages]
}

function BeneficioItem({
  beneficio,
  menuAberto,
  onToggleMenu,
  onCloseMenu,
  onParcelas,
  onContrato,
  onExtrato,
  onSolicitarProrrogacao,
  onRecusarProrrogacao,
  onAcessarSigner,
  onCancelarSolicitacao,
  onDetalhesProrrogacao,
}: {
  beneficio: Beneficio
  menuAberto: boolean
  onToggleMenu: () => void
  onCloseMenu: () => void
  onParcelas: () => void
  onContrato: () => void
  onExtrato?: () => void
  onSolicitarProrrogacao?: () => void
  onRecusarProrrogacao?: () => void
  onAcessarSigner?: () => void
  onCancelarSolicitacao?: () => void
  onDetalhesProrrogacao?: () => void
}) {
  const menuRef = useRef<HTMLDivElement>(null)
  const rotuloSaldo =
    beneficio.situacao === 'Concluído' || beneficio.etapa === 'Reembolso'
      ? 'a reembolsar'
      : 'a receber'
  const pagas = beneficio.parcelas.filter((p) => p.situacao === 'Pago').length
  const total = beneficio.parcelas.length
  const situacaoProrrogacao = beneficio.prorrogacao?.situacao
  const elegivelProrrogacao =
    situacaoProrrogacao === 'disponivel' ||
    situacaoProrrogacao === 'aguardando_assinatura' ||
    situacaoProrrogacao === 'aguardando_termo'
  const assinaturaPendente =
    situacaoProrrogacao === 'aguardando_assinatura' || situacaoProrrogacao === 'aguardando_termo'
  const tooltipTexto = assinaturaPendente ? 'Assinatura pendente' : 'Prorrogação disponível'
  const infoIcon = assinaturaPendente
    ? '/assets/icon-assinatura-pendente.svg'
    : '/assets/icon-info.svg'

  useEffect(() => {
    if (!menuAberto) return
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) onCloseMenu()
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [menuAberto, onCloseMenu])

  return (
    <div className="beneficio">
      <div className="beneficios-grid beneficio__row" role="row">
        <div className="beneficio__menu" ref={menuRef}>
          <button
            type="button"
            className="beneficio__menu-btn"
            aria-label="Ações do benefício"
            aria-expanded={menuAberto}
            aria-haspopup="menu"
            onClick={onToggleMenu}
          >
            <img src="/assets/icon-menu-kebab.svg" alt="" width={20} height={20} />
          </button>
          {menuAberto && (
            <BeneficioMenu
              onClose={onCloseMenu}
              onParcelas={onParcelas}
              onContrato={onContrato}
              onExtrato={onExtrato}
              onSolicitarProrrogacao={onSolicitarProrrogacao}
              onRecusarProrrogacao={onRecusarProrrogacao}
              onAcessarSigner={onAcessarSigner}
              onCancelarSolicitacao={onCancelarSolicitacao}
              onDetalhesProrrogacao={onDetalhesProrrogacao}
            />
          )}
        </div>
        <span className="beneficio__contrato">
          {beneficio.contrato}
          {elegivelProrrogacao && (
            <button
              type="button"
              className={`beneficio__info${assinaturaPendente ? ' is-pendente' : ''}`}
              aria-label={tooltipTexto}
            >
              <img src={infoIcon} alt="" width={16} height={16} />
              <span className="beneficio__tooltip" role="tooltip">
                {tooltipTexto}
              </span>
            </button>
          )}
        </span>
        <span className="beneficio__nome">{beneficio.nome}</span>
        <span>{formatarMoeda(beneficio.valor)}</span>
        <span className="beneficio__saldo">
          <strong>{formatarMoeda(beneficio.saldo)}</strong>
          <small>{rotuloSaldo}</small>
        </span>
        <span className="beneficio__parcelas">{formatarParcelas(pagas, total)}</span>
        <span>
          <StatusBadge status={beneficio.situacao} />
        </span>
      </div>
    </div>
  )
}

function BeneficioMenu({
  onClose,
  onParcelas,
  onContrato,
  onExtrato,
  onSolicitarProrrogacao,
  onRecusarProrrogacao,
  onAcessarSigner,
  onCancelarSolicitacao,
  onDetalhesProrrogacao,
}: {
  onClose: () => void
  onParcelas: () => void
  onContrato: () => void
  onExtrato?: () => void
  onSolicitarProrrogacao?: () => void
  onRecusarProrrogacao?: () => void
  onAcessarSigner?: () => void
  onCancelarSolicitacao?: () => void
  onDetalhesProrrogacao?: () => void
}) {
  const temAcoesProrrogacao = Boolean(
    onSolicitarProrrogacao ||
      onRecusarProrrogacao ||
      onAcessarSigner ||
      onCancelarSolicitacao ||
      onDetalhesProrrogacao,
  )
  const itensMenu = MENU_ITEMS.filter(
    ({ label }) => label !== 'Extrato' || Boolean(onExtrato),
  )

  return (
    <div className="beneficio-menu" role="menu">
      <div className="beneficio-menu__group">
        {itensMenu.map(({ label, icon }) => (
          <button
            key={label}
            type="button"
            role="menuitem"
            className="beneficio-menu__item"
            onClick={() => {
              if (label === 'Parcelas') onParcelas()
              else if (label === 'Contrato') onContrato()
              else if (label === 'Extrato') onExtrato?.()
              else onClose()
            }}
          >
            <img src={icon} alt="" width={16} height={16} />
            {label}
          </button>
        ))}
      </div>
      {temAcoesProrrogacao && (
        <>
          <hr className="beneficio-menu__divider" />
          <div className="beneficio-menu__group">
            {onSolicitarProrrogacao && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item"
                onClick={onSolicitarProrrogacao}
              >
                <img src={MENU_PRORROGACAO.icon} alt="" width={16} height={16} />
                {MENU_PRORROGACAO.label}
              </button>
            )}
            {onRecusarProrrogacao && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item beneficio-menu__item--danger"
                onClick={onRecusarProrrogacao}
              >
                <img src={MENU_RECUSAR.icon} alt="" width={16} height={16} />
                {MENU_RECUSAR.label}
              </button>
            )}
            {onAcessarSigner && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item"
                onClick={onAcessarSigner}
              >
                <img src={MENU_SIGNER.icon} alt="" width={16} height={16} />
                {MENU_SIGNER.label}
              </button>
            )}
            {onDetalhesProrrogacao && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item"
                onClick={onDetalhesProrrogacao}
              >
                <img src={MENU_DETALHES_PRORROGACAO.icon} alt="" width={16} height={16} />
                {MENU_DETALHES_PRORROGACAO.label}
              </button>
            )}
            {onCancelarSolicitacao && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item beneficio-menu__item--danger"
                onClick={onCancelarSolicitacao}
              >
                <img src={MENU_CANCELAR.icon} alt="" width={16} height={16} />
                {MENU_CANCELAR.label}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
