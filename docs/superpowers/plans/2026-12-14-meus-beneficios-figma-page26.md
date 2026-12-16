# Meus Benefícios Figma Page 26 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar na Page 26 do Figma (`jUwfW0IPqZQ4NpehjUxdXK`) cinco frames editáveis de Meus benefícios alinhados ao app em `app/src`.

**Architecture:** Clonar frames existentes na página `↳ Meus benefícios`, mover/clonar para Page 26, depois atualizar listagem (sem Etapa; Situação Concessão/Aberto/Concluído) e montar estados (menu, drawers, extrato) a partir das bases já no arquivo. Código do app não muda nesta entrega.

**Tech Stack:** Figma MCP (`create_session`, `use_figma`, `get_metadata`, `get_screenshot`), Plugin API (clone, rename, text/badge overrides), design system já presente no arquivo.

**Spec:** `docs/superpowers/specs/2026-12-14-meus-beneficios-figma-page26-design.md`

## Global Constraints

- Destino: página `2573:25850` (renomear para `↳ Meus benefícios (v2)`).
- Não alterar/apagar a página antiga `↳ Meus benefícios` (`2536:5501`).
- Fonte de verdade: `app/src` (não o frame antigo com coluna Etapa).
- Situação na listagem: `Concessão` (laranja) · `Aberto` (azul) · `Concluído` (verde).
- Fora de escopo: modais PIX/boleto/detalhes do valor; mobile; mudanças de código.
- Skills obrigatórias antes de mutações: `figma-use` + `figma-generate-design`; `skillNames` em todo `use_figma` mutante.
- Sessão: `create_session` com `fileKey` `jUwfW0IPqZQ4NpehjUxdXK`; reutilizar `sessionId`.
- Entregável editável: sem screenshot raster como UI final.
- Commits de docs só se o usuário pedir.

---

## File / node map

| Alvo | Responsabilidade |
|------|------------------|
| Page `2573:25850` | Destino; renomear |
| Clone de `2537:296` | Frame listagem base |
| Clone + dropdown menu | Frame menu ações |
| Clone listagem + `2561:16536` | Frame drawer concessão |
| Clone listagem + `2561:11583` | Frame drawer reembolso |
| Clone de `2566:18901` | Frame extrato |
| `app/src/pages/MeusBeneficios.tsx` | Referência de colunas/menu/paginação (somente leitura) |
| `app/src/data/beneficios.ts` | Mock de 5 contratos (somente leitura) |
| `app/src/components/{ConcessaoDrawer,ReembolsoDrawer,ExtratoBeneficio}.tsx` | Referência de conteúdo dos overlays (somente leitura) |

IDs de clones novos devem ser capturados e passados como string literal entre tasks (`use_figma` não persiste estado).

---

### Task 1: Renomear Page 26 e posicionar área de trabalho

**Files / nodes:**
- Modify: page `2573:25850`
- Read: page `2536:5501` (inventário; sem mutação)

**Interfaces:**
- Consumes: `fileKey` `jUwfW0IPqZQ4NpehjUxdXK`, page id `2573:25850`
- Produces: página nomeada `↳ Meus benefícios (v2)`; confirmação de que a página está vazia ou limpa de lixo

- [ ] **Step 1: Abrir sessão Figma**

Chamar `create_session` com:
- `fileKey`: `jUwfW0IPqZQ4NpehjUxdXK`
- `description`: Create Meus benefícios frames on Page 26 matching app

Guardar `sessionId` para todos os calls seguintes.

- [ ] **Step 2: Inventariar bases na página antiga (read-only)**

`use_figma` (read-only) — `skillNames`: `figma-use`:

