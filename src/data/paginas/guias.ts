/**
 * Rótulos fixos dos guias (/recrutamento/<guia>/) e textos da secção que os lista em /recrutamento/.
 * O texto de cada guia está em `src/content/guias/`.
 */
import { g, k, typeset } from '../texto';

export const guia = typeset({
  eyebrow: 'Guia para consultores imobiliários',
  publicado: 'Publicado a',
  revisto: 'Revisto a',
  indice: 'Neste guia',
  fontes: {
    id: 'fontes',
    title: 'Fontes',
    nota: 'Todas as fontes foram consultadas a {data}.',
  },
  retratoAlt: 'Fotografia de {nome}',
});

export const guias = typeset({
  id: 'guias',
  eyebrow: 'Guias',
  title: [g('Guias para consultores'), k(' imobiliários.')],
  lead: 'Respostas a perguntas de quem já trabalha em mediação imobiliária, assinadas e com as fontes no fim.',
});
