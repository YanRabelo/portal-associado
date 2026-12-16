import { formatarMoeda, type Parcela } from '../data/beneficios'
import { StatusBadge } from './StatusBadge'
import './ParcelasConcessao.css'

export function ParcelasConcessao({ parcelas }: { parcelas: Parcela[] }) {
  const total = String(parcelas.length).padStart(2, '0')

  return (
    <table className="parcelas">
      <thead>
        <tr>
          <th>Parcela</th>
          <th>Previsão de pagamento</th>
          <th>Situação</th>
          <th className="is-right">Valor a receber</th>
        </tr>
      </thead>
      <tbody>
        {parcelas.map((p) => (
          <tr key={p.numero} className={p.situacao === 'Para pagamento' ? 'is-pendente' : undefined}>
            <td className="parcelas__numero">
              {String(p.numero).padStart(2, '0')}/{total}
            </td>
            <td>{p.data}</td>
            <td>
              <StatusBadge status={p.situacao} />
            </td>
            <td className="is-right parcelas__valor">{formatarMoeda(p.valor)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
