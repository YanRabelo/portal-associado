import { useEffect, useState } from 'react'
import { Check, Info, X } from 'lucide-react'
import './SuccessToast.css'

type Props = {
  message: string
  durationMs?: number
  variant?: 'success' | 'info'
  onClose: () => void
}

export function SuccessToast({
  message,
  durationMs = 4000,
  variant = 'success',
  onClose,
}: Props) {
  const [closing, setClosing] = useState(false)
  const isInfo = variant === 'info'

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
      className={`success-toast${isInfo ? ' success-toast--info' : ''}${closing ? ' is-closing' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="success-toast__icon" aria-hidden>
        {isInfo ? (
          <Info size={16} strokeWidth={2.25} color="#fff" />
        ) : (
          <Check size={14} strokeWidth={3} color="#fff" />
        )}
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
