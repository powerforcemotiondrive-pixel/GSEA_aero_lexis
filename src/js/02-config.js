// 12-Card Hub Configuration & Shared UI Helpers
(function () {
  var DOMAIN_IMAGES = [
    'images/aas_m1card1.jpg',
    'images/aas_m1card2.jpg',
    'images/aas_m1card3.jpg',
    'images/aas_m1card4.jpg',
    'images/aas_m2card1.jpg',
    'images/aas_m2card2.jpg',
    'images/aas_m2card3.jpg',
    'images/aas_m2card4.jpg',
    'images/aas_m3card1.jpg'
  ];

  var DOMAIN_COLORS = [
    { primary: '#0369a1', badge: 'bg-sky-100 text-sky-900 border-sky-200' },
    { primary: '#1d4ed8', badge: 'bg-blue-100 text-blue-900 border-blue-200' },
    { primary: '#0f766e', badge: 'bg-teal-100 text-teal-900 border-teal-200' },
    { primary: '#b45309', badge: 'bg-amber-100 text-amber-900 border-amber-200' },
    { primary: '#c2410c', badge: 'bg-orange-100 text-orange-900 border-orange-200' },
    { primary: '#be123c', badge: 'bg-rose-100 text-rose-900 border-rose-200' },
    { primary: '#047857', badge: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
    { primary: '#4338ca', badge: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
    { primary: '#6d28d9', badge: 'bg-violet-100 text-violet-900 border-violet-200' }
  ];

  function buildCardsConfig() {
    var d = window.AERO_LEXIS_DATA || {};
    var domains = d.domains || [];
    var cards = domains.map(function (dom, idx) {
      var termsCount = (d.lexicon || []).filter(function (t) { return t.domain === dom.id; }).length;
      var col = DOMAIN_COLORS[idx % DOMAIN_COLORS.length];
      return {
        idx: idx,
        kind: 'domain',
        domainId: dom.id,
        cardNum: dom.index || String(idx + 1).padStart(2, '0'),
        tag: 'DOMAIN ' + (dom.index || String(idx + 1).padStart(2, '0')),
        title: dom.title,
        subtitle: dom.subtitle,
        description: dom.description,
        image: DOMAIN_IMAGES[idx] || 'images/aas_m1card1.jpg',
        meta: termsCount + ' Terms',
        color: col
      };
    });

    cards.push({
      idx: 9,
      kind: 'diagrams',
      cardNum: '10',
      tag: 'VISUAL LABS',
      title: 'Technical Blueprint Diagrams',
      subtitle: '5 interactive aviation schematics with 50 clickable hotspots',
      description: 'Inspect exterior airframe assemblies, GSE turnaround stands, aerodynamic weather profiles, turbofan cutaways, and runway emergency layouts in Explore or Spotter Test mode.',
      image: 'images/aas_m3card2.jpg',
      meta: ((d.visualDiagrams || []).length) + ' Diagrams',
      color: { primary: '#0369a1', badge: 'bg-sky-100 text-sky-900 border-sky-200' }
    });

    cards.push({
      idx: 10,
      kind: 'labs',
      cardNum: '11',
      tag: 'PRACTICE LABS',
      title: 'Triage, Collocations & Reports',
      subtitle: '6 sorting boards, 72 collocation pairs, 18 reports & 24 logic drills',
      description: 'All cross-domain operational sorting boards, verb-noun collocations, safety/maintenance cloze reports, and odd-one-out drills gathered in one focused training bay.',
      image: 'images/aas_m3card3.jpg',
      meta: ((d.triageChallenges || []).length) + ' Boards • ' + ((d.gapFills || []).length) + ' Reports',
      color: { primary: '#b45309', badge: 'bg-amber-100 text-amber-900 border-amber-200' }
    });

    cards.push({
      idx: 11,
      kind: 'exam',
      cardNum: '12',
      tag: 'ASSESSMENT',
      title: 'Timed Exam & Progress Report',
      subtitle: '15Q / 25Q / 40Q closed-book timed tests & SCORM mastery export',
      description: 'Test your operational vocabulary under timed conditions, review every answer with explanations, and export your mastery summary for teachers or Moodle SCORM.',
      image: 'images/aas_m3card4.jpg',
      meta: '75% Mastery Target',
      color: { primary: '#047857', badge: 'bg-emerald-100 text-emerald-900 border-emerald-200' }
    });

    return cards;
  }

  window.escHtml = function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  window.speakAeroTerm = function (text) {
    try {
      if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text || ''));
      u.lang = 'en-GB';
      u.rate = 0.94;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  };

  window.normAeroAns = function (s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  };

  window.AERO_CONFIG = {
    getCards: buildCardsConfig
  };
})();
