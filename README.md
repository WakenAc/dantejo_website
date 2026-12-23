# Dantejo Prime · Site

## O que é

Site estático, em português de Portugal, da Dantejo Prime, imobiliária em Setúbal. Tem uma página inicial curta (`/`) e a página que recruta consultores imobiliários com experiência (`/recrutamento/`), e está preparado para páginas interiores e guias em `/recrutamento/<nome>/`. É feito com Astro e publicado no GitHub Pages; os pedidos do formulário de candidatura seguem para uma folha Google Sheets.

## Desenvolvimento local

Requisitos: Node.js 22.23.4 ou superior.

```sh
npm install        # instala as dependências (só à primeira vez)
npm run dev        # servidor local em http://localhost:4321/dantejo_website/
npm run build      # gera o site final na pasta dist/
npm run preview    # serve a pasta dist/ para uma última verificação
node scripts/verificar.mjs [pasta]   # verifica uma build já feita (por omissão, dist/)
```

O `npm run build` já corre `scripts/verificar.mjs` a seguir ao Astro: confirma que cada página tem um só `<h1>`, título e descrição únicos, canonical e og:image certos, âncoras e ligações internas válidas, imagens, ícones e fontes presentes na build, dados estruturados (JSON-LD) válidos e com a agência sempre com o mesmo identificador, e sitemap e robots.txt coerentes. Nas páginas interiores confirma também o percurso e o formulário; nos guias, o autor, as datas e que nada do modelo ficou por preencher. Se encontrar erros, a build falha. O resultado começa pela linha `verificar: N páginas, M erro(s) · <endereço>`, que mostra também o endereço para que a build foi feita, e por baixo vem um erro por linha.

Enquanto não houver nenhum guia publicado, o Astro avisa que não encontrou ficheiros em `src/content/guias` e que a coleção está vazia. É normal.

## Onde editar

| O quê | Onde |
|---|---|
| Textos de cada página (títulos, parágrafos, perguntas frequentes, mensagens do formulário, título e descrição para o Google) | `src/data/paginas/inicio.ts` (página inicial) e `src/data/paginas/recrutamento.ts` (recrutamento) |
| Guias (`/recrutamento/<nome>/`) | um ficheiro Markdown por guia em `src/content/guias/` (ver "Páginas interiores e guias"); os rótulos fixos estão em `src/data/paginas/guias.ts` e quem assina em `src/data/autores.ts` |
| Cabeçalho, rodapé e página 404 | `src/data/comum.ts` |
| Contactos, ligações, dados legais da empresa, endereço do formulário | `src/data/site.ts` |
| Pressupostos do simulador de ganhos (split, comissão média, taxas de conversão) | `src/lib/simulador.ts`; as frases que os descrevem estão em `simulador.assumptions`, em `src/data/paginas/recrutamento.ts`, e têm de ser alteradas em conjunto |
| Cores e tipografia | `src/styles/global.css` (variáveis no topo do ficheiro) |
| Estrutura e estilo de cada secção | um componente por secção: `src/components/inicio/` (página inicial), `src/components/sections/` (recrutamento) e `src/components/guias/` (guias); o que as páginas interiores têm em comum está em `src/layouts/Pagina.astro` |
| Dados estruturados (JSON-LD) | `src/lib/schema.ts` |
| Endereço do site e caminho base | No GitHub, em **Settings → Pages** (a publicação lê-o daí; ver "Mudar para domínio próprio"). Em `astro.config.mjs` fica só o endereço provisório, usado em `npm run dev` e `npm run build` em casa |

## Páginas interiores e guias

As páginas em `/recrutamento/<nome>/` usam todas `src/layouts/Pagina.astro`: o percurso no topo ("Recrutamento › Nome"), o título, o conteúdo e, no fim, o formulário de candidatura, para onde levam os botões "Marcar conversa". Há dois tipos: os guias, escritos em Markdown, e as outras páginas, feitas com componentes.

### Publicar um guia

