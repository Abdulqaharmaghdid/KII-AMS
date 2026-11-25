/* ===== AMS admin views ===== */

amsInit();
const staff = amsRequireStaff();

/* ---------- icons (stroke style like mockup) ---------- */
const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  dash: I('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>'),
  users: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.8.4 5.5 2 5.5 5.4"/>'),
  meet: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  task: I('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.5 12.5l2.5 2.5 5-6"/>'),
  chat: I('<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>'),
  eval: I('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
  cart: I('<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M3 4h2l2.5 11h10L21 8H6"/>'),
  report: I('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>'),
  doc: I('<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>'),
  gear: I('<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/>'),
  team: I('<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.2"/><path d="M2.5 19c.5-3 3-4.5 5.5-4.5S13 16 13.5 19M13.8 15.5c2 .3 4 1.7 4.4 3.5"/>'),
  /* small icons */
  leaf: I('<path d="M12 21c0-6 2-10 8-13-1 7-3 11-8 13z"/><path d="M12 21c0-6-2-10-8-13 1 7 3 11 8 13z"/><path d="M12 21v-5"/>'),
  pin: I('<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  cal: I('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  stage: I('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
  money: I('<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15 8.5c0-1.4-1.3-2.5-3-2.5s-3 1-3 2.3c0 3.5 6 1.7 6 5.2 0 1.4-1.3 2.5-3 2.5s-3-1.1-3-2.5"/>'),
  pie: I('<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/><path d="M12 3a9 9 0 0 1 9 9"/>'),
  folder: I('<path d="M3 7a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  box: I('<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
  alertc: I('<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>'),
  shield: I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'),
  home: I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  filter: I('<path d="M4 5h16l-6 8v6l-4 2v-8z"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  form: I('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  dots: I('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>'),
};

/* ---------- nav ---------- */
const NAV = [
  { v: "dashboard", label: "Dashboard", icon: "dash", perm: null },
  { v: "applicants", label: "Applicants", icon: "users", perm: "view_applicants" },
  { v: "meetings", label: "Meetings", icon: "meet", perm: "manage_meetings" },
  { v: "tasks", label: "Tasks", icon: "task", perm: null },
  { v: "chat", label: "Chat", icon: "chat", perm: null },
  { v: "evaluations", label: "Evaluations", icon: "eval", perm: "evaluate" },
  { v: "procurement", label: "Procurement", icon: "cart", perm: null },
  { v: "reports", label: "Reports", icon: "report", perm: "view_reports" },
  { v: "documents", label: "Documents", icon: "folder", perm: "view_applicants" },
  { v: "team", label: "Team & Roles", icon: "team", perm: "manage_staff" },
  { v: "formbuilder", label: "Form Builder", icon: "form", perm: "manage_form" },
  { v: "settings", label: "Settings", icon: "gear", perm: null },
];

const $ams = (s, r = document) => r.querySelector(s);
const $$ams = (s, r = document) => [...r.querySelectorAll(s)];
const escA = KII.escapeHtml;

/* the dd-mm-yyyy picker swaps <input type=date> for a text input + hidden ISO twin —
   read the ISO value / write both halves so the display stays in sync */
const dateVal = (inp) => {
  if (!inp) return "";
  if (inp.type === "date" || inp.type === "hidden") return inp.value;
  if (inp._dp) {
    const twin = inp.nextElementSibling;
    return (twin && twin.type === "hidden") ? twin.value : (inp.dataset.iso || "");
  }
  return inp.value || "";
};
const setDateVal = (inp, iso) => {
  if (!inp) return;
  if (inp.type === "hidden" && inp.previousElementSibling?._dp) return setDateVal(inp.previousElementSibling, iso);
  if (inp._dp) {
    if (iso) return inp._dp.set(iso);
    const twin = inp.nextElementSibling;
    if (twin && twin.type === "hidden") twin.value = "";
    inp.dataset.iso = ""; inp.value = "";
    return;
  }
  inp.value = iso || "";
};

/* resolve a stored attendee value to a display name — staff are stored by email */
const attLabel = (v) => {
  const s = amsGetStaff().find(x => String(x.email).toLowerCase() === String(v).toLowerCase());
  return s ? s.name : v;
};

/* people picker — dropdown of org staff + free external entries, serialized
   to a hidden input as a comma-separated list */
const peoplePickerHtml = (name) => `<div class="att-picker"><div class="att-chips"></div>
  <input class="att-input" placeholder="Search staff or type an external email / name…" autocomplete="off">
  <input type="hidden" name="${name}"><div class="att-drop hidden"></div></div>`;
const ATT_PICKER_HTML = peoplePickerHtml("attendees");
function initAttPicker(wrap, cfg) {
  if (!wrap || wrap._att) return wrap && wrap._att;
  const valOf = (cfg && cfg.valueOf) || (s => s.email);
  const input = wrap.querySelector(".att-input"), hidden = wrap.querySelector("input[type=hidden]"),
    chips = wrap.querySelector(".att-chips"), drop = wrap.querySelector(".att-drop");
  let vals = (hidden.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
  const sync = () => { hidden.value = vals.join(", "); };
  const render = () => {
    chips.innerHTML = vals.map((v, i) => {
      const sm = amsGetStaff().find(x => String(x.email).toLowerCase() === v.toLowerCase() || String(x.name).toLowerCase() === v.toLowerCase());
      return `<span class="att-chip ${sm ? "att-staff" : "att-ext"}" title="${escA(sm ? sm.email : v)}">${escA(sm ? sm.name : v)}<button type="button" data-i="${i}">×</button></span>`;
    }).join("");
    chips.querySelectorAll("button").forEach(b => b.onclick = () => { vals.splice(+b.dataset.i, 1); sync(); render(); });
  };
  const add = v => {
    v = (v || "").trim();
    if (v && !vals.some(x => x.toLowerCase() === v.toLowerCase())) { vals.push(v); sync(); render(); }
    input.value = ""; drop.classList.add("hidden");
  };
  const openDrop = () => {
    const q = input.value.trim().toLowerCase();
    const opts = amsGetStaff().filter(s => s.active !== false &&
      !vals.some(v => String(s.email).toLowerCase() === v.toLowerCase()) &&
      (!q || String(s.name).toLowerCase().includes(q) || String(s.email).toLowerCase().includes(q) || String(s.title || s.roleLabel || "").toLowerCase().includes(q)));
    drop.innerHTML =
      (opts.slice(0, 8).map(s =>
        `<button type="button" class="att-opt" data-v="${escA(valOf(s))}"><b>${escA(s.name)}</b><span>${escA(s.email)}${s.title || s.roleLabel ? " · " + escA(s.title || s.roleLabel) : ""}</span></button>`).join("")
        || (q ? "" : '<div class="att-empty">No staff available</div>'))
      + (q ? `<button type="button" class="att-opt att-ext-opt" data-v="${escA(input.value.trim())}">＋ Add external “${escA(input.value.trim())}”</button>` : "");
    drop.classList.remove("hidden");
    drop.querySelectorAll(".att-opt").forEach(b => b.onclick = () => add(b.dataset.v));
  };
  input.addEventListener("input", openDrop);
  input.addEventListener("focus", openDrop);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); if (input.value.trim()) add(input.value); }
    else if (e.key === "Backspace" && !input.value && vals.length) { vals.pop(); sync(); render(); }
    else if (e.key === "Escape") drop.classList.add("hidden");
  });
  wrap.addEventListener("focusout", e => { if (!wrap.contains(e.relatedTarget)) drop.classList.add("hidden"); });
  render();
  wrap._att = { set: v => { vals = (v || []).slice(); sync(); render(); }, get: () => vals.slice() };
  return wrap._att;
}

/* typo-tolerant search — "abdlqhar" still finds "Abdulqahar" (handles dropped/swapped letters) */
const normS = (s) => String(s ?? "").toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const subseq = (q, h) => { let i = 0; for (const c of h) if (c === q[i]) i++; return i === q.length; };
const editDist = (a, b) => {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
};
function fuzzyMatch(query, text) {
  const q = normS(query), hay = normS(text);
  if (!q) return true;
  if (hay.includes(q)) return true;
  const qc = q.replace(/ /g, ""), hc = hay.replace(/ /g, "");
  if (hc.includes(qc)) return true;
  if (qc.length >= 4 && qc[0] === hc[0] && subseq(qc, hc)) return true;
  const words = hay.split(" ").filter(Boolean);
  return q.split(" ").every(qw =>
    words.some(w => w.includes(qw)) ||
    words.some(w => w.startsWith(qw[0]) &&
      (subseq(qw, w) || editDist(qw, w) <= (qw.length > 5 ? 2 : 1))));
}

const can = (p) => amsCan(staff, p);
/* blind review: expert evaluators see the project without the applicant's identity (enabled in Settings) */
const blindReview = () => !!amsGetSettings().blindReview && staff.role === "evaluator";
const BLIND_SECTIONS = ["personal", "team", "statement", "travel", "recommendations", "kii", "video", "instruction"];
const BLIND_FILES = ["cv", "photo", "studentId", "video", "transcripts", "schoolCertificate", "courseCertificates", "certificate", "letter", "additional"];
/* read-only users (e.g. Workshop / Focal Point) can view full history but not change it */
const readOnly = !["edit_applicants", "manage_tasks", "manage_meetings", "evaluate", "manage_documents",
  "make_decisions", "manage_financials", "manage_procurement", "manage_staff"].some(can);
let P = new URLSearchParams(location.search);
let view = P.get("v") || "dashboard";
let applicantId = P.get("id");
let tab = P.get("tab") || "overview";
function readRoute() {
  P = new URLSearchParams(location.search);
  view = P.get("v") || "dashboard";
  applicantId = P.get("id");
  tab = P.get("tab") || "overview";
}

/* build nav */
const navEl = $ams("#amsNav");
navEl.innerHTML = NAV.filter(n => !n.perm || can(n.perm))
  .map(n => `<a href="?v=${n.v}" data-v="${n.v}">${IC[n.icon]}${n.label}${n.v === "chat" ? ' <span id="chatNavBadge" class="nav-badge hidden"></span>' : ""}</a>`).join("");
$$ams("#amsNav a").forEach(a => a.classList.toggle("active",
  a.dataset.v === view || (view === "applicant" && a.dataset.v === "applicants") || (view === "pr" && a.dataset.v === "procurement")));

/* user chip + dropdown */
const initials = staff.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
$ams("#userAvatar").textContent = initials;
$ams("#userName").textContent = staff.name;
$ams("#userRole").textContent = staff.title || ROLES[staff.role]?.label || staff.role;
$ams("#userMenu").addEventListener("click", (e) => {
  if (e.target.closest("a")) return;
  $ams("#userMenuDrop").classList.toggle("hidden");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#userMenu")) $ams("#userMenuDrop")?.classList.add("hidden");
});
$ams("#logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  amsStaffLogout();
  window.location.href = "admin-login.html";
});

/* global search */
$ams("#globalSearch").addEventListener("keydown", (e) => {
  if (e.key === "Enter") nav("?v=applicants&q=" + encodeURIComponent(e.target.value.trim()));
});

/* ---------- notifications ---------- */
function renderBell() {
  const count = amsUnreadCount(staff.id);
  const badge = $ams("#bellCount");
  badge.textContent = count;
  badge.style.display = count ? "flex" : "none";
}
function renderNotifDrop() {
  const list = amsNotifsFor(staff.id).slice(0, 15);
  $ams("#notifDrop").innerHTML = `
    <div class="nh">Notifications <a href="#" id="markAllRead">Mark all read</a></div>
    ${list.map(n => `<a class="ni ${n.read ? "" : "unread"}" data-nid="${n.id}" href="${escA(n.link || "#")}">
      ${escA(n.text)}<div class="nt">${amsFmtDateTime(n.date)}</div></a>`).join("")
      || '<div class="nempty">No notifications yet.</div>'}`;
  $ams("#markAllRead")?.addEventListener("click", (e) => {
    e.preventDefault();
    const l = amsGetNotifs();
    l.forEach(n => { if (n.staffId === staff.id) n.read = true; });
    amsSaveNotifs(l);
    renderBell(); renderNotifDrop();
  });
  $$ams("#notifDrop .ni").forEach(a => a.addEventListener("click", (e) => {
    e.preventDefault();
    amsMarkRead(a.dataset.nid);
    const link = a.getAttribute("href");
    if (link && link !== "#") {
      const u = new URL(link, location.href);
      if (u.origin === location.origin && u.pathname === location.pathname) nav(link);
      else location.href = link;
    }
    else renderBell(), renderNotifDrop();
  }));
}
$ams("#bellBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const d = $ams("#notifDrop");
  d.classList.toggle("hidden");
  if (!d.classList.contains("hidden")) renderNotifDrop();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".notif-wrap")) $ams("#notifDrop")?.classList.add("hidden");
});
renderBell();

/* ---------- live chat alerts ---------- */
if (window.KIIServer) KIIServer.chatIdentity = "staff:" + staff.id;
let chatUnread = {};
function renderChatBadge() {
  chatUnread = amsChatUnreadStaff(staff.id);
  const total = Object.values(chatUnread).reduce((a, b) => a + b, 0);
  const badge = $ams("#chatNavBadge");
  if (badge) { badge.textContent = total > 99 ? "99+" : total; badge.classList.toggle("hidden", !total); }
}
let chatViewRefresh = null;
window.addEventListener("kii:chat", () => { renderChatBadge(); chatViewRefresh?.(); });
renderChatBadge();

/* ---------- CSV export ---------- */
function downloadCsv(filename, rows) {
  const cell = (c) => { let v = String(c ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const csv = rows.map(r => r.map(cell).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
function staffNames() { return amsGetStaff().map(s => s.name); }

/* ---------- small render helpers ---------- */
function chipStatus(s) {
  const map = { "Open": "chip-open", "In Progress": "chip-prog", "Completed": "chip-done",
    "Done": "chip-done", "Active": "chip-active", "Inactive": "chip-inactive",
    "Pending": "chip-pending", "Approved": "chip-approved", "Rejected": "chip-rejected",
    "Overdue": "chip-overdue", "Scheduled": "chip-open", "On Hold": "chip-pending" };
  return `<span class="chip ${map[s] || "chip-stage"}">${escA(s)}</span>`;
}
function chipPriority(p) {
  const map = { High: "chip-high", Medium: "chip-med", Low: "chip-low" };
  return `<span class="chip ${map[p] || "chip-low"}">${escA(p)}</span>`;
}
function ring(pct, color = "#22c55e") {
  return `<div class="ring" style="background:conic-gradient(${color} ${pct * 3.6}deg,#e9eef3 0)"><span>${pct}%</span></div>`;
}
/* colored file-type badge, like the reference UI's document icons */
const DOC_TYPE_STYLE = {
  pdf: ["PDF", "#dc2626", "#fee2e2"], doc: ["DOC", "#2563eb", "#dbeafe"], docx: ["DOC", "#2563eb", "#dbeafe"],
  xls: ["XLS", "#15803d", "#d1fae5"], xlsx: ["XLS", "#15803d", "#d1fae5"], csv: ["XLS", "#15803d", "#d1fae5"],
  ppt: ["PPT", "#c2410c", "#ffedd5"], pptx: ["PPT", "#c2410c", "#ffedd5"],
  jpg: ["IMG", "#7c3aed", "#ede9fe"], jpeg: ["IMG", "#7c3aed", "#ede9fe"], png: ["IMG", "#7c3aed", "#ede9fe"],
  gif: ["IMG", "#7c3aed", "#ede9fe"], webp: ["IMG", "#7c3aed", "#ede9fe"],
  mp4: ["VID", "#0e7490", "#cffafe"], mov: ["VID", "#0e7490", "#cffafe"], webm: ["VID", "#0e7490", "#cffafe"],
  zip: ["ZIP", "#475569", "#eef2f6"], rar: ["ZIP", "#475569", "#eef2f6"],
};
function docIcon(file) {
  const ext = String(file || "").split(".").pop().toLowerCase();
  const [t, fg, bg] = DOC_TYPE_STYLE[ext] || ["FILE", "#475569", "#eef2f6"];
  return `<span class="doc-ic" style="background:${bg};color:${fg}">${t}</span>`;
}
function donut(segs, centerTop, centerLbl) {
  const total = segs.reduce((s, x) => s + x.value, 0) || 1;
  let acc = 0;
  const grad = segs.map(s => {
    const from = acc / total * 360; acc += s.value;
    return `${s.color} ${from}deg ${acc / total * 360}deg`;
  }).join(",");
  return `<div class="donut-wrap">
    <div class="donut" style="background:conic-gradient(${grad})">
      <div class="hole"><b>${centerTop}</b>${centerLbl}</div></div>
    <div class="legend">${segs.map(s => `<div class="li"><i style="background:${s.color}"></i>${escA(s.label)}<b>${s.value}</b></div>`).join("")}</div>
  </div>`;
}
function barChart(items, defColor = "#3b82f6") {
  const max = Math.max(...items.map(i => i.value), 1);
  return `<div class="bar-chart">${items.map(i => `
    <div class="bar"><div class="fill" style="height:${Math.max(4, i.value / max * 100)}%;background:${i.color || defColor}"><span>${i.value}</span></div>
    <div class="x">${escA(i.label)}</div></div>`).join("")}</div>`;
}
const FEED_COLORS = { meet: "#22c55e", eval: "#3b82f6", pr: "#8b5cf6", kpi: "#f59e0b", doc: "#64748b", note: "#0ea5e9", task: "#2ea87a", status: "#14b8a6" };
const FEED_GLYPH = { meet: "◷", eval: "✓", pr: "$", kpi: "↗", doc: "≡", note: "✎", task: "☐", status: "●" };
function feedItem(a) {
  const c = FEED_COLORS[a.icon] || "#64748b";
  return `<div class="fi"><div class="ic2" style="background:${c}">${FEED_GLYPH[a.icon] || "•"}</div>
    <div><div class="tt">${escA(a.title)}</div><div class="dd">${escA(a.desc || "")}${a.by ? " — " + escA(a.by) : ""}</div></div>
    <div class="tm">${amsFmtDate(a.date)}<b>${new Date(a.date).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</b></div></div>`;
}
function pbarRow(label, pct, color) {
  return `<div class="pbar-row"><div class="pr"><span>${escA(label)}</span><b>${pct}%</b></div>
    <div class="pbar"><i style="width:${pct}%;background:${color}"></i></div></div>`;
}
function allTasks() {
  return amsGetApplicants().flatMap(a => (a.tasks || []).map(t => ({ ...t, appId: a.id, appName: a.name })))
    .concat((typeof amsGetInternalTasks === "function" ? amsGetInternalTasks() : [])
      .map(t => ({ ...t, internal: true, appId: t.appId || "", appName: t.appName || "— Internal —" })));
}
function daysUntil(iso) { return Math.ceil((new Date(iso) - Date.now()) / 86400000); }

function go(url) { nav(url); }
function saveAndReload(app) {
  syncFin(app); // committed/spent always follow the procurement items
  const l = amsGetApplicants();
  const i = l.findIndex(x => x.id === app.id);
  l[i] = app;
  amsSaveApplicants(l);
  route(); // re-render the current view — no page reload needed
}
function touch(app, activity) {
  (app.activities = app.activities || []).unshift({ date: new Date().toISOString(), by: staff.name, ...activity });
  app.lastActivity = new Date().toISOString();
}
function statCard(color, bg, icon, num, lbl, sub) {
  return `<div class="stat-card"><div class="ic" style="background:${bg};color:${color}">${icon}</div>
    <div><div class="num ${String(num).length > 6 ? "sm" : ""}">${num}</div><div class="lbl">${lbl}${sub ? `<small>${sub}</small>` : ""}</div></div></div>`;
}

/* ============ VIEW: DASHBOARD ============ */
/* real Kurdistan Region borders on an Iraq map (geoBoundaries IRQ ADM1, lon corrected); KRI provinces fill = applicant count */
const KRI_PATHS = {"Dohuk":"M283.5 36.5L285.6 34.2L286.9 33.5L289.4 32L290.2 31.2L292.6 29.4L293.7 28.3L294.3 27.5L294.6 26.7L295.2 25.9L295.7 25.7L297.6 25.6L297.5 19.8L296.7 18.8L295.8 17.3L295.1 17L293.4 17.2L292.2 18.1L291.5 18.9L290 19.2L289.5 21.1L288.1 23.3L287.5 23.8L286.5 23.9L284.8 23.7L283.1 24.8L282.4 23.8L280.9 22.9L279.8 22.8L274.5 23.1L273.9 23.6L272.8 23.6L271.7 23.3L270.6 22.6L270.4 22.1L269 21.3L267.9 21.1L267.2 21.9L266.6 21.9L264.9 21.7L263.8 21.2L263.3 20.5L261.2 20L260.4 19.3L260.2 18.7L260 18.3L258.9 18.1L258.7 17.6L257.7 17.3L256.8 17.2L256 17.4L255.3 17.9L254.7 18.1L254.2 18.1L253.5 17.6L252.6 16.8L251.2 16L249.5 15.2L248 15.1L247.1 14.5L245.7 14.2L243.4 14.3L242.2 15L241.2 15.3L240.2 15.5L238.6 16.9L237.9 17.4L236.9 17.4L234.9 17.3L233.2 17L232.7 16.7L230.4 15.9L229.3 14.6L228.3 14L227.5 14.3L226.2 15.3L224.3 17.4L222.5 19.1L222.1 19.8L221 20.5L220 21.4L219.8 22.2L218 24.5L217.6 25.4L216.2 28L215.5 28.4L214.7 27.8L213.2 28.2L212.4 28.6L211.5 28.8L209.8 28.8L208.5 28.9L207.3 29.6L206 29.5L205.4 29.7L205.6 30.1L205.5 30.1L205.5 30.8L205.8 34.3L206.3 35.7L207.3 37.5L208.2 38.4L209.1 39.8L210.2 40.5L210.9 40.3L212.1 39L213 38.9L213.3 40.2L213.1 41.3L213 43.3L212.6 44.4L212 45.3L212 46.5L212.4 46.8L215 47L215.5 47.2L216.2 48.1L216.5 49L217.3 50L217.6 50.5L219 50.7L219.7 50.4L220.3 49.2L221.3 48.9L222.6 49.3L223.1 49.7L223.2 50.4L224.7 51.5L225.8 52.4L225.7 53.1L224.9 54.2L224.9 54.6L225.3 55L226.3 55.3L226.7 55L227.4 54.1L228.7 53.5L229.3 54.5L229.5 55.8L230.2 56L230.9 55.7L231.5 54.9L232.1 54.7L236.5 55.4L237.3 55.3L237.9 54.5L238.8 54.3L240.1 54.3L240.9 53.8L243.5 53L243.8 52.4L245.3 50L246.4 49L246.8 48L247.6 46.8L248.3 46L249.8 43.7L250.6 42.8L252.3 42.8L252.8 42.3L255.1 42L256 42.4L256.5 42.9L258.7 44.2L259.3 44.8L260.8 45.6L262.7 47L263.4 47.9L264.5 48.4L266.9 48.7L268.6 48.4L270.4 47.9L273 46.6L273.8 46.1L274.6 44.1L274.6 42.6L274.1 42L273.1 41.3L271.6 39.8L271.1 39L271 38.1L271.4 37.3L272.6 37.2L273.6 37.4L276 36.4L277.5 36.2L282.4 36.1L283.5 36.5Z","Kirkuk":"M318.9 152.9L321.1 151.9L324.3 151.3L325.1 150.9L325.9 150.1L327 148.8L328.8 146.8L329.8 142.1L330.5 141.3L331.7 138.9L333.9 136.5L334.9 135.7L336.1 135.1L336.9 133.9L336.9 132.9L336.5 131.4L335.1 129.5L334.3 128.1L333.1 126.2L332.9 125.2L332.7 123.4L332.7 121.3L334.2 119.5L334.5 118.3L333.5 117.4L331 114.3L330.5 113L331 111.4L332.2 110.5L332.2 109.2L331.8 107.9L330.7 107L330.2 106.7L329.9 106.5L328.3 105.7L325.9 105L324.8 105L323.5 105.2L323 105.8L322.5 106.1L321.8 107.4L320.4 107.5L319.8 107.1L318.7 106.7L314.8 106.8L313.6 107.5L312.6 108.6L311.3 108.8L308.6 108.7L306.7 108.4L305.7 107.9L298.3 107.8L296.7 109.5L295.9 110.2L294.6 110.6L293.6 110.5L293.1 110L291.9 109.2L291.2 108.7L290.2 108.5L289.5 108L288.1 107.7L284 107.6L282.8 109.3L282.2 109.9L281.6 110.7L280.8 111.5L280.5 112.8L279.6 115.2L279.2 117.2L278.6 118.7L278.6 120L278.5 121L278 121.8L277.7 123L277.3 124L276.8 127L275.8 128.1L275.7 130.8L275 131L273.8 130.9L273.2 130.3L272.8 129.8L272 129.2L271.2 129.2L268.7 129.4L268.4 130L268.3 133.6L267.8 134.3L267.3 133.6L266.8 133.1L266.5 132.5L266.3 131.9L265.5 131.3L264.5 131L264.1 131.6L263.8 132.9L263.2 133.2L262.3 133L261.8 132.6L261 131.1L260 130.3L259 129.9L258.3 130.4L257.3 130.9L255.4 131.5L252.6 132.2L251.6 132.8L251.2 133.3L251.9 137.3L252.7 138.5L253.4 139.9L254.6 143.5L256.5 147.5L257.2 148.7L258 150.9L259.1 151.6L260.5 152.1L262.7 152.5L266.6 153.6L268.9 154.6L270.1 155.2L272.1 156.2L277.8 158L279.3 158.7L280.6 159.7L282.2 161.8L284.8 164.6L285.7 166L286.4 167L287.6 168.3L288.8 168.9L294 170.1L295.4 170.7L298.3 173.1L300.9 175.4L302 176L304 177.6L305 178.7L306.2 179.3L307.2 179L309.7 175L313 167.4L316.8 159.8L317.3 158.2L318 154.3L318.8 152.8L318.9 152.9Z","Erbil":"M256.4 115.8L257.1 116.6L257.4 117.5L257.5 118.8L257.3 121L255.9 124.4L255.7 125.2L255.7 126L256 126.7L256.9 127.4L257.9 127.9L258.4 128.4L258.9 129.2L259 129.9L260 130.3L261 131.1L261.8 132.6L262.3 133L263.2 133.2L263.8 132.9L264.1 131.6L264.5 131L265.5 131.3L266.3 131.9L266.5 132.5L266.8 133.1L267.3 133.6L267.8 134.3L268.3 133.6L268.4 130L268.7 129.4L271.2 129.2L272 129.2L272.8 129.8L273.2 130.3L273.8 130.9L275 131L275.7 130.8L275.8 128.1L276.8 127L277.3 124L277.7 123L278 121.8L278.5 121L278.6 120L278.6 118.7L279.2 117.2L279.6 115.2L280.5 112.8L280.8 111.5L281.6 110.7L282.2 109.9L282.8 109.3L284 107.6L288.1 107.7L289.5 108L290.2 108.5L291.2 108.7L291.9 109.2L293.1 110L293.6 110.5L294.6 110.6L295.9 110.2L296.7 109.5L298.3 107.8L305.7 107.9L306.7 108.4L308.6 108.7L311.3 108.8L312.6 108.6L313.6 107.5L314.8 106.8L318.7 106.7L319.8 107.1L320.4 107.5L321.8 107.4L322.5 106.1L323 105.8L323.5 105.2L324.8 105L325.9 105L328.3 105.7L329.9 106.5L330.2 106.7L331.6 105.4L332.8 105.3L334.2 105.3L335 106.3L335.9 106.4L336.5 105.9L337.2 105.6L338.4 106.6L339.4 104.9L340.1 104.6L341.3 105.5L341.4 104.2L341 103.4L338.8 102.4L337.9 101.4L335.3 100L334.4 99.1L333.4 98.3L332.6 97.6L332.1 96.5L331.5 95.7L328 91.9L326.7 91.3L326 90.4L324.7 89L324.4 88.3L324.4 87.4L324.5 86.1L324.9 83.8L326 83.7L332 83.4L332.2 82.6L331.9 81.3L330.6 80.6L329.2 80.4L328.2 80L328 78.7L327.5 77.6L326.4 77.5L325.5 78.2L324.5 78.8L323.2 78.3L323.3 70.1L325.4 70L326.3 69.5L327 68.9L327.1 68.1L328.4 66.7L328.7 66L329.6 65.7L330.8 65.5L331.7 65.6L332.5 66.2L333.3 67.4L334.6 68.2L336.3 68.2L340 65.9L340.9 65.5L342.2 65.4L344.3 65.5L346.1 65.3L346.3 65.1L346.4 65L346.6 64.8L346.7 64.3L348.2 63.4L348.4 62.8L348.4 62.1L348 61L348.8 60.3L349.7 59.6L350 59.1L350 56.6L349.6 55.1L349 54.3L348.5 53.2L347.7 51.9L345.2 51.1L344.2 50.2L343.5 49.8L342.7 49.7L341.1 49.7L338.5 49.9L337.9 49.4L337.8 48.5L338.6 46.8L341 44.6L341.4 43.8L341.5 42.8L341.3 41.8L340.8 41.2L340.6 40.6L340.6 37.2L340.6 36.3L340.2 35.1L338.4 34.4L337.8 34L335.7 33.8L335.1 32.8L334.3 31.3L333.8 30.5L332.9 29.8L333.3 29.3L334 28.8L334.5 28.1L334.4 27.1L333.9 26.6L332.6 26.5L330.5 26.7L328.3 26.2L327.9 25.9L327.1 25.8L325.7 25.8L324.4 26.2L322.4 28.2L321.8 29L319.7 30L318.9 31L317 32.4L314.7 33.2L312.1 33.2L311.6 33.6L311.4 34.7L310.7 36.4L309.9 36.8L309.3 37.8L308.6 38.1L307.6 38.1L306.4 37.9L306.3 37.6L306 36.1L305.5 35.7L305.2 34.3L304.9 33.7L304.3 33.3L303.4 31.6L303.1 30.5L303.2 29.3L304.5 28L304.8 27.5L306.6 27.5L307.1 27.1L307.5 24.3L306.8 22L305.5 20.6L304.8 20.1L301.8 19.1L301.4 18.9L300.5 18.2L299.7 17.7L297.5 17.1L295.8 17.3L296.7 18.8L297.5 19.8L297.6 25.6L295.7 25.7L295.2 25.9L294.6 26.7L294.3 27.5L293.7 28.3L292.6 29.4L290.2 31.2L289.4 32L286.9 33.5L285.6 34.2L283.5 36.5L283.7 36.5L284.9 37.3L286.7 38.2L288.4 38.7L291.3 40L292.5 40.8L293.7 42L294 42.9L295 43.5L295.5 44.3L295.8 45.3L298.2 45.8L299.7 47L301 47.1L303.7 48.3L305.2 48.8L306.5 49.6L307.2 51.8L308.5 52.8L308.8 53.4L308.6 54L308.1 54.5L307.5 54.8L306.4 56.1L306 56.8L304.9 58.2L304 58.6L303.1 59.3L302.4 60.2L301.8 60.6L300.8 60.7L300.2 61.3L299.4 61.7L298.9 60.9L298.4 61.1L297.6 61.6L296.2 61.6L295.1 60.6L294.2 60.8L293.4 61.2L291.6 62.9L290.6 63.9L290.1 64.7L289.6 65.2L288.7 65.6L288.3 66.5L287.3 67.4L285.9 67.6L285.4 68L285.5 69.2L285.1 70L284.4 70.2L283.5 70.8L282.3 75L281.4 75.8L278.8 78.9L277.8 79.8L277.1 80.3L275.7 81.1L274.3 81.7L272.6 83.4L270.6 85.9L270.1 86.7L269.3 87.5L268.1 89L268.1 89.9L267.5 90.9L266.2 94.8L265.5 96.1L264.8 96.9L263.9 97.4L261.5 98.1L260.7 98.6L260.6 99.3L261.4 101.7L261.5 103.9L260.9 104.7L260.1 105.3L258.8 107.4L258 109.4L257.8 112.1L257.1 113.1L256.6 114.1L256.4 115.8Z","Al-Sulaimaniyah":"M341.5 171.1L342.3 171.5L343.9 171.8L345.3 171.5L346 171L347.8 169.4L348.7 169.7L349.4 170.3L350.3 171.9L350.5 172.7L351.1 173.4L351.9 173L352.4 172.7L353.7 172.3L354.3 171.6L355.2 171.6L356.2 172.3L356.6 173L356.6 173.9L356.9 174.9L357.3 175.6L357.2 176.7L357.6 177.3L358.2 177.7L358.8 178.6L359.2 180.6L359.5 181.2L359.7 183.4L359.6 184.6L360.5 186.1L361.4 186.3L362.6 185.1L365 182.6L366 182.3L367.5 182.3L368.8 182.2L370.1 181.1L371.3 179.9L371.3 178.6L371.8 175.4L372.3 174.3L373 173.4L374.9 171.5L375.1 170.8L375.3 168.7L376.3 167.7L377.3 166.6L378.4 166.1L379 165.7L379.1 164.3L380 163.5L379.9 162.8L379.3 162.4L378.7 161.3L378.8 160.2L380 159.1L380.3 158.1L381.1 157.3L382.8 156.3L383.5 154.7L384 152.9L384.9 152.8L385.5 152.3L386.2 151.8L387.1 152L387.5 153L387.5 160.5L388.5 162.7L388.7 164.2L388.7 166.6L390.1 166.8L390.9 166.9L392 167.4L392.4 167.3L393 165.7L393.2 164.5L393.7 163.6L394.1 163.1L394.5 162.3L394.5 161.5L393.4 159.7L393.6 158.3L394.3 157.7L395.4 157.6L396.1 157.5L396.3 156.3L396.4 155.1L397.2 155.3L399.1 156.7L400.9 156.9L401.6 157.3L402.3 158.1L403.4 158L403.8 156.9L403.8 155.9L404.2 155.3L405.4 155.6L407 155.7L408.3 154.8L407.7 153.7L408.4 152L408.5 151.2L409.1 150.7L410 150.4L409.7 149.8L409.2 149L408.3 148.5L407.1 148.8L407 148.5L406.4 148L406.4 147.4L406.8 146.3L407.5 145.5L407.9 144.4L407.4 143.8L405.9 141.3L404.1 140.4L403.7 139.4L402.8 138.4L401.9 137.7L400.3 135.7L399.5 133.4L398.6 131.4L399 130.4L399.9 130L400.2 129.4L399.6 128.4L398.2 127.1L398.2 126.2L399.1 126.1L400.3 126.6L400.6 126.3L400.3 125.2L400.5 123.5L400.3 122.8L399.1 122.8L399 122.3L399.6 121.7L400.3 121.3L400.7 119.9L401.3 119.3L402.2 118.8L403.2 118.6L404.7 118.7L405.8 118.7L406.5 118.3L407.5 118.3L408.2 118.6L408.8 118.2L409.3 117.5L410.6 117L412.6 116.9L414.4 116.1L414.8 115.7L415.1 115.1L416.2 114.4L418 112.7L418 111.9L417.7 110.9L417.3 110.4L416.5 110.1L414.2 110.9L413.7 111.4L412 111.3L410.1 111.7L409 111.5L407.8 110.7L407.4 110.1L407.3 109.3L405.5 108.8L404.8 108.2L403.1 108L401.8 108.9L400.5 109.4L399.5 109.4L398.1 109L397.2 109.2L396.4 110L395.9 110L394.6 109.4L392 110.9L390.9 110.9L390.2 111L389.4 110.5L388.3 110.9L387.8 111.7L387 111.8L386 110.7L385.7 110.1L385.2 108.5L384.3 107.5L383.6 106.2L382.8 105.6L382.4 105.1L382.1 104.3L380.7 102.6L380.3 101.8L379.8 101.2L378.7 100.9L378 100.6L377.8 100.1L376.8 99.7L376.2 99.1L375.2 98.9L373.9 98.8L372.6 98.9L371 99.6L369.6 99.6L368.4 100.4L367.9 101L365.7 100.4L365.3 99.8L365.1 99.2L364.6 98.3L365.4 95.9L365.9 95.2L366.2 94.5L366.1 93.1L365.7 92.5L365.2 92L364.7 91L364.2 90.4L364.1 89.6L363.8 88L363.9 87.5L363.9 86.7L363.7 85.3L363.4 84.7L363 84L362.1 83.6L360.8 83.3L360.7 83L360.9 82.4L362 81.9L362.2 81.7L362.3 81.3L362 80.7L361.7 80.3L361 79.8L360.7 79L360.7 78.5L361 77.8L361.1 74.2L359.8 73.2L359.5 72.7L359 72.2L358.3 72.1L357.2 72.2L355.6 72.6L354.8 73L354 73.2L353.2 73.2L352.7 73L351 71.9L350.6 71.2L350.3 69.9L349.9 69.3L349.4 67.9L348.9 67.2L348.5 66.7L347.2 66.1L346.8 65.6L346.4 65L346.3 65.1L346.1 65.3L344.3 65.5L342.2 65.4L340.9 65.5L340 65.9L336.3 68.2L334.6 68.2L333.3 67.4L332.5 66.2L331.7 65.6L330.8 65.5L329.6 65.7L328.7 66L328.4 66.7L327.1 68.1L327 68.9L326.3 69.5L325.4 70L323.3 70.1L323.2 78.3L324.5 78.8L325.5 78.2L326.4 77.5L327.5 77.6L328 78.7L328.2 80L329.2 80.4L330.6 80.6L331.9 81.3L332.2 82.6L332 83.4L326 83.7L324.9 83.8L324.5 86.1L324.4 87.4L324.4 88.3L324.7 89L326 90.4L326.7 91.3L328 91.9L331.5 95.7L332.1 96.5L332.6 97.6L333.4 98.3L334.4 99.1L335.3 100L337.9 101.4L338.8 102.4L341 103.4L341.4 104.2L341.3 105.5L340.1 104.6L339.4 104.9L338.4 106.6L337.2 105.6L336.5 105.9L335.9 106.4L335 106.3L334.2 105.3L332.8 105.3L331.6 105.4L330.2 106.7L330.7 107L331.8 107.9L332.2 109.2L332.2 110.5L331 111.4L330.5 113L331 114.3L333.5 117.4L334.5 118.3L334.2 119.5L332.7 121.3L332.7 123.4L332.9 125.2L333.1 126.2L334.3 128.1L335.1 129.5L336.5 131.4L336.9 132.9L336.9 133.9L336.1 135.1L334.9 135.7L333.9 136.5L331.7 138.9L330.5 141.3L329.8 142.1L328.8 146.8L327 148.8L325.9 150.1L325.1 150.9L324.3 151.3L321.1 151.9L318.9 152.9L319.8 153.4L320.9 154.6L321.8 155.2L323.1 155.9L325.3 156.3L329.4 156.4L333.8 156.9L335.9 156.9L337.6 157.2L339.7 158.4L341 159.6L342.1 161L342.5 162.8L342.5 164.1L342.8 165.6L342.6 166.9L341.9 168.1L341.6 169.6L341.5 171.1Z"};
const KRI_CTX = "M143.6 154.3L143.6 162.6L144.1 164.9L143.8 176.3L142.5 178.2L141.3 179.8L138.7 182.8L138.1 184.7L136.3 187.7L135.9 188.9L133.6 193.4L132.2 195.9L131.1 198.2L130.2 199.6L129.4 200.3L127.2 201.3L124.5 201.5L122.4 201.9L119.7 202.1L117.4 202.1L114.6 202.7L111.8 204.2L14 264.5L29.7 320.3L24.5 322L28 334.2L38.7 330.3L41.3 337.4L35.9 343.2L100.7 356.6L131.9 377.5L149.1 389.6L160.1 395.8L167.8 399.5L190.6 410.8L235.7 449.5L235.7 449.3L236.6 418.1L238.5 413.5L239.4 411.6L240.5 410.1L242 408.6L245.2 406.4L245.7 404.9L245.7 396.6L248.1 392.4L250 389.6L251.2 386.6L251.1 379.4L255.8 374.8L258.1 370.7L259.8 367.3L260.7 365.3L262.1 363.5L263.6 362L265.7 360.8L268.2 360.1L270.5 359.2L277.4 354.5L283.9 348.9L253.8 317.7L270.7 313.2L277.1 311.7L281.8 309.3L283.5 307.6L285.8 306.2L287.4 305.1L289.7 304.2L291.7 303.8L294 303.8L296 303.5L296.9 298.6L298.3 295.9L298.4 293.6L297.9 290.6L297.9 286L297.7 284.2L297.5 282.5L296.5 281L295.3 279.4L294.3 278.2L292.6 277L291.6 278.2L290.9 278.1L289.6 275.9L288.2 275.2L287.7 274L288.4 272.4L289.6 271.9L299.4 271.9L306.6 263L304.2 258.2L301.5 253.8L298.3 251.4L297.1 250.3L297.1 247.8L296.5 245.9L295.1 244.3L293.7 243.2L278.3 242.7L276.8 241.3L275.1 240.2L272.8 240.1L269.7 240.1L267 239.8L256.6 236.7L248.9 228.8L248.9 226.5L245.3 225.3L245.3 223.2L244.7 221.2L241.6 219L239 217.4L234.9 212.2L235 193.9L226.8 202.9L209.3 191.1L208.2 167.4L180.3 167.9L171.9 164.6L160.1 160.8L158.2 161.1L156.2 160.8L154.3 159.9L152 158.3L147 155.7L145.4 154.9L143.6 154.3ZM253.8 317.7L278.2 342.9L306.1 331.5L304.6 327.6L302.2 324.1L301.1 322.1L300.4 321.3L297.7 317.4L297.1 316.6L297.1 315.6L298.8 312.4L300.8 310L301.5 309.3L302.7 308.8L303.6 307.8L303.8 307.2L303.5 306.2L302.7 305.3L300 305L296 303.5L294 303.8L291.7 303.8L289.7 304.2L287.4 305.1L285.8 306.2L283.5 307.6L281.8 309.3L277.1 311.7L270.7 313.2L253.8 317.7ZM235.7 449.3L237.9 451.7L282.7 491.6L282.7 491.6L282.7 491.7L287.2 485L290.3 479.9L294.3 474.8L297 467.9L298.5 463.4L298.9 461.6L300.8 455.8L306.4 443.3L307.5 441.9L312.1 436.7L317 430.7L321.3 425.1L321.9 423.6L323.2 419.2L323.7 415.4L324.3 412.9L325.1 411.4L326.1 410.1L327.1 409.2L328.8 405.8L330.8 401.6L334 394.1L334.4 392.8L334.2 392.2L334 391.9L333.3 391.3L330.8 391.4L329.2 391.2L328.4 390.7L326.9 390.4L325.5 390.3L323.3 389.9L322.1 389.3L321.4 388.5L320.3 386.1L318.9 384.4L317.4 382.3L316.4 380.3L316.5 378.3L318.9 378.1L320.1 377.6L320.2 376.7L320.1 375.2L318.3 371.5L318.3 370.6L318.9 369.8L320.1 369L320.5 368L319.5 364.7L319.6 363.6L320.4 362.9L322.5 361.7L322.9 360.5L322.7 359.5L321.9 358.2L321.2 357.1L320.7 355.9L320.3 354.6L320.1 353.1L320.1 351L320.2 349.8L320.3 347.2L320.8 346.1L322.5 344.6L323.9 343.8L324.1 343.1L324 343L323.5 342.5L322.2 341.3L318.5 339L316.6 337.6L315 338.4L311.8 342.7L309 343.2L308 342.6L307.5 340.4L307.4 338.1L306.8 335.7L306.8 334.8L306.1 331.5L278.2 342.9L283.9 348.9L277.4 354.5L270.5 359.2L268.2 360.1L265.7 360.8L263.6 362L262.1 363.5L260.7 365.3L259.8 367.3L258.1 370.7L255.8 374.8L251.1 379.4L251.2 386.6L250 389.6L248.1 392.4L245.7 396.6L245.7 404.9L245.2 406.4L242 408.6L240.5 410.1L239.4 411.6L238.5 413.5L236.6 418.1L235.7 449.3ZM296 303.5L300 305L302.7 305.3L303.5 306.2L303.8 307.2L303.6 307.8L302.7 308.8L301.5 309.3L300.8 310L298.8 312.4L297.1 315.6L297.1 316.6L297.7 317.4L300.4 321.3L301.1 322.1L302.2 324.1L304.6 327.6L306.1 331.5L306.8 334.8L306.8 335.7L307.4 338.1L307.5 340.4L308 342.6L309 343.2L311.8 342.7L315 338.4L316.6 337.6L318.5 339L322.2 341.3L323.5 342.5L324 343L325.2 343.7L325.9 343.6L327.4 344.6L328.7 344.9L330.4 345L331.3 345.2L332.6 345.9L335.8 346L336.9 345.5L337.1 344.5L337 340L338 337.9L338.8 337.4L340.5 337.3L343.3 336.2L344.1 335.5L345.1 333.6L345.7 332.8L347.9 332.5L348.5 332.1L349.1 331.3L349.5 330.4L349.9 328.9L350.5 328.5L352.9 327.4L353.9 326.6L354.6 325.4L354 324.2L353 323.6L352 323.5L350.9 323.3L349.9 322.7L349.7 321.4L350.4 319.8L351.2 318.8L352.4 317.8L353.5 317.4L354.3 316.3L354 315.7L351.7 315.7L350.7 315.6L349.7 314.7L349.3 311.7L349.6 311L350.6 310L350.4 309.6L349.6 309.3L348.5 309.1L347.2 308.6L346.1 307.5L343.9 304.7L342.8 303.6L341.6 302.8L337.4 302L335.9 301.1L332.9 298.2L332.3 296L331.6 295.1L329 294.9L327.7 295.4L326.5 296.3L324.4 296.2L323.2 295.5L323.1 294.7L322.5 293.6L321.3 292.3L320.1 291.8L319.5 291.3L319.2 290.6L319 289.5L319.5 288.5L320.2 288.1L321.1 288L322 287.4L322.2 286.6L322 284.1L322.5 283.2L323.1 282.3L323 281.5L322.5 279.3L321.9 278.3L319.8 277L319.2 276.3L319 275.2L319 274.2L318.5 273L318.3 273L316.7 273L315.1 273L313.9 273.4L311.4 274.7L308.1 275.7L306.2 275.9L304.9 275.8L303.4 275.4L301.2 274.1L299.4 271.9L289.6 271.9L288.4 272.4L287.7 274L288.2 275.2L289.6 275.9L290.9 278.1L291.6 278.2L292.6 277L294.3 278.2L295.3 279.4L296.5 281L297.5 282.5L297.7 284.2L297.9 286L297.9 290.6L298.4 293.6L298.3 295.9L296.9 298.6L296 303.5ZM299.4 271.9L301.2 274.1L303.4 275.4L304.9 275.8L306.2 275.9L308.1 275.7L311.4 274.7L313.9 273.4L315.1 273L316.7 273L318.3 273L320.7 272.8L322.9 272.2L323.7 271.7L324.3 271L324.7 270.3L324.6 269.6L324.7 266L324.3 261.4L322.3 259.2L311.1 259L311.1 259.1L306.6 263L299.4 271.9ZM334.2 392.2L336.6 392.5L337.8 393.4L338.4 394.2L339.9 396.6L340.8 397.7L343.8 399.9L344.3 399.7L345 398.8L345.5 397.9L346.1 394.8L347.2 392.6L347.9 391.6L348.3 390.7L348.3 389.9L348.5 389L348.9 388.1L349 387.1L349.4 385.8L350.1 384.8L352.6 381.9L353.2 380.8L353.6 379.7L353.4 378.9L352.6 378.3L351.8 377.4L351.5 376.6L350.9 375.9L350 374.7L349.2 374L349.1 373.4L349.7 372.9L350.8 372.8L355.1 373L356.6 372.9L357.8 372.2L359.1 369.3L360 368.9L361.8 369.4L362.4 370L363.6 370.3L365.6 370.3L372.5 372.1L378.1 374L384.6 376.4L386.4 376.9L387.6 377L388.1 376.5L388.1 373.2L387.8 371.6L387.4 368.1L386.8 365.4L386.6 364.7L384.8 362.4L384.4 355.4L384.2 354.9L383.9 354.3L383.5 353.6L383.2 352.9L383.1 351.9L382.5 350.1L382.2 349.2L380.7 347.6L379.5 345.1L377.8 342.6L375.4 339.9L372.4 337L371.2 334.9L368.7 333.3L366.8 332.3L366.3 331.7L365.3 330.2L364.3 329.2L362.9 328.5L360.5 327.7L359.7 327.4L358.1 327.2L354.6 325.4L353.9 326.6L352.9 327.4L350.5 328.5L349.9 328.9L349.5 330.4L349.1 331.3L348.5 332.1L347.9 332.5L345.7 332.8L345.1 333.6L344.1 335.5L343.3 336.2L340.5 337.3L338.8 337.4L338 337.9L337 340L337.1 344.5L336.9 345.5L335.8 346L332.6 345.9L331.3 345.2L330.4 345L328.7 344.9L327.4 344.6L325.9 343.6L325.2 343.7L324 343L324.1 343.1L323.9 343.8L322.5 344.6L320.8 346.1L320.3 347.2L320.2 349.8L320.1 351L320.1 353.1L320.3 354.6L320.7 355.9L321.2 357.1L321.9 358.2L322.7 359.5L322.9 360.5L322.5 361.7L320.4 362.9L319.6 363.6L319.5 364.7L320.5 368L320.1 369L318.9 369.8L318.3 370.6L318.3 371.5L320.1 375.2L320.2 376.7L320.1 377.6L318.9 378.1L316.5 378.3L316.4 380.3L317.4 382.3L318.9 384.4L320.3 386.1L321.4 388.5L322.1 389.3L323.3 389.9L325.5 390.3L326.9 390.4L328.4 390.7L329.2 391.2L330.8 391.4L333.3 391.3L334 391.9L334.2 392.2ZM282.7 491.6L288.1 497.1L331.6 537.3L344.3 538.6L364.9 540.5L372 541.2L381.9 541.9L401.1 544.3L424.2 546L430.2 543.8L430.3 541.9L430.4 536.2L431.3 525.9L432.5 524.3L433.1 523.6L434.2 521.9L434.7 520.5L434.8 519.3L434.4 517.6L434.3 508.9L434.8 504.7L435.6 499.3L437.3 493.5L439.1 481.3L439.6 479.5L439.7 471.8L438.2 468.8L436 465.7L434.9 463.9L433.9 462L433.3 460.2L433.1 459.4L432.5 458.2L432.2 456.6L432.1 452.6L431.9 451.1L431 450L430.5 449.5L430.4 449.3L427.7 448.7L427 447.7L424.5 443.1L421.6 438.7L420.5 437.4L419.1 436L415.2 433L413.1 431.2L410.7 430.9L400 430.7L395.5 430.1L389.6 429.1L382.2 428.5L381 427.5L380.4 426.5L380.2 423.1L380.2 419.9L380.5 419.1L382 418.3L383.1 417.3L383.7 416L384.1 414.8L384.2 413.5L384.7 412.3L386 411.3L387 410.1L387 409L387.3 404.6L387 403.4L386.4 402.6L386 400.6L386 399L387 397L386.8 395.9L386.2 395.3L385 394.8L385.2 393.9L386.7 391.9L387.4 390.5L387.9 389.2L387.9 383.2L388 381.5L388.4 380.2L388.9 378.9L388.8 377.9L387.6 377L386.4 376.9L384.6 376.4L378.1 374L372.5 372.1L365.6 370.3L363.6 370.3L362.4 370L361.8 369.4L360 368.9L359.1 369.3L357.8 372.2L356.6 372.9L355.1 373L350.8 372.8L349.7 372.9L349.1 373.4L349.2 374L350 374.7L350.9 375.9L351.5 376.6L351.8 377.4L352.6 378.3L353.4 378.9L353.6 379.7L353.2 380.8L352.6 381.9L350.1 384.8L349.4 385.8L349 387.1L348.9 388.1L348.5 389L348.3 389.9L348.3 390.7L347.9 391.6L347.2 392.6L346.1 394.8L345.5 397.9L345 398.8L344.3 399.7L343.8 399.9L340.8 397.7L339.9 396.6L338.4 394.2L337.8 393.4L336.6 392.5L334.2 392.2L334.4 392.8L334 394.1L330.8 401.6L328.8 405.8L327.1 409.2L326.1 410.1L325.1 411.4L324.3 412.9L323.7 415.4L323.2 419.2L321.9 423.6L321.3 425.1L317 430.7L312.1 436.7L307.5 441.9L306.4 443.3L300.8 455.8L298.9 461.6L298.5 463.4L297 467.9L294.3 474.8L290.3 479.9L287.2 485L282.7 491.7L282.7 491.6L282.7 491.6ZM387.6 377L388.8 377.9L388.9 378.9L388.4 380.2L388 381.5L387.9 383.2L387.9 389.2L387.4 390.5L386.7 391.9L385.2 393.9L385 394.8L386.2 395.3L386.8 395.9L387 397L386 399L386 400.6L386.4 402.6L387 403.4L387.3 404.6L387 409L387 410.1L386 411.3L384.7 412.3L384.2 413.5L384.1 414.8L383.7 416L383.1 417.3L382 418.3L380.5 419.1L380.2 419.9L380.2 423.1L380.4 426.5L381 427.5L382.2 428.5L389.6 429.1L395.5 430.1L400 430.7L410.7 430.9L413.1 431.2L415.2 433L419.1 436L420.5 437.4L421.6 438.7L424.5 443.1L427 447.7L427.7 448.7L430.4 449.3L430.5 449.5L431.5 448L438.7 445.9L444.8 443.5L448.3 441.8L451.1 441L453 441L454.2 441.5L455.9 443.5L458.5 444.2L458.9 443.1L458.9 441.7L458.5 440.6L457.7 439.1L458.4 437.1L459 435.9L459.2 432.6L459.8 431L460.4 428.9L460.2 426.8L460.6 407.9L456.8 408.1L453.2 408.4L452.8 408.7L452 409.5L447.5 409.3L446 408.9L445 408.6L443.6 406.1L442.8 405.3L441.7 405L441.1 404.4L440.8 403.8L440.5 402.8L440.4 397.5L439.9 396.7L439.2 396.1L437 395L433.6 392.4L432.7 391.6L432.2 390.7L432 389.3L432 388.5L432.8 386.6L432.9 384.4L432.3 382.4L431.7 381.5L429.9 380.2L428.4 378.5L427.9 377L424.8 374L424.1 373L423.7 371.5L423.1 366.5L422.4 363.7L421.8 362.1L420.2 359.2L419 358.6L416.9 357.1L416.6 356.3L416.9 355.7L419.7 355.4L419.9 355.2L419.8 354.2L419.4 353.7L418.7 353.5L417.4 353.5L416.7 353.6L411.9 353.8L387.8 353.9L386.4 354.2L385.7 354.7L384.2 354.9L384.4 355.4L384.8 362.4L386.6 364.7L386.8 365.4L387.4 368.1L387.8 371.6L388.1 373.2L388.1 376.5L387.6 377ZM430.3 541.9L431.8 541.4L432.6 540.7L433.7 539.4L436.2 536.8L439.3 532.4L442.8 526.3L445.5 522.7L446 521.6L446.3 519.9L448 515.3L449 512.1L449.8 510L451.1 508.2L453.5 502.8L453.8 501.5L454.1 499.4L455.1 496.4L457.7 491.1L458.9 486.1L462.5 480.6L464 479.6L466 478.9L469.8 477.8L471.5 476.9L472.7 475.9L474.2 475.3L492.4 476.3L504.3 482.4L506.6 482.8L508.1 481.6L509.5 480.9L510.4 480.2L512.8 479.9L514 479.9L515.6 480.2L516.7 480.4L517.4 480.4L519 480.8L520.9 481.8L523.3 483.3L529 487.4L532.3 487.6L533.5 487.4L535.2 487.7L537 488.5L538 488.4L539.3 487.6L539.3 487.2L538.3 486.7L537 485.6L533.6 483.8L531.3 482.4L530.8 481.5L530.5 478.8L530.2 477.4L529.8 476.3L529.1 475.5L528.1 475L527.4 474L527.6 473L528.1 472.2L528.9 471.4L528.9 470.5L528.7 469.3L528 468.7L521.4 460.7L520.1 460.7L519 461.1L518.3 461.5L517.6 461L516.9 459.6L516.7 458.6L516 455.3L515 454.2L514.3 453.7L512.3 453L511.6 452.5L509.9 451.1L509.3 449.7L508.7 445.8L508.8 444.1L509.3 441L509.3 439.8L508.4 417.9L507.5 417.3L490.7 417.7L490.6 413.8L491.2 408.9L491.1 407.3L490.9 406.2L490.6 400.5L489.5 400.3L486.1 400L480 399.8L479.1 399.5L477.3 399.2L474.9 399.1L473 399.1L471.1 399.3L466.8 400.1L465.2 400.9L463.9 402.1L462.3 403.7L460.6 407.9L460.2 426.8L460.4 428.9L459.8 431L459.2 432.6L459 435.9L458.4 437.1L457.7 439.1L458.5 440.6L458.9 441.7L458.9 443.1L458.5 444.2L455.9 443.5L454.2 441.5L453 441L451.1 441L448.3 441.8L444.8 443.5L438.7 445.9L431.5 448L430.5 449.5L431 450L431.9 451.1L432.1 452.6L432.2 456.6L432.5 458.2L433.1 459.4L433.3 460.2L433.9 462L434.9 463.9L436 465.7L438.2 468.8L439.7 471.8L439.6 479.5L439.1 481.3L437.3 493.5L435.6 499.3L434.8 504.7L434.3 508.9L434.4 517.6L434.8 519.3L434.7 520.5L434.2 521.9L433.1 523.6L432.5 524.3L431.3 525.9L430.4 536.2L430.3 541.9ZM460.6 407.9L462.3 403.7L463.9 402.1L465.2 400.9L466.8 400.1L471.1 399.3L473 399.1L474.9 399.1L477.3 399.2L479.1 399.5L480 399.8L486.1 400L489.5 400.3L490.5 400.5L490.7 392.3L491.2 389.8L491.7 388.4L492.4 386.8L493.9 383.8L495.4 379.4L496.2 375.9L496.7 374.3L499.4 367.9L499.5 363.6L498.9 363.1L498 362.6L497.2 362.3L496.7 361.6L496.5 360L495.4 357.9L494.2 357.5L493.6 356.8L493.4 355.8L493.3 354.9L492.4 354.2L492.1 353.5L491.8 351.3L491.5 350.7L490.2 350.2L489.6 349.2L489.6 348.2L489.4 347.3L487.3 345.6L486.6 344.8L485.3 343.8L484.9 344.5L484 344.5L483 344.1L482.7 340.7L483 340.2L484.1 339.4L484.5 338.6L484.4 337.8L483.4 336.5L481.4 335.2L481 334.2L481.3 332.7L481 331.9L480 331.8L478.8 331.5L478.4 330.9L477.8 330L477.5 328.7L477.8 328.1L478.4 327.5L478.7 326.9L478.4 326.2L477.9 325.5L477 325L476.3 324L475 322.5L474.3 321.7L472.4 321.5L471.7 321.2L470.1 320L468.9 320.7L467.7 321.9L465.1 322L463.5 322.3L462.1 322.1L461.2 321.4L459.9 320.4L458.7 319.8L457.6 319.3L457.1 318.6L455 316.4L452.9 314.5L451.5 313.4L450.1 312.5L447.3 311.3L446.4 310L444.9 308.6L443.2 306.3L441.5 303.7L440.4 302.5L437.5 300.8L435.6 300.1L434.2 299.5L432 297.5L431.4 296.7L431 295.9L430.4 296.6L429.2 297.9L428.7 298.7L428.9 299.4L429.3 300L429.9 300.6L429.9 300.9L429.7 302L429 302.9L428.1 304.7L427.7 307.5L426.8 311L426 313.5L425.9 319.3L425.8 320L425 320.7L424.4 320.9L424.1 321.5L423.8 322.7L422.3 326.4L421.3 327.4L420.6 327.8L420.5 328.9L421 330.3L421.5 331L424.3 333.8L424.4 336.4L424.8 336.9L425.3 337.3L426.9 338.1L427.6 338.8L427.7 339.2L427.7 340.6L427.5 340.9L427.4 341.6L426.4 342.3L425.5 342.6L423.1 343.6L420.4 344.3L419.4 345L419.2 346.2L419.2 347.6L419.7 348.7L420.9 350.2L421.1 351L420.9 351.7L419.3 352.8L419.4 353.7L419.8 354.2L419.9 355.2L419.7 355.4L416.9 355.7L416.6 356.3L416.9 357.1L419 358.6L420.2 359.2L421.8 362.1L422.4 363.7L423.1 366.5L423.7 371.5L424.1 373L424.8 374L427.9 377L428.4 378.5L429.9 380.2L431.7 381.5L432.3 382.4L432.9 384.4L432.8 386.6L432 388.5L432 389.3L432.2 390.7L432.7 391.6L433.6 392.4L437 395L439.2 396.1L439.9 396.7L440.4 397.5L440.5 402.8L440.8 403.8L441.1 404.4L441.7 405L442.8 405.3L443.6 406.1L445 408.6L446 408.9L447.5 409.3L452 409.5L452.8 408.7L453.2 408.4L456.8 408.1L460.6 407.9ZM354.6 325.4L358.1 327.2L359.7 327.4L360.5 327.7L362.9 328.5L364.3 329.2L365.3 330.2L366.3 331.7L366.8 332.3L368.7 333.3L371.2 334.9L372.4 337L375.4 339.9L377.8 342.6L379.5 345.1L380.7 347.6L382.2 349.2L382.5 350.1L383.1 351.9L383.2 352.9L383.5 353.6L383.9 354.3L384.2 354.9L385.7 354.7L386.4 354.2L387.8 353.9L411.9 353.8L416.7 353.6L417.4 353.5L418.7 353.5L419.4 353.7L419.3 352.8L420.9 351.7L421.1 351L420.9 350.2L419.7 348.7L419.2 347.6L419.2 346.2L419.4 345L420.4 344.3L423.1 343.6L425.5 342.6L426.4 342.3L427.4 341.6L427.5 340.9L427.7 340.6L427.7 339.2L427.6 338.8L426.9 338.1L425.3 337.3L424.8 336.9L424.4 336.4L424.3 333.8L421.5 331L421 330.3L420.5 328.9L420.6 327.8L421.3 327.4L422.3 326.4L423.8 322.7L424.1 321.5L424.4 320.9L425 320.7L425.8 320L425.9 319.3L426 313.5L426.8 311L427.7 307.5L428.1 304.7L429 302.9L429.7 302L429.9 300.9L429.9 300.6L429.3 300L428.9 299.4L428.7 298.7L429.2 297.9L430.4 296.6L430.9 296L428.9 295.1L428.2 294.5L424.3 292.3L421.5 290.9L420.4 290.8L417.5 289.7L414.1 289.6L410.2 290.1L409.5 290.6L408.7 290.8L407.8 290.4L407.1 289.4L406.1 288.9L405.6 288.4L405.7 287.4L405.9 286.8L406.8 286L407 285.3L407.9 284.7L408.8 283.7L408.5 282.9L407.9 282.5L406.6 282.3L403.3 281.3L402.9 280.8L402.9 280.4L403.2 279.7L403.8 279.3L406.6 279.3L407.3 279.1L408.2 278.4L408.7 277.6L409.9 276.6L410.4 275.6L410.9 275.2L410.9 274.6L409.9 274L409.9 273.4L410.3 272.8L410.8 272.6L410.4 271.5L409.9 270.3L409.1 270.1L407.8 269.3L406.4 267.6L406 266.8L405.6 265.1L404.5 264.6L404 264L404 262L403.5 261.1L402.5 260.3L402.3 259.7L402.3 258.8L402.6 257.5L401.6 256.4L400.6 256.2L399.8 256.8L398.8 258.7L397.9 259.6L394.1 261.4L393.7 261.8L392.3 265.1L391.9 265.9L391.4 267.1L390 268.1L387.4 268.4L386.7 269.3L385.1 273.7L384.6 274.7L382.5 277.6L380.5 279.5L379.4 280.3L378.3 280.7L377.2 280.5L374.3 278.7L372.7 277.9L371.3 277.9L370.5 277.4L368.2 276.8L364 276.7L361.9 276.6L360.7 276.1L359.8 275.3L357.9 274L355.4 272.6L351.6 271L348.4 269.8L347.2 270.1L346.1 270.8L344.6 271L341.2 272L340.4 272.6L339.3 274.5L338.4 277.3L337.8 278.9L337.1 280.5L335.1 282.3L332.8 284.7L331.9 285.9L330.5 286.3L329.8 286.7L328.7 286.9L327.8 286.6L327.2 286.1L327.1 285L327.3 283.9L326.6 283.2L325.2 283L324.3 283.4L323.8 283.7L323.7 283.3L323.1 282.3L322.5 283.2L322 284.1L322.2 286.6L322 287.4L321.1 288L320.2 288.1L319.5 288.5L319 289.5L319.2 290.6L319.5 291.3L320.1 291.8L321.3 292.3L322.5 293.6L323.1 294.7L323.2 295.5L324.4 296.2L326.5 296.3L327.7 295.4L329 294.9L331.6 295.1L332.3 296L332.9 298.2L335.9 301.1L337.4 302L341.6 302.8L342.8 303.6L343.9 304.7L346.1 307.5L347.2 308.6L348.5 309.1L349.6 309.3L350.4 309.6L350.6 310L349.6 311L349.3 311.7L349.7 314.7L350.7 315.6L351.7 315.7L354 315.7L354.3 316.3L353.5 317.4L352.4 317.8L351.2 318.8L350.4 319.8L349.7 321.4L349.9 322.7L350.9 323.3L352 323.5L353 323.6L354 324.2L354.6 325.4ZM208.2 167.4L208.1 156.9L238.9 156.2L237.7 153.8L234.1 148.4L229.3 142.3L228.9 141.2L228.9 139.7L228.7 138.6L228.2 137.1L228.2 132.4L229.2 130.9L230.5 129.4L231.6 128.4L233 127.4L239 122.3L244.4 122.3L247.9 121.5L251 119.7L253.7 118.6L255.2 117.8L256.1 116.9L256.3 116.2L256.4 115.8L256.6 114.1L257.1 113.1L257.8 112.1L258 109.4L258.8 107.4L260.1 105.3L260.9 104.7L261.5 103.9L261.4 101.7L260.6 99.3L260.7 98.6L261.5 98.1L263.9 97.4L264.8 96.9L265.5 96.1L266.2 94.8L267.5 90.9L268.1 89.9L268.1 89L269.3 87.5L270.1 86.7L270.6 85.9L272.6 83.4L274.3 81.7L275.7 81.1L277.1 80.3L277.8 79.8L278.8 78.9L281.4 75.8L282.3 75L283.5 70.8L284.4 70.2L285.1 70L285.5 69.2L285.4 68L285.9 67.6L287.3 67.4L288.3 66.5L288.7 65.6L289.6 65.2L290.1 64.7L290.6 63.9L291.6 62.9L293.4 61.2L294.2 60.8L295.1 60.6L296.2 61.6L297.6 61.6L298.4 61.1L298.9 60.9L299.4 61.7L300.2 61.3L300.8 60.7L301.8 60.6L302.4 60.2L303.1 59.3L304 58.6L304.9 58.2L306 56.8L306.4 56.1L307.5 54.8L308.1 54.5L308.6 54L308.8 53.4L308.5 52.8L307.2 51.8L306.5 49.6L305.2 48.8L303.7 48.3L301 47.1L299.7 47L298.2 45.8L295.8 45.3L295.5 44.3L295 43.5L294 42.9L293.7 42L292.5 40.8L291.3 40L288.4 38.7L286.7 38.2L284.9 37.3L283.7 36.5L283.5 36.5L282.4 36.1L277.5 36.2L276 36.4L273.6 37.4L272.6 37.2L271.4 37.3L271 38.1L271.1 39L271.6 39.8L273.1 41.3L274.1 42L274.6 42.6L274.6 44.1L273.8 46.1L273 46.6L270.4 47.9L268.6 48.4L266.9 48.7L264.5 48.4L263.4 47.9L262.7 47L260.8 45.6L259.3 44.8L258.7 44.2L256.5 42.9L256 42.4L255.1 42L252.8 42.3L252.3 42.8L250.6 42.8L249.8 43.7L248.3 46L247.6 46.8L246.8 48L246.4 49L245.3 50L243.8 52.4L243.5 53L240.9 53.8L240.1 54.3L238.8 54.3L237.9 54.5L237.3 55.3L236.5 55.4L232.1 54.7L231.5 54.9L230.9 55.7L230.2 56L229.5 55.8L229.3 54.5L228.7 53.5L227.4 54.1L226.7 55L226.3 55.3L225.3 55L224.9 54.6L224.9 54.2L225.7 53.1L225.8 52.4L224.7 51.5L223.2 50.4L223.1 49.7L222.6 49.3L221.3 48.9L220.3 49.2L219.7 50.4L219 50.7L217.6 50.5L217.3 50L216.5 49L216.2 48.1L215.5 47.2L215 47L212.4 46.8L212 46.5L212 45.3L212.6 44.4L213 43.3L213.1 41.3L213.3 40.2L213 38.9L212.1 39L210.9 40.3L210.2 40.5L209.1 39.8L208.2 38.4L207.3 37.5L206.3 35.7L205.8 34.3L205.5 30.8L203.9 32.2L202.8 33.7L200.1 36.9L198.4 38.3L195.8 40.6L190.6 47.1L188.6 49.3L183.8 53.7L182.2 55.6L179.6 57.7L176.5 60.9L153.5 65.7L147.3 76.5L147.2 84.5L145.7 95.1L152 109.7L152.1 116.1L152.5 123.9L146.8 131L146.6 132.9L146.6 136.6L146.5 139.5L146 141.5L144.8 144.6L143.6 154.3L145.4 154.9L147 155.7L152 158.3L154.3 159.9L156.2 160.8L158.2 161.1L160.1 160.8L171.9 164.6L180.3 167.9L208.2 167.4ZM306.6 263L311.1 259.1L310.2 258.2L309.5 257.3L309.2 256.6L309.1 253.3L309.8 252.4L310.2 251.8L310.4 250.3L310.4 249.1L311.2 248.1L313.4 247.8L313.6 247.3L314.1 243.4L314.8 242.6L315 241.9L314.8 241L314.4 240.3L313.3 239.6L313.2 238.7L313.4 235.5L314.2 234.8L315.2 233.9L315.8 232.8L316.2 231.1L316.5 230.7L317.3 230.1L317.1 227.4L315.5 226.6L315.1 225.7L314.4 225.2L313.8 224.4L313.1 223.8L311.9 223.5L309.5 223.2L308.7 222.8L308.7 220.3L309.1 219.1L309.8 218.3L310.4 216.4L311.4 214.1L312.5 212.6L314.3 212.5L315.2 212.1L315.6 210.9L316.1 209.9L316.8 209.2L318.3 208.4L318.9 207.5L319 203.9L318.3 203.4L317.9 202.7L318 201.7L318.3 201.1L318.8 200.5L319 200L319.6 199.2L319.5 198.1L319.2 197.1L318.9 194.9L319.8 194.2L320.3 193.6L320.5 192.9L320.3 192.2L320 191.8L319.8 191L319.7 189.8L319.8 188.6L320.1 188.1L321.6 187.8L322.3 187.9L323.5 188.7L325.4 191L326.7 192.1L327.9 192.3L328.5 191.3L328.8 190.3L329.4 187L330.1 186.4L331.4 185.7L331.5 181.9L331.7 179.6L332.4 178.6L333.2 178L335.3 175.6L336.3 172.2L339.2 171.4L340.9 171.4L341.5 171.1L341.6 169.6L341.9 168.1L342.6 166.9L342.8 165.6L342.5 164.1L342.5 162.8L342.1 161L341 159.6L339.7 158.4L337.6 157.2L335.9 156.9L333.8 156.9L329.4 156.4L325.3 156.3L323.1 155.9L321.8 155.2L320.9 154.6L319.8 153.4L318.9 152.9L318.8 152.8L318 154.3L317.3 158.2L316.8 159.8L313 167.4L309.7 175L307.2 179L306.2 179.3L305 178.7L304 177.6L302 176L300.9 175.4L298.3 173.1L295.4 170.7L294 170.1L288.8 168.9L287.6 168.3L286.4 167L285.7 166L284.8 164.6L282.2 161.8L280.6 159.7L279.3 158.7L277.8 158L272.1 156.2L270.1 155.2L268.9 154.6L266.6 153.6L262.7 152.5L260.5 152.1L259.1 151.6L258 150.9L257.2 148.7L256.5 147.5L254.6 143.5L253.4 139.9L252.7 138.5L251.9 137.3L251.2 133.3L251.6 132.8L252.6 132.2L255.4 131.5L257.3 130.9L258.3 130.4L259 129.9L258.9 129.2L258.4 128.4L257.9 127.9L256.9 127.4L256 126.7L255.7 126L255.7 125.2L255.9 124.4L257.3 121L257.5 118.8L257.4 117.5L257.1 116.6L256.4 115.8L256.3 116.2L256.1 116.9L255.2 117.8L253.7 118.6L251 119.7L247.9 121.5L244.4 122.3L239 122.3L233 127.4L231.6 128.4L230.5 129.4L229.2 130.9L228.2 132.4L228.2 137.1L228.7 138.6L228.9 139.7L228.9 141.2L229.3 142.3L234.1 148.4L237.7 153.8L238.9 156.2L208.1 156.9L208.2 167.4L209.3 191.1L226.8 202.9L235 193.9L234.9 212.2L239 217.4L241.6 219L244.7 221.2L245.3 223.2L245.3 225.3L248.9 226.5L248.9 228.8L256.6 236.7L267 239.8L269.7 240.1L272.8 240.1L275.1 240.2L276.8 241.3L278.3 242.7L293.7 243.2L295.1 244.3L296.5 245.9L297.1 247.8L297.1 250.3L298.3 251.4L301.5 253.8L304.2 258.2L306.6 263ZM323.1 282.3L323.7 283.3L323.8 283.7L324.3 283.4L325.2 283L326.6 283.2L327.3 283.9L327.1 285L327.2 286.1L327.8 286.6L328.7 286.9L329.8 286.7L330.5 286.3L331.9 285.9L332.8 284.7L335.1 282.3L337.1 280.5L337.8 278.9L338.4 277.3L339.3 274.5L340.4 272.6L341.2 272L344.6 271L346.1 270.8L347.2 270.1L348.4 269.8L351.6 271L355.4 272.6L357.9 274L359.8 275.3L360.7 276.1L361.9 276.6L364 276.7L368.2 276.8L370.5 277.4L371.3 277.9L372.7 277.9L374.3 278.7L377.2 280.5L378.3 280.7L379.4 280.3L380.5 279.5L382.5 277.6L384.6 274.7L385.1 273.7L386.7 269.3L387.4 268.4L390 268.1L391.4 267.1L391.9 265.9L392.3 265.1L393.7 261.8L394.1 261.4L397.9 259.6L398.8 258.7L399.8 256.8L400.6 256.2L400.7 256.3L399.8 254.7L398.6 254.3L396.7 256.2L395.6 256.6L393.7 256.4L394.1 255.2L395.2 253.9L396.4 253L397.5 252.4L398.6 251.2L398.2 250.2L396.8 249.6L395.5 248.6L395.5 247.8L395.2 246.8L392 246.8L389.7 247.4L388.9 248.4L387.8 249.2L386.5 248.2L387.7 247.2L387.6 246.7L386.8 246L385 244.8L384.1 243.8L382.9 243L382.1 241.9L381.4 240.6L381.3 239.7L380.6 238.3L379.4 237.4L378.5 236.5L377.1 233.2L375.2 230.4L374.2 228L374.1 226.8L373 226.5L371.8 226.8L371 227.5L369.7 227.3L368.4 224.9L369.5 223.7L370.6 223.3L371.2 222.8L371.6 221.9L372.2 221.1L372.5 219.1L373.8 217L374.4 216.6L375.8 215.4L377.1 215.3L377.5 214.8L377.3 213L376.8 212.6L376.3 211.8L376.2 211L376.4 210.6L376.9 210.1L376.9 209.3L377.1 208.3L378 207.6L378.1 206.5L378.1 205.9L377.9 204.8L377.5 204L376.2 202.7L376.1 202.5L374.7 202.1L373.9 202L372.2 201.5L371.5 200.5L371.7 198.6L371.5 197.5L370.6 196.4L370.1 195.4L370.1 194.6L370.9 194L373 193.7L374 193.3L374.4 192.7L374.5 191.6L374.5 187.8L374.9 186.8L375.3 185.9L376.1 186.1L376.6 187.6L377.2 188.3L378.4 188.8L379.5 189L383.9 188.9L385.6 189.9L385.9 189.3L385.7 184.9L385.5 184.1L384.9 183.3L384.8 182.1L384.6 181.6L383.5 179.6L382.7 179.3L382 178.6L382 177.8L382.3 177L383.1 175.8L383.5 175.4L383.9 174.9L384 172.1L384.7 171.6L386.6 171.3L387.7 170.8L388.4 170.1L388.7 169.5L388.7 168.6L388.7 166.6L388.7 164.2L388.5 162.7L387.5 160.5L387.5 153L387.1 152L386.2 151.8L385.5 152.3L384.9 152.8L384 152.9L383.5 154.7L382.8 156.3L381.1 157.3L380.3 158.1L380 159.1L378.8 160.2L378.7 161.3L379.3 162.4L379.9 162.8L380 163.5L379.1 164.3L379 165.7L378.4 166.1L377.3 166.6L376.3 167.7L375.3 168.7L375.1 170.8L374.9 171.5L373 173.4L372.3 174.3L371.8 175.4L371.3 178.6L371.3 179.9L370.1 181.1L368.8 182.2L367.5 182.3L366 182.3L365 182.6L362.6 185.1L361.4 186.3L360.5 186.1L359.6 184.6L359.7 183.4L359.5 181.2L359.2 180.6L358.8 178.6L358.2 177.7L357.6 177.3L357.2 176.7L357.3 175.6L356.9 174.9L356.6 173.9L356.6 173L356.2 172.3L355.2 171.6L354.3 171.6L353.7 172.3L352.4 172.7L351.9 173L351.1 173.4L350.5 172.7L350.3 171.9L349.4 170.3L348.7 169.7L347.8 169.4L346 171L345.3 171.5L343.9 171.8L342.3 171.5L341.5 171.1L340.9 171.4L339.2 171.4L336.3 172.2L335.3 175.6L333.2 178L332.4 178.6L331.7 179.6L331.5 181.9L331.4 185.7L330.1 186.4L329.4 187L328.8 190.3L328.5 191.3L327.9 192.3L326.7 192.1L325.4 191L323.5 188.7L322.3 187.9L321.6 187.8L320.1 188.1L319.8 188.6L319.7 189.8L319.8 191L320 191.8L320.3 192.2L320.5 192.9L320.3 193.6L319.8 194.2L318.9 194.9L319.2 197.1L319.5 198.1L319.6 199.2L319 200L318.8 200.5L318.3 201.1L318 201.7L317.9 202.7L318.3 203.4L319 203.9L318.9 207.5L318.3 208.4L316.8 209.2L316.1 209.9L315.6 210.9L315.2 212.1L314.3 212.5L312.5 212.6L311.4 214.1L310.4 216.4L309.8 218.3L309.1 219.1L308.7 220.3L308.7 222.8L309.5 223.2L311.9 223.5L313.1 223.8L313.8 224.4L314.4 225.2L315.1 225.7L315.5 226.6L317.1 227.4L317.3 230.1L316.5 230.7L316.2 231.1L315.8 232.8L315.2 233.9L314.2 234.8L313.4 235.5L313.2 238.7L313.3 239.6L314.4 240.3L314.8 241L315 241.9L314.8 242.6L314.1 243.4L313.6 247.3L313.4 247.8L311.2 248.1L310.4 249.1L310.4 250.3L310.2 251.8L309.8 252.4L309.1 253.3L309.2 256.6L309.5 257.3L310.2 258.2L311.1 259.1L311.1 259L322.3 259.2L324.3 261.4L324.7 266L324.6 269.6L324.7 270.3L324.3 271L323.7 271.7L322.9 272.2L320.7 272.8L318.3 273L318.5 273L319 274.2L319 275.2L319.2 276.3L319.8 277L321.9 278.3L322.5 279.3L323 281.5L323.1 282.3Z";
function geoMap(apps) {
  const PROVS = [
    { k: "Dohuk", al: ["duhok", "dohuk", "dehok"], x: 252, y: 35 },
    { k: "Erbil", al: ["erbil", "hewler", "hewl", "arbil"], x: 303, y: 76 },
    { k: "Sulaymaniyah", al: ["sulaymaniyah", "sulaimani", "silemani", "slimani"], x: 368, y: 126 },
    { k: "Kirkuk", al: ["kirkuk", "kerkuk"], x: 294, y: 142 },
  ];
  const counts = {}; let other = 0;
  for (const a of apps) {
    const city = String(a.application?.personal?.city || a.location || "").toLowerCase();
    const hit = PROVS.find(c => c.al.some(s => city.includes(s)));
    if (hit) counts[hit.k] = (counts[hit.k] || 0) + 1; else other++;
  }
  const max = Math.max(1, ...Object.values(counts));
  const heat = v => !v ? "#dfe9df" : v / max < .34 ? "#86efac" : v / max < .67 ? "#fbbf24" : "#f97316";
  const kri = PROVS.map(p => `<path d="${KRI_PATHS[p.k === "Sulaymaniyah" ? "Al-Sulaimaniyah" : p.k]}" fill="${heat(counts[p.k] || 0)}" stroke="#166e4a" stroke-width="1.5" stroke-linejoin="round"><title>${p.k}: ${counts[p.k] || 0} applicant(s)</title></path>`).join("");
  const labels = PROVS.map(p => `<text x="${p.x}" y="${p.y}" text-anchor="middle" class="geo-lbl">${p.k}${counts[p.k] ? " (" + counts[p.k] + ")" : ""}</text>`).join("");
  return `<div class="geo-wrap">
    <svg viewBox="187 0 249 209" class="geo-map" role="img" aria-label="Map of Iraq highlighting the Kurdistan Region">
      <path d="${KRI_CTX}" fill="#f4f6f4" stroke="#ccd6cc" stroke-width="1"/>
      ${kri}${labels}
      <text x="312" y="12" text-anchor="middle" class="geo-title">Kurdistan Region of Iraq</text>
    </svg>
    <div class="geo-side">
      <div class="geo-row"><span class="geo-dot" style="background:#f97316"></span> Most applicants</div>
      <div class="geo-row"><span class="geo-dot" style="background:#fbbf24"></span> Medium</div>
      <div class="geo-row"><span class="geo-dot" style="background:#86efac"></span> Few</div>
      <div class="geo-row"><span class="geo-dot" style="background:#dfe9df"></span> Kurdistan · none</div>
      <div class="geo-row"><span class="geo-dot" style="background:#f4f6f4;border:1px solid #ccd6cc"></span> Rest of Iraq</div>
      <div class="geo-tot"><b>${apps.length}</b> applicant(s) in view</div>
      <div class="geo-tot"><b>${other}</b> other / unspecified cities</div>
    </div>
  </div>`;
}
function viewDashboard(el) {
  const settings = amsGetSettings();
  const inactDays = settings.inactiveDays;
  const from = P.get("from") || "", to = P.get("to") || "";
  const everything = amsGetApplicants().filter(a => inApplicationRange(a, from, to));
  const drafts = everything.filter(isDraft);
  const apps = everything.filter(a => !isDraft(a)); // dashboard counts submitted applications only
  const total = apps.length;
  const live = (a) => !amsIsTerminal(a);
  const active = apps.filter(a => a.status === "Active" && live(a)).length;
  const underEval = apps.filter(a => live(a) && amsWorkflow(a) === "A" && a.stage !== "Submission Form").length;
  const inDev = apps.filter(a => live(a) && amsWorkflow(a) === "B").length;
  const stale = apps.filter(a => live(a) && amsDaysSince(a.lastActivity) > inactDays);
  const inactiveX = stale.length;
  const closing = apps.filter(a => live(a) && a.closureDue && daysUntil(a.closureDue) >= 0 && daysUntil(a.closureDue) <= 90).length;
  const support = apps.reduce((s, a) => s + (a.supportApproved || 0), 0);
  const spent = apps.reduce((s, a) => s + (a.spent || 0), 0);

  const phase = P.get("phase") === "B" ? "B" : "A";
  const evalView = phase === "A";
  const percentage = P.get("unit") === "percent";
  const dashboardLink = changes => {
    const params = new URLSearchParams({ v: "dashboard", phase, unit: percentage ? "percent" : "count", from, to, ...changes });
    return "?" + escA(params.toString());
  };
  const group = apps.filter(a => amsWorkflow(a) === phase);
  const stages = evalView ? WF_A_STAGES : WF_B_STAGES;
  const values = stages.map(s => group.filter(a => a.stage === s).length);
  const ceiling = Math.max(1, ...values);
  const metric = (value, label, icon, color, bg, note) => statCard(color, bg, IC[icon], value, label, note);
  const metrics = evalView ? [
    metric(total, "Applications received", "doc", "#1765ab", "#e3f1ff", "Submitted in selected cohort"),
    metric(underEval, "Under Evaluation", "eval", "#9c6317", "#fff1d5", "Screening through decision"),
    metric(group.filter(a => a.stage === "Final Decision" && live(a) && !APPROVED_OUTCOMES.includes(a.outcome)).length, "Pending decisions", "clock", "#a64443", "#ffe8e6", "At the final decision stage"),
    metric(apps.filter(a => amsWorkflow(a) === "B" || APPROVED_OUTCOMES.includes(a.outcome)).length, "Approved for support", "shield", "#117452", "#ddf6e9", "Includes conditional approvals"),
  ] : [
    metric(group.length, "Supported projects", "box", "#1765ab", "#e3f1ff", "Entered Workflow B"),
    metric(inDev, "Open projects", "gear", "#117452", "#ddf6e9", "Not yet closed or completed"),
    metric(group.filter(a => a.state === "Awaiting Applicant" && live(a)).length, "Awaiting applicant", "clock", "#9c6317", "#fff1d5", "Applicant action required"),
    metric(group.filter(a => ["Successfully Completed", "Partially Completed"].includes(a.outcome)).length, "Completed projects", "shield", "#117452", "#ddf6e9", "Full or partial completion"),
  ];
  const pipeline = (key, name, steps) => {
    const cases = apps.filter(a => amsWorkflow(a) === key);
    return `<section class="pipeline-row wf-${key.toLowerCase()}" aria-labelledby="flow-${key}">
    <header><span class="flow-icon" aria-hidden="true">${key === "A" ? IC.doc : IC.box}</span>
      <div><small>Workflow ${key}</small><h3 id="flow-${key}">${escA(name)}</h3></div>
      <span class="flow-total">${cases.length} ${cases.length === 1 ? "case" : "cases"}</span></header>
    <ol>${steps.map((s,i) => {
      const count = cases.filter(a => a.stage === s).length;
      const label = `<span class="flow-node">${key}${i+1}${count ? `<i class="flow-badge">${count}</i>` : ""}</span><strong>${escA(s)}</strong><small>${count} ${count === 1 ? "case" : "cases"}</small>`;
      const query = new URLSearchParams({ v: "applicants", stage: s, from, to });
      return `<li class="${count ? "occupied" : ""}">${can("view_applicants") ? `<a href="?${escA(query.toString())}">${label}</a>` : `<span>${label}</span>`}</li>`;
    }).join("")}</ol></section>`;
  };
  const statusMap = {};
  apps.forEach(a => {
    const k = a.outcome === "Rejected" || a.outcome === "Out of Scope" ? "Rejected" :
      a.status === "Inactive" ? "On Hold" :
      amsWorkflow(a) === "A" && a.stage !== "Submission Form" ? "Under Evaluation" :
      amsWorkflow(a) === "B" ? "In Development" : "Active";
    statusMap[k] = (statusMap[k] || 0) + 1;
  });
  const statusSegs = [["Active", "#22c55e"], ["Under Evaluation", "#f59e0b"], ["In Development", "#14b8a6"], ["On Hold", "#3b82f6"], ["Rejected", "#ef4444"]]
    .filter(([k]) => statusMap[k]).map(([k, c]) => ({ label: k, value: statusMap[k], color: c }));
  const sectorMap = {};
  apps.forEach(a => sectorMap[a.sector || "Other"] = (sectorMap[a.sector || "Other"] || 0) + 1);
  const secColors = ["#22c55e", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899", "#64748b", "#14b8a6"];
  const sectorSegs = Object.entries(sectorMap).map(([k, v], i) => ({ label: k, value: v, color: secColors[i % secColors.length] }));

  const feed = apps.flatMap(a => (a.activities || []).map(x => ({ ...x, appName: a.name })))
    .sort((x, y) => new Date(y.date) - new Date(x.date)).slice(0, 6);

  const selectedIds = new Set(everything.map(a => a.id));
  const scopedTasks = allTasks().filter(t => selectedIds.has(t.appId) || t.internal);
  const openTasks = scopedTasks.filter(t => t.status !== "Completed")
    .sort((x, y) => new Date(x.due) - new Date(y.due));
  const overdueTasks = openTasks.filter(t => daysUntil(t.due) < 0);
  const weekTasks = openTasks.filter(t => { const d = daysUntil(t.due); return d >= 0 && d <= 7; });
  const doneTasks = scopedTasks.filter(t => t.status === "Completed").slice(0, 5);

  const alerts = [];
  stale.forEach(a =>
    alerts.push({ sev: "high", text: `${escA(a.name)} inactive for ${amsDaysSince(a.lastActivity)} days`, act: "Action required" }));
  const reportsDue = apps.flatMap(a => (a.milestones || []).filter(m => m.status === "Report submitted"));
  if (reportsDue.length) alerts.push({ sev: "med", text: `${reportsDue.length} milestone report(s) waiting for review`, act: "Review" });
  apps.forEach(a => (a.milestones || []).filter(m => m.status !== "Approved" && daysUntil(m.due) < 0)
    .forEach(m => alerts.push({ sev: "high", text: `Milestone overdue – ${escA(a.name)}: ${escA(m.title)}`, act: "Overdue" })));
  if (settings.deadline) {
    const d = daysUntil(settings.deadline + "T23:59:59");
    alerts.push({ sev: d < 0 ? "med" : d <= 14 ? "high" : "med",
      text: d < 0 ? `Call "${settings.callName}" closed on ${amsFmtDate(settings.deadline)}` : `Call "${settings.callName}" closes in ${d} day(s)`,
      act: d < 0 ? "Closed" : "Deadline" });
  }
  if (closing) alerts.push({ sev: "med", text: `${closing} application(s) approaching 90-day closure`, act: "Review needed" });
  const pendingPRs = apps.flatMap(a => (a.procurement || []).filter(p => p.status === "Pending"));
  if (pendingPRs.length) alerts.push({ sev: "med", text: `${pendingPRs.length} PRs pending approval`, act: "Follow up" });
  apps.forEach(a => (a.evaluations || []).filter(e => e.status === "Overdue")
    .forEach(e => alerts.push({ sev: "high", text: `Expert evaluation overdue – ${escA(a.name)}`, act: "Overdue" })));

  el.innerHTML = `
    <div class="page-head-row">
      <div><div class="page-title">Management Dashboard</div>
      <div class="page-sub">Review applications, project delivery and the work that needs your attention.</div></div>
    </div>
    <div class="portfolio-flow" aria-label="Application pipeline">
      ${pipeline("A", WF_A_NAME, WF_A_STAGES)}
      <div class="flow-handoff"><span aria-hidden="true">&darr;</span> Approved or conditionally approved for support</div>
      ${pipeline("B", WF_B_NAME, WF_B_STAGES)}
    </div>
    <div class="insight-switch" aria-label="Performance view">
      ${[["A", "Evaluation", "Application review and decision", IC.doc], ["B", "Project Support", "Development, support and results", IC.box]].map(([key, title, sub, icon]) =>
        `<a href="${dashboardLink({phase:key})}" aria-current="${phase === key ? "page" : "false"}">${icon}<span><b>${title}</b><small>${sub}</small></span></a>`).join("")}
    </div>
    <div class="page-head-row insight-head"><div><div class="insight-kicker">Workflow ${phase} / Performance</div>
      <h2>${evalView ? "Evaluation" : "Project Support"} Analytics</h2><div class="sub2">Cohort selected by application date.</div></div>
      <form id="dashboardRange" class="filter-bar">
        <label>From <input type="date" name="from" value="${escA(from)}"></label>
        <label>To <input type="date" name="to" value="${escA(to)}"></label>
        <button class="abtn sm" type="submit">Apply</button>
        <a class="abtn ghost sm" href="${dashboardLink({from:"",to:""})}">All dates</a>
      </form>
    </div>

    <div class="insight-metrics">${metrics.join("")}</div>
    <div class="insight-grid"><section class="ams-card"><div class="insight-chart-head"><h3>${evalView ? "Applications by Evaluation Stage" : "Projects by Support Stage"}</h3>
      <div class="insight-units">${["count","percent"].map(u => `<a aria-current="${(u === "percent") === percentage ? "page" : "false"}" href="${dashboardLink({unit:u})}">${u === "count" ? "Count" : "Percentage"}</a>`).join("")}</div></div>
      <div class="insight-chart">${stages.map((s,i) => {
        const pct = group.length ? Math.round(values[i] / group.length * 100) : 0;
        return `<div><div class="insight-plot"><i style="height:${percentage ? pct : values[i]/ceiling*100}%;--bar:${["#144b68","#0a816e","#37a794","#83cbbd","#aedfd6"][i]}"><b>${percentage ? pct+"%" : values[i]}</b></i></div><span>${escA(s)}</span></div>`;
      }).join("")}</div></section>
      <aside class="ams-card insight-note"><div class="insight-kicker">Reporting guide</div><h3>Separate performance reporting</h3>
        <p>Selection and delivery answer different questions. Each chart counts a case once, at its current stage.</p>
        <div><b>Evaluation performance</b><p>Where are applications in the review and decision process?</p></div>
        <div><b>Project-support performance</b><p>How far have supported projects progressed toward launch?</p></div></aside></div>
    <div class="insight-kicker">Across both workflows</div><div class="stat-grid cols5">
      ${statCard("#15803d", "#d1fae5", IC.home, active, "Active Projects")}
      ${statCard("#2563eb", "#dbeafe", IC.doc, drafts.length, "Drafts in progress")}
      ${statCard("#dc2626", "#fee2e2", IC.alertc, inactiveX, `Inactive &gt; ${inactDays} days`)}
      ${statCard("#7c3aed", "#ede9fe", IC.shield, closing, "Approaching Closure", "≤ 90 days")}
      ${statCard("#0f766e", "#ccfbf1", IC.money, amsMoney(support), "Total Support Committed", amsMoney(spent) + " spent")}
    </div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Application Status</h3>${donut(statusSegs.length ? statusSegs : [{ label: "None", value: 1, color: "#e2e8f0" }], total, "Total")}</div>
      <div class="ams-card"><h3>Sector Distribution</h3>${donut(sectorSegs.length ? sectorSegs : [{ label: "None", value: 1, color: "#e2e8f0" }], total, "Total")}</div>
    </div>

    <div class="ams-card"><h3>Applications by Geography — Kurdistan</h3>${geoMap(apps)}</div>

    <div class="ams-card"><h3>Action Required <a href="?v=tasks">View All Tasks</a></h3>
      <div class="ar-cols">
        <div class="ar-col overdue"><h4>Overdue <span>${overdueTasks.length}</span></h4>
          ${overdueTasks.slice(0, 4).map(t => `<div class="ar-item"><b>${escA(t.desc || t.task)}</b>
            <small>${escA(t.appName)} · ${escA(t.assignedTo)} · due ${amsFmtDate(t.due)}</small></div>`).join("")
            || '<div class="empty-state" style="padding:6px">None.</div>'}</div>
        <div class="ar-col week"><h4>Due This Week <span>${weekTasks.length}</span></h4>
          ${weekTasks.slice(0, 4).map(t => `<div class="ar-item"><b>${escA(t.desc || t.task)}</b>
            <small>${escA(t.appName)} · ${escA(t.assignedTo)} · ${amsFmtDate(t.due)}</small></div>`).join("")
            || '<div class="empty-state" style="padding:6px">None.</div>'}</div>
        <div class="ar-col done"><h4>Completed <span>${scopedTasks.filter(t => t.status === "Completed").length}</span></h4>
          ${doneTasks.map(t => `<div class="ar-item"><b style="text-decoration:line-through;color:#94a3b8">${escA(t.desc || t.task)}</b>
            <small>${escA(t.appName)} · ${escA(t.assignedTo)}</small></div>`).join("")
            || '<div class="empty-state" style="padding:6px">None yet.</div>'}</div>
      </div>
    </div>

    <div class="grid-3col">
      <div class="ams-card"><h3>Recent Activities</h3><div class="feed">
        ${feed.map(feedItem).join("") || '<div class="empty-state">No activity yet.</div>'}</div></div>
      <div class="ams-card"><h3>Upcoming Tasks <a href="?v=tasks">View All</a></h3>
        ${openTasks.slice(0, 6).map(t => `<div class="tk"><span class="box"></span>
          <span class="tt">${escA(t.desc || t.task)}</span>
          <span class="dt ${daysUntil(t.due) < 0 ? "over" : ""}">${amsFmtDate(t.due)}</span>
          ${chipPriority(t.priority)}</div>`).join("")
          || '<div class="empty-state">No open tasks.</div>'}</div>
      <div class="ams-card"><h3>Alerts <a href="?v=applicants">View Applicants</a></h3>
        ${alerts.map(a => `<div class="alert-li"><div class="tri" style="background:${a.sev === "high" ? "#fee2e2" : "#fef3c7"};color:${a.sev === "high" ? "#dc2626" : "#b45309"}">▲</div>
          <span>${escA(a.text)}</span><span class="act ${a.sev === "high" ? "sev-high" : "sev-med"}">${escA(a.act)}</span></div>`).join("")
          || '<div class="empty-state">No alerts.</div>'}</div>
    </div>`;
  $ams("#dashboardRange", el).addEventListener("submit", e => {
    e.preventDefault();
    const form = e.currentTarget;
    const start = form.elements.from.value, end = form.elements.to.value;
    if (start && end && start > end) { alert("From date cannot be after To date."); return; }
    const params = new URLSearchParams({ v: "dashboard", phase, unit: percentage ? "percent" : "count" });
    if (start) params.set("from", start);
    if (end) params.set("to", end);
    go("?" + params.toString());
  });
}

/* submission state of a portal applicant, shown under their name */
function portalFlag(a) {
  if (!a.portal) return "";
  const p = a.portalData || {};
  if (p.withdrawn) return ' · <span style="color:#64748b">Withdrawn by applicant</span>';
  if (!p.submitted && p.revisionNote) return ' · <span style="color:#7c3aed">Revision requested — awaiting resubmission</span>';
  if (!p.submitted) return ' · <span style="color:#b45309">Draft — not yet submitted</span>';
  return p.resubmittedAt ? ' · <span style="color:#15803d">Resubmitted</span>' : "";
}
const isDraft = (a) => a.portal && !a.portalData?.submitted && !a.portalData?.revisionNote && !a.portalData?.withdrawn;
function inApplicationRange(a, from, to) {
  if (!from && !to) return true;
  const date = new Date(a.appliedDate);
  if (!Number.isFinite(date.getTime())) return false;
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return (!from || day >= from) && (!to || day <= to);
}

/* ============ VIEW: APPLICANTS LIST ============ */
function viewApplicants(el) {
  const q = (P.get("q") || "").toLowerCase();
  const fStage = P.get("stage") || "";
  const fSector = P.get("sector") || "";
  const fStatus = P.get("status") || "";
  const fAssign = P.get("assignee") || "";
  const fSupport = P.get("support") || "";
  const fScope = P.get("scope") || "";
  const fFrom = P.get("from") || "";
  const fTo = P.get("to") || "";

  const all = amsGetApplicants();
  const sectors = [...new Set(all.map(a => a.sector).filter(Boolean))];
  const assignees = [...new Set(all.map(a => a.assignedToName).filter(Boolean))];

  const apps = all.filter(a => {
    if (q && !fuzzyMatch(q, [a.name, a.applicantName, a.applicantEmail, a.sector, a.location, a.stage, a.tagline].join(" "))) return false;
    if (fStage && a.stage !== fStage) return false;
    if (fSector && a.sector !== fSector) return false;
    if (fStatus && a.status !== fStatus && a.outcome !== fStatus) return false;
    if (fAssign && a.assignedToName !== fAssign) return false;
    if (fSupport && !(a.supportRequested || []).includes(fSupport)) return false;
    if (fScope === "in" && !a.inScope) return false;
    if (fScope === "out" && a.inScope) return false;
    if (!inApplicationRange(a, fFrom, fTo)) return false;
    return true;
  });

  const filterVal = (name, val) => {
    const p = new URLSearchParams(location.search);
    val ? p.set(name, val) : p.delete(name);
    nav("?" + p.toString());
  };

  el.innerHTML = `
    <div class="crumbs"><a href="?v=dashboard">Dashboard</a><span class="sep">›</span><b>Applicants</b></div>
    <div class="page-head-row">
      <div><div class="page-title">Applicants</div>
      <div class="page-sub">${apps.length} of ${all.length} application(s)</div></div>
      <button class="abtn ghost sm" id="exportCsv">${IC.report} Export CSV</button>
    </div>

    <div class="ams-card">
      <div class="filter-bar">
        <div class="fb"><label>Search</label><input type="text" id="fq" value="${escA(P.get("q") || "")}" placeholder="Applicant, project…"></div>
        <div class="fb"><label>Stage</label><select id="fstage"><option value="">All</option>
          <optgroup label="Workflow A — Application Evaluation">${WF_A_STAGES.map(s => `<option ${s === fStage ? "selected" : ""}>${s}</option>`).join("")}</optgroup>
          <optgroup label="Workflow B — Development &amp; Support">${WF_B_STAGES.map(s => `<option ${s === fStage ? "selected" : ""}>${s}</option>`).join("")}</optgroup></select></div>
        <div class="fb"><label>Category</label><select id="fsector"><option value="">All</option>
          ${sectors.map(s => `<option ${s === fSector ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></div>
        <div class="fb"><label>Status / Outcome</label><select id="fstatus"><option value="">All</option>
          ${["Active", "Inactive", ...OUTCOMES].map(s => `<option ${s === fStatus ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div class="fb"><label>Assigned</label><select id="fassign"><option value="">All</option>
          ${assignees.map(s => `<option ${s === fAssign ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></div>
        <div class="fb"><label>Support requested</label><select id="fsupport"><option value="">All</option>
          ${SUPPORT_TYPES.map(s => `<option ${s === fSupport ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div class="fb"><label>Scope</label><select id="fscope"><option value="">All</option>
          <option value="in" ${fScope === "in" ? "selected" : ""}>In scope</option>
          <option value="out" ${fScope === "out" ? "selected" : ""}>Out of scope</option></select></div>
        <div class="fb"><label>From</label><input type="date" id="ffrom" value="${escA(fFrom)}"></div>
        <div class="fb"><label>To</label><input type="date" id="fto" value="${escA(fTo)}"></div>
      </div>

      <table class="tbl"><thead><tr>
        <th>Applicant / Project</th><th>Scope</th><th>Category</th><th>Stage</th><th>Status</th>
        <th>Assigned</th><th>Applied</th><th>Progress</th><th>Next step</th><th></th>
      </tr></thead><tbody>
      ${apps.map(a => {
        const nextTask = (a.tasks || []).filter(t => t.status !== "Completed").sort((x, y) => new Date(x.due) - new Date(y.due))[0];
        return `<tr class="clickable" data-go="?v=applicant&id=${encodeURIComponent(a.id)}">
        <td class="c-name"><b>${escA(a.name)}</b><div class="sub2">${blindReview() ? "" : escA(a.applicantName || "")}${portalFlag(a)}</div></td>
        <td><span class="scope-badge ${a.inScope ? "scope-in" : "scope-out"}">${a.inScope ? "In scope" : "Out of scope"}</span></td>
        <td>${escA(a.sector || "—")}</td>
        <td><span class="chip chip-stage" style="border-left:3px solid ${STAGE_COLORS[a.stage] || "#94a3b8"}">${amsWorkflow(a)} · ${escA(a.stage)}</span></td>
        <td>${a.outcome ? `<span class="chip" style="background:${OUTCOME_COLORS[a.outcome]}22;color:${OUTCOME_COLORS[a.outcome]}">${a.outcome}</span>` : chipStatus(a.status)}</td>
        <td>${escA(a.assignedToName || "—")}</td>
        <td>${amsFmtDate(a.appliedDate)}</td>
        <td><div class="pbar" style="width:70px"><i style="width:${a.progress}%;background:#22c55e"></i></div><span class="sub2">${a.progress}%</span></td>
        <td>${nextTask ? `<span class="sub2">${escA(nextTask.task)}<br>${amsFmtDate(nextTask.due)}</span>` : '<span class="sub2">—</span>'}</td>
        <td class="act-dots">${IC.dots}</td>
      </tr>`; }).join("") || '<tr><td colspan="10"><div class="empty-state">No applicants found.</div></td></tr>'}
      </tbody></table>
    </div>`;

  $ams("#fq", el).addEventListener("keydown", (e) => { if (e.key === "Enter") filterVal("q", e.target.value.trim()); });
  $ams("#fstage", el).addEventListener("change", (e) => filterVal("stage", e.target.value));
  $ams("#fsector", el).addEventListener("change", (e) => filterVal("sector", e.target.value));
  $ams("#fstatus", el).addEventListener("change", (e) => filterVal("status", e.target.value));
  $ams("#fassign", el).addEventListener("change", (e) => filterVal("assignee", e.target.value));
  $ams("#fsupport", el).addEventListener("change", (e) => filterVal("support", e.target.value));
  $ams("#fscope", el).addEventListener("change", (e) => filterVal("scope", e.target.value));
  $ams("#ffrom", el).addEventListener("change", (e) => filterVal("from", e.target.value));
  $ams("#fto", el).addEventListener("change", (e) => filterVal("to", e.target.value));

  $ams("#exportCsv", el).addEventListener("click", () => {
    downloadCsv("kii-applicants.csv", [
      ["Applicant", "Project", "Sector", "Scope", "Stage", "Status", "Outcome", "Assigned To", "Applied", "Progress %", "Support Requested", "Approved $", "Spent $"],
      ...apps.map(a => [a.applicantName || "", a.name, a.sector, a.inScope ? "In scope" : "Out of scope",
        a.stage, a.status, a.outcome || "", a.assignedToName || "", amsFmtDate(a.appliedDate),
        a.progress, (a.supportRequested || []).join("; "), a.supportApproved || 0, a.spent || 0]),
    ]);
  });
}

/* ============ VIEW: APPLICANT DETAIL ============ */
const TABS = [
  ["overview", "Overview"], ["activity", "Activity Log"], ["timeline", "Timeline"],
  ["meetings", "Meetings"], ["tasks", "Tasks / Follow-up"], ["kpis", "KPIs"], ["milestones", "Milestones"],
  ["evaluations", "Expert Evaluations"], ["application", "Application"], ["documents", "Documents"],
  ["procurement", "Procurement"], ["financials", "Financial Support"],
  ["decisions", "Decisions"], ["communication", "Communication"], ["chat", "Chat"],
];

function workflowStepper(a) {
  const lane = (wf, label, stages) => {
    const reached = wf === "A" || amsWorkflow(a) === "B";
    const cur = amsWorkflow(a) === wf ? stages.indexOf(a.stage) : (wf === "A" ? stages.length : -1);
    return `<div class="wf-lane ${reached ? "" : "dim"}">
      <div class="wf-tag">Workflow ${wf} · ${label}</div>
      <div class="stepper">${stages.map((s, i) => `<div class="step ${i < cur ? "done" : i === cur ? "current" : ""}">
        <div class="dot2">${i < cur ? "✓" : i + 1}</div><div class="sl">${escA(s)}</div></div>`).join("")}
      </div></div>`;
  };
  const stateChip = a.state ? `<span class="chip" style="background:${STATE_COLORS[a.state] || "#64748b"}22;color:${STATE_COLORS[a.state] || "#64748b"}">${escA(a.state)}</span>` : "";
  const outChip = a.outcome ? `<span class="chip" style="background:${OUTCOME_COLORS[a.outcome]}22;color:${OUTCOME_COLORS[a.outcome]}">${escA(a.outcome)}</span>` : "";
  return `<div class="case-journeys"><div class="ams-card">
    ${lane("A", "Application Evaluation", WF_A_STAGES)}<footer>Evaluation decision <b>${escA(amsWorkflow(a) === "B" ? a.wfAOutcome || "Not recorded" : a.outcome || "Pending Decision")}</b></footer></div>
    <div class="ams-card">${lane("B", "Project Development &amp; Support", WF_B_STAGES)}
    <footer>${amsWorkflow(a) === "B" ? `Project status ${stateChip} ${outChip}` : "Project support begins after approval."}</footer></div>
  </div>`;
}

function viewApplicant(el) {
  const a = amsGetApplicant(applicantId);
  if (!a) { el.innerHTML = `<div class="ams-card">Applicant not found. <a href="?v=applicants">Back to list</a></div>`; return; }

  const tabs = TABS.filter(([id]) => !(blindReview() && (id === "chat" || id === "communication"))).map(([id, lbl]) =>
    `<a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=${id}" class="${tab === id ? "active" : ""}">${lbl}</a>`).join("");
  const next = amsNextStage(a);
  const needsB = amsWorkflow(a) === "A" && APPROVED_OUTCOMES.includes(a.outcome);
  const canDecide = can("edit_applicants") && !isDraft(a) && !a.portalData?.withdrawn && !amsIsTerminal(a);

  el.innerHTML = `
    <div class="crumbs"><a href="?v=applicants">Applicants</a><span class="sep">›</span><b>${escA(a.name)}</b></div>
    <div class="app-banner">
      <div class="logo">${!blindReview() && a.applicantInfo?.photoFileId ? `<img class="app-photo" data-photo="${escA(a.applicantInfo.photoFileId)}" alt="Applicant photo">` : `<span style="color:#22c55e">${IC.leaf}</span>${escA(a.logoText || a.name.slice(0, 2).toUpperCase())}`}</div>
      <div class="who">
        <h2>${escA(a.name)} ${chipStatus(a.status)}
          ${a.outcome ? `<span class="chip" style="background:${OUTCOME_COLORS[a.outcome]}22;color:${OUTCOME_COLORS[a.outcome]}">${a.outcome}</span>` : ""}
          <span class="scope-badge ${a.inScope ? "scope-in" : "scope-out"}">${a.inScope ? "In scope" : "Out of scope"}</span>
        </h2>
        <div class="tag">${escA(a.tagline || "")}${a.applicantName && !blindReview() ? " — " + escA(a.applicantName) : ""}</div>
        <div class="meta">
          <div class="m">${IC.leaf}<span>Sector<b>${escA(a.sector || "—")}</b></span></div>
          <div class="m">${IC.pin}<span>Location<b>${escA(a.location || "—")}</b></span></div>
          <div class="m">${IC.cal}<span>Applied Date<b>${amsFmtDate(a.appliedDate)}</b></span></div>
          <div class="m">${IC.clock}<span>Last Activity<b>${amsFmtDate(a.lastActivity)}</b></span></div>
          <div class="m">${IC.stage}<span>Current Stage<b>${escA(a.stage)}</b></span></div>
          <div class="m">${IC.users}<span>Assigned To<b id="assignedLabel">${escA(a.assignedToName || "Unassigned")}</b></span></div>
        </div>
      </div>
      <div class="actions">
        ${can("view_reports") ? `<a class="abtn ghost sm" href="?v=reportdoc&type=applicant&id=${encodeURIComponent(a.id)}" target="_blank">${IC.report} Full Report</a>` : ""}
        ${canDecide && next ? `<button class="abtn sm" id="advanceBtn">Advance to “${escA(next)}”</button>` : ""}
        ${canDecide && needsB ? `<button class="abtn sm" id="toBBtn">Start Workflow B — Support Planning</button>` : ""}
        ${canDecide ? `<select id="stateSel" class="task-status" title="Workflow state">
          ${amsWfStates(a).map(s => `<option ${s === a.state ? "selected" : ""}>${s}</option>`).join("")}
        </select>` : ""}
        ${isDraft(a) ? '<span class="sub2">Draft — the applicant has not submitted yet</span>' : ""}
        ${can("edit_applicants") ? `<select id="assignSel" class="task-status">
          <option value="">Assign to…</option>
          ${staffNames().map(n => `<option ${n === a.assignedToName ? "selected" : ""}>${escA(n)}</option>`).join("")}
        </select>` : ""}
      </div>
    </div>
    <div class="ams-tabs">${tabs}</div>
    ${tab === "overview" ? workflowStepper(a) : ""}
    <div id="tabBody"></div>`;

  const adv = $ams("#advanceBtn");
  if (adv) adv.addEventListener("click", () => {
    if (a.stage === "Pitch & Expert Evaluation" && !(a.evaluations || []).some(e => e.status === "Completed")
      && !confirm("No expert evaluation has been completed for this application yet. Advance anyway?")) return;
    if (!confirm(`Advance "${a.name}" to “${next}”? The responsible team will be notified.`)) return;
    const moved = amsAdvanceStage(a, staff.name);
    if (moved) { saveAndReload(a); }
  });
  const toB = $ams("#toBBtn");
  if (toB) toB.addEventListener("click", () => {
    if (!confirm(`Move "${a.name}" to Workflow B (Project Development & Support)? The support plan starts at Support Planning.`)) return;
    amsMoveToB(a, staff.name);
    saveAndReload(a);
  });
  const stSel = $ams("#stateSel");
  if (stSel) stSel.addEventListener("change", () => {
    if (stSel.value === a.state) return;
    amsSetState(a, stSel.value, staff.name);
    if (stSel.value === "Awaiting Applicant")
      touch(a, { icon: "status", title: "Awaiting applicant", desc: "Case waits on the applicant — consider assigning a task." });
    saveAndReload(a);
  });

  const asg = $ams("#assignSel");
  if (asg) asg.addEventListener("change", () => {
    const name = asg.value;
    a.assignedToName = name || null;
    touch(a, { icon: "status", title: "Case assigned", desc: name ? `Assigned to ${name}` : "Unassigned" });
    if (name) {
      const s = amsGetStaff().find(x => x.name === name);
      if (s) amsNotify(s.id, `You have been assigned to case "${a.name}".`, `admin.html?v=applicant&id=${encodeURIComponent(a.id)}`);
    }
    saveAndReload(a);
  });

  renderTab(a, $ams("#tabBody"));

  /* load the applicant's uploaded photo (staff only; hidden under blind review) */
  $$ams(".app-photo[data-photo]", el).forEach(img => {
    KII.getFile(img.dataset.photo).then(f => { if (f) img.src = URL.createObjectURL(f); }).catch(() => { });
  });
}

function renderTab(a, body) {
  const R = {
    overview: tabOverview, application: tabApplication, timeline: tabTimeline, activity: tabActivity, meetings: tabMeetings,
    tasks: tabTasks, milestones: tabMilestones, kpis: tabKPIs, evaluations: tabEvals,
    documents: tabDocs, procurement: tabProc, financials: tabFin,
    decisions: tabDecisions, communication: tabCommunication, chat: tabChat,
  };
  (R[tab] || tabOverview)(a, body);
}

/* ----- Overview tab ----- */
const STAGE_SUB = {
  "Submission Form": "Awaiting initial review", "Screening": "Eligibility & completeness check",
  "Committee Review": "Evaluation committee review", "Pitch & Expert Evaluation": "Pitch & expert assessment",
  "Final Decision": "Awaiting final decision",
  "Support Planning": "Support plan & onboarding", "Project Development": "Solution development",
  "Testing & Validation": "Testing and validation", "Market & Stakeholder Engagement": "Market access & stakeholders",
  "Launch & Completion": "Launch & close-out",
};
function tabOverview(a, body) {
  const nextMeet = (a.meetings || []).filter(m => m.status !== "Done")
    .sort((x, y) => new Date(x.date) - new Date(y.date))[0];
  const evaluation = amsWorkflow(a) === "A";
  const milestones = evaluation ? amsMilestones(a) : a.milestones || [];
  const complete = milestones.filter(m => evaluation ? m.done : m.status === "Approved").length;
  const checkpoints = amsMilestones(a);
  const reports = a.milestones || [];
  const progressCard = (title, value, max, note) => `<div class="ams-card"><b>${title}</b><div><strong>${max ? Math.round(value/max*100)+"%" : "&mdash;"}</strong>
    <progress class="case-meter" aria-label="${title}" value="${value}" max="${max || 1}"></progress></div><small>${note}</small></div>`;
  const caseHref = t => `?v=applicant&id=${encodeURIComponent(a.id)}&tab=${t}`;
  body.innerHTML = `
    <div class="case-facts">${[["Current stage",a.stage],["Current status",a.state],["Outcome",a.outcome || (evaluation ? "Pending Decision" : "Ongoing")],["Case owner",a.assignedToName || "Unassigned"]].map(([k,v]) =>
      `<div><small>${k}</small><b>${escA(v || "Not recorded")}</b></div>`).join("")}</div>
    <div class="case-progress">
      ${progressCard("Application submission", a.portalData?.submitted ? 1 : 0, a.portal ? 1 : 0, a.portal ? (a.portalData?.submitted ? "Application submitted" : "Not currently submitted") : "No portal form linked")}
      ${progressCard("Evaluation milestones", checkpoints.filter(m => m.done).length, checkpoints.length, "Recorded evaluation checkpoints")}
      ${progressCard("Project milestone progress", reports.filter(m => m.status === "Approved").length, reports.length, reports.length ? "Approved progress reports" : "No project milestones set")}
    </div>
    <div class="insight-grid"><section class="ams-card"><h3>${evaluation ? "Evaluation Milestones" : "Project Milestones"} <span class="sub2">${complete} of ${milestones.length} complete</span></h3>
      <progress class="case-meter" aria-label="Completed milestones" value="${complete}" max="${milestones.length || 1}"></progress>
      ${msFlowStrip(milestones.map(m => evaluation
        ? { label: m.label, sub: m.done && m.date ? amsFmtDate(m.date) : m.owner, done: m.done }
        : { label: m.title, sub: m.status + (m.due ? " · " + amsFmtDate(m.due) : ""), done: m.status === "Approved" }))}
      <div class="case-table"><table class="tbl"><thead><tr><th>ID</th><th>Milestone</th><th>Status</th><th>${evaluation ? "Responsible" : "Target date"}</th></tr></thead><tbody>
      ${milestones.map((m,i) => `<tr><td>${evaluation ? "A" : "B"}-M${i+1}</td><td><b>${escA(evaluation ? m.label : m.title)}</b></td>
        <td>${evaluation ? `<label><input type="checkbox" data-ms="${m.id}" aria-label="${escA(m.label)}" ${m.done ? "checked" : ""} ${can("edit_applicants") || can("manage_tasks") ? "" : "disabled"}> ${m.done ? "Completed" : "Pending"}</label>${m.done && m.date ? `<small class="sub2">${amsFmtDate(m.date)}</small>` : ""}` : chipStatus(m.status)}</td><td>${evaluation ? escA(m.owner) : amsFmtDate(m.due)}</td></tr>`).join("") || '<tr><td colspan="4">No milestones planned yet.</td></tr>'}
      </tbody></table></div></section>
      <aside class="ams-card insight-note"><div class="insight-kicker">Workflow ${amsWorkflow(a)}</div><h3>${evaluation ? "Handover to Project Support" : "Delivery & follow-up"}</h3>
        <p>${evaluation ? "An authorized approval moves this case into Support Planning. Conditions, if any, carry forward." : "Use milestone reports and the activity history to follow delivery and review outstanding work."}</p>
        <div><b>${evaluation ? "Decision notification" : "Last recorded activity"}</b><p>${evaluation ? (a.decisionNotified ? amsFmtDate(a.decisionNotified) : "Not recorded") : amsFmtDate(a.lastActivity)}</p></div>
        <a class="abtn ghost sm" href="${caseHref(evaluation ? "decisions" : "milestones")}">${evaluation ? "View decisions" : "Manage milestones"}</a></aside>
    </div>

    <div class="grid-32">
      <div class="ams-card"><h3>Recent Activity <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=activity">View All</a></h3>
        <div class="feed">${(a.activities || []).slice(0, 5).map(feedItem).join("") || '<div class="empty-state">No activity.</div>'}</div></div>

      <div class="ams-card"><h3>Meetings / Follow-up <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=meetings">View All</a></h3>
        ${nextMeet ? `<div class="meet-card">
          <b>${escA(nextMeet.title)}</b>
          <div class="when">${IC.cal.replace("<svg", '<svg style="width:13px;height:13px;vertical-align:-2px"')} ${amsFmtDate(nextMeet.date)} · ${escA(nextMeet.time || "")}</div>
          <div class="loc">${IC.pin.replace("<svg", '<svg style="width:12px;height:12px"')} ${escA(nextMeet.location || "")}</div>
          ${can("manage_meetings") ? `<a class="abtn sm meet-btn" href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=meetings">${IC.cal} Schedule Meeting</a>` : ""}
          ${(nextMeet.agenda || []).length ? `<div class="ag"><b>Meeting Agenda</b><ul>${nextMeet.agenda.map(x => `<li>${escA(x)}</li>`).join("")}</ul></div>` : ""}
        </div>` : '<div class="empty-state">No upcoming meetings.</div>'}
      </div>

      <div class="ams-card"><h3>KPI Evaluation <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=kpis">View Details</a></h3>
        ${a.kpiSheets?.length ? `<div class="sub2" style="margin-bottom:8px">Latest total: <b>${a.kpiSheets[0].total}/100 (${a.kpiSheets[0].pct}%)</b> — ${escA(a.kpiSheets[0].rating)}</div>` : ""}
        ${pbarRow("A. Innovation Viability", a.kpis?.technical || 0, "#22c55e")}
        ${pbarRow("B. Market Validation", a.kpis?.business || 0, "#3b82f6")}
        ${pbarRow("C. Impact Potential", a.kpis?.market || 0, "#22c55e")}
        ${pbarRow("D. Team & Execution", a.kpis?.team || 0, "#3b82f6")}
      </div>
    </div>

    <div class="ams-card"><h3>Quick Actions</h3><div class="qa-row">
      ${can("manage_meetings") ? `<a class="abtn sm" href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=meetings">${IC.cal} Schedule Meeting</a>` : ""}
      ${can("manage_documents") ? `<a class="abtn ghost sm" href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=documents">${IC.doc} Add Document</a>` : ""}
      <a class="abtn ghost sm" href="?v=procurement&new=1&app=${encodeURIComponent(a.id)}">${IC.money} Create PR</a>
      ${can("evaluate") ? `<a class="abtn ghost sm" href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=evaluations">${IC.eval} Add Evaluation</a>` : ""}
      ${can("view_reports") ? `<a class="abtn ghost sm" href="?v=reports">${IC.report} Generate Report</a>` : ""}
      ${can("edit_applicants") ? `
        <form id="stageForm" style="display:inline-flex;gap:8px;margin-left:auto">
          <select name="stage" class="task-status">${amsWfStages(a).map(s => `<option ${s === a.stage ? "selected" : ""}>${s}</option>`).join("")}</select>
          <button class="abtn ghost sm">Update Stage</button>
        </form>` : ""}
    </div></div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Documents <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=documents">View All</a></h3>
        <table class="tbl"><thead><tr><th>Document</th><th>File</th><th>Date</th><th>Size</th><th></th></tr></thead><tbody>
        ${(a.documents || []).slice(0, 5).map(d => `<tr><td><b>${docIcon(d.file)} ${escA(d.name)}</b></td><td class="sub2">${escA(d.file)}</td><td>${amsFmtDate(d.date)}</td><td class="sub2">${escA(d.size || "—")}</td><td class="act-dots">${IC.dots}</td></tr>`).join("")
          || '<tr><td colspan="5"><div class="empty-state">No documents.</div></td></tr>'}
        </tbody></table>
      </div>
      <div class="ams-card"><h3>Financial / Procurement Summary <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=financials">View Details</a></h3>
        <table class="tbl"><tbody>
          <tr><td>Approved Support</td><td class="text-right"><b>${procMoney(a, a.supportApproved)}</b></td></tr>
          <tr><td>Committed (POs)</td><td class="text-right"><b>${procMoney(a, a.committed)}</b></td></tr>
          <tr><td>Spent</td><td class="text-right"><b class="money-amber">${procMoney(a, a.spent)}</b></td></tr>
          <tr><td>Remaining</td><td class="text-right"><b class="money-green">${procMoney(a, (a.supportApproved || 0) - (a.spent || 0))}</b></td></tr>
        </tbody></table>
        <div class="pbar" style="margin-top:10px"><i style="width:${a.supportApproved ? Math.min(100, a.spent / a.supportApproved * 100) : 0}%;background:#22c55e"></i></div>
        <div class="sub2 text-right">${a.supportApproved ? Math.round(a.spent / a.supportApproved * 100) : 0}% spent</div>
      </div>
    </div>

    <div class="grid-2col">
      <div class="ams-card ${blindReview() ? "hidden" : ""}"><h3>Applicant Profile</h3>
        <div class="detail-row"><span class="k">Applicant</span><span class="v">${escA(a.applicantName || "—")}</span></div>
        ${a.applicantInfo?.passport ? `<div class="detail-row"><span class="k">Passport No.</span><span class="v"><b>${escA(a.applicantInfo.passport)}</b></span></div>` : ""}
        <div class="detail-row"><span class="k">Email</span><span class="v">${escA(a.applicantEmail || "—")}</span></div>
        <div class="detail-row"><span class="k">Phone</span><span class="v">${escA(a.applicantPhone || "—")}</span></div>
        ${a.applicantInfo?.dob ? `<div class="detail-row"><span class="k">Date of birth</span><span class="v">${amsFmtDate(a.applicantInfo.dob)}</span></div>` : ""}
        ${a.applicantInfo ? `<div class="detail-row"><span class="k">Address</span><span class="v">${escA([a.applicantInfo.town && a.applicantInfo.town !== "City center" ? a.applicantInfo.town : "", a.applicantInfo.city, a.applicantInfo.country].filter(Boolean).join(", ") || "—")}</span></div>` : ""}
        <div class="detail-row"><span class="k">Organization</span><span class="v">${escA(a.applicantOrg || "—")}</span></div>
        ${a.applicantInfo?.website ? `<div class="detail-row"><span class="k">Website / LinkedIn</span><span class="v">${escA(a.applicantInfo.website)}</span></div>` : ""}
        <div class="detail-row"><span class="k">Application ID</span><span class="v"><b>${escA(a.code || "—")}</b></span></div>
        <div class="detail-row"><span class="k">Applied</span><span class="v">${amsFmtDate(a.appliedDate)}</span></div>
        ${a.portal ? `<div class="sub2" style="margin-top:8px"><a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=application">View full application →</a></div>` : ""}
      </div>
      <div class="ams-card"><h3>Tasks Assigned to Applicant <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=tasks">Manage</a></h3>
        ${(a.tasks || []).filter(t => t.assignedTo === "Applicant").map(t => `
          <div class="tk"><div class="tt"><b>${escA(t.task)}</b>${t.desc ? `<span class="sub2"> — ${escA(t.desc)}</span>` : ""}
            ${t.by ? `<div class="sub2">assigned by ${escA(t.by)}</div>` : ""}
            ${t.response ? `<div class="sub2" style="color:#166e4a">responded ${amsFmtDate(t.response.date)}${(t.response.files || []).length ? ` · ${t.response.files.length} file(s)` : ""}</div>` : ""}</div>
            <span class="dt ${daysUntil(t.due) < 0 && t.status !== "Completed" ? "over" : ""}">${amsFmtDate(t.due)}</span>
            ${chipStatus(t.status)}</div>`).join("")
          || '<div class="empty-state">No tasks assigned to the applicant yet — add one in Tasks / Follow-up with "Assigned To: Applicant".</div>'}
      </div>
      <div class="ams-card"><h3>Support Requested</h3>
        <div class="support-chips" id="supportChips">
          ${SUPPORT_TYPES.map(s => `<label class="sc ${(a.supportRequested || []).includes(s) ? "" : "off"}">
            ${can("edit_applicants") ? `<input type="checkbox" data-sup="${escA(s)}" ${(a.supportRequested || []).includes(s) ? "checked" : ""}>` : ""}
            ${escA(s)}</label>`).join("")}
        </div>
      </div>
      <div class="ams-card"><h3>Stage Gate Checklist — ${escA(a.stage)}</h3>
        <div class="checklist" id="stageChecklist">
          ${amsChecklist(a).map((c, i) => `<label class="${c.done ? "done" : ""}">
            <input type="checkbox" data-chk="${i}" ${c.done ? "checked" : ""} ${can("edit_applicants") || can("manage_tasks") ? "" : "disabled"}>
            <span>${escA(c.label)}</span></label>`).join("") || '<div class="empty-state">No checklist for this stage.</div>'}
        </div>
      </div>
      ${amsWorkflow(a) === "A" ? `
      <div class="ams-card"><h3>Decision communication</h3>
        <div class="sub2">Applicant notification: ${a.decisionNotified ? amsFmtDate(a.decisionNotified) : "Not recorded"}</div>
        ${a.outcome && !a.decisionNotified ? '<div class="sub2" style="margin-top:8px">The decision is hidden from the applicant until “Applicant notified of decision” is checked.</div>' : ""}
        ${(a.conditions || []).length ? `<div style="margin-top:10px"><b>Approval conditions</b>
          ${a.conditions.map((c, i) => `<label class="${c.done ? "done" : ""}" style="display:flex;gap:6px">
            <input type="checkbox" data-cond="${i}" ${c.done ? "checked" : ""} ${can("edit_applicants") ? "" : "disabled"}>
            <span>${escA(c.text)}${c.done && c.date ? ` <span class="sub2">· ${amsFmtDate(c.date)}</span>` : ""}</span></label>`).join("")}</div>` : ""}
      </div>` : `
      <div class="ams-card"><h3>Support Tracks — ${escA(amsWfLabel(a))}
          <span class="sub2">${WF_B_TRACKS.filter(t => (((a.tracks || {})[t] || {}).sel || t === "Project Completion") && ((a.tracks || {})[t] || {}).status === "Done").length} of ${WF_B_TRACKS.filter(t => ((a.tracks || {})[t] || {}).sel || t === "Project Completion").length} done</span></h3>
        ${msFlowStrip(WF_B_TRACKS.filter(t => ((a.tracks || {})[t] || {}).sel || t === "Project Completion")
          .map(t => { const tr = (a.tracks || {})[t] || {};
            return { label: t, sub: tr.status || "Not Started", done: tr.status === "Done", cur: tr.status === "In Progress" }; }))}
        <table class="tbl"><thead><tr><th style="width:26px"></th><th>Track</th><th>Status</th><th>Owner</th><th>Due</th></tr></thead><tbody>
        ${WF_B_TRACKS.map(t => { const tr = (a.tracks || {})[t] || {}; const sel = tr.sel || t === "Project Completion"; return `<tr>
          <td><input type="checkbox" data-trk-sel="${escA(t)}" ${sel ? "checked" : ""} ${t === "Project Completion" ? "disabled" : ""} ${can("edit_applicants") ? "" : "disabled"}></td>
          <td><b>${escA(t)}</b>${t === "Procurement Support" ? `<div class="sub2">${amsGetPrs().filter(p => p.appId === a.id).length} linked PR(s)</div>` : ""}</td>
          <td>${sel ? (can("edit_applicants")
              ? `<select class="task-status" data-trk-st="${escA(t)}">${TRACK_STATUSES.map(s => `<option ${s === (tr.status || "Not Started") ? "selected" : ""}>${s}</option>`).join("")}</select>`
              : chipStatus(tr.status || "Not Started")) : '<span class="sub2">—</span>'}</td>
          <td>${sel ? `<select class="task-status" data-trk-own="${escA(t)}" ${can("edit_applicants") ? "" : "disabled"}>${staffNameOpts(tr.owner)}</select>` : ""}</td>
          <td>${sel ? `<input type="date" class="task-status" data-trk-due="${escA(t)}" value="${escA(tr.due || "")}" ${can("edit_applicants") ? "" : "disabled"}>` : ""}</td>
        </tr>`; }).join("")}</tbody></table>
        ${(a.conditions || []).length ? `<div style="margin-top:10px"><b>Approval conditions to meet</b>
          ${a.conditions.map((c, i) => `<label class="${c.done ? "done" : ""}" style="display:flex;gap:6px">
            <input type="checkbox" data-cond="${i}" ${c.done ? "checked" : ""} ${can("edit_applicants") ? "" : "disabled"}>
            <span>${escA(c.text)}${c.done && c.date ? ` <span class="sub2">· ${amsFmtDate(c.date)}</span>` : ""}</span></label>`).join("")}</div>` : ""}
      </div>`}
    </div>`;

  const sf = $ams("#stageForm", body);
  if (sf) sf.addEventListener("submit", (e) => {
    e.preventDefault();
    const prev = a.stage, stages = amsWfStages(a);
    a.stage = sf.stage.value;
    a.stageForced = sf.stage.value;
    if (stages.indexOf(a.stage) < stages.indexOf(prev)) amsGate(a, "Returned", `${prev} → ${a.stage}`, staff.name);
    else if (stages.indexOf(a.stage) > stages.indexOf(prev)) amsGate(a, "Advanced", `${prev} → ${a.stage}`, staff.name);
    touch(a, { icon: "status", title: "Stage updated", desc: "Stage changed to " + a.stage });
    saveAndReload(a);
  });

  /* support requested toggles */
  $$ams("[data-sup]", body).forEach(cb => cb.addEventListener("change", () => {
    a.supportRequested = a.supportRequested || [];
    const s = cb.dataset.sup;
    if (cb.checked && !a.supportRequested.includes(s)) a.supportRequested.push(s);
    if (!cb.checked) a.supportRequested = a.supportRequested.filter(x => x !== s);
    touch(a, { icon: "note", title: "Support request updated", desc: s + (cb.checked ? " added" : " removed") });
    saveAndReload(a);
  }));

  /* stage checklist toggles */
  $$ams("[data-chk]", body).forEach(cb => cb.addEventListener("change", () => {
    a.checklist = a.checklist || {};
    a.checklist[a.stage] = a.checklist[a.stage] || [];
    a.checklist[a.stage][+cb.dataset.chk] = cb.checked;
    touch(a, { icon: "task", title: "Checklist updated", desc: `"${amsChecklist(a)[+cb.dataset.chk]?.label}" ${cb.checked ? "completed" : "reopened"}` });
    saveAndReload(a);
  }));

  /* Workflow A milestones */
  $$ams("[data-ms]", body).forEach(cb => cb.addEventListener("change", () => {
    const def = WF_A_MILESTONES.find(m => m.id === cb.dataset.ms);
    amsSetMilestone(a, cb.dataset.ms, cb.checked, staff.name);
    touch(a, { icon: "task", title: `Milestone ${cb.checked ? "completed" : "reopened"}`, desc: def?.label || cb.dataset.ms });
    if (cb.dataset.ms === "notified" && cb.checked && a.outcome && !APPROVED_OUTCOMES.includes(a.outcome))
      sendTemplate(a, a.outcome === "Rejected" || a.outcome === "Out of Scope" ? "rejected" : "closure");
    saveAndReload(a);
  }));

  /* approval conditions */
  $$ams("[data-cond]", body).forEach(cb => cb.addEventListener("change", () => {
    const c = (a.conditions || [])[+cb.dataset.cond];
    if (!c) return;
    c.done = cb.checked; c.date = cb.checked ? new Date().toISOString() : ""; c.by = cb.checked ? staff.name : "";
    touch(a, { icon: "task", title: `Condition ${cb.checked ? "met" : "reopened"}`, desc: c.text });
    saveAndReload(a);
  }));

  /* Workflow B support tracks */
  const track = (t) => (a.tracks = a.tracks || {}, a.tracks[t] = a.tracks[t] || { sel: true, status: "Not Started", owner: "", due: "", note: "" });
  $$ams("[data-trk-sel]", body).forEach(cb => cb.addEventListener("change", () => {
    const tr = track(cb.dataset.trkSel);
    tr.sel = cb.checked;
    touch(a, { icon: "task", title: "Support track " + (cb.checked ? "added" : "removed"), desc: cb.dataset.trkSel });
    saveAndReload(a);
  }));
  [["data-trk-st", (tr, v) => tr.status = v, "Status"], ["data-trk-own", (tr, v) => tr.owner = v, "Owner"], ["data-trk-due", (tr, v) => tr.due = v, "Due date"]]
    .forEach(([attr, set, what]) => $$ams(`[${attr}]`, body).forEach(inp => inp.addEventListener("change", () => {
      const key = Object.keys(inp.dataset)[0];
      set(track(inp.dataset[key]), inp.value);
      touch(a, { icon: "task", title: "Track updated", desc: `${inp.dataset[key]} — ${what}: ${inp.value}` });
      saveAndReload(a);
    })));
}

/* ----- Activity tab ----- */
function tabActivity(a, body) {
  const editable = (x) => !readOnly && (can("edit_applicants") || can("manage_tasks") || x.by === staff.name);
  body.innerHTML = `
    <div class="ams-card"><h3>Activity Log</h3>
      ${readOnly ? '<div class="sub2" style="margin-bottom:10px">Read-only access — full project history is shown below.</div>' : ""}
      <form id="actForm" class="inline-form ${readOnly ? "hidden" : ""}">
        <div class="grid-2">
          <div><label>Title</label><input name="title" required></div>
          <div><label>Type</label><select name="icon"><option value="note">Note</option><option value="meet">Meeting</option><option value="doc">Document</option><option value="status">Status</option></select></div>
        </div>
        <label>Description</label><textarea name="desc" rows="2"></textarea>
        <button class="abtn sm" style="margin-top:10px">Add Activity</button>
      </form>
      <div class="feed">${(a.activities || []).map((x, i) => `
        <div class="fi"><div class="ic2" style="background:${FEED_COLORS[x.icon] || "#64748b"}">${FEED_GLYPH[x.icon] || "•"}</div>
          <div><div class="tt">${escA(x.title)} ${x.edited ? '<span class="edited-mark">(edited)</span>' : ""}</div>
          <div class="dd">${escA(x.desc || "")}${x.by ? " — " + escA(x.by) : ""}</div></div>
          <div class="tm">${amsFmtDate(x.date)}<b>${new Date(x.date).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</b></div>
          ${editable(x) ? `<div class="fia"><button data-edit="${i}">Edit</button><button data-del="${i}">Delete</button></div>` : ""}
        </div>`).join("") || '<div class="empty-state">No activity logged.</div>'}
      </div>
    </div>`;
  $ams("#actForm", body).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    touch(a, { icon: f.icon.value, title: f.title.value, desc: f.desc.value });
    saveAndReload(a);
  });
  $$ams("[data-edit]", body).forEach(b => b.addEventListener("click", () => {
    const x = a.activities[+b.dataset.edit];
    const t = prompt("Edit title:", x.title);
    if (t === null) return;
    const d = prompt("Edit description:", x.desc || "");
    if (d === null) return;
    x.title = t; x.desc = d; x.edited = true;
    (a.activities).unshift({ date: new Date().toISOString(), icon: "note",
      title: "Comment edited", desc: `"${x.title}" edited by ${staff.name}`, by: staff.name });
    saveAndReload(a);
  }));
  $$ams("[data-del]", body).forEach(b => b.addEventListener("click", () => {
    const x = a.activities[+b.dataset.del];
    if (!confirm(`Delete this entry: "${x.title}"? It will still be noted in history.`)) return;
    a.activities.splice(+b.dataset.del, 1);
    a.activities.unshift({ date: new Date().toISOString(), icon: "note",
      title: "Comment deleted", desc: `"${x.title}" deleted by ${staff.name}`, by: staff.name });
    saveAndReload(a);
  }));
}

/* ----- Meetings tab ----- */
function tabMeetings(a, body) {
  const canMg = can("manage_meetings");
  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><h3>Meetings / Follow-up</h3>
        ${canMg ? `<button class="abtn sm" id="toggleMeetForm">${IC.plus} Schedule Meeting</button>` : ""}</div>
      <div id="meetFormWrap" class="hidden">${canMg ? `<form id="meetForm" class="inline-form">
        <div class="grid-2">
          <div><label>Title</label><input name="title" required></div>
          <div><label>Date</label><input type="date" name="date" required></div>
          <div><label>Start time</label><input type="time" name="timeStart"></div>
          <div><label>End time</label><input type="time" name="timeEnd"></div>
          <div><label>Mode</label><select name="mode"><option>In-person</option><option>Online</option><option>Hybrid</option></select></div>
          <div><label>Meeting link (Meet / Zoom / Teams)</label><input name="link" type="url" placeholder="https://meet.google.com/…"></div>
          <div><label>Location</label><input name="location" placeholder="KII Office, Erbil"></div>
          <div><label>Attendees — staff or external people</label>${ATT_PICKER_HTML}</div>
          <div data-edit-only class="hidden"><label>Reason for rescheduling <span class="sub2">(required if the date or time changes)</span></label><input name="reason" placeholder="e.g. applicant asked to move the meeting"></div>
        </div>
        <label>Agenda (one item per line)</label><textarea name="agenda" rows="3"></textarea>
        <div style="margin-top:10px;display:flex;gap:8px">
          <button class="abtn sm" id="meetSubmitBtn">Schedule Meeting</button>
          <button class="abtn ghost sm hidden" type="button" id="cancelMeetEdit">Cancel edit</button>
        </div>
      </form>` : ""}</div>
      <table class="tbl"><thead><tr><th>Meeting</th><th>Date</th><th>Time</th><th>Mode / Location</th><th>Status</th><th>MoM</th>${canMg ? "<th></th>" : ""}</tr></thead><tbody>
      ${(a.meetings || []).map(m => `<tr class="meet-row" data-mid="${m.id}">
        <td><b>${escA(m.title)}</b>${(m.agenda || []).length ? `<div class="sub2">${m.agenda.map(escA).join(" · ")}</div>` : ""}</td>
        <td>${amsFmtDate(m.date)}${(m.reschedHistory || []).length ? `<div class="sub2" title="${escA(m.reschedHistory.map(h => `${amsFmtDate(h.date)} — ${h.by}: ${amsFmtDate(h.from)}${h.fromTime ? " " + h.fromTime : ""} → ${amsFmtDate(h.to)}${h.toTime ? " " + h.toTime : ""}${h.reason ? " — " + h.reason : ""}`).join("\n"))}">↻ Rescheduled ${m.reschedHistory.length}×${m.reschedHistory[m.reschedHistory.length - 1].reason ? " — " + escA(m.reschedHistory[m.reschedHistory.length - 1].reason) : ""}</div>` : ""}</td><td>${escA(m.timeStart || m.time || "—")}</td>
        <td>${m.mode === "Online" ? `Online${m.link ? ' <a href="' + escA(m.link) + '" target="_blank" class="meet-join">↗</a>' : ""}` : escA(m.location || "—")}</td>
        <td>${chipStatus(m.status)}</td>
        <td>${m.mom ? '<span class="chip chip-active">MoM ✓</span>' : "—"}</td>
        ${canMg ? `<td>${m.status !== "Done" ? `<button class="abtn ghost sm" data-done="${m.id}">Mark done</button>` : ""}
          ${!m.mom ? `<button class="abtn ghost sm" data-mom="${m.id}">MoM</button>` : ""}
          <button class="abtn ghost sm" data-medit="${m.id}">Edit</button></td>` : ""}
      </tr>
      <tr class="meet-detail-row hidden" data-mrow="${m.id}"><td colspan="7"><div class="meet-detail">
        <div class="md-grid">
          ${m.mode ? `<div><div class="md-k">Mode</div>${escA(m.mode)}</div>` : ""}
          ${m.link ? `<div><div class="md-k">Link</div><a href="${escA(m.link)}" target="_blank" class="meet-join">Join meeting ↗</a></div>` : ""}
          ${m.location ? `<div><div class="md-k">Location</div>${escA(m.location)}</div>` : ""}
          ${(m.attendees || []).length ? `<div class="md-full"><div class="md-k">Attendees</div><div class="md-chips">${m.attendees.map(x => `<span class="chip" title="${escA(x)}">${escA(attLabel(x))}</span>`).join("")}</div></div>` : ""}
          ${(m.attachments || []).length ? `<div class="md-full"><div class="md-k">Attachments</div>${m.attachments.map(f => f.fileId ? `<a href="#" class="view-upload md-file" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${escA(f.name)}</a>` : "").join("")}</div>` : ""}
        </div>
        ${m.mom ? `<div class="mom-box"><div class="md-k">Minutes of Meeting — ${amsFmtDate(m.mom.at)} by ${escA(m.mom.by)}</div>
          <div class="mom-text">${escA(m.mom.text).replace(/\n/g, "<br>")}</div>
          ${(m.mom.files || []).map(f => f.fileId ? `<a href="#" class="view-upload md-file" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${escA(f.name)}</a>` : "").join("")}</div>` : ""}
      </div></td></tr>`).join("") || '<tr><td colspan="7"><div class="empty-state">No meetings scheduled.</div></td></tr>'}
      </tbody></table>
    </div>`;
  const tg = $ams("#toggleMeetForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#meetFormWrap", body).classList.toggle("hidden"));
  $$ams(".att-picker", body).forEach(initAttPicker);
  $$ams(".meet-row", body).forEach(r => r.addEventListener("click", (e) => {
    if (e.target.closest("a,button")) return;
    $ams(`[data-mrow="${r.dataset.mid}"]`, body)?.classList.toggle("hidden");
  }));
  const f = $ams("#meetForm", body);
  let editingMeetId = null;
  const notifyMeetAttendees = (m, text, names) => (names || m.attendees || []).forEach(name => {
    const s = amsGetStaff().find(x => String(x.email).toLowerCase() === String(name).toLowerCase() || String(x.name).toLowerCase() === String(name).toLowerCase());
    if (s && s.id !== staff.id)
      amsNotify(s.id, text, `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=meetings`);
  });
  const exitMeetEdit = () => {
    editingMeetId = null;
    $ams("#meetSubmitBtn", body).textContent = "Schedule Meeting";
    $ams("#cancelMeetEdit", body)?.classList.add("hidden");
    $$ams("[data-edit-only]", body).forEach(d => d.classList.add("hidden"));
    f?.reset();
    f?.querySelector(".att-picker")?._att.set([]);
  };
  $$ams("[data-medit]", body).forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const m = (a.meetings || []).find(x => x.id === b.dataset.medit);
    if (!m || !f) return;
    editingMeetId = m.id;
    f.title.value = m.title; setDateVal(f.date, m.date || "");
    f.timeStart.value = m.timeStart || ""; f.timeEnd.value = m.timeEnd || "";
    f.mode.value = m.mode || "In-person"; f.link.value = m.link || ""; f.location.value = m.location || "";
    f.querySelector(".att-picker")._att.set(m.attendees || []);
    f.agenda.value = (m.agenda || []).join("\n"); f.reason.value = "";
    $ams("#meetSubmitBtn", body).textContent = "Save changes";
    $ams("#cancelMeetEdit", body).classList.remove("hidden");
    $$ams("[data-edit-only]", body).forEach(d => d.classList.remove("hidden"));
    $ams("#meetFormWrap", body).classList.remove("hidden");
    f.title.focus();
  }));
  $ams("#cancelMeetEdit", body)?.addEventListener("click", exitMeetEdit);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    const attendees = f.attendees.value.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const agenda = f.agenda.value.split("\n").map(x => x.trim()).filter(Boolean);
    const newDate = f.date.value, newStart = f.timeStart.value, newEnd = f.timeEnd.value;
    if (editingMeetId) {
      const m = (a.meetings || []).find(x => x.id === editingMeetId);
      if (!m) return;
      const reason = f.reason.value.trim();
      const resched = m.date !== newDate || (m.timeStart || "") !== newStart || (m.timeEnd || "") !== newEnd;
      if (resched && !reason) { f.reason.focus(); return alert("Please give a reason for rescheduling this meeting."); }
      const fromDate = m.date, fromTime = m.timeStart || "";
      const oldAttendees = m.attendees || [];
      m.title = f.title.value; m.date = newDate; m.timeStart = newStart; m.timeEnd = newEnd;
      m.mode = f.mode.value; m.link = f.link.value.trim(); m.location = f.location.value;
      m.attendees = attendees; m.agenda = agenda;
      if (resched) {
        (m.reschedHistory = m.reschedHistory || []).push({ from: fromDate, fromTime, to: newDate, toTime: newStart || "",
          reason, by: staff.name, date: new Date().toISOString() });
        const when = amsFmtDate(newDate) + (newStart ? " " + newStart : "");
        touch(a, { icon: "meet", title: "Meeting rescheduled",
          desc: `"${m.title}" ${fromDate ? `moved ${amsFmtDate(fromDate)}${fromTime ? " " + fromTime : ""} → ${when}` : `scheduled for ${when}`} — ${reason}` });
        notifyMeetAttendees(m, `Meeting rescheduled to ${when}: "${m.title}" — ${reason}`);
      } else {
        touch(a, { icon: "meet", title: "Meeting updated", desc: m.title });
      }
      notifyMeetAttendees(m, `Meeting invitation: "${m.title}" on ${amsFmtDate(m.date)}${m.timeStart ? " " + m.timeStart : ""}`,
        attendees.filter(n => !oldAttendees.some(o => String(o).toLowerCase() === String(n).toLowerCase())));
      saveAndReload(a);
      return;
    }
    (a.meetings = a.meetings || []).push({
      id: amsUid("m"), title: f.title.value, date: newDate,
      timeStart: newStart, timeEnd: newEnd,
      mode: f.mode.value, link: f.link.value.trim(), location: f.location.value,
      attendees,
      status: "Scheduled", by: staff.name, created: new Date().toISOString(),
      agenda,
    });
    touch(a, { icon: "meet", title: "Meeting scheduled", desc: f.title.value });
    notifyMeetAttendees({ attendees }, `Meeting invitation: "${f.title.value}" on ${amsFmtDate(newDate)}${newStart ? " " + newStart : ""}`);
    saveAndReload(a);
  });
  $$ams("[data-done]", body).forEach(b => b.addEventListener("click", () => {
    const m = (a.meetings || []).find(x => x.id === b.dataset.done);
    if (m) { m.status = "Done"; saveAndReload(a); }
  }));
  $$ams("[data-mom]", body).forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const row = $ams(`[data-mrow="${b.dataset.mom}"]`, body);
    row.classList.remove("hidden");
    const det = row.querySelector(".meet-detail");
    if (det.querySelector(".mom-form")) return;
    const form = document.createElement("form");
    form.className = "mom-form inline-form";
    form.innerHTML = `<label>Minutes of Meeting — notes, decisions, action points</label>
      <textarea name="momtext" rows="4" required></textarea>
      <label>MoM attachments</label><input type="file" name="momfiles" multiple>
      <div style="margin-top:8px"><button class="abtn sm" type="submit">Save Minutes</button></div>`;
    det.appendChild(form);
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const mfiles = [];
      for (const fl of (form.momfiles?.files || [])) {
        const fid = `mom/${amsUid("f")}_${fl.name}`;
        try { await KII.saveFile(fid, fl); mfiles.push({ fileId: fid, name: fl.name }); } catch { }
      }
      const m = (a.meetings || []).find(x => x.id === b.dataset.mom);
      if (m) { m.mom = { text: form.momtext.value.trim(), files: mfiles, at: new Date().toISOString(), by: staff.name }; m.status = "Done";
        touch(a, { icon: "meet", title: "Meeting minutes added", desc: m.title }); saveAndReload(a); }
    });
  }));
  bindUploadViewers(body);
}

/* ----- Tasks tab ----- */
function tabTasks(a, body) {
  const filter = P.get("f") || "all";
  const counts = { all: (a.tasks || []).length,
    open: (a.tasks || []).filter(t => t.status === "Open").length,
    prog: (a.tasks || []).filter(t => t.status === "In Progress").length,
    done: (a.tasks || []).filter(t => t.status === "Completed").length };
  const list = (a.tasks || []).filter(t =>
    filter === "all" || (filter === "open" && t.status === "Open") ||
    (filter === "prog" && t.status === "In Progress") || (filter === "done" && t.status === "Completed"));

  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><div><h3 style="margin:0">Tasks / Follow-up</h3>
        <div class="page-sub" style="margin:3px 0 0">Track actions, deadlines and follow-up for this applicant</div></div>
        ${can("manage_tasks") ? `<button class="abtn blue sm" id="toggleTaskForm">${IC.plus} Add Task</button>` : ""}</div>
      <div id="taskFormWrap" class="hidden" style="margin-top:12px">${can("manage_tasks") ? `<form id="taskForm" class="inline-form">
        <div class="grid-2">
          <div><label>Task</label><input name="task" required></div>
          <div><label>Description</label><input name="desc"></div>
          <div><label>Assigned to <span class="sub2">(one or more — type “Applicant” to send it to the applicant)</span></label>${peoplePickerHtml("assignees")}</div>
          <div><label>Watchers <span class="sub2">(view only — get notified of changes)</span></label>${peoplePickerHtml("watchers")}</div>
          <div><label>Due Date</label><input type="date" name="due" required></div>
          <div><label>Due Time <span class="sub2">(optional)</span></label><input type="time" name="dueTime"></div>
          <div><label>Priority</label><select name="priority"><option>Low</option><option selected>Medium</option><option>High</option></select></div>
          <div data-edit-only class="hidden"><label>Reason for rescheduling <span class="sub2">(required if the deadline changes)</span></label><input name="reason" placeholder="e.g. applicant asked for more time"></div>
          <div style="grid-column:1/-1"><label>Checklist <span class="sub2">(one item per line — tickable on the task)</span></label><textarea name="checklist" rows="3" placeholder="Step one…&#10;Step two…&#10;Step three…"></textarea></div>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px">
          <button class="abtn sm" id="taskSubmitBtn">Add Task</button>
          <button class="abtn ghost sm hidden" type="button" id="cancelTaskEdit">Cancel edit</button>
        </div>
      </form>` : ""}</div>
      <div class="filter-chips">
        <button data-f="all" class="${filter === "all" ? "on" : ""}">All (${counts.all})</button>
        <button data-f="open" class="${filter === "open" ? "on" : ""}">Open (${counts.open})</button>
        <button data-f="prog" class="${filter === "prog" ? "on" : ""}">In Progress (${counts.prog})</button>
        <button data-f="done" class="${filter === "done" ? "on" : ""}">Completed (${counts.done})</button>
        <span class="spacer"></span>
        <button class="btn-filter">${IC.filter} Filter</button>
      </div>
      <table class="tbl"><thead><tr>
        <th style="width:26px"><input type="checkbox" id="chkAll"></th>
        <th>Task</th><th>Description</th><th>Assigned To</th><th>Due Date</th><th>Status</th><th>Priority</th><th>Actions</th>
      </tr></thead><tbody>
      ${list.map(t => { const tpeople = (t.assignees && t.assignees.length ? t.assignees : [t.assignedTo]).filter(Boolean);
        const tDone = (t.checklist || []).filter(c => c.done).length;
        return `<tr>
        <td><input type="checkbox" class="chk"></td>
        <td><b>${escA(t.task)}</b>
          ${(t.checklist || []).length ? `<div class="tchk">
            ${t.checklist.map((c, i) => `<label class="tchk-i ${c.done ? "done" : ""}">
              <input type="checkbox" data-tchk="${t.id}|${i}" ${c.done ? "checked" : ""} ${can("manage_tasks") || tpeople.includes(staff.name) ? "" : "disabled"}>
              <span>${escA(c.text)}${c.done && c.doneBy ? ` <span class="sub2">· ${escA(c.doneBy)}</span>` : ""}</span></label>`).join("")}
            <div class="tchk-prog">${tDone}/${t.checklist.length}</div></div>` : ""}
          ${(t.watchers || []).length ? `<div class="sub2">👁 Watching: ${t.watchers.map(escA).join(", ")}</div>` : ""}
          ${t.response ? `<div class="tr-view">
            <div class="sub2"><b>Applicant response</b> · ${amsFmtDate(t.response.date)}</div>
            ${t.response.text ? `<div class="sub2">${escA(t.response.text)}</div>` : ""}
            ${(t.response.files || []).map(f => f.fileId
              ? `<a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">${escA(f.name)}</a>`
              : `<span class="sub2">${escA(f.name)}</span>`).join(" · ")}
          </div>` : ""}</td><td class="sub2">${escA(t.desc || "")}</td>
        <td>${tpeople.map(n => n === "Applicant" ? '<span class="chip" style="background:#ede9fe;color:#5b21b6">Applicant</span>' : escA(n)).join(", ") || "—"}</td>
        <td>${daysUntil(t.due) < 0 && t.status !== "Completed" ? `<span style="color:#dc2626">${amsFmtDate(t.due)}</span>` : amsFmtDate(t.due)}${t.dueTime ? ` <span class="sub2">${escA(t.dueTime)}</span>` : ""}
          ${(t.dueHistory || []).length ? `<div class="sub2" title="${escA(t.dueHistory.map(h => `${amsFmtDate(h.date)} — ${h.by}: ${amsFmtDate(h.from)}${h.fromTime ? " " + h.fromTime : ""} → ${amsFmtDate(h.to)}${h.toTime ? " " + h.toTime : ""}${h.reason ? " — " + h.reason : ""}`).join("\n"))}">↻ Rescheduled ${t.dueHistory.length}×${t.dueHistory[t.dueHistory.length - 1].reason ? " — " + escA(t.dueHistory[t.dueHistory.length - 1].reason) : ""}</div>` : ""}</td>
        <td>${chipStatus(t.status)}</td><td>${chipPriority(t.priority)}</td>
        <td>${can("manage_tasks") ? `<div style="display:flex;gap:6px;align-items:center">
          <select data-task="${t.id}" class="task-status">
            ${["Open", "In Progress", "Completed"].map(s => `<option ${s === t.status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
          <button class="abtn ghost sm" data-edit-task="${t.id}">Edit</button></div>` : `<span class="act-dots">${IC.dots}</span>`}</td>
      </tr>`; }).join("") || '<tr><td colspan="8"><div class="empty-state">No tasks.</div></td></tr>'}
      </tbody></table>
    </div>`;

  $$ams(".filter-chips button[data-f]", body).forEach(b =>
    b.addEventListener("click", () => go(`?v=applicant&id=${encodeURIComponent(a.id)}&tab=tasks&f=${b.dataset.f}`)));
  const tg = $ams("#toggleTaskForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#taskFormWrap", body).classList.toggle("hidden"));
  const ca = $ams("#chkAll", body);
  if (ca) ca.addEventListener("change", () => $$ams(".chk", body).forEach(c => c.checked = ca.checked));
  const f = $ams("#taskForm", body);
  $$ams(".att-picker", body).forEach(w => initAttPicker(w, { valueOf: s => s.name }));
  let editingTaskId = null;
  const taskPeople = t => (t.assignees && t.assignees.length ? t.assignees : [t.assignedTo]).filter(Boolean);
  const exitEditMode = () => {
    editingTaskId = null;
    $ams("#taskSubmitBtn", body).textContent = "Add Task";
    $ams("#cancelTaskEdit", body)?.classList.add("hidden");
    $$ams("[data-edit-only]", body).forEach(d => d.classList.add("hidden"));
    f?.reset();
    f?.querySelectorAll(".att-picker").forEach(w => w._att.set([]));
  };
  const notifyAssignee = (t, text, alsoWatchers) => {
    const link = `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=tasks`;
    taskPeople(t).forEach(name => {
      const s = amsGetStaff().find(x => x.name === name);
      if (s && s.id !== staff.id) amsNotify(s.id, text, link);
    });
    if (alsoWatchers) (t.watchers || []).forEach(name => {
      const s = amsGetStaff().find(x => x.name === name);
      if (s && s.id !== staff.id) amsNotify(s.id, text, link);
    });
    if (taskPeople(t).includes("Applicant")) {
      const rec = { appId: a.id, appName: a.name, to: a.applicantEmail || a.portalData?.email || "applicant",
        subject: `Task update – ${a.name}`, tpl: "Task reminder",
        body: `Dear ${a.applicantName || "Applicant"},\n\n${text}\n\nBest regards,\nKII Team`,
        by: staff.name, kind: "task" };
      amsLogMessage(rec);
      (a.messages = a.messages || []).unshift({ ...rec, date: new Date().toISOString() });
    }
  };
  $$ams("[data-edit-task]", body).forEach(b => b.addEventListener("click", () => {
    const t = (a.tasks || []).find(x => x.id === b.dataset.editTask);
    if (!t || !f) return;
    editingTaskId = t.id;
    f.task.value = t.task; f.desc.value = t.desc || "";
    f.querySelector('input[name=assignees]').closest(".att-picker")._att.set(taskPeople(t));
    f.querySelector('input[name=watchers]').closest(".att-picker")._att.set(t.watchers || []);
    setDateVal(f.due, t.due || ""); f.dueTime.value = t.dueTime || ""; f.priority.value = t.priority;
    f.checklist.value = (t.checklist || []).map(c => c.text).join("\n");
    f.reason.value = "";
    $ams("#taskSubmitBtn", body).textContent = "Save changes";
    $ams("#cancelTaskEdit", body).classList.remove("hidden");
    $$ams("[data-edit-only]", body).forEach(d => d.classList.remove("hidden"));
    $ams("#taskFormWrap", body).classList.remove("hidden");
    f.task.focus();
  }));
  $ams("#cancelTaskEdit", body)?.addEventListener("click", exitEditMode);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    const assignees = (f.assignees?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const watchers = (f.watchers?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const checklistTexts = f.checklist.value.split("\n").map(x => x.trim()).filter(Boolean);
    if (!assignees.length) assignees.push(staff.name);
    const link = `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=tasks`;
    const notifyStaff = (name, text) => {
      const s = amsGetStaff().find(x => x.name === name);
      if (s && s.id !== staff.id) amsNotify(s.id, text, link);
    };
    if (editingTaskId) {
      const t = (a.tasks || []).find(x => x.id === editingTaskId);
      if (!t) return;
      const reason = f.reason.value.trim();
      const dueChanged = t.due !== f.due.value || (t.dueTime || "") !== (f.dueTime.value || "");
      if (dueChanged && !reason) { f.reason.focus(); return alert("Please give a reason for rescheduling this task."); }
      const fromDue = t.due, fromTime = t.dueTime || "";
      const oldAssignees = taskPeople(t), oldWatchers = t.watchers || [];
      t.task = f.task.value; t.desc = f.desc.value;
      t.assignees = assignees; t.assignedTo = assignees[0]; t.watchers = watchers;
      t.checklist = checklistTexts.map(text => (t.checklist || []).find(c => c.text === text) || { text, done: false });
      t.due = f.due.value; t.dueTime = f.dueTime.value || null; t.priority = f.priority.value;
      if (dueChanged) {
        (t.dueHistory = t.dueHistory || []).push({ from: fromDue, fromTime, to: t.due, toTime: t.dueTime || "",
          reason, by: staff.name, date: new Date().toISOString() });
        const when = amsFmtDate(t.due) + (t.dueTime ? " " + t.dueTime : "");
        touch(a, { icon: "task", title: "Task rescheduled",
          desc: `"${t.task}" ${fromDue ? `moved ${amsFmtDate(fromDue)}${fromTime ? " " + fromTime : ""} → ${when}` : `deadline set to ${when}`} — ${reason}` });
        notifyAssignee(t, `Task "${t.task}" rescheduled to ${when}: ${reason}`, true);
      } else {
        touch(a, { icon: "task", title: "Task updated", desc: t.task });
        assignees.filter(n => !oldAssignees.includes(n)).forEach(n => notifyStaff(n, `Task assigned to you: "${t.task}" on ${a.name}`));
        watchers.filter(n => !oldWatchers.includes(n)).forEach(n => notifyStaff(n, `You're now watching task "${t.task}" on ${a.name}`));
      }
      saveAndReload(a);
      return;
    }
    const nt = {
      id: amsUid("t"), task: f.task.value, desc: f.desc.value,
      assignedTo: assignees[0], assignees, watchers,
      checklist: checklistTexts.map(text => ({ text, done: false })),
      due: f.due.value, dueTime: f.dueTime.value || null,
      status: "Open", priority: f.priority.value, by: staff.name,
    };
    (a.tasks = a.tasks || []).push(nt);
    touch(a, { icon: "task", title: "Task added", desc: nt.task });
    assignees.forEach(n => notifyStaff(n, `New task assigned: "${nt.task}" on ${a.name} (due ${amsFmtDate(nt.due)}${nt.dueTime ? " " + nt.dueTime : ""})`));
    watchers.forEach(n => notifyStaff(n, `You're watching task "${nt.task}" on ${a.name}`));
    if (assignees.includes("Applicant")) {
      // task goes to the applicant — simulate the email notification
      const rec = { appId: a.id, appName: a.name, to: a.applicantEmail || a.portalData?.email || "applicant",
        subject: `New task assigned – ${a.name}`, tpl: "Task reminder",
        body: `Dear ${a.applicantName || "Applicant"},\n\nA new task has been assigned to you:\n\n"${nt.task}"${nt.desc ? " — " + nt.desc : ""}\n\nDue date: ${amsFmtDate(nt.due)}${nt.dueTime ? " " + nt.dueTime : ""}. Please complete it in your applicant dashboard.\n\nBest regards,\nKII Team`,
        by: staff.name, kind: "task" };
      amsLogMessage(rec);
      (a.messages = a.messages || []).unshift({ ...rec, date: new Date().toISOString() });
    }
    saveAndReload(a);
  });
  /* checklist item toggles */
  $$ams("[data-tchk]", body).forEach(cb => cb.addEventListener("change", () => {
    const [id, i] = cb.dataset.tchk.split("|");
    const t = (a.tasks || []).find(x => x.id === id);
    const it = t && t.checklist && t.checklist[+i];
    if (!it) return;
    it.done = cb.checked; it.doneBy = cb.checked ? staff.name : null;
    it.doneAt = cb.checked ? new Date().toISOString() : null;
    if (cb.checked && t.checklist.every(c => c.done)) {
      touch(a, { icon: "task", title: "Checklist complete", desc: `All items done on "${t.task}"` });
      notifyAssignee(t, `Checklist complete on task "${t.task}" (${a.name})`, true);
    }
    saveAndReload(a);
  }));
  $$ams(".task-status", body).forEach(s => s.addEventListener("change", () => {
    const t = (a.tasks || []).find(x => x.id === s.dataset.task);
    if (t) { t.status = s.value; saveAndReload(a); }
  }));
  bindUploadViewers(body);
}

/* ----- Milestones tab: deliverables, funding tranches, progress reports ----- */
const MS_CHIP = { "Planned": "chip-open", "Report submitted": "chip-pending", "Approved": "chip-done", "Revision needed": "chip-rejected" };
function tabMilestones(a, body) {
  const list = a.milestones || [];
  const canManage = can("edit_applicants") || can("manage_financials");
  const planned = list.reduce((s, m) => s + (+m.tranche || 0), 0);
  const released = list.filter(m => m.status === "Approved").reduce((s, m) => s + (+m.tranche || 0), 0);
  const plan = a.application?.support?.milestones?.map(m => `Month ${m.month}: ${m.milestone}`).join("\n") || a.application?.supporting?.milestonesPlan;
  body.innerHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(4,1fr)">
      ${statCard("#2563eb", "#dbeafe", IC.task, list.length, "Milestones")}
      ${statCard("#15803d", "#d1fae5", IC.shield, list.filter(m => m.status === "Approved").length, "Approved")}
      ${statCard("#b45309", "#fef3c7", IC.doc, list.filter(m => m.status === "Report submitted").length, "Reports to review")}
      ${statCard("#0f766e", "#ccfbf1", IC.money, amsMoney(released), "Tranches released", "of " + amsMoney(planned) + " planned")}
    </div>
    ${plan ? `<div class="ams-card"><h3>Applicant's proposed 12-month plan</h3><div class="sub2" style="white-space:pre-wrap">${escA(plan)}</div></div>` : ""}
    <div class="ams-card">
      <div class="page-head-row"><div><h3 style="margin:0">Project Milestones</h3>
        <div class="page-sub" style="margin:3px 0 0">Each tranche is released only after the applicant's progress report is approved.</div></div>
        ${canManage ? `<button class="abtn sm" id="toggleMsForm">${IC.plus} Add Milestone</button>` : ""}</div>
      <div id="msFormWrap" class="hidden" style="margin-top:12px">${canManage ? `<form id="msForm" class="inline-form">
        <div class="grid-2">
          <div><label>Milestone</label><input name="title" required placeholder="e.g. Working prototype tested"></div>
          <div><label>Due date</label><input type="date" name="due" required></div>
          <div><label>Deliverable / evidence required</label><input name="deliverable" placeholder="e.g. test report + demo video"></div>
          <div><label>Funding tranche ($)</label><input type="number" name="tranche" min="0" value="0"></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">Add Milestone</button>
      </form>` : ""}</div>
      ${msFlowStrip(list.map(m => ({ label: m.title, sub: m.status + (m.due ? " · " + amsFmtDate(m.due) : ""), done: m.status === "Approved" })))}
      <table class="tbl"><thead><tr><th>Milestone</th><th>Due</th><th>Tranche</th><th>Status</th><th>Progress report</th>${canManage ? "<th>Actions</th>" : ""}</tr></thead><tbody>
      ${list.map(m => `<tr>
        <td><b>${escA(m.title)}</b>${m.deliverable ? `<div class="sub2">Evidence: ${escA(m.deliverable)}</div>` : ""}</td>
        <td>${m.status !== "Approved" && daysUntil(m.due) < 0 ? `<span style="color:#dc2626">${amsFmtDate(m.due)}</span>` : amsFmtDate(m.due)}</td>
        <td>${amsMoney(m.tranche)}</td>
        <td><span class="chip ${MS_CHIP[m.status] || "chip-stage"}">${escA(m.status)}</span></td>
        <td class="sub2">${m.report ? `${escA(m.report.text)}<br><i>${amsFmtDate(m.report.date)}</i>` : "—"}
          ${m.reviewNote ? `<div style="color:#7c3aed">KII: ${escA(m.reviewNote)}</div>` : ""}</td>
        ${canManage ? `<td>${m.status === "Report submitted" ? `<button class="abtn sm" data-ms-ok="${m.id}">Approve</button>
          <button class="abtn ghost sm" data-ms-rev="${m.id}">Request changes</button>` : ""}</td>` : ""}
      </tr>`).join("") || `<tr><td colspan="6"><div class="empty-state">No milestones yet. Add them once the project is accepted.</div></td></tr>`}
      </tbody></table>
    </div>`;
  const tg = $ams("#toggleMsForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#msFormWrap", body).classList.toggle("hidden"));
  const f = $ams("#msForm", body);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    (a.milestones = a.milestones || []).push({ id: amsUid("ms"), title: f.title.value.trim(), due: f.due.value,
      deliverable: f.deliverable.value.trim(), tranche: +f.tranche.value || 0, status: "Planned" });
    touch(a, { icon: "task", title: "Milestone added", desc: `${f.title.value.trim()} (due ${amsFmtDate(f.due.value)})` });
    saveAndReload(a);
  });
  $$ams("[data-ms-ok]", body).forEach(b => b.addEventListener("click", () => {
    const m = list.find(x => x.id === b.dataset.msOk);
    if (!m || !confirm(`Approve "${m.title}" and release the ${amsMoney(m.tranche)} tranche?`)) return;
    m.status = "Approved"; m.approvedBy = staff.name; m.approvedAt = new Date().toISOString(); m.reviewNote = "";
    a.committed = (a.committed || 0) + (+m.tranche || 0);
    touch(a, { icon: "pr", title: "Milestone approved — tranche released", desc: `${m.title}: ${amsMoney(m.tranche)}` });
    const doneN = list.filter(x => x.status === "Approved").length;
    a.progress = Math.max(a.progress || 0, Math.round(doneN / list.length * 100));
    saveAndReload(a);
  }));
  $$ams("[data-ms-rev]", body).forEach(b => b.addEventListener("click", () => {
    const m = list.find(x => x.id === b.dataset.msRev);
    const note = m && prompt(`What should the applicant change in the report for "${m.title}"?`);
    if (!note) return;
    m.status = "Revision needed"; m.reviewNote = note;
    touch(a, { icon: "task", title: "Milestone report returned", desc: `${m.title}: ${note}` });
    saveAndReload(a);
  }));
}

/* ----- KPIs tab — KII Innovator KPI Evaluation Sheet (auto-scored per the official guideline) ----- */
const pctNum = (v) => { v = parseFloat(v); if (isNaN(v)) return 0; return v > 1 ? v : v * 100; };
const KPI_SECTIONS = [
  { id: "A", title: "INNOVATION VIABILITY", max: 30, groups: [
    { id: "a1", title: "A1. Technical Development Stage", cols: ["Stage", "Assessment", "Points"], rows: [
      { k: "a1_stage", label: "Current stage of the innovation", type: "select", ptsMax: 12,
        opts: { "Concept": 2, "Prototype": 4, "Pilot": 7, "Market-ready": 10, "Scaling": 12 } } ] },
    { id: "a2", title: "A2. Problem–Solution Fit", cols: ["Criterion", "Measurement", "Points"], rows: [
      { k: "a2_validation", label: "Problem Validation", type: "number", ptsMax: 3, hint: "number of interviews (50+ → 3)",
        calc: v => v >= 50 ? 3 : v >= 20 ? 2 : v >= 10 ? 1 : 0 },
      { k: "a2_effectiveness", label: "Solution Effectiveness", type: "decimal", ptsMax: 3, hint: "decimal, e.g. 0.30 = 30% improvement",
        calc: v => { const p = pctNum(v); return p > 50 ? 3 : p >= 25 ? 2 : p >= 10 ? 1 : 0; } },
      { k: "a2_adoption", label: "Target User Adoption", type: "decimal", ptsMax: 4, hint: "decimal, e.g. 0.60 = 60% willing",
        calc: v => { const p = pctNum(v); return p > 75 ? 4 : p >= 50 ? 3 : p >= 25 ? 2 : p >= 10 ? 1 : 0; } } ] },
    { id: "a3", title: "A3. Intellectual Property & Competitive Advantage", cols: ["Indicator", "Status", "Points"], rows: [
      { k: "a3_ip", label: "IP Documentation", type: "select", ptsMax: 3,
        opts: { "Filed/Registered": 3, "In process": 2, "Documented": 1, "None": 0 } },
      { k: "a3_unique", label: "Unique Technology / Approach", type: "select", ptsMax: 3,
        opts: { "Highly Unique": 3, "Moderately Unique": 2, "Some Uniqueness": 1, "Not Unique": 0 } },
      { k: "a3_barriers", label: "Barriers to Replication", type: "select", ptsMax: 2,
        opts: { "Strong Barriers": 2, "Some Barriers": 1, "No Barriers": 0 } } ] } ] },
  { id: "B", title: "MARKET VALIDATION", max: 25, groups: [
    { id: "b1", title: "B1. Customer Traction", cols: ["Metric", "Count / Amount", "Points"], rows: [
      { k: "b1_users", label: "Active Users / Customers", type: "number", ptsMax: 5, hint: "1 pt per 20 users",
        calc: v => Math.min(Math.floor(v / 20), 5) },
      { k: "b1_pilots", label: "Pilot Sites / Partners", type: "number", ptsMax: 4, hint: "2 pts per site",
        calc: v => Math.min(v * 2, 4) },
      { k: "b1_paying", label: "Paying Customers", type: "number", ptsMax: 3, hint: "1 pt per customer",
        calc: v => Math.min(v, 3) } ] },
    { id: "b2", title: "B2. Revenue & Financial Sustainability", cols: ["Metric", "Amount", "Points"], rows: [
      { k: "b2_revenue", label: "Total Revenue (USD)", type: "number", ptsMax: 5, hint: "1 pt per $2,000",
        calc: v => Math.min(Math.floor(v / 2000), 5) },
      { k: "b2_recovery", label: "Cost Recovery Rate", type: "decimal", ptsMax: 3, hint: "decimal, e.g. 0.55 = 55%",
        calc: v => { const p = pctNum(v); return p > 50 ? 3 : p >= 25 ? 2 : p >= 10 ? 1 : 0; } } ] },
    { id: "b3", title: "B3. Market Size & Growth Potential", cols: ["Factor", "Assessment", "Points"], rows: [
      { k: "b3_size", label: "Addressable Market Size", type: "select", ptsMax: 2, opts: { "Large": 2, "Medium": 1, "Small": 0 } },
      { k: "b3_growth", label: "Market Growth Rate", type: "select", ptsMax: 2, opts: { "Growing": 2, "Stable": 1, "Declining": 0 } },
      { k: "b3_expansion", label: "Expansion Potential", type: "select", ptsMax: 1, opts: { "Multi-sector/regional": 1, "Single sector/local": 0 } } ] } ] },
  { id: "C", title: "IMPACT POTENTIAL", max: 25, groups: [
    { id: "c1", title: "C1. Beneficiary Reach", cols: ["Metric", "Number", "Points"], rows: [
      { k: "c1_direct", label: "Direct Beneficiaries (current)", type: "number", ptsMax: 5, hint: "1 pt per 50 people",
        calc: v => Math.min(Math.floor(v / 50), 5) },
      { k: "c1_projected", label: "Projected Beneficiaries (12 months)", type: "number", ptsMax: 5, hint: "1 pt per 200 people",
        calc: v => Math.min(Math.floor(v / 200), 5) } ] },
    { id: "c2", title: "C2. Measurable Outcomes", kind: "outcome",
      cols: ["Outcome", "Baseline %", "Current %", "% Improvement", "Points"], rows: [
      { k: "c2_o1", ptsMax: 5 }, { k: "c2_o2", ptsMax: 5 } ] },
    { id: "c3", title: "C3. Social & Economic Impact", cols: ["Impact Area", "Measurement", "Points"], rows: [
      { k: "c3_jobs", label: "Jobs Created", type: "number", ptsMax: 3, hint: "1 pt per job",
        calc: v => Math.min(v, 3) },
      { k: "c3_multiplier", label: "Economic Multiplier", type: "select", ptsMax: 1,
        opts: { "Enables income generation for others": 1, "Direct only": 0 } },
      { k: "c3_krg", label: "Alignment with KRG Priorities", type: "select", ptsMax: 1,
        opts: { "High": 1, "Medium": 0.5, "Low": 0 } } ] } ] },
  { id: "D", title: "TEAM & EXECUTION", max: 20, groups: [
    { id: "d1", title: "D1. Team Capacity", cols: ["Factor", "Measurement", "Points"], rows: [
      { k: "d1_size", label: "Core Team Size", type: "number", ptsMax: 3, hint: "1 pt per member",
        calc: v => Math.min(v, 3) },
      { k: "d1_expertise", label: "Relevant Expertise", type: "select", ptsMax: 3,
        opts: { "Technical + Business": 3, "One area": 2, "Neither": 0 } },
      { k: "d1_time", label: "Time Commitment", type: "select", ptsMax: 2,
        opts: { "Full-time": 2, "Part-time": 1, "Sporadic": 0 } } ] },
    { id: "d2", title: "D2. Milestone Achievement Rate", kind: "rate",
      cols: ["Metric", "Value", "Points"], rows: [
      { k: "d2_done", label: "Milestones Completed", type: "number" },
      { k: "d2_plan", label: "Milestones Planned", type: "number" },
      { k: "d2_rate", label: "Achievement Rate", type: "auto", ptsMax: 7, hint: "1 pt per 15% completion rate" } ] },
    { id: "d3", title: "D3. KII Support Utilization", cols: ["Support Type", "Level / Status", "Points"], rows: [
      { k: "d3_mentorship", label: "Mentorship Engagement", type: "select", ptsMax: 2,
        opts: { "Regular": 2, "Occasional": 1, "Rare": 0 } },
      { k: "d3_training", label: "Training / Workshops Attended", type: "select", ptsMax: 2,
        opts: { "3+ sessions": 2, "1-2 sessions": 1, "None": 0 } },
      { k: "d3_network", label: "Network Connections Used", type: "select", ptsMax: 1,
        opts: { "Yes": 1, "No": 0 } } ] } ] },
];
/* official rating bands: 80+ Excellent | 60-79 Good | 40-59 Developing | 20-39 At Risk | 0-19 Critical */
const kpiVerdict = (pct) =>
  pct >= 80 ? ["Excellent — Priority support; investment-ready", "#15803d", "#dcfce7"] :
  pct >= 60 ? ["Good — Continue support; monitor progress", "#166534", "#d1fae5"] :
  pct >= 40 ? ["Developing — Targeted interventions; improvement plan", "#b45309", "#fef3c7"] :
  pct >= 20 ? ["At Risk — Intensive support or pivot required", "#c2410c", "#ffedd5"] :
              ["Critical — Exit consideration; major restructuring", "#b91c1c", "#fee2e2"];
const kpiSecRating = (pct) =>
  pct >= 80 ? "Excellent" : pct >= 60 ? "Good" : pct >= 40 ? "Developing" : pct >= 20 ? "At Risk" : "Critical";
const kpiOutcomePts = (imp) => imp > 50 ? 5 : imp >= 30 ? 4 : imp >= 15 ? 3 : imp >= 5 ? 2 : imp > 0 ? 1 : 0;
/* management decision matrix — recommended actions per rating */
const KPI_ACTIONS = {
  "Excellent": ["Priority for advanced support", "Investment readiness assessment", "Showcase for funders / media", "Peer mentoring opportunities"],
  "Good": ["Continue current support level", "Focus on weak areas", "Quarterly progress reviews", "Consider for acceleration programs"],
  "Developing": ["Targeted intervention plan", "Increase mentorship frequency", "Address specific gaps", "Set 90-day improvement goals"],
  "At Risk": ["Intensive support required", "Consider pivot options", "Monthly check-ins", "Decision point in 6 months"],
  "Critical": ["Exit consideration", "Major restructuring needed", "Bi-weekly reviews", "3-month decision deadline"],
};
const KPI_SEC_RECS = [
  { id: "A", min: 15, max: 30, rec: "Technical development support; prototype funding; expert consultation" },
  { id: "B", min: 12, max: 25, rec: "Business model coaching; customer development support; pilot site facilitation" },
  { id: "C", min: 12, max: 25, rec: "Impact measurement training; beneficiary engagement support; outcome tracking systems" },
  { id: "D", min: 10, max: 20, rec: "Team building support; skill training; time management coaching; co-founder matching" },
];
function kpiRecommendations(latest) {
  const rating = (latest.rating || "").split(" — ")[0];
  const weak = KPI_SEC_RECS.filter(w => (latest.sections?.[w.id] || 0) < w.min);
  return `<div class="kpi-recs">
    <b>Recommended actions — ${escA(rating)}:</b>
    <ul>${(KPI_ACTIONS[rating] || []).map(x => `<li>${x}</li>`).join("")}</ul>
    ${weak.length ? `<b>Section gaps — suggested support:</b>
      <ul>${weak.map(w => `<li><b>Section ${w.id} (${latest.sections[w.id]}/${w.max}):</b> ${w.rec}</li>`).join("")}</ul>` :
      `<div class="sub2">All sections are above their minimum thresholds.</div>`}
  </div>`;
}

function tabKPIs(a, body) {
  const sheets = a.kpiSheets || [];
  const latest = sheets[0];
  const vals = latest?.values || {};
  const ms = a.milestones || [];
  const msPlanned = ms.length;
  const msDone = ms.filter(m => /^(Approved|Done|Completed)$/i.test(m.status || "")).length;
  const editable = can("evaluate") || can("edit_applicants");

  const valInput = (r) => {
    const v = vals["v_" + r.k] ?? (r.k === "d2_done" ? msDone : r.k === "d2_plan" ? msPlanned : "");
    if (r.type === "select") return `<select name="v_${r.k}"><option value="">—</option>${Object.keys(r.opts).map(o =>
      `<option ${v === o ? "selected" : ""}>${o}</option>`).join("")}</select>`;
    if (r.type === "number" || r.type === "decimal") return `<input type="number" name="v_${r.k}" min="0" step="any" value="${escA(v)}">`;
    return `<input type="text" name="v_${r.k}" value="${escA(v)}">`;
  };
  const ptsCell = (r) => `<td><b data-pts="${r.k}">0</b><span class="sub2">/${r.ptsMax}</span>${r.hint ? `<div class="sub2">${r.hint}</div>` : ""}</td>`;

  const rowHtml = (g, r) => {
    if (g.kind === "outcome") return `<tr>
      <td><input type="text" name="v_${r.k}_name" value="${escA(vals["v_" + r.k + "_name"] ?? "")}" placeholder="Outcome ${r.k.slice(-1)}"></td>
      <td><input type="number" name="v_${r.k}_base" min="0" max="100" value="${escA(vals["v_" + r.k + "_base"] ?? "")}"></td>
      <td><input type="number" name="v_${r.k}_cur" min="0" max="100" value="${escA(vals["v_" + r.k + "_cur"] ?? "")}"></td>
      <td data-imp="${r.k}">—</td>
      ${ptsCell(r)}</tr>`;
    if (r.type === "auto") return `<tr><td>${r.label}</td><td><b data-imp="rate">—</b></td>${ptsCell(r)}</tr>`;
    return `<tr><td>${r.label}</td><td>${valInput(r)}</td>${ptsCell(r)}</tr>`;
  };

  const summary = latest ? `
    <div class="ams-card"><h3>Overall Evaluation Summary <span class="sub2">— latest sheet, ${amsFmtDate(latest.date)} by ${escA(latest.by)}</span></h3>
      <table class="tbl"><thead><tr><th>Section</th><th>Score</th><th>Max</th><th>% Score</th><th>Rating</th></tr></thead><tbody>
      ${KPI_SECTIONS.map(s => { const sc = latest.sections?.[s.id] || 0; const pct = Math.round(sc / s.max * 100);
        return `<tr><td><b>${s.id}. ${s.title}</b></td><td>${sc}</td><td>${s.max}</td><td>${pct}%</td><td>${kpiSecRating(pct)}</td></tr>`; }).join("")}
      <tr style="font-weight:700"><td>TOTAL SCORE</td><td>${latest.total}</td><td>100</td><td>${latest.pct}%</td>
        <td><span class="chip" style="background:${kpiVerdict(latest.pct)[2]};color:${kpiVerdict(latest.pct)[1]}">${kpiVerdict(latest.pct)[0]}</span></td></tr>
      </tbody></table>
      ${kpiRecommendations(latest)}</div>` :
    `<div class="ams-card"><div class="empty-state">No KPI evaluation sheet has been completed yet${editable ? " — fill in the sheet below" : ""}.</div></div>`;

  const history = sheets.length > 1 ? `
    <div class="ams-card"><h3>Evaluation History</h3>
      <table class="tbl"><thead><tr><th>Date</th><th>Evaluator</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Total</th><th>Rating</th></tr></thead><tbody>
      ${sheets.map(s => `<tr><td>${amsFmtDate(s.date)}</td><td>${escA(s.by)}</td>
        ${KPI_SECTIONS.map(x => `<td>${s.sections?.[x.id] || 0}</td>`).join("")}
        <td><b>${s.total}</b></td><td>${escA(s.rating)}</td></tr>`).join("")}
      </tbody></table></div>` : "";

  body.innerHTML = `
    ${summary}
    ${editable ? `<div class="ams-card"><h3>KII Innovator KPI Evaluation Sheet ${latest ? `<span class="sub2">— re-evaluate (previous total ${latest.total}/100)</span>` : ""}</h3>
      <div class="sub2" style="margin-bottom:6px">Enter measurements only — points, subtotals and the total score are calculated automatically per the KII scoring guideline.</div>
      <form id="kpiForm" class="inline-form">
      ${KPI_SECTIONS.map(s => `
        <div class="kpi-sec"><div class="kpi-sec-head"><b>SECTION ${s.id}: ${s.title}</b><span>max ${s.max} pts</span></div>
        ${s.groups.map(g => `
          <div class="kpi-grp"><div class="kpi-grp-title">${g.title}</div>
          <table class="tbl kpi"><thead><tr>${g.cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>
            ${g.rows.map(r => rowHtml(g, r)).join("")}
            <tr class="kpi-sub"><td colspan="${g.cols.length - 1}"><b>Sub Total</b></td><td><b data-sub="${g.id}">0</b></td></tr>
          </tbody></table></div>`).join("")}
        <div class="kpi-sec-total">Section ${s.id} Grand Total: <b data-sec="${s.id}">0</b> / ${s.max}</div>
        </div>`).join("")}
      <div class="kpi-total-bar">TOTAL SCORE: <b id="kpiGrand">0</b>/100 — <b id="kpiPct">0%</b>
        <span class="chip" id="kpiVerdictChip"></span></div>
      <label>Evaluator notes &amp; evidence rationale <span class="muted">(document sources/evidence for subjective scores)</span></label>
      <textarea name="kpiNotes" rows="2">${escA(latest?.notes || "")}</textarea>
      <button class="abtn sm" style="margin-top:12px">Save KPI Evaluation Sheet</button>
      </form></div>` : ""}
    ${history}`;

  const f = $ams("#kpiForm", body);
  if (!f) return;
  const rawVal = (n) => f.querySelector(`[name="${n}"]`)?.value ?? "";
  const num = (n) => parseFloat(rawVal(n)) || 0;
  const rowPts = (r) => {
    if (r.opts) return r.opts[rawVal("v_" + r.k)] ?? 0;
    if (r.calc) return r.calc(num("v_" + r.k));
    if (r.k.startsWith("c2_")) {
      const imp = num("v_" + r.k + "_cur") - num("v_" + r.k + "_base");
      return (rawVal("v_" + r.k + "_base") === "" && rawVal("v_" + r.k + "_cur") === "") ? 0 : kpiOutcomePts(imp);
    }
    if (r.k === "d2_rate") {
      const plan = num("v_d2_plan");
      return plan ? Math.min(Math.floor(num("v_d2_done") / plan * 100 / 15), 7) : 0;
    }
    return 0;
  };
  const recompute = () => {
    ["c2_o1", "c2_o2"].forEach(k => {
      const b = rawVal("v_" + k + "_base"), c = rawVal("v_" + k + "_cur");
      const cell = f.querySelector(`[data-imp="${k}"]`);
      if (cell) cell.textContent = (b !== "" || c !== "") ? Math.round((parseFloat(c) || 0) - (parseFloat(b) || 0)) + "%" : "—";
    });
    const done = num("v_d2_done"), plan = num("v_d2_plan");
    const rc = f.querySelector('[data-imp="rate"]');
    if (rc) rc.textContent = plan ? Math.round(done / plan * 100) + "%" : "—";
    const secTotals = {}, points = {};
    let grand = 0;
    for (const s of KPI_SECTIONS) {
      let sec = 0;
      for (const g of s.groups) {
        let sub = 0;
        for (const r of g.rows) {
          if (r.ptsMax == null) continue;           // pure input rows (milestone counts) score nothing themselves
          const p = Math.min(rowPts(r), r.ptsMax);
          points[r.k] = p;
          const cell = f.querySelector(`[data-pts="${r.k}"]`);
          if (cell) cell.textContent = p % 1 ? p.toFixed(1) : p;
          sub += p;
        }
        const c = f.querySelector(`[data-sub="${g.id}"]`); if (c) c.textContent = sub % 1 ? sub.toFixed(1) : sub;
        sec += sub;
      }
      sec = Math.min(sec, s.max);
      secTotals[s.id] = sec; grand += sec;
      const c = f.querySelector(`[data-sec="${s.id}"]`); if (c) c.textContent = sec % 1 ? sec.toFixed(1) : sec;
    }
    const pct = Math.round(grand);
    $ams("#kpiGrand", f).textContent = grand % 1 ? grand.toFixed(1) : grand;
    $ams("#kpiPct", f).textContent = pct + "%";
    const chip = $ams("#kpiVerdictChip", f);
    const [txt, fg, bg] = kpiVerdict(pct);
    chip.textContent = txt; chip.style.background = bg; chip.style.color = fg;
    return { secTotals, points, grand, pct };
  };
  f.addEventListener("input", recompute);
  f.addEventListener("change", recompute);
  recompute();
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const { secTotals, points, grand, pct } = recompute();
    const values = {};
    f.querySelectorAll("input[name^='v_'], select[name^='v_']").forEach(el => values[el.name] = el.value);
    const rating = kpiVerdict(pct)[0];
    (a.kpiSheets = a.kpiSheets || []).unshift({
      id: amsUid("kpi"), date: new Date().toISOString(), by: staff.name,
      values, points, sections: secTotals, total: grand, pct, rating,
      notes: f.kpiNotes.value.trim(),
    });
    a.kpis = {
      technical: Math.round(secTotals.A / 30 * 100),
      business: Math.round(secTotals.B / 25 * 100),
      market: Math.round(secTotals.C / 25 * 100),
      team: Math.round(secTotals.D / 20 * 100),
    };
    touch(a, { icon: "eval", title: "KPI evaluation sheet completed", desc: `Total ${grand}/100 (${pct}%) — ${rating}` });
    amsNotifyRole("admin_manager", `KPI evaluation for "${a.name}": ${grand}/100 (${pct}%) — ${rating}.`,
      `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=kpis`);
    saveAndReload(a);
  });
}

/* ----- Evaluations tab: weighted rubric, conflict-of-interest, recommendation ----- */
const RUBRIC = [
  { k: "innovation", label: "Innovation & novelty", w: 20, hint: "How new is the idea compared with existing solutions?" },
  { k: "technical", label: "Technical feasibility & excellence", w: 20, hint: "Is the approach sound and achievable at the stated TRL?" },
  { k: "market", label: "Market potential & business model", w: 20, hint: "Is there a real customer need and a credible path to revenue or sustainability?" },
  { k: "impact", label: "Social / economic impact", w: 15, hint: "Benefit to Kurdistan, communities and the SDGs." },
  { k: "team", label: "Team capacity & leadership", w: 15, hint: "Can the team deliver the milestones?" },
  { k: "fit", label: "Fit with KII scope & value for money", w: 10, hint: "Is the requested budget reasonable for the expected results?" },
];
const RECOMMENDATIONS = ["Strongly recommend", "Recommend", "Recommend with conditions", "Do not recommend"];
const evalTotal = (e) => e.total != null ? e.total : e.score != null ? Math.round(e.score * 20) : null;
function rubricTotal(scores) {
  return Math.round(RUBRIC.reduce((s, c) => s + ((+scores[c.k] || 0) / 5) * c.w, 0));
}

function tabEvals(a, body) {
  const done = (a.evaluations || []).filter(e => e.status === "Completed" && evalTotal(e) != null);
  const mine = (a.evaluations || []).find(e => e.staffId === staff.id);
  const totals = done.map(evalTotal);
  const avg = totals.length ? Math.round(totals.reduce((s, x) => s + x, 0) / totals.length) : null;
  const spread = totals.length > 1 ? Math.max(...totals) - Math.min(...totals) : 0;
  const critAvg = (k) => {
    const xs = done.filter(e => e.scores && e.scores[k] != null).map(e => +e.scores[k]);
    return xs.length ? (xs.reduce((s, x) => s + x, 0) / xs.length).toFixed(1) : "—";
  };

  body.innerHTML = `
    ${done.length ? `<div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">
      ${statCard("#2563eb", "#dbeafe", IC.eval, avg + "/100", "Average Score", done.length + " evaluation(s)")}
      ${statCard(spread > 25 ? "#dc2626" : "#15803d", spread > 25 ? "#fee2e2" : "#d1fae5", IC.alertc, spread, "Score Spread", spread > 25 ? "Reviewers disagree — discuss before deciding" : "Reviewers broadly agree")}
      ${statCard("#7c3aed", "#ede9fe", IC.shield, done.filter(e => /^(Strongly recommend|Recommend)/.test(e.recommendation || "")).length + "/" + done.length, "Recommend", "evaluators recommending support")}
    </div>
    <div class="ams-card"><h3>Score by Criterion (average of 1–5)</h3>
      ${RUBRIC.map(c => pbarRow(`${c.label} (weight ${c.w}%)`, critAvg(c.k) === "—" ? 0 : Math.round(critAvg(c.k) / 5 * 100), "#3b82f6")).join("")}
    </div>` : ""}

    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">Expert Evaluations</h3>
        ${can("evaluate") && !mine ? `<button class="abtn sm" id="toggleEvalForm">${IC.plus} Submit My Evaluation</button>` : ""}
        ${mine ? `<span class="sub2">You ${mine.status === "Recused" ? "declared a conflict of interest" : "submitted your evaluation"} on ${amsFmtDate(mine.date)}.</span>` : ""}</div>
      <div id="evalFormWrap" class="hidden" style="margin-top:12px">${can("evaluate") && !mine ? `<form id="evalForm" class="inline-form">
        <div class="coi-box">
          <b>Conflict of interest declaration</b>
          <label class="inline-check"><input type="radio" name="coi" value="none"> I have no personal, financial or professional relationship with this applicant or project.</label>
          <label class="inline-check"><input type="radio" name="coi" value="conflict"> I have a conflict of interest and will not evaluate this application (recuse).</label>
        </div>
        <div id="rubricFields">
          <table class="tbl rubric"><thead><tr><th>Criterion</th><th>Weight</th><th>Score (1 = poor … 5 = excellent)</th></tr></thead><tbody>
          ${RUBRIC.map(c => `<tr><td><b>${c.label}</b><div class="sub2">${c.hint}</div></td><td>${c.w}%</td>
            <td><div class="score-pick">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="s_${c.k}" value="${n}"><span>${n}</span></label>`).join("")}</div></td></tr>`).join("")}
          </tbody></table>
          <div class="sub2" style="margin:6px 0">Weighted total: <b id="rubricTotal">0</b>/100</div>
          <div class="grid-2">
            <div><label>Recommendation</label><select name="recommendation"><option value="">Select…</option>${RECOMMENDATIONS.map(r => `<option>${r}</option>`).join("")}</select></div>
            <div><label>Suggested support amount ($, optional)</label><input type="number" name="suggestedAmount" min="0"></div>
          </div>
          <label>Strengths</label><textarea name="strengths" rows="2"></textarea>
          <label>Weaknesses / risks</label><textarea name="weaknesses" rows="2"></textarea>
          <label>Comments & recommendations for the applicant / committee</label><textarea name="notes" rows="3"></textarea>
        </div>
        <button class="abtn sm" style="margin-top:10px">Submit Evaluation</button>
      </form>` : ""}</div>
      <table class="tbl"><thead><tr><th>Expert</th><th>Date</th><th>Total</th><th>Recommendation</th><th>Status</th><th>Comments</th></tr></thead><tbody>
      ${(a.evaluations || []).map(e => `<tr>
        <td><b>${escA(e.expert)}</b></td><td>${amsFmtDate(e.date)}</td>
        <td>${evalTotal(e) != null ? `<b>${evalTotal(e)}/100</b>` : "—"}</td>
        <td>${escA(e.recommendation || "—")}</td>
        <td>${chipStatus(e.status)}</td>
        <td class="sub2">${e.strengths ? "<b>+</b> " + escA(e.strengths) + "<br>" : ""}${e.weaknesses ? "<b>−</b> " + escA(e.weaknesses) + "<br>" : ""}${escA(e.notes || "")}</td>
      </tr>`).join("") || '<tr><td colspan="6"><div class="empty-state">No evaluations yet.</div></td></tr>'}
      </tbody></table>
    </div>`;
  const tg = $ams("#toggleEvalForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#evalFormWrap", body).classList.toggle("hidden"));
  const f = $ams("#evalForm", body);
  if (!f) return;
  const readScores = () => Object.fromEntries(RUBRIC.map(c => [c.k, +(f.querySelector(`[name="s_${c.k}"]:checked`)?.value || 0)]));
  f.addEventListener("change", () => {
    $ams("#rubricTotal", f).textContent = rubricTotal(readScores());
    const conflict = f.querySelector('[name="coi"]:checked')?.value === "conflict";
    $ams("#rubricFields", f).classList.toggle("hidden", conflict);
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const coi = f.querySelector('[name="coi"]:checked')?.value;
    if (!coi) { alert("Please complete the conflict-of-interest declaration first."); return; }
    const expert = `${staff.name} (${staff.title || ROLES[staff.role]?.label || ""})`;
    const link = `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=evaluations`;
    if (coi === "conflict") {
      (a.evaluations = a.evaluations || []).unshift({ id: amsUid("e"), staffId: staff.id, expert, date: new Date().toISOString(), status: "Recused", notes: "Declared a conflict of interest." });
      touch(a, { icon: "eval", title: "Evaluator recused (conflict of interest)", desc: expert });
      amsNotifyRole("admin_manager", `${staff.name} declared a conflict of interest on "${a.name}" — please assign another expert.`, link);
      saveAndReload(a); return;
    }
    const scores = readScores();
    if (RUBRIC.some(c => !scores[c.k])) { alert("Please score every criterion."); return; }
    if (!f.recommendation.value) { alert("Please choose a recommendation."); return; }
    const total = rubricTotal(scores);
    (a.evaluations = a.evaluations || []).unshift({
      id: amsUid("e"), staffId: staff.id, expert, date: new Date().toISOString(),
      scores, total, recommendation: f.recommendation.value, suggestedAmount: +f.suggestedAmount.value || null,
      strengths: f.strengths.value.trim(), weaknesses: f.weaknesses.value.trim(), notes: f.notes.value.trim(),
      coi: "none", status: "Completed",
    });
    touch(a, { icon: "eval", title: "Expert evaluation completed", desc: `${total}/100 — ${f.recommendation.value}` });
    amsNotifyRole("admin_manager", `Evaluation completed for "${a.name}": ${total}/100, ${f.recommendation.value}.`, link);
    saveAndReload(a);
  });
}

/* ----- Documents tab ----- */
/* ----- Application tab — full applicant submission (read-only) ----- */
const APP_SEC_LABELS = {
  instruction: "Instructions", personal: "Personal Background", education: "Education History",
  supporting: "Supporting & Project Information", video: "Video Statement",
  nondegree: "Non-Degree Studies & Experiences", interest: "Area of Scientific Interest",
  duration: "Duration of Project", examscore: "Exam Score", examdocs: "Exam Documents",
  travel: "Travel Information", kii: "Relationship with KII", recommendations: "Recommendations",
};
const fmtBytes = n => !n ? "—" : n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
const camelLbl = k => escA(k.replace(/_?\d+$/, "").replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()).trim());

const FIELD_LABELS = {
  levelOther: "Other degree", currentlyStudying: "Currently studying here",
  tmPhone: "Phone", tmResponsibilities: "Responsibilities", roleOther: "Role / responsibilities",
  completionValue: "Completion duration", completionUnit: "Completion unit", estCompletion: "Estimated time to complete",
  trl: "Technology readiness (TRL)", ipStatus: "IP status", ipOwner: "IP owner", legalEntity: "Legal entity",
  sdgs: "UN SDGs", milestonesPlan: "12-month milestones", targetCustomers: "Target customers",
  competitors: "Competitors & advantage", explain: "Project explanation", agreeApp: "Accepted application terms",
  agreeFee: "Accepted confirmation fee terms", hsSchool: "High school", fieldOfStudy: "Field of study",
  rcName: "Name", rcEmail: "Email", rcRelation: "Relationship", tmName: "Name", tmEmail: "Email", tmRole: "Role",
  rqItem: "Item", rqType: "Type", rqQty: "Quantity", rqUnit: "Unit", rqCost: "Cost per unit ($)", rqNote: "Purpose",
  passportNo: "Passport number", primaryCitizenship: "Primary citizenship", dualCitizenship: "Dual citizenship",
};
function appScalarRows(obj) {
  return Object.entries(obj || {})
    .filter(([k, v]) => k !== "files" && k !== "application" && k !== "idx" &&
      (v === null || typeof v !== "object" || (Array.isArray(v) && v.every(x => typeof x !== "object"))))
    .map(([k, v]) => {
      const shown = Array.isArray(v) ? v.join(", ") : v;
      const masked = k === "passportNo" && shown && !can("edit_applicants") ? "•••• " + String(shown).slice(-3) : shown;
      return `<div class="detail-row"><span class="k">${FIELD_LABELS[k] || camelLbl(k)}</span>
      <span class="v" style="white-space:pre-wrap">${masked === true ? "Yes" : masked === false ? "No" : masked === "" || masked == null ? "—" : escA(masked)}</span></div>`;
    })
    .join("");
}
function appFileRows(files) {
  const list = Object.entries(files || {}).flatMap(([key, value]) =>
    (Array.isArray(value) ? value : [value]).filter(m => m && m.name).map(m => [key, m]));
  return list.map(([k, m]) => `<div class="detail-row"><span class="k">${camelLbl(k)}</span>
    <span class="v">${m.fileId
      ? `<a href="#" class="view-upload" data-fid="${escA(m.fileId)}" data-name="${escA(m.name)}">${escA(m.name)}</a>`
      : escA(m.name)}
      <span class="sub2">${fmtBytes(m.size)}</span></span></div>`).join("");
}
function appSubBlocks(obj) {
  return Object.entries(obj || {})
    .filter(([k, v]) => Array.isArray(v) && v.length && typeof v[0] === "object")
    .map(([k, arr]) => `<div class="sub2" style="font-weight:600;margin:12px 0 6px">${camelLbl(k)}</div>` +
      arr.map((item, i) => `<div class="sub-block">
        <div class="sub2" style="font-weight:600;margin-bottom:2px">#${i + 1}</div>
        ${appScalarRows(item)}${appFileRows(item.files)}
      </div>`).join("")).join("");
}
function bindUploadViewers(root) {
  root.addEventListener("click", async (e) => {
    const link = e.target.closest(".view-upload");
    if (!link) return;
    e.preventDefault();
    const file = await KII.getFile(link.dataset.fid);
    if (!file) { alert("File not found in local storage (may have been uploaded before this update)."); return; }
    const url = URL.createObjectURL(file);
    const win = window.open(url, "_blank");
    if (!win) { // popup blocked → download instead
      const aEl = document.createElement("a");
      aEl.href = url; aEl.download = link.dataset.name || "file"; aEl.click();
    }
  });
}
function tabApplication(a, body) {
  if (Array.isArray(a.applicationReview)) {
    const fileLink = m => m.fileId
      ? `<a href="#" class="view-upload merged-file" data-fid="${escA(m.fileId)}" data-name="${escA(m.name)}">${escA(m.name)}</a>`
      : escA(m.name);
    const isEmpty = it => it.rows ? !it.rows.length : it.files ? !it.files.length : !String(it.value ?? "").trim();
    const answerRows = items => items.map(item => {
      const empty = isEmpty(item);
      if (item.rows) {
        if (empty) return `<tr class="is-empty"><th scope="row">${escA(item.label)}</th><td><span class="report-empty">Not provided</span></td></tr>`;
        const textRows = item.rows.map(row => row.filter(x => !x.files));
        const labels = [...new Set(textRows.flatMap(row => row.map(x => x.label)))];
        const attachments = item.rows.flatMap((row, i) => row.filter(x => x.files).flatMap(x =>
          (Array.isArray(x.files) ? x.files : [x.files]).filter(Boolean).map(m => ({ row: i + 1, label: x.label, m }))));
        return `<tr class="report-sub"><td colspan="2"><div class="report-sub-head"><span>${escA(item.label)}</span><span class="report-sub-count">${item.rows.length} row${item.rows.length > 1 ? "s" : ""}</span></div>
          <div class="report-subtable-wrap${labels.length > 4 ? " wide" : ""}"><table class="report-subtable"><thead><tr><th style="width:30px">#</th>${labels.map(l => `<th style="width:${(100 / (labels.length + 0.4)).toFixed(1)}%">${escA(l)}</th>`).join("")}</tr></thead><tbody>
          ${textRows.map((row, i) => `<tr><td>${i + 1}</td>${labels.map(l => { const x = row.find(r => r.label === l);
            return `<td>${!x || isEmpty(x) ? '<span class="report-empty">—</span>' : escA(x.value)}</td>`; }).join("")}</tr>`).join("")}
        </tbody></table></div>
          ${attachments.length ? `<div class="report-attachments">${attachments.map(({ row, label, m }) => `<div class="report-file"><span class="report-file-tag">Row ${row} · ${escA(label)}</span>${fileLink(m)}<small>${m.size ? (m.size / 1048576).toFixed(2) + " MB" : ""}</small></div>`).join("")}</div>` : ""}
        </td></tr>`;
      }
      const cell = item.files
        ? item.files.map(m => `<div class="report-file"><span class="report-file-tag">Attachment</span>${fileLink(m)}<small>${m.size ? (m.size / 1048576).toFixed(2) + " MB" : ""}${Number.isFinite(m.duration) ? ` · ${Math.round(m.duration)} s` : ""}</small></div>`).join("")
        : escA(item.value);
      return `<tr class="${empty ? "is-empty" : ""}"><th scope="row">${escA(item.label)}</th><td>${empty ? '<span class="report-empty">Not provided</span>' : cell}</td></tr>`;
    }).join("");
    const sections = a.applicationReview.filter(s => !(blindReview() && BLIND_SECTIONS.includes(s.id)));
    body.innerHTML = `
      <div class="report ams-report">
        <header class="report-head">
          <div class="report-head-top">
            <img src="asset/kii_logocl.png" alt="Kurdistan Innovation Institute" class="report-logo">
            <div class="report-head-side"><div class="report-status ${a.portalData?.submitted ? "ok" : "warn"}">${a.portalData?.submitted ? "Submitted" : "Draft in progress"}</div></div>
          </div>
          <div class="report-head-main">
            <div class="report-kicker">Kurdistan Innovation Institute · Innovation Program</div>
            <h2 class="report-title">${escA(a.name || "Application")}</h2>
            <div class="report-doc-id">Application Summary Report ${a.code ? `· <b>${escA(a.code)}</b>` : ""}${blindReview() ? " · blind review — personal details hidden" : ""}</div>
          </div>
          <dl class="report-meta">
            <div><dt>Applicant</dt><dd>${blindReview() ? "Hidden" : escA(a.applicantName || "—")}</dd></div>
            <div><dt>Sector</dt><dd>${escA(a.sector || "—")}</dd></div>
            <div><dt>Application ID</dt><dd>${escA(a.code || "—")}</dd></div>
            <div><dt>Location</dt><dd>${escA(a.location || "—")}</dd></div>
            <div><dt>Started</dt><dd>${amsFmtDate(a.appliedDate)}</dd></div>
            <div><dt>Stage</dt><dd>${escA(a.stage || "—")}</dd></div>
          </dl>
        </header>
        ${sections.map((s, i) => `
          <section class="report-section">
            <div class="report-section-head"><h3><span class="report-part">Part ${i + 1}</span><span class="report-part-title">${escA(s.title)}</span></h3></div>
            <table class="report-table"><tbody>${answerRows(s.answers || [])}</tbody></table>
          </section>`).join("")}
      </div>`;
    bindUploadViewers(body);
    return;
  }
  const app = a.application;
  if (!app || !Object.keys(app).length) {
    body.innerHTML = `<div class="ams-card"><div class="empty-state">No application data — this applicant was not submitted through the applicant portal.</div></div>`;
    return;
  }
  body.innerHTML = `<div class="ams-card" style="border-left:4px solid #166e4a">
      <h3>Submitted Application ${a.portalData?.submitted ? '<span class="chip" style="background:#dcfce7;color:#166534">Submitted</span>' : '<span class="chip" style="background:#fef3c7;color:#92400e">In progress</span>'}</h3>
      <div class="sub2">Full answers exactly as the applicant entered them in the portal. Read-only.</div>
    </div>` +
    (blindReview() ? `<div class="ams-card" style="background:#f5f3ff;border-left:4px solid #7c3aed">
      <b>Blind review is on.</b> Personal details, CV, photo, video and references are hidden so the project is judged on its merits.</div>` : "") +
    Object.entries(app).map(([id, d]) => {
      if (!d || typeof d !== "object" || !Object.keys(d).length) return "";
      if (blindReview() && BLIND_SECTIONS.includes(id)) return "";
      if (blindReview() && d.files) d = { ...d, files: Object.fromEntries(Object.entries(d.files).filter(([k]) => !BLIND_FILES.includes(k))) };
      const inner = appScalarRows(d) + appSubBlocks(d) + appFileRows(d.files);
      if (!inner.trim()) return "";
      return `<div class="ams-card"><h3>${escA(APP_SEC_LABELS[id] || camelLbl(id))}</h3>${inner}</div>`;
    }).join("");
  bindUploadViewers(body);
}

function tabDocs(a, body) {
  const uploads = (a.uploads || []).filter(u => !(blindReview() && (BLIND_FILES.includes(u._key) || /^letter_/.test(u._key))));
  body.innerHTML = `
    ${uploads.length ? `<div class="ams-card"><h3>Uploaded by Applicant</h3>
      <table class="tbl"><thead><tr><th>Field</th><th>File</th><th>Type</th><th>Size</th><th></th></tr></thead><tbody>
      ${uploads.map(u => `<tr>
        <td><b>${camelLbl(u._key)}</b></td>
        <td>${u.fileId ? `<a href="#" class="view-upload" data-fid="${escA(u.fileId)}" data-name="${escA(u.name)}">${escA(u.name)}</a>` : escA(u.name)}</td>
        <td class="sub2">${escA(u.type || "—")}</td><td class="sub2">${fmtBytes(u.size)}</td>
        <td>${u.fileId ? "" : '<span class="sub2">metadata only</span>'}</td>
      </tr>`).join("")}
      </tbody></table></div>` : ""}
    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">Documents</h3>
        ${can("manage_documents") ? `<button class="abtn sm" id="toggleDocForm">${IC.plus} Add Document</button>` : ""}</div>
      <div id="docFormWrap" class="hidden" style="margin-top:12px">${can("manage_documents") ? `<form id="docForm" class="inline-form">
        <div class="grid-2">
          <div><label>Document name</label><input name="name" required></div>
          <div><label>File name</label><input name="file" placeholder="report.pdf" required></div>
          <div><label>Size</label><input name="size" placeholder="1.2 MB"></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">Add Document</button>
      </form>` : ""}</div>
      <table class="tbl"><thead><tr><th>Document</th><th>File</th><th>Date</th><th>Size</th><th></th></tr></thead><tbody>
      ${(a.documents || []).map(d => `<tr><td><b>${docIcon(d.file)} ${escA(d.name)}</b></td><td class="sub2">${escA(d.file)}</td><td>${amsFmtDate(d.date)}</td><td class="sub2">${escA(d.size || "—")}</td><td class="act-dots">${IC.dots}</td></tr>`).join("")
        || '<tr><td colspan="5"><div class="empty-state">No documents.</div></td></tr>'}
      </tbody></table>
    </div>`;
  const tg = $ams("#toggleDocForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#docFormWrap", body).classList.toggle("hidden"));
  const f = $ams("#docForm", body);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    (a.documents = a.documents || []).push({
      id: amsUid("d"), name: f.name.value, file: f.file.value,
      date: new Date().toISOString(), size: f.size.value,
    });
    touch(a, { icon: "doc", title: "Document uploaded", desc: f.name.value });
    saveAndReload(a);
  });
  bindUploadViewers(body);
}

/* ----- Procurement (shared by the Procurement and Financial Support tabs) ----- */
const PROC_CATEGORIES = ["Human Being", "Smart Cities", "House Ware", "Sustainable Energy", "Health",
  "Education", "Transportation", "IT", "Fashion", "Automation", "Operations / Administration", "Other"];
const supportCurrency = a => a.application?.support?.reqCurrency === "IQD" ? "IQD" : "USD";
const procMoney = (a, n) => `${Number(n || 0).toLocaleString()} ${supportCurrency(a)}`;

/* committed = approved but unpaid; spent = paid — always derived from the procurement items */
function syncFin(a) {
  if (!(a.procurement || []).length) return;
  /* older records approved before PO numbering get their PO number backfilled */
  for (const p of a.procurement)
    if ((p.status === "Approved" || p.status === "Paid") && !p.poId && !p.v2) p.poId = nextPrId(a, "PO");
  a.committed = a.procurement.filter(p => p.status === "Approved").reduce((s, p) => s + (+p.amount || 0), 0);
  a.spent = a.procurement.filter(p => p.status === "Paid").reduce((s, p) => s + (+p.amount || 0), 0);
}
const nextPrId = (a, prefix) => prefix + "-" + new Date().getFullYear() + "-" +
  String((a.procurement || []).filter(p => String(p.id).startsWith(prefix)).length + 1).padStart(3, "0");

/* printable PR / PO document on KII letterhead */
function printProcDoc(a, p) {
  const devArea = a.application?.instruction?.devArea || a.application?.innovation?.sector || "";
  const isPo = p.status === "Approved" || p.status === "Paid";
  const w = window.open("", "_blank");
  if (!w) return alert("Please allow pop-ups to print the document.");
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escA(p.poId || p.id)} — KII</title>
  <style>
    body{font:14px/1.55 'Segoe UI',Arial,sans-serif;color:#14202b;margin:0;padding:34px 40px}
    .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #166e4a;padding-bottom:14px}
    .hd img{height:56px}.hd .rt{text-align:right;font-size:12px;color:#64748b}
    h1{font-size:1.35rem;color:#0a2c1e;margin:20px 0 4px;text-transform:uppercase;letter-spacing:1px}
    .nums{display:flex;gap:34px;margin:10px 0 20px;font-size:.9rem}.nums b{display:block;font-size:1rem;color:#0a2c1e}
    table{width:100%;border-collapse:collapse;margin-top:8px}td,th{border:1px solid #d6dee6;padding:9px 12px;font-size:.9rem;text-align:left}
    th{background:#f0f7f3;width:190px;color:#0a2c1e}
    .amt{font-size:1.15rem;font-weight:800;color:#166e4a}
    .sigs{display:flex;gap:40px;margin-top:64px}.sig{flex:1;border-top:1.5px solid #14202b;padding-top:8px;font-size:.82rem;color:#475569}
    .sig b{display:block;font-size:.95rem;color:#14202b;min-height:1.2em}
    .foot{margin-top:40px;border-top:1px solid #e2e8f0;padding-top:10px;font-size:.72rem;color:#94a3b8;text-align:center}
    @media print{body{padding:12mm}.printbtn{display:none}}
    .printbtn{margin-top:24px;padding:10px 26px;background:#166e4a;color:#fff;border:0;border-radius:8px;font-size:.9rem;cursor:pointer}
  </style></head><body>
  <div class="hd"><img src="${location.origin}/asset/kii_logocl.png" alt="KII">
    <div class="rt">Kurdistan Innovation Institute<br>Innovation Program — Procurement</div></div>
  <h1>${isPo ? "Purchase Order" : "Purchase Request"}</h1>
  <div class="nums">
    <div>PR Number<b>${escA(p.id)}</b></div>
    ${p.poId ? `<div>PO Number<b>${escA(p.poId)}</b></div>` : ""}
    <div>Status<b>${escA(p.status)}</b></div>
    <div>Date<b>${amsFmtDate(p.date)}</b></div>
  </div>
  <table><tbody>
    <tr><th>Project / Applicant</th><td>${escA(a.name)}${a.applicantName ? " — " + escA(a.applicantName) : ""} (${escA(a.code || "—")})</td></tr>
    <tr><th>Sector</th><td>${escA(a.sector || "—")}</td></tr>
    <tr><th>KII Development Category</th><td>${escA(devArea || p.category || "—")}</td></tr>
    <tr><th>Item / Service</th><td><b>${escA(p.title)}</b></td></tr>
    <tr><th>Procurement Category</th><td>${escA(p.category || "—")}</td></tr>
    <tr><th>Vendor / Supplier</th><td>${escA(p.vendor || "—")}</td></tr>
    <tr><th>Description / Justification</th><td>${escA(p.description || "—")}</td></tr>
    <tr><th>Amount</th><td class="amt">${procMoney(a, p.amount)}</td></tr>
    <tr><th>Requested by</th><td>${escA(p.requestedBy || "—")}</td></tr>
    <tr><th>Approved by</th><td>${escA(p.approvedBy || "—")}${p.approvedAt ? " · " + amsFmtDate(p.approvedAt) : ""}</td></tr>
  </tbody></table>
  <div class="sigs">
    <div class="sig"><b>${escA(p.requestedBy || "")}</b>Requested by — name &amp; signature</div>
    <div class="sig"><b>${escA(p.approvedBy || "")}</b>Approved by — name &amp; signature</div>
    <div class="sig"><b>${escA(p.paidBy || "")}</b>Finance Officer — name &amp; signature</div>
  </div>
  <div class="foot">Kurdistan Innovation Institute · This ${isPo ? "purchase order" : "purchase request"} was issued through the KII Application Management System · ${escA(p.poId || p.id)}</div>
  <button class="printbtn" onclick="window.print()">Print / Save as PDF</button>
  </body></html>`);
  w.document.close();
}

function procCard(a) {
  return `
    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">Procurement — Requests &amp; Purchase Orders</h3>
        <a class="abtn sm" href="?v=procurement&new=1&app=${encodeURIComponent(a.id)}">${IC.plus} New Purchase Request</a></div>
      <div class="sub2" style="margin:6px 0 10px">Requests follow the KII procedure: review → 3 quotations → approval / Purchase Order → delivery → Reception &amp; Control.</div>
      <table class="tbl"><thead><tr><th>PR / PO #</th><th>Item</th><th>Vendor</th><th>Amount</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>
      ${(a.procurement || []).map(p => `<tr>
        <td><b>${escA(p.id)}</b>${p.poId ? `<div class="sub2">${escA(p.poId)}</div>` : ""}</td>
        <td><b>${escA(p.title)}</b>${p.category ? `<div class="sub2">${escA(p.category)}</div>` : ""}</td>
        <td>${escA(p.vendor || "—")}</td><td>${procMoney(a, p.amount)}</td>
        <td>${amsFmtDate(p.date)}</td><td>${chipStatus(p.status)}</td>
        <td style="white-space:nowrap">
          ${p.v2 ? `<a class="abtn ghost sm" href="?v=pr&id=${encodeURIComponent(p.v2)}">Open</a>` : ""}
          ${!p.v2 && can("manage_financials") && p.status === "Pending" ?
            `<button class="abtn sm" data-ap="${p.id}">Approve</button> <button class="abtn danger sm" data-rj="${p.id}">Reject</button>` : ""}
          ${!p.v2 && can("manage_financials") && p.status === "Approved" ? `<button class="abtn sm" data-pd="${p.id}">Mark paid</button>` : ""}
          ${p.v2 ? "" : `<button class="abtn ghost sm" data-print="${p.id}">Print</button>`}
        </td>
      </tr>`).join("") || '<tr><td colspan="7"><div class="empty-state">No procurement requests.</div></td></tr>'}
      </tbody></table>
    </div>`;
}
function bindProc(a, body) {
  const tg = $ams("#togglePrForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#prFormWrap", body).classList.toggle("hidden"));
  const f = $ams("#prForm", body);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    (a.procurement = a.procurement || []).push({
      id: nextPrId(a, "PR"), title: f.title.value.trim(), vendor: f.vendor.value.trim(),
      category: f.category.value, description: f.description.value.trim(),
      amount: +f.amount.value, currency: supportCurrency(a),
      status: "Pending", date: new Date().toISOString(), requestedBy: staff.name,
    });
    touch(a, { icon: "pr", title: "PR submitted", desc: f.title.value });
    saveAndReload(a);
  });
  $$ams("[data-ap]", body).forEach(b => b.addEventListener("click", () => {
    const p = a.procurement.find(x => x.id === b.dataset.ap);
    if (!p) return;
    p.status = "Approved"; p.poId = p.poId || nextPrId(a, "PO");
    p.approvedBy = staff.name; p.approvedAt = new Date().toISOString();
    touch(a, { icon: "pr", title: "PR approved — PO issued", desc: `${p.id} → ${p.poId} (${procMoney(a, p.amount)})` });
    saveAndReload(a);
  }));
  $$ams("[data-rj]", body).forEach(b => b.addEventListener("click", () => {
    const p = a.procurement.find(x => x.id === b.dataset.rj);
    if (p) { p.status = "Rejected"; touch(a, { icon: "pr", title: "PR rejected", desc: p.id }); saveAndReload(a); }
  }));
  $$ams("[data-pd]", body).forEach(b => b.addEventListener("click", () => {
    const p = a.procurement.find(x => x.id === b.dataset.pd);
    if (!p) return;
    p.status = "Paid"; p.paidAt = new Date().toISOString(); p.paidBy = staff.name;
    touch(a, { icon: "pr", title: "PO paid", desc: `${p.poId || p.id} · ${procMoney(a, p.amount)}` });
    saveAndReload(a);
  }));
  $$ams("[data-print]", body).forEach(b => b.addEventListener("click", () => {
    const p = a.procurement.find(x => x.id === b.dataset.print);
    if (p) printProcDoc(a, p);
  }));
}
function tabProc(a, body) { body.innerHTML = procCard(a); bindProc(a, body); }

/* ----- Financials tab ----- */
function tabFin(a, body) {
  if (!can("view_financials")) {
    body.innerHTML = `<div class="ams-card"><div class="empty-state">You do not have permission to view financial information.</div></div>`;
    return;
  }
  const remaining = (a.supportApproved || 0) - (a.spent || 0);
  const fm = n => procMoney(a, n); // all figures on this page are in the applicant's support currency
  body.innerHTML = `
    <div class="stat-grid" style="grid-template-columns:repeat(4,1fr)">
      ${statCard("#15803d", "#d1fae5", IC.money, fm(a.supportApproved), "Approved Support")}
      ${statCard("#2563eb", "#dbeafe", IC.doc, fm(a.committed), "Committed (POs)")}
      ${statCard("#b45309", "#fef3c7", IC.pie, fm(a.spent), "Spent")}
      ${statCard("#0f766e", "#ccfbf1", IC.shield, fm(remaining), "Remaining")}
    </div>
    <div class="ams-card"><h3>Spending</h3>
      <div class="pbar"><i style="width:${a.supportApproved ? Math.min(100, a.spent / a.supportApproved * 100) : 0}%;background:#22c55e"></i></div>
      <div class="sub2 text-right">${a.supportApproved ? Math.round(a.spent / a.supportApproved * 100) : 0}% of approved support spent${(a.procurement || []).length ? " · " + a.procurement.filter(p => p.status === "Pending").length + " pending PR(s)" : ""}</div>
    </div>
    ${procCard(a)}
    ${(a.requirements || []).length ? `<div class="ams-card"><h3>Applicant Requirements &amp; Costs</h3>
      <div class="sub2" style="margin:-6px 0 10px">Submitted by the applicant in their application form.</div>
      <table class="tbl"><thead><tr><th>Item</th><th>Type</th><th>Qty</th><th>Est. cost</th><th>Purpose</th></tr></thead><tbody>
      ${a.requirements.map(r => `<tr><td><b>${escA(r.rqItem)}</b></td><td>${escA(r.rqType)}</td>
        <td>${escA(r.rqQty || 1)}${r.rqUnit ? " " + escA(r.rqUnit) : ""}</td><td>${((+r.rqCost || 0) * (+r.rqQty || 1)).toLocaleString()} ${r.rqCurrency === "IQD" ? "IQD" : "USD"}</td>
        <td class="sub2">${escA(r.rqNote || "—")}</td></tr>`).join("")}
        <tr><td colspan="3"><b>Estimated totals</b></td><td><b class="money-green">${[["USD", a.budgetTotals?.USD ?? a.budgetTotal], ["IQD", a.budgetTotals?.IQD]].filter(([, v]) => v).map(([c, v]) => v.toLocaleString() + " " + c).join("<br>") || "—"}</b></td><td>No currency conversion applied</td></tr>
      </tbody></table>
    </div>` : ""}
    ${can("manage_financials") ? `<div class="ams-card"><h3>Update Financials</h3>
      <form id="finForm" class="inline-form">
        <div class="grid-2">
          <div><label>Approved Support (${supportCurrency(a)})</label><input type="number" name="supportApproved" min="0" value="${a.supportApproved || 0}"></div>
          <div><label>Committed / POs ($)</label><input type="number" name="committed" min="0" value="${a.committed || 0}" ${(a.procurement || []).length ? "disabled title='Set automatically by approved POs'" : ""}></div>
          <div><label>Spent ($)</label><input type="number" name="spent" min="0" value="${a.spent || 0}" ${(a.procurement || []).length ? "disabled title='Set automatically by paid POs'" : ""}></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">Save Financials</button>
      </form></div>` : ""}`;
  const f = $ams("#finForm", body);
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    a.supportApproved = +f.supportApproved.value;
    a.committed = +f.committed.value;
    a.spent = +f.spent.value;
    touch(a, { icon: "pr", title: "Financials updated", desc: "Support figures updated" });
    saveAndReload(a);
  });
  bindProc(a, body); // procurement section shares the financial page
}

/* ----- Decisions tab (structured decisions drive the workflow) ----- */
const DECISION_TYPES = {
  advance: { label: "Advance — move to next stage", tpl: null, wf: "AB" },
  loopback: { label: "Return to earlier stage (loop back)", tpl: null, wf: "AB" },
  shortlist: { label: "Invite to pitch", tpl: "shortlisted", wf: "A" },
  approve: { label: "Final decision — Approve for support (→ Workflow B)", tpl: "approved", wf: "A" },
  conditional: { label: "Final decision — Conditionally approve (→ Workflow B)", tpl: "approved", wf: "A" },
  outscope: { label: "Final decision — Out of scope", tpl: "rejected", wf: "A" },
  reject: { label: "Final decision — Reject", tpl: "rejected", wf: "A" },
  revision: { label: "Request revision from applicant (reopens the form)", tpl: "revision", wf: "A" },
  hold: { label: "Put on hold", tpl: null, wf: "AB" },
  resume: { label: "Resume — back to Active", tpl: null, wf: "AB" },
  notify: { label: "Record applicant notification of decision", tpl: null, wf: "A" },
  closeOk: { label: "Close — Successfully completed", tpl: "closure", wf: "B" },
  closePartial: { label: "Close — Partially completed", tpl: "closure", wf: "B" },
  closeInactive: { label: "Close – Inactive", tpl: null, wf: "B" },
  discontinue: { label: "Close – Discontinued", tpl: null, wf: "B" },
  transfer: { label: "Transferred to another organization", tpl: null, wf: "B" },
  withdraw: { label: "Record applicant withdrawal", tpl: null, wf: "AB" },
  other: { label: "Other (record only)", tpl: null, wf: "AB" },
};
/* send a templated message to the applicant and log it */
function sendTemplate(a, tplKey, extra) {
  const t = MSG_TEMPLATES[tplKey];
  if (!t) return;
  const sub = (s) => s.replaceAll("{applicant}", a.applicantName || "Applicant").replaceAll("{project}", a.name);
  const rec = { appId: a.id, appName: a.name, to: a.applicantEmail || a.portalData?.email || "",
    subject: sub(t.subject), body: sub(t.body) + (extra ? "\n\nNote from KII: " + extra : ""), tpl: t.label, by: staff.name };
  amsLogMessage(rec);
  (a.messages = a.messages || []).unshift({ ...rec, date: new Date().toISOString() });
}
/* reopen the applicant's portal form so they can revise and resubmit */
function reopenPortalApplication(a, note) {
  const email = a.applicantEmail || a.portalData?.email;
  const app = email && KII.getApplication(email, a.portalData?.applicationId || "legacy");
  if (!app) return false;
  app.submitted = false;
  app.status = "InProgress";
  app.declarations = {};
  app.revisionNote = note || "Please review and update your application.";
  KII.saveApplication(email, app);
  a.portalData = { ...(a.portalData || {}), submitted: false, revisionNote: app.revisionNote };
  return true;
}
function tabDecisions(a, body) {
  const evals = (a.evaluations || []).filter(e => e.total != null || e.score != null);
  const avg = evals.length ? (evals.reduce((s, e) => s + (e.total ?? e.score * 20), 0) / evals.length) : null;
  body.innerHTML = `
    ${workflowStepper(a)}
    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">Decisions</h3>
        ${can("make_decisions") ? `<button class="abtn sm" id="toggleDecForm">${IC.plus} Record Decision</button>` : ""}</div>
      ${avg != null ? `<div class="sub2" style="margin-top:6px">Evaluation summary: <b>${avg.toFixed(0)}/100</b> average from ${evals.length} evaluation(s) —
        <a href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=evaluations">view details</a></div>` : ""}
      <div id="decFormWrap" class="hidden" style="margin-top:12px">${can("make_decisions") ? `<form id="decForm" class="inline-form">
        <div class="grid-2">
          <div><label>Decision</label><select name="type">${Object.entries(DECISION_TYPES)
            .filter(([, d]) => d.wf === "AB" || d.wf === amsWorkflow(a))
            .map(([k, d]) => `<option value="${k}">${escA(d.label)}</option>`).join("")}</select></div>
          <div><label>Title (optional)</label><input name="decision" placeholder="Short summary of the decision"></div>
        </div>
        <div class="grid-2">
          <div id="loopRow" class="hidden"><label>Return to stage</label><select name="loopto">
            ${amsWfStages(a).slice(0, Math.max(0, amsWfStages(a).indexOf(a.stage))).map(s => `<option>${escA(s)}</option>`).join("")}
          </select></div>
          <div id="destRow" class="hidden"><label>Transfer destination (organization)</label><input name="dest" placeholder="e.g. Ministry of …"></div>
        </div>
        <label>Rationale / conditions / requested changes</label><textarea name="notes" rows="3" placeholder="Explain the reason. For conditional approval, list each condition on its own line. For revisions, tell the applicant exactly what to change."></textarea>
        <label class="inline-check"><input type="checkbox" name="notify" checked> Send the matching message to the applicant</label>
        <button class="abtn sm" style="margin-top:10px">Record Decision</button>
      </form>` : ""}</div>
      ${[["A", "Workflow A — Application Evaluation", "Evaluation decisions in the order they were recorded."],
         ["B", "Workflow B — Project Development &amp; Support", "Delivery and closure decisions in the order they were recorded."]]
        .map(([wf, title, sub]) => {
          const rows = (a.decisions || []).filter(d => decisionWf(a, d) === wf)
            .slice().sort((x, y) => String(x.date).localeCompare(String(y.date)));
          return `<h4 style="margin:14px 0 2px">${title} <span class="sub2">${rows.length} decision(s)</span></h4>
            <div class="sub2" style="margin-bottom:6px">${sub}</div>
            <table class="tbl"><thead><tr><th style="width:34px">#</th><th>Date</th><th>Decision</th><th>By</th><th>Rationale</th></tr></thead><tbody>
            ${rows.map((d, i) => `<tr><td>${i + 1}</td><td>${amsFmtDate(d.date)}</td><td><b>${escA(d.decision || d.title || DECISION_TYPES[d.type]?.label || "Decision")}</b></td><td>${escA(d.by)}</td><td class="sub2">${escA(d.notes || "")}</td></tr>`).join("")
              || `<tr><td colspan="5"><div class="empty-state">No ${wf === "A" ? "evaluation" : "support"} decisions recorded yet.</div></td></tr>`}
            </tbody></table>`;
        }).join("")}
    </div>`;
  const tg = $ams("#toggleDecForm", body);
  if (tg) tg.addEventListener("click", () => $ams("#decFormWrap", body).classList.toggle("hidden"));
  const f = $ams("#decForm", body);
  if (f) {
    f.type.addEventListener("change", () => {
      $ams("#loopRow", body).classList.toggle("hidden", f.type.value !== "loopback");
      $ams("#destRow", body).classList.toggle("hidden", f.type.value !== "transfer");
    });
  }
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = f.type.value, def = DECISION_TYPES[type], notes = f.notes.value.trim();
    if (["revision", "reject", "conditional", "outscope", "loopback", "closePartial", "discontinue", "withdraw"].includes(type) && !notes) {
      alert("Please write the rationale / conditions / requested changes for this decision."); return;
    }
    if (type === "transfer" && !f.dest.value.trim()) { alert("Please enter the destination organization."); return; }
    const recWf = amsWorkflow(a); // captured before approvals may hand the case to Workflow B
    const setStage = (s) => { a.stage = s; a.stageForced = s; };
    switch (type) {
      case "advance":
        if (!amsAdvanceStage(a, staff.name)) { alert("Already at the last stage — record a decision to move forward."); return; }
        break;
      case "loopback":
        if (!amsLoopBack(a, f.loopto.value, notes, staff.name)) { alert("Cannot return to that stage."); return; }
        break;
      case "shortlist": setStage("Pitch & Expert Evaluation"); break;
      case "approve": amsDecide(a, "Approved for Support", notes, staff.name); break;
      case "conditional":
        amsDecide(a, "Conditionally Approved", notes, staff.name, {
          conditions: notes.split("\n").map(x => x.trim()).filter(Boolean).map(text => ({ text, done: false })),
        });
        break;
      case "outscope": amsDecide(a, "Out of Scope", notes, staff.name); break;
      case "reject": amsDecide(a, "Rejected", notes, staff.name); break;
      case "revision":
        if (!reopenPortalApplication(a, notes)) { alert("This applicant has no portal application to reopen."); return; }
        amsSetState(a, "Awaiting Applicant", staff.name);
        break;
      case "hold": amsSetState(a, "On Hold", staff.name); break;
      case "resume": amsSetState(a, "Active", staff.name); break;
      case "notify":
        amsSetMilestone(a, "notified", true, staff.name, notes);
        if (a.state === "Evaluation Completed") a.state = "Closed";
        amsSyncStatus(a);
        break;
      case "closeOk": amsDecide(a, "Successfully Completed", notes, staff.name); setStage("Launch & Completion"); a.state = "Completed"; amsSyncStatus(a); break;
      case "closePartial": amsDecide(a, "Partially Completed", notes, staff.name); a.state = "Completed"; amsSyncStatus(a); break;
      case "closeInactive": amsDecide(a, "Closed – Inactive", notes, staff.name); a.state = "Closed"; amsSyncStatus(a); break;
      case "discontinue": amsDecide(a, "Closed – Discontinued", notes, staff.name); a.state = "Closed"; amsSyncStatus(a); break;
      case "transfer": amsDecide(a, "Transferred", notes, staff.name, { transferTo: f.dest.value.trim() }); a.state = "Closed"; amsSyncStatus(a); break;
      case "withdraw": amsDecide(a, "Withdrawn", notes, staff.name); a.state = "Closed"; amsSyncStatus(a); break;
    }
    const title = f.decision.value.trim() || def.label;
    (a.decisions = a.decisions || []).unshift({ date: new Date().toISOString(), type, wf: recWf, decision: title, by: staff.name, notes });
    touch(a, { icon: "status", title: "Decision: " + title, desc: notes });
    if (f.notify.checked && def.tpl) sendTemplate(a, def.tpl, notes);
    saveAndReload(a);
  });
}

/* classify a recorded decision into Workflow A or B (older records carry no wf tag) */
function decisionWf(a, d) {
  if (d.wf === "A" || d.wf === "B") return d.wf;
  const t = DECISION_TYPES[d.type]?.wf;
  if (t === "A" || t === "B") return t;
  /* when did the case enter Workflow B? gate log, the move activity, or the approval instant */
  const bStart = [
    ...(a.gates || []).filter(g => g.workflow === "B").map(g => g.date),
    ...(a.activities || []).filter(x => String(x.title || "").startsWith("Moved to Workflow B")).map(x => x.date),
    (a.wfMilestones || {}).decision?.date,
  ].filter(Boolean).map(String).sort()[0];
  if (bStart) return String(d.date) < bStart ? "A" : "B";
  return a.wfAOutcome ? "A" : amsWorkflow(a); // approved long ago: old decisions were the evaluation era
}
/* connected milestone flow — same visual language as the workflow steppers */
function msFlowStrip(items) { // items: [{label, sub, done, cur?}]
  const firstOpen = items.findIndex(m => !m.done);
  return items.length ? `<div class="stepper" style="padding:6px 0 10px">${items.map((m, i) => `
    <div class="step ${m.done ? "done" : (m.cur ?? i === firstOpen) ? "current" : ""}">
      <div class="dot2">${m.done ? "✓" : i + 1}</div>
      <div class="sl">${escA(m.label)}${m.sub ? `<div class="sub2" style="font-weight:400">${escA(m.sub)}</div>` : ""}</div>
    </div>`).join("")}</div>` : "";
}
/* staff-name dropdown options, keeping any value already stored on the record */
function staffNameOpts(current) {
  const names = [...new Set(amsGetStaff().filter(s => s.active !== false).map(s => s.name || s.email).filter(Boolean))];
  const opts = [`<option value="">— Assign staff —</option>`]
    .concat(names.map(n => `<option value="${escA(n)}" ${n === current ? "selected" : ""}>${escA(n)}</option>`));
  if (current && !names.includes(current)) opts.push(`<option value="${escA(current)}" selected>${escA(current)}</option>`);
  return opts.join("");
}
/* ----- Timeline tab ----- */
function tabTimeline(a, body) {
  const events = [
    ...(a.activities || []).map(x => ({ type: "note", date: x.date, title: x.title, desc: x.desc, by: x.by })),
    ...(a.meetings || []).map(m => ({ type: "meet", date: m.date, title: "Meeting: " + m.title, desc: (m.location || "") + (m.time ? " · " + m.time : ""), by: "" })),
    ...(a.decisions || []).map(d => ({ type: "dec", date: d.date, title: "Decision: " + d.decision, desc: d.notes || "", by: d.by })),
    ...(a.tasks || []).map(t => ({ type: "task", date: t.due, title: "Task: " + t.task, desc: (t.desc || "") + " — " + t.status, by: t.assignedTo })),
    ...(a.documents || []).map(d => ({ type: "doc", date: d.date, title: "Document: " + d.name, desc: d.file, by: "" })),
    ...(a.messages || []).map(m => ({ type: "note", date: m.date, title: "Message: " + m.subject, desc: "Sent to applicant", by: m.by })),
  ].sort((x, y) => new Date(x.date) - new Date(y.date));

  body.innerHTML = `
    ${workflowStepper(a)}
    <div class="ams-card"><h3>Project Timeline</h3>
      <div class="tl">
        ${events.map(e => `<div class="ev ${e.type}">
          <div class="et">${escA(e.title)}</div>
          <div class="ed">${escA(e.desc || "")}</div>
          <div class="em">${amsFmtDateTime(e.date)}${e.by ? " · " + escA(e.by) : ""}</div>
        </div>`).join("") || '<div class="empty-state">No events yet.</div>'}
      </div>
    </div>`;
}

/* ----- Communication tab ----- */
function tabCommunication(a, body) {
  const msgs = amsGetMessages().filter(m => m.appId === a.id);
  body.innerHTML = `
    <div class="ams-card ${readOnly ? "hidden" : ""}"><h3>Send Message to Applicant</h3>
      <div class="msg-tpl" id="tplBtns">
        ${Object.entries(MSG_TEMPLATES).map(([k, t], i) =>
          `<button type="button" data-tpl="${k}" class="${i === 0 ? "on" : ""}">${escA(t.label)}</button>`).join("")}
      </div>
      <form id="msgForm" class="inline-form">
        <label>Subject</label><input name="subject" required>
        <label>Message</label><textarea name="body" rows="7" required></textarea>
        <div class="sub2" style="margin-top:6px">Placeholders {applicant} and {project} are replaced automatically. Sending is recorded in the system (email delivery is simulated in this demo).</div>
        <button class="abtn sm" style="margin-top:10px">Send Message</button>
      </form>
    </div>
    <div class="ams-card"><h3>Message History</h3>
      <div class="msg-log">
        ${msgs.map(m => `<div class="mi"><b>${escA(m.subject)}</b>
          <div class="sub2">${amsFmtDateTime(m.date)} · by ${escA(m.by)} · template: ${escA(m.tpl || "custom")}</div>
          <div class="mm">${escA(m.body)}</div></div>`).join("")
          || '<div class="empty-state">No messages sent yet.</div>'}
      </div>
    </div>`;

  const fill = (tplKey) => {
    const t = MSG_TEMPLATES[tplKey];
    if (!t) return;
    const sub = (s) => s.replaceAll("{applicant}", a.applicantName || "Applicant").replaceAll("{project}", a.name);
    const f = $ams("#msgForm", body);
    f.subject.value = sub(t.subject);
    f.body.value = sub(t.body);
    f.dataset.tpl = tplKey;
  };
  fill(Object.keys(MSG_TEMPLATES)[0]);

  $$ams("#tplBtns button", body).forEach(b => b.addEventListener("click", () => {
    $$ams("#tplBtns button", body).forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    fill(b.dataset.tpl);
  }));

  $ams("#msgForm", body).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const rec = { appId: a.id, appName: a.name, to: a.portalData?.email || a.applicantName || a.name,
      subject: f.subject.value, body: f.body.value, tpl: MSG_TEMPLATES[f.dataset.tpl]?.label, by: staff.name };
    amsLogMessage(rec);
    (a.messages = a.messages || []).unshift({ ...rec, date: new Date().toISOString() });
    touch(a, { icon: "note", title: "Message sent", desc: f.subject.value });
    // notify the assigned staff member too
    if (a.assignedToName) {
      const s = amsGetStaff().find(x => x.name === a.assignedToName);
      if (s && s.id !== staff.id) amsNotify(s.id, `Message sent to ${a.name}: "${f.subject.value}"`, `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=communication`);
    }
    saveAndReload(a);
  });
}

/* ----- Chat tab (team <-> applicant) ----- */
function tabChat(a, body) {
  if (amsChatUnreadStaff(staff.id)["app:" + a.id]) markChatRead("app:" + a.id, "staff:" + staff.id);
  const msgs = amsGetChat(a.id);
  body.innerHTML = `
    <div class="ams-card"><h3>Chat with Applicant ${a.applicantName ? `(${escA(a.applicantName)})` : ""}</h3>
      <div class="chat-box" id="chatBox">
        ${msgs.map(m => `<div class="chat-msg ${m.from === "staff" ? "mine" : "theirs"}">
          ${m.text ? `<div class="cm">${escA(m.text)}</div>` : ""}
          ${(m.files || []).map(f => f.fileId ? `<a href="#" class="chat-file" data-fid="${escA(f.fileId)}">📄 ${escA(f.name)}</a>` : "").join("")}
          <div class="cm-meta">${escA(m.name)} · ${amsFmtDateTime(m.date)}</div>
        </div>`).join("") || '<div class="empty-state">No messages yet — start the conversation.</div>'}
      </div>
      <form id="chatForm" class="${readOnly ? "hidden" : ""}" style="display:flex;gap:9px;margin-top:12px;align-items:center;flex-wrap:wrap">
        <input name="text" placeholder="Write a message to the applicant…"
          style="flex:1;min-width:200px;padding:10px 14px;border:1px solid #d6dee6;border-radius:9px;font-family:inherit;font-size:.88rem">
        <label class="abtn ghost sm" style="cursor:pointer" title="Attach file / image / video">📎<input type="file" name="files" multiple class="hidden"></label>
        <button class="abtn">Send</button>
        <div id="chatPicked" class="chat-picked"></div>
      </form>
      <div class="sub2" style="margin-top:8px">Messages appear instantly in the applicant's dashboard.</div>
    </div>`;
  const box = $ams("#chatBox", body);
  box.scrollTop = box.scrollHeight;
  box.onclick = async (e) => {
    const fl = e.target.closest(".chat-file");
    if (!fl) return;
    e.preventDefault();
    const f = await KII.getFile(fl.dataset.fid);
    if (f) window.open(URL.createObjectURL(f), "_blank");
  };
  const pickedEl2 = $ams("#chatPicked", body);
  $ams('#chatForm input[type=file]', body)?.addEventListener("change", (e) => {
    if (pickedEl2) pickedEl2.innerHTML = [...e.target.files].map(f => `<span class="chat-file">📎 ${escA(f.name)}</span>`).join("");
  });
  $ams("#chatForm", body).addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button.abtn");
    const files = [];
    const picked = [...(e.target.files?.files || [])];
    if (picked.length) { btn.disabled = true; btn.textContent = "Uploading…"; }
    for (const fl of picked) {
      const fid = amsUid("f");
      if (await KII.saveFile(fid, fl)) files.push({ fileId: fid, name: fl.name, size: fl.size, type: fl.type });
      else alert(`Could not upload "${fl.name}" — please try again.`);
    }
    btn.disabled = false; btn.textContent = "Send";
    if (!e.target.text.value.trim() && !files.length) return;
    if (pickedEl2) pickedEl2.innerHTML = "";
    amsPostChat(a.id, { from: "staff", name: staff.name + " (KII)", text: e.target.text.value.trim(), files });
    markChatRead("app:" + a.id, "staff:" + staff.id);
    saveAndReload(a);
  });
}

/* ============ VIEW: MEETINGS (all) ============ */
/* ============ VIEW: MEETINGS (calendar + full meeting center) ============ */
function viewMeetings(el) {
  const canMg = can("manage_meetings");
  const apps = amsGetApplicants();
  const staffL = amsGetStaff();

  /* combined meeting list — applicant-linked + internal */
  const meetings = [
    ...apps.flatMap(a => (a.meetings || []).map(m => ({ ...m, appId: a.id, appName: a.name, scope: "applicant", _app: a }))),
    ...amsGetInternalMeetings().map(m => ({ ...m, scope: "internal" })),
  ].sort((x, y) => new Date(x.date + "T" + (x.timeStart || "00:00")) - new Date(y.date + "T" + (y.timeStart || "00:00")));

  /* calendar state — ?mo=YYYY-MM (local-time formatting; toISOString would shift the month in UTC+3) */
  const now = new Date();
  const fmtMo = (y, m) => `${y}-${String(m + 1).padStart(2, "0")}`;
  const [cy, cm] = (P.get("mo") || fmtMo(now.getFullYear(), now.getMonth())).split("-").map(Number);
  const monthName = new Date(cy, cm - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const first = new Date(cy, cm - 1, 1), startDay = (first.getDay() + 6) % 7; // Mon-first
  const daysIn = new Date(cy, cm, 0).getDate();
  const pY = cm === 1 ? cy - 1 : cy, pM = cm === 1 ? 11 : cm - 2;
  const nY = cm === 12 ? cy + 1 : cy, nM = cm === 12 ? 0 : cm;
  const prevMo = fmtMo(pY, pM), nextMo = fmtMo(nY, nM);
  const byDay = {};
  meetings.forEach(m => { if (m.date) (byDay[m.date] = byDay[m.date] || []).push(m); });
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  let calCells = "";
  for (let i = 0; i < startDay; i++) calCells += '<div class="cal-cell cal-empty"></div>';
  for (let d = 1; d <= daysIn; d++) {
    const iso = `${cy}-${String(cm).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const dayMeets = (byDay[iso] || []);
    calCells += `<div class="cal-cell ${iso === todayIso ? "cal-today" : ""} ${canMg ? "cal-click" : ""}" data-day="${iso}">
      <div class="cal-num">${d}</div>
      ${dayMeets.slice(0, 3).map(m => `<div class="cal-ev ${m.scope === "internal" ? "ev-int" : "ev-app"} ${m.status === "Done" ? "ev-done" : ""}" title="${escA(m.title)}${m.scope === "applicant" ? " — " + escA(m.appName) : " — Internal"}">${escA(m.timeStart || "")} ${escA(m.title)}</div>`).join("")}
      ${dayMeets.length > 3 ? `<div class="cal-more">+${dayMeets.length - 3} more</div>` : ""}
    </div>`;
  }

  /* meeting detail row (expandable) */
  const meetDetail = m => `
    <div class="meet-detail">
      <div class="md-grid">
        <div><div class="md-k">Type</div>${m.scope === "internal" ? '<span class="chip" style="background:#e0f2fe;color:#075985">Internal — team</span>' : `<span class="chip chip-active">Applicant</span> <a href="?v=applicant&id=${encodeURIComponent(m.appId)}">${escA(m.appName)}</a>`}</div>
        <div><div class="md-k">Mode</div>${escA(m.mode || "In-person")}</div>
        <div><div class="md-k">Date & time</div>${amsFmtDate(m.date)}${m.timeStart ? " · " + escA(m.timeStart) : ""}${m.timeEnd ? " – " + escA(m.timeEnd) : ""}</div>
        ${m.link ? `<div><div class="md-k">Meeting link</div><a href="${escA(m.link)}" target="_blank" class="meet-join">Join meeting ↗</a><div class="sub2">${escA(m.link)}</div></div>` : ""}
        ${m.location ? `<div><div class="md-k">Location</div>${escA(m.location)}</div>` : ""}
        ${(m.attendees || []).length ? `<div class="md-full"><div class="md-k">Attendees (${m.attendees.length})</div><div class="md-chips">${m.attendees.map(x => `<span class="chip" title="${escA(x)}">${escA(attLabel(x))}</span>`).join("")}</div></div>` : ""}
        ${(m.agenda || []).length ? `<div class="md-full"><div class="md-k">Agenda</div><ol class="md-list">${m.agenda.map(x => `<li>${escA(x)}</li>`).join("")}</ol></div>` : ""}
        ${(m.attachments || []).length ? `<div class="md-full"><div class="md-k">Attachments</div>${m.attachments.map(f => f.fileId ? `<a href="#" class="view-upload md-file" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${escA(f.name)}</a>` : `<span class="md-file">📎 ${escA(f.name)}</span>`).join("")}</div>` : ""}
      </div>
      ${m.mom ? `<div class="mom-box"><div class="md-k">Minutes of Meeting (MoM) — ${amsFmtDate(m.mom.at)} by ${escA(m.mom.by)}</div>
        <div class="mom-text">${escA(m.mom.text).replace(/\n/g, "<br>")}</div>
        ${(m.mom.files || []).length ? m.mom.files.map(f => f.fileId ? `<a href="#" class="view-upload md-file" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${escA(f.name)}</a>` : "").join("") : ""}
      </div>` : ""}
      ${(m.reschedHistory || []).length ? `<div class="sub2" style="margin-top:8px">↻ Rescheduled ${m.reschedHistory.length}× — last: ${amsFmtDate(m.reschedHistory[m.reschedHistory.length - 1].from)} → ${amsFmtDate(m.reschedHistory[m.reschedHistory.length - 1].to)}${m.reschedHistory[m.reschedHistory.length - 1].reason ? " — " + escA(m.reschedHistory[m.reschedHistory.length - 1].reason) : ""} by ${escA(m.reschedHistory[m.reschedHistory.length - 1].by)}</div>` : ""}
      ${canMg ? `<div class="md-actions">
        ${m.status !== "Done" && m.status !== "Cancelled" ? `<button class="abtn ghost sm" data-mdone="${m.id}" data-mapp="${m.appId || ""}">Mark done</button>` : ""}
        ${!m.mom ? `<button class="abtn sm" data-mmom="${m.id}" data-mapp="${m.appId || ""}">Add Minutes (MoM)</button>` : ""}
        ${m.status !== "Done" && m.status !== "Cancelled" ? `<button class="abtn ghost sm" data-medit="${m.id}" data-mapp="${m.appId || ""}">Edit / reschedule</button>` : ""}
      </div>` : ""}
    </div>`;

  const listRows = meetings.filter(m => m.status !== "Cancelled").slice().reverse().map(m => `
    <tr class="meet-row" data-mid="${m.id}">
      <td><b>${escA(m.title)}</b><div class="sub2">${m.scope === "internal" ? "Internal team meeting" : escA(m.appName)}</div></td>
      <td>${m.scope === "internal" ? '<span class="chip" style="background:#e0f2fe;color:#075985">Internal</span>' : '<span class="chip chip-active">Applicant</span>'}</td>
      <td>${amsFmtDate(m.date)}</td><td>${escA(m.timeStart || m.time || "—")}</td>
      <td>${m.mode === "Online" ? `Online${m.link ? ' <a href="' + escA(m.link) + '" target="_blank" class="meet-join">↗</a>' : ""}` : m.mode === "Hybrid" ? `Hybrid${m.location ? " · " + escA(m.location) : ""}` : escA(m.location || "—")}</td>
      <td>${chipStatus(m.status)}</td>
      <td>${m.mom ? '<span class="chip chip-active">MoM ✓</span>' : '<span class="sub2">—</span>'}</td>
      <td class="sub2">${escA(m.by || "")}</td>
    </tr>
    <tr class="meet-detail-row hidden" data-mrow="${m.id}"><td colspan="8">${meetDetail(m)}</td></tr>`).join("")
    || '<tr><td colspan="8"><div class="empty-state">No meetings yet — click a calendar day or "New Meeting".</div></td></tr>';

  el.innerHTML = `
    <div class="page-head-row">
      <div><div class="page-title">Meetings</div>
      <div class="page-sub">Schedule internal team meetings or applicant meetings — with links, attendees, attachments and minutes</div></div>
      ${canMg ? `<button class="abtn sm" id="newMeetBtn">${IC.plus} New Meeting</button>` : ""}
    </div>

    ${canMg ? `<div class="ams-card hidden" id="meetFormCard"><h3>New Meeting</h3>
      <form id="meetForm" class="inline-form">
        <div class="grid-2">
          <div><label>Meeting title *</label><input name="title" required placeholder="e.g. Technical review — Jamana Fashion"></div>
          <div><label>Meeting type</label><select name="scope"><option value="internal">Internal — team only</option><option value="applicant">Applicant project</option></select></div>
          <div id="meetAppRow" class="hidden"><label>Applicant / project *</label><select name="appId">
            ${apps.map(a => `<option value="${escA(a.id)}">${escA(a.name)} — ${escA(a.applicantName || "")}</option>`).join("")}</select></div>
          <div><label>Date *</label><input type="date" name="date" required></div>
          <div><label>Start time</label><input type="time" name="timeStart"></div>
          <div><label>End time</label><input type="time" name="timeEnd"></div>
          <div><label>Mode</label><select name="mode"><option>In-person</option><option>Online</option><option>Hybrid</option></select></div>
          <div><label>Meeting link (Google Meet / Zoom / Teams)</label><input name="link" type="url" placeholder="https://meet.google.com/…"></div>
          <div><label>Location / room</label><input name="location" placeholder="KII Office, Erbil — Room 2"></div>
          <div><label>Attendees — staff or external people</label>${ATT_PICKER_HTML}</div>
          <div><label>Attachments (agenda docs, etc.)</label><input type="file" name="files" multiple></div>
          <div style="grid-column:1/-1"><label>Agenda (one item per line)</label><textarea name="agenda" rows="3"></textarea></div>
        </div>
        <div style="margin-top:10px;display:flex;gap:8px">
          <button class="abtn sm" type="submit">Schedule Meeting</button>
          <button class="abtn ghost sm" type="button" id="cancelMeet">Cancel</button>
        </div>
      </form></div>` : ""}

    <div class="ams-card">
      <div class="cal-head">
        <button class="abtn ghost sm" data-go="?v=meetings&mo=${prevMo}">‹ Prev</button>
        <h3 style="margin:0">${monthName}</h3>
        <button class="abtn ghost sm" data-go="?v=meetings&mo=${nextMo}">Next ›</button>
      </div>
      <div class="cal-grid cal-days">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<div>${d}</div>`).join("")}</div>
      <div class="cal-grid">${calCells}</div>
      <div class="cal-legend"><span class="cal-ev ev-app">Applicant meeting</span><span class="cal-ev ev-int">Internal meeting</span><span class="sub2">Done meetings appear faded</span></div>
    </div>

    <div class="ams-card" style="padding:8px 20px"><h3 style="padding-top:10px">All Meetings (${meetings.filter(m => m.status !== "Cancelled").length})</h3>
      <table class="tbl"><thead><tr>
        <th>Meeting</th><th>Type</th><th>Date</th><th>Time</th><th>Mode / Location</th><th>Status</th><th>MoM</th><th>By</th>
      </tr></thead><tbody>${listRows}</tbody></table></div>`;

  /* ---------- handlers ---------- */
  const mcard = $ams("#meetFormCard", el);
  $ams("#newMeetBtn", el)?.addEventListener("click", () => mcard.classList.toggle("hidden"));
  $ams("#cancelMeet", el)?.addEventListener("click", () => mcard.classList.add("hidden"));
  const scopeSel = $ams('#meetForm select[name=scope]', el);
  scopeSel?.addEventListener("change", () => $ams("#meetAppRow", el).classList.toggle("hidden", scopeSel.value !== "applicant"));
  $$ams(".att-picker", el).forEach(initAttPicker);

  /* calendar day click → open form with that date */
  $$ams(".cal-cell.cal-click", el).forEach(c => c.addEventListener("click", (e) => {
    if (e.target.closest(".cal-ev")) return;
    mcard.classList.remove("hidden");
    $ams('#meetForm input[name=date]', el).value = c.dataset.day;
    mcard.scrollIntoView({ behavior: "smooth" });
  }));

  /* expand meeting detail row */
  $$ams(".meet-row", el).forEach(r => r.addEventListener("click", (e) => {
    if (e.target.closest("a,button")) return;
    $ams(`[data-mrow="${r.dataset.mid}"]`, el)?.classList.toggle("hidden");
  }));

  /* create meeting */
  $ams("#meetForm", el)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    const scope = f.scope.value;
    const appId = scope === "applicant" ? f.appId.value : "";
    const attendees = f.attendees.value.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const files = [];
    for (const fl of (f.files?.files || [])) {
      const fid = `meet/${amsUid("f")}_${fl.name}`;
      try { await KII.saveFile(fid, fl); files.push({ fileId: fid, name: fl.name }); } catch { }
    }
    const m = {
      id: amsUid("m"), title: f.title.value.trim(), date: f.date.value,
      timeStart: f.timeStart.value || "", timeEnd: f.timeEnd.value || "",
      mode: f.mode.value, link: f.link.value.trim(), location: f.location.value.trim(),
      attendees, agenda: f.agenda.value.split("\n").map(x => x.trim()).filter(Boolean),
      attachments: files, status: "Scheduled", by: staff.name, created: new Date().toISOString(),
    };
    if (scope === "applicant") {
      const a = apps.find(x => x.id === appId);
      if (!a) return alert("Pick an applicant.");
      (a.meetings = a.meetings || []).push(m);
      touch(a, { icon: "meet", title: "Meeting scheduled", desc: `${m.title} — ${amsFmtDate(m.date)}` });
      amsSaveApplicants(apps);
    } else {
      const l = amsGetInternalMeetings(); l.push(m); amsSaveInternalMeetings(l);
    }
    /* notify attendees who are staff */
    attendees.forEach(name => {
      const s = staffL.find(x => String(x.email).toLowerCase() === name.toLowerCase() || String(x.name).toLowerCase() === name.toLowerCase());
      if (s && s.id !== staff.id) amsNotify(s.id, `Meeting invitation: "${m.title}" on ${amsFmtDate(m.date)}${m.timeStart ? " " + m.timeStart : ""}`, `admin.html?v=meetings`);
    });
    amsAudit(staff.name, "Meeting scheduled", `${m.title} (${scope}) on ${m.date}`);
    nav("?v=meetings");
  });

  /* mark done */
  $$ams("[data-mdone]", el).forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (b.dataset.mapp) {
      const a = apps.find(x => x.id === b.dataset.mapp);
      const m = a && (a.meetings || []).find(x => x.id === b.dataset.mdone);
      if (m) { m.status = "Done"; touch(a, { icon: "meet", title: "Meeting held", desc: m.title }); amsSaveApplicants(apps); }
    } else amsUpdateInternalMeeting(b.dataset.mdone, { status: "Done" });
    nav("?v=meetings");
  }));

  /* edit / reschedule — inline form in the detail row */
  $$ams("[data-medit]", el).forEach(b => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const det = b.closest(".meet-detail");
    if (det.querySelector(".medit-form")) return;
    const app = apps.find(x => x.id === b.dataset.mapp);
    const m = app ? (app.meetings || []).find(x => x.id === b.dataset.medit)
      : amsGetInternalMeetings().find(x => x.id === b.dataset.medit);
    if (!m) return;
    const form = document.createElement("form");
    form.className = "medit-form inline-form";
    form.innerHTML = `<div class="grid-2" style="margin-top:8px">
      <div><label>Title</label><input name="title" required value="${escA(m.title)}"></div>
      <div><label>Date</label><input type="date" name="date" required value="${escA(m.date || "")}"></div>
      <div><label>Start time</label><input type="time" name="timeStart" value="${escA(m.timeStart || "")}"></div>
      <div><label>End time</label><input type="time" name="timeEnd" value="${escA(m.timeEnd || "")}"></div>
      <div><label>Mode</label><select name="mode">${["In-person", "Online", "Hybrid"].map(x => `<option ${x === m.mode ? "selected" : ""}>${x}</option>`).join("")}</select></div>
      <div><label>Meeting link</label><input name="link" type="url" value="${escA(m.link || "")}"></div>
      <div><label>Location</label><input name="location" value="${escA(m.location || "")}"></div>
      <div><label>Attendees — add or remove people</label>${ATT_PICKER_HTML.replace('name="attendees"', `name="attendees" value="${escA((m.attendees || []).join(", "))}"`)}</div>
      <div style="grid-column:1/-1"><label>Agenda (one item per line)</label><textarea name="agenda" rows="2">${escA((m.agenda || []).join("\n"))}</textarea></div>
      <div style="grid-column:1/-1"><label>Reason — required if the date or time changes</label><input name="reason" placeholder="e.g. applicant asked to move the meeting"></div>
      </div>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button class="abtn sm" type="submit">Save changes</button>
        <button class="abtn ghost sm" type="button" data-mecancel>Cancel</button>
      </div>`;
    b.closest(".md-actions").after(form);
    initAttPicker(form.querySelector(".att-picker"));
    form.querySelector("[data-mecancel]").addEventListener("click", () => form.remove());
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const attendees = form.attendees.value.split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
      const newDate = dateVal(form.date), newStart = form.timeStart.value, newEnd = form.timeEnd.value;
      const reason = form.reason.value.trim();
      const resched = (m.date || "") !== newDate || (m.timeStart || "") !== newStart || (m.timeEnd || "") !== newEnd;
      if (resched && !reason) { form.reason.focus(); return alert("Please give a reason for rescheduling this meeting."); }
      const fromDate = m.date, fromTime = m.timeStart || "", oldAttendees = m.attendees || [];
      m.title = form.title.value.trim(); m.date = newDate; m.timeStart = newStart; m.timeEnd = newEnd;
      m.mode = form.mode.value; m.link = form.link.value.trim(); m.location = form.location.value.trim();
      m.attendees = attendees; m.agenda = form.agenda.value.split("\n").map(x => x.trim()).filter(Boolean);
      const when = amsFmtDate(newDate) + (newStart ? " " + newStart : "");
      if (resched)
        (m.reschedHistory = m.reschedHistory || []).push({ from: fromDate, fromTime, to: newDate, toTime: newStart || "", reason, by: staff.name, date: new Date().toISOString() });
      if (app) {
        touch(app, { icon: "meet", title: resched ? "Meeting rescheduled" : "Meeting updated",
          desc: `"${m.title}" ${resched ? `${fromDate ? `moved ${amsFmtDate(fromDate)}${fromTime ? " " + fromTime : ""} → ${when}` : `scheduled for ${when}`} — ${reason}` : ""}` });
        amsSaveApplicants(apps);
      } else {
        amsUpdateInternalMeeting(m.id, m);
      }
      attendees.forEach(name => {
        const s = staffL.find(x => String(x.email).toLowerCase() === String(name).toLowerCase() || String(x.name).toLowerCase() === String(name).toLowerCase());
        if (!s || s.id === staff.id) return;
        const isNew = !oldAttendees.some(o => String(o).toLowerCase() === String(name).toLowerCase());
        if (resched) amsNotify(s.id, `Meeting rescheduled to ${when}: "${m.title}" — ${reason}`, "admin.html?v=meetings");
        else if (isNew) amsNotify(s.id, `Meeting invitation: "${m.title}" on ${when}`, "admin.html?v=meetings");
      });
      amsAudit(staff.name, resched ? "Meeting rescheduled" : "Meeting updated", `${m.title} → ${newDate} ${newStart || ""}`);
      nav("?v=meetings");
    });
  }));

  /* add MoM — inline prompt then save */
  $$ams("[data-mmom]", el).forEach(b => b.addEventListener("click", async (e) => {
    e.stopPropagation();
    const td = b.closest(".meet-detail");
    if (td.querySelector(".mom-form")) return;
    const form = document.createElement("form");
    form.className = "mom-form inline-form";
    form.innerHTML = `<label>Minutes of Meeting — notes, decisions, action points</label>
      <textarea name="momtext" rows="4" required placeholder="Attendees, what was discussed, decisions taken, action items with owners and deadlines…"></textarea>
      <label>MoM attachments</label><input type="file" name="momfiles" multiple>
      <div style="margin-top:8px;display:flex;gap:8px"><button class="abtn sm" type="submit">Save Minutes</button></div>`;
    b.replaceWith(form);
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const momFiles = [];
      for (const fl of (form.momfiles?.files || [])) {
        const fid = `mom/${amsUid("f")}_${fl.name}`;
        try { await KII.saveFile(fid, fl); momFiles.push({ fileId: fid, name: fl.name }); } catch { }
      }
      const mom = { text: form.momtext.value.trim(), files: momFiles, at: new Date().toISOString(), by: staff.name };
      if (b.dataset.mapp) {
        const a = apps.find(x => x.id === b.dataset.mapp);
        const m = a && (a.meetings || []).find(x => x.id === b.dataset.mmom);
        if (m) { m.mom = mom; m.status = "Done"; touch(a, { icon: "meet", title: "Meeting minutes added", desc: m.title }); amsSaveApplicants(apps); }
      } else amsUpdateInternalMeeting(b.dataset.mmom, { mom, status: "Done" });
      amsAudit(staff.name, "Meeting minutes added", b.dataset.mmom);
      nav("?v=meetings");
    });
  }));

  bindUploadViewers(el);
}

/* ============ VIEW: TASKS (all) ============ */
function viewTasks(el) {
  const fAssignee = P.get("who") || "";
  const manage = can("manage_tasks");
  const tasks = amsGetInternalTasks().filter(t => manage || t.byId === staff.id || t.assignedTo === staff.name);
  const members = amsGetStaff().filter(s => s.active).map(s => s.name);
  const lanes = [["Open", "To do", "open"], ["In Progress", "In progress", "prog"], ["Completed", "Completed", "done"]];
  const visible = tasks.filter(t => !fAssignee || t.assignedTo === fAssignee);
  const done = visible.filter(t => t.status === "Completed").length;
  const editable = t => t.assignedTo === staff.name || t.byId === staff.id || can("manage_tasks");
  const canAssign = t => t.byId === staff.id || can("manage_tasks");
  const options = (names, value) => names.map(n => `<option ${n === value ? "selected" : ""}>${escA(n)}</option>`).join("");
  const card = t => { const people = (t.assignees && t.assignees.length ? t.assignees : [t.assignedTo]).filter(Boolean);
    const cDone = (t.checklist || []).filter(c => c.done).length;
    return `<article class="board-card" data-card="${escA(t.id)}" draggable="${editable(t)}">
    ${chipPriority(t.priority)}<h4>${escA(t.task)}</h4>
    ${t.appId ? `<a href="?v=applicant&id=${encodeURIComponent(t.appId)}&tab=tasks">${escA(t.appName)}</a>` : ""}
    ${t.due ? `<p class="sub2">${daysUntil(t.due) < 0 && t.status !== "Completed" ? "Overdue" : "Due"}: ${amsFmtDate(t.due)}${t.dueTime ? " " + escA(t.dueTime) : ""}${(t.dueHistory || []).length ? ` · ↻ rescheduled ${t.dueHistory.length}×` : ""}</p>` : ""}
    ${people.length ? `<p class="sub2">👥 ${people.map(escA).join(", ")}</p>` : ""}
    ${(t.watchers || []).length ? `<p class="sub2">👁 ${t.watchers.map(escA).join(", ")}</p>` : ""}
    ${(t.checklist || []).length ? `<div class="tchk tchk-inline">
      ${t.checklist.map((c, i) => `<label class="tchk-i ${c.done ? "done" : ""}">
        <input type="checkbox" data-ichk="${t.id}|${i}" ${c.done ? "checked" : ""} ${editable(t) || people.includes(staff.name) ? "" : "disabled"}>
        <span>${escA(c.text)}</span></label>`).join("")}
      <div class="tchk-prog">${cDone}/${t.checklist.length}</div></div>` : ""}
    <label>Owner ${canAssign(t) ? `<select data-owner>${options([...new Set([t.assignedTo, ...members].filter(Boolean))], t.assignedTo)}</select>` : escA(t.assignedTo)}</label>
    ${editable(t) ? `<label>Move to <select data-move>${options(lanes.map(l => l[0]), t.status)}</select></label>` : ""}
    <details><summary>Details &amp; updates (${(t.updates || []).length})</summary>
        ${t.desc ? `<div class="sub2"><b>Description:</b> ${escA(t.desc)}</div>` : ""}
        <div class="sub2"><b>Assigned by:</b> ${escA(t.by || "—")} · <b>Created:</b> ${amsFmtDate(t.created)}${t.doneAt ? ` · <b>Completed:</b> ${amsFmtDate(t.doneAt)}` : ""}</div>
        ${(t.links || []).length ? `<div class="sub2"><b>Links:</b> ${t.links.filter(l => /^https?:\/\//i.test(l)).map(l => `<a href="${escA(l)}" target="_blank" rel="noopener">${escA(l)}</a>`).join(" · ")}</div>` : ""}
        ${(t.attachments || []).length ? `<div class="sub2"><b>Attachments:</b> ${t.attachments.map(f => f.fileId
          ? `<a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">${escA(f.name)}</a>` : escA(f.name)).join(" · ")}</div>` : ""}
        ${(t.updates || []).map(u => `<div class="sub2 tr-view"><b>${escA(u.by)}</b> · ${amsFmtDate(u.date)}${u.note ? ` — ${escA(u.note)}` : ""}
          ${(u.files || []).map(f => f.fileId ? `<a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">${escA(f.name)}</a>` : escA(f.name)).join(" · ")}</div>`).join("")}
        ${(t.assignedTo === staff.name || t.byId === staff.id || can("manage_tasks")) ? `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px">
          <button class="abtn ghost sm" data-idelay="${escA(t.id)}">Edit / reschedule</button>
          <input type="text" placeholder="Note / update…" data-inote="${escA(t.id)}" style="flex:1;min-width:160px;padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
          <input type="file" multiple data-ifile="${escA(t.id)}" style="font-size:.8rem">
          <button class="abtn sm" data-iupdate="${escA(t.id)}">Post update</button>
        </div>
        <div class="hidden" data-iedit="${escA(t.id)}" style="margin-top:8px;display:grid;gap:7px">
          <div style="display:flex;gap:7px;flex-wrap:wrap">
            <input data-etask value="${escA(t.task)}" placeholder="Task title" style="flex:2;min-width:160px;padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
            <input data-edesc value="${escA(t.desc || "")}" placeholder="Description" style="flex:2;min-width:160px;padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center">
            <input type="date" data-edue value="${escA(t.due || "")}" style="padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
            <input type="time" data-etime value="${escA(t.dueTime || "")}" style="padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
            <select data-epri style="padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
              ${["Low", "Medium", "High"].map(p => `<option ${p === t.priority ? "selected" : ""}>${p}</option>`).join("")}</select>
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:flex-start">
            <div style="flex:1;min-width:180px"><div class="sub2" style="margin:0 0 3px 2px">Assigned to</div>
              ${peoplePickerHtml("assignees").replace('name="assignees"', `name="assignees" value="${escA(people.join(", "))}"`)}</div>
            <div style="flex:1;min-width:180px"><div class="sub2" style="margin:0 0 3px 2px">Watchers</div>
              ${peoplePickerHtml("watchers").replace('name="watchers"', `name="watchers" value="${escA((t.watchers || []).join(", "))}"`)}</div>
          </div>
          <div><div class="sub2" style="margin:0 0 3px 2px">Checklist (one per line)</div>
            <textarea data-echk rows="3" style="width:100%;padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">${escA((t.checklist || []).map(c => c.text).join("\n"))}</textarea></div>
          <input data-ereason placeholder="Reason — required if the deadline changes" style="padding:6px 10px;border:1px solid #d6dee6;border-radius:8px">
          <div style="display:flex;gap:7px">
            <button class="abtn sm" data-esave="${escA(t.id)}">Save changes</button>
            <button class="abtn ghost sm" data-ecancel="${escA(t.id)}">Cancel</button>
          </div>
        </div>` : ""}
    </details></article>`; };
  el.innerHTML = `<div class="page-head-row"><div><div class="page-title">KII team task board</div>
    <div class="page-sub">Drag a card or use Move to. Applicant tasks stay in the applicant record.</div></div>
    ${manage ? `<button class="abtn sm" id="addInternal">${IC.plus} Add task</button>` : ""}</div>
    <div class="board-tools"><label>Team member <select id="boardWho"><option value="">Everyone</option>
    ${options([...new Set([...members, ...tasks.map(t => t.assignedTo)].filter(Boolean))], fAssignee)}</select></label>
    <span>${done} of ${visible.length} completed</span><progress aria-label="Team task completion" value="${done}" max="${visible.length || 1}"></progress>
    ${P.get("f") ? '<a href="?v=tasks">Show all columns</a>' : ""}</div>
    <div class="ams-card hidden" id="internalFormCard"><h3>New Internal Task</h3>
      <form id="internalTaskForm" class="inline-form">
        <div class="grid-2">
          <div><label for="boardTitle">Task *</label><input id="boardTitle" name="task" required></div>
          <div><label>Assigned to <span class="sub2">(one or more people)</span></label>${peoplePickerHtml("assignees")}</div>
          <div><label>Watchers <span class="sub2">(view only — get notified)</span></label>${peoplePickerHtml("watchers")}</div>
          </div><details><summary>Details, deadline and attachments</summary><div class="grid-2">
          <div><label>Description</label><input name="desc"></div>
          <div><label>Deadline</label><input type="date" name="due"></div>
          <div><label>Priority</label><select name="priority"><option>Low</option><option selected>Medium</option><option>High</option></select></div>
          <div><label>Related applicant (optional)</label><select name="appId"><option value="">— Internal (no applicant) —</option>
            ${amsGetApplicants().map(a => `<option value="${escA(a.id)}">${escA(a.name)}</option>`).join("")}</select></div>
          <div><label>Checklist <span class="sub2">(one item per line — tickable on the card)</span></label><textarea name="checklist" rows="3" placeholder="Step one…&#10;Step two…"></textarea></div>
          <div><label>Reference links (one per line)</label><textarea name="links" rows="2" placeholder="https://…"></textarea></div>
          <div><label>Attachments (files, images…)</label><input type="file" name="files" multiple></div>
        </div>
        </details><div style="margin-top:10px;display:flex;gap:8px">
          <button class="abtn sm" type="submit">Create Task</button>
          <button class="abtn ghost sm" type="button" id="cancelInternal">Cancel</button>
        </div>
      </form>
    </div>

    <div class="team-board">${lanes.filter(l => !["open", "prog", "done"].includes(P.get("f")) || P.get("f") === l[2]).map(([status, label, key]) => {
      const group = visible.filter(t => (t.status || "Open") === status);
      return `<section class="board-lane ${key}" data-lane="${status}"><h3>${label} <small>${group.length}</small></h3>
        ${group.map(card).join("") || '<p class="sub2">No tasks here.</p>'}
        ${manage ? `<button class="abtn ghost sm" data-add="${status}">+ Add task</button>` : ""}</section>`;
    }).join("")}</div>`;
  $ams("#boardWho", el).onchange = e => nav("?v=tasks&who=" + encodeURIComponent(e.target.value));
  const move = (id, status) => {
    const t = amsGetInternalTasks().find(t => t.id === id);
    if (!t || !editable(t) || t.status === status || !lanes.some(l => l[0] === status)) return;
    const date = new Date().toISOString();
    amsUpdateInternalTask(id, { status, doneAt: status === "Completed" ? date : null,
      updates: [...(t.updates || []), { by: staff.name, date, note: `${t.status} to ${status}`, files: [] }] });
    iNotify(t, `${staff.name} moved "${t.task}" to ${status}.`); route();
  };
  $$ams("[data-card]", el).forEach(c => {
    const id = c.dataset.card;
    c.ondragstart = e => { e.dataTransfer.setData("application/x-kii-task", id); e.dataTransfer.effectAllowed = "move"; };
    const select = $ams("[data-move]", c), owner = $ams("[data-owner]", c);
    if (select) select.onchange = () => move(id, select.value);
    if (owner) owner.onchange = () => {
      const t = amsGetInternalTasks().find(t => t.id === id);
      if (!t || !canAssign(t) || !members.includes(owner.value)) return;
      amsUpdateInternalTask(id, { assignedTo: owner.value });
      const next = amsGetStaff().find(s => s.active && s.name === owner.value);
      if (next && next.id !== staff.id) amsNotify(next.id, `Assigned to you: "${t.task}"`, "admin.html?v=tasks");
      route();
    };
  });
  $$ams("[data-lane]", el).forEach(l => {
    l.ondragover = e => { if (e.dataTransfer.types.includes("application/x-kii-task")) e.preventDefault(); };
    l.ondrop = e => { e.preventDefault(); move(e.dataTransfer.getData("application/x-kii-task"), l.dataset.lane); };
  });
  /* internal task creation + updates */
  const iCard = $ams("#internalFormCard", el);
  $$ams(".att-picker", iCard).forEach(w => initAttPicker(w, { valueOf: s => s.name }));
  let initialStatus = "Open";
  const openForm = status => {
    initialStatus = status;
    $ams("h3", iCard).textContent = `New task: ${status}`;
    iCard.classList.remove("hidden");
    $ams("[name=task]", iCard).focus();
  };
  $ams("#addInternal", el)?.addEventListener("click", () => openForm("Open"));
  $$ams("[data-add]", el).forEach(b => b.onclick = () => openForm(b.dataset.add));
  $ams("#cancelInternal", el)?.addEventListener("click", () => iCard.classList.add("hidden"));
  const saveFiles = async (input) => {
    const out = [];
    for (const f of (input?.files || [])) {
      const fid = amsUid("f");
      if (await KII.saveFile(fid, f)) out.push({ fileId: fid, name: f.name, size: f.size });
    }
    return out;
  };
  $ams("#internalTaskForm", el)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!manage) return;
    const f = e.target;
    if (!f.task.value.trim()) return f.task.focus();
    const submit = f.querySelector("[type=submit]");
    submit.disabled = true;
    let attachments;
    try { attachments = await saveFiles(f.files); }
    finally { submit.disabled = false; }
    const app = amsGetApplicants().find(a => a.id === f.appId.value);
    const assignees = (f.assignees?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const watchers = (f.watchers?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    if (!assignees.length) assignees.push(fAssignee || staff.name);
    const list = amsGetInternalTasks();
    list.unshift({
      id: amsUid("it"), task: f.task.value.trim(), desc: f.desc.value.trim(),
      assignedTo: assignees[0], assignees, watchers, by: staff.name, byId: staff.id,
      checklist: f.checklist.value.split("\n").map(s => s.trim()).filter(Boolean).map(text => ({ text, done: false })),
      due: f.due.value, status: initialStatus, priority: f.priority.value,
      doneAt: initialStatus === "Completed" ? new Date().toISOString() : null,
      appId: f.appId.value || "", appName: app ? app.name : "— Internal —",
      links: f.links.value.split("\n").map(s => s.trim()).filter(Boolean),
      attachments, updates: [], created: new Date().toISOString(),
    });
    amsSaveInternalTasks(list);
    const staffL = amsGetStaff();
    assignees.forEach(n => { const s = staffL.find(x => x.name === n);
      if (s && s.id !== staff.id) amsNotify(s.id, `New internal task from ${staff.name}: "${f.task.value.trim()}"`, "admin.html?v=tasks"); });
    watchers.forEach(n => { const s = staffL.find(x => x.name === n);
      if (s && s.id !== staff.id) amsNotify(s.id, `You're watching task "${f.task.value.trim()}"`, "admin.html?v=tasks"); });
    if (fAssignee && fAssignee !== assignees[0]) nav("?v=tasks&who=" + encodeURIComponent(assignees[0]));
    else if (P.get("f")) nav("?v=tasks");
    else route();
  });
  const iNotify = (t, text) => { if (t && t.byId !== staff.id) amsNotify(t.byId, text, "admin.html?v=tasks"); };
  $$ams("[data-idelay]", el).forEach(b => b.addEventListener("click", () => {
    const wrap = $ams(`[data-iedit="${b.dataset.idelay}"]`, el);
    if (!wrap) return;
    wrap.classList.toggle("hidden");
    if (!wrap.classList.contains("hidden"))
      $$ams(".att-picker", wrap).forEach(w => initAttPicker(w, { valueOf: s => s.name }));
  }));
  $$ams("[data-ichk]", el).forEach(cb => cb.addEventListener("change", () => {
    const [id, i] = cb.dataset.ichk.split("|");
    const t = amsGetInternalTasks().find(x => x.id === id);
    const it = t && t.checklist && t.checklist[+i];
    if (!it) return;
    it.done = cb.checked; it.doneBy = cb.checked ? staff.name : null;
    it.doneAt = cb.checked ? new Date().toISOString() : null;
    amsUpdateInternalTask(id, { checklist: t.checklist });
    if (cb.checked && t.checklist.every(c => c.done)) iNotify(t, `Checklist complete on task "${t.task}"`);
    route();
  }));
  $$ams("[data-ecancel]", el).forEach(b => b.addEventListener("click", () => {
    $ams(`[data-iedit="${b.dataset.ecancel}"]`, el)?.classList.add("hidden");
  }));
  $$ams("[data-esave]", el).forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.esave, wrap = $ams(`[data-iedit="${id}"]`, el);
    const t = amsGetInternalTasks().find(x => x.id === id);
    if (!t || !wrap) return;
    const newTask = $ams("[data-etask]", wrap).value.trim() || t.task;
    const newDesc = $ams("[data-edesc]", wrap).value.trim();
    const newDue = dateVal($ams("[data-edue]", wrap));
    const newTime = $ams("[data-etime]", wrap).value;
    const newPri = $ams("[data-epri]", wrap).value;
    const reason = $ams("[data-ereason]", wrap).value.trim();
    const assignees = (wrap.querySelector('input[name=assignees]')?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const watchers = (wrap.querySelector('input[name=watchers]')?.value || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean);
    const checklistTexts = ($ams("[data-echk]", wrap)?.value || "").split("\n").map(x => x.trim()).filter(Boolean);
    if (!assignees.length) assignees.push(t.assignedTo || staff.name);
    if (newDue && !KII.validDate(newDue)) return alert("Use a date in YYYY-MM-DD format.");
    const dueChanged = (t.due || "") !== newDue || (t.dueTime || "") !== newTime;
    if (dueChanged && !reason) { $ams("[data-ereason]", wrap).focus(); return alert("Please give a reason for rescheduling this task."); }
    const now = new Date().toISOString(), fromDue = t.due, fromTime = t.dueTime || "";
    const when = newDue ? amsFmtDate(newDue) + (newTime ? " " + newTime : "") : "no deadline";
    const oldPeople = (t.assignees && t.assignees.length ? t.assignees : [t.assignedTo]).filter(Boolean);
    const oldWatchers = t.watchers || [];
    amsUpdateInternalTask(id, {
      task: newTask, desc: newDesc, priority: newPri, due: newDue, dueTime: newTime || null,
      assignedTo: assignees[0], assignees, watchers,
      checklist: checklistTexts.map(text => (t.checklist || []).find(c => c.text === text) || { text, done: false }),
      dueHistory: dueChanged ? [...(t.dueHistory || []), { from: fromDue, fromTime, to: newDue, toTime: newTime || "", reason, by: staff.name, date: now }] : (t.dueHistory || []),
      updates: [...(t.updates || []), { by: staff.name, date: now, files: [],
        note: dueChanged ? (fromDue ? `Rescheduled ${amsFmtDate(fromDue)}${fromTime ? " " + fromTime : ""} → ${when}` : `Deadline set to ${when}`) + ` — ${reason}` : "Task details updated" }],
    });
    const staffL = amsGetStaff();
    const nByName = (n, text) => { const s = staffL.find(x => x.name === n); if (s && s.id !== staff.id) amsNotify(s.id, text, "admin.html?v=tasks"); };
    if (dueChanged) {
      iNotify(t, `Task "${newTask}" rescheduled to ${when} — ${reason}`);
      assignees.forEach(n => nByName(n, `Task "${newTask}" rescheduled to ${when} — ${reason}`));
      watchers.forEach(n => nByName(n, `Task "${newTask}" rescheduled to ${when} — ${reason}`));
    } else {
      assignees.filter(n => !oldPeople.includes(n)).forEach(n => nByName(n, `Assigned to you: "${newTask}"`));
      watchers.filter(n => !oldWatchers.includes(n)).forEach(n => nByName(n, `You're now watching task "${newTask}"`));
    }
    nav("?v=tasks");
  }));
  $$ams("[data-iupdate]", el).forEach(b => b.addEventListener("click", async () => {
    const id = b.dataset.iupdate;
    const note = $ams(`[data-inote="${id}"]`, el)?.value.trim() || "";
    const files = await saveFiles($ams(`[data-ifile="${id}"]`, el));
    if (!note && !files.length) return;
    const t = amsGetInternalTasks().find(x => x.id === id);
    amsUpdateInternalTask(id, {
      updates: [...(t.updates || []), { by: staff.name, date: new Date().toISOString(), note, files }],
    });
    if (t.byId !== staff.id) amsNotify(t.byId, `Update on task "${t.task}" by ${staff.name}`, "admin.html?v=tasks");
    nav("?v=tasks");
  }));
}

/* ============ VIEW: TEAM CHAT ============ */
function viewChat(el) {
  const room = P.get("room") || "";
  const people = amsGetStaff().filter(s => s.id !== staff.id);
  const apps = amsGetApplicants();
  const myGroups = amsGetGroups().filter(g => g.members.includes(staff.id) || g.by === staff.id);
  const teamRooms = [
    ...people.map(s => ({ room: "dm:" + [staff.id, s.id].sort().join(":"), name: s.name, kind: s.title || s.roleLabel || "Staff", direct: s.id })),
    ...myGroups.map(g => ({ room: "cg:" + g.id, name: g.name, kind: `Group · ${g.members.length} staff${g.appId ? " + applicant" : ""}`, grp: g })),
  ];
  const applicantRooms = apps.map(a => ({ room: "app:" + a.id, name: a.applicantName || a.name, kind: a.name, appId: a.id, external: true }));
  const rooms = [...teamRooms, ...applicantRooms];
  const cur = rooms.find(r => r.room === room) || null;
  const msgs = cur ? (cur.external ? amsGetChat(cur.appId) : amsGetStaffChat(cur.room)) : [];

  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">Team Chat</div>
      <div class="page-sub">Internal — chat with a team member or a group you created · External — one-to-one with an applicant</div></div>
      <button class="abtn sm" id="newGroupBtn">${IC.plus} New Group</button></div>
    <div class="ams-card hidden" id="groupFormCard"><h3>Create Group Chat</h3>
      <form id="groupForm" class="inline-form">
        <div class="grid-2">
          <div><label>Group name *</label><input name="gname" required placeholder="e.g. Jamana Fashion team"></div>
          <div><label>Include applicant (optional — max 1)</label><select name="gapp"><option value="">— None —</option>
            ${apps.map(a => `<option value="${escA(a.id)}">${escA(a.applicantName || a.name)}</option>`).join("")}</select></div>
        </div>
        <div class="sub2" style="margin:8px 0 4px">Staff members:</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">${people.map(s =>
          `<label style="display:flex;gap:6px;align-items:center;font-size:.85rem"><input type="checkbox" name="gm" value="${escA(s.id)}"> ${escA(s.name)}</label>`).join("")}</div>
        <div style="margin-top:10px;display:flex;gap:8px">
          <button class="abtn sm" type="submit">Create Group</button>
          <button class="abtn ghost sm" type="button" id="cancelGroup">Cancel</button>
        </div>
      </form>
      <div class="sub2" style="margin-top:8px">You are always included. If an applicant is added, they only see this group's messages — never other applicants.</div>
    </div>
    <div class="chat-layout">
      <div class="chat-rooms">
        <div class="chat-rooms-h">Internal — Team</div>
        ${teamRooms.map(r => `<a class="chat-room ${cur && r.room === cur.room ? "on" : ""}" href="?v=chat&room=${encodeURIComponent(r.room)}">
          <span class="chat-av">${escA(r.name.slice(0, 2).toUpperCase())}</span>
          <span><b>${escA(r.name)}</b><small>${escA(r.kind)}</small></span>
          ${chatUnread[r.room] ? `<span class="room-unread">${chatUnread[r.room]}</span>` : ""}</a>`).join("")}
        <div class="chat-rooms-h" style="border-top:1px solid #eef1f5;margin-top:6px;padding-top:10px">External — Applicants</div>
        ${applicantRooms.map(r => `<a class="chat-room ${cur && r.room === cur.room ? "on" : ""}" href="?v=chat&room=${encodeURIComponent(r.room)}">
          <span class="chat-av" style="background:#0e7490">${escA(r.name.slice(0, 2).toUpperCase())}</span>
          <span><b>${escA(r.name)}</b><small>${escA(r.kind)}</small></span>
          ${chatUnread[r.room] ? `<span class="room-unread">${chatUnread[r.room]}</span>` : ""}</a>`).join("")
          || '<div class="sub2" style="padding:6px 10px">No applicants yet.</div>'}
      </div>
      <div class="chat-main ams-card" style="margin:0;display:flex;flex-direction:column">
        ${cur ? `<h3 style="margin-top:0">${escA(cur.name)} ${cur.external ? '<span class="chip" style="background:#ecfeff;color:#0e7490">Applicant</span>' : '<span class="chip" style="background:#e7f4ee;color:#166e4a">Team</span>'}</h3>
        <div id="schatBox" class="chat-box">${msgs.map(m => {
          const mine = cur.external ? m.from === "staff" : m.fromId === staff.id;
          const who = cur.external ? (m.from === "staff" ? m.name : (m.name || "Applicant")) : m.fromName;
          return `<div class="chat-msg ${mine ? "mine" : ""}">
            <div class="chat-who">${escA(who)} <small>${new Date(m.date).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</small></div>
            ${m.text ? `<div class="chat-bub">${escA(m.text)}</div>` : ""}
            ${(m.files || []).map(f => f.fileId
              ? `<a href="#" class="view-upload chat-file" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📄 ${escA(f.name)}</a>`
              : `<span class="chat-file">📄 ${escA(f.name)}</span>`).join("")}</div>`;
        }).join("") || '<div class="empty-state">No messages yet — say hello.</div>'}</div>
        <form id="schatForm" style="display:flex;gap:9px;margin-top:12px;align-items:center;flex-wrap:wrap">
          <input name="text" placeholder="Message ${escA(cur.name)}…" autocomplete="off"
            style="flex:1;min-width:200px;padding:10px 14px;border:1px solid #d6dee6;border-radius:9px;font-family:inherit;font-size:.88rem">
          <label class="abtn ghost sm" style="cursor:pointer" title="Attach file / image / video">📎<input type="file" name="files" multiple class="hidden"></label>
          <button class="abtn">Send</button>
          <div id="chatPicked" class="chat-picked"></div></form>`
        : '<div class="empty-state" style="padding:40px">Select a person, project group or applicant on the left to start chatting.</div>'}
      </div>
    </div>`;
  if (cur && chatUnread[cur.room]) markChatRead(cur.room, "staff:" + staff.id); // only consume real unread — a bare re-render must not loop
  const box = $ams("#schatBox", el);
  if (box) box.scrollTop = box.scrollHeight;
  if (!el.dataset.chatFileBound) {
    el.dataset.chatFileBound = "1";
    el.addEventListener("click", async (e) => {
      const a = e.target.closest(".chat-file.view-upload, .view-upload.chat-file");
      if (!a) return;
      e.preventDefault();
      const f = await KII.getFile(a.dataset.fid);
      if (f) window.open(URL.createObjectURL(f), "_blank");
    });
  }
  /* a new message arrives while this view is open — re-render without losing a draft reply */
  chatViewRefresh = () => {
    if (P.get("v") !== "chat") { chatViewRefresh = null; return; }
    const draft = $ams('#schatForm input[name=text]', el)?.value || "";
    viewChat(el);
    const ni = $ams('#schatForm input[name=text]', el);
    if (ni && draft) { ni.value = draft; }
  };
  const pickedEl = $ams("#chatPicked", el);
  const showPicked = (inp) => { if (pickedEl) pickedEl.innerHTML = [...inp.files].map(f => `<span class="chat-file">📎 ${escA(f.name)}</span>`).join(""); };
  $ams('#schatForm input[type=file]', el)?.addEventListener("change", (e) => showPicked(e.target));
  $ams("#schatForm", el)?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button.abtn");
    const text = e.target.text.value.trim();
    const files = [];
    const picked = [...(e.target.files?.files || [])];
    if (picked.length) { btn.disabled = true; btn.textContent = "Uploading…"; }
    for (const fl of picked) {
      const fid = amsUid("f");
      if (await KII.saveFile(fid, fl)) files.push({ fileId: fid, name: fl.name, size: fl.size, type: fl.type });
      else alert(`Could not upload "${fl.name}" — it may be too large, please try again.`);
    }
    btn.disabled = false; btn.textContent = "Send";
    if (!text && !files.length) return;
    if (pickedEl) pickedEl.innerHTML = "";
    if (cur.external) {
      amsPostChat(cur.appId, { from: "staff", name: staff.name + " (KII)", text, files });
      markChatRead(cur.room, "staff:" + staff.id);
    } else {
      amsPostStaffChat(cur.room, { fromId: staff.id, fromName: staff.name, text, files });
      if (cur.direct) amsNotify(cur.direct, `Message from ${staff.name}: "${text.slice(0, 60)}"`, `admin.html?v=chat&room=${encodeURIComponent(cur.room)}`);
      if (cur.grp) {
        cur.grp.members.filter(id => id !== staff.id).forEach(id =>
          amsNotify(id, `${cur.grp.name}: ${staff.name} — "${text.slice(0, 60)}"`, `admin.html?v=chat&room=${encodeURIComponent(cur.room)}`));
        markChatRead(cur.room, "staff:" + staff.id);
        if (cur.grp.appId) amsPostChat(cur.grp.appId, { from: "staff", name: staff.name + ` (KII · ${cur.grp.name})`, text });
      }
    }
    nav(`?v=chat&room=${encodeURIComponent(cur.room)}`);
  });
  const gCard = $ams("#groupFormCard", el);
  $ams("#newGroupBtn", el)?.addEventListener("click", () => gCard.classList.toggle("hidden"));
  $ams("#cancelGroup", el)?.addEventListener("click", () => gCard.classList.add("hidden"));
  $ams("#groupForm", el)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const members = [staff.id, ...[...f.querySelectorAll('input[name="gm"]:checked')].map(c => c.value)];
    const g = { id: amsUid("g"), name: f.gname.value.trim(), members, appId: f.gapp.value || "", by: staff.id, created: new Date().toISOString() };
    amsSaveGroups([g, ...amsGetGroups()]);
    members.filter(id => id !== staff.id).forEach(id =>
      amsNotify(id, `${staff.name} added you to group "${g.name}"`, `admin.html?v=chat&room=${encodeURIComponent("cg:" + g.id)}`));
    nav(`?v=chat&room=${encodeURIComponent("cg:" + g.id)}`);
  });
}

/* ============ VIEW: EVALUATIONS (all) ============ */
function viewEvaluations(el) {
  const apps = amsGetApplicants();
  const queue = apps.filter(a => amsWorkflow(a) === "A" && ["Screening", "Committee Review", "Pitch & Expert Evaluation"].includes(a.stage) && !a.outcome);
  const rows = apps.flatMap(a => (a.evaluations || [])
    .map(e => ({ ...e, appId: a.id, appName: a.name })))
    .sort((x, y) => new Date(y.date) - new Date(x.date));
  el.innerHTML = `
    <div class="page-title">Expert Evaluations</div>
    <div class="page-sub">Technical review queue and completed evaluations</div>

    <div class="ams-card"><h3>Awaiting Evaluation (${queue.length})</h3>
      <div class="sub2" style="margin:-6px 0 10px">Cases in Workflow A evaluation stages — open one to submit your assessment.</div>
      <table class="tbl"><thead><tr><th>Applicant / Project</th><th>Sector</th><th>Assigned</th><th>Evaluations</th><th>Your status</th><th>Days waiting</th><th></th></tr></thead><tbody>
      ${queue.map(a => {
        const mine = (a.evaluations || []).find(e => e.staffId === staff.id);
        const n = (a.evaluations || []).filter(e => e.status === "Completed").length;
        return `<tr>
        <td><b>${escA(a.name)}</b><div class="sub2">${blindReview() ? "Applicant hidden (blind review)" : escA(a.applicantName || "")}</div></td>
        <td>${escA(a.sector)}</td><td>${escA(a.assignedToName || "—")}</td>
        <td>${n}</td>
        <td>${mine ? chipStatus(mine.status) : '<span class="chip chip-pending">To do</span>'}</td>
        <td>${amsDaysSince(a.lastActivity)}</td>
        <td><a class="abtn sm" href="?v=applicant&id=${encodeURIComponent(a.id)}&tab=evaluations">${mine ? "View" : "Review"}</a></td>
      </tr>`; }).join("") || '<tr><td colspan="7"><div class="empty-state">Queue is empty.</div></td></tr>'}
      </tbody></table>
    </div>

    <div class="ams-card" style="padding:8px 20px"><h3 style="padding:10px 0 4px">All Evaluations</h3><table class="tbl"><thead><tr>
      <th>Applicant</th><th>Expert</th><th>Date</th><th>Score</th><th>Status</th><th>Notes</th><th></th>
    </tr></thead><tbody>
    ${rows.map(e => `<tr>
      <td><a href="?v=applicant&id=${encodeURIComponent(e.appId)}&tab=evaluations"><b>${escA(e.appName)}</b></a></td>
      <td>${escA(e.expert)}</td><td>${amsFmtDate(e.date)}</td>
      <td>${evalTotal(e) != null ? `<b>${evalTotal(e)}/100</b>` : "—"}${e.recommendation ? `<div class="sub2">${escA(e.recommendation)}</div>` : ""}</td>
      <td>${chipStatus(e.status)}</td><td class="sub2">${escA(e.notes || "")}</td>
      <td class="act-dots">${IC.dots}</td>
    </tr>`).join("") || '<tr><td colspan="7"><div class="empty-state">No evaluations.</div></td></tr>'}
    </tbody></table></div>`;
}

/* ============ VIEW: REPORTS ============ */
/* portfolio management metrics — aggregate KPI health across all evaluated innovators */
function portfolioBlock(apps) {
  const evald = apps.filter(a => (a.kpiSheets || []).length);
  if (!evald.length) return `
    <div class="ams-card"><h3>Portfolio Health (KPI)</h3>
      <div class="empty-state">No KPI evaluation sheets completed yet — portfolio metrics appear here once innovators are scored.</div></div>`;
  const lat = (a) => a.kpiSheets[0];
  const n = evald.length;
  const avg = Math.round(evald.reduce((s, a) => s + lat(a).pct, 0) / n);
  const goodN = evald.filter(a => lat(a).pct >= 60).length;
  const riskN = evald.filter(a => lat(a).pct < 40).length;
  const goodPct = Math.round(goodN / n * 100), riskPct = Math.round(riskN / n * 100);
  const dist = {};
  const stageDist = {};
  evald.forEach(a => {
    const r = (lat(a).rating || "?").split(" — ")[0];
    dist[r] = (dist[r] || 0) + 1;
    const st = lat(a).values?.v_a1_stage || "Not scored";
    stageDist[st] = (stageDist[st] || 0) + 1;
  });
  const sum = (k) => evald.reduce((s, a) => s + (+lat(a).values?.["v_" + k] || 0), 0);
  const scaled = evald.filter(a => lat(a).values?.v_a1_stage === "Scaling").length;
  const investReady = evald.filter(a => lat(a).pct >= 80).length;
  const tgt = (ok, text) => `<td class="text-right ${ok ? "kpi-ok" : "kpi-bad"}">${ok ? "✓" : "✗"} ${text}</td>`;
  return `
    <div class="grid-2col">
      <div class="ams-card"><h3>Portfolio Health (KPI Framework)</h3>
        <table class="tbl"><tbody>
          <tr><td>Innovators evaluated</td><td class="text-right"><b>${n}</b></td><td></td></tr>
          <tr><td>Average score</td><td class="text-right"><b>${avg}%</b></td>${tgt(avg > 60, "target &gt;60")}</tr>
          <tr><td>% Excellent / Good</td><td class="text-right"><b>${goodPct}%</b></td>${tgt(goodPct > 70, "target &gt;70%")}</tr>
          <tr><td>% At Risk / Critical</td><td class="text-right"><b>${riskPct}%</b></td>${tgt(riskPct < 15, "target &lt;15%")}</tr>
          <tr><td>Rating distribution</td><td colspan="2" class="text-right sub2">
            ${["Excellent", "Good", "Developing", "At Risk", "Critical"].map(r => `${r}: ${dist[r] || 0}`).join(" · ")}</td></tr>
          <tr><td>Development stage distribution</td><td colspan="2" class="text-right sub2">
            ${Object.entries(stageDist).map(([k, v]) => `${escA(k)}: ${v}`).join(" · ")}</td></tr>
        </tbody></table>
      </div>
      <div class="ams-card"><h3>Portfolio Impact <span class="sub2">(from latest KPI sheets)</span></h3>
        <table class="tbl"><tbody>
          <tr><td>Total innovators supported</td><td class="text-right"><b>${apps.length}</b></td></tr>
          <tr><td>Total beneficiaries reached</td><td class="text-right"><b>${sum("c1_direct").toLocaleString()}</b></td></tr>
          <tr><td>Total revenue generated</td><td class="text-right"><b>${amsMoney(sum("b2_revenue"))}</b></td></tr>
          <tr><td>Total jobs created</td><td class="text-right"><b>${sum("c3_jobs")}</b></td></tr>
          <tr><td>Innovations scaled (multi-site)</td><td class="text-right"><b>${scaled}</b></td></tr>
          <tr><td>Investment-ready innovations</td><td class="text-right"><b>${investReady}</b></td></tr>
        </tbody></table>
      </div>
    </div>`;
}

function viewReports(el) {
  const fFrom = P.get("from") || "", fTo = P.get("to") || "";
  const fSector = P.get("sector") || "", fStage = P.get("stage") || "";
  const fStatus = P.get("status") || "", fAssigned = P.get("assigned") || "";
  const fScope = P.get("scope") || "";
  const rType = P.get("r") || "all", rId = P.get("id") || "";
  const allApps = amsGetApplicants();
  const staffList = amsGetStaff();
  const roles = amsGetRoles();
  const sectors = [...new Set(allApps.map(a => a.sector).filter(Boolean))].sort();
  const assignees = [...new Set(allApps.map(a => a.assignedToName).filter(Boolean))].sort();

  let apps = allApps.filter(a =>
    (!fFrom || (a.appliedDate || "") >= fFrom) &&
    (!fTo || (a.appliedDate || "") <= fTo) &&
    (!fSector || a.sector === fSector) &&
    (!fStage || a.stage === fStage) &&
    (!fStatus || a.status === fStatus || a.outcome === fStatus || a.stage === fStatus
      || (fStatus === "Under Evaluation" && amsWorkflow(a) === "A" && a.stage !== "Submission Form")
      || (fStatus === "In Development" && amsWorkflow(a) === "B")) &&
    (!fAssigned || a.assignedToName === fAssigned) &&
    (!fScope || (fScope === "in" ? a.inScope : !a.inScope)));

  const rSel = { all: "Everything", applicant: "One applicant", staff: "One staff member", sector: "One sector",
    tasks: "Tasks only", meetings: "Meetings only", procurement: "Procurement only", evaluations: "Evaluations only" };
  let reportLabel = rSel[rType] || "Everything";
  let staffFocus = null;
  if (rType === "applicant" && rId) {
    apps = apps.filter(a => a.id === rId);
    reportLabel += " — " + (apps[0] ? (apps[0].name + " (" + (apps[0].applicantName || "") + ")") : rId);
  } else if (rType === "staff" && rId) {
    staffFocus = staffList.find(s => s.id === rId);
    if (staffFocus) { apps = apps.filter(a => a.assignedToName === staffFocus.name); reportLabel += " — " + staffFocus.name; }
  } else if (rType === "sector" && rId) {
    apps = apps.filter(a => a.sector === rId); reportLabel += " — " + rId;
  }

  let tasks = allTasks().filter(t => !t.appId || apps.some(a => a.id === t.appId) || t.internal);
  if (staffFocus) tasks = tasks.filter(t => t.assignedTo === staffFocus.name || t.by === staffFocus.name || t.byId === staffFocus.id);
  if (rType === "tasks" && rId) tasks = tasks.filter(t => t.assignedTo === rId || t.byId === rId);

  const only = { tasks: ["summary", "tasks"], meetings: ["summary", "meetings"],
    procurement: ["summary", "procurement"], evaluations: ["summary", "evaluations"] }[rType] || null;
  const sec = n => !only || only.includes(n);

  const support = apps.reduce((s, a) => s + (a.supportApproved || 0), 0);
  const spent = apps.reduce((s, a) => s + (a.spent || 0), 0);
  const byStage = STAGES.map(s => ({ label: s, value: apps.filter(a => a.stage === s).length, color: STAGE_COLORS[s] }));
  const sectorMap = {};
  apps.forEach(a => sectorMap[a.sector || "Other"] = (sectorMap[a.sector || "Other"] || 0) + 1);
  const secColors = ["#22c55e", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899", "#64748b"];
  const sectorSegs = Object.entries(sectorMap).map(([k, v], i) => ({ label: k, value: v, color: secColors[i % secColors.length] }));

  const decisions = apps.reduce((s, a) => s + (a.decisions || []).length, 0);
  let meetings = apps.flatMap(a => (a.meetings || []).map(m => ({ ...m, appName: a.name })));
  let prs = apps.flatMap(a => (a.procurement || []).map(p => ({ ...p, appName: a.name })));
  let evals = apps.flatMap(a => (a.evaluations || []).map(e => ({ ...e, appName: a.name })));
  if (staffFocus) {
    evals = evals.filter(e => e.expert === staffFocus.name || e.by === staffFocus.name);
    meetings = meetings.filter(m => m.by === staffFocus.name || m.owner === staffFocus.name);
  }
  const prsPending = prs.filter(p => p.status === "Pending");
  const prsApproved = prs.filter(p => p.status === "Approved");
  const pendingVal = prsPending.reduce((s, p) => s + (p.amount || 0), 0);
  const apprVal = prsApproved.reduce((s, p) => s + (p.amount || 0), 0);
  const supportReq = {};
  apps.forEach(a => (a.supportRequested || []).forEach(s => supportReq[s] = (supportReq[s] || 0) + 1));
  const byAssignee = {};
  tasks.forEach(t => {
    byAssignee[t.assignedTo] = byAssignee[t.assignedTo] || { open: 0, overdue: 0, done: 0 };
    if (t.status === "Completed") byAssignee[t.assignedTo].done++;
    else { byAssignee[t.assignedTo].open++; if (daysUntil(t.due) < 0) byAssignee[t.assignedTo].overdue++; }
  });
  const staffPerf = staffFocus ? {
    tasksDone: tasks.filter(t => t.status === "Completed" && (t.assignedTo === staffFocus.name || t.byId === staffFocus.id)).length,
    tasksOpen: tasks.filter(t => t.status !== "Completed" && (t.assignedTo === staffFocus.name || t.byId === staffFocus.id)).length,
    evalsDone: evals.length,
    meetingsHeld: meetings.length,
    appsHandled: apps.length,
  } : null;

  /* ---- narrative data for the professional summary ---- */
  const underEvalN = apps.filter(a => amsWorkflow(a) === "A" && a.stage !== "Submission Form" && !a.outcome).length;
  const activeN = apps.filter(a => a.status === "Active").length;
  const staleN = apps.filter(a => a.status === "Active" && amsDaysSince(a.lastActivity) > amsGetSettings().inactiveDays).length;
  const overdueT = tasks.filter(t => t.status !== "Completed" && daysUntil(t.due) < 0).length;
  const openT = tasks.filter(t => t.status !== "Completed").length;
  const doneT = tasks.filter(t => t.status === "Completed").length;
  const utilization = support ? Math.round(spent / support * 100) : 0;
  const today = new Date().toISOString().slice(0, 10);
  const periodText = fFrom || fTo ? `from ${fFrom ? amsFmtDate(fFrom) : "the beginning"} to ${fTo ? amsFmtDate(fTo) : "the present"}` : "the full reporting period";
  const topSector = Object.entries(sectorMap).sort((a, b) => b[1] - a[1])[0];

  const execParas = [
    `During ${periodText}, the Kurdistan Innovation Institute recorded <b>${apps.length}</b> application(s) in scope of this report, of which <b>${activeN}</b> are active projects and <b>${underEvalN}</b> are currently under evaluation or awaiting pitch review. ${topSector ? `The largest sector represented is <b>${escA(topSector[0])}</b> with ${topSector[1]} application(s).` : ""}`,
    `Financially, approved support commitments total <b>${amsMoney(support)}</b>, of which <b>${amsMoney(spent)}</b> has been spent (${utilization}% utilization), leaving <b>${amsMoney(support - spent)}</b> available. Procurement activity comprises <b>${prs.length}</b> purchase request(s): ${prsPending.length} pending (${amsMoney(pendingVal)}) and ${prsApproved.length} approved (${amsMoney(apprVal)}).`,
    `Operationally, the team logged <b>${tasks.length}</b> task(s) — ${openT} open and ${doneT} completed, with <b>${overdueT}</b> overdue — and conducted <b>${meetings.length}</b> meeting(s). <b>${decisions}</b> formal decision(s) were recorded. ${staleN ? `<b>${staleN}</b> active applicant(s) have shown no activity beyond the inactivity threshold and require follow-up.` : "No applicants currently exceed the inactivity threshold."}`,
  ];

  const findings = [
    apps.length ? `${apps.length} application(s) analysed across ${Object.keys(sectorMap).length || 0} sector(s); ${byStage.reduce((s, x) => s + x.value, 0)} reach the stage distribution shown in Section 3.` : "No applications match the selected filters.",
    underEvalN ? `${underEvalN} case(s) are in the evaluation pipeline — ensure expert reviewers are assigned to avoid delays.` : "No cases are currently awaiting evaluation.",
    overdueT ? `${overdueT} task(s) are overdue and should be re-prioritised or their deadlines renegotiated.` : "No tasks are currently overdue.",
    prsPending.length ? `${prsPending.length} purchase request(s) worth ${amsMoney(pendingVal)} await approval.` : "No purchase requests are pending approval.",
    utilization >= 80 ? `Support utilisation is high (${utilization}%) — plan additional funding requests for active projects.` : utilization > 0 ? `Support utilisation stands at ${utilization}%; remaining balance is ${amsMoney(support - spent)}.` : "No support has been committed yet.",
    staleN ? `${staleN} applicant(s) are inactive beyond the threshold — consider outreach or closure.` : "Applicant activity levels are healthy.",
  ];

  const recommendations = [
    overdueT ? `Clear or reschedule the ${overdueT} overdue task(s) within the next week.` : null,
    prsPending.length ? `Review and decide the ${prsPending.length} pending purchase request(s) totalling ${amsMoney(pendingVal)}.` : null,
    staleN ? `Contact the ${staleN} inactive applicant(s) or move them toward closure.` : null,
    underEvalN ? `Assign evaluators to the ${underEvalN} case(s) awaiting evaluation to keep the pipeline moving.` : null,
    !overdueT && !prsPending.length && !staleN && !underEvalN ? "No urgent actions identified — maintain current cadence of reviews and reporting." : null,
  ].filter(Boolean);

  const filterDesc = [fFrom && `from ${amsFmtDate(fFrom)}`, fTo && `to ${amsFmtDate(fTo)}`,
    fSector, fStage, fStatus, fAssigned && `assigned ${fAssigned}`, fScope].filter(Boolean).join(" · ") || "All records";
  const th = `<th style="text-align:left">Applicant</th><th style="text-align:left">Project</th><th>Sector</th><th>Stage</th><th>Status / Outcome</th><th>Assigned</th><th>Applied</th><th>Progress</th><th>Support Approved</th>`;

  el.innerHTML = `
    <div class="page-head-row no-print">
      <div><div class="page-title">Reports</div>
      <div class="page-sub">Program report — generated ${amsFmtDate(new Date().toISOString())}</div></div>
      <div class="qa-row">
        <button class="abtn ghost sm" id="csvApps">${IC.doc} Applicants CSV</button>
        <button class="abtn ghost sm" id="csvTasks">${IC.doc} Tasks CSV</button>
        <button class="abtn ghost sm" id="csvEvals">${IC.doc} Evaluations CSV</button>
        <button class="abtn ghost sm" id="csvMeet">${IC.doc} Meetings CSV</button>
        <button class="abtn ghost sm" id="csvPR">${IC.doc} Procurement CSV</button>
        <button class="abtn sm" onclick="window.print()">${IC.report} Print Report</button>
      </div>
    </div>

    <form id="reportFilters" class="filter-bar no-print" style="flex-wrap:wrap">
      <label>Report on <select name="r" id="rType">
        ${Object.entries(rSel).map(([k, v]) => `<option value="${k}" ${k === rType ? "selected" : ""}>${v}</option>`).join("")}
      </select></label>
      <label>Entity <select name="id" id="rEntity">
        <option value="">—</option>
        ${rType === "staff" ? staffList.map(s => `<option value="${escA(s.id)}" ${s.id === rId ? "selected" : ""}>${escA(s.name)}</option>`).join("")
          : rType === "sector" ? sectors.map(s => `<option value="${escA(s)}" ${s === rId ? "selected" : ""}>${escA(s)}</option>`).join("")
          : rType === "tasks" ? staffList.map(s => `<option value="${escA(s.name)}" ${s.name === rId ? "selected" : ""}>${escA(s.name)}</option>`).join("")
          : apps.length ? apps.map(a => `<option value="${escA(a.id)}" ${a.id === rId ? "selected" : ""}>${escA(a.name)}</option>`).join("") : ""}
      </select></label>
      <label>From <input type="date" name="from" value="${escA(fFrom)}"></label>
      <label>To <input type="date" name="to" value="${escA(fTo)}"></label>
      <label>Sector <select name="sector"><option value="">All</option>
        ${sectors.map(s => `<option ${s === fSector ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></label>
      <label>Stage <select name="stage"><option value="">All</option>
        ${STAGES.map(s => `<option ${s === fStage ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></label>
      <label>Status <select name="status"><option value="">All</option>
        ${["Active", "Inactive", "Under Evaluation", "In Development", "Rejected", "Withdrawn", "Approved", "Submission Form"].map(s => `<option ${s === fStatus ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></label>
      <label>Assigned <select name="assigned"><option value="">All</option>
        ${assignees.map(s => `<option ${s === fAssigned ? "selected" : ""}>${escA(s)}</option>`).join("")}</select></label>
      <label>Scope <select name="scope"><option value="">All</option>
        <option value="in" ${fScope === "in" ? "selected" : ""}>In scope</option>
        <option value="out" ${fScope === "out" ? "selected" : ""}>Out of scope</option></select></label>
      <button class="abtn sm" type="submit">Apply</button>
      <a class="abtn ghost sm" href="?v=reports">Reset</a>
    </form>

    <div class="report-sheet">
      <!-- letterhead -->
      <div class="letterhead">
        <img src="asset/kii_logocl.png" alt="KII" class="report-logo">
        <div class="letterhead-mid">
          <div class="lh-name">Kurdistan Innovation Institute</div>
          <div class="lh-line">Application Management System · Program Monitoring Report</div>
          <div class="lh-line2">${escA(amsGetSettings().callName)} · ${escA(reportLabel)}</div>
        </div>
        <table class="lh-meta"><tbody>
          <tr><td>Report No.</td><td>KII-RPT-${today.replace(/-/g, "")}-${amsUid("n").slice(-4).toUpperCase()}</td></tr>
          <tr><td>Date</td><td>${amsFmtDate(today)}</td></tr>
          <tr><td>Period</td><td>${escA(periodText)}</td></tr>
          <tr><td>Prepared by</td><td>${escA(staff.name)}</td></tr>
          <tr><td>Classification</td><td><b>Confidential — Internal</b></td></tr>
        </tbody></table>
      </div>
      <div class="filter-note">Scope of data: ${escA(filterDesc)}</div>

      <!-- 1. executive summary -->
      <h2 class="report-sec"><span class="sec-no">1</span> Executive Summary</h2>
      <div class="exec-body">
        ${execParas.map(p => `<p>${p}</p>`).join("")}
        <div class="kpi-strip">
          <div class="kpi"><b>${apps.length}</b><span>Applicants</span></div>
          <div class="kpi"><b>${underEvalN}</b><span>Under evaluation</span></div>
          <div class="kpi"><b>${amsMoney(support)}</b><span>Support committed</span></div>
          <div class="kpi"><b>${utilization}%</b><span>Utilized</span></div>
          <div class="kpi"><b>${overdueT}</b><span>Overdue tasks</span></div>
        </div>
      </div>

      <!-- 2. findings -->
      ${sec("summary") || sec("stage") || sec("financial") || sec("register") || sec("procurement") || sec("meetings") || sec("tasks") || sec("evaluations") || sec("portfolio") || sec("staff") ? `<h2 class="report-sec"><span class="sec-no">2</span> Key Findings</h2>
      <ul class="findings">${findings.map(f => `<li>${f}</li>`).join("")}</ul>` : ""}

      <!-- 3. recommendations -->
      <h2 class="report-sec"><span class="sec-no">3</span> Recommendations</h2>
      <ol class="recs">${recommendations.map(r => `<li>${r}</li>`).join("")}</ol>

      <!-- detail sections -->
      ${staffFocus ? `<h2 class="report-sec"><span class="sec-no">4</span> Staff Performance — ${escA(staffFocus.name)}</h2>
      <table class="tbl report-tbl"><tbody>
        <tr><td>Role / Title</td><td class="text-right"><b>${escA(roles[staffFocus.role]?.label || staffFocus.role)} · ${escA(staffFocus.title || "")}</b></td>
        <td>Status</td><td class="text-right"><b>${staffFocus.active ? "Active" : "Restricted"}</b></td>
        <td>Email</td><td class="text-right"><b>${escA(staffFocus.email)}</b></td></tr>
        <tr><td>Tasks completed</td><td class="text-right"><b>${staffPerf.tasksDone}</b></td>
        <td>Open / in progress</td><td class="text-right"><b>${staffPerf.tasksOpen}</b></td>
        <td>Evaluations submitted</td><td class="text-right"><b>${staffPerf.evalsDone}</b></td></tr>
        <tr><td>Meetings</td><td class="text-right"><b>${staffPerf.meetingsHeld}</b></td>
        <td>Applicants handled</td><td class="text-right"><b>${staffPerf.appsHandled}</b></td>
        <td></td><td></td></tr>
      </tbody></table>` : ""}

      ${sec("stage") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "5" : "4"}</span> Programme Data — Stage &amp; Sector Distribution</h2>
      <div class="grid-2col">
        <div class="ams-card"><h3>Applications by Stage</h3>${barChart(byStage)}</div>
        <div class="ams-card"><h3>Sector Distribution</h3>${donut(sectorSegs, apps.length, "Total")}</div>
      </div>` : ""}

      ${sec("financial") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "6" : "5"}</span> Financial Overview</h2>
      <table class="tbl report-tbl"><tbody>
        <tr><td>Total approved support</td><td class="text-right"><b>${amsMoney(support)}</b></td>
        <td>Total spent</td><td class="text-right"><b>${amsMoney(spent)}</b></td>
        <td>Remaining</td><td class="text-right"><b class="money-green">${amsMoney(support - spent)}</b></td>
        <td>Utilization</td><td class="text-right"><b>${utilization}%</b></td></tr>
      </tbody></table>
      <div class="sub2" style="margin-top:6px">Support requested: ${Object.entries(supportReq).map(([k, v]) => `${escA(k)} ×${v}`).join(" · ") || "—"}</div>` : ""}

      ${sec("register") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "7" : "6"}</span> Appendix A — Applicant Register (${apps.length})</h2>
      <table class="tbl report-tbl"><thead><tr>${th}</tr></thead><tbody>
        ${apps.map(a => `<tr>
          <td><b>${escA(a.applicantName || "—")}</b></td><td>${escA(a.name)}</td><td>${escA(a.sector || "—")}</td>
          <td>${escA(a.stage)}</td><td>${escA(a.status)}${a.outcome ? ` / ${escA(a.outcome)}` : ""}</td>
          <td>${escA(a.assignedToName || "—")}</td><td>${amsFmtDate(a.appliedDate)}</td><td>${a.progress ?? 0}%</td>
          <td>${a.supportApproved ? amsMoney(a.supportApproved) : "—"}</td></tr>`).join("")
          || '<tr><td colspan="9"><div class="empty-state">No applicants match the filters.</div></td></tr>'}
      </tbody></table>` : ""}

      ${sec("procurement") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "8" : "7"}</span> Appendix B — Procurement (${prs.length})</h2>
      <table class="tbl report-tbl"><tbody>
        <tr><td>Pending PRs</td><td class="text-right"><b>${prsPending.length}</b></td>
        <td>Pending value</td><td class="text-right"><b>${amsMoney(pendingVal)}</b></td>
        <td>Approved PRs</td><td class="text-right"><b>${prsApproved.length}</b></td>
        <td>Approved value</td><td class="text-right"><b>${amsMoney(apprVal)}</b></td></tr>
      </tbody></table>
      ${prs.length ? `<table class="tbl report-tbl" style="margin-top:10px"><thead><tr>
        <th>PR #</th><th style="text-align:left">Applicant / Project</th><th style="text-align:left">Title</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>
        ${prs.map(p => `<tr><td>${escA(p.number || p.id || "—")}</td><td>${escA(p.appName)}</td><td>${escA(p.title || p.desc || "—")}</td>
          <td>${p.amount ? amsMoney(p.amount) : "—"}</td><td>${amsFmtDate(p.date)}</td><td>${escA(p.status)}</td></tr>`).join("")}
      </tbody></table>` : '<div class="empty-state">No purchase requests.</div>'}` : ""}

      ${sec("meetings") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "9" : "8"}</span> Appendix C — Meetings (${meetings.length})</h2>
      <table class="tbl report-tbl"><thead><tr>
        <th style="text-align:left">Applicant / Project</th><th style="text-align:left">Meeting</th><th>Date</th><th>Time</th><th style="text-align:left">Location</th><th>Status</th></tr></thead><tbody>
        ${meetings.map(m => `<tr><td>${escA(m.appName)}</td><td>${escA(m.title)}</td><td>${amsFmtDate(m.date)}</td>
          <td>${escA(m.time || "—")}</td><td>${escA(m.location || "—")}</td><td>${escA(m.status)}</td></tr>`).join("")
          || '<tr><td colspan="6"><div class="empty-state">No meetings.</div></td></tr>'}
      </tbody></table>` : ""}

      ${sec("tasks") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "10" : "9"}</span> Appendix D — Tasks (${tasks.length})</h2>
      <table class="tbl report-tbl"><tbody>
        <tr><td>Open</td><td class="text-right"><b>${openT}</b></td>
        <td>Overdue</td><td class="text-right"><b>${overdueT}</b></td>
        <td>Completed</td><td class="text-right"><b>${doneT}</b></td></tr>
      </tbody></table>
      <table class="tbl report-tbl" style="margin-top:10px"><thead><tr>
        <th style="text-align:left">Task</th><th style="text-align:left">Description</th><th>Applicant</th><th>Assigned To</th><th>Due</th><th>Status</th><th>Priority</th></tr></thead><tbody>
        ${tasks.slice(0, 80).map(t => `<tr><td><b>${escA(t.task)}</b>${t.internal ? ' <span class="chip" style="background:#e0f2fe;color:#075985">Internal</span>' : ""}</td>
          <td>${escA(t.desc || "")}</td><td>${t.appId ? `<a href="?v=applicant&id=${encodeURIComponent(t.appId)}&tab=tasks">${escA(t.appName)}</a>` : escA(t.appName)}</td>
          <td>${escA(t.assignedTo)}</td><td>${amsFmtDate(t.due)}</td><td>${escA(t.status)}</td><td>${escA(t.priority || "—")}</td></tr>`).join("")
          || '<tr><td colspan="7"><div class="empty-state">No tasks.</div></td></tr>'}
      </tbody></table>` : ""}

      ${sec("evaluations") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "11" : "10"}</span> Appendix E — Evaluations (${evals.length})</h2>
      <table class="tbl report-tbl"><thead><tr>
        <th style="text-align:left">Applicant / Project</th><th style="text-align:left">Expert</th><th>Date</th><th>Score</th><th>Status</th><th style="text-align:left">Recommendation</th></tr></thead><tbody>
        ${evals.map(e => `<tr><td>${escA(e.appName)}</td><td>${escA(e.expert)}</td><td>${amsFmtDate(e.date)}</td>
          <td>${evalTotal(e) ?? "—"}</td><td>${escA(e.status)}</td><td>${escA(e.recommendation || "—")}</td></tr>`).join("")
          || '<tr><td colspan="6"><div class="empty-state">No evaluations yet.</div></td></tr>'}
      </tbody></table>` : ""}

      ${sec("portfolio") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "12" : "11"}</span> Portfolio Health (KPI)</h2>
      ${portfolioBlock(apps)}` : ""}

      ${sec("staff") ? `<h2 class="report-sec"><span class="sec-no">${staffFocus ? "13" : "12"}</span> Appendix F — Staff &amp; Access</h2>
      <table class="tbl report-tbl"><thead><tr><th style="text-align:left">Name</th><th style="text-align:left">Email</th><th>Job Title</th><th>Role</th><th>Status</th></tr></thead><tbody>
        ${staffList.map(s => `<tr><td><b>${escA(s.name)}</b></td><td>${escA(s.email)}</td><td>${escA(s.title || "—")}</td>
          <td>${escA(roles[s.role]?.label || s.role)}</td><td>${s.active ? "Active" : "Restricted"}</td></tr>`).join("")}
      </tbody></table>` : ""}

      <!-- signature block -->
      <div class="sig-block">
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">${escA(staff.name)}</div>
          <div class="sig-role">${escA(staff.title || roles[staff.role]?.label || staff.role)} — Prepared by</div>
          <div class="sig-date">Date: ______________</div></div>
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">&nbsp;</div>
          <div class="sig-role">Reviewed by</div><div class="sig-date">Date: ______________</div></div>
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">&nbsp;</div>
          <div class="sig-role">Approved by — ${escA(amsGetSettings().callName)}</div><div class="sig-date">Date: ______________</div></div>
      </div>

      <div class="report-foot">Kurdistan Innovation Institute · Confidential — for internal management use only<br>
        Generated ${amsFmtDate(today)} by ${escA(staff.name)} · Report No. KII-RPT-${today.replace(/-/g, "")}</div>
    </div>`;

  const rt = $ams("#rType", el);
  if (rt) rt.addEventListener("change", () => { P.set("r", rt.value); P.delete("id"); nav("?" + P.toString()); });

  $ams("#reportFilters", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    nav(`?v=reports&r=${rt.value}&id=${encodeURIComponent(f.id.value)}` +
      `&from=${f.from.value}&to=${f.to.value}&sector=${encodeURIComponent(f.sector.value)}` +
      `&stage=${encodeURIComponent(f.stage.value)}&status=${encodeURIComponent(f.status.value)}` +
      `&assigned=${encodeURIComponent(f.assigned.value)}&scope=${f.scope.value}`);
  });

  $ams("#csvApps", el).addEventListener("click", () =>
    downloadCsv("kii-applicants.csv", [
      ["Applicant", "Project", "Sector", "Scope", "Stage", "Status", "Outcome", "Assigned To", "Applied", "Progress %", "Support Requested", "Approved $", "Spent $"],
      ...apps.map(a => [a.applicantName || "", a.name, a.sector, a.inScope ? "In scope" : "Out of scope",
        a.stage, a.status, a.outcome || "", a.assignedToName || "", amsFmtDate(a.appliedDate),
        a.progress, (a.supportRequested || []).join("; "), a.supportApproved || 0, a.spent || 0])]));

  $ams("#csvTasks", el).addEventListener("click", () =>
    downloadCsv("kii-tasks.csv", [
      ["Task", "Description", "Applicant", "Assigned To", "Due Date", "Status", "Priority"],
      ...tasks.map(t => [t.task, t.desc || "", t.appName, t.assignedTo, amsFmtDate(t.due), t.status, t.priority])]));

  $ams("#csvEvals", el).addEventListener("click", () => {
    const rows = apps.flatMap(a => (a.evaluations || []).map(e => [a.name, e.expert, amsFmtDate(e.date),
      evalTotal(e) ?? "", ...RUBRIC.map(c => e.scores?.[c.k] ?? ""), e.recommendation || "", e.status,
      [e.strengths, e.weaknesses, e.notes].filter(Boolean).join(" | ").replace(/\n/g, " ")]));
    downloadCsv("kii-evaluations.csv", [["Applicant", "Expert", "Date", "Total /100", ...RUBRIC.map(c => c.label + " (1-5)"),
      "Recommendation", "Status", "Comments"], ...rows]);
  });

  $ams("#csvMeet", el).addEventListener("click", () =>
    downloadCsv("kii-meetings.csv", [
      ["Applicant", "Meeting", "Date", "Time", "Location", "Status"],
      ...meetings.map(m => [m.appName, m.title, amsFmtDate(m.date), m.time || "", m.location || "", m.status])]));

  $ams("#csvPR", el).addEventListener("click", () =>
    downloadCsv("kii-procurement.csv", [
      ["PR #", "Applicant", "Title", "Amount", "Date", "Status"],
      ...prs.map(p => [p.number || p.id || "", p.appName, p.title || p.desc || "", p.amount || 0, amsFmtDate(p.date), p.status])]));
}

/* ============ VIEW: ENTITY RECORD REPORT (applicant / staff dossier) ============ */
function viewReportDoc(el) {
  const type = P.get("type") || "applicant";
  const id = P.get("id") || "";
  const today = new Date().toISOString().slice(0, 10);
  const roles = amsGetRoles();
  const docNo = `KII-RPT-${today.replace(/-/g, "")}-${amsUid("n").slice(-4).toUpperCase()}`;

  const back = `<div class="no-print" style="margin-bottom:12px"><a class="abtn ghost sm" href="javascript:history.back()">← Back</a>
    <button class="abtn sm" onclick="window.print()" style="margin-left:8px">${IC.report} Print / Save as PDF</button></div>`;

  /* ---------- helpers ---------- */
  const tbl = (heads, rows) => rows.length ? `<table class="tbl report-tbl"><thead><tr>${heads.map(h => `<th style="text-align:left">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>` : '<div class="empty-state">No records.</div>';
  const sec = (n, title, inner) => `<h2 class="report-sec"><span class="sec-no">${n}</span> ${title}</h2>${inner}`;
  const kv = (pairs) => `<table class="tbl report-tbl kv-tbl"><tbody>${pairs.map(([k, v]) => `<tr><td class="kv-k">${k}</td><td>${v || "—"}</td></tr>`).join("")}</tbody></table>`;
  const escV = v => escA(typeof v === "object" ? JSON.stringify(v) : String(v ?? ""));

  const head = (title, subtitle) => `
    <div class="report-sheet">
      <div class="letterhead">
        <img src="asset/kii_logocl.png" alt="KII" class="report-logo">
        <div class="letterhead-mid">
          <div class="lh-name">Kurdistan Innovation Institute</div>
          <div class="lh-line">Application Management System · ${title}</div>
          <div class="lh-line2">${escA(subtitle)}</div>
        </div>
        <table class="lh-meta"><tbody>
          <tr><td>Report No.</td><td>${docNo}</td></tr>
          <tr><td>Date</td><td>${amsFmtDate(today)}</td></tr>
          <tr><td>Prepared by</td><td>${escA(staff.name)}</td></tr>
          <tr><td>Classification</td><td><b>Confidential — Internal</b></td></tr>
        </tbody></table>
      </div>`;

  const foot = `
      <div class="sig-block">
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">${escA(staff.name)}</div>
          <div class="sig-role">${escA(staff.title || roles[staff.role]?.label || staff.role)} — Prepared by</div>
          <div class="sig-date">Date: ______________</div></div>
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">&nbsp;</div>
          <div class="sig-role">Reviewed by</div><div class="sig-date">Date: ______________</div></div>
        <div class="sig-col"><div class="sig-line"></div><div class="sig-name">&nbsp;</div>
          <div class="sig-role">Approved by — KII</div><div class="sig-date">Date: ______________</div></div>
      </div>
      <div class="report-foot">Kurdistan Innovation Institute · Confidential — for internal management use only<br>
        Generated ${amsFmtDate(today)} by ${escA(staff.name)} · ${docNo}</div>
    </div>`;

  /* official cover page — the first thing the recipient sees */
  const coverPage = (typeLabel, name, sub, rows) => `
    <div class="dossier-cover">
      <img src="asset/kii_logocl.png" alt="KII" class="dc-logo">
      <div class="dc-inst">Kurdistan Innovation Institute</div>
      <div class="dc-sys">Application Management System</div>
      <div class="dc-rule"></div>
      <div class="dc-type">${escA(typeLabel)}</div>
      <div class="dc-name">${escA(name)}</div>
      ${sub ? `<div class="dc-sub">${escA(sub)}</div>` : ""}
      <div class="dc-meta">
        ${rows.map(([k, v]) => `<div class="dc-mrow"><span>${k}</span><b>${v}</b></div>`).join("")}
      </div>
      <div class="dc-foot">Confidential — for authorized KII personnel only<br>Report No. ${docNo} · ${amsFmtDate(today)}</div>
    </div><div class="page-break"></div>`;

  /* table of contents */
  const contentsPage = items => `
    <div class="report-sheet" style="padding-top:30px">
      <h2 class="toc-title">Contents</h2>
      <table class="tbl report-tbl toc-tbl"><tbody>
        ${items.map((t, i) => `<tr><td class="toc-n">${i + 1}</td><td><b>${escA(t)}</b></td></tr>`).join("")}
        <tr><td class="toc-n">§</td><td><b>Sign-off</b></td></tr>
      </tbody></table>
    </div><div class="page-break"></div>`;

  /* ================= APPLICANT DOSSIER ================= */
  if (type === "applicant") {
    const a = amsGetApplicant(id);
    if (!a) { el.innerHTML = back + '<div class="ams-card">Record not found.</div>'; return; }
    const p = a.applicantInfo || a.personal || {};
    const chat = amsGetChat(a.id);
    const evalRows = (a.evaluations || []).map(e => `<tr><td>${escA(e.expert)}</td><td>${amsFmtDate(e.date)}</td>
      <td>${evalTotal(e) ?? "—"}</td><td>${escA(e.status)}</td><td>${escA(e.recommendation || "—")}</td>
      <td class="sub2">${escA([e.strengths, e.weaknesses, e.notes].filter(Boolean).join(" | ").slice(0, 300))}</td></tr>`);
    const taskRows = (a.tasks || []).map(t => `<tr><td><b>${escA(t.task)}</b></td><td>${escA(t.assignedTo)}</td>
      <td>${amsFmtDate(t.due)}</td><td>${escA(t.status)}</td><td>${escA(t.priority || "—")}</td>
      <td class="sub2">${escA(t.desc || "")}${t.response ? " · applicant responded " + amsFmtDate(t.response.date) : ""}</td></tr>`);
    const meetRows = (a.meetings || []).map(m => `<tr><td>${escA(m.title)}</td><td>${amsFmtDate(m.date)}</td>
      <td>${escA(m.time || "—")}</td><td>${escA(m.location || "—")}</td><td>${escA(m.status)}</td></tr>`);
    const prRows = (a.procurement || []).map(pr => `<tr><td>${escA(pr.number || pr.id || "—")}</td><td>${escA(pr.title || pr.desc || "—")}</td>
      <td>${pr.amount ? amsMoney(pr.amount) : "—"}</td><td>${amsFmtDate(pr.date)}</td><td>${escA(pr.status)}</td></tr>`);
    const actRows = (a.activities || []).slice(0, 60).map(x => `<tr><td>${amsFmtDateTime ? amsFmtDateTime(x.date) : amsFmtDate(x.date)}</td>
      <td>${escA(x.title)}</td><td class="sub2">${escA(x.desc || "")}</td><td>${escA(x.by || "—")}</td></tr>`);
    const decRows = (a.decisions || []).map(d => `<tr><td>${amsFmtDate(d.date)}</td><td>${escA(d.title || d.decision || d.type || "Decision")}</td>
      <td class="sub2">${escA(d.note || d.reason || d.desc || "")}</td><td>${escA(d.by || "—")}</td></tr>`);
    const uploadRows = (a.uploads || []).map(u => `<tr><td>${escA(u.name)}</td><td>${escA(u.field || u._key || "—")}</td>
      <td class="sub2">${fmtBytes(u.size)}</td><td>${u.fileId ? `<a href="#" class="view-upload" data-fid="${escA(u.fileId)}" data-name="${escA(u.name)}">Open</a>` : "—"}</td></tr>`);

    /* application answers — sectioned, using field labels where known */
    const appSections = Object.entries(a.application || {}).map(([secKey, fields]) => {
      if (!fields || typeof fields !== "object") return "";
      const rows = Object.entries(fields).filter(([, v]) => v !== "" && v != null && !(Array.isArray(v) && !v.length))
        .map(([fk, v]) => `<tr><td class="kv-k">${escA(FIELD_LABELS[fk] || fk.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()))}</td>
          <td>${escA(Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : v)}</td></tr>`);
      if (!rows.length) return "";
      return `<h3 class="app-sec-h">${escA(APP_SEC_LABELS[secKey] || secKey.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()))}</h3>
        <table class="tbl report-tbl"><tbody>${rows.join("")}</tbody></table>`;
    }).join("");

    const toc = ["Applicant Profile", "Application Overview", "Application Answers — Complete Record",
      "Documents & Uploads", "Tasks & Follow-up", "Meetings", "Expert Evaluations",
      "Financial Support & Procurement", "Decisions", "Activity Log", "Communication"];
    el.innerHTML = back +
      coverPage("Applicant Dossier", a.applicantName || a.name, a.name,
        [["Report No.", docNo], ["Date", amsFmtDate(today)], ["Prepared by", escA(staff.name)], ["Sector", escA(a.sector || "—")], ["Stage", escA(a.stage)]]) +
      contentsPage(toc) +
      head("Applicant Dossier", `${a.name} — ${a.applicantName || ""}`) + `
      ${sec(1, "Applicant Profile", `<div style="display:flex;gap:22px;align-items:flex-start">
        ${p.photoFileId ? `<img class="dossier-photo" data-photo="${escA(p.photoFileId)}" alt="photo">` : ""}
        ${kv([
          ["Full name", escA(a.applicantName || p.fullName || p.name || "—")],
          ["Email", escA(p.email || a.applicantEmail || a.portalData?.email || "—")],
          ["Phone", escA(p.phone || "—")],
          ["Date of birth", escA(p.dob || p.dateOfBirth || "—")],
          ["Nationality", escA(p.nationality || p.country || "—")],
          ["Location", escA(a.location || [p.city, p.country].filter(Boolean).join(", ") || "—")],
          ["Applicant code", escA(a.code || a.applicantCode || "—")],
        ])}</div>`)}

      ${sec(2, "Application Overview", kv([
        ["Project", escA(a.name)], ["Sector", escA(a.sector || "—")], ["Stage", escA(a.stage)],
        ["Status", escA(a.status)], ["Outcome", escA(a.outcome || "—")],
        ["Scope", a.inScope === false ? "Out of scope" : "In scope"],
        ["Applied", amsFmtDate(a.appliedDate)], ["Last activity", amsFmtDate(a.lastActivity)],
        ["Progress", (a.progress ?? 0) + "%"], ["Assigned to", escA(a.assignedToName || "Unassigned")],
        ["Support approved", a.supportApproved ? amsMoney(a.supportApproved) : "—"],
        ["Spent", a.spent ? amsMoney(a.spent) : "—"],
      ]))}

      ${sec(3, "Application Answers — Complete Record", `<div class="app-dossier">${appSections || '<div class="empty-state">No application data.</div>'}</div>`)}

      ${sec(4, `Documents & Uploads (${(a.uploads || []).length})`, tbl(["File", "Field", "Size", ""], uploadRows))}
      ${sec(5, `Tasks & Follow-up (${(a.tasks || []).length})`, tbl(["Task", "Assigned To", "Due", "Status", "Priority", "Notes"], taskRows))}
      ${sec(6, `Meetings (${(a.meetings || []).length})`, tbl(["Meeting", "Date", "Time", "Location", "Status"], meetRows))}
      ${sec(7, `Expert Evaluations (${(a.evaluations || []).length})`, tbl(["Expert", "Date", "Score", "Status", "Recommendation", "Comments"], evalRows))}
      ${sec(8, "Financial Support & Procurement", kv([
        ["Support requested", (a.supportRequested || []).join(", ") || "—"],
        ["Approved", a.supportApproved ? amsMoney(a.supportApproved) : "—"],
        ["Spent", a.spent ? amsMoney(a.spent) : "—"],
      ]) + `<h3 class="app-sec-h">Purchase Requests (${(a.procurement || []).length})</h3>` +
        tbl(["PR #", "Title", "Amount", "Date", "Status"], prRows))}
      ${sec(9, `Decisions (${(a.decisions || []).length})`, tbl(["Date", "Decision", "Detail", "By"], decRows))}
      ${sec(10, `Activity Log — last ${(a.activities || []).length > 60 ? 60 : (a.activities || []).length} entries`, tbl(["Date", "Action", "Detail", "By"], actRows))}
      ${sec(11, `Communication — ${chat.length} message(s) exchanged with the team`, chat.length ? tbl(["From", "Date", "Message"], chat.slice(-40).map(m => `<tr><td>${escA(m.from === "staff" ? (m.name || "KII") : (m.name || "Applicant"))}</td><td>${amsFmtDateTime(m.date)}</td><td class="sub2">${escA(m.text || "(attachment)")}</td></tr>`)) : '<div class="empty-state">No messages.</div>')}
      ${foot}`;

    $$ams(".dossier-photo[data-photo]", el).forEach(img =>
      KII.getFile(img.dataset.photo).then(f => { if (f) img.src = URL.createObjectURL(f); }).catch(() => { }));
    bindUploadViewers(el);
    return;
  }

  /* ================= STAFF DOSSIER ================= */
  if (type === "staff") {
    const s = amsGetStaff().find(x => x.id === id);
    if (!s) { el.innerHTML = back + '<div class="ams-card">Staff record not found.</div>'; return; }
    const myApps = amsGetApplicants().filter(a => a.assignedToName === s.name);
    const myTasks = allTasks().filter(t => t.assignedTo === s.name || t.by === s.name || t.byId === s.id);
    const myDone = myTasks.filter(t => t.status === "Completed");
    const myOpen = myTasks.filter(t => t.status !== "Completed");
    const myOverdue = myOpen.filter(t => daysUntil(t.due) < 0);
    const myEvals = amsGetApplicants().flatMap(a => (a.evaluations || []).filter(e => e.expert === s.name || e.by === s.name)
      .map(e => ({ ...e, appName: a.name })));
    const myMeetings = amsGetApplicants().flatMap(a => (a.meetings || []).filter(m => m.by === s.name || m.owner === s.name)
      .map(m => ({ ...m, appName: a.name })));
    const myActs = amsGetApplicants().flatMap(a => (a.activities || []).filter(x => x.by === s.name || x.byId === s.id)
      .map(x => ({ ...x, appName: a.name }))).sort((x, y) => new Date(y.date) - new Date(x.date)).slice(0, 80);
    const tRows = myTasks.map(t => `<tr><td><b>${escA(t.task)}</b>${t.internal ? ' <span class="chip" style="background:#e0f2fe;color:#075985">Internal</span>' : ""}</td>
      <td>${t.appId ? `<a href="?v=applicant&id=${encodeURIComponent(t.appId)}">${escA(t.appName)}</a>` : escA(t.appName)}</td>
      <td>${amsFmtDate(t.due)}</td><td>${escA(t.status)}</td><td>${escA(t.priority || "—")}</td>
      <td>${t.assignedTo === s.name ? "Assigned" : "Created"}</td></tr>`);

    const tocS = ["Account & Access", "Permissions", "Workload & Tasks", "Evaluations Submitted",
      "Meetings Conducted", "Applicants Handled", "Activity Log"];
    el.innerHTML = back +
      coverPage("Staff Member Dossier", s.name, `${s.title || roles[s.role]?.label || s.role} · ${s.email}`,
        [["Report No.", docNo], ["Date", amsFmtDate(today)], ["Prepared by", escA(staff.name)], ["Role", escA(roles[s.role]?.label || s.role)], ["Status", s.active ? "Active" : "Restricted"]]) +
      contentsPage(tocS) +
      head("Staff Member Dossier", `${s.name} — ${s.title || roles[s.role]?.label || s.role}`) + `
      ${sec(1, "Account & Access", `<div style="display:flex;gap:22px;align-items:flex-start">
        <div class="avatar-lg">${escA(s.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase())}</div>
        ${kv([
          ["Full name", escA(s.name)], ["Email", escA(s.email)], ["Job title", escA(s.title || "—")],
          ["Role", escA(roles[s.role]?.label || s.role)], ["Status", s.active ? "Active" : "Restricted — cannot sign in"],
          ["Created", s.createdAt ? amsFmtDate(s.createdAt) : "—"],
          ["Must change password", s.mustChangePassword ? "Yes (first sign-in)" : "No"],
        ])}</div>`)}
      ${sec(2, `Permissions (${(s.perms || []).length})`, `<div class="perm-chips">${(s.perms || []).map(p => `<span class="chip chip-active">${escA(PERM_LABELS[p] || p)}</span>`).join("") || '<span class="sub2">No explicit permissions</span>'}</div>`)}
      ${sec(3, `Workload — ${myTasks.length} task(s)`, kv([
        ["Completed", String(myDone.length)], ["Open / in progress", String(myOpen.length)],
        ["Overdue", String(myOverdue.length)], ["Completion rate", myTasks.length ? Math.round(myDone.length / myTasks.length * 100) + "%" : "—"],
      ]) + `<h3 class="app-sec-h">All Tasks</h3>` + tbl(["Task", "Applicant", "Due", "Status", "Priority", "Role"], tRows))}
      ${sec(4, `Evaluations Submitted (${myEvals.length})`, tbl(["Applicant / Project", "Date", "Score", "Status", "Recommendation"], myEvals.map(e => `<tr><td>${escA(e.appName)}</td><td>${amsFmtDate(e.date)}</td><td>${evalTotal(e) ?? "—"}</td><td>${escA(e.status)}</td><td>${escA(e.recommendation || "—")}</td></tr>`)))}
      ${sec(5, `Meetings Conducted (${myMeetings.length})`, tbl(["Applicant / Project", "Meeting", "Date", "Time", "Status"], myMeetings.map(m => `<tr><td>${escA(m.appName)}</td><td>${escA(m.title)}</td><td>${amsFmtDate(m.date)}</td><td>${escA(m.time || "—")}</td><td>${escA(m.status)}</td></tr>`)))}
      ${sec(6, `Applicants Handled (${myApps.length})`, tbl(["Applicant", "Project", "Sector", "Stage", "Status", "Progress"], myApps.map(a => `<tr><td><b>${escA(a.applicantName || "—")}</b></td><td><a href="?v=applicant&id=${encodeURIComponent(a.id)}">${escA(a.name)}</a></td><td>${escA(a.sector || "—")}</td><td>${escA(a.stage)}</td><td>${escA(a.status)}</td><td>${a.progress ?? 0}%</td></tr>`)))}
      ${sec(7, `Activity Log — last ${myActs.length} recorded actions`, tbl(["Date", "Applicant / Project", "Action", "Detail"], myActs.map(x => `<tr><td>${amsFmtDateTime ? amsFmtDateTime(x.date) : amsFmtDate(x.date)}</td><td>${escA(x.appName || "—")}</td><td>${escA(x.title)}</td><td class="sub2">${escA(x.desc || "")}</td></tr>`)))}
      ${foot}`;
    return;
  }

  /* single-record dossiers: task / meeting / procurement / evaluation */
  if (["task", "meeting", "procurement", "evaluation"].includes(type)) {
    let rec = null, ctx = null;
    for (const a of amsGetApplicants()) {
      if (type === "task" && (a.tasks || []).some(t => t.id === id)) { rec = a.tasks.find(t => t.id === id); ctx = a; break; }
      if (type === "meeting" && (a.meetings || []).some(m => m.id === id)) { rec = a.meetings.find(m => m.id === id); ctx = a; break; }
      if (type === "procurement" && (a.procurement || []).some(p => (p.id === id || p.number === id))) { rec = a.procurement.find(p => p.id === id || p.number === id); ctx = a; break; }
      if (type === "evaluation" && (a.evaluations || []).some(e => e.id === id)) { rec = a.evaluations.find(e => e.id === id); ctx = a; break; }
      if (type === "task" && (amsGetInternalTasks() || []).some(t => t.id === id)) {
        rec = { ...amsGetInternalTasks().find(t => t.id === id), internal: true, appName: "Internal" }; break;
      }
    }
    if (!rec) { el.innerHTML = back + '<div class="ams-card">Record not found.</div>'; return; }
    const labels = { task: "Task Record", meeting: "Meeting Record", procurement: "Purchase Request Record", evaluation: "Evaluation Record" };
    let body = "";
    if (type === "task") body = kv([["Task", escA(rec.task)], ["Description", escA(rec.desc || "—")],
      ["Assigned to", escA(rec.assignedTo)], ["Assigned by", escA(rec.by || "—")], ["Due", amsFmtDate(rec.due)],
      ["Status", escA(rec.status)], ["Priority", escA(rec.priority || "—")], ["Applicant", escA(rec.appName || "Internal")],
      ["Created", rec.created ? amsFmtDateTime(rec.created) : "—"], ["Completed", rec.doneAt ? amsFmtDateTime(rec.doneAt) : "—"]])
      + ((rec.links || []).length ? `<h3 class="app-sec-h">Links</h3><ul>${rec.links.map(l => `<li><a href="${escA(l)}" target="_blank">${escA(l)}</a></li>`).join("")}</ul>` : "")
      + ((rec.attachments || []).length ? `<h3 class="app-sec-h">Attachments</h3><ul>${rec.attachments.map(f => `<li>${f.fileId ? `<a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">${escA(f.name)}</a>` : escA(f.name)}</li>`).join("")}</ul>` : "")
      + ((rec.updates || []).length ? `<h3 class="app-sec-h">Updates (${rec.updates.length})</h3>` + tbl(["Date", "By", "Note"], rec.updates.map(u => `<tr><td>${amsFmtDateTime(u.date)}</td><td>${escA(u.by)}</td><td class="sub2">${escA(u.note || "")}</td></tr>`)) : "");
    if (type === "meeting") body = kv([["Meeting", escA(rec.title)], ["Date", amsFmtDate(rec.date)], ["Time", escA(rec.time || "—")],
      ["Location", escA(rec.location || "—")], ["Status", escA(rec.status)], ["Applicant", escA(ctx ? ctx.name : "—")],
      ["Notes", escA(rec.notes || rec.desc || "—")]]);
    if (type === "procurement") body = kv([["PR #", escA(rec.number || rec.id || "—")], ["Title", escA(rec.title || rec.desc || "—")],
      ["Applicant", escA(ctx ? ctx.name : "—")], ["Amount", rec.amount ? amsMoney(rec.amount) : "—"],
      ["Date", amsFmtDate(rec.date)], ["Status", escA(rec.status)], ["Details", escA(rec.details || rec.note || "—")]]);
    if (type === "evaluation") body = kv([["Applicant", escA(ctx ? ctx.name : "—")], ["Expert", escA(rec.expert)],
      ["Date", amsFmtDate(rec.date)], ["Score", evalTotal(rec) ?? "—"], ["Status", escA(rec.status)],
      ["Recommendation", escA(rec.recommendation || "—")],
      ["Strengths", escA(rec.strengths || "—")], ["Weaknesses", escA(rec.weaknesses || "—")], ["Notes", escA(rec.notes || "—")]]);
    el.innerHTML = back + head(labels[type], ctx ? `${ctx.name} — ${ctx.applicantName || ""}` : "Internal record") + `
      ${sec(1, labels[type], `<div class="app-dossier">${body}</div>`)}
      ${ctx ? sec(2, "Related Applicant", `<div class="sub2"><a href="?v=applicant&id=${encodeURIComponent(ctx.id)}">Open full applicant record →</a></div>`) : ""}
      ${foot}`;
    bindUploadViewers(el);
    return;
  }

  el.innerHTML = back + '<div class="ams-card">Unknown report type.</div>';
}

/* ============ VIEW: DOCUMENTS (all) ============ */
function viewDocuments(el) {
  const apps = amsGetApplicants();
  const uploads = apps.flatMap(a => (a.uploads || []).map(u => ({ ...u, appId: a.id, appName: a.name, applicant: a.applicantName, date: a.appliedDate })));
  const rows = apps.flatMap(a => (a.documents || [])
    .map(d => ({ ...d, appId: a.id, appName: a.name })))
    .sort((x, y) => new Date(y.date) - new Date(x.date));
  el.innerHTML = `
    <div class="page-title">Documents</div>
    <div class="page-sub">Applicant uploads and staff documents across all applications</div>
    <div class="ams-card"><h3>Uploaded by Applicants (${uploads.length})</h3>
      <table class="tbl"><thead><tr>
      <th>Applicant</th><th>Project</th><th>Field</th><th>File</th><th>Size</th>
    </tr></thead><tbody>
    ${uploads.map(u => `<tr>
      <td><b>${escA(u.applicant || "—")}</b></td>
      <td><a href="?v=applicant&id=${encodeURIComponent(u.appId)}&tab=documents">${escA(u.appName)}</a></td>
      <td>${camelLbl(u._key)}</td>
      <td>${u.fileId ? `<a href="#" class="view-upload" data-fid="${escA(u.fileId)}" data-name="${escA(u.name)}">${escA(u.name)}</a>` : escA(u.name)}</td>
      <td class="sub2">${fmtBytes(u.size)}</td>
    </tr>`).join("") || '<tr><td colspan="5"><div class="empty-state">No applicant uploads yet.</div></td></tr>'}
    </tbody></table></div>
    <div class="ams-card"><h3>Staff Documents (${rows.length})</h3><table class="tbl"><thead><tr>
      <th>Document</th><th>Applicant</th><th>File</th><th>Date</th><th>Size</th>
    </tr></thead><tbody>
    ${rows.map(d => `<tr>
      <td><b>${escA(d.name)}</b></td><td><a href="?v=applicant&id=${encodeURIComponent(d.appId)}&tab=documents">${escA(d.appName)}</a></td>
      <td class="sub2">${escA(d.file)}</td><td>${amsFmtDate(d.date)}</td><td class="sub2">${escA(d.size || "—")}</td>
    </tr>`).join("") || '<tr><td colspan="5"><div class="empty-state">No staff documents.</div></td></tr>'}
    </tbody></table></div>`;
  bindUploadViewers(el);
}

/* ============ VIEW: TEAM & ROLES ============ */
function viewTeam(el) {
  const list = amsGetStaff();
  const roles = amsGetRoles();
  const roleEntries = Object.entries(roles);
  const ROLE_COLORS = ["#166e4a", "#0e7490", "#7c3aed", "#b45309", "#be185d", "#1d4ed8", "#a16207", "#0f766e", "#9f1239", "#4d7c0f"];
  const customRoles = roleEntries.filter(([k]) => !ROLES[k]);
  const canEdit = (s) =>
    s.id !== staff.id &&
    (s.role !== "master_admin" || staff.role === "master_admin");

  el.innerHTML = `
    <div class="page-title">Team &amp; Roles</div>
    <div class="page-sub">Manage staff accounts, roles and permissions. Restricted staff cannot sign in.</div>

    <div class="ams-card"><h3>Add Staff Member</h3>
      <form id="addStaffForm" class="inline-form">
        <div class="grid-2">
          <div><label>Full Name</label><input name="name" required></div>
          <div><label>Email</label><input type="email" name="email" required></div>
          <div><label>Temporary password</label><input type="password" name="password" required minlength="8" autocomplete="new-password">
            <div class="sub2" style="margin-top:3px">The staff member must change it at first sign-in.</div></div>
          <div><label>Job Title</label><input name="title" placeholder="e.g. Technical Engineer"></div>
          <div><label>Role</label><select name="role">
            ${roleEntries.filter(([k]) => k !== "master_admin" || staff.role === "master_admin")
              .map(([k, r]) => `<option value="${k}">${r.label}</option>`).join("")}
          </select></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">${IC.plus} Create Staff Account</button>
      </form>
    </div>

    <div class="ams-card"><h3>Access Control — Roles &amp; Permissions</h3>
      <div class="acl-head">
        <div class="sub2">Choose what each role can do across the system. New staff get their role's permissions; individual overrides are below.</div>
        <div class="acl-toggle">
          <button type="button" class="acl-view-btn" data-aclv="matrix">▦ Matrix</button>
          <button type="button" class="acl-view-btn" data-aclv="cards">▤ Cards</button>
        </div>
      </div>
      <div class="acl-scroll" data-acl="matrix"><table class="tbl acl-matrix"><thead><tr>
        <th class="acl-perm-h">Permission</th>
        ${roleEntries.map(([k, r], i) => `<th style="background:${ROLE_COLORS[i % ROLE_COLORS.length]}" title="${escA(r.label)}"><span class="acl-rname">${escA(r.label)}</span>${k === "master_admin" ? '<div class="acl-full">full access</div>' : !ROLES[k] ? `<button class="rc-del" data-roledel="${k}" title="Delete role">×</button>` : ""}</th>`).join("")}
      </tr></thead><tbody>
      ${ALL_PERMS.map(p => `<tr>
        <td><b>${PERM_LABELS[p]}</b><div class="sub2">${p}</div></td>
        ${roleEntries.map(([k, r]) => `<td><input type="checkbox" data-roleperm="${k}|${p}"
          ${r.perms.includes(p) ? "checked" : ""} ${k === "master_admin" ? "disabled" : ""}></td>`).join("")}
      </tr>`).join("")}
      </tbody></table></div>
      <div class="role-cards" data-acl="cards">
      ${roleEntries.map(([k, r], i) => {
        const hue = ROLE_COLORS[i % ROLE_COLORS.length];
        return `<div class="role-card" style="--rc:${hue}">
          <div class="rc-head">
            <div class="rc-name">${escA(r.label)}</div>
            <div class="rc-meta">${k === "master_admin" ? '<span class="rc-full">Full access</span>' : `<span class="rc-count">${r.perms.length}/${ALL_PERMS.length} permissions</span>`}
              ${!ROLES[k] ? `<button class="rc-del" data-roledel="${k}" title="Delete role">×</button>` : ""}</div>
          </div>
          <div class="rc-body">
            ${ALL_PERMS.map(p => `<label class="rc-perm ${r.perms.includes(p) ? "on" : ""}" title="${p}">
              <input type="checkbox" data-roleperm="${k}|${p}" ${r.perms.includes(p) ? "checked" : ""} ${k === "master_admin" ? "disabled" : ""}>
              <span>${PERM_LABELS[p]}</span></label>`).join("")}
          </div>
        </div>`;
      }).join("")}
      </div>
      <div style="margin-top:16px;border-top:1px solid #eef1f5;padding-top:14px">
        <h4 style="margin:0 0 8px">Create Custom Role</h4>
        <form id="newRoleForm" class="inline-form">
          <input name="rlabel" required placeholder="Role name — e.g. Finance Officer"
            style="padding:8px 12px;border:1px solid #d6dee6;border-radius:8px;min-width:240px">
          <div class="perm-grid" style="margin:10px 0">${ALL_PERMS.map(p =>
            `<label><input type="checkbox" name="rperm" value="${p}"> ${PERM_LABELS[p]}</label>`).join("")}</div>
          <button class="abtn sm">${IC.plus} Create Role</button>
        </form>
      </div>
    </div>

    ${staff.role === "master_admin" ? sectorEditorHtml() : ""}

    <div class="ams-card"><h3>Staff Members (${list.length})</h3>
      ${list.map(s => {
        const editable = canEdit(s);
        return `<div class="team-row">
          <div class="head">
            <span class="avatar-sm">${escA(s.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase())}</span>
            <div style="flex:1;min-width:180px">
              <b>${escA(s.name)}</b> ${!s.active ? '<span class="chip chip-rejected">Restricted</span>' : '<span class="chip chip-active">Active</span>'}
              <div class="sub2">${escA(s.email)} · ${escA(s.title || ROLES[s.role]?.label || s.role)}</div>
            </div>
            ${editable ? `
              <select data-role-id="${s.id}">
                ${roleEntries.filter(([k]) => k !== "master_admin" || staff.role === "master_admin")
                  .map(([k, r]) => `<option value="${k}" ${s.role === k ? "selected" : ""}>${r.label}</option>`).join("")}
              </select>
              <button class="abtn ${s.active ? "danger" : ""} sm" data-toggle="${s.id}">
                ${s.active ? "Restrict" : "Activate"}</button>
              <button class="abtn ghost sm" data-perms="${s.id}">Permissions</button>
              <a class="abtn ghost sm" href="?v=reportdoc&type=staff&id=${encodeURIComponent(s.id)}" target="_blank">Report</a>`
            : '<span class="sub2">(cannot edit)</span>'}
          </div>
          <div class="perm-grid hidden" id="perms-${s.id}">
            ${ALL_PERMS.map(p => `<label><input type="checkbox" data-staff="${s.id}" value="${p}"
              ${(s.perms || []).includes(p) ? "checked" : ""} ${editable ? "" : "disabled"}> ${PERM_LABELS[p]}</label>`).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>`;

  $ams("#addStaffForm", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (amsFindStaff(f.email.value.trim())) { alert("A staff account with this email already exists."); return; }
    const role = f.role.value;
    if (f.password.value.length < 8) { alert("Temporary password must be at least 8 characters."); return; }
    amsAddStaff({
      id: amsUid("st"), name: f.name.value.trim(), email: f.email.value.trim(),
      ...amsPwFields(f.password.value), mustChangePassword: true,
      role, title: f.title.value.trim() || roles[role].label,
      active: true, perms: [...roles[role].perms], createdAt: new Date().toISOString(),
    });
    amsAudit(staff.name, "Staff account created", `${f.name.value.trim()} <${f.email.value.trim()}> as ${roles[role].label}`);
    route();
  });

  $$ams("[data-toggle]", el).forEach(b => b.addEventListener("click", () => {
    const s = amsGetStaff().find(x => x.id === b.dataset.toggle);
    if (!s) return;
    if (s.active && !confirm(`Restrict ${s.name}? They will not be able to sign in.`)) return;
    amsUpdateStaff(s.id, { active: !s.active });
    amsAudit(staff.name, s.active ? "Staff restricted" : "Staff activated", s.name);
    route();
  }));

  $$ams("[data-perms]", el).forEach(b => b.addEventListener("click", () =>
    $ams("#perms-" + b.dataset.perms, el).classList.toggle("hidden")));

  $$ams("[data-role-id]", el).forEach(sel => sel.addEventListener("change", () => {
    const s = amsGetStaff().find(x => x.id === sel.dataset.roleId);
    if (!s) return;
    const rr = amsGetRoles();
    const title = !s.title || s.title === rr[s.role]?.label ? rr[sel.value].label : s.title;
    amsUpdateStaff(s.id, { role: sel.value, title, perms: [...rr[sel.value].perms] });
    amsAudit(staff.name, "Role changed", `${s.name}: ${amsGetRoles()[s.role]?.label || s.role} → ${amsGetRoles()[sel.value].label}`);
    route();
  }));

  $$ams('input[type="checkbox"][data-staff]', el).forEach(cb => cb.addEventListener("change", () => {
    const s = amsGetStaff().find(x => x.id === cb.dataset.staff);
    if (!s) return;
    const perms = new Set(s.perms || []);
    cb.checked ? perms.add(cb.value) : perms.delete(cb.value);
    amsUpdateStaff(s.id, { perms: [...perms] });
    amsAudit(staff.name, cb.checked ? "Permission granted" : "Permission revoked", `${s.name}: ${PERM_LABELS[cb.value]}`);
  }));

  /* ACL: matrix/cards view toggle */
  const aclView = localStorage.getItem("kii_acl_view") || "matrix";
  const applyAclView = v => {
    $$ams("[data-acl]", el).forEach(d => d.style.display = d.dataset.acl === v ? "" : "none");
    $$ams(".acl-view-btn", el).forEach(b => b.classList.toggle("on", b.dataset.aclv === v));
    localStorage.setItem("kii_acl_view", v);
  };
  applyAclView(aclView);
  $$ams(".acl-view-btn", el).forEach(b => b.addEventListener("click", () => applyAclView(b.dataset.aclv)));

  /* ACL: role matrix + custom roles */
  $$ams("[data-roleperm]", el).forEach(cb => cb.addEventListener("change", () => {
    const [roleId, perm] = cb.dataset.roleperm.split("|");
    const def = amsGetRoles()[roleId];
    if (!def) return;
    const perms = cb.checked ? [...new Set([...def.perms, perm])] : def.perms.filter(p => p !== perm);
    amsSaveRole(roleId, { label: def.label, perms });
    amsAudit(staff.name, cb.checked ? "Role permission granted" : "Role permission revoked",
      `${def.label}: ${PERM_LABELS[perm]}`);
    nav("?v=team");
  }));
  $$ams("[data-roledel]", el).forEach(b => b.addEventListener("click", () => {
    const users = amsGetStaff().filter(s => s.role === b.dataset.roledel);
    if (users.length) { alert(`Cannot delete — ${users.length} staff member(s) still have this role.`); return; }
    if (!confirm(`Delete role "${amsGetRoles()[b.dataset.roledel]?.label}"?`)) return;
    amsDeleteRole(b.dataset.roledel);
    amsAudit(staff.name, "Custom role deleted", b.dataset.roledel);
    nav("?v=team");
  }));
  $ams("#newRoleForm", el)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const perms = [...f.querySelectorAll('input[name="rperm"]:checked')].map(c => c.value);
    if (!perms.length) { alert("Select at least one permission for the role."); return; }
    const id = "role_" + amsUid("r");
    amsSaveRole(id, { label: f.rlabel.value.trim(), perms });
    amsAudit(staff.name, "Custom role created", `${f.rlabel.value.trim()} (${perms.length} permissions)`);
    nav("?v=team");
  });
  if (staff.role === "master_admin") bindSectorEditor(el);
}

/* Sector catalogue (Master Admin only). Applicants see these sectors and sub-sectors in Project Information;
   "Other" is always offered automatically. */
function sectorEditorHtml() {
  const sectors = KII.sectorCatalogue();
  return `<div class="ams-card" id="sectorEditor"><h3>Application Sectors &amp; Sub-sectors</h3>
    <div class="sub2" style="margin-bottom:10px">Applicants choose from this list in the “Project Information” step. “Other (specify)” is always available. Changes apply to new and in-progress applications immediately; submitted applications keep their recorded sector.</div>
    ${sectors.map((s, i) => `<div class="team-row" data-sector="${i}">
      <div class="head">
        <b style="flex:1;min-width:160px">${escA(s.name)}</b>
        <span class="sub2">${s.subSectors.length} sub-sector(s)</span>
        <button class="abtn ghost sm" data-sector-sub="${i}">Sub-sectors</button>
        <button class="abtn danger sm" data-sector-remove="${i}">Remove sector</button>
      </div>
      <div class="perm-grid hidden" id="subsectors-${i}" style="display:block">
        ${s.subSectors.map((sub, j) => `<div style="display:flex;gap:8px;align-items:center;margin:4px 0">
          <span style="flex:1">${escA(sub)}</span>
          <button class="abtn ghost sm" data-sub-remove="${i}:${j}" aria-label="Remove ${escA(sub)}">Remove</button></div>`).join("") || '<div class="sub2">No sub-sectors yet.</div>'}
        <form class="inline-form" data-sub-add="${i}" style="display:flex;gap:8px;margin-top:8px">
          <input name="sub" placeholder="New sub-sector name" required maxlength="80" style="flex:1">
          <button class="abtn sm">${IC.plus} Add sub-sector</button>
        </form>
      </div>
    </div>`).join("")}
    <form id="addSectorForm" class="inline-form" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <input name="name" placeholder="New sector name" required maxlength="80" style="flex:1;min-width:200px">
      <button class="abtn sm">${IC.plus} Add sector</button>
      <button type="button" class="abtn ghost sm" id="resetSectors">Restore default sectors</button>
    </form>
  </div>`;
}
function bindSectorEditor(el) {
  const save = (sectors, action, detail) => {
    amsSaveSettings({ ...amsGetSettings(), sectors });
    amsAudit(staff.name, action, detail);
    const page = el.closest("#amsContent") || el;
    viewTeam(page);
  };
  const current = () => KII.sectorCatalogue();
  const clean = value => String(value || "").replace(/\s+/g, " ").trim();
  $ams("#addSectorForm", el)?.addEventListener("submit", e => {
    e.preventDefault();
    const name = clean(e.target.name.value), sectors = current();
    if (!name || name.toLowerCase() === "other") return alert("Enter a sector name other than “Other”.");
    if (sectors.some(s => s.name.toLowerCase() === name.toLowerCase())) return alert("This sector already exists.");
    save([...sectors, { name, subSectors: [] }], "Sector added", name);
  });
  $ams("#resetSectors", el)?.addEventListener("click", () => {
    if (!confirm("Restore the default KII sectors and sub-sectors? Your custom list will be replaced.")) return;
    save(JSON.parse(JSON.stringify(KII.DEFAULT_SECTORS)), "Sectors reset to defaults", "");
  });
  $$ams("[data-sector-remove]", el).forEach(b => b.addEventListener("click", () => {
    const sectors = current(), s = sectors[+b.dataset.sectorRemove];
    if (!s || !confirm(`Remove the sector “${s.name}” and its sub-sectors from the application form?`)) return;
    save(sectors.filter((_, i) => i !== +b.dataset.sectorRemove), "Sector removed", s.name);
  }));
  $$ams("[data-sector-sub]", el).forEach(b => b.addEventListener("click", () =>
    $ams("#subsectors-" + b.dataset.sectorSub, el).classList.toggle("hidden")));
  $$ams("[data-sub-remove]", el).forEach(b => b.addEventListener("click", () => {
    const [i, j] = b.dataset.subRemove.split(":").map(Number), sectors = current();
    const removed = sectors[i]?.subSectors[j];
    if (removed == null) return;
    sectors[i].subSectors.splice(j, 1);
    save(sectors, "Sub-sector removed", `${sectors[i].name}: ${removed}`);
  }));
  $$ams("[data-sub-add]", el).forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const i = +f.dataset.subAdd, sectors = current(), sub = clean(f.sub.value);
    if (!sub || sub.toLowerCase() === "other") return alert("Enter a sub-sector name other than “Other”.");
    if (sectors[i].subSectors.some(x => x.toLowerCase() === sub.toLowerCase())) return alert("This sub-sector already exists.");
    sectors[i].subSectors.push(sub);
    save(sectors, "Sub-sector added", `${sectors[i].name}: ${sub}`);
  }));
}

/* ============ VIEW: SETTINGS ============ */
function viewSettings(el) {
  el.innerHTML = `
    <div class="page-title">Settings</div>
    <div class="page-sub">Your staff profile</div>
    ${staff.mustChangePassword ? `<div class="ams-card" style="border-left:4px solid #dc2626;background:#fef2f2">
      <b>Please set a new password.</b> For security, you must replace the temporary password before using the system.</div>` : ""}
    <div class="grid-2col">
      <div class="ams-card"><h3>Profile</h3>
        <table class="tbl"><tbody>
          <tr><td>Name</td><td><b>${escA(staff.name)}</b></td></tr>
          <tr><td>Email</td><td>${escA(staff.email)}</td></tr>
          <tr><td>Role</td><td>${escA(ROLES[staff.role]?.label || staff.role)}</td></tr>
          <tr><td>Title</td><td>${escA(staff.title || "—")}</td></tr>
        </tbody></table>
      </div>
      <div class="ams-card"><h3>Change Password</h3>
        <form id="pwForm" class="inline-form" style="margin:0">
          <div><label>New password</label><input type="password" name="pw" minlength="8" required autocomplete="new-password"></div>
          <div><label>Confirm</label><input type="password" name="pw2" required></div>
          <button class="abtn sm" style="margin-top:10px">Update Password</button>
        </form>
      </div>
    </div>
    <div class="ams-card"><h3>Your Permissions</h3>
      <div class="perm-grid">${(staff.perms || []).map(p => `<label>✓ ${PERM_LABELS[p] || p}</label>`).join("") || '<div class="empty-state">No permissions.</div>'}</div>
    </div>
    ${can("manage_staff") ? `<div class="ams-card"><h3>System Settings</h3>
      <form id="sysForm" class="inline-form" style="margin:0">
        <div class="grid-2">
          <div><label>Inactive applicant threshold (days)</label>
            <input type="number" name="inactiveDays" min="7" max="365" value="${amsGetSettings().inactiveDays}">
            <div class="sub2" style="margin-top:3px">Applicants with no activity for this many days are flagged as inactive and trigger alerts/reminders.</div></div>
          <div><label>Automatic reminders</label>
            <select name="reminders">
              <option value="true" ${amsGetSettings().reminders ? "selected" : ""}>Enabled</option>
              <option value="false" ${!amsGetSettings().reminders ? "selected" : ""}>Disabled</option></select></div>
          <div><label>Program call / cohort name</label>
            <input name="callName" value="${escA(amsGetSettings().callName)}" placeholder="e.g. KII Innovation Program 2026 Cohort">
            <div class="sub2" style="margin-top:3px">Shown to applicants on their dashboard.</div></div>
          <div><label>Application deadline</label>
            <input type="date" name="deadline" value="${escA(amsGetSettings().deadline)}">
            <div class="sub2" style="margin-top:3px">Leave empty for rolling applications. After this date applicants cannot submit.</div></div>
          <div><label>Blind review for expert evaluators</label>
            <select name="blindReview">
              <option value="false" ${!amsGetSettings().blindReview ? "selected" : ""}>Off — experts see applicant identity</option>
              <option value="true" ${amsGetSettings().blindReview ? "selected" : ""}>On — hide name, CV, photo, video &amp; references</option></select>
            <div class="sub2" style="margin-top:3px">Reduces bias. Applies to staff with the Evaluator / Expert role.</div></div>
          <div><label>Applicant invite code</label>
            <input name="invite" value="${escA(amsGetInvite().code || "")}" placeholder="e.g. KII-2026" autocomplete="off">
            <div class="sub2" style="margin-top:3px">Required on the public signup page — only people you give this code can create an account. Leave empty to open registration to anyone.</div></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">Save Settings</button>
      </form></div>
      <div class="ams-card"><h3>System Audit Log <span class="sub2">(sign-ins, staff, roles, permissions, settings)</span></h3>
        <table class="tbl"><thead><tr><th>Date</th><th>By</th><th>Action</th><th>Detail</th></tr></thead><tbody>
        ${amsGetAudit().slice(0, 100).map(x => `<tr><td class="sub2">${amsFmtDateTime(x.date)}</td><td>${escA(x.by)}</td>
          <td><b>${escA(x.action)}</b></td><td class="sub2">${escA(x.detail)}</td></tr>`).join("")
          || '<tr><td colspan="4"><div class="empty-state">No entries yet.</div></td></tr>'}
        </tbody></table>
      </div>` : ""}`;
  $ams("#pwForm", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.pw.value !== f.pw2.value) { alert("Passwords do not match."); return; }
    if (f.pw.value.length < 8 || !/[A-Za-z]/.test(f.pw.value) || !/\d/.test(f.pw.value)) { alert("Use at least 8 characters with letters and numbers."); return; }
    if (KII.checkPassword(staff, f.pw.value)) { alert("Please choose a password different from the current one."); return; }
    amsUpdateStaff(staff.id, { ...amsPwFields(f.pw.value), password: undefined, mustChangePassword: false });
    staff.mustChangePassword = false;
    amsAudit(staff.name, "Password changed", "");
    alert("Password updated.");
    nav("?v=settings");
  });
  const sys = $ams("#sysForm", el);
  if (sys) sys.addEventListener("submit", (e) => {
    e.preventDefault();
    const next = { ...amsGetSettings(), inactiveDays: +sys.inactiveDays.value, reminders: sys.reminders.value === "true",
      callName: sys.callName.value.trim() || AMS_DEFAULT_SETTINGS.callName, deadline: sys.deadline.value,
      blindReview: sys.blindReview.value === "true" };
    amsSaveSettings(next);
    if (sys.invite.value.trim() !== (amsGetInvite().code || "")) amsSaveInvite(sys.invite.value);
    amsAudit(staff.name, "System settings changed",
      `Inactive ${next.inactiveDays}d · call "${next.callName}" · deadline ${next.deadline || "rolling"} · blind review ${next.blindReview ? "on" : "off"} · invite code ${sys.invite.value.trim() ? "updated" : "cleared (open signup)"}`);
    alert("Settings saved.");
    route();
  });
}

/* ---------- application form builder (Master Admin) ---------- */
const FB_TYPES = {
  text: "Short answer", textarea: "Paragraph", number: "Number", date: "Date", url: "Website link",
  select: "Dropdown (one choice)", checks: "Checkboxes (multiple choices)", yesno: "Yes / No", file: "File upload",
};
const FB_BUILTIN_TYPES = {
  text: "Short answer", textarea: "Paragraph", number: "Number", date: "Date", dob: "Date of birth", url: "Website link",
  select: "Dropdown", search: "Searchable list", checks: "Checkboxes", checkbox: "Tick box", file: "File upload",
  repeat: "Table (repeating rows)", multitext: "List of answers", email: "Email", phone: "Phone", digits: "Number (digits)", month: "Month",
};
/* questions other logic depends on (identity, routing, ID code, budget) cannot be hidden */
const FB_LOCKED = new Set(["instruction.agreeApp", "personal.firstName",
  "personal.secondName", "personal.thirdName", "personal.email", "personal.country", "personal.city", "personal.phoneCode",
  "personal.phone", "innovation.title", "innovation.sector", "innovation.subSector", "support.supportTypes",
  "support.reqCurrency", "support.requirements"]);
function fbSchema() {
  let live = null;
  try { live = KII.formSchemaInfo(); } catch { }
  return (live && live.length ? live : window.KII_FORM_SCHEMA) || [];
}
function viewFormBuilder(el) {
  const sections = fbSchema();
  if (!sections.length) { el.innerHTML = `<div class="ams-card">The form definition could not be loaded. Please reload the page.</div>`; return; }
  const cfg = KII.formCustom();
  cfg.custom ||= []; cfg.hidden ||= []; cfg.overrides ||= {}; cfg.deleted ||= [];
  /* two-step confirmation before any form change is saved (required for every action) */
  const sure = what => confirm(`Are you sure you want to ${what}?`) &&
    confirm(`Please confirm once more — this changes the live application form for every applicant. Continue?`);
  const deletedSet = new Set(cfg.deleted);
  const sec = sections.find(s => s.id === P.get("sec")) || sections[0];
  const editKey = P.get("edit");
  const save = (action, detail) => {
    cfg.updatedAt = new Date().toISOString(); cfg.updatedBy = staff.name;
    KII.saveFormCustom(cfg); amsAudit(staff.name, action, detail);
  };
  const go = (extra = "") => { nav(`?v=formbuilder&sec=${encodeURIComponent(sec.id)}${extra}`); };
  const hiddenSet = new Set(cfg.hidden);
  /* questions in display order: built-ins with custom questions inserted after their anchor */
  const rows = sec.fields.map(f => ({ ...f, id: `${sec.id}.${f.key}`, builtIn: true, o: cfg.overrides[`${sec.id}.${f.key}`] || null }));
  for (const c of cfg.custom.filter(c => c.section === sec.id)) {
    const r = { ...c, id: c.key, builtIn: false };
    const at = c.after ? rows.findIndex(x => x.builtIn && x.key === c.after) : -1;
    if (at < 0) { rows.push(r); continue; }
    let i = at + 1; while (rows[i] && !rows[i].builtIn) i++;
    rows.splice(i, 0, r);
  }
  const counts = { builtIn: sections.reduce((n, s) => n + s.fields.length, 0), hidden: cfg.hidden.length,
    custom: cfg.custom.length, edited: Object.keys(cfg.overrides).length };
  const editing = editKey ? rows.find(r => r.id === editKey) : null;
  const ev = editing ? (editing.builtIn ? { label: editing.o?.label || editing.label, hint: editing.o?.hint ?? editing.hint, required: editing.o?.required ?? editing.required } : editing) : {};
  const typeLabel = r => r.builtIn ? (FB_BUILTIN_TYPES[r.type] || r.type) : FB_TYPES[r.type] || r.type;
  const status = r => r.builtIn ? (deletedSet.has(r.id) ? '<span class="chip chip-rejected">Deleted</span>'
      : hiddenSet.has(r.id) ? '<span class="chip chip-inactive">Hidden</span>' : '<span class="chip chip-active">Shown</span>')
    : (r.active === false ? '<span class="chip chip-inactive">Hidden</span>' : '<span class="chip chip-active">Shown</span>');
  const isReq = r => r.builtIn ? (r.o?.required ?? r.required) : !!r.required;
  el.innerHTML = `
    <div class="crumbs"><a href="?v=dashboard">Dashboard</a><span class="sep">></span><b>Form Builder</b></div>
    <div class="page-title">Application Form Builder</div>
    <div class="page-sub">Edit, add, hide or remove the questions applicants answer. Changes apply to new and draft applications immediately; submitted applications keep the answers they were submitted with.</div>
    <div class="fb-stats">
      <div><b>${counts.builtIn}</b><span>Built-in questions</span></div>
      <div><b>${counts.custom}</b><span>Custom questions</span></div>
      <div><b>${counts.edited}</b><span>Edited questions</span></div>
      <div><b>${counts.hidden}</b><span>Hidden questions</span></div>
    </div>
    <div class="filter-chips fb-sections">${sections.map((s, i) => `<button type="button" data-sec="${escA(s.id)}" class="${s.id === sec.id ? "on" : ""}">${i + 1}. ${escA(s.title)}</button>`).join("")}
      <span class="spacer"></span>
      ${counts.custom + counts.edited + counts.hidden ? `<button type="button" class="abtn danger sm" id="fbReset">Reset all changes</button>` : ""}</div>
    <div class="grid-32 fb-grid">
      <div class="ams-card"><h3>Step ${sections.indexOf(sec) + 1} — ${escA(sec.title)} <span class="sub2">${rows.length} questions</span></h3>
        <table class="tbl fb-table"><thead><tr><th>#</th><th>Question</th><th>Answer type</th><th>Required</th><th>Status</th><th class="text-right">Actions</th></tr></thead><tbody>
        ${rows.map((r, i) => {
          const off = r.builtIn ? (hiddenSet.has(r.id) || deletedSet.has(r.id)) : r.active === false;
          const label = r.builtIn ? (r.o?.label || r.label) : r.label;
          return `<tr class="${off ? "fb-off" : ""}${editing && editing.id === r.id ? " fb-editing" : ""}">
            <td class="sub2">${i + 1}</td>
            <td><b>${escA(label)}</b>
              ${r.builtIn && r.o?.label ? `<div class="sub2">Original: ${escA(r.label)}</div>` : ""}
              ${r.conditional ? '<div class="sub2">Shown only when an earlier answer requires it</div>' : ""}
              ${!r.builtIn && (r.options || []).length ? `<div class="sub2">Options: ${escA(r.options.join(", "))}</div>` : ""}
              <div class="fb-tags">${r.builtIn ? '<span class="fb-tag">Built-in</span>' : '<span class="fb-tag fb-tag-custom">Custom</span>'}${r.builtIn && r.o ? '<span class="fb-tag fb-tag-edit">Edited</span>' : ""}${FB_LOCKED.has(r.id) ? '<span class="fb-tag fb-tag-lock">Core</span>' : ""}</div></td>
            <td class="sub2">${escA(typeLabel(r))}</td>
            <td>${isReq(r) ? '<span class="chip chip-high">Required</span>' : '<span class="chip chip-stage">Optional</span>'}</td>
            <td>${status(r)}</td>
            <td class="text-right fb-actions">
              <button type="button" class="abtn ghost sm" data-fb="edit" data-id="${escA(r.id)}">Edit</button>
              ${r.builtIn ? `${deletedSet.has(r.id)
                  ? `<button type="button" class="abtn ghost sm" data-fb="undelete" data-id="${escA(r.id)}">Restore</button>`
                  : `<button type="button" class="abtn ghost sm" data-fb="toggle" data-id="${escA(r.id)}">${off ? "Show" : "Hide"}</button>
                     <button type="button" class="abtn danger sm" data-fb="delbuilt" data-id="${escA(r.id)}">Delete</button>`}
                ${r.o ? `<button type="button" class="abtn ghost sm" data-fb="restore" data-id="${escA(r.id)}">Reset text</button>` : ""}`
                : `<button type="button" class="abtn ghost sm" data-fb="up" data-id="${escA(r.id)}" title="Move up">↑</button><button type="button" class="abtn ghost sm" data-fb="down" data-id="${escA(r.id)}" title="Move down">↓</button>
                   <button type="button" class="abtn danger sm" data-fb="delete" data-id="${escA(r.id)}">Delete</button>`}
            </td></tr>`; }).join("")}
        </tbody></table>
      </div>
      <div class="ams-card fb-editor"><h3>${editing ? (editing.builtIn ? "Edit built-in question" : "Edit custom question") : "Add a new question"}</h3>
        <form id="fbForm" class="inline-form" style="margin:0">
          <label>Question text *</label>
          <textarea name="label" rows="2" maxlength="300" required>${escA(ev.label || "")}</textarea>
          ${editing?.builtIn ? `<label>Answer type</label><input value="${escA(typeLabel(editing))}" disabled>
            <div class="sub2" style="margin-top:3px">The answer type of built-in questions is fixed because reports, scoring and AMS records depend on it.</div>`
            : `<label>Answer type *</label><select name="type">${Object.entries(FB_TYPES).map(([k, v]) => `<option value="${k}" ${ev.type === k ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="fb-opt" data-for="select checks"><label>Choices * <span class="sub2">(one per line)</span></label>
            <textarea name="options" rows="4" placeholder="Option 1&#10;Option 2&#10;Option 3">${escA((ev.options || []).join("\n"))}</textarea></div>
          <div class="fb-opt" data-for="file"><label>Accepted file types</label>
            <input name="extensions" value="${escA((ev.extensions || ["pdf", "jpg", "png"]).join(", "))}" placeholder="pdf, jpg, png">
            <label>Maximum number of files</label><input type="number" name="maxCount" min="1" max="10" value="${ev.maxCount || 3}"></div>
          <div class="fb-opt" data-for="text textarea"><label>Maximum characters</label>
            <input type="number" name="max" min="10" max="5000" value="${ev.max || ""}" placeholder="Default: 300 short / 2000 paragraph"></div>
          <label>Position in "${escA(sec.title)}"</label>
          <select name="after"><option value="">At the end of this step</option>${sec.fields.map(f => `<option value="${escA(f.key)}" ${ev.after === f.key ? "selected" : ""}>After: ${escA((cfg.overrides[`${sec.id}.${f.key}`]?.label || f.label).slice(0, 70))}</option>`).join("")}</select>`}
          <label>Help text for applicants</label>
          <textarea name="hint" rows="2" maxlength="400" placeholder="Optional guidance shown under the question">${escA(ev.hint || "")}</textarea>
          ${editing?.builtIn && editing.conditional ? "" : `<label class="fb-check"><input type="checkbox" name="required" ${ev.required ? "checked" : ""}> Applicants must answer this question</label>`}
          <div class="qa-row" style="margin-top:12px">
            <button class="abtn sm">${editing ? "Save changes" : `${IC.plus} Add question`}</button>
            ${editing ? `<button type="button" class="abtn ghost sm" id="fbCancel">Cancel</button>` : ""}
          </div>
        </form>
        ${cfg.updatedAt ? `<div class="sub2" style="margin-top:10px">Last change: ${amsFmtDateTime(cfg.updatedAt)} by ${escA(cfg.updatedBy || "—")}</div>` : ""}
      </div>
    </div>`;

  $$ams(".fb-sections [data-sec]", el).forEach(b => b.addEventListener("click", () => { nav(`?v=formbuilder&sec=${encodeURIComponent(b.dataset.sec)}`); }));
  const form = $ams("#fbForm", el), typeSel = form.type;
  const syncOpts = () => $$ams(".fb-opt", form).forEach(d => d.classList.toggle("hidden", !typeSel || !d.dataset.for.split(" ").includes(typeSel.value)));
  if (typeSel) { typeSel.addEventListener("change", syncOpts); syncOpts(); }
  $ams("#fbCancel", el)?.addEventListener("click", () => go());
  $ams("#fbReset", el)?.addEventListener("click", () => {
    if (!sure("remove ALL custom questions, edits and hidden/deleted settings and restore the original form? Answers already entered by applicants are kept")) return;
    const n = cfg.custom.length; cfg.custom = []; cfg.hidden = []; cfg.overrides = {}; cfg.deleted = [];
    save("Form reset to original", `${n} custom question(s) removed`); go();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const label = form.label.value.trim(), hint = form.hint.value.trim(), req = form.required ? form.required.checked : undefined;
    if (!label) { alert("Please enter the question text."); return; }
    if (!sure(editing ? `save the changes to "${label}"?` : `add the new question "${label}" to "${sec.title}"?`)) return;
    if (editing?.builtIn) {
      const o = {};
      if (label !== editing.label) o.label = label;
      if (hint !== (editing.hint || "")) o.hint = hint;
      if (req !== undefined && req !== editing.required) o.required = req;
      if (Object.keys(o).length) cfg.overrides[editing.id] = o; else delete cfg.overrides[editing.id];
      save("Form question edited", `${sec.title}: ${label}`); go();
      return;
    }
    const type = typeSel.value;
    const options = [...new Set(form.options.value.split("\n").map(x => x.trim()).filter(Boolean))];
    if (["select", "checks"].includes(type) && options.length < 2) { alert("Please enter at least two choices (one per line)."); return; }
    const q = { section: sec.id, label, type, hint, required: !!req, after: form.after.value,
      options: ["select", "checks"].includes(type) ? options : [] };
    if (type === "file") {
      q.extensions = [...new Set(form.extensions.value.split(/[,\s]+/).map(x => x.replace(/^\./, "").toLowerCase()).filter(x => /^[a-z0-9]{1,5}$/.test(x)))];
      if (!q.extensions.length) q.extensions = ["pdf"];
      q.maxCount = Math.min(10, Math.max(1, +form.maxCount.value || 1));
    }
    if (["text", "textarea"].includes(type) && +form.max.value) q.max = Math.min(5000, Math.max(10, +form.max.value));
    if (editing) {
      Object.assign(cfg.custom.find(c => c.key === editing.key), q);
      save("Form question edited", `${sec.title}: ${label}`);
    } else {
      cfg.custom.push({ ...q, key: "cq_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), active: true, createdAt: new Date().toISOString(), createdBy: staff.name });
      save("Form question added", `${sec.title}: ${label}`);
    }
    go();
  });
  $$ams("[data-fb]", el).forEach(b => b.addEventListener("click", () => {
    const r = rows.find(x => x.id === b.dataset.id); if (!r) return;
    const act = b.dataset.fb, label = r.builtIn ? (r.o?.label || r.label) : r.label;
    if (act === "edit") return go(`&edit=${encodeURIComponent(r.id)}`);
    if (act === "toggle") {
      if (r.builtIn) {
        const on = hiddenSet.has(r.id);
        if (!sure(`${on ? "show" : "hide"} "${label}" ${on ? "in" : "from"} the application form${on ? "" : "? Follow-up questions that depend on it will also stay hidden."}`)) return;
        cfg.hidden = on ? cfg.hidden.filter(x => x !== r.id) : [...cfg.hidden, r.id];
        save(on ? "Form question shown" : "Form question hidden", `${sec.title}: ${label}`);
      } else {
        const c = cfg.custom.find(c => c.key === r.key);
        if (!sure(`${c.active === false ? "show" : "hide"} "${label}"?`)) return;
        c.active = c.active === false;
        save(c.active ? "Form question shown" : "Form question hidden", `${sec.title}: ${label}`);
      }
      return go();
    }
    if (act === "delbuilt") {
      if (!sure(`permanently delete the built-in question "${label}"? Applicants will no longer see it; answers already entered stay in their records`)) return;
      cfg.deleted = [...deletedSet, r.id];
      cfg.hidden = cfg.hidden.filter(x => x !== r.id);
      save("Built-in question deleted", `${sec.title}: ${label}`); return go();
    }
    if (act === "undelete") {
      if (!sure(`restore the built-in question "${label}" to the application form?`)) return;
      cfg.deleted = cfg.deleted.filter(x => x !== r.id);
      save("Built-in question restored", `${sec.title}: ${label}`); return go();
    }
    if (act === "restore") {
      if (!sure(`restore the original wording and settings of "${r.label}"?`)) return;
      delete cfg.overrides[r.id]; save("Form question restored", `${sec.title}: ${r.label}`); return go();
    }
    if (act === "delete") {
      if (!sure(`delete the question "${label}"? Applicants will no longer see it; answers already entered stay in their records`)) return;
      cfg.custom = cfg.custom.filter(c => c.key !== r.key); save("Form question deleted", `${sec.title}: ${label}`); return go();
    }
    if (act === "up" || act === "down") {
      const mine = cfg.custom.filter(c => c.section === sec.id && (c.after || "") === (r.after || ""));
      const i = mine.findIndex(c => c.key === r.key), j = act === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= mine.length) {
        /* step past the neighbouring built-in question */
        const keys = sec.fields.map(f => f.key), pos = r.after ? keys.indexOf(r.after) : keys.length - 1;
        const c = cfg.custom.find(c => c.key === r.key), rest = cfg.custom.filter(x => x !== c);
        if (act === "up") {
          if (pos <= 0) { alert("A question cannot be placed before the first question of a step."); return; }
          c.after = keys[pos - 1]; cfg.custom = [...rest, c];
        } else {
          if (pos >= keys.length - 1) { alert("This question is already at the end of the step."); return; }
          c.after = keys[pos + 1]; cfg.custom = [c, ...rest];
        }
      } else {
        const a = cfg.custom.indexOf(mine[i]), z = cfg.custom.indexOf(mine[j]);
        [cfg.custom[a], cfg.custom[z]] = [cfg.custom[z], cfg.custom[a]];
      }
      save("Form question moved", `${sec.title}: ${label}`); return go();
    }
  }));
}

/* ---------- router ---------- */
const content = $ams("#amsContent");
const ROUTES = {
  dashboard: viewDashboard, applicants: viewApplicants, applicant: viewApplicant,
  meetings: viewMeetings, tasks: viewTasks, chat: viewChat, evaluations: viewEvaluations,
  procurement: viewProcurement, pr: viewPr, reports: viewReports, documents: viewDocuments,
  team: viewTeam, settings: viewSettings, formbuilder: viewFormBuilder,
  reportdoc: viewReportDoc,
};
const VIEW_PERM = {
  applicants: "view_applicants", applicant: "view_applicants", meetings: "manage_meetings",
  evaluations: "evaluate",
  reports: "view_reports", documents: "view_applicants", team: "manage_staff", formbuilder: "manage_form", reportdoc: "view_reports",
};

/* safe row/button navigation (no inline JS with user-derived ids) */
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go]");
  if (t && !e.target.closest("a,button:not([data-go]),input,select,textarea")) nav(t.dataset.go);
});
/* "Filter" buttons: quick text filter over the table in the same card */
document.addEventListener("click", (e) => {
  const b = e.target.closest(".btn-filter");
  if (!b) return;
  const card = b.closest(".ams-card");
  let inp = card.querySelector(".tbl-search");
  if (!inp) {
    inp = document.createElement("input");
    inp.className = "tbl-search"; inp.placeholder = "Type to filter rows…";
    b.closest(".filter-chips").after(inp);
    inp.addEventListener("input", () => {
      const q = inp.value.toLowerCase();
      card.querySelectorAll(".tbl tbody tr").forEach(r => r.style.display = fuzzyMatch(inp.value, r.textContent) ? "" : "none");
    });
  }
  inp.focus();
});

/* ---------- single-page navigation ----------
   Same-page moves only re-render the content area and update the address bar,
   so the sidebar and top bar never reload or flash. */
function nav(url) { history.pushState(null, "", url); route(); }
function route() {
  /* keep the scroll position when the route only changes parameters of the
     same view (dashboard phase/unit/date toggles, filters, in-place refreshes);
     a real change of view or record still starts at the top */
  const prevY = window.scrollY || 0, prevView = view, prevId = applicantId;
  readRoute();
  $$ams("#amsNav a").forEach(a => a.classList.toggle("active",
    a.dataset.v === view || (view === "applicant" && a.dataset.v === "applicants") || (view === "pr" && a.dataset.v === "procurement")));
  content.style.opacity = "0";
  const needed = VIEW_PERM[view];
  if (staff.mustChangePassword && view !== "settings") {
    history.replaceState(null, "", "?v=settings&pw=1");
    readRoute();
  }
  const perm = VIEW_PERM[view];
  if (perm && !can(perm)) {
    content.innerHTML = `<div class="ams-card"><h3>Access restricted</h3>
      <div class="empty-state">Your role does not have permission to access this section.
      Contact the Application &amp; Administration Manager to request access.</div></div>`;
  } else {
    (ROUTES[view] || viewDashboard)(content);
  }
  const sameTarget = view === prevView && applicantId === prevId;
  if (!sameTarget && typeof window.scrollTo === "function") window.scrollTo(0, 0);
  (typeof requestAnimationFrame === "function" ? requestAnimationFrame : f => setTimeout(f, 0))(() => {
    content.style.opacity = "1";
    /* scroll anchoring re-adjusts scrollY when the content is replaced, so the
       same-view restore must run after the new layout, not before it */
    if (sameTarget && typeof window.scrollTo === "function") window.scrollTo(0, prevY);
  });
}
/* intercept links that stay inside the staff portal */
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const href = (a.getAttribute("href") || "").trim();
  if (!href || href.startsWith("#") || a.target === "_blank" || a.hasAttribute("download") ||
      /^(javascript|mailto|tel):/i.test(href)) return;
  const u = new URL(href, location.href);
  if (u.origin !== location.origin || u.pathname !== location.pathname) return;
  e.preventDefault();
  nav(href);
});
window.addEventListener("popstate", route);

try { amsSyncPortal(); } catch (e) { console.error("Portal sync failed:", e); }
route();