```js
const page = await figma.getNodeByIdAsync("2536:5501");
if (page?.type !== "PAGE") return { pageNotFound: "2536:5501" };
await figma.setCurrentPageAsync(page);
const top = page.children.map((n) => ({
  id: n.id,
  name: n.name,
  type: n.type,
  x: "x" in n ? n.x : null,
  y: "y" in n ? n.y : null,
  w: "width" in n ? n.width : null,
  h: "height" in n ? n.height : null,
}));
return {
  needed: {
    listagem: top.find((n) => n.id === "2537:296") ?? null,
    concessao: top.find((n) => n.id === "2561:16536") ?? null,
    reembolso: top.find((n) => n.id === "2561:11583") ?? null,
    extrato: top.find((n) => n.id === "2566:18901") ?? null,
  },
  topCount: top.length,
};
```

Expected: os quatro IDs existem.

- [ ] **Step 3: Renomear Page 26**

`use_figma` — `skillNames`: `figma-use,figma-generate-design`:

```js
const page = await figma.getNodeByIdAsync("2573:25850");
if (page?.type !== "PAGE") return { pageNotFound: "2573:25850" };
await figma.setCurrentPageAsync(page);
page.name = "↳ Meus benefícios (v2)";
return {
  mutatedNodeIds: [page.id],
  name: page.name,
  childCount: page.children.length,
};
```

Expected: `name === "↳ Meus benefícios (v2)"`.

- [ ] **Step 4: Validar**

`get_metadata` sem `nodeId` — a lista de páginas deve mostrar `↳ Meus benefícios (v2)` no lugar de Page 26; a página antiga `↳ Meus benefícios` permanece.

---

### Task 2: Frame 1 — Listagem alinhada ao app

**Files / nodes:**
- Create (clone): frame listagem na page `2573:25850`
- Source: `2537:296`
- Reference (read-only): `app/src/pages/MeusBeneficios.tsx`, `app/src/data/beneficios.ts`

**Interfaces:**
- Consumes: page destino; source `2537:296`
- Produces: `listagemId` (string) — frame `Meus benefícios — Listagem` 1920×~1080 na page v2

- [ ] **Step 1: Clonar `2537:296` para a page v2**

`use_figma` — `skillNames`: `figma-use,figma-generate-design`:

```js
const [destPage, source] = await Promise.all([
  figma.getNodeByIdAsync("2573:25850"),
  figma.getNodeByIdAsync("2537:296"),
]);
if (destPage?.type !== "PAGE") return { pageNotFound: "2573:25850" };
if (!source || !("clone" in source)) return { sourceMissing: "2537:296" };
await figma.setCurrentPageAsync(destPage);
const clone = source.clone();
clone.name = "Meus benefícios — Listagem";
clone.x = 0;
clone.y = 0;
if (clone.parent !== destPage) destPage.appendChild(clone);
return {
  createdNodeIds: [clone.id],
  listagemId: clone.id,
  name: clone.name,
  size: { w: clone.width, h: clone.height },
};
```

Guardar `listagemId`.

- [ ] **Step 2: Remover coluna Etapa do header e das linhas**

No clone (`listagemId`):

1. Localizar textos de header com conteúdo `Etapa` (ou posição da 4ª coluna de dados no grid antigo).
2. Remover o nó de header `Etapa`.
3. Em cada linha de benefício, remover a instância/badge de etapa (Concessão/Reembolso como coluna separada), mantendo só Situação.
4. Ajustar layout das colunas restantes para: `⋯` | Contrato | Benefício | Valor | Saldo | Parcelas | Situação.

Se o frame antigo usar posição absoluta nas células, realinhar X das colunas restantes de forma consistente (não deixar buraco onde era Etapa). Preferir editar o clone in-place a recriar a tabela do zero.

Script-padrão (adaptar IDs descobertos no clone):

```js
const listagem = await figma.getNodeByIdAsync("LISTAGEM_ID");
// switch to dest page first
const texts = listagem.findAll((n) => n.type === "TEXT");
const etapaHeaders = texts.filter((t) => t.characters.trim() === "Etapa");
// remove etapa header nodes and etapa badge instances in rows — return mutated IDs
return { mutatedNodeIds: [...], removedCount: etapaHeaders.length };
```

