/* ===== People & Culture (HR) — employee self-service, leave, payroll, career paths =====
   Loaded before admin.js; runs at call time, so it uses admin.js helpers (staff, can, escA, nav, route, P …).
   Privacy is enforced by the server (see hrReadable/hrWrite in server.cjs): an employee's local copy only
   ever holds their own pay/leave detail, their direct reports' leave, and a directory card for everyone else. */

const HRK = { PEOPLE: "kii_hr_people", LEAVE: "kii_hr_leave", SLIPS: "kii_hr_payslips", JOBS: "kii_hr_jobs", CANDS: "kii_hr_candidates", SET: "kii_hr_settings" };

/* policy defaults — every value is editable by HR in HR › Policies */
const HR_DEFAULTS = {
  weekend: [5, 6], // Friday + Saturday (0 = Sunday)
  /* recurring fixed-date public holidays (MM-DD); lunar holidays (Eid, Islamic New Year, Mawlid)
     move every year — HR adds them as dated holidays once they are announced */
  holidays: [
    { md: "01-01", name: "New Year's Day" }, { md: "01-06", name: "Army Day" },
    { md: "03-21", name: "Newroz" }, { md: "03-22", name: "Newroz holiday" }, { md: "03-23", name: "Newroz holiday" },
    { md: "05-01", name: "Labour Day" }, { md: "07-14", name: "Republic Day" }, { md: "10-03", name: "National Day" },
    { md: "12-25", name: "Christmas Day" },
  ],
  leaveTypes: [
    { id: "annual", name: "Annual leave", days: 21, paid: true, carry: 5, accrue: true, notice: 3, color: "#16a34a" },
    { id: "sick", name: "Sick leave", days: 30, paid: true, docAfter: 2, color: "#dc2626" },
    { id: "emergency", name: "Emergency / casual leave", days: 3, paid: true, color: "#f59e0b" },
    { id: "maternity", name: "Maternity leave", days: 98, paid: true, color: "#db2777" },
    { id: "paternity", name: "Paternity leave", days: 3, paid: true, color: "#7c3aed" },
    { id: "marriage", name: "Marriage leave", days: 5, paid: true, color: "#0891b2" },
    { id: "bereavement", name: "Bereavement leave", days: 3, paid: true, color: "#475569" },
    { id: "study", name: "Study / exam leave", days: 5, paid: true, color: "#2563eb" },
    { id: "hajj", name: "Hajj / pilgrimage leave", days: 15, paid: true, color: "#0d9488" },
    { id: "remote", name: "Remote work day", days: 24, paid: true, notLeave: true, color: "#64748b" },
    { id: "unpaid", name: "Unpaid leave", days: 30, paid: false, color: "#94a3b8" },
  ],
  probationMonths: 3,
  payroll: { ssEmployee: 5, ssEmployer: 12, taxRate: 0, workDaysMonth: 22, overtimeRate: 1.5 },
  departments: ["Executive Office", "Programs & Innovation", "Technical", "Business Development", "Finance",
    "Procurement", "People & Culture", "Communications", "IT & Operations"],
  contractTypes: ["Permanent", "Fixed-term", "Part-time", "Consultant", "Intern"],
  ladder: [
    { id: "pro", name: "Professional track", levels: [
      { code: "P1", title: "Associate", expect: "Learns the role and delivers well-defined tasks with guidance." },
      { code: "P2", title: "Specialist", expect: "Owns work end-to-end and solves routine problems independently." },
      { code: "P3", title: "Senior Specialist", expect: "Solves complex problems, mentors others and improves how the team works." },
      { code: "P4", title: "Lead Expert", expect: "Recognised expert who sets standards across teams and leads major initiatives." },
      { code: "P5", title: "Principal", expect: "Shapes organisational strategy in their field and represents KII externally." }] },
    { id: "mgr", name: "Management track", levels: [
      { code: "M1", title: "Team Lead", expect: "Leads a small team's day-to-day work while still contributing hands-on." },
      { code: "M2", title: "Manager", expect: "Builds and develops a team; owns its plan, budget and results." },
      { code: "M3", title: "Senior Manager", expect: "Leads several teams or a function and develops other managers." },
      { code: "M4", title: "Director", expect: "Owns a department's strategy and outcomes as part of the leadership team." },
      { code: "M5", title: "Executive", expect: "Sets organisation-wide direction, culture and partnerships." }] },
  ],
};

/* ---------- storage ---------- */
const hrGet = k => { try { return JSON.parse(localStorage.getItem(k)) || (k === HRK.SET ? {} : []); } catch { return k === HRK.SET ? {} : []; } };
const hrSave = (k, v) => localStorage.setItem(k, JSON.stringify(v));
function hrUpsert(k, item) {
  const l = hrGet(k), i = l.findIndex(x => x.id === item.id);
  if (i >= 0) l[i] = item; else l.unshift(item);
  hrSave(k, l);
  return item;
}
function hrSettings() {
  const s = hrGet(HRK.SET);
  return { ...HR_DEFAULTS, ...s, payroll: { ...HR_DEFAULTS.payroll, ...(s.payroll || {}) } };
}

/* ---------- small helpers ---------- */
const hrIso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hrDate = iso => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const hrToday = () => hrIso(new Date());
const hrYear = () => new Date().getFullYear();
const hrR2 = n => Math.round((+n || 0) * 100) / 100;
const hrMoney = (n, cur = "USD") => `${(+n || 0).toLocaleString(undefined, { minimumFractionDigits: cur === "IQD" ? 0 : 2, maximumFractionDigits: cur === "IQD" ? 0 : 2 })} ${cur}`;
const hrDays = n => `${+n % 1 ? (+n).toFixed(1) : +n} day${+n === 1 ? "" : "s"}`;
const hrMonthName = ym => hrDate(ym + "-01").toLocaleDateString(undefined, { month: "long", year: "numeric" });
const HR_CHIP = { Pending: "chip-pending", Approved: "chip-approved", Rejected: "chip-rejected", Cancelled: "chip-inactive",
  Draft: "chip-open", Verified: "chip-pending", Issued: "chip-done", Paid: "chip-done",
  Open: "chip-active", Closed: "chip-inactive", Active: "chip-active",
  Probation: "chip-pending", "On notice": "chip-overdue", Left: "chip-inactive" };
const hrChip = s => `<span class="chip ${HR_CHIP[s] || "chip-stage"}">${escA(s || "—")}</span>`;
const hrLines = txt => String(txt || "").split("\n").map(x => x.trim()).filter(Boolean);
/* "Housing: 300" lines <-> [{name, amount}] */
const hrParseAmounts = txt => hrLines(txt).map(l => { const m = /^(.*?)[:=]\s*([\d.,]+)\s*$/.exec(l); return m ? { name: m[1].trim(), amount: +m[2].replace(/,/g, "") } : null; }).filter(Boolean);
const hrAmountsText = list => (list || []).map(a => `${a.name}: ${a.amount}`).join("\n");
const hrTabs = (base, list, active) => `<div class="ams-tabs">${list.map(([id, lbl]) =>
  `<a href="${base}&tab=${id}" class="${active === id ? "active" : ""}">${lbl}</a>`).join("")}</div>`;
const hrIsHR = () => can("manage_hr");
const hrSeesPay = () => can("manage_payroll");
const hrRecruits = () => can("manage_recruitment") || can("manage_hr");
const hrAnyPerm = () => hrIsHR() || can("manage_payroll") || can("manage_recruitment");

