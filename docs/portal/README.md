# Portal do Associado — regras, comportamentos e interações

Documentação do comportamento atual do demo em `app/src`.  
Fonte da verdade: o que o portal faz hoje. As specs em `docs/superpowers/specs/` ficam como histórico das entregas.

Não há API. Valores, estados e fluxos são calculados e mantidos no próprio demo.

## Como ler

Cada arquivo cobre uma funcionalidade principal:

1. O que a tela faz
2. Regras
3. Interações
4. Estados vazios e bloqueios
5. Valores de referência do demo, quando houver

## Índice

| Arquivo | Funcionalidade |
|---------|----------------|
| [01-listagem.md](./01-listagem.md) | Header, listagem, menus, paginação e situações |
| [02-valores-reembolso.md](./02-valores-reembolso.md) | Cálculo local, campos de valor, saldo e contratos |
| [03-parcelas-reembolso.md](./03-parcelas-reembolso.md) | Drawer de reembolso, seleção, lote, Pix, boleto e detalhes |
| [04-extrato.md](./04-extrato.md) | Extrato, totais, quitação, imprimir e enviar |
| [05-concessao.md](./05-concessao.md) | Drawer de concessão e contrato concluído |
| [06-prorrogacao.md](./06-prorrogacao.md) | Aviso, solicitação, recusa, análise, cancelamento e detalhes |
| [07-termo-aditivo.md](./07-termo-aditivo.md) | Signatários, assinatura, acompanhamento e efetivação |
| [08-notificacoes.md](./08-notificacoes.md) | Sino, tipos, clique e prazos |

## Contratos do demo

Associado logado: **Pedro Lauro Rodrigues Silva**, CPF `098.293.303-01`, inscrição `00023890`.

| Contrato | Benefício | Etapa interna | Situação na listagem | Parcelas | Valor | Saldo |
|----------|-----------|---------------|----------------------|----------|-------|-------|
| `1320001/2026` | Equipe Bem - Aquisição de veículo | Reembolso | Aberto | 09 de 60 | R$ 60.000,00 | R$ 62.271,00 a reembolsar |
| `1320002/2026` | Ajuda Mútua - RB1 | Concessão | Concessão | 05 de 06 | R$ 6.060,00 | R$ 1.010,00 a receber |
| `1310002/2026` | Equipa Bem - Aquisição de imóveis | Concessão | Concessão | 02 de 07 | R$ 7.420,00 | R$ 6.572,00 a receber |
| `1310003/2026` | Auxílio Creche | Concessão | Concessão | 02 de 08 | R$ 8.880,00 | R$ 8.372,57 a receber |
| `1310001/2026` | Férias mais | Concessão | Concluído | 06 de 06 | R$ 6.060,00 | R$ 0,00 a reembolsar |

A listagem ordena **Aberto**, depois **Concessão**, depois **Concluído**.

## Como abrir o demo

Em `app/`:

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar no terminal.
