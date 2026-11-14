/** Junta o caminho base do site a um caminho absoluto da raiz, preservando "/" final e "#hash". */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export function absoluteUrl(path: string, site: URL | string): string {
  return new URL(url(path), site).href;
}
