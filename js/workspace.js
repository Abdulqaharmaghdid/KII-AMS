/* ===== KII Workspace: shared workplace views =====
   Loaded before admin.js. Uses admin.js helpers (staff, can, escA, nav, P, amsGetStaff …). */

const WS_ANN_KEY = "kii_ams_announce";
const wsAnnGet = () => { try { return JSON.parse(localStorage.getItem(WS_ANN_KEY)) || []; } catch { return []; } };
const wsAnnSave = l => localStorage.setItem(WS_ANN_KEY, JSON.stringify(l));
const wsAnnAllowed = () => can("manage_staff") || ["admin_manager", "ceo", "technical_manager"].includes(staff.role);

/* ---------- people directory: staff accounts joined with HR profile fields ---------- */
function wsPeople() {
  const profiles = new Map(hrGet(HRK.PEOPLE).map(p => [p.id, p]));
  return amsGetStaff().filter(s => s.active).map(s => ({ s, p: profiles.get(s.id) || {} }));
}
const wsDept = p => p.p.department || p.s.department || "";
const wsTitle = p => p.p.jobTitle || p.s.title || ROLES[p.s.role]?.label || p.s.role;

/* ---------- leave/remote status helpers ---------- */
const wsLeaveToday = id => hrGet(HRK.LEAVE).filter(r => r.staffId === id && r.status === "Approved"
  && r.from <= hrToday() && r.to >= hrToday());
const wsPersonStatus = id => {
  const lv = wsLeaveToday(id);
  if (!lv.length) return null;
  return hrLeaveType(lv[0].type).notLeave === true ? "Remote" : "On leave";
};