/* ---------- people ---------- */
const hrPerson = id => hrGet(HRK.PEOPLE).find(p => p.id === id) || null;
/* every active staff account is an employee; HR can add employees without a system login too */
function hrEmployees() {
  const people = hrGet(HRK.PEOPLE), st = amsGetStaff();
  const out = st.filter(s => s.active !== false).map(s => {
    const p = people.find(x => x.id === s.id);
    return { ...(p || {}), id: s.id, name: s.name, email: s.email, linked: true, _hasProfile: !!p };
  });
  people.filter(p => !st.some(s => s.id === p.id)).forEach(p => out.push({ ...p, linked: false, _hasProfile: true }));
  return out.sort((a, b) => String(a.name).localeCompare(String(b.name)));
}
const hrEmp = id => hrEmployees().find(e => e.id === id) || null;
const hrName = id => hrEmp(id)?.name || amsGetStaff().find(s => s.id === id)?.name || "—";
function hrSavePerson(p) {
  const clean = Object.fromEntries(Object.entries(p).filter(([k]) => !k.startsWith("_")));
  clean.updatedAt = new Date().toISOString();
  return hrUpsert(HRK.PEOPLE, clean);
}
const hrReports = id => hrEmployees().filter(e => e.managerId === id);
const hrStatus = e => {
  if (e.status === "Left" || e.status === "On notice") return e.status;
  const pe = hrProbationEnd(e);
  return pe && pe >= hrToday() ? "Probation" : e.status || "Active";
};
function hrProbationEnd(e) {
  if (e.probationEnd) return e.probationEnd;
  if (!e.hireDate) return "";
  const d = hrDate(e.hireDate); d.setMonth(d.getMonth() + (+hrSettings().probationMonths || 0));
  return hrIso(d);
}
const hrTenure = hire => {
  if (!hire) return "—";
  const m = Math.max(0, Math.floor((Date.now() - hrDate(hire)) / (30.44 * 86400000)));
  return m < 12 ? `${m} mo` : `${Math.floor(m / 12)} yr${m >= 24 ? "s" : ""}${m % 12 ? ` ${m % 12} mo` : ""}`;
};

/* ---------- calendar maths ---------- */
function hrHoliday(iso) {
  const h = hrSettings().holidays || [];
  return h.find(x => x.date === iso || (x.md && x.md === iso.slice(5))) || null;
}
const hrIsWeekend = iso => (hrSettings().weekend || []).includes(hrDate(iso).getDay());
const hrIsWorkday = iso => !hrIsWeekend(iso) && !hrHoliday(iso);
/* working days in [from, to], optionally clipped to one calendar year; a half day counts 0.5 */
function hrWorkdays(from, to, half, year) {
  if (!from || !to || to < from) return 0;
  let a = from, b = to;
  if (year) { a = a < `${year}-01-01` ? `${year}-01-01` : a; b = b > `${year}-12-31` ? `${year}-12-31` : b; if (b < a) return 0; }
  if (half && a === b) return hrIsWorkday(a) ? 0.5 : 0;
  let n = 0;
  for (let d = hrDate(a); hrIso(d) <= b; d.setDate(d.getDate() + 1)) if (hrIsWorkday(hrIso(d))) n++;
  return n;
}
const hrOverlap = (a1, a2, b1, b2) => a1 <= b2 && b1 <= a2;

/* ---------- leave balances ---------- */
const hrLeaveType = id => hrSettings().leaveTypes.find(t => t.id === id) || { id, name: id === "private" ? "On leave" : id, color: "#64748b" };
const hrLeaveOf = empId => hrGet(HRK.LEAVE).filter(r => r.staffId === empId);
/* carry-over starts in the first year leave was recorded in this system, so nobody is
   credited with "unused" leave for years before KII started tracking it */
const hrFirstYear = () => Math.min(hrYear(), ...hrGet(HRK.LEAVE).map(r => +String(r.from).slice(0, 4)).filter(Boolean));
function hrBalance(empId, typeId, year = hrYear(), noCarry = false) {
  const t = hrSettings().leaveTypes.find(x => x.id === typeId);
  if (!t) return null;
  const p = hrPerson(empId) || {};
  const hireY = p.hireDate ? +p.hireDate.slice(0, 4) : 0;
  let ent = t.days == null || t.days === "" ? Infinity : +t.days;
  if (t.accrue && hireY === year) ent = Math.round(ent * (13 - +p.hireDate.slice(5, 7)) / 12 * 2) / 2; // pro-rata from the hire month
  if (t.accrue && hireY > year) ent = 0;
  let carry = 0;
  if (t.carry && !noCarry && year - 1 >= hrFirstYear() && (!hireY || hireY < year)) {
    const prev = hrBalance(empId, typeId, year - 1, true);
    carry = Math.min(+t.carry, Math.max(0, prev.remaining === Infinity ? 0 : prev.remaining));
  }
  const adj = +(p.leaveAdj?.[year]?.[typeId]?.days || 0);
  const reqs = hrLeaveOf(empId).filter(r => r.type === typeId);
  const sumYear = st => reqs.filter(r => r.status === st).reduce((s, r) => s + hrWorkdays(r.from, r.to, r.half, year), 0);
  const used = sumYear("Approved"), pending = sumYear("Pending"), total = ent + carry + adj;
  return { type: t, entitlement: ent, carry, adj, total, used, pending, remaining: total - used, available: total - used - pending };
}
const hrBalances = (empId, year) => hrSettings().leaveTypes.map(t => hrBalance(empId, t.id, year));
const hrFmtBal = n => n === Infinity ? "No limit" : hrDays(n);
/* who decides a request: the employee's line manager, otherwise HR — never the requester */
function hrApprovers(empId) {
  const mgr = hrPerson(empId)?.managerId;
  const list = mgr && mgr !== empId ? amsGetStaff().filter(s => s.id === mgr && s.active !== false) : [];
  return list.length ? list : amsGetStaff().filter(s => s.active !== false && s.id !== empId && amsCan(s, "manage_hr"));
}
const hrCanDecide = r => r.staffId !== staff.id && (hrIsHR() || hrPerson(r.staffId)?.managerId === staff.id);
const hrOnLeave = (empId, iso = hrToday()) => hrGet(HRK.LEAVE).find(r => r.staffId === empId && r.status === "Approved"
  && r.from <= iso && r.to >= iso && hrLeaveType(r.type).notLeave !== true) || null;

function hrDecideLeave(r, decision, note) {
  r.status = decision;
  r.decidedBy = staff.name; r.decidedById = staff.id; r.decidedAt = new Date().toISOString(); r.decisionNote = note || "";
  (r.history = r.history || []).push({ at: r.decidedAt, by: staff.name, action: decision, note: note || "" });
  hrUpsert(HRK.LEAVE, r);
  amsNotify(r.staffId, `Your ${hrLeaveType(r.type).name.toLowerCase()} request (${amsFmtDate(r.from)} – ${amsFmtDate(r.to)}) was ${decision.toLowerCase()}${note ? ": " + note : ""}`, "admin.html?v=myhr&tab=leave");
  amsAudit(staff.name, "Leave " + decision.toLowerCase(), `${r.name}: ${hrLeaveType(r.type).name}, ${r.from} → ${r.to} (${r.days} d)`);
}

