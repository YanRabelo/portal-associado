import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronDown, Mail, Printer, Send } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import {
  formatarMoeda,
  valorTotalLote,
  valorTotalParcela,
  type Beneficio,
} from '../data/beneficios'
import { ASSOCIADO as ASSOCIADO_DEMO } from '../data/associado'
import './ExtratoBeneficio.css'

const ASSOCIADO = {
  nome: ASSOCIADO_DEMO.nomeCompleto,
  cpf: ASSOCIADO_DEMO.cpf,
  inscricao: ASSOCIADO_DEMO.inscricao,
  tipo: ASSOCIADO_DEMO.tipo,
  email: ASSOCIADO_DEMO.email,
}

const DATA_CONCESSAO = '30/01/2026'

export function ExtratoBeneficio({
  beneficio,
  onClose,
}: {
  beneficio: Beneficio
  onClose: () => void
}) {
  const [enviarAberto, setEnviarAberto] = useState(false)
  const enviarRef = useRef<HTMLDivElement>(null)
  const tipoLabel = beneficio.etapa === 'Reembolso' ? 'Reembolsável' : 'Concessão'
  const saldoLabel = beneficio.etapa === 'Reembolso' ? 'Valor a reembolsar' : 'Valor a receber'
  const totalValor = beneficio.parcelas.reduce((s, p) => s + p.valor, 0)
  const totalCorrecao = beneficio.parcelas.reduce((s, p) => s + p.correcao, 0)
  const totalJuros = beneficio.parcelas.reduce((s, p) => s + p.juros, 0)
  const totalMulta = beneficio.parcelas.reduce((s, p) => s + p.multa, 0)
  const totalDesconto = beneficio.parcelas.reduce((s, p) => s + p.desconto, 0)
  const totalGeral = beneficio.parcelas.reduce((s, p) => s + valorTotalParcela(p), 0)
  const parcelasQuitacao = beneficio.parcelas.filter(
    (p) => p.situacao === 'Aberto' || p.situacao === 'Em atraso',
  )
  const valorQuitacao =
    beneficio.etapa === 'Reembolso' ? valorTotalLote(parcelasQuitacao) : beneficio.saldo
  const emitidoEm = new Date().toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).replace(',', ' às')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    window.scrollTo(0, 0)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    if (!enviarAberto) return
    const onPointerDown = (event: PointerEvent) => {
      if (!enviarRef.current?.contains(event.target as Node)) setEnviarAberto(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [enviarAberto])

  return (
    <main className="extrato">
      <section className="extrato__page-header no-print">
        <div className="extrato__page-title">
          <div className="extrato__title-row">
            <button type="button" className="extrato__back" aria-label="Voltar" onClick={onClose}>
              <ArrowLeft size={20} strokeWidth={2} />
            </button>
            <h1>Extrato de benefício</h1>
          </div>
          <p>Consulte os dados do contrato e confira a evolução financeira do seu benefício.</p>
        </div>

        <div className="extrato__page-actions">
          <button type="button" className="extrato__btn" onClick={() => window.print()}>
            <Printer size={16} strokeWidth={2} aria-hidden />
            Imprimir
          </button>
          <div className="extrato__enviar" ref={enviarRef}>
            <button
              type="button"
              className="extrato__btn"
              aria-expanded={enviarAberto}
              aria-haspopup="menu"
              onClick={() => setEnviarAberto((v) => !v)}
            >
              <Send size={16} strokeWidth={2} aria-hidden />
              Enviar
              <ChevronDown
                size={14}
                strokeWidth={2}
                aria-hidden
                className={enviarAberto ? 'extrato__chevron is-open' : 'extrato__chevron'}
              />
            </button>
            {enviarAberto && (
              <div className="extrato__enviar-menu" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="extrato__enviar-item"
                  onClick={() => setEnviarAberto(false)}
                >
                  <Mail size={16} strokeWidth={2} aria-hidden />
                  Enviar por e-mail
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="extrato__enviar-item"
                  onClick={() => setEnviarAberto(false)}
                >
                  <FaWhatsapp size={16} aria-hidden />
                  Enviar por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="extrato__content">
        <article className="extrato__card">
          <div className="extrato__card-top">
            <img src="/assets/logo-mutua360.png" alt="Mútua 360" className="extrato__logo" width={132} height={26} />
            <div className="extrato__card-contrato">
              <p className="extrato__contrato-id">Contrato N° {beneficio.contrato}</p>
              <p className="extrato__beneficio-nome">
                {beneficio.nome} ({tipoLabel})
              </p>
            </div>
          </div>

          <div className="extrato__card-body">
            <div className="extrato__associado">
              <div className="extrato__associado-nome">
                <span>extrato para</span>
                <strong>{ASSOCIADO.nome}</strong>
              </div>
              <div className="extrato__associado-dados">
                <p>CPF: {ASSOCIADO.cpf}</p>
                <p>
                  Inscrição: {ASSOCIADO.inscricao} | {ASSOCIADO.tipo}
                </p>
                <a href={`mailto:${ASSOCIADO.email}`}>{ASSOCIADO.email}</a>
              </div>
            </div>

            <div className="extrato__metrics">
              <div className="extrato__metric-col">
                <div className="extrato__metric">
                  <span>Parcelas</span>
                  <strong>{beneficio.parcelas.length}</strong>
                </div>
                <div className="extrato__metric">
                  <span>Concessão</span>
                  <strong>{DATA_CONCESSAO}</strong>
                </div>
              </div>
              <div className="extrato__metric-col">
                <div className="extrato__metric">
                  <span>Valor contratado</span>
                  <strong>{formatarMoeda(beneficio.valor)}</strong>
                </div>
                <div className="extrato__metric">
                  <span>Situação</span>
                  <span className="extrato__badge-regular">Regular</span>
                </div>
              </div>
              <div className="extrato__metric-col">
                <div className="extrato__metric">
                  <span>{saldoLabel}</span>
                  <strong>{formatarMoeda(beneficio.saldo)}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="extrato__table-wrap">
            <table className="extrato__table">
              <thead>
                <tr>
                  <th>Parcelas</th>
                  <th>Valor da parcela</th>
                  <th>Correção indexador</th>
                  <th>Valor juros</th>
                  <th>Valor multa</th>
                  <th>Valor desconto</th>
                  <th>Vencimento</th>
                  <th>Pagamento</th>
                  <th>Valor total</th>
                </tr>
              </thead>
              <tbody>
                {beneficio.parcelas.map((p) => (
                  <tr key={p.numero}>
                    <td>{String(p.numero).padStart(2, '0')}</td>
                    <td>{formatarMoeda(p.valor)}</td>
                    <td>{formatarMoeda(p.correcao)}</td>
                    <td>{formatarMoeda(p.juros)}</td>
                    <td>{formatarMoeda(p.multa)}</td>
                    <td className="is-desconto">- {formatarMoeda(p.desconto)}</td>
                    <td>{p.data}</td>
                    <td>{p.pagamento ?? '—'}</td>
                    <td className="is-total">{formatarMoeda(valorTotalParcela(p))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="extrato__after">
            <p className="extrato__obs">
              Obs.: O valor para quitação na data de hoje é de{' '}
              <strong>{formatarMoeda(valorQuitacao)}</strong>. Para quitar o benefício, entre em
              contato com a Mútua do seu Estado.
            </p>

            <div className="extrato__totais">
              <div className="extrato__totais-row">
                <span>Valor da parcela:</span>
                <span>{formatarMoeda(totalValor)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Correção indexador:</span>
                <span>{formatarMoeda(totalCorrecao)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Valor juros:</span>
                <span>{formatarMoeda(totalJuros)}</span>
              </div>
              <div className="extrato__totais-row">
                <span>Valor multa:</span>
                <span>{formatarMoeda(totalMulta)}</span>
              </div>
              <div className="extrato__totais-row is-desconto">
                <span>Valor desconto:</span>
                <span>- {formatarMoeda(totalDesconto)}</span>
              </div>
              <div className="extrato__totais-divider" />
              <div className="extrato__totais-row is-total">
                <span>Valor total:</span>
                <strong>{formatarMoeda(totalGeral)}</strong>
              </div>
            </div>
          </div>

          <footer className="extrato__emitido">
            <p>Extrato de benefício emitido em {emitidoEm}</p>
            <div className="extrato__contato">
              <span>www.mutua.com.br |</span>
              <span className="extrato__telefone">
                <FaWhatsapp size={16} aria-hidden />
                (61) 3348-0222
              </span>
            </div>
          </footer>
        </article>
      </section>
    </main>
  )
}
