import { useEffect } from 'react'
import type { Beneficio } from '../data/beneficios'
import { rotuloPapel, type Signatario } from '../data/signatariosTermo'
import './AcompanhamentoAssinaturasModal.css'

type Props = {
  beneficio: Beneficio
  signatarios: Signatario[]
  onClose: () => void
}

export function AcompanhamentoAssinaturasModal({ beneficio, signatarios, onClose }: Props) {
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

  return (
    <div className="acompanhamento-assinaturas-backdrop" onClick={onClose}>
      <div
        className="acompanhamento-assinaturas-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="acompanhamento-assinaturas-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="acompanhamento-assinaturas-modal__header">
          <div>
            <h2 id="acompanhamento-assinaturas-titulo">Acompanhamento das assinaturas</h2>
            <p>
              Contrato n° {beneficio.contrato} · {beneficio.nome}
            </p>
          </div>
          <button type="button" aria-label="Fechar" onClick={onClose}>
            <img src="/assets/icon-close-modal.svg" alt="" width={20} height={20} />
          </button>
        </header>

        <div className="acompanhamento-assinaturas-modal__body">
          <ul className="acompanhamento-assinaturas-lista">
            {signatarios.map((s) => (
              <li key={s.id}>
                <div className="acompanhamento-assinaturas-lista__topo">
                  <div>
                    <p className="acompanhamento-assinaturas-lista__nome">{s.nomeCompleto}</p>
                    <p className="acompanhamento-assinaturas-lista__papel">{rotuloPapel(s)}</p>
                  </div>
                  <span
                    className={`acompanhamento-assinaturas-badge${
                      s.assinado ? ' is-assinado' : ' is-pendente'
                    }`}
                  >
                    {s.assinado ? 'Assinado' : 'Aguardando assinatura'}
                  </span>
                </div>
                <div className="acompanhamento-assinaturas-lista__dados">
                  <div>
                    <p className="acompanhamento-assinaturas-lista__rotulo">CPF</p>
                    <p className="acompanhamento-assinaturas-lista__valor">{s.cpf}</p>
                  </div>
                  <div>
                    <p className="acompanhamento-assinaturas-lista__rotulo">E-mail</p>
                    <p className="acompanhamento-assinaturas-lista__valor">{s.email}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <footer className="acompanhamento-assinaturas-modal__footer">
          <button type="button" className="acompanhamento-assinaturas-modal__cta" onClick={onClose}>
            Fechar
          </button>
        </footer>
      </div>
    </div>
  )
}