- [ ] **Step 3: Atualizar badges de Situação e copy das linhas para o mock do app**

Dados a refletir (ordem Aberto → Concessão → Concluído, de `beneficios.ts`):

| Contrato | Benefício | Situação | Cor badge |
|----------|-----------|----------|-----------|
| `1320001/2026` | Equipe Bem - Aquisição de veículo | Aberto | azul (`info`) |
| `1320002/2026` | Ajuda mútua | Concessão | laranja (`warning`) |
| `1310002/2026` | Equipa Bem - Aquisição de imóveis | Concessão | laranja |
| `1310003/2026` | Auxílio Creche | Concessão | laranja |
| `1310001/2026` | Férias mais | Concluído | verde (`success`) |

Regras de copy:
- Saldo: valor formatado BRL + subtítulo `a reembolsar` (Aberto/Concluído ou etapa Reembolso) / `a receber` (Concessão).
- Parcelas: `formatarParcelas` → zero-padded (`09 de 60`, `02 de 06`, etc.).
- Situação: texto do badge exatamente `Aberto` | `Concessão` | `Concluído` (não “Nova solicitação”, não “Para pagamento” na listagem).

Usar `setProperties` em badges/instâncias quando existirem TEXT props; senão `loadFontAsync` + `characters`.

- [ ] **Step 4: Conferir chrome da listagem**

Verificar no clone:
- Nav **Associado** ativa
- Título **Meus benefícios** / subtítulo **Listagem dos meus benefícios**
- Card **Listagem dos benefícios**
- Footer: Exibir + select + “de **N** resultados” + paginação

Corrigir textos divergentes com a receita canônica de font load.

- [ ] **Step 5: Screenshot de validação do Frame 1**

`get_screenshot` (ou `await node.screenshot()`) do `listagemId`.

Checklist visual:
- [ ] Sem coluna Etapa
- [ ] Três cores de situação corretas
- [ ] Header Associado ok
- [ ] Sem texto placeholder (“Title”, “Heading”)

---

### Task 3: Frame 2 — Menu ações

**Files / nodes:**
- Create: clone de `listagemId` → `Meus benefícios — Menu ações`
- Reference: menu em `MeusBeneficios.tsx` (`MENU_ITEMS`: Parcelas, Contrato, Extrato)

**Interfaces:**
- Consumes: `listagemId` da Task 2
- Produces: `menuFrameId`

- [ ] **Step 1: Clonar listagem atualizada**

```js
const destPage = await figma.getNodeByIdAsync("2573:25850");
const listagem = await figma.getNodeByIdAsync("LISTAGEM_ID");
await figma.setCurrentPageAsync(destPage);
const clone = listagem.clone();
clone.name = "Meus benefícios — Menu ações";
clone.x = listagem.x + listagem.width + 120;
clone.y = listagem.y;
return { createdNodeIds: [clone.id], menuFrameId: clone.id };
```

- [ ] **Step 2: Abrir / construir dropdown do `⋯` na primeira linha**

Itens obrigatórios (ícone + label):

1. Parcelas  
2. Contrato  
3. Extrato  

Se a base clonada já tiver um `Dropdown menu` / componente de menu fechado, setar variante aberta ou instanciar o menu do design system sobre a primeira linha. Se não houver, montar um auto-layout vertical branco com sombra, itens com ícones SVG importados via `figma.createNodeFromSvg` a partir de:

- `app/public/assets/icon-menu-parcelas.svg`
- `app/public/assets/icon-menu-contrato.svg`
- `app/public/assets/icon-menu-extrato.svg`

Posicionar o menu abaixo/ao lado do botão kebab da primeira row, sem cortar conteúdo.

- [ ] **Step 3: Screenshot de validação**

Checklist:
- [ ] Menu visível com 3 itens
- [ ] Listagem ao fundo intacta
- [ ] Apenas um menu aberto

