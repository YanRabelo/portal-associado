import './StatusBadge.css';

export type StatusTone = 'neutral' | 'info' | 'warning' | 'danger' | 'success' | 'purple' | 'teal';

type StatusBadgeProps = {
  tone: StatusTone;
  children: React.ReactNode;
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return <span className={`status-badge status-badge--${tone}`}>{children}</span>;
}
