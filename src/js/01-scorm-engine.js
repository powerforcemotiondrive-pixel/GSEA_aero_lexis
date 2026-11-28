// SCORM 1.2 Runtime Engine & Composite Mastery Tracker
(function () {
  var STORAGE_KEY = 'enac_gsea_aero_lexis_v1';
  var scormApi = null;

  function findScorm(win) {
    var tries = 0;
    while (win && tries < 10) {
      if (win.API) return win.API;
      if (win.parent && win.parent !== win) {
        win = win.parent;
      } else {
        break;
      }
      tries++;
    }
    return (win && win.opener && win.opener.API) ? win.opener.API : null;
  }

  window.AERO_PROGRESS = {
    masteredTerms: {},
    quizScores: {},
    gapScores: {},
    collocationDone: {},
    triageScores: {},
    oddScores: {},
    diagramSpotter: {},
    exams: []
  };

  function initScorm() {
    try {
      scormApi = findScorm(window);
      if (scormApi) {
        scormApi.LMSInitialize('');
        var st = scormApi.LMSGetValue('cmi.core.lesson_status');
        if (!st || st === 'not attempted') {
          scormApi.LMSSetValue('cmi.core.lesson_status', 'incomplete');
          scormApi.LMSCommit('');
        }
      }
    } catch (e) {}
    restoreProgress();
  }

  function restoreProgress() {
    var raw = '';
    try {
      if (scormApi) raw = scormApi.LMSGetValue('cmi.suspend_data') || '';
    } catch (e) {}
    if (!raw) {
      try {
        if (typeof localStorage !== 'undefined' && localStorage) {
          raw = localStorage.getItem(STORAGE_KEY) || '';
        }
      } catch (e) {}
    }
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        window.AERO_PROGRESS.masteredTerms = parsed.mt || {};
        window.AERO_PROGRESS.quizScores = parsed.qs || {};
        window.AERO_PROGRESS.gapScores = parsed.gs || {};
        window.AERO_PROGRESS.collocationDone = parsed.cd || {};
        window.AERO_PROGRESS.triageScores = parsed.ts || {};
        window.AERO_PROGRESS.oddScores = parsed.os || {};
        window.AERO_PROGRESS.diagramSpotter = parsed.ds || {};
        window.AERO_PROGRESS.exams = Array.isArray(parsed.ex) ? parsed.ex : [];
      }
    } catch (e) {}
  }

  function getMasteryStats() {
    var d = window.AERO_LEXIS_DATA || {};
    var p = window.AERO_PROGRESS;
    var totalTerms = (d.lexicon || []).length || 306;
    var masteredCount = Object.keys(p.masteredTerms).filter(function (k) { return p.masteredTerms[k]; }).length;
    var quizDone = Object.keys(p.quizScores).length;
    var quizAvg = quizDone > 0 ? Math.round(Object.values(p.quizScores).reduce(function (a, b) { return a + b; }, 0) / quizDone) : 0;
    var gapDone = Object.keys(p.gapScores).length;
    var gapAvg = gapDone > 0 ? Math.round(Object.values(p.gapScores).reduce(function (a, b) { return a + b; }, 0) / gapDone) : 0;
    var colDone = Object.keys(p.collocationDone).filter(function (k) { return p.collocationDone[k]; }).length;
    var triageDone = Object.keys(p.triageScores).length;
    var oddDone = Object.keys(p.oddScores).length;
    var spotterHits = Object.keys(p.diagramSpotter).filter(function (k) { return p.diagramSpotter[k]; }).length;
    var bestExam = p.exams.length > 0 ? Math.max.apply(null, p.exams.map(function (e) { return e.pct || 0; })) : 0;

    var termWeight = Math.min(100, Math.round((masteredCount / Math.max(1, totalTerms)) * 100));
    var activityScores = [];
    if (masteredCount > 0) activityScores.push(termWeight);
    if (quizDone > 0) activityScores.push(quizAvg);
    if (gapDone > 0) activityScores.push(gapAvg);
    if (p.exams.length > 0) activityScores.push(bestExam);
    var composite = activityScores.length > 0
      ? Math.round(activityScores.reduce(function (a, b) { return a + b; }, 0) / activityScores.length)
      : 0;

    return {
      totalTerms: totalTerms,
      masteredCount: masteredCount,
      quizDone: quizDone,
      quizTotal: (d.quizzes || []).length,
      quizAvg: quizAvg,
      gapDone: gapDone,
      gapTotal: (d.gapFills || []).length,
      gapAvg: gapAvg,
      colDone: colDone,
      colTotal: (d.collocations || []).length,
      triageDone: triageDone,
      triageTotal: (d.triageChallenges || []).length,
      oddDone: oddDone,
      oddTotal: (d.oddOneOut || []).length,
      spotterHits: spotterHits,
      bestExam: bestExam,
      composite: composite,
      scormConnected: !!scormApi
    };
  }

  function saveProgress(interactionInfo) {
    var p = window.AERO_PROGRESS;
    var compact = JSON.stringify({
      mt: p.masteredTerms,
      qs: p.quizScores,
      gs: p.gapScores,
      cd: p.collocationDone,
      ts: p.triageScores,
      os: p.oddScores,
      ds: p.diagramSpotter,
      ex: p.exams.slice(-10)
    });
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.setItem(STORAGE_KEY, compact);
      }
    } catch (e) {}

    var stats = getMasteryStats();
    var pill = document.getElementById('header-mastery-pill');
    if (pill) {
      pill.textContent = 'Mastery: ' + stats.composite + '%';
    }

    try {
      if (!scormApi) return;
      scormApi.LMSSetValue('cmi.core.score.min', '0');
      scormApi.LMSSetValue('cmi.core.score.max', '100');
      scormApi.LMSSetValue('cmi.core.score.raw', String(stats.composite));
      scormApi.LMSSetValue('cmi.core.lesson_status', stats.composite >= 75 ? 'passed' : 'incomplete');
      if (compact.length <= 4096) {
        scormApi.LMSSetValue('cmi.suspend_data', compact);
      }
      if (interactionInfo && interactionInfo.id) {
        var idx = Number(scormApi.LMSGetValue('cmi.interactions._count')) || 0;
        var safeId = String(interactionInfo.id).replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 64);
        scormApi.LMSSetValue('cmi.interactions.' + idx + '.id', safeId);
        scormApi.LMSSetValue('cmi.interactions.' + idx + '.type', 'choice');
        scormApi.LMSSetValue('cmi.interactions.' + idx + '.student_response', String(interactionInfo.response || ''));
        scormApi.LMSSetValue('cmi.interactions.' + idx + '.result', interactionInfo.ok ? 'correct' : 'wrong');
        scormApi.LMSSetValue('cmi.interactions.' + idx + '.weighting', '1');
      }
      scormApi.LMSCommit('');
    } catch (e) {}
  }

  window.addEventListener('beforeunload', function () {
    try {
      if (scormApi) {
        scormApi.LMSCommit('');
        scormApi.LMSFinish('');
      }
    } catch (e) {}
  });

  window.AERO_SCORM = {
    init: initScorm,
    save: saveProgress,
    getStats: getMasteryStats,
    reset: function () {
      window.AERO_PROGRESS = {
        masteredTerms: {}, quizScores: {}, gapScores: {},
        collocationDone: {}, triageScores: {}, oddScores: {},
        diagramSpotter: {}, exams: []
      };
      saveProgress();
    }
  };
})();
