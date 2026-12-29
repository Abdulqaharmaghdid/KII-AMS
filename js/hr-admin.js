/* ===== People & Culture hub (HR staff): dashboard, employees, leave, payroll, policies =====
   Loaded after hr.js and before admin.js. Recruitment lives in recruitment.js. */

function viewHR(el) {
  const t = P.get("tab") || "dashboard";
  /* hiring managers and interviewers without HR rights may open only the candidates shared with them */
  if (!hrAnyPerm()) {
    el.innerHTML = '<div id="hrBody"></div>';
    if (t === "candidate" && recCand(P.get("id"))) recCandidate($ams("#hrBody", el));
    else el.innerHTML = `<div class="ams-card"><h3>Access restricted</h3><div class="empty-state">People &amp; Culture is available to HR staff. Your own HR information is under <a href="?v=myhr">My HR</a>.</div></div>`;
    return;
  }
  const tabs = [["dashboard", "Dashboard"]];
  if (hrIsHR() || hrSeesPay()) tabs.push(["employees", "Employees"]);
  if (hrIsHR()) tabs.push(["leave", "Leave"]);
  if (can("manage_payroll")) tabs.push(["payroll", "Payroll"], ["payslips", "Payslip Management"]);
  if (hrRecruits()) tabs.push(["jobs", "Vacancies"], ["pipeline", "Candidates"]);
  if (hrIsHR()) tabs.push(["policies", "Policies"]);
  const hidden = { employee: "employees", job: "jobs", candidate: "pipeline" };
  const allowed = tabs.some(([id]) => id === (hidden[t] || t));
  el.innerHTML = `
    <div class="page-head-row"><div><div class="page-title">People &amp; Culture</div>
      <div class="page-sub">Employees, time off, payroll, recruitment and HR policies</div></div>
      ${hrRecruits() ? `<a class="abtn ghost sm" href="careers.html" target="_blank" rel="noopener">${IC.doc} Open careers page ↗</a>` : ""}</div>
    ${hrTabs("?v=hr", tabs, hidden[t] || t)}<div id="hrBody"></div>`;
  const body = $ams("#hrBody", el);
  if (!allowed) { body.innerHTML = '<div class="ams-card"><div class="empty-state">Your role does not include this HR area.</div></div>'; return; }
  ({ dashboard: hrDashboard, employees: hrEmployeesView, employee: hrEmployeeView, leave: hrLeaveAdmin, payroll: hrPayroll,
    payslips: hrPayslips, policies: hrPolicies, jobs: recJobs, job: recJobEdit, pipeline: recPipeline, candidate: recCandidate }[t] || hrDashboard)(body);
}

/* ---------- dashboard ---------- */
function hrDashboard(body) {
  const emps = hrEmployees().filter(e => e.status !== "Left"), today = hrToday();
  const leave = hrGet(HRK.LEAVE), jobs = hrGet(HRK.JOBS), cands = hrGet(HRK.CANDS);
  const out = leave.filter(r => r.status === "Approved" && r.from <= today && r.to >= today && !hrLeaveType(r.type).notLeave);
  const wkEnd = hrIso(new Date(Date.now() + 7 * 86400000));
  const week = leave.filter(r => r.status === "Approved" && hrOverlap(r.from, r.to, today, wkEnd) && !hrLeaveType(r.type).notLeave).sort((a, b) => a.from.localeCompare(b.from));
  const pending = leave.filter(r => r.status === "Pending").sort((a, b) => a.from.localeCompare(b.from));
  const newC = cands.filter(c => Date.now() - new Date(c.appliedAt) < 7 * 86400000).length;
  /* upcoming people events in the next 60 days */
  const in60 = hrIso(new Date(Date.now() + 60 * 86400000)), alerts = [];
  emps.forEach(e => {
    const pe = hrProbationEnd(e);
    if (pe && pe >= today && pe <= in60) alerts.push({ d: pe, txt: `Probation ends — ${e.name}`, tip: "Hold the probation review and confirm the employment", cls: "chip-pending" });
    if (e.contractEnd && e.contractEnd >= today && e.contractEnd <= in60) alerts.push({ d: e.contractEnd, txt: `Contract ends — ${e.name}`, tip: "Decide on renewal at least 30 days ahead", cls: "chip-overdue" });
    if (e.hireDate) { const y = hrYear(), ann = `${y}-${e.hireDate.slice(5)}`, yrs = y - +e.hireDate.slice(0, 4);
      if (yrs > 0 && ann >= today && ann <= in60) alerts.push({ d: ann, txt: `${yrs}-year work anniversary — ${e.name}`, tip: "Recognise the milestone", cls: "chip-active" }); }
  });
  alerts.sort((a, b) => a.d.localeCompare(b.d));
  const byDept = {}; emps.forEach(e => byDept[e.department || "Unassigned"] = (byDept[e.department || "Unassigned"] || 0) + 1);
  const maxD = Math.max(1, ...Object.values(byDept));
  const lastSlips = (() => { const issued = hrCurrentSlips().filter(Payslip.issued); const per = issued.map(s => s.period).sort().pop(); return per ? { per, list: issued.filter(s => s.period === per) } : null; })();
  body.innerHTML = `
    <div class="stat-grid">
      ${statCard("#15803d", "#d1fae5", IC.users, emps.length, "Employees", `${emps.filter(e => !e.linked).length} without system login`)}
      ${statCard("#0284c7", "#e0f2fe", IC.cal, out.length, "Out today")}
      ${statCard("#b45309", "#fef3c7", IC.clock, pending.length, "Leave requests pending")}
      ${statCard("#7c3aed", "#ede9fe", IC.doc, jobs.filter(j => j.status === "Open").length, "Open vacancies")}
      ${statCard("#2563eb", "#dbeafe", IC.team, newC, "New applicants", "last 7 days")}
      ${statCard("#dc2626", "#fee2e2", IC.alertc, alerts.length, "People events", "next 60 days")}
    </div>
    <div class="grid-2col">
      <div class="ams-card"><h3>Who's out this week</h3>${week.length ? `<table class="tbl"><tbody>${week.map(r => `<tr><td><b>${escA(r.name)}</b></td>
        <td>${hrIsHR() ? `<span class="hr-dot" style="background:${hrLeaveType(r.type).color}"></span>${escA(hrLeaveType(r.type).name)}` : "On leave"}</td>
        <td>${amsFmtDate(r.from)} – ${amsFmtDate(r.to)}</td></tr>`).join("")}</tbody></table>` : '<div class="empty-state">Full team this week.</div>'}</div>
      <div class="ams-card"><h3>Upcoming people events</h3>${alerts.length ? alerts.slice(0, 8).map(a => `<div class="hr-alert"><span class="chip ${a.cls}">${amsFmtDate(a.d)}</span>
        <div><b>${escA(a.txt)}</b><div class="sub2">${escA(a.tip)}</div></div></div>`).join("") : '<div class="empty-state">No probation ends, renewals or anniversaries in the next 60 days.</div>'}</div>
    </div>
    ${hrIsHR() ? `<div class="ams-card"><h3>Leave requests pending</h3>${hrApprovalTable(pending.slice(0, 8))}</div>` : ""}
    <div class="grid-2col">
      <div class="ams-card"><h3>Headcount by department</h3>${Object.entries(byDept).sort((a, b) => b[1] - a[1]).map(([d, n]) =>
        `<div class="hr-bar"><span>${escA(d)}</span><div class="pbar"><i style="width:${n / maxD * 100}%;background:#166e4a"></i></div><b>${n}</b></div>`).join("") || '<div class="empty-state">No employees.</div>'}</div>
      ${hrRecruits() ? `<div class="ams-card"><h3>Recruitment funnel</h3>${REC_STAGES.map(s => { const n = cands.filter(c => c.stage === s).length;
        return `<div class="hr-bar"><span>${s}</span><div class="pbar"><i style="width:${cands.length ? n / cands.length * 100 : 0}%;background:${REC_COLORS[s]}"></i></div><b>${n}</b></div>`; }).join("")}
        <a class="sub2" href="?v=hr&tab=pipeline">Open candidate pipeline →</a></div>`
      : ""}
    </div>
    ${can("manage_payroll") && lastSlips ? `<div class="ams-card"><h3>Last payroll — ${escA(hrMonthName(lastSlips.per))}</h3>${hrPayTotals(lastSlips.list)}</div>` : ""}`;
  hrBindApprovals(body);
}