/* ---------- payroll maths ---------- */
function hrUnpaidDays(empId, period) {
  const [y, m] = period.split("-").map(Number), first = `${period}-01`, last = hrIso(new Date(y, m, 0));
  return hrLeaveOf(empId).filter(r => r.status === "Approved" && hrLeaveType(r.type).paid === false && hrOverlap(r.from, r.to, first, last))
    .reduce((s, r) => s + hrWorkdays(r.from < first ? first : r.from, r.to > last ? last : r.to, r.half), 0);
}
function hrCalcSlip(e, period, extra = {}) {
  const set = hrSettings().payroll, pay = e.pay || {}, cur = pay.currency || "USD";
  const rnd = n => cur === "IQD" ? Math.round(n) : hrR2(n);
  const base = +pay.base || 0;
  const allowances = (pay.allowances || []).filter(a => +a.amount).map(a => ({ name: a.name, amount: +a.amount }));
  const overtimeHours = +extra.overtimeHours || 0, bonus = +extra.bonus || 0, otherDed = +extra.otherDeduction || 0;
  const overtime = rnd(overtimeHours * base / ((+set.workDaysMonth || 22) * 8) * (+set.overtimeRate || 1.5));
  const unpaidDays = hrUnpaidDays(e.id, period);
  const unpaid = rnd(base / (+set.workDaysMonth || 22) * unpaidDays);
  const gross = rnd(base + allowances.reduce((s, a) => s + a.amount, 0) + overtime + bonus);
  const ss = rnd(base * (+set.ssEmployee || 0) / 100);
  const tax = rnd(Math.max(0, gross - unpaid - ss) * (+set.taxRate || 0) / 100);
  const deductions = [
    ss ? { name: `Social security (${set.ssEmployee}%)`, amount: ss } : null,
    unpaid ? { name: `Unpaid leave (${unpaidDays} d)`, amount: unpaid } : null,
    tax ? { name: `Income tax (${set.taxRate}%)`, amount: tax } : null,
    ...(pay.deductions || []).filter(d => +d.amount).map(d => ({ name: d.name, amount: +d.amount })),
    otherDed ? { name: extra.otherLabel || "Other deduction", amount: otherDed } : null,
  ].filter(Boolean);
  const totalDeductions = rnd(deductions.reduce((s, d) => s + d.amount, 0));
  const employerSS = rnd(base * (+set.ssEmployer || 0) / 100);
  return { id: `ps_${e.id}_${period}`, staffId: e.id, name: e.name, employeeNo: e.employeeNo || "", department: e.department || "",
    jobTitle: e.jobTitle || "", period, currency: cur, base, allowances, overtimeHours, overtime, bonus, unpaidDays,
    otherDeduction: otherDed, otherLabel: extra.otherLabel || "", gross, deductions, totalDeductions, net: rnd(gross - totalDeductions),
    employerSS, employerCost: rnd(gross + employerSS),
    bank: e.bank?.account ? `${e.bank.name || ""} ····${String(e.bank.account).slice(-4)}` : "", status: "Draft" };
}

