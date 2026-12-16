import { useId } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { ChevronDownIcon } from '../../components/icons';
import { InstallmentsTable } from './InstallmentsTable';
import { BENEFIT_STATUS, formatCurrency } from './format';
import type { Benefit, Installment } from './types';

type BenefitRowProps = {
  benefit: Benefit;
  open: boolean;
  onToggle: () => void;
  onGeneratePix: (installment: Installment) => void;
  onNotify: (message: string) => void;
};

export function BenefitRow({ benefit, open, onToggle, onGeneratePix, onNotify }: BenefitRowProps) {
  const panelId = useId();
  const paid = benefit.installments.filter((i) => i.status === 'paga').length;
  const progress = (paid / benefit.totalInstallments) * 100;
  const status = BENEFIT_STATUS[benefit.status];

  return (
    <li className={`benefit-row${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="benefit-grid benefit-row__trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span className="benefit-row__contract">{benefit.contract}</span>
        <span className="benefit-row__name">
          <strong>{benefit.name}</strong>
          <small>{benefit.description}</small>
        </span>
        <span className="benefit-row__money">{formatCurrency(benefit.amount)}</span>
        <span className="benefit-row__money benefit-row__money--balance">
          {formatCurrency(benefit.balance)}
        </span>
        <span className="benefit-row__installments">
          <span>
            <strong>{paid}</strong>/{benefit.totalInstallments} pagas
          </span>
          <span className="progress" aria-hidden="true">
            <span className="progress__bar" style={{ width: `${progress}%` }} />
          </span>
        </span>
        <span>
          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
        </span>
        <span className="benefit-row__chevron">
          <ChevronDownIcon />
        </span>
      </button>

      {open && (
        <div id={panelId} className="benefit-row__panel">
          <InstallmentsTable
            benefit={benefit}
            onGeneratePix={onGeneratePix}
            onNotify={onNotify}
          />
        </div>
      )}
    </li>
  );
}
