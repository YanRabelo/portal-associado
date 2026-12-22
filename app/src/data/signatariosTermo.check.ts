import { ASSOCIADO } from './associado'
import {
  aplicarStatusPrimeiraAbertura,
  cpfValido,
  criarSignatariosIniciais,
  emailValido,
  marcarAssociadoAssinado,
  marcarTodosAssinados,
  mascaraCpf,
  nomeCompletoValido,
  signatariosEditaveisValidos,
} from './signatariosTermo'

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg)
}

assert(mascaraCpf('39053344705') === '390.533.447-05', 'mascara CPF')
assert(cpfValido('390.533.447-05'), 'CPF testemunha 1')
assert(cpfValido('153.509.460-56'), 'CPF testemunha 2')
assert(cpfValido('529.982.247-25'), 'CPF composição')
assert(!cpfValido('123.456.789-00'), 'CPF inválido')
assert(emailValido('ana.mendes@email.com'), 'email ok')
assert(!emailValido('ana.mendes'), 'email inválido')
assert(nomeCompletoValido('Ana Paula Mendes'), 'nome ok')
assert(!nomeCompletoValido('Ana'), 'nome incompleto')

const iniciais = criarSignatariosIniciais()
assert(iniciais.length === 4, '4 signatários')
assert(iniciais[0].papel === 'associado' && iniciais[0].cpf === ASSOCIADO.cpf, 'associado')
assert(iniciais.filter((s) => s.papel === 'testemunha').length === 2, '2 testemunhas')
assert(iniciais.some((s) => s.papel === 'composicao_renda'), 'composição')
assert(signatariosEditaveisValidos(iniciais), 'mocks válidos')

const mistos = aplicarStatusPrimeiraAbertura(iniciais)
assert(mistos.find((s) => s.papel === 'associado')?.assinado === true, 'associado assinado')
assert(mistos.filter((s) => s.papel === 'testemunha')[0].assinado === true, 't1 assinada')
assert(mistos.filter((s) => s.papel === 'testemunha')[1].assinado === false, 't2 pendente')
assert(mistos.find((s) => s.papel === 'composicao_renda')?.assinado === false, 'renda pendente')
const soAssociado = marcarAssociadoAssinado(iniciais)
assert(soAssociado.find((s) => s.papel === 'associado')?.assinado === true, 'associado assinado')
assert(
  soAssociado.filter((s) => s.papel !== 'associado').every((s) => !s.assinado),
  'demais pendentes',
)
assert(marcarTodosAssinados(mistos).every((s) => s.assinado), 'todos assinados')

const duplicado = iniciais.map((s, i) =>
  i === 2 ? { ...s, cpf: iniciais[1].cpf } : s,
)
assert(!signatariosEditaveisValidos(duplicado), 'CPF duplicado bloqueia')

console.log('signatariosTermo.check ok')
