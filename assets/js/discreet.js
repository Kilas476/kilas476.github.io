// WilderBB discreet mode: hides all branding (logo, photo, name) and shows
// "Study Center" with a book icon instead. Turned on in Settings, saved per browser.
(function () {
  var on = false;
  try { on = localStorage.getItem("wbb_discreet") === "1"; } catch (e) {}
  window.wbbDiscreet = {
    on: on,
    set: function (v) {
      try { localStorage.setItem("wbb_discreet", v ? "1" : "0"); } catch (e) {}
      location.reload();
    }
  };
  if (!on) return;

  var BOOK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231d5fbf'/%3E%3Cpath d='M18 14h20a8 8 0 0 1 8 8v26H24a6 6 0 0 1-6-6z' fill='%23fff'/%3E%3Cpath d='M24 42h22v6H24a3 3 0 0 1 0-6z' fill='%23cfe0f7'/%3E%3C/svg%3E";
  document.documentElement.setAttribute("data-discreet", "");

  function cloakIsDefault() {
    var c = null;
    try { c = localStorage.getItem("tabCloak"); } catch (e) {}
    return !c || c === "Default";
  }
  function apply() {
    if (cloakIsDefault()) {
      document.title = "Study Center";
      var links = document.querySelectorAll("link[rel~='icon']");
      if (!links.length) {
        var l = document.createElement("link");
        l.rel = "icon";
        document.head.appendChild(l);
        links = [l];
      }
      for (var i = 0; i < links.length; i++) links[i].href = BOOK;
    }
    var words = document.querySelectorAll(".wb-word, .wb-hero .wb-title");
    for (var j = 0; j < words.length; j++) words[j].textContent = "Study Center";
    // top-left logo becomes a book
    var logos = document.querySelectorAll(".wb-logo");
    for (var k = 0; k < logos.length; k++) { logos[k].src = BOOK; logos[k].alt = ""; }
  }
  if (document.readyState !== "loading") apply();
  else document.addEventListener("DOMContentLoaded", apply);
  // other scripts (tab cloak) set the title/icon on load; re-apply after them
  window.addEventListener("load", function () { setTimeout(apply, 60); });
})();
