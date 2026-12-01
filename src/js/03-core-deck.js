// Core 690px Cockpit Deck Renderer, Contents Menu, Card 00 Student Guide & Slide-Over Drawer
(function () {
  var selectedDeckIdx = 0;
  var activeCardIdx = null;
  var activeTab = 'lexicon';
  var searchQuery = '';

  function getDomainMastered(domainId) {
    var d = window.AERO_LEXIS_DATA || {};
    var terms = (d.lexicon || []).filter(function (t) { return t.domain === domainId; });
    var done = terms.filter(function (t) { return !!window.AERO_PROGRESS.masteredTerms[t.id]; }).length;
    return { done: done, total: terms.length };
  }

  function updateSectionButtons(idx) {
    var activeSection = idx === 0 ? 'start' : (idx <= 9 ? 'domains' : 'labs');
    var map = {
      start: document.getElementById('sec-btn-start'),
      domains: document.getElementById('sec-btn-domains'),
      labs: document.getElementById('sec-btn-labs')
    };
    Object.keys(map).forEach(function (key) {
      var btn = map[key];
      if (!btn) return;
      if (key === activeSection) {
        btn.className = 'px-2.5 py-1 rounded-md text-[11px] font-black cursor-pointer transition-colors bg-sky-600 text-white shadow-xs';
      } else {
        btn.className = 'px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors text-sky-100/80 hover:text-white hover:bg-white/10';
      }
    });
  }

  function renderSidebarMenu(cards) {
    var menuEl = document.getElementById('deck-menu');
    if (!menuEl) return;

    menuEl.innerHTML = cards.map(function (c) {
      var isActive = c.idx === selectedDeckIdx && searchQuery.trim().length < 2;
      var stripCls = isActive
        ? 'bg-sky-800 text-white border-sky-800 shadow-xs'
        : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:bg-sky-50/50';
      var numCls = isActive
        ? 'bg-sky-500 text-white'
        : 'bg-slate-100 text-slate-600 border border-slate-200';
      var rightTag = '';
      if (c.kind === 'domain') {
        var m = getDomainMastered(c.domainId);
        var mCls = isActive ? 'text-sky-200' : 'text-slate-500';
        rightTag = '<span class="font-mono text-[10px] font-bold shrink-0 ' + mCls + '">' + m.done + '/' + m.total + '</span>';
      } else if (c.kind === 'guide') {
        rightTag = '<span class="font-mono text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 shrink-0">START</span>';
      }
      return '<button type="button" onclick="window.selectDeckCard(' + c.idx + ')" class="w-full px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ' + stripCls + '">' +
        '<div class="flex items-center gap-2 min-w-0">' +
          '<span class="font-mono text-[10px] font-black px-1.5 py-0.5 rounded shrink-0 ' + numCls + '">' + window.escHtml(c.cardNum) + '</span>' +
          '<span class="text-xs font-bold truncate">' + window.escHtml(c.shortTitle || c.title) + '</span>' +
        '</div>' +
        rightTag +
      '</button>';
    }).join('');
  }

  function renderSearchPanel(d, cards) {
    var q = searchQuery.trim().toLowerCase();
    var hits = (d.lexicon || []).filter(function (t) {
      return t.term.toLowerCase().indexOf(q) !== -1 ||
        t.definition.toLowerCase().indexOf(q) !== -1 ||
        (t.collocations || []).join(' ').toLowerCase().indexOf(q) !== -1;
    }).slice(0, 12);

    var hitsHtml = hits.length === 0
      ? '<div class="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-600">No aviation terms matched &ldquo;' + window.escHtml(searchQuery) + '&rdquo;. Try another keyword such as <em>pitot</em>, <em>windshear</em>, <em>chocks</em>, or <em>hypoxia</em>.</div>'
      : '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
          hits.map(function (t) {
            var domCard = cards.find(function (c) { return c.domainId === t.domain; });
            var openBtn = domCard
              ? '<button type="button" onclick="window.openDomainFromSearch(' + domCard.idx + ')" class="px-2 py-1 rounded bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[10.5px] font-bold text-sky-900 cursor-pointer shrink-0">Open Domain ' + window.escHtml(domCard.cardNum) + '</button>'
              : '';
            return '<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-2">' +
              '<div class="flex items-start justify-between gap-2">' +
                '<div class="min-w-0">' +
                  '<div class="flex items-center gap-1.5 flex-wrap">' +
                    '<strong class="text-xs font-black text-slate-900">' + window.escHtml(t.term) + '</strong>' +
                    '<span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-300/60">' + window.escHtml(t.cefrLevel) + '</span>' +
                    '<span class="font-mono text-[10px] text-slate-500">' + window.escHtml(t.domain) + '</span>' +
                  '</div>' +
                  '<p class="text-[11.5px] text-slate-700 mt-1 leading-snug">' + window.escHtml(t.definition) + '</p>' +
                '</div>' +
              '</div>' +
              '<div class="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-200/70">' +
                '<button type="button" onclick="window.speakAeroTerm(\'' + window.escHtml(t.term).replace(/'/g, '&#39;') + '\')" class="px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 text-[10.5px] font-bold text-slate-700 cursor-pointer">Listen</button>' +
                openBtn +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';

    return '<div class="space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">' +
        '<div>' +
          '<span class="font-mono text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200">306-Term Lexicon Search</span>' +
          '<h2 class="text-lg font-black text-slate-900 mt-1">Instant Matches (' + hits.length + (hits.length === 12 ? '+' : '') + ') for &ldquo;' + window.escHtml(searchQuery) + '&rdquo;</h2>' +
        '</div>' +
        '<button type="button" onclick="window.clearLexiconSearch()" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold text-slate-800 cursor-pointer">Clear Search</button>' +
      '</div>' +
      hitsHtml +
    '</div>';
  }

  function renderGuidePanel(stats) {
    return '<div class="space-y-4">' +
      '<div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200">CARD 00 &bull; STUDENT SELF-STUDY GUIDE</span>' +
          '<span class="font-mono text-[11px] font-bold text-emerald-700">Auto-Saved Offline &amp; in Moodle SCORM</span>' +
        '</div>' +
        '<h2 class="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Welcome to ENAC GSEA Aero Lexis</h2>' +
        '<p class="text-xs sm:text-sm text-slate-700 leading-relaxed">Aero Lexis is your structured training hub for operational aeronautical English (<strong>306 essential terms</strong> across <strong>9 aviation domains</strong>). Work through the domains at your own pace, test yourself on interactive blueprints and operational labs, and reach the <strong>75% composite mastery benchmark</strong>.</p>' +
      '</div>' +

      '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
        '<div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono text-[10.5px] font-black px-2 py-0.5 rounded bg-sky-800 text-white">STEP 1</span>' +
            '<h3 class="text-xs sm:text-sm font-black text-slate-900">Study Terms &amp; Pronunciation (Cards 01–09)</h3>' +
          '</div>' +
          '<p class="text-xs text-slate-600 leading-relaxed">Pick any aviation topic in the left <strong>Contents Menu</strong>. Open <em>Lexicon &amp; Audio</em> to read clear definitions, operational sentences, and common word partnerships, then click <strong>Mark Mastered</strong>.</p>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono text-[10.5px] font-black px-2 py-0.5 rounded bg-sky-800 text-white">STEP 2</span>' +
            '<h3 class="text-xs sm:text-sm font-black text-slate-900">Revise Across 4 Active Exercise Tabs</h3>' +
          '</div>' +
          '<p class="text-xs text-slate-600 leading-relaxed">Inside each domain drawer, switch tabs to drill <strong>Scenario Quizzes</strong> (+ 10-question revision generator), <strong>Collocations Match Game</strong>, <strong>Gap-Fill Reports</strong> (+ 6-sentence sprints), and <strong>Odd-One-Out</strong>.</p>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono text-[10.5px] font-black px-2 py-0.5 rounded bg-sky-800 text-white">STEP 3</span>' +
            '<h3 class="text-xs sm:text-sm font-black text-slate-900">Train Visual &amp; Sorting Skills (Cards 10–11)</h3>' +
          '</div>' +
          '<p class="text-xs text-slate-600 leading-relaxed">Use <strong>Technical Blueprint Diagrams (Card 10)</strong> to pinpoint 50 aircraft, apron, engine, weather, and runway parts, and <strong>Operational Labs (Card 11)</strong> for 6 sorting boards.</p>' +
        '</div>' +
        '<div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1">' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono text-[10.5px] font-black px-2 py-0.5 rounded bg-sky-800 text-white">STEP 4</span>' +
            '<h3 class="text-xs sm:text-sm font-black text-slate-900">Verify Readiness &amp; Export Report (Card 12)</h3>' +
          '</div>' +
          '<p class="text-xs text-slate-600 leading-relaxed">When ready, take a closed-book <strong>15Q, 25Q, or 40Q Timed Exam</strong> in Card 12. Review explanations for any missed items and export your CSV progress report if required by your teacher.</p>' +
        '</div>' +
      '</div>' +

      '<div class="space-y-3">' +
        '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-sm font-black text-slate-900">' + stats.masteredCount + ' / ' + stats.totalTerms + '</div><div class="text-[11px] text-slate-500">Terms Mastered</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-sm font-black text-slate-900">' + stats.quizDone + ' / ' + stats.quizTotal + '</div><div class="text-[11px] text-slate-500">Scenario Quizzes</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-sm font-black text-slate-900">' + stats.gapDone + ' / ' + stats.gapTotal + '</div><div class="text-[11px] text-slate-500">Cloze Reports</div></div>' +
          '<div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200"><div class="font-mono text-sm font-black text-emerald-700">' + stats.composite + '%</div><div class="text-[11px] text-slate-500">Composite Mastery</div></div>' +
        '</div>' +
        '<div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<button type="button" onclick="window.selectDeckCard(1)" class="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-bold tracking-wide bg-sky-600 hover:bg-sky-700 text-white border border-black/10 shadow-xs transition-all duration-150 cursor-pointer hover:shadow-md hover:-translate-y-[1px] active:translate-y-0">Start with Domain 01: Aircraft &rarr;</button>' +
            '<button type="button" onclick="window.openCardDrawer(10, \'explore\')" class="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-bold tracking-wide bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 shadow-xs transition-all duration-150 cursor-pointer hover:shadow-md hover:-translate-y-[1px] active:translate-y-0">Open Visual Blueprints</button>' +
            '<button type="button" onclick="window.openCardDrawer(12, \'exam\')" class="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-bold tracking-wide bg-sky-900 hover:bg-sky-950 text-white border border-black/10 shadow-xs transition-all duration-150 cursor-pointer hover:shadow-md hover:-translate-y-[1px] active:translate-y-0">Take Timed Exam</button>' +
          '</div>' +
          '<span class="font-mono text-[11px] text-slate-500">Target: 75% Composite Mastery</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderCardBriefing(card, stats) {
    var progressHtml = '';
    if (card.kind === 'domain') {
      var m = getDomainMastered(card.domainId);
      var pct = Math.round((m.done / Math.max(1, m.total)) * 100);
      progressHtml = '<div class="space-y-1.5 pt-2">' +
        '<div class="flex items-center justify-between text-[11px] font-bold text-slate-600">' +
          '<span>Domain Lexicon Mastery</span>' +
          '<span class="font-mono text-slate-900">' + m.done + ' / ' + m.total + ' Terms (' + pct + '%)</span>' +
        '</div>' +
        '<div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden">' +
          '<div class="h-full bg-sky-600 rounded-full transition-all duration-300" style="width:' + pct + '%"></div>' +
        '</div>' +
      '</div>';
    } else {
      progressHtml = '<div class="pt-2 flex items-center justify-between text-xs font-bold text-slate-600">' +
        '<span>Overall Hub Composite Mastery</span>' +
        '<span class="font-mono text-emerald-700">' + stats.composite + '%</span>' +
      '</div>';
    }

    var topicsHtml = (card.keyTopics && card.keyTopics.length)
      ? '<div class="space-y-1.5">' +
          '<div class="font-mono text-[10px] font-bold uppercase text-slate-500">Key Coverage</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            card.keyTopics.map(function (kt) {
              return '<span class="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">' + window.escHtml(kt) + '</span>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    var actions = [];
    if (card.kind === 'domain') {
      actions = [
        { tab: 'lexicon', label: 'Lexicon & Audio', primary: true },
        { tab: 'quiz', label: 'Scenario Quiz & Generator', primary: false },
        { tab: 'collocations', label: 'Collocations Match', primary: false },
        { tab: 'gapfills', label: 'Gap-Fill Reports & Sprints', primary: false },
        { tab: 'odd', label: 'Odd-One-Out', primary: false }
      ];
    } else if (card.kind === 'diagrams') {
      actions = [
        { tab: 'explore', label: 'Explore Blueprints (50 Pins)', primary: true },
        { tab: 'spotter', label: 'Spotter Test Mode', primary: false }
      ];
    } else if (card.kind === 'labs') {
      actions = [
        { tab: 'triage', label: 'Sorting Boards (6)', primary: true },
        { tab: 'all-collocations', label: 'Collocation Lab (72)', primary: false },
        { tab: 'all-gaps', label: 'Operational Reports (18)', primary: false },
        { tab: 'all-odd', label: 'Odd-One-Out (24)', primary: false }
      ];
    } else {
      actions = [
        { tab: 'exam', label: 'Start Timed Exam', primary: true },
        { tab: 'progress', label: 'Progress & Teacher CSV Report', primary: false }
      ];
    }

    var dockHtml = '<div class="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5">' +
      '<div class="flex flex-wrap items-center gap-2">' +
        actions.map(function (act) {
          var cls = act.primary
            ? 'bg-sky-600 hover:bg-sky-700 text-white border-black/10'
            : 'bg-white hover:bg-sky-50 text-slate-800 border-slate-300';
          return '<button type="button" onclick="window.openCardDrawer(' + card.idx + ', \'' + act.tab + '\')" class="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg border text-xs font-bold tracking-wide shadow-xs transition-all duration-150 cursor-pointer hover:shadow-md hover:-translate-y-[1px] active:translate-y-0 ' + cls + '">' + window.escHtml(act.label) + '</button>';
        }).join('') +
      '</div>' +
      '<span class="font-mono text-[11px] font-bold text-slate-500">' + window.escHtml(card.meta) + '</span>' +
    '</div>';

    var tagBadgeCls = (card.color && card.color.badge) ? card.color.badge : 'bg-sky-100 text-sky-900 border-sky-200';
    return '<div class="flex-1 flex flex-col justify-between gap-4">' +
      '<div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">' +
        '<div class="p-5 bg-slate-50/75 border border-slate-200/90 rounded-2xl shadow-2xs flex flex-col justify-between space-y-4">' +
          '<div class="space-y-2.5">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ' + tagBadgeCls + '">' + window.escHtml(card.tag) + '</span>' +
              '<span class="font-mono text-[10px] font-bold text-slate-500">' + window.escHtml(card.subtitle) + '</span>' +
            '</div>' +
            '<h2 class="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-snug">' + window.escHtml(card.title) + '</h2>' +
            '<p class="text-xs sm:text-sm text-slate-700 leading-relaxed">' + window.escHtml(card.description) + '</p>' +
          '</div>' +
          topicsHtml +
          progressHtml +
        '</div>' +
        '<div class="relative rounded-2xl overflow-hidden border border-slate-200 bg-sky-950 min-h-[220px] max-h-[340px]">' +
          '<img src="' + window.escHtml(card.image) + '" alt="' + window.escHtml(card.title) + '" class="w-full h-full object-cover">' +
          '<div class="absolute inset-0 bg-gradient-to-t from-sky-950/85 via-sky-950/20 to-transparent"></div>' +
          '<div class="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">' +
            '<span class="font-mono text-[10.5px] font-black px-2.5 py-1 rounded bg-sky-950/90 text-white border border-white/20">CARD ' + window.escHtml(card.cardNum) + '</span>' +
            '<button type="button" onclick="window.openCardDrawer(' + card.idx + ')" class="px-3 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer transition-colors">Open Workspace &rarr;</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      dockHtml +
    '</div>';
  }

  window.renderHubHome = function () {
    var d = window.AERO_LEXIS_DATA || {};
    var stats = window.AERO_SCORM.getStats();
    var cards = window.AERO_CONFIG.getCards();
    if (selectedDeckIdx < 0) selectedDeckIdx = 0;
    if (selectedDeckIdx >= cards.length) selectedDeckIdx = cards.length - 1;
    var activeCard = cards[selectedDeckIdx] || cards[0];

    var pill = document.getElementById('header-mastery-pill');
    if (pill) pill.textContent = 'Mastery: ' + stats.composite + '%';

    var subEl = document.getElementById('deck-subtitle');
    if (subEl) subEl.textContent = activeCard ? (activeCard.cardNum + ' — ' + activeCard.title) : 'Operational Technical English';

    var badgeEl = document.getElementById('counter-badge');
    if (badgeEl) badgeEl.textContent = (selectedDeckIdx + 1) + ' of ' + cards.length;

    var footerStatusEl = document.getElementById('footer-status');
    if (footerStatusEl && activeCard) {
      footerStatusEl.textContent = 'Active: ' + activeCard.cardNum + ' — ' + activeCard.title;
    }

    var prevBtn = document.getElementById('prev-btn');
    if (prevBtn) prevBtn.disabled = selectedDeckIdx === 0;
    var nextBtn = document.getElementById('next-btn');
    if (nextBtn) nextBtn.disabled = selectedDeckIdx === cards.length - 1;

    updateSectionButtons(selectedDeckIdx);
    renderSidebarMenu(cards);

    var mainPanel = document.getElementById('deck-main-panel');
    if (!mainPanel) return;

    if (searchQuery.trim().length >= 2) {
      mainPanel.innerHTML = renderSearchPanel(d, cards);
      return;
    }

    if (activeCard.kind === 'guide') {
      mainPanel.innerHTML = renderGuidePanel(stats);
    } else {
      mainPanel.innerHTML = renderCardBriefing(activeCard, stats);
    }
  };

  window.selectDeckCard = function (idx) {
    var cards = window.AERO_CONFIG.getCards();
    if (idx < 0 || idx >= cards.length) return;
    selectedDeckIdx = idx;
    searchQuery = '';
    var searchInp = document.getElementById('global-lex-search');
    if (searchInp) searchInp.value = '';
    window.renderHubHome();
  };

  window.stepDeck = function (delta) {
    var cards = window.AERO_CONFIG.getCards();
    var next = selectedDeckIdx + delta;
    if (next < 0) next = 0;
    if (next >= cards.length) next = cards.length - 1;
    window.selectDeckCard(next);
  };

  window.jumpSection = function (section) {
    if (section === 'domains') window.selectDeckCard(1);
    else if (section === 'labs') window.selectDeckCard(10);
    else window.selectDeckCard(0);
  };

  window.openDomainFromSearch = function (cardIdx) {
    searchQuery = '';
    var searchInp = document.getElementById('global-lex-search');
    if (searchInp) searchInp.value = '';
    selectedDeckIdx = cardIdx;
    window.renderHubHome();
    window.openCardDrawer(cardIdx, 'lexicon');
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
    var inp = document.getElementById('global-lex-search');
    if (inp) inp.value = '';
    window.renderHubHome();
  };

  window.openCardDrawer = function (cardIdx, preferredTab) {
    var cards = window.AERO_CONFIG.getCards();
    var targetIdx = cardIdx === 0 ? 1 : cardIdx;
    var card = cards[targetIdx];
    if (!card || card.kind === 'guide') return;
    selectedDeckIdx = targetIdx;
    activeCardIdx = targetIdx;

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
    panel.classList.toggle('max-w-4xl', !isFull);
    panel.classList.toggle('2xl:max-w-6xl', !isFull);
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
          ? 'bg-sky-500 text-white shadow-xs'
          : 'text-slate-200 hover:text-white hover:bg-white/10';
        return '<button type="button" onclick="window.switchDrawerTab(\'' + t.id + '\')" class="px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ' + activeCls + '">' + window.escHtml(t.label) + '</button>';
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
