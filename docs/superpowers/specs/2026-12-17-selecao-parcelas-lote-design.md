# Seleção de parcelas para pagamento em lote

**Data:** 2026-12-17  
**Escopo:** drawer de reembolso (`ReembolsoDrawer`)  
**Abordagem:** modo de seleção no drawer + barra fixa + confirmação antes da cobrança

## Objetivo

Permitir pagamento em lote de parcelas **Aberto**, em sequência contínua, separado do pagamento individual.

## Fluxo

1. Drawer normal: cards com ações individuais (regras atuais: parcela atual + exceção 11/60).
2. CTA **Selecionar parcelas** → modo seleção (some botões individuais; checkbox só em Aberto).
3. Seleção contínua; salto preenche intermediárias elegíveis + toast discreto.
4. Desmarcar no meio → encolhe pelo fim (mantém números &lt; desmarcada).
5. Com seleção: barra fixa no rodapé (qtd, total, Pix, Boleto, Enviar, limpar, sair).
6. Ação → modal de confirmação → validação → cobrança única (demo) → feedback.

## Regras

| Tema | Decisão |
|------|---------|
| Elegíveis | `situacao === 'Aberto'` apenas |
| Continuidade | Sempre intervalo contínuo entre elegíveis |
| Salto | Auto-inclui intermediárias Aberto + toast |
| Desmarcar meio | Encolher pelo fim (opção 1) |
| Não Aberto | Não selecionável / não auto-incluída |
| Pagamento individual | Só fora do modo seleção |

## Fora de escopo

- Backend real / mutação permanente de situação
- Seleção em “Em atraso” ou “Quitado”
