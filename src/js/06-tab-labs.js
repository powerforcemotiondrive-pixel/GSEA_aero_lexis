// Card 11: Operational Labs (All 6 Triage Boards, 72 Collocations, 18 Reports, 24 Odd-One-Out)
(function () {
  var activeTriageIdx = 0;
  var activeLabGapIdx = 0;

  window.selectTriageIdx = function (idx) {
    activeTriageIdx = idx;
    window.renderDrawerView();
  };

  window.selectLabGapIdx = function (idx) {
    activeLabGapIdx = idx;
    window.renderDrawerView();
  };

  window.assignTriageBucket = function (triageId, itemId, bucketId) {
    window._triageAssign = window._triageAssign || {};
    window._triageAssign[triageId] = window._triageAssign[triageId] || {};
    window._triageAssign[triageId][itemId] = bucketId;
    if (window._triageChecked) delete window._triageChecked[triageId];
  };

  window.checkTriageBoard = function (triageId) {
    var d = window.AERO_LEXIS_DATA || {};
    var board = (d.triageChallenges || []).find(function (t) { return t.id === triageId; });
    if (!board) return;
    window._triageAssign = window._triageAssign || {};
    var picks = window._triageAssign[triageId] || {};
    var correct = 0;
    board.items.forEach(function (it) {
      if (picks[it.id] === it.targetBucket) correct++;
    });
    var pct = Math.round((correct / Math.max(1, board.items.length)) * 100);
    window._triageChecked = window._triageChecked || {};
    window._triageChecked[triageId] = true;
    window.AERO_PROGRESS.triageScores[triageId] = pct;
    window.AERO_SCORM.save({ id: 'TRIAGE_' + triageId, response: correct + '/' + board.items.length, ok: pct >= 75 });
    window.renderDrawerView();
  };

  window.resetTriageBoard = function (triageId) {
    if (window._triageChecked) delete window._triageChecked[triageId];
    if (window._triageAssign) delete window._triageAssign[triageId];
    delete window.AERO_PROGRESS.triageScores[triageId];
    window.AERO_SCORM.save();
    window.renderDrawerView();
  };

  window.renderLabsDrawer = function (tab, bodyEl) {
    var d = window.AERO_LEXIS_DATA || {};

    if (tab === 'triage') {
      var boards = d.triageChallenges || [];
      var board = boards[activeTriageIdx] || boards[0];
      if (!board) return;
      window._triageAssign = window._triageAssign || {};
      window._triageChecked = window._triageChecked || {};
      var picks = window._triageAssign[board.id] || {};
      var checked = !!window._triageChecked[board.id];
      var correct = 0;

      var switcher = '<div class="flex flex-wrap gap-2">' + boards.map(function (b, idx) {
        var cls = idx === activeTriageIdx ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
        return '<button type="button" onclick="window.selectTriageIdx(' + idx + ')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">' + (idx + 1) + '. ' + window.escHtml(b.title) + '</button>';
      }).join('') + '</div>';

      var bucketsLegend = '<div class="grid grid-cols-1 md:grid-cols-3 gap-3">' + board.buckets.map(function (bk) {
        return '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200">' +
          '<div class="text-xs font-black text-slate-900">' + window.escHtml(bk.label) + '</div>' +
          '<p class="text-[11px] text-slate-600 mt-0.5">' + window.escHtml(bk.description) + '</p>' +
        '</div>';
      }).join('') + '</div>';

      var itemsHtml = '<div class="space-y-2.5">' + board.items.map(function (it) {
        var picked = picks[it.id] || '';
        var isOk = checked && picked === it.targetBucket;
        if (isOk) correct++;
        var rowCls = !checked ? 'border-slate-200/90 bg-white' : (isOk ? 'border-emerald-300 bg-emerald-50/40' : 'border-rose-300 bg-rose-50/40');
        return '<div class="p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ' + rowCls + '">' +
          '<div class="min-w-0">' +
            '<div class="text-xs font-black text-slate-900">' + window.escHtml(it.label) + '</div>' +
            '<div class="text-[11px] text-slate-600">' + window.escHtml(it.clue) + '</div>' +
            (checked ? '<div class="text-[11px] text-slate-700 mt-1"><strong>Check:</strong> ' + window.escHtml(it.explanation) + '</div>' : '') +
          '</div>' +
          '<select onchange="window.assignTriageBucket(\'' + board.id + '\', \'' + it.id + '\', this.value)" ' + (checked ? 'disabled ' : '') + 'class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 shrink-0">' +
            '<option value="">Select category...</option>' +
            board.buckets.map(function (bk) {
              return '<option value="' + window.escHtml(bk.id) + '" ' + (picked === bk.id ? 'selected' : '') + '>' + window.escHtml(bk.label) + '</option>';
            }).join('') +
          '</select>' +
        '</div>';
      }).join('') + '</div>';

      bodyEl.innerHTML = switcher +
        '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">' +
          '<div><h3 class="text-base font-black text-slate-900">' + window.escHtml(board.title) + '</h3><p class="text-xs text-slate-600">' + window.escHtml(board.subtitle) + '</p></div>' +
          bucketsLegend +
          itemsHtml +
          (checked ? '<div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900">Triage Score: ' + correct + ' / ' + board.items.length + ' (' + Math.round((correct / Math.max(1, board.items.length)) * 100) + '%)</div>' : '') +
          '<div class="flex items-center gap-2">' +
            (!checked
              ? '<button type="button" onclick="window.checkTriageBoard(\'' + board.id + '\')" class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">Check Sorting Board</button>'
              : '<button type="button" onclick="window.resetTriageBoard(\'' + board.id + '\')" class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold cursor-pointer">Reset Board</button>') +
          '</div>' +
        '</div>';
      return;
    }

    if (tab === 'all-collocations') {
      var cols = d.collocations || [];
      bodyEl.innerHTML = '<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">' +
        cols.map(function (c) {
          var done = !!window.AERO_PROGRESS.collocationDone[c.id];
          return '<div class="border rounded-2xl p-4 shadow-2xs space-y-1.5 ' + (done ? 'border-emerald-300 bg-emerald-50/30' : 'border-slate-200/90 bg-white') + '">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="text-xs font-black text-slate-900">' + window.escHtml(c.lead) + ' <span class="text-amber-700">' + window.escHtml(c.match) + '</span></span>' +
              '<button type="button" onclick="window.toggleCollocationPair(\'' + c.id + '\')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ' + (done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 border border-slate-200') + '">' + (done ? 'Practiced ✓' : 'Practice') + '</button>' +
            '</div>' +
            '<p class="text-[11px] text-slate-600">' + window.escHtml(c.meaning) + '</p>' +
          '</div>';
        }).join('') +
      '</div>';
      return;
    }

    if (tab === 'all-gaps') {
      var reports = d.gapFills || [];
      var r = reports[activeLabGapIdx] || reports[0];
      var pills = '<div class="flex flex-wrap gap-1.5">' + reports.map(function (rep, idx) {
        var done = typeof window.AERO_PROGRESS.gapScores[rep.id] === 'number';
        var cls = idx === activeLabGapIdx ? 'bg-amber-600 text-white border-amber-600' : (done ? 'bg-emerald-50 text-emerald-900 border-emerald-300' : 'bg-white text-slate-700 border-slate-200');
        return '<button type="button" onclick="window.selectLabGapIdx(' + idx + ')" class="px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">' + (idx + 1) + '. ' + window.escHtml(rep.title) + '</button>';
      }).join('') + '</div>';
      bodyEl.innerHTML = pills + window.renderGapReportCard(r, 'lab');
      return;
    }

    if (tab === 'all-odd') {
      var odds = d.oddOneOut || [];
      window._oddPicked = window._oddPicked || {};
      bodyEl.innerHTML = '<div class="space-y-3.5">' +
        odds.map(function (o, idx) {
          var picked = window._oddPicked[o.id];
          var answered = typeof picked === 'number';
          return '<div class="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-2.5">' +
            '<div class="flex items-center justify-between"><span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">DRILL ' + (idx + 1) + ' &bull; ' + window.escHtml(o.domain) + '</span></div>' +
            '<p class="text-xs sm:text-sm font-bold text-slate-900">' + window.escHtml(o.prompt) + '</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
              o.candidates.map(function (cand, cIdx) {
                var cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:border-amber-400';
                if (answered) {
                  if (cIdx === o.oddIndex) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold';
                  else if (cIdx === picked) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                }
                return '<button type="button" onclick="window.answerOddOneOut(\'' + o.id + '\', ' + cIdx + ', ' + o.oddIndex + ')" class="p-2.5 rounded-xl border text-left text-xs cursor-pointer ' + cls + '">' + window.escHtml(cand) + '</button>';
              }).join('') +
            '</div>' +
            (answered ? '<p class="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">' + window.escHtml(o.explanation) + '</p>' : '') +
          '</div>';
        }).join('') +
      '</div>';
    }
  };
})();
