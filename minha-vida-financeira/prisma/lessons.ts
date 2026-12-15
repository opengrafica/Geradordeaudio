export interface SeedLesson {
  module: number;
  order: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  exercises: { question: string; options: string[]; answer: number; explanation: string }[];
  activity: string;
}

export const LESSONS: SeedLesson[] = [
  {
    module: 1,
    order: 1,
    slug: "educacao-financeira-do-zero",
    title: "Educação financeira do zero",
    summary: "O que é educação financeira, por que ela muda sua vida e os 4 pilares que vamos construir juntos.",
    content: `## O que é educação financeira?

Educação financeira é aprender a **tomar boas decisões com o dinheiro**: quanto entra, quanto sai, para onde vai e o que sobra. Não é sobre ganhar muito — é sobre **administrar bem o que você ganha**.

Muita gente com renda alta vive endividada, e muita gente com renda modesta consegue guardar dinheiro todos os meses. A diferença está nos **hábitos**.

## Os 4 pilares desta jornada

1. **Organizar** — saber exatamente quanto você ganha e quanto gasta.
2. **Economizar** — cortar desperdícios e gastar com consciência.
3. **Proteger** — sair das dívidas e montar uma reserva de emergência.
4. **Investir** — fazer o dinheiro trabalhar para você no longo prazo.

> A ordem importa: investir antes de sair das dívidas caras quase sempre dá prejuízo, porque os juros de dívidas (como o rotativo do cartão) costumam ser muito maiores que o rendimento de qualquer investimento conservador.

## Exemplo prático

Ana ganha R$ 3.000. No fim do mês, ela nunca sabe para onde o dinheiro foi. Ao anotar tudo por 30 dias, descobriu:

| Gasto | Valor |
|---|---|
| Delivery | R$ 420 |
| Assinaturas que não usa | R$ 95 |
| Tarifas bancárias | R$ 38 |

Só nesses três itens ela encontrou **R$ 553 por mês** — mais de R$ 6.600 por ano — que poderiam virar reserva de emergência.

## Mentalidade

- Dinheiro é uma **ferramenta**, não um fim.
- Pequenas quantias, repetidas por muito tempo, fazem grande diferença.
- Erros fazem parte: o importante é **medir, ajustar e continuar**.`,
    exercises: [
      { question: "Qual é a ordem recomendada dos pilares?", options: ["Investir, organizar, proteger, economizar", "Organizar, economizar, proteger, investir", "Proteger, investir, organizar, economizar"], answer: 1, explanation: "Primeiro você precisa saber onde está o dinheiro, depois cortar excessos, sair das dívidas/montar reserva e só então investir." },
      { question: "Por que não é bom investir enquanto se tem dívida no rotativo do cartão?", options: ["Porque investimentos são proibidos para quem tem dívida", "Porque os juros da dívida costumam ser muito maiores que o rendimento do investimento", "Porque o banco bloqueia a conta"], answer: 1, explanation: "Os juros do rotativo podem passar de 10% ao mês, muito acima do que um investimento conservador rende." },
      { question: "Educação financeira depende principalmente de:", options: ["Ganhar muito dinheiro", "Hábitos e decisões no dia a dia", "Sorte"], answer: 1, explanation: "Bons hábitos são o fator principal, independentemente da renda." },
    ],
    activity: "Durante os próximos 7 dias, registre TODOS os seus gastos na tela **Lançamentos**, por menores que sejam. No fim da semana, veja no Painel qual categoria mais te surpreendeu.",
  },
  {
    module: 2,
    order: 1,
    slug: "como-organizar-o-salario",
    title: "Como organizar o salário",
    summary: "Aprenda o método de divisão do salário (50-30-20 e variações) e a pagar-se primeiro.",
    content: `## Pague-se primeiro

O erro mais comum é **guardar o que sobra**. Quase nunca sobra. O certo é o contrário: assim que o salário cair, separe a parte da sua meta (reserva, dívidas ou investimentos) e **viva com o restante**.

## O método 50-30-20

Uma forma simples de dividir a renda líquida:

- **50% — Necessidades**: moradia, mercado, contas, transporte, saúde.
- **30% — Desejos**: lazer, restaurantes, compras, assinaturas.
- **20% — Futuro**: reserva de emergência, quitação de dívidas e investimentos.

### Exemplo com salário de R$ 2.800

| Destino | % | Valor |
|---|---|---|
| Necessidades | 50% | R$ 1.400 |
| Desejos | 30% | R$ 840 |
| Futuro | 20% | R$ 560 |

## E se não couber?

Se as necessidades passam de 50%, tudo bem — comece com o que é possível, como **70-20-10**, e vá ajustando. O mais importante é **ter um número para o futuro todos os meses**, mesmo que pequeno.

## Passo a passo na plataforma

1. Em **Lançamentos**, cadastre seu salário como *Receita fixa*.
2. Cadastre suas despesas fixas (aluguel, internet, escola...).
3. Em **Planejamento mensal**, defina um limite para cada categoria.
4. Acompanhe no Painel se está dentro do planejado.`,
    exercises: [
      { question: "No método 50-30-20, os 20% são destinados a:", options: ["Lazer", "Futuro: reserva, dívidas e investimentos", "Moradia"], answer: 1, explanation: "Os 20% constroem seu futuro financeiro." },
      { question: "Com renda de R$ 4.000, quanto iria para necessidades no 50-30-20?", options: ["R$ 1.200", "R$ 2.000", "R$ 800"], answer: 1, explanation: "50% de R$ 4.000 = R$ 2.000." },
      { question: "O que significa 'pagar-se primeiro'?", options: ["Comprar algo para si quando o salário cai", "Separar a parte do futuro assim que recebe, antes de gastar", "Pagar as contas atrasadas primeiro"], answer: 1, explanation: "Você trata sua meta financeira como uma conta prioritária." },
    ],
    activity: "Calcule sua divisão ideal (50-30-20 ou outra) e registre os limites de cada categoria em **Planejamento mensal**. Depois, configure um lembrete para transferir sua parte do 'futuro' no dia do pagamento.",
  },
  {
    module: 3,
    order: 1,
    slug: "como-controlar-os-gastos",
    title: "Como controlar os gastos",
    summary: "Gastos fixos x variáveis, cartão de crédito sem sustos e como identificar desperdícios.",
    content: `## Fixos x variáveis

- **Fixos**: mesmo valor todo mês (aluguel, escola, plano de saúde). Difíceis de cortar rápido, mas grandes ganhos quando renegociados.
- **Variáveis**: mudam todo mês (mercado, lazer, delivery). É onde está a maior parte dos **desperdícios**.

## A regra das 24 horas

Antes de qualquer compra não planejada acima de um valor que você definir (ex.: R$ 100), **espere 24 horas**. Muitas vontades passam.

## Cartão de crédito com consciência

- O cartão **não é renda extra**: é uma forma de pagamento.
- Anote cada compra no cartão no dia em que fizer (na plataforma, selecione o cartão no lançamento).
- Tente usar no máximo **30% do limite**.
- **Nunca pague só o mínimo**: o restante vai para o rotativo, um dos juros mais altos do mercado.

## Os "gastos invisíveis"

| Tipo | Exemplo | Como agir |
|---|---|---|
| Assinaturas | streaming, apps, academia sem uso | Cancele o que não usou no último mês |
| Pequenos gastos | café, lanches, corridas de app | Some quanto deu no mês |
| Tarifas | pacote bancário | Migre para conta sem tarifa |
| Juros | parcelamento com juros, atraso | Evite parcelar com juros |

## Exemplo

Um café de R$ 8 por dia útil = R$ 176/mês = **R$ 2.112/ano**. Não é proibido, mas precisa ser uma escolha consciente.

A tela **Organização → Desperdícios** analisa seus lançamentos e aponta automaticamente onde estão os excessos.`,
    exercises: [
      { question: "Qual tipo de gasto costuma concentrar os desperdícios?", options: ["Fixos", "Variáveis", "Impostos"], answer: 1, explanation: "Gastos variáveis, por serem decididos no dia a dia, são onde mais escapam valores." },
      { question: "Pagar apenas o mínimo da fatura do cartão:", options: ["É uma boa estratégia", "Leva o saldo restante para o rotativo, com juros altíssimos", "Não gera juros"], answer: 1, explanation: "O saldo não pago entra no rotativo, com juros muito altos." },
      { question: "R$ 15 gastos por dia durante 30 dias somam:", options: ["R$ 150", "R$ 450", "R$ 300"], answer: 1, explanation: "15 × 30 = R$ 450 por mês." },
    ],
    activity: "Liste todas as suas assinaturas e serviços recorrentes. Cancele pelo menos um que você não usou nos últimos 30 dias e registre a economia como uma meta 'Guardar dinheiro'.",
  },
  {
    module: 4,
    order: 1,
    slug: "como-sair-das-dividas",
    title: "Como sair das dívidas",
    summary: "Mapeie as dívidas, negocie e escolha entre os métodos Avalanche e Bola de Neve.",
    content: `## Passo 1 — Pare de aumentar a dívida

Antes de pagar, é preciso **estancar**: evite novas compras parceladas e no cartão até ter um plano.

## Passo 2 — Liste tudo

Para cada dívida anote: credor, saldo atual, **taxa de juros mensal**, parcela mínima e vencimento. Na plataforma, use a tela **Dívidas**.

## Passo 3 — Negocie

- Procure o credor e peça desconto para pagamento à vista ou redução de juros.
- Feirões e programas oficiais de renegociação costumam oferecer descontos.
- Considere **trocar dívida cara por dívida barata** (ex.: crédito consignado ou empréstimo pessoal com juros menores para quitar o rotativo) — mas só se você parar de usar o crédito caro.

## Passo 4 — Escolha a estratégia

### Avalanche (matematicamente melhor)
Pague o mínimo de todas e coloque todo o dinheiro extra na dívida com **maior taxa de juros**. Resultado: **menos juros pagos**.

### Bola de Neve (psicologicamente motivadora)
Pague o mínimo de todas e coloque o extra na **menor dívida**. Você elimina dívidas mais rápido e ganha motivação.

### Exemplo

| Dívida | Saldo | Juros/mês |
|---|---|---|
| Cartão | R$ 3.000 | 12% |
| Empréstimo | R$ 5.000 | 3% |
| Loja | R$ 800 | 5% |

Com R$ 1.200 por mês, o simulador mostra quanto cada método custa em juros e em quantos meses você fica livre. A tela **Dívidas** faz esse cálculo com os seus dados reais.

## Passo 5 — Quando terminar uma dívida

Pegue o valor que ia para ela e direcione para a próxima. Esse é o efeito bola de neve: o pagamento vai crescendo.`,
    exercises: [
      { question: "No método Avalanche, o dinheiro extra vai para:", options: ["A menor dívida", "A dívida com maior taxa de juros", "A dívida mais antiga"], answer: 1, explanation: "Atacar a maior taxa reduz o total de juros pagos." },
      { question: "Qual o primeiro passo para sair das dívidas?", options: ["Fazer um novo empréstimo", "Parar de aumentar as dívidas", "Investir em ações"], answer: 1, explanation: "Sem estancar, qualquer plano fica comprometido." },
      { question: "Trocar dívida cara por barata faz sentido quando:", options: ["Você continua usando o crédito caro", "A nova dívida tem juros menores e você para de usar o crédito caro", "Nunca"], answer: 1, explanation: "A portabilidade só ajuda se você não voltar a se endividar no crédito caro." },
    ],
    activity: "Cadastre todas as suas dívidas na tela **Dívidas**, informe quanto consegue pagar por mês no total e compare Avalanche x Bola de Neve. Salve o plano escolhido no histórico de simulações.",
  },
  {
    module: 5,
    order: 1,
    slug: "reserva-de-emergencia",
    title: "Como montar uma reserva de emergência",
    summary: "Quanto guardar, onde estudar opções de baixo risco e alta liquidez, e como não usar a reserva à toa.",
    content: `## Para que serve

A reserva de emergência protege você de imprevistos — perda de emprego, problemas de saúde, conserto do carro — **sem precisar se endividar**.

## Quanto guardar

Calcule seu **custo de vida mensal** (tudo que você gasta para viver) e multiplique:

- **3 meses**: servidores públicos e quem tem renda muito estável.
- **6 meses**: trabalhadores CLT.
- **12 meses**: autônomos, empresários e renda variável.

**Exemplo:** custo de vida de R$ 2.500 × 6 meses = **R$ 15.000**.

## As 3 características da aplicação da reserva

1. **Segurança** — baixo risco de perder valor.
2. **Liquidez** — poder resgatar rapidamente (idealmente no mesmo dia ou no dia seguinte).
3. **Rentabilidade** — pelo menos acompanhar a inflação. É o critério menos importante aqui.

## Onde estudar as opções (sem recomendação individual)

Pesquise e compare, nas fontes oficiais, produtos de **baixo risco e alta liquidez** normalmente citados para reserva:

- **Tesouro Selic** — título público. Estude em *tesourodireto.com.br*.
- **CDBs com liquidez diária** de instituições sólidas — entenda a cobertura do **FGC** em *fgc.org.br*.
- **Contas remuneradas** e **fundos DI** de baixo custo — compare taxas de administração.
- Materiais gratuitos: **Portal do Investidor (CVM)**, **Banco Central — Cidadania Financeira** e cursos gratuitos da **B3** e da **ANBIMA (Como Investir)**.

> Esta aula é educacional. Verifique as condições atuais de cada produto e, se necessário, consulte um profissional certificado.

## Regras de uso

Use a reserva **apenas** para emergências reais. Se usar, a prioridade número 1 passa a ser **repor**.`,
    exercises: [
      { question: "Qual é a característica MAIS importante para a reserva de emergência?", options: ["Alta rentabilidade", "Segurança e liquidez", "Isenção de imposto"], answer: 1, explanation: "A reserva precisa estar disponível e segura quando você precisar." },
      { question: "Custo de vida de R$ 3.000 e reserva de 6 meses:", options: ["R$ 9.000", "R$ 18.000", "R$ 36.000"], answer: 1, explanation: "3.000 × 6 = R$ 18.000." },
      { question: "Autônomos geralmente precisam de uma reserva:", options: ["Menor", "Maior, por terem renda menos estável", "Igual a zero"], answer: 1, explanation: "Renda variável pede uma proteção maior, de até 12 meses." },
    ],
    activity: "Abra a tela **Reserva de emergência**, calcule seu custo de vida e escolha a meta (3, 6 ou 12 meses). Crie a meta e defina o valor mensal que conseguirá guardar.",
  },
  {
    module: 6,
    order: 1,
    slug: "juros-simples-e-compostos",
    title: "Entendendo juros simples e compostos",
    summary: "As fórmulas, a diferença na prática e por que os juros compostos são a força mais poderosa das finanças.",
    content: `## Juros simples

Os juros incidem **sempre sobre o valor inicial**.

**Fórmula:** J = C × i × t  e  M = C + J

Onde C = capital, i = taxa por período (em decimal) e t = número de períodos.

**Exemplo:** R$ 1.000 a 2% ao mês por 10 meses → J = 1.000 × 0,02 × 10 = **R$ 200**. Montante: R$ 1.200.

## Juros compostos

Os juros de cada período **são somados ao capital** e passam a render também ("juros sobre juros").

**Fórmula:** M = C × (1 + i)ᵗ

**Exemplo:** R$ 1.000 a 2% ao mês por 10 meses → M = 1.000 × 1,02¹⁰ = **R$ 1.218,99**.

## A diferença ao longo do tempo

| Meses | Simples (2% a.m.) | Compostos (2% a.m.) |
|---|---|---|
| 12 | R$ 1.240 | R$ 1.268 |
| 60 | R$ 2.200 | R$ 3.281 |
| 120 | R$ 3.400 | R$ 10.765 |

## Os dois lados da moeda

- **Investindo**, os juros compostos trabalham **a seu favor**.
- **Devendo** (cartão, cheque especial), trabalham **contra você** — por isso dívidas caras crescem tão rápido.

## Taxa mensal x anual

Elas **não** se convertem multiplicando ou dividindo por 12. A conversão correta é:

- Anual = (1 + mensal)¹² − 1
- Mensal = (1 + anual)^(1/12) − 1

Ex.: 1% ao mês = **12,68% ao ano**, não 12%.

Teste tudo isso nas **Calculadoras** da plataforma.`,
    exercises: [
      { question: "R$ 2.000 a 1% ao mês em juros simples por 12 meses rendem:", options: ["R$ 240", "R$ 253,65", "R$ 120"], answer: 0, explanation: "2.000 × 0,01 × 12 = R$ 240." },
      { question: "1% ao mês equivale, em juros compostos, a quanto ao ano?", options: ["12%", "12,68%", "10%"], answer: 1, explanation: "(1,01)¹² − 1 = 12,68%." },
      { question: "Nos juros compostos:", options: ["Os juros incidem só sobre o capital inicial", "Os juros de cada período também passam a render juros", "Não há diferença para os simples"], answer: 1, explanation: "É o famoso 'juros sobre juros'." },
    ],
    activity: "Use a **Calculadora de juros compostos** com R$ 100 por mês durante 10, 20 e 30 anos a uma taxa de sua escolha. Anote como o tempo multiplica o resultado.",
  },
  {
    module: 7,
    order: 1,
    slug: "como-funcionam-os-investimentos",
    title: "Como funcionam os investimentos",
    summary: "Risco, retorno, liquidez, perfil do investidor, impostos e custos — a base para qualquer decisão.",
    content: `## O tripé dos investimentos

Todo investimento equilibra três fatores — e **nenhum é bom nos três ao mesmo tempo**:

- **Rentabilidade** — quanto pode render.
- **Risco** — chance de perder ou de render menos que o esperado.
- **Liquidez** — rapidez para transformar em dinheiro.

Quanto maior o potencial de retorno, em geral, maior o risco.

## Perfil do investidor (suitability)

As instituições aplicam um questionário para definir seu perfil — **conservador, moderado ou arrojado** — conforme objetivos, prazo e tolerância a perdas. Isso é exigido pela regulação da CVM. Responda com sinceridade.

## Custos e impostos

- **Taxa de administração** (fundos) e **taxa de custódia** (Tesouro Direto e algumas corretoras).
- **Imposto de Renda** sobre o ganho. Na renda fixa e em muitos fundos segue a **tabela regressiva**:

| Prazo | Alíquota |
|---|---|
| Até 180 dias | 22,5% |
| 181 a 360 dias | 20% |
| 361 a 720 dias | 17,5% |
| Acima de 720 dias | 15% |

- **IOF** em resgates com menos de 30 dias.
- **LCI e LCA** são isentas de IR para pessoa física (regras e prazos mínimos podem mudar — confira).

## Proteções

- **FGC** — garante CDB, LCI, LCA e poupança até um limite por CPF e por instituição (consulte valores atuais em fgc.org.br).
- **Tesouro Direto** — títulos de responsabilidade do Tesouro Nacional.

## Diversificação

Não coloque todo o dinheiro em um só lugar. Diversificar entre tipos de ativo, emissores e prazos reduz o risco total.

## Cuidado com golpes

Desconfie de **promessas de retorno garantido e alto**, pressão para decidir rápido e empresas sem registro na **CVM** ou no **Banco Central**. Consulte sempre se a instituição é autorizada.`,
    exercises: [
      { question: "Qual alternativa descreve o tripé dos investimentos?", options: ["Rentabilidade, risco e liquidez", "Prazo, banco e cor do app", "Inflação, salário e dívidas"], answer: 0, explanation: "Todo investimento equilibra rentabilidade, risco e liquidez." },
      { question: "Um CDB resgatado após 2 anos e meio tem IR de:", options: ["22,5%", "17,5%", "15%"], answer: 2, explanation: "Acima de 720 dias a alíquota é 15%." },
      { question: "Uma promessa de 'retorno garantido de 10% ao mês' é:", options: ["Uma ótima oportunidade", "Um forte sinal de golpe", "Normal no mercado"], answer: 1, explanation: "Retornos altos e garantidos são característica típica de pirâmides e fraudes." },
    ],
    activity: "Acesse o site da CVM (gov.br/cvm) e aprenda a consultar se uma instituição ou pessoa é autorizada a oferecer investimentos. Depois, use o **Simulador** para comparar o efeito do IR em 1 ano e em 3 anos.",
  },
  {
    module: 8,
    order: 1,
    slug: "conhecendo-a-renda-fixa",
    title: "Conhecendo a renda fixa",
    summary: "Tesouro Direto, CDB, LCI, LCA e como comparar rentabilidades pós-fixadas, prefixadas e híbridas.",
    content: `## O que é renda fixa

Você **empresta dinheiro** a um emissor (governo, banco ou empresa) e recebe juros por isso. As regras de remuneração são conhecidas no momento da aplicação.

## Tipos de remuneração

- **Pós-fixada** — acompanha um indicador, como a Selic ou o CDI. Ex.: "100% do CDI".
- **Prefixada** — taxa definida na compra. Ex.: "12% ao ano".
- **Híbrida** — inflação + taxa. Ex.: "IPCA + 6% ao ano".

## Principais produtos

| Produto | Emissor | IR | Garantia |
|---|---|---|---|
| Tesouro Selic | Governo federal | Tabela regressiva | Tesouro Nacional |
| Tesouro Prefixado | Governo federal | Tabela regressiva | Tesouro Nacional |
| Tesouro IPCA+ | Governo federal | Tabela regressiva | Tesouro Nacional |
| CDB | Bancos | Tabela regressiva | FGC (até o limite) |
| LCI / LCA | Bancos | Isento p/ PF | FGC (até o limite) |
| Debêntures | Empresas | Regressiva (incentivadas: isentas) | Sem FGC |

## Como comparar CDB com LCI/LCA

Como a LCI/LCA é isenta, compare pelo **equivalente bruto**:

Taxa equivalente do CDB = taxa da LCI ÷ (1 − alíquota de IR)

**Exemplo:** LCI a 90% do CDI por 2 anos (IR que o CDB pagaria = 15%) → 90% ÷ 0,85 = **105,9% do CDI**. Um CDB só é melhor se pagar mais que isso.

## Marcação a mercado

Títulos prefixados e IPCA+ podem **oscilar de preço** antes do vencimento. Quem vende antes pode ganhar ou perder. Levando até o vencimento, recebe a taxa contratada.

Teste no **Simulador de investimentos** os cenários de Tesouro, CDB e LCI/LCA com as taxas atuais que você encontrar.`,
    exercises: [
      { question: "Um título 'IPCA + 6%' é:", options: ["Prefixado", "Pós-fixado", "Híbrido"], answer: 2, explanation: "Combina inflação (IPCA) e uma taxa fixa." },
      { question: "LCI a 92% do CDI equivale a quanto em um CDB com IR de 15%?", options: ["≈ 108,2% do CDI", "92% do CDI", "≈ 78,2% do CDI"], answer: 0, explanation: "92 ÷ 0,85 ≈ 108,2%." },
      { question: "O que acontece com um Tesouro Prefixado vendido antes do vencimento?", options: ["Sempre recebe a taxa contratada", "Pode ter ganho ou perda pela marcação a mercado", "É proibido vender antes"], answer: 1, explanation: "O preço oscila com as taxas de mercado até o vencimento." },
    ],
    activity: "Pesquise hoje a taxa Selic e o CDI atuais (site do Banco Central) e uma oferta de CDB e LCI. Use a **Calculadora de comparação entre investimentos** para descobrir qual rende mais líquido no seu prazo.",
  },
  {
    module: 9,
    order: 1,
    slug: "conhecendo-a-renda-variavel",
    title: "Conhecendo a renda variável",
    summary: "Ações, fundos imobiliários e ETFs: como funcionam, riscos, tributação e a importância do longo prazo.",
    content: `## O que é renda variável

O retorno **não é conhecido** no momento da aplicação. Pode haver ganhos, mas também **perdas, inclusive do capital investido**.

## Ações

Ao comprar uma ação, você vira **sócio** de uma empresa. Ganha com:
- **Valorização** do preço;
- **Dividendos e JCP** (parte do lucro distribuída).

Tributação (pessoa física, operações comuns): **15% sobre o lucro**, com isenção para vendas de até R$ 20 mil por mês em ações (regras sujeitas a mudança — confira a Receita Federal).

## Fundos imobiliários (FIIs)

Reúnem investidores para aplicar em imóveis (shoppings, galpões, escritórios) ou títulos imobiliários. Distribuem **rendimentos mensais**, em regra isentos de IR para pessoa física sob certas condições; o ganho na venda das cotas paga **20%**.

## ETFs

Fundos negociados na bolsa que **replicam um índice** (ex.: Ibovespa, S&P 500). Permitem diversificação com pouco dinheiro e custo baixo. Ganho tributado em **15%**, sem a isenção de R$ 20 mil.

## Riscos

- **Volatilidade**: o preço oscila muito no curto prazo.
- **Risco da empresa**: resultados ruins, endividamento, gestão.
- **Concentração**: poucos ativos aumentam o risco.

## Boas práticas

1. Só invista em renda variável dinheiro que você **não vai precisar por vários anos**.
2. Tenha antes a **reserva de emergência**.
3. **Diversifique** — ETFs e fundos ajudam.
4. Desconfie de "dicas quentes" e promessas de enriquecimento rápido.
5. Estude: cursos gratuitos da **B3 (Hub de Educação)** e materiais da **CVM**.

> Simulações de renda variável usam uma taxa média hipotética. Na realidade o caminho tem altos e baixos e o resultado pode ser bem diferente — inclusive negativo.`,
    exercises: [
      { question: "Quem compra uma ação se torna:", options: ["Credor da empresa", "Sócio da empresa", "Funcionário da empresa"], answer: 1, explanation: "Ações representam uma fração do capital da empresa." },
      { question: "Qual é um risco típico da renda variável?", options: ["Retorno garantido", "Volatilidade de preços", "Isenção total de risco"], answer: 1, explanation: "Os preços oscilam, especialmente no curto prazo." },
      { question: "Antes de investir em renda variável, é recomendado:", options: ["Ter reserva de emergência e horizonte longo", "Usar o limite do cartão", "Investir todo o salário"], answer: 0, explanation: "A renda variável exige tempo e segurança financeira prévia." },
    ],
    activity: "No **Simulador**, compare um investimento mensal de R$ 300 em 'Ações' com retorno anual de 8%, 12% e 0% em 10 anos. Reflita: como você reagiria em um ano de perdas?",
  },
  {
    module: 10,
    order: 1,
    slug: "construir-patrimonio-longo-prazo",
    title: "Como construir patrimônio a longo prazo",
    summary: "Consistência, tempo, rebalanceamento e o caminho para a independência financeira.",
    content: `## Os três motores do patrimônio

1. **Aporte** — quanto você investe por mês.
2. **Tempo** — por quanto tempo deixa o dinheiro trabalhar.
3. **Taxa** — o rendimento real (acima da inflação).

Dos três, o **tempo** e a **constância dos aportes** são os que você mais controla.

## O poder de começar cedo

Investindo R$ 500 por mês a 0,5% ao mês de rendimento real:

| Prazo | Patrimônio aproximado |
|---|---|
| 10 anos | R$ 82 mil |
| 20 anos | R$ 231 mil |
| 30 anos | R$ 502 mil |

Note como os últimos 10 anos rendem mais que os 20 primeiros juntos.

## Independência financeira

É quando a renda dos seus investimentos cobre seu custo de vida. Uma referência comum:

**Patrimônio necessário ≈ custo de vida anual ÷ taxa de retirada segura**

Ex.: R$ 4.000/mês × 12 = R$ 48.000/ano. Com retirada de 4% ao ano → **R$ 1,2 milhão**. (A regra dos 4% é uma referência internacional e deve ser adaptada à realidade brasileira e ao seu caso.)

## Estratégia de longo prazo

- **Defina metas** com valor e prazo (tela **Metas**).
- **Automatize** os aportes.
- **Rebalanceie** uma ou duas vezes por ano para manter a proporção planejada entre renda fixa e variável.
- **Aumente os aportes** a cada aumento de renda.
- **Proteja o patrimônio**: seguros adequados, planejamento sucessório e reserva sempre em dia.

## Evite os grandes erros

- Parar de investir em crises.
- Trocar de estratégia a cada notícia.
- Inflar o padrão de vida a cada aumento.

Use a **Calculadora de prazo para patrimônio** e a meta de **Independência financeira** para traçar seu caminho.`,
    exercises: [
      { question: "Qual destes fatores você mais controla?", options: ["A taxa Selic", "A constância dos seus aportes", "O desempenho da bolsa"], answer: 1, explanation: "Seus aportes dependem só de você." },
      { question: "Com custo de vida de R$ 3.000/mês e retirada de 4% ao ano, o patrimônio de referência é:", options: ["R$ 900 mil", "R$ 360 mil", "R$ 75 mil"], answer: 0, explanation: "3.000 × 12 = 36.000; 36.000 ÷ 0,04 = R$ 900 mil." },
      { question: "Rebalancear a carteira significa:", options: ["Vender tudo em crises", "Ajustar periodicamente para voltar à proporção planejada", "Trocar de corretora"], answer: 1, explanation: "Rebalancear mantém o risco da carteira dentro do planejado." },
    ],
    activity: "Crie uma meta de **Independência financeira** na tela Metas com o valor calculado para o seu custo de vida. Veja quanto precisa investir por mês e defina um primeiro passo para os próximos 30 dias.",
  },
];
