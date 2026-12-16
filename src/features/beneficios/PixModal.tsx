import { useEffect, useRef } from 'react';
import { CloseIcon, CopyIcon } from '../../components/icons';
import { formatCurrency, formatDate, formatInstallment } from './format';
import type { PixRequest } from './MeusBeneficios';

type PixModalProps = {
  request: PixRequest;
  onClose: () => void;
  onCopied: () => void;
};

export function PixModal({ request, onClose, onCopied }: PixModalProps) {
  const { benefit, installment } = request;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const label = formatInstallment(installment.number, benefit.totalInstallments);
  const pixCode = `00020126580014BR.GOV.BCB.PIX0136mutua-${benefit.contract}-${installment.number}5204000053039865406${installment.amount.toFixed(2)}5802BR5913MUTUA6008BRASILIA62070503***6304A1B2`;

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const copy = async () => {
    await navigator.clipboard?.writeText(pixCode);
    onCopied();
  };

  return (
    <dialog
      ref={dialogRef}
      className="pix-modal"
      aria-labelledby="pix-title"
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
    >
      <div className="pix-modal__content">
        <header className="pix-modal__header">
          <div>
            <h2 id="pix-title">Pagamento via Pix</h2>
            <p>
              {benefit.name} · Parcela {label}
            </p>
          </div>
          <button
            type="button"
            className="pix-modal__close"
            aria-label="Fechar"
            onClick={() => dialogRef.current?.close()}
          >
            <CloseIcon />
          </button>
        </header>

        <dl className="pix-modal__summary">
          <div>
            <dt>Valor a pagar</dt>
            <dd className="pix-modal__amount">{formatCurrency(installment.amount)}</dd>
          </div>
          <div>
            <dt>Vencimento</dt>
            <dd>{formatDate(installment.dueDate)}</dd>
          </div>
          <div>
            <dt>Contrato</dt>
            <dd>{benefit.contract}</dd>
          </div>
        </dl>

        <label className="pix-modal__label" htmlFor="pix-code">
          Pix copia e cola
        </label>
        <textarea id="pix-code" className="pix-modal__code" readOnly value={pixCode} rows={3} />

        <button type="button" className="btn btn--primary btn--block" onClick={copy}>
          <CopyIcon />
          Copiar código Pix
        </button>
        <p className="pix-modal__hint">
          Abra o app do seu banco, escolha pagar com Pix copia e cola e cole o código acima.
        </p>
      </div>
    </dialog>
  );
}
