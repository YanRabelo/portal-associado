import './ProrrogacaoInformativo.css'

type Props = {
  contratos: string[]
  onVerNaListagem: () => void
}

export function ProrrogacaoInformativo({ contratos, onVerNaListagem }: Props) {
  if (contratos.length === 0) return null

  const texto =
    contratos.length === 1
      ? `O contrato nº ${contratos[0]} permite prorrogação.`
      : `${contratos.length} contratos permitem prorrogação.`

  return (
    <aside className="prorrogacao-info" aria-label="Aviso de prorrogação">
      <div className="prorrogacao-info__content">
        <div className="prorrogacao-info__copy">
          <div className="prorrogacao-info__heading">
            <img src="/assets/icon-info.svg" alt="" width={16} height={16} />
            <h3 className="prorrogacao-info__title">Prorrogação disponível</h3>
          </div>
          <p className="prorrogacao-info__text">{texto}</p>
        </div>
        <div className="prorrogacao-info__actions">
          <button
            type="button"
            className="prorrogacao-info__btn prorrogacao-info__btn--primary"
            onClick={onVerNaListagem}
          >
            Ver na listagem
          </button>
        </div>
      </div>
    </aside>
  )
}
