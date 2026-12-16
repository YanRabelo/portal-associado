import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import './SolicitacaoEnviadaModal.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onDetalhes: () => void
}

export function SolicitacaoEnviadaModal({ beneficio, onClose, onDetalhes }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div className="solicitacao-enviada-backdrop" onClick={onClose}>
      <div
        className="solicitacao-enviada-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="solicitacao-enviada-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="solicitacao-enviada-modal__close"
          aria-label="Fechar"
          onClick={onClose}
        >
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="solicitacao-enviada-modal__body">
          <div className="solicitacao-enviada-modal__illustration" aria-hidden>
            <img
              className="solicitacao-enviada-modal__illustration-bg"
              src="/assets/modal-sucesso-illustration.svg"
              alt=""
              width={252}
              height={150}
            />
            <img
              className="solicitacao-enviada-modal__illustration-icon"
              src="/assets/modal-sucesso-check.svg"
              alt=""
              width={56}
              height={56}
            />
          </div>

          <h2 id="solicitacao-enviada-titulo" className="solicitacao-enviada-modal__title">
            Solicitação enviada
          </h2>
          <p className="solicitacao-enviada-modal__text">
            Sua solicitação de prorrogação do benefício <strong>{beneficio.nome}</strong> foi
            enviada à Mútua.
          </p>

          <div className="solicitacao-enviada-modal__actions">
            <button
              type="button"
              className="solicitacao-enviada-modal__btn solicitacao-enviada-modal__btn--fechar"
              onClick={onClose}
            >
              Fechar
            </button>
            <button
              type="button"
              className="solicitacao-enviada-modal__btn solicitacao-enviada-modal__btn--detalhes"
              onClick={onDetalhes}
            >
              Detalhes da prorrogação
            </button>
          </div>
        </div>

        <footer className="solicitacao-enviada-modal__footer">
          <p>*Acompanhe o andamento em Detalhes da prorrogação.</p>
        </footer>
      </div>
    </div>
  )
}
