import { useEffect, useRef, useState } from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  CloudUpload,
  Italic,
  List,
  ListOrdered,
  Underline,
} from 'lucide-react'
import {
  dataLimiteProrrogacao,
  dataReconsiderarProrrogacao,
  type Beneficio,
} from '../data/beneficios'
import './SolicitarProrrogacao.css'

const NOME_ASSOCIADO = 'Pedro Lauro'

function textoCartaPadrao(beneficio: Beneficio) {
  return [
    `Eu, ${NOME_ASSOCIADO}, manifesto formalmente meu interesse na prorrogação do benefício ${beneficio.nome}, conforme as condições estabelecidas pela Mútua.`,
    '',
    'Declaro estar ciente de que a continuidade do benefício está condicionada à análise e aprovação da solicitação pela Diretoria, bem como à posterior formalização por meio de Termo Aditivo ao contrato original.',
    '',
    'Por ser esta a expressão da minha vontade, firmo a presente manifestação para os devidos fins.',
  ].join('\n')
}

type Props = {
  beneficio: Beneficio
  onClose: () => void
  onContinuarAssinatura?: () => void
}

export function SolicitarProrrogacao({ beneficio, onClose, onContinuarAssinatura }: Props) {
  const [carta, setCarta] = useState(() => textoCartaPadrao(beneficio))
  const [arquivoNome, setArquivoNome] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const dataDocs = dataReconsiderarProrrogacao(beneficio)
  const dataSextaParcela = dataLimiteProrrogacao(beneficio)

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
        <aside className="solicitar-prorrogacao__sidebar">
          <div className="solicitar-prorrogacao__importante">
            <div className="solicitar-prorrogacao__importante-title">
              <img src="/assets/icon-prorrogacao-importante.svg" alt="" width={14} height={14} />
              <h2>Importante</h2>
            </div>
            <hr className="solicitar-prorrogacao__divider" />
            <ul className="solicitar-prorrogacao__bullets">
              <li>
                Para solicitar a prorrogação do benefício, é necessário formalizar seu interesse e
                assinar digitalmente a manifestação.
              </li>
              <li>A solicitação estará sujeita à análise e aprovação da Diretoria.</li>
              <li>
                A documentação deverá ser encaminhada à Mútua até{' '}
                <strong>{dataDocs ?? 'a data limite'}</strong>, data limite para análise da
                solicitação antes do depósito da 6° parcela, previsto para{' '}
                <strong>{dataSextaParcela ?? 'a data prevista'}</strong>.
              </li>
            </ul>
          </div>
        </aside>

        <div className="solicitar-prorrogacao__main">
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

            <div className="solicitar-prorrogacao__file">
              <div className="solicitar-prorrogacao__file-info">
                <img src="/assets/icon-prorrogacao-file.svg" alt="" width={20} height={20} />
                <div>
                  <p className="solicitar-prorrogacao__file-name">
                    Documentação de ausência de renda <span aria-hidden>*</span>
                  </p>
                  <p className="solicitar-prorrogacao__file-status">
                    {arquivoNome ?? 'Nenhum arquivo anexado'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="solicitar-prorrogacao__anexar"
                onClick={() => fileRef.current?.click()}
              >
                <CloudUpload size={16} strokeWidth={2} aria-hidden />
                Anexar
              </button>
              <input
                ref={fileRef}
                type="file"
                className="solicitar-prorrogacao__file-input"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  setArquivoNome(file ? file.name : null)
                }}
              />
            </div>
          </section>

          <section className="solicitar-prorrogacao__card">
            <h2 className="solicitar-prorrogacao__card-title">Carta de Intenção de Prorrogação</h2>
            <p className="solicitar-prorrogacao__carta-intro">
              Registre sua intenção de prorrogar o contrato {beneficio.nome.replace(' - ', ' ')}
            </p>

            <div className="solicitar-prorrogacao__editor">
              <div className="solicitar-prorrogacao__toolbar" aria-hidden>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <Bold size={14} strokeWidth={2.5} />
                </button>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <Underline size={14} strokeWidth={2.5} />
                </button>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <Italic size={14} strokeWidth={2.5} />
                </button>
                <span className="solicitar-prorrogacao__tool-divider" />
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <AlignLeft size={14} strokeWidth={2.5} />
                </button>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <AlignCenter size={14} strokeWidth={2.5} />
                </button>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <AlignRight size={14} strokeWidth={2.5} />
                </button>
                <span className="solicitar-prorrogacao__tool-divider" />
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <List size={14} strokeWidth={2.5} />
                </button>
                <button type="button" className="solicitar-prorrogacao__tool" tabIndex={-1}>
                  <ListOrdered size={14} strokeWidth={2.5} />
                </button>
              </div>
              <textarea
                className="solicitar-prorrogacao__textarea"
                value={carta}
                onChange={(e) => setCarta(e.target.value)}
                rows={9}
                aria-label="Carta de Intenção de Prorrogação"
              />
            </div>
            <p className="solicitar-prorrogacao__carta-nota">
              *O conteúdo informado será utilizado para gerar a Carta de Intenção que deverá ser
              assinada digitalmente.
            </p>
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
              <button type="button" className="solicitar-prorrogacao__btn solicitar-prorrogacao__btn--draft">
                <img src="/assets/icon-prorrogacao-salvar.svg" alt="" width={16} height={16} />
                Salvar Rascunho
              </button>
              <button
                type="button"
                className="solicitar-prorrogacao__btn solicitar-prorrogacao__btn--primary"
                onClick={() => onContinuarAssinatura?.()}
              >
                Confirmar e continuar para assinatura
              </button>
            </div>
          </footer>
        </div>
      </section>
    </main>
  )
}