/* ---------- employees ---------- */
function hrEmployeesView(body) {
  const q = (P.get("q") || "").toLowerCase(), fd = P.get("dept") || "", fs = P.get("st") || "", org = P.get("view") === "org";
  const set = hrSettings(), all = hrEmployees();
  const list = all.filter(e => (!q || [e.name, e.email, e.jobTitle, e.employeeNo].join(" ").toLowerCase().includes(q))
    && (!fd || (e.department || "") === fd) && (!fs || hrStatus(e) === fs) && (fs === "Left" || e.status !== "Left"));
  const nav2 = (k, v) => { const p = new URLSearchParams(location.search); v ? p.set(k, v) : p.delete(k); nav("?" + p.toString()); };
  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">${list.length} employee(s)</h3>
        <div style="display:flex;gap:8px">
          <button class="abtn ghost sm" data-go="?v=hr&tab=employees${org ? "" : "&view=org"}">${org ? "Table view" : "Org chart"}</button>
          <button class="abtn ghost sm" id="empCsv">${IC.report} Export</button>
          ${hrIsHR() ? `<button class="abtn sm" id="addEmpBtn">${IC.plus} Add employee</button>` : ""}</div></div>
      <form id="addEmpForm" class="inline-form hidden" style="margin-top:10px"><b>Add an employee without a system login</b>
        <div class="sub2">Staff who sign in are added automatically from Team &amp; Roles. Use this for drivers, guards, interns or anyone who does not need an account.</div>
        <div class="grid-2"><div><label>Full name *</label><input name="name" required maxlength="120"></div><div><label>Email</label><input name="email" type="email" maxlength="160"></div></div>
        <button class="abtn sm" style="margin-top:8px">Create &amp; open profile</button></form>
      <div class="filter-bar" style="margin-top:10px">
        <div class="fb" style="flex:1;min-width:180px"><label>Search</label><input type="text" id="eq" value="${escA(P.get("q") || "")}" placeholder="Name, email, title, employee no."></div>
        <div class="fb"><label>Department</label><select id="ed"><option value="">All</option>${set.departments.map(d => `<option ${d === fd ? "selected" : ""}>${escA(d)}</option>`).join("")}</select></div>
        <div class="fb"><label>Status</label><select id="es"><option value="">All current</option>${["Active", "Probation", "On notice", "Left"].map(s => `<option ${s === fs ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      </div>
      ${org ? hrOrgChart(list) : `<table class="tbl"><thead><tr><th>Employee</th><th>No.</th><th>Department</th><th>Position</th><th>Manager</th><th>Joined</th><th>Contract</th><th>Status</th></tr></thead><tbody>
      ${list.map(e => `<tr class="clickable" data-go="?v=hr&tab=employee&id=${encodeURIComponent(e.id)}">
        <td><b>${escA(e.name)}</b>${e.linked ? "" : ' <span class="chip chip-stage">no login</span>'}${e._hasProfile ? "" : ' <span class="chip chip-pending">profile to set up</span>'}<div class="sub2">${escA(e.email || "")}</div></td>
        <td>${escA(e.employeeNo || "—")}</td><td>${escA(e.department || "—")}</td><td>${escA(e.jobTitle || "—")}</td>
        <td>${e.managerId ? escA(hrName(e.managerId)) : "—"}</td><td>${e.hireDate ? `${amsFmtDate(e.hireDate)}<div class="sub2">${hrTenure(e.hireDate)}</div>` : "—"}</td>
        <td>${escA(e.contractType || "—")}${e.contractEnd ? `<div class="sub2">to ${amsFmtDate(e.contractEnd)}</div>` : ""}</td>
        <td>${hrChip(hrStatus(e))}${hrOnLeave(e.id) ? ' <span class="chip chip-pending">on leave</span>' : ""}</td></tr>`).join("")
        || '<tr><td colspan="8"><div class="empty-state">No employees match.</div></td></tr>'}</tbody></table>`}
    </div>`;
  $ams("#eq", body).addEventListener("keydown", e => { if (e.key === "Enter") nav2("q", e.target.value.trim()); });
  $ams("#ed", body).addEventListener("change", e => nav2("dept", e.target.value));
  $ams("#es", body).addEventListener("change", e => nav2("st", e.target.value));
  $ams("#addEmpBtn", body)?.addEventListener("click", () => $ams("#addEmpForm", body).classList.toggle("hidden"));
  $ams("#addEmpForm", body)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const p = hrSavePerson({ id: amsUid("emp"), name: e.target.name.value.trim(), email: e.target.email.value.trim(), status: "Active", createdAt: new Date().toISOString() });
    amsAudit(staff.name, "Employee added", p.name);
    nav("?v=hr&tab=employee&id=" + encodeURIComponent(p.id));
  });
  $ams("#empCsv", body).addEventListener("click", () => downloadCsv("kii-employees.csv", [
    ["Name", "Email", "Employee no.", "Department", "Position", "Manager", "Hire date", "Contract", "Contract end", "Status", "System login"],
    ...list.map(e => [e.name, e.email || "", e.employeeNo || "", e.department || "", e.jobTitle || "", e.managerId ? hrName(e.managerId) : "",
      e.hireDate || "", e.contractType || "", e.contractEnd || "", hrStatus(e), e.linked ? "Yes" : "No"])]));
}
function hrOrgChart(list) {
  const ids = new Set(list.map(e => e.id));
  const node = (e, depth) => depth > 8 ? "" : `<li><div class="hr-node" data-go="?v=hr&tab=employee&id=${encodeURIComponent(e.id)}"><b>${escA(e.name)}</b><span>${escA(e.jobTitle || e.department || "")}</span></div>
    ${(() => { const kids = list.filter(k => k.managerId === e.id && k.id !== e.id); return kids.length ? `<ul>${kids.map(k => node(k, depth + 1)).join("")}</ul>` : ""; })()}</li>`;
  const roots = list.filter(e => !e.managerId || !ids.has(e.managerId) || e.managerId === e.id);
  return `<div class="hr-org"><ul>${roots.map(r => node(r, 0)).join("")}</ul></div><div class="sub2">Set each employee's line manager in their profile to build the chart.</div>`;
}

