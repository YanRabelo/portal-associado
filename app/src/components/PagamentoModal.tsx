import { useEffect } from 'react'
import { formatarMoeda, valorTotalLote, valorTotalParcela, type Parcela } from '../data/beneficios'
import { formatarIntervaloParcelas } from '../utils/selecaoParcelas'
import './PagamentoModal.css'

export type TipoPagamento = 'pix' | 'boleto'

export function PagamentoModal({
  tipo,
  parcela,
  parcelas,
  contrato,
  onClose,
  onToast,
}: {
  tipo: TipoPagamento
  /** Pagamento individual (legado). */
  parcela?: Parcela
  /** Pagamento em lote. */
  parcelas?: Parcela[]
  contrato: string
  onClose: () => void
  onToast: (msg: string) => void
}) {
  const lote = parcelas && parcelas.length > 0 ? parcelas : parcela ? [parcela] : []
  const digitos = contrato.replace(/\D/g, '')
  const valorPagar =
    lote.length > 1
      ? valorTotalLote(lote)
      : lote[0]
        ? valorTotalParcela(lote[0])
        : 0
  const numeros = lote.map((p) => p.numero).sort((a, b) => a - b)
  const intervalo = formatarIntervaloParcelas(numeros)
  const rotuloParcelas =
    numeros.length === 0
      ? ''
      : numeros.length === 1
        ? `Parcela ${intervalo}`
        : `Parcelas ${
            numeros.length === 2
              ? `${String(numeros[0]).padStart(2, '0')} a ${String(numeros[1]).padStart(2, '0')}`
              : intervalo
          }`
  const codigo =
    tipo === 'pix'
      ? `00020126580014BR.GOV.BCB.PIX0136cobranca-demonstrativa-mutua5204000053039865406${valorPagar
          .toFixed(2)
          .padStart(6, '0')}5802BR5913MUTUA3606009FORTALEZA62070503***6304ABCD`
      : `23793.38128 60000.000003 00000.${digitos.slice(-7).padStart(7, '0')} 1 ${String(
          Math.round(valorPagar * 100),
        ).padStart(14, '0')}`

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const copiar = async () => {
    await navigator.clipboard?.writeText(codigo).catch(() => undefined)
    onToast(tipo === 'pix' ? 'Código Pix copiado' : 'Código de barras copiado')
  }

  return (
    <div className="pagamento-backdrop" onClick={onClose}>
      <div
        className="pagamento-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pagamento-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="pagamento-modal__header">
          <div>
            <h2 id="pagamento-titulo">
              {tipo === 'pix' ? 'Pagar com Pix' : 'Boleto bancário'}
            </h2>
            <p>
              Contrato {contrato}
              {rotuloParcelas ? ` · ${rotuloParcelas}` : ''}
            </p>
          </div>
          <button
            type="button"
            className="pagamento-modal__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="pagamento-modal__body">
          <div className="pagamento-modal__valor">
            <span>Valor a reembolsar</span>
            <strong>{formatarMoeda(valorPagar)}</strong>
          </div>

          {tipo === 'pix' ? (
            <div className="pagamento-modal__pix">
              <img
                className="pagamento-modal__qr"
                src="/assets/pagamento-pix-qr.svg"
                alt="QR Code Pix"
                width={220}
                height={220}
              />
              <p>Escaneie o QR Code no app do seu banco ou copie o código abaixo.</p>
            </div>
          ) : (
            <p className="pagamento-modal__instrucao">
              Baixe o documento ou copie e cole o código de barras para realizar o pagamento.
            </p>
          )}

          <div className="pagamento-modal__codigo">
            <p>{codigo}</p>
          </div>

          {tipo === 'pix' ? (
            <button type="button" className="pagamento-modal__cta" onClick={copiar}>
              <img src="/assets/icon-pagamento-copy.svg" alt="" width={16} height={16} />
              Copiar código Pix
            </button>
          ) : (
            <div className="pagamento-modal__acoes">
              <button
                type="button"
                className="pagamento-modal__btn pagamento-modal__btn--secondary"
                onClick={() => onToast('Download do boleto iniciado')}
              >
                <img src="/assets/icon-pagamento-download.svg" alt="" width={16} height={16} />
                Baixar PDF
              </button>
              <button
                type="button"
                className="pagamento-modal__btn pagamento-modal__btn--primary"
                onClick={copiar}
              >
                <img src="/assets/icon-pagamento-copy.svg" alt="" width={16} height={16} />
                Copiar código de barras
              </button>
            </div>
          )}
        </div>

        <footer className="pagamento-modal__footer">
          <button type="button" className="pagamento-modal__fechar" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}
