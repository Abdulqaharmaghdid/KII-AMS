/* ===== KII local server: static files + shared database + server-side sign-in and access control =====
   Run:  node server/server.cjs   (or start.bat)        Data:  data/kii.db, data/files/
   One shared store for every browser/device on this computer or local network.
   Pages keep their existing storage API; js/server-sync.js mirrors each user's permitted data. */
"use strict";
process.removeAllListeners("warning"); // node:sqlite prints an "experimental" notice on Node 22
const http = require("http"), fs = require("fs"), path = require("path"), crypto = require("crypto"), os = require("os"), vm = require("vm");
const { DatabaseSync } = require("node:sqlite");
const { autoBackup } = require("./backup.cjs");
const Relations = require("../js/public-relations.js");
const Communications = require("../js/communications.js");
const teamCalendarFeed = require("../js/team-calendar.js");
const Payslip = require("../js/payslip.js");

const PORT = +process.env.PORT || 8091, HOST = process.env.HOST || "0.0.0.0";
const ROOT = path.resolve(__dirname, ".."), DATA = process.env.KII_DATA_DIR || path.join(ROOT, "data"), FILES = path.join(DATA, "files");
fs.mkdirSync(FILES, { recursive: true });

/* reuse the role and development-area definitions of the front end so both sides always agree */
const shared = (() => {
  const ctx = { window: {}, document: {}, localStorage: {}, console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/common.js"), "utf8") + ";this.__areas = KII.areaPrefixes;", ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/ams.js"), "utf8") + ";this.__roles = ROLES;", ctx);
  return { areas: ctx.__areas, roles: ctx.__roles };
})();

/* ---------- database ---------- */
const db = new DatabaseSync(path.join(DATA, "kii.db"));
db.exec(`PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL, updated_by TEXT);
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, kind TEXT NOT NULL, subject TEXT NOT NULL, created_at INTEGER NOT NULL, seen_at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, owner TEXT, name TEXT, type TEXT, size INTEGER, disk TEXT NOT NULL, created_at TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS locks (id TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL);`);
const q = {
  get: db.prepare("SELECT value FROM kv WHERE key = ?"),
  all: db.prepare("SELECT key, value FROM kv"),
  put: db.prepare("INSERT INTO kv (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by"),
  del: db.prepare("DELETE FROM kv WHERE key = ?"),
  count: db.prepare("SELECT COUNT(*) AS n FROM kv WHERE key LIKE 'kii_app_%' OR key = 'kii_users'"),
  sessGet: db.prepare("SELECT * FROM sessions WHERE token = ?"),
  sessPut: db.prepare("INSERT INTO sessions (token, kind, subject, created_at, seen_at) VALUES (?, ?, ?, ?, ?)"),
  sessSeen: db.prepare("UPDATE sessions SET seen_at = ? WHERE token = ?"),
  sessDel: db.prepare("DELETE FROM sessions WHERE token = ?"),
  sessDelSubject: db.prepare("DELETE FROM sessions WHERE subject = ? AND token != ?"),
  sessPurge: db.prepare("DELETE FROM sessions WHERE (kind = 'staff' AND seen_at < ?) OR (kind = 'applicant' AND seen_at < ?)"),
  fileGet: db.prepare("SELECT * FROM files WHERE id = ?"),
  filePut: db.prepare("INSERT INTO files (id, owner, name, type, size, disk, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET owner = excluded.owner, name = excluded.name, type = excluded.type, size = excluded.size, disk = excluded.disk"),
  fileDel: db.prepare("DELETE FROM files WHERE id = ?"),
  lockGet: db.prepare("SELECT * FROM locks WHERE id = ?"),
  lockPut: db.prepare("INSERT INTO locks (id, n, until) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET n = excluded.n, until = excluded.until"),
  lockDel: db.prepare("DELETE FROM locks WHERE id = ?"),
};
const now = () => new Date().toISOString();
const raw = key => q.get.get(key)?.value ?? null;
const json = (key, fallback) => { try { const v = raw(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };
const store = (key, value, by) => q.put.run(key, typeof value === "string" ? value : JSON.stringify(value), now(), by || null);
const lc = s => String(s ?? "").trim().toLowerCase();

/* ---------- passwords (iterated salted SHA-256; password and salt re-mixed every round) ---------- */
const sha = s => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const PW_ITERS = 600000; // native crypto — ≈0.3 s per verification
const pwHash = (salt, plain, iters) => { let h = salt + ":" + plain; for (let i = 0; i < iters; i++) h = sha(h + ":" + salt + ":" + plain); return h; };
function makePassword(plain) {
  const salt = crypto.randomBytes(12).toString("hex");
  return { passHash: "s2:" + PW_ITERS + ":" + pwHash(salt, plain, PW_ITERS), passSalt: salt };
}
const weakHash = rec => !String(rec?.passHash || "").startsWith("s2:");
function checkPassword(rec, plain) {
  if (!rec) return false;
  if (rec.passHash && rec.passSalt) {
    const m = /^s2:(\d+):([0-9a-f]+)$/i.exec(rec.passHash);
    let h = rec.passSalt + ":" + plain; // legacy: 1,000 rounds without re-mixing
    if (m) h = pwHash(rec.passSalt, plain, +m[1]); else for (let i = 0; i < 1000; i++) h = sha(h);
    return crypto.timingSafeEqual(Buffer.from(h), Buffer.from(String(m ? m[2] : rec.passHash).padEnd(h.length).slice(0, h.length)));
  }
  return rec.password != null && rec.password === plain;
}
/* 5 failed attempts lock the account for 5 minutes */
function lockedMinutes(id) { const l = q.lockGet.get(id); return l && l.until > Date.now() ? Math.ceil((l.until - Date.now()) / 60000) : 0; }
function recordFail(id) {
  const l = q.lockGet.get(id), n = (l && l.until <= Date.now() && l.until ? 0 : l?.n || 0) + 1;
  q.lockPut.run(id, n >= 5 ? 0 : n, n >= 5 ? Date.now() + 5 * 60000 : 0);
}

/* ---------- first start: default Master Admin (must change password at first sign-in) ---------- */
if (!json("kii_staff", []).length) {
  store("kii_staff", [{ id: "st_" + crypto.randomBytes(4).toString("hex"), name: "Master Admin", email: "admin@kii.org",
    ...makePassword("admin123"), mustChangePassword: true, role: "master_admin", title: "Master Administrator",
    active: true, perms: [...shared.roles.master_admin.perms], createdAt: now() }], "server");
  console.log("  Created default Master Admin: admin@kii.org / admin123 (you must change it at first sign-in)");
}
for (const flag of ["kii_ams_seeded_v1", "kii_ams_clean_v1"]) if (raw(flag) == null) store(flag, "1", "server");
if (!json("kii_invite", {}).code) store("kii_invite", { code: "KII-2026" }, "server");

/* ---------- sessions ---------- */
const IDLE = { staff: 60 * 60000, applicant: 12 * 3600000 };
const COOKIE = { applicant: "kii_a", staff: "kii_s" };
function cookies(req) {
  return Object.fromEntries(String(req.headers.cookie || "").split(";").map(c => c.trim().split("=")).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));
}
function context(req) {
  q.sessPurge.run(Date.now() - IDLE.staff, Date.now() - IDLE.applicant);
  const c = cookies(req), ctx = { applicant: null, staff: null, tokens: {} };
  for (const kind of ["applicant", "staff"]) {
    const s = c[COOKIE[kind]] && q.sessGet.get(c[COOKIE[kind]]);
    if (!s || s.kind !== kind) continue;
    if (kind === "applicant") { if (json("kii_users", []).some(u => lc(u.email) === s.subject)) ctx.applicant = s.subject; }
    else { const st = json("kii_staff", []).find(x => x.id === s.subject && x.active); if (st) ctx.staff = st; }
    if (ctx[kind]) { q.sessSeen.run(Date.now(), s.token); ctx.tokens[kind] = s.token; }
  }
  return ctx;
}
const isHttps = req => req.socket.encrypted || req.headers["x-forwarded-proto"] === "https";
function startSession(req, res, kind, subject) {
  const token = crypto.randomBytes(32).toString("hex");
  q.sessPut.run(token, kind, subject, Date.now(), Date.now());
  addCookie(res, `${COOKIE[kind]}=${token}; HttpOnly; SameSite=Lax; Path=/` + (isHttps(req) ? "; Secure" : ""));
}
function endSession(req, res, kind) {
  const t = cookies(req)[COOKIE[kind]]; if (t) q.sessDel.run(t);
  addCookie(res, `${COOKIE[kind]}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` + (isHttps(req) ? "; Secure" : ""));
}
function addCookie(res, c) { const prev = res.getHeader("Set-Cookie") || []; res.setHeader("Set-Cookie", [...prev, c]); }
const HR_PERMS = ["manage_hr", "manage_payroll", "manage_recruitment"];
const XR_PERMS = ["view_ext_relations", "manage_ext_relations"];
const can = (staff, perm) => !!staff && (staff.perms || []).includes(perm) || (staff?.role === "master_admin" && (perm === "manage_form" || HR_PERMS.includes(perm) || XR_PERMS.includes(perm)));
const who = ctx => ctx.staff ? "staff:" + ctx.staff.id : ctx.applicant ? "applicant:" + ctx.applicant : "anonymous";
const BAD_KEY = k => k === "__proto__" || k === "constructor" || k === "prototype"; // never let user input become a magic object key

/* ---------- access rules ---------- */
const CLIENT_ONLY = new Set(["kii_session", "kii_admin_session", "kii_admin_session_seen", "kii_login_locks", "kii_files_pending"]);
const SERVER_ONLY = new Set(["kii_code_counters", "kii_chat_reads", "kii_relations", "kii_communications"]);
const PUBLIC = new Set(["kii_ams_settings", "kii_form_custom", "kii_form_schema", "kii_ams_seeded_v1", "kii_ams_clean_v1"]);
const SECRET = ["passHash", "passSalt", "password"];
const ITEM_KEYS = { kii_users: "email", kii_staff: "id", kii_ams_applicants: "id", kii_ams_notifs: "id", kii_ams_messages: "id", kii_ams_prs: "id", kii_ams_itasks: "id", kii_ams_announce: "id",
  kii_hr_people: "id", kii_hr_leave: "id", kii_hr_payslips: "id", kii_hr_jobs: "id", kii_hr_candidates: "id",
  kii_ams_expenses: "id", kii_ams_budgets: "id",
  kii_ams_partners: "id", kii_ams_agreements: "id", kii_ams_engagements: "id" };
const NEWEST_FIRST = new Set(["kii_ams_notifs", "kii_ams_messages", "kii_ams_audit", "kii_ams_itasks", "kii_hr_leave", "kii_hr_payslips", "kii_hr_candidates", "kii_ams_expenses", "kii_ams_budgets", "kii_ams_engagements"]);
const CAPS = { kii_ams_notifs: 5000, kii_ams_messages: 5000, kii_ams_audit: 5000 };
/* staff-only parts of a case record: hidden from the applicant and never writable by them */
const APPLICANT_HIDDEN = ["evaluations", "decisions", "kpis", "kpiSheets", "checklist", "procurement", "documents", "meetings",
  "messages", "spent", "committed", "supportApproved", "inScope", "internalNotes", "notes", "assignedTo", "gates", "conditions", "transferTo"];
const APPLICANT_LOCKED = [...APPLICANT_HIDDEN, "stage", "stageForced", "outcome", "assignedToName",
  "workflow", "state", "wfMilestones", "tracks", "decisionNotified", "wfAOutcome"];
const STAFF_SELF_FIELDS = ["passHash", "passSalt", "mustChangePassword", "lastLogin"];
const strip = o => { const c = { ...o }; SECRET.forEach(f => delete c[f]); return c; };
const omit = (o, fields) => { const c = { ...o }; fields.forEach(f => delete c[f]); return c; };
const ownsPortal = (id, e) => { const p = "portal:" + e; id = lc(id); return id === p || id.startsWith(p + "::"); };
const ownsAppKey = (key, e) => { const p = "kii_app_" + e; key = lc(key); return key === p || key.startsWith(p + "::"); };

/* ---------- HR data: salary, leave and candidate privacy ----------
   pay/bank/personal details: HR + payroll and the employee only · a manager sees
   their direct reports' leave and career data but never their pay · colleagues see
   a directory card and that someone is "on leave" (never the leave type — sick leave
   is private) · candidates and CVs: recruiters and the job's hiring manager only */
const HR_PRIVATE = ["pay", "bank", "leaveAdj", "offer", "personal", "emergency", "documents"];
const HR_DIRECTORY = ["id", "name", "email", "department", "jobTitle", "managerId", "employeeNo", "location", "status", "hireDate", "linked"];
const HR_SELF_FIELDS = ["personal", "emergency", "skills", "goals", "selfAssessment"];
const HR_MANAGER_FIELDS = ["goals", "reviews", "devPlan"];
const LEAVE_DECISION = ["status", "decidedBy", "decidedById", "decidedAt", "decisionNote", "history"];
const hrSeesPay = st => can(st, "manage_payroll");
const paysFinance = st => st.role === "finance_manager" && can(st, "manage_financials");
function payrollAudit(st, action, slip) {
  const event = { date: now(), by: st.name, action: "Payslip " + action, detail: slip.id + (slip.replaces ? ` replaces ${slip.replaces}` : "") };
  store("kii_ams_audit", [event, ...json("kii_ams_audit", [])].slice(0, CAPS.kii_ams_audit), "staff:" + st.id);
}
const hrRecruits = st => can(st, "manage_recruitment") || can(st, "manage_hr");
/* server-side working-day + balance engine — the client preview warns, but the
   server must enforce balances itself (same rules as hrWorkdays/hrBalance in js/hr.js) */
function hrWorkdaysSrv(from, to, half, year, set) {
  const weekend = set.weekend || [5, 6];
  const hols = new Set((set.holidays || []).flatMap(h => [h.date, h.md].filter(Boolean)));
  const isWork = iso => !weekend.includes(new Date(iso + "T12:00:00").getDay()) && !hols.has(iso) && !hols.has(iso.slice(5));
  if (!from || !to || to < from) return 0;
  let a = from, b = to;
  if (year) { a = a < `${year}-01-01` ? `${year}-01-01` : a; b = b > `${year}-12-31` ? `${year}-12-31` : b; if (b < a) return 0; }
  if (half && a === b) return isWork(a) ? 0.5 : 0;
  let n = 0;
  for (const d = new Date(a + "T12:00:00"); ; d.setDate(d.getDate() + 1)) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (iso > b) break;
    if (isWork(iso)) n++;
  }
  return n;
}
const hrFirstYearSrv = () => Math.min(new Date().getFullYear(),
  ...json("kii_hr_leave", []).map(r => +String(r.from).slice(0, 4)).filter(Boolean));
