import { useEffect } from 'react'
import { formatarMoeda, type Beneficio } from '../data/beneficios'
import { StatusBadge } from './StatusBadge'
import './ConcessaoDrawer.css'

export function ConcessaoDrawer({ beneficio, onClose }: { beneficio: Beneficio; onClose: () => void }) {
  const total = beneficio.parcelas.length

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <>
      <div className="concessao-backdrop" onClick={onClose} />
      <aside className="concessao-drawer" role="dialog" aria-modal="true" aria-labelledby="concessao-titulo">
        <header className="concessao-drawer__header">
          <div>
            <h2 id="concessao-titulo">{beneficio.nome}</h2>
            <p className="concessao-drawer__contrato">Contrato N° {beneficio.contrato}</p>
          </div>
          <button type="button" className="concessao-drawer__close" aria-label="Fechar" onClick={onClose}>
            <img src="/assets/icon-close-drawer.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="concessao-drawer__body">
          {beneficio.parcelas.map((p) => (
            <article key={p.numero} className="concessao-parcela">
              <div className="concessao-parcela__top">
                <span className="concessao-parcela__numero">
                  Parcela {String(p.numero).padStart(2, '0')} de {String(total).padStart(2, '0')}
                </span>
                <StatusBadge status={p.situacao} />
              </div>

              <div className="concessao-parcela__info">
                <div className="concessao-parcela__valor">
                  <span>Valor a receber</span>
                  <strong>{formatarMoeda(p.valor)}</strong>
                </div>
                <div className="concessao-parcela__prev">
                  <span>
                    <img src="/assets/icon-calendar-sm.svg" alt="" width={14} height={14} />
                    Prev. de pagamento
                  </span>
                  <strong>{p.data}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </aside>
    </>
  )
}
