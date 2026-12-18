# Notificações — assinatura pendente

**Data:** 2026-12-18  
**Escopo:** `AppHeader` + `MeusBeneficios` (substitui informativos de Carta/Termo)

## Objetivo

Mover os avisos de assinatura pendente (Carta de Intenção e Termo Aditivo) do informativo acima da listagem para o dropdown do sino de notificações.

## Comportamento

- Badge no sino com a quantidade de notificações de assinatura pendente.
- Dropdown curto: ícone + título + benefício/contrato.
- Clique no item abre o modal de assinatura eletrônica (sem CTA “Assinar” na lista).
- Estado vazio: “Nenhuma notificação no momento”.
- Remover `AssinaturaPendenteInformativo` acima da listagem.
- Manter o aviso resumido de **Prorrogação disponível**.
