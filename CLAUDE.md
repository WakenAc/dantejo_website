# Dantejo Prime · landing page de recrutamento

Página estática (Astro 7) para recrutar consultores imobiliários experientes para a Dantejo Prime, em Setúbal. Prioridades, por ordem: SEO, conversão no formulário, design.

## Regras

- **Texto.** Todo o texto visível vive em `src/data/content.ts` (copy) e `src/data/site.ts` (marca, contactos, links, SEO, endpoint do formulário). Os componentes não escrevem texto.
- **Só factos com fonte.** As fontes são a apresentação de recrutamento da agência e dantejo.com. Sem testemunhos, números ou promessas inventados. A entrada no escalão dos 70% é sempre apresentada como possibilidade "consoante a experiência demonstrada, decidida caso a caso pela direção" — nunca como garantia.
- **Caminho base.** O site corre em `/dantejo_website/` no GitHub Pages. Nunca escrever URLs absolutos à raiz: usar `url()` de `src/lib/paths.ts`. Âncoras (`#faq`) e imagens importadas de `src/assets` não precisam.
- **Espaços.** O Astro 7 remove os espaços entre elementos (`compressHTML: 'jsx'`). Entre dois elementos inline, usar `{' '}` ou pôr o espaço dentro do texto.
- **Design.** Tokens e primitivas em `src/styles/global.css`; estilos de cada secção no `<style>` do componente. Cantos retos, sem sombras, sem gradientes, sem ícones decorativos. O pêssego é preenchimento e destaque sobre escuro; nunca texto sobre fundo claro. `--ghost` só em texto grande (≥ 24px).
- **Estrutura.** Um único `<h1>` (hero); cada secção é `<section id aria-labelledby>` com um `<h2>`; itens em `<h3>`. O conteúdo está todo no HTML; o JavaScript só acrescenta comportamento.
- **Formulário.** Os atributos `name` dos campos são um contrato com `google-apps-script/Code.gs`. Mudar um implica mudar o outro e republicar o script.
- **Simulador.** As fórmulas e os pressupostos de `src/lib/simulador.ts` reproduzem a calculadora da própria Dantejo ("Quanto ganha um consultor imobiliário na Dantejo?"). Não alterar sem indicação do cliente; se um pressuposto mudar, mudar também as frases de `simulador.assumptions` em `content.ts`. O resultado é sempre apresentado como simulação indicativa, nunca como garantia de rendimento.
- **Factos confirmados pelo cliente.** Os 150 €/mês são só para consultores em exclusividade e em formação. Os 3% a 6% são a comissão cobrada ao cliente, que o consultor pode ajustar (o habitual no mercado são 5%). No início de cada trimestre a faturação volta a zero e o consultor começa um escalão abaixo daquele em que terminou. A loja da Av. da República da Guiné-Bissau, 13C já está aberta.

## Comandos

- `npm run dev` → http://localhost:4321/dantejo_website/
- `npm run build` → `dist/`
- `npm run preview` → serve `dist/`

## Publicação

Push para `main` → GitHub Actions (`.github/workflows/deploy.yml`) → GitHub Pages. Domínio e caminho base definem-se em `astro.config.mjs` (`SITE_URL`, `BASE_PATH`); ver README.
