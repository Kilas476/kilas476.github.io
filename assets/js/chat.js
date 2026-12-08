// WilderBB global chat widget (bottom left).
// Talks to /__chat on the Cloudflare lock, which only answers unlocked visitors.
// The nickname is saved in this browser only.
(function () {
  if (window.top !== window) return; // not inside game frames
  var NAME_KEY = "wbb_chat_name", SEEN_KEY = "wbb_chat_seen";
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var css = "" +
    "#wbb-chat{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));z-index:1500;font:14px/1.4 var(--wb-body,system-ui,sans-serif);color:var(--wb-text,#f2f1ec)}" +
    "#wbb-chat .cb{position:relative;width:42px;height:42px;border-radius:50%;border:1px solid var(--wb-line,#3b3e44);background:var(--wb-surface,#26282c);color:var(--wb-muted,#a6a8ad);cursor:pointer;font-size:17px;opacity:.75;transition:opacity .15s,color .15s,border-color .15s}" +
    "#wbb-chat .cb:hover,#wbb-chat .cb:focus-visible{opacity:1;color:var(--wb-yellow,#ffc61a);border-color:var(--wb-yellow,#ffc61a)}" +
    "#wbb-chat .dot{position:absolute;top:4px;right:4px;width:9px;height:9px;border-radius:50%;background:var(--wb-yellow,#ffc61a)}" +
    "#wbb-chat .panel{width:min(300px,calc(100vw - 32px));height:min(380px,70vh);display:flex;flex-direction:column;background:var(--wb-surface,#26282c);border:1px solid var(--wb-line,#3b3e44);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.45);overflow:hidden}" +
    "#wbb-chat .hd{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid var(--wb-line,#3b3e44);font-weight:600;font-size:13px}" +
    "#wbb-chat .hd .me{margin-left:auto;font-weight:500;color:var(--wb-muted,#a6a8ad);background:none;border:0;cursor:pointer;font:inherit;font-size:12px}" +
    "#wbb-chat .hd .me:hover{color:var(--wb-yellow,#ffc61a)}" +
    "#wbb-chat .x{background:none;border:0;color:var(--wb-muted,#a6a8ad);cursor:pointer;font-size:15px;padding:2px 4px}" +
    "#wbb-chat .x:hover{color:var(--wb-text,#fff)}" +
    "#wbb-chat .msgs{flex:1;overflow-y:auto;padding:8px 12px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain}" +
    "#wbb-chat .m{word-wrap:break-word;overflow-wrap:anywhere}" +
    "#wbb-chat .m b{color:var(--wb-yellow,#ffc61a);font-weight:600;margin-right:5px}" +
    "#wbb-chat .m.mine b{color:var(--wb-text,#fff)}" +
    "#wbb-chat .m time{color:var(--wb-muted,#a6a8ad);font-size:11px;margin-left:5px}" +
    "#wbb-chat .empty{color:var(--wb-muted,#a6a8ad);font-size:13px;text-align:center;margin:auto 0}" +
    "#wbb-chat form{display:flex;gap:6px;padding:8px;border-top:1px solid var(--wb-line,#3b3e44)}" +
    "#wbb-chat input{flex:1;min-width:0;font:inherit;color:var(--wb-text,#fff);background:var(--wb-bg,#1b1c1f);border:1px solid var(--wb-line,#3b3e44);border-radius:999px;padding:8px 12px}" +
    "#wbb-chat input:focus{outline:none;border-color:var(--wb-yellow,#ffc61a)}" +
    "#wbb-chat .send{font:600 13px inherit;font-family:inherit;background:var(--wb-yellow,#ffc61a);color:var(--wb-ink,#17181a);border:0;border-radius:999px;padding:0 14px;cursor:pointer}" +
    "#wbb-chat .err{color:#ff8a7a;font-size:12px;padding:0 12px 6px}" +
    "#wbb-chat .join{padding:16px 14px;display:flex;flex-direction:column;gap:8px;margin:auto 0}" +
    "#wbb-chat .join p{margin:0;color:var(--wb-muted,#a6a8ad);font-size:13px}" +
    "#wbb-chat .toast{position:absolute;left:0;bottom:52px;width:max-content;max-width:min(280px,calc(100vw - 32px));background:var(--wb-surface,#26282c);border:1px solid var(--wb-line,#3b3e44);border-left:3px solid var(--wb-yellow,#ffc61a);border-radius:10px;padding:8px 12px;font-size:13px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.4);overflow-wrap:anywhere;animation:wbbToast .2s ease-out}" +
    "#wbb-chat .toast b{color:var(--wb-yellow,#ffc61a);margin-right:5px}" +
    "@keyframes wbbToast{from{opacity:0;transform:translateY(6px)}}" +
    "#wbb-chat [hidden]{display:none!important}" +
    "@media (prefers-reduced-motion: reduce){#wbb-chat *{transition:none!important}}";

  var root = document.createElement("div");
  root.id = "wbb-chat";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var name = store.get(NAME_KEY) || "";
  var seen = parseInt(store.get(SEEN_KEY) || "0", 10) || 0;
  var lastId = 0, messages = [], open = false, timer = null, busy = false, firstLoad = true, toastTimer = null;
  function setting(k) { var v = store.get(k); return v === null ? true : v === "1"; }
  var onPlayPage = location.pathname.indexOf("/play/") === 0;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var btn = el("button", "cb");
  btn.type = "button";
  btn.setAttribute("aria-label", "Open chat");
  btn.innerHTML = '<i class="fa-regular fa-comment" aria-hidden="true"></i>';
  var dot = el("span", "dot");
  dot.hidden = true;
  btn.appendChild(dot);

  var panel = el("div", "panel");
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat");

  var hd = el("div", "hd", "Chat");
  var meBtn = el("button", "me");
  meBtn.type = "button";
  meBtn.title = "Change nickname";
  var xBtn = el("button", "x");
  xBtn.type = "button";
  xBtn.setAttribute("aria-label", "Close chat");
  xBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';
  hd.appendChild(meBtn);
  hd.appendChild(xBtn);

  var list = el("div", "msgs");
  list.setAttribute("aria-live", "polite");
  var err = el("div", "err");
  err.hidden = true;

  var form = el("form");
  var input = el("input");
  input.type = "text";
  input.maxLength = 300;
  input.autocomplete = "off";
  input.setAttribute("data-noescape", "");
  input.setAttribute("aria-label", "Message");
  var send = el("button", "send", "Send");
  send.type = "submit";
  form.appendChild(input);
  form.appendChild(send);

  var join = el("form", "join");
  join.appendChild(el("p", null, "Pick a nickname to chat."));
  var nameInput = el("input");
  nameInput.type = "text";
  nameInput.maxLength = 20;
  nameInput.placeholder = "Nickname";
  nameInput.autocomplete = "off";
  nameInput.setAttribute("data-noescape", "");
  nameInput.setAttribute("aria-label", "Nickname");
  var joinBtn = el("button", "send", "Join chat");
  joinBtn.type = "submit";
  joinBtn.style.padding = "9px 14px";
  join.appendChild(nameInput);
  join.appendChild(joinBtn);

  panel.appendChild(hd);
  panel.appendChild(join);
  panel.appendChild(list);
  panel.appendChild(err);
  panel.appendChild(form);
  var toast = el("div", "toast");
  toast.hidden = true;
  toast.setAttribute("role", "status");
  toast.addEventListener("click", function () { toast.hidden = true; setOpen(true); });
  root.appendChild(toast);
  root.appendChild(btn);
  root.appendChild(panel);

  function showErr(t) { err.textContent = t || ""; err.hidden = !t; }

  function layout() {
    var joined = !!name;
    join.hidden = joined;
    list.hidden = !joined;
    form.hidden = !joined;
    meBtn.hidden = !joined;
    meBtn.textContent = name ? "as " + name : "";
  }

  function fmt(ts) {
    var d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  function render() {
    var nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
    list.textContent = "";
    if (!messages.length) {
      list.appendChild(el("div", "empty", "No messages yet. Say hi."));
      return;
    }
    messages.forEach(function (m) {
      var row = el("div", "m" + (m.name === name ? " mine" : ""));
      row.appendChild(el("b", null, m.name));
      row.appendChild(document.createTextNode(m.text));
      var t = el("time", null, fmt(m.ts));
      row.appendChild(t);
      list.appendChild(row);
    });
    if (nearBottom || open) list.scrollTop = list.scrollHeight;
  }

  function updateDot() {
    var newest = messages.length ? messages[messages.length - 1].id : 0;
    if (open) {
      seen = newest;
      store.set(SEEN_KEY, String(seen));
    }
    dot.hidden = open || newest <= seen;
  }

  function poll() {
    if (busy || document.hidden) return schedule();
    busy = true;
    fetch("/__chat?after=" + lastId, { credentials: "same-origin", cache: "no-store" })
      .then(function (r) {
        var ct = r.headers.get("Content-Type") || "";
        if (!r.ok || ct.indexOf("application/json") < 0) throw new Error("locked");
        return r.json();
      })
      .then(function (data) {
        var got = (data && data.messages) || [];
        if (got.length) {
          var fresh = got.filter(function (m) { return m.name !== name; });
          if (!firstLoad && !open && fresh.length && setting("wbb_chat_popups") && !root.hidden) showToast(fresh[fresh.length - 1]);
          messages = messages.concat(got).slice(-100);
          lastId = got[got.length - 1].id;
          if (open) render();
        } else if (open && !list.childNodes.length) {
          render();
        }
        updateDot();
        firstLoad = false;
      })
      .catch(function () {})
      .then(function () { busy = false; schedule(); });
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(poll, open ? 3000 : 20000);
  }

  function setOpen(v) {
    open = v;
    panel.hidden = !v;
    btn.hidden = v;
    if (v) {
      layout();
      render();
      updateDot();
      (name ? input : nameInput).focus();
      poll();
    } else {
      schedule();
      btn.focus();
    }
  }

  btn.addEventListener("click", function () { setOpen(true); });
  xBtn.addEventListener("click", function () { setOpen(false); });
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  meBtn.addEventListener("click", function () {
    nameInput.value = name;
    name = "";
    layout();
    nameInput.focus();
  });

  join.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = nameInput.value.replace(/\s+/g, " ").trim().slice(0, 20);
    if (!v) { nameInput.focus(); return; }
    name = v;
    store.set(NAME_KEY, name);
    layout();
    render();
    input.focus();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    send.disabled = true;
    showErr("");
    fetch("/__chat", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, text: text })
    })
      .then(function (r) {
        var ct = r.headers.get("Content-Type") || "";
        if (ct.indexOf("application/json") < 0) throw new Error("Chat isn't available right now.");
        return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "Couldn't send. Try again."); });
      })
      .then(function () { input.value = ""; poll(); })
      .catch(function (x) { showErr(x.message); })
      .then(function () { send.disabled = false; input.focus(); });
  });

  input.addEventListener("input", function () { showErr(""); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });

  function showToast(m) {
    toast.textContent = "";
    toast.appendChild(el("b", null, m.name));
    toast.appendChild(document.createTextNode(m.text.length > 120 ? m.text.slice(0, 117) + "..." : m.text));
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 5000);
  }

  // Chat in games: hidden on game pages when off; follows the game into fullscreen when on.
  function place() {
    var ingame = setting("wbb_chat_ingame");
    var fs = document.fullscreenElement || document.webkitFullscreenElement;
    root.hidden = onPlayPage && !ingame;
    var host = fs && ingame && fs.tagName !== "IFRAME" ? fs : document.body;
    if (root.parentNode !== host) host.appendChild(root);
  }
  document.addEventListener("fullscreenchange", place);
  document.addEventListener("webkitfullscreenchange", place);
  window.wbbChat = { refresh: place };

  function mount() {
    document.body.appendChild(root);
    place();
    layout();
    poll();
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
