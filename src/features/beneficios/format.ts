import type { StatusTone } from '../../components/StatusBadge';
import type { BenefitStatus, InstallmentStatus } from './types';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const date = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

export const formatCurrency = (value: number) => currency.format(value);

export const formatDate = (iso: string) => date.format(new Date(`${iso}T00:00:00Z`));

export const formatInstallment = (n: number, total: number) =>
  `${String(n).padStart(2, '0')}/${String(total).padStart(2, '0')}`;

export const BENEFIT_STATUS: Record<BenefitStatus, { label: string; tone: StatusTone }> = {
  ativo: { label: 'Ativo', tone: 'success' },
  em_atraso: { label: 'Em atraso', tone: 'danger' },
  quitado: { label: 'Quitado', tone: 'neutral' },
};

export const INSTALLMENT_STATUS: Record<InstallmentStatus, { label: string; tone: StatusTone }> = {
  paga: { label: 'Paga', tone: 'success' },
  em_aberto: { label: 'Em aberto', tone: 'info' },
  vencida: { label: 'Vencida', tone: 'danger' },
  a_vencer: { label: 'A vencer', tone: 'neutral' },
};
