import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import {
  mascaraCpf,
  rotuloPapel,
  signatariosEditaveisValidos,
  type Signatario,
} from '../data/signatariosTermo'
import './SignatariosTermoModal.css'

type Props = {
  beneficio: Beneficio
  signatarios: Signatario[]
  onChange: (signatarios: Signatario[]) => void
  onClose: () => void
  onAssinar: () => void
}

export function SignatariosTermoModal({
  beneficio,
  signatarios,
  onChange,
  onClose,
  onAssinar,
}: Props) {
  const editaveis = signatarios.filter((s) => s.papel !== 'associado')
  const podeAssinar = signatariosEditaveisValidos(signatarios)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const atualizar = (id: string, campo: 'nomeCompleto' | 'cpf' | 'email', valor: string) => {
    onChange(
      signatarios.map((s) =>
        s.id === id ? { ...s, [campo]: campo === 'cpf' ? mascaraCpf(valor) : valor } : s,
      ),
    )
  }

  const assinar = () => {
    if (!podeAssinar) return
    onAssinar()
  }

  return (
    <div className="signatarios-termo-backdrop" onClick={onClose}>
      <div
        className="signatarios-termo-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signatarios-termo-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="signatarios-termo-modal__header">
          <div>
            <h2 id="signatarios-termo-titulo">Signatários do Termo Aditivo</h2>
            <p>
              Contrato n° {beneficio.contrato} · {beneficio.nome}
            </p>
          </div>
          <button
            type="button"
            className="signatarios-termo-modal__close"
            aria-label="Fechar"
            onClick={onClose}
          >
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="signatarios-termo-modal__body">
          <p className="signatarios-termo-modal__intro">
            Para efetivar a prorrogação, o associado e duas testemunhas devem assinar
            digitalmente o Termo Aditivo. Os dados das testemunhas já estão preenchidos, mas
            podem ser editados.
          </p>

          {editaveis.map((s) => (
            <section key={s.id} className="signatarios-termo-bloco">
              <h3>{rotuloPapel(s)}</h3>
              <label>
                <span>
                  Nome completo <span className="signatarios-termo-obrigatorio" aria-hidden>*</span>
                </span>
                <input
                  value={s.nomeCompleto}
                  required
                  aria-required="true"
                  autoComplete="name"
                  onChange={(e) => atualizar(s.id, 'nomeCompleto', e.target.value)}
                />
              </label>
              <label>
                <span>
                  CPF: <span className="signatarios-termo-obrigatorio" aria-hidden>*</span>
                </span>
                <input
                  value={s.cpf}
                  required
                  aria-required="true"
                  inputMode="numeric"
                  autoComplete="off"
                  onChange={(e) => atualizar(s.id, 'cpf', e.target.value)}
                />
              </label>
              <label>
                <span>
                  E-mail: <span className="signatarios-termo-obrigatorio" aria-hidden>*</span>
                </span>
                <input
                  type="email"
                  value={s.email}
                  required
                  aria-required="true"
                  autoComplete="email"
                  onChange={(e) => atualizar(s.id, 'email', e.target.value)}
                />
              </label>
            </section>
          ))}
        </div>

        <footer className="signatarios-termo-modal__footer">
          <button type="button" className="signatarios-termo-modal__btn" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="button"
            className="signatarios-termo-modal__btn signatarios-termo-modal__btn--primary"
            disabled={!podeAssinar}
            onClick={assinar}
          >
            Assinar
          </button>
        </footer>
      </div>
    </div>
  )
}
