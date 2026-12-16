import { dataReconsiderarProrrogacao, type Beneficio } from '../data/beneficios'
import './AssinaturaPendenteInformativo.css'

type Props = {
  beneficio: Beneficio
  onAcessarSigner: () => void
}

export function AssinaturaPendenteInformativo({ beneficio, onAcessarSigner }: Props) {
  const dataLimite = dataReconsiderarProrrogacao(beneficio)

  return (
    <aside className="assinatura-pendente-info" aria-label="Aviso de assinatura pendente">
      <div className="assinatura-pendente-info__content">
        <div className="assinatura-pendente-info__copy">
          <div className="assinatura-pendente-info__heading">
            <img src="/assets/icon-assinatura-pendente.svg" alt="" width={16} height={16} />
            <h3 className="assinatura-pendente-info__title">Assinatura pendente</h3>
          </div>
          <div className="assinatura-pendente-info__texts">
            <p className="assinatura-pendente-info__text">
              Você iniciou a solicitação de prorrogação do benefício{' '}
              <strong>{beneficio.nome}</strong>, referente ao contrato nº{' '}
              <strong>{beneficio.contrato}</strong>, mas ainda precisa assinar a Carta de Intenção
              no Mútua Signer para concluir o envio.
            </p>
            <p className="assinatura-pendente-info__prazo">
              *A solicitação só será encaminhada para análise após a confirmação da assinatura
              digital. Conclua essa etapa até <strong>{dataLimite ?? 'a data limite'}</strong>.
            </p>
          </div>
        </div>
        <div className="assinatura-pendente-info__actions">
          <button
            type="button"
            className="assinatura-pendente-info__btn"
            onClick={onAcessarSigner}
          >
            Acessar Mútua Signer
          </button>
        </div>
      </div>
    </aside>
  )
}
