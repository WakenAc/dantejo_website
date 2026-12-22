/** Junta o caminho base do site a um caminho absoluto da raiz, preservando "/" final e "#hash". */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export function absoluteUrl(path: string, site: URL | string): string {
  return new URL(url(path), site).href;
}

const strip = (p: string) => p.replace(/\/+$/, '');

/**
 * Resolve uma ligação vinda dos ficheiros de textos:
 * - "/caminho/" → url('/caminho/');
 * - "/caminho/#ancora" → "#ancora" se a página atual for /caminho/, senão url('/caminho/#ancora');
 * - "#ancora", "https://…", "tel:…", "mailto:…" → ficam como estão.
 */
export function resolveHref(href: string, pathname: string): string {
  if (!href.startsWith('/')) return href;
  const [path, hash] = href.split('#');
  if (hash !== undefined && strip(url(path)) === strip(pathname)) return `#${hash}`;
  return url(href);
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);
