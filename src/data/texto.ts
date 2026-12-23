/**
 * Ferramentas partilhadas pelos ficheiros de textos (`comum.ts` e `paginas/*.ts`).
 *
 * Títulos a dois tons: lista de segmentos `{ text, tone }`. O espaço entre
 * segmentos vai dentro do próprio texto, porque o Astro remove os espaços
 * entre elementos.
 */

export type Tone = 'ghost' | 'ink';
export interface Segment {
  text: string;
  tone: Tone;
}

export const g = (text: string): Segment => ({ text, tone: 'ghost' });
export const k = (text: string): Segment => ({ text, tone: 'ink' });

/** "A, B e C" */
export const lista = (items: readonly string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}` : (items[0] ?? '');

/** Espaços inseparáveis em valores ("15 000 €") e em referências legais ("n.º 15/2013", "artigo 19.º"). */
export const espacos = (s: string) =>
  s
    .replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0')
    .replace(/(\d) (€|%)/g, '$1\u00a0$2')
    .replace(/\b(n\.ºs?|[Aa]rtigos?|[Cc]láusulas?) (?=\d)/g, '$1\u00a0')
    .replace(/\b([Aa]líneas?) (?=[a-z]\))/g, '$1\u00a0');

/**
 * `espacos` mais um separador invisível depois do hífen (U+2060) nos códigos postais ("2900-590") e nos
 * nomes próprios compostos ("Guiné-Bissau"), para não partirem ao meio da linha. Não se usa o hífen
 * inseparável (U+2011) porque as fontes do site não o têm.
 */
const nb = (s: string) =>
  espacos(s)
    .replace(/\b(\d{4})-(\d{3})\b/g, '$1-\u2060$2')
    .replace(/(\p{Lu}\p{Ll}+)-(\p{Lu})/gu, '$1-\u2060$2');

/** Ligações (internas, externas, telefone, email, âncoras) ficam como estão. */
const isLink = (s: string) => /^(https?:|mailto:|tel:|\/|#)/.test(s);

/** Aplica `nb` a todos os textos de um objeto, exceto às ligações. */
export function typeset<T>(value: T): T {
  if (typeof value === 'string') return (isLink(value) ? value : nb(value)) as T;
  if (Array.isArray(value)) return value.map(typeset) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, typeset(v)])) as T;
  }
  return value;
}
