# Meus Benefícios — alinhamento ao Figma

**Data:** 2026-12-14  
**Frame:** [UI - Portal do associado / Meus benefícios](https://www.figma.com/design/jUwfW0IPqZQ4NpehjUxdXK/UI---Portal-do-associado?node-id=2537-296) (`2537:296`)  
**Escopo:** alinhar o código existente em `app/src` ao design (abordagem A)

## Objetivo

Ajustar a tela **Meus benefícios** para ficar visualmente e estruturalmente alinhada ao Figma, reaproveitando o app atual, sem reescrever header nem fluxos laterais neste passo.

## Decisões

| Tema | Decisão |
|------|---------|
| Estratégia | Ajuste focado em `app/src` (não rewrite) |
| Filtros Todos / Concessão / Reembolso | Remover por enquanto |
| Menu `⋯` | Só UI — Parcelas / Contrato / Extrato sem ações |
| Clique na linha | Não abre expansão nem drawer |
| Paginação | Funcional com dados mock |
| `ParcelasConcessao` / `ReembolsoDrawer` | Permanecem no repo; fora do fluxo desta tela |

## Fora de escopo

- Reimplementar ou pixel-match do `AppHeader`
- Wire de ações do menu (Parcelas / Contrato / Extrato)
- Reativar filtros por etapa
- Alterações em `src/` (legado na raiz do monorepo)

## Arquitetura / arquivos

Trabalho principal:

- `app/src/pages/MeusBeneficios.tsx` — estrutura da página, linhas, menu, paginação
- `app/src/pages/MeusBeneficios.css` — layout alinhado ao card/tabela/footer do Figma
- `app/src/data/beneficios.ts` — expandir mock se necessário para paginar; ajustar labels de situação/parcelas se forem necessários para bater o visual do frame

Componentes existentes reutilizados sem mudança de fluxo:

- `StatusBadge` — badges de Etapa e Situação
- `AppHeader` — sem mudança neste passo

## UI da listagem

1. Manter page header: título “Meus benefícios”, subtítulo “Listagem dos meus benefícios”, bloco de ajuda + Manual do sistema.
2. Remover a tablist de filtros por etapa.
3. Card branco com título **“Listagem dos benefícios”**.
4. Cabeçalho de colunas: (ação) | Contrato | Benefício | Etapa | Valor | Saldo | Parcelas | Situação.
5. Cada linha:
   - Botão `⋯` à esquerda
   - Contrato, nome do benefício
   - Badge de etapa (Concessão azul / Reembolso laranja)
   - Valor formatado em BRL
   - Saldo em destaque + subtítulo “a receber” (Concessão) ou “a reembolsar” (Reembolso)
   - Parcelas no formato `NN de TT` (zero-padded conforme o design, ex.: `02 de 06`)
   - Badge de situação
6. Sem chevron/ícone de drawer à direita; sem `aria-expanded` ligado a painel nesta versão.

## Menu `⋯`

- Um menu aberto por vez (estado local: `menuAberto: string | null`).
- Itens: **Parcelas**, **Contrato**, **Extrato** (ícones + texto, estilo dropdown do Figma).
- Clique no item: fecha o menu; **não** dispara navegação, expansão ou drawer.
- Fecha ao clicar fora ou ao clicar de novo no `⋯` da mesma linha.

## Paginação

- Estado: `pageSize` (default 10), `page` (1-based).
- Footer esquerdo: “Exibir:” + select de page size + “de **N** resultados” (`N = beneficios.length`).
- Footer direito: Anterior, números de página (com elipse quando houver muitas), Próximo.
- Página atual destacada (azul `#187bf0`).
- Lista renderizada = slice do mock conforme `page` / `pageSize`.
- Expandir o mock o suficiente para exercitar várias páginas (o frame cita “300 resultados”; não é obrigatório gerar 300 — gerar volume razoável, ex. dezenas, desde que a paginação seja testável).

## Dados / estados

- Fonte continua sendo o array mock em `beneficios.ts`.
- Situação no Figma aparece como “Nova solicitação”; se o mock/badge atual não cobrir esse label, atualizar tipo/mock/`StatusBadge` o mínimo necessário para o visual do frame.
- Erros de rede / loading: N/A (só mock).

## Testes manuais

- [ ] Página carrega sem filtros de etapa
- [ ] Card e colunas batem com o Figma
- [ ] Menu abre/fecha; itens não abrem painéis
- [ ] Paginação muda a lista; page size altera quantas linhas aparecem
- [ ] Header existente continua intacto
- [ ] Drawer/expansão não aparecem ao interagir com a listagem

## Critério de pronto

Listagem de Meus benefícios em `app/` alinhada ao frame `2537:296` nas decisões acima, sem regressão no header e sem wiring das ações do menu.