function hrBalanceSrv(empId, typeId, year, noCarry = false) {
  const set = json("kii_hr_settings", {}), t = (set.leaveTypes || []).find(x => x.id === typeId);
  if (!t) return null;
  const p = hrPeople().find(x => x.id === empId) || {}, hireY = p.hireDate ? +p.hireDate.slice(0, 4) : 0;
  let ent = t.days == null || t.days === "" ? Infinity : +t.days;
  if (t.accrue && hireY === year) ent = Math.round(ent * (13 - +p.hireDate.slice(5, 7)) / 12 * 2) / 2;
  if (t.accrue && hireY > year) ent = 0;
  let carry = 0;
  if (t.carry && !noCarry && year - 1 >= hrFirstYearSrv() && (!hireY || hireY < year)) {
    const prev = hrBalanceSrv(empId, typeId, year - 1, true);
    carry = Math.min(+t.carry, Math.max(0, prev.remaining === Infinity ? 0 : prev.remaining));
  }
  const adj = +(p.leaveAdj?.[year]?.[typeId]?.days || 0);
  const reqs = json("kii_hr_leave", []).filter(r => r.staffId === empId && r.type === typeId);
  const sum = st2 => reqs.filter(r => r.status === st2).reduce((s2, r) => s2 + hrWorkdaysSrv(r.from, r.to, r.half, year, set), 0);
  const used = sum("Approved"), pending = sum("Pending"), total = ent + carry + adj;
  return { total, used, pending, remaining: total - used, available: total - used - pending };
}
/* every calendar year a request touches must fit that year's allowance */
function leaveFits(item) {
  const set = json("kii_hr_settings", {}), t = (set.leaveTypes || []).find(x => x.id === item.type);
  if (!t || t.notLeave || t.days == null || t.days === "") return true;
  for (let y = +String(item.from).slice(0, 4); y <= +String(item.to).slice(0, 4); y++) {
    const b = hrBalanceSrv(item.staffId, item.type, y);
    if (b && b.available < hrWorkdaysSrv(item.from, item.to, item.half, y, set)) return false;
  }
  return true;
}
/* signature-stage approvers (admin/finance/CEO) may change only approval fields on
   a purchase request — never the items, budget or requester data */
const PR_APPROVAL_FIELDS = new Set(["sigs", "pos", "status", "history", "comments", "activity",
  "approvedBy", "approvedAt", "updatedAt", "rejectReason", "lastActivity", "ver", "baseVer"]);
