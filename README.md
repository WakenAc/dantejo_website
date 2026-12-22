# Dantejo Prime · Site

## O que é

Site estático, em português de Portugal, da Dantejo Prime, imobiliária em Setúbal. Tem uma página inicial curta (`/`) e a página que recruta consultores imobiliários com experiência (`/recrutamento/`). É feito com Astro e publicado no GitHub Pages; os pedidos do formulário de candidatura seguem para uma folha Google Sheets.

## Desenvolvimento local

Requisitos: Node.js 22.23.4 ou superior.

```sh
npm install        # instala as dependências (só à primeira vez)
npm run dev        # servidor local em http://localhost:4321/dantejo_website/
npm run build      # gera o site final na pasta dist/
npm run preview    # serve a pasta dist/ para uma última verificação
```

## Onde editar

| O quê | Onde |
|---|---|
| Textos de cada página (títulos, parágrafos, perguntas frequentes, mensagens do formulário, título e descrição para o Google) | `src/data/paginas/inicio.ts` (página inicial) e `src/data/paginas/recrutamento.ts` (recrutamento) |
| Cabeçalho, rodapé e página 404 | `src/data/comum.ts` |
| Contactos, ligações, dados legais da empresa, endereço do formulário | `src/data/site.ts` |
| Pressupostos do simulador de ganhos (split, comissão média, taxas de conversão) | `src/lib/simulador.ts`; as frases que os descrevem estão em `simulador.assumptions`, em `src/data/paginas/recrutamento.ts`, e têm de ser alteradas em conjunto |
| Cores e tipografia | `src/styles/global.css` (variáveis no topo do ficheiro) |
| Estrutura e estilo de cada secção | um componente por secção: `src/components/inicio/` (página inicial) e `src/components/sections/` (recrutamento) |
| Dados estruturados (JSON-LD) | `src/lib/schema.ts` |
| Endereço do site e caminho base | `astro.config.mjs` |

## Publicar no GitHub Pages

1. No repositório, abrir **Settings → Pages**.
2. Em **Source**, escolher **GitHub Actions**.
3. Cada `push` para o ramo `main` executa `.github/workflows/deploy.yml`, que constrói e publica o site. O progresso vê-se no separador **Actions**.
4. O site fica em `https://wakenac.github.io/dantejo_website/` e a página de recrutamento em `https://wakenac.github.io/dantejo_website/recrutamento/`.

### Mudar para domínio próprio

1. No fornecedor do domínio, criar um registo DNS do tipo `CNAME` do (sub)domínio escolhido (por exemplo `recrutamento.dantejo.com`) para `wakenac.github.io`.
2. Em **Settings → Pages → Custom domain**, escrever o domínio e guardar. Com a publicação por GitHub Actions, é este o passo que conta: é aqui que o GitHub associa o domínio ao site e emite o certificado. Quando o certificado estiver emitido, ativar **Enforce HTTPS**.
3. Definir `SITE_URL` (por exemplo `https://recrutamento.dantejo.com`) e `BASE_PATH=/`. Há duas formas: alterar os valores por omissão no topo de `astro.config.mjs`, ou definir ambos como variáveis `env` no passo de construção de `.github/workflows/deploy.yml`.
4. Opcional: criar o ficheiro `public/CNAME` com uma única linha, o domínio. Não é necessário para a publicação por GitHub Actions; serve apenas para o domínio constar também no repositório.
5. No Apps Script, atualizar `ALLOWED_ORIGINS` (no topo de `Code.gs`) com o novo endereço do site, por exemplo `https://recrutamento.dantejo.com/`, e publicar uma nova versão (**Implementar → Gerir implementações → Editar → Nova versão**). Sem isto, a página de confirmação do formulário sem JavaScript deixa de mostrar o link "Voltar à página".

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

## SEO depois de publicar

- [ ] Adicionar o site no Google Search Console como propriedade de **prefixo do URL** e colar o código de verificação (só o valor de `content`) em `seo.googleSiteVerification`, em `src/data/site.ts`.
- [ ] Submeter `sitemap-index.xml` no Search Console (por exemplo `https://wakenac.github.io/dantejo_website/sitemap-index.xml`).
- [ ] Testar a página de recrutamento no Rich Results Test da Google e confirmar que o JobPosting é reconhecido, sem erros. A Google deixou de mostrar resultados enriquecidos de FAQ em maio de 2026; o site já não inclui esse markup, e as perguntas continuam visíveis na página.
- [ ] Ligar à página de recrutamento a partir de `dantejo.com/recrutamento` e do Perfil da Empresa na Google.
- [ ] Num endereço `github.io/<repositório>`, o `robots.txt` não fica na raiz do domínio, por isso os motores de busca ignoram-no. Só passa a valer quando o site estiver num domínio (ou subdomínio) próprio.
- [ ] Manter `seo.jobPostedOn`, em `src/data/site.ts`, com a data original da oferta. O recrutamento é permanente: a data só muda se a oferta fechar e abrir uma nova.