/* ---------- VIEW: announcements ---------- */
function viewAnnouncements(el) {
  const list = wsAnnGet().slice().sort((a, b) => ((b.pinned | 0) - (a.pinned | 0)) || String(b.date).localeCompare(String(a.date)));
  const manage = wsAnnAllowed();
  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">Announcements</div>
      <div class="page-sub">Official KII communications — the record of decisions and updates. Chat is for conversations, this is for what matters.</div></div>
      ${manage ? '<button class="abtn sm" id="annNew">+ New announcement</button>' : ""}</div>
    <div class="ams-card hidden" id="annForm"><form id="annSave" class="inline-form">
      <div class="grid-2col"><div><label>Title *</label><input name="title" required maxlength="140"></div>
      <div><label>Priority</label><select name="prio"><option value="">Normal</option><option>Important</option><option>Urgent</option></select></div></div>
      <label>Message</label><textarea name="body" rows="4" required maxlength="4000"></textarea>
      <label class="inline-check"><input type="checkbox" name="pinned"> Pin to the top</label>
      <div><button class="abtn sm">Publish</button> <button type="button" class="abtn ghost sm" id="annCancel">Cancel</button></div></form></div>
    <div class="ams-card" id="annList">${list.length ? list.map(a => `
      <div class="ann-row" data-prio="${escA(a.prio || "")}">
        <div><b>${a.pinned ? "📌 " : ""}${escA(a.title)}</b> ${a.prio ? `<span class="chip ${a.prio === "Urgent" ? "chip-rejected" : "chip-pending"}">${escA(a.prio)}</span>` : ""}
          <div class="sub2">${amsFmtDateTime(a.date)} · ${escA(a.by || "")}</div>
          <div class="rel-text">${escA(a.body).replace(/\n/g, "<br>")}</div></div>
        ${manage ? `<button class="abtn ghost sm" data-anndel="${escA(a.id)}" title="Delete">×</button>` : ""}
      </div>`).join("") : '<div class="empty-state">No announcements yet.</div>'}</div>`;
  const form = $ams("#annForm", el);
  $ams("#annNew", el)?.addEventListener("click", () => form.classList.toggle("hidden"));
  $ams("#annCancel", el)?.addEventListener("click", () => form.classList.add("hidden"));
  $ams("#annSave", el)?.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, l = wsAnnGet();
    l.unshift({ id: amsUid("an"), title: f.title.value.trim(), body: f.body.value.trim(),
      prio: f.prio.value, pinned: f.pinned.checked ? 1 : 0, by: staff.name, date: new Date().toISOString() });
    wsAnnSave(l);
    amsAudit(staff.name, "Announcement published", f.title.value.trim());
    amsGetStaff().filter(s => s.active && s.id !== staff.id)
      .forEach(s => amsNotify(s.id, `${f.prio.value === "Urgent" ? "Urgent a" : "A"}nnouncement: ${f.title.value.trim()}`, "admin.html?v=announcements"));
    route();
  });
  $$ams("[data-anndel]", el).forEach(b => b.addEventListener("click", () => {
    if (!confirm("Delete this announcement?")) return;
    wsAnnSave(wsAnnGet().filter(a => a.id !== b.dataset.anndel)); route();
  }));
}
const wsAnnStrip = () => wsAnnGet().filter(a => a.pinned || daysUntil(a.date) > -14)
  .sort((a, b) => ((b.pinned | 0) - (a.pinned | 0)) || String(b.date).localeCompare(String(a.date))).slice(0, 3)
  .map(a => `<a class="ws-ann" href="?v=announcements"><b>${a.pinned ? "📌 " : ""}${escA(a.title)}</b>
    <span>${a.prio ? `<i class="ann-prio" data-p="${escA(a.prio)}">${escA(a.prio)}</i>` : ""}${amsFmtDate(a.date)}</span></a>`).join("");

/* ---------- VIEW: people directory ---------- */
function viewDirectory(el) {
  const list = wsPeople();
  const depts = [...new Set(list.map(wsDept).filter(Boolean))].sort();
  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">People</div>
      <div class="page-sub">${list.length} active colleagues — click an email to get in touch. HR keeps profiles up to date.</div></div></div>
    <div class="filter-bar"><div class="fb" style="flex:2"><input id="dirQ" placeholder="Search name, title or department" value="${escA(P.get("q") || "")}"></div>
      <div class="fb"><select id="dirDept"><option value="">All departments</option>${depts.map(d => `<option>${escA(d)}</option>`).join("")}</select></div></div>
    <div class="dir-grid" id="dirGrid"></div>`;
  const paint = () => {
    const q = ($ams("#dirQ", el).value || "").toLowerCase(), d = $ams("#dirDept", el).value;
    const show = list.filter(x => (!d || wsDept(x) === d) &&
      (x.s.name + " " + wsTitle(x) + " " + wsDept(x) + " " + x.s.email).toLowerCase().includes(q));
    $ams("#dirGrid", el).innerHTML = show.map(x => {
      const st = wsPersonStatus(x.s.id) || (x.s.ooo && (!x.s.oooUntil || x.s.oooUntil > KII.today()) ? "Out of office" : null);
      const mgr = x.p.managerId && amsGetStaff().find(m => m.id === x.p.managerId);
      return `<div class="dir-card">
        <div class="dir-top"><span class="av">${escA(x.s.name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase())}</span>
        <div><b>${escA(x.s.name)}</b><div class="sub2">${escA(wsTitle(x))}</div></div></div>
        <div class="dir-meta">
          ${wsDept(x) ? `<div>🏢 ${escA(wsDept(x))}</div>` : ""}
          ${mgr ? `<div>👤 Reports to ${escA(mgr.name)}</div>` : ""}
          <div><a href="mailto:${escA(x.s.email)}">${escA(x.s.email)}</a></div>
          ${x.p.location ? `<div>📍 ${escA(x.p.location)}</div>` : ""}
        </div>
        ${st ? `<span class="chip chip-pending">${escA(st)}</span>` : '<span class="chip chip-active">In today</span>'}
      </div>`;
    }).join("") || '<div class="empty-state">Nobody matches that search.</div>';
  };
  $ams("#dirQ", el).addEventListener("input", paint);
  $ams("#dirDept", el).addEventListener("change", paint);
  paint();
}

