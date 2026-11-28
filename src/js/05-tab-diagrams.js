// Card 10: Interactive Technical Blueprint Diagrams (5 Schematics, 50 Hotspots)
(function () {
  var activeDiagramIdx = 0;
  var activeHotspotId = null;
  var spotterTargetId = null;
  var spotterFeedback = '';

  function pickNextSpotterTarget(diagram) {
    if (!diagram || !diagram.hotspots || !diagram.hotspots.length) return null;
    var unhit = diagram.hotspots.filter(function (h) { return !window.AERO_PROGRESS.diagramSpotter[h.id]; });
    var pool = unhit.length > 0 ? unhit : diagram.hotspots;
    return pool[Math.floor(Math.random() * pool.length)].id;
  }

  window.selectDiagramIdx = function (idx) {
    activeDiagramIdx = idx;
    activeHotspotId = null;
    spotterTargetId = null;
    spotterFeedback = '';
    window.renderDrawerView();
  };

  window.clickHotspot = function (hsId, mode) {
    var d = window.AERO_LEXIS_DATA || {};
    var diag = (d.visualDiagrams || [])[activeDiagramIdx];
    if (!diag) return;

    if (mode === 'spotter') {
      if (hsId === spotterTargetId) {
        window.AERO_PROGRESS.diagramSpotter[hsId] = true;
        var hit = diag.hotspots.find(function (h) { return h.id === hsId; });
        spotterFeedback = 'Correct! Located: ' + (hit ? hit.label : hsId);
        window.AERO_SCORM.save({ id: 'SPOT_' + hsId, response: 'located', ok: true });
        spotterTargetId = pickNextSpotterTarget(diag);
      } else {
        var clicked = diag.hotspots.find(function (h) { return h.id === hsId; });
        spotterFeedback = 'That pin is "' + (clicked ? clicked.label : hsId) + '". Try again!';
      }
    } else {
      activeHotspotId = hsId;
    }
    window.renderDrawerView();
  };

  function getBlueprintSvg(diagId) {
    if (diagId === 'turbofan-systems') {
      return '<svg viewBox="0 0 800 420" class="w-full h-full opacity-55" fill="none" stroke="#38bdf8" stroke-width="2">' +
        '<path d="M120 120 Q400 70 680 145 L680 275 Q400 350 120 300 Z"/>' +
        '<ellipse cx="145" cy="210" rx="28" ry="88"/>' +
        '<line x1="175" y1="210" x2="660" y2="210" stroke-dasharray="6 4"/>' +
        '<rect x="240" y="155" width="160" height="110" rx="12"/>' +
        '<rect x="420" y="165" width="140" height="90" rx="10"/>' +
      '</svg>';
    }
    if (diagId === 'runway-emergency') {
      return '<svg viewBox="0 0 800 420" class="w-full h-full opacity-55" fill="none" stroke="#38bdf8" stroke-width="2">' +
        '<rect x="70" y="165" width="660" height="90" rx="4"/>' +
        '<line x1="90" y1="210" x2="710" y2="210" stroke-dasharray="22 14" stroke-width="3"/>' +
        '<rect x="20" y="165" width="50" height="90" stroke-dasharray="5 5"/>' +
        '<rect x="730" y="165" width="50" height="90" stroke-dasharray="5 5"/>' +
        '<path d="M180 165 L240 105 L560 105 L620 165"/>' +
      '</svg>';
    }
    if (diagId === 'aero-meteo') {
      return '<svg viewBox="0 0 800 420" class="w-full h-full opacity-55" fill="none" stroke="#38bdf8" stroke-width="2">' +
        '<path d="M80 280 Q260 140 520 180 T740 120"/>' +
        '<path d="M190 220 C240 175 430 185 560 225 C410 245 250 245 190 220 Z"/>' +
        '<circle cx="620" cy="140" r="55" stroke-dasharray="6 5"/>' +
      '</svg>';
    }
    if (diagId === 'apron-gse') {
      return '<svg viewBox="0 0 800 420" class="w-full h-full opacity-55" fill="none" stroke="#38bdf8" stroke-width="2">' +
        '<rect x="110" y="70" width="580" height="280" rx="14" stroke-dasharray="8 6"/>' +
        '<line x1="400" y1="70" x2="400" y2="350" stroke-dasharray="12 8"/>' +
        '<path d="M370 140 L430 140 L430 270 L530 300 L530 320 L430 305 L430 340 L460 355 L340 355 L370 340 L370 305 L270 320 L270 300 L370 270 Z"/>' +
      '</svg>';
    }
    return '<svg viewBox="0 0 800 420" class="w-full h-full opacity-55" fill="none" stroke="#38bdf8" stroke-width="2">' +
      '<path d="M90 210 Q130 185 210 185 L590 185 Q650 185 690 210 Q650 235 590 235 L210 235 Q130 235 90 210 Z"/>' +
      '<path d="M310 185 L430 55 L485 55 L420 185"/>' +
      '<path d="M310 235 L430 365 L485 365 L420 235"/>' +
      '<path d="M585 185 L650 120 L685 120 L645 185"/>' +
      '<path d="M585 235 L650 300 L685 300 L645 235"/>' +
    '</svg>';
  }

  window.renderDiagramsDrawer = function (tab, bodyEl) {
    var d = window.AERO_LEXIS_DATA || {};
    var diagrams = d.visualDiagrams || [];
    var diag = diagrams[activeDiagramIdx] || diagrams[0];
    if (!diag) {
      bodyEl.innerHTML = '<p class="text-xs text-slate-500">No diagrams loaded.</p>';
      return;
    }

    var isSpotter = tab === 'spotter';
    if (isSpotter && !spotterTargetId) {
      spotterTargetId = pickNextSpotterTarget(diag);
    }
    if (!isSpotter && !activeHotspotId && diag.hotspots.length) {
      activeHotspotId = diag.hotspots[0].id;
    }

    var selectedHs = diag.hotspots.find(function (h) { return h.id === activeHotspotId; });
    var targetHs = diag.hotspots.find(function (h) { return h.id === spotterTargetId; });

    var switcher = '<div class="flex flex-wrap gap-2">' + diagrams.map(function (dg, idx) {
      var cls = idx === activeDiagramIdx ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
      return '<button type="button" onclick="window.selectDiagramIdx(' + idx + ')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">' + (idx + 1) + '. ' + window.escHtml(dg.title) + '</button>';
    }).join('') + '</div>';

    var banner = isSpotter
      ? '<div class="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">' +
          '<div>' +
            '<div class="font-mono text-[10.5px] font-bold text-amber-800 uppercase">Spotter Test Mode</div>' +
            '<div class="text-sm font-black text-slate-900">Click the pin for: <span class="text-amber-700">' + window.escHtml(targetHs ? targetHs.label : '') + '</span></div>' +
            (targetHs ? '<p class="text-xs text-slate-600 mt-0.5">Clue: ' + window.escHtml(targetHs.summary) + '</p>' : '') +
          '</div>' +
          (spotterFeedback ? '<span class="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-white border border-amber-300 text-slate-900">' + window.escHtml(spotterFeedback) + '</span>' : '') +
        '</div>'
      : '<div class="p-3 rounded-xl bg-white border border-slate-200/90 text-xs text-slate-600"><strong>' + window.escHtml(diag.subtitle) + ':</strong> ' + window.escHtml(diag.description) + '</div>';

    var pinsHtml = diag.hotspots.map(function (h, hIdx) {
      var isAct = !isSpotter && activeHotspotId === h.id;
      var isHit = isSpotter && !!window.AERO_PROGRESS.diagramSpotter[h.id];
      var pinCls = isAct
        ? 'bg-amber-500 text-white border-white scale-110 ring-4 ring-amber-400/40'
        : (isHit ? 'bg-emerald-500 text-white border-white' : 'bg-sky-500 text-white border-white hover:bg-amber-500');
      return '<button type="button" onclick="window.clickHotspot(\'' + h.id + '\', \'' + tab + '\')" style="left:' + h.x + '%;top:' + h.y + '%;" title="' + (isSpotter ? 'Hotspot #' + (hIdx + 1) : window.escHtml(h.label)) + '" class="hotspot-pin absolute w-7 h-7 rounded-full border-2 font-mono text-[11px] font-black shadow-md flex items-center justify-center cursor-pointer transition-all ' + pinCls + '">' + (hIdx + 1) + '</button>';
    }).join('');

    var detailHtml = !isSpotter && selectedHs
      ? '<div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-2.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2">' +
            '<div class="flex items-center gap-2">' +
              '<h4 class="text-base font-black text-slate-900">' + window.escHtml(selectedHs.label) + '</h4>' +
              '<span class="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200">' + window.escHtml(selectedHs.domain) + '</span>' +
            '</div>' +
            '<button type="button" onclick="window.speakAeroTerm(\'' + window.escHtml(selectedHs.label).replace(/'/g, '&#39;') + '\')" class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer">Listen</button>' +
          '</div>' +
          '<p class="text-xs sm:text-sm text-slate-700 leading-relaxed">' + window.escHtml(selectedHs.summary) + '</p>' +
          '<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">' +
            '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700"><strong>Operational Note:</strong> ' + window.escHtml(selectedHs.operationalNote) + '</div>' +
            '<div class="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950"><strong>Key Collocation:</strong> <span class="font-mono font-bold">' + window.escHtml(selectedHs.collocation) + '</span></div>' +
          '</div>' +
        '</div>'
      : '';

    bodyEl.innerHTML = switcher + banner +
      '<div class="blueprint-canvas relative w-full h-72 sm:h-96 rounded-2xl border border-slate-700 overflow-hidden shadow-inner">' +
        getBlueprintSvg(diag.id) +
        pinsHtml +
      '</div>' +
      detailHtml;
  };
})();