const PR_PO_FIELDS = new Set(["sigs", "status", "history", "comments", "updatedAt"]);
function prApprovalOnly(st, cur, next) {
  if (!["admin_manager", "finance_manager", "ceo", "master_admin"].includes(st.role)) return false;
  const eq = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  for (const k of new Set([...Object.keys(cur), ...Object.keys(next)])) {
    if (eq(cur[k], next[k])) continue;
    if (!PR_APPROVAL_FIELDS.has(k)) return false;
    if (k === "pos") {
      const a = cur.pos || [], b = next.pos || [];
      if (a.length !== b.length || a.some((po, i) => po.id !== b[i]?.id)) return false;
      for (let i = 0; i < a.length; i++)
        for (const pk of new Set([...Object.keys(a[i]), ...Object.keys(b[i])]))
          if (!eq(a[i][pk], b[i][pk]) && !PR_PO_FIELDS.has(pk)) return false;
    }
  }
  return true;
}
const hrPeople = () => json("kii_hr_people", []);
const hrIsManager = (st, empId, people = hrPeople()) => !!people.find(p => p.id === empId && p.managerId === st.id);
const hrJobOfCandidate = cid => { const c = json("kii_hr_candidates", []).find(x => x.id === cid); return c && json("kii_hr_jobs", []).find(j => j.id === c.jobId); };
const hrOnPanel = (st, c) => (c?.interviews || []).some(i => (i.panel || []).includes(st.id));
function hrReadable(st, key, list) {
  if (key === "kii_hr_people") {
    if (hrSeesPay(st)) return list;
    if (can(st, "manage_hr")) return list.map(p => omit(p, ["pay", "bank"]));
    return list.map(p => p.id === st.id ? p : p.managerId === st.id ? omit(p, HR_PRIVATE)
      : Object.fromEntries(HR_DIRECTORY.filter(f => f in p).map(f => [f, p[f]])));
  }
  if (key === "kii_hr_leave") {
    if (can(st, "manage_hr")) return list;
    const people = hrPeople();
    return list.flatMap(r => r.staffId === st.id || hrIsManager(st, r.staffId, people) ? [r]
      : r.status === "Approved" ? [{ id: r.id, staffId: r.staffId, name: r.name, from: r.from, to: r.to, half: r.half, days: r.days, status: r.status, type: "private" }] : []);
  }
  if (key === "kii_hr_payslips") {
    if (st.mustChangePassword) return [];
    if (hrSeesPay(st)) return list;
    /* finance sees a projection (enough to pay salaries) without gross/deduction detail */
    const current = new Set(Payslip.current(list));
    return list.filter(x => Payslip.issued(x) && (x.staffId === st.id || (paysFinance(st) && current.has(x))))
      .map(x => x.staffId === st.id ? omit(x, ["bank", "correctionReason"]) :
        { id: x.id, staffId: x.staffId, name: x.name, period: x.period, net: x.net, currency: x.currency, status: x.status, issuedAt: x.issuedAt, paidAt: x.paidAt, paidBy: x.paidBy });
  }
  if (key === "kii_hr_jobs") return hrRecruits(st) ? list : list.filter(j => j.status === "Open" || j.hiringManagerId === st.id);
  if (key === "kii_hr_candidates") {
    if (hrRecruits(st)) return list;
    const mine = new Set(json("kii_hr_jobs", []).filter(j => j.hiringManagerId === st.id).map(j => j.id));
    return list.filter(c => mine.has(c.jobId) || hrOnPanel(st, c));
  }
  return list;
}
/* returns the record to store, or null to reject the write */
function hrWrite(st, key, cur, item, list) {
  if (key === "kii_hr_people") {
    if (can(st, "manage_payroll")) return item;
    if (can(st, "manage_hr")) {
      if (!cur) return omit(item, ["pay", "bank"]);
      return { ...item, pay: cur.pay, bank: cur.bank };
    }
    if (!cur) return null;
    const n = { ...cur };
    const fields = cur.id === st.id ? HR_SELF_FIELDS : cur.managerId === st.id ? HR_MANAGER_FIELDS : [];
    if (!fields.length) return null;
    for (const f of fields) if (f in item) n[f] = item[f];
    return n;
  }
  if (key === "kii_hr_leave") {
    if (can(st, "manage_hr")) return item;
    const owner = (cur || item).staffId;
    if (!cur) return owner === st.id && item.status === "Pending" && leaveFits(item) ? omit(item, ["decidedBy", "decidedById", "decidedAt", "decisionNote"]) : null;
    if (owner !== st.id && hrIsManager(st, owner)) {
      const n = { ...cur }; for (const f of LEAVE_DECISION) if (f in item) n[f] = item[f];
      return ["Pending", "Approved", "Rejected"].includes(n.status) ? n : null;
    }
    if (owner === st.id && (item.status === cur.status || item.status === "Cancelled")) {
      const n = { ...cur, status: item.status, history: item.history || cur.history };
      if (cur.status === "Pending") { n.reason = item.reason; n.attachments = item.attachments; }
      return n;
    }
    return null;
  }
  if (key === "kii_hr_payslips") {
    if (st.mustChangePassword || typeof item.id !== "string" || !item.id.trim()) return null;
    const same = list.filter(x => x.staffId === item.staffId && x.period === item.period);
    const active = Payslip.current(same);
    if (cur && (cur.id !== item.id || cur.staffId !== item.staffId || cur.period !== item.period || !active.includes(cur))) return null;
    /* finance may only mark an issued slip paid — nothing else */
    if (cur?.status === "Issued" && item.status === "Paid" && (hrSeesPay(st) || paysFinance(st)))
      return { ...cur, status: "Paid", paidAt: now(), paidBy: st.name };
    if (!hrSeesPay(st)) return null;
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(item.period) || !item.staffId || (cur && Payslip.issued(cur))) return null;
    if (cur && (cur.replaces !== item.replaces || (cur.inputs && !item.inputs))) return null;
    const original = active.find(x => x.id === item.replaces && Payslip.issued(x));
    if (item.replaces && (!original || original.currency !== "USD" || !item.inputs || typeof item.correctionReason !== "string" || !item.correctionReason.trim())) return null;
    if (!cur && (item.status !== "Draft" || active.some(x => x !== original))) return null;
    if (item.inputs && item.version !== (cur?.version || 0) + 1) return null;
    if (cur?.status === "Verified" && (item.status === "Issued" || (original?.status === "Paid" && item.status === "Paid"))) {
      const slip = { ...cur, status: "Issued", issuedAt: now(), issuedBy: st.name, bank: item.bank };
      if (cur.inputs) slip.version = item.version;
      if (original?.status === "Paid") Object.assign(slip, { status: "Paid", paidAt: original.paidAt, paidBy: original.paidBy });
      return slip;
    }
    if (cur?.status === "Draft" && item.status === "Verified")
      return { ...cur, status: "Verified", verifiedAt: now(), verifiedBy: st.name, version: item.version };
    if (cur?.status === "Verified" && item.status === "Draft")
      return { ...omit(cur, ["verifiedBy", "verifiedAt"]), status: "Draft", version: item.version };
    if (item.status !== "Draft" || (cur && cur.status !== "Draft")) return null;
    const profile = hrPeople().find(x => x.id === item.staffId);
    const account = json("kii_staff", []).find(x => x.id === item.staffId);
    if (!original && !profile && !account) return null;
    if (!item.inputs) return item;
    if (!original && profile?.pay?.currency === "IQD") return null;
    if (!/^\d{4}-\d\d-\d\d$/.test(item.paymentDate)) return null;
    try {
      if (new Date(item.paymentDate).toISOString().slice(0, 10) !== item.paymentDate) return null;
      const person = original || profile || {};
      return { ...item, ...Payslip.calculate(item.inputs), name: original?.name || account?.name || person.name,
        employeeNo: person.employeeNo || "", jobTitle: person.jobTitle || "", department: person.department || "",
        employmentStatus: original?.employmentStatus || profile?.status || "Active", by: st.name };
    } catch { return null; }
  }
  if (key === "kii_hr_jobs") return hrRecruits(st) ? item : null;
  if (key === "kii_hr_candidates") {
    if (hrRecruits(st)) return item;
    const job = cur && hrJobOfCandidate(cur.id);
    /* an interviewer on the panel may only add or replace their own scorecard */
    if (cur && hrOnPanel(st, cur) && (!job || job.hiringManagerId !== st.id))
      return { ...cur, scorecards: [...(cur.scorecards || []).filter(x => x.byId !== st.id), ...(item.scorecards || []).filter(x => x && x.byId === st.id).slice(0, 1)] };
    if (!job || job.hiringManagerId !== st.id || item.jobId !== cur.jobId) return null;
    return { ...item, files: cur.files, email: cur.email }; // hiring manager: stage, rating, interview feedback
  }
  return null;
}
const hrCanRemove = (st, key, cur) => key === "kii_hr_payslips" ? !st.mustChangePassword && can(st, "manage_payroll") && cur.status === "Draft"
  : key === "kii_hr_jobs" || key === "kii_hr_candidates" ? hrRecruits(st) : can(st, "manage_hr");
/* hr/emp/<staffId>/… = employee documents (sick notes, contracts) · hr/cand/<candidateId>/… = CVs */
function hrFileAllowed(st, id, owner) {
  if (owner && owner === "staff:" + st.id) return true;
  const [, area, ref] = String(id).split("/");
  if (area === "cand") { if (hrRecruits(st)) return true; const j = hrJobOfCandidate(ref);
    return (!!j && j.hiringManagerId === st.id) || hrOnPanel(st, json("kii_hr_candidates", []).find(c => c.id === ref)); }
  if (area === "emp") return can(st, "manage_hr") || ref === st.id || hrIsManager(st, ref);
  return can(st, "manage_hr");
}
const hrCanUpload = (st, id) => { const [, area, ref] = String(id).split("/"); return area === "emp" ? (ref === st.id || can(st, "manage_hr")) : area === "cand" ? hrRecruits(st) : can(st, "manage_hr"); };
/* public vacancy fields (never internal notes, hiring manager or drafts) */
const PUBLIC_JOB = ["id", "title", "department", "location", "type", "workplace", "level", "openings", "closing", "about",
  "responsibilities", "requirements", "niceToHave", "benefits", "questions", "postedAt", "salaryMin", "salaryMax", "currency", "showSalary"];
const jobOpen = j => !!j && j.status === "Open" && (!j.closing || j.closing >= now().slice(0, 10));
/* real document check — PDF, Word (doc/docx), RTF or ODT by their leading bytes, not just the file name */
const docSignature = b => b.length > 4 && (b.subarray(0, 4).toString("latin1") === "%PDF" || (b[0] === 0x50 && b[1] === 0x4b)
  || (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) || b.subarray(0, 5).toString("latin1") === "{\rtf");

