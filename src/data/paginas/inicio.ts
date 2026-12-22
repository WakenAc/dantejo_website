/**
 * Textos da página inicial (/): quem é a Dantejo Prime e por onde seguir.
 *
 * Fontes: dantejo.com e a apresentação de recrutamento. Por agora tem duas entradas:
 * o recrutamento (/recrutamento/) e o dantejo.com para quem procura casa. Quando houver
 * /vender/ e /comprar/, entram aqui.
 */

import { site } from '../site';
import { g, k, typeset } from '../texto';

/**
 * Título e descrição para o Google e para as redes sociais.
 * Sem `typeset`: estes textos não precisam de espaços inseparáveis.
 */
export const seo = {
  title: 'Dantejo Prime | Imobiliária em Setúbal',
  description:
    'A Dantejo Prime é uma imobiliária em Setúbal: compra, venda e arrendamento de imóveis na Margem Sul, com loja no centro da cidade. Recrutamos consultores.',
  ogTitle: 'Dantejo Prime | Imobiliária em Setúbal',
  ogDescription:
    'Compra, venda e arrendamento de imóveis em Setúbal e na Margem Sul, com loja no centro da cidade. Estamos a recrutar consultores imobiliários.',
  /** Imagem de partilha (1200×630), em `public/`. */
  ogImage: '/og-dantejo-prime.jpg',
  ogImageAlt: 'Sala da loja Dantejo Prime, em Setúbal, com o logótipo da agência na parede',
};

/** Menu do cabeçalho. Também é o da página 404. */
export const menu = typeset({
  items: [
    { label: 'Quem somos', href: '/#quem-somos' },
    { label: 'Contactos', href: '/#contactos' },
  ],
  cta: { label: 'Trabalhar connosco', href: '/recrutamento/' },
});

export const hero = typeset({
  eyebrow: 'Setúbal e Margem Sul',
  title: [g('Dantejo Prime,'), k(' imobiliária em Setúbal.')],
  lead: 'Mediamos a compra, a venda e o arrendamento de imóveis em Setúbal e na Margem Sul, a partir da nossa loja no centro da cidade. Estamos agora a formar a nossa equipa comercial.',
  ctaPrimary: { label: 'Trabalhar connosco', href: '/recrutamento/' },
  ctaSecondary: { label: 'Ver imóveis em dantejo.com', href: site.links.imoveis },
  imageAlt:
    'Receção da loja Dantejo Prime, em Setúbal, com as palavras «Visão em valor» na parede, um sofá e uma mesa de centro em madeira',
});

export const entradas = typeset({
  id: 'entradas',
  eyebrow: 'Como te podemos ajudar',
  title: [g('Procuras casa'), k(' ou queres trabalhar connosco?')],
  items: [
    {
      title: 'Trabalhar connosco',
      text: 'Recrutamos consultores imobiliários com experiência para a loja de Setúbal: comissão até 100% por escalões trimestrais, sem mensalidade nem taxa de entrada.',
      link: { label: 'Ver a oferta de recrutamento', href: '/recrutamento/' },
    },
    {
      title: 'Comprar, vender ou arrendar',
      text: 'Os imóveis em carteira estão em dantejo.com. Para vender ou arrendar o teu imóvel, liga-nos, escreve-nos ou passa pela loja.',
      link: { label: 'Ver os imóveis em dantejo.com', href: site.links.imoveis },
    },
  ],
});

export const quemSomos = typeset({
  id: 'quem-somos',
  eyebrow: 'Quem somos',
  title: [g('Transformar visão'), k(' em valor.')],
  paragraphs: [
    'Nascemos em 2021, com raízes na Margem Sul e no Alentejo, focados no investimento imobiliário. Começámos como investidores e passámos depois a mediar imóveis de clientes.',
    'Estamos em fase de expansão e a reforçar a mediação.',
    'A nossa missão é capacitar as pessoas para alcançarem os seus objetivos, com soluções imobiliárias de valor e um excelente serviço ao cliente.',
  ],
  links: [
    { label: 'Conhecer a equipa', href: site.links.equipa },
    { label: 'Saber mais sobre a Dantejo Prime', href: site.links.sobre },
  ],
});

export const contactos = typeset({
  id: 'contactos',
  eyebrow: 'Contactos',
  title: [g('Fala connosco'), k(' ou passa pela loja.')],
  labels: { loja: 'Loja', telefone: 'Telefone', email: 'Email' },
  mapLabel: 'Ver no mapa',
});
