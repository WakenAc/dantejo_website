/**
 * Textos partilhados por todas as páginas: cabeçalho, rodapé e página 404.
 * Os textos de cada página estão em `paginas/`.
 *
 * Ligações: caminhos internos começam por "/" e passam por `resolveHref` (src/lib/paths.ts);
 * as externas são URLs completos.
 */

import { site } from './site';
import { typeset } from './texto';

export const comum = typeset({
  skip: 'Saltar para o conteúdo',
  homeLabel: 'Dantejo Prime — página inicial',
  menuLabel: 'Menu',
  navLabel: 'Menu principal',
  utility: {
    licence: `Mediação imobiliária · AMI ${site.ami}`,
    /** Para quem chega à procura de casa: leva ao site principal. */
    mainSiteText: 'Comprar ou vender casa',
    mainSiteLabel: 'Comprar ou vender casa em dantejo.com',
  },
  /** Percurso das páginas interiores: «Recrutamento › Nome da página». */
  percurso: { label: 'Caminho de navegação', recrutamento: 'Recrutamento' },
});

/** Morada da loja, pronta a mostrar. Os dados estruturados usam `site.address`, sem caracteres invisíveis. */
export const morada = typeset({
  rua: site.address.street,
  localidade: `${site.address.postalCode} ${site.address.locality}`,
  completa: `${site.address.street}, ${site.address.postalCode} ${site.address.locality}`,
});

export const footer = typeset({
  tagline: 'Imobiliária em Setúbal. Mediação, investimento e crédito habitação.',
  licence: `Mediação imobiliária · AMI ${site.ami}`,
  columns: {
    contacts: 'Contactos',
    company: 'Dantejo Prime',
    legal: 'Informação legal',
  },
  mapLabel: 'Ver no mapa',
  company: [
    { label: 'Trabalhar connosco', href: '/recrutamento/' },
    { label: 'Imóveis', href: site.links.imoveis },
    { label: 'Sobre nós', href: site.links.sobre },
    { label: 'Equipa', href: site.links.equipa },
    { label: 'Guia imobiliário', href: site.links.guia },
    { label: 'Mediador de crédito', href: site.links.credito },
  ],
  legal: [
    { label: 'Política de Privacidade', href: site.links.privacidade },
    { label: 'Termos e condições', href: site.links.termos },
    { label: 'Política de cookies', href: site.links.cookies },
    { label: 'Resolução alternativa de litígios', href: site.links.litigios },
    { label: 'Livro de reclamações', href: site.links.livroReclamacoes },
  ],
  socialLabel: 'Redes sociais',
  rights: 'Dantejo Prime. Todos os direitos reservados.',
  /** Identificação da empresa (Código das Sociedades Comerciais, art. 171.º). */
  legalLine: `${site.legal.name} · Sede: ${site.address.street}, ${site.address.postalCode} ${site.address.locality} · Capital social: ${site.legal.capital} · Matriculada na ${site.legal.registry} sob o número único de matrícula e de pessoa coletiva ${site.legal.nipc} · Licença AMI ${site.ami}, emitida pelo ${site.legal.amiIssuer}`,
});

export const notFound = typeset({
  title: 'Página não encontrada',
  text: 'O endereço que procuras não existe ou mudou de sítio.',
  ctas: [
    { label: 'Ir para a página inicial', href: '/' },
    { label: 'Ver a oferta de recrutamento', href: '/recrutamento/' },
  ],
});
