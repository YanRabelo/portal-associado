import { useEffect, useMemo, useState } from 'react'
import { CampoAnexo } from '../components/CampoAnexo'
import { type Beneficio } from '../data/beneficios'
import { montarCartaProrrogacao } from '../data/cartaProrrogacao'
import './SolicitarProrrogacao.css'

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onEnviar: () => void
}

export function SolicitarProrrogacao({ beneficio, onClose, onEnviar }: Props) {
  const [arquivo, setArquivo] = useState<File | null>(null)
  const carta = useMemo(() => montarCartaProrrogacao(beneficio), [beneficio])
  const podeEnviar = Boolean(arquivo)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    window.scrollTo(0, 0)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <main className="solicitar-prorrogacao">
      <section className="solicitar-prorrogacao__page-header">
        <div className="solicitar-prorrogacao__page-title">
          <div className="solicitar-prorrogacao__title-row">
            <button
              type="button"
              className="solicitar-prorrogacao__back"
              aria-label="Voltar"
              onClick={onClose}
            >
              <img src="/assets/icon-prorrogacao-voltar.svg" alt="" width={20} height={20} />
            </button>
            <h1>Solicitar prorrogação</h1>
          </div>
          <p>Formulário de solicitação</p>
        </div>
        <div className="solicitar-prorrogacao__help">
          <p>
            Precisando de ajuda ou visualizar algum tutorial do nosso sistema? veja agora nosso{' '}
            <a href="#">Manual do sistema</a>
          </p>
          <img src="/assets/icon-help.svg" alt="" width={28} height={28} />
        </div>
      </section>

      <section className="solicitar-prorrogacao__content">
        <div className="solicitar-prorrogacao__main">
          <section className="solicitar-prorrogacao__card">
            <h2 className="solicitar-prorrogacao__card-title">Informações da prorrogação</h2>
            <p className="solicitar-prorrogacao__carta-intro">Leia as informações abaixo.</p>

            <article className="solicitar-prorrogacao__carta" aria-label="Carta de prorrogação">
              <header className="solicitar-prorrogacao__carta-topo">
                <p className="solicitar-prorrogacao__carta-org">{carta.mutuaRegional}</p>
                <p className="solicitar-prorrogacao__carta-local">
                  {carta.cidadeUf}, {carta.dataCarta}
                </p>
              </header>

              <dl className="solicitar-prorrogacao__carta-meta">
                <div>
                  <dt>Processo nº</dt>
                  <dd>{carta.processo}</dd>
                </div>
                <div>
                  <dt>Ao(À) Sr.(a)</dt>
                  <dd>{carta.nomeAssociado}</dd>
                </div>
                <div>
                  <dt>Ref.</dt>
                  <dd>Benefício Reembolsável Ajuda Mútua – RB1</dd>
                </div>
              </dl>

              <p className="solicitar-prorrogacao__carta-saudacao">Caro(a) associado(a),</p>

              <div className="solicitar-prorrogacao__carta-corpo">
                <p>
                  Informamos que no dia <strong>{carta.dataQuintaParcela}</strong> foi creditado em
                  sua conta corrente a <strong>5ª parcela</strong> do benefício reembolsável que
                  está sendo concedido mensalmente e cujo depósito da{' '}
                  <strong>6ª e última parcela</strong> está previsto para o dia{' '}
                  <strong>{carta.dataSextaParcela}</strong>.
                </p>
                <p>
                  Por isso, é importante lembrarmos que na contratação inicial do benefício foi
                  aplicada a cobertura da <strong>QQB (Quota de Quitação de Benefício)</strong> para
                  o período de concessão (<strong>6 meses</strong>) e prevista a cobertura
                  correspondente ao período de ressarcimento (<strong>12 meses</strong>), com os
                  respectivos valores deduzidos da 1ª e da 6ª parcela do benefício.
                </p>
                <p>
                  Portanto, o depósito da <strong>6ª parcela</strong>, com a devida dedução da QQB,
                  caracteriza o encerramento da concessão e estabelece a condição para o início do
                  ressarcimento do benefício, conforme cláusulas contratuais.
                </p>
                <p>
                  Entretanto, vale salientar que há a prerrogativa do(a) associado(a), caso continue
                  a situação de desemprego temporário, falta eventual de serviço ou invalidez
                  temporária, requerer a continuidade deste benefício reembolsável. Considerando a
                  solicitação de prorrogação já formalizada no sistema, deverão ser observados os
                  pontos abaixo:
                </p>

                <ol className="solicitar-prorrogacao__carta-itens">
                  <li>
                    A solicitação de prorrogação por mais <strong>6 meses</strong> deverá ser
                    instruída com a <strong>documentação atualizada</strong> que comprove a
                    continuidade da situação motivadora e, após aprovação, formalizada mediante{' '}
                    <strong>assinatura digital do termo aditivo</strong> ao contrato inicial;
                  </li>
                  <li>
                    Para promover análise da Diretoria Regional, a solicitação e os documentos
                    comprobatórios deverão estar na Mútua{' '}
                    <strong>15 dias antes</strong> do prazo previsto para realização do depósito da
                    6ª parcela;
                  </li>
                  <li>
                    Aprovada a prorrogação, será deduzido da <strong>6ª parcela</strong> o valor
                    equivalente à cobertura da QQB referente ao período adicional de concessão (6
                    meses – continuidade do benefício). Na <strong>12ª parcela</strong> será
                    deduzida a QQB que garante a cobertura durante o novo período de ressarcimento
                    (24 meses);
                  </li>
                  <li>
                    A prorrogação torna sem efeito a cobertura da QQB referente ao encerramento do
                    ciclo inicial de 6 meses, passando o ressarcimento do benefício prorrogado a
                    ocorrer mensalmente pelo dobro do prazo total de recebimento, conforme
                    regulamento vigente.
                  </li>
                </ol>

                <p>
                  Dessa forma, o processo seguirá para conferência documental e análise da Diretoria
                  Regional, ressaltando que, na ausência de aprovação ou da documentação exigida no
                  prazo estabelecido, o benefício será{' '}
                  <strong>encerrado normalmente após o crédito da 6ª parcela</strong>.
                </p>
              </div>
            </article>
          </section>

          <section className="solicitar-prorrogacao__card">
            <h2 className="solicitar-prorrogacao__card-title">Documentos necessários</h2>

            <div className="solicitar-prorrogacao__orientacoes">
              <p className="solicitar-prorrogacao__orientacoes-title">
                Orientações para os documentos anexados:
              </p>
              <div className="solicitar-prorrogacao__orientacoes-list">
                <p>. Atualizados de acordo com a sua respectiva competência de emissão;</p>
                <p>. Legíveis para análise;</p>
                <p>. Tamanho máximo de 25MB;</p>
              </div>
              <p className="solicitar-prorrogacao__orientacoes-obs">
                Obs.: O não atendimento das orientações e falta de interação poderá ocasionar o
                cancelamento da solicitação de prorrogação.
              </p>
            </div>

            <CampoAnexo
              label="Documentação de ausência de renda"
              required
              arquivo={arquivo}
              onChange={setArquivo}
            />
          </section>

          <footer className="solicitar-prorrogacao__actions">
            <button
              type="button"
              className="solicitar-prorrogacao__btn solicitar-prorrogacao__btn--cancel"
              onClick={onClose}
            >
              Cancelar
            </button>
            <div className="solicitar-prorrogacao__actions-right">
              <button
                type="button"
                className="solicitar-prorrogacao__btn solicitar-prorrogacao__btn--primary"
                disabled={!podeEnviar}
                onClick={onEnviar}
              >
                Enviar solicitação
              </button>
            </div>
          </footer>
        </div>
      </section>
    </main>
  )
}
