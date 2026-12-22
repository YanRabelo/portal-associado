import { ASSOCIADO } from './associado'

export type PapelSignatario = 'associado' | 'testemunha' | 'composicao_renda'

export type Signatario = {
  id: string
  papel: PapelSignatario
  nomeCompleto: string
  cpf: string
  email: string
  assinado: boolean
}

export function mascaraCpf(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11)
  return d
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

export function cpfValido(valor: string): boolean {
  const d = valor.replace(/\D/g, '')
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false
  let s = 0
  for (let i = 0; i < 9; i++) s += Number(d[i]) * (10 - i)
  let r = (s * 10) % 11
  if (r === 10) r = 0
  if (r !== Number(d[9])) return false
  s = 0
  for (let i = 0; i < 10; i++) s += Number(d[i]) * (11 - i)
  r = (s * 10) % 11
  if (r === 10) r = 0
  return r === Number(d[10])
}

export function emailValido(valor: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())
}

export function nomeCompletoValido(valor: string): boolean {
  return valor.trim().split(/\s+/).filter(Boolean).length >= 2
}

export function criarSignatariosIniciais(): Signatario[] {
  return [
    {
      id: 'associado',
      papel: 'associado',
      nomeCompleto: ASSOCIADO.nomeCompleto,
      cpf: ASSOCIADO.cpf,
      email: ASSOCIADO.email,
      assinado: false,
    },
    {
      id: 'testemunha-1',
      papel: 'testemunha',
      nomeCompleto: 'Ana Paula Mendes',
      cpf: '390.533.447-05',
      email: 'ana.mendes@email.com',
      assinado: false,
    },
    {
      id: 'testemunha-2',
      papel: 'testemunha',
      nomeCompleto: 'Carlos Eduardo Souza',
      cpf: '153.509.460-56',
      email: 'carlos.souza@email.com',
      assinado: false,
    },
    {
      id: 'composicao-renda',
      papel: 'composicao_renda',
      nomeCompleto: 'Maria Silva Oliveira',
      cpf: '529.982.247-25',
      email: 'maria.oliveira@email.com',
      assinado: false,
    },
  ]
}

export function signatariosEditaveisValidos(signatarios: Signatario[]): boolean {
  const editaveis = signatarios.filter((s) => s.papel !== 'associado')
  if (editaveis.length !== 3) return false
  if (
    !editaveis.every(
      (s) =>
        nomeCompletoValido(s.nomeCompleto) && cpfValido(s.cpf) && emailValido(s.email),
    )
  ) {
    return false
  }
  const cpfs = signatarios.map((s) => s.cpf.replace(/\D/g, ''))
  const emails = signatarios.map((s) => s.email.trim().toLowerCase())
  return new Set(cpfs).size === cpfs.length && new Set(emails).size === emails.length
}

export function aplicarStatusPrimeiraAbertura(signatarios: Signatario[]): Signatario[] {
  let testemunhaIndex = 0
  return signatarios.map((s) => {
    if (s.papel === 'associado') return { ...s, assinado: true }
    if (s.papel === 'testemunha') {
      const assinado = testemunhaIndex === 0
      testemunhaIndex += 1
      return { ...s, assinado }
    }
    return { ...s, assinado: false }
  })
}

export function marcarAssociadoAssinado(signatarios: Signatario[]): Signatario[] {
  return signatarios.map((s) => (s.papel === 'associado' ? { ...s, assinado: true } : s))
}

export function marcarTodosAssinados(signatarios: Signatario[]): Signatario[] {
  return signatarios.map((s) => ({ ...s, assinado: true }))
}

export function rotuloPapel(signatario: Signatario): string {
  if (signatario.papel === 'associado') return 'Associado'
  if (signatario.papel === 'composicao_renda') return 'Composição de renda'
  return 'Testemunha'
}
