/* ===== KII server sync =====
   Loaded first on every page. When the pages are served by server/server.cjs this:
   1) reads the data the signed-in user may see, delivered inside the page as window.__KII_STATE__,
      into this tab's storage — no blocking request is needed at startup,
   2) sends every change back to the server (record by record, so people never overwrite each other),
   3) exposes KIIServer.post() for sign-in, sign-up and application codes.
   Opened without the server (e.g. a plain static host or the automated tests) it does nothing. */
(function () {
  "use strict";
  const ITEM_KEYS = { kii_users: "email", kii_staff: "id", kii_ams_applicants: "id", kii_ams_notifs: "id", kii_ams_messages: "id", kii_ams_prs: "id", kii_ams_itasks: "id", kii_ams_announce: "id",
    kii_hr_people: "id", kii_hr_leave: "id", kii_hr_payslips: "id", kii_hr_jobs: "id", kii_hr_candidates: "id",
    kii_ams_expenses: "id", kii_ams_budgets: "id",
    kii_ams_partners: "id", kii_ams_agreements: "id", kii_ams_engagements: "id" };
  const APPEND_KEYS = new Set(["kii_ams_audit"]), PROPS_KEYS = new Set(["kii_ams_chat", "kii_ams_stchat"]);
  const CLIENT_ONLY = new Set(["kii_session", "kii_admin_session", "kii_admin_session_seen", "kii_login_locks", "kii_files_pending", "kii_chat_reads"]);
  const synced = k => typeof k === "string" && k.startsWith("kii_") && !CLIENT_ONLY.has(k);

  async function post(path, body, keepalive = false) {
    try {
      const r = await fetch(path, { method: "POST", keepalive,
        headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
      let data = {}; try { data = await r.json(); } catch { }
      return { status: r.status, ok: r.ok, json: data };
    } catch { return null; }
  }
  const S = window.KIIServer = {
    enabled: false, session: {},
    /* always async: login/sign-up handlers await it; it never blocks the page */
    async post(path, body) {
      return await post(path, body) ||
        { ok: false, status: 0, json: { error: "The KII server is not reachable. Please check that it is running." } };
    },
  };
  if (location.protocol === "file:") return;
  const state = window.__KII_STATE__ || null;
  if (!state || !state.enabled) {
    /* The page was not served by server.cjs (plain static host or the test suite) — nothing to do.
       If some other server answers /api/state, load its data and reload once so the page scripts see it. */
    fetch("/api/state").then(r => r.json()).then(j => {
      if (!j || !j.enabled || sessionStorage.getItem("kii_booted")) return;
      sessionStorage.setItem("kii_booted", "1");
      for (const [k, v] of Object.entries(j.data || {})) if (synced(k)) localStorage.setItem(k, v);
      location.reload();
    }).catch(() => { });
    return;
  }
  sessionStorage.removeItem("kii_booted");

  const proto = Storage.prototype, origSet = proto.setItem, origRemove = proto.removeItem;
  const local = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (synced(k)) local[k] = localStorage.getItem(k); }

  /* first run on an empty server: offer to move this browser's existing data into it */
  if (state.canImport && Object.keys(local).some(k => k.startsWith("kii_app_") || k === "kii_users") &&
      confirm("This browser contains KII data saved before the local server was set up.\n\nUpload it to the server now so every device can use it?")) {
    post("/api/import", { data: local }).then(r => {
      if (r && r.ok) { origSet.call(localStorage, "kii_files_pending", "1"); location.reload(); }
    });
    return; // the reload brings the imported state back inside the page
  }

  S.enabled = true;
  S.session = state.session || {};
  const base = {};
  const incoming = state.data || {};
  for (const k of Object.keys(local)) if (!Object.hasOwn(incoming, k)) origRemove.call(localStorage, k);
  for (const [k, v] of Object.entries(incoming)) {
    if (local[k] !== v) origSet.call(localStorage, k, v);
    base[k] = v;
  }
  if (S.session.applicant) origSet.call(localStorage, "kii_session", S.session.applicant); else origRemove.call(localStorage, "kii_session");
  if (S.session.staff) {
    origSet.call(localStorage, "kii_admin_session", S.session.staff);
    origSet.call(localStorage, "kii_admin_session_seen", String(Date.now()));
  } else { origRemove.call(localStorage, "kii_admin_session"); origRemove.call(localStorage, "kii_admin_session_seen"); }

  /* ---------- change tracking ---------- */
  const dirty = new Set(); let scheduled = false, retry = null, flushing = null;
  const parse = v => { try { return v == null ? null : JSON.parse(v); } catch { return undefined; } };
  function diff(k, b, n) {
    if (n === b) return null;
    if (n === null) return { key: k, op: "del" };
    const nv = parse(n), bv = parse(b);
    const idKey = ITEM_KEYS[k];
    if (idKey && Array.isArray(nv)) {
      const id = x => String(x?.[idKey] ?? "").toLowerCase();
      const before = new Map((Array.isArray(bv) ? bv : []).map(x => [id(x), JSON.stringify(x)]));
      const upsert = nv.filter(x => before.get(id(x)) !== JSON.stringify(x));
      const ids = new Set(nv.map(id)), remove = [...before.keys()].filter(i => !ids.has(i));
      return upsert.length || remove.length ? { key: k, op: "items", upsert, remove } : null;
    }
    if (APPEND_KEYS.has(k) && Array.isArray(nv)) {
      const seen = new Set((Array.isArray(bv) ? bv : []).map(x => JSON.stringify(x)));
      const items = nv.filter(x => !seen.has(JSON.stringify(x)));
      return items.length ? { key: k, op: "append", items } : null;
    }
    if (PROPS_KEYS.has(k) && nv && typeof nv === "object") {
      const old = bv && typeof bv === "object" ? bv : {}, set = {};
      for (const [p, v] of Object.entries(nv)) if (JSON.stringify(v) !== JSON.stringify(old[p])) set[p] = v;
      const remove = Object.keys(old).filter(p => !(p in nv));
      return Object.keys(set).length || remove.length ? { key: k, op: "props", set, remove } : null;
    }
    return { key: k, op: "set", value: n };
  }
  let rejectedList = [];
  function syncDot(state) {
    const el = document.getElementById("kiiSyncDot");
    if (el) { el.dataset.state = state; el.title = { saving: "Saving…", saved: "All changes saved to the server",
      offline: "Offline — changes are held in this browser and retried", error: "Some changes were rejected by the server" }[state] || state; }
  }
  function banner(text, err) {
    let el = document.getElementById("kiiSyncBanner");
    if (!text) { el?.remove(); return; }
    if (!el && document.body) {
      el = document.createElement("div"); el.id = "kiiSyncBanner";
      el.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;background:#7f1d1d;color:#fff;padding:10px 18px;border-radius:10px;font:600 13px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:min(92vw,720px)";
      document.body.appendChild(el);
    }
    if (el) { el.textContent = text; el.style.background = err ? "#7f1d1d" : "#4a3208"; }
  }
  function flush() {
    scheduled = false;
    /* one request at a time; callers that await this get the in-flight promise so a second
       call cannot overtake the first — a rerun is queued for when it lands */
    if (flushing) { scheduled = true; return flushing; }
    const keys = [...dirty]; dirty.clear();
    const snap = new Map(), ops = [];
    for (const k of keys) { const v = localStorage.getItem(k); snap.set(k, v); const op = diff(k, base[k] ?? null, v); if (op) ops.push(op); }
    if (!ops.length) return Promise.resolve();
    syncDot("saving");
    // keepalive lets a small save finish while the page is closing; the size cap switches big ones to a normal request
    flushing = post("/api/state", { ops }, JSON.stringify({ ops }).length < 60000).then(r => {
      if (r && r.ok) {
        for (const [k, v] of snap) { if (v == null) delete base[k]; else base[k] = v; }
        const rejected = r.json.rejected || [];
        if (rejected.length) {
          rejectedList = rejected;
          console.warn("KII server did not accept:", rejected);
          banner(`${rejected.length} change(s) were rejected by the server (${rejected.slice(0, 3).join(", ")}${rejected.length > 3 ? "…" : ""}). Your copy may be out of date — reload to see the shared version.`, true);
          syncDot("error");
        } else { rejectedList = []; banner(""); syncDot("saved"); }
      } else {
        keys.forEach(k => dirty.add(k));
        banner(r && r.status === 401 ? "Your session has ended. Please sign in again." : "Not saved to the KII server yet. Retrying…");
        syncDot("offline");
        clearTimeout(retry); retry = setTimeout(schedule, 3000);
      }
      flushing = null;
      if (scheduled) flush();
    });
    return flushing;
  }
  S.rejected = () => rejectedList;
  function schedule() { if (!scheduled) { scheduled = true; queueMicrotask(flush); } }
  S.flush = flush;
  proto.setItem = function (k, v) {
    origSet.call(this, k, v);
    if (this === localStorage && synced(k)) { dirty.add(k); schedule(); }
  };
  proto.removeItem = function (k) {
    origRemove.call(this, k);
    if (this !== localStorage) return;
    if (k === "kii_session") post("/api/logout", { kind: "applicant" }, true);
    else if (k === "kii_admin_session") post("/api/logout", { kind: "staff" }, true);
    else if (synced(k)) { dirty.add(k); schedule(); }
  };
  /* last chance to push pending changes while the tab is closing or navigating away */
  window.addEventListener("pagehide", () => { if (dirty.size) flush(); });

  /* ---------- live chat: poll the signed-in user's threads + read cursors ---------- */
  const READS_KEY = "kii_chat_reads"; // { "staff:<id>" | "applicant:<email>": { room: iso } }
  const chatMe = () => S.chatIdentity || // prefer the least-privileged identity until the page pins one
    (S.session.applicant ? "applicant:" + S.session.applicant : S.session.staff ? "staff:" + S.session.staff : null);
  const readMap = () => { try { return JSON.parse(localStorage.getItem(READS_KEY)) || {}; } catch { return {}; } };
  S.chatReads = () => readMap()[chatMe()] || {};
  S.markChatRead = room => {
    const me = chatMe(); if (!me) return;
    const all = readMap(), r = all[me] ||= {}, t = new Date().toISOString();
    if (String(t) <= String(r[room] || "")) return;
    r[room] = t;
    origSet.call(localStorage, READS_KEY, JSON.stringify(all));
    queueMicrotask(() => window.dispatchEvent(new CustomEvent("kii:chat"))); // deferred: viewChat must not re-enter mid-render
    post("/api/chat/read", { room, as: me });
  };
  function mergeRooms(localStr, remote) { // union of local + server messages by id, date-ordered
    const l = parse(localStr) || {};
    let changed = false;
    for (const [room, msgs] of Object.entries(remote || {})) {
      const byId = new Map((l[room] || []).map(m => [m.id, m]));
      for (const m of Array.isArray(msgs) ? msgs : []) {
        if (m && m.id && !byId.has(m.id)) { byId.set(m.id, m); changed = true; }
      }
      l[room] = [...byId.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }
    return { merged: l, changed };
  }
  let chatBusy = false;
  async function pollChat() {
    if (chatBusy || (!S.session.applicant && !S.session.staff)) return;
    chatBusy = true;
    try {
      const r = await fetch("/api/chat?as=" + encodeURIComponent(chatMe() || ""), { headers: { "X-KII": "1" } });
      const j = r.ok ? await r.json() : null;
      if (j && j.ok) {
        let changed = false;
        for (const [k, remote] of Object.entries(j.data || {})) {
          const remoteStr = JSON.stringify(remote);
          if (!Array.isArray(remote) && (!remote || typeof remote !== "object")) continue;
          if (Array.isArray(remote)) { // kii_ams_groups — a plain list, not a room map
            if (localStorage.getItem(k) !== remoteStr) { origSet.call(localStorage, k, remoteStr); changed = true; }
            base[k] = remoteStr;
            continue;
          }
          const { merged } = mergeRooms(localStorage.getItem(k), remote);
          const v = JSON.stringify(merged);
          if (localStorage.getItem(k) !== v) { origSet.call(localStorage, k, v); changed = true; }
          base[k] = remoteStr; // server truth; unsent local messages differ and get pushed below
          if (v !== remoteStr) { dirty.add(k); schedule(); }
        }
        const me = chatMe(), all = readMap(), mine = all[me] ||= {}; let rc = false;
        for (const [room, t] of Object.entries(j.reads || {})) if (String(t) > String(mine[room] || "")) { mine[room] = t; rc = true; }
        if (rc) origSet.call(localStorage, READS_KEY, JSON.stringify(all));
        if (changed || rc) window.dispatchEvent(new CustomEvent("kii:chat"));
      }
    } catch { } finally { chatBusy = false; }
  }
  /* other tabs in the same browser share localStorage — refresh alerts instantly there too */
  window.addEventListener("storage", e => {
    if (e.key === "kii_ams_chat" || e.key === "kii_ams_stchat") window.dispatchEvent(new CustomEvent("kii:chat"));
  });
  setInterval(pollChat, 4000);
  setTimeout(pollChat, 300); // right after the page scripts have bound their listeners
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pollChat(); });
  window.addEventListener("focus", pollChat);

  /* move files saved in this browser (before the server existed) up to the server, once */
  if (localStorage.getItem("kii_files_pending") && window.indexedDB) {
    const open = indexedDB.open("kii_db", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onsuccess = () => {
      const tx = open.result.transaction("files"), store = tx.objectStore("files"), cursor = store.openCursor(), items = [];
      cursor.onsuccess = () => { const c = cursor.result; if (c) { items.push([c.key, c.value]); c.continue(); } };
      tx.oncomplete = async () => {
        for (const [id, file] of items) {
          try {
            await fetch("/api/files?id=" + encodeURIComponent(id), { method: "PUT", body: file,
              headers: { "X-KII": "1", "Content-Type": file.type || "application/octet-stream", "X-File-Name": encodeURIComponent(file.name || "file") } });
          } catch { }
        }
        origRemove.call(localStorage, "kii_files_pending");
      };
    };
  }
})();