function hrEmployeeView(body) {
  const id = P.get("id"), e = hrEmp(id);
  if (!e) { body.innerHTML = '<div class="ams-card"><div class="empty-state">Employee not found. <a href="?v=hr&tab=employees">Back</a></div></div>'; return; }
  const set = hrSettings(), hr = hrIsHR(), pay = e.pay || {}, year = hrYear(), c = e.career || {};
  const emps = hrEmployees().filter(x => x.id !== e.id);
  const sel = (name, opts, val, blank = true) => `<select name="${name}">${blank ? '<option value="">—</option>' : ""}${opts.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o];
    return `<option value="${escA(v)}" ${String(v) === String(val ?? "") ? "selected" : ""}>${escA(l)}</option>`; }).join("")}</select>`;
  const dis = hr ? "" : "disabled";
  const reqs = hrLeaveOf(e.id).sort((a, b) => b.from.localeCompare(a.from));
  body.innerHTML = `
    <div class="crumbs"><a href="?v=hr&tab=employees">Employees</a><span class="sep">›</span><b>${escA(e.name)}</b></div>
    <div class="app-banner"><div class="logo"><span>${escA(e.name.split(" ").map(w => w[0]).slice(0, 2).join(""))}</span></div>
      <div class="who"><h2>${escA(e.name)} ${hrChip(hrStatus(e))} ${e.linked ? "" : '<span class="chip chip-stage">no system login</span>'}</h2>
        <div class="tag">${escA(e.jobTitle || "Position not set")}${e.department ? " — " + escA(e.department) : ""}</div>
        <div class="meta"><div class="m">${IC.users}<span>Manager<b>${e.managerId ? escA(hrName(e.managerId)) : "—"}</b></span></div>
          <div class="m">${IC.cal}<span>Joined<b>${e.hireDate ? amsFmtDate(e.hireDate) : "—"}</b></span></div>
          <div class="m">${IC.clock}<span>Tenure<b>${hrTenure(e.hireDate)}</b></span></div>
          <div class="m">${IC.stage}<span>Level<b>${escA(hrLevel(e)?.code || "—")}</b></span></div>
          <div class="m">${IC.doc}<span>Employee no.<b>${escA(e.employeeNo || "—")}</b></span></div></div></div></div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Job &amp; contract</h3>
        <form id="jobForm" class="inline-form" style="margin:0"><div class="grid-2">
          <div><label>Employee no.</label><input name="employeeNo" value="${escA(e.employeeNo || "")}" maxlength="30" ${dis}></div>
          <div><label>Position / job title</label><input name="jobTitle" value="${escA(e.jobTitle || "")}" maxlength="120" ${dis}></div>
          <div><label>Department</label>${sel("department", set.departments, e.department)}</div>
          <div><label>Line manager</label>${sel("managerId", emps.map(x => [x.id, x.name]), e.managerId)}</div>
          <div><label>Work location</label><input name="location" value="${escA(e.location || "")}" maxlength="120" placeholder="e.g. Erbil HQ" ${dis}></div>
          <div><label>Hire date</label><input type="date" name="hireDate" value="${escA(e.hireDate || "")}" ${dis}></div>
          <div><label>Contract type</label>${sel("contractType", set.contractTypes, e.contractType)}</div>
          <div><label>Contract end</label><input type="date" name="contractEnd" value="${escA(e.contractEnd || "")}" ${dis}></div>
          <div><label>Probation ends</label><input type="date" name="probationEnd" value="${escA(e.probationEnd || "")}" placeholder="${escA(hrProbationEnd(e))}" ${dis}>
            <div class="sub2">Blank = hire date + ${set.probationMonths} months${hrProbationEnd(e) ? ` (${amsFmtDate(hrProbationEnd(e))})` : ""}</div></div>
          <div><label>Employment status</label>${sel("status", ["Active", "On notice", "Left"], e.status || "Active", false)}</div>
        </div>${hr ? '<button class="abtn sm" style="margin-top:10px">Save job details</button>' : ""}</form></div>

      ${hrSeesPay() ? `<div class="ams-card"><h3>Pay &amp; bank <span class="sub2">confidential</span></h3>
        <form id="payForm" class="inline-form" style="margin:0"><div class="grid-2">
          <div><label>Currency</label>${sel("currency", ["USD", "IQD"], pay.currency || "USD", false)}</div>
          <div><label>Basic monthly salary</label><input type="number" name="base" min="0" step="0.01" value="${escA(pay.base ?? "")}"></div>
          <div><label>Effective from</label><input type="date" name="effective" value="${escA(pay.effective || hrToday())}"></div>
          <div><label>Reason for change</label><input name="reason" maxlength="120" placeholder="e.g. Annual increase, promotion"></div>
          <div><label>Monthly allowances <span class="sub2">one per line — Name: amount</span></label><textarea name="allowances" rows="3" placeholder="Housing: 300&#10;Transport: 100">${escA(hrAmountsText(pay.allowances))}</textarea></div>
          <div><label>Recurring deductions <span class="sub2">Name: amount</span></label><textarea name="deductions" rows="3" placeholder="Salary advance: 50">${escA(hrAmountsText(pay.deductions))}</textarea></div>
          <div><label>Bank</label><input name="bankName" value="${escA(e.bank?.name || "")}" maxlength="80"></div>
          <div><label>Account / IBAN</label><input name="account" value="${escA(e.bank?.account || "")}" maxlength="40"></div>
        </div><button class="abtn sm" style="margin-top:10px">Save pay details</button></form>
        ${(pay.history || []).length ? `<div class="sub2" style="margin-top:8px">History: ${pay.history.slice(-4).reverse().map(h => `${amsFmtDate(h.effective)} ${hrMoney(h.base, h.currency)}${h.reason ? " (" + escA(h.reason) + ")" : ""}`).join(" · ")}</div>` : ""}</div>` : ""}
    </div>

    ${hr ? `<div class="ams-card"><h3>Leave ${year}</h3>${hrBalanceTable(hrBalances(e.id, year).filter(Boolean))}
      <form id="adjForm" class="inline-form" style="margin-top:12px"><b>Balance adjustment</b> <span class="sub2">e.g. compensation days for weekend work, or a correction</span>
        <div class="grid-2"><div><label>Leave type</label>${sel("type", set.leaveTypes.map(t => [t.id, t.name]), "annual", false)}</div>
          <div><label>Days (+ adds, − removes)</label><input type="number" name="days" step="0.5" required></div>
          <div style="grid-column:1/-1"><label>Reason *</label><input name="reason" required maxlength="160"></div></div>
        <button class="abtn sm" style="margin-top:8px">Apply adjustment</button></form>
      ${reqs.length ? `<table class="tbl" style="margin-top:12px"><thead><tr><th>Type</th><th>Dates</th><th>Days</th><th>Status</th><th>Decided by</th></tr></thead><tbody>${reqs.slice(0, 12).map(r =>
        `<tr><td>${escA(hrLeaveType(r.type).name)}</td><td>${amsFmtDate(r.from)} – ${amsFmtDate(r.to)}</td><td>${hrDays(r.days)}</td><td>${hrChip(r.status)}</td><td class="sub2">${escA(r.decidedBy || "—")}</td></tr>`).join("")}</tbody></table>` : ""}
    </div>

    <div class="ams-card"><h3>Career path</h3>
      <form id="careerForm" class="inline-form" style="margin:0"><div class="grid-2">
        <div><label>Track</label>${sel("track", set.ladder.map(t => [t.id, t.name]), c.track || hrLevel(e)?.track.id || set.ladder[0].id, false)}</div>
        <div><label>Current level</label>${sel("level", set.ladder.flatMap(t => t.levels.map(l => [l.code, `${l.code} — ${l.title} (${t.name})`])), c.level)}</div>
        <div><label>In level since</label><input type="date" name="since" value="${escA(c.since || "")}"></div>
        <div><label>Target level</label>${sel("targetLevel", set.ladder.flatMap(t => t.levels.map(l => [l.code, `${l.code} — ${l.title}`])), c.targetLevel)}</div>
        <div><label>Promotion readiness</label>${sel("readiness", ["Ready now", "Ready in 1–2 years", "Developing in role", "Too early to assess"], c.readiness)}</div>
        <div><label>Skills <span class="sub2">Name: 1–5, one per line</span></label><textarea name="skills" rows="3" placeholder="Project management: 4">${escA((e.skills || []).map(s => `${s.name}: ${s.level}`).join("\n"))}</textarea></div>
        <div style="grid-column:1/-1"><label>Development plan <span class="sub2">Title | Course / Mentoring / Stretch assignment | Planned / In progress / Completed</span></label>
          <textarea name="devPlan" rows="3" placeholder="Leadership essentials | Course | Planned">${escA((e.devPlan || []).map(d => [d.title, d.type, d.status].join(" | ")).join("\n"))}</textarea></div>
      </div><button class="abtn sm" style="margin-top:10px">Save career path</button>
      <div class="sub2">Changing the level records a promotion in the employee's career history and notifies them.</div></form>
      <div style="margin-top:12px">${hrReviewGoalForms()}</div>
    </div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Personal &amp; emergency contact <span class="sub2">confidential</span></h3>
        <form id="persForm" class="inline-form" style="margin:0"><div class="grid-2">
          <div><label>Phone</label><input name="phone" value="${escA(e.personal?.phone || "")}" maxlength="40"></div>
          <div><label>Date of birth</label><input type="date" name="dob" value="${escA(e.personal?.dob || "")}"></div>
          <div><label>National ID / passport</label><input name="nid" value="${escA(e.personal?.nid || "")}" maxlength="40"></div>
          <div><label>Address</label><input name="address" value="${escA(e.personal?.address || "")}" maxlength="200"></div>
          <div><label>Emergency contact</label><input name="ecName" value="${escA(e.emergency?.name || "")}" maxlength="120"></div>
          <div><label>Relationship · phone</label><input name="ecPhone" value="${escA(e.emergency?.phone || "")}" maxlength="80" placeholder="Spouse · +964 …"></div>
        </div><button class="abtn sm" style="margin-top:10px">Save</button></form></div>
      <div class="ams-card"><h3>Documents <span class="sub2">contracts, IDs, certificates</span></h3>
        ${(e.documents || []).map(d => `<div class="hr-hist"><a href="#" class="view-upload" data-fid="${escA(d.fileId)}" data-name="${escA(d.name)}">📎 ${escA(d.label || d.name)}</a> <span class="sub2">${amsFmtDate(d.at)} · ${escA(d.by || "")}</span></div>`).join("") || '<div class="empty-state">No documents.</div>'}
        <form id="docForm" class="inline-form" style="margin-top:10px"><div class="grid-2"><div><label>Label</label><input name="label" placeholder="Employment contract" maxlength="80"></div>
          <div><label>File</label><input type="file" name="file" required></div></div><button class="abtn sm" style="margin-top:8px">Upload</button></form></div>
    </div>` : ""}
    ${hr ? `<div id="careerPreview">${hrCareerHtml(e, false)}</div>` : ""}`;

  const save = patch => { const p = { ...(hrPerson(e.id) || { id: e.id }), name: e.name, email: e.email || "", ...patch }; hrSavePerson(p); return p; };
  $ams("#jobForm", body)?.addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target, prevMgr = e.managerId;
    const patch = Object.fromEntries(["employeeNo", "jobTitle", "department", "managerId", "location", "hireDate", "contractType", "contractEnd", "probationEnd", "status"].map(k => [k, f[k].value.trim()]));
    if (patch.managerId && hrReportsChain(patch.managerId).includes(e.id)) return alert("That would create a reporting loop — the selected manager reports to this employee.");
    save(patch);
    if (patch.managerId && patch.managerId !== prevMgr) amsNotify(patch.managerId, `${e.name} now reports to you`, "admin.html?v=myhr&tab=team");
    amsAudit(staff.name, "Employee job details updated", e.name);
    route();
  });
  $ams("#payForm", body)?.addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target, old = hrPerson(e.id)?.pay || {};
    const next = { currency: f.currency.value, base: +f.base.value || 0, effective: f.effective.value, allowances: hrParseAmounts(f.allowances.value),
      deductions: hrParseAmounts(f.deductions.value), history: old.history || [] };
    if (next.base !== (+old.base || 0) || next.currency !== (old.currency || "USD"))
      next.history.push({ effective: next.effective, base: next.base, currency: next.currency, reason: f.reason.value.trim(), by: staff.name, at: new Date().toISOString() });
    save({ pay: next, bank: { name: f.bankName.value.trim(), account: f.account.value.trim() } });
    amsAudit(staff.name, "Pay details updated", e.name); // amounts never go to the shared audit log
    alert("Pay details saved."); route();
  });
  $ams("#adjForm", body)?.addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target, p = hrPerson(e.id) || { id: e.id, name: e.name };
    const adj = p.leaveAdj = p.leaveAdj || {}, y = adj[year] = adj[year] || {}, cur = y[f.type.value] || { days: 0, log: [] };
    cur.days = (+cur.days || 0) + +f.days.value; (cur.log = cur.log || []).push({ days: +f.days.value, reason: f.reason.value.trim(), by: staff.name, at: new Date().toISOString() });
    y[f.type.value] = cur; save({ leaveAdj: adj });
    amsNotify(e.id, `Your ${hrLeaveType(f.type.value).name.toLowerCase()} balance was adjusted by ${f.days.value} day(s): ${f.reason.value.trim()}`, "admin.html?v=myhr&tab=leave");
    amsAudit(staff.name, "Leave balance adjusted", `${e.name}: ${hrLeaveType(f.type.value).name} ${f.days.value} d — ${f.reason.value.trim()}`);
    route();
  });
  $ams("#careerForm", body)?.addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target, old = e.career || {};
    const career = { track: f.track.value, level: f.level.value, since: f.since.value, targetLevel: f.targetLevel.value, readiness: f.readiness.value };
    const patch = { career, skills: hrLines(f.skills.value).map(l => { const m = /^(.*?)[:=]\s*([1-5])\s*$/.exec(l); return m ? { name: m[1].trim(), level: +m[2] } : { name: l, level: 3 }; }),
      devPlan: hrLines(f.devPlan.value).map(l => { const [title, type, status] = l.split("|").map(x => x.trim()); return { title, type: type || "", status: status || "Planned" }; }) };
    if (career.level && career.level !== old.level) {
      const l = set.ladder.flatMap(t => t.levels).find(x => x.code === career.level);
      if (!career.since || career.since === old.since) career.since = hrToday();
      patch.careerHistory = [...(e.careerHistory || []), { date: career.since, title: `${old.level ? "Promoted to" : "Placed at"} ${career.level} — ${l?.title || ""}`, note: old.level ? `from ${old.level}` : "", by: staff.name }];
      amsNotify(e.id, `${old.level ? "Congratulations — you have been promoted to" : "Your career level is now"} ${career.level} ${l?.title || ""}`, "admin.html?v=myhr&tab=career");
      amsAudit(staff.name, old.level ? "Promotion recorded" : "Career level set", `${e.name}: ${old.level || "—"} → ${career.level}`);
    }
    save(patch); route();
  });
  if ($ams("#revForm", body)) hrBindReviewGoal(body, e.id);
  $ams("#persForm", body)?.addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target;
    save({ personal: { phone: f.phone.value.trim(), dob: f.dob.value, nid: f.nid.value.trim(), address: f.address.value.trim() },
      emergency: { name: f.ecName.value.trim(), phone: f.ecPhone.value.trim() } });
    alert("Saved.");
  });
  $ams("#docForm", body)?.addEventListener("submit", async (ev) => {
    ev.preventDefault(); const f = ev.target, file = f.file.files[0]; if (!file) return;
    const fid = `hr/emp/${e.id}/doc_${amsUid("d")}_${file.name}`;
    if (!(await KII.saveFile(fid, file))) return alert("Upload failed. Please try again.");
    const p = hrPerson(e.id) || { id: e.id, name: e.name };
    save({ documents: [...(p.documents || []), { fileId: fid, name: file.name, label: f.label.value.trim(), at: new Date().toISOString(), by: staff.name }] });
    route();
  });
  bindUploadViewers(body);
}
/* everyone who (directly or indirectly) reports to id — used to block reporting loops */
function hrReportsChain(id) {
  const out = [], all = hrEmployees();
  for (let cur = all.find(e => e.id === id), i = 0; cur && cur.managerId && i < 20; i++) { out.push(cur.managerId); cur = all.find(e => e.id === cur.managerId); }
  return out;
}