---

### Task 4: Frame 3 — Parcelas concessão

**Files / nodes:**
- Create: clone de listagem + overlay drawer
- Source drawer: `2561:16536` (`Parcelas concessão/aberto`)
- Reference: `app/src/components/ConcessaoDrawer.tsx`
- Mock: contrato `1320002/2026` (Ajuda mútua)

**Interfaces:**
- Consumes: `listagemId`
- Produces: `concessaoFrameId`

- [ ] **Step 1: Clonar listagem como base do frame**

Nome: `Meus benefícios — Parcelas concessão`. Posicionar à direita do frame de menu (+120px gap).

- [ ] **Step 2: Adicionar backdrop + clonar drawer**

```js
const frame = await figma.getNodeByIdAsync("CONCESSAO_FRAME_ID");
const drawerSrc = await figma.getNodeByIdAsync("2561:16536");
const backdrop = figma.createRectangle();
backdrop.name = "Backdrop";
backdrop.resize(frame.width, frame.height);
backdrop.fills = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 }, opacity: 0.4 }];
backdrop.x = 0;
backdrop.y = 0;
frame.appendChild(backdrop);
const drawer = drawerSrc.clone();
frame.appendChild(drawer);
drawer.x = frame.width - drawer.width;
drawer.y = 0;
// se altura do drawer > frame, aumentar frame.height
return { createdNodeIds: [backdrop.id, drawer.id], mutatedNodeIds: [frame.id] };
```

- [ ] **Step 3: Alinhar conteúdo do drawer ao ConcessaoDrawer**

Header:
- Título: `Ajuda mútua`
- Sub: `Contrato N° 1320002/2026`

Cada parcela:
- `Parcela NN de TT`
- Badge `Para pagamento` ou `Pago`
- Label `Valor a receber` + valor
- `Prev. de pagamento` + data

Remover UI de reembolso (filtros Aberto/Em atraso, pagar, etc.) se o clone vier misturado.

- [ ] **Step 4: Screenshot de validação**

Checklist:
- [ ] Backdrop + drawer à direita
- [ ] Dados do contrato de concessão
- [ ] Sem filtros de reembolso

---

### Task 5: Frame 4 — Parcelas reembolso

**Files / nodes:**
- Create: clone de listagem + overlay
- Source drawer: `2561:11583` (`Parcelas reembolso`)
- Reference: `app/src/components/ReembolsoDrawer.tsx`
- Mock: contrato `1320001/2026` (Equipe Bem - Aquisição de veículo)

**Interfaces:**
- Consumes: `listagemId`
- Produces: `reembolsoFrameId`

- [ ] **Step 1: Clonar listagem**

Nome: `Meus benefícios — Parcelas reembolso`. Gap +120px à direita do frame concessão.

- [ ] **Step 2: Backdrop + clonar drawer `2561:11583`**

Mesmo padrão da Task 4. Se o drawer for muito alto (metadata aponta ~4422px), ou:
- encaixar o drawer com scroll visual / altura da viewport 1080 mostrando o topo + filtros + primeiras parcelas, **ou**
- aumentar a altura do frame para acomodar o conteúdo principal sem cortar o header/filtros.

Preferência: frame 1920×1080 com drawer posicionado à direita mostrando estado default **filtro Aberto** (como `filtroInicial` do app).

- [ ] **Step 3: Setar estado default e copy**

- Header: nome + `Contrato N° 1320001/2026`
- Filtro ativo: **Aberto**
- Não incluir modais de pagamento/detalhes neste frame

- [ ] **Step 4: Screenshot de validação**

Checklist:
- [ ] Drawer reembolso com filtros
- [ ] Filtro Aberto ativo
- [ ] Sem modal sobreposto

---

### Task 6: Frame 5 — Extrato de benefício

