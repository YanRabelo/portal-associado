import { useEffect } from 'react'
import { dataReconsiderarProrrogacao, type Beneficio } from '../data/beneficios'
import './CancelarSolicitacaoModal.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onConfirm: () => void
}

export function CancelarSolicitacaoModal({ beneficio, onClose, onConfirm }: Props) {
  const dataReconsiderar = dataReconsiderarProrrogacao(beneficio)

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
    <div className="cancelar-solicitacao-backdrop" onClick={onClose}>
      <div
        className="cancelar-solicitacao-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancelar-solicitacao-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="cancelar-solicitacao-modal__close"
          aria-label="Fechar"
          onClick={onClose}
        >
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="cancelar-solicitacao-modal__body">
          <img
            className="cancelar-solicitacao-modal__illustration"
            src="/assets/modal-cancelar-illustration.svg"
            alt=""
            width={252}
            height={150}
          />

          <h2 id="cancelar-solicitacao-titulo" className="cancelar-solicitacao-modal__title">
            Cancelar solicitação de prorrogação?
          </h2>

          <p className="cancelar-solicitacao-modal__text">
            Ao cancelar, a solicitação será interrompida e você poderá iniciar uma nova solicitação
            enquanto o prazo estiver disponível.
          </p>

          <div className="cancelar-solicitacao-modal__actions">
            <button
              type="button"
              className="cancelar-solicitacao-modal__btn cancelar-solicitacao-modal__btn--cancel"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="cancelar-solicitacao-modal__btn cancelar-solicitacao-modal__btn--confirm"
              onClick={onConfirm}
            >
              Sim, cancelar solicitação
            </button>
          </div>
        </div>

        <footer className="cancelar-solicitacao-modal__footer">
          <p>*Você ainda pode reconsiderar até {dataReconsiderar ?? 'a data limite'}.</p>
        </footer>
      </div>
    </div>
  )
}
