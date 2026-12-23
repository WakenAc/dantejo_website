#!/usr/bin/env node
/**
 * Dantejo Prime · Verificação da build
 *
 * Lê o HTML já gerado (por omissão, a pasta dist/) e pára a publicação se alguma coisa
 * estiver mal ligada. Corre sozinho a seguir ao Astro (`npm run build`), por isso também
 * corre no GitHub Actions: se falhar, o deploy não avança.
 *
 * Uso: node scripts/verificar.mjs [pasta]
 *
 * O endereço do site tira-se do canonical de index.html, para a verificação valer tanto
 * para o endereço provisório como para o domínio final. A linha de resumo, a primeira do
 * resultado, mostra-o.
 *
 * Páginas: as que o Astro gera (pasta/index.html e 404.html). Outro .html copiado de
 * public/, como um ficheiro de verificação da Search Console, não conta. Comentários e o
 * texto de <script> e <style> também não contam como marcação.
 *
 * Em cada página:
 *  - um único <h1>, <title> e meta description presentes;
 *  - páginas indexáveis (sem noindex): título e descrição únicos, canonical igual ao
 *    endereço público da página, og:image com uma imagem que existe na build e og:image:alt;
 *  - a 404.html tem de ser noindex;
 *  - JSON-LD válido e sem FAQPage; "@id" próprios a começar na raiz do site, e os da
 *    agência e do site iguais a <raiz>#agencia e <raiz>#website; WebSite só (e sempre) na
 *    página inicial; JobPosting só (e sempre) em /recrutamento/; os endereços do próprio
 *    site que o JSON-LD indica (logótipo, imagens, páginas) existem na build;
 *  - todas as <img> com alt;
 *  - endereços absolutos do próprio site (com e sem www) em https; fora do endereço
 *    provisório, nenhuma página pode ainda mencionar wakenac.github.io;
 *  - ligações internas: ficheiro existente, dentro do caminho base, e âncoras (#x) que
 *    existem na página de destino;
 *  - ícones, fontes, imagens (src e srcset), scripts e twitter:image do próprio site:
 *    dentro do caminho base e presentes na build;
 *  - cada "id" uma só vez; títulos do <main> a começar no <h1> e sem níveis saltados;
 *  - nenhum marcador "[[...]]" do modelo dos guias por preencher;
 *  - <a href> para o próprio site, ou para dantejo.pt, só com o caminho (/recrutamento/);
 *  - no JSON-LD, cada referência a um "@id" do site tem o nó na mesma página (exceto #website).
 * Nas páginas interiores (recrutamento/<nome>/): id="topo" e id="candidatura", o botão do
 * cabeçalho a apontar para #candidatura e um percurso ([data-percurso]) igual ao BreadcrumbList.
 * Nos guias (nó Article ou og:type "article", um exige o outro): um só Article, headline igual
 * ao <h1>, autor visível, imagem e publisher; datas com hora e fuso, coerentes, não futuras e
 * visíveis num <time>.
 * No conjunto: cada página indexável, menos a inicial, recebe uma ligação de outra; o sitemap-0.xml
 * lista exatamente as páginas indexáveis, o sitemap-index.xml aponta para ele e o robots.txt aponta
 * para o sitemap-index.xml.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const PROVISORIO = 'wakenac.github.io';
const pasta = resolve(process.argv[2] ?? 'dist');

if (!existsSync(pasta) || !statSync(pasta).isDirectory()) {
  console.error(`verificar: a pasta ${pasta} não existe. Corre primeiro "astro build".`);
  process.exit(1);
}

const erros = [];
const lerFicheiro = (rel) => readFileSync(join(pasta, rel), 'utf8');
const existe = (rel) => existsSync(join(pasta, rel)) && statSync(join(pasta, rel)).isFile();
/** Entidades que o Astro escreve nos atributos e no texto, numa só passagem. */
const ENTIDADES = { amp: '&', quot: '"', lt: '<', gt: '>', nbsp: '\u00a0' };
const descodificar = (s) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|quot|lt|gt|nbsp));/gi, (_, hexa, decimal, nome) =>
    nome ? ENTIDADES[nome.toLowerCase()] : String.fromCodePoint(parseInt(hexa ?? decimal, hexa ? 16 : 10)),
  );
