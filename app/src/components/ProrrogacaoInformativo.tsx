import { dataReconsiderarProrrogacao, type Beneficio } from '../data/beneficios'
import './ProrrogacaoInformativo.css'

type Props = {
  beneficio: Beneficio
  onSolicitar: () => void
  onRecusar: () => void
}

export function ProrrogacaoInformativo({ beneficio, onSolicitar, onRecusar }: Props) {
  const dataLimite = dataReconsiderarProrrogacao(beneficio)

  return (
    <aside className="prorrogacao-info" aria-label="Aviso de prorrogação">
      <div className="prorrogacao-info__content">
        <div className="prorrogacao-info__copy">
          <div className="prorrogacao-info__heading">
            <img src="/assets/icon-info.svg" alt="" width={16} height={16} />
            <h3 className="prorrogacao-info__title">Prorrogação disponível</h3>
          </div>
          <div className="prorrogacao-info__texts">
            <p className="prorrogacao-info__text">
              O benefício <strong>{beneficio.nome}</strong>, referente ao contrato nº{' '}
              <strong>{beneficio.contrato}</strong>, permite a prorrogação. Manifeste seu interesse
              por meio do botão &quot;Solicitar prorrogação&quot;.
            </p>
            <p className="prorrogacao-info__prazo">
              Caso não manifeste interesse na prorrogação até{' '}
              <strong>{dataLimite ?? 'a data limite'}</strong>, o benefício não será prorrogado. Isso
              não impede o recebimento da última parcela do {beneficio.nome}.
            </p>
          </div>
        </div>
        <div className="prorrogacao-info__actions">
          <button type="button" className="prorrogacao-info__btn prorrogacao-info__btn--secondary" onClick={onRecusar}>
            Não tenho interesse
          </button>
          <button type="button" className="prorrogacao-info__btn prorrogacao-info__btn--primary" onClick={onSolicitar}>
            Solicitar prorrogação
          </button>
        </div>
      </div>
    </aside>
  )
}