**Files / nodes:**
- Create: clone de `2566:18901`
- Reference: `app/src/components/ExtratoBeneficio.tsx`
- Mock sugerido: mesmo contrato do menu (ex. `1320001/2026` ou concessão `1320002/2026`) — usar um benefício com parcelas suficientes para a tabela

**Interfaces:**
- Consumes: source `2566:18901`, page destino
- Produces: `extratoFrameId`

- [ ] **Step 1: Clonar extrato para a page v2**

```js
const destPage = await figma.getNodeByIdAsync("2573:25850");
const source = await figma.getNodeByIdAsync("2566:18901");
await figma.setCurrentPageAsync(destPage);
const clone = source.clone();
clone.name = "Extrato de benefício";
// posicionar abaixo ou à direita da fileira de frames 1–4
clone.x = 0;
clone.y = 1200;
return { createdNodeIds: [clone.id], extratoFrameId: clone.id };
```

- [ ] **Step 2: Alinhar ao ExtratoBeneficio**

Conferir / corrigir:
- Título **Extrato de benefício** + subtítulo de consulta
- Botões Imprimir / Enviar
- Card: logo, `Contrato N° …`, nome + `(Concessão)` ou `(Reembolsável)`
- Associado: Pedro Lauro Rodrigues Silva, CPF, inscrição, e-mail
- Métricas: Parcelas, Valor contratado, Valor a receber/reembolsar, Concessão `30/01/2026`, Situação Regular
- Tabela: Parcelas · Valor · Correção · Multa · Vencimento · Pagamento · Total

- [ ] **Step 3: Screenshot de validação**

Checklist:
- [ ] Não é drawer; é página/card full
- [ ] Tabela e métricas preenchidas
- [ ] Sem placeholders

---

### Task 7: Validação final da page v2

**Files / nodes:**
- Read: page `2573:25850` e os cinco frames
- Read: page antiga `2536:5501` (garantir intacta)

**Interfaces:**
- Consumes: ids das Tasks 2–6
- Produces: checklist de pronto da spec atendido

- [ ] **Step 1: Inventário da page v2**

```js
const page = await figma.getNodeByIdAsync("2573:25850");
await figma.setCurrentPageAsync(page);
return {
  name: page.name,
  frames: page.children.map((n) => ({ id: n.id, name: n.name, w: n.width, h: n.height })),
};
```

Expected names (exact ou prefixo claro):
1. `Meus benefícios — Listagem`
2. `Meus benefícios — Menu ações`
3. `Meus benefícios — Parcelas concessão`
4. `Meus benefícios — Parcelas reembolso`
5. `Extrato de benefício`

- [ ] **Step 2: Confirmar página antiga intacta**

`get_metadata` em `2536:5501` — `2537:296`, `2561:16536`, `2561:11583`, `2566:18901` ainda existem.

- [ ] **Step 3: Screenshot composição (opcional overview)**

Um screenshot por frame se ainda não feito; não adicionar raster como filho dos frames.

- [ ] **Step 4: Critério de pronto (spec)**

- [ ] Page renomeada `↳ Meus benefícios (v2)`
- [ ] 5 frames nomeados
- [ ] Listagem sem Etapa + 3 situações/cores
- [ ] Menu / drawers / extrato editáveis
- [ ] Página antiga intacta

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|------------------|------|
| Destino Page 26 + rename | Task 1 |
| Frame listagem sem Etapa + situações | Task 2 |
| Frame menu Parcelas/Contrato/Extrato | Task 3 |
| Frame drawer concessão | Task 4 |
| Frame drawer reembolso (filtro Aberto) | Task 5 |
| Frame extrato | Task 6 |
| Página antiga intacta + validação | Task 7 |
| Sem modais pagamento/detalhes | Tasks 4–5 (explicitamente fora) |
| Sem mudanças de código | Global Constraints |

Sem placeholders TBD/TODO no plano. IDs de clone são produzidos e consumidos via string literal entre tasks.
