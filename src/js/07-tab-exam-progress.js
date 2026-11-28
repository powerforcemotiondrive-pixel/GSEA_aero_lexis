// Card 12: Timed Closed-Book Exam Engine & Progress / Teacher Report
(function () {
  var examState = null;
  var examTimer = null;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function buildExamQuestions(count) {
    var d = window.AERO_LEXIS_DATA || {};
    var curated = shuffle(d.quizzes || []).map(function (q) {
      return {
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        domain: q.domain
      };
    });
    if (curated.length >= count) return curated.slice(0, count);

    var lexicon = shuffle(d.lexicon || []);
    var dynamic = [];
    for (var i = 0; i < lexicon.length && (curated.length + dynamic.length) < count; i++) {
      var t = lexicon[i];
      var dists = shuffle(lexicon.filter(function (x) { return x.id !== t.id && x.domain === t.domain; })).slice(0, 3);
      if (dists.length < 3) dists = shuffle(lexicon.filter(function (x) { return x.id !== t.id; })).slice(0, 3);
      var opts = shuffle([t.term].concat(dists.map(function (x) { return x.term; })));
      dynamic.push({
        prompt: 'Identify the technical term matching this definition: "' + t.definition + '"',
        options: opts,
        correctIndex: opts.indexOf(t.term),
        explanation: t.term + ': ' + t.aviationContext,
        domain: t.domain
      });
    }
    return curated.concat(dynamic).slice(0, count);
  }

  window.startTimedExam = function (qCount, minutes) {
    if (examTimer) clearInterval(examTimer);
    examState = {
      title: qCount + '-Question Exam',
      questions: buildExamQuestions(qCount),
      answers: {},
      secondsLeft: minutes * 60,
      submitted: false,
      scorePct: 0,
      correctCount: 0
    };
    examTimer = setInterval(function () {
      if (!examState || examState.submitted) {
        clearInterval(examTimer);
        return;
      }
      examState.secondsLeft--;
      var el = document.getElementById('exam-timer-readout');
      if (el) {
        var m = Math.floor(Math.max(0, examState.secondsLeft) / 60);
        var s = Math.max(0, examState.secondsLeft) % 60;
        el.textContent = m + ':' + (s < 10 ? '0' : '') + s;
      }
      if (examState.secondsLeft <= 0) {
        window.submitTimedExam();
      }
    }, 1000);
    window.renderDrawerView();
  };

  window.pickExamOption = function (qIdx, optIdx) {
    if (!examState || examState.submitted) return;
    examState.answers[qIdx] = optIdx;
    window.renderDrawerView();
  };

  window.submitTimedExam = function () {
    if (!examState || examState.submitted) return;
    if (examTimer) clearInterval(examTimer);
    var correct = 0;
    examState.questions.forEach(function (q, idx) {
      if (examState.answers[idx] === q.correctIndex) correct++;
    });
    var pct = Math.round((correct / Math.max(1, examState.questions.length)) * 100);
    examState.submitted = true;
    examState.correctCount = correct;
    examState.scorePct = pct;
    window.AERO_PROGRESS.exams.push({
      title: examState.title,
      correct: correct,
      total: examState.questions.length,
      pct: pct,
      date: new Date().toISOString().slice(0, 10)
    });
    window.AERO_SCORM.save({
      id: 'EXAM_' + examState.questions.length + 'Q',
      response: correct + '/' + examState.questions.length + ' (' + pct + '%)',
      ok: pct >= 75
    });
    window.renderDrawerView();
  };

  window.clearExamState = function () {
    if (examTimer) clearInterval(examTimer);
    examState = null;
    window.renderDrawerView();
  };

  window.copyAeroSummary = function () {
    var st = window.AERO_SCORM.getStats();
    var lines = [
      'ENAC GSEA Aero Lexis (AVIA-204) — Progress Summary',
      'Date: ' + new Date().toISOString().slice(0, 10),
      'Composite Mastery: ' + st.composite + '% (Passing target: 75%)',
      'Terms Mastered: ' + st.masteredCount + ' / ' + st.totalTerms,
      'Scenario Quizzes: ' + st.quizDone + ' / ' + st.quizTotal + ' (Avg: ' + st.quizAvg + '%)',
      'Operational Reports: ' + st.gapDone + ' / ' + st.gapTotal + ' (Avg: ' + st.gapAvg + '%)',
      'Collocations: ' + st.colDone + ' / ' + st.colTotal + ' | Sorting Boards: ' + st.triageDone + ' / ' + st.triageTotal,
      'Best Timed Exam: ' + st.bestExam + '%'
    ].join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines);
        var toast = document.getElementById('aero-copy-toast');
        if (toast) toast.classList.remove('hidden');
      }
    } catch (e) {}
  };

  window.downloadAeroCsv = function () {
    var d = window.AERO_LEXIS_DATA || {};
    var rows = ['"Domain","Terms Mastered","Total Terms"'];
    (d.domains || []).forEach(function (dom) {
      var list = (d.lexicon || []).filter(function (t) { return t.domain === dom.id; });
      var done = list.filter(function (t) { return !!window.AERO_PROGRESS.masteredTerms[t.id]; }).length;
      rows.push('"' + dom.title.replace(/"/g, '""') + '",' + done + ',' + list.length);
    });
    try {
      var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'ENAC_GSEA_Aero_Lexis_Progress_' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {}
  };

  window.resetAeroAll = function () {
    if (typeof window.confirm === 'function' && !window.confirm('Reset all recorded Aero Lexis progress and scores?')) return;
    window.AERO_SCORM.reset();
    window.renderDrawerView();
  };

  window.renderExamProgressDrawer = function (tab, bodyEl) {
    if (tab === 'exam') {
      if (!examState) {
        bodyEl.innerHTML =
          '<div class="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-2xs space-y-5">' +
            '<div>' +
              '<span class="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300/60">CLOSED-BOOK EXAM ENGINE</span>' +
              '<h3 class="text-base sm:text-lg font-black text-slate-900 mt-2">Select an Assessment Format</h3>' +
              '<p class="text-xs text-slate-600">Questions are drawn from all 9 domains and scored immediately against the 75% mastery standard.</p>' +
            '</div>' +
            '<div class="grid grid-cols-1 md:grid-cols-3 gap-4">' +
              '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">' +
                '<div><h4 class="text-sm font-black text-slate-900">Module Check (15 Q)</h4><p class="text-xs text-slate-600 mt-1">Fast 10-minute diagnostic quiz across core operational terms.</p></div>' +
                '<button type="button" onclick="window.startTimedExam(15, 10)" class="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Start 15Q Check</button>' +
              '</div>' +
              '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">' +
                '<div><h4 class="text-sm font-black text-slate-900">Mid-Term Test (25 Q)</h4><p class="text-xs text-slate-600 mt-1">18-minute mixed scenario and technical lexicon evaluation.</p></div>' +
                '<button type="button" onclick="window.startTimedExam(25, 18)" class="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">Start 25Q Mid-Term</button>' +
              '</div>' +
              '<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">' +
                '<div><h4 class="text-sm font-black text-slate-900">Full Final (40 Q)</h4><p class="text-xs text-slate-600 mt-1">30-minute comprehensive end-of-course assessment.</p></div>' +
                '<button type="button" onclick="window.startTimedExam(40, 30)" class="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer">Start 40Q Final</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        return;
      }

      var mins = Math.floor(Math.max(0, examState.secondsLeft) / 60);
      var secs = Math.max(0, examState.secondsLeft) % 60;
      var timeStr = mins + ':' + (secs < 10 ? '0' : '') + secs;
      var examBannerCls = examState.scorePct >= 75 ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-950';
      var examBannerMsg = examState.scorePct >= 75 ? 'PASSED (75% Mastery Achieved)' : 'Keep Practicing (Target: 75%)';

      bodyEl.innerHTML =
        '<div class="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10 shadow-xs">' +
          '<div class="font-mono text-xs font-bold text-slate-900">' + window.escHtml(examState.title) + ' &bull; ' + Object.keys(examState.answers).length + ' / ' + examState.questions.length + ' answered</div>' +
          '<div class="flex items-center gap-2">' +
            (!examState.submitted ? '<span class="font-mono text-xs font-black px-3 py-1 rounded bg-slate-900 text-amber-300" id="exam-timer-readout">' + timeStr + '</span>' : '') +
            (!examState.submitted
              ? '<button type="button" onclick="window.submitTimedExam()" class="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Submit Exam</button>'
              : '<button type="button" onclick="window.clearExamState()" class="px-4 py-1.5 rounded-lg bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer">New Exam</button>') +
          '</div>' +
        '</div>' +
        (examState.submitted
          ? '<div class="p-4 rounded-xl border text-sm font-bold ' + examBannerCls + '">Exam Score: ' + examState.correctCount + ' / ' + examState.questions.length + ' (' + examState.scorePct + '%) &mdash; ' + examBannerMsg + '</div>'
          : '') +
        '<div class="space-y-3.5">' +
          examState.questions.map(function (q, qIdx) {
            var picked = examState.answers[qIdx];
            return '<div class="bg-white border border-slate-200/90 rounded-2xl p-4 space-y-2.5">' +
              '<div class="font-mono text-[10px] font-bold text-slate-500">QUESTION ' + (qIdx + 1) + ' &bull; ' + window.escHtml(q.domain) + '</div>' +
              '<p class="text-xs sm:text-sm font-bold text-slate-900">' + window.escHtml(q.prompt) + '</p>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                q.options.map(function (opt, oIdx) {
                  var cls = 'bg-slate-50 border-slate-200 text-slate-800';
                  if (!examState.submitted) {
                    if (picked === oIdx) cls = 'bg-amber-50 border-amber-500 text-amber-950 font-bold';
                  } else {
                    if (oIdx === q.correctIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                    else if (picked === oIdx) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                  return '<button type="button" onclick="window.pickExamOption(' + qIdx + ', ' + oIdx + ')" class="p-2.5 rounded-xl border text-left text-xs cursor-pointer ' + cls + '">' + window.escHtml(opt) + '</button>';
                }).join('') +
              '</div>' +
              (examState.submitted ? '<div class="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200"><strong>Explanation:</strong> ' + window.escHtml(q.explanation) + '</div>' : '') +
            '</div>';
          }).join('') +
        '</div>';
      return;
    }

    var st = window.AERO_SCORM.getStats();
    var d = window.AERO_LEXIS_DATA || {};
    bodyEl.innerHTML =
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">' +
        '<div class="bg-white border border-slate-200/90 rounded-2xl p-4"><div class="font-mono text-[10.5px] font-bold text-slate-500 uppercase">Composite Mastery</div><div class="text-2xl font-black text-slate-900 mt-1">' + st.composite + '%</div><div class="text-xs text-slate-500 mt-0.5">Passing benchmark: 75%</div></div>' +
        '<div class="bg-white border border-slate-200/90 rounded-2xl p-4"><div class="font-mono text-[10.5px] font-bold text-slate-500 uppercase">Terms Mastered</div><div class="text-2xl font-black text-slate-900 mt-1">' + st.masteredCount + ' / ' + st.totalTerms + '</div><div class="text-xs text-slate-500 mt-0.5">Across 9 operational domains</div></div>' +
        '<div class="bg-white border border-slate-200/90 rounded-2xl p-4"><div class="font-mono text-[10.5px] font-bold text-slate-500 uppercase">Tracking Mode</div><div class="text-sm font-black text-slate-900 mt-1.5">' + (st.scormConnected ? 'Moodle SCORM 1.2 Active' : 'Offline Browser Auto-Save') + '</div><div class="text-xs text-slate-500 mt-0.5">Best Exam: ' + st.bestExam + '%</div></div>' +
      '</div>' +
      '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 space-y-4">' +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<button type="button" onclick="window.copyAeroSummary()" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Copy Summary for Teacher</button>' +
          '<button type="button" onclick="window.downloadAeroCsv()" class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer">Download CSV Report</button>' +
          '<button type="button" onclick="window.resetAeroAll()" class="px-4 py-2 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 text-rose-700 text-xs font-bold cursor-pointer sm:ml-auto">Reset Progress</button>' +
          '<span id="aero-copy-toast" class="hidden font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">Copied!</span>' +
        '</div>' +
        '<div class="overflow-x-auto border border-slate-200 rounded-xl">' +
          '<table class="w-full text-left text-xs">' +
            '<thead class="bg-slate-100 text-slate-600 font-mono text-[10.5px] uppercase"><tr><th class="px-3 py-2.5">Domain</th><th class="px-3 py-2.5">Terms Mastered</th><th class="px-3 py-2.5">Quizzes</th></tr></thead>' +
            '<tbody class="divide-y divide-slate-200">' +
              (d.domains || []).map(function (dom) {
                var list = (d.lexicon || []).filter(function (t) { return t.domain === dom.id; });
                var done = list.filter(function (t) { return !!window.AERO_PROGRESS.masteredTerms[t.id]; }).length;
                var qList = (d.quizzes || []).filter(function (q) { return q.domain === dom.id; });
                var qDone = qList.filter(function (q) { return typeof window.AERO_PROGRESS.quizScores[q.id] === 'number'; }).length;
                return '<tr><td class="px-3 py-2 font-bold text-slate-900">' + window.escHtml(dom.index + ' · ' + dom.title) + '</td><td class="px-3 py-2 font-mono">' + done + ' / ' + list.length + '</td><td class="px-3 py-2 font-mono">' + qDone + ' / ' + qList.length + '</td></tr>';
              }).join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  };
})();
