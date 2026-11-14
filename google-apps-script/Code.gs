/**
 * Dantejo Prime · Candidaturas
 *
 * Script associado a uma folha de cálculo Google (container-bound, V8).
 * Recebe o formulário da página de recrutamento e acrescenta uma linha por
 * candidatura. Instruções de instalação: README.md, secção
 * "Ligar o formulário ao Google Sheets".
 */

const SHEET_NAME = 'Candidaturas';
const REJECTED_SHEET_NAME = 'Rejeitadas'; // envios descartados em silêncio (honeypot, demasiado rápidos, duplicados, acima do limite horário)
const MAX_REJECTED_ROWS = 2000; // máximo de linhas de dados em Rejeitadas; depois disto deixa de registar
const NOTIFY_EMAIL = ''; // opcional: email que recebe um aviso por cada candidatura
const MIN_FILL_MS = 2500; // envios mais rápidos do que isto (via JS) são tratados como bots
const MAX_PER_HOUR = 60; // travão contra inundação da folha
const GROW_ROWS = 200; // linhas acrescentadas quando a folha chega ao fim
// Só estes endereços recebem o link "Voltar à página" (o parâmetro origem vem do cliente).
// Atualizar quando o site passar para domínio próprio.
const ALLOWED_ORIGINS = ['https://wakenac.github.io/'];

const HEADERS = [
  'Data',
  'Nome',
  'Telemóvel',
  'Email',
  'Experiência',
  'Agência atual',
  'Zona',
  'Faturação 12 meses',
  'Mensagem',
  'Consentimento',
  'Origem',
  'UTM source',
  'UTM medium',
  'UTM campaign',
  'Referrer',
  'Estado',
  'Notas',
];

const ESTADOS = ['Novo', 'Contactado', 'Reunião marcada', 'Integrado', 'Sem interesse'];
const COLUMN_WIDTHS = [150, 160, 130, 220, 160, 160, 160, 170, 320, 110, 260, 100, 100, 120, 260, 130, 260];
const REJECTED_HEADERS = ['Data', 'Motivo', 'Nome', 'Telemóvel', 'Email', 'Mensagem'];
const COL_ESTADO = 16;

/** Executar uma vez à mão. Seguro de repetir: nunca apaga dados. */
function setup() {
  const sheet = ensureSheet_();
  if (sheet.getLastRow() === 0) writeHeaders_(sheet, HEADERS);
  sheet.setFrozenRows(1);
  COLUMN_WIDTHS.forEach(function (width, i) {
    sheet.setColumnWidth(i + 1, width);
  });
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
  sheet.getRange(2, COL_ESTADO, Math.max(sheet.getMaxRows() - 1, 1), 1).setDataValidation(rule);
}

