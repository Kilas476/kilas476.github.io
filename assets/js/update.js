// WilderBB "What's new" popup. Shows once per browser for each UPDATE_ID.
// To post a new update: change UPDATE_ID and the text below; everyone sees it once more.
(function () {
  if (window.top !== window) return;
  var UPDATE_ID = "2026-12-update-1";
  var KEY = "wbb_seen_update";
  try { if (localStorage.getItem(KEY) === UPDATE_ID) return; } catch (e) { return; }

  var discreet = false;
  try { discreet = localStorage.getItem("wbb_discreet") === "1"; } catch (e) {}

  var html =
    '<div class="wb-modal-card wb-update">' +
      '<button class="wb-modal-x" id="upd-x" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>' +
      '<div class="wb-modal-body">' +
        '<h2 id="upd-title" class="wb-modal-title">' + (discreet ? "What's new" : "What's new on WilderBB") + '</h2>' +
        '<div class="wb-upd-list">' +
          '<h3>Approved devices only</h3>' +
          '<p>' + (discreet ? "The site" : "WilderBB") + ' now remembers your device instead of your network, so switching Wi-Fi won\'t lock you out anymore. New devices send a request when the password is entered, and get in once they\'re approved.</p>' +
          '<h3>Global chat</h3>' +
          '<p>Click the chat bubble in the bottom left and pick a nickname to talk with everyone on the site. New messages pop up in the corner, and the chat works inside fullscreen games too. You can turn both off in Settings.</p>' +
          '<h3>Discreet mode</h3>' +
          '<p>Turn it on in Settings to hide all ' + (discreet ? "" : "WilderBB ") + 'branding. The tab says "Study Center" with a book icon, and the logo and photos are hidden.</p>' +
          '<h3>Escape key</h3>' +
          '<p>Press <kbd>`</kbd> anywhere, even mid-game, to log out and jump straight to the Study Center page. You can change the key in Settings.</p>' +
          '<h3>New and updated games</h3>' +
          '<ul>' +
            '<li><b>NZ: Portable:</b> the latest version of Nazi Zombies.</li>' +
            '<li><b>Brooklyn Escape:</b> a new maze final stop, the Gay meter and Fabulous mode, and level modifiers.</li>' +
          '</ul>' +
          '<p>Fullscreen games also fill the whole screen now, with no bar at the bottom.</p>' +
        '</div>' +
        '<div class="wb-modal-actions"><button class="wb-btn" id="upd-ok">Got it</button></div>' +
      '</div>' +
    '</div>';

  var css =
    ".wb-update{max-width:500px}" +
    ".wb-update .wb-modal-body{max-height:min(78vh,640px);overflow-y:auto}" +
    ".wb-upd-list h3{font:700 16px var(--wb-display,sans-serif);color:var(--wb-yellow,#ffc61a);margin:14px 0 2px}" +
    ".wb-upd-list h3:first-child{margin-top:4px}" +
    ".wb-upd-list p,.wb-upd-list li{color:var(--wb-text,#f2f1ec);font-size:14.5px;margin:0 0 4px}" +
    ".wb-upd-list ul{margin:2px 0 6px;padding-left:20px}" +
    ".wb-upd-list kbd{font:700 13px ui-monospace,Consolas,monospace;background:var(--wb-yellow,#ffc61a);color:var(--wb-ink,#17181a);border-radius:5px;padding:1px 6px}" +
    ".wb-update .wb-modal-actions{margin-top:16px}";

  function show() {
    // Wait until no other popup (like the Brooklyn Escape one) is open.
    var other = document.querySelector(".wb-modal:not([hidden])");
    if (other) { setTimeout(show, 800); return; }

    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var modal = document.createElement("div");
    modal.className = "wb-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "upd-title");
    modal.innerHTML = html;
    document.body.appendChild(modal);

    function close() {
      try { localStorage.setItem(KEY, UPDATE_ID); } catch (e) {}
      modal.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.getElementById("upd-ok").addEventListener("click", close);
    document.getElementById("upd-x").addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", onKey);
    document.getElementById("upd-ok").focus({ preventScroll: true });
  }

  if (document.readyState === "complete") setTimeout(show, 300);
  else window.addEventListener("load", function () { setTimeout(show, 300); });
})();
