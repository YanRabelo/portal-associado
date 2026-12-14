# Meus Benefícios — Situação na listagem (sem coluna Etapa)

**Data:** 2026-12-14  
**Escopo:** ajustar a listagem em `app/src` para remover a coluna Etapa e unificar Situação em três valores com cores definidas  
**Abordagem:** B — ajustar tipo + mock; manter `etapa` interno para drawers

## Objetivo

Na listagem dos benefícios:

1. Remover a coluna **Etapa**.
2. A coluna **Situação** passa a exibir apenas:
   - **Para pagamento** — fase de concessão (em andamento)
   - **Aberto** — fase de reembolso (em andamento)
   - **Concluído** — finalizado (sem saldo pendente)
3. Cores dos badges de Situação na listagem:
   - Para pagamento → laranja
   - Aberto → azul
   - Concluído → verde

## Decisões

| Tema | Decisão |
|------|---------|
| Estratégia | Abordagem B (tipo + mock + UI) |
| Coluna Etapa | Removida da tabela |
| Campo `etapa` nos dados | Mantido (`Concessão` \| `Reembolso`) para abrir o drawer certo no menu Parcelas |
| `SituacaoBeneficio` | `'Para pagamento' \| 'Aberto' \| 'Concluído'` |
| Labels antigos na listagem | Remover uso de Nova solicitação / Ativo / Quitado como situação do benefício |
| Badges de parcela nos drawers | Sem mudança de regras (Para pagamento / Aberto / Em atraso / Pago etc.) |

## Fora de escopo

- Redesign dos drawers de Concessão / Reembolso
- Remover `etapa` do modelo de dados
- Alterações em `src/` (legado na raiz)
- Filtros por etapa / situação

## Dados

Em `app/src/data/beneficios.ts`:

- Atualizar `SituacaoBeneficio` para os três valores.
- Ao criar benefício:
  - se saldo `> 0` e `etapa === 'Concessão'` → `Para pagamento`
  - se saldo `> 0` e `etapa === 'Reembolso'` → `Aberto`
  - se saldo `=== 0` → `Concluído`
- Mock deve incluir exemplos dos três estados (pelo menos um Concluído visível na primeira página ou fácil de achar).

## UI da listagem

Arquivos: `MeusBeneficios.tsx`, `MeusBeneficios.css`.

1. Cabeçalho de colunas: (ação) | Contrato | Benefício | Valor | Saldo | Parcelas | Situação.
2. Remover o `<StatusBadge status={beneficio.etapa} />` da linha.
3. Manter um único badge de situação com `beneficio.situacao`.
4. Ajustar `grid-template-columns` para 7 colunas (sem a faixa de Etapa).

## StatusBadge

Arquivos: `StatusBadge.tsx`, `StatusBadge.css`.

- Mapear tons da listagem:
  - `Para pagamento` → laranja (reutilizar/ajustar tom warning existente se já estiver laranja)
  - `Aberto` → azul (não mais neutral cinza quando usado como situação do benefício)
  - `Concluído` → verde (success)
- Manter suporte a status de parcela e demais labels ainda usados nos drawers, sem quebrar esses fluxos.
- Remover dependência de badges de `Etapa` na listagem; entradas `Concessão` / `Reembolso` no mapa só se ainda forem necessárias em outro lugar — se não forem, podem sair do mapa da listagem.

**Nota de conflito de rótulo:** `Aberto` e `Para pagamento` também existem como `SituacaoParcela`. Na listagem do benefício usam as cores acima; nos drawers de parcela, manter o visual atual das parcelas (não forçar a troca visual das linhas de parcela neste escopo). Se o CSS for compartilhado por string, preferir que a listagem e a parcela compartilhem o mesmo tom laranja/azul — aceitável e desejável para consistência.

## Arquitetura / arquivos

| Arquivo | Mudança |
|---------|---------|
| `app/src/data/beneficios.ts` | Tipo `SituacaoBeneficio`, lógica de `criarBeneficio`, mock |
| `app/src/pages/MeusBeneficios.tsx` | Remover coluna Etapa; só badge Situação |
| `app/src/pages/MeusBeneficios.css` | Grid sem coluna Etapa |
| `app/src/components/StatusBadge.tsx` | Tons dos três valores de situação |
| `app/src/components/StatusBadge.css` | Garantir laranja / azul / verde |

## Testes manuais

- [ ] Coluna Etapa não aparece no cabeçalho nem nas linhas
- [ ] Benefício em concessão mostra Situação **Para pagamento** em laranja
- [ ] Benefício em reembolso mostra Situação **Aberto** em azul
- [ ] Benefício quitado/finalizado mostra Situação **Concluído** em verde
- [ ] Menu Parcelas ainda abre ConcessaoDrawer / ReembolsoDrawer conforme `etapa`
- [ ] Layout da tabela (7 colunas) não quebra em desktop
- [ ] Paginação e demais colunas inalteradas em conteúdo

## Critério de pronto

Listagem sem Etapa; Situação só com os três valores e cores combinadas; drawers e `etapa` interno intactos.
