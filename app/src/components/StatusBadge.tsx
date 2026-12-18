import type { Etapa, SituacaoBeneficio, SituacaoParcela } from '../data/beneficios'
import './StatusBadge.css'

type Status =
  | SituacaoBeneficio
  | SituacaoParcela
  | Etapa
  | 'Quitado'
  | 'Nova solicitação'
  | 'Ativo'
  | 'Aguardando pagamento'

const tons: Record<Status, string> = {
  'Para pagamento': 'warning',
  Aberto: 'info',
  Concluído: 'success',
  'Nova solicitação': 'neutral',
  Ativo: 'info',
  Quitado: 'quitado',
  'Em atraso': 'atraso',
  Pago: 'pago',
  Concessão: 'warning',
  Reembolso: 'reembolso',
  'Aguardando pagamento': 'warning',
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge status-badge--${tons[status]}`}>{status}</span>
}