/* ---------- leave administration ---------- */
function hrLeaveAdmin(body) {
  const fs = P.get("st") ?? "Pending", ft = P.get("type") || "", fe = P.get("emp") || "", ym = P.get("mo") || hrToday().slice(0, 7);
  const set = hrSettings(), all = hrGet(HRK.LEAVE);
  const list = all.filter(r => (!fs || r.status === fs) && (!ft || r.type === ft) && (!fe || r.staffId === fe)).sort((a, b) => (fs === "Pending" ? 1 : -1) * a.from.localeCompare(b.from));
  const nav2 = (k, v) => { const p = new URLSearchParams(location.search); p.set(k, v); nav("?" + p.toString()); };
  const emps = hrEmployees();
  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><h3 style="margin:0">Leave requests</h3>
        <div style="display:flex;gap:8px"><button class="abtn ghost sm" id="lvCsv">${IC.report} Export</button><button class="abtn sm" id="lvOnBehalf">${IC.plus} Record leave for an employee</button></div></div>
      <form id="obForm" class="inline-form hidden" style="margin-top:10px"><b>Record leave on behalf of an employee</b> <span class="sub2">e.g. a sick call — recorded as approved</span>
        <div class="grid-2"><div><label>Employee *</label><select name="emp" required>${emps.map(x => `<option value="${escA(x.id)}">${escA(x.name)}</option>`).join("")}</select></div>
          <div><label>Type *</label><select name="type">${set.leaveTypes.map(t => `<option value="${t.id}">${escA(t.name)}</option>`).join("")}</select></div>
          <div><label>From *</label><input type="date" name="from" required value="${hrToday()}"></div><div><label>To *</label><input type="date" name="to" required value="${hrToday()}"></div>
          <div style="grid-column:1/-1"><label>Note</label><input name="reason" maxlength="300"></div></div>
        <button class="abtn sm" style="margin-top:8px">Record</button></form>
      <div class="filter-bar" style="margin-top:10px">
        <div class="fb"><label>Status</label><select id="ls"><option value="">All</option>${["Pending", "Approved", "Rejected", "Cancelled"].map(s => `<option ${s === fs ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div class="fb"><label>Type</label><select id="lt"><option value="">All</option>${set.leaveTypes.map(t => `<option value="${t.id}" ${t.id === ft ? "selected" : ""}>${escA(t.name)}</option>`).join("")}</select></div>
        <div class="fb"><label>Employee</label><select id="le"><option value="">All</option>${emps.map(x => `<option value="${escA(x.id)}" ${x.id === fe ? "selected" : ""}>${escA(x.name)}</option>`).join("")}</select></div>
      </div>
      ${fs === "Pending" ? hrApprovalTable(list) : `<table class="tbl"><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Status</th><th>Decided by</th><th>Notes</th></tr></thead><tbody>
        ${list.map(r => `<tr><td><b>${escA(r.name)}</b></td><td><span class="hr-dot" style="background:${hrLeaveType(r.type).color}"></span>${escA(hrLeaveType(r.type).name)}</td>
          <td>${amsFmtDate(r.from)}${r.to !== r.from ? " – " + amsFmtDate(r.to) : ""}</td><td>${hrDays(r.days)}</td><td>${hrChip(r.status)}</td>
          <td class="sub2">${escA(r.decidedBy || "—")}${r.decidedAt ? " · " + amsFmtDate(r.decidedAt) : ""}</td>
          <td class="sub2">${escA(r.decisionNote || r.reason || "")}${(r.attachments || []).map(f => ` <a href="#" class="view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎</a>`).join("")}</td></tr>`).join("")
        || '<tr><td colspan="7"><div class="empty-state">No requests match.</div></td></tr>'}</tbody></table>`}
    </div>
    <div class="ams-card"><h3>Organisation calendar</h3>${hrCalendar(ym, hrLeaveEvents(all, true), "?v=hr&tab=leave&st=" + encodeURIComponent(fs))}</div>`;
  $ams("#ls", body).addEventListener("change", e => nav2("st", e.target.value));
  $ams("#lt", body).addEventListener("change", e => nav2("type", e.target.value));
  $ams("#le", body).addEventListener("change", e => nav2("emp", e.target.value));
  $ams("#lvOnBehalf", body).addEventListener("click", () => $ams("#obForm", body).classList.toggle("hidden"));
  $ams("#obForm", body).addEventListener("submit", (ev) => {
    ev.preventDefault(); const f = ev.target, emp = hrEmp(f.emp.value), days = hrWorkdays(f.from.value, f.to.value, false);
    if (!days) return alert("The selected dates contain no working days.");
    const now = new Date().toISOString();
    hrUpsert(HRK.LEAVE, { id: amsUid("lv"), staffId: emp.id, name: emp.name, type: f.type.value, from: f.from.value, to: f.to.value, half: false, days,
      reason: f.reason.value.trim(), status: "Approved", decidedBy: staff.name, decidedById: staff.id, decidedAt: now, decisionNote: "Recorded by HR",
      createdAt: now, history: [{ at: now, by: staff.name, action: "Recorded by HR" }] });
    if (emp.linked) amsNotify(emp.id, `HR recorded ${hrDays(days)} of ${hrLeaveType(f.type.value).name.toLowerCase()} for you (${amsFmtDate(f.from.value)} – ${amsFmtDate(f.to.value)})`, "admin.html?v=myhr&tab=leave");
    amsAudit(staff.name, "Leave recorded on behalf", `${emp.name}: ${hrLeaveType(f.type.value).name} ${f.from.value} → ${f.to.value}`);
    route();
  });
  $ams("#lvCsv", body).addEventListener("click", () => downloadCsv("kii-leave.csv", [["Employee", "Type", "From", "To", "Working days", "Status", "Decided by", "Decided at", "Reason"],
    ...list.map(r => [r.name, hrLeaveType(r.type).name, r.from, r.to, r.days, r.status, r.decidedBy || "", r.decidedAt || "", r.reason || ""])]));
  hrBindApprovals(body);
}

/* ---------- payroll ---------- */
function hrPayTotals(slips) {
  const by = {};
  slips.forEach(s => { const t = by[s.currency] = by[s.currency] || { n: 0, gross: 0, ded: 0, net: 0, cost: 0 }; t.n++; t.gross += s.gross; t.ded += s.totalDeductions; t.net += s.net; t.cost += s.employerCost; });
  return Object.keys(by).length ? `<table class="tbl"><thead><tr><th>Currency</th><th>Employees</th><th>Gross</th><th>Deductions</th><th>Net to pay</th><th>Total employer cost</th></tr></thead><tbody>
    ${Object.entries(by).map(([c, t]) => `<tr><td><b>${c}</b></td><td>${t.n}</td><td>${hrMoney(t.gross, c)}</td><td>${hrMoney(t.ded, c)}</td><td><b class="money-green">${hrMoney(t.net, c)}</b></td><td>${hrMoney(t.cost, c)}</td></tr>`).join("")}
    </tbody></table><div class="sub2">Currencies are never converted or added together.</div>` : '<div class="empty-state">No payslips.</div>';
}
function hrPayroll(body) {
  const period = P.get("pp") || hrToday().slice(0, 7);
  const emps = hrEmployees().filter(e => e.status !== "Left"), withPay = emps.filter(e => +e.pay?.base > 0);
  const slips = hrCurrentSlips().filter(s => s.period === period && (!s.replaces || Payslip.issued(s)));
  const drafts = slips.filter(s => s.status === "Draft"), issued = slips.filter(s => s.status === "Issued");
  const verified = slips.filter(s => s.status === "Verified");
  const set = hrSettings().payroll;
  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><div><h3 style="margin:0">Payroll — ${escA(hrMonthName(period))}</h3>
        <div class="sub2">${withPay.length} employee(s) with a salary · ${drafts.length} draft · ${verified.length} verified · ${issued.length} issued · social security ${set.ssEmployee}% employee / ${set.ssEmployer}% employer · tax ${set.taxRate}%</div></div>
        <div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
          <div class="fb"><label class="sub2">Pay period</label><input type="month" id="pp" value="${escA(period)}"></div>
          <button class="abtn ghost sm" id="genBtn">${IC.task} ${drafts.length ? "Refresh drafts" : "Generate drafts"}</button>
          <button class="abtn ghost sm" id="verifyBtn" ${drafts.length ? "" : "disabled"}>${IC.shield} Verify ${drafts.length || ""}</button>
          <button class="abtn sm" id="issueBtn" ${verified.length ? "" : "disabled"}>Issue ${verified.length || ""} payslip(s)</button>
          <button class="abtn ghost sm" id="bankCsv" ${issued.length + slips.filter(s => s.status === "Paid").length ? "" : "disabled"}>${IC.report} Bank transfer file</button></div></div>
      ${emps.length - withPay.length ? `<div class="hr-note" style="margin-top:10px">${emps.length - withPay.length} employee(s) have no salary set and are skipped: ${escA(emps.filter(e => !(+e.pay?.base > 0)).map(e => e.name).slice(0, 6).join(", "))}${emps.length - withPay.length > 6 ? "…" : ""}. Set pay in their profile.</div>` : ""}
      <table class="tbl" style="margin-top:12px"><thead><tr><th>Employee</th><th>Basic</th><th>Allowances</th><th>Overtime h</th><th>Bonus</th><th>Other deduction</th><th>Gross</th><th>Deductions</th><th>Net</th><th>Status</th><th></th></tr></thead><tbody>
      ${slips.sort((a, b) => a.name.localeCompare(b.name)).map(s => { const d = s.status === "Draft" && !s.inputs;
        return `<tr data-ps="${escA(s.id)}"><td><b>${escA(s.name)}</b><div class="sub2">${escA(s.jobTitle || "")}</div></td><td>${hrMoney(s.base, s.currency)}</td>
          <td>${hrMoney((s.allowances || []).reduce((t, a) => t + a.amount, 0), s.currency)}</td>
          <td>${d ? `<input type="number" min="0" step="0.5" class="ps-in" data-f="overtimeHours" value="${s.overtimeHours || ""}" style="width:70px">` : s.overtimeHours || "—"}</td>
          <td>${d ? `<input type="number" min="0" step="0.01" class="ps-in" data-f="bonus" value="${s.bonus || ""}" style="width:90px">` : s.bonus ? hrMoney(s.bonus, s.currency) : "—"}</td>
          <td>${d ? `<input type="number" min="0" step="0.01" class="ps-in" data-f="otherDeduction" value="${s.otherDeduction || ""}" style="width:90px">` : s.otherDeduction ? hrMoney(s.otherDeduction, s.currency) : "—"}</td>
          <td>${hrMoney(s.gross, s.currency)}</td><td>${hrMoney(s.totalDeductions, s.currency)}${s.unpaidDays ? `<div class="sub2">incl. ${s.unpaidDays} unpaid day(s)</div>` : ""}</td>
          <td><b class="money-green">${hrMoney(s.net, s.currency)}</b></td><td>${hrChip(s.status)}</td>
          <td style="white-space:nowrap"><button class="abtn ghost sm" data-psview="${escA(s.id)}">View</button>${d ? ` <button class="abtn ghost sm" data-psdel="${escA(s.id)}" title="Remove draft">×</button>` : ""}${s.status === "Verified" ? ` <button class="abtn ghost sm" data-psunv="${escA(s.id)}" title="Return to draft for correction">↩</button>` : ""}${s.status === "Issued" ? ` <button class="abtn ghost sm" data-pspaid="${escA(s.id)}" title="Mark as paid">✓ Paid</button>` : ""}</td></tr>`; }).join("")
        || `<tr><td colspan="11"><div class="empty-state">No payslips for this period yet. Click “Generate drafts” to calculate them from each employee's salary, allowances, approved unpaid leave and the payroll policy.</div></td></tr>`}
      </tbody></table></div>
    <div class="ams-card"><h3>Totals</h3>${hrPayTotals(slips)}</div>
    <div class="ams-card"><h3>How payroll works</h3><ol class="md-list">
      <li><b>Draft</b> — generated from salary + allowances, minus social security (${set.ssEmployee}% of basic), income tax (${set.taxRate}%), recurring deductions and approved <i>unpaid</i> leave (basic ÷ ${set.workDaysMonth} working days × days). Adjust overtime (at ${set.overtimeRate}×), bonuses or one-off deductions — totals recalculate instantly.</li>
      <li><b>Verify</b> — confirms the figures have been checked. Drafts can still be returned for correction; issuing requires verification first.</li>
      <li><b>Issue</b> — payslips lock and each employee is notified and can view or print theirs under My HR › Pay.</li>
      <li><b>Paid</b> — mark issued payslips as paid after the transfer. The <b>bank transfer file</b> exports only issued/paid slips using the banking snapshot taken at issue time.</li></ol></div>`;
  $ams("#pp", body).addEventListener("change", e => nav("?v=hr&tab=payroll&pp=" + e.target.value));
  $ams("#genBtn", body).addEventListener("click", () => {
    let n = 0;
    withPay.forEach(e => {
      const old = slips.find(s => s.staffId === e.id);
      if (old && (old.status !== "Draft" || old.inputs)) return;
      hrUpsert(HRK.SLIPS, { ...hrCalcSlip(e, period, old || {}), createdAt: new Date().toISOString(), by: staff.name }); n++;
    });
    amsAudit(staff.name, "Payroll drafts generated", `${hrMonthName(period)}: ${n} payslip(s)`);
    route();
  });
  $$ams(".ps-in", body).forEach(inp => inp.addEventListener("change", () => {
    const s = hrGet(HRK.SLIPS).find(x => x.id === inp.closest("tr").dataset.ps), e = hrEmp(s?.staffId);
    if (!s || !e || s.status !== "Draft") return;
    const extra = { overtimeHours: s.overtimeHours, bonus: s.bonus, otherDeduction: s.otherDeduction, otherLabel: s.otherLabel, [inp.dataset.f]: +inp.value || 0 };
    hrUpsert(HRK.SLIPS, { ...s, ...hrCalcSlip(e, period, extra), createdAt: s.createdAt, by: s.by });
    route();
  }));
  $ams("#verifyBtn", body).addEventListener("click", () => {
    const list = drafts;
    if (!list.length || !confirm(`Mark ${list.length} draft payslip(s) for ${hrMonthName(period)} as verified?`)) return;
    const now = new Date().toISOString();
    list.forEach(s => hrUpsert(HRK.SLIPS, { ...s, status: "Verified", verifiedAt: now, verifiedBy: staff.name }));
    amsAudit(staff.name, "Payroll verified", `${hrMonthName(period)}: ${list.length} payslip(s)`);
    route();
  });
  $ams("#issueBtn", body).addEventListener("click", () => {
    const list = verified;
    if (!list.length || !confirm(`Issue ${list.length} verified payslip(s) for ${hrMonthName(period)}? They lock and employees are notified.`)) return;
    const now = new Date().toISOString();
    list.forEach(s => { const e = hrEmp(s.staffId);
      hrUpsert(HRK.SLIPS, { ...s, status: "Issued", issuedAt: now, issuedBy: staff.name,
        bank: { name: e?.bank?.name || "", account: e?.bank?.account || "" } });
      if (amsGetStaff().some(x => x.id === s.staffId)) amsNotify(s.staffId, `Your payslip for ${hrMonthName(period)} is ready`, "admin.html?v=myhr&tab=pay"); });
    amsAudit(staff.name, "Payroll issued", `${hrMonthName(period)}: ${list.length} payslip(s)`);
    route();
  });
  $ams("#bankCsv", body).addEventListener("click", () => downloadCsv(`kii-payroll-${period}.csv`, [["Employee", "Employee no.", "Bank", "Account", "Net pay", "Currency", "Status"],
    ...slips.filter(s => s.status === "Issued" || s.status === "Paid")
      .map(s => [s.name, s.employeeNo, s.bank?.name || "", s.bank?.account || "", s.net, s.currency, s.status])]));
  $$ams("[data-psview]", body).forEach(b => b.addEventListener("click", () => hrPrintSlip(slips.find(s => s.id === b.dataset.psview))));
  $$ams("[data-psdel]", body).forEach(b => b.addEventListener("click", () => {
    if (!confirm("Remove this draft payslip?")) return;
    hrSave(HRK.SLIPS, hrGet(HRK.SLIPS).filter(s => s.id !== b.dataset.psdel)); route();
  }));
  $$ams("[data-psunv]", body).forEach(b => b.addEventListener("click", () => {
    const s = hrGet(HRK.SLIPS).find(x => x.id === b.dataset.psunv);
    if (!s || s.status !== "Verified" || !confirm(`Return ${s.name}'s payslip to draft for correction?`)) return;
    hrUpsert(HRK.SLIPS, { ...s, status: "Draft", verifiedAt: undefined, verifiedBy: undefined });
    amsAudit(staff.name, "Payslip returned to draft", `${hrMonthName(period)}: ${s.name}`);
    route();
  }));
  $$ams("[data-pspaid]", body).forEach(b => b.addEventListener("click", () => {
    const s = hrGet(HRK.SLIPS).find(x => x.id === b.dataset.pspaid);
    if (!s || s.status !== "Issued" || !confirm(`Mark ${s.name}'s payslip (${hrMoney(s.net, s.currency)}) as paid?`)) return;
    hrUpsert(HRK.SLIPS, { ...s, status: "Paid", paidAt: new Date().toISOString(), paidBy: staff.name });
    amsAudit(staff.name, "Payslip marked paid", `${hrMonthName(period)}: ${s.name}`);
    route();
  }));
}

