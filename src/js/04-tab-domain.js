// Domain Drawer Renderer (Cards 01-09: Lexicon, Quizzes, Collocations, Gap-Fills, Odd-One-Out)
(function () {
  var cefrFilter = 'ALL';
  var activeGapIdxByDomain = {};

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

  window.toggleCollocationPair = function (colId) {
    var cur = !!window.AERO_PROGRESS.collocationDone[colId];
    if (cur) delete window.AERO_PROGRESS.collocationDone[colId];
    else window.AERO_PROGRESS.collocationDone[colId] = true;
    window.AERO_SCORM.save({ id: 'COL_' + colId, response: 'matched', ok: true });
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
      window._quizPicked = window._quizPicked || {};
      bodyEl.innerHTML = '<div class="space-y-4">' +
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
      bodyEl.innerHTML = '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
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
      var rIdx = activeGapIdxByDomain[domId] || 0;
      if (rIdx >= reports.length) rIdx = 0;
      var switcher = reports.length > 1
        ? '<div class="flex flex-wrap gap-2">' + reports.map(function (r, idx) {
            var cls = idx === rIdx ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200';
            return '<button type="button" onclick="window.selectDomainGapIdx(\'' + domId + '\', ' + idx + ')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">Report ' + (idx + 1) + ': ' + window.escHtml(r.title) + '</button>';
          }).join('') + '</div>'
        : '';
      bodyEl.innerHTML = switcher + window.renderGapReportCard(reports[rIdx], 'dom_' + domId);
      return;
    }

    if (tab === 'odd') {
      var odds = (d.oddOneOut || []).filter(function (o) { return o.domain === domId; });
      window._oddPicked = window._oddPicked || {};
      bodyEl.innerHTML = '<div class="space-y-4">' +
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