/* ---------- VIEW: my approvals — everything waiting for the signed-in person ---------- */
async function viewApprovals(el) {
  const items = [];
  /* leave I can decide (HR or direct manager) */
  hrGet(HRK.LEAVE).filter(r => r.status === "Pending" && hrCanDecide(r)).forEach(r => items.push({
    area: "Leave", title: `${r.name} — ${hrLeaveType(r.type).name}`, sub: `${amsFmtDate(r.from)} → ${amsFmtDate(r.to)} · ${hrDays(r.days)}`,
    href: hrIsHR() ? "?v=hr&tab=leave" : "?v=myhr&tab=team", age: r.created }));
  /* purchase requests at my signature or procurement step */
  amsGetPrs().filter(prMine).forEach(pr => items.push({
    area: "Procurement", title: `${pr.no} — ${pr.title || ""}`, sub: prWaiting(pr).text,
    href: `?v=pr&id=${encodeURIComponent(pr.id)}`, age: pr.updatedAt }));
  /* payslips awaiting my verification */
  if (can("manage_payroll")) {
    const n = hrGet(HRK.SLIPS).filter(s => s.status === "Draft").length;
    if (n) items.push({ area: "Payroll", title: `${n} draft payslip(s)`, sub: "Review and verify", href: "?v=hr&tab=payslips" });
  }
  /* finance: expense claims to approve + payments waiting */
  if (can("manage_financials")) {
    finGet(FINK.EXP).filter(x => x.status === "Requested").forEach(x => items.push({
      area: "Finance", title: `${x.no} — ${x.title}`, sub: `${x.requestedBy} · ${hrMoney(x.amount, x.currency)}`,
      href: "?v=finance&tab=expenses&f=open", age: x.created }));
    const due = hrPaymentSlips().filter(s => s.status === "Issued").length +
      finGet(FINK.EXP).filter(x => x.status === "Approved").length;
    if (due) items.push({ area: "Finance", title: `${due} payment(s) in the queue`, sub: "Issued payslips and approved expenses", href: "?v=finance&tab=payments" });
  }
  /* external relations: agreements expiring within 30 days (or already expired) */
  if (can("manage_ext_relations"))
    xrGet(XRK.AGR).filter(a => a.status === "Active" && a.expiry && daysUntil(a.expiry) <= 30)
      .forEach(a => items.push({ area: "Ext. Relations", title: `${a.title} — ${xrPartnerName(a.partnerId)}`,
        sub: daysUntil(a.expiry) < 0 ? `Expired ${amsFmtDate(a.expiry)}` : `Expires in ${daysUntil(a.expiry)}d`,
        href: "?v=extrel&tab=agreements", age: a.expiry }));
  /* communications workspace (server): publications awaiting my independent sign-off,
     deliverables awaiting my acceptance, and open issues */
  let prErr = "";
  try {
    const { rows, briefs } = await relationsData({ workspace: true, action: "list" });
    if (Communications.canApprove(staff)) rows.filter(x => x.kind === "post" && x.stage === "In review" && !(x.editors || []).includes(staff.id))
      .forEach(x => items.push({ area: "Editorial", title: x.title, sub: "Awaiting independent sign-off",
        href: `?v=relations&tab=post&id=${encodeURIComponent(x.id)}`, age: x.history?.at(-1)?.time }));
    briefs.filter(b => b.requester === staff.id && b.status === "Ready for review")
      .forEach(b => items.push({ area: "PR request", title: b.title, sub: "Deliverable ready — accept or request revisions",
        href: `?v=relations&id=${encodeURIComponent(b.id)}`, age: b.history?.at(-1)?.time }));
    if (Relations.manages(staff)) {
      rows.filter(x => x.kind === "issue" && x.stage !== "Resolved" && ["Critical", "Elevated"].includes(x.severity))
        .forEach(x => items.push({ area: "Crisis", title: x.title, sub: `${x.severity} · ${x.stage}`,
          href: `?v=relations&tab=issue&id=${encodeURIComponent(x.id)}`, age: x.history?.at(-1)?.time }));
      briefs.filter(b => !Relations.closed(b) && !b.owner)
        .forEach(b => items.push({ area: "PR request", title: b.title, sub: "Unassigned — pick it up or assign it",
          href: "?v=relations&tab=requests&f=unassigned", age: b.created }));
    }
  } catch { prErr = "Could not load PR workspace items."; }
  const areas = [...new Set(items.map(i => i.area))];
  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">My Approvals</div>
      <div class="page-sub">Everything waiting for your decision — leave, signatures, publications and reviews in one inbox</div></div></div>
    ${items.length ? `<div class="stat-grid cols5" style="margin-bottom:14px">${areas.map(a =>
      statCard("#0e7a4e", "#dcf4ea", IC.shield, items.filter(i => i.area === a).length, a)).join("")}</div>` : ""}
    <div class="ams-card">
      ${prErr ? `<div class="sub2" style="color:var(--muted2)">${escA(prErr)}</div>` : ""}
      ${items.map(i => `<a class="appr-row" href="${i.href}">
        <span class="appr-area">${escA(i.area)}</span>
        <div><b>${escA(i.title)}</b><div class="sub2">${escA(i.sub)}</div></div>
        <span class="appr-go">→</span></a>`).join("") || '<div class="empty-state">Nothing waiting for your decision — you are all caught up.</div>'}
    </div>`;
}

/* ---------- dashboard strip: my day + announcements ---------- */
function wsMyDay() {
  const today = KII.today();
  const meets = [
    ...amsGetInternalMeetings(),
    ...amsGetApplicants().flatMap(a => (a.meetings || []).map(m => ({ ...m, _app: a.id }))),
  ].filter(m => m.date === today && !["Cancelled", "Done"].includes(m.status)
    && (m.attendees || []).some(x => x.toLowerCase() === staff.name.toLowerCase() || x.toLowerCase() === String(staff.email).toLowerCase()))
    .sort((a, b) => (a.timeStart || "").localeCompare(b.timeStart || ""));
  const tasks = amsGetInternalTasks().filter(t => (t.assignees || [t.assignedTo]).includes(staff.name) && t.status !== "Completed" && t.due && daysUntil(t.due) <= 0);
  const leave = wsLeaveToday(staff.id)[0];
  const ann = wsAnnStrip();
  return `
    <div class="ams-card ws-day">
      <div class="ws-day-head"><div><b>${new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</b>
        <span class="sub2"> · Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, ${escA(staff.name.split(" ")[0])}</span></div>
        ${leave ? `<span class="chip chip-pending">${hrLeaveType(leave.type).notLeave ? "Working remotely today" : "You are on leave today"}</span>` : ""}</div>
      <div class="ws-day-cols">
        <div><h4>My meetings today</h4>${meets.map(m => `<a class="ws-line" href="?v=meetings"><b>${escA(m.timeStart || "—")}</b> ${escA(m.title)}</a>`).join("") || '<div class="sub2">No meetings today.</div>'}</div>
        <div><h4>Due & overdue</h4>${tasks.slice(0, 5).map(t => `<a class="ws-line ${daysUntil(t.due) < 0 ? "over" : ""}" href="?v=tasks"><b>${escA(amsFmtDate(t.due))}</b> ${escA(t.task)}</a>`).join("") || '<div class="sub2">Nothing due.</div>'}</div>
        <div><h4>Announcements</h4>${ann || '<div class="sub2">None right now.</div>'}</div>
      </div>
    </div>`;
}

/* ---------- meeting conflict check: leave, OOO and overlapping meetings ---------- */
function wsConflicts(attendees, date, timeStart, timeEnd) {
  const staffL = amsGetStaff(), out = [], seen = new Set();
  const overlap = (a1, a2, b1, b2) => !a1 || !a2 || !b1 || !b2 || a1 < b2 && b1 < a2;
  const meets = [
    ...amsGetInternalMeetings(),
    ...amsGetApplicants().flatMap(a => (a.meetings || [])),
  ].filter(m => m.date === date && !["Cancelled", "Done"].includes(m.status));
  for (const who of attendees) {
    const s = staffL.find(x => String(x.email).toLowerCase() === who.toLowerCase() || String(x.name).toLowerCase() === who.toLowerCase());
    const label = s?.name || who;
    if (s?.ooo && (!s.oooUntil || s.oooUntil > KII.today())) out.push(`${label} is marked out of office`);
    const lv = s && hrGet(HRK.LEAVE).find(r => r.staffId === s.id && r.status === "Approved" && r.from <= date && r.to >= date);
    if (lv) out.push(`${label} is ${hrLeaveType(lv.type).notLeave ? "working remotely" : "on leave"} on ${amsFmtDate(date)}`);
    for (const m of meets) {
      if (!(m.attendees || []).some(x => x.toLowerCase() === who.toLowerCase() || (s && (x.toLowerCase() === s.name.toLowerCase() || x.toLowerCase() === String(s.email).toLowerCase())))) continue;
      if (overlap(timeStart, timeEnd, m.timeStart, m.timeEnd) && !seen.has(m.id + label)) {
        seen.add(m.id + label);
        out.push(`${label} has "${m.title}" ${m.timeStart || "?"}–${m.timeEnd || "?"}`);
      }
    }
  }
  return out;
}
