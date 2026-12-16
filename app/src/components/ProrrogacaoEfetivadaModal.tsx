import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import './ProrrogacaoEfetivadaModal.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onVisualizarParcelas: () => void
}

export function ProrrogacaoEfetivadaModal({
  beneficio,
  onClose,
  onVisualizarParcelas,
}: Props) {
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
    <div className="prorrogacao-efetivada-backdrop" onClick={onClose}>
      <div
        className="prorrogacao-efetivada-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="prorrogacao-efetivada-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="prorrogacao-efetivada-modal__close"
          aria-label="Fechar"
          onClick={onClose}
        >
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="prorrogacao-efetivada-modal__body">
          <div className="prorrogacao-efetivada-modal__illustration" aria-hidden>
            <img
              className="prorrogacao-efetivada-modal__illustration-bg"
              src="/assets/modal-sucesso-illustration.svg"
              alt=""
              width={252}
              height={150}
            />
            <img
              className="prorrogacao-efetivada-modal__illustration-icon"
              src="/assets/modal-sucesso-check.svg"
              alt=""
              width={56}
              height={56}
            />
          </div>

          <h2 id="prorrogacao-efetivada-titulo" className="prorrogacao-efetivada-modal__title">
            Prorrogação efetivada
          </h2>
          <p className="prorrogacao-efetivada-modal__text">
            A prorrogação do benefício <strong>{beneficio.nome}</strong> foi efetivada com sucesso.
          </p>

          <div className="prorrogacao-efetivada-modal__actions">
            <button
              type="button"
              className="prorrogacao-efetivada-modal__btn prorrogacao-efetivada-modal__btn--fechar"
              onClick={onClose}
            >
              Fechar
            </button>
            <button
              type="button"
              className="prorrogacao-efetivada-modal__btn prorrogacao-efetivada-modal__btn--parcelas"
              onClick={onVisualizarParcelas}
            >
              Visualizar parcelas
            </button>
          </div>
        </div>

        <footer className="prorrogacao-efetivada-modal__footer">
          <p>*Prorrogação efetivada com sucesso, confira as parcelas.</p>
        </footer>
      </div>
    </div>
  )
}
