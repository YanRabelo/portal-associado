import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import './SuccessToast.css'

type Props = {
  message: string
  durationMs?: number
  onClose: () => void
}

export function SuccessToast({ message, durationMs = 4000, onClose }: Props) {
  const [closing, setClosing] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setClosing(true), durationMs)
    return () => clearTimeout(t)
  }, [durationMs])

  useEffect(() => {
    if (!closing) return
    const t = setTimeout(onClose, 200)
    return () => clearTimeout(t)
  }, [closing, onClose])

  return (
    <div
      className={`success-toast${closing ? ' is-closing' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="success-toast__icon" aria-hidden>
        <Check size={14} strokeWidth={3} color="#fff" />
      </span>
      <p className="success-toast__message">{message}</p>
      <button
        type="button"
        className="success-toast__close"
        aria-label="Fechar"
        onClick={() => setClosing(true)}
      >
        <X size={16} strokeWidth={2} />
      </button>
      <span
        className="success-toast__progress"
        style={{ animationDuration: `${durationMs}ms` }}
        aria-hidden
      />
    </div>
  )
}