O repositório é público: um guia só entra aqui depois de aprovado por quem o assina.

1. Copiar `src/content/guias/_modelo.md` para a mesma pasta, com outro nome. O nome do ficheiro é o endereço da página (`mudar-de-imobiliaria.md` fica em `/recrutamento/mudar-de-imobiliaria/`): minúsculas sem acentos, números e hífenes. Depois de publicado, não o mudar.
2. Preencher o cabeçalho e o texto. Os comentários do modelo explicam cada campo; o corpo mostra como se escrevem as ligações, as tabelas e as caixas de destaque. O índice, as fontes no fim da página, a assinatura e os dados estruturados são gerados a partir daí.
3. Quem assina tem de estar em `src/data/autores.ts`. Para mostrar a fotografia, pô-la em `src/assets/` (quadrada, com 216 px de lado ou mais), importá-la nesse ficheiro e juntá-la ao autor, no campo `retrato`.
4. Se o guia tiver um ficheiro para descarregar, pô-lo em `public/ficheiros/` e ligá-lo no texto só com o caminho: `/ficheiros/nome.xlsx`.
5. Correr `npm run build`. Um campo em falta ou mal escrito pára a build e a mensagem diz qual é.

O guia entra sozinho na secção "Guias" de `/recrutamento/`, antes das perguntas frequentes, e no sitemap. Sem guias, a secção não aparece.

Depois de uma revisão a sério do texto e das fontes, acrescentar `revisto:` com a data e atualizar `fontes.consultadas`. As datas só mudam quando o conteúdo muda: aparecem na página e nos dados estruturados.

### Acrescentar outra página interior

1. Pôr os textos em `src/data/paginas/<nome>.ts`, com o seu `seo` (`title`, `description`, `ogImage` e `ogImageAlt`), como em `inicio.ts`.
2. Criar `src/pages/recrutamento/<nome>.astro` com `<Pagina seo={…} nome="…" cabecalho={…}>` e as secções lá dentro. O `nome` é o que aparece no percurso; o `cabecalho` leva `eyebrow`, `title` e `lead`, escritos como no `hero` de `recrutamento.ts`.
3. Ligar a página a partir de outra (menu, texto ou botão; no menu não cabem mais de cinco entradas). O verificador não deixa publicar uma página para onde nenhuma outra aponta.

## Publicar no GitHub Pages

1. No repositório, abrir **Settings → Pages**.
2. Em **Source**, escolher **GitHub Actions**.
3. Cada `push` para o ramo `main` executa `.github/workflows/deploy.yml`, que constrói e publica o site. O progresso vê-se no separador **Actions**.
4. O endereço do site não está escrito no código: o passo `actions/configure-pages` pergunta-o ao GitHub Pages e passa-o ao Astro (`SITE_URL` e `BASE_PATH`). Enquanto não houver domínio próprio, o site fica em `https://wakenac.github.io/dantejo_website/` e a página de recrutamento em `https://wakenac.github.io/dantejo_website/recrutamento/`.
5. O `npm run build` corre `scripts/verificar.mjs` depois do Astro. Se a verificação falhar, a build falha e **o deploy não avança**: o site publicado continua na versão anterior. O erro vê-se em **Actions →** a execução em causa **→** job **build** (a linha `verificar: N páginas, M erro(s) · <endereço>` e, por baixo, um erro por linha).

### Mudar para domínio próprio (www.dantejo.pt)

Não é preciso mexer no código: a build vai buscar o novo endereço ao GitHub Pages. A ordem dos passos conta: o site atual continua no ar até ao passo 3 e só fica uns minutos sem imagens, entre o passo 3 e o fim do passo 4.

Antes de começar, se o Vigia estiver instalado, executar `vigiaDesinstalar` (ver "Vigia do site"). A partir do passo 3, o endereço provisório passa a reencaminhar para `www.dantejo.pt` e, até ao passo 6, o Vigia estaria a verificar um endereço que já não é o do site.

