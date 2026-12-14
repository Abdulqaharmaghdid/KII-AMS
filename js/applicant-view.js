/* ===== applicant-view.js — per-applicant record view (all tabs); extracted from js/admin.js, same global scope ===== */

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
  /* possible duplicates: same passport (strong) or same full name under a different email */
  const dupes = blindReview() ? [] : amsGetApplicants().filter(x => x.id !== a.id && (
    (a.applicantInfo?.passport && x.applicantInfo?.passport &&
      String(x.applicantInfo.passport).replace(/\s/g, "").toLowerCase() === String(a.applicantInfo.passport).replace(/\s/g, "").toLowerCase()) ||
    (a.applicantName && x.applicantName && String(x.applicantName).trim().toLowerCase() === String(a.applicantName).trim().toLowerCase() &&
      String(x.applicantEmail || "").toLowerCase() !== String(a.applicantEmail || "").toLowerCase())));

  el.innerHTML = `
    <div class="crumbs"><a href="?v=applicants">Applicants</a><span class="sep">›</span><b>${escA(a.name)}</b></div>
    <div class="app-banner">
      <div class="logo">${!blindReview() && a.applicantInfo?.photoFileId ? `<img class="app-photo" data-photo="${escA(a.applicantInfo.photoFileId)}" alt="Applicant photo">` : `<span style="color:#22c55e">${IC.leaf}</span>${escA(a.logoText || a.name.slice(0, 2).toUpperCase())}`}</div>
      <div class="who">
        <h2>${escA(a.name)} ${chipStatus(a.status)}
          ${a.outcome ? `<span class="chip" style="background:${OUTCOME_COLORS[a.outcome]}22;color:${OUTCOME_COLORS[a.outcome]}">${a.outcome}</span>` : ""}
          <span class="scope-badge ${a.inScope ? "scope-in" : "scope-out"}">${a.inScope ? "In scope" : "Out of scope"}</span>
          ${a.archived ? '<span class="chip chip-inactive">Archived</span>' : ""}
        </h2>
        <div class="tag">${escA(a.tagline || "")}${a.applicantName && !blindReview() ? " — " + escA(a.applicantName) : ""}</div>
        ${dupes.length ? `<div class="sub2" style="margin:6px 0 0;color:#b45309">⚠ Possible duplicate — also filed by ${dupes.map(d => `<a href="?v=applicant&id=${encodeURIComponent(d.id)}">${escA(d.name)}</a>`).join(", ")}${a.applicantInfo?.passport && dupes.some(d => String(d.applicantInfo?.passport || "").replace(/\s/g, "").toLowerCase() === String(a.applicantInfo.passport).replace(/\s/g, "").toLowerCase()) ? " (same passport no.)" : ""}</div>` : ""}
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
        ${a.outcome ? `<a class="abtn ghost sm" href="#" id="letterBtn2">${IC.doc} Decision Letter</a>` : ""}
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
        ${can("edit_applicants") ? `<a class="abtn ghost sm" href="#" id="archiveBtn" title="Archived cases are hidden from the working list but keep their full record">${a.archived ? "↩ Restore" : "Archive"}</a>` : ""}
      </div>
    </div>
    <div class="ams-tabs">${tabs}</div>
    ${tab === "overview" ? workflowStepper(a) : ""}
    <div id="tabBody"></div>`;

  $ams("#letterBtn2")?.addEventListener("click", (e) => { e.preventDefault(); printDecisionLetter(a); });
  $ams("#archiveBtn")?.addEventListener("click", (e) => {
    e.preventDefault();
    const on = !a.archived;
    if (on && !amsIsTerminal(a) && !confirm(`"${a.name}" is still an open case. Archive it anyway?`)) return;
    a.archived = on;
    touch(a, { icon: "doc", title: on ? "Case archived" : "Case restored", desc: on ? "Hidden from the working list — filter by Archived to see it" : "Returned to the working list" });
    saveAndReload(a);
  });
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
    const ooo = name && amsIsOOO(name);
    if (ooo && !confirm(`${name} is ${ooo}. Assign this case to them anyway?`)) { asg.value = a.assignedToName || ""; return; }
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
        <td>${evaluation ? `<label><input type="checkbox" data-ms="${m.id}" aria-label="${escA(m.label)}" ${m.done ? "checked" : ""} ${can("edit_applicants") || can("manage_tasks") ? "" : "disabled"}> ${m.done ? "Completed" : "Pending"}</label>${m.done && m.date ? `<small class="sub2">${amsFmtDate(m.date)}</small>` : ""}` : chipStatus(m.status)}</td><td>${evaluation ? escA(m.owner)
          : (!evaluation && m.due && daysUntil(m.due) < 0 && m.status !== "Approved" ? `<span class="chip chip-overdue">Overdue</span> ${amsFmtDate(m.due)}` : amsFmtDate(m.due))}</td></tr>`).join("") || '<tr><td colspan="4">No milestones planned yet.</td></tr>'}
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
        <div class="sub2">Tip: type <b>@name</b> to notify a team member.</div>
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
    amsNotifyMentions(f.title.value + " " + f.desc.value, `admin.html?v=applicant&id=${encodeURIComponent(a.id)}&tab=activity`, staff.id);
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
  /* the applicant sees scheduled/rescheduled meetings in their dashboard Notifications card */
  const notifyApplicantMeeting = (m, headline, extra = "") => {
    const when = amsFmtDate(m.date) + (m.timeStart ? " " + m.timeStart : "") + (m.timeEnd ? "–" + m.timeEnd : "");
    const where = m.mode === "Online" ? (m.link ? "Online — link on your dashboard" : "Online")
      : m.mode === "Hybrid" ? `Hybrid${m.location ? " — " + m.location : ""}` : (m.location || "Venue to be confirmed");
    const rec = { appId: a.id, appName: a.name, to: a.applicantEmail || a.portalData?.email || "applicant",
      subject: `${headline}: ${m.title}`, tpl: "Meeting invitation",
      body: `Dear ${a.applicantName || "Applicant"},\n\n${headline.toLowerCase() === "meeting invitation" ? "You are invited to a meeting with the KII team." : headline}\n\n"${m.title}"\n${when}\n${where}${extra ? "\n" + extra : ""}\n\nSee your dashboard for details.${m.link ? "\nJoin link: " + m.link : ""}\n\nBest regards,\nKII Team`,
      by: staff.name, kind: "meeting" };
    amsLogMessage(rec);
    (a.messages = a.messages || []).unshift({ ...rec, date: new Date().toISOString() });
  };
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
        notifyApplicantMeeting(m, "Meeting rescheduled", `Reason: ${reason}`);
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
    notifyApplicantMeeting({ title: f.title.value, date: newDate, timeStart: newStart, timeEnd: newEnd,
      mode: f.mode.value, link: f.link.value.trim(), location: f.location.value }, "Meeting invitation");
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
        <td>${daysUntil(t.due) < 0 && t.status !== "Completed" ? `<span class="chip chip-overdue">Overdue</span> ${amsFmtDate(t.due)}` : amsFmtDate(t.due)}${t.dueTime ? ` <span class="sub2">${escA(t.dueTime)}</span>` : ""}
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
    <div class="ams-card pr-guide"><h3>How milestones work</h3>
      <ol>
        <li><b>Plan</b> — staff define deliverables, due dates and an optional funding tranche for each milestone.</li>
        <li><b>Report</b> — the applicant submits a progress report from their portal when a milestone is reached.</li>
        <li><b>Review</b> — staff approve the report (releasing the tranche) or send it back with changes.</li>
        <li><b>Overdue</b> — an unapproved milestone past its due date is flagged red here and on the dashboard.</li>
      </ol>
    </div>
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
        <td>${m.status !== "Approved" && daysUntil(m.due) < 0 ? `<span class="chip chip-overdue">Overdue</span> ${amsFmtDate(m.due)}` : amsFmtDate(m.due)}</td>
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

/* printable decision letter on KII letterhead — approval, conditional or rejection */
function printDecisionLetter(a) {
  const oc = a.outcome || "Pending Decision";
  const d = (a.decisions || [])[0] || {};
  const approved = APPROVED_OUTCOMES.includes(oc);
  const rejected = ["Rejected", "Out of Scope"].includes(oc);
  const bodyText = approved
    ? `We are pleased to inform you that your project <b>${escA(a.name)}</b> has been <b>${escA(oc.toLowerCase())}</b> under the KII Innovation Program.`
    : rejected
    ? `After careful review, we regret to inform you that your project <b>${escA(a.name)}</b> has not been selected for support under the KII Innovation Program${oc === "Out of Scope" ? ", as it falls outside the program's scope" : ""}.`
    : `This letter confirms the decision <b>${escA(oc)}</b> for your project <b>${escA(a.name)}</b> under the KII Innovation Program.`;
  const conds = (a.conditions || []).map(c => `<li>${escA(c.text)}</li>`).join("");
  const w = window.open("", "_blank");
  if (!w) return alert("Please allow pop-ups to print the letter.");
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Decision letter — ${escA(a.name)}</title>
  <style>
    body{font:14px/1.7 'Segoe UI',Arial,sans-serif;color:#14202b;margin:0;padding:40px 48px}
    .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #166e4a;padding-bottom:14px}
    .hd img{height:56px}.hd .rt{text-align:right;font-size:12px;color:#64748b}
    .ref{display:flex;justify-content:space-between;margin:26px 0;font-size:.85rem;color:#475569}
    h1{font-size:1.3rem;color:#0a2c1e;margin:24px 0 14px}
    .box{border:1.5px solid ${approved ? "#166e4a" : rejected ? "#dc2626" : "#b45309"};border-radius:10px;padding:18px 22px;margin:18px 0;background:${approved ? "#f0faf4" : rejected ? "#fef2f2" : "#fffbeb"}}
    .box b{color:${approved ? "#166e4a" : rejected ? "#dc2626" : "#b45309"}}
    ol{margin:8px 0 8px 22px}
    .sigs{display:flex;gap:60px;margin-top:80px}.sig{flex:1;border-top:1.5px solid #14202b;padding-top:8px;font-size:.82rem;color:#475569}
    .sig b{display:block;font-size:.95rem;color:#14202b}
    .foot{margin-top:44px;border-top:1px solid #e2e8f0;padding-top:10px;font-size:.72rem;color:#94a3b8;text-align:center}
    @media print{body{padding:14mm}.printbtn{display:none}}
    .printbtn{margin-top:26px;padding:10px 26px;background:#166e4a;color:#fff;border:0;border-radius:8px;font-size:.9rem;cursor:pointer}
  </style></head><body>
  <div class="hd"><img src="${location.origin}/asset/kii_logocl.png" alt="KII">
    <div class="rt">Kurdistan Innovation Institute<br>Innovation Program — Official Decision</div></div>
  <div class="ref"><span>Ref: ${escA(a.applicantCode || a.id)}</span><span>Date: ${amsFmtDate(new Date().toISOString())}</span></div>
  <div>To: <b>${escA(a.applicantName || "Applicant")}</b><br>Project: <b>${escA(a.name)}</b></div>
  <h1>Decision Notification Letter</h1>
  <p>Dear ${escA(a.applicantName || "Applicant")},</p>
  <p>Thank you for your application to the KII Innovation Program. ${bodyText}</p>
  <div class="box"><b>Decision:</b> ${escA(oc)}${d.by ? `<div style="font-size:.85rem;margin-top:6px">Recorded by ${escA(d.by)} on ${amsFmtDate(d.date)}</div>` : ""}</div>
  ${d.notes ? `<p><b>Notes:</b> ${escA(d.notes).replace(/\n/g, "<br>")}</p>` : ""}
  ${conds ? `<p><b>${oc === "Conditionally Approved" ? "Conditions of approval:" : "Conditions:"}</b></p><ol>${conds}</ol>` : ""}
  ${approved ? `<p>Our team will contact you shortly to begin the support planning phase. Congratulations and welcome to the program.</p>` : ""}
  ${rejected ? `<p>This decision does not prevent you from applying again in a future call. We wish you success with your innovation journey.</p>` : ""}
  <p>Sincerely,</p>
  <div class="sigs">
    <div class="sig"><b>${escA(staff?.name || "")}</b>Program Officer</div>
    <div class="sig"><b></b>Applicant acknowledgement (signature &amp; date)</div>
  </div>
  <button class="printbtn" onclick="window.print()">Print letter</button>
  <div class="foot">Kurdistan Innovation Institute — ${escA(a.applicantCode || a.id)} — generated ${amsFmtDateTime(new Date().toISOString())}</div>
  </body></html>`);
  w.document.close();
}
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
        <div style="display:flex;gap:8px">
          ${a.outcome ? `<a class="abtn ghost sm" href="#" id="letterBtn">${IC.doc} Decision Letter</a>` : ""}
          ${can("make_decisions") ? `<button class="abtn sm" id="toggleDecForm">${IC.plus} Record Decision</button>` : ""}
        </div></div>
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
  $ams("#letterBtn", body)?.addEventListener("click", (e) => { e.preventDefault(); printDecisionLetter(a); });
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
    .concat(names.map(n => `<option value="${escA(n)}" ${n === current ? "selected" : ""}>${escA(n)}${amsIsOOO(n) ? " — on leave" : ""}</option>`));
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

