/* ===== AMS admin views ===== */

amsInit();
const staff = amsRequireStaff();

/* ---------- icons (stroke style like mockup) ---------- */
const I = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC = {
  megaphone: I('<path d="M3 9h5l13-5v16L8 15H3zM8 9v6m-3 0 2 6h4l-2-6"/>'),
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
  idcard: I('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.5 16c.6-1.6 2-2.4 3.5-2.4s2.9.8 3.5 2.4M15 10h3.5M15 13.5h3.5"/>'),
  bell: I('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  org: I('<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 21v-4h6v4M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01"/>'),
  brief: I('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
  dots: I('<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>'),
  globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18"/>'),
};

/* ---------- nav ---------- */
/* `sec` opens a sidebar group header on the first visible item of that group */
const NAV = [
  { v: "dashboard", label: "Dashboard", icon: "dash", perm: null, sec: "My Workspace" },
  { v: "calendar", label: "Team Calendar", icon: "cal", perm: null },
  { v: "approvals", label: "My Approvals", icon: "shield", perm: null },
  { v: "tasks", label: "Tasks", icon: "task", perm: null },
  { v: "chat", label: "Chat", icon: "chat", perm: null },
  { v: "myhr", label: "My HR", icon: "idcard", perm: null },
  { v: "announcements", label: "Announcements", icon: "bell", perm: null, sec: "Organization" },
  { v: "people", label: "People", icon: "org", perm: null },
  { v: "applicants", label: "Applicants", icon: "users", perm: "view_applicants", sec: "Departments" },
  { v: "meetings", label: "Meetings", icon: "meet", perm: "manage_meetings" },
  { v: "evaluations", label: "Evaluations", icon: "eval", perm: "evaluate" },
  { v: "procurement", label: "Procurement", icon: "cart", perm: null },
  { v: "finance", label: "Finance", icon: "money", perm: "view_financials" },
  { v: "relations", label: "Public Relations", icon: "megaphone", perm: null },
  { v: "extrel", label: "External Relations", icon: "globe", perm: "view_ext_relations" },
  { v: "hr", label: "People & Culture", icon: "brief", perm: ["manage_hr", "manage_payroll", "manage_recruitment"] },
  { v: "reports", label: "Reports", icon: "report", perm: "view_reports" },
  { v: "documents", label: "Documents", icon: "folder", perm: "view_applicants" },
  { v: "team", label: "People & Access", icon: "team", perm: "manage_staff", sec: "Administration" },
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
        `<button type="button" class="att-opt" data-v="${escA(valOf(s))}"><b>${escA(s.name)}</b><span>${escA(s.email)}${s.title || s.roleLabel ? " · " + escA(s.title || s.roleLabel) : ""}${s.ooo ? " · out of office" : ""}</span></button>`).join("")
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

/* build nav — collapsible section groups; which groups are closed persists in this browser */
const navEl = $ams("#amsNav");
const NAV_COLLAPSE_KEY = "kii_nav_collapsed";
const navCollapsed = () => { try { return new Set(JSON.parse(localStorage.getItem(NAV_COLLAPSE_KEY) || "[]")); } catch { return new Set(); } };
const NAV_SEC_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
{ const visible = NAV.filter(n => !n.perm || [].concat(n.perm).some(p => can(p)));
  const closed = navCollapsed();
  let html = "", open = false;
  for (const n of visible) {
    if (n.sec) { /* a named section starts on this item; following items belong to it */
      if (open) html += "</div>";
      html += `<div class="nav-grp${closed.has(n.sec) ? " closed" : ""}" data-sec="${escA(n.sec)}">`
        + `<button type="button" class="nav-sec" data-sech="${escA(n.sec)}">${NAV_SEC_SVG}${escA(n.sec)}</button>`;
      open = true;
    }
    html += `<a href="?v=${n.v}" data-v="${n.v}">${IC[n.icon]}${n.label}${n.v === "chat" ? ' <span id="chatNavBadge" class="nav-badge hidden"></span>' : ""}</a>`;
  }
  navEl.innerHTML = html + (open ? "</div>" : ""); }
navEl.addEventListener("click", e => {
  const h = e.target.closest("[data-sech]");
  if (!h) return;
  const set = navCollapsed();
  h.parentElement.classList.toggle("closed") ? set.add(h.dataset.sech) : set.delete(h.dataset.sech);
  localStorage.setItem(NAV_COLLAPSE_KEY, JSON.stringify([...set]));
});
/* mark the current link active and make sure its section is expanded */
function navMarkActive() {
  $$ams("#amsNav a").forEach(a => a.classList.toggle("active",
    a.dataset.v === view || (view === "applicant" && a.dataset.v === "applicants") || (view === "pr" && a.dataset.v === "procurement")));
  const grp = $ams("#amsNav a.active")?.closest(".nav-grp");
  if (grp && grp.classList.contains("closed")) {
    grp.classList.remove("closed");
    const set = navCollapsed(); set.delete(grp.dataset.sec);
    localStorage.setItem(NAV_COLLAPSE_KEY, JSON.stringify([...set]));
  }
}
navMarkActive();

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

/* global search — live grouped results across applicants, meetings, tasks and documents */
const gSearch = $ams("#globalSearch");
const gDrop = document.createElement("div");
gDrop.id = "gSearchDrop"; gDrop.className = "gsearch-drop hidden";
gSearch.parentElement.appendChild(gDrop);
const normQ = s => String(s || "").toLowerCase().trim();
function runGlobalSearch(q) {
  q = normQ(q);
  if (q.length < 2) { gDrop.classList.add("hidden"); return; }
  const apps = amsGetApplicants();
  const words = q.split(/\s+/).filter(Boolean);
  const hit = txt => words.every(w => normQ(txt).includes(w));
  const take = (arr, n = 4) => arr.slice(0, n);
  const appHits = take(apps.filter(a => hit([a.name, a.applicantName, a.applicantEmail, a.code, a.sector, a.stage].join(" "))))
    .map(a => ({ t: a.name, s: `${a.code || ""} · ${a.stage}${a.assignedToName ? " · " + a.assignedToName : ""}`, h: `?v=applicant&id=${encodeURIComponent(a.id)}` }));
  const meetHits = take(apps.flatMap(a => (a.meetings || []).map(m => ({ ...m, app: a }))).filter(m => m.status !== "Cancelled" && hit(m.title + " " + (m.location || "")))
    .map(m => ({ t: m.title, s: `${m.app.name} · ${amsFmtDate(m.date)}${m.timeStart ? " " + m.timeStart : ""}`, h: `?v=applicant&id=${encodeURIComponent(m.app.id)}&tab=meetings` })));
  const taskHits = take(allTasks().filter(t => hit(t.task + " " + (t.appName || "") + " " + (t.assignedTo || "")))
    .map(t => ({ t: t.task, s: `${t.appName} · ${t.status}${t.due ? " · due " + amsFmtDate(t.due) : ""}`,
      h: t.internal ? "?v=tasks" : `?v=applicant&id=${encodeURIComponent(t.appId)}&tab=tasks` })));
  const docHits = take(apps.flatMap(a => (a.documents || []).map(d => ({ ...d, app: a }))).filter(d => hit(d.name + " " + d.file))
    .map(d => ({ t: d.name, s: `${d.app.name} · ${amsFmtDate(d.date)}`, h: `?v=applicant&id=${encodeURIComponent(d.app.id)}&tab=documents` })));
  const peopleHits = take(wsPeople().filter(x => hit(x.s.name + " " + wsTitle(x) + " " + wsDept(x) + " " + x.s.email))
    .map(x => ({ t: x.s.name, s: [wsTitle(x), wsDept(x)].filter(Boolean).join(" · "), h: "?v=people&q=" + encodeURIComponent(q) })));
  const prHits = take(amsGetPrs().filter(p => prCanSee(p) && hit(p.no + " " + (p.title || "") + " " + (p.requester?.name || "")))
    .map(p => ({ t: `${p.no} — ${p.title || "Purchase request"}`, s: (p.requester?.name || "") + " · " + (PRX.STATUS[p.status]?.[0] || p.status), h: `?v=pr&id=${encodeURIComponent(p.id)}` })));
  const jobHits = hrRecruits() ? take(hrGet(HRK.JOBS).filter(j => j.status === "Open" && hit(j.title + " " + (j.department || "")))
    .map(j => ({ t: j.title, s: `Vacancy · ${j.department || ""} · closes ${amsFmtDate(j.closing)}`, h: `?v=hr&tab=jobs` }))) : [];
  const annHits = take(wsAnnGet().filter(a => hit(a.title + " " + a.body))
    .map(a => ({ t: a.title, s: `Announcement · ${amsFmtDate(a.date)}`, h: "?v=announcements" })));
  const group = (label, rows) => rows.length ? `<div class="gs-group">${label}</div>` + rows.map(r =>
    `<a class="gs-row" href="${escA(r.h)}"><b>${escA(r.t)}</b><span>${escA(r.s)}</span></a>`).join("") : "";
  gDrop.innerHTML = group("People", peopleHits) + group("Applicants", appHits) + group("Meetings", meetHits)
    + group("Tasks", taskHits) + group("Documents", docHits) + group("Procurement", prHits) + group("Vacancies", jobHits) + group("Announcements", annHits)
    + `<a class="gs-row gs-all" href="?v=applicants&q=${encodeURIComponent(q)}">See all matching applicants →</a>`;
  gDrop.classList.remove("hidden");
}
gSearch.addEventListener("input", () => runGlobalSearch(gSearch.value));
gSearch.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); const first = gDrop.querySelector(".gs-row"); nav(first ? first.getAttribute("href") : "?v=applicants&q=" + encodeURIComponent(e.target.value.trim())); }
  if (e.key === "Escape") { gDrop.classList.add("hidden"); gSearch.blur(); }
});
gSearch.addEventListener("focus", () => { if (gSearch.value.trim().length >= 2) runGlobalSearch(gSearch.value); });
document.addEventListener("click", (e) => { if (!e.target.closest(".search")) gDrop.classList.add("hidden"); });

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
/* dark mode toggle — preference is per-browser and applied before first paint */
$ams("#darkBtn")?.addEventListener("click", () => {
  const on = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", on);
  localStorage.setItem("kii_dark", on ? "1" : "0");
});
$ams("#bellBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const d = $ams("#notifDrop");
  d.classList.toggle("hidden");
  if (!d.classList.contains("hidden")) {
    renderNotifDrop();
    /* on narrow screens the drop is position:fixed — pin it just under the top bar */
    if (window.innerWidth <= 520)
      d.style.top = (document.querySelector(".ams-top").getBoundingClientRect().bottom + 6) + "px";
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".notif-wrap")) $ams("#notifDrop")?.classList.add("hidden");
});
renderBell();