1. **Verificar o domínio (antes de tudo).** No GitHub, clicar na fotografia de perfil (canto superior direito) → **Settings** → **Pages**. São as definições da conta, não as do repositório: é aí que está **Add a domain**. Escrever `dantejo.pt` (o domínio principal, que cobre também o `www`), criar na Amen o registo `TXT` indicado e, quando estiver visível, clicar em **Verify**. Só passar ao passo seguinte com o domínio verificado. Não apagar esse `TXT` depois: sem ele, o domínio deixa de estar verificado e outra conta GitHub pode associá-lo a outro site.
2. **DNS na Amen.** Hoje o domínio mostra a página de espera da Amen: um registo `A` do domínio principal para `81.88.57.70` e, no `www`, um `CNAME` para `onstatic-pt.setupdns.net`. Esses dois saem:
   - no domínio principal (`dantejo.pt`, nome `@` ou em branco), apagar o `A` para `81.88.57.70` e criar quatro registos `A` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) e quatro `AAAA` (`2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`);
   - no `www`, alterar o `CNAME` que já existe para `wakenac.github.io` (não criar um segundo).

   Não mexer em mais nenhum registo: o `MX`, o `TXT` do SPF, o `_dmarc` e os `CNAME` `mail`, `webmail` e `smtp` são os do email, e o `TXT` `_github-pages-challenge-…` é o da verificação. O `CNAME` `ftp` aponta para o domínio principal e passa também a dar no GitHub; com o domínio verificado, ninguém o pode usar, e se não servir para nada pode ser apagado.

   Só avançar quando `http://www.dantejo.pt` mostrar a página "Site not found · GitHub Pages" em vez da da Amen (os registos antigos podem durar 15 minutos), ou quando `nslookup www.dantejo.pt` mostrar `wakenac.github.io`.
3. **Domínio no repositório.** No repositório, **Settings → Pages → Custom domain**: escrever `www.dantejo.pt` e **Save**. A partir daqui, os endereços `wakenac.github.io/dantejo_website/…` redirecionam para os mesmos caminhos em `www.dantejo.pt`.
4. **Nova publicação, logo a seguir.** Em **Actions → "Deploy to GitHub Pages" → Run workflow**. A build lê o domínio novo e gera o site para `https://www.dantejo.pt/` (canonical, sitemap, robots.txt, dados estruturados); no registo da execução, a linha `verificar:` mostra esse endereço. Até esta publicação acabar (1 a 3 minutos), o domínio mostra a versão anterior, sem imagens nem ligações certas. No fim, abrir `http://www.dantejo.pt/recrutamento/` e recarregar com Ctrl+F5 (as páginas ficam até 10 minutos em cache): as fotografias têm de aparecer e o menu tem de levar às outras páginas; se não, correr o workflow outra vez.
5. **HTTPS.** Quando o certificado estiver emitido (normalmente em menos de uma hora; o GitHub admite até 24 horas), ativar **Enforce HTTPS** em **Settings → Pages**. Se ao fim de umas horas a opção continuar indisponível, clicar em **Remove** no Custom domain, voltar a escrever `www.dantejo.pt` e **Save**: o pedido do certificado recomeça. Só divulgar o endereço novo depois disto.
6. **Apps Script e Vigia.** No editor do Apps Script, ver se a linha `ALLOWED_ORIGINS`, no topo do `Code.gs`, já inclui `'https://www.dantejo.pt/'`. Se não incluir, substituir só essa linha pela do `Code.gs` do repositório (colar o ficheiro inteiro apagaria o `NOTIFY_EMAIL`) e publicar uma nova versão (**Implementar → Gerir implementações**, clicar no lápis, em **Versão** escolher **Nova versão** e **Implementar**): o script em produção só muda com uma versão nova. Sem isto, a página de confirmação que aparece a quem envia o formulário sem JavaScript fica sem a ligação "Voltar à página". Se o Vigia estava instalado, mudar `VIGIA_SITE` para `'https://www.dantejo.pt/'` e executar `vigiaInstalar`.

