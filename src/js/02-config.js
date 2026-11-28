// 13-Card Cockpit Deck Configuration (Card 00 Guide + 9 Domains + 3 Practical Labs/Exam) & Shared Helpers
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
    var cards = [
      {
        idx: 0,
        kind: 'guide',
        cardNum: '00',
        tag: 'STUDENT GUIDE',
        shortTitle: 'Start Here — Guide',
        title: 'Welcome & How to Use Aero Lexis',
        subtitle: 'Student Self-Study Guide & Navigation Overview',
        description: 'Build active mastery of 306 operational aviation English terms across 9 core domains, 5 interactive engineering schematics, operational labs, and timed self-assessment exams.',
        image: 'images/aas_m1card1.jpg',
        meta: '4-Step Study Guide',
        keyTopics: ['306 Curated Terms', '4 Exercise Modes', '5 Technical Blueprints', '75% Mastery Benchmark'],
        color: { primary: '#d97706', badge: 'bg-amber-100 text-amber-900 border-amber-200' }
      }
    ];

    domains.forEach(function (dom, domIdx) {
      var termsCount = (d.lexicon || []).filter(function (t) { return t.domain === dom.id; }).length;
      var col = DOMAIN_COLORS[domIdx % DOMAIN_COLORS.length];
      var numStr = dom.index || String(domIdx + 1).padStart(2, '0');
      cards.push({
        idx: domIdx + 1,
        kind: 'domain',
        domainId: dom.id,
        cardNum: numStr,
        tag: 'DOMAIN ' + numStr,
        shortTitle: dom.shortTitle || dom.title,
        title: dom.title,
        subtitle: dom.subtitle,
        description: dom.description,
        image: DOMAIN_IMAGES[domIdx] || 'images/aas_m1card1.jpg',
        meta: termsCount + ' Terms',
        keyTopics: dom.keyTopics || [],
        color: col
      });
    });

    cards.push({
      idx: 10,
      kind: 'diagrams',
      cardNum: '10',
      tag: 'VISUAL LABS',
      shortTitle: 'Blueprint Diagrams',
      title: 'Technical Blueprint Diagrams',
      subtitle: '5 interactive aviation schematics with 50 clickable hotspots',
      description: 'Inspect exterior airframe assemblies, GSE turnaround stands, aerodynamic weather profiles, turbofan cutaways, and runway emergency layouts in Explore or Spotter Test mode.',
      image: 'images/aas_m3card2.jpg',
      meta: ((d.visualDiagrams || []).length) + ' Diagrams',
      keyTopics: ['Airliner Exterior (12)', 'Apron & GSE (10)', 'Weather & Flight (8)', 'Turbofan Cutaway (10)', 'Runway & ARFF (10)'],
      color: { primary: '#0369a1', badge: 'bg-sky-100 text-sky-900 border-sky-200' }
    });

    cards.push({
      idx: 11,
      kind: 'labs',
      cardNum: '11',
      tag: 'PRACTICE LABS',
      shortTitle: 'Operational Labs',
      title: 'Triage, Collocations & Reports',
      subtitle: '6 sorting boards, 72 collocation pairs, 18 reports & 24 logic drills',
      description: 'All cross-domain operational sorting boards, verb-noun collocations, safety and maintenance cloze reports, and odd-one-out drills gathered in one focused training bay.',
      image: 'images/aas_m3card3.jpg',
      meta: ((d.triageChallenges || []).length) + ' Boards • ' + ((d.gapFills || []).length) + ' Reports',
      keyTopics: ['6 Sorting Boards', '72 Collocation Pairs', '18 Cloze Reports', '24 Odd-One-Out Drills'],
      color: { primary: '#b45309', badge: 'bg-amber-100 text-amber-900 border-amber-200' }
    });

    cards.push({
      idx: 12,
      kind: 'exam',
      cardNum: '12',
      tag: 'ASSESSMENT',
      shortTitle: 'Timed Exam & Report',
      title: 'Timed Exam & Progress Report',
      subtitle: '15Q / 25Q / 40Q closed-book timed tests & SCORM mastery export',
      description: 'Test your operational vocabulary under timed conditions, review every answer with explanations, and export your mastery summary for teachers or Moodle SCORM.',
      image: 'images/aas_m3card4.jpg',
      meta: '75% Mastery Target',
      keyTopics: ['15Q / 25Q / 40Q Timed Test', 'Detailed Answer Review', 'Composite Mastery Tracking', 'Teacher CSV Export'],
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
