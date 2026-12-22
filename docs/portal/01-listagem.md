# Listagem, header e menus

**Escopo:** `AppHeader`, `MeusBeneficios`  
**Comportamento:** estado atual do demo

## O que a tela faz

A página **Meus benefícios** mostra o associado logado, a listagem dos contratos e o acesso a parcelas, contrato, extrato e prorrogação.

## Header

- Logo **Mútua 360**.
- Navegação visual: Inicio, Associado (ativo), Beneficios, Serviços, Outros. Os itens não trocam de página neste demo.
- Tema, configurações, **Solicitar Benefício** e o menu do usuário são visuais.
- O sino de notificações funciona. Regras em [08-notificacoes.md](./08-notificacoes.md).
- Nome exibido: **Pedro Lauro**, perfil **Associado**.

## Cabeçalho da página

- Título: **Meus benefícios**
- Subtítulo: **Listagem dos meus benefícios**
- Texto de ajuda com o link **Manual do sistema** (`href="#"`)

Quando existe contrato elegível à prorrogação e ainda sem recusa, aparece o aviso **Prorrogação disponível**. Regras em [06-prorrogacao.md](./06-prorrogacao.md).

## Listagem

Título do card: **Listagem dos benefícios**.

Colunas:

1. Ações (`⋯`)
2. Contrato
3. Benefício
4. Valor
5. Saldo
6. Parcelas
7. Situação

Regras da linha:

- **Saldo** mostra o valor em destaque e o rótulo `a receber` na concessão em andamento, ou `a reembolsar` no reembolso e no contrato concluído.
- **Parcelas** usa o formato `NN de TT`, com pagas e total.
- **Situação** usa três valores:
  - **Concessão** — laranja
  - **Aberto** — azul
  - **Concluído** — verde
- O campo interno `etapa` (`Concessão` ou `Reembolso`) não aparece na tabela. Ele só decide qual drawer de parcelas abrir.

Ícone ao lado do contrato, com tooltip:

| Situação da prorrogação | Tooltip |
|-------------------------|---------|
| `disponivel` | Prorrogação disponível |
| `aguardando_termo` | Assinatura do Termo Aditivo pendente |
| `aguardando_assinaturas` | Acompanhamento das assinaturas pendente |

O ícone permanece depois de **Não tenho interesse** ou de cancelar a solicitação, enquanto a situação da prorrogação continuar `disponivel`. As ações de solicitar e recusar somem do menu nesses casos.

## Paginação

- **Exibir:** 10, 25 ou 50. Padrão: 10.
- Texto: `de N resultados`.
- **Anterior** / **Próximo** e números de página.
- Trocar a quantidade por página volta para a página 1.
- Com 5 contratos e 10 itens, a paginação fica em uma única página.

## Menu da linha

Abre no `⋯`. Fecha ao clicar fora, ao escolher uma ação ou ao abrir outro menu.

Itens sempre presentes:

- **Parcelas**
- **Contrato** — abre `/assets/contrato-exemplo.pdf` em nova aba

**Extrato** aparece só quando a situação do benefício é **Aberto** ou **Concluído**.

**Termo Aditivo** aparece depois de **Contrato** quando a prorrogação está `efetivada`. Abre o mesmo PDF de exemplo.

Ações de prorrogação, quando existirem, ficam abaixo de um divisor. Tabela completa em [06-prorrogacao.md](./06-prorrogacao.md) e [07-termo-aditivo.md](./07-termo-aditivo.md).

## Interações de Parcelas

| Situação / etapa | Drawer |
|------------------|--------|
| Reembolso | Drawer de reembolso, filtro inicial **Aberto** |
| Concessão em andamento | Drawer de concessão |
| Concluído | Drawer de reembolso, filtro inicial **Quitado** |

## Destaque na listagem

**Ver na listagem** e o clique em algumas notificações rolam até a linha e destacam o contrato por cerca de 2,8 segundos. Se a linha estiver em outra página, a listagem muda de página antes do destaque.

## Fora deste demo

- Navegação real do header
- Solicitação de benefício
- Manual do sistema
- Persistência depois de recarregar a página
