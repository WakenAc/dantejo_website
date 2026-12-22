/**
 * Textos da página.
 *
 * Fontes: apresentação "Proposta – Consultor comercial" e dantejo.com.
 * Regra do projeto: os componentes não escrevem texto visível; vem tudo daqui.
 *
 * Títulos a dois tons: lista de segmentos `{ text, tone }`. O espaço entre
 * segmentos vai dentro do próprio texto, porque o Astro remove os espaços
 * entre elementos.
 */

import { site } from './site';

export type Tone = 'ghost' | 'ink';
export interface Segment {
  text: string;
  tone: Tone;
}

const g = (text: string): Segment => ({ text, tone: 'ghost' });
const k = (text: string): Segment => ({ text, tone: 'ink' });

/** "A, B e C" */
const lista = (items: readonly string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}` : (items[0] ?? '');

/**
 * Espaços inseparáveis em valores ("15 000 €") e, nos códigos postais ("2900-590"), um
 * separador invisível depois do hífen (U+2060), para não partirem ao meio da linha. Não se usa
 * o hífen inseparável (U+2011) porque as fontes do site não o têm.
 */
const nb = (s: string) =>
  s
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0')
    .replace(/(\d) (€|%)/g, '$1\u00a0$2')
    .replace(/\b(\d{4})-(\d{3})\b/g, '$1-\u2060$2');

/** O formulário só aparece com o endereço do Apps Script; até lá, a candidatura é por telefone ou por email. */
const comFormulario = Boolean(site.form.endpoint);

function typeset<T>(value: T): T {
  if (typeof value === 'string') return nb(value) as T;
  if (Array.isArray(value)) return value.map(typeset) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, typeset(v)])) as T;
  }
  return value;
}

export const nav = typeset({
  skip: 'Saltar para o conteúdo',
  homeLabel: 'Dantejo Prime — início da página',
  menuLabel: 'Menu',
  items: [
    { label: 'Comissões', href: '#comissoes' },
    { label: 'Simulador', href: '#simulador' },
    { label: 'Apoio', href: '#apoio' },
    { label: 'Mudar de agência', href: '#processo' },
    { label: 'Perguntas', href: '#faq' },
  ],
  cta: { label: 'Marcar conversa', href: '#candidatura' },
  utility: {
    licence: 'Mediação imobiliária · AMI 20941',
    /** Para quem chega à procura de casa: leva ao site principal. */
    mainSiteText: 'Comprar ou vender casa',
    mainSiteLabel: 'Comprar ou vender casa em dantejo.com',
  },
  stickyCta: {
    label: 'Marcar conversa',
    href: '#candidatura',
    call: 'Ligar',
    callLabel: 'Ligar para a Dantejo Prime',
  },
  sectionsLabel: 'Secções da página',
});

export const hero = typeset({
  id: 'topo',
  eyebrow: 'Dantejo Prime · Imobiliária em Setúbal',
  title: [g('Recrutamos em Setúbal consultores imobiliários com experiência.'), k(' Podes chegar aos 100% de comissão.')],
  lead: 'A Dantejo Prime é uma imobiliária de Setúbal e está a formar a equipa comercial da sua loja no centro da cidade. Trabalhas com autonomia e sem horários fixos; a agência assegura o acompanhamento processual, jurídico e financeiro para te concentrares em angariar e vender.',
  ctaPrimary: { label: 'Marcar conversa', href: '#candidatura' },
  ctaSecondary: { label: 'Ver plano de comissões', href: '#comissoes' },
  note: 'Conversa sem compromisso. Se não fizer sentido agora, a porta fica aberta.',
  statsLabel: 'O essencial em números',
  stats: [
    {
      value: '100%',
      label: 'de comissão na faturação acima de 40 000 € no trimestre; o trimestre seguinte começa logo nos 100%',
    },
    {
      value: '70%',
      label: 'pode ser o teu escalão de entrada: depende da experiência demonstrada e é decidido caso a caso pela direção',
    },
    {
      value: '26 000 €',
      label: 'de contribuição anual para a agência levam-te a 100% de comissão até completares o ano, contado a partir da tua entrada, com taxa administrativa por transação',
    },
    { value: '0 €', label: 'de mensalidade e de taxa de entrada; formação e espaço da agência sem custos' },
  ],
  imageAlt: 'Sala da loja Dantejo Prime, em Setúbal, com o logótipo da agência na parede, uma mesa comprida e cadeiras de escritório',
});

/** Para quem é a oferta. Fica logo a seguir ao topo. */
export const procuramos = typeset({
  id: 'procuramos',
  eyebrow: 'Quem procuramos',
  title: [g('Para quem já angaria e vende'), k(' em Setúbal e na Margem Sul.')],
  paragraphs: [
    `Procuramos consultores imobiliários com experiência no distrito de Setúbal. É aqui que temos a loja, na ${site.address.street}, e imóveis em carteira nos concelhos de ${lista(site.areaServed)}.`,
    'Na primeira conversa vemos a tua experiência, a tua carteira e os contratos que tens em curso. É também aí que falamos do teu escalão de entrada: começar nos 70% é possível, consoante a experiência demonstrada, e é decidido caso a caso pela direção.',
    'Ainda não tens experiência? Também podes falar connosco: começas no escalão dos 50%, com um plano de formação sem custos.',
  ],
  summaryTitle: 'A oferta em resumo',
  summary: [
    { term: 'Função', text: 'Consultor imobiliário: angariar imóveis, acompanhar clientes e fechar negócios.' },
    { term: 'Regime', text: 'Profissional independente, com autonomia e sem horários fixos.' },
    {
      term: 'Local',
      text: `Loja da Dantejo Prime, ${site.address.street}, ${site.address.postalCode} ${site.address.locality}.`,
    },
    {
      term: 'Remuneração',
      text: 'Por comissão, sem salário base, em escalões trimestrais de 50%, 70% e 100%; ao passar um limite, a percentagem nova aplica-se só à faturação acima dele.',
    },
    { term: 'Custos', text: 'Sem mensalidade nem taxa de entrada. Formação e espaço de trabalho sem custos.' },
    { term: 'Experiência', text: 'Valorizada, mas não obrigatória.' },
    {
      term: 'Candidatura',
      text: `${comFormulario ? 'Nesta página, por telefone ou por email.' : 'Por telefone ou por email.'} Começa sempre por uma conversa sem compromisso.`,
    },
  ],
  cta: { label: 'Marcar conversa', href: '#candidatura' },
});

export const comissoes = typeset({
  id: 'comissoes',
  eyebrow: 'Quanto mais produzes, mais ganhas',
  title: [g('Plano de comissões para consultores imobiliários:'), k(' até 100% de comissão.')],
  lead: 'Um plano simples, justo e meritocrático, em três partes: os escalões de cada trimestre, o objetivo do ano e os incentivos.',
  indexLabel: 'Partes do plano de comissões',
  trimestre: {
    id: 'comissoes-trimestre',
    index: '01',
    navLabel: 'Trimestre',
    title: 'Curto prazo: escalões por trimestre',
    intro: 'A percentagem da comissão que fica contigo depende da tua faturação em cada trimestre. Quando passas um limite, a percentagem nova aplica-se à faturação acima dele.',
    tiers: [
      {
        value: '50%',
        range: 'até 15 000 € de faturação',
        note: 'Escalão de entrada para quem está a começar, em formação.',
      },
      {
        value: '70%',
        range: 'de 15 000 € a 40 000 € de faturação',
        note: 'Para quem já tem experiência, a entrada direta neste escalão é possível, consoante a experiência demonstrada, e é decidida caso a caso pela direção.',
      },
      {
        value: '100%',
        range: 'acima de 40 000 € de faturação',
        note: 'O escalão mais alto do plano trimestral.',
      },
    ],
    footnotes: [
      'Exemplo: se começares o trimestre nos 70% e faturares 45 000 €, recebes 70% de 40 000 € (28 000 €) e 100% dos 5 000 € acima do limite (5 000 €), ou seja, 33 000 €.',
      'No início de cada trimestre a faturação volta a zero. Quem fecha o trimestre nos 100% começa o seguinte logo nos 100%.',
      'A entrada direta no escalão dos 70% depende da experiência demonstrada e é decidida caso a caso pela direção da Dantejo Prime.',
    ],
  },
  ano: {
    id: 'comissoes-ano',
    index: '02',
    navLabel: 'Ano',
    title: 'Longo prazo: o objetivo anual',
    figure: { value: '100%', label: 'de comissão até completares o ano' },
    text: 'Quando a tua contribuição anual para a agência atinge 26 000 €, passas automaticamente a 100% de comissão até completares esse ano, com uma taxa administrativa por transação. O ano conta a partir da tua data de entrada: se entrares em fevereiro, vai de fevereiro a fevereiro.',
    feesLabel: 'Taxa administrativa por transação',
    fees: [
      { value: '600 €', label: 'por venda, compra ou trespasse' },
      { value: '200 €', label: 'por arrendamento' },
    ],
  },
  incentivos: {
    id: 'comissoes-incentivos',
    index: '03',
    navLabel: 'Incentivos',
    title: 'Incentivos: para lá das tuas vendas',
    intro: 'Crescer na Dantejo Prime é também ajudar outros a crescer, e ser recompensado por isso.',
    recruitmentLabel: 'Recrutamento',
    recruitment: [
      {
        value: '5%',
        level: 'Nível 1',
        text: 'da faturação anual de cada consultor que recrutares diretamente.',
      },
      {
        value: '2,5%',
        level: 'Nível 2',
        text: 'da faturação anual dos consultores recrutados pelo teu nível 1. Desbloqueia depois de recrutares 5 consultores.',
      },
      {
        value: '1%',
        level: 'Nível 3',
        text: 'da faturação anual dos consultores recrutados pelo teu nível 2. Desbloqueia depois de recrutares 10 consultores.',
      },
    ],
    extras: [
      {
        value: '12,5% a 25%',
        title: 'Crédito habitação',
        text: 'Da comissão de intermediação de crédito, por cada referência, nas condições definidas pela agência.',
      },
      {
        value: '€',
        title: 'Outros protocolos',
        text: 'Documentação, certificados energéticos e mudanças.',
      },
    ],
  },
  cta: { label: 'Marcar conversa', href: '#candidatura' },
  ctaSecondary: { label: 'Simular os meus ganhos', href: '#simulador' },
});

/**
 * Simulador de ganhos. Segue a calculadora da própria Dantejo: parte do
 * rendimento pretendido e devolve transações, angariações, reuniões e contactos.
 * Os valores dos pressupostos estão em `src/lib/simulador.ts`; se mudarem lá,
 * as frases de `assumptions.items` têm de mudar aqui.
 */
export const simulador = typeset({
  id: 'simulador',
  eyebrow: 'Simulador de ganhos',
  title: [g('Quanto ganha um consultor imobiliário?'), k(' Simula quantas casas precisas de vender.')],
  lead: 'Indica o rendimento mensal bruto que queres e o preço médio dos imóveis no teu mercado. O simulador mostra as transações, as angariações, as reuniões e os contactos de que precisas para lá chegar.',
  controls: {
    legend: 'Os teus objetivos',
    salario: { label: 'Rendimento mensal bruto que queres', min: 1000, max: 10000, step: 250, initial: 3500 },
    preco: { label: 'Preço médio dos imóveis no teu mercado', min: 50000, max: 1000000, step: 10000, initial: 300000 },
    split: {
      legend: 'Escalão de comissão',
      initial: 70,
      options: [
        { value: 50, label: '50%', hint: 'sem experiência, em formação' },
        { value: 70, label: '70%', hint: 'com experiência, se atribuído' },
      ],
    },
  },
  results: {
    heading: 'Para chegares a esse rendimento',
    transacoesAno: 'transações por ano',
    transacoesMes: 'por mês',
    ganho: 'Ganho por transação',
    total: 'Total anual de que precisas',
    totalHint: 'rendimento bruto pretendido mais 100 € de despesas por mês',
    faturacao: 'Faturação necessária',
    /** Sempre visível por baixo do resultado; `{split}` é o escalão escolhido. */
    basis:
      'Valores brutos, antes de impostos e contribuições, com {split}% de comissão durante todo o ano e 2,5% de comissão média por transação.',
    /**
     * Enquadra a faturação simulada nos escalões reais do plano. Aparece uma só,
     * consoante o escalão escolhido e a faturação por trimestre (`{q}`).
     */
    tierNotes: {
      abaixo70:
        'Atenção: esta faturação equivale a cerca de {q} por trimestre, abaixo dos 15 000 € a partir dos quais o plano prevê o escalão dos 70%.',
      dentro70: 'Esta faturação equivale a cerca de {q} por trimestre, dentro do escalão dos 70%.',
      acima70:
        'Esta faturação equivale a cerca de {q} por trimestre: acima de 40 000 € a comissão passa a 100%, pelo que precisarias de menos transações.',
      dentro50: 'Esta faturação equivale a cerca de {q} por trimestre, dentro do escalão dos 50%.',
      acima50:
        'Esta faturação equivale a cerca de {q} por trimestre: acima de 15 000 € a comissão passa a 70%, pelo que precisarias de menos transações.',
    },
  },
  funnel: {
    heading: 'O que isso significa no dia a dia',
    angariacoes: {
      title: 'Quantas casas tenho de angariar?',
      ano: 'angariações por ano',
      mes: 'por mês',
      carteira: 'em carteira a cada momento',
    },
    reunioes: {
      title: 'A quantas pessoas tenho de apresentar o meu serviço?',
      ano: 'reuniões por ano',
      mes: 'por mês',
      semana: 'por semana',
    },
    contactos: {
      title: 'Com quantas pessoas tenho de falar?',
      ano: 'contactos por ano',
      mes: 'por mês',
      semana: 'por semana',
    },
  },
  closing: { suffix: 'contactos por dia.', question: 'Parece assim tão impossível?' },
  credito: {
    text: 'Se, em metade das transações, o comprador fizer o crédito habitação connosco, poderias acrescentar ao teu rendimento cerca de:',
    suffix: 'por mês',
  },
  pleno:
    'Se fores tu a vender um imóvel angariado por ti, o ganho por transação é o dobro: por cada pleno, podes fazer menos uma angariação por ano e chegar ao mesmo objetivo.',
  /** Frase para leitores de ecrã, atualizada quando os controlos mudam. */
  summary:
    'Para {salario} por mês precisas de cerca de {transacoes} transações por ano e de {contactos} contactos por dia.',
  assumptions: {
    title: 'Pressupostos da simulação',
    items: [
      'Comissão média de 2,5% do preço do imóvel por transação, por representares um dos lados do negócio (comprador ou vendedor); num pleno ficas com os dois lados.',
      'Despesas de 100 € por mês.',
      '40% das angariações resultam em transação.',
      '20% das reuniões resultam em angariação.',
      '3% dos contactos resultam em reunião.',
      'Tempo médio de venda de 4 meses.',
      '52 semanas por ano e 5 dias de trabalho por semana, sem contar férias.',
      'Crédito habitação: em metade das transações o comprador faz o crédito connosco; considera-se uma comissão de crédito de 1,5% do preço do imóvel, da qual recebes 25% (o máximo do intervalo de 12,5% a 25%).',
      'O simulador aplica a mesma percentagem de comissão ao ano inteiro. No plano real, o escalão depende da faturação de cada trimestre (50% até 15 000 €, 70% de 15 000 € a 40 000 € e 100% acima de 40 000 €; quando passas um limite, a percentagem nova aplica-se só à faturação acima dele), e há ainda o objetivo anual de 26 000 €, com taxa por transação. Por isso, o resultado real pode ser melhor ou pior do que o simulado.',
    ],
  },
  disclaimer:
    'Simulação meramente indicativa, baseada nos pressupostos indicados e em valores brutos. Não é uma promessa nem uma garantia de rendimento.',
  cta: { label: 'Marcar conversa', href: '#candidatura' },
});

export const modelo = typeset({
  id: 'modelo',
  eyebrow: 'Como trabalhas connosco',
  title: [g('Consultor imobiliário independente,'), k(' com a estrutura de uma agência por trás.')],
  imageAlt: 'Receção da loja Dantejo Prime, em Setúbal, com as palavras «Visão em valor» na parede, um sofá e uma mesa de centro em madeira',
  items: [
    {
      title: 'Autonomia profissional',
      text: 'Exerces a mediação imobiliária com liberdade e autonomia profissional, sem subordinação hierárquica.',
    },
    {
      title: 'Sem horários fixos',
      text: 'Não estás sujeito a horário. Geres a agenda em função dos teus clientes e dos teus objetivos.',
    },
    {
      title: 'Comissionamento flexível',
      text: 'O habitual no mercado é cobrar 5% ao cliente. Na Dantejo Prime tens liberdade para ajustar a comissão de mediação a cada negócio, entre 3% e 6%, conforme o tipo de contrato (exclusividade ou regime aberto).',
    },
    {
      title: 'Foco na atividade comercial',
      text: 'O acompanhamento processual, jurídico e financeiro fica do lado da agência. Tu concentras-te em angariar, acompanhar clientes e fechar negócios.',
    },
  ],
});

export const apoio = typeset({
  id: 'apoio',
  eyebrow: 'Ferramentas e despesas',
  title: [g('Apoio da agência ao consultor:'), k(' regras claras sobre o que a agência cobre.')],
  lead: 'A agência define regras claras sobre as despesas que cobre e as que ficam a cargo do consultor, para garantir transparência e evitar mal-entendidos.',
  items: [
    {
      title: 'Acompanhamento processual, jurídico e financeiro',
      text: 'A agência assegura o acompanhamento processual, jurídico e financeiro, para que só tenhas de te preocupar com a atividade comercial.',
    },
    {
      title: 'CRM e estudos de mercado Casafari',
      text: 'CRM e estudos de mercado Casafari prontos a usar desde o primeiro dia.',
    },
    {
      title: 'Exportação para os portais',
      text: 'Os teus imóveis são exportados para os portais imobiliários mais relevantes.',
    },
    {
      title: 'Apoio mensal em exclusivo e em formação',
      text: 'Os consultores em exclusivo e em formação recebem 150 € por mês da agência para investir no próprio negócio: publicidade, marketing e fotografia.',
    },
    {
      title: 'Espaço de trabalho sem custos',
      text: 'Usas o espaço da agência, no centro de Setúbal, sem custos associados. Impressora disponível.',
    },
    {
      title: 'Crédito habitação sem sair da agência',
      text: 'A Dantejo Prime também trata do crédito habitação dos clientes, e as referências de crédito que fizeres são remuneradas.',
    },
  ],
});

export const ctaBand = typeset({
  text: 'Tens carteira e experiência em mediação imobiliária? Vamos perceber se faz sentido para ti.',
  cta: { label: 'Marcar conversa', href: '#candidatura' },
});

export const formacao = typeset({
  id: 'formacao',
  eyebrow: 'Formação profissional',
  title: [g('Formação para consultores imobiliários,'), k(' sem custos.')],
  courses: [
    {
      index: '01',
      title: 'Curso Mindset',
      text: 'Plano de definição de objetivos, pensado sobretudo para quem está a começar. Aulas gravadas no Google Classroom, ao teu ritmo.',
    },
    {
      index: '02',
      title: 'Curso Vendas',
      text: 'Técnicas de venda para todas as fases da mediação imobiliária.',
    },
    {
      index: '03',
      title: 'Curso Hábitos + Scale + Freedom',
      text: 'Para ganhares escala e aumentares os teus números. Termina com modalidades de investimento.',
    },
  ],
});

export const avaliacao = typeset({
  id: 'avaliacao',
  eyebrow: 'Avaliação e recompensa',
  title: [g('Objetivos definidos contigo,'), k(' desempenho verificado a cada trimestre.')],
  lead: 'Um ciclo contínuo: o desempenho é avaliado com regularidade e recompensado em conformidade.',
  steps: [
    {
      index: '1',
      title: 'Definição de objetivos',
      text: 'Metas claras de angariação e de vendas, definidas contigo.',
    },
    {
      index: '2',
      title: 'Verificação trimestral',
      text: 'Análise do desempenho em janeiro, abril, julho e outubro.',
    },
    {
      index: '3',
      title: 'Comissões progressivas',
      text: 'Aplicação do plano de comissões conforme a faturação alcançada.',
    },
    {
      index: '4',
      title: 'Prémios anuais',
      text: 'Reconhecimento adicional através de incentivos não financeiros.',
    },
  ],
  loopNote: 'E o ciclo recomeça, com novos objetivos.',
});

export const segmentos = typeset({
  id: 'segmentos',
  eyebrow: 'Segmentos de mediação',
  title: [g('Queremos uma equipa de consultores especializados,'), k(' cada um no segmento onde é mais forte.')],
  lead: 'Queremos liderar no concelho de Setúbal com consultores especializados por segmento. Estes são os segmentos em que estamos a crescer e aqueles para onde queremos evoluir.',
  items: [
    {
      title: 'Imóveis residenciais',
      text: 'Do apartamento à moradia unifamiliar, para famílias e particulares à procura de uma nova casa.',
    },
    {
      title: 'Investidores, renovações e reabilitação',
      text: 'Um portefólio dedicado a investidores que procuram valorização através de imóveis para renovar ou reabilitar. A Dantejo nasceu no investimento imobiliário: é um segmento que conhecemos por dentro.',
    },
    {
      title: 'Imóveis comerciais',
      text: 'Escritórios, lojas e outros espaços de negócio, para alargar a atuação ao segmento comercial.',
    },
    {
      title: 'Para onde queremos evoluir',
      text: 'Mercado de luxo, cliente internacional, gestão de património, imóveis rurais e empreendimentos.',
    },
  ],
});

export const quemSomos = typeset({
  id: 'quem-somos',
  eyebrow: 'Quem somos',
  title: [g('Uma imobiliária de Setúbal'), k(' que nasceu no investimento imobiliário.')],
  paragraphs: [
    'Com raízes na Margem Sul e no Alentejo, nascemos em 2021 focados no investimento imobiliário, em apoio a outras empresas do grupo empresarial a que pertencemos. Começámos como investidores e passámos depois a mediar imóveis de clientes.',
    'Estamos agora em fase de expansão: abrimos uma loja no centro de Setúbal, estamos a reforçar a mediação e a formar uma equipa comercial.',
    'Cultivamos uma cultura de ação, entusiasmo e colaboração. Somos uma equipa movida por resultados, mas guiada por propósito: fazer bem, fazer com paixão e fazer juntos.',
  ],
  pillars: [
    {
      title: 'Missão',
      text: 'Transformar visão em valor: capacitar as pessoas para alcançarem os seus objetivos através de soluções imobiliárias de valor e de um excelente serviço ao cliente.',
    },
    {
      title: 'A médio prazo',
      text: 'Liderança no concelho de Setúbal, com uma equipa especializada em diversos segmentos imobiliários.',
    },
    {
      title: 'A longo prazo',
      text: 'Expandir pela Margem Sul com novas lojas lançadas por consultores e iniciar projetos de promoção imobiliária.',
    },
  ],
  links: [
    { label: 'Conhecer a equipa', key: 'equipa' },
    { label: 'Ver os imóveis em carteira', key: 'imoveis' },
  ],
});

export const processo = typeset({
  id: 'processo',
  eyebrow: 'Processo de transição',
  title: [g('Mudar de imobiliária:'), k(' se fizer sentido para ti, os próximos passos são estes.')],
  steps: [
    {
      index: '1',
      title: 'Mapear a carteira e os contratos',
      text: 'Vemos o que tens em carteira, os tipos de contrato, os prazos e as obrigações atuais.',
    },
    {
      index: '2',
      title: 'Plano de transição',
      text: 'Definimos o que passa, quando e como, respeitando os contratos em vigor.',
    },
    {
      index: '3',
      title: 'Arrancar',
      text: 'Formação, CRM e Casafari prontos desde o primeiro dia.',
    },
  ],
  closing: 'Se não fizer sentido agora, não faz mal. Não é uma proposta fechada: a porta fica aberta.',
  cta: { label: 'Marcar conversa', href: '#candidatura' },
  imageAlt:
    'Sala de reuniões da loja Dantejo Prime, em Setúbal, com uma mesa de madeira, cadeiras de escritório, um televisor na parede e a frase «A pior decisão é a indecisão.»',
});

export const faq = typeset({
  id: 'faq',
  eyebrow: 'Perguntas frequentes',
  title: [g('As dúvidas mais comuns'), k(' de quem pensa mudar de imobiliária.')],
  items: [
    {
      q: 'Quanto ganha um consultor imobiliário na Dantejo Prime?',
      a: 'Não há salário fixo: trabalhas como profissional independente e a remuneração é feita por comissão sobre a tua faturação, em escalões trimestrais: 50% até 15 000 €, 70% de 15 000 € a 40 000 € e 100% acima de 40 000 €. Quando passas um limite, a percentagem nova aplica-se só à faturação acima dele. Além disso, quando a tua contribuição anual para a agência atinge 26 000 €, passas a 100% de comissão até completares o ano, contado a partir da tua data de entrada, pagando uma taxa administrativa por transação: 600 € por venda, compra ou trespasse e 200 € por arrendamento. Para veres o volume de negócio necessário para um dado rendimento, usa o simulador de ganhos desta página.',
    },
    {
      q: 'Tenho experiência como consultor imobiliário. Em que escalão começo?',
      a: 'Depende da experiência que demonstrares. A entrada direta no escalão dos 70% é possível, mas é decidida caso a caso pela direção da Dantejo Prime. É um dos pontos que vemos na primeira conversa.',
    },
    {
      q: 'Como se aplicam os escalões em cada trimestre?',
      a: 'A faturação conta por trimestre e volta a zero no início de cada um. Dentro do trimestre, quando passas um limite, a percentagem nova aplica-se só à faturação acima dele: se começares nos 70% e faturares 45 000 €, recebes 70% de 40 000 € e 100% dos 5 000 € acima do limite, ou seja, 33 000 €. Quem fecha o trimestre nos 100% começa o seguinte logo nos 100%.',
    },
    {
      q: 'Posso definir a comissão que cobro ao cliente?',
      a: 'Sim. O habitual no mercado são 5%, mas na Dantejo Prime tens liberdade para ajustar a comissão de mediação a cada negócio, entre 3% e 6%, conforme o tipo de contrato (exclusividade ou regime aberto).',
    },
    {
      q: 'Posso mudar de imobiliária com angariações e contratos em curso?',
      a: 'Podes mudar, mas o que passa contigo depende dos contratos em vigor. O primeiro passo é mapear a tua carteira e os tipos de contrato, com os respetivos prazos e obrigações. Depois definimos um plano de transição (o que passa, quando e como), sempre a respeitar esses contratos.',
    },
    {
      q: 'Há mensalidade, taxa de entrada ou outros custos fixos?',
      a: 'Não. Não há mensalidade nem taxa de entrada, e a formação profissional e a utilização do espaço da agência não têm custos. Os consultores em exclusivo e em formação recebem ainda um apoio de 150 € por mês para publicidade, marketing e fotografia. Com 26 000 € de contribuição anual para a agência, passas a 100% de comissão até completares o ano, com uma taxa administrativa por transação: 600 € por venda, compra ou trespasse e 200 € por arrendamento.',
    },
    {
      q: 'Que ferramentas vou ter disponíveis?',
      a: 'CRM, estudos de mercado Casafari e exportação dos imóveis para os portais imobiliários mais relevantes, desde o primeiro dia. O acompanhamento processual, jurídico e financeiro é assegurado pela agência.',
    },
    {
      q: 'Tenho de cumprir um horário fixo?',
      a: 'Não. Trabalhas com autonomia profissional, sem subordinação hierárquica e sem horários fixos. O espaço da agência está à tua disposição, sem custos.',
    },
    {
      q: 'Como funciona o incentivo por recrutamento?',
      a: 'Recebes 5% da faturação anual de cada consultor que recrutares diretamente. Depois de recrutares 5 consultores, desbloqueias 2,5% da faturação anual dos consultores recrutados por eles; depois de 10, desbloqueias 1% da faturação anual do nível seguinte.',
    },
    {
      q: 'A Dantejo Prime aceita consultores sem experiência?',
      a: 'Sim. Quem está a começar entra no escalão dos 50% e tem um plano de formação que inclui o Curso Mindset, com definição de objetivos e aulas gravadas.',
    },
    {
      q: 'Onde fica a Dantejo Prime e em que zonas trabalha?',
      a: 'A loja da Dantejo Prime fica na Avenida da República da Guiné-Bissau, 13C, no centro de Setúbal. Temos imóveis em carteira no distrito de Setúbal (Setúbal, Palmela, Sesimbra, Seixal, Almada, Barreiro e Montijo), no Alentejo e em Cascais.',
    },
    {
      q: 'A Dantejo Prime é uma imobiliária licenciada?',
      a: 'Sim. A Dantejo Prime exerce a atividade de mediação imobiliária com a licença AMI n.º 20941.',
    },
    {
      q: 'Como me candidato a consultor imobiliário na Dantejo Prime?',
      a: `Podes candidatar-te ${comFormulario ? 'nesta página, ' : ''}pelo telefone ${site.phone.display} ou pelo email ${site.email}. Depois marcamos uma conversa sem compromisso para conhecermos a tua experiência e falarmos do plano de comissões.`,
    },
  ],
});

export const candidatura = typeset({
  id: 'candidatura',
  eyebrow: 'Candidatura',
  title: [g('Uma conversa sem compromisso,'), k(' para perceber se faz sentido.')],
  /** `form` com o formulário ligado; `direct` enquanto não estiver (só telefone e email). */
  lead: {
    form: 'Para te candidatares a consultor imobiliário na Dantejo Prime, preenche o formulário ou fala connosco por telefone ou por email. Entramos em contacto para marcar a conversa: falamos da tua carteira, do plano de comissões e de como seria a transição.',
    direct:
      'Para te candidatares a consultor imobiliário na Dantejo Prime, liga-nos ou escreve-nos. Marcamos contigo a conversa: falamos da tua carteira, do plano de comissões e de como seria a transição.',
  },
  contactsTitle: 'Preferes candidatar-te por telefone ou por email?',
  contacts: { phone: 'Telefone', email: 'Email', address: 'Loja' },
  /** Bloco que ocupa o lugar do formulário enquanto não estiver ligado. */
  direct: {
    title: 'Candidata-te por telefone ou por email',
    text: 'Diz-nos que te queres candidatar a consultor imobiliário e combinamos contigo o dia e a hora da conversa.',
    emailSubject: 'Candidatura a consultor imobiliário',
  },
  reassurance: 'Se não fizer sentido agora, não faz mal. Não é uma proposta fechada: a porta fica aberta.',
  form: {
    title: 'Pedido de conversa',
    requiredNote: 'Os campos assinalados com * são obrigatórios.',
    optional: 'opcional',
    fields: {
      nome: { label: 'Nome', error: 'Indica o teu nome.' },
      telemovel: {
        label: 'Telemóvel',
        hint: 'Para te ligarmos e marcarmos a conversa.',
        error: 'Indica um número de telemóvel válido.',
      },
      email: { label: 'Email', error: 'Indica um endereço de email válido.' },
      experiencia: {
        label: 'Experiência em mediação imobiliária',
        placeholder: 'Seleciona uma opção',
        options: ['Menos de 2 anos', '2 a 5 anos', '6 a 10 anos', 'Mais de 10 anos', 'Ainda não tenho experiência'],
        error: 'Seleciona a tua experiência.',
      },
      agencia: { label: 'Agência atual' },
      zona: { label: 'Zona onde trabalhas', placeholder: 'Ex.: Setúbal, Palmela, Azeitão' },
      faturacao: {
        label: 'Faturação nos últimos 12 meses',
        placeholder: 'Seleciona uma opção',
        options: [
          'Até 25 000 €',
          '25 000 € a 50 000 €',
          '50 000 € a 100 000 €',
          'Mais de 100 000 €',
          'Prefiro falar disso na conversa',
        ],
      },
      mensagem: { label: 'Mensagem', placeholder: 'O que gostarias de saber ou de nos contar?' },
      consentimento: {
        before: 'Li a ',
        link: 'Política de Privacidade',
        after: ' e autorizo a Dantejo Prime a tratar os meus dados para me contactar sobre este pedido e, se avançarmos, no processo de recrutamento.',
        error: 'Precisamos da tua autorização para te contactar.',
      },
    },
    privacyNote: `A Dantejo Prime é a responsável pelo tratamento. Usamos os teus dados apenas para te contactar sobre este pedido e, se avançarmos, no processo de recrutamento. Podes pedir o acesso, a retificação ou o apagamento dos teus dados, ou opor-te ao seu tratamento, através de ${site.email}, e apresentar reclamação à CNPD.`,
    submit: 'Enviar pedido',
    submitting: 'A enviar…',
    success: {
      title: 'Pedido enviado.',
      text: 'Entramos em contacto contigo em breve para marcar a conversa.',
    },
    errorValidation: 'Há campos por corrigir. Revê os que estão assinalados.',
    errorSend:
      'Não foi possível enviar o pedido. Tenta novamente ou candidata-te diretamente pelo telefone ou por email.',
    errorNotConfigured: 'O formulário ainda não está ligado. Candidata-te diretamente pelo telefone ou por email.',
  },
});

export const footer = typeset({
  tagline: 'Imobiliária em Setúbal. Mediação, investimento e crédito habitação.',
  licence: 'Mediação imobiliária · AMI 20941',
  columns: {
    contacts: 'Contactos',
    company: 'Dantejo Prime',
    legal: 'Informação legal',
  },
  mapLabel: 'Ver no mapa',
  company: [
    { label: 'Imóveis', key: 'imoveis' },
    { label: 'Sobre nós', key: 'sobre' },
    { label: 'Equipa', key: 'equipa' },
    { label: 'Guia imobiliário', key: 'guia' },
    { label: 'Mediador de crédito', key: 'credito' },
  ],
  legal: [
    { label: 'Política de Privacidade', key: 'privacidade' },
    { label: 'Termos e condições', key: 'termos' },
    { label: 'Política de cookies', key: 'cookies' },
    { label: 'Resolução alternativa de litígios', key: 'litigios' },
    { label: 'Livro de reclamações', key: 'livroReclamacoes' },
  ],
  socialLabel: 'Redes sociais',
  rights: 'Dantejo Prime. Todos os direitos reservados.',
  /** Identificação da empresa (Código das Sociedades Comerciais, art. 171.º). */
  legalLine: `${site.legal.name} · Sede: ${site.address.street}, ${site.address.postalCode} ${site.address.locality} · Capital social: ${site.legal.capital} · Matriculada na ${site.legal.registry} sob o número único de matrícula e de pessoa coletiva ${site.legal.nipc} · Licença AMI ${site.ami}, emitida pelo ${site.legal.amiIssuer}`,
});

export const notFound = typeset({
  title: 'Página não encontrada',
  text: 'O endereço que procuras não existe ou mudou de sítio.',
  cta: 'Voltar à página de recrutamento',
});

/**
 * Conteúdo da oferta para os dados estruturados (schema.org/JobPosting).
 * Escrito na terceira pessoa: os agregadores de emprego mostram-no fora de contexto.
 * Só `<p>`, `<ul>` e `<li>`. Sem os incentivos por recrutamento (continuam na página).
 */
export const jobPosting = typeset({
  title: 'Consultor Imobiliário',
  employmentType: 'CONTRACTOR',
  industry: 'Mediação imobiliária',
  incentiveCompensation:
    'Comissão por escalões de faturação trimestral: 50% até 15 000 €, 70% de 15 000 € a 40 000 € e 100% acima de 40 000 €; ao passar um limite, a percentagem nova aplica-se só à faturação acima dele. Com 26 000 € de contribuição anual para a agência, 100% de comissão até completar o ano, contado a partir da data de entrada, com taxa administrativa por transação.',
  experienceRequirements:
    'Experiência em mediação imobiliária valorizada, mas não obrigatória. O escalão de entrada depende da experiência demonstrada e é decidido caso a caso pela direção.',
  descriptionHtml: [
    `<p>A Dantejo Prime, imobiliária em Setúbal (AMI ${site.ami}), está a formar a equipa comercial da sua loja no centro da cidade e procura consultores imobiliários, com preferência por profissionais com experiência em mediação imobiliária.</p>`,
    '<p>Funções</p>',
    '<ul>',
    '<li>Angariar imóveis, acompanhar clientes e fechar negócios de mediação imobiliária.</li>',
    '<li>Ajustar a comissão cobrada ao cliente a cada negócio, entre 3% e 6%, conforme o tipo de contrato.</li>',
    '</ul>',
    '<p>Perfil</p>',
    '<ul>',
    '<li>Experiência em mediação imobiliária valorizada, mas não obrigatória: quem está a começar entra no escalão dos 50%, com formação sem custos.</li>',
    `<li>Preferência por quem já angaria e vende no distrito de Setúbal, sobretudo em ${lista(site.areaServed)}.</li>`,
    '</ul>',
    '<p>Regime, horário e local</p>',
    '<ul>',
    '<li>Profissional independente, com autonomia profissional, sem subordinação hierárquica e sem horários fixos.</li>',
    `<li>Loja da Dantejo Prime, ${site.address.street}, ${site.address.postalCode} ${site.address.locality}.</li>`,
    '</ul>',
    '<p>Remuneração</p>',
    '<ul>',
    '<li>Por comissão, sem salário base, em escalões de faturação trimestral: 50% até 15 000 €, 70% de 15 000 € a 40 000 € e 100% acima de 40 000 €. Ao passar um limite, a percentagem nova aplica-se só à faturação acima dele.</li>',
    '<li>A faturação volta a zero no início de cada trimestre. Quem fecha o trimestre nos 100% começa o seguinte nos 100%.</li>',
    '<li>A entrada direta no escalão dos 70% é possível, consoante a experiência demonstrada, e é decidida caso a caso pela direção.</li>',
    '<li>Com 26 000 € de contribuição anual para a agência, a comissão passa a 100% até completar o ano, contado a partir da data de entrada, com taxa administrativa por transação (600 € por venda, compra ou trespasse; 200 € por arrendamento).</li>',
    '<li>Sem mensalidade nem taxa de entrada.</li>',
    '<li>Referências de crédito habitação remuneradas (12,5% a 25% da comissão de intermediação de crédito).</li>',
    '</ul>',
    '<p>O que a agência assegura</p>',
    '<ul>',
    '<li>Acompanhamento processual, jurídico e financeiro.</li>',
    '<li>CRM, estudos de mercado Casafari e exportação dos imóveis para os principais portais imobiliários.</li>',
    '<li>Espaço de trabalho na loja, sem custos.</li>',
    '<li>Formação profissional sem custos: Curso Mindset, Curso Vendas e Curso Hábitos + Scale + Freedom.</li>',
    '<li>Apoio de 150 € por mês aos consultores em exclusivo e em formação, para publicidade, marketing e fotografia.</li>',
    '</ul>',
    '<p>Como apresentar candidatura</p>',
  ].join(''),
  /**
   * Fecho da descrição, conforme o formulário esteja ligado (`form`) ou não (`direct`).
   * Os dados estruturados juntam-no a `descriptionHtml`.
   */
  applyHtml: {
    form: `<p>Pelo formulário da página de recrutamento, pelo telefone ${site.phone.display} ou pelo email ${site.email}. Segue-se uma conversa sem compromisso, em que se analisam a experiência, a carteira e os contratos em curso e se define um plano de transição que respeita os contratos em vigor.</p>`,
    direct: `<p>Pelo telefone ${site.phone.display} ou pelo email ${site.email}. Segue-se uma conversa sem compromisso, em que se analisam a experiência, a carteira e os contratos em curso e se define um plano de transição que respeita os contratos em vigor.</p>`,
  },
});
