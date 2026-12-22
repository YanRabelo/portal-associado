import { useRef } from 'react'
import { CloudUpload, Eye, Trash2 } from 'lucide-react'
import './CampoAnexo.css'

type Props = {
  label: string
  arquivo: File | null
  onChange: (arquivo: File | null) => void
  required?: boolean
  accept?: string
}

function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} KB`
  }
  return `${(bytes / (1024 * 1024)).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}

export function CampoAnexo({
  label,
  arquivo,
  onChange,
  required = false,
  accept = '.pdf,.jpg,.jpeg,.png',
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)

  const visualizarArquivo = () => {
    if (!arquivo) return
    const url = URL.createObjectURL(arquivo)
    window.open(url, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }

  const excluirArquivo = () => {
    onChange(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="campo-anexo">
      <div className="campo-anexo__info">
        <img src="/assets/icon-prorrogacao-file.svg" alt="" width={20} height={20} />
        <div>
          <p className="campo-anexo__nome">
            {label} {required && <span aria-hidden>*</span>}
          </p>
          {arquivo ? (
            <p className="campo-anexo__status is-anexado">
              <span className="campo-anexo__arquivo">{arquivo.name}</span>
              <span className="campo-anexo__tamanho">{formatarTamanho(arquivo.size)}</span>
            </p>
          ) : (
            <p className="campo-anexo__status">Nenhum arquivo anexado</p>
          )}
        </div>
      </div>

      {arquivo ? (
        <div className="campo-anexo__acoes">
          <button type="button" className="campo-anexo__acao" onClick={visualizarArquivo}>
            <Eye size={16} strokeWidth={2} aria-hidden />
            Visualizar
          </button>
          <button
            type="button"
            className="campo-anexo__acao campo-anexo__acao--excluir"
            onClick={excluirArquivo}
          >
            <Trash2 size={16} strokeWidth={2} aria-hidden />
            Excluir
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="campo-anexo__anexar"
          onClick={() => fileRef.current?.click()}
        >
          <CloudUpload size={16} strokeWidth={2} aria-hidden />
          Anexar
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        className="campo-anexo__input"
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </div>
  )
}
