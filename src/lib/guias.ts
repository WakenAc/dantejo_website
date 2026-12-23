import { getCollection, type CollectionEntry } from 'astro:content';
import { g, k, espacos, type Segment } from '../data/texto';

export type Guia = CollectionEntry<'guias'>;

/** Os guias publicados, do mais recente para o mais antigo. */
export async function listarGuias(): Promise<Guia[]> {
  const guias = await getCollection('guias');
  return guias.sort((a, b) => b.data.publicado.getTime() - a.data.publicado.getTime() || a.id.localeCompare(b.id));
}

const extenso = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "22 de dezembro de 2026". As datas do cabeçalho são meia-noite UTC. */
export const porExtenso = (d: Date): string => extenso.format(d);

/** "2026-12-22", para <time datetime>. */
export const dataCurta = (d: Date): string => d.toISOString().slice(0, 10);

/** Data e hora com fuso, para os dados estruturados: meio-dia UTC é o mesmo dia em Portugal, no inverno e no verão. */
export const dataComHora = (d: Date): string => `${dataCurta(d)}T12:00:00+00:00`;

/** Título a dois tons: o que vem antes dos primeiros dois pontos fica esbatido. */
export function doisTons(titulo: string): Segment[] {
  const t = espacos(titulo);
  const i = t.indexOf(': ');
  return i < 0 ? [k(t)] : [g(t.slice(0, i + 1)), k(t.slice(i + 1))];
}
