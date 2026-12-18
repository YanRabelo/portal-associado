# Aviso de prorrogação disponível (resumido)

**Data:** 2026-12-18  
**Escopo:** listagem Meus Benefícios (`ProrrogacaoInformativo` + `MeusBeneficios`)

## Objetivo

Informar que existem contratos elegíveis à prorrogação sem ocupar a página com texto longo ou CTAs de manifestação — especialmente quando há mais de um contrato.

## Comportamento

- Um único aviso acima da listagem, só se houver ≥ 1 contrato com `prorrogacao.situacao === 'disponivel'`.
- Ícone info + título **Prorrogação disponível**.
- Texto:
  - 1 contrato: `O contrato nº [n] permite prorrogação.`
  - N > 1: `[N] contratos permitem prorrogação.`
- Única ação: **Ver na listagem** → rola até a tabela e destaca as linhas elegíveis.
- Sem “Solicitar prorrogação” / “Não tenho interesse” no aviso.
- Manifestação continua no menu da linha.
- Prazos e condições ficam no fluxo de solicitação / detalhes.
- Após manifestação, o contrato deixa de contar no aviso (texto/quantidade atualizam).