/* daily reminders digest — the System Settings "Automatic reminders" toggle gates this;
   once per sign-in day each staff member gets a single notification listing their
   overdue tasks, meetings today and stale assigned cases */
function runDailyReminders() {
  if (!amsGetSettings().reminders) return;
  const today = new Date().toISOString().slice(0, 10);
  const key = "kii_ams_digest_" + staff.id;
  if (localStorage.getItem(key) === today) return;
  localStorage.setItem(key, today);
  const mine = t => (t.assignees || [t.assignedTo]).includes(staff.name);
  const myTasks = allTasks().filter(t => mine(t) && t.status !== "Completed");
  const overdueT = myTasks.filter(t => daysUntil(t.due) < 0);
  const myMeets = amsGetApplicants().flatMap(a => (a.meetings || []).map(m => ({ ...m, appName: a.name, appId: a.id })))
    .filter(m => m.date === today && m.status === "Scheduled" && (m.attendees || []).some(n => String(n).toLowerCase() === staff.name.toLowerCase() || String(n).toLowerCase() === String(staff.email).toLowerCase()));
  const staleA = amsGetApplicants().filter(a => a.assignedToName === staff.name && !amsIsTerminal(a) && !a.archived &&
    amsDaysSince(a.lastActivity) > amsGetSettings().inactiveDays);
  const bits = [];
  if (overdueT.length) bits.push(`${overdueT.length} overdue task${overdueT.length > 1 ? "s" : ""}`);
  if (myMeets.length) bits.push(`${myMeets.length} meeting${myMeets.length > 1 ? "s" : ""} today`);
  if (staleA.length) bits.push(`${staleA.length} case${staleA.length > 1 ? "s" : ""} inactive over ${amsGetSettings().inactiveDays} days`);
  if (bits.length) { amsNotify(staff.id, "Daily summary: " + bits.join(" · "), "admin.html?v=dashboard"); renderBell(); }
}
runDailyReminders();

