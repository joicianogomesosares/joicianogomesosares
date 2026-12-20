/* ===================== Leitor de estudo · aplicativo ===================== */
(function () {
  'use strict';

  /* ---------- configuração ---------- */
  var CONFIG = {
    siteName: 'Estudo das Escrituras',
    /* Texto da marca-d'água. No site com assinatura, troque pelo nome ou e-mail do assinante
       (por exemplo, window.LEITOR_LICENCA = 'Maria Silva · maria@email.com'). */
    watermark: (window.LEITOR_LICENCA || 'Estudo das Escrituras · leitura protegida'),
    copyNotice: 'O conteúdo deste estudo é protegido. A cópia não é permitida.'
  };

  /* ---------- dados ---------- */
  function decode(b64, key) {
    var bin = atob(b64), n = bin.length, out = new Uint8Array(n), k = new TextEncoder().encode(key);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i) ^ k[i % k.length] ^ ((i * 31) & 0xFF);
    return JSON.parse(new TextDecoder('utf-8').decode(out));
  }
  var DATA = decode(window.__P, window.__K);
  window.__P = null; window.__K = null;
  var PAGES = DATA.pages;
  var BOOKS = {};
  DATA.library.forEach(function (g) { g.books.forEach(function (b) { b.group = g.id; b.groupName = g.name; BOOKS[b.id] = b; }); });

  /* ---------- estado salvo ---------- */
  var STORE_KEY = 'estudo-escrituras:v1';
  var state = (function () { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; } })();
  state.read = state.read || {};
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* modo privado */ } }

  /* ---------- utilidades ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function strip(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent || ''; }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u0591-\u05C7]/g, ''); }
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function chapterPages(bookId) {
    return Object.keys(PAGES).filter(function (k) { return k.indexOf(bookId + '/') === 0 && PAGES[k].type === 'chapter'; })
      .map(function (k) { return PAGES[k]; }).sort(function (a, b) { return a.n - b.n; });
  }
  function readCount(bookId) { return chapterPages(bookId).filter(function (p) { return state.read[bookId + '/' + p.n]; }).length; }

  /* ---------- tema e leitura ---------- */
  if (!state.theme) {
    var vt = document.documentElement.getAttribute('data-theme');
    state.theme = vt === 'dark' || (vt !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'escuro' : 'claro';
  }
  function applyPrefs() {
    var root = document.documentElement;
    root.setAttribute('data-tema', state.theme || 'claro');
    root.setAttribute('data-termos', state.terms || 'on');
    var scale = state.fontScale || 100;
    root.style.setProperty('--fs', (window.innerWidth <= 420 ? 18 : 19) * scale / 100 + 'px');
    $('#fsOut').textContent = scale + '%';
    $$('#themeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.theme === (state.theme || 'claro')); });
    $$('#termSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.terms === (state.terms || 'on')); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = { claro: '#f6f1e7', sepia: '#efe3c8', escuro: '#15171c' }[state.theme || 'claro'];
    drawWatermark();
  }
  function drawWatermark() {
    var dark = (state.theme || 'claro') === 'escuro';
    var txt = esc(CONFIG.watermark);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="460" height="260"><text x="20" y="150" transform="rotate(-24 230 130)" ' +
      'font-family="Georgia, serif" font-size="17" fill="' + (dark ? '#ffffff' : '#000000') + '">' + txt + '</text></svg>';
    $('#wm').style.backgroundImage = 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  /* ---------- proteção contra cópia ---------- */
  function protect() {
    var allowInput = function (e) { var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'); };
    ['copy', 'cut'].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (allowInput(e)) return;
        e.preventDefault();
        try { e.clipboardData.setData('text/plain', CONFIG.copyNotice); } catch (x) { /* ignore */ }
        toast(CONFIG.copyNotice);
      });
    });
    document.addEventListener('contextmenu', function (e) { if (!allowInput(e)) e.preventDefault(); });
    document.addEventListener('selectstart', function (e) { if (!allowInput(e)) e.preventDefault(); });
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (allowInput(e) && mod && (k === 'c' || k === 'x' || k === 'a' || k === 'v')) return;
      if ((mod && ['c', 'x', 'a', 's', 'p', 'u'].indexOf(k) >= 0) ||
          (mod && e.shiftKey && ['i', 'j', 'c', 's'].indexOf(k) >= 0) || k === 'f12') {
        e.preventDefault(); e.stopPropagation();
        if (k === 'p') toast('A impressão deste conteúdo está desativada.');
        else if (k === 'c' || k === 'x' || k === 'a') toast(CONFIG.copyNotice);
      }
    }, true);
    document.addEventListener('keyup', function (e) {
      if (e.key === 'PrintScreen') {
        try { navigator.clipboard.writeText(CONFIG.copyNotice); } catch (x) { /* ignore */ }
        toast('Capturas de tela não são permitidas neste conteúdo.');
      }
    });
    window.addEventListener('beforeprint', function () { document.body.classList.add('shielded'); });
    window.addEventListener('afterprint', function () { document.body.classList.remove('shielded'); });
    var sh = document.createElement('div'); sh.className = 'shield'; sh.textContent = 'A impressão deste conteúdo está desativada.';
    document.body.appendChild(sh);
    setInterval(function () { var s = window.getSelection && window.getSelection(); if (s && s.rangeCount && !allowInput({ target: document.activeElement })) s.removeAllRanges(); }, 800);
  }

  /* ---------- barra lateral ---------- */
  function renderSidebar(route) {
    var html = '';
    DATA.library.forEach(function (g) {
      var hasAvail = g.books.some(function (b) { return b.available; });
      var open = hasAvail || (state.openGroups || {})[g.id];
      html += '<div class="tree-group' + (open ? ' open' : '') + '" data-g="' + g.id + '"><button type="button" aria-expanded="' + !!open + '">' + CHEV + '<span>' + esc(g.name) + '</span></button><div class="tree-items">';
      g.books.forEach(function (b) {
        if (!b.available) {
          html += '<div class="tree-book locked"><div class="tree-book-head"><span>' + esc(b.name) + '</span><span class="badge" style="margin-left:auto">Em breve</span></div></div>';
          return;
        }
        var bopen = route.book === b.id || (state.openBooks || {})[b.id] !== false;
        html += '<div class="tree-book' + (bopen ? ' open' : '') + '" data-b="' + b.id + '"><button class="tree-book-head" type="button" aria-expanded="' + !!bopen + '">' + CHEV +
          '<span>' + esc(b.name) + '</span><span class="heb">' + esc(b.heb || '') + '</span></button><div class="tree-items">';
        html += '<a class="tree-link' + (route.page === b.id + '/livro' ? ' active' : '') + '" href="#/' + b.id + '"><span class="num">◆</span>Visão geral do livro</a>';
        if (b.intro) html += '<a class="tree-link' + (route.page === b.intro ? ' active' : '') + '" href="#/' + b.intro + '"><span class="num">i</span>Antes de começar</a>';
        b.blocks.forEach(function (bl) {
          html += '<div class="tree-block-title"><span>Capítulos ' + bl.range[0] + '–' + bl.range[1] + '</span>' + (bl.available ? '' : '<span class="badge">Em breve</span>') + '</div>';
          if (!bl.available) return;
          bl.chapters.forEach(function (n) {
            var p = PAGES[b.id + '/' + n], id = b.id + '/' + n;
            html += '<a class="tree-link' + (route.page === id ? ' active' : '') + (state.read[id] ? ' read' : '') + '" href="#/' + id + '"><span class="num">' + n + '</span>' + esc(p.title) + '</a>';
          });
          bl.extra.forEach(function (pid) {
            html += '<a class="tree-link' + (route.page === pid ? ' active' : '') + '" href="#/' + pid + '"><span class="num">✦</span>' + esc(PAGES[pid].title) + '</a>';
          });
        });
        html += '<a class="tree-link' + (route.page === 'glossario/' + b.id ? ' active' : '') + '" href="#/glossario/' + b.id + '"><span class="num">א</span>Glossário hebraico</a>';
        html += '</div></div>';
      });
      html += '</div></div>';
    });
    $('#sideBody').innerHTML = html;
    var act = $('.tree-link.active', $('#sideBody'));
    if (act && act.scrollIntoView && window.innerWidth >= 1000) act.scrollIntoView({ block: 'nearest' });
  }
  function setSidebar(open) {
    $('#sidebar').classList.toggle('open', open);
    $('#scrim').hidden = !open;
    $('#menuBtn').setAttribute('aria-expanded', open);
  }

  /* ---------- rotas ---------- */
  function parseRoute() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean).map(decodeURIComponent);
    var r = { parts: parts };
    if (!parts.length) { r.view = 'home'; r.page = 'home'; return r; }
    if (parts[0] === 'glossario') { r.view = 'glossary'; r.book = parts[1] || 'genesis'; r.page = 'glossario/' + r.book; return r; }
    r.book = parts[0];
    if (!BOOKS[r.book]) { r.view = 'home'; r.page = 'home'; return r; }
    if (parts.length === 1) { r.view = 'book'; r.page = r.book + '/livro'; return r; }
    var pid = r.book + '/' + parts[1];
    if (!PAGES[pid]) { r.view = 'book'; r.page = r.book + '/livro'; return r; }
    r.page = pid; r.view = PAGES[pid].type === 'chapter' ? 'chapter' : 'article';
    r.tab = parts[2] || null; r.arg = parts[3] || null;
    return r;
  }
  function go(hash) { if (location.hash === hash) onRoute(); else location.hash = hash; }

  var cleanups = [];
  function runCleanups() { disposeVisuals(); cur = null; cleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }

  function crumbs(list) {
    $('#crumbs').innerHTML = list.map(function (c, i) {
      var last = i === list.length - 1;
      return (i ? '<span class="sep">›</span>' : '') + (last ? '<span class="cur">' + esc(c[0]) + '</span>' : '<a href="' + c[1] + '">' + esc(c[0]) + '</a>');
    }).join('');
  }

  function onRoute() {
    var r = parseRoute();
    hidePopover();
    setSidebar(false);
    var sameChapter = r.view === 'chapter' && onRoute.last && onRoute.last.page === r.page;
    if (sameChapter) { selectTab(r.tab || 'texto', r); onRoute.last = r; return; }
    runCleanups();
    renderSidebar(r);
    var v = $('#view');
    if (r.view === 'home') renderHome(v);
    else if (r.view === 'book') renderBook(v, BOOKS[r.book]);
    else if (r.view === 'chapter') renderChapter(v, r);
    else if (r.view === 'article') renderArticle(v, r);
    else if (r.view === 'glossary') renderGlossary(v, r);
    onRoute.last = r;
    if (!(r.view === 'chapter' && r.arg)) window.scrollTo(0, 0);
    if (r.page !== 'home') { state.lastPage = location.hash; save(); }
    updateProgress();
  }

  /* ---------- início ---------- */
  function coverSvg(n, el) {
    if (window.VK && VK.covers[n]) {
      try {
        VK.covers[n](el);
        var sv = el.querySelector('svg');
        if (sv) { sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.style.height = '100%'; sv.style.maxHeight = 'none'; }
        return true;
      } catch (e) { console.error(e); }
    }
    return false;
  }
  function renderHome(v) {
    crumbs([['Início', '#/']]);
    document.title = CONFIG.siteName;
    var g = BOOKS.genesis, total = chapterPages('genesis').length, rc = readCount('genesis');
    var cont = '';
    if (state.lastPage && state.lastPage !== '#/') {
      var lp = state.lastPage.replace(/^#\//, '').split('/'), label = 'Continuar a leitura';
      var page = PAGES[lp[0] + '/' + lp[1]];
      if (page) label = (BOOKS[lp[0]] ? BOOKS[lp[0]].name + ' · ' : '') + (page.type === 'chapter' ? 'Capítulo ' + page.n + ': ' + page.title : page.title);
      cont = '<a class="continue" href="' + esc(state.lastPage) + '"><span class="c-ico"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg></span><span><small>Continuar de onde parou</small><b>' + esc(label) + '</b></span></a>';
    }
    var html = '<section class="hero"><div class="wrap-wide"><div class="heb-big" aria-hidden="true">בְּרֵאשִׁית</div>' +
      '<div class="kicker">Biblioteca de estudos</div><h1>As Escrituras lidas a partir das línguas originais</h1>' +
      '<p>Cada capítulo traz o texto reescrito com o sentido que as palavras tinham na época, as palavras-chave em hebraico, o contexto histórico, a tradição judaica e a cristã, e visualizações para ver o que você está lendo.</p>' +
      cont + '</div></section><div class="wrap-wide">';
    html += '<div class="section-title">Em estudo agora</div>' +
      '<a class="featured" href="#/genesis"><div class="f-art" id="featArt"></div><div class="f-body"><span class="heb">' + esc(g.heb) + '</span>' +
      '<h3>Gênesis</h3><p>' + esc(g.description) + '</p><div class="meter" title="Capítulos lidos"><span style="width:' + (total ? rc / g.chapters * 100 : 0) + '%"></span></div>' +
      '<small style="font:13px var(--font-ui);color:var(--muted)">' + total + ' de ' + g.chapters + ' capítulos disponíveis · ' + rc + ' lidos</small>' +
      '<div class="btn-row"><span class="btn">' + (rc ? 'Continuar' : 'Começar a ler') + '</span></div></div></a>';
    DATA.library.forEach(function (grp) {
      html += '<div class="section-title">' + esc(grp.name) + '</div><div class="book-grid">';
      grp.books.forEach(function (b) {
        if (b.available) html += '<a class="book-tile avail" href="#/' + b.id + '"><span class="badge ok">Disponível</span><span class="heb">' + esc(b.heb || '') + '</span><b>' + esc(b.name) + '</b><small>' + b.chapters + ' capítulos</small></a>';
        else html += '<div class="book-tile locked" aria-disabled="true"><span class="badge">Em breve</span><b>' + esc(b.name) + '</b><small>' + b.chapters + ' capítulos</small></div>';
      });
      html += '</div>';
    });
    html += '<p class="footer-note">Conteúdo protegido. Este leitor é de uso pessoal do assinante.</p></div>';
    v.innerHTML = html;
    var art = $('#featArt');
    if (!coverSvg(1, art)) art.style.background = 'linear-gradient(135deg, var(--indigo), var(--accent))';
  }

  /* ---------- livro ---------- */
  function renderBook(v, b) {
    crumbs([['Início', '#/'], [b.name, '#/' + b.id]]);
    document.title = b.name + ' · ' + CONFIG.siteName;
    var html = '<section class="hero"><div class="wrap-wide"><div class="heb-big" aria-hidden="true">' + esc(b.heb) + '</div><div class="kicker">' + esc(b.groupName) + '</div>' +
      '<h1>' + esc(b.name) + '</h1><p><b>' + esc(b.hebName) + '</b>, "' + esc(b.meaning) + '". ' + esc(b.description) + '</p>' +
      '<div class="btn-row">' + (b.intro ? '<a class="btn" href="#/' + b.intro + '">Antes de começar</a>' : '') +
      '<a class="btn ghost" href="#/' + b.id + '/1">Capítulo 1</a><a class="btn ghost" href="#/glossario/' + b.id + '">Glossário hebraico</a></div></div></section><div class="wrap-wide"><div class="section-title">Capítulos</div>';
    b.blocks.forEach(function (bl) {
      if (!bl.available) {
        html += '<div class="block-card locked"><div class="block-head"><h3>Capítulos ' + bl.range[0] + ' a ' + bl.range[1] + '</h3><span class="badge">Em breve</span></div><div class="locked-chips">';
        for (var i = bl.range[0]; i <= bl.range[1]; i++) html += '<span>' + i + '</span>';
        html += '</div></div>';
        return;
      }
      html += '<div class="block-card"><div class="block-head"><h3>Capítulos ' + bl.range[0] + ' a ' + bl.range[1] + '</h3><span class="badge ok">Disponível</span></div><div class="ch-grid">';
      bl.chapters.forEach(function (n) {
        var p = PAGES[b.id + '/' + n], id = b.id + '/' + n;
        html += '<a class="ch-tile' + (state.read[id] ? ' read' : '') + '" href="#/' + id + '"><span class="n">' + n + '</span><span><b>' + esc(p.title) + '</b><small>' + esc(p.range) + ' · ' + p.verses + ' versículos</small></span></a>';
      });
      bl.extra.forEach(function (pid) {
        html += '<a class="ch-tile" href="#/' + pid + '"><span class="n">✦</span><span><b>' + esc(PAGES[pid].title) + '</b><small>' + esc(PAGES[pid].kicker || '') + '</small></span></a>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    v.innerHTML = html;
  }

  /* ---------- capítulo ---------- */
  var TABS = [
    { id: 'texto', label: 'Texto', ico: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 5h14M5 10h14M5 15h10M5 20h7" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>' },
    { id: 'palavras', label: 'Palavras do original', short: 'Palavras', ico: '<span style="font-family:var(--font-heb);font-size:17px;line-height:1">א</span>' },
    { id: 'estudo', label: 'Estudo', ico: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 5.5C7 4 10 4 12 6c2-2 5-2 8-.5V19c-3-1.5-6-1.5-8 .5-2-2-5-2-8-.5z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>' },
    { id: 'visual', label: 'Visual', ico: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z M12 12l8-4.5 M12 12v9 M12 12L4 7.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/></svg>' }
  ];
  var cur = null;

  function renderChapter(v, r) {
    var p = PAGES[r.page], b = BOOKS[r.book];
    cur = { page: p, id: r.page, book: b, visualsRendered: false };
    crumbs([['Início', '#/'], [b.name, '#/' + b.id], ['Capítulo ' + p.n, '#/' + r.page]]);
    document.title = b.name + ' ' + p.n + ': ' + p.title + ' · ' + CONFIG.siteName;
    var vis = window.VK ? VK.list(p.n) : [];
    var counts = { texto: p.verses + ' v.', palavras: p.words.length, estudo: p.study.length, visual: vis.length };
    var html = '<header class="cover"><div class="cover-art" id="coverArt"></div><div class="wrap-wide cover-inner"><div class="kicker">' + esc(b.name) + ' · Capítulo ' + p.n + '</div>' +
      '<h1>' + esc(p.title) + '</h1><div class="range">' + esc(b.name) + ' ' + esc(p.range) + '</div></div></header>';
    html += '<nav class="tabs" aria-label="Partes do capítulo"><div class="tabs-inner" role="tablist">';
    TABS.forEach(function (t) {
      html += '<button class="tab" role="tab" type="button" id="tab-' + t.id + '" data-tab="' + t.id + '" aria-controls="pane-' + t.id + '" aria-selected="false">' + t.ico + '<span class="tl">' + t.label + '</span>' + (t.short ? '<span class="ts">' + t.short + '</span>' : '') + '<span class="count">' + counts[t.id] + '</span></button>';
    });
    html += '</div></nav>';

    /* texto */
    html += '<section class="pane wrap" id="pane-texto" role="tabpanel" aria-labelledby="tab-texto" hidden>';
    if (p.note) html += '<div class="note">' + p.note + '</div>';
    var vlist = p.text.filter(function (t) { return t.type === 'verse'; });
    html += '<button class="vjump-toggle" type="button" id="vjToggle" aria-expanded="false">Ir para o versículo ' + CHEV + '</button><div class="vjump" id="vjump" hidden>';
    vlist.forEach(function (t) { html += '<button type="button" data-goto="' + t.c + ':' + t.v + '">' + (t.c !== p.n ? t.c + ':' : '') + t.v + '</button>'; });
    html += '</div><div class="text" id="textBody">';
    p.text.forEach(function (t) {
      if (t.type === 'heading') html += '<h4 class="t-head">' + t.html + '</h4>';
      else if (t.type === 'para') html += '<p class="t-para">' + t.html + '</p>';
      else html += '<p class="verse' + (t.poetic ? ' poetic' : '') + '" id="v-' + t.c + '-' + t.v + '"><a class="vnum" href="#/' + r.page + '/texto/' + t.c + ':' + t.v + '" aria-label="Versículo ' + t.c + ':' + t.v + '">' + (t.c !== p.n ? t.c + ':' : '') + t.v + '</a><span class="vbody">' + t.html + '</span></p>';
    });
    html += '</div>' + pager(b, p) + '</section>';

    /* palavras */
    html += '<section class="pane wrap-wide" id="pane-palavras" role="tabpanel" aria-labelledby="tab-palavras" hidden><div class="words-tools"><input type="search" id="wordFilter" placeholder="Filtrar palavras…" aria-label="Filtrar palavras"></div><div class="words" id="words">';
    p.words.forEach(function (w, i) {
      html += '<article class="word" data-i="' + i + '" data-keys="' + esc(w.keys.join('|')) + '"><div class="w-heb" lang="he">' + w.heb + '</div><div class="w-pron">' + w.pron + '</div><div class="w-mean">' + w.mean + '</div></article>';
    });
    html += '</div>' + pager(b, p) + '</section>';

    /* estudo */
    html += '<section class="pane wrap" id="pane-estudo" role="tabpanel" aria-labelledby="tab-estudo" hidden><div class="study-tools"><button class="chip" type="button" id="openAll">Abrir todas as seções</button><button class="chip" type="button" id="closeAll">Fechar todas</button></div>';
    p.study.forEach(function (s, i) {
      var cls = 'sec' + (s.faith ? ' faith' : '') + (s.warning ? ' warning' : '');
      html += '<details class="' + cls + '" id="s-' + i + '"' + (i === 0 || s.faith ? ' open' : '') + '><summary><span class="s-n">' + (s.faith ? '✦' : s.warning ? '!' : i + 1) + '</span><span>' + s.title + '</span>' + CHEV + '</summary><div class="sec-body">' + s.html + '</div></details>';
    });
    html += pager(b, p) + '</section>';

    /* visual */
    html += '<section class="pane wrap-wide" id="pane-visual" role="tabpanel" aria-labelledby="tab-visual" hidden><div class="visuals" id="visuals">';
    if (!vis.length) html += '<div class="empty">As visualizações deste capítulo estão sendo preparadas.</div>';
    vis.forEach(function (d, i) {
      html += '<article class="vcard"><h3>' + esc(d.title) + (d.kind ? ' <span class="v-kind">' + esc({ '3d': '3D', svg: 'Interativo', mapa: 'Mapa' }[d.kind] || d.kind) + '</span>' : '') + '</h3>' +
        (d.caption ? '<p class="v-cap">' + esc(d.caption) + '</p>' : '') + '<div class="v-body" data-vi="' + i + '"></div></article>';
    });
    html += '</div>' + pager(b, p) + '</section>';

    v.innerHTML = html;
    if (!coverSvg(p.n, $('#coverArt'))) $('#coverArt').style.background = 'linear-gradient(135deg, var(--surface-2), var(--accent-soft))';

    $$('.tab', v).forEach(function (t) {
      t.addEventListener('click', function () { go('#/' + r.page + (t.dataset.tab === 'texto' ? '' : '/' + t.dataset.tab)); });
    });
    $('#vjToggle').addEventListener('click', function () {
      var j = $('#vjump'), open = j.hidden; j.hidden = !open; this.setAttribute('aria-expanded', open);
    });
    $('#vjump').addEventListener('click', function (e) {
      var b2 = e.target.closest('button[data-goto]'); if (b2) go('#/' + r.page + '/texto/' + b2.dataset.goto);
    });
    $('#openAll').addEventListener('click', function () { $$('#pane-estudo details').forEach(function (d) { d.open = true; }); });
    $('#closeAll').addEventListener('click', function () { $$('#pane-estudo details').forEach(function (d) { d.open = false; }); });
    $('#wordFilter').addEventListener('input', function () {
      var q = norm(this.value.trim());
      $$('#words .word').forEach(function (w) { w.style.display = !q || norm(w.textContent).indexOf(q) >= 0 ? '' : 'none'; });
    });
    var mr = $('[data-markread]', v);
    $$('[data-markread]', v).forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.read[r.page] = !state.read[r.page]; save();
        $$('[data-markread]', v).forEach(function (x) { x.textContent = state.read[r.page] ? '✓ Capítulo lido' : 'Marcar como lido'; x.classList.toggle('ghost', !state.read[r.page]); });
        renderSidebar(r);
        toast(state.read[r.page] ? 'Capítulo marcado como lido.' : 'Marcação removida.');
      });
    });
    void mr;
    selectTab(r.tab || 'texto', r);
  }

  function pager(b, p) {
    var list = chapterPages(b.id), i = list.indexOf(p), prev = list[i - 1], next = list[i + 1];
    var read = state.read[b.id + '/' + p.n];
    var h = '<div class="mark-read"><button class="btn' + (read ? '' : ' ghost') + '" type="button" data-markread="1">' + (read ? '✓ Capítulo lido' : 'Marcar como lido') + '</button></div><div class="pager">';
    h += prev ? '<a class="prev" href="#/' + b.id + '/' + prev.n + '"><small>← Capítulo anterior</small><b>' + prev.n + '. ' + esc(prev.title) + '</b></a>' : (b.intro ? '<a class="prev" href="#/' + b.intro + '"><small>← Introdução</small><b>Antes de começar</b></a>' : '<span></span>');
    if (next) h += '<a class="next" href="#/' + b.id + '/' + next.n + '"><small>Próximo capítulo →</small><b>' + next.n + '. ' + esc(next.title) + '</b></a>';
    else {
      var bl = b.blocks.filter(function (x) { return x.id === p.block; })[0];
      if (bl && bl.extra.length) h += '<a class="next" href="#/' + bl.extra[0] + '"><small>Síntese →</small><b>' + esc(PAGES[bl.extra[0]].title) + '</b></a>';
    }
    return h + '</div>';
  }

  function selectTab(tab, r) {
    if (!cur || !TABS.some(function (t) { return t.id === tab; })) tab = 'texto';
    $$('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.tab === tab); });
    $$('.pane').forEach(function (p) { p.hidden = p.id !== 'pane-' + tab; });
    state.lastTab = tab;
    if (tab !== 'visual') disposeVisuals();
    if (tab === 'visual') renderVisuals();
    var tabsEl = $('.tabs');
    if (tab === 'texto' && r && r.arg) {
      var m = r.arg.indexOf(':') > 0 ? r.arg.split(':') : [cur.page.n, r.arg], el = $('#v-' + m[0] + '-' + m[1]);
      if (el) {
        setTimeout(function () {
          el.scrollIntoView({ block: 'center', behavior: 'smooth' });
          el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 2200);
        }, 60);
        return;
      }
    }
    if (tab === 'estudo' && r && r.arg != null) {
      var d = $('#s-' + r.arg);
      if (d) { d.open = true; d.classList.add('hit'); setTimeout(function () { d.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); setTimeout(function () { d.classList.remove('hit'); }, 2500); return; }
    }
    if (tab === 'palavras' && r && r.arg != null) {
      var w = $('#words .word[data-i="' + r.arg + '"]');
      if (w) { w.classList.add('hit'); setTimeout(function () { w.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); setTimeout(function () { w.classList.remove('hit'); }, 2500); return; }
    }
    if (tabsEl) {
      var top = $('.cover').offsetHeight + $('.topbar').offsetHeight * 0;
      if (window.scrollY > top) window.scrollTo(0, top);
    }
  }

  var visualCleanups = [];
  function disposeVisuals() {
    visualCleanups.splice(0).forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
    $$('#visuals .v-body').forEach(function (b) { b.innerHTML = ''; });
    if (cur) cur.visualsRendered = false;
  }
  function renderVisuals() {
    if (!cur || cur.visualsRendered || !window.VK) return;
    cur.visualsRendered = true;
    var defs = VK.list(cur.page.n);
    var ctx = { goToVerse: function (c, vv) { var pg = DATA.verseIndex[cur.book.id][c + ':' + vv]; if (pg) go('#/' + cur.book.id + '/' + pg + '/texto/' + c + ':' + vv); } };
    $$('#visuals .v-body').forEach(function (body) {
      var d = defs[+body.dataset.vi];
      body.addEventListener('click', function (e) {
        var a = e.target.closest('[data-verse]');
        if (a) { e.preventDefault(); var m = a.getAttribute('data-verse').split(':'); ctx.goToVerse(+m[0], +m[1]); }
      });
      try {
        var c = d.render(body, ctx);
        if (typeof c === 'function') visualCleanups.push(c);
      } catch (e) {
        console.error(e);
        body.innerHTML = '<p class="v-err">Não foi possível mostrar esta visualização neste aparelho.</p>';
      }
    });
  }

  /* ---------- artigo ---------- */
  function renderArticle(v, r) {
    var p = PAGES[r.page], b = BOOKS[r.book];
    crumbs([['Início', '#/'], [b.name, '#/' + b.id], [p.title, '#/' + r.page]]);
    document.title = p.title + ' · ' + b.name + ' · ' + CONFIG.siteName;
    var html = '<div class="wrap art"><header class="art-head"><div class="kicker">' + esc(b.name) + (p.kicker ? ' · ' + strip(p.kicker) : '') + '</div><h1>' + esc(p.title) + '</h1>' +
      (p.lead ? '<p class="lead">' + p.lead + '</p>' : '') + '</header>';
    p.sections.forEach(function (s, i) {
      html += '<details class="sec" id="s-' + i + '" open><summary><span class="s-n">' + (i + 1) + '</span><span>' + s.title + '</span>' + CHEV + '</summary><div class="sec-body">' + s.html + '</div></details>';
    });
    var first = chapterPages(b.id)[0];
    if (r.page === b.intro && first) html += '<div class="pager"><span></span><a class="next" href="#/' + b.id + '/' + first.n + '"><small>Começar →</small><b>Capítulo ' + first.n + ': ' + esc(first.title) + '</b></a></div>';
    else html += '<div class="pager"><a class="prev" href="#/' + b.id + '"><small>← Voltar</small><b>Capítulos de ' + esc(b.name) + '</b></a></div>';
    v.innerHTML = html + '</div>';
  }

  /* ---------- glossário ---------- */
  function renderGlossary(v, r) {
    var b = BOOKS[r.book], list = (DATA.glossary[r.book] || []);
    crumbs([['Início', '#/'], [b.name, '#/' + b.id], ['Glossário', '#/glossario/' + b.id]]);
    document.title = 'Glossário hebraico · ' + b.name;
    var html = '<div class="wrap-wide"><header class="art-head"><div class="kicker">' + esc(b.name) + '</div><h1>Glossário hebraico</h1><p class="lead">' + list.length +
      ' palavras explicadas ao longo dos capítulos, com a pronúncia e o sentido que tinham na época.</p></header><div class="words-tools"><input type="search" id="glFilter" placeholder="Filtrar: aliança, sopro, tehom…" aria-label="Filtrar o glossário"></div><div id="glList">';
    var letter = '';
    list.forEach(function (w) {
      var L = norm(strip(w.pron)).replace(/[^a-z]/g, '').charAt(0).toUpperCase() || '·';
      if (L !== letter) { if (letter) html += '</div>'; letter = L; html += '<div class="gl-letter">' + L + '</div><div class="words">'; }
      html += '<article class="word gl-item"><div class="w-heb" lang="he">' + w.heb + '</div><div class="w-pron">' + w.pron + '</div><div class="w-mean">' + w.mean + '</div><a class="ch" href="#/' + r.book + '/' + w.ch + '/palavras">Capítulo ' + w.ch + ' →</a></article>';
    });
    if (letter) html += '</div>';
    v.innerHTML = html + '</div></div>';
    $('#glFilter').addEventListener('input', function () {
      var q = norm(this.value.trim());
      $$('#glList .word').forEach(function (w) { w.style.display = !q || norm(w.textContent).indexOf(q) >= 0 ? '' : 'none'; });
      $$('#glList .gl-letter').forEach(function (h) { var g = h.nextElementSibling; h.style.display = $$('.word', g).some(function (w) { return w.style.display !== 'none'; }) ? '' : 'none'; });
    });
  }

  /* ---------- termos e referências ---------- */
  function findTerm(key) {
    if (cur && cur.page) {
      for (var i = 0; i < cur.page.words.length; i++) if (cur.page.words[i].keys.indexOf(key) >= 0) return { w: cur.page.words[i], ch: cur.page.n, i: i };
    }
    var g = (DATA.glossary.genesis || []).filter(function (x) { return x.key === key; })[0];
    return g ? { w: g, ch: g.ch } : null;
  }
  function showPopover(target, html) {
    var pop = $('#popover');
    pop.innerHTML = html; pop.hidden = false;
    var r = target.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var x = Math.min(Math.max(10, r.left + r.width / 2 - pw / 2), window.innerWidth - pw - 10);
    var y = r.bottom + 10; if (y + ph > window.innerHeight - 10) y = Math.max(10, r.top - ph - 10);
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function hidePopover() { var p = $('#popover'); if (p) p.hidden = true; }

  document.addEventListener('click', function (e) {
    var term = e.target.closest('em.term');
    if (term) {
      e.preventDefault();
      var f = findTerm(term.dataset.t);
      if (f) {
        var more = '#/genesis/' + f.ch + '/palavras' + (f.i != null ? '/' + f.i : '');
        showPopover(term, '<div class="p-heb" lang="he">' + f.w.heb + '</div><div class="p-pron">' + f.w.pron + '</div><div>' + f.w.mean + '</div><a class="p-more" href="' + more + '">Ver nas palavras do capítulo ' + f.ch + ' →</a>');
      }
      return;
    }
    var vr = e.target.closest('a.vref');
    if (vr) {
      e.preventDefault();
      var c = vr.dataset.c, vv = vr.dataset.v, pg = DATA.verseIndex.genesis[c + ':' + vv];
      if (pg) go('#/genesis/' + pg + '/texto/' + c + ':' + vv);
      return;
    }
    if (!e.target.closest('#popover')) hidePopover();
    if (!e.target.closest('#settings') && !e.target.closest('#settingsBtn')) closeSettings();
  });
  window.addEventListener('scroll', function () { hidePopover(); updateProgress(); }, { passive: true });

  function updateProgress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    $('#progress span').style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
  }

  /* ---------- busca ---------- */
  var INDEX = null;
  function buildIndex() {
    INDEX = [];
    Object.keys(PAGES).forEach(function (id) {
      var p = PAGES[id], book = id.split('/')[0];
      if (p.type === 'chapter') {
        p.text.forEach(function (t) { if (t.type === 'verse') INDEX.push({ label: 'Gênesis ' + t.c + ':' + t.v, href: '#/' + id + '/texto/' + t.c + ':' + t.v, text: strip(t.html) }); });
        p.words.forEach(function (w, i) { INDEX.push({ label: 'Cap. ' + p.n + ' · Palavra: ' + strip(w.pron), href: '#/' + id + '/palavras/' + i, text: strip(w.pron) + ' — ' + strip(w.mean) }); });
        p.study.forEach(function (s, i) { INDEX.push({ label: 'Cap. ' + p.n + ' · Estudo: ' + strip(s.title), href: '#/' + id + '/estudo/' + i, text: strip(s.title) + '. ' + strip(s.html) }); });
      } else if (p.type === 'article') {
        p.sections.forEach(function (s, i) { INDEX.push({ label: p.title + ' · ' + strip(s.title), href: '#/' + id, text: strip(s.title) + '. ' + strip(s.html) }); });
      }
      void book;
    });
    INDEX.forEach(function (x) { x.n = norm(x.text); x.nl = norm(x.label); });
  }
  function doSearch(q) {
    var out = $('#searchResults');
    q = q.trim();
    if (q.length < 2) { out.innerHTML = '<div class="sr-empty">Digite pelo menos duas letras.</div>'; return; }
    if (!INDEX) buildIndex();
    var nq = norm(q), res = [];
    INDEX.forEach(function (x) {
      var i = x.n.indexOf(nq), il = x.nl.indexOf(nq);
      if (i >= 0 || il >= 0) res.push({ x: x, i: i, score: (il >= 0 ? 0 : 1) + (x.label.indexOf('Estudo') > 0 ? 0.2 : 0) });
    });
    res.sort(function (a, b) { return a.score - b.score; });
    if (!res.length) { out.innerHTML = '<div class="sr-empty">Nada encontrado para “' + esc(q) + '”.</div>'; return; }
    out.innerHTML = res.slice(0, 60).map(function (r) {
      var t = r.x.text, i = r.i < 0 ? 0 : r.i, s = Math.max(0, i - 60), snip = (s ? '…' : '') + t.substr(s, 190) + (t.length > s + 190 ? '…' : '');
      var ns = norm(snip), k = ns.indexOf(nq), marked = k >= 0 ? esc(snip.substr(0, k)) + '<mark>' + esc(snip.substr(k, q.length)) + '</mark>' + esc(snip.substr(k + q.length)) : esc(snip);
      return '<a class="sr" href="' + r.x.href + '"><small>' + esc(r.x.label) + '</small><span>' + marked + '</span></a>';
    }).join('') + (res.length > 60 ? '<div class="sr-empty">Mostrando 60 de ' + res.length + ' resultados. Refine a busca.</div>' : '');
  }
  function openSearch() { $('#search').hidden = false; var i = $('#searchInput'); i.focus(); i.select(); doSearch(i.value); }
  function closeSearch() { $('#search').hidden = true; }

  /* ---------- ajustes ---------- */
  function closeSettings() { $('#settings').hidden = true; $('#settingsBtn').setAttribute('aria-expanded', 'false'); }

  /* ---------- inicialização ---------- */
  function init() {
    document.getElementById('brandName').textContent = CONFIG.siteName;
    applyPrefs();
    protect();
    $('#menuBtn').addEventListener('click', function () { setSidebar(!$('#sidebar').classList.contains('open')); });
    $('#closeSide').addEventListener('click', function () { setSidebar(false); });
    $('#scrim').addEventListener('click', function () { setSidebar(false); });
    $('#sideBody').addEventListener('click', function (e) {
      var gb = e.target.closest('.tree-group > button');
      if (gb) { var g = gb.parentNode, o = !g.classList.contains('open'); g.classList.toggle('open', o); gb.setAttribute('aria-expanded', o); state.openGroups = state.openGroups || {}; state.openGroups[g.dataset.g] = o; save(); return; }
      var bh = e.target.closest('.tree-book:not(.locked) > .tree-book-head');
      if (bh) { var bk = bh.parentNode, ob = !bk.classList.contains('open'); bk.classList.toggle('open', ob); bh.setAttribute('aria-expanded', ob); state.openBooks = state.openBooks || {}; state.openBooks[bk.dataset.b] = ob; save(); }
    });
    $('#settingsBtn').addEventListener('click', function (e) {
      e.stopPropagation();
      var s = $('#settings'), open = s.hidden; s.hidden = !open; this.setAttribute('aria-expanded', open);
    });
    $('#themeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.theme = b.dataset.theme; save(); applyPrefs();
      if (cur && cur.visualsRendered) { disposeVisuals(); renderVisuals(); }
      if (cur && cur.page) { var ca = $('#coverArt'); if (ca) { ca.innerHTML = ''; coverSvg(cur.page.n, ca); } }
    });
    $('#fontSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-fs]'); if (!b) return;
      state.fontScale = Math.max(80, Math.min(150, (state.fontScale || 100) + (+b.dataset.fs) * 10)); save(); applyPrefs();
    });
    $('#termSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; state.terms = b.dataset.terms; save(); applyPrefs();
    });
    $('#searchBtn').addEventListener('click', openSearch);
    $('#searchClose').addEventListener('click', closeSearch);
    var st; $('#searchInput').addEventListener('input', function () { var v = this.value; clearTimeout(st); st = setTimeout(function () { doSearch(v); }, 120); });
    $('#searchResults').addEventListener('click', function (e) { if (e.target.closest('a.sr')) closeSearch(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeSearch(); closeSettings(); hidePopover(); setSidebar(false); }
      if (e.key === '/' && !(e.target.tagName === 'INPUT')) { e.preventDefault(); openSearch(); }
    });
    window.addEventListener('hashchange', onRoute);
    window.addEventListener('resize', function () { applyPrefs(); });
    onRoute();
  }
  init();
})();
