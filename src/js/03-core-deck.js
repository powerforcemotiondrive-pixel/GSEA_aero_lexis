// Core Hub Renderer, Global Lexicon Search & Persistent Slide-Over Drawer
(function () {
  var activeCardIdx = null;
  var activeTab = 'lexicon';
  var searchQuery = '';

  function getDomainMastered(domainId) {
    var d = window.AERO_LEXIS_DATA || {};
    var terms = (d.lexicon || []).filter(function (t) { return t.domain === domainId; });
    var done = terms.filter(function (t) { return !!(window.AERO_PROGRESS.masteredTerms[t.id]); }).length;
    return { done: done, total: terms.length };
  }

  window.renderHubHome = function () {
    var app = document.getElementById('app');
    if (!app) return;
    var d = window.AERO_LEXIS_DATA || {};
    var stats = window.AERO_SCORM.getStats();
    var cards = window.AERO_CONFIG.getCards();

    var pill = document.getElementById('header-mastery-pill');
    if (pill) pill.textContent = 'Mastery: ' + stats.composite + '%';

    var cardsHtml = cards.map(function (c) {
      var progressBadge = c.meta;
      if (c.kind === 'domain') {
        var m = getDomainMastered(c.domainId);
        progressBadge = m.done + ' / ' + m.total + ' Mastered';
      }
      return '<article onclick="window.openCardDrawer(' + c.idx + ')" class="group bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md hover:border-slate-300 transition-all cursor-pointer flex flex-col">' +
        '<div class="relative h-36 bg-slate-900 overflow-hidden">' +
          '<img src="' + window.escHtml(c.image) + '" alt="' + window.escHtml(c.title) + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">' +
          '<div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent"></div>' +
          '<div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">' +
            '<span class="font-mono text-[10px] font-black px-2 py-0.5 rounded bg-slate-950/80 text-white border border-white/20">CARD ' + window.escHtml(c.cardNum) + '</span>' +
            '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500 text-white">' + window.escHtml(c.tag) + '</span>' +
          '</div>' +
          '<div class="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">' +
            '<h3 class="text-sm font-black text-white leading-snug">' + window.escHtml(c.title) + '</h3>' +
          '</div>' +
        '</div>' +
        '<div class="p-4 flex-1 flex flex-col justify-between space-y-3">' +
          '<p class="text-xs text-slate-600 leading-relaxed line-clamp-2">' + window.escHtml(c.subtitle) + '</p>' +
          '<div class="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">' +
            '<span class="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">' + window.escHtml(progressBadge) + '</span>' +
            '<span class="text-xs font-bold text-amber-700 group-hover:translate-x-0.5 transition-transform">Open &rarr;</span>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    var searchHtml = '';
    if (searchQuery.trim().length >= 2) {
      var q = searchQuery.trim().toLowerCase();
      var hits = (d.lexicon || []).filter(function (t) {
        return t.term.toLowerCase().indexOf(q) !== -1 ||
          t.definition.toLowerCase().indexOf(q) !== -1 ||
          (t.collocations || []).join(' ').toLowerCase().indexOf(q) !== -1;
      }).slice(0, 12);

      searchHtml = '<div class="bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs space-y-3">' +
        '<div class="flex items-center justify-between">' +
          '<span class="font-mono text-xs font-bold text-slate-700 uppercase">Instant Lexicon Matches (' + hits.length + (hits.length === 12 ? '+' : '') + ')</span>' +
          '<button type="button" onclick="window.clearLexiconSearch()" class="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer">Clear Search</button>' +
        '</div>' +
        (hits.length === 0
          ? '<p class="text-xs text-slate-500">No terms matched &ldquo;' + window.escHtml(searchQuery) + '&rdquo;.</p>'
          : '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' +
              hits.map(function (t) {
                return '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-2">' +
                  '<div class="min-w-0">' +
                    '<div class="flex items-center gap-2 flex-wrap">' +
                      '<strong class="text-xs font-black text-slate-900">' + window.escHtml(t.term) + '</strong>' +
                      '<span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">' + window.escHtml(t.cefrLevel) + '</span>' +
                      '<span class="font-mono text-[10px] text-slate-500">' + window.escHtml(t.domain) + '</span>' +
                    '</div>' +
                    '<p class="text-[11px] text-slate-600 mt-1 leading-snug">' + window.escHtml(t.definition) + '</p>' +
                  '</div>' +
                  '<button type="button" onclick="window.speakAeroTerm(\'' + window.escHtml(t.term).replace(/'/g, '&#39;') + '\')" class="px-2 py-1 rounded bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0">Listen</button>' +
                '</div>';
              }).join('') +
            '</div>') +
      '</div>';
    }

    app.innerHTML =
      '<section class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">' +
        '<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">' +
          '<div class="space-y-1">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300/60">AVIA-204 &bull; OPERATIONAL TECHNICAL ENGLISH</span>' +
              '<span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">' + stats.masteredCount + ' / ' + stats.totalTerms + ' TERMS MASTERED</span>' +
            '</div>' +
            '<h2 class="text-lg sm:text-xl font-black text-slate-900">12-Card Interactive Vocabulary &amp; Operational Practice Deck</h2>' +
            '<p class="text-xs text-slate-600">Select any aviation domain (Cards 01–09), explore interactive technical blueprints (Card 10), train on sorting &amp; report labs (Card 11), or take a timed exam (Card 12).</p>' +
          '</div>' +
          '<div class="flex items-center gap-2 w-full lg:w-80 shrink-0">' +
            '<input id="global-lex-search" type="search" value="' + window.escHtml(searchQuery) + '" oninput="window.onLexiconSearch(this.value)" placeholder="Search 306 terms (e.g. pitot, windshear)..." class="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs text-slate-900">' +
          '</div>' +
        '</div>' +
        '<div class="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">' +
          '<div class="h-full bg-amber-600 rounded-full transition-all duration-300" style="width:' + stats.composite + '%"></div>' +
        '</div>' +
        '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-base font-black text-slate-900">' + stats.totalTerms + '</div><div class="text-[11px] text-slate-500">Curated Terms</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-base font-black text-slate-900">' + stats.quizDone + ' / ' + stats.quizTotal + '</div><div class="text-[11px] text-slate-500">Scenario Quizzes</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-base font-black text-slate-900">' + stats.gapDone + ' / ' + stats.gapTotal + '</div><div class="text-[11px] text-slate-500">Cloze Reports</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-base font-black text-emerald-700">' + stats.composite + '%</div><div class="text-[11px] text-slate-500">Composite Mastery</div></div>' +
        '</div>' +
      '</section>' +
      searchHtml +
      '<section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">' +
        cardsHtml +
      '</section>';
  };

  window.onLexiconSearch = function (val) {
    searchQuery = val || '';
    window.renderHubHome();
    var inp = document.getElementById('global-lex-search');
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(searchQuery.length, searchQuery.length); } catch (e) {}
    }
  };

  window.clearLexiconSearch = function () {
    searchQuery = '';
    window.renderHubHome();
  };

  window.openCardDrawer = function (cardIdx, preferredTab) {
    var cards = window.AERO_CONFIG.getCards();
    var card = cards[cardIdx];
    if (!card) return;
    activeCardIdx = cardIdx;

    if (preferredTab) {
      activeTab = preferredTab;
    } else if (card.kind === 'domain') {
      activeTab = 'lexicon';
    } else if (card.kind === 'diagrams') {
      activeTab = 'explore';
    } else if (card.kind === 'labs') {
      activeTab = 'triage';
    } else {
      activeTab = 'exam';
    }

    var overlay = document.getElementById('drawer-overlay');
    var panel = document.getElementById('drawer-panel');
    if (overlay && overlay.classList.contains('hidden')) {
      overlay.classList.remove('hidden');
    }
    if (panel && panel.classList.contains('hidden')) {
      panel.classList.remove('hidden');
      panel.classList.add('drawer-panel-enter');
    }
    document.body.classList.add('overflow-hidden');

    window.renderDrawerView();
  };

  window.switchDrawerTab = function (tabId) {
    activeTab = tabId;
    window.renderDrawerView();
  };

  window.closeDrawer = function () {
    var overlay = document.getElementById('drawer-overlay');
    var panel = document.getElementById('drawer-panel');
    if (overlay) overlay.classList.add('hidden');
    if (panel) {
      panel.classList.add('hidden');
      panel.classList.remove('drawer-panel-enter');
    }
    document.body.classList.remove('overflow-hidden');
    activeCardIdx = null;
    window.renderHubHome();
  };

  window.toggleDrawerFullscreen = function () {
    var panel = document.getElementById('drawer-panel');
    if (!panel) return;
    var isFull = panel.classList.toggle('max-w-full');
    panel.classList.toggle('max-w-[1140px]', !isFull);
    var btn = document.getElementById('drawer-fullscreen-btn');
    if (btn) btn.textContent = isFull ? 'Exit Fullscreen' : 'Fullscreen';
  };

  window.renderDrawerView = function () {
    if (activeCardIdx === null) return;
    var cards = window.AERO_CONFIG.getCards();
    var card = cards[activeCardIdx];
    if (!card) return;

    var tagEl = document.getElementById('drawer-tag');
    var titleEl = document.getElementById('drawer-title');
    var tabsEl = document.getElementById('drawer-tabs');
    var bodyEl = document.getElementById('drawer-body');
    if (tagEl) tagEl.textContent = 'CARD ' + card.cardNum + ' • ' + card.tag;
    if (titleEl) titleEl.textContent = card.title;

    var tabs = [];
    if (card.kind === 'domain') {
      tabs = [
        { id: 'lexicon', label: 'Lexicon & Audio' },
        { id: 'quiz', label: 'Scenario Quiz' },
        { id: 'collocations', label: 'Collocations' },
        { id: 'gapfills', label: 'Gap-Fill Reports' },
        { id: 'odd', label: 'Odd-One-Out' }
      ];
    } else if (card.kind === 'diagrams') {
      tabs = [
        { id: 'explore', label: 'Explore Blueprints' },
        { id: 'spotter', label: 'Spotter Test Mode' }
      ];
    } else if (card.kind === 'labs') {
      tabs = [
        { id: 'triage', label: 'Sorting Boards (6)' },
        { id: 'all-collocations', label: 'Collocation Lab (72)' },
        { id: 'all-gaps', label: 'Operational Reports (18)' },
        { id: 'all-odd', label: 'Odd-One-Out (24)' }
      ];
    } else {
      tabs = [
        { id: 'exam', label: 'Timed Exam Engine' },
        { id: 'progress', label: 'Progress & Teacher Report' }
      ];
    }

    if (tabsEl) {
      tabsEl.innerHTML = tabs.map(function (t) {
        var activeCls = activeTab === t.id
          ? 'bg-slate-900 text-white border-slate-900'
          : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
        return '<button type="button" onclick="window.switchDrawerTab(\'' + t.id + '\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ' + activeCls + '">' + window.escHtml(t.label) + '</button>';
      }).join('');
    }

    if (!bodyEl) return;
    bodyEl.scrollTop = 0;

    if (card.kind === 'domain') {
      window.renderDomainDrawer(card, activeTab, bodyEl);
    } else if (card.kind === 'diagrams') {
      window.renderDiagramsDrawer(activeTab, bodyEl);
    } else if (card.kind === 'labs') {
      window.renderLabsDrawer(activeTab, bodyEl);
    } else {
      window.renderExamProgressDrawer(activeTab, bodyEl);
    }
  };
})();