Depois disto, refazer os passos de "SEO depois de publicar" para o novo endereço.

**Para voltar atrás.** Em **Settings → Pages → Custom domain**, clicar em **Remove** e, logo a seguir, **Actions → "Deploy to GitHub Pages" → Run workflow**: sem domínio próprio, a build volta a ser feita para `https://wakenac.github.io/dantejo_website/`. Sem esta nova publicação, o endereço provisório fica com a versão do domínio, sem imagens e com as ligações partidas. O DNS pode ficar como está enquanto o domínio estiver verificado (passo 1); se não estiver, apagar na Amen os registos que apontam para o GitHub. Quem já foi redirecionado pode continuar a ir parar a `www.dantejo.pt` até limpar a cache do navegador. Se o Vigia estava instalado, no editor do Apps Script confirmar que `VIGIA_SITE` é `'https://wakenac.github.io/dantejo_website/'` (repor, se já tiver sido mudado no passo 6) e executar `vigiaInstalar`. Sem isto, o site fica sem vigia ou, se o passo 6 já tiver sido feito, o Vigia continua a verificar `www.dantejo.pt` e envia um aviso de site em baixo que não acaba.

## Ligar o formulário ao Google Sheets

Cada pedido do formulário passa a ser uma linha numa folha de cálculo. Faz-se uma vez.

