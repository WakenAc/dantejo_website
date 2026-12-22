/**
 * Dantejo Prime · Vigia do site
 *
 * Abre as páginas principais a cada 15 minutos e envia um email quando o site deixa de responder
 * e outro quando volta. Instalação: README.md, secção "Vigia do site".
 *
 * Vive no mesmo projeto Apps Script do Code.gs (como segundo ficheiro). Os dois partilham o
 * mesmo espaço global, por isso todos os nomes daqui começam por VIGIA_ ou vigia.
 */
const VIGIA_SITE = 'https://wakenac.github.io/dantejo_website/'; // depois da mudança para www.dantejo.pt, com o HTTPS já ativo: 'https://www.dantejo.pt/'
const VIGIA_PAGINAS = ['', 'recrutamento/']; // relativas a VIGIA_SITE
const VIGIA_TEXTO = 'Dantejo Prime'; // tem de aparecer em cada página
const VIGIA_EMAIL = ''; // quem recebe os avisos (obrigatório)
const VIGIA_FALHAS = 2; // verificações seguidas com erro antes de avisar

const VIGIA_CHAVE_FALHAS = 'vigia_falhas_seguidas';
const VIGIA_CHAVE_AVISADO = 'vigia_aviso_enviado';

/** Executar uma vez à mão. Seguro de repetir: substitui o acionador anterior. */
function vigiaInstalar() {
  if (!VIGIA_EMAIL) {
    throw new Error('Preencher VIGIA_EMAIL no topo do Vigia.gs (o email que recebe os avisos) e voltar a executar.');
  }
  // Se no ecrã de autorização ficou alguma permissão por dar, volta a pedi-la e pára aqui:
  // sem ela, o acionador falharia em todas as verificações.
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  vigiaDesinstalar();
  ScriptApp.newTrigger('vigiaVerificar').timeBased().everyMinutes(15).create();
  vigiaVerificar();
}

/** Remove o acionador desta conta. O estado guardado (falhas, aviso enviado) mantém-se. */
function vigiaDesinstalar() {
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === 'vigiaVerificar') ScriptApp.deleteTrigger(trigger);
  });
}

/** Corre a cada 15 minutos. Só envia email quando o estado muda (em baixo / de volta). */
function vigiaVerificar() {
  const problemas = [];
  VIGIA_PAGINAS.forEach(function (pagina) {
    const url = VIGIA_SITE + pagina;
    const motivo = vigiaMotivo_(url);
    if (motivo) problemas.push({ url: url, motivo: motivo });
  });
  // Fica no registo de cada execução (no editor do Apps Script, em Execuções).
  console.log(
    problemas.length
      ? 'Com problema: ' + problemas.map(function (p) { return p.url + ' (' + p.motivo + ')'; }).join('; ')
      : 'Tudo bem: todas as páginas responderam.'
  );

  // O bloqueio impede que duas execuções sobrepostas enviem o mesmo aviso duas vezes.
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const props = PropertiesService.getScriptProperties();
    const avisado = props.getProperty(VIGIA_CHAVE_AVISADO) === '1';

    if (problemas.length) {
      const falhas = (parseInt(props.getProperty(VIGIA_CHAVE_FALHAS), 10) || 0) + 1;
      props.setProperty(VIGIA_CHAVE_FALHAS, String(falhas));
      if (falhas >= VIGIA_FALHAS && !avisado) {
        vigiaAvisarEmBaixo_(problemas, falhas);
        props.setProperty(VIGIA_CHAVE_AVISADO, '1'); // só depois de o email sair: se falhar, tenta de novo
      }
    } else {
      if (avisado) vigiaAvisarDeVolta_();
      props.deleteProperty(VIGIA_CHAVE_FALHAS);
      props.deleteProperty(VIGIA_CHAVE_AVISADO);
    }
  } finally {
    lock.releaseLock();
  }
}

/** Devolve o motivo da falha, ou '' se a página respondeu bem. */
function vigiaMotivo_(url) {
  try {
    // Até 20 s por página. Sem limite, a Google espera até 6 minutos, o tempo máximo de uma execução:
    // um servidor que aceita a ligação e não responde terminava a execução antes de a falha ser contada.
    // Com 2 páginas, o pior caso são 40 s por verificação, dentro dos 90 minutos diários de acionadores
    // de uma conta Google pessoal.
    const resposta = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true, timeoutSeconds: 20 });
    const estado = resposta.getResponseCode();
    if (estado !== 200) return 'respondeu com o estado ' + estado;
    if (resposta.getContentText().indexOf(VIGIA_TEXTO) === -1) return 'respondeu, mas sem o texto "' + VIGIA_TEXTO + '"';
    return '';
  } catch (erro) {
    return 'não respondeu (' + erro.message + ')';
  }
}

function vigiaAgora_() {
  return Utilities.formatDate(new Date(), 'Europe/Lisbon', 'dd/MM/yyyy HH:mm');
}

function vigiaAvisarEmBaixo_(problemas, falhas) {
  const linhas = problemas.map(function (p) {
    return '- ' + p.url + ': ' + p.motivo;
  });
  const quando = falhas === 1 ? 'logo na primeira verificação.' : 'ao fim de ' + falhas + ' verificações seguidas.';
  const corpo = [
    'O site da Dantejo Prime não está a responder como devia.',
    '',
    'Páginas com problema:',
    linhas.join('\n'),
    '',
    'Detetado em ' + vigiaAgora_() + ' (hora de Lisboa), ' + quando,
    '',
    'O que ver primeiro:',
    '1. https://www.githubstatus.com: se houver um incidente aberto no GitHub Pages, basta esperar que o resolvam.',
    '2. No repositório do site, Settings → Pages (https://github.com/WakenAc/dantejo_website/settings/pages): o site continua publicado? Com domínio próprio, o domínio continua configurado e com HTTPS ativo?',
    '3. Com domínio próprio, na Amen: o domínio está renovado e os registos A, AAAA e o CNAME do www continuam como estavam?',
    '4. No separador Actions (https://github.com/WakenAc/dantejo_website/actions): houve uma publicação pouco antes da falha? Uma publicação que falha não mexe no site (fica a versão anterior); uma que correu bem pode ter trazido o problema.',
    '',
    'Quando o site voltar a responder, chega outro email.',
  ].join('\n');
  MailApp.sendEmail(VIGIA_EMAIL, 'Site da Dantejo Prime em baixo', corpo);
}

function vigiaAvisarDeVolta_() {
  const corpo = [
    'O site da Dantejo Prime voltou a responder.',
    '',
    'Confirmado em ' + vigiaAgora_() + ' (hora de Lisboa).',
    '',
    'Páginas verificadas:',
    VIGIA_PAGINAS.map(function (pagina) {
      return '- ' + VIGIA_SITE + pagina;
    }).join('\n'),
  ].join('\n');
  MailApp.sendEmail(VIGIA_EMAIL, 'Site da Dantejo Prime voltou a responder', corpo);
}
