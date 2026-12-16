import { StatusBadge } from '../../components/StatusBadge';
import { BarcodeIcon, CheckIcon, PixIcon, WalletIcon } from '../../components/icons';
import { SendMenu } from './SendMenu';
import { INSTALLMENT_STATUS, formatCurrency, formatDate, formatInstallment } from './format';
import type { Benefit, Installment } from './types';

type InstallmentsTableProps = {
  benefit: Benefit;
  onGeneratePix: (installment: Installment) => void;
  onNotify: (message: string) => void;
};

export function InstallmentsTable({ benefit, onGeneratePix, onNotify }: InstallmentsTableProps) {
  return (
    <table className="installments">
      <caption className="sr-only">Parcelas do contrato {benefit.contract}</caption>
      <thead>
        <tr>
          <th scope="col">Parcela</th>
          <th scope="col">Vencimento</th>
          <th scope="col">Situação</th>
          <th scope="col">Valor a pagar</th>
          <th scope="col" className="installments__payment-head">
            Pagamento
          </th>
        </tr>
      </thead>
      <tbody>
        {benefit.installments.map((installment) => {
          const status = INSTALLMENT_STATUS[installment.status];
          const label = formatInstallment(installment.number, benefit.totalInstallments);
          return (
            <tr key={installment.number}>
              <td className="installments__number">{label}</td>
              <td>{formatDate(installment.dueDate)}</td>
              <td>
                <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
              </td>
              <td className="installments__amount">{formatCurrency(installment.amount)}</td>
              <td className="installments__payment">
                <PaymentCell
                  installment={installment}
                  label={label}
                  onGeneratePix={() => onGeneratePix(installment)}
                  onNotify={onNotify}
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

type PaymentCellProps = {
  installment: Installment;
  label: string;
  onGeneratePix: () => void;
  onNotify: (message: string) => void;
};

function PaymentCell({ installment, label, onGeneratePix, onNotify }: PaymentCellProps) {
  if (installment.paymentMethod === 'desconto_folha') {
    return (
      <span className="payroll-tag">
        <WalletIcon />
        Desconto em folha
      </span>
    );
  }

  if (installment.status === 'paga') {
    return (
      <span className="payment-done">
        <CheckIcon />
        Pagamento confirmado
      </span>
    );
  }

  return (
    <div className="payment-actions">
      <button type="button" className="btn btn--primary" onClick={onGeneratePix}>
        <PixIcon />
        Gerar Pix
      </button>
      <button
        type="button"
        className="btn btn--outline"
        onClick={() => onNotify(`Boleto da parcela ${label} emitido`)}
      >
        <BarcodeIcon />
        Emitir boleto
      </button>
      <SendMenu installmentLabel={label} onNotify={onNotify} />
    </div>
  );
}
