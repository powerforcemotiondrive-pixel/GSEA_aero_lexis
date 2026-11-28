// Application Initialization & Authorship Integrity Seal
(function () {
  window.__GSEA_PROGRAMME_AUTH = Object.freeze({
    programme: 'ENAC GSEA Aero Lexis',
    author: 'Phil PARRIS',
    department: 'Département LH / LAN',
    copyright: '© 2026 Phil PARRIS'
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var panel = document.getElementById('drawer-panel');
      if (panel && !panel.classList.contains('hidden')) {
        window.closeDrawer();
      }
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    if (window.AERO_SCORM) window.AERO_SCORM.init();
    if (window.renderHubHome) window.renderHubHome();
  });
})();
