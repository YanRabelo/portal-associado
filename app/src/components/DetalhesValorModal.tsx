import { useEffect } from 'react'
import { formatarMoeda, valorTotalParcela, type Parcela } from '../data/beneficios'
import './DetalhesValorModal.css'

export function DetalhesValorModal({
  parcela,
  totalParcelas,
  onClose,
}: {
  parcela: Parcela
  totalParcelas: number
  onClose: () => void
}) {
  const total = valorTotalParcela(parcela)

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
    <div className="detalhes-backdrop" onClick={onClose}>
      <div
        className="detalhes-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalhes-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="detalhes-modal__header">
          <div>
            <h2 id="detalhes-titulo">Detalhes do valor</h2>
            <p>Visualize as informações da composição do valor</p>
          </div>
          <button type="button" className="detalhes-modal__close" aria-label="Fechar" onClick={onClose}>
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="detalhes-modal__body">
          <div className="detalhes-card">
            <p className="detalhes-card__parcela">
              Parcela {String(parcela.numero).padStart(2, '0')} de {String(totalParcelas).padStart(2, '0')}
            </p>

            <div className="detalhes-card__rows">
              <div className="detalhes-row">
                <span>Valor da parcela</span>
                <strong>{formatarMoeda(parcela.valor)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Valor correção</span>
                <strong>{formatarMoeda(parcela.correcao)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Valor multa</span>
                <strong>{formatarMoeda(parcela.multa)}</strong>
              </div>
              <div className="detalhes-row">
                <span>Valor juros</span>
                <strong>{formatarMoeda(parcela.juros)}</strong>
              </div>
              <div className="detalhes-row detalhes-row--desconto">
                <span>Valor desconto</span>
                <strong>- {formatarMoeda(parcela.desconto)}</strong>
              </div>
              <div className="detalhes-card__divider" />
              <div className="detalhes-row detalhes-row--total">
                <span>Valor total</span>
                <strong>{formatarMoeda(total)}</strong>
              </div>
            </div>
          </div>
        </div>

        <footer className="detalhes-modal__footer">
          <button type="button" className="detalhes-modal__cta" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}
