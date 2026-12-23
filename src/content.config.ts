import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { autores, type AutorId } from './data/autores';

/** Texto obrigatório, com um limite opcional de caracteres. */
const texto = (max?: number) => {
  const t = z.string({ error: 'falta este texto (entre aspas se tiver ": ")' }).trim().min(1, 'não pode ficar vazio');
  return max ? t.max(max, `no máximo ${max} caracteres`) : t;
};
const dia = z.date({ error: 'escrever a data como AAAA-MM-DD, sem aspas' });

/** Objeto estrito: um campo mal escrito dá erro em vez de ser ignorado. */
const campos = <T extends z.ZodRawShape>(forma: T) =>
  z.strictObject(forma, {
    error: (e) => (e.code === 'unrecognized_keys' ? `campo desconhecido: ${e.keys.join(', ')} (os campos estão em _modelo.md)` : 'falta este bloco de campos (ver _modelo.md)'),
  });

const guias = defineCollection({
  loader: glob({
    base: './src/content/guias',
    // Os ficheiros que começam por "_" (o modelo) ficam de fora.
    pattern: ['*.md', '!_*.md'],
    generateId: ({ entry }) => {
      const id = entry.replace(/\.md$/, '');
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
        throw new Error(
          `src/content/guias/${entry}: o nome do ficheiro é o endereço da página. Mudar o nome para minúsculas sem acentos, números e hífenes.`,
        );
      }
      return id;
    },
    // O Astro guarda o HTML dos guias em cache, também entre publicações, e não dá conta de
    // alterações em src/lib/markdown.ts. Assim, compila-os em cada build.
    deferRender: true,
  }),
  schema: campos({
    title: texto(110),
    nome: texto(40),
    lead: texto(),
    autor: z.enum(Object.keys(autores) as [AutorId, ...AutorId[]], { error: 'autor desconhecido: usar uma chave de src/data/autores.ts' }),
    publicado: dia,
    revisto: dia.optional(),
    seo: campos({ title: texto(65), description: texto(160) }),
    fontes: campos({
      consultadas: dia,
      lista: z
        .array(
          campos({
            texto: texto(),
            url: texto().regex(/^https:\/\/\S+$/, 'o endereço tem de começar por https://'),
          }),
        )
        .min(1, 'indicar pelo menos uma fonte'),
    }),
  }).refine((guia) => !guia.revisto || guia.revisto >= guia.publicado, {
    message: 'a data de revisão não pode ser anterior à de publicação',
    path: ['revisto'],
  }),
});

export const collections = { guias };
