import { useEffect, useMemo } from 'react'
import type { Beneficio, SituacaoProrrogacao } from '../data/beneficios'
import './DetalhesProrrogacaoModal.css'

type EtapaStatus = 'concluida' | 'atual' | 'pendente'

type Etapa = {
  titulo: string
  descricao: string
  status: EtapaStatus
}

function etapasPorSituacao(situacao: SituacaoProrrogacao | undefined): Etapa[] {
  // em_analise → etapa atual "Análise da solicitação"
  // aguardando_termo → etapa atual "Assinatura do Termo Aditivo"
  const fase: 'carta' | 'analise' | 'termo' | 'efetivada' =
    situacao === 'efetivada'
      ? 'efetivada'
      : situacao === 'aguardando_termo'
        ? 'termo'
        : situacao === 'em_analise'
          ? 'analise'
          : 'carta'

  const status = (ordem: 1 | 2 | 3 | 4 | 5): EtapaStatus => {
    if (fase === 'efetivada') return 'concluida'
    if (fase === 'termo') {
      if (ordem <= 3) return 'concluida'
      if (ordem === 4) return 'atual'
      return 'pendente'
    }
    if (fase === 'analise') {
      if (ordem <= 2) return 'concluida'
      if (ordem === 3) return 'atual'
      return 'pendente'
    }
    // aguardando_assinatura / disponivel — ainda na carta
    if (ordem === 1) return 'concluida'
    if (ordem === 2) return 'atual'
    return 'pendente'
  }

  return [
    {
      titulo: 'Documentação enviada',
      descricao: 'Documentação de ausência de renda anexada.',
      status: status(1),
    },
    {
      titulo: 'Carta de Intenção de Prorrogação assinada',
      descricao:
        fase === 'carta'
          ? 'Aguardando assinatura digital no Mútua Signer.'
          : 'Assinatura digital confirmada pelo Mútua Signer.',
      status: status(2),
    },
    {
      titulo: 'Análise da solicitação',
      descricao:
        fase === 'analise'
          ? 'A solicitação aguarda análise da Mútua.'
          : fase === 'carta'
            ? 'Inicia após o envio da solicitação.'
            : 'Solicitação analisada e aprovada pela Mútua.',
      status: status(3),
    },
    {
      titulo: 'Assinatura do Termo Aditivo',
      descricao:
        fase === 'termo'
          ? 'Termo Aditivo disponível para assinatura no Mútua Signer.'
          : fase === 'efetivada'
            ? 'Assinatura digital do Termo Aditivo confirmada.'
            : 'Será disponibilizado após a aprovação da solicitação.',
      status: status(4),
    },
    {
      titulo: 'Prorrogação efetivada',
      descricao:
        fase === 'efetivada'
          ? 'O contrato foi atualizado com o novo prazo de parcelas.'
          : 'O contrato será atualizado após a assinatura do Termo Aditivo.',
      status: status(5),
    },
  ]
}

type Props = {
  beneficio: Beneficio
  onClose: () => void
}

export function DetalhesProrrogacaoModal({ beneficio, onClose }: Props) {
  const etapas = useMemo(
    () => etapasPorSituacao(beneficio.prorrogacao?.situacao),
    [beneficio.prorrogacao?.situacao],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="detalhes-prorrogacao-backdrop" onClick={onClose}>
      <div
        className="detalhes-prorrogacao-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-prorrogacao-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="detalhes-prorrogacao-modal__header">
          <div>
            <h2 id="detalhes-prorrogacao-titulo">Detalhes da prorrogação</h2>
            <p>Acompanhe o andamento da solicitação de prorrogação.</p>
          </div>
          <button
            type="button"
            className="detalhes-prorrogacao-modal__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="detalhes-prorrogacao-modal__body">
          <article className="detalhes-prorrogacao-card">
            <header className="detalhes-prorrogacao-card__header">
              <h3 className="detalhes-prorrogacao-card__title">Solicitação de prorrogação</h3>
              <p className="detalhes-prorrogacao-card__meta">
                Contrato n° {beneficio.contrato} · {beneficio.nome}
              </p>
            </header>

            <p className="detalhes-prorrogacao-track__title">Acompanhamento da solicitação</p>

            <ol className="detalhes-prorrogacao-steps">
              {etapas.map((etapa, index) => (
                <li
                  key={etapa.titulo}
                  className={`detalhes-prorrogacao-step detalhes-prorrogacao-step--${etapa.status}`}
                >
                  <div className="detalhes-prorrogacao-step__rail" aria-hidden>
                    <span className="detalhes-prorrogacao-step__marker">
                      {etapa.status === 'concluida' && (
                        <>
                          <img
                            src="/assets/detalhes-prorrogacao-check-bg.svg"
                            alt=""
                            width={28}
                            height={28}
                          />
                          <img
                            className="detalhes-prorrogacao-step__check"
                            src="/assets/detalhes-prorrogacao-check.svg"
                            alt=""
                            width={14}
                            height={14}
                          />
                        </>
                      )}
                      {etapa.status === 'atual' && (
                        <img
                          src="/assets/detalhes-prorrogacao-atual.svg"
                          alt=""
                          width={28}
                          height={28}
                        />
                      )}
                      {etapa.status === 'pendente' && (
                        <>
                          <img
                            src="/assets/detalhes-prorrogacao-pendente-bg.svg"
                            alt=""
                            width={28}
                            height={28}
                          />
                          <span className="detalhes-prorrogacao-step__numero">{index + 1}</span>
                        </>
                      )}
                    </span>
                    {index < etapas.length - 1 && (
                      <span className="detalhes-prorrogacao-step__line" />
                    )}
                  </div>

                  <div className="detalhes-prorrogacao-step__content">
                    <div className="detalhes-prorrogacao-step__heading">
                      <div className="detalhes-prorrogacao-step__copy">
                        <p className="detalhes-prorrogacao-step__titulo">{etapa.titulo}</p>
                        <p className="detalhes-prorrogacao-step__descricao">{etapa.descricao}</p>
                      </div>
                      {etapa.status === 'concluida' && (
                        <span className="detalhes-prorrogacao-step__status">Etapa concluída</span>
                      )}
                      {etapa.status === 'atual' && (
                        <span className="detalhes-prorrogacao-badge">Etapa atual</span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        </div>

        <footer className="detalhes-prorrogacao-modal__footer">
          <button type="button" className="detalhes-prorrogacao-modal__cta" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}
