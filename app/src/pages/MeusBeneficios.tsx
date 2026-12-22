import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { FilePlusCorner, Signature } from 'lucide-react'
import {
  aplicarProrrogacaoEfetivada,
  beneficios,
  dataLimiteProrrogacao,
  dataReconsiderarProrrogacao,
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
import { RecusarProrrogacaoModal } from '../components/RecusarProrrogacaoModal'
import { useNotificacoes, type NotificacaoAssinatura } from '../context/NotificacoesContext'
import { CancelarSolicitacaoModal } from '../components/CancelarSolicitacaoModal'
import { SignatariosTermoModal } from '../components/SignatariosTermoModal'
import { AcompanhamentoAssinaturasModal } from '../components/AcompanhamentoAssinaturasModal'
import { DetalhesProrrogacaoModal } from '../components/DetalhesProrrogacaoModal'
import { SolicitacaoEnviadaModal } from '../components/SolicitacaoEnviadaModal'
import { SuccessToast } from '../components/SuccessToast'
import { SolicitarProrrogacao } from './SolicitarProrrogacao'
import {
  criarSignatariosIniciais,
  marcarAssociadoAssinado,
  marcarTodosAssinados,
  type Signatario,
} from '../data/signatariosTermo'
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
  label: 'Assinar',
  icon: '/assets/icon-menu-signer.svg',
} as const

const MENU_ACOMPANHAMENTO = {
  label: 'Acompanhar assinaturas',
} as const

const MENU_CANCELAR = {
  label: 'Cancelar solicitação',
  icon: '/assets/icon-menu-cancelar.svg',
} as const

const MENU_DETALHES_PRORROGACAO = {
  label: 'Detalhes da prorrogação',
  icon: '/assets/icon-menu-detalhes-prorrogacao.svg',
} as const

const MENU_TERMO_ADITIVO = {
  label: 'Termo Aditivo',
} as const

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

function abrirTermoAditivoPdf() {
  window.open(CONTRATO_PDF_URL, '_blank', 'noopener,noreferrer')
}

