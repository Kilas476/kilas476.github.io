// WilderBB escape key.
// Pressing the escape key (default: ` ) anywhere on the site, including inside a
// game, logs this browser out and jumps to the study-tools page.
// The key is chosen in Settings and saved in this browser only.
(function () {
  var STORE = "wbb_escape_key";
  var DEFAULT_KEY = "`";

  function getKey() {
    try {
      var k = localStorage.getItem(STORE);
      return k === null ? DEFAULT_KEY : k;
    } catch (e) {
      return DEFAULT_KEY;
    }
  }

  function setKey(k) {
    try { localStorage.setItem(STORE, k); } catch (e) {}
  }

  var leaving = false;
  function escapeNow() {
    if (leaving) return;
    leaving = true;
    // /__lock forgets the unlock and sends the browser to the study page
    window.location.replace("/__lock");
  }

  function onKey(e) {
    if (window.wbbEscape && window.wbbEscape.paused) return; // Settings is recording a new key
    var k = getKey();
    if (!k || e.key !== k) return;
    if (e.target && e.target.closest && e.target.closest("[data-noescape]")) return; // typing in chat
    e.preventDefault();
    e.stopPropagation();
    escapeNow();
  }

  window.addEventListener("keydown", onKey, true);

  // Games run in frames on the same site; listen inside them too.
  function hook(frame) {
    try {
      var w = frame.contentWindow;
      if (w && !w.__wbbEscapeHooked) {
        w.__wbbEscapeHooked = true;
        w.addEventListener("keydown", onKey, true);
        var inner = w.document.querySelectorAll("iframe");
        for (var i = 0; i < inner.length; i++) watch(inner[i]);
      }
    } catch (e) { /* frame from another site: can't listen there */ }
  }
  function watch(frame) {
    hook(frame);
    if (!frame.__wbbEscapeWatched) {
      frame.__wbbEscapeWatched = true;
      frame.addEventListener("load", function () { hook(frame); });
    }
  }
  function hookAll() {
    var frames = document.querySelectorAll("iframe");
    for (var i = 0; i < frames.length; i++) watch(frames[i]);
  }
  if (window.MutationObserver) {
    new MutationObserver(hookAll).observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener("DOMContentLoaded", hookAll);

  window.wbbEscape = { getKey: getKey, setKey: setKey, DEFAULT_KEY: DEFAULT_KEY, paused: false };
})();