/** Para comparar textos: sem U+2060, e U+00A0 e espaços seguidos valem um espaço. */
const limpar = (s) => String(s ?? '').replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
/** O texto que se lê num pedaço de HTML. */
const textoDe = (html) => limpar(descodificar(html.replace(/<[a-z!/](?:[^>"']|"[^"]*"|'[^']*')*>/gi, '')));
/** decodeURIComponent que não pára a verificação com um "%" solto: devolve o texto como está. */
const descodificarUri = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/**
 * O HTML sem comentários e sem o texto de <script> e <style> (o JSON-LD lê-se de semComentarios).
 * Numa só passagem, para um "<!--" dentro de um script não apagar a página até ao comentário seguinte.
 */
const marcacao = (html) =>
  html.replace(
    /<!--[\s\S]*?-->|(<(script|style)\b(?:[^>"']|"[^"]*"|'[^']*')*>)[\s\S]*?(<\/\2\s*>)/gi,
    (_, abre, _nome, fecha) => (abre ? abre + fecha : ''),
  );

/** O HTML sem comentários, mas com o texto de <script> e <style>: é daqui que se lê o JSON-LD. */
const semComentarios = (html) =>
  html.replace(
    /<!--[\s\S]*?-->|<(script|style)\b(?:[^>"']|"[^"]*"|'[^']*')*>[\s\S]*?<\/\1\s*>/gi,
    (bloco, nome) => (nome ? bloco : ''),
  );

/** Atributos de todas as etiquetas `<nome ...>` do HTML, como objetos {atributo: valor}. Um ">" entre aspas não fecha a etiqueta. */
function etiquetas(html, nome) {
  const resultado = [];
  for (const m of html.matchAll(new RegExp(`<${nome}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>`, 'gi'))) {
    const attrs = {};
    for (const a of m[1].matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
      attrs[a[1].toLowerCase()] = descodificar(a[2] ?? a[3] ?? a[4] ?? '');
    }
    resultado.push(attrs);
  }
  return resultado;
}

const metas = (html) => etiquetas(html, 'meta');
const meta = (html, chave, valor) => metas(html).find((m) => m[chave] === valor)?.content;
const canonicalDe = (html) => etiquetas(html, 'link').find((l) => l.rel === 'canonical')?.href;
const listaDeIds = (html) => [...html.matchAll(/\sid=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/g)].map((m) => m[1] ?? m[2] ?? m[3]);
const idsDe = (html) => new Set(listaDeIds(html));
const eNoindex = (html) => /noindex/i.test(meta(html, 'name', 'robots') ?? '');

// ---------------------------------------------------------------------------------------
// Páginas e raiz do site

// Com trailingSlash 'always', cada página do Astro é pasta/index.html; mais a 404.html.
const ficheiros = readdirSync(pasta, { recursive: true })
  .map((f) => String(f).split(sep).join('/'))
  .filter((f) => f === '404.html' || /(^|\/)index\.html$/.test(f))
  .sort();

if (!ficheiros.includes('index.html')) {
  console.error('verificar: falta index.html na build.');
  process.exit(1);
}

const originais = new Map(ficheiros.map((f) => [f, lerFicheiro(f)])); // HTML completo, com o JSON-LD
const paginas = new Map([...originais].map(([f, html]) => [f, marcacao(html)]));

let raiz;
try {
  raiz = new URL(canonicalDe(paginas.get('index.html')));
} catch {
  console.error('verificar: index.html não tem um canonical válido; não sei qual é o endereço do site.');
  process.exit(1);
}
if (raiz.protocol !== 'https:' || !raiz.pathname.endsWith('/')) {
  console.error(`verificar: o canonical de index.html (${raiz.href}) tem de ser https e terminar em "/".`);
  process.exit(1);
}

/** Endereço público de uma página; a 404 não tem endereço próprio, vale a raiz. */
function urlPublico(ficheiro) {
  if (ficheiro === '404.html') return raiz;
  return new URL(ficheiro.replace(/(^|\/)index\.html$/, '$1'), raiz);
}

/** Caminho do ficheiro, dentro da build, que serve este URL; null se estiver fora do caminho base. */
function ficheiroDe(url) {
  if (!url.pathname.startsWith(raiz.pathname)) return null;
  let rel = descodificarUri(url.pathname.slice(raiz.pathname.length));
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  return rel;
}

const eDoSite = (url) => url.hostname === raiz.hostname;
/** "#" e "#top" não precisam de destino: o navegador vai para o topo da página. */
const semAlvo = (id) => id === '' || id.toLowerCase() === 'top';
const idsCache = new Map();
const idsDoFicheiro = (rel) => {
  if (!idsCache.has(rel)) idsCache.set(rel, idsDe(paginas.get(rel) ?? marcacao(lerFicheiro(rel))));
  return idsCache.get(rel);
};

/** Um endereço do próprio site tem de cair dentro do caminho base e num ficheiro da build; os de outros sites não se verificam. */
function verificarFicheiro(endereco, base, falha, rotulo) {
  let u;
  try {
    u = new URL(endereco, base);
  } catch {
    falha(`${rotulo} com endereço inválido: ${endereco}`);
    return;
  }
  if (!/^https?:$/.test(u.protocol) || !eDoSite(u)) return;
  const alvo = ficheiroDe(u);
  if (alvo === null) falha(`${rotulo} fora do caminho base (${raiz.pathname}): ${endereco}`);
  else if (!existe(alvo)) falha(`${rotulo} em falta na build: ${endereco}`);
}

/**
 * Percorre o JSON-LD e junta os tipos, os "@id", os nós, as referências (objetos só com "@id")
 * e os restantes endereços absolutos (logótipo, imagens, páginas).
 */
function percorrer(no, achados, chave = '') {
  if (Array.isArray(no)) no.forEach((n) => percorrer(n, achados, chave));
  else if (no && typeof no === 'object') {
    if (no['@type']) achados.tipos.push(...[].concat(no['@type']));
    if (Object.keys(no).join() === '@id') achados.referencias.push(no['@id']);
    else achados.nos.push(no);
    for (const [k, v] of Object.entries(no)) percorrer(v, achados, k);
  } else if (typeof no === 'string') {
    if (chave === '@id') achados.ids.push(no);
    else if (/^https?:\/\//i.test(no)) achados.urls.push(no);
  }
}

const nosDoTipo = (achados, tipo) => achados.nos.filter((n) => [].concat(n['@type']).includes(tipo));

// ---------------------------------------------------------------------------------------
// Estrutura, referências, páginas interiores e guias

function verificarIds(html, falha) {
  const vistos = new Set();
  const repetidos = new Set();
  for (const id of listaDeIds(html)) (vistos.has(id) ? repetidos : vistos).add(id);
  for (const id of repetidos) falha(`id="${id}" repetido (mudar o título que gera este id)`);
}

function verificarTitulos(principal, falha) {
  let anterior = 0;
  for (const [, nivel, resto] of principal.matchAll(/<h([1-6])\b([\s\S]*?<\/h\1>)/gi)) {
    const atual = Number(nivel);
    const titulo = textoDe(`<h${nivel}${resto}`);
    if (!anterior && atual !== 1) falha(`o primeiro título do <main> é <h${atual}> ("${titulo}"), não o <h1>`);
    else if (anterior && atual > anterior + 1) falha(`título salta de <h${anterior}> para <h${atual}>: "${titulo}"`);
    anterior = atual;
  }
}

/** "[[" também aparece como %5B%5B quando o marcador está num endereço. */
function verificarMarcadores(html, falha) {
  const marcadores = [...html.matchAll(/(?:\[\[|%5B%5B)[^<"\]]{0,40}/gi)];
  if (marcadores.length) {
    falha(`marcador do modelo por preencher: ${descodificar(marcadores[0][0])} (${marcadores.length} no total)`);
  }
}

/** Engano típico de quem cola uma ligação do Word: o endereço completo em vez do caminho. */
function eEnderecoCompleto(href) {
  if (!/^\s*(https?:)?\/\//i.test(href)) return false;
  let host;
  try {
    host = new URL(href, raiz).hostname;
  } catch {
    return false;
  }
  const semWww = (h) => h.replace(/^www\./, '');
  return [semWww(raiz.hostname), 'dantejo.pt'].includes(semWww(host));
}

function verificarReferencias(achados, base, falha) {
  const absoluto = (id) => URL.parse(id, base)?.href;
  const definidos = new Set(achados.nos.filter((n) => n['@id']).map((n) => absoluto(n['@id'])));
  for (const id of new Set(achados.referencias)) {
    const alvo = absoluto(id);
    if (!alvo?.startsWith(raiz.href) || alvo === `${raiz.href}#website`) continue;
    if (!definidos.has(alvo)) falha(`JSON-LD refere "${id}", mas a página não tem esse nó`);
  }
}

/** A barra fixa precisa das duas âncoras. */
function verificarAncoras(html, falha) {
  const ids = idsDe(html);
  for (const id of ['topo', 'candidatura']) if (!ids.has(id)) falha(`falta id="${id}" (sem ele a barra fixa não aparece)`);
  const botoes = etiquetas(html, 'a').filter((a) => a.class?.split(/\s+/).includes('bar__cta'));
  if (!botoes.length || botoes.some((a) => a.href !== '#candidatura')) {
    falha('o botão do cabeçalho (.bar__cta) tem de apontar para #candidatura');
  }
}

function verificarPercurso(html, achados, publico, falha) {
  const visiveis = [...html.matchAll(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi)]
    .map((m) => m[0])
    .filter((nav) => 'data-percurso' in etiquetas(nav, 'nav')[0]);
  const listas = nosDoTipo(achados, 'BreadcrumbList');
  if (visiveis.length !== 1) return falha(`tem ${visiveis.length} percursos [data-percurso] (tem de ter um)`);
  if (listas.length !== 1) return falha(`tem ${listas.length} BreadcrumbList no JSON-LD (tem de ter um)`);

  const passos = [...visiveis[0].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((m) => m[1]);
  const itens = [].concat(listas[0].itemListElement ?? []);
  if (passos.length < 2) falha('o percurso tem menos de dois passos');
  if (itens.length !== passos.length) {
    return falha(`o BreadcrumbList tem ${itens.length} passos e o percurso visível ${passos.length}`);
  }
  passos.forEach((passo, i) => {
    const nome = textoDe(passo);
    const item = itens[i];
    const erro = (msg) => falha(`percurso, passo ${i + 1} ("${nome}"): ${msg}`);
    if (item.position !== i + 1) erro(`position ${item.position} no BreadcrumbList`);
    if (limpar(item.name) !== nome) erro(`o BreadcrumbList chama-lhe "${item.name}"`);
    const href = etiquetas(passo, 'a')[0]?.href;
    if (i < passos.length - 1 && !href) return erro('falta a ligação');
    const endereco = i < passos.length - 1 ? URL.parse(href, publico)?.href : publico.href;
    if (item.item !== endereco) erro(`item ${item.item} em vez de ${endereco}`);
  });
}

function verificarDatas(artigo, principal, falha) {
  const visiveis = new Set(etiquetas(principal, 'time').map((t) => t.datetime));
  const instantes = ['datePublished', 'dateModified'].map((campo) => {
    const valor = String(artigo[campo] ?? '');
    const completa = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(valor);
    const instante = completa ? Date.parse(valor) : NaN;
    if (Number.isNaN(instante)) falha(`${campo} sem data completa, com hora e fuso: "${valor}"`);
    else {
      if (instante > Date.now() + 24 * 60 * 60 * 1000) falha(`${campo} está no futuro: ${valor}`);
      if (!visiveis.has(valor.slice(0, 10))) falha(`${campo}: falta <time datetime="${valor.slice(0, 10)}"> visível`);
    }
    return instante;
  });
  if (instantes[1] < instantes[0]) falha('a revisão (dateModified) é anterior à publicação (datePublished)');
}

function verificarArtigo(html, principal, achados, falha) {
  const artigos = nosDoTipo(achados, 'Article');
  const ogArtigo = meta(html, 'property', 'og:type') === 'article';
  if (!artigos.length && !ogArtigo) return;
  if (!ogArtigo) falha('tem Article no JSON-LD mas og:type não é "article"');
  if (artigos.length !== 1) return falha(`tem ${artigos.length} Article no JSON-LD (um guia tem um)`);

  const [artigo] = artigos;
  const h1 = textoDe(principal.match(/<h1\b[\s\S]*?<\/h1>/i)?.[0] ?? '');
  if (limpar(artigo.headline) !== h1) falha(`headline "${artigo.headline}" diferente do H1 "${h1}"`);
  const autor = limpar(artigo.author?.name);
  if (!autor) falha('Article sem author.name');
  else if (!textoDe(principal).includes(autor)) falha(`o autor "${autor}" não aparece na página`);
  if (![].concat(artigo.image ?? []).some((i) => typeof i === 'string' && i)) falha('Article sem image');
  if (!artigo.publisher) falha('Article sem publisher');
  verificarDatas(artigo, principal, falha);
}

// ---------------------------------------------------------------------------------------
// Verificação página a página

const titulos = new Map();
const descricoes = new Map();
const indexaveis = new Set(); // URLs públicos das páginas indexáveis
const ficheirosIndexaveis = [];
const ligadas = new Set(); // ficheiros com uma ligação vinda de outra página indexável

for (const [ficheiro, html] of paginas) {
  const original = originais.get(ficheiro);
  const falha = (msg) => erros.push(`${ficheiro}: ${msg}`);
  const noindex = eNoindex(html);
  const publico = urlPublico(ficheiro);

  const h1 = html.match(/<h1[\s>]/gi)?.length ?? 0;
  if (h1 !== 1) falha(`tem ${h1} <h1> (tem de ter exatamente um)`);

  const titulo = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim();
  const descricao = meta(html, 'name', 'description');
  if (!titulo) falha('falta o <title>');
  if (!descricao) falha('falta a meta description');

  if (ficheiro === '404.html' && !noindex) falha('a página 404 tem de ser noindex');

  if (!noindex) {
    indexaveis.add(publico.href);
    ficheirosIndexaveis.push(ficheiro);

    if (titulo) {
      if (titulos.has(titulo)) falha(`título igual ao de ${titulos.get(titulo)}`);
      else titulos.set(titulo, ficheiro);
    }
    if (descricao) {
      if (descricoes.has(descricao)) falha(`descrição igual à de ${descricoes.get(descricao)}`);
      else descricoes.set(descricao, ficheiro);
    }

    const canonical = canonicalDe(html);
    if (canonical !== publico.href) falha(`canonical ${canonical ?? '(em falta)'} em vez de ${publico.href}`);

    const og = meta(html, 'property', 'og:image');
    if (!og) falha('falta og:image');
    else {
      let alvo = null;
      try {
        const u = new URL(og, publico);
        alvo = eDoSite(u) ? ficheiroDe(u) : null;
      } catch {}
      if (!alvo) falha(`og:image aponta para fora do site: ${og}`);
      else if (!existe(alvo)) falha(`og:image não existe na build: ${og}`);
      else if (!/\.(jpe?g|png|webp)$/i.test(alvo)) falha(`og:image não é uma imagem: ${og} (falta o ogImage no seo da página)`);
    }
    if (!meta(html, 'property', 'og:image:alt')) falha('falta og:image:alt (o ogImageAlt no seo da página)');
  }

  // JSON-LD
  const achados = { tipos: [], ids: [], urls: [], nos: [], referencias: [] };
  for (const m of semComentarios(original).matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      percorrer(JSON.parse(m[1]), achados);
    } catch (e) {
      falha(`JSON-LD inválido (${e.message})`);
    }
  }
  const tem = (tipo) => achados.tipos.includes(tipo);
  if (tem('FAQPage')) falha('JSON-LD com FAQPage (a Google deixou de usar; não incluir)');
  if (tem('WebSite') !== (ficheiro === 'index.html')) {
    falha(tem('WebSite') ? 'JSON-LD com WebSite fora da página inicial' : 'falta o WebSite no JSON-LD da página inicial');
  }
  if (tem('JobPosting') !== (ficheiro === 'recrutamento/index.html')) {
    falha(tem('JobPosting') ? 'JSON-LD com JobPosting fora de /recrutamento/' : 'falta a oferta de emprego (JobPosting) no JSON-LD');
  }
  for (const id of new Set(achados.ids)) {
    let u;
    try {
      u = new URL(id, publico); // um "@id" relativo ("#agencia") vale a partir do endereço da página
    } catch {
      continue;
    }
    if (eDoSite(u) && !u.href.startsWith(raiz.href)) falha(`"@id" fora da raiz do site: ${id}`);
    else {
      // A agência e o site têm um só identificador em todo o site (ver src/lib/schema.ts).
      const nome = ['agencia', 'website'].find((n) => u.hash === `#${n}`);
      if (nome && id !== `${raiz.href}#${nome}`) falha(`"@id" ${id} em vez de ${raiz.href}#${nome}`);
    }
  }
  for (const endereco of new Set(achados.urls)) verificarFicheiro(endereco, publico, falha, 'endereço do JSON-LD');

  verificarReferencias(achados, publico, falha);

  // Estrutura, páginas interiores e guias
  const principal = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
  verificarIds(html, falha);
  verificarTitulos(principal, falha);
  verificarMarcadores(html, falha);
  if (/^recrutamento\/[^/]+\/index\.html$/.test(ficheiro)) {
    verificarAncoras(html, falha);
    verificarPercurso(html, achados, publico, falha);
  }
  verificarArtigo(html, principal, achados, falha);

  // Imagens
  for (const img of etiquetas(html, 'img')) {
    if (!('alt' in img)) falha(`imagem sem atributo alt: ${img.src ?? '(sem src)'}`);
  }

  // Endereços absolutos (no HTML completo, JSON-LD incluído), com e sem www
  const hosts = [...new Set([raiz.hostname, raiz.hostname.replace(/^www\./, '')])].map((h) => h.replace(/\./g, '\\.'));
  for (const m of new Set(original.match(new RegExp(`http://(?:${hosts.join('|')})(?![\\w-]|\\.[\\w-])[^"'\\s<)]*`, 'gi')) ?? [])) {
    falha(`endereço do site sem https: ${m}`);
  }
  if (raiz.hostname !== PROVISORIO && original.toLowerCase().includes(PROVISORIO)) {
    falha(`ainda menciona o endereço provisório ${PROVISORIO}`);
  }

  // Ícones, fontes, imagens (src e srcset), scripts e twitter:image do próprio site
  const recursos = new Set(
    [
      ...etiquetas(html, 'link')
        .filter((l) => l.rel !== 'canonical')
        .map((l) => l.href),
      ...etiquetas(html, 'script').map((s) => s.src),
      ...[...etiquetas(html, 'img'), ...etiquetas(html, 'source')].flatMap((t) => [
        t.src,
        ...(t.srcset ?? '').split(',').map((c) => c.trim().split(/\s+/)[0]),
      ]),
      meta(html, 'name', 'twitter:image'),
    ].filter(Boolean),
  );
  for (const r of recursos) verificarFicheiro(r, publico, falha, 'recurso');

  // Ligações
  const idsLocais = idsDe(html);
  for (const { href: bruto } of etiquetas(html, 'a')) {
    if (bruto === '') falha('ligação sem endereço (no Markdown, [texto]())');
    if (!bruto || /^(mailto:|tel:|javascript:)/i.test(bruto)) continue;
    if (eEnderecoCompleto(bruto)) falha(`ligação com o endereço completo: ${bruto} (escrever só o caminho, como em [texto](/recrutamento/))`);
    if (bruto.startsWith('#')) {
      const id = descodificarUri(bruto.slice(1));
      if (!semAlvo(id) && !idsLocais.has(id)) falha(`âncora sem destino na página: ${bruto}`);
      continue;
    }
    let u;
    try {
      u = new URL(bruto, publico);
    } catch {
      falha(`ligação inválida: ${bruto}`);
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || !eDoSite(u)) continue; // outro endereço: fora do âmbito

    const alvo = ficheiroDe(u);
    if (!noindex && alvo !== ficheiro) ligadas.add(alvo);
    if (!u.pathname.endsWith('/') && existe(ficheiroDe(new URL(`${u.pathname}/`, u)) ?? '')) {
      // O GitHub Pages redireciona, mas o site usa sempre a barra final (trailingSlash: 'always').
      falha(`ligação a uma página sem "/" no fim: ${bruto}`);
    } else if (alvo === null) {
      falha(`ligação fora do caminho base (${raiz.pathname}): ${bruto}`);
    } else if (!existe(alvo)) {
      falha(`ligação partida: ${bruto} (não existe ${alvo})`);
    } else if (alvo.endsWith('.html')) {
      const id = descodificarUri(u.hash.slice(1));
      if (!semAlvo(id) && !idsDoFicheiro(alvo).has(id)) falha(`âncora inexistente em ${alvo}: ${bruto}`);
    }
  }
}

// ---------------------------------------------------------------------------------------
// Verificação do conjunto

for (const f of ficheirosIndexaveis) {
  if (f !== 'index.html' && !ligadas.has(f)) erros.push(`${f}: nenhuma página indexável tem uma ligação para esta`);
}

if (!existe('sitemap-0.xml')) {
  erros.push('sitemap-0.xml: não existe');
} else {
  const sitemap = lerFicheiro('sitemap-0.xml');
  const listados = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => descodificar(m[1].trim())));
  for (const u of indexaveis) if (!listados.has(u)) erros.push(`sitemap-0.xml: falta ${u}`);
  for (const u of listados) if (!indexaveis.has(u)) erros.push(`sitemap-0.xml: tem ${u}, que não é uma página indexável`);
  if (raiz.hostname !== PROVISORIO && sitemap.toLowerCase().includes(PROVISORIO)) {
    erros.push(`sitemap-0.xml: ainda menciona o endereço provisório ${PROVISORIO}`);
  }
}

// O robots.txt e a Search Console apontam para o sitemap-index.xml, que aponta para o sitemap-0.xml.
if (!existe('sitemap-index.xml')) {
  erros.push('sitemap-index.xml: não existe');
} else {
  const esperado = `<loc>${new URL('sitemap-0.xml', raiz).href}</loc>`;
  if (!lerFicheiro('sitemap-index.xml').includes(esperado)) erros.push(`sitemap-index.xml: falta ${esperado}`);
}

if (!existe('robots.txt')) {
  erros.push('robots.txt: não existe');
} else {
  const robots = lerFicheiro('robots.txt');
  const esperado = `Sitemap: ${new URL('sitemap-index.xml', raiz).href}`;
  if (!robots.split(/\r?\n/).some((l) => l.trim() === esperado)) erros.push(`robots.txt: falta a linha "${esperado}"`);
}

// ---------------------------------------------------------------------------------------

console.log(`verificar: ${paginas.size} páginas, ${erros.length} erro(s) · ${raiz.href}`);
for (const e of erros) console.log(` - ${e}`);
process.exit(erros.length ? 1 : 0);
