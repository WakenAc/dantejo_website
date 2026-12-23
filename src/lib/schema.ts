import { getImage } from 'astro:assets';
import { site } from '../data/site';
import { jobPosting as job } from '../data/paginas/recrutamento';
import { absoluteUrl } from './paths';

type Node = Record<string, unknown>;

/** Os identificadores partem sempre da raiz do site: a agência tem o mesmo @id em todas as páginas. */
export function siteIds(siteUrl: URL) {
  const home = absoluteUrl('/', siteUrl);
  return { home, agencia: `${home}#agencia`, website: `${home}#website` };
}

/** Fotografia para os dados estruturados (nunca as imagens de partilha, que têm texto). `src` já inclui o caminho base. */
export async function foto(src: ImageMetadata, siteUrl: URL): Promise<string> {
  const img = await getImage({ src, width: 1200, format: 'jpg' });
  return new URL(img.src, siteUrl).href;
}

const address = {
  '@type': 'PostalAddress',
  streetAddress: site.address.street,
  postalCode: site.address.postalCode,
  addressLocality: site.address.locality,
  addressRegion: site.address.region,
  addressCountry: site.address.country,
};

// Logótipo quadrado (512×512): o Google exige proporção entre 0,75 e 2,5 e pelo menos 112×112.
const logoUrl = (siteUrl: URL) => absoluteUrl('/favicon-512.png', siteUrl);

export function agencia(siteUrl: URL, image: string): Node {
  return {
    '@type': 'RealEstateAgent',
    '@id': siteIds(siteUrl).agencia,
    name: site.name,
    url: site.mainSite.url,
    logo: logoUrl(siteUrl),
    legalName: site.legal.name,
    vatID: site.legal.vatId,
    hasMap: site.address.mapsUrl,
    image,
    telephone: site.phone.e164,
    email: site.email,
    address,
    geo: { '@type': 'GeoCoordinates', latitude: site.address.geo.lat, longitude: site.address.geo.lng },
    areaServed: site.areaServed.map((name) => ({ '@type': 'City', name })),
    sameAs: site.social.map((s) => s.url),
    foundingDate: String(site.foundingYear),
    identifier: { '@type': 'PropertyValue', propertyID: 'AMI', value: site.ami },
  };
}

export function website(siteUrl: URL): Node {
  const ids = siteIds(siteUrl);
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: ids.home,
    name: site.name,
    inLanguage: site.lang,
    publisher: { '@id': ids.agencia },
  };
}

export function webPage(
  siteUrl: URL,
  page: { url: string; name: string; description: string; image?: string; percurso?: boolean },
): Node {
  const ids = siteIds(siteUrl);
  return {
    '@type': 'WebPage',
    '@id': `${page.url}#webpage`,
    url: page.url,
    name: page.name,
    description: page.description,
    inLanguage: site.lang,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.agencia },
    ...(page.image && { primaryImageOfPage: { '@type': 'ImageObject', url: page.image } }),
    ...(page.percurso && { breadcrumb: { '@id': `${page.url}#percurso` } }),
  };
}

/** Tira os espaços inseparáveis e os separadores invisíveis, que só servem o ecrã. */
const limpo = (s: string) => s.replace(/\u2060/g, '').replace(/\u00a0/g, ' ');

export function percurso(pageUrl: string, passos: { name: string; url: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#percurso`,
    itemListElement: passos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: limpo(p.name), item: p.url })),
  };
}

/** A mesma fotografia, cortada ao centro nas três proporções que o Google pede para artigos (16:9, 4:3 e 1:1). */
export async function fotosArtigo(src: ImageMetadata, siteUrl: URL): Promise<string[]> {
  return Promise.all(
    [675, 900, 1200].map(async (height) => {
      const img = await getImage({ src, width: 1200, height, fit: 'cover', format: 'jpg' });
      return new URL(img.src, siteUrl).href;
    }),
  );
}

export function artigo(
  siteUrl: URL,
  a: {
    url: string;
    titulo: string;
    descricao: string;
    imagens: string[];
    publicado: string;
    revisto?: string;
    autor: { id: string; nome: string; cargo: string };
    fontes: { texto: string; url: string }[];
  },
): Node {
  const ids = siteIds(siteUrl);
  return {
    '@type': 'Article',
    '@id': `${a.url}#artigo`,
    headline: limpo(a.titulo),
    description: limpo(a.descricao),
    image: a.imagens,
    datePublished: a.publicado,
    dateModified: a.revisto ?? a.publicado,
    inLanguage: site.lang,
    mainEntityOfPage: { '@id': `${a.url}#webpage` },
    author: {
      '@type': 'Person',
      '@id': `${ids.home}#${a.autor.id}`,
      name: limpo(a.autor.nome),
      jobTitle: limpo(a.autor.cargo),
      worksFor: { '@id': ids.agencia },
    },
    publisher: { '@id': ids.agencia },
    citation: a.fontes.map((f) => ({ '@type': 'CreativeWork', name: limpo(f.texto), url: f.url })),
  };
}

export function jobPosting(siteUrl: URL, pageUrl: string): Node {
  return {
    '@type': 'JobPosting',
    '@id': `${pageUrl}#oferta`,
    title: job.title,
    // Sem o separador invisível (U+2060) que `typeset` põe nos códigos postais e em «Guiné-Bissau»: só serve o ecrã.
    description: (job.descriptionHtml + (site.form.endpoint ? job.applyHtml.form : job.applyHtml.direct)).replace(/\u2060/g, ''),
    datePosted: site.seo.jobPostedOn,
    employmentType: job.employmentType,
    industry: job.industry,
    incentiveCompensation: job.incentiveCompensation,
    experienceRequirements: job.experienceRequirements,
    directApply: Boolean(site.form.endpoint),
    url: pageUrl,
    hiringOrganization: { '@type': 'Organization', name: site.name, sameAs: site.mainSite.url, logo: logoUrl(siteUrl) },
    jobLocation: { '@type': 'Place', address },
    identifier: { '@type': 'PropertyValue', name: site.name, value: 'consultor-imobiliario-setubal' },
  };
}

export function toJson(nodes: Node[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
