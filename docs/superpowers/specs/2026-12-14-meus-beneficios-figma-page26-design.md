# Meus Benefícios — Figma Page 26 (code → design)

**Data:** 2026-12-14  
**Arquivo Figma:** [UI - Portal do associado](https://www.figma.com/design/jUwfW0IPqZQ4NpehjUxdXK/UI---Portal-do-associado) (`jUwfW0IPqZQ4NpehjUxdXK`)  
**Destino:** página `2573:25850` (hoje “Page 26”)  
**Fonte de verdade:** código em `app/src` (listagem + drawers + extrato)  
**Abordagem:** clonar frames existentes na página `↳ Meus benefícios` e atualizar para o estado atual do app

## Objetivo

Criar na Page 26 a tela **Meus benefícios** (aba Associado) alinhada ao que está implementado no projeto, com frames de estado para menu, drawers e extrato — camadas editáveis (componentes/instâncias), não raster único.

## Decisões

| Tema | Decisão |
|------|---------|
| Onde criar | Page 26 (`2573:25850`); renomear para `↳ Meus benefícios (v2)` |
| Página antiga | Manter intacta como referência (`↳ Meus benefícios` / `2536:5501`) |
| Estratégia | Clonar frames + drawers/extrato existentes; ajustar ao código |
| Fonte de verdade | `app/src` (não o frame antigo com coluna Etapa) |
| Escopo de frames | 5 frames (listagem, menu, drawer concessão, drawer reembolso, extrato) |
| Situação na listagem | `Concessão` (laranja) · `Aberto` (azul) · `Concluído` (verde) |
| Coluna Etapa | Ausente na listagem |

## Fora de escopo

- Modais de pagamento (PIX/boleto) e “Detalhes do valor”
- Wire real de Contrato (PDF) no Figma
- Mobile
- Alterar ou apagar a página Figma antiga
- Mudanças de código nesta entrega

## Estrutura na Page 26

Cinco frames desktop (1920×1080; Extrato pode ser mais alto / hug):

| # | Nome do frame | Base a clonar | Conteúdo |
|---|---------------|---------------|----------|
| 1 | Meus benefícios — Listagem | `2537:296` | Header + listagem alinhada ao app |
| 2 | Meus benefícios — Menu ações | Frame 1 + dropdown | Menu `⋯` aberto |
| 3 | Meus benefícios — Parcelas concessão | Frame 1 + `2561:16536` | Drawer concessão + backdrop |
| 4 | Meus benefícios — Parcelas reembolso | Frame 1 + `2561:11583` | Drawer reembolso + backdrop |
| 5 | Extrato de benefício | `2566:18901` | Tela de extrato alinhada ao app |

## Frame 1 — Listagem

### Chrome

- Header global com nav **Associado** ativa e CTA “Solicitar Benefício”
- Page header: título **Meus benefícios**, subtítulo **Listagem dos meus benefícios**, ajuda + link Manual do sistema

### Card / tabela

- Título do card: **Listagem dos benefícios**
- Colunas (7): ação (`⋯`) \| Contrato \| Benefício \| Valor \| Saldo \| Parcelas \| Situação
- Sem coluna Etapa
- Linha:
  - Saldo em destaque + subtítulo `a receber` (concessão) ou `a reembolsar` (reembolso / concluído)
  - Parcelas no formato `NN de TT` (ex.: `02 de 06`)
  - Badge de Situação conforme tabela de decisões
- Dados: mock do app (`beneficios.ts` — 5 contratos; ordem Aberto → Concessão → Concluído)

### Footer

- “Exibir:” + select (default 10) + “de **N** resultados”
- Paginação: Anterior · páginas · Próximo

## Frame 2 — Menu ações

- Mesma listagem do Frame 1
- Menu dropdown no `⋯` da primeira linha (ou linha representativa)
- Itens: **Parcelas**, **Contrato**, **Extrato** (ícone + texto)
- Um menu visível; restante da UI inalterada

## Frame 3 — Parcelas concessão

- Listagem ao fundo + backdrop
- Drawer à direita (base `2561:16536`):
  - Header: nome do benefício + Contrato N° + fechar
  - Lista de parcelas: número (`Parcela NN de TT`), badge (Para pagamento / Pago), valor a receber, previsão de pagamento
- Sem filtros nem fluxo de pagamento
- Dados: benefício de concessão do mock (ex.: contrato `1320002/2026`)

## Frame 4 — Parcelas reembolso

- Listagem ao fundo + backdrop
- Drawer (base `2561:11583`) com:
  - Header do benefício/contrato
  - Filtros: Aberto / Em atraso / Quitado / Todas
  - Estado default: filtro **Aberto**
  - Linhas de parcela com valor e ações (pagar / detalhes / enviar) conforme o componente do app e o frame base
- Modais sobrepostos **não** entram neste frame

## Frame 5 — Extrato de benefício

- Tela dedicada (não drawer), base `2566:18901`, alinhada a `ExtratoBeneficio.tsx`:
  - Header: voltar + título **Extrato de benefício** + subtítulo
  - Ações: Imprimir · Enviar
  - Card: logo, Contrato N°, nome do benefício (tipo Concessão / Reembolsável)
  - Dados do associado (Pedro Lauro…), métricas (parcelas, valor, saldo, concessão, situação Regular)
  - Tabela: Parcelas · Valor · Correção · Multa · Vencimento · Pagamento · Total

## Critério de pronto

- Page 26 renomeada e com os 5 frames nomeados
- Listagem sem Etapa e com as 3 situações/cores do app
- Menu, drawers e extrato editáveis (instâncias/componentes onde a base já usa)
- Página antiga intacta
- Screenshot de validação de cada frame vs. referência do app / base clonada

## Referências de código

- `app/src/pages/MeusBeneficios.tsx` (+ CSS)
- `app/src/data/beneficios.ts`
- `app/src/components/StatusBadge.tsx`
- `app/src/components/ConcessaoDrawer.tsx`
- `app/src/components/ReembolsoDrawer.tsx`
- `app/src/components/ExtratoBeneficio.tsx`
- `app/src/components/AppHeader.tsx`