1. Iniciar sessão na conta Google **da empresa** (a folha e os dados ficam nessa conta) e criar uma nova folha de cálculo em [sheets.new](https://sheets.new). Dar-lhe um nome, por exemplo "Candidaturas Dantejo".
2. Na folha, abrir **Extensões → Apps Script** (Extensions → Apps Script).
3. No editor, apagar todo o código que lá estiver e colar o conteúdo de `google-apps-script/Code.gs`.
4. Opcional: para receber um email por cada candidatura, preencher `NOTIFY_EMAIL` no topo do código, entre as aspas (por exemplo `'geral@dantejo.com'`).
5. Guardar com o ícone da disquete (ou `Ctrl+S`).
6. Na barra superior, escolher a função `setup` na lista ao lado de **Executar** (Run) e clicar em **Executar**. Isto cria a folha "Candidaturas" com os cabeçalhos.
7. Aceitar as autorizações pedidas: **Rever autorizações** (Review permissions), escolher a conta da empresa. Vai aparecer o aviso "A Google não validou esta app" (Google hasn't verified this app). É normal num script que é nosso: clicar em **Avançadas** (Advanced) e depois em **Aceder a … (não seguro)** (Go to … (unsafe)), e por fim em **Permitir** (Allow).
8. Clicar em **Implementar → Nova implementação** (Deploy → New deployment). Na roda dentada ao lado de "Selecionar tipo" (Select type), escolher **App da Web** (Web app) e preencher:
   - **Executar como** (Execute as): **Eu** (Me);
   - **Quem tem acesso** (Who has access): **Qualquer pessoa** (Anyone).
9. Clicar em **Implementar** (Deploy) e copiar o **URL da app da Web** (Web app URL), que termina em `/exec`.
10. Em `src/data/site.ts`, colar esse URL em `form.endpoint`:

    ```ts
    form: {
      endpoint: 'https://script.google.com/macros/s/…/exec',
    },
    ```

11. Fazer commit e push para `main`. Passados uns minutos o formulário publicado já envia para a folha.

### Como testar

1. Abrir o URL `/exec` num navegador: deve aparecer `{"ok":true,"service":"dantejo-candidaturas"}`.
2. Na página publicada, preencher e enviar o formulário (esperar uns segundos antes de enviar: envios instantâneos são tratados como robôs e ignorados em silêncio).
3. Confirmar que surgiu uma nova linha na folha "Candidaturas".

Para voltar a testar com os mesmos dados, esperar 60 segundos (o script ignora envios repetidos com o mesmo email e o mesmo telemóvel nesse intervalo).

**Implementação que não está aberta a "Qualquer pessoa".** Em algumas contas Google Workspace, um administrador bloqueia esta opção. Reconhece-se assim: ao abrir o URL `/exec` num separador anónimo, em vez do `{"ok":true,…}` aparece uma página de início de sessão da Google, e o formulário publicado mostra a mensagem de erro de envio. Nesse caso, pedir ao administrador que permita a partilha externa de scripts, ou criar a folha e o script numa conta sem essa restrição.

**Limites.** O script aceita no máximo 60 pedidos por hora, para que um ataque não encha a folha. Se algum dia aparecer spam, é possível acrescentar um CAPTCHA (Cloudflare Turnstile ou reCAPTCHA) ao formulário.

### A folha "Rejeitadas"

Alguns envios recebem resposta de sucesso mas não vão para a folha "Candidaturas": os que preenchem o campo escondido anti-robô (`honeypot`), os que chegam depressa demais (`rápido`) e os repetidos com o mesmo email e telemóvel em menos de 60 segundos (`duplicado`). Os pedidos acima do limite horário (`limite`) recebem uma resposta de erro, mas também ficam registados aqui. Para que um falso positivo não faça perder uma candidatura sem deixar rasto, o script regista-os numa segunda folha, "Rejeitadas", com a data, o motivo, o nome, o telemóvel, o email e a mensagem. A folha é criada sozinha quando for preciso. Vale a pena espreitá-la de vez em quando: se aparecer lá uma pessoa verdadeira, basta contactá-la. O registo pára quando a folha tem 2000 linhas de dados (sem contar o cabeçalho); para o retomar, apagar as linhas antigas.

### Alterar o script mais tarde

Depois de editar o código: **Implementar → Gerir implementações** (Deploy → Manage deployments), clicar no lápis, em **Versão** escolher **Nova versão** (New version) e **Implementar**. O URL mantém-se, por isso não é preciso mexer no site. Se em vez disso se criar uma "Nova implementação", o URL muda e tem de ser atualizado em `site.ts`.

### Colunas da folha

| Coluna | Conteúdo |
|---|---|
| Data | Data e hora do pedido |
| Nome, Telemóvel, Email | Dados de contacto |
| Experiência | Anos de experiência em mediação imobiliária |
| Agência atual, Zona | Opcionais |
| Faturação 12 meses | Opcional |
| Mensagem | Opcional |
| Consentimento | "Sim" quando aceitou a política de privacidade |
| Origem | Página de onde veio o pedido |
| UTM source, UTM medium, UTM campaign | Campanha, quando o link tinha esses parâmetros |
| Referrer | Site que enviou o visitante |
| Estado | Lista: Novo, Contactado, Reunião marcada, Integrado, Sem interesse. Atualizar à mão |
| Notas | Livre, para uso interno |

### Aviso por email

Se `NOTIFY_EMAIL` estiver preenchido, o script envia um email curto, com os dados principais, por cada candidatura nova. Se o email falhar, a candidatura fica na folha na mesma. Ao alterar este campo, é preciso publicar uma nova versão (ver acima).

### Proteção de dados

A folha contém dados pessoais. Partilhá-la apenas com quem precisa de a consultar, não a tornar pública e apagar candidaturas antigas quando já não forem necessárias, ou a pedido de quem as enviou (o formulário promete isso por email).

## Vigia do site

O `google-apps-script/Vigia.gs` abre a página inicial e a de recrutamento a cada 15 minutos. Se alguma deixar de responder (estado diferente de 200, ou sem o texto "Dantejo Prime") em 2 verificações seguidas, envia um email a avisar que o site está em baixo; quando volta a responder, envia outro. Não envia nada nas verificações normais. É gratuito e corre na conta Google da empresa.

### Como instalar

1. Com a conta Google da empresa, abrir o projeto Apps Script da folha de candidaturas (**Extensões → Apps Script**, Extensions → Apps Script). O acionador fica dessa conta e os avisos saem dela.
2. Ao lado de **Ficheiros** (Files), clicar em **+ → Script** e chamar-lhe `Vigia`.
3. Apagar o conteúdo e colar o de `google-apps-script/Vigia.gs`.
4. Preencher `VIGIA_EMAIL` com o email que deve receber os avisos. Confirmar que `VIGIA_SITE` tem o endereço atual do site (com `/` no fim).
5. Guardar, escolher `vigiaInstalar` na lista ao lado de **Executar** (Run) e clicar em **Executar**.
6. Aceitar as autorizações, como no passo 7 de "Ligar o formulário ao Google Sheets". Se o ecrã mostrar uma caixa por permissão, marcar todas: sem a de ligar a serviços externos (Connect to an external service) o Vigia não consegue abrir o site, sem a de enviar email (Send email as you) não consegue avisar e sem a de correr sem estar presente (Allow this application to run when you are not present) o acionador não corre. Se faltar alguma, `vigiaInstalar` volta a pedi-la e pára.

A função apaga o acionador anterior, cria um novo de 15 em 15 minutos e faz logo uma primeira verificação. Não é preciso implementar nada como app da Web.

### Como confirmar que está a funcionar

- À esquerda no editor, em **Acionadores** (Triggers, o ícone do relógio), aparece `vigiaVerificar`, com base no tempo, de 15 em 15 minutos.
- Em **Execuções** (Executions) aparece uma linha por verificação. Ao abri-la, o registo diz "Tudo bem: todas as páginas responderam." ou quais as páginas com problema e porquê.
- Se o próprio Vigia falhar (por exemplo, por lhe faltar uma autorização), a Google envia à conta um email em inglês com o resumo das falhas.

### Como testar

1. No `Vigia.gs`, trocar temporariamente `VIGIA_PAGINAS` para `['nao-existe/']` e `VIGIA_FALHAS` para `1`.
2. Executar `vigiaVerificar`. Deve chegar o email "Site da Dantejo Prime em baixo".
3. Repor `['', 'recrutamento/']` e `2`, guardar e executar `vigiaVerificar` outra vez. Deve chegar o email "Site da Dantejo Prime voltou a responder".

### Como parar

Executar `vigiaDesinstalar` com a mesma conta que executou `vigiaInstalar`: outra conta não vê esse acionador e a função termina sem apagar nada. Para confirmar, em **Acionadores** (Triggers), `vigiaVerificar` já não deve aparecer. Para voltar a ligar, executar `vigiaInstalar`.

Na mudança para `www.dantejo.pt`, seguir "Mudar para domínio próprio": desinstalar antes de começar e, com o HTTPS já ativo, mudar `VIGIA_SITE` para `'https://www.dantejo.pt/'` e voltar a instalar. Se for preciso voltar atrás, ver "Para voltar atrás".

## SEO depois de publicar

- [ ] Adicionar o site no Google Search Console como propriedade de **prefixo do URL** e colar o código de verificação (só o valor de `content`) em `seo.googleSiteVerification`, em `src/data/site.ts`.
- [ ] Submeter `sitemap-index.xml` no Search Console (por exemplo `https://wakenac.github.io/dantejo_website/sitemap-index.xml`).
- [ ] Testar a página de recrutamento no Rich Results Test da Google e confirmar que o JobPosting é reconhecido, sem erros. A Google deixou de mostrar resultados enriquecidos de FAQ em maio de 2026; o site já não inclui esse markup, e as perguntas continuam visíveis na página.
- [ ] Ligar à página de recrutamento a partir de `dantejo.com/recrutamento` e do Perfil da Empresa na Google.
- [ ] Num endereço `github.io/<repositório>`, o `robots.txt` não fica na raiz do domínio, por isso os motores de busca ignoram-no. Só passa a valer quando o site estiver num domínio (ou subdomínio) próprio.
- [ ] Manter `seo.jobPostedOn`, em `src/data/site.ts`, com a data original da oferta. O recrutamento é permanente: a data só muda se a oferta fechar e abrir uma nova.