/** Teste de saúde: abrir o URL /exec no navegador. */
function doGet() {
  return json_({ ok: true, service: 'dantejo-candidaturas' });
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const ajax = !!p.ajax;
  try {
    const nome = clean_(p.nome, 300);
    const telemovel = String(p.telemovel || '')
      .replace(/[^0-9+()\s.\-]/g, '')
      .trim();
    const digits = telemovel.replace(/\D/g, '');
    const email = clean_(p.email, 300);
    const experiencia = clean_(p.experiencia, 300);
    const mensagem = clean_(p.mensagem, 1500, true);
    const rejected = { nome: nome.slice(0, 100), telemovel: telemovel.slice(0, 30), email: email.slice(0, 150), mensagem: mensagem };

    // 1. Armadilha para bots: o campo "hp_extra" está escondido dos humanos.
    if (clean_(p.hp_extra, 300)) {
      logRejected_('honeypot', rejected);
      return success_(p, ajax);
    }

    // 2. Envios por JavaScript demasiado rápidos. Sem "ajax" (formulário sem JS) não se aplica.
    if (ajax) {
      const tempo = Number(p.tempo);
      if (p.tempo === undefined || p.tempo === '' || isNaN(tempo) || tempo < MIN_FILL_MS) {
        logRejected_('rápido', rejected);
        return success_(p, ajax);
      }
    }

    // 3. Validação no servidor.
    if (
      nome.length < 2 ||
      nome.length > 100 ||
      digits.length < 9 ||
      digits.length > 15 ||
      email.length > 150 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
      !experiencia ||
      p.consentimento !== 'sim'
    ) {
      return failure_(p, ajax, 'validation');
    }

    // 5. Valores limpos (sem apóstrofo); o prefixo anti-fórmula só é aplicado ao escrever na folha.
    const origem = /^https?:\/\//i.test(String(p.origem || '').trim()) ? clean_(p.origem, 300) : '';
    const referrer = /^https?:\/\//i.test(String(p.referrer || '').trim()) ? clean_(p.referrer, 300) : '';
    const record = {
      nome: nome,
      telemovel: telemovel.slice(0, 30),
      email: email,
      experiencia: experiencia,
      agencia: clean_(p.agencia, 300),
      zona: clean_(p.zona, 300),
      faturacao: clean_(p.faturacao, 300),
      mensagem: mensagem,
      origem: origem,
      utmSource: clean_(p.utm_source, 300),
      utmMedium: clean_(p.utm_medium, 300),
      utmCampaign: clean_(p.utm_campaign, 300),
      referrer: referrer,
    };

    // 4 e 6. Limites de ritmo e escrita, tudo dentro do mesmo bloqueio.
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) return failure_(p, ajax, 'busy');
    try {
      // A cache é só uma otimização: se falhar, o envio segue na mesma.
      const cacheGet = function (key) {
        try {
          return CacheService.getScriptCache().get(key);
        } catch (cacheError) {
          console.error('Falha ao ler a cache: ' + cacheError);
          return null;
        }
      };
      const cachePut = function (key, value, seconds) {
        try {
          CacheService.getScriptCache().put(key, value, seconds);
        } catch (cacheError) {
          console.error('Falha ao escrever na cache: ' + cacheError);
        }
      };

      // Email + dígitos do telemóvel: quem corrige um telemóvel errado e reenvia não é engolido.
      const dupKey = 'dup:' + email.toLowerCase() + '|' + digits;
      if (cacheGet(dupKey)) {
        logRejected_('duplicado', rejected, true); // duplo clique
        return success_(p, ajax);
      }

      const hourKey = 'hour:' + new Date().toISOString().slice(0, 13);
      const count = Number(cacheGet(hourKey)) || 0;
      if (count >= MAX_PER_HOUR) {
        logRejected_('limite', rejected, true);
        return failure_(p, ajax, 'rate');
      }

      const sheet = ensureSheet_();
      const row = sheet.getLastRow() + 1;
      ensureRow_(sheet, row);
      const values = [
        record.nome,
        record.telemovel,
        record.email,
        record.experiencia,
        record.agencia,
        record.zona,
        record.faturacao,
        record.mensagem,
        'Sim',
        record.origem,
        record.utmSource,
        record.utmMedium,
        record.utmCampaign,
        record.referrer,
        'Novo',
        '',
      ].map(cell_);
      values[1] = record.telemovel; // já só tem dígitos e + ( ) . - e espaços, e vai para uma célula de texto: sem apóstrofo
      // Formato texto antes de escrever, linha a linha: nada é reinterpretado como fórmula, data ou número.
      sheet.getRange(row, 2, 1, values.length).setNumberFormat('@');
      sheet.getRange(row, 1, 1, values.length + 1).setValues([[new Date()].concat(values)]);
      // A linha já existe: a chave anti-duplicado fica logo guardada, aconteça o que acontecer a seguir.
      cachePut(dupKey, '1', 60);
      try {
        sheet.getRange(row, COL_ESTADO, 1, 1).setDataValidation(estadoRule_());
      } catch (validationError) {
        console.error('Falha ao aplicar a validação do Estado: ' + validationError);
      }
      cachePut(hourKey, String(count + 1), 3600);
    } finally {
      // As escritas são em lote: aplicar antes de largar o bloqueio, para a próxima execução ver a última linha certa.
      try {
        SpreadsheetApp.flush();
      } catch (flushError) {
        console.error('Falha no flush: ' + flushError);
      }
      lock.releaseLock();
    }

    // 7. Aviso por email (opcional); uma falha aqui não invalida a candidatura.
    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail(
          NOTIFY_EMAIL,
          'Nova candidatura: ' + record.nome,
          [
            'Nome: ' + record.nome,
            'Telemóvel: ' + record.telemovel,
            'Email: ' + record.email,
            'Experiência: ' + record.experiencia,
            'Agência atual: ' + record.agencia,
            'Zona: ' + record.zona,
            'Faturação 12 meses: ' + record.faturacao,
            'Mensagem: ' + record.mensagem,
            '',
            'Ver todas as candidaturas na folha "' + SHEET_NAME + '".',
          ].join('\n')
        );
      } catch (mailError) {
        console.error('Falha ao enviar o aviso por email: ' + mailError);
      }
    }

    // 8.
    return success_(p, ajax);
  } catch (err) {
    console.error('Erro em doPost: ' + err);
    return failure_(p, ajax, 'server');
  }
}

