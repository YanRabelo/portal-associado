# Termo Aditivo — Implementation Plan

> **For agentic workers:** Execute task-by-task. Spec: `docs/superpowers/specs/2026-12-16-termo-aditivo-assinatura-design.md`

**Goal:** Após fechar “Solicitação enviada”, mostrar banner Termo Aditivo; ao assinar no Signer, modal de sucesso + parcelas 05/12 + Detalhes concluídos + sem Cancelar.

**Tech Stack:** React 19, TypeScript, Vite, CSS em `app/src`.

## Tasks

1. Extender `SituacaoProrrogacao` + helper `aplicarProrrogacaoEfetivada` em `beneficios.ts`
2. Variante `termo` em `AssinaturaPendenteInformativo`
3. Etapas dinâmicas em `DetalhesProrrogacaoModal`
4. Criar `ProrrogacaoEfetivadaModal` (+ css)
5. Wire em `MeusBeneficios.tsx` (fechar modal → termo; Signer → efetivada)
6. `npm run build` em `app/`