function readable(ctx, key, value) {
  if (CLIENT_ONLY.has(key) || SERVER_ONLY.has(key)) return undefined;
  if (PUBLIC.has(key)) return value;
  const parse = () => { try { return JSON.parse(value); } catch { return null; } };
  if (ctx.staff) {
    if (key.startsWith("kii_hr_") && key !== "kii_hr_settings") return JSON.stringify(hrReadable(ctx.staff, key, parse() || []));
    if (key === "kii_ams_itasks" && !can(ctx.staff, "manage_tasks"))
      return JSON.stringify((parse() || []).filter(t => t.byId === ctx.staff.id || t.assignedTo === ctx.staff.name
        || (t.assignees || []).includes(ctx.staff.name)));
    /* external relations: partners, agreements and the engagement log are gated data */
    if (["kii_ams_partners", "kii_ams_agreements", "kii_ams_engagements"].includes(key) &&
        !can(ctx.staff, "view_ext_relations") && !can(ctx.staff, "manage_ext_relations")) return "[]";
    /* finance data: budgets are finance-only; staff see their own expense claims */
    if (key === "kii_ams_budgets" && !can(ctx.staff, "view_financials") && !can(ctx.staff, "manage_financials")) return "[]";
    if (key === "kii_ams_expenses" && !can(ctx.staff, "view_financials") && !can(ctx.staff, "manage_financials"))
      return JSON.stringify((parse() || []).filter(x => x.requestedById === ctx.staff.id));
    if (key === "kii_users" || key === "kii_staff") return JSON.stringify((parse() || []).map(strip));
    return value;
  }
  const e = ctx.applicant;
  if (!e) return undefined;
  if (ownsAppKey(key, e) || lc(key) === "kii_selected_" + e || lc(key) === "kii_lang_" + e) return value;
  if (key === "kii_users") return JSON.stringify((parse() || []).filter(u => lc(u.email) === e).map(strip));
  if (key === "kii_staff") return JSON.stringify((parse() || []).filter(s => s.active)
    .map(s => ({ id: s.id, name: s.name, role: s.role, title: s.title, active: s.active, perms: s.perms })));
  if (key === "kii_ams_applicants") return JSON.stringify((parse() || []).filter(a => ownsPortal(a.id, e)).map(a => {
    const c = omit(a, APPLICANT_HIDDEN);
    /* the evaluation outcome is only visible after staff record the notification milestone */
    if (a.workflow !== "B" && !a.decisionNotified) delete c.outcome;
    return c;
  }));
  if (key === "kii_ams_messages") return JSON.stringify((parse() || []).filter(m => m.appId && ownsPortal(m.appId, e)));
  if (key === "kii_ams_chat") return JSON.stringify(Object.fromEntries(Object.entries(parse() || {}).filter(([id]) => ownsPortal(id, e))));
  return undefined;
}
function stateFor(ctx) {
  const data = {};
  for (const { key, value } of q.all.all()) { const v = readable(ctx, key, value); if (v !== undefined) data[key] = v; }
  return data;
}
function statePayload(ctx, req) {
  const empty = q.count.get().n === 0;
  return { enabled: true, empty, canImport: empty && isLocal(req),
    session: { applicant: ctx.applicant, staff: ctx.staff?.id || null }, data: stateFor(ctx) };
}
function canSet(ctx, key) {
  if (!ctx.staff && !ctx.applicant) return false;
  if (CLIENT_ONLY.has(key)) return true;
  if (SERVER_ONLY.has(key) || ITEM_KEYS[key] || key === "kii_ams_audit" || key === "kii_ams_chat") return false;
  if (key === "kii_form_schema") return true; /* shape-validated in applyOps; self-healing catalog */
  if (key === "kii_ams_seeded_v1" || key === "kii_ams_clean_v1") return can(ctx.staff, "manage_staff");
  if (key === "kii_ams_settings" || key === "kii_invite") return can(ctx.staff, "manage_staff");
  if (key === "kii_ams_announce") return false; /* item-level only — gated in applyItems */
  if (key === "kii_ams_groups") return staffCanWriteData(ctx.staff);
  if (key === "kii_form_custom") return can(ctx.staff, "manage_form");
  if (key === "kii_hr_settings") return can(ctx.staff, "manage_hr");
  if (key.startsWith("kii_hr_")) return false;
  if (ctx.staff) {
    /* staff may only touch an applicant's stored form when sending it back for revision */
    if (key.startsWith("kii_app_")) return can(ctx.staff, "edit_applicants") || can(ctx.staff, "make_decisions") || can(ctx.staff, "manage_staff");
    return key.startsWith("kii_");
  }
  return ownsAppKey(key, ctx.applicant) || lc(key) === "kii_selected_" + ctx.applicant || lc(key) === "kii_lang_" + ctx.applicant;
}
/* staff roles that legitimately mutate applicant records (record edits, evaluations,
   decisions, tasks, meetings, finance, procurement, documents). View-only roles
   (e.g. focal_point) hold none of these and cannot write records. */
const STAFF_DATA_PERMS = ["edit_applicants", "evaluate", "manage_tasks", "make_decisions",
  "manage_meetings", "manage_financials", "manage_procurement", "manage_documents", "manage_staff"];
const staffCanWriteData = st => STAFF_DATA_PERMS.some(p => can(st, p));
/* field-level write matrix for applicant records: a staff member may only change the
   fields their permissions cover — every other field is restored from the stored
   record, so a crafted upsert cannot escalate beyond their role */
const REC_BASE_FIELDS = ["id", "activities", "lastActivity", "updatedAt", "messages", "notes", "tasks"];
const REC_FIELD_PERMS = {
  make_decisions: ["stage", "stageForced", "state", "status", "workflow", "outcome", "wfAOutcome",
    "wfMilestones", "decisionNotified", "decisions", "gates", "tracks", "transferTo", "conditions",
    "inScope", "revisionNote", "portalData"],
  manage_tasks: ["checklist", "gates", "milestones", "wfMilestones", "decisionNotified",
    "state", "status", "handover", "progress"],
  manage_meetings: ["meetings", "state"],
  evaluate: ["evaluations", "kpiSheets", "kpis"],
  manage_financials: ["committed", "spent", "target", "supportApproved", "financials",
    "milestones", "wfMilestones", "progress"],
  manage_procurement: ["procurement"],
  manage_documents: ["documents"],
};
const recAllowedFields = st => (can(st, "edit_applicants") || can(st, "manage_staff")) ? null
  : new Set(REC_BASE_FIELDS.concat(...(st.perms || []).map(p => REC_FIELD_PERMS[p] || [])));

