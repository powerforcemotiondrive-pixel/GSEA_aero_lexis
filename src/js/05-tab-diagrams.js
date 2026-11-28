// Card 10: Interactive Technical Blueprint Diagrams (5 Precision Vector Schematics, 50 Hotspots)
(function () {
  var activeDiagramIdx = 0;
  var activeHotspotId = null;
  var spotterTargetId = null;
  var spotterFeedback = '';
  var showSpotterHint = false;

  function pickNextSpotterTarget(diagram) {
    if (!diagram || !diagram.hotspots || !diagram.hotspots.length) return null;
    var unhit = diagram.hotspots.filter(function (h) { return !window.AERO_PROGRESS.diagramSpotter[h.id]; });
    if (unhit.length === 0) return null;
    return unhit[Math.floor(Math.random() * unhit.length)].id;
  }

  window.selectDiagramIdx = function (idx) {
    activeDiagramIdx = idx;
    activeHotspotId = null;
    spotterTargetId = null;
    spotterFeedback = '';
    showSpotterHint = false;
    window.renderDrawerView();
  };

  window.toggleSpotterHint = function () {
    showSpotterHint = !showSpotterHint;
    window.renderDrawerView();
  };

  window.resetDiagramSpotter = function () {
    var d = window.AERO_LEXIS_DATA || {};
    var diag = (d.visualDiagrams || [])[activeDiagramIdx];
    if (diag && diag.hotspots) {
      diag.hotspots.forEach(function (h) {
        delete window.AERO_PROGRESS.diagramSpotter[h.id];
      });
    }
    spotterFeedback = '';
    showSpotterHint = false;
    spotterTargetId = pickNextSpotterTarget(diag);
    window.AERO_SCORM.save();
    window.renderDrawerView();
  };

  window.clickHotspot = function (hsId, mode) {
    var d = window.AERO_LEXIS_DATA || {};
    var diag = (d.visualDiagrams || [])[activeDiagramIdx];
    if (!diag) return;

    if (mode === 'spotter') {
      if (!spotterTargetId) spotterTargetId = pickNextSpotterTarget(diag);
      if (hsId === spotterTargetId) {
        window.AERO_PROGRESS.diagramSpotter[hsId] = true;
        var hit = diag.hotspots.find(function (h) { return h.id === hsId; });
        spotterFeedback = 'Correct! Located: ' + (hit ? hit.label : hsId);
        showSpotterHint = false;
        window.AERO_SCORM.save({ id: 'SPOT_' + hsId, response: 'located', ok: true });
        spotterTargetId = pickNextSpotterTarget(diag);
      } else if (spotterTargetId) {
        var clicked = diag.hotspots.find(function (h) { return h.id === hsId; });
        spotterFeedback = 'That pin is "' + (clicked ? clicked.label : hsId) + '". Try again!';
      }
    } else {
      activeHotspotId = hsId;
    }
    window.renderDrawerView();
  };

  function getBlueprintSvg(diagId) {
    if (diagId === 'aircraft-anatomy') {
      return '<svg viewBox="0 0 1000 562" class="w-full h-full block" fill="none">' +
        '<line x1="40" y1="281" x2="960" y2="281" stroke="#38bdf8" stroke-opacity="0.25" stroke-width="1" stroke-dasharray="10 6"/>' +
        '<text x="28" y="34" fill="#7dd3fc" font-size="11" font-family="monospace" font-weight="700" opacity="0.75">PLAN VIEW // AIRFRAME &amp; PRIMARY FLIGHT SURFACES</text>' +
        '<!-- Swept Main Wings passing directly through Slats (420,146), Winglet (610,62), Spoilers (525,163), Flaps (540,371), Aileron (625,450) -->' +
        '<path d="M295 246 L585 60 L625 60 L655 82 L580 155 L505 246 Z" fill="#132642" stroke="#38bdf8" stroke-width="2"/>' +
        '<path d="M295 316 L585 502 L625 502 L655 480 L580 407 L505 316 Z" fill="#132642" stroke="#38bdf8" stroke-width="2"/>' +
        '<!-- Leading Edge Slats -->' +
        '<path d="M322 228 L572 68" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" stroke-dasharray="28 6" opacity="0.85"/>' +
        '<path d="M322 334 L572 494" stroke="#f59e0b" stroke-width="5" stroke-linecap="round" stroke-dasharray="28 6" opacity="0.85"/>' +
        '<!-- Blended Winglets -->' +
        '<path d="M585 60 L632 48 L645 64 L625 72 Z" fill="#0ea5e9" fill-opacity="0.35" stroke="#7dd3fc" stroke-width="1.8"/>' +
        '<path d="M585 502 L632 514 L645 498 L625 490 Z" fill="#0ea5e9" fill-opacity="0.35" stroke="#7dd3fc" stroke-width="1.8"/>' +
        '<!-- Upper Wing Spoiler Panels -->' +
        '<polygon points="485,155 560,115 572,135 498,175" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.4"/>' +
        '<polygon points="465,190 520,160 532,182 478,212" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.4"/>' +
        '<!-- Lower Wing Trailing-Edge Flaps & Outboard Aileron -->' +
        '<polygon points="502,324 558,366 544,386 488,344" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.4"/>' +
        '<polygon points="562,370 612,414 598,432 548,388" fill="#1e3a5f" stroke="#fbbf24" stroke-width="1.4"/>' +
        '<polygon points="614,420 650,462 634,478 598,436" fill="#0284c7" fill-opacity="0.35" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<!-- Twin Underwing Engine Nacelles -->' +
        '<rect x="358" y="164" width="110" height="46" rx="18" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<ellipse cx="362" cy="187" rx="6" ry="20" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.5"/>' +
        '<rect x="358" y="352" width="110" height="46" rx="18" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<ellipse cx="362" cy="375" rx="6" ry="20" fill="#1e293b" stroke="#7dd3fc" stroke-width="1.5"/>' +
        '<path d="M400 210 L430 210 L430 226 L400 226 Z" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.2"/>' +
        '<path d="M400 336 L430 336 L430 352 L400 352 Z" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.2"/>' +
        '<!-- Horizontal Stabilizers & Elevators -->' +
        '<path d="M775 256 L845 128 L885 128 L855 262 Z" fill="#132642" stroke="#38bdf8" stroke-width="2"/>' +
        '<path d="M775 306 L845 434 L885 434 L855 300 Z" fill="#132642" stroke="#38bdf8" stroke-width="2"/>' +
        '<line x1="846" y1="138" x2="836" y2="256" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 3"/>' +
        '<line x1="846" y1="424" x2="836" y2="306" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="5 3"/>' +
        '<!-- Fuselage Body (Nose Radome Left x=82 to APU Tailcone Right x=930) -->' +
        '<path d="M84 281 C92 252 135 244 210 244 L735 244 C815 244 885 266 928 281 C885 296 815 318 735 318 L210 318 C135 318 92 310 84 281 Z" fill="#172b47" stroke="#38bdf8" stroke-width="2.4"/>' +
        '<!-- Nose Radome Separation Line & Radar Cone -->' +
        '<path d="M138 249 Q148 281 138 313" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<path d="M96 281 L126 268 L126 294 Z" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.2"/>' +
        '<!-- Cockpit Windows -->' +
        '<path d="M148 264 L168 258 L174 268 L152 272 Z" fill="#38bdf8" fill-opacity="0.45"/>' +
        '<path d="M148 298 L168 304 L174 294 L152 290 Z" fill="#38bdf8" fill-opacity="0.45"/>' +
        '<!-- Pitot-Static Probes -->' +
        '<line x1="184" y1="244" x2="184" y2="233" stroke="#fbbf24" stroke-width="2"/>' +
        '<line x1="184" y1="233" x2="198" y2="233" stroke="#fbbf24" stroke-width="2"/>' +
        '<circle cx="190" cy="247" r="4" fill="#f59e0b" fill-opacity="0.4" stroke="#fbbf24" stroke-width="1.2"/>' +
        '<!-- Fuselage Pressurized Structural Ribs & Wingbox -->' +
        '<rect x="295" y="254" width="210" height="54" rx="6" fill="none" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="6 4"/>' +
        '<line x1="250" y1="245" x2="250" y2="317" stroke="#38bdf8" stroke-opacity="0.25" stroke-width="1"/>' +
        '<line x1="595" y1="245" x2="595" y2="317" stroke="#38bdf8" stroke-opacity="0.25" stroke-width="1"/>' +
        '<!-- Aft Pressure Bulkhead Dome at x=750 -->' +
        '<path d="M744 246 Q764 281 744 316" stroke="#f43f5e" stroke-width="3" fill="none"/>' +
        '<path d="M752 248 Q770 281 752 314" stroke="#fda4af" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>' +
        '<!-- Vertical Fin & APU Exhaust Cone at x=895 -->' +
        '<path d="M790 277 L888 271 L916 281 L888 291 L790 285 Z" fill="#0f172a" stroke="#7dd3fc" stroke-width="1.8"/>' +
        '<line x1="916" y1="276" x2="932" y2="281" stroke="#f59e0b" stroke-width="2"/>' +
        '<line x1="916" y1="286" x2="932" y2="281" stroke="#f59e0b" stroke-width="2"/>' +
      '</svg>';
    }

    if (diagId === 'apron-gse') {
      return '<svg viewBox="0 0 1000 562" class="w-full h-full block" fill="none">' +
        '<text x="28" y="30" fill="#7dd3fc" font-size="11" font-family="monospace" font-weight="700" opacity="0.75">RAMP PLAN // GATE STAND &amp; TURNAROUND GSE</text>' +
        '<!-- Terminal Concourse & Gate Building -->' +
        '<rect x="0" y="0" width="420" height="72" fill="#1e293b" stroke="#475569" stroke-width="2"/>' +
        '<text x="24" y="46" fill="#94a3b8" font-size="12" font-family="monospace" font-weight="700">TERMINAL GATE B14</text>' +
        '<!-- Apron Safety Box & Lead-In Centerline -->' +
        '<rect x="130" y="95" width="790" height="395" rx="16" stroke="#f43f5e" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="10 8"/>' +
        '<line x1="255" y1="281" x2="950" y2="281" stroke="#f59e0b" stroke-width="3" stroke-dasharray="20 10"/>' +
        '<line x1="330" y1="262" x2="330" y2="300" stroke="#f59e0b" stroke-width="3"/>' +
        '<!-- Articulated Aerobridge (Jetway) at (240, 135) docking to L1 Door (315, 255) -->' +
        '<path d="M188 72 L248 138 L314 248" stroke="#64748b" stroke-width="28" stroke-linecap="round"/>' +
        '<path d="M188 72 L248 138 L314 248" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8 6"/>' +
        '<circle cx="242" cy="135" r="14" fill="#0f172a" stroke="#7dd3fc" stroke-width="2"/>' +
        '<!-- Parked Airliner Facing LEFT (Nose x=265, Tail x=765, Center y=281) -->' +
        '<path d="M395 256 L555 112 L585 112 L598 128 L525 256 Z" fill="#132642" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<path d="M395 306 L555 450 L585 450 L598 434 L525 306 Z" fill="#132642" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<path d="M685 264 L735 188 L762 188 L742 268 Z" fill="#132642" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<path d="M685 298 L735 374 L762 374 L742 294 Z" fill="#132642" stroke="#38bdf8" stroke-width="1.8"/>' +
        '<path d="M265 281 C275 260 305 254 360 254 L670 254 C720 254 755 268 776 281 C755 294 720 308 670 308 L360 308 C305 308 275 302 265 281 Z" fill="#172b47" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<!-- GSE #2: Towbarless Pushback Tractor at (200, 298) -->' +
        '<rect x="168" y="274" width="64" height="48" rx="8" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/>' +
        '<line x1="232" y1="298" x2="295" y2="288" stroke="#fbbf24" stroke-width="3" stroke-dasharray="5 3"/>' +
        '<!-- GSE #3: Nose Gear Wheel Chocks & Safety Cones at (340, 298) -->' +
        '<circle cx="340" cy="298" r="10" fill="#f59e0b" fill-opacity="0.25" stroke="#fbbf24" stroke-width="1.8"/>' +
        '<polygon points="325,314 333,300 341,314" fill="#f59e0b"/>' +
        '<polygon points="348,314 356,300 364,314" fill="#f59e0b"/>' +
        '<!-- GSE #4: Ground Power Unit (GPU) at (310, 405) -->' +
        '<rect x="280" y="385" width="62" height="38" rx="6" fill="#0f172a" stroke="#34d399" stroke-width="2"/>' +
        '<path d="M312 385 Q318 338 308 308" stroke="#34d399" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<!-- GSE #5: Fuel Hydrant Pit & Dispenser at (490, 444) -->' +
        '<rect x="458" y="424" width="66" height="40" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>' +
        '<circle cx="490" cy="400" r="8" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8"/>' +
        '<path d="M490 424 L490 380 L515 370" stroke="#fbbf24" stroke-width="2.5"/>' +
        '<!-- GSE #6: Cargo High-Loader at (560, 169) -->' +
        '<rect x="528" y="146" width="66" height="46" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<rect x="540" y="192" width="42" height="60" rx="4" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.5"/>' +
        '<!-- GSE #7: Catering Scissor-Truck at (720, 141) -->' +
        '<rect x="688" y="118" width="64" height="46" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<path d="M708 164 L708 256 L724 256 L724 164" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="4 3"/>' +
        '<!-- GSE #8: Belt Loader at (680, 393) -->' +
        '<rect x="650" y="376" width="62" height="34" rx="5" fill="#0f172a" stroke="#fbbf24" stroke-width="2"/>' +
        '<line x1="664" y1="376" x2="646" y2="308" stroke="#fbbf24" stroke-width="6" opacity="0.65"/>' +
        '<!-- GSE #9: Lavatory & Water Service Truck at (840, 371) -->' +
        '<rect x="808" y="348" width="66" height="46" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<path d="M808 371 Q770 350 742 302" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<!-- GSE #10: Lead-In Line & FOD Bin at (880, 247) -->' +
        '<rect x="862" y="226" width="36" height="42" rx="4" fill="#78350f" stroke="#f59e0b" stroke-width="2"/>' +
        '<text x="867" y="252" fill="#fde68a" font-size="10" font-family="monospace" font-weight="700">FOD</text>' +
      '</svg>';
    }

    if (diagId === 'aero-meteo') {
      return '<svg viewBox="0 0 1000 562" class="w-full h-full block" fill="none">' +
        '<text x="28" y="30" fill="#7dd3fc" font-size="11" font-family="monospace" font-weight="700" opacity="0.75">VERTICAL ATMOSPHERIC &amp; AERODYNAMIC PROFILE</text>' +
        '<!-- Ground & Mountain Ridge -->' +
        '<path d="M0 492 L670 492 L748 308 L830 492 L1000 492 L1000 562 L0 562 Z" fill="#0f172a" stroke="#475569" stroke-width="2"/>' +
        '<!-- #1 Cumulonimbus Anvil Top (240, 107) -->' +
        '<path d="M125 90 Q140 58 240 58 Q365 58 405 112 Q350 134 295 138 L302 285 Q240 302 178 285 L186 142 Q125 136 125 90 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<path d="M210 155 L228 195 L214 195 L234 242" stroke="#f59e0b" stroke-width="2.2"/>' +
        '<!-- #2 Microburst Downdraft (240, 377) -->' +
        '<path d="M240 302 L240 448" stroke="#f43f5e" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M240 448 Q205 478 145 480" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round"/>' +
        '<path d="M240 448 Q275 478 335 480" stroke="#f43f5e" stroke-width="3.2" stroke-linecap="round"/>' +
        '<polygon points="145,480 162,472 162,488" fill="#f43f5e"/>' +
        '<polygon points="335,480 318,472 318,488" fill="#f43f5e"/>' +
        '<!-- #3 Virga Shafts (370, 292) -->' +
        '<path d="M325 225 Q370 212 405 232 Q395 256 335 252 Z" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.5"/>' +
        '<line x1="348" y1="254" x2="342" y2="336" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<line x1="370" y1="254" x2="365" y2="348" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<line x1="390" y1="254" x2="386" y2="330" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 5"/>' +
        '<!-- #4 Clear Air Turbulence CAT Jet Stream (540, 124) -->' +
        '<path d="M440 124 Q470 96 500 124 T560 124 T620 124 T670 124" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="8 4"/>' +
        '<path d="M455 144 Q485 118 515 144 T575 144 T635 144" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="5 5"/>' +
        '<!-- #5 Rime & Clear Icing Cloud Band (520, 270) -->' +
        '<rect x="442" y="232" width="166" height="74" rx="22" fill="#0c4a6e" fill-opacity="0.5" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="8 4"/>' +
        '<text x="462" y="254" fill="#bae6fd" font-size="10" font-family="monospace" font-weight="700">0°C / -15°C ICING</text>' +
        '<!-- #6 Airfoil Angle of Attack & Stall Profile (560, 416) -->' +
        '<path d="M440 426 L535 426" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="5 4"/>' +
        '<path d="M465 408 L630 436" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 3"/>' +
        '<path d="M498 408 C525 385 590 406 626 436 C585 436 530 424 498 408 Z" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="2.4"/>' +
        '<path d="M590 388 Q615 376 626 392 Q616 404 598 398" stroke="#f43f5e" stroke-width="2"/>' +
        '<!-- #7 Mountain Wave & Lenticular Clouds (800, 185) -->' +
        '<path d="M680 280 Q735 190 790 250 T895 235 T965 250" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="6 4"/>' +
        '<ellipse cx="802" cy="184" rx="58" ry="16" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="2"/>' +
        '<ellipse cx="802" cy="154" rx="42" ry="11" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="1.5"/>' +
        '<!-- #8 Rotor Turbulence Zone (830, 371) -->' +
        '<circle cx="830" cy="371" r="34" stroke="#f59e0b" stroke-width="2" stroke-dasharray="10 5"/>' +
        '<path d="M812 371 A18 18 0 1 1 845 382" stroke="#fbbf24" stroke-width="2.2"/>' +
        '<polygon points="845,382 836,374 849,370" fill="#fbbf24"/>' +
      '</svg>';
    }

    if (diagId === 'turbofan-systems') {
      return '<svg viewBox="0 0 1000 562" class="w-full h-full block" fill="none">' +
        '<text x="28" y="30" fill="#7dd3fc" font-size="11" font-family="monospace" font-weight="700" opacity="0.75">CUTAWAY // HIGH-BYPASS TURBOFAN ARCHITECTURE</text>' +
        '<line x1="80" y1="281" x2="920" y2="281" stroke="#38bdf8" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="12 6"/>' +
        '<!-- #9 Engine Pylon & Shear Fuse Pins at (560, 67) -->' +
        '<path d="M475 18 L665 18 L615 128 L495 128 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>' +
        '<circle cx="535" cy="70" r="6" fill="#f59e0b"/>' +
        '<circle cx="585" cy="70" r="6" fill="#f59e0b"/>' +
        '<!-- Outer Nacelle Cowling & #1 Intake Lip (160, 197), #3 Fan Containment (270, 129), #8 Thrust Reverser Cascade (640, 135) -->' +
        '<path d="M136 160 Q180 124 310 122 L685 130 L725 162 L725 198 L280 198 L150 202 Q125 182 136 160 Z" fill="#132642" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<path d="M136 402 Q180 438 310 440 L685 432 L725 400 L725 364 L280 364 L150 360 Q125 380 136 402 Z" fill="#132642" stroke="#38bdf8" stroke-width="2.2"/>' +
        '<line x1="150" y1="188" x2="215" y2="188" stroke="#f59e0b" stroke-width="3" stroke-dasharray="5 3"/>' +
        '<rect x="242" y="122" width="56" height="18" rx="4" fill="#f43f5e" fill-opacity="0.35" stroke="#f43f5e" stroke-width="2"/>' +
        '<!-- #8 Thrust Reverser Cascade Vanes -->' +
        '<path d="M605 130 L675 132 L675 154 L605 154 Z" fill="#0f172a" stroke="#fbbf24" stroke-width="1.8"/>' +
        '<line x1="618" y1="132" x2="610" y2="152" stroke="#fbbf24" stroke-width="2"/>' +
        '<line x1="636" y1="132" x2="628" y2="152" stroke="#fbbf24" stroke-width="2"/>' +
        '<line x1="654" y1="132" x2="646" y2="152" stroke="#fbbf24" stroke-width="2"/>' +
        '<!-- #4 Cold Bypass Duct Airflow Arrows at (420, 157) -->' +
        '<path d="M315 162 L580 162" stroke="#38bdf8" stroke-width="2" stroke-dasharray="14 6"/>' +
        '<polygon points="480,162 465,155 465,169" fill="#38bdf8"/>' +
        '<path d="M315 400 L580 400" stroke="#38bdf8" stroke-width="2" stroke-dasharray="14 6"/>' +
        '<!-- #2 Nose Spinner & Composite Fan Blades at (240, 281) -->' +
        '<path d="M180 281 L228 250 L228 312 Z" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="2"/>' +
        '<rect x="228" y="160" width="24" height="242" rx="4" fill="#1e3a5f" stroke="#7dd3fc" stroke-width="2"/>' +
        '<line x1="228" y1="205" x2="252" y2="205" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<line x1="228" y1="357" x2="252" y2="357" stroke="#38bdf8" stroke-width="1.5"/>' +
        '<!-- Core Engine Casing: LP/HP Compressor (430,281), #6 Bleed Air (520,202), #7 Combustor (580,281), Exhaust -->' +
        '<path d="M295 228 L505 244 L645 232 L765 244 L865 270 L865 292 L765 318 L645 330 L505 318 L295 334 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>' +
        '<!-- Compressor Rotor Blades -->' +
        '<line x1="365" y1="234" x2="365" y2="328" stroke="#7dd3fc" stroke-width="2"/>' +
        '<line x1="395" y1="237" x2="395" y2="325" stroke="#7dd3fc" stroke-width="2"/>' +
        '<line x1="425" y1="239" x2="425" y2="323" stroke="#7dd3fc" stroke-width="2"/>' +
        '<line x1="455" y1="241" x2="455" y2="321" stroke="#7dd3fc" stroke-width="2"/>' +
        '<line x1="485" y1="243" x2="485" y2="319" stroke="#7dd3fc" stroke-width="2"/>' +
        '<!-- #6 Bleed-Air Extraction Manifold at (520, 202) -->' +
        '<path d="M485 242 L485 202 L555 202 L555 128" stroke="#34d399" stroke-width="4" fill="none"/>' +
        '<!-- #7 Combustion Chamber Flames at (580, 281) -->' +
        '<rect x="528" y="248" width="98" height="66" rx="12" fill="#7c2d12" fill-opacity="0.55" stroke="#f59e0b" stroke-width="2"/>' +
        '<path d="M545 266 L575 266 L562 281 L575 296 L545 296" stroke="#fbbf24" stroke-width="2"/>' +
        '<path d="M585 266 L615 266 L602 281 L615 296 L585 296" stroke="#fbbf24" stroke-width="2"/>' +
        '<!-- #10 Accessory Gearbox & FADEC at (470, 416) -->' +
        '<rect x="425" y="392" width="90" height="44" rx="8" fill="#1e293b" stroke="#34d399" stroke-width="2"/>' +
        '<text x="444" y="418" fill="#6ee7b7" font-size="10" font-family="monospace" font-weight="700">FADEC</text>' +
      '</svg>';
    }

    return '<svg viewBox="0 0 1000 562" class="w-full h-full block" fill="none">' +
      '<text x="28" y="30" fill="#7dd3fc" font-size="11" font-family="monospace" font-weight="700" opacity="0.75">AERODROME PLAN // RUNWAY SAFETY, MARKINGS &amp; ARFF</text>' +
      '<!-- #7 ARFF Fire Station & Crash Tenders at (630, 112) -->' +
      '<rect x="555" y="64" width="150" height="82" rx="8" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/>' +
      '<rect x="572" y="100" width="30" height="32" rx="4" fill="#ef4444" fill-opacity="0.7" stroke="#fca5a5" stroke-width="1.2"/>' +
      '<rect x="615" y="100" width="30" height="32" rx="4" fill="#ef4444" fill-opacity="0.7" stroke="#fca5a5" stroke-width="1.2"/>' +
      '<rect x="658" y="100" width="30" height="32" rx="4" fill="#ef4444" fill-opacity="0.7" stroke="#fca5a5" stroke-width="1.2"/>' +
      '<path d="M630 146 L630 226" stroke="#f43f5e" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<!-- #8 Isolated Security Parking Stand at (820, 124) -->' +
      '<polygon points="785,84 855,84 875,124 855,164 785,164 765,124" fill="#1e293b" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<line x1="750" y1="226" x2="788" y2="164" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<!-- #4 Illuminated Windsock & Anemometer at (370, 129) -->' +
      '<circle cx="370" cy="129" r="24" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3"/>' +
      '<polygon points="354,129 392,121 392,137" fill="#f59e0b" stroke="#fde68a" stroke-width="1.2"/>' +
      '<!-- #2 PAPI Glide-Slope Lights at (240, 180) -->' +
      '<rect x="202" y="166" width="76" height="28" rx="6" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>' +
      '<circle cx="216" cy="180" r="6" fill="#f8fafc"/>' +
      '<circle cx="232" cy="180" r="6" fill="#f8fafc"/>' +
      '<circle cx="248" cy="180" r="6" fill="#ef4444"/>' +
      '<circle cx="264" cy="180" r="6" fill="#ef4444"/>' +
      '<!-- Main Runway 09/27 Pavement (x=75..755, y=226..336) -->' +
      '<rect x="75" y="226" width="680" height="110" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="2.2"/>' +
      '<!-- #1 Displaced Threshold & Arrows at (150, 281) -->' +
      '<path d="M100 281 L130 281 M122 273 L130 281 L122 289" stroke="#f8fafc" stroke-width="2.5"/>' +
      '<path d="M148 281 L178 281 M170 273 L178 281 L170 289" stroke="#f8fafc" stroke-width="2.5"/>' +
      '<line x1="205" y1="230" x2="205" y2="332" stroke="#f8fafc" stroke-width="4"/>' +
      '<rect x="214" y="236" width="24" height="8" fill="#f8fafc"/>' +
      '<rect x="214" y="252" width="24" height="8" fill="#f8fafc"/>' +
      '<rect x="214" y="302" width="24" height="8" fill="#f8fafc"/>' +
      '<rect x="214" y="318" width="24" height="8" fill="#f8fafc"/>' +
      '<!-- #3 Touchdown Zone (TDZ) & Grooving at (340, 281) -->' +
      '<rect x="295" y="246" width="38" height="10" fill="#f8fafc"/>' +
      '<rect x="295" y="306" width="38" height="10" fill="#f8fafc"/>' +
      '<rect x="352" y="246" width="38" height="10" fill="#f8fafc"/>' +
      '<rect x="352" y="306" width="38" height="10" fill="#f8fafc"/>' +
      '<line x1="410" y1="281" x2="735" y2="281" stroke="#f8fafc" stroke-width="3" stroke-dasharray="22 14"/>' +
      '<!-- Parallel Taxiway TWY ALPHA + #5 Stop Bar (470, 416) + #6 RET (600, 371) -->' +
      '<rect x="140" y="446" width="600" height="44" rx="4" fill="#132642" stroke="#64748b" stroke-width="1.8"/>' +
      '<path d="M446 336 L446 446 L494 446 L494 336" fill="#132642" stroke="#64748b" stroke-width="1.8"/>' +
      '<line x1="444" y1="416" x2="496" y2="416" stroke="#ef4444" stroke-width="6" stroke-dasharray="8 4"/>' +
      '<path d="M530 336 L615 446 L670 446 L585 336 Z" fill="#132642" stroke="#64748b" stroke-width="1.8"/>' +
      '<path d="M565 336 Q595 376 635 468" stroke="#f59e0b" stroke-width="2" stroke-dasharray="8 5"/>' +
      '<!-- #9 Runway End Safety Area (RESA) at (790, 281) -->' +
      '<rect x="755" y="226" width="90" height="110" fill="#0f172a" stroke="#34d399" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<text x="774" y="248" fill="#6ee7b7" font-size="11" font-family="monospace" font-weight="700">RESA</text>' +
      '<!-- #10 EMAS Arrestor Bed at (910, 281) -->' +
      '<rect x="855" y="226" width="108" height="110" fill="#78350f" fill-opacity="0.35" stroke="#f59e0b" stroke-width="2"/>' +
      '<path d="M875 236 L915 326 M905 236 L945 326 M858 266 L885 326 M935 236 L960 296" stroke="#f59e0b" stroke-width="1.5" opacity="0.7"/>' +
      '<text x="890" y="248" fill="#fde68a" font-size="11" font-family="monospace" font-weight="700">EMAS</text>' +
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
    var totalHotspots = diag.hotspots.length;
    var locatedCount = diag.hotspots.filter(function (h) { return !!window.AERO_PROGRESS.diagramSpotter[h.id]; }).length;
    var allLocated = totalHotspots > 0 && locatedCount === totalHotspots;

    if (isSpotter && !spotterTargetId && !allLocated) {
      spotterTargetId = pickNextSpotterTarget(diag);
    }
    if (!isSpotter && !activeHotspotId && totalHotspots) {
      activeHotspotId = diag.hotspots[0].id;
    }

    var selectedHs = diag.hotspots.find(function (h) { return h.id === activeHotspotId; });
    var targetHs = diag.hotspots.find(function (h) { return h.id === spotterTargetId; });

    var switcher = '<div class="flex flex-wrap gap-2">' + diagrams.map(function (dg, idx) {
      var cls = idx === activeDiagramIdx ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100';
      return '<button type="button" onclick="window.selectDiagramIdx(' + idx + ')" class="px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ' + cls + '">' + (idx + 1) + '. ' + window.escHtml(dg.title) + '</button>';
    }).join('') + '</div>';

    var banner = '';
    if (isSpotter) {
      var targetBlock = allLocated
        ? '<div class="text-sm font-black text-emerald-800">All ' + totalHotspots + ' hotspots located on this blueprint!</div>'
        : '<div>' +
            '<div class="font-mono text-[10.5px] font-bold text-amber-800 uppercase">Spotter Test Mode</div>' +
            '<div class="text-sm font-black text-slate-900">Click the pin for: <span class="text-amber-700">' + window.escHtml(targetHs ? targetHs.label : '') + '</span></div>' +
            (targetHs ? '<p class="text-xs text-slate-600 mt-0.5">Clue: ' + window.escHtml(targetHs.summary) + '</p>' : '') +
            (showSpotterHint && targetHs
              ? '<p class="text-xs text-amber-900 bg-amber-100/70 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1.5"><strong>Extra Hint:</strong> ' + window.escHtml(targetHs.operationalNote) + ' (Key collocation: <span class="font-mono font-bold">' + window.escHtml(targetHs.collocation) + '</span>)</p>'
              : '') +
          '</div>';

      var bannerBoxCls = allLocated ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200';
      var hintBtnLabel = showSpotterHint ? 'Hide Hint' : 'Show Hint';
      banner = '<div class="p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ' + bannerBoxCls + '">' +
        targetBlock +
        '<div class="flex flex-wrap items-center gap-2">' +
          '<span class="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-800">' + locatedCount + ' / ' + totalHotspots + ' Located</span>' +
          (!allLocated
            ? '<button type="button" onclick="window.toggleSpotterHint()" class="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-900 cursor-pointer">' + hintBtnLabel + '</button>'
            : '') +
          '<button type="button" onclick="window.resetDiagramSpotter()" class="px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">Reset Diagram</button>' +
          (spotterFeedback ? '<span class="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-white border border-amber-300 text-slate-900">' + window.escHtml(spotterFeedback) + '</span>' : '') +
        '</div>' +
      '</div>';
    } else {
      banner = '<div class="p-3 rounded-xl bg-white border border-slate-200/90 text-xs text-slate-600"><strong>' + window.escHtml(diag.subtitle) + ':</strong> ' + window.escHtml(diag.description) + '</div>';
    }

    var pinsHtml = diag.hotspots.map(function (h, hIdx) {
      var isAct = !isSpotter && activeHotspotId === h.id;
      var isHit = isSpotter && !!window.AERO_PROGRESS.diagramSpotter[h.id];
      var pinCls = isAct
        ? 'bg-amber-500 text-white border-white scale-110 ring-4 ring-amber-400/40 z-20'
        : (isHit ? 'bg-emerald-500 text-white border-white z-10' : 'bg-sky-500 text-white border-white hover:bg-amber-500 z-10');
      var pinTitle = isSpotter ? 'Hotspot #' + (hIdx + 1) : window.escHtml(h.label);
      return '<button type="button" onclick="window.clickHotspot(\'' + h.id + '\', \'' + tab + '\')" style="left:' + h.x + '%;top:' + h.y + '%;" title="' + pinTitle + '" class="hotspot-pin absolute w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 font-mono text-[10px] sm:text-[11px] font-black shadow-md flex items-center justify-center cursor-pointer transition-all ' + pinCls + '">' + (hIdx + 1) + '</button>';
    }).join('');

    var legendHtml = !isSpotter
      ? '<div class="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-2">' +
          '<div class="font-mono text-[10px] font-bold text-slate-500 uppercase">Quick-Jump Component Legend (' + totalHotspots + ' Pins)</div>' +
          '<div class="flex flex-wrap gap-1.5">' +
            diag.hotspots.map(function (h, hIdx) {
              var isSel = activeHotspotId === h.id;
              var legCls = isSel
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40';
              return '<button type="button" onclick="window.clickHotspot(\'' + h.id + '\', \'explore\')" class="px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ' + legCls + '">' +
                '<span class="font-mono mr-1">#' + (hIdx + 1) + '</span>' + window.escHtml(h.label) +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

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
      '<div class="blueprint-canvas relative w-full aspect-video rounded-2xl border border-slate-700 overflow-hidden shadow-inner">' +
        getBlueprintSvg(diag.id) +
        pinsHtml +
      '</div>' +
      detailHtml +
      legendHtml;
  };
})();
