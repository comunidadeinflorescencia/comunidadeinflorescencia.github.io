/**
 * Inflorescência em Movimento
 * Formulário + painel de resultados da comunidade Inflorescência.
 * Roda em Google Apps Script, ligado a uma Planilha Google.
 *
 * CONFIGURE AQUI:
 */
var EMAIL_RESPONSAVEL = 'comunidadeinflorescencia@gmail.com'; // recebe cada resposta completa
var NOME_REMETENTE = 'Comunidade Inflorescência';
var FUSO = 'America/Sao_Paulo';
var ABA = 'Respostas';
// ID da planilha (deixe vazio se o script foi criado dentro da planilha em Extensões > Apps Script)
var PLANILHA_ID = '1YqNcNMK1a3vyFdK5P5HbxMdIJq4AwZbLXAFqCPGCUPc';
// A senha do painel NÃO fica aqui: rode a função definirSenhaPainel (veja o passo a passo).

var CAMPOS = [
  ['registrado_em', 'Registrado em'],
  ['data', 'Data'],
  ['hora', 'Horário'],
  ['mes', 'Mês'],
  ['periodo', 'Período considerado'],
  ['nome', 'Nome'],
  ['email', 'E-mail'],
  ['cidade', 'Cidade'],
  ['q1', 'Conexões presenciais'],
  ['q2', 'Conexões online'],
  ['q3', 'Compras de mulheres da comunidade (qtd)'],
  ['q4', 'Valor das compras (R$)'],
  ['q5', 'Vendas para mulheres da comunidade (qtd)'],
  ['q6', 'Valor das vendas (R$)'],
  ['q7', 'Parcerias pagas'],
  ['q8', 'Parcerias gratuitas'],
  ['q9', 'Indicações feitas'],
  ['q10', 'Indicações recebidas'],
  ['q11', 'Oportunidades geradas por indicação'],
  ['q12', 'Encontros presenciais'],
  ['q13', 'Encontros online'],
  ['q14', 'Principais resultados'],
  ['q14_outro', 'Outro resultado'],
  ['q15', 'Nota de contribuição (0 a 10)'],
  ['q16', 'Conquista ou oportunidade']
];

var INTEIROS = ['q1', 'q2', 'q3', 'q5', 'q7', 'q8', 'q9', 'q10', 'q11', 'q12', 'q13'];
var VALORES = ['q4', 'q6'];
var OPCOES_Q14 = ['Nova conexão', 'Compra', 'Venda', 'Parceria paga', 'Parceria gratuita', 'Indicação',
  'Novo cliente', 'Convite profissional', 'Aprendizado', 'Divulgação', 'Ainda não tive resultado', 'Outro'];

// API usada pelas páginas do site (index.html e painel.html no GitHub Pages).
function doPost(e) {
  var corpo = {};
  try { corpo = JSON.parse(e.postData.contents || '{}'); } catch (err) {}
  try {
    var r;
    if (corpo.acao === 'responder') r = salvarResposta(corpo.dados);
    else if (corpo.acao === 'painel') r = dadosPainel(corpo.senha);
    else throw new Error('Ação inválida.');
    return json_({ ok: true, dados: r });
  } catch (err) {
    return json_({ ok: false, erro: err.message || String(err) });
  }
}

function doGet() {
  return json_({ ok: true, app: 'Inflorescência em Movimento' });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function planilha_() {
  return PLANILHA_ID ? SpreadsheetApp.openById(PLANILHA_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function aba_() {
  var ss = planilha_();
  var sh = ss.getSheetByName(ABA);
  if (!sh) sh = ss.insertSheet(ABA);
  if (sh.getLastRow() === 0) {
    sh.appendRow(CAMPOS.map(function (c) { return c[1]; }));
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CAMPOS.length).setFontWeight('bold');
  }
  return sh;
}

function inteiro_(v) {
  var n = parseInt(String(v == null ? '' : v).replace(/\D/g, ''), 10);
  return isNaN(n) || n < 0 ? 0 : Math.min(n, 100000);
}

function valor_(v) {
  var s = String(v == null ? '' : v).replace(/[^\d,.]/g, '');
  if (!s) return 0;
  // aceita 1.234,56 / 1234,56 / 1234.56
  if (s.indexOf(',') > -1) s = s.replace(/\./g, '').replace(',', '.');
  var n = parseFloat(s);
  return isNaN(n) || n < 0 ? 0 : Math.round(n * 100) / 100;
}

function texto_(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max || 200);
}

/** Chamado pelo formulário. */
function salvarResposta(d) {
  d = d || {};
  var nome = texto_(d.nome, 120);
  var email = texto_(d.email, 160).toLowerCase();
  if (!nome) throw new Error('Informe seu nome.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Informe um e-mail válido.');

  var agora = new Date();
  var inicio = new Date(agora.getTime() - 30 * 24 * 3600 * 1000);
  var r = {
    registrado_em: agora,
    data: Utilities.formatDate(agora, FUSO, 'dd/MM/yyyy'),
    hora: Utilities.formatDate(agora, FUSO, 'HH:mm'),
    mes: Utilities.formatDate(agora, FUSO, 'yyyy-MM'),
    periodo: Utilities.formatDate(inicio, FUSO, 'dd/MM/yyyy') + ' a ' + Utilities.formatDate(agora, FUSO, 'dd/MM/yyyy'),
    nome: nome,
    email: email,
    cidade: texto_(d.cidade, 120)
  };
  INTEIROS.forEach(function (k) { r[k] = inteiro_(d[k]); });
  VALORES.forEach(function (k) { r[k] = valor_(d[k]); });
  var escolhidos = (Array.isArray(d.q14) ? d.q14 : []).filter(function (o) { return OPCOES_Q14.indexOf(o) > -1; }).slice(0, 3);
  r.q14 = escolhidos.join(', ');
  r.q14_outro = escolhidos.indexOf('Outro') > -1 ? texto_(d.q14_outro, 200) : '';
  var nota = parseInt(d.q15, 10);
  r.q15 = (isNaN(nota) || nota < 0 || nota > 10) ? '' : nota;
  r.q16 = texto_(d.q16, 2000);

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = aba_();
    sh.appendRow(CAMPOS.map(function (c) {
      var v = r[c[0]];
      // evita que textos começando com = + - @ virem fórmula na planilha
      if (typeof v === 'string' && /^[=+\-@]/.test(v)) v = "'" + v;
      return v;
    }));
  } finally {
    lock.releaseLock();
  }

  enviarEmails_(r);
  return { ok: true };
}

