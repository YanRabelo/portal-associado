import { useCallback, useEffect, useState } from 'react';
import './MeusBeneficios.css';
import { PageHeader } from '../../components/PageHeader';
import { CheckIcon } from '../../components/icons';
import { BenefitRow } from './BenefitRow';
import { PixModal } from './PixModal';
import { BENEFITS } from './mockData';
import type { Benefit, Installment } from './types';

export type PixRequest = { benefit: Benefit; installment: Installment };

export function MeusBeneficios() {
  const [openContract, setOpenContract] = useState<string | null>(BENEFITS[0].contract);
  const [pixRequest, setPixRequest] = useState<PixRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const notify = useCallback((message: string) => setToast(message), []);

  return (
    <main>
      <PageHeader title="Meus benefícios" subtitle="Listagem dos meus benefícios" />

      <div className="beneficios">
        <section className="beneficios__card" aria-labelledby="beneficios-title">
          <header className="beneficios__card-header">
            <div>
              <h2 id="beneficios-title" className="beneficios__card-title">
                Contratos
              </h2>
              <p className="beneficios__card-subtitle">
                {BENEFITS.length} benefícios encontrados
              </p>
            </div>
          </header>

          <div className="benefit-grid benefit-grid--head" role="presentation">
            <span>Contrato</span>
            <span>Benefício</span>
            <span>Valor</span>
            <span>Saldo</span>
            <span>Parcelas</span>
            <span>Situação</span>
            <span />
          </div>

          <ul className="beneficios__list">
            {BENEFITS.map((benefit) => (
              <BenefitRow
                key={benefit.contract}
                benefit={benefit}
                open={openContract === benefit.contract}
                onToggle={() =>
                  setOpenContract((current) =>
                    current === benefit.contract ? null : benefit.contract,
                  )
                }
                onGeneratePix={(installment) => setPixRequest({ benefit, installment })}
                onNotify={notify}
              />
            ))}
          </ul>
        </section>
      </div>

      {pixRequest && (
        <PixModal
          request={pixRequest}
          onClose={() => setPixRequest(null)}
          onCopied={() => notify('Código Pix copiado para a área de transferência')}
        />
      )}

      <div className="toast-region" aria-live="polite">
        {toast && (
          <div className="toast">
            <CheckIcon />
            {toast}
          </div>
        )}
      </div>
    </main>
  );
}