/* demo-mode warning: on a static host (e.g. GitHub Pages) there is no shared server —
   changes stay in this browser and never reach the public site. Say so clearly so real
   work isn't accidentally filed into a demo copy. */
(function demoModeNotice() {
  if (window.KIIServer?.enabled) return;
  const bar = document.createElement("div");
  bar.id = "demoBanner";
  bar.innerHTML = `<span><b>Demo mode</b> — not connected to the KII server. Changes are saved only in this browser and won't reach the public site or other staff. Use your server address for real work.</span><button aria-label="Dismiss">×</button>`;
  bar.querySelector("button").addEventListener("click", () => bar.remove());
  document.body.appendChild(bar);
})();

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
    "Overdue": "chip-overdue", "Scheduled": "chip-open", "On Hold": "chip-pending",
    "Requested": "chip-pending", "Paid": "chip-done", "Cancelled": "chip-inactive" };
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
  const myDay = wsMyDay(); // personal strip: my meetings, due tasks, announcements
  const settings = amsGetSettings();
  const inactDays = settings.inactiveDays;
  const from = P.get("from") || "", to = P.get("to") || "";
  const everything = amsGetApplicants().filter(a => inApplicationRange(a, from, to));
  const drafts = everything.filter(isDraft);
  const apps = everything.filter(a => !isDraft(a)); // dashboard counts submitted applications only
  const total = apps.length;
  const live = (a) => !amsIsTerminal(a) && !a.archived;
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
    ${myDay}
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
    if (fStatus === "Archived") { if (!a.archived) return false; }
    else if (a.archived) return false;
    if (q && !fuzzyMatch(q, [a.name, a.applicantName, a.applicantEmail, a.sector, a.location, a.stage, a.tagline].join(" "))) return false;
    if (fStage && a.stage !== fStage) return false;
    if (fSector && a.sector !== fSector) return false;
    if (fStatus && fStatus !== "Archived" && a.status !== fStatus && a.outcome !== fStatus) return false;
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
        <div class="fb"><label>Status / Outcome</label><select id="fstatus"><option value="">All (working)</option>
          <option value="Archived" ${fStatus === "Archived" ? "selected" : ""}>Archived</option>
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

      <div id="bulkBar" class="bulk-bar hidden">
        <b id="bulkCount">0 selected</b>
        <select id="bulkAssign" class="task-status"><option value="">Assign to…</option>
          ${staffNames().map(n => `<option>${escA(n)}</option>`).join("")}</select>
        ${can("edit_applicants") ? `<button class="abtn ghost sm" id="bulkAdvance" title="Move each selected case to its next workflow stage">${IC.stage} Advance stage</button>` : ""}
        <button class="abtn ghost sm" id="bulkCsv">${IC.report} Export selected</button>
        <button class="abtn ghost sm" id="bulkClear">Clear</button>
      </div>
      <table class="tbl"><thead><tr>
        <th style="width:30px"><input type="checkbox" id="selAll" title="Select all"></th>
        <th>Applicant / Project</th><th>Scope</th><th>Category</th><th>Stage</th><th>Status</th>
        <th>Assigned</th><th>Applied</th><th>Progress</th><th>Next step</th><th></th>
      </tr></thead><tbody>
      ${apps.map(a => {
        const nextTask = (a.tasks || []).filter(t => t.status !== "Completed").sort((x, y) => new Date(x.due) - new Date(y.due))[0];
        return `<tr class="clickable" data-go="?v=applicant&id=${encodeURIComponent(a.id)}">
        <td><input type="checkbox" class="row-sel" data-sel="${escA(a.id)}" title="Select"></td>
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
      </tr>`; }).join("") || '<tr><td colspan="11"><div class="empty-state">No applicants found.</div></td></tr>'}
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

  const csvRows = list => [
    ["Applicant", "Project", "Sector", "Scope", "Stage", "Status", "Outcome", "Assigned To", "Applied", "Progress %", "Support Requested", "Approved $", "Spent $"],
    ...list.map(a => [a.applicantName || "", a.name, a.sector, a.inScope ? "In scope" : "Out of scope",
      a.stage, a.status, a.outcome || "", a.assignedToName || "", amsFmtDate(a.appliedDate),
      a.progress, (a.supportRequested || []).join("; "), a.supportApproved || 0, a.spent || 0]),
  ];
  $ams("#exportCsv", el).addEventListener("click", () => downloadCsv("kii-applicants.csv", csvRows(apps)));

  /* bulk actions: select rows -> assign them all to one staff member, or export just those */
  const sels = () => $$ams(".row-sel", el).filter(c => c.checked).map(c => c.dataset.sel);
  const refreshBulk = () => {
    const n = sels().length;
    $ams("#bulkCount", el).textContent = n + " selected";
    $ams("#bulkBar", el).classList.toggle("hidden", !n);
    $ams("#selAll", el).checked = n > 0 && n === $$ams(".row-sel", el).length;
  };
  $ams("#selAll", el).addEventListener("change", (e) => {
    $$ams(".row-sel", el).forEach(c => c.checked = e.target.checked);
    refreshBulk();
  });
  $$ams(".row-sel", el).forEach(c => c.addEventListener("change", refreshBulk));
  $ams("#bulkClear", el).addEventListener("click", () => {
    $$ams(".row-sel", el).forEach(c => c.checked = false);
    refreshBulk();
  });
  $ams("#bulkAssign", el).addEventListener("change", (e) => {
    const name = e.target.value, ids = sels();
    if (!name || !ids.length) return;
    if (!can("edit_applicants")) { alert("You do not have permission to assign applicants."); e.target.value = ""; return; }
    const ooo = amsIsOOO(name);
    if (!confirm(`Assign ${ids.length} application(s) to ${name}?${ooo ? `\n\nNote: ${name} is ${ooo}.` : ""}`)) { e.target.value = ""; return; }
    const all = amsGetApplicants();
    ids.forEach(id => {
      const a = all.find(x => x.id === id);
      if (a) { a.assignedToName = name; touch(a, { icon: "status", title: "Assigned to " + name }); }
    });
    amsSaveApplicants(all);
    amsAudit(staff.name, "Bulk assignment", `${ids.length} application(s) → ${name}`);
    amsGetStaff().filter(s => s.name === name).forEach(s =>
      amsNotify(s.id, `${ids.length} application(s) assigned to you by ${staff.name}`, "admin.html?v=applicants&assignee=" + encodeURIComponent(name)));
    route();
  });
  $ams("#bulkCsv", el).addEventListener("click", () => {
    const ids = new Set(sels());
    downloadCsv("kii-applicants-selected.csv", csvRows(apps.filter(a => ids.has(a.id))));
  });
  $ams("#bulkAdvance", el)?.addEventListener("click", () => {
    const ids = sels();
    if (!ids.length || !can("edit_applicants")) return;
    const all = amsGetApplicants();
    const movable = all.filter(a => ids.includes(a.id) && !amsIsTerminal(a) && !isDraft(a) && amsNextStage(a));
    const skipped = ids.length - movable.length;
    if (!movable.length) { alert(`None of the selected case(s) can advance${skipped ? " — terminal, drafts and final-stage cases were skipped" : ""}.`); return; }
    if (!confirm(`Advance ${movable.length} case(s) to their next stage?${skipped ? `\n\n${skipped} selected case(s) will be skipped (terminal, drafts or already at final stage).` : ""}`)) return;
    movable.forEach(a => amsAdvanceStage(a, staff.name));
    amsSaveApplicants(all);
    amsAudit(staff.name, "Bulk stage advance", movable.map(a => `${a.name} → ${a.stage}`).join("; "));
    route();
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
    /* warn about scheduling conflicts — leave, out-of-office and overlapping meetings */
    const conflicts = wsConflicts(attendees, m.date, m.timeStart, m.timeEnd);
    if (conflicts.length && !confirm("Scheduling conflicts:\n• " + conflicts.join("\n• ") + "\n\nSchedule anyway?")) return;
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
  const tasks = amsGetInternalTasks().filter(t => manage || t.byId === staff.id || (t.assignees || [t.assignedTo]).includes(staff.name));
  const members = amsGetStaff().filter(s => s.active).map(s => s.name);
  const lanes = [["Open", "To do", "open"], ["In Progress", "In progress", "prog"], ["Completed", "Completed", "done"]];
  const isAssignee = t => (t.assignees || [t.assignedTo]).includes(staff.name);
  const visible = tasks.filter(t => !fAssignee || (t.assignees || [t.assignedTo]).includes(fAssignee));
  const done = visible.filter(t => t.status === "Completed").length;
  const editable = t => isAssignee(t) || t.byId === staff.id || can("manage_tasks");
  const canAssign = t => t.byId === staff.id || can("manage_tasks");
  const options = (names, value) => names.map(n => `<option ${n === value ? "selected" : ""}>${escA(n)}</option>`).join("");
  const card = t => { const people = (t.assignees && t.assignees.length ? t.assignees : [t.assignedTo]).filter(Boolean);
    const cDone = (t.checklist || []).filter(c => c.done).length;
    return `<article class="board-card" data-card="${escA(t.id)}" draggable="${editable(t)}">
    ${chipPriority(t.priority)}<h4>${escA(t.task)}</h4>
    ${t.appId ? `<a href="?v=applicant&id=${encodeURIComponent(t.appId)}&tab=tasks">${escA(t.appName)}</a>` : ""}
    ${t.due ? `<p class="sub2">${daysUntil(t.due) < 0 && t.status !== "Completed" ? `<span class="chip chip-overdue">Overdue</span> ` : "Due: "}${amsFmtDate(t.due)}${t.dueTime ? " " + escA(t.dueTime) : ""}${(t.dueHistory || []).length ? ` · ↻ rescheduled ${t.dueHistory.length}×` : ""}</p>` : ""}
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
        ${editable(t) ? `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px">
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
      attachments, updates: [], created: new Date().toISOString(), baseVer: 0, ver: 1,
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
    if (note) amsNotifyMentions(note, "admin.html?v=tasks", staff.id);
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
          <div id="chatPicked" class="chat-picked"></div>
          <div class="sub2" style="width:100%">Tip: type <b>@name</b> to notify a team member.</div></form>`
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
      if (text) amsNotifyMentions(text, `admin.html?v=chat&room=${encodeURIComponent(cur.room)}`, staff.id);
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

    <div class="ams-card pr-guide"><h3>How evaluations work</h3>
      <ol>
        <li><b>Queue</b> — applications in Screening, Committee Review or Pitch appear here until a decision is made.</li>
        <li><b>Review</b> — open a case and score it on the rubric; declare a conflict of interest instead if needed.</li>
        <li><b>Average</b> — the committee sees the mean of all completed scores on the Decisions tab.</li>
        <li><b>Blind review</b> — when enabled in Settings, the applicant's name and identity files are hidden from evaluators.</li>
      </ol>
    </div>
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
/* ---------- router ---------- */
const content = $ams("#amsContent");
const ROUTES = {
  calendar: viewTeamCalendar, approvals: viewApprovals, people: viewDirectory, announcements: viewAnnouncements,
  dashboard: viewDashboard, applicants: viewApplicants, applicant: viewApplicant,
  meetings: viewMeetings, tasks: viewTasks, chat: viewChat, evaluations: viewEvaluations,
  procurement: viewProcurement, pr: viewPr, reports: viewReports, documents: viewDocuments,
  team: viewTeam, settings: viewSettings, formbuilder: viewFormBuilder,
  reportdoc: viewReportDoc, myhr: viewMyHR, hr: viewHR, relations: viewRelations,
  finance: viewFinance, extrel: viewExtRel,
};
const VIEW_PERM = {
  applicants: "view_applicants", applicant: "view_applicants", meetings: "manage_meetings",
  evaluations: "evaluate",
  reports: "view_reports", documents: "view_applicants", team: "manage_staff", formbuilder: "manage_form", reportdoc: "view_reports",
  finance: "view_financials", extrel: "view_ext_relations",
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
  navMarkActive();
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