function esc_(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function enviarEmails_(r) {
  var linhas = CAMPOS.filter(function (c) { return c[0] !== 'registrado_em'; }).map(function (c) {
    var v = r[c[0]];
    if (VALORES.indexOf(c[0]) > -1) v = 'R$ ' + Number(v).toFixed(2).replace('.', ',');
    return '<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#666">' + esc_(c[1]) +
      '</td><td style="padding:6px 10px;border-bottom:1px solid #eee"><b>' + esc_(v === '' ? '—' : v) + '</b></td></tr>';
  }).join('');
  try {
    MailApp.sendEmail({
      to: EMAIL_RESPONSAVEL,
      replyTo: r.email,
      name: NOME_REMETENTE,
      subject: 'Nova resposta · Inflorescência em Movimento · ' + r.nome,
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px"><h2 style="color:#7a2e5d">Nova resposta recebida</h2>' +
        '<table style="border-collapse:collapse">' + linhas + '</table></div>'
    });
  } catch (err) { console.error('Falha no e-mail da responsável: ' + err); }
  try {
    MailApp.sendEmail({
      to: r.email,
      name: NOME_REMETENTE,
      subject: 'Recebemos sua resposta · Inflorescência em Movimento',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;color:#333;max-width:520px">' +
        '<p>Olá, ' + esc_(r.nome.split(' ')[0]) + '!</p>' +
        '<p>Obrigada por compartilhar sua experiência. Sua resposta ajuda a mostrar a força e os resultados da comunidade Inflorescência.</p>' +
        '<p style="color:#7a2e5d">Comunidade Inflorescência 🌸</p></div>'
    });
  } catch (err) { console.error('Falha no e-mail da participante: ' + err); }
}

/** Chamado pelo painel. */
function dadosPainel(senha) {
  var certa = PropertiesService.getScriptProperties().getProperty('SENHA_PAINEL');
  if (!certa) throw new Error('A senha do painel ainda não foi definida. Rode a função definirSenhaPainel no Apps Script.');
  if (String(senha || '') !== certa) {
    Utilities.sleep(800);
    throw new Error('Senha incorreta.');
  }
  var sh = aba_();
  var ss = planilha_();
  var valores = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, CAMPOS.length).getValues() : [];
  var linhas = valores.map(function (row) {
    var o = {};
    CAMPOS.forEach(function (c, i) {
      var v = row[i];
      if (v instanceof Date) {
        var f = { mes: 'yyyy-MM', data: 'dd/MM/yyyy', hora: 'HH:mm' }[c[0]] || "yyyy-MM-dd'T'HH:mm:ss";
        v = Utilities.formatDate(v, FUSO, f);
      }
      o[c[0]] = v;
    });
    return o;
  });
  return {
    campos: CAMPOS,
    linhas: linhas,
    planilha: ss.getUrl(),
    excel: 'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx&gid=' + sh.getSheetId()
  };
}

/** Rode UMA vez no editor (troque a senha antes) para proteger o painel. */
function definirSenhaPainel() {
  var senha = 'TROQUE-ESTA-SENHA';
  if (senha === 'TROQUE-ESTA-SENHA') throw new Error('Troque TROQUE-ESTA-SENHA pela senha que você quer usar no painel e rode de novo.');
  PropertiesService.getScriptProperties().setProperty('SENHA_PAINEL', senha);
  aba_();
  // Autoriza o envio de e-mails já na primeira execução:
  MailApp.getRemainingDailyQuota();
  console.log('Senha do painel salva. E-mails restantes hoje: ' + MailApp.getRemainingDailyQuota());
}
