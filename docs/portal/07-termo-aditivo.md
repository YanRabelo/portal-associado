# Termo Aditivo, signatários e acompanhamento

**Escopo:** assinatura do Termo Aditivo até a efetivação  
**Contrato demo:** `1320002/2026`  
**Comportamento:** estado atual do demo

Os componentes `AssinaturaEletronicaModal` e `AssinaturaPendenteInformativo` existem no código e não entram neste fluxo. O banner da listagem, neste estado, não é o de assinatura pendente.

## Signatários do demo

| Papel | Nome | CPF | E-mail | Editável |
|-------|------|-----|--------|----------|
| Associado | Pedro Lauro Rodrigues Silva | 098.293.303-01 | pedro.lauro@gmail.com | Não aparece no formulário |
| Testemunha | Ana Paula Mendes | 390.533.447-05 | ana.mendes@email.com | Sim |
| Testemunha | Carlos Eduardo Souza | 153.509.460-56 | carlos.souza@email.com | Sim |
| Composição de renda | Maria Silva Oliveira | 529.982.247-25 | maria.oliveira@email.com | Sim |

O associado entra na lista de acompanhamento. O formulário edita só testemunhas e composição de renda.

## Abrir o fluxo

Em `aguardando_termo`:

- Menu **Assinar**
- Notificação **Assinatura do Termo Aditivo pendente**

Os dois abrem o mesmo modal **Signatários do Termo Aditivo**.

## Modal de signatários

- Mostra contrato e benefício
- Texto: **Para efetivar a prorrogação, o associado e duas testemunhas devem assinar digitalmente o Termo Aditivo. Os dados das testemunhas já estão preenchidos, mas podem ser editados.**
- Blocos de testemunha e composição de renda com **Nome completo**, **CPF** e **E-mail**
- CPF ganha máscara `000.000.000-00` enquanto a pessoa digita
- **Cancelar**, X, Escape ou o fundo fecham e mantêm `aguardando_termo`
- Reabrir reaproveita o que já foi editado nesta sessão

**Assinar** só habilita quando:

- Nome com pelo menos nome e sobrenome
- CPF com dígitos verificadores válidos
- E-mail em formato válido
- CPF e e-mail únicos entre associado, testemunhas e composição de renda

## Primeiro Assinar

Ao confirmar **Assinar** no modal de signatários:

1. Abre `https://mutuasigner.com/ABC123XYZ` em nova aba
2. Fecha o modal
3. A situação passa para `aguardando_assinaturas`
4. O associado ainda **não** fica marcado como assinado

## Menu em `aguardando_assinaturas`

- **Assinar** continua visível enquanto o associado não estiver marcado como assinado. Esse segundo **Assinar** abre o Signer de novo e marca o associado como **Assinado**.
- **Acompanhar assinaturas**
- **Detalhes da prorrogação**
- **Cancelar prorrogação**, enquanto o associado não estiver marcado como assinado

Depois que o associado é marcado como assinado, **Assinar** e **Cancelar prorrogação** saem do menu.

## Acompanhamento

Modal **Acompanhamento das assinaturas**:

- Lista associado, testemunhas e composição de renda
- Cada linha: nome, papel, CPF, e-mail e badge **Assinado** ou **Aguardando assinatura**
- **Fechar**, X, Escape ou o fundo fecham o modal

Primeira abertura, com `acompanhamentoVisto = false`:

- Mostra o status atual dos signatários
- Se o associado ainda não clicou no segundo **Assinar**, ele aparece **Aguardando assinatura**
- Testemunhas e composição começam **Aguardando assinatura**
- Fechar só fecha e marca o acompanhamento como visto

Reabertura pelo menu ou pela notificação, já com acompanhamento visto:

- O demo marca **todos** como **Assinado** ao abrir
- Fechar efetiva a prorrogação

A função de status misto da primeira abertura (associado e testemunha 1 assinados; testemunha 2 e composição pendentes) existe no código de dados e não é aplicada pela tela atual.

## Efetivação

Ao fechar o acompanhamento na reabertura:

- Situação `efetivada`
- Parcelas **05 de 12**
- Toast de sucesso
- Notificações atualizadas conforme [08-notificacoes.md](./08-notificacoes.md)

O demo não espera retorno real do Mútua Signer. A efetivação acontece no segundo fechamento do acompanhamento.
