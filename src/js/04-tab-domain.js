// Domain Drawer Renderer (Cards 01-09: Lexicon, Quizzes, Collocations, Gap-Fills, Odd-One-Out)
(function () {
  var cefrFilter = 'ALL';
  var activeGapIdxByDomain = {};
  var quizModeByDomain = {};
  var dynQuizByDomain = {};
  var dynQuizPicksByDomain = {};
  var colModeByDomain = {};
  var colGameByDomain = {};
  var gapSprintByDomain = {};
  var oddModeByDomain = {};
  var dynOddByDomain = {};
  var dynOddPicksByDomain = {};

  function shuffleArr(arr) {
    var out = (arr || []).slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function getDomainTitle(domId) {
    var d = window.AERO_LEXIS_DATA || {};
    var dom = (d.domains || []).find(function (item) { return item.id === domId; });
    return dom ? (dom.shortTitle || dom.title || domId) : domId;
  }

  function escapeRegExp(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, function (ch) { return '\\' + ch; });
  }

  function blankTermInContext(sentence, term) {
    var s = String(sentence || '');
    var rawTerm = String(term || '').trim();
    if (!s || !rawTerm) return null;

    var candidates = [rawTerm];
    var parenMatch = rawTerm.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (parenMatch) {
      candidates.push(parenMatch[1].trim());
      candidates.push(parenMatch[2].trim());
    }
    if (rawTerm.indexOf('/') !== -1) {
      rawTerm.split('/').forEach(function (part) {
        if (part.trim().length >= 3) candidates.push(part.trim());
      });
    }

    var seen = {};
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!c || c.length < 3) continue;
      var key = c.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;

      var re = new RegExp('(^|[^A-Za-z0-9])(' + escapeRegExp(c) + '(?:s|es|ed|ing)?)(?=[^A-Za-z0-9]|$)', 'i');
      var m = s.match(re);
      if (m) {
        var prefix = m[1] || '';
        var matched = m[2];
        var idx = m.index + prefix.length;
        var masked = s.slice(0, idx) + '________' + s.slice(idx + matched.length);
        return { masked: masked, answer: matched };
      }
    }
    return null;
  }

  function buildDomainCollocationPool(domId) {
    var d = window.AERO_LEXIS_DATA || {};
    var pool = [];
    var seen = {};

    (d.collocations || []).forEach(function (c) {
      if (c.domain !== domId) return;
      var fullKey = (c.lead + ' ' + c.match).trim().toLowerCase().replace(/\s+/g, ' ');
      if (seen[fullKey]) return;
      seen[fullKey] = true;
      pool.push({
        id: c.id,
        lead: c.lead,
        match: c.match,
        meaning: c.meaning,
        example: c.example || '',
        curated: true
      });
    });

    (d.lexicon || []).forEach(function (t) {
      if (t.domain !== domId) return;
      (t.collocations || []).forEach(function (phrase) {
        var clean = String(phrase || '').trim().replace(/\s+/g, ' ');
        if (!clean || clean.indexOf('/') !== -1) return;
        var words = clean.split(' ');
        if (words.length < 2) return;
        var splitAt = words.length > 2 ? 2 : 1;
        var lead = words.slice(0, splitAt).join(' ');
        var match = words.slice(splitAt).join(' ');
        var fullKey = clean.toLowerCase();
        if (!lead || !match || seen[fullKey]) return;
        seen[fullKey] = true;
        pool.push({
          id: null,
          lead: lead,
          match: match,
          meaning: t.definition,
          termRef: t.term,
          example: t.aviationContext || '',
          curated: false
        });
      });
    });

    return pool;
  }

  function buildDynQuizForDomain(domId) {
    var d = window.AERO_LEXIS_DATA || {};
    var terms = (d.lexicon || []).filter(function (t) { return t.domain === domId; });
    var pickedTerms = shuffleArr(terms).slice(0, 10);
    return pickedTerms.map(function (t, idx) {
      var distractors = shuffleArr(terms.filter(function (other) { return other.id !== t.id; }))
        .slice(0, 3)
        .map(function (other) { return other.term; });
      var options = shuffleArr([t.term].concat(distractors));
      var correctIndex = options.indexOf(t.term);
      var blanked = (idx % 2 === 1) ? blankTermInContext(t.aviationContext, t.term) : null;
      var qType = blanked ? 'Context Cloze' : 'Definition Match';
      var prompt = blanked
        ? 'Complete the operational statement: "' + blanked.masked + '"'
        : 'Which term matches this definition: "' + t.definition + '"';

      return {
        qType: qType,
        cefrLevel: t.cefrLevel,
        targetTerm: t.term,
        definition: t.definition,
        aviationContext: t.aviationContext,
        prompt: prompt,
        options: options,
        correctIndex: correctIndex
      };
    });
  }

  function buildCollocationRound(domId) {
    var pool = shuffleArr(buildDomainCollocationPool(domId));
    var chosen = [];
    var usedLeads = {};
    var usedMatches = {};
    for (var i = 0; i < pool.length && chosen.length < 6; i++) {
      var item = pool[i];
      var lk = item.lead.toLowerCase();
      var mk = item.match.toLowerCase();
      if (usedLeads[lk] || usedMatches[mk]) continue;
      usedLeads[lk] = true;
      usedMatches[mk] = true;
      chosen.push(item);
    }
    var indices = chosen.map(function (_item, idx) { return idx; });
    return {
      pairs: chosen,
      rightOrder: shuffleArr(indices),
      selectedLeft: null,
      matchedIds: {},
      wrongMsg: ''
    };
  }

  function buildGapSprint(domId) {
    var d = window.AERO_LEXIS_DATA || {};
    var terms = shuffleArr((d.lexicon || []).filter(function (t) { return t.domain === domId; }));
    var items = [];
    var usedAnswers = {};

    for (var i = 0; i < terms.length && items.length < 6; i++) {
      var t = terms[i];
      var blanked = blankTermInContext(t.aviationContext, t.term);
      if (!blanked) continue;
      var ansNorm = window.normAeroAns(blanked.answer);
      if (usedAnswers[ansNorm]) continue;
      usedAnswers[ansNorm] = true;
      items.push({
        termId: t.id,
        term: t.term,
        cefrLevel: t.cefrLevel,
        definition: t.definition,
        masked: blanked.masked,
        answer: blanked.answer,
        acceptedVariants: [t.term]
      });
    }

    var bank = items.map(function (it) { return it.answer; });
    for (var j = 0; j < terms.length && bank.length < items.length + 2; j++) {
      var cand = terms[j].term.replace(/\s*\([^)]+\)\s*$/, '').trim();
      var candNorm = window.normAeroAns(cand);
      var already = bank.some(function (b) { return window.normAeroAns(b) === candNorm; });
      if (!already && cand) bank.push(cand);
    }

    return {
      items: items,
      wordBank: bank.slice().sort(function (a, b) { return a.localeCompare(b); }),
      values: {},
      checked: false,
      activeBlankIdx: 0
    };
  }

  function buildDynOddForDomain(domId) {
    var d = window.AERO_LEXIS_DATA || {};
    var sameTerms = (d.lexicon || []).filter(function (t) { return t.domain === domId; });
    var otherTerms = (d.lexicon || []).filter(function (t) { return t.domain !== domId; });
    var domainTitle = getDomainTitle(domId);
    var rounds = [];

    for (var r = 0; r < 5; r++) {
      var trio = shuffleArr(sameTerms).slice(0, 3);
      var intruder = shuffleArr(otherTerms)[0];
      if (trio.length < 3 || !intruder) break;
      var allFour = shuffleArr(trio.concat([intruder]));
      var oddIndex = allFour.indexOf(intruder);
      var intruderDomTitle = getDomainTitle(intruder.domain);
      rounds.push({
        candidates: allFour.map(function (item) { return item.term; }),
        oddIndex: oddIndex,
        explanation: intruder.term + ' belongs to "' + intruderDomTitle + '" (' + intruder.definition + '), whereas the other three belong to "' + domainTitle + '".'
      });
    }
    return rounds;
  }

  window.setDomainCefr = function (lvl) {
    cefrFilter = lvl;
    window.renderDrawerView();
  };

  window.toggleMasteredTerm = function (termId) {
    var cur = !!window.AERO_PROGRESS.masteredTerms[termId];
    if (cur) delete window.AERO_PROGRESS.masteredTerms[termId];
    else window.AERO_PROGRESS.masteredTerms[termId] = true;
    window.AERO_SCORM.save({ id: 'TERM_' + termId, response: cur ? 'unmarked' : 'mastered', ok: !cur });
    window.renderDrawerView();
  };

  window.answerDomainQuiz = function (quizId, chosenIdx, correctIdx) {
    var ok = chosenIdx === correctIdx;
    window.AERO_PROGRESS.quizScores[quizId] = ok ? 100 : 0;
    window._quizPicked = window._quizPicked || {};
    window._quizPicked[quizId] = chosenIdx;
    window.AERO_SCORM.save({ id: 'QUIZ_' + quizId, response: 'opt_' + chosenIdx, ok: ok });
    window.renderDrawerView();
  };

  window.setDomainQuizMode = function (domId, mode) {
    quizModeByDomain[domId] = mode;
    if (mode === 'generator' && !dynQuizByDomain[domId]) {
      dynQuizByDomain[domId] = buildDynQuizForDomain(domId);
      dynQuizPicksByDomain[domId] = {};
    }
    window.renderDrawerView();
  };

  window.generateDomainQuiz = function (domId) {
    quizModeByDomain[domId] = 'generator';
    dynQuizByDomain[domId] = buildDynQuizForDomain(domId);
    dynQuizPicksByDomain[domId] = {};
    window.renderDrawerView();
  };

  window.answerDynQuiz = function (domId, qIdx, chosenIdx) {
    var list = dynQuizByDomain[domId] || [];
    var q = list[qIdx];
    if (!q) return;
    dynQuizPicksByDomain[domId] = dynQuizPicksByDomain[domId] || {};
    dynQuizPicksByDomain[domId][qIdx] = chosenIdx;
    var ok = chosenIdx === q.correctIndex;
    window.AERO_SCORM.save({ id: 'DYNQUIZ_' + domId + '_' + qIdx, response: 'opt_' + chosenIdx, ok: ok });
    window.renderDrawerView();
  };

  window.toggleCollocationPair = function (colId) {
    var cur = !!window.AERO_PROGRESS.collocationDone[colId];
    if (cur) delete window.AERO_PROGRESS.collocationDone[colId];
    else window.AERO_PROGRESS.collocationDone[colId] = true;
    window.AERO_SCORM.save({ id: 'COL_' + colId, response: 'matched', ok: true });
    window.renderDrawerView();
  };

  window.setDomainColMode = function (domId, mode) {
    colModeByDomain[domId] = mode;
    if (mode === 'game' && !colGameByDomain[domId]) {
      colGameByDomain[domId] = buildCollocationRound(domId);
    }
    window.renderDrawerView();
  };

  window.newCollocationRound = function (domId) {
    colModeByDomain[domId] = 'game';
    colGameByDomain[domId] = buildCollocationRound(domId);
    window.renderDrawerView();
  };

  window.pickColLeft = function (domId, pairIdx) {
    var state = colGameByDomain[domId];
    if (!state || state.matchedIds[pairIdx]) return;
    state.selectedLeft = (state.selectedLeft === pairIdx) ? null : pairIdx;
    state.wrongMsg = '';
    window.renderDrawerView();
  };

  window.pickColRight = function (domId, pairIdx) {
    var state = colGameByDomain[domId];
    if (!state || state.matchedIds[pairIdx]) return;
    if (state.selectedLeft === null) {
      state.wrongMsg = 'Select a phrase on the left first, then click its partner on the right.';
      window.renderDrawerView();
      return;
    }
    if (state.selectedLeft === pairIdx) {
      state.matchedIds[pairIdx] = true;
      state.selectedLeft = null;
      state.wrongMsg = '';
      var pair = state.pairs[pairIdx];
      if (pair && pair.id) {
        window.AERO_PROGRESS.collocationDone[pair.id] = true;
      }
      var scormColId = (pair && pair.id) ? pair.id : (domId + '_' + pairIdx);
      window.AERO_SCORM.save({ id: 'COL_' + scormColId, response: 'matched', ok: true });
    } else {
      state.selectedLeft = null;
      state.wrongMsg = 'Not a match — try another pair.';
    }
    window.renderDrawerView();
  };

  window.answerOddOneOut = function (oddId, chosenIdx, oddIdx) {
    var ok = chosenIdx === oddIdx;
    window.AERO_PROGRESS.oddScores[oddId] = ok ? 100 : 0;
    window._oddPicked = window._oddPicked || {};
    window._oddPicked[oddId] = chosenIdx;
    window.AERO_SCORM.save({ id: 'ODD_' + oddId, response: 'cand_' + chosenIdx, ok: ok });
    window.renderDrawerView();
  };

  window.setDomainOddMode = function (domId, mode) {
    oddModeByDomain[domId] = mode;
    if (mode === 'generator' && !dynOddByDomain[domId]) {
      dynOddByDomain[domId] = buildDynOddForDomain(domId);
      dynOddPicksByDomain[domId] = {};
    }
    window.renderDrawerView();
  };

  window.generateDomainOdd = function (domId) {
    oddModeByDomain[domId] = 'generator';
    dynOddByDomain[domId] = buildDynOddForDomain(domId);
    dynOddPicksByDomain[domId] = {};
    window.renderDrawerView();
  };

  window.answerDynOdd = function (domId, dIdx, chosenIdx) {
    var list = dynOddByDomain[domId] || [];
    var drill = list[dIdx];
    if (!drill) return;
    dynOddPicksByDomain[domId] = dynOddPicksByDomain[domId] || {};
    dynOddPicksByDomain[domId][dIdx] = chosenIdx;
    var ok = chosenIdx === drill.oddIndex;
    window.AERO_SCORM.save({ id: 'DYNODD_' + domId + '_' + dIdx, response: 'cand_' + chosenIdx, ok: ok });
    window.renderDrawerView();
  };

  window.checkGapReport = function (gapId, scopeKey) {
    var d = window.AERO_LEXIS_DATA || {};
    var report = (d.gapFills || []).find(function (g) { return g.id === gapId; });
    if (!report) return;
    var correct = 0;
    window._gapValues = window._gapValues || {};
    window._gapValues[gapId] = window._gapValues[gapId] || {};
    report.blanks.forEach(function (b) {
      var inp = document.getElementById('gf-' + scopeKey + '-' + b.id);
      var val = inp ? inp.value : (window._gapValues[gapId][b.id] || '');
      window._gapValues[gapId][b.id] = val;
      var nv = window.normAeroAns(val);
      var valid = [b.answer].concat(b.acceptedVariants || []).some(function (a) { return window.normAeroAns(a) === nv; });
      if (valid) correct++;
    });
    var pct = Math.round((correct / Math.max(1, report.blanks.length)) * 100);
    window.AERO_PROGRESS.gapScores[gapId] = pct;
    window._gapChecked = window._gapChecked || {};
    window._gapChecked[gapId] = true;
    window.AERO_SCORM.save({ id: 'GAP_' + gapId, response: correct + '/' + report.blanks.length, ok: pct >= 70 });
    window.renderDrawerView();
  };

  window.resetGapReport = function (gapId) {
    if (window._gapChecked) delete window._gapChecked[gapId];
    if (window._gapValues) delete window._gapValues[gapId];
    delete window.AERO_PROGRESS.gapScores[gapId];
    window.AERO_SCORM.save();
    window.renderDrawerView();
  };

  window.selectDomainGapIdx = function (domainId, idx) {
    activeGapIdxByDomain[domainId] = idx;
    if (idx === 'sprint' && !gapSprintByDomain[domainId]) {
      gapSprintByDomain[domainId] = buildGapSprint(domainId);
    }
    window.renderDrawerView();
  };

  window.startGapSprint = function (domId) {
    activeGapIdxByDomain[domId] = 'sprint';
    gapSprintByDomain[domId] = buildGapSprint(domId);
    window.renderDrawerView();
  };

  window.setSprintActiveBlank = function (domId, idx) {
    var sp = gapSprintByDomain[domId];
    if (!sp) return;
    sp.activeBlankIdx = idx;
  };

  window.updateSprintInput = function (domId, idx, val) {
    var sp = gapSprintByDomain[domId];
    if (!sp) return;
    sp.values[idx] = val;
  };

  window.fillSprintWord = function (domId, wordIdx) {
    var sp = gapSprintByDomain[domId];
    if (!sp || sp.checked) return;
    var word = sp.wordBank[wordIdx];
    if (!word) return;
    var targetIdx = sp.activeBlankIdx;
    if (typeof targetIdx !== 'number' || targetIdx < 0 || targetIdx >= sp.items.length || sp.values[targetIdx]) {
      targetIdx = -1;
      for (var i = 0; i < sp.items.length; i++) {
        if (!sp.values[i]) {
          targetIdx = i;
          break;
        }
      }
      if (targetIdx === -1) targetIdx = 0;
    }
    sp.values[targetIdx] = word;
    var nextEmpty = targetIdx;
    for (var j = 0; j < sp.items.length; j++) {
      var probe = (targetIdx + 1 + j) % sp.items.length;
      if (!sp.values[probe]) {
        nextEmpty = probe;
        break;
      }
    }
    sp.activeBlankIdx = nextEmpty;
    window.renderDrawerView();
  };

  window.checkGapSprint = function (domId) {
    var sp = gapSprintByDomain[domId];
    if (!sp) return;
    var correct = 0;
    sp.items.forEach(function (it, idx) {
      var inp = document.getElementById('gfs-' + domId + '-' + idx);
      var val = inp ? inp.value : (sp.values[idx] || '');
      sp.values[idx] = val;
      var nv = window.normAeroAns(val);
      var ok = [it.answer].concat(it.acceptedVariants || []).some(function (a) { return window.normAeroAns(a) === nv; });
      if (ok) correct++;
    });
    sp.checked = true;
    var pct = Math.round((correct / Math.max(1, sp.items.length)) * 100);
    window.AERO_SCORM.save({ id: 'DYNGAP_' + domId, response: correct + '/' + sp.items.length, ok: pct >= 70 });
    window.renderDrawerView();
  };

  window.renderGapReportCard = function (report, scopeKey) {
    if (!report) return '<p class="text-xs text-slate-500">No reports available.</p>';
    window._gapValues = window._gapValues || {};
    window._gapChecked = window._gapChecked || {};
    var vals = window._gapValues[report.id] || {};
    var isChecked = !!window._gapChecked[report.id];

    var wordBank = report.blanks.map(function (b) { return b.answer; }).concat(report.distractors || []).slice().sort();
    var correctCount = 0;

    var renderedBody = window.escHtml(report.body).replace(/\{\{(b\d+)\}\}/g, function (_m, bid) {
      var blank = report.blanks.find(function (x) { return x.id === bid; });
      if (!blank) return '';
      var val = vals[bid] || '';
      var isOk = false;
      if (isChecked) {
        var nv = window.normAeroAns(val);
        isOk = [blank.answer].concat(blank.acceptedVariants || []).some(function (a) { return window.normAeroAns(a) === nv; });
        if (isOk) correctCount++;
      }
      var cls = isChecked
        ? (isOk ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-rose-400 bg-rose-50 text-rose-900')
        : 'border-slate-300 bg-white text-slate-900';
      return '<input id="gf-' + scopeKey + '-' + bid + '" type="text" value="' + window.escHtml(val) + '" placeholder="' + window.escHtml(blank.hint || 'Type term') + '" ' + (isChecked ? 'disabled ' : '') + 'class="inline-block w-40 sm:w-48 px-2 py-0.5 mx-1 rounded border text-xs font-mono font-bold ' + cls + '">' +
        (isChecked && !isOk ? '<span class="font-mono text-[11px] font-bold text-emerald-700 mr-1">(' + window.escHtml(blank.answer) + ')</span>' : '');
    });

    return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">' +
      '<div class="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">' +
        '<div>' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">' + window.escHtml(report.documentType) + '</span>' +
            '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">' + window.escHtml(report.cefrLevel) + '</span>' +
          '</div>' +
          '<h4 class="text-sm sm:text-base font-black text-slate-900 mt-1">' + window.escHtml(report.title) + '</h4>' +
          '<p class="text-xs text-slate-500">' + window.escHtml(report.scenarioBrief) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">' +
        '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">Word Bank (includes distractors)</div>' +
        '<div class="flex flex-wrap gap-1.5">' +
          wordBank.map(function (w) {
            return '<span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">' + window.escHtml(w) + '</span>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="text-sm leading-8 text-slate-800">' + renderedBody + '</div>' +
      (isChecked
        ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">Result: ' + correctCount + ' / ' + report.blanks.length + ' blanks correct (' + Math.round((correctCount / Math.max(1, report.blanks.length)) * 100) + '%).</div>'
        : '') +
      '<div class="flex items-center gap-2">' +
        (!isChecked
          ? '<button type="button" onclick="window.checkGapReport(\'' + report.id + '\', \'' + scopeKey + '\')" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Check Report Answers</button>'
          : '<button type="button" onclick="window.resetGapReport(\'' + report.id + '\')" class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer">Try Report Again</button>') +
      '</div>' +
    '</div>';
  };

  function renderGapSprintCard(domId, sp) {
    if (!sp || !sp.items || sp.items.length === 0) {
      return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs text-xs text-slate-600">No context sentences available for this domain.</div>';
    }
    var correctCount = 0;
    var itemsHtml = sp.items.map(function (it, idx) {
      var val = sp.values[idx] || '';
      var isOk = false;
      if (sp.checked) {
        var nv = window.normAeroAns(val);
        isOk = [it.answer].concat(it.acceptedVariants || []).some(function (a) { return window.normAeroAns(a) === nv; });
        if (isOk) correctCount++;
      }
      var inputCls = 'border-slate-300 bg-white text-slate-900';
      if (sp.checked) {
        inputCls = isOk ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-rose-400 bg-rose-50 text-rose-900';
      } else if (sp.activeBlankIdx === idx) {
        inputCls = 'border-amber-500 bg-amber-50/40 text-slate-900 ring-1 ring-amber-400';
      }
      var rowBorder = 'border-slate-200/90 bg-slate-50/50';
      if (sp.checked) {
        rowBorder = isOk ? 'border-emerald-300 bg-emerald-50/30' : 'border-rose-300 bg-rose-50/30';
      }
      var disabledAttr = sp.checked ? 'disabled ' : '';
      return '<div class="border rounded-xl p-4 space-y-2.5 ' + rowBorder + '">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">SENTENCE ' + (idx + 1) + ' &bull; ' + window.escHtml(it.cefrLevel) + '</span>' +
          (sp.checked
            ? '<span class="font-mono text-[10px] font-bold ' + (isOk ? 'text-emerald-700' : 'text-rose-700') + '">' + (isOk ? 'Correct' : 'Expected: ' + window.escHtml(it.answer)) + '</span>'
            : '<span class="font-mono text-[10px] text-slate-500">Click blank or pick from Word Bank</span>') +
        '</div>' +
        '<p class="text-xs sm:text-sm text-slate-800 leading-relaxed">' + window.escHtml(it.masked) + '</p>' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<input id="gfs-' + domId + '-' + idx + '" type="text" value="' + window.escHtml(val) + '" placeholder="Type or click a Word Bank term..." onfocus="window.setSprintActiveBlank(\'' + domId + '\', ' + idx + ')" oninput="window.updateSprintInput(\'' + domId + '\', ' + idx + ', this.value)" ' + disabledAttr + 'class="w-full sm:w-72 px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ' + inputCls + '">' +
        '</div>' +
        (sp.checked && !isOk
          ? '<div class="text-[11px] text-slate-700"><strong>Definition:</strong> ' + window.escHtml(it.definition) + '</div>'
          : '') +
      '</div>';
    }).join('');

    var bankHtml = sp.wordBank.map(function (w, wIdx) {
      var used = Object.keys(sp.values).some(function (k) {
        return window.normAeroAns(sp.values[k]) === window.normAeroAns(w);
      });
      var btnCls = used
        ? 'bg-amber-100 text-amber-900 border-amber-300'
        : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40';
      var disAttr = sp.checked ? 'disabled ' : '';
      return '<button type="button" onclick="window.fillSprintWord(\'' + domId + '\', ' + wIdx + ')" ' + disAttr + 'class="px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer transition-colors ' + btnCls + '">' + window.escHtml(w) + '</button>';
    }).join('');

    var pct = Math.round((correctCount / Math.max(1, sp.items.length)) * 100);
    return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">' +
      '<div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">' +
        '<div>' +
          '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">DYNAMIC REVISION SPRINT</span>' +
          '<h4 class="text-sm sm:text-base font-black text-slate-900 mt-1">Context Sentence Gap-Fill Sprint</h4>' +
          '<p class="text-xs text-slate-500">Click any Word Bank term to fill the active sentence blank, or type your answer directly.</p>' +
        '</div>' +
        '<button type="button" onclick="window.startGapSprint(\'' + domId + '\')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">New 6-Sentence Sprint</button>' +
      '</div>' +
      '<div class="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">' +
        '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">Clickable Word Bank (6 Targets + 2 Distractors)</div>' +
        '<div class="flex flex-wrap gap-1.5">' + bankHtml + '</div>' +
      '</div>' +
      '<div class="space-y-3">' + itemsHtml + '</div>' +
      (sp.checked
        ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">Sprint Result: ' + correctCount + ' / ' + sp.items.length + ' sentences correct (' + pct + '%).</div>'
        : '') +
      '<div class="flex items-center gap-2">' +
        (!sp.checked
          ? '<button type="button" onclick="window.checkGapSprint(\'' + domId + '\')" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Check Sprint Answers</button>'
          : '<button type="button" onclick="window.startGapSprint(\'' + domId + '\')" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Start Another 6-Sentence Sprint</button>') +
      '</div>' +
    '</div>';
  }

  window.renderDomainDrawer = function (card, tab, bodyEl) {
    var d = window.AERO_LEXIS_DATA || {};
    var domId = card.domainId;

    if (tab === 'lexicon') {
      var allTerms = (d.lexicon || []).filter(function (t) { return t.domain === domId; });
      var filtered = cefrFilter === 'ALL' ? allTerms : allTerms.filter(function (t) { return t.cefrLevel === cefrFilter; });
      var masteredCount = allTerms.filter(function (t) { return !!window.AERO_PROGRESS.masteredTerms[t.id]; }).length;

      var filterBtns = ['ALL', 'B1', 'B2', 'C1'].map(function (lvl) {
        var cls = cefrFilter === lvl ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
        return '<button type="button" onclick="window.setDomainCefr(\'' + lvl + '\')" class="px-3 py-1 rounded-full border text-xs font-bold cursor-pointer ' + cls + '">' + lvl + '</button>';
      }).join('');

      bodyEl.innerHTML =
        '<div class="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<span class="font-mono text-xs font-bold text-slate-600 mr-1">CEFR Filter:</span>' +
            filterBtns +
          '</div>' +
          '<span class="font-mono text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">' + masteredCount + ' / ' + allTerms.length + ' Mastered</span>' +
        '</div>' +
        '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
          filtered.map(function (t) {
            var isDone = !!window.AERO_PROGRESS.masteredTerms[t.id];
            var cardBorder = isDone ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200/90 bg-white';
            return '<div class="border rounded-2xl p-4 shadow-2xs space-y-2.5 flex flex-col justify-between ' + cardBorder + '">' +
              '<div class="space-y-2">' +
                '<div class="flex items-start justify-between gap-2">' +
                  '<div>' +
                    '<h4 class="text-sm font-black text-slate-900">' + window.escHtml(t.term) + '</h4>' +
                    '<div class="flex items-center gap-1.5 mt-1">' +
                      '<span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">' + window.escHtml(t.cefrLevel) + '</span>' +
                      '<span class="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">' + window.escHtml(t.partOfSpeech) + '</span>' +
                    '</div>' +
                  '</div>' +
                  '<button type="button" onclick="window.speakAeroTerm(\'' + window.escHtml(t.term).replace(/'/g, '&#39;') + '\')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer shrink-0">Listen</button>' +
                '</div>' +
                '<p class="text-xs text-slate-700 leading-relaxed">' + window.escHtml(t.definition) + '</p>' +
                '<div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-600 italic">&ldquo;' + window.escHtml(t.aviationContext) + '&rdquo;</div>' +
                (t.collocations && t.collocations.length
                  ? '<div class="flex flex-wrap gap-1">' + t.collocations.map(function (col) {
                      return '<span class="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-50 text-sky-900 border border-sky-200">' + window.escHtml(col) + '</span>';
                    }).join('') + '</div>'
                  : '') +
              '</div>' +
              '<div class="pt-2 border-t border-slate-100 flex justify-end">' +
                '<button type="button" onclick="window.toggleMasteredTerm(\'' + t.id + '\')" class="px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ' + (isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200') + '">' + (isDone ? 'Mastered ✓' : 'Mark Mastered') + '</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';
      return;
    }

    if (tab === 'quiz') {
      var quizzes = (d.quizzes || []).filter(function (q) { return q.domain === domId; });
      var qMode = quizModeByDomain[domId] || 'curated';
      var curatedBtnCls = qMode === 'curated' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
      var genBtnCls = qMode === 'generator' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';

      if (qMode === 'generator' && !dynQuizByDomain[domId]) {
        dynQuizByDomain[domId] = buildDynQuizForDomain(domId);
        dynQuizPicksByDomain[domId] = {};
      }
      var dynList = dynQuizByDomain[domId] || [];
      var dynPicks = dynQuizPicksByDomain[domId] || {};
      var dynCorrect = 0;
      dynList.forEach(function (dq, idx) {
        if (dynPicks[idx] === dq.correctIndex) dynCorrect++;
      });

      var topBar = '<div class="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<button type="button" onclick="window.setDomainQuizMode(\'' + domId + '\', \'curated\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + curatedBtnCls + '">Curated Scenarios (' + quizzes.length + ')</button>' +
          '<button type="button" onclick="window.setDomainQuizMode(\'' + domId + '\', \'generator\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + genBtnCls + '">Revision Quiz Generator (10 Qs)</button>' +
        '</div>' +
        (qMode === 'generator'
          ? '<div class="flex items-center gap-2">' +
              '<span class="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">' + dynCorrect + ' / ' + dynList.length + ' Correct</span>' +
              '<button type="button" onclick="window.generateDomainQuiz(\'' + domId + '\')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">New 10-Question Set</button>' +
            '</div>'
          : '') +
      '</div>';

      if (qMode === 'generator') {
        bodyEl.innerHTML = topBar + '<div class="space-y-4">' +
          dynList.map(function (q, qIdx) {
            var picked = dynPicks[qIdx];
            var answered = typeof picked === 'number';
            return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">REVISION Q' + (qIdx + 1) + ' &bull; ' + window.escHtml(q.qType) + ' &bull; ' + window.escHtml(q.cefrLevel) + '</span>' +
                '<span class="font-mono text-[11px] text-slate-500">' + (answered ? 'Answer: ' + window.escHtml(q.targetTerm) : 'Pick 1 option') + '</span>' +
              '</div>' +
              '<p class="text-sm font-bold text-slate-900 leading-relaxed">' + window.escHtml(q.prompt) + '</p>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                q.options.map(function (opt, oIdx) {
                  var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
                  if (answered) {
                    if (oIdx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                    else if (oIdx === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                  return '<button type="button" onclick="window.answerDynQuiz(\'' + domId + '\', ' + qIdx + ', ' + oIdx + ')" class="p-3 rounded-xl border text-left text-xs cursor-pointer transition-colors ' + cls + '">' + window.escHtml(opt) + '</button>';
                }).join('') +
              '</div>' +
              (answered
                ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1">' +
                    '<div><strong>' + window.escHtml(q.targetTerm) + ':</strong> ' + window.escHtml(q.definition) + '</div>' +
                    '<div class="italic text-slate-600">&ldquo;' + window.escHtml(q.aviationContext) + '&rdquo;</div>' +
                  '</div>'
                : '') +
            '</div>';
          }).join('') +
        '</div>';
        return;
      }

      window._quizPicked = window._quizPicked || {};
      bodyEl.innerHTML = topBar + '<div class="space-y-4">' +
        quizzes.map(function (q, qIdx) {
          var picked = window._quizPicked[q.id];
          var answered = typeof picked === 'number';
          return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">SCENARIO ' + (qIdx + 1) + ' &bull; ' + window.escHtml(q.cefrLevel) + '</span>' +
              '<span class="font-mono text-[11px] text-slate-500">Target: ' + window.escHtml(q.targetTerm) + '</span>' +
            '</div>' +
            '<p class="text-sm font-bold text-slate-900 leading-relaxed">' + window.escHtml(q.prompt) + '</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              q.options.map(function (opt, oIdx) {
                var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
                if (answered) {
                  if (oIdx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                  else if (oIdx === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                }
                return '<button type="button" onclick="window.answerDomainQuiz(\'' + q.id + '\', ' + oIdx + ', ' + q.correctIndex + ')" class="p-3 rounded-xl border text-left text-xs cursor-pointer transition-colors ' + cls + '">' + window.escHtml(opt) + '</button>';
              }).join('') +
            '</div>' +
            (answered
              ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"><strong>Explanation:</strong> ' + window.escHtml(q.explanation) + '</div>'
              : '') +
          '</div>';
        }).join('') +
      '</div>';
      return;
    }

    if (tab === 'collocations') {
      var cols = (d.collocations || []).filter(function (c) { return c.domain === domId; });
      var cMode = colModeByDomain[domId] || 'game';
      var gameBtnCls = cMode === 'game' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
      var cardsBtnCls = cMode === 'cards' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';

      if (cMode === 'game' && !colGameByDomain[domId]) {
        colGameByDomain[domId] = buildCollocationRound(domId);
      }
      var state = colGameByDomain[domId];
      var totalPairs = state ? state.pairs.length : 0;
      var matchedCount = state ? Object.keys(state.matchedIds).length : 0;

      var colTopBar = '<div class="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<button type="button" onclick="window.setDomainColMode(\'' + domId + '\', \'game\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + gameBtnCls + '">Interactive Match Game</button>' +
          '<button type="button" onclick="window.setDomainColMode(\'' + domId + '\', \'cards\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cardsBtnCls + '">Reference Cards (' + cols.length + ')</button>' +
        '</div>' +
        (cMode === 'game'
          ? '<div class="flex items-center gap-2">' +
              '<span class="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">' + matchedCount + ' / ' + totalPairs + ' Matched</span>' +
              '<button type="button" onclick="window.newCollocationRound(\'' + domId + '\')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">New 6-Pair Round</button>' +
            '</div>'
          : '') +
      '</div>';

      if (cMode === 'game' && state) {
        var allMatched = totalPairs > 0 && matchedCount === totalPairs;
        var leftHtml = state.pairs.map(function (p, idx) {
          var isMatched = !!state.matchedIds[idx];
          var isSelected = state.selectedLeft === idx;
          var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
          if (isMatched) cls = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
          else if (isSelected) cls = 'bg-amber-50 border-amber-500 text-amber-900 ring-1 ring-amber-400 font-bold';
          var disAttr = isMatched ? 'disabled ' : '';
          return '<button type="button" onclick="window.pickColLeft(\'' + domId + '\', ' + idx + ')" ' + disAttr + 'class="w-full p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ' + cls + '">' +
            window.escHtml(p.lead) + (isMatched ? ' &rarr; ' + window.escHtml(p.match) : '') +
          '</button>';
        }).join('');

        var rightHtml = state.rightOrder.map(function (pairIdx) {
          var p = state.pairs[pairIdx];
          var isMatched = !!state.matchedIds[pairIdx];
          var cls = isMatched
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
            : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
          var disAttr = isMatched ? 'disabled ' : '';
          return '<button type="button" onclick="window.pickColRight(\'' + domId + '\', ' + pairIdx + ')" ' + disAttr + 'class="w-full p-3 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ' + cls + '">' +
            window.escHtml(p.match) +
          '</button>';
        }).join('');

        var matchedSummary = Object.keys(state.matchedIds).map(function (k) {
          var idx = Number(k);
          var p = state.pairs[idx];
          if (!p) return '';
          return '<div class="p-3 rounded-xl bg-emerald-50/40 border border-emerald-200 text-xs space-y-0.5">' +
            '<div class="font-black text-slate-900">' + window.escHtml(p.lead) + ' <span class="text-amber-700">' + window.escHtml(p.match) + '</span></div>' +
            '<div class="text-slate-600">' + window.escHtml(p.meaning) + '</div>' +
          '</div>';
        }).join('');

        bodyEl.innerHTML = colTopBar +
          '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">' +
            '<div>' +
              '<h4 class="text-sm font-black text-slate-900">Click-to-Match Collocation Pairs</h4>' +
              '<p class="text-xs text-slate-500">Click an opening phrase on the left, then click its matching aviation partner on the right.</p>' +
            '</div>' +
            (state.wrongMsg
              ? '<div class="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">' + window.escHtml(state.wrongMsg) + '</div>'
              : '') +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">' +
              '<div class="space-y-2">' +
                '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">1. Opening Word / Verb</div>' +
                leftHtml +
              '</div>' +
              '<div class="space-y-2">' +
                '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">2. Aviation Partner</div>' +
                rightHtml +
              '</div>' +
            '</div>' +
            (allMatched
              ? '<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">' +
                  '<span class="text-xs font-bold text-emerald-900">Round Complete! All ' + totalPairs + ' collocation pairs matched.</span>' +
                  '<button type="button" onclick="window.newCollocationRound(\'' + domId + '\')" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">Play Next Round (6 New Pairs)</button>' +
                '</div>'
              : '') +
            (matchedCount > 0
              ? '<div class="space-y-2 pt-2 border-t border-slate-100">' +
                  '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">Matched Pairs &amp; Meanings</div>' +
                  '<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">' + matchedSummary + '</div>' +
                '</div>'
              : '') +
          '</div>';
        return;
      }

      bodyEl.innerHTML = colTopBar + '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
        cols.map(function (c) {
          var done = !!window.AERO_PROGRESS.collocationDone[c.id];
          return '<div class="border rounded-2xl p-4 shadow-2xs space-y-2 ' + (done ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200/90 bg-white') + '">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-sm font-black text-slate-900">' + window.escHtml(c.lead) + ' <span class="text-amber-700">' + window.escHtml(c.match) + '</span></span>' +
              '<button type="button" onclick="window.toggleCollocationPair(\'' + c.id + '\')" class="px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ' + (done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200') + '">' + (done ? 'Practiced ✓' : 'Mark Practiced') + '</button>' +
            '</div>' +
            '<p class="text-xs text-slate-700">' + window.escHtml(c.meaning) + '</p>' +
            '<p class="text-[11px] text-slate-500 italic">&ldquo;' + window.escHtml(c.example) + '&rdquo;</p>' +
          '</div>';
        }).join('') +
      '</div>';
      return;
    }

    if (tab === 'gapfills') {
      var reports = (d.gapFills || []).filter(function (g) { return g.domain === domId; });
      var activeSelection = activeGapIdxByDomain[domId];
      if (activeSelection === undefined) activeSelection = 0;
      if (activeSelection !== 'sprint' && activeSelection >= reports.length) activeSelection = 0;

      var sprintBtnCls = activeSelection === 'sprint'
        ? 'bg-amber-600 text-white border-amber-600'
        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';

      var switcher = '<div class="flex flex-wrap gap-2">' +
        reports.map(function (r, idx) {
          var cls = activeSelection === idx ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
          return '<button type="button" onclick="window.selectDomainGapIdx(\'' + domId + '\', ' + idx + ')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">Report ' + (idx + 1) + ': ' + window.escHtml(r.title) + '</button>';
        }).join('') +
        '<button type="button" onclick="window.selectDomainGapIdx(\'' + domId + '\', \'sprint\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + sprintBtnCls + '">Context Gap-Fill Sprint (6 Sentences)</button>' +
      '</div>';

      if (activeSelection === 'sprint') {
        if (!gapSprintByDomain[domId]) gapSprintByDomain[domId] = buildGapSprint(domId);
        bodyEl.innerHTML = switcher + renderGapSprintCard(domId, gapSprintByDomain[domId]);
        return;
      }

      bodyEl.innerHTML = switcher + window.renderGapReportCard(reports[activeSelection], 'dom_' + domId);
      return;
    }

    if (tab === 'odd') {
      var odds = (d.oddOneOut || []).filter(function (o) { return o.domain === domId; });
      var oMode = oddModeByDomain[domId] || 'curated';
      var oCurBtnCls = oMode === 'curated' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
      var oGenBtnCls = oMode === 'generator' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';

      if (oMode === 'generator' && !dynOddByDomain[domId]) {
        dynOddByDomain[domId] = buildDynOddForDomain(domId);
        dynOddPicksByDomain[domId] = {};
      }
      var dynOdds = dynOddByDomain[domId] || [];
      var oddPicks = dynOddPicksByDomain[domId] || {};
      var oddCorrect = 0;
      dynOdds.forEach(function (dr, idx) {
        if (oddPicks[idx] === dr.oddIndex) oddCorrect++;
      });

      var oddTopBar = '<div class="bg-white border border-slate-200/90 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<button type="button" onclick="window.setDomainOddMode(\'' + domId + '\', \'curated\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + oCurBtnCls + '">Curated Drills (' + odds.length + ')</button>' +
          '<button type="button" onclick="window.setDomainOddMode(\'' + domId + '\', \'generator\')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + oGenBtnCls + '">Dynamic Generator (5 Rounds)</button>' +
        '</div>' +
        (oMode === 'generator'
          ? '<div class="flex items-center gap-2">' +
              '<span class="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">' + oddCorrect + ' / ' + dynOdds.length + ' Correct</span>' +
              '<button type="button" onclick="window.generateDomainOdd(\'' + domId + '\')" class="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">Generate 5 New Rounds</button>' +
            '</div>'
          : '') +
      '</div>';

      if (oMode === 'generator') {
        var domTitle = getDomainTitle(domId);
        bodyEl.innerHTML = oddTopBar + '<div class="space-y-4">' +
          dynOdds.map(function (o, idx) {
            var picked = oddPicks[idx];
            var answered = typeof picked === 'number';
            return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">' +
              '<span class="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">GENERATED ROUND ' + (idx + 1) + '</span>' +
              '<p class="text-sm font-bold text-slate-900">Which term does NOT belong to "' + window.escHtml(domTitle) + '"?</p>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                o.candidates.map(function (cand, cIdx) {
                  var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
                  if (answered) {
                    if (cIdx === o.oddIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                    else if (cIdx === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                  return '<button type="button" onclick="window.answerDynOdd(\'' + domId + '\', ' + idx + ', ' + cIdx + ')" class="p-3 rounded-xl border text-left text-xs cursor-pointer ' + cls + '">' + window.escHtml(cand) + '</button>';
                }).join('') +
              '</div>' +
              (answered
                ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"><strong>Why:</strong> ' + window.escHtml(o.explanation) + '</div>'
                : '') +
            '</div>';
          }).join('') +
        '</div>';
        return;
      }

      window._oddPicked = window._oddPicked || {};
      bodyEl.innerHTML = oddTopBar + '<div class="space-y-4">' +
        odds.map(function (o, idx) {
          var picked = window._oddPicked[o.id];
          var answered = typeof picked === 'number';
          return '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3">' +
            '<span class="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">DRILL ' + (idx + 1) + '</span>' +
            '<p class="text-sm font-bold text-slate-900">' + window.escHtml(o.prompt) + '</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              o.candidates.map(function (cand, cIdx) {
                var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
                if (answered) {
                  if (cIdx === o.oddIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                  else if (cIdx === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                }
                return '<button type="button" onclick="window.answerOddOneOut(\'' + o.id + '\', ' + cIdx + ', ' + o.oddIndex + ')" class="p-3 rounded-xl border text-left text-xs cursor-pointer ' + cls + '">' + window.escHtml(cand) + '</button>';
              }).join('') +
            '</div>' +
            (answered
              ? '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"><strong>Why:</strong> ' + window.escHtml(o.explanation) + '</div>'
              : '') +
          '</div>';
        }).join('') +
      '</div>';
    }
  };
})();
