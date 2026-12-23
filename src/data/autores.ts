/** Quem assina os guias. A chave é o valor de `autor` no cabeçalho do guia. O cargo aparece na página e nos dados estruturados. */
export interface Autor {
  nome: string;
  cargo: string;
  /** Fotografia quadrada, em `src/assets/`. Sem ela, a assinatura mostra só o texto. */
  retrato?: ImageMetadata;
}

const lista = {
  'antonio-pacheco': { nome: 'António Pacheco', cargo: 'Gerente da Dantejo' },
} satisfies Record<string, Autor>;

export type AutorId = keyof typeof lista;

export const autores: Record<AutorId, Autor> = lista;