/* item-level merge so two people editing different records never overwrite each other */
function applyItems(ctx, op, rejected) {
  const key = op.key, idKey = ITEM_KEYS[key], e = ctx.applicant, st = ctx.staff;
  const list = json(key, []), idOf = x => lc(x?.[idKey]);
  for (const item of op.upsert || []) {
    if (!item || typeof item !== "object" || !idOf(item)) continue;
    const i = list.findIndex(x => idOf(x) === idOf(item)), cur = i >= 0 ? list[i] : null;
    let next = { ...item };
    if (key === "kii_users" || key === "kii_staff") for (const f of SECRET) if (!(f in item) && cur && f in cur) next[f] = cur[f];
    if (st) {
      if (key.startsWith("kii_hr_")) {
        const r = hrWrite(st, key, cur, item, list);
        if (!r) { rejected.push(key + ":" + idOf(item)); continue; }
        next = r;
        if (key === "kii_hr_payslips") payrollAudit(st, (!cur ? "created" : next.status === "Draft" ? "modified" : next.status) +
          (next.inputs && next.inputs.override !== "" ? " · manual overtime" : ""), next);
      }
      if (key === "kii_ams_applicants") {
        const allow = recAllowedFields(st);
        if (!staffCanWriteData(st) || (!cur && allow)) { rejected.push(key + ":" + idOf(item)); continue; }
        if (cur && allow) { next = { ...cur }; for (const f of allow) if (f in item) next[f] = item[f]; }
      }
      if (key === "kii_users" && !can(st, "manage_staff")) { rejected.push(key + ":" + idOf(item)); continue; }
      if (key === "kii_ams_announce" && !(can(st, "manage_staff") || ["admin_manager", "ceo", "technical_manager"].includes(st.role))) {
        rejected.push(key + ":" + idOf(item)); continue;
      }
      if (key === "kii_ams_prs") {
        /* optimistic concurrency: the client keeps the version it edited in baseVer */
        if (cur && (item.baseVer ?? item.ver ?? 0) !== (cur.ver ?? 0)) { rejected.push(key + ":" + idOf(item) + ":stale"); continue; }
        if (!can(st, "manage_procurement") && cur && cur.requester?.id !== st.id && !prApprovalOnly(st, cur, item)) { rejected.push(key + ":" + idOf(item)); continue; }
      }
      if (key === "kii_ams_budgets") {
        if (cur && (item.baseVer ?? item.ver ?? 0) !== (cur.ver ?? 0)) { rejected.push(key + ":" + idOf(item) + ":stale"); continue; }
        if (!can(st, "manage_financials")) { rejected.push(key + ":" + idOf(item)); continue; }
      }
      if (key === "kii_ams_expenses") {
        if (cur && (item.baseVer ?? item.ver ?? 0) !== (cur.ver ?? 0)) { rejected.push(key + ":" + idOf(item) + ":stale"); continue; }
        const flow = { Requested: ["Approved", "Rejected", "Cancelled"], Approved: ["Paid", "Rejected"], Paid: [], Rejected: [], Cancelled: [] };
        if (!can(st, "manage_financials")) {
          /* staff may raise their own claim, edit it while requested, or cancel it — nothing more */
          const own = (cur ? cur.requestedById : item.requestedById) === st.id;
          const ok = !cur ? own && (item.status || "Requested") === "Requested"
            : own && cur.status === "Requested" && ["Requested", "Cancelled"].includes(item.status);
          if (!ok) { rejected.push(key + ":" + idOf(item)); continue; }
        } else {
          if (!cur && item.status && item.status !== "Requested") { rejected.push(key + ":" + idOf(item)); continue; }
          if (cur && item.status !== cur.status && !(flow[cur.status] || []).includes(item.status)) { rejected.push(key + ":" + idOf(item)); continue; }
          if (cur && cur.status === "Paid") { rejected.push(key + ":" + idOf(item)); continue; }
        }
        if (!cur) { next.requestedById = st.id; next.requestedBy = st.name; }
      }
      if (["kii_ams_partners", "kii_ams_agreements", "kii_ams_engagements"].includes(key)) {
        if (cur && (item.baseVer ?? item.ver ?? 0) !== (cur.ver ?? 0)) { rejected.push(key + ":" + idOf(item) + ":stale"); continue; }
        if (!can(st, "manage_ext_relations")) { rejected.push(key + ":" + idOf(item)); continue; }
      }
      if (key === "kii_ams_itasks") {
        if (cur && item.baseVer !== undefined && item.baseVer !== (cur.ver ?? 0)) { rejected.push(key + ":" + idOf(item) + ":stale"); continue; }
        const member = cur && (cur.byId === st.id || cur.assignedTo === st.name || (cur.assignees || []).includes(st.name));
        if (!cur && !can(st, "manage_tasks")) { rejected.push(key + ":" + idOf(item)); continue; }
        if (cur && !can(st, "manage_tasks") && !(member && item.assignedTo === cur.assignedTo)) {
          rejected.push(key + ":" + idOf(item)); continue;
        }
        next.byId = cur ? cur.byId : st.id;
        next.by = cur ? cur.by : st.name;
      }
      if (key === "kii_staff" && !can(st, "manage_staff")) {
        if (!cur || cur.id !== st.id) { rejected.push(key + ":" + idOf(item)); continue; }
        next = { ...cur }; for (const f of STAFF_SELF_FIELDS) if (f in item) next[f] = item[f];
        if (!("password" in item)) delete next.password;
      }
    } else {
      let ok = false;
      if (key === "kii_users") ok = idOf(item) === e && !!cur;
      else if (key === "kii_ams_applicants") ok = ownsPortal(item.id, e);
      /* applicants may only raise a notification addressed to a real staff member;
         the staff message log is written by staff only */
      else if (key === "kii_ams_notifs") ok = !cur && typeof item.staffId === "string" &&
        json("kii_staff", []).some(s => s.id === item.staffId);
      if (!ok) { rejected.push(key + ":" + idOf(item)); continue; }
      if (key === "kii_users") { next = { ...cur, ...omit(item, SECRET) }; }
      if (key === "kii_ams_applicants") {
        for (const f of APPLICANT_LOCKED) { if (cur && f in cur) next[f] = cur[f]; else delete next[f]; }
        if (!cur) { next.stage = "Submission Form"; next.workflow = "A"; next.status = next.status === "Inactive" ? "Inactive" : "Active"; }
      }
    }
    /* a changed password ends every other session of that account (the changer stays signed in) */
    if ((key === "kii_staff" || key === "kii_users") && cur && next.passHash && next.passHash !== cur.passHash) {
      const keep = key === "kii_staff" ? ctx.tokens.staff : ctx.tokens.applicant;
      q.sessDelSubject.run(key === "kii_staff" ? cur.id : lc(cur.email), keep || "");
    }
    if (i >= 0) list[i] = next; else if (NEWEST_FIRST.has(key)) list.unshift(next); else list.push(next);
    /* a newly logged staff→applicant message is also emailed when a mail webhook is configured */
    if (key === "kii_ams_messages" && st && !cur) {
      const em = /^portal:(.+@.+?)(?:::.+)?$/i.exec(String(item.appId || ""));
      if (em && (item.subject || item.body)) sendMail(em[1], String(item.subject || "Message from KII"), String(item.body || ""));
    }
  }
  for (const id of op.remove || []) {
    const i = list.findIndex(x => idOf(x) === lc(id)); if (i < 0) continue;
    const cur = list[i];
    const ok = st ? !(key === "kii_staff" && !can(st, "manage_staff")) && !(key === "kii_ams_itasks" && cur.byId !== st.id && !can(st, "manage_tasks"))
      && !(key === "kii_ams_applicants" && !can(st, "edit_applicants") && !can(st, "manage_staff"))
      && !(key === "kii_users" && !can(st, "manage_staff"))
      && !(key === "kii_ams_prs" && !can(st, "manage_procurement") && cur.requester?.id !== st.id)
      && !(key === "kii_ams_announce" && !(can(st, "manage_staff") || ["admin_manager", "ceo", "technical_manager"].includes(st.role)))
      && !(key === "kii_ams_budgets" && !can(st, "manage_financials"))
      && !(key === "kii_ams_expenses" && !can(st, "manage_financials") && !(cur.requestedById === st.id && cur.status === "Requested"))
      && !(["kii_ams_partners", "kii_ams_agreements", "kii_ams_engagements"].includes(key) && !can(st, "manage_ext_relations"))
      && !(key.startsWith("kii_hr_") && !hrCanRemove(st, key, cur))
      : key === "kii_ams_applicants" && ownsPortal(cur.id, e) && !cur.portalData?.submitted && !cur.portalData?.withdrawn;
    if (ok && key === "kii_hr_payslips") payrollAudit(st, "draft removed", cur);
    if (ok) list.splice(i, 1); else rejected.push(key + ":-" + id);
  }
  store(key, CAPS[key] ? list.slice(0, CAPS[key]) : list, who(ctx));
}
function applyOps(ctx, ops) {
  const rejected = [];
  for (const op of Array.isArray(ops) ? ops : []) {
    const key = String(op?.key || "");
    if (!key.startsWith("kii_") || key.length > 300) { rejected.push(key); continue; }
    if (!ctx.staff && !ctx.applicant) { rejected.push(key); continue; }
    if (CLIENT_ONLY.has(key)) continue;
    if (op.op === "items" && ITEM_KEYS[key]) { applyItems(ctx, op, rejected); continue; }
    if (op.op === "append" && key === "kii_ams_audit") {
      const items = (op.items || []).filter(x => x && typeof x === "object").map(x => ({ ...x, by: x.by || who(ctx) }));
      store(key, [...items, ...json(key, [])].slice(0, CAPS[key]), who(ctx)); continue;
    }
    if (op.op === "props" && (key === "kii_ams_chat" || key === "kii_ams_stchat")) {
      const all = json(key, {});
      for (const [id, thread] of Object.entries(op.set || {})) {
        if (key === "kii_ams_stchat" && !ctx.staff) { rejected.push(key + ":" + id); continue; }
        if (key === "kii_ams_chat" && !ctx.staff && !ownsPortal(id, ctx.applicant)) { rejected.push(key + ":" + id); continue; }
        const byId = new Map((Array.isArray(all[id]) ? all[id] : []).map(m => [m.id, m]));
        for (const m of Array.isArray(thread) ? thread : []) if (m && m.id && (ctx.staff || !byId.has(m.id))) byId.set(m.id, m);
        if (!BAD_KEY(id)) all[id] = [...byId.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
      }
      if (ctx.staff) for (const id of op.remove || []) if (!BAD_KEY(id)) delete all[id];
      store(key, all, who(ctx)); continue;
    }
    if (!canSet(ctx, key)) { rejected.push(key); continue; }
    if (op.op === "del") {
      if (!ctx.staff && ownsAppKey(key, ctx.applicant)) {
        const cur = json(key, null); if (cur?.submitted || cur?.status === "Withdrawn") { rejected.push(key); continue; }
      }
      q.del.run(key); continue;
    }
    if (op.op === "set" && typeof op.value === "string") {
      if (key === "kii_form_schema") { /* published question catalog — must keep its shape */
        let v; try { v = JSON.parse(op.value); } catch { }
        if (!Array.isArray(v) || !v.every(s => s && typeof s.id === "string" && typeof s.title === "string" && Array.isArray(s.fields))) { rejected.push(key); continue; }
        store(key, v, who(ctx)); continue;
      }
      if (!ctx.staff && ownsAppKey(key, ctx.applicant)) {
        /* a submitted application can only change through the revision flow, withdrawal or resubmission */
        const cur = json(key, null); let next = null; try { next = JSON.parse(op.value); } catch { }
        if (!next || typeof next !== "object") { rejected.push(key); continue; }
        if (cur?.applicantCode && next.applicantCode !== cur.applicantCode) next.applicantCode = cur.applicantCode;
        if (cur?.submitted && !cur.revisionNote && next.status !== "Withdrawn" && JSON.stringify(cur.data) !== JSON.stringify(next.data)) { rejected.push(key); continue; }
        store(key, next, who(ctx)); continue;
      }
      store(key, op.value, who(ctx)); continue;
    }
    rejected.push(key);
  }
  return rejected;
}

/* atomic application codes (EDU013 …), unique across every applicant */
function nextCode(area) {
  const prefix = Object.hasOwn(shared.areas, String(area)) ? shared.areas[area] : "APP";
  const re = new RegExp("^" + prefix + "(\\d+)$");
  let max = json("kii_code_counters", {})[prefix] || 0;
  for (const { key, value } of q.all.all()) {
    if (!key.startsWith("kii_app_")) continue;
    try { const m = (JSON.parse(value)?.applicantCode || "").match(re); if (m) max = Math.max(max, +m[1]); } catch { }
  }
  const counters = json("kii_code_counters", {}); counters[prefix] = max + 1; store("kii_code_counters", counters, "server");
  return prefix + String(max + 1).padStart(3, "0");
}

/* files */
const diskName = id => crypto.createHash("sha256").update(id).digest("hex");
function referencedBy(state, id) { return Object.values(state).some(v => typeof v === "string" && v.includes(JSON.stringify(id).slice(1, -1))); }
function canReadFile(ctx, rec) {
  if (String(rec.id).startsWith("hr/")) return !!ctx.staff && hrFileAllowed(ctx.staff, rec.id, rec.owner);
  if (ctx.staff) return true;
  if (!ctx.applicant) return false;
  return rec.owner === ctx.applicant || referencedBy(stateFor(ctx), rec.id);
}
const isLocal = req => ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);