export function MeusBeneficios() {
  const { setNotificacoes, registerSelecionar } = useNotificacoes()
  const [menuAberto, setMenuAberto] = useState<string | null>(null)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(10)
  const [page, setPage] = useState(1)
  const [reembolso, setReembolso] = useState<Beneficio | null>(null)
  const [concessao, setConcessao] = useState<Beneficio | null>(null)
  const [extrato, setExtrato] = useState<Beneficio | null>(null)
  const [solicitarProrrogacao, setSolicitarProrrogacao] = useState<Beneficio | null>(null)
  const [contratosRecusados, setContratosRecusados] = useState<string[]>([])
  const [modalRecusar, setModalRecusar] = useState<Beneficio | null>(null)
  const [modalCancelar, setModalCancelar] = useState<Beneficio | null>(null)
  const [modalSignatarios, setModalSignatarios] = useState<Beneficio | null>(null)
  const [modalAcompanhamento, setModalAcompanhamento] = useState<Beneficio | null>(null)
  const [signatariosPorContrato, setSignatariosPorContrato] = useState<Record<string, Signatario[]>>(
    {},
  )
  const [acompanhamentoVisto, setAcompanhamentoVisto] = useState<Record<string, boolean>>({})
  const [modalDetalhesProrrogacao, setModalDetalhesProrrogacao] = useState<Beneficio | null>(null)
  const [modalSolicitacaoEnviada, setModalSolicitacaoEnviada] = useState<Beneficio | null>(null)
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'info' } | null>(
    null,
  )
  const [situacoesProrrogacao, setSituacoesProrrogacao] = useState<
    Record<string, SituacaoProrrogacao>
  >(() =>
    Object.fromEntries(
      beneficios
        .filter((b) => b.prorrogacao)
        .map((b) => [b.contrato, b.prorrogacao!.situacao]),
    ),
  )

  const atualizarSituacaoProrrogacao = (contrato: string, situacao: SituacaoProrrogacao) => {
    setSituacoesProrrogacao((prev) => ({ ...prev, [contrato]: situacao }))
  }

  const beneficiosComEstado = useMemo(
    () =>
      beneficiosOrdenados.map((b) => {
        if (!b.prorrogacao) return b
        const situacao = situacoesProrrogacao[b.contrato] ?? b.prorrogacao.situacao
        const comSituacao: Beneficio = {
          ...b,
          prorrogacao: { ...b.prorrogacao, situacao },
        }
        if (situacao === 'efetivada') {
          return aplicarProrrogacaoEfetivada(comSituacao)
        }
        return comSituacao
      }),
    [situacoesProrrogacao],
  )

  const beneficiosAssinaturaTermo = useMemo(
    () =>
      beneficiosComEstado.filter((b) => {
        const situacao = b.prorrogacao?.situacao
        return situacao === 'aguardando_termo' || situacao === 'aguardando_assinaturas'
      }),
    [beneficiosComEstado],
  )

  const beneficiosAguardandoAssinaturas = useMemo(
    () =>
      beneficiosComEstado.filter((b) => b.prorrogacao?.situacao === 'aguardando_assinaturas'),
    [beneficiosComEstado],
  )

  const beneficiosEfetivados = useMemo(
    () => beneficiosComEstado.filter((b) => b.prorrogacao?.situacao === 'efetivada'),
    [beneficiosComEstado],
  )

  const signatariosDoContrato = (contrato: string) =>
    signatariosPorContrato[contrato] ?? criarSignatariosIniciais()

  const beneficiosDisponiveis = useMemo(
    () =>
      beneficiosComEstado.filter(
        (b) =>
          b.prorrogacao?.situacao === 'disponivel' &&
          !contratosRecusados.includes(b.contrato),
      ),
    [beneficiosComEstado, contratosRecusados],
  )

  const contratosDisponiveis = useMemo(
    () => beneficiosDisponiveis.map((b) => b.contrato),
    [beneficiosDisponiveis],
  )

  useEffect(() => {
    const itens: NotificacaoAssinatura[] = []

    const pushDisponivel = (
      b: (typeof beneficiosComEstado)[number],
      historica = false,
    ) => {
      itens.push({
        id: `disponivel-${b.contrato}`,
        contrato: b.contrato,
        nome: b.nome,
        variant: 'disponivel',
        dataLimite: dataReconsiderarProrrogacao(b),
        data: b.prorrogacao?.notificadoEm ?? null,
        historica,
      })
    }

    const pushAssinaturas = (b: (typeof beneficiosComEstado)[number]) => {
      const lista = signatariosPorContrato[b.contrato] ?? criarSignatariosIniciais()
      for (const s of lista) {
        if (s.papel === 'associado' || !s.assinado) continue
        itens.push({
          id: `assinou-${b.contrato}-${s.id}`,
          contrato: b.contrato,
          nome: b.nome,
          variant: 'assinatura_signatario',
          dataLimite: null,
          data: b.prorrogacao?.notificadoEm ?? null,
          signatarioNome: s.nomeCompleto,
          papelSignatario: s.papel === 'composicao_renda' ? 'composicao_renda' : 'testemunha',
        })
      }
    }

    for (const b of beneficiosEfetivados) {
      itens.push({
        id: `efetivada-${b.contrato}`,
        contrato: b.contrato,
        nome: b.nome,
        variant: 'efetivada',
        dataLimite: null,
        data: b.prorrogacao?.notificadoEm ?? null,
      })
      pushAssinaturas(b)
      pushDisponivel(b, true)
    }

    for (const b of beneficiosAguardandoAssinaturas) {
      pushAssinaturas(b)
    }

    // Termo primeiro (nova); etapas anteriores ficam abaixo como já vistas.
    for (const b of beneficiosAssinaturaTermo) {
      itens.push({
        id: `termo-${b.contrato}`,
        contrato: b.contrato,
        nome: b.nome,
        variant: 'termo',
        dataLimite: dataLimiteProrrogacao(b),
        data: b.prorrogacao?.notificadoEm ?? null,
      })
      pushDisponivel(b, true)
    }

    // Uma notificação por contrato ainda elegível à prorrogação.
    for (const b of beneficiosDisponiveis) {
      pushDisponivel(b, false)
    }

    setNotificacoes(itens)
  }, [
    beneficiosAssinaturaTermo,
    beneficiosAguardandoAssinaturas,
    beneficiosEfetivados,
    beneficiosDisponiveis,
    signatariosPorContrato,
    setNotificacoes,
  ])

  const total = beneficiosComEstado.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pageSafe = Math.min(page, totalPages)
  const start = (pageSafe - 1) * pageSize
  const lista = beneficiosComEstado.slice(start, start + pageSize)

  const listagemRef = useRef<HTMLDivElement>(null)
  const [contratosDestacados, setContratosDestacados] = useState<string[]>([])

  const irPara = (p: number) => setPage(Math.min(totalPages, Math.max(1, p)))

  const focarContratoNaListagem = (contrato: string) => {
    const idx = beneficiosComEstado.findIndex((b) => b.contrato === contrato)
    if (idx >= 0) {
      setPage(Math.floor(idx / pageSize) + 1)
    }
    setContratosDestacados([contrato])
    window.setTimeout(() => {
      const alvo =
        document.getElementById(`beneficio-row-${contrato}`) ?? listagemRef.current
      alvo?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
    window.setTimeout(() => setContratosDestacados([]), 2800)
  }

  const verNaListagem = () => {
    if (contratosDisponiveis.length === 0) return
    const primeiro = contratosDisponiveis[0]
    const idx = beneficiosComEstado.findIndex((b) => b.contrato === primeiro)
    if (idx >= 0) {
      setPage(Math.floor(idx / pageSize) + 1)
    }
    setContratosDestacados(contratosDisponiveis)
    window.setTimeout(() => {
      const alvo =
        document.getElementById(`beneficio-row-${primeiro}`) ?? listagemRef.current
      alvo?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 50)
    window.setTimeout(() => setContratosDestacados([]), 2800)
  }

  useEffect(() => {
    registerSelecionar((item) => {
      const beneficio = beneficiosComEstado.find((b) => b.contrato === item.contrato)
      if (!beneficio) return

      // Garante a listagem visível para abrir o fluxo (não só marcar como lida).
      setSolicitarProrrogacao(null)
      setExtrato(null)
      setMenuAberto(null)
      setModalRecusar(null)
      setModalCancelar(null)
      setModalDetalhesProrrogacao(null)
      setModalSolicitacaoEnviada(null)
      setModalSignatarios(null)
      setModalAcompanhamento(null)

      if (item.variant === 'efetivada') {
        setConcessao(null)
        setReembolso(null)
        focarContratoNaListagem(beneficio.contrato)
        return
      }

      const situacao = beneficio.prorrogacao?.situacao

      const abrirSignatariosDoContrato = () => {
        setSignatariosPorContrato((prev) =>
          prev[beneficio.contrato]
            ? prev
            : { ...prev, [beneficio.contrato]: criarSignatariosIniciais() },
        )
        setModalSignatarios(beneficio)
      }

      const abrirAcompanhamentoDoContrato = () => {
        if (acompanhamentoVisto[beneficio.contrato]) {
          setSignatariosPorContrato((prev) => ({
            ...prev,
            [beneficio.contrato]: marcarTodosAssinados(
              prev[beneficio.contrato] ?? criarSignatariosIniciais(),
            ),
          }))
        }
        setModalAcompanhamento(beneficio)
      }

      // Mesmo padrão da assinatura: marca como lida (no context) e abre o fluxo,
      // sem remover a notificação da lista.
      if (item.variant === 'disponivel') {
        if (situacao === 'disponivel') {
          focarContratoNaListagem(beneficio.contrato)
          setSolicitarProrrogacao(beneficio)
          return
        }
        focarContratoNaListagem(beneficio.contrato)
        if (situacao === 'aguardando_termo') {
          abrirSignatariosDoContrato()
          return
        }
        if (situacao === 'aguardando_assinaturas') {
          abrirAcompanhamentoDoContrato()
          return
        }
        setModalDetalhesProrrogacao(beneficio)
        return
      }

      focarContratoNaListagem(beneficio.contrato)

      if (item.variant === 'termo' && situacao === 'aguardando_termo') {
        abrirSignatariosDoContrato()
        return
      }

      if (item.variant === 'termo' && situacao === 'aguardando_assinaturas') {
        abrirAcompanhamentoDoContrato()
        return
      }

      if (
        item.variant === 'assinatura_signatario' &&
        (situacao === 'aguardando_assinaturas' || situacao === 'efetivada')
      ) {
        abrirAcompanhamentoDoContrato()
        return
      }

      if (situacao === 'em_analise') {
        setModalDetalhesProrrogacao(beneficio)
      }
    })
  }, [
    acompanhamentoVisto,
    beneficiosComEstado,
    pageSize,
    registerSelecionar,
  ])

  const abrirRecusar = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalRecusar(beneficio)
  }
  const confirmarRecusa = () => {
    if (modalRecusar) {
      setContratosRecusados((prev) =>
        prev.includes(modalRecusar.contrato) ? prev : [...prev, modalRecusar.contrato],
      )
    }
    setModalRecusar(null)
  }
  const abrirSolicitarProrrogacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setSolicitarProrrogacao(beneficio)
  }

  const enviarSolicitacao = (beneficio: Beneficio) => {
    setSolicitarProrrogacao(null)
    atualizarSituacaoProrrogacao(beneficio.contrato, 'em_analise')
    setModalSolicitacaoEnviada(beneficio)
    setToast({ message: 'Solicitação de prorrogação enviada.', variant: 'success' })
  }

  const abrirSignatarios = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalAcompanhamento(null)
    setSignatariosPorContrato((prev) =>
      prev[beneficio.contrato] ? prev : { ...prev, [beneficio.contrato]: criarSignatariosIniciais() },
    )
    setModalSignatarios(beneficio)
  }

  const abrirAcompanhamento = (beneficio: Beneficio) => {
    setMenuAberto(null)
    if (acompanhamentoVisto[beneficio.contrato]) {
      setSignatariosPorContrato((prev) => ({
        ...prev,
        [beneficio.contrato]: marcarTodosAssinados(
          prev[beneficio.contrato] ?? criarSignatariosIniciais(),
        ),
      }))
    }
    setModalAcompanhamento(beneficio)
  }

  const fecharAcompanhamento = () => {
    const beneficio = modalAcompanhamento
    if (!beneficio) return
    const situacaoAtual =
      situacoesProrrogacao[beneficio.contrato] ?? beneficio.prorrogacao?.situacao
    const visto = acompanhamentoVisto[beneficio.contrato]
    setModalAcompanhamento(null)
    if (situacaoAtual === 'efetivada') return
    if (!visto) {
      setAcompanhamentoVisto((prev) => ({ ...prev, [beneficio.contrato]: true }))
      return
    }
    atualizarSituacaoProrrogacao(beneficio.contrato, 'efetivada')
    setToast({
      message: `A prorrogação do benefício ${beneficio.nome} foi efetivada com sucesso.`,
      variant: 'info',
    })
  }

  const acessarCiap = (beneficio: Beneficio) => {
    const link = beneficio.prorrogacao?.linkAssinatura
    if (link) window.open(link, '_blank', 'noopener,noreferrer')
    setMenuAberto(null)
  }

  const acessarMutuaSigner = (beneficio: Beneficio) => {
    acessarCiap(beneficio)
    setModalSignatarios(null)

    const situacaoAtual =
      situacoesProrrogacao[beneficio.contrato] ?? beneficio.prorrogacao?.situacao

    if (situacaoAtual !== 'aguardando_termo') return

    // Primeiro Assinar abre o CIAP; o associado segue Aguardando assinatura.
    atualizarSituacaoProrrogacao(beneficio.contrato, 'aguardando_assinaturas')
  }

  const confirmarAssinaturaAssociado = (beneficio: Beneficio) => {
    acessarCiap(beneficio)
    setSignatariosPorContrato((prev) => ({
      ...prev,
      [beneficio.contrato]: marcarAssociadoAssinado(
        prev[beneficio.contrato] ?? criarSignatariosIniciais(),
      ),
    }))
  }

  const fecharSolicitacaoEnviada = () => {
    // Mantém em_analise: etapa atual = "Análise da solicitação".
    setModalSolicitacaoEnviada(null)
  }

  const abrirDetalhesProrrogacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalDetalhesProrrogacao(beneficio)
  }

  const fecharDetalhesProrrogacao = () => {
    const contrato = modalDetalhesProrrogacao?.contrato
    const situacaoAtual = contrato
      ? situacoesProrrogacao[contrato] ??
        beneficiosComEstado.find((b) => b.contrato === contrato)?.prorrogacao?.situacao
      : undefined
    setModalDetalhesProrrogacao(null)
    // Demo: ao sair dos detalhes em análise, libera o Termo Aditivo.
    if (contrato && situacaoAtual === 'em_analise') {
      atualizarSituacaoProrrogacao(contrato, 'aguardando_termo')
    }
  }

  const abrirCancelarSolicitacao = (beneficio: Beneficio) => {
    setMenuAberto(null)
    setModalCancelar(beneficio)
  }

  const confirmarCancelarSolicitacao = () => {
    if (modalCancelar) {
      atualizarSituacaoProrrogacao(modalCancelar.contrato, 'disponivel')
      setContratosRecusados((prev) =>
        prev.includes(modalCancelar.contrato) ? prev : [...prev, modalCancelar.contrato],
      )
      setSignatariosPorContrato((prev) => {
        const next = { ...prev }
        delete next[modalCancelar.contrato]
        return next
      })
      setAcompanhamentoVisto((prev) => {
        const next = { ...prev }
        delete next[modalCancelar.contrato]
        return next
      })
    }
    setModalSignatarios(null)
    setModalAcompanhamento(null)
    setModalCancelar(null)
  }

  const beneficioParaDetalhes = modalDetalhesProrrogacao
    ? (beneficiosComEstado.find((b) => b.contrato === modalDetalhesProrrogacao.contrato) ??
      modalDetalhesProrrogacao)
    : null

  if (solicitarProrrogacao) {
    return (
      <SolicitarProrrogacao
        beneficio={solicitarProrrogacao}
        onClose={() => setSolicitarProrrogacao(null)}
        onEnviar={() => enviarSolicitacao(solicitarProrrogacao)}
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
        {contratosDisponiveis.length > 0 && (
          <ProrrogacaoInformativo
            contratos={contratosDisponiveis}
            onVerNaListagem={verNaListagem}
          />
        )}

        <div className="beneficios-card" ref={listagemRef}>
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
                destacado={contratosDestacados.includes(b.contrato)}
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
                onTermoAditivo={
                  b.prorrogacao?.situacao === 'efetivada'
                    ? () => {
                        setMenuAberto(null)
                        abrirTermoAditivoPdf()
                      }
                    : undefined
                }
                onExtrato={
                  b.situacao === 'Aberto' || b.situacao === 'Concluído'
                    ? () => {
                        setMenuAberto(null)
                        setExtrato(b)
                      }
                    : undefined
                }
                onSolicitarProrrogacao={
                  b.prorrogacao?.situacao === 'disponivel' &&
                  !contratosRecusados.includes(b.contrato)
                    ? () => abrirSolicitarProrrogacao(b)
                    : undefined
                }
                onRecusarProrrogacao={
                  b.prorrogacao?.situacao === 'disponivel' &&
                  !contratosRecusados.includes(b.contrato)
                    ? () => abrirRecusar(b)
                    : undefined
                }
                onAcessarSigner={
                  b.prorrogacao?.situacao === 'aguardando_termo'
                    ? () => abrirSignatarios(b)
                    : b.prorrogacao?.situacao === 'aguardando_assinaturas' &&
                        !signatariosDoContrato(b.contrato).some(
                          (s) => s.papel === 'associado' && s.assinado,
                        )
                      ? () => confirmarAssinaturaAssociado(b)
                      : undefined
                }
                onAcompanharAssinaturas={
                  b.prorrogacao?.situacao === 'aguardando_assinaturas'
                    ? () => abrirAcompanhamento(b)
                    : undefined
                }
                onCancelarSolicitacao={
                  b.prorrogacao?.situacao === 'em_analise' ||
                  b.prorrogacao?.situacao === 'aguardando_termo' ||
                  (b.prorrogacao?.situacao === 'aguardando_assinaturas' &&
                    !signatariosDoContrato(b.contrato).some(
                      (s) => s.papel === 'associado' && s.assinado,
                    ))
                    ? () => abrirCancelarSolicitacao(b)
                    : undefined
                }
                onDetalhesProrrogacao={
                  b.prorrogacao?.situacao === 'em_analise' ||
                  b.prorrogacao?.situacao === 'aguardando_termo' ||
                  b.prorrogacao?.situacao === 'aguardando_assinaturas' ||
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
      {modalSignatarios && (
        <SignatariosTermoModal
          beneficio={modalSignatarios}
          signatarios={signatariosDoContrato(modalSignatarios.contrato)}
          onChange={(lista) =>
            setSignatariosPorContrato((prev) => ({
              ...prev,
              [modalSignatarios.contrato]: lista,
            }))
          }
          onClose={() => setModalSignatarios(null)}
          onAssinar={() => acessarMutuaSigner(modalSignatarios)}
        />
      )}
      {modalAcompanhamento && (
        <AcompanhamentoAssinaturasModal
          beneficio={modalAcompanhamento}
          signatarios={signatariosDoContrato(modalAcompanhamento.contrato)}
          onClose={fecharAcompanhamento}
        />
      )}
      {beneficioParaDetalhes && (
        <DetalhesProrrogacaoModal
          beneficio={beneficioParaDetalhes}
          onClose={fecharDetalhesProrrogacao}
        />
      )}
      {modalSolicitacaoEnviada && (
        <SolicitacaoEnviadaModal
          beneficio={modalSolicitacaoEnviada}
          onClose={fecharSolicitacaoEnviada}
          onDetalhes={() => {
            const beneficio = modalSolicitacaoEnviada
            setModalSolicitacaoEnviada(null)
            abrirDetalhesProrrogacao(beneficio)
          }}
        />
      )}
    </main>
    {toast && (
      <SuccessToast
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast(null)}
      />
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
  destacado = false,
  menuAberto,
  onToggleMenu,
  onCloseMenu,
  onParcelas,
  onContrato,
  onTermoAditivo,
  onExtrato,
  onSolicitarProrrogacao,
  onRecusarProrrogacao,
  onAcessarSigner,
  onAcompanharAssinaturas,
  onCancelarSolicitacao,
  onDetalhesProrrogacao,
}: {
  beneficio: Beneficio
  destacado?: boolean
  menuAberto: boolean
  onToggleMenu: () => void
  onCloseMenu: () => void
  onParcelas: () => void
  onContrato: () => void
  onTermoAditivo?: () => void
  onExtrato?: () => void
  onSolicitarProrrogacao?: () => void
  onRecusarProrrogacao?: () => void
  onAcessarSigner?: () => void
  onAcompanharAssinaturas?: () => void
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
    situacaoProrrogacao === 'aguardando_termo' ||
    situacaoProrrogacao === 'aguardando_assinaturas'
  const assinaturaPendente =
    situacaoProrrogacao === 'aguardando_termo' ||
    situacaoProrrogacao === 'aguardando_assinaturas'
  const tooltipTexto =
    situacaoProrrogacao === 'aguardando_assinaturas'
      ? 'Acompanhamento das assinaturas pendente'
      : assinaturaPendente
        ? 'Assinatura do Termo Aditivo pendente'
        : 'Prorrogação disponível'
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
    <div
      className={`beneficio${destacado ? ' is-destacado' : ''}`}
      id={`beneficio-row-${beneficio.contrato}`}
    >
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
              onTermoAditivo={onTermoAditivo}
              onExtrato={onExtrato}
              onSolicitarProrrogacao={onSolicitarProrrogacao}
              onRecusarProrrogacao={onRecusarProrrogacao}
              onAcessarSigner={onAcessarSigner}
              onAcompanharAssinaturas={onAcompanharAssinaturas}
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
  onTermoAditivo,
  onExtrato,
  onSolicitarProrrogacao,
  onRecusarProrrogacao,
  onAcessarSigner,
  onAcompanharAssinaturas,
  onCancelarSolicitacao,
  onDetalhesProrrogacao,
}: {
  onClose: () => void
  onParcelas: () => void
  onContrato: () => void
  onTermoAditivo?: () => void
  onExtrato?: () => void
  onSolicitarProrrogacao?: () => void
  onRecusarProrrogacao?: () => void
  onAcessarSigner?: () => void
  onAcompanharAssinaturas?: () => void
  onCancelarSolicitacao?: () => void
  onDetalhesProrrogacao?: () => void
}) {
  const temAcoesProrrogacao = Boolean(
    onSolicitarProrrogacao ||
      onRecusarProrrogacao ||
      onAcessarSigner ||
      onAcompanharAssinaturas ||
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
          <Fragment key={label}>
            <button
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
            {label === 'Contrato' && onTermoAditivo && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item"
                onClick={onTermoAditivo}
              >
                <FilePlusCorner size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                {MENU_TERMO_ADITIVO.label}
              </button>
            )}
          </Fragment>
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
            {onAcompanharAssinaturas && (
              <button
                type="button"
                role="menuitem"
                className="beneficio-menu__item"
                onClick={onAcompanharAssinaturas}
              >
                <Signature size={16} strokeWidth={1.5} absoluteStrokeWidth aria-hidden />
                {MENU_ACOMPANHAMENTO.label}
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