/* ---------- printable payslip on KII letterhead ---------- */
function hrPrintSlip(s) {
  const w = window.open("", "_blank");
  if (!w) return alert("Please allow pop-ups to print the payslip.");
  const row = (l, v, cls = "") => `<tr class="${cls}"><td>${escA(l)}</td><td class="n">${hrMoney(v, s.currency)}</td></tr>`;
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Payslip ${escA(s.period)} — ${escA(s.name)}</title><style>
    body{font:13px/1.55 'Segoe UI',Arial,sans-serif;color:#14202b;margin:0;padding:36px 44px}
    .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #166e4a;padding-bottom:12px}
    .hd img{height:52px}.hd .rt{text-align:right;font-size:12px;color:#64748b}
    h1{font-size:1.25rem;color:#0a2c1e;margin:20px 0 4px}.sub{color:#64748b;margin-bottom:18px}
    .meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 20px;background:#f6faf8;border:1px solid #d7e7de;border-radius:10px;padding:14px 18px;margin-bottom:18px}
    .meta div span{display:block;font-size:.7rem;text-transform:uppercase;letter-spacing:.4px;color:#64748b}
    .cols{display:grid;grid-template-columns:1fr 1fr;gap:22px}
    table{width:100%;border-collapse:collapse}td{padding:7px 4px;border-bottom:1px solid #eef2f6}td.n{text-align:right;font-variant-numeric:tabular-nums}
    th{text-align:left;font-size:.75rem;text-transform:uppercase;letter-spacing:.4px;color:#166e4a;border-bottom:2px solid #166e4a;padding:6px 4px}
    tr.t td{font-weight:700;border-top:2px solid #14202b}
    .net{margin-top:20px;display:flex;justify-content:space-between;align-items:center;background:#166e4a;color:#fff;border-radius:10px;padding:14px 20px;font-size:1.05rem}
    .net b{font-size:1.4rem}.emp{margin-top:14px;font-size:.8rem;color:#64748b}
    .foot{margin-top:36px;border-top:1px solid #e2e8f0;padding-top:10px;font-size:.72rem;color:#94a3b8;text-align:center}
    .printbtn{margin-top:22px;padding:9px 24px;background:#166e4a;color:#fff;border:0;border-radius:8px;cursor:pointer}
    @media print{body{padding:12mm}.printbtn{display:none}.net{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
  </style></head><body>
  <div class="hd"><img src="${location.origin}${location.pathname.replace(/[^/]*$/, "")}asset/kii_logocl.png" alt="KII"><div class="rt">Kurdistan Innovation Institute<br>People &amp; Culture — Confidential</div></div>
  <h1>Payslip — ${escA(hrMonthName(s.period))}</h1><div class="sub">Reference ${escA(s.id)} · ${s.status === "Issued" ? "issued " + escA(amsFmtDate(s.issuedAt)) : "DRAFT — not yet issued"}</div>
  <div class="meta">
    <div><span>Employee</span><b>${escA(s.name)}</b></div><div><span>Employee no.</span>${escA(s.employeeNo || "—")}</div><div><span>Department</span>${escA(s.department || "—")}</div>
    <div><span>Position</span>${escA(s.jobTitle || "—")}</div><div><span>Pay period</span>${escA(hrMonthName(s.period))}</div><div><span>Paid to</span>${escA(s.bank || "—")}</div>
  </div>
  <div class="cols">
    <table><tr><th>Earnings</th><th></th></tr>${row("Basic salary", s.base)}${(s.allowances || []).map(a => row(a.name, a.amount)).join("")}
      ${s.overtime ? row(`Overtime (${s.overtimeHours} h)`, s.overtime) : ""}${s.bonus ? row("Bonus", s.bonus) : ""}${row("Gross pay", s.gross, "t")}</table>
    <table><tr><th>Deductions</th><th></th></tr>${(s.deductions || []).map(d => row(d.name, d.amount)).join("") || '<tr><td colspan="2" style="color:#94a3b8">None</td></tr>'}
      ${row("Total deductions", s.totalDeductions, "t")}</table>
  </div>
  <div class="net"><span>Net pay</span><b>${hrMoney(s.net, s.currency)}</b></div>
  <div class="emp">Employer contributions (not deducted from your pay): social security ${hrMoney(s.employerSS, s.currency)}.</div>
  <button class="printbtn" onclick="window.print()">Print / Save as PDF</button>
  <div class="foot">This payslip is confidential. Questions? Contact People &amp; Culture. Generated ${escA(amsFmtDateTime(new Date().toISOString()))}</div>
  </body></html>`);
  w.document.close();
}

/* ---------- month calendar (leave, holidays, weekends) ---------- */
function hrCalendar(ym, events, base) {
  const [y, m] = ym.split("-").map(Number), first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
  const start = (first.getDay() + 6) % 7; // Monday first
  const prev = hrIso(new Date(y, m - 2, 1)).slice(0, 7), next = hrIso(new Date(y, m, 1)).slice(0, 7), today = hrToday();
  let cells = "";
  for (let i = 0; i < start; i++) cells += '<div class="cal-cell cal-empty"></div>';
  for (let d = 1; d <= days; d++) {
    const iso = `${ym}-${String(d).padStart(2, "0")}`, hol = hrHoliday(iso), wk = hrIsWeekend(iso);
    const evs = events.filter(e => e.from <= iso && e.to >= iso && (!e.workdaysOnly || hrIsWorkday(iso)));
    cells += `<div class="cal-cell ${iso === today ? "cal-today" : ""} ${wk ? "hr-weekend" : ""} ${hol ? "hr-holiday" : ""}" title="${escA(hol ? hol.name : "")}">
      <div class="cal-num">${d}</div>${hol ? `<div class="hr-hol">${escA(hol.name)}</div>` : ""}
      ${evs.slice(0, 3).map(e => `<div class="cal-ev" style="background:${e.color}22;border-left:3px solid ${e.color};color:#1f2937" title="${escA(e.title)}">${escA(e.label)}</div>`).join("")}
      ${evs.length > 3 ? `<div class="cal-more">+${evs.length - 3} more</div>` : ""}</div>`;
  }
  return `<div class="cal-head"><button class="abtn ghost sm" data-go="${base}&mo=${prev}">‹ Prev</button>
      <h3 style="margin:0">${escA(hrMonthName(ym))}</h3><button class="abtn ghost sm" data-go="${base}&mo=${next}">Next ›</button></div>
    <div class="cal-grid cal-days">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<div>${d}</div>`).join("")}</div>
    <div class="cal-grid">${cells}</div>
    <div class="hr-legend"><span><i class="hr-weekend"></i>Weekend</span><span><i class="hr-holiday"></i>Public holiday</span>
      ${[...new Map(events.map(e => [e.legend || e.label, e.color])).entries()].slice(0, 8).map(([l, c]) => `<span><i style="background:${c}"></i>${escA(l)}</span>`).join("")}</div>`;
}
const hrLeaveEvents = (list, withName) => list.filter(r => ["Approved", "Pending"].includes(r.status)).map(r => {
  const t = hrLeaveType(r.type);
  return { from: r.from, to: r.to, workdaysOnly: true, color: r.status === "Pending" ? "#b45309" : t.color,
    label: (withName ? (r.name || hrName(r.staffId)).split(" ")[0] + " · " : "") + (r.status === "Pending" ? "Pending" : t.name.replace(/ leave$/i, "")),
    legend: r.status === "Pending" ? "Pending request" : t.name, title: `${r.name || ""} ${t.name} (${r.status})` };
});

/* ======================================================================
   MY HR — employee self-service
   ====================================================================== */
function viewMyHR(el) {
  const t = P.get("tab") || "overview";
  const me = hrEmp(staff.id) || { id: staff.id, name: staff.name };
  const reports = hrReports(staff.id);
  const tabs = [["overview", "Overview"], ["leave", "Time off"], ["calendar", "Calendar"], ["pay", "Pay & payslips"], ["career", "Career path"]];
  if (reports.length) tabs.push(["team", `My team (${reports.length})`]);
  const hiring = hrMyHiring();
  if (hiring.length) tabs.push(["hiring", `Hiring (${hiring.length})`]);
  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">My HR</div>
      <div class="page-sub">Your time off, calendar, pay and career — in one place</div></div>
      <button class="abtn sm" data-go="?v=myhr&tab=leave&new=1">${IC.plus} Request time off</button></div>
    ${hrTabs("?v=myhr", tabs, t)}<div id="hrBody"></div>`;
  const body = $ams("#hrBody", el);
  ({ overview: myOverview, leave: myLeave, calendar: myCalendar, pay: myPay, career: myCareer, team: myTeam, hiring: myHiring }[t] || myOverview)(body, me);
}

function myOverview(body, me) {
  const year = hrYear(), bal = hrBalances(me.id, year).filter(b => b && !b.type.notLeave);
  const annual = bal.find(b => b.type.id === "annual"), sick = bal.find(b => b.type.id === "sick");
  const mine = hrLeaveOf(me.id).sort((a, b) => a.from.localeCompare(b.from));
  const upcoming = mine.filter(r => r.to >= hrToday() && ["Approved", "Pending"].includes(r.status)).slice(0, 4);
  const slip = hrGet(HRK.SLIPS).filter(s => s.staffId === me.id && s.status === "Issued").sort((a, b) => b.period.localeCompare(a.period))[0];
  const mgr = me.managerId ? hrName(me.managerId) : null;
  const lvl = hrLevel(me);
  const nextHol = (() => { for (let d = new Date(), i = 0; i < 400; i++, d.setDate(d.getDate() + 1)) { const h = hrHoliday(hrIso(d)); if (h) return { ...h, iso: hrIso(d) }; } return null; })();
  body.innerHTML = `
    ${me._hasProfile ? "" : `<div class="ams-card" style="border-left:4px solid #f59e0b"><b>Your HR profile is not set up yet.</b>
      <div class="sub2">You can already request time off using the standard policy. People &amp; Culture will add your job, pay and career details.</div></div>`}
    <div class="stat-grid cols5">
      ${statCard("#15803d", "#d1fae5", IC.cal, annual ? hrFmtBal(annual.available) : "—", "Annual leave available", annual ? `${hrFmtBal(annual.used)} used of ${hrFmtBal(annual.total)}` : "")}
      ${statCard("#dc2626", "#fee2e2", IC.alertc, sick ? hrFmtBal(sick.available) : "—", "Sick leave available", sick ? `${hrFmtBal(sick.used)} used` : "")}
      ${statCard("#b45309", "#fef3c7", IC.clock, mine.filter(r => r.status === "Pending").length, "Requests pending")}
      ${statCard("#2563eb", "#dbeafe", IC.money, slip ? hrMoney(slip.net, slip.currency) : "—", "Last net pay", slip ? hrMonthName(slip.period) : "No payslip yet")}
      ${statCard("#7c3aed", "#ede9fe", IC.stage, lvl ? lvl.code : "—", "Career level", lvl ? lvl.title : "Not set")}
    </div>
    <div class="grid-2col">
      <div class="ams-card"><h3>Upcoming time off</h3>
        ${upcoming.length ? `<table class="tbl"><tbody>${upcoming.map(r => `<tr><td><span class="hr-dot" style="background:${hrLeaveType(r.type).color}"></span><b>${escA(hrLeaveType(r.type).name)}</b></td>
          <td>${amsFmtDate(r.from)}${r.to !== r.from ? " – " + amsFmtDate(r.to) : ""}</td><td>${hrDays(r.days)}</td><td>${hrChip(r.status)}</td></tr>`).join("")}</tbody></table>`
          : '<div class="empty-state">Nothing booked. Rest matters — plan your next break.</div>'}
        ${nextHol ? `<div class="sub2" style="margin-top:10px">Next public holiday: <b>${escA(nextHol.name)}</b> — ${amsFmtDate(nextHol.iso)}</div>` : ""}
      </div>
      <div class="ams-card"><h3>About me</h3>
        <table class="tbl"><tbody>
          <tr><td>Position</td><td><b>${escA(me.jobTitle || staff.title || "—")}</b></td></tr>
          <tr><td>Department</td><td>${escA(me.department || "—")}</td></tr>
          <tr><td>Line manager</td><td>${escA(mgr || "—")}</td></tr>
          <tr><td>Employee no.</td><td>${escA(me.employeeNo || "—")}</td></tr>
          <tr><td>Joined</td><td>${me.hireDate ? `${amsFmtDate(me.hireDate)} <span class="sub2">(${hrTenure(me.hireDate)})</span>` : "—"}</td></tr>
          <tr><td>Contract</td><td>${escA(me.contractType || "—")}${me.contractEnd ? ` <span class="sub2">until ${amsFmtDate(me.contractEnd)}</span>` : ""}</td></tr>
          <tr><td>Status</td><td>${hrChip(hrStatus(me))}${hrStatus(me) === "Probation" ? ` <span class="sub2">ends ${amsFmtDate(hrProbationEnd(me))}</span>` : ""}</td></tr>
        </tbody></table></div>
    </div>
    <div class="ams-card"><h3>Leave balances ${year}</h3>${hrBalanceTable(bal)}</div>`;
}

function hrBalanceTable(bal) {
  return `<table class="tbl"><thead><tr><th>Type</th><th>Entitlement</th><th>Carried over</th><th>Adjustment</th><th>Used</th><th>Pending</th><th>Available</th><th style="width:22%"></th></tr></thead><tbody>
    ${bal.map(b => { const pct = b.total === Infinity || !b.total ? 0 : Math.min(100, (b.used + b.pending) / b.total * 100);
      return `<tr><td><span class="hr-dot" style="background:${b.type.color}"></span><b>${escA(b.type.name)}</b>${b.type.paid === false ? ' <span class="sub2">unpaid</span>' : ""}</td>
      <td>${hrFmtBal(b.entitlement)}</td><td>${b.carry ? hrDays(b.carry) : "—"}</td><td>${b.adj ? (b.adj > 0 ? "+" : "") + hrDays(b.adj) : "—"}</td>
      <td>${hrDays(b.used)}</td><td>${b.pending ? hrDays(b.pending) : "—"}</td><td><b>${hrFmtBal(b.available)}</b></td>
      <td><div class="pbar"><i style="width:${pct}%;background:${b.type.color}"></i></div></td></tr>`; }).join("")}</tbody></table>`;
}

function myLeave(body, me) {
  const set = hrSettings(), types = set.leaveTypes, year = hrYear();
  const mine = hrLeaveOf(me.id).sort((a, b) => b.from.localeCompare(a.from));
  body.innerHTML = `
    <div class="ams-card"><div class="page-head-row"><h3 style="margin:0">Request time off</h3></div>
      <form id="lvForm" class="inline-form" style="margin-top:10px">
        <div class="grid-2">
          <div><label>Type *</label><select name="type">${types.map(t => `<option value="${t.id}">${escA(t.name)}</option>`).join("")}</select></div>
          <div><label>Handover to (colleague covering)</label><select name="cover"><option value="">—</option>${amsGetStaff().filter(s => s.id !== me.id && s.active !== false).map(s => `<option value="${escA(s.id)}">${escA(s.name)}</option>`).join("")}</select></div>
          <div><label>From *</label><input type="date" name="from" required value="${hrToday()}"></div>
          <div><label>To *</label><input type="date" name="to" required value="${hrToday()}"></div>
          <div><label class="inline-check" style="margin-top:26px"><input type="checkbox" name="half"> Half day (single day only)</label></div>
          <div><label>Contact while away (optional)</label><input name="contact" maxlength="120" placeholder="Phone or email for urgent matters"></div>
          <div style="grid-column:1/-1"><label>Reason / notes</label><textarea name="reason" rows="2" maxlength="1000" placeholder="Optional for annual leave. For sick leave, a short note is enough — medical details stay with HR."></textarea></div>
          <div style="grid-column:1/-1"><label>Supporting document <span class="sub2" id="lvDocHint"></span></label><input type="file" name="doc" accept=".pdf,image/*,.doc,.docx"></div>
        </div>
        <div id="lvPreview" class="hr-preview"></div>
        <button class="abtn sm" style="margin-top:10px" id="lvSubmit">Submit request</button>
      </form>
      <div class="sub2">Requests go to ${escA(hrApprovers(me.id).map(s => s.name).join(", ") || "People & Culture")} for approval. Weekends and public holidays are not counted.</div>
    </div>
    <div class="ams-card"><h3>Balances ${year}</h3>${hrBalanceTable(hrBalances(me.id, year).filter(Boolean))}</div>
    <div class="ams-card"><h3>My requests</h3>
      <table class="tbl"><thead><tr><th>Type</th><th>Dates</th><th>Days</th><th>Status</th><th>Decision</th><th></th></tr></thead><tbody>
      ${mine.map(r => `<tr><td><span class="hr-dot" style="background:${hrLeaveType(r.type).color}"></span>${escA(hrLeaveType(r.type).name)}${r.half ? ' <span class="sub2">half day</span>' : ""}</td>
        <td>${amsFmtDate(r.from)}${r.to !== r.from ? " – " + amsFmtDate(r.to) : ""}</td><td>${hrDays(r.days)}</td><td>${hrChip(r.status)}</td>
        <td class="sub2">${r.decidedBy ? `${escA(r.decidedBy)} · ${amsFmtDate(r.decidedAt)}${r.decisionNote ? "<br>" + escA(r.decisionNote) : ""}` : "—"}</td>
        <td>${(r.status === "Pending" || (r.status === "Approved" && r.from > hrToday())) ? `<button class="abtn ghost sm" data-lvcancel="${escA(r.id)}">Cancel</button>` : ""}
          ${(r.attachments || []).map(f => `<a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎</a>`).join("")}</td></tr>`).join("")
        || '<tr><td colspan="6"><div class="empty-state">No requests yet.</div></td></tr>'}</tbody></table></div>`;
  const f = $ams("#lvForm", body);
  const preview = () => {
    const t = hrLeaveType(f.type.value), from = f.from.value, to = f.to.value || from, half = f.half.checked && from === to;
    if (to < from) { f.to.value = from; return preview(); }
    const days = hrWorkdays(from, to, half), b = hrBalance(me.id, t.id, +from.slice(0, 4));
    const clash = hrLeaveOf(me.id).find(r => ["Pending", "Approved"].includes(r.status) && hrOverlap(r.from, r.to, from, to));
    const short = b && b.available !== Infinity && days > b.available;
    const notice = t.notice && from > hrToday() ? Math.round((hrDate(from) - hrDate(hrToday())) / 86400000) : null;
    $ams("#lvDocHint", body).textContent = t.docAfter ? `(medical certificate required for more than ${t.docAfter} days)` : "";
    $ams("#lvPreview", body).innerHTML = `<b>${+days % 1 ? (+days).toFixed(1) : days}</b> working day${days === 1 ? "" : "s"} · available ${b ? hrFmtBal(b.available) : "—"}${b && b.available !== Infinity ? ` → after this request <b>${hrFmtBal(b.available - days)}</b>` : ""}
      ${clash ? `<div class="hr-warn">Overlaps your ${clash.status.toLowerCase()} request ${amsFmtDate(clash.from)} – ${amsFmtDate(clash.to)}.</div>` : ""}
      ${short ? `<div class="hr-warn">Not enough balance. Consider unpaid leave for the remaining days or speak with HR.</div>` : ""}
      ${!days ? '<div class="hr-warn">The selected dates are weekends or public holidays.</div>' : ""}
      ${notice !== null && notice < t.notice ? `<div class="hr-note">Policy asks for ${t.notice} days' notice for ${escA(t.name.toLowerCase())} — your manager may still approve.</div>` : ""}
      ${hrStatus(me) === "Probation" && t.id === "annual" ? '<div class="hr-note">You are in your probation period — annual leave is usually taken after probation.</div>' : ""}`;
    $ams("#lvSubmit", body).disabled = !days || !!clash || short;
  };
  ["type", "from", "to", "half"].forEach(n => f[n].addEventListener("change", preview));
  preview();
  if (P.get("new")) f.type.focus();
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const t = hrLeaveType(f.type.value), from = f.from.value, to = f.to.value, half = f.half.checked && from === to, days = hrWorkdays(from, to, half);
    const doc = f.doc.files[0];
    if (t.docAfter && days > t.docAfter && !doc) return alert(`Please attach a medical certificate for sick leave longer than ${t.docAfter} days.`);
    const btn = $ams("#lvSubmit", body); btn.disabled = true; btn.textContent = "Submitting…";
    const id = amsUid("lv"), attachments = [];
    if (doc) {
      const fid = `hr/emp/${me.id}/${id}_${doc.name}`;
      if (!(await KII.saveFile(fid, doc))) { btn.disabled = false; btn.textContent = "Submit request"; return alert("Could not upload the document. Please try again."); }
      attachments.push({ fileId: fid, name: doc.name });
    }
    const r = { id, staffId: me.id, name: me.name, type: t.id, from, to, half, days, reason: f.reason.value.trim(), cover: f.cover.value,
      coverName: f.cover.value ? hrName(f.cover.value) : "", contact: f.contact.value.trim(), attachments, status: "Pending",
      createdAt: new Date().toISOString(), history: [{ at: new Date().toISOString(), by: me.name, action: "Requested" }] };
    hrUpsert(HRK.LEAVE, r);
    hrApprovers(me.id).forEach(s => amsNotify(s.id, `${me.name} requested ${hrDays(days)} of ${t.name.toLowerCase()} (${amsFmtDate(from)} – ${amsFmtDate(to)})`,
      s.id === hrPerson(me.id)?.managerId ? "admin.html?v=myhr&tab=team" : "admin.html?v=hr&tab=leave"));
    if (r.cover) amsNotify(r.cover, `${me.name} named you to cover their work during leave ${amsFmtDate(from)} – ${amsFmtDate(to)}`, "admin.html?v=myhr&tab=calendar");
    nav("?v=myhr&tab=leave");
  });
  $$ams("[data-lvcancel]", body).forEach(b => b.addEventListener("click", () => {
    const r = hrGet(HRK.LEAVE).find(x => x.id === b.dataset.lvcancel);
    if (!r || !confirm("Cancel this request?")) return;
    const wasApproved = r.status === "Approved";
    r.status = "Cancelled"; (r.history = r.history || []).push({ at: new Date().toISOString(), by: me.name, action: "Cancelled" });
    hrUpsert(HRK.LEAVE, r);
    if (wasApproved) hrApprovers(me.id).forEach(s => amsNotify(s.id, `${me.name} cancelled approved leave ${amsFmtDate(r.from)} – ${amsFmtDate(r.to)}`, "admin.html?v=hr&tab=leave"));
    route();
  }));
  bindUploadViewers(body);
}

function myCalendar(body, me) {
  const ym = P.get("mo") || hrToday().slice(0, 7);
  const all = hrGet(HRK.LEAVE);
  const mine = hrLeaveEvents(all.filter(r => r.staffId === me.id), false);
  const team = hrLeaveEvents(all.filter(r => r.staffId !== me.id && r.status === "Approved"), true)
    .map(e => ({ ...e, color: "#0ea5e9", legend: "Colleague on leave" }));
  const outToday = all.filter(r => r.status === "Approved" && r.from <= hrToday() && r.to >= hrToday() && hrLeaveType(r.type).notLeave !== true);
  body.innerHTML = `<div class="grid-2col" style="grid-template-columns:3fr 1fr">
    <div class="ams-card">${hrCalendar(ym, [...mine, ...team], "?v=myhr&tab=calendar")}</div>
    <div class="ams-card"><h3>Out today</h3>${outToday.length ? outToday.map(r => `<div class="hr-person"><span class="avatar sm">${escA((r.name || "?").split(" ").map(w => w[0]).slice(0, 2).join(""))}</span>
      <div><b>${escA(r.name || hrName(r.staffId))}</b><div class="sub2">back ${amsFmtDate(hrIso(new Date(hrDate(r.to).getTime() + 86400000)))}</div></div></div>`).join("") : '<div class="empty-state">Everyone is in today.</div>'}
      <h3 style="margin-top:18px">Public holidays ${ym.slice(0, 4)}</h3>
      ${hrHolidayList(+ym.slice(0, 4)).map(h => `<div class="sub2" style="padding:3px 0">${amsFmtDate(h.iso)} — <b>${escA(h.name)}</b></div>`).join("")}</div></div>`;
}
const hrHolidayList = year => (hrSettings().holidays || []).map(h => ({ name: h.name, iso: h.date || `${year}-${h.md}` }))
  .filter(h => h.iso.startsWith(String(year))).sort((a, b) => a.iso.localeCompare(b.iso));

function myPay(body, me) {
  const pay = me.pay || {}, cur = pay.currency || "USD";
  const slips = hrGet(HRK.SLIPS).filter(s => s.staffId === me.id && s.status === "Issued").sort((a, b) => b.period.localeCompare(a.period));
  const ytd = slips.filter(s => s.period.startsWith(String(hrYear())));
  const allow = (pay.allowances || []).reduce((s, a) => s + (+a.amount || 0), 0);
  body.innerHTML = `
    <div class="stat-grid cols5">
      ${statCard("#15803d", "#d1fae5", IC.money, pay.base ? hrMoney(pay.base, cur) : "—", "Basic salary", "per month")}
      ${statCard("#2563eb", "#dbeafe", IC.plus, allow ? hrMoney(allow, cur) : "—", "Allowances", "per month")}
      ${statCard("#0f766e", "#ccfbf1", IC.pie, pay.base ? hrMoney(+pay.base + allow, cur) : "—", "Gross package", "per month")}
      ${statCard("#7c3aed", "#ede9fe", IC.report, ytd.length ? hrMoney(ytd.reduce((s, x) => s + x.net, 0), ytd[0].currency) : "—", "Net paid this year", `${ytd.length} payslip(s)`)}
      ${statCard("#b45309", "#fef3c7", IC.shield, me.bank?.account ? "····" + escA(String(me.bank.account).slice(-4)) : "—", "Paid to", escA(me.bank?.name || ""))}
    </div>
    <div class="grid-2col">
      <div class="ams-card"><h3>My salary package</h3>${pay.base ? `<table class="tbl"><tbody>
        <tr><td>Basic salary</td><td class="text-right"><b>${hrMoney(pay.base, cur)}</b></td></tr>
        ${(pay.allowances || []).map(a => `<tr><td>${escA(a.name)}</td><td class="text-right">${hrMoney(a.amount, cur)}</td></tr>`).join("")}
        ${(pay.deductions || []).map(d => `<tr><td>${escA(d.name)} <span class="sub2">recurring deduction</span></td><td class="text-right">−${hrMoney(d.amount, cur)}</td></tr>`).join("")}
        </tbody></table>${pay.effective ? `<div class="sub2" style="margin-top:8px">Effective from ${amsFmtDate(pay.effective)}</div>` : ""}`
        : '<div class="empty-state">Your salary details have not been added yet. Contact People &amp; Culture.</div>'}</div>
      <div class="ams-card"><h3>Salary history</h3>${(pay.history || []).length ? `<table class="tbl"><tbody>${pay.history.slice().reverse().map(h =>
        `<tr><td>${amsFmtDate(h.effective || h.at)}</td><td>${hrMoney(h.base, h.currency || cur)}</td><td class="sub2">${escA(h.reason || "")}</td></tr>`).join("")}</tbody></table>`
        : '<div class="empty-state">No changes recorded yet.</div>'}</div>
    </div>
    <div class="ams-card"><h3>Payslips</h3>
      <table class="tbl"><thead><tr><th>Period</th><th>Gross</th><th>Deductions</th><th>Net pay</th><th>Issued</th><th></th></tr></thead><tbody>
      ${slips.map(s => `<tr><td><b>${escA(hrMonthName(s.period))}</b></td><td>${hrMoney(s.gross, s.currency)}</td><td>${hrMoney(s.totalDeductions, s.currency)}</td>
        <td><b class="money-green">${hrMoney(s.net, s.currency)}</b></td><td class="sub2">${amsFmtDate(s.issuedAt)}</td>
        <td><button class="abtn ghost sm" data-slip="${escA(s.id)}">${IC.report} View / print</button></td></tr>`).join("")
        || '<tr><td colspan="6"><div class="empty-state">No payslips issued yet.</div></td></tr>'}</tbody></table>
      <div class="sub2">Payslips are confidential — only you and authorised payroll staff can see them.</div></div>`;
  $$ams("[data-slip]", body).forEach(b => b.addEventListener("click", () => hrPrintSlip(slips.find(s => s.id === b.dataset.slip))));
}

/* ---------- career path ---------- */
function hrLevel(e) {
  for (const tr of hrSettings().ladder) { const i = tr.levels.findIndex(l => l.code === e?.career?.level); if (i >= 0) return { ...tr.levels[i], track: tr, index: i }; }
  return null;
}
function hrCareerHtml(e, editableGoals) {
  const c = e.career || {}, lvl = hrLevel(e), track = lvl?.track || hrSettings().ladder.find(t => t.id === c.track) || hrSettings().ladder[0];
  const goals = e.goals || [], reviews = (e.reviews || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const nextL = lvl ? track.levels[lvl.index + 1] : track.levels[0];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + +r.rating, 0) / reviews.length).toFixed(1) : null;
  return `
    <div class="ams-card"><h3>${escA(track.name)}</h3>
      <div class="hr-ladder">${track.levels.map((l, i) => `<div class="hr-rung ${lvl && i < lvl.index ? "done" : ""} ${lvl && i === lvl.index ? "now" : ""} ${c.targetLevel === l.code ? "target" : ""}">
        <div class="hr-code">${escA(l.code)}</div><div class="hr-ttl">${escA(l.title)}</div>
        ${lvl && i === lvl.index ? '<div class="hr-tag">You are here</div>' : c.targetLevel === l.code ? '<div class="hr-tag t">Next goal</div>' : ""}</div>`).join("")}</div>
      <div class="grid-2col" style="margin-top:14px">
        <div><div class="md-k">Current level</div>${lvl ? `<b>${escA(lvl.code)} — ${escA(lvl.title)}</b>${c.since ? ` <span class="sub2">since ${amsFmtDate(c.since)}</span>` : ""}<div class="sub2">${escA(lvl.expect)}</div>` : '<span class="sub2">Not set yet</span>'}</div>
        <div><div class="md-k">Next step</div>${nextL ? `<b>${escA(nextL.code)} — ${escA(nextL.title)}</b><div class="sub2">${escA(nextL.expect)}</div>` : '<span class="sub2">Top of this track</span>'}
          ${c.readiness ? `<div style="margin-top:6px"><span class="chip chip-stage">Readiness: ${escA(c.readiness)}</span></div>` : ""}</div>
      </div></div>
    <div class="grid-2col">
      <div class="ams-card"><h3>Goals &amp; objectives</h3>
        ${goals.length ? goals.map((g, i) => `<div class="hr-goal"><div class="ms-head"><b>${escA(g.title)}</b><span class="sub2">${g.due ? "due " + amsFmtDate(g.due) : ""}</span></div>
          <div class="pbar"><i style="width:${+g.progress || 0}%;background:${+g.progress >= 100 ? "#16a34a" : "#2563eb"}"></i></div>
          <div class="sub2">${+g.progress || 0}% complete${editableGoals ? ` · <input type="range" min="0" max="100" step="5" value="${+g.progress || 0}" data-goal="${i}" style="vertical-align:middle;width:140px">` : ""}</div></div>`).join("")
          : '<div class="empty-state">No goals yet — agree them with your manager.</div>'}</div>
      <div class="ams-card"><h3>Skills</h3>
        ${(e.skills || []).length ? e.skills.map(s => `<div class="hr-skill"><span>${escA(s.name)}</span><span class="hr-stars">${"★".repeat(+s.level || 0)}${"☆".repeat(5 - (+s.level || 0))}</span></div>`).join("") : '<div class="empty-state">No skills recorded.</div>'}</div>
    </div>
    <div class="ams-card"><h3>Performance reviews ${avg ? `<span class="sub2">average ${avg} / 5</span>` : ""}</h3>
      ${reviews.length ? reviews.map(r => `<div class="hr-review"><div class="ms-head"><b>${escA(r.period)}</b><span class="hr-stars">${"★".repeat(+r.rating)}${"☆".repeat(5 - +r.rating)} <span class="sub2">${escA(HR_RATINGS[r.rating] || "")}</span></span></div>
        ${r.strengths ? `<div><span class="md-k">Strengths</span> ${escA(r.strengths)}</div>` : ""}${r.improve ? `<div><span class="md-k">Development areas</span> ${escA(r.improve)}</div>` : ""}
        <div class="sub2">${escA(r.by || "")} · ${amsFmtDate(r.date)}</div></div>`).join("") : '<div class="empty-state">No reviews yet.</div>'}</div>
    <div class="grid-2col">
      <div class="ams-card"><h3>Learning &amp; development plan</h3>${(e.devPlan || []).length ? `<table class="tbl"><tbody>${e.devPlan.map(d =>
        `<tr><td><b>${escA(d.title)}</b><div class="sub2">${escA(d.type || "")}</div></td><td>${hrChip(d.status || "Planned")}</td></tr>`).join("")}</tbody></table>` : '<div class="empty-state">No development actions planned.</div>'}</div>
      <div class="ams-card"><h3>Career history</h3>${(e.careerHistory || []).length ? e.careerHistory.slice().reverse().map(h =>
        `<div class="hr-hist"><b>${escA(h.title)}</b> <span class="sub2">${amsFmtDate(h.date)}</span>${h.note ? `<div class="sub2">${escA(h.note)}</div>` : ""}</div>`).join("") : '<div class="empty-state">Your promotions and role changes will appear here.</div>'}</div>
    </div>`;
}
const HR_RATINGS = { 1: "Below expectations", 2: "Partially meets", 3: "Meets expectations", 4: "Exceeds expectations", 5: "Outstanding" };

function myCareer(body, me) {
  body.innerHTML = hrCareerHtml(me, me._hasProfile) + `
    <div class="ams-card"><h3>My self-assessment</h3>
      <form id="selfForm" class="inline-form" style="margin:0"><textarea name="txt" rows="4" maxlength="3000" placeholder="Your achievements, what you are proud of, where you want to grow next…">${escA(me.selfAssessment || "")}</textarea>
      <button class="abtn sm" style="margin-top:8px" ${me._hasProfile ? "" : "disabled title='Available once HR sets up your profile'"}>Save</button></form></div>`;
  $$ams("[data-goal]", body).forEach(r => r.addEventListener("change", () => {
    const p = hrPerson(me.id); if (!p) return;
    p.goals[+r.dataset.goal].progress = +r.value; hrSavePerson(p); route();
  }));
  $ams("#selfForm", body).addEventListener("submit", (e) => {
    e.preventDefault(); const p = hrPerson(me.id); if (!p) return;
    p.selfAssessment = e.target.txt.value.trim(); hrSavePerson(p);
    if (p.managerId) amsNotify(p.managerId, `${me.name} updated their self-assessment`, "admin.html?v=myhr&tab=team");
    alert("Saved.");
  });
}

/* ---------- managers: approvals, team calendar, reviews ---------- */
function myTeam(body) {
  const reports = hrReports(staff.id), ids = new Set(reports.map(r => r.id));
  const reqs = hrGet(HRK.LEAVE).filter(r => ids.has(r.staffId));
  const pending = reqs.filter(r => r.status === "Pending").sort((a, b) => a.from.localeCompare(b.from));
  const ym = P.get("mo") || hrToday().slice(0, 7);
  body.innerHTML = `
    <div class="ams-card"><h3>Waiting for your approval <span class="sub2">${pending.length}</span></h3>${hrApprovalTable(pending)}</div>
    <div class="grid-2col" style="grid-template-columns:3fr 2fr">
      <div class="ams-card"><h3>Team calendar</h3>${hrCalendar(ym, hrLeaveEvents(reqs, true), "?v=myhr&tab=team")}</div>
      <div class="ams-card"><h3>My direct reports</h3>${reports.map(r => `<div class="hr-person"><span class="avatar sm">${escA(r.name.split(" ").map(w => w[0]).slice(0, 2).join(""))}</span>
        <div style="flex:1"><b>${escA(r.name)}</b><div class="sub2">${escA(r.jobTitle || "")}${hrOnLeave(r.id) ? ' · <span class="chip chip-pending">on leave</span>' : ""}</div></div>
        <button class="abtn ghost sm" data-review="${escA(r.id)}">Add review / goal</button></div>`).join("")}</div>
    </div><div id="revWrap"></div>`;
  hrBindApprovals(body);
  $$ams("[data-review]", body).forEach(b => b.addEventListener("click", () => {
    const e = hrEmp(b.dataset.review);
    $ams("#revWrap", body).innerHTML = `<div class="ams-card"><h3>${escA(e.name)} — review &amp; goals</h3>
      ${e.selfAssessment ? `<div class="hr-note"><b>Self-assessment:</b> ${escA(e.selfAssessment)}</div>` : ""}${hrReviewGoalForms()}</div>`;
    hrBindReviewGoal($ams("#revWrap", body), e.id);
    $ams("#revWrap", body).scrollIntoView({ behavior: "smooth" });
  }));
}
function hrApprovalTable(list) {
  return list.length ? `<table class="tbl"><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Balance after</th><th>Notes</th><th></th></tr></thead><tbody>
    ${list.map(r => { const b = hrBalance(r.staffId, r.type, +r.from.slice(0, 4)); const clashes = hrGet(HRK.LEAVE).filter(x => x.id !== r.id && x.status === "Approved" && x.staffId !== r.staffId && hrOverlap(x.from, x.to, r.from, r.to));
      return `<tr><td><b>${escA(r.name)}</b></td><td><span class="hr-dot" style="background:${hrLeaveType(r.type).color}"></span>${escA(hrLeaveType(r.type).name)}</td>
      <td>${amsFmtDate(r.from)}${r.to !== r.from ? " – " + amsFmtDate(r.to) : ""}${clashes.length ? `<div class="sub2" style="color:#b45309">${clashes.length} other(s) away then</div>` : ""}</td>
      <td>${hrDays(r.days)}</td><td>${b ? hrFmtBal(b.available) : "—"}</td>
      <td class="sub2">${escA(r.reason || "")}${r.coverName ? `<br>Cover: ${escA(r.coverName)}` : ""}${(r.attachments || []).map(f => ` <a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${escA(f.name)}</a>`).join("")}</td>
      <td style="white-space:nowrap">${hrCanDecide(r) ? `<button class="abtn sm" data-lvok="${escA(r.id)}">Approve</button> <button class="abtn ghost sm" data-lvno="${escA(r.id)}">Decline</button>` : '<span class="sub2">Awaiting another approver</span>'}</td></tr>`; }).join("")}</tbody></table>`
    : '<div class="empty-state">Nothing waiting — all caught up.</div>';
}
function hrBindApprovals(root) {
  $$ams("[data-lvok]", root).forEach(b => b.addEventListener("click", () => {
    const r = hrGet(HRK.LEAVE).find(x => x.id === b.dataset.lvok); if (!r || !hrCanDecide(r)) return;
    hrDecideLeave(r, "Approved", ""); route();
  }));
  $$ams("[data-lvno]", root).forEach(b => b.addEventListener("click", () => {
    const r = hrGet(HRK.LEAVE).find(x => x.id === b.dataset.lvno); if (!r || !hrCanDecide(r)) return;
    const note = prompt("Reason for declining (shared with the employee):"); if (note === null) return;
    if (!note.trim()) return alert("Please give a reason so the employee understands the decision.");
    hrDecideLeave(r, "Rejected", note.trim()); route();
  }));
  bindUploadViewers(root);
}
const hrReviewGoalForms = () => `
  <div class="grid-2col">
    <form class="inline-form" id="revForm"><b>Performance review</b>
      <label>Period *</label><input name="period" required placeholder="e.g. H2 ${hrYear()} or Probation review">
      <label>Overall rating *</label><select name="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${n === 3 ? "selected" : ""}>${n} — ${HR_RATINGS[n]}</option>`).join("")}</select>
      <label>Strengths</label><textarea name="strengths" rows="2"></textarea>
      <label>Development areas</label><textarea name="improve" rows="2"></textarea>
      <button class="abtn sm" style="margin-top:8px">Save review</button></form>
    <form class="inline-form" id="goalForm"><b>New goal</b>
      <label>Goal *</label><input name="title" required placeholder="Specific, measurable outcome">
      <label>Due date</label><input type="date" name="due">
      <button class="abtn sm" style="margin-top:8px">Add goal</button></form>
  </div>`;
function hrBindReviewGoal(root, empId) {
  const ensure = () => hrPerson(empId) || { id: empId, name: hrName(empId) };
  if (!hrPerson(empId) && !hrIsHR()) { root.querySelectorAll("button").forEach(b => { b.disabled = true; b.title = "People & Culture must set up this employee's profile first"; }); return; }
  $ams("#revForm", root).addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target, p = ensure();
    (p.reviews = p.reviews || []).push({ id: amsUid("rv"), period: f.period.value.trim(), rating: +f.rating.value, strengths: f.strengths.value.trim(),
      improve: f.improve.value.trim(), by: staff.name, byId: staff.id, date: new Date().toISOString() });
    hrSavePerson(p); amsNotify(empId, `A new performance review (${f.period.value.trim()}) was added to your career profile`, "admin.html?v=myhr&tab=career");
    amsAudit(staff.name, "Performance review added", `${p.name}: ${f.period.value.trim()}`);
    alert("Review saved."); route();
  });
  $ams("#goalForm", root).addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target, p = ensure();
    (p.goals = p.goals || []).push({ id: amsUid("g"), title: f.title.value.trim(), due: f.due.value, progress: 0, by: staff.name });
    hrSavePerson(p); amsNotify(empId, `New goal: "${f.title.value.trim()}"`, "admin.html?v=myhr&tab=career");
    alert("Goal added."); route();
  });
}

/* ---------- hiring managers & interview panel members ---------- */
const hrMyHiring = () => hrGet(HRK.CANDS).filter(c => recJob(c.jobId)?.hiringManagerId === staff.id || (c.interviews || []).some(i => (i.panel || []).includes(staff.id)));
function myHiring(body) {
  const list = hrMyHiring().filter(c => c.stage !== "Rejected");
  const ivs = list.flatMap(c => (c.interviews || []).filter(i => (i.panel || []).includes(staff.id) && i.date >= hrToday()).map(i => ({ ...i, c }))).sort((a, b) => a.date.localeCompare(b.date));
  const todo = list.filter(c => (c.interviews || []).some(i => (i.panel || []).includes(staff.id) && i.date <= hrToday()) && !(c.scorecards || []).some(s => s.byId === staff.id));
  body.innerHTML = `
    ${todo.length ? `<div class="ams-card" style="border-left:4px solid #f59e0b"><h3>Scorecards waiting for you</h3>${todo.map(c => `<div class="hr-person"><div style="flex:1"><b>${escA(c.name)}</b><div class="sub2">${escA(c.jobTitle)}</div></div>
      <a class="abtn sm" href="?v=hr&tab=candidate&id=${encodeURIComponent(c.id)}">Submit scorecard</a></div>`).join("")}</div>` : ""}
    <div class="ams-card"><h3>My upcoming interviews</h3>${ivs.length ? `<table class="tbl"><tbody>${ivs.map(i => `<tr class="clickable" data-go="?v=hr&tab=candidate&id=${encodeURIComponent(i.c.id)}">
      <td><b>${escA(i.c.name)}</b><div class="sub2">${escA(i.c.jobTitle)}</div></td><td>${amsFmtDate(i.date)} ${escA(i.time || "")}</td><td>${escA(i.mode)}</td></tr>`).join("")}</tbody></table>` : '<div class="empty-state">No interviews scheduled for you.</div>'}</div>
    <div class="ams-card"><h3>Candidates for my vacancies</h3><table class="tbl"><thead><tr><th>Candidate</th><th>Vacancy</th><th>Stage</th><th>Rating</th><th>Applied</th></tr></thead><tbody>
      ${list.map(c => `<tr class="clickable" data-go="?v=hr&tab=candidate&id=${encodeURIComponent(c.id)}"><td><b>${escA(c.name)}</b></td><td>${escA(c.jobTitle)}</td>
        <td>${recStageChip(c.stage)}</td><td>${recStars(c.rating)}</td><td>${amsFmtDate(c.appliedAt)}</td></tr>`).join("") || '<tr><td colspan="5"><div class="empty-state">No candidates.</div></td></tr>'}</tbody></table></div>`;
}
