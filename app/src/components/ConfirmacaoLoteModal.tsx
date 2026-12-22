import { useEffect } from 'react'
import { formatarMoeda, resumoValoresLote, type Parcela } from '../data/beneficios'
import { formatarIntervaloParcelas } from '../utils/selecaoParcelas'
import type { TipoPagamento } from './PagamentoModal'
import './ConfirmacaoLoteModal.css'

type Props = {
  parcelas: Parcela[]
  tipo: TipoPagamento
  onCancelar: () => void
  onConfirmar: () => void
}

export function ConfirmacaoLoteModal({
  parcelas,
  tipo,
  onCancelar,
  onConfirmar,
}: Props) {
  const intervalo = formatarIntervaloParcelas(parcelas.map((p) => p.numero))
  const resumo = resumoValoresLote(parcelas)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onCancelar()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onCancelar])

  return (
    <div className="confirmacao-lote-backdrop" onClick={onCancelar}>
      <div
        className="confirmacao-lote-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmacao-lote-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="confirmacao-lote-modal__header">
          <div>
            <h2 id="confirmacao-lote-titulo">
              {tipo === 'pix' ? 'Confirmar pagamento via Pix' : 'Confirmar pagamento via boleto'}
            </h2>
            <p>Revise as informações antes de gerar a cobrança</p>
          </div>
          <button
            type="button"
            className="confirmacao-lote-modal__close"
            aria-label="Fechar"
            onClick={onCancelar}
          >
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="confirmacao-lote-modal__body">
          <div className="confirmacao-lote-card">
            <p className="confirmacao-lote-card__eyebrow">Parcelas {intervalo}</p>

            <div className="confirmacao-lote-card__rows">
              <div className="confirmacao-lote-row">
                <span>
                  {parcelas.length === 1 ? 'Valor da parcela' : 'Valor das parcelas'}
                </span>
                <strong>{formatarMoeda(resumo.valor + resumo.correcao + resumo.juros)}</strong>
              </div>
              <div className="confirmacao-lote-row confirmacao-lote-row--desconto">
                <span>Valor desconto</span>
                <strong>- {formatarMoeda(resumo.desconto)}</strong>
              </div>
              <div className="confirmacao-lote-card__divider" />
              <div className="confirmacao-lote-row confirmacao-lote-row--total">
                <span>Valor total</span>
                <strong>{formatarMoeda(resumo.total)}</strong>
              </div>
            </div>
          </div>

          <p className="confirmacao-lote-modal__nota">
            {parcelas.length > 1
              ? '*Desconto de antecipação aplicado sobre as parcelas antecipadas.'
              : '*Será gerada uma cobrança com identificação da parcela selecionada.'}
          </p>
        </div>

        <footer className="confirmacao-lote-modal__footer">
          <button
            type="button"
            className="confirmacao-lote-modal__btn confirmacao-lote-modal__btn--secondary"
            onClick={onCancelar}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="confirmacao-lote-modal__btn confirmacao-lote-modal__btn--primary"
            onClick={onConfirmar}
          >
            Confirmar
          </button>
        </footer>
      </div>
    </div>
  )
}
