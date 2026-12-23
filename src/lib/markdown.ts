/**
 * Tratamento do HTML dos guias (plugin do Sätteri, o processador de Markdown do Astro).
 * O astro.config.mjs é lido diretamente pelo Node: aqui só TypeScript que se apague
 * (sem enum nem import.meta.env) e import relativos com a extensão .ts.
 */
import type { SatteriProcessorOptions } from '@astrojs/markdown-satteri';
import type { Element } from 'hast';
import { espacos } from '../data/texto.ts';

type Plugin = NonNullable<SatteriProcessorOptions['hastPlugins']>[number];

/** "De quem é a angariação?" → "de-quem-e-a-angariacao" */
const ancora = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const elementos = (no: Element) => no.children.filter((c): c is Element => c.type === 'element');

/** `base`: caminho base do site, sem "/" no fim. */
export const tratarGuias =
  (base: string): Plugin =>
  () => {
    const vistos = new Map<string, number>(); // por documento: esta função corre uma vez por ficheiro
    return {
      name: 'guias',
      text(node, ctx) {
        const valor = espacos(node.value);
        if (valor !== node.value) ctx.setField(node, 'value', valor);
      },
      element: [
        {
          filter: ['h2', 'h3', 'h4'],
          visit(node, ctx) {
            const id = ancora(ctx.textContent(node));
            const n = (vistos.get(id) ?? 0) + 1;
            vistos.set(id, n);
            ctx.setProperty(node, 'id', n > 1 ? `${id}-${n}` : id);
          },
        },
        {
          filter: ['a'],
          visit(node, ctx) {
            const href = node.properties?.href;
            if (typeof href === 'string' && /^\/(?!\/)/.test(href)) ctx.setProperty(node, 'href', base + href);
          },
        },
        {
          // Em ecrã estreito a tabela empilha-se com `display: block`, que lhe tira a semântica: repõe-se com `role`.
          filter: ['table'],
          visit(node, ctx) {
            ctx.setProperty(node, 'role', 'table');
            const rotulos: string[] = [];
            for (const grupo of elementos(node)) {
              ctx.setProperty(grupo, 'role', 'rowgroup');
              for (const linha of elementos(grupo)) {
                ctx.setProperty(linha, 'role', 'row');
                elementos(linha).forEach((celula, i) => {
                  if (grupo.tagName === 'thead') {
                    rotulos.push(ctx.textContent(celula));
                    ctx.setProperty(celula, 'role', 'columnheader');
                    ctx.setProperty(celula, 'scope', 'col');
                  } else if (i === 0) {
                    ctx.setField(celula, 'tagName', 'th');
                    ctx.setProperty(celula, 'role', 'rowheader');
                    ctx.setProperty(celula, 'scope', 'row');
                  } else {
                    ctx.setProperty(celula, 'role', 'cell');
                    ctx.setProperty(celula, 'dataRotulo', rotulos[i]);
                  }
                });
              }
            }
          },
        },
        {
          // Caixa de destaque: citação cujo primeiro parágrafo está todo a negrito.
          filter: ['blockquote'],
          visit(node, ctx) {
            const [primeiro] = elementos(node);
            if (primeiro?.tagName !== 'p' || primeiro.children.length !== 1) return;
            if (elementos(primeiro)[0]?.tagName !== 'strong') return;
            ctx.setField(node, 'tagName', 'div');
            ctx.setProperty(node, 'className', ['nota']);
            ctx.setProperty(node, 'role', 'note');
            ctx.setProperty(primeiro, 'className', ['nota__titulo']);
          },
        },
      ],
    };
  };