/* ----------------------------------------------------------------------------
   Auxiliares
   -------------------------------------------------------------------------- */

function ensureSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
    writeHeaders_(sheet, HEADERS); // os dados nunca podem cair numa folha sem cabeçalho
  }
  return sheet;
}

/** Garante que a linha existe: uma folha nova tem só 1000 linhas e escrever além delas falha. */
function ensureRow_(sheet, row) {
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), GROW_ROWS);
}

function writeHeaders_(sheet, headers) {
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
}

function estadoRule_() {
  return SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
}

/** Valor em texto; o apóstrofo neutraliza fórmulas (=, +, -, @, tab, CR). */
function cell_(value) {
  const text = value === undefined || value === null ? '' : String(value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

/** Regista um envio descartado em silêncio, para que um falso positivo não perca uma candidatura sem rasto. */
function logRejected_(reason, rec, haveLock) {
  try {
    const lock = haveLock ? null : LockService.getScriptLock();
    if (lock && !lock.tryLock(5000)) return;
    try {
      const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
      let sheet = spreadsheet.getSheetByName(REJECTED_SHEET_NAME);
      if (!sheet) {
        sheet = spreadsheet.insertSheet(REJECTED_SHEET_NAME);
        writeHeaders_(sheet, REJECTED_HEADERS);
      }
      if (sheet.getLastRow() - 1 >= MAX_REJECTED_ROWS) return; // -1: a linha do cabeçalho não conta
      const row = sheet.getLastRow() + 1;
      ensureRow_(sheet, row);
      const values = [reason, rec.nome, rec.telemovel, rec.email, rec.mensagem].map(cell_);
      values[2] = rec.telemovel; // sem apóstrofo, como na folha principal
      sheet.getRange(row, 2, 1, values.length).setNumberFormat('@');
      sheet.getRange(row, 1, 1, values.length + 1).setValues([[new Date()].concat(values)]);
    } finally {
      if (lock) {
        SpreadsheetApp.flush();
        lock.releaseLock();
      }
    }
  } catch (err) {
    console.error('Falha ao registar envio rejeitado: ' + err);
  }
}

/** Texto sem caracteres de controlo, aparado e limitado. Com `keepNewlines`, mantém as quebras de linha. */
function clean_(value, max, keepNewlines) {
  let text = value === undefined || value === null ? '' : String(value);
  if (keepNewlines) {
    text = text.replace(/\r\n?/g, '\n').replace(/[^\S\n]/g, ' ').replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F]/g, '');
  } else {
    text = text.replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ');
  }
  return text.trim().slice(0, max);
}

function json_(object) {
  return ContentService.createTextOutput(JSON.stringify(object)).setMimeType(ContentService.MimeType.JSON);
}

function success_(p, ajax) {
  if (ajax) return json_({ ok: true });
  const origem = String(p.origem || '').trim();
  const back = ALLOWED_ORIGINS.some(function (prefix) {
    return origem.indexOf(prefix) === 0;
  })
    ? '<p><a href="' + escapeHtml_(origem) + '" target="_top">Voltar à página</a></p>'
    : '';
  return page_('Pedido enviado', '<p>O teu pedido foi enviado. Entramos em contacto em breve.</p>' + back);
}

function failure_(p, ajax, code) {
  if (ajax) return json_({ ok: false, error: code });
  return page_('Não foi possível enviar', '<p>Não foi possível enviar o pedido. Volta atrás, confirma os campos obrigatórios e tenta novamente, ou fala connosco pelo +351 265 099 102 ou por geral@dantejo.com.</p>');
}

function page_(title, body) {
  const html =
    '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">' +
    '<style>body{font-family:Arial,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1.25rem;color:#123131;line-height:1.5}</style></head>' +
    '<body><h1>' +
    title +
    '</h1>' +
    body +
    '</body></html>';
  // O viewport tem de ir por addMetaTag: o HtmlService ignora-o dentro da string HTML.
  return HtmlService.createHtmlOutput(html).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function escapeHtml_(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
