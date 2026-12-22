/**
 * Simulador de ganhos: cálculo e formatação, sem DOM.
 * Usado pelo componente (na build) e pelo script do browser, para que o HTML
 * entregue e o recalculado sejam idênticos.
 *
 * Se mudares um pressuposto, muda também a frase correspondente em
 * `simulador.assumptions.items` (src/data/paginas/recrutamento.ts).
 */

export const PRESSUPOSTOS = {
  meses: 12,
  comissaoPct: 2.5, // comissão média por transação (lado comprador ou vendedor), % do preço
  despesasMensais: 100, // €
  taxaFechoPct: 40, // angariação → transação
  taxaReuniaoPct: 20, // reunião → angariação
  taxaContactoPct: 3, // contacto → reunião
  tempoVendaMeses: 4,
  creditoQuota: 0.5, // metade das transações com crédito habitação
  creditoComissaoPct: 1.5,
  creditoPartilhaPct: 25,
} as const;

export interface Entrada {
  salario: number;
  preco: number;
  split: number;
}

export interface Resultado {
  totalAnual: number;
  faturacao: number;
  ganhoPorTransacao: number;
  transacoesAno: number;
  transacoesMes: number;
  angariacoesAno: number;
  angariacoesMes: number;
  carteira: number;
  reunioesAno: number;
  reunioesMes: number;
  reunioesSemana: number;
  contactosAno: number;
  contactosMes: number;
  contactosSemana: number;
  contactosDia: number;
  creditoMensal: number;
}

const ZEROS: Resultado = {
  totalAnual: 0,
  faturacao: 0,
  ganhoPorTransacao: 0,
  transacoesAno: 0,
  transacoesMes: 0,
  angariacoesAno: 0,
  angariacoesMes: 0,
  carteira: 0,
  reunioesAno: 0,
  reunioesMes: 0,
  reunioesSemana: 0,
  contactosAno: 0,
  contactosMes: 0,
  contactosSemana: 0,
  contactosDia: 0,
  creditoMensal: 0,
};

/** Valores sem arredondar; cada passo usa os valores anteriores sem arredondar. */
export function simular({ salario, preco, split }: Entrada): Resultado {
  const p = PRESSUPOSTOS;
  if (![salario, preco, split].every(Number.isFinite) || salario < 0 || preco <= 0 || split <= 0) {
    return { ...ZEROS };
  }
  const totalAnual = salario * p.meses + p.despesasMensais * p.meses;
  const faturacao = (totalAnual / split) * 100;
  const ganhoPorTransacao = ((preco * p.comissaoPct) / 100) * (split / 100);
  const transacoesAno = totalAnual / ganhoPorTransacao;
  const transacoesMes = transacoesAno / p.meses;
  const angariacoesAno = transacoesAno / (p.taxaFechoPct / 100);
  const angariacoesMes = angariacoesAno / p.meses;
  const carteira = angariacoesMes * p.tempoVendaMeses;
  const reunioesAno = angariacoesAno / (p.taxaReuniaoPct / 100);
  const contactosAno = reunioesAno / (p.taxaContactoPct / 100);
  const contactosSemana = contactosAno / 52;
  const creditoMensal =
    (transacoesAno * p.creditoQuota * preco * (p.creditoComissaoPct / 100) * (p.creditoPartilhaPct / 100)) / p.meses;
  const r: Resultado = {
    totalAnual,
    faturacao,
    ganhoPorTransacao,
    transacoesAno,
    transacoesMes,
    angariacoesAno,
    angariacoesMes,
    carteira,
    reunioesAno,
    reunioesMes: reunioesAno / p.meses,
    reunioesSemana: reunioesAno / 52,
    contactosAno,
    contactosMes: contactosAno / p.meses,
    contactosSemana,
    contactosDia: contactosSemana / 5,
    creditoMensal,
  };
  return Object.values(r).every(Number.isFinite) ? r : { ...ZEROS };
}

const NBSP = '\u00A0';

/**
 * Formatação manual, igual no Node e em qualquer browser (o `Intl` com
 * `useGrouping: 'always'` é ignorado por browsers mais antigos).
 * Arredonda meio-afastado-de-zero à precisão mostrada.
 */
function formatar(n: number, casas: number): string {
  const fator = 10 ** casas;
  const escalado = Math.round(Math.abs(n) * fator);
  const inteiro = Math.floor(escalado / fator);
  const grupos = String(inteiro).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const frac = casas > 0 ? `,${String(escalado % fator).padStart(casas, '0')}` : '';
  return `${n < 0 && escalado > 0 ? '-' : ''}${grupos}${frac}`;
}

/** Uma casa decimal: "2,5". */
export const dec1 = (n: number): string => formatar(n, 1);
/** Número inteiro arredondado: "1 048". */
export const int = (n: number): string => formatar(n, 0);
/** Euros inteiros: "5 250 €" (espaços inseparáveis). */
export const eur = (n: number): string => `${int(n)}${NBSP}€`;
/** Uma casa decimal abaixo de 10, para que valores pequenos não arredondem para 0. */
export const pequeno = (n: number): string => (n < 10 ? dec1(n) : int(n));

/** Limiares trimestrais do plano de comissões (€ de faturação por trimestre). */
export const LIMIAR_70 = 15000;
export const LIMIAR_100 = 40000;

/** Faturação média por trimestre da simulação. */
export const faturacaoTrimestre = (r: Resultado): number => r.faturacao / 4;

export type ChaveNota = 'abaixo70' | 'dentro70' | 'acima70' | 'dentro50' | 'acima50';

/** Chave de `results.tierNotes` que enquadra a faturação anual simulada no plano real. */
export function notaEscalao(split: number, faturacaoAnual: number): ChaveNota {
  const q = faturacaoAnual / 4;
  if (split === 70) return q < LIMIAR_70 ? 'abaixo70' : q < LIMIAR_100 ? 'dentro70' : 'acima70';
  return q < LIMIAR_70 ? 'dentro50' : 'acima50';
}

/** Acima deste número de contactos por dia, a pergunta "Parece assim tão impossível?" deixa de aparecer. */
export const PERGUNTA_ATE = 25;

/** Contactos por dia como número inteiro, nunca abaixo de 1 (para a frase final). */
export const contactosPorDia = (r: Resultado): number => Math.max(1, Math.round(r.contactosDia));

/** Todos os valores mostrados na página, já formatados, por chave `data-out`. */
export function saidas(r: Resultado): Record<string, string> {
  return {
    transacoesAno: dec1(r.transacoesAno),
    transacoesMes: dec1(r.transacoesMes),
    ganho: eur(r.ganhoPorTransacao),
    totalAnual: eur(r.totalAnual),
    faturacao: eur(r.faturacao),
    angariacoesAno: dec1(r.angariacoesAno),
    angariacoesMes: dec1(r.angariacoesMes),
    carteira: dec1(r.carteira),
    reunioesAno: int(r.reunioesAno),
    reunioesMes: pequeno(r.reunioesMes),
    reunioesSemana: pequeno(r.reunioesSemana),
    contactosAno: int(r.contactosAno),
    contactosMes: pequeno(r.contactosMes),
    contactosSemana: pequeno(r.contactosSemana),
    contactosDia: int(contactosPorDia(r)),
    creditoMensal: eur(r.creditoMensal),
  };
}