/* optional real email: set KII_MAIL_URL to any webhook accepting {to, subject, text} JSON */
const MAIL_URL = process.env.KII_MAIL_URL || "";
const sendMail = (to, subject, text) => {
  if (!MAIL_URL || !to) return;
  fetch(MAIL_URL, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ to, subject, text }) }).catch(e => console.error("Mail hook failed:", e.message));
};

/* ---------- HTTP ---------- */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".csv": "text/csv; charset=utf-8", ".json": "application/json", ".mp4": "video/mp4", ".md": "text/markdown; charset=utf-8", ".woff2": "font/woff2" };
const BLOCKED = /^(data|server|node_modules|tests|tools|docs|\.git|\.audit-tmp)(\/|$)|(^|\/)\.|\.(cjs|db|bat|md)$|^package(-lock)?\.json$/i;
function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on("data", c => { size += c.length; if (size > limit) { reject(Object.assign(new Error("Upload too large"), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks))); req.on("error", reject);
  });
}
const readJson = async req => { try { return JSON.parse((await readBody(req, 64 * 1024 * 1024)).toString("utf8") || "{}"); } catch (e) { throw e.status ? e : Object.assign(new Error("Invalid request"), { status: 400 }); } };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function api(req, res, url) {
  const route = req.method + " " + url.pathname;
  /* careers.html can run on a static host (e.g. GitHub Pages) and reach this server cross-origin
     via KII_API_BASE. /api/jobs and /api/apply are anonymous by design, so CORS is safe for them. */
  const CORS_PUBLIC = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-KII", "Access-Control-Max-Age": "86400" };
  if (req.method === "OPTIONS" && (url.pathname === "/api/jobs" || url.pathname === "/api/apply")) { res.writeHead(204, CORS_PUBLIC); return res.end(); }
  if (req.method !== "GET" && req.headers["x-kii"] !== "1") return send(res, 403, { error: "Missing request header." }); // CSRF guard
  const ctx = context(req);

  if (route === "GET /api/state") return send(res, 200, statePayload(ctx, req));

  if (route === "POST /api/payslip") {
    const data = await readJson(req), me = context(req).staff;
    if (!me || me.mustChangePassword) return send(res, 403, { error: "Staff sign-in required." });
    const list = json("kii_hr_payslips", []), slip = list.find(s => s.id === data?.id);
    if (!slip || !(hrSeesPay(me) || (slip.staffId === me.id && Payslip.issued(slip))))
      return send(res, 404, { error: "Payslip unavailable." });
    payrollAudit(me, data.download ? "download" : "view", slip);
    return send(res, 200, { slip: omit(slip, ["bank", "correctionReason"]), ytd: Payslip.yearTotals(slip, list) });
  }

  if (route === "GET /api/team-calendar") {
    if (!ctx.staff || ctx.staff.mustChangePassword) return send(res, 403, { error: "Staff sign-in required." });
    return send(res, 200, teamCalendarFeed(ctx.staff, json, Communications.dayInErbil()));
  }

  if (route === "POST /api/relations") {
    const data = await readJson(req);
    const me = context(req).staff;
    if (!me?.active || me.mustChangePassword) return send(res, 403, { error: "Sign in with a staff account first." });
    const workspace = data?.workspace === true;
    if (workspace && !Relations.manages(me)) return send(res, 403, { error: "PR access required." });
    const briefs = json("kii_relations", []), key = workspace ? "kii_communications" : "kii_relations";
    const rows = workspace ? json(key, []) : briefs;
    if (data?.action === "list") return send(res, 200, workspace ? { rows, briefs } : { rows: Relations.visible(rows, me) });
    if (data?.action !== "save") return send(res, 400, { error: "Invalid action." });
    const team = json("kii_staff", []);
    let result;
    try {
      result = workspace ? Communications.update(rows, briefs, me, team.filter(Relations.manages), data, crypto.randomUUID())
        : Relations.update(rows, me, team, data, crypto.randomUUID());
    } catch (err) {
      if (err.status === 400) return send(res, 400, { error: err.message });
      throw err;
    }
    const { record, notify } = result;
    const summary = workspace ? `${record.kind}: ${record.stage || data.op}` : `${record.status} - request updated`;
    const date = now(), by = who(ctx);
    const notices = notify.map(staffId => ({ id: crypto.randomUUID(), staffId, date, read: false,
      text: `Public Relations: ${summary}`, link: "admin.html?v=relations" + (workspace ? "&tab=" + record.kind : "") + "&id=" + record.id }));
    db.exec("BEGIN IMMEDIATE");
    try {
      store(key, [record, ...rows.filter(r => r.id !== record.id)], by);
      store("kii_ams_notifs", [...notices, ...json("kii_ams_notifs", [])].slice(0, CAPS.kii_ams_notifs), by);
      store("kii_ams_audit", [{ date, by: me.name, action: "Public Relations", detail: `${record.id}: ${summary}` },
        ...json("kii_ams_audit", [])].slice(0, CAPS.kii_ams_audit), by);
      db.exec("COMMIT");
    } catch (err) { db.exec("ROLLBACK"); throw err; }
    return send(res, 200, { id: record.id });
  }

  /* live chat inbox: the signed-in user's threads plus their read cursors */
  /* a page may state which signed-in identity it is ("staff:<id>" / "applicant:<email>"),
     so one browser can hold an applicant and a staff session in different tabs */
  const asIdentity = raw => { const as = String(raw || ""); return as === "staff:" + ctx.staff?.id || as === "applicant:" + ctx.applicant ? as : null; };

  if (route === "GET /api/chat") {
    const me = asIdentity(url.searchParams.get("as")) || who(ctx);
    if (me === "anonymous") return send(res, 401, { error: "Sign in required." });
    const data = {};
    for (const k of ["kii_ams_chat", "kii_ams_stchat", "kii_ams_groups"]) {
      const v = readable(ctx, k, raw(k));
      if (v !== undefined) data[k] = JSON.parse(v);
    }
    if (ctx.staff) {
      const id = ctx.staff.id;
      const mine = new Set((data.kii_ams_groups || [])
        .filter(g => (g.members || []).includes(id) || g.by === id).map(g => "cg:" + g.id));
      data.kii_ams_stchat = Object.fromEntries(Object.entries(data.kii_ams_stchat || {})
        .filter(([room]) => room.split(":").includes(id) || mine.has(room)));
      data.kii_ams_groups = (data.kii_ams_groups || []).filter(g => (g.members || []).includes(id) || g.by === id);
    } else { delete data.kii_ams_stchat; delete data.kii_ams_groups; }
    return send(res, 200, { ok: true, t: now(), data, reads: (json("kii_chat_reads", {})[me] || {}) });
  }
  if (route === "POST /api/chat/read") {
    const body = await readJson(req);
    const me = asIdentity(body.as) || who(ctx);
    if (me === "anonymous") return send(res, 401, { error: "Sign in required." });
    const { room } = body;
    if (BAD_KEY(String(room || ""))) return send(res, 400, { error: "Invalid room." });
    const all = json("kii_chat_reads", {});
    (all[me] = all[me] || {})[String(room || "")] = now();
    store("kii_chat_reads", all, me);
    return send(res, 200, { ok: true });
  }
  if (route === "POST /api/state") {
    const body = await readJson(req);
    /* a staff member on a temporary password may only change it — nothing else writes */
    if (ctx.staff?.mustChangePassword) {
      const allowed = [], denied = [];
      for (const o of Array.isArray(body.ops) ? body.ops : [])
        (o?.key === "kii_staff" && o.op === "items" && !(o.remove || []).length &&
          (o.upsert || []).every(u => u && u.id === ctx.staff.id) ? allowed : denied).push(o);
      return send(res, 200, { ok: true, rejected: [...denied.map(o => String(o?.key || "?")), ...applyOps(ctx, allowed)] });
    }
    return send(res, 200, { ok: true, rejected: applyOps(ctx, body.ops) });
  }
  if (route === "POST /api/signup") {
    /* throttle account creation per source IP: 10 registrations per hour */
    const regId = "reg:" + (req.socket.remoteAddress || "?"), rl = q.lockGet.get(regId) || { n: 0, until: 0 };
    if (rl.until <= Date.now()) { rl.n = 0; rl.until = Date.now() + 3600000; }
    if (++rl.n > 10) { q.lockPut.run(regId, rl.n, rl.until); return send(res, 429, { error: "Too many new accounts from this network. Please try again later." }); }
    q.lockPut.run(regId, rl.n, rl.until);
    const { user = {}, password = "", invite = "" } = await readJson(req);
    const invCfg = json("kii_invite", {});
    if (invCfg.code && String(invite).trim() !== String(invCfg.code).trim())
      return send(res, 403, { error: "Invalid invite code. Please ask KII staff for the correct code." });
    const email = lc(user.email);
    if (!EMAIL_RE.test(email)) return send(res, 400, { error: "Please enter a valid email address." });
    if (String(password).length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return send(res, 400, { error: "Password must be at least 8 characters and include letters and numbers." });
    if (!user.firstName || !user.secondName || !user.thirdName || !user.privacyConsentAt) return send(res, 400, { error: "Please complete all required fields." });
    const users = json("kii_users", []);
    if (users.some(u => lc(u.email) === email)) return send(res, 409, { error: "An account with this email already exists. Please sign in." });
    const allowed = ["firstName", "secondName", "thirdName", "dob", "passport", "country", "city", "town", "phone", "organization", "website", "privacyConsentAt"];
    const rec = Object.fromEntries(allowed.map(k => [k, String(user[k] ?? "").slice(0, 300)]));
    users.push({ ...rec, email, ...makePassword(password), createdAt: now() });
    store("kii_users", users, "applicant:" + email);
    startSession(req, res, "applicant", email);
    return send(res, 200, { ok: true });
  }
  if (route === "POST /api/login") {
    const { email = "", password = "" } = await readJson(req), id = "a:" + lc(email);
    const mins = lockedMinutes(id);
    if (mins) return send(res, 429, { error: `Too many failed attempts. Please try again in ${mins} minute(s).` });
    const users = json("kii_users", []), u = users.find(x => lc(x.email) === lc(email));
    if (!u || !checkPassword(u, password)) { recordFail(id); return send(res, 401, { error: "Invalid email or password." }); }
    q.lockDel.run(id);
    if (weakHash(u)) { Object.assign(u, makePassword(password)); delete u.password; store("kii_users", users, "server"); }
    startSession(req, res, "applicant", lc(u.email));
    return send(res, 200, { ok: true });
  }
  if (route === "POST /api/staff-login") {
    const { email = "", password = "" } = await readJson(req), id = "s:" + lc(email);
    const mins = lockedMinutes(id);
    if (mins) return send(res, 429, { error: `Too many failed attempts. Please try again in ${mins} minute(s).` });
    const staff = json("kii_staff", []), s = staff.find(x => lc(x.email) === lc(email));
    if (!s || !checkPassword(s, password)) { recordFail(id); return send(res, 401, { error: "Invalid staff email or password." }); }
    if (!s.active) return send(res, 403, { error: "Your account has been restricted. Please contact the Administration Manager." });
    q.lockDel.run(id);
    if (weakHash(s)) { Object.assign(s, makePassword(password)); delete s.password; }
    s.lastLogin = now(); store("kii_staff", staff, "server");
    store("kii_ams_audit", [{ date: now(), by: s.name, action: "Signed in", detail: s.email + (isLocal(req) ? "" : " from " + req.socket.remoteAddress) }, ...json("kii_ams_audit", [])].slice(0, CAPS.kii_ams_audit), "server");
    startSession(req, res, "staff", s.id);
    return send(res, 200, { ok: true, mustChangePassword: !!s.mustChangePassword });
  }
  if (route === "POST /api/logout") {
    const { kind } = await readJson(req);
    for (const k of kind === "staff" || kind === "applicant" ? [kind] : ["applicant", "staff"]) endSession(req, res, k);
    return send(res, 200, { ok: true });
  }
  /* sign out everywhere else: kill every session for this account except the
     token that made the request — covers staff and applicants alike */
  if (route === "POST /api/signout-others") {
    const { kind } = await readJson(req);
    const k = kind === "staff" ? "staff" : "applicant";
    const me = ctx[k];
    if (!me) return send(res, 401, { error: "Not signed in." });
    const subject = k === "staff" ? me.id : me; // applicant ctx is the lower-cased email
    const n = q.sessDelSubject.run(subject, ctx.tokens[k] || "").changes;
    return send(res, 200, { ok: true, ended: n });
  }
  /* forgot password: issue a 6-digit reset code (30 min, 5/hour per IP).
     The code goes to the webhook email when KII_MAIL_URL is set and is always
     logged to kii_ams_messages so staff can relay it; with no mail configured
     the code is also returned so the self-contained demo can show it. */
  if (route === "POST /api/forgot") {
    const id = "fp:" + (req.socket.remoteAddress || "?"), rl = q.lockGet.get(id) || { n: 0, until: 0 };
    if (rl.until <= Date.now()) { rl.n = 0; rl.until = Date.now() + 3600000; }
    if (++rl.n > 5) { q.lockPut.run(id, rl.n, rl.until); return send(res, 429, { error: "Too many reset requests. Please try again later." }); }
    q.lockPut.run(id, rl.n, rl.until);
    const { email = "" } = await readJson(req);
    const users = json("kii_users", []), u = users.find(x => lc(x.email) === lc(email));
    if (!u) return send(res, 200, { ok: true }); // do not reveal whether the account exists
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    u.resetHash = sha(u.passSalt + ":" + code); u.resetExp = Date.now() + 30 * 60000;
    store("kii_users", users, "server");
    const body = `Your KII password reset code is ${code}. It expires in 30 minutes. If you did not ask for this, ignore this message.`;
    sendMail(u.email, "KII account — password reset code", body);
    store("kii_ams_messages", [{ id: "msg_" + crypto.randomBytes(4).toString("hex"), date: now(), appId: "portal:" + u.email,
      to: u.email, subject: "Password reset code", body, tpl: "system", by: "system" }, ...json("kii_ams_messages", [])].slice(0, CAPS.kii_ams_messages), "server");
    return send(res, 200, { ok: true, ...(MAIL_URL ? {} : { devCode: code }) });
  }
  if (route === "POST /api/reset") {
    const { email = "", code = "", password = "" } = await readJson(req);
    const users = json("kii_users", []), u = users.find(x => lc(x.email) === lc(email));
    const bad = () => send(res, 400, { error: "Invalid or expired reset code. Please request a new one." });
    if (!u || !u.resetHash || !u.resetExp || u.resetExp < Date.now()) return bad();
    if (sha(u.passSalt + ":" + String(code).trim()) !== u.resetHash) return bad();
    if (String(password).length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      return send(res, 400, { error: "Password must be at least 8 characters and include letters and numbers." });
    Object.assign(u, makePassword(password)); delete u.password; delete u.resetHash; delete u.resetExp;
    store("kii_users", users, "server");
    q.sessDelSubject.run(lc(u.email), "");
    return send(res, 200, { ok: true });
  }
  /* self-service password change for a signed-in applicant — the hash fields
     never leave the server, so verification must happen here. Works for staff
     too when the staff cookie is present. */
  if (route === "POST /api/password") {
    if (!ctx.applicant && !ctx.staff) return send(res, 401, { error: "Please sign in." });
    const { current = "", password = "" } = await readJson(req);
    const isStaff = !ctx.applicant && !!ctx.staff;
    const key = isStaff ? "kii_staff" : "kii_users";
    const list = json(key, []);
    const rec = isStaff ? list.find(x => x.id === ctx.staff.id) : list.find(x => lc(x.email) === ctx.applicant); // ctx.applicant is the lower-cased email
    if (!rec || !checkPassword(rec, current)) return send(res, 403, { error: "Current password is incorrect." });
    if (String(password).length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      return send(res, 400, { error: "Password must be at least 8 characters and include letters and numbers." });
    if (password === current) return send(res, 400, { error: "Please choose a password different from the current one." });
    Object.assign(rec, makePassword(password)); delete rec.password; delete rec.mustChangePassword;
    store(key, list, "server");
    const subject = isStaff ? rec.id : lc(rec.email);
    q.sessDelSubject.run(subject, isStaff ? (ctx.tokens.staff || "") : (ctx.tokens.applicant || ""));
    return send(res, 200, { ok: true });
  }
  /* ---------- public careers: open vacancies and applications (no account needed) ---------- */
  if (route === "GET /api/jobs") {
    const jobs = json("kii_hr_jobs", []).filter(jobOpen).map(j => {
      const o = Object.fromEntries(PUBLIC_JOB.filter(f => f in j).map(f => [f, j[f]]));
      if (!j.showSalary) { delete o.salaryMin; delete o.salaryMax; }
      return o;
    });
    return send(res, 200, { ok: true, jobs }, CORS_PUBLIC);
  }
  if (route === "POST /api/apply") {
    const sendP = (st, body) => send(res, st, body, CORS_PUBLIC);
    /* 10 applications per hour per network; a filled hidden "website" field marks a bot */
    const ipId = "apply:" + (req.socket.remoteAddress || "?"), rl = q.lockGet.get(ipId) || { n: 0, until: 0 };
    if (rl.until <= Date.now()) { rl.n = 0; rl.until = Date.now() + 3600000; }
    if (++rl.n > 10) { q.lockPut.run(ipId, rl.n, rl.until); return sendP(429, { error: "Too many applications from this network. Please try again later." }); }
    q.lockPut.run(ipId, rl.n, rl.until);
    const b = await readJson(req);
    if (b.website) return sendP(200, { ok: true, ref: "KII-" + crypto.randomBytes(3).toString("hex").toUpperCase() });
    const job = json("kii_hr_jobs", []).find(j => j.id === b.jobId);
    if (!jobOpen(job)) return sendP(400, { error: "This vacancy is no longer accepting applications." });
    const str = (v, n = 300) => String(v ?? "").trim().slice(0, n);
    const email = lc(str(b.email, 200)), name = str(b.name, 120);
    if (!name || !EMAIL_RE.test(email)) return sendP(400, { error: "Please enter your full name and a valid email address." });
    if (!b.consent) return sendP(400, { error: "Please accept the privacy notice." });
    const cands = json("kii_hr_candidates", []);
    if (cands.some(c => c.jobId === job.id && lc(c.email) === email)) return sendP(409, { error: "You have already applied for this position. We will be in touch." });
    /* validate every file before writing any: allowed extension, real document signature, 5 MB cap */
    const files = (Array.isArray(b.files) ? b.files : []).slice(0, 2), MAX = 5 * 1024 * 1024, bufs = [];
    if (!files.some(f => f && f.kind === "cv")) return sendP(400, { error: "Please attach your CV." });
    for (const f of files) {
      const buf = Buffer.from(String(f?.data || ""), "base64");
      if (!f || !["cv", "cover"].includes(f.kind) || !/\.(pdf|docx?|rtf|odt)$/i.test(String(f.name || "")) || !docSignature(buf))
        return sendP(400, { error: "The CV and cover letter must be PDF or Word documents." });
      if (buf.length > MAX) return sendP(400, { error: "Each file must be under 5 MB." });
      bufs.push(buf);
    }
    const id = "cand_" + crypto.randomBytes(5).toString("hex");
    const saved = files.map((f, i) => {
      const fname = String(f.name).replace(/[^\w.\- ]+/g, "_").slice(0, 120), fid = `hr/cand/${id}/${f.kind}-${fname}`, disk = diskName(fid);
      fs.writeFileSync(path.join(FILES, disk), bufs[i]);
      q.filePut.run(fid, "hr", fname, str(f.type, 120) || "application/octet-stream", bufs[i].length, disk, now());
      return { kind: f.kind, fileId: fid, name: fname, size: bufs[i].length };
    });
    const ref = "KII-" + new Date().getFullYear() + "-" + id.slice(5, 10).toUpperCase();
    const cand = { id, ref, jobId: job.id, jobTitle: job.title, name, email, phone: str(b.phone, 40), location: str(b.location, 120),
      linkedin: str(b.linkedin, 300), portfolio: str(b.portfolio, 300), experience: str(b.experience, 20),
      expectedSalary: str(b.expectedSalary, 60), noticePeriod: str(b.noticePeriod, 60), coverLetter: str(b.coverLetter, 6000),
      answers: (Array.isArray(b.answers) ? b.answers : []).slice(0, 5).map(a => str(a, 2000)), source: str(b.source, 60) || "Careers page",
      files: saved, stage: "Applied", appliedAt: now(), consentAt: now(), history: [{ stage: "Applied", at: now(), by: "Candidate" }] };
    store("kii_hr_candidates", [cand, ...cands], "candidate:" + email);
    const notifs = json("kii_ams_notifs", []);
    for (const s of json("kii_staff", []).filter(s => s.active && (hrRecruits(s) || s.id === job.hiringManagerId)))
      notifs.unshift({ id: "n_" + crypto.randomBytes(4).toString("hex"), staffId: s.id, text: `New application: ${name} for "${job.title}"`,
        link: "admin.html?v=hr&tab=candidate&id=" + id, date: now(), read: false });
    store("kii_ams_notifs", notifs.slice(0, CAPS.kii_ams_notifs), "server");
    sendMail(email, `We received your application — ${job.title}`, `Dear ${name},\n\nThank you for applying for the ${job.title} position at the Kurdistan Innovation Institute. Your reference number is ${ref}.\n\nOur team reviews every application carefully. If your profile matches the role, we will contact you about the next steps.\n\nKind regards,\nKII People & Culture`);
    return sendP(200, { ok: true, ref });
  }
  if (route === "POST /api/code") {
    if (!ctx.applicant && !ctx.staff) return send(res, 401, { error: "Please sign in." });
    const { area } = await readJson(req);
    return send(res, 200, { ok: true, code: nextCode(area) });
  }
  if (route === "POST /api/import") {
    if (!isLocal(req) || q.count.get().n !== 0) return send(res, 403, { error: "Import is only allowed into an empty server from this computer." });
    const { data = {} } = await readJson(req);
    let n = 0;
    for (const [key, value] of Object.entries(data)) {
      if (!key.startsWith("kii_") || CLIENT_ONLY.has(key) || SERVER_ONLY.has(key) || typeof value !== "string") continue;
      if (key === "kii_staff") { // keep the server's admin, add the browser's other staff
        const cur = json("kii_staff", []), incoming = (() => { try { return JSON.parse(value); } catch { return []; } })();
        for (const s of incoming) { const i = cur.findIndex(x => lc(x.email) === lc(s.email)); if (i >= 0) cur[i] = s; else cur.push(s); }
        store(key, cur, "import"); n++; continue;
      }
      store(key, value, "import"); n++;
    }
    console.log(`  Imported ${n} records from a browser on this computer.`);
    return send(res, 200, { ok: true, imported: n });
  }
  if (url.pathname === "/api/files") {
    const id = url.searchParams.get("id") || "";
    if (!id || id.length > 500) return send(res, 400, { error: "Missing file id." });
    const rec = q.fileGet.get(id);
    if (id.startsWith("hr/") && req.method !== "GET" && !(ctx.staff && hrCanUpload(ctx.staff, id))) return send(res, 403, { error: "Not allowed." });
    if (req.method === "GET") {
      if (!rec || !canReadFile(ctx, rec)) return send(res, 404, { error: "File not found." });
      const file = path.join(FILES, rec.disk);
      if (!fs.existsSync(file)) return send(res, 404, { error: "File not found." });
      res.writeHead(200, { "Content-Type": rec.type || "application/octet-stream", "Content-Length": fs.statSync(file).size,
        "X-File-Name": encodeURIComponent(rec.name || "file"), "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "sandbox; default-src 'none'; style-src 'unsafe-inline'",
        "Content-Disposition": "inline; filename*=UTF-8''" + encodeURIComponent(rec.name || "file") });
      return fs.createReadStream(file).pipe(res);
    }
    if (req.method === "PUT") {
      const importing = !ctx.staff && !ctx.applicant && isLocal(req) && !rec && referencedBy(Object.fromEntries(q.all.all().map(r => [r.key, r.value])), id);
      if (!ctx.staff && !ctx.applicant && !importing) return send(res, 401, { error: "Please sign in." });
      if (rec && !ctx.staff && rec.owner !== ctx.applicant) return send(res, 403, { error: "Not allowed." });
      if (ctx.staff?.mustChangePassword) return send(res, 403, { error: "Please change your temporary password first." });
      /* stream straight to disk — large uploads never sit in memory */
      const MAX_FILE = 250 * 1024 * 1024, disk = diskName(id), dest = path.join(FILES, disk);
      const size = await new Promise(resolve => {
        const ws = fs.createWriteStream(dest); let n = 0, done = false;
        const finish = v => { if (!done) { done = true; resolve(v); } };
        req.on("data", c => { n += c.length; if (n > MAX_FILE) { req.unpipe(ws); ws.destroy(); req.resume(); finish(-1); } });
        req.on("error", () => { ws.destroy(); finish(-1); });
        ws.on("error", () => finish(-1));
        ws.on("finish", () => finish(n));
        req.pipe(ws);
      });
      if (size < 0) { fs.rmSync(dest, { force: true }); return send(res, 413, { error: "File too large." }); }
      const owner = ctx.applicant || (ctx.staff ? "staff:" + ctx.staff.id : (id.includes("@") ? lc(id.split("/")[0]) : "import"));
      let fName = "file"; try { fName = decodeURIComponent(String(req.headers["x-file-name"] || "file")).slice(0, 255); } catch { }
      q.filePut.run(id, owner, fName,
        String(req.headers["content-type"] || "application/octet-stream").slice(0, 120), size, disk, now());
      return send(res, 200, { ok: true });
    }
    if (req.method === "DELETE") {
      if (!rec) return send(res, 200, { ok: true });
      if (!ctx.staff && rec.owner !== ctx.applicant) return send(res, 403, { error: "Not allowed." });
      q.fileDel.run(id); fs.rmSync(path.join(FILES, rec.disk), { force: true });
      return send(res, 200, { ok: true });
    }
  }
  return send(res, 404, { error: "Unknown endpoint." });
}

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || BLOCKED.test(rel.replace(/\\/g, "/")) || !fs.existsSync(file) || !fs.statSync(file).isFile())
    return send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
  const ext = path.extname(file).toLowerCase();
  /* HTML pages carry the viewer's state inside <head> so the page never needs a blocking request at startup */
  if (ext === ".html") {
    const injected = JSON.stringify(statePayload(context(req), req)).replace(/</g, "\\u003c");
    const html = fs.readFileSync(file, "utf8")
      .replace(/<head([^>]*)>/i, `<head$1>\n<script>window.__KII_STATE__=${injected};</script>`);
    res.writeHead(200, { "Content-Type": MIME[".html"], "Content-Length": Buffer.byteLength(html), "Cache-Control": "no-cache" });
    return res.end(html);
  }
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Content-Length": fs.statSync(file).size,
    "Cache-Control": [".png", ".jpg", ".jpeg", ".svg", ".ico", ".woff2"].includes(ext) ? "public, max-age=3600" : "no-cache" });
  fs.createReadStream(file).pipe(res);
}

const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
  + "font-src 'self'; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";
const server = http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(), geolocation=(), payment=(), usb=()");
  res.setHeader("Content-Security-Policy", CSP);
  if (isHttps(req)) res.setHeader("Strict-Transport-Security", "max-age=31536000");
  try {
    const url = new URL(req.url, "http://local");
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed." });
    return serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e.status || 500, { error: e.status ? e.message : "Server error." });
  }
});
if (require.main === module) {
  autoBackup(DATA, console.log);
  setInterval(() => autoBackup(DATA, console.log), 3600000).unref(); // once a day while the server runs
  server.listen(PORT, HOST, () => {
    const lan = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === "IPv4" && !i.internal).map(i => i.address);
    console.log(`\n  KII server running. Data folder: ${DATA}`);
    console.log(`  On this computer:  http://localhost:${PORT}/index.html   (staff: http://localhost:${PORT}/admin-login.html)`);
    lan.forEach(ip => console.log(`  On your network:   http://${ip}:${PORT}/index.html`));
    console.log("  Press Ctrl+C to stop.\n");
  });
}
module.exports = { server, db };
