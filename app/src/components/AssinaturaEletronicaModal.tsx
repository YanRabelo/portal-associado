import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import './AssinaturaEletronicaModal.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onAcessarSigner: () => void
}

export function AssinaturaEletronicaModal({ beneficio, onClose, onAcessarSigner }: Props) {
  const linkAssinatura =
    beneficio.prorrogacao?.linkAssinatura ?? 'https://mutuasigner.com/ABC123XYZ'
  const isTermo = beneficio.prorrogacao?.situacao === 'aguardando_termo'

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
    <div className="assinatura-backdrop" onClick={onClose}>
      <div
        className="assinatura-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="assinatura-eletronica-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="assinatura-modal__close"
          aria-label="Fechar"
          onClick={onClose}
        >
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="assinatura-modal__body">
          <div className="assinatura-modal__illustration" aria-hidden>
            <img
              className="assinatura-modal__illustration-bg"
              src="/assets/modal-assinatura-illustration.svg"
              alt=""
              width={252}
              height={150}
            />
            <img
              className="assinatura-modal__illustration-icon"
              src="/assets/modal-assinatura-pen.svg"
              alt=""
              width={56}
              height={56}
            />
          </div>

          <h2 id="assinatura-eletronica-titulo" className="assinatura-modal__title">
            {isTermo ? 'Assine seu Termo Aditivo' : 'Assine sua Carta de Intenção'}
          </h2>
          <p className="assinatura-modal__text">
            {isTermo
              ? 'Para efetivar a prorrogação, realize a assinatura digital do Termo Aditivo.'
              : 'Para enviar a solicitação de prorrogação, realize a assinatura digital do documento.'}
          </p>

          <button
            type="button"
            className="assinatura-modal__cta"
            onClick={onAcessarSigner}
          >
            Assinar
          </button>

          <div className="assinatura-modal__link-block">
            <p className="assinatura-modal__link-label">ou, acesse:</p>
            <a
              className="assinatura-modal__link"
              href={linkAssinatura}
              target="_blank"
              rel="noopener noreferrer"
            >
              {linkAssinatura}
            </a>
          </div>
        </div>

        <footer className="assinatura-modal__footer">
          <p>*A solicitação será finalizada após a assinatura digital do documento.</p>
        </footer>
      </div>
    </div>
  )
}
