export type BenefitStatus = 'ativo' | 'em_atraso' | 'quitado';

export type InstallmentStatus = 'paga' | 'em_aberto' | 'vencida' | 'a_vencer';

export type PaymentMethod = 'desconto_folha' | 'boleto';

export type Installment = {
  number: number;
  dueDate: string;
  status: InstallmentStatus;
  amount: number;
  paymentMethod: PaymentMethod;
};

export type Benefit = {
  contract: string;
  name: string;
  description: string;
  amount: number;
  balance: number;
  totalInstallments: number;
  status: BenefitStatus;
  installments: Installment[];
};
