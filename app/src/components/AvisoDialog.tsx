import { useEffect } from 'react'
import './AvisoDialog.css'

type Props = {
  titulo?: string
  mensagem: string
  onClose: () => void
}

export function AvisoDialog({
  titulo = 'Atenção',
  mensagem,
  onClose,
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
    <div className="aviso-dialog-backdrop" onClick={onClose}>
      <div
        className="aviso-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="aviso-dialog-titulo"
        aria-describedby="aviso-dialog-mensagem"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="aviso-dialog__close"
          aria-label="Fechar"
          onClick={onClose}
        >
          <img src="/assets/icon-close-x.svg" alt="" width={20} height={20} />
        </button>

        <div className="aviso-dialog__body">
          <img
            className="aviso-dialog__illustration"
            src="/assets/modal-recusar-illustration.svg"
            alt=""
            width={252}
            height={150}
          />

          <h2 id="aviso-dialog-titulo" className="aviso-dialog__title">
            {titulo}
          </h2>

          <p id="aviso-dialog-mensagem" className="aviso-dialog__text">
            {mensagem}
          </p>

          <div className="aviso-dialog__actions">
            <button type="button" className="aviso-dialog__btn" onClick={onClose}>
              Entendi
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
