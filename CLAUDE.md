# Dantejo Prime · site de recrutamento

Site estático (Astro 7) da Dantejo Prime, em Setúbal: uma página inicial curta da marca (`/`) e a página que recruta consultores imobiliários experientes (`/recrutamento/`). Prioridades, por ordem: SEO, conversão no formulário, design.

## Regras

- **Texto.** Todo o texto visível vive em `src/data/`: `paginas/<página>.ts` (textos de cada página, com o seu `seo` e o seu `menu`), `comum.ts` (cabeçalho, rodapé, 404) e `site.ts` (marca, contactos, ligações, dados legais, endpoint do formulário). As ferramentas partilhadas (`g`, `k`, `lista`, `typeset`) estão em `texto.ts`. Os componentes não escrevem texto.
- **Só factos com fonte.** As fontes são a apresentação de recrutamento da agência e dantejo.com. Sem testemunhos, números ou promessas inventados. A entrada no escalão dos 70% é sempre apresentada como possibilidade "consoante a experiência demonstrada, decidida caso a caso pela direção" — nunca como garantia.
- **Caminho base.** O site corre hoje em `/dantejo_website/` no GitHub Pages e, depois da mudança, na raiz de www.dantejo.pt. Nunca escrever URLs absolutos à raiz: usar `url()` de `src/lib/paths.ts`. Nos ficheiros de textos, as ligações internas escrevem-se com o caminho completo (`'/recrutamento/#faq'`) e os componentes passam-nas por `resolveHref()`, que as torna âncoras locais na própria página. Âncoras dentro da secção (`#faq`) e imagens importadas de `src/assets` não precisam.
- **Espaços.** O Astro 7 remove os espaços entre elementos (`compressHTML: 'jsx'`). Entre dois elementos inline, usar `{' '}` ou pôr o espaço dentro do texto.
- **Design.** Tokens e primitivas em `src/styles/global.css`; estilos de cada secção no `<style>` do componente. Cantos retos, sem sombras, sem gradientes, sem ícones decorativos. O pêssego é preenchimento e destaque sobre escuro; nunca texto sobre fundo claro. `--ghost` só em texto grande (≥ 24px).
- **Estrutura.** Um único `<h1>` por página (hero); cada secção é `<section id aria-labelledby>` com um `<h2>`; itens em `<h3>`. O conteúdo está todo no HTML; o JavaScript só acrescenta comportamento. Secções da página inicial em `src/components/inicio/`, do recrutamento em `src/components/sections/`.
- **Dados estruturados.** Construídos em `src/lib/schema.ts`. Os `@id` partem sempre da raiz do site (`<raiz>#agencia`, `<raiz>#website`), para a agência ter um só identificador. O WebSite («Dantejo Prime») só está na raiz; a oferta de emprego (JobPosting) só em `/recrutamento/`. Sem FAQPage (a Google deixou de o mostrar em maio de 2026). Imagens dos dados estruturados: fotografias reais, nunca as imagens de partilha com texto.
- **Formulário.** Os atributos `name` dos campos são um contrato com `google-apps-script/Code.gs`. Mudar um implica mudar o outro e republicar o script.
- **Simulador.** As fórmulas e os pressupostos de `src/lib/simulador.ts` reproduzem a calculadora da própria Dantejo ("Quanto ganha um consultor imobiliário na Dantejo?"). O cliente pediu que o simulador passe a seguir as regras do plano descritas abaixo. Fora disso, não alterar sem indicação do cliente; se um pressuposto mudar, mudar também as frases de `simulador.assumptions` em `src/data/paginas/recrutamento.ts`. O resultado é sempre apresentado como simulação indicativa, nunca como garantia de rendimento.
- **Factos confirmados pelo cliente.** Os 150 €/mês são só para consultores em exclusividade e em formação. Os 3% a 6% são a comissão cobrada ao cliente, que o consultor pode ajustar (o habitual no mercado são 5%). Não há mensalidade nem taxa de entrada. Escalões por faturação do trimestre: 50% até 15 000 €, 70% de 15 000 € a 40 000 €, 100% acima de 40 000 €; ao passar um limite, a percentagem nova aplica-se só à faturação acima dele (a partir dos 70%, 45 000 € dão 40 000 × 70% + 5 000 × 100% = 33 000 €). No início de cada trimestre a faturação volta a zero; quem fecha o trimestre nos 100% começa o seguinte nos 100% (o que acontece a quem fecha nos 70% ou nos 50% ainda não está confirmado: não escrever nada sobre isso). Com 26 000 € de contribuição anual para a agência, o consultor fica a 100% até completar o ano, contado a partir da data de entrada (não do ano civil), com taxa de 600 € por venda, compra ou trespasse e 200 € por arrendamento. A loja da Av. da República da Guiné-Bissau, 13C, 2900-590 Setúbal já está aberta. Escrever «estudos de mercado Casafari», não «avaliações».
- **Dados da empresa.** Firma, NIPC, capital, conservatória e emissor da AMI estão em `site.legal` (o número AMI em `site.ami`) e aparecem no rodapé. O código de acesso à certidão permanente nunca entra no site nem no repositório (que é público), tal como contactos e nomes da equipa que não sejam do gerente.

## Comandos

- `npm run dev` → http://localhost:4321/dantejo_website/
- `npm run build` → `dist/`
- `npm run preview` → serve `dist/`

## Publicação

Push para `main` → GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages. O endereço vem do GitHub Pages: o `deploy.yml` lê-o com `actions/configure-pages` e passa-o em `SITE_URL` e `BASE_PATH`; sem eles (em casa), `astro.config.mjs` usa o endereço provisório. O `npm run build` corre `scripts/verificar.mjs` a seguir ao Astro e, se houver erros, a publicação pára. Para mudar de domínio, ver README.
