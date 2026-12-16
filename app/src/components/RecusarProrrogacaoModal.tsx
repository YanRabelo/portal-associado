import { useEffect } from 'react'
import { dataReconsiderarProrrogacao, type Beneficio } from '../data/beneficios'
import './RecusarProrrogacaoModal.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onConfirm: () => void
}

export function RecusarProrrogacaoModal({ beneficio, onClose, onConfirm }: Props) {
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
    <div className="recusar-backdrop" onClick={onClose}>
      <div
        className="recusar-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="recusar-prorrogacao-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="recusar-modal__close" aria-label="Fechar" onClick={onClose}>
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="recusar-modal__body">
          <img
            className="recusar-modal__illustration"
            src="/assets/modal-recusar-illustration.svg"
            alt=""
            width={252}
            height={150}
          />

          <h2 id="recusar-prorrogacao-titulo" className="recusar-modal__title">
            Não deseja prorrogar seu benefício?
          </h2>

          <p className="recusar-modal__text">
            Ao confirmar, você registrará que não tem interesse na prorrogação do benefício{' '}
            <strong>{beneficio.nome}</strong>, referente ao contrato n°{' '}
            <strong>{beneficio.contrato}</strong>.
          </p>

          <div className="recusar-modal__actions">
            <button
              type="button"
              className="recusar-modal__btn recusar-modal__btn--cancel"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="recusar-modal__btn recusar-modal__btn--confirm"
              onClick={onConfirm}
            >
              Sim, não tenho interesse
            </button>
          </div>
        </div>

        <footer className="recusar-modal__footer">
          <p>*Você ainda pode reconsiderar até {dataReconsiderar ?? 'a data limite'}.</p>
        </footer>
      </div>
    </div>
  )
}
