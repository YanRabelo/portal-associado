import type { Benefit, Installment, InstallmentStatus, PaymentMethod } from './types';

function buildInstallments(
  total: number,
  amount: number,
  firstDue: string,
  statusFor: (n: number) => InstallmentStatus,
  methodFor: (n: number) => PaymentMethod,
): Installment[] {
  const [year, month, day] = firstDue.split('-').map(Number);
  return Array.from({ length: total }, (_, i) => {
    const due = new Date(Date.UTC(year, month - 1 + i, day));
    return {
      number: i + 1,
      dueDate: due.toISOString().slice(0, 10),
      status: statusFor(i + 1),
      amount,
      paymentMethod: methodFor(i + 1),
    };
  });
}

export const BENEFITS: Benefit[] = [
  {
    contract: 'CTR-2026-004812',
    name: 'Equipa Bem',
    description: 'Custeio de despesas de interesse profissional',
    amount: 25000,
    balance: 19444.44,
    totalInstallments: 18,
    status: 'ativo',
    installments: buildInstallments(
      18,
      1388.89,
      '2026-09-15',
      (n) => (n <= 4 ? 'paga' : n === 5 ? 'em_aberto' : 'a_vencer'),
      () => 'boleto',
    ),
  },
  {
    contract: 'CTR-2025-011370',
    name: 'Auxílio Pecuniário',
    description: 'Apoio financeiro em situações emergenciais',
    amount: 8000,
    balance: 4000,
    totalInstallments: 12,
    status: 'ativo',
    installments: buildInstallments(
      12,
      666.67,
      '2026-06-10',
      (n) => (n <= 6 ? 'paga' : n === 7 ? 'em_aberto' : 'a_vencer'),
      () => 'desconto_folha',
    ),
  },
  {
    contract: 'CTR-2025-009154',
    name: 'Auxílio Maternidade',
    description: 'Apoio financeiro no período de licença maternidade',
    amount: 12000,
    balance: 7000,
    totalInstallments: 24,
    status: 'em_atraso',
    installments: buildInstallments(
      24,
      500,
      '2026-01-05',
      (n) => (n <= 9 ? 'paga' : n <= 11 ? 'vencida' : n === 12 ? 'em_aberto' : 'a_vencer'),
      (n) => (n <= 6 ? 'desconto_folha' : 'boleto'),
    ),
  },
  {
    contract: 'CTR-2024-002201',
    name: 'Mútua Saúde',
    description: 'Reembolso de despesas médicas e hospitalares',
    amount: 5000,
    balance: 0,
    totalInstallments: 10,
    status: 'quitado',
    installments: buildInstallments(
      10,
      500,
      '2025-02-20',
      () => 'paga',
      () => 'desconto_folha',
    ),
  },
];