/* ---------- policies ---------- */
function hrPolicies(body) {
  const s = hrSettings();
  const ladderTxt = s.ladder.map(t => `# ${t.name}\n` + t.levels.map(l => `${l.code} | ${l.title} | ${l.expect}`).join("\n")).join("\n\n");
  const holTxt = (s.holidays || []).map(h => `${h.date || h.md} ${h.name}`).join("\n");
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  body.innerHTML = `
    <form id="polForm">
    <div class="ams-card"><h3>Leave types &amp; entitlements <span class="sub2">days per calendar year · blank = no limit</span></h3>
      <table class="tbl" id="ltTable"><thead><tr><th>Name</th><th>Days / year</th><th>Paid</th><th>Carry-over max</th><th>Notice days</th><th>Certificate after (days)</th><th>Pro-rata</th><th>Not absence</th><th>Colour</th><th></th></tr></thead><tbody>
      ${s.leaveTypes.map(t => hrLtRow(t)).join("")}</tbody></table>
      <button type="button" class="abtn ghost sm" id="ltAdd" style="margin-top:8px">${IC.plus} Add leave type</button>
      <div class="sub2" style="margin-top:6px">“Pro-rata” reduces the entitlement in the year someone joins. “Not absence” (e.g. remote work) is tracked but does not show the person as out.</div></div>
    <div class="grid-2col">
      <div class="ams-card"><h3>Working week &amp; holidays</h3>
        <label class="sub2">Weekend days</label><div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 12px">${days.map((d, i) => `<label class="inline-check"><input type="checkbox" name="wk" value="${i}" ${s.weekend.includes(i) ? "checked" : ""}> ${d}</label>`).join("")}</div>
        <label class="sub2">Public holidays — one per line: <code>MM-DD Name</code> repeats every year, <code>YYYY-MM-DD Name</code> is a one-off (use it for Eid and other lunar holidays)</label>
        <textarea name="holidays" rows="10" style="width:100%">${escA(holTxt)}</textarea>
        <label class="sub2" style="display:block;margin-top:10px">Probation period (months)</label><input type="number" name="probation" min="0" max="12" value="${s.probationMonths}"></div>
      <div class="ams-card"><h3>Payroll rules</h3><div class="inline-form" style="margin:0"><div class="grid-2">
        <div><label>Social security — employee %</label><input type="number" name="ssEmployee" step="0.1" min="0" value="${s.payroll.ssEmployee}"></div>
        <div><label>Social security — employer %</label><input type="number" name="ssEmployer" step="0.1" min="0" value="${s.payroll.ssEmployer}"></div>
        <div><label>Income tax % (flat)</label><input type="number" name="taxRate" step="0.1" min="0" value="${s.payroll.taxRate}"></div>
        <div><label>Working days per month</label><input type="number" name="workDaysMonth" min="1" max="31" value="${s.payroll.workDaysMonth}"></div>
        <div><label>Overtime multiplier</label><input type="number" name="overtimeRate" step="0.25" min="1" value="${s.payroll.overtimeRate}"></div>
        <div><label>Standard monthly hours for overtime</label><input type="number" name="standardHours" min="1" step="0.01" value="${s.payroll.standardHours || ""}" placeholder="Working days × 8"></div></div>
        <div class="sub2" style="margin-top:8px">Check these rates against current labour, tax and social-security regulations and your contracts before issuing payslips.</div></div>
        <h3 style="margin-top:16px">Departments</h3><textarea name="departments" rows="6" style="width:100%">${escA(s.departments.join("\n"))}</textarea>
        <h3 style="margin-top:12px">Contract types</h3><textarea name="contractTypes" rows="4" style="width:100%">${escA(s.contractTypes.join("\n"))}</textarea></div>
    </div>
    <div class="ams-card"><h3>Career ladder</h3><div class="sub2">A line starting with <code>#</code> names a track; each following line is <code>CODE | Title | What is expected at this level</code>.</div>
      <textarea name="ladder" rows="14" style="width:100%;font-family:ui-monospace,monospace;font-size:.8rem;margin-top:6px">${escA(ladderTxt)}</textarea></div>
    <div style="display:flex;gap:8px;margin-bottom:20px"><button class="abtn">Save policies</button><button type="button" class="abtn ghost" id="polReset">Restore defaults</button></div>
    </form>`;
  $ams("#ltAdd", body).addEventListener("click", () => $ams("#ltTable tbody", body).insertAdjacentHTML("beforeend", hrLtRow({ id: "", name: "", days: 5, paid: true, color: "#0ea5e9" })));
  $ams("#ltTable", body).addEventListener("click", e => { if (e.target.closest("[data-ltdel]")) e.target.closest("tr").remove(); });
  $ams("#polForm", body).addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target;
    const types = $$ams("#ltTable tbody tr", body).map(tr => { const v = n => tr.querySelector(`[name=${n}]`); const name = v("ltName").value.trim(); if (!name) return null;
      const num = n => v(n).value === "" ? null : +v(n).value;
      return { id: tr.dataset.id || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || amsUid("lt"), name, days: num("ltDays"), paid: v("ltPaid").checked,
        carry: num("ltCarry") || 0, notice: num("ltNotice") || 0, docAfter: num("ltDoc") || 0, accrue: v("ltAccrue").checked, notLeave: v("ltNot").checked, color: v("ltColor").value };
    }).filter(Boolean);
    if (new Set(types.map(t => t.id)).size !== types.length) return alert("Two leave types have the same name — please make each name unique.");
    const holidays = hrLines(f.holidays.value).map(l => { const m = /^(\d{4}-\d{2}-\d{2}|\d{2}-\d{2})\s+(.+)$/.exec(l); return m ? (m[1].length === 5 ? { md: m[1], name: m[2] } : { date: m[1], name: m[2] }) : null; });
    if (holidays.some(h => !h)) return alert("Each holiday line must start with MM-DD or YYYY-MM-DD followed by the name.");
    const ladder = []; let cur = null, bad = false;
    hrLines(f.ladder.value).forEach(l => { if (l.startsWith("#")) { cur = { id: l.slice(1).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: l.slice(1).trim(), levels: [] }; ladder.push(cur); }
      else { const [code, title, expect] = l.split("|").map(x => x.trim()); if (!cur || !code || !title) bad = true; else cur.levels.push({ code, title, expect: expect || "" }); } });
    if (bad || !ladder.length || ladder.some(t => !t.levels.length)) return alert("Career ladder: start each track with “# Track name” and list levels as “CODE | Title | Expectation”.");
    hrSave(HRK.SET, { leaveTypes: types, weekend: $$ams("[name=wk]:checked", body).map(c => +c.value), holidays, probationMonths: +f.probation.value || 0,
      payroll: Object.fromEntries(["ssEmployee", "ssEmployer", "taxRate", "workDaysMonth", "overtimeRate", "standardHours"].map(k => [k, +f[k].value || 0])),
      departments: hrLines(f.departments.value), contractTypes: hrLines(f.contractTypes.value), ladder, updatedBy: staff.name, updatedAt: new Date().toISOString() });
    amsAudit(staff.name, "HR policies updated", `${types.length} leave types · ${holidays.length} holidays · ${ladder.length} career tracks`);
    alert("Policies saved."); route();
  });
  $ams("#polReset", body).addEventListener("click", () => {
    if (!confirm("Restore every HR policy to the defaults? Leave requests, payslips and employee data are not affected.")) return;
    localStorage.removeItem(HRK.SET); amsAudit(staff.name, "HR policies reset to defaults", ""); route();
  });
}
const hrLtRow = t => `<tr data-id="${escA(t.id || "")}">
  <td><input name="ltName" value="${escA(t.name)}" maxlength="60" style="width:100%"></td>
  <td><input name="ltDays" type="number" min="0" step="0.5" value="${t.days ?? ""}" style="width:70px"></td>
  <td><input name="ltPaid" type="checkbox" ${t.paid !== false ? "checked" : ""}></td>
  <td><input name="ltCarry" type="number" min="0" value="${t.carry || ""}" style="width:60px"></td>
  <td><input name="ltNotice" type="number" min="0" value="${t.notice || ""}" style="width:60px"></td>
  <td><input name="ltDoc" type="number" min="0" value="${t.docAfter || ""}" style="width:60px"></td>
  <td><input name="ltAccrue" type="checkbox" ${t.accrue ? "checked" : ""}></td>
  <td><input name="ltNot" type="checkbox" ${t.notLeave ? "checked" : ""}></td>
  <td><input name="ltColor" type="color" value="${escA(t.color || "#64748b")}"></td>
  <td><button type="button" class="abtn ghost sm" data-ltdel title="Remove">×</button></td></tr>`;
