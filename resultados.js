/* Resultados públicos da comunidade.
   BASE = métricas consolidadas pela Valeria (14 respostas, até 18/12/2026 08:24).
   Cada resposta nova do portal (depois disso) é somada automaticamente,
   lida da aba "Painel" da planilha (colunas "novos" ... "nc", publicadas em CSV).
   Encontros da comunidade e principais resultados não somam sozinhos: edite aqui. */
(function(){
  var BASE = {
    enviados: 59, resp: 14,
    pres: 27, online: 39,
    cq: 19, cv: 40258, vq: 17, vv: 47400,
    pp: 6, pg: 9,
    'if': 36, ir: 14, op: 11,
    encP: 5, encO: 2,
    nota: 7.5,
    top3: ['Novas conexões', 'Aprendizados', 'Novos clientes']
  };
  var CAMPOS = ['novos','pres','online','cq','cv','vq','vv','pp','pg','if','ir','op','ns','nc'];

  function num(v){
    var t = String(v == null ? '' : v).replace(/[R$\s]/g, '');
    if (t.indexOf(',') > -1) t = t.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(t); return isNaN(n) ? 0 : n;
  }
  function csv(s){
    var rows = [], r = [], f = '', q = false;
    for (var i = 0; i < s.length; i++){
      var c = s[i];
      if (q){ if (c === '"'){ if (s[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ','){ r.push(f); f = ''; }
      else if (c === '\n'){ r.push(f); rows.push(r); r = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    r.push(f); rows.push(r); return rows;
  }
  function inteiro(n){ return Math.round(n).toLocaleString('pt-BR'); }
  function reais(n){ return 'R$ ' + Math.round(n).toLocaleString('pt-BR'); }
  function pct(a, b){ return b ? Math.min(100, a / b * 100) : 0; }
  function barra(rotulo, valor, max, txt){
    return '<div class="barra"><div class="t"><span>' + rotulo + '</span><b>' + (txt || inteiro(valor)) + '</b></div>' +
      '<div class="tr"><i style="width:' + pct(valor, max).toFixed(1) + '%"></i></div></div>';
  }
  function tema(titulo, grande, legenda, barras){
    return '<div class="tema"><h3>' + titulo + '</h3><div class="big">' + grande + ' <small>' + legenda + '</small></div>' + barras + '</div>';
  }

  function render(d){
    var T = {};
    Object.keys(BASE).forEach(function(k){ T[k] = BASE[k]; });
    ['pres','online','cq','cv','vq','vv','pp','pg','if','ir','op'].forEach(function(k){ T[k] = BASE[k] + (d[k] || 0); });
    T.resp = BASE.resp + (d.novos || 0);
    var nNotas = BASE.resp + (d.nc || 0);
    T.nota = nNotas ? (BASE.nota * BASE.resp + (d.ns || 0)) / nNotas : BASE.nota;
    var negocios = T.cv + T.vv, conex = T.pres + T.online, parc = T.pp + T.pg, enc = T.encP + T.encO;
    var retorno = pct(T.resp, T.enviados);
    var notaTxt = T.nota.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

    var h = '';
    h += '<h2 class="tt" id="tt90">O que movimenta a comunidade</h2>';
    h += '<p class="per">Métricas dos últimos 90 dias da Comunidade Inflorescência</p>';
    h += '<div class="impacto"><p>Aqui, o acolhimento vira movimento. Em apenas 90 dias, as conexões entre as participantes geraram <b>' +
         reais(negocios) + ' em negócios</b>, <b>' + inteiro(parc) + ' parcerias</b> e <b>' + inteiro(T.op) +
         ' novas oportunidades</b> vindas de indicações.</p><small>Quando uma mulher apoia a outra, todas crescem juntas.</small></div>';
    h += '<div class="heroes"><div class="heroa"><div class="l">Total de negócios financeiros gerados</div>' +
         '<div class="v">' + reais(negocios) + '</div>' +
         '<div class="s"><b>' + reais(T.vv) + '</b> em vendas + <b>' + reais(T.cv) + '</b> em compras entre as participantes</div></div>' +
         '<div class="ret"><div class="l">Participação na pesquisa</div><div class="v">' +
         retorno.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%</div>' +
         '<div class="meter" role="img" aria-label="' + T.resp + ' de ' + T.enviados + ' pessoas responderam"><i style="width:' + retorno.toFixed(1) + '%"></i></div>' +
         '<div class="l"><b style="color:var(--ink)">' + T.resp + '</b> de <b style="color:var(--ink)">' + T.enviados +
         '</b> pessoas que receberam o formulário responderam</div></div></div>';

    var mc = Math.max(T.online, T.pres), mn = Math.max(T.vv, T.cv), mp = Math.max(T.pg, T.pp), me = Math.max(T.encP, T.encO);
    h += '<div class="temas">' +
      tema('Conexões', inteiro(conex), 'conexões feitas', barra('Online', T.online, mc) + barra('Presenciais', T.pres, mc)) +
      tema('Negócios', inteiro(T.vq + T.cq), 'compras e vendas',
        barra(inteiro(T.vq) + ' vendas', T.vv, mn, reais(T.vv)) + barra(inteiro(T.cq) + ' compras', T.cv, mn, reais(T.cv))) +
      tema('Indicações', inteiro(T['if']), 'indicações realizadas',
        barra('Indicações recebidas', T.ir, T['if']) + barra('Retornos e oportunidades', T.op, T['if'])) +
      tema('Parcerias', inteiro(parc), 'parcerias firmadas', barra('Gratuitas', T.pg, mp) + barra('Pagas', T.pp, mp)) +
      '</div>';
    h += '<div class="temas">' +
      tema('Encontros da comunidade', inteiro(enc), 'encontros', barra('Presenciais', T.encP, me) + barra('Online', T.encO, me)) +
      '<div class="tema"><h3>Desenvolvimento profissional</h3><div class="nota"><div class="big">' + notaTxt +
      '</div><small style="color:var(--muted)">de 10</small></div><div class="meter" role="img" aria-label="Nota média ' + notaTxt +
      ' de 10"><i style="width:' + (T.nota * 10).toFixed(1) + '%"></i></div><div class="l" style="font-size:13.5px;color:var(--muted)">' +
      'Nota média da contribuição da comunidade para o desenvolvimento profissional das participantes</div></div>' +
      '<div class="tema"><h3>Principais resultados</h3><ol class="top3">' +
      T.top3.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ol></div>' +
      '</div>';
    var alvo = document.getElementById('destaque');
    if (alvo) alvo.innerHTML = h;
  }

  var C = window.CONFIG || {};
  if (!C.PAINEL_CSV) return;
  fetch(C.PAINEL_CSV + '&t=' + Date.now()).then(function(r){ return r.text(); }).then(function(t){
    var rows = csv(t), head = rows[0] || [], vals = rows[1] || [], i = head.indexOf('novos'), d = {};
    if (i < 0) return;
    CAMPOS.forEach(function(k, j){ d[k] = num(vals[i + j]); });
    render(d);
  }).catch(function(){ /* mantém os números da página */ });
})();
