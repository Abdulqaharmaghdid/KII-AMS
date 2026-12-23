/* ===== Recruitment: vacancies → public careers page → pipeline → interviews & scorecards → offer → onboarding =====
   Loaded after hr.js and before admin.js. Candidates apply on careers.html (no account); the server stores
   their CV under hr/cand/<id>/ and only recruiters and the job's hiring manager can open it. */

const REC_STAGES = ["Applied", "Screening", "Interview", "Assessment", "Offer", "Hired", "Rejected"];
const REC_COLORS = { Applied: "#64748b", Screening: "#2563eb", Interview: "#7c3aed", Assessment: "#0891b2", Offer: "#d97706", Hired: "#16a34a", Rejected: "#dc2626" };
const REC_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Consultancy"];
const REC_WORKPLACE = ["On-site", "Hybrid", "Remote"];
const REC_CRITERIA = ["Role skills", "Experience", "Problem solving", "Communication", "Values & culture add"];
const REC_RECOMMEND = ["Strong yes", "Yes", "No", "Strong no"];
const REC_ONBOARD = ["Offer letter signed", "Contract signed", "ID & certificates collected", "Bank details received",
  "System account created (Team & Roles)", "Equipment & workspace ready", "Welcome / orientation session", "Buddy assigned", "30-60-90 day plan agreed"];

/* share links go to the public careers site: window.KII_PUBLIC_URL (set in admin.html) wins so
   staff on a private server still hand out the public address; otherwise the current origin */
const recCareersUrl = id => (String(window.KII_PUBLIC_URL || "").replace(/\/+$/, "") || new URL(".", location.href).href.replace(/\/+$/, "")) +
  "/careers.html" + (id ? "?job=" + encodeURIComponent(id) : "");
const recJob = id => hrGet(HRK.JOBS).find(j => j.id === id) || null;
const recCand = id => hrGet(HRK.CANDS).find(c => c.id === id) || null;
const recStageChip = s => `<span class="chip" style="background:${REC_COLORS[s] || "#64748b"}1f;color:${REC_COLORS[s] || "#64748b"}">${escA(s)}</span>`;
const recStars = n => `<span class="hr-stars">${"★".repeat(+n || 0)}${"☆".repeat(5 - (+n || 0))}</span>`;
const recDaysIn = c => Math.max(0, Math.floor((Date.now() - new Date((c.history || []).slice(-1)[0]?.at || c.appliedAt)) / 86400000));
const recCanEdit = c => hrRecruits() || recJob(c.jobId)?.hiringManagerId === staff.id;
async function recCopy(text) {
  try { await navigator.clipboard.writeText(text); alert("Link copied:\n" + text); } catch { prompt("Copy this link:", text); }
}
function recMoveStage(c, stage, note) {
  if (c.stage === stage) return;
  const prev = c.stage;
  c.stage = stage;
  (c.history = c.history || []).push({ stage, from: prev, at: new Date().toISOString(), by: staff.name, note: note || "" });
  if (stage === "Rejected") c.rejectReason = note || "";
  if (stage === "Hired") c.hiredAt = new Date().toISOString();
  hrUpsert(HRK.CANDS, c);
  const job = recJob(c.jobId);
  if (job?.hiringManagerId && job.hiringManagerId !== staff.id) amsNotify(job.hiringManagerId, `${c.name} moved to ${stage} for "${job.title}"`, "admin.html?v=hr&tab=candidate&id=" + c.id);
  amsAudit(staff.name, "Candidate moved", `${c.name} (${c.jobTitle}): ${prev} → ${stage}`);
}

/* ---------- vacancies ---------- */
function recJobs(body) {
  const jobs = hrGet(HRK.JOBS).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const cands = hrGet(HRK.CANDS);
  body.innerHTML = `
    <div class="ams-card">
      <div class="page-head-row"><div><h3 style="margin:0">Vacancies</h3><div class="sub2">Publish a vacancy, share its link — candidates apply with their CV and cover letter on the public careers page.</div></div>
        <div style="display:flex;gap:8px"><button class="abtn ghost sm" id="shareAll">${IC.doc} Copy careers page link</button>
          <button class="abtn ghost sm" id="exportJobs" title="Download jobs.json for a static careers site">${IC.doc} Export careers file</button>
          <button class="abtn sm" data-go="?v=hr&tab=job&id=new">${IC.plus} New vacancy</button></div></div>
      <table class="tbl" style="margin-top:12px"><thead><tr><th>Position</th><th>Department</th><th>Type</th><th>Closing</th><th>Applicants</th><th>Status</th><th>Share</th><th></th></tr></thead><tbody>
      ${jobs.map(j => { const n = cands.filter(c => c.jobId === j.id), act = n.filter(c => !["Hired", "Rejected"].includes(c.stage)).length;
        const expired = j.status === "Open" && j.closing && j.closing < hrToday();
        return `<tr><td><b>${escA(j.title)}</b><div class="sub2">${escA(j.location || "")}${j.workplace ? " · " + escA(j.workplace) : ""}${j.hiringManagerId ? " · HM: " + escA(hrName(j.hiringManagerId)) : ""}</div></td>
          <td>${escA(j.department || "—")}</td><td>${escA(j.type || "—")}</td><td>${j.closing ? amsFmtDate(j.closing) : "Open until filled"}${expired ? '<div class="sub2" style="color:#dc2626">closed for applicants</div>' : ""}</td>
          <td><a href="?v=hr&tab=pipeline&job=${encodeURIComponent(j.id)}"><b>${n.length}</b> total · ${act} active</a></td><td>${hrChip(j.status)}</td>
          <td style="white-space:nowrap">${j.status === "Open" ? `<button class="abtn ghost sm" data-copy="${escA(j.id)}" title="Copy application link">🔗 Copy link</button>
            <a class="abtn ghost sm" href="${escA(recCareersUrl(j.id))}" target="_blank" rel="noopener" title="Preview">↗</a>` : '<span class="sub2">Publish to share</span>'}</td>
          <td style="white-space:nowrap"><button class="abtn ghost sm" data-go="?v=hr&tab=job&id=${encodeURIComponent(j.id)}">Edit</button>
            <button class="abtn ghost sm" data-jstat="${escA(j.id)}">${j.status === "Open" ? "Close" : "Publish"}</button></td></tr>`; }).join("")
        || '<tr><td colspan="8"><div class="empty-state">No vacancies yet — create the first one.</div></td></tr>'}</tbody></table></div>
    <div class="ams-card"><h3>How hiring works</h3><ol class="md-list">
      <li><b>Create the vacancy</b> with a clear role description, requirements and a hiring manager, then <b>Publish</b>.</li>
      <li><b>Share the link</b> on LinkedIn, social media, universities or by email — each vacancy has its own application link.</li>
      <li><b>Review candidates</b> on the pipeline board: screen, interview with structured scorecards, assess, then make an offer.</li>
      <li><b>Hire &amp; onboard</b> — the onboarding checklist and “Create employee profile” move the new hire straight into HR.</li></ol>
      <div class="sub2" style="margin-top:8px"><b>Publishing to a static site (e.g. GitHub Pages):</b> the careers page reaches this server when it is deployed and
      <code>window.KII_API_BASE</code> is set in <code>careers.html</code>. Without a server, click <b>Export careers file</b>, commit the downloaded
      <code>jobs.json</code> to the site root, and set <code>window.KII_CAREERS_EMAIL</code> — candidates then see real vacancies and apply by a pre-filled email.</div></div>`;
  $ams("#shareAll", body).addEventListener("click", () => recCopy(recCareersUrl()));
  $ams("#exportJobs", body).addEventListener("click", () => {
    /* same public field set and salary rule as GET /api/jobs in server.cjs */
    const FIELDS = ["id", "title", "department", "location", "type", "workplace", "level", "openings", "closing", "about",
      "responsibilities", "requirements", "niceToHave", "benefits", "questions", "postedAt", "salaryMin", "salaryMax", "currency", "showSalary"];
    const data = hrGet(HRK.JOBS).filter(j => j.status === "Open" && (!j.closing || j.closing >= hrToday())).map(j => {
      const o = Object.fromEntries(FIELDS.filter(f => f in j).map(f => [f, j[f]]));
      if (!j.showSalary) { delete o.salaryMin; delete o.salaryMax; }
      return o;
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "jobs.json"; a.click(); URL.revokeObjectURL(a.href);
    amsAudit(staff.name, "Careers file exported", `${data.length} open vacancy(ies) written to jobs.json`);
    alert(`jobs.json downloaded (${data.length} open vacancies).\n\nCommit it to the site root next to careers.html so the static careers page can list these positions.`);
  });
  $$ams("[data-copy]", body).forEach(b => b.addEventListener("click", () => recCopy(recCareersUrl(b.dataset.copy))));
  $$ams("[data-jstat]", body).forEach(b => b.addEventListener("click", () => {
    const j = recJob(b.dataset.jstat); if (!j) return;
    j.status = j.status === "Open" ? "Closed" : "Open";
    if (j.status === "Open") { j.postedAt = j.postedAt || new Date().toISOString(); if (j.closing && j.closing < hrToday()) j.closing = ""; }
    hrUpsert(HRK.JOBS, j); amsAudit(staff.name, j.status === "Open" ? "Vacancy published" : "Vacancy closed", j.title); route();
  }));
}

function recJobEdit(body) {
  const id = P.get("id"), isNew = id === "new", j = isNew ? { status: "Draft", type: "Full-time", workplace: "On-site", openings: 1, currency: "USD" } : recJob(id);
  if (!j) { body.innerHTML = '<div class="ams-card"><div class="empty-state">Vacancy not found.</div></div>'; return; }
  const set = hrSettings();
  const opt = (list, v) => list.map(o => { const [val, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${escA(val)}" ${String(val) === String(v ?? "") ? "selected" : ""}>${escA(l)}</option>`; }).join("");
  body.innerHTML = `
    <div class="crumbs"><a href="?v=hr&tab=jobs">Vacancies</a><span class="sep">›</span><b>${isNew ? "New vacancy" : escA(j.title)}</b></div>
    <form id="jobEdit" class="ams-card">
      <div class="inline-form" style="margin:0"><div class="grid-2">
        <div style="grid-column:1/-1"><label>Job title *</label><input name="title" required maxlength="120" value="${escA(j.title || "")}" placeholder="e.g. Innovation Program Officer"></div>
        <div><label>Department</label><select name="department"><option value="">—</option>${opt(set.departments, j.department)}</select></div>
        <div><label>Hiring manager <span class="sub2">sees these candidates</span></label><select name="hiringManagerId"><option value="">—</option>${opt(amsGetStaff().filter(s => s.active !== false).map(s => [s.id, s.name]), j.hiringManagerId)}</select></div>
        <div><label>Location</label><input name="location" maxlength="120" value="${escA(j.location || "")}" placeholder="Erbil, Kurdistan Region"></div>
        <div><label>Workplace</label><select name="workplace">${opt(REC_WORKPLACE, j.workplace)}</select></div>
        <div><label>Employment type</label><select name="type">${opt(REC_TYPES, j.type)}</select></div>
        <div><label>Level</label><select name="level"><option value="">—</option>${opt(set.ladder.flatMap(t => t.levels.map(l => [l.code, `${l.code} — ${l.title}`])), j.level)}</select></div>
        <div><label>Openings</label><input type="number" name="openings" min="1" max="50" value="${escA(j.openings || 1)}"></div>
        <div><label>Closing date <span class="sub2">blank = open until filled</span></label><input type="date" name="closing" value="${escA(j.closing || "")}"></div>
        <div><label>Salary range (monthly)</label><div style="display:flex;gap:6px"><input type="number" name="salaryMin" min="0" placeholder="min" value="${escA(j.salaryMin || "")}">
          <input type="number" name="salaryMax" min="0" placeholder="max" value="${escA(j.salaryMax || "")}"><select name="currency" style="max-width:90px">${opt(["USD", "IQD"], j.currency)}</select></div>
          <label class="inline-check"><input type="checkbox" name="showSalary" ${j.showSalary ? "checked" : ""}> Show salary range on the careers page</label></div>
        <div><label>Status</label><select name="status">${opt([["Draft", "Draft — not visible"], ["Open", "Open — accepting applications"], ["Closed", "Closed"]], j.status)}</select></div>
        <div style="grid-column:1/-1"><label>About the role *</label><textarea name="about" rows="4" required maxlength="3000" placeholder="Why this role exists and the impact it has">${escA(j.about || "")}</textarea></div>
        <div><label>Responsibilities <span class="sub2">one per line</span></label><textarea name="responsibilities" rows="6">${escA((j.responsibilities || []).join("\n"))}</textarea></div>
        <div><label>Requirements <span class="sub2">one per line</span></label><textarea name="requirements" rows="6">${escA((j.requirements || []).join("\n"))}</textarea></div>
        <div><label>Nice to have <span class="sub2">one per line</span></label><textarea name="niceToHave" rows="4">${escA((j.niceToHave || []).join("\n"))}</textarea></div>
        <div><label>What we offer <span class="sub2">one per line</span></label><textarea name="benefits" rows="4" placeholder="Meaningful work with Kurdistan's innovators&#10;Learning budget&#10;Health insurance">${escA((j.benefits || []).join("\n"))}</textarea></div>
        <div style="grid-column:1/-1"><label>Screening questions <span class="sub2">optional, up to 5, one per line — every candidate answers them</span></label>
          <textarea name="questions" rows="3" placeholder="Why do you want to work at KII?">${escA((j.questions || []).join("\n"))}</textarea></div>
      </div></div>
      <div style="display:flex;gap:8px;margin-top:14px"><button class="abtn">${isNew ? "Create vacancy" : "Save changes"}</button>
        <a class="abtn ghost" href="?v=hr&tab=jobs">Cancel</a>
        ${!isNew ? `<button type="button" class="abtn ghost" id="jobDel" style="margin-left:auto;color:#dc2626">Delete vacancy</button>` : ""}</div>
      <div class="sub2" style="margin-top:8px">Tip: inclusive, specific job adverts attract stronger and more diverse candidates — describe outcomes, not just duties, and keep “requirements” to what is truly needed.</div>
    </form>`;
  $ams("#jobEdit", body).addEventListener("submit", (e) => {
    e.preventDefault(); const f = e.target;
    if (+f.salaryMin.value && +f.salaryMax.value && +f.salaryMin.value > +f.salaryMax.value) return alert("Minimum salary cannot exceed the maximum.");
    const next = { ...j, id: j.id || amsUid("job"), title: f.title.value.trim(), department: f.department.value, hiringManagerId: f.hiringManagerId.value,
      location: f.location.value.trim(), workplace: f.workplace.value, type: f.type.value, level: f.level.value, openings: +f.openings.value || 1,
      closing: f.closing.value, salaryMin: +f.salaryMin.value || "", salaryMax: +f.salaryMax.value || "", currency: f.currency.value, showSalary: f.showSalary.checked,
      status: f.status.value, about: f.about.value.trim(), responsibilities: hrLines(f.responsibilities.value), requirements: hrLines(f.requirements.value),
      niceToHave: hrLines(f.niceToHave.value), benefits: hrLines(f.benefits.value), questions: hrLines(f.questions.value).slice(0, 5),
      createdAt: j.createdAt || new Date().toISOString(), createdBy: j.createdBy || staff.name, updatedAt: new Date().toISOString() };
    if (next.status === "Open" && !next.postedAt) next.postedAt = new Date().toISOString();
    hrUpsert(HRK.JOBS, next);
    if (next.hiringManagerId && next.hiringManagerId !== j.hiringManagerId && next.hiringManagerId !== staff.id)
      amsNotify(next.hiringManagerId, `You are the hiring manager for "${next.title}"`, "admin.html?v=hr&tab=pipeline&job=" + next.id);
    amsAudit(staff.name, isNew ? "Vacancy created" : "Vacancy updated", `${next.title} (${next.status})`);
    if (next.status === "Open" && confirm("Vacancy saved and published. Copy its application link now?")) recCopy(recCareersUrl(next.id));
    nav("?v=hr&tab=jobs");
  });
  $ams("#jobDel", body)?.addEventListener("click", () => {
    const n = hrGet(HRK.CANDS).filter(c => c.jobId === j.id).length;
    if (n) return alert(`This vacancy has ${n} candidate(s). Close it instead so their records stay linked.`);
    if (!confirm("Delete this vacancy?")) return;
    hrSave(HRK.JOBS, hrGet(HRK.JOBS).filter(x => x.id !== j.id)); amsAudit(staff.name, "Vacancy deleted", j.title); nav("?v=hr&tab=jobs");
  });
}

/* ---------- candidate pipeline ---------- */
function recPipeline(body) {
  const fj = P.get("job") || "", q = (P.get("q") || "").toLowerCase();
  const jobs = hrGet(HRK.JOBS);
  const list = hrGet(HRK.CANDS).filter(c => (!fj || c.jobId === fj) && (!q || [c.name, c.email, c.jobTitle, c.ref].join(" ").toLowerCase().includes(q)));
  const nav2 = (k, v) => { const p = new URLSearchParams(location.search); v ? p.set(k, v) : p.delete(k); nav("?" + p.toString()); };
  const hired = list.filter(c => c.hiredAt), tth = hired.length ? Math.round(hired.reduce((s, c) => s + (new Date(c.hiredAt) - new Date(c.appliedAt)) / 86400000, 0) / hired.length) : null;
  body.innerHTML = `
    <div class="ams-card">
      <div class="filter-bar">
        <div class="fb"><label>Vacancy</label><select id="pj"><option value="">All vacancies</option>${jobs.map(j => `<option value="${escA(j.id)}" ${j.id === fj ? "selected" : ""}>${escA(j.title)} (${escA(j.status)})</option>`).join("")}</select></div>
        <div class="fb" style="flex:1;min-width:180px"><label>Search</label><input type="text" id="pq" value="${escA(P.get("q") || "")}" placeholder="Name, email, reference"></div>
        <div class="fb"><label>&nbsp;</label><button class="abtn ghost sm" id="candCsv">${IC.report} Export</button></div>
      </div>
      <div class="sub2">${list.length} candidate(s)${tth !== null ? ` · average time to hire ${tth} days` : ""} · drag a card to move it between stages</div>
    </div>
    <div class="rec-board">${REC_STAGES.map(s => { const g = list.filter(c => c.stage === s).sort((a, b) => (+b.rating || 0) - (+a.rating || 0) || String(b.appliedAt).localeCompare(String(a.appliedAt)));
      return `<section class="rec-lane" data-lane="${s}"><h3 style="border-top:3px solid ${REC_COLORS[s]}">${s} <small>${g.length}</small></h3>
        ${g.map(c => `<article class="rec-card" draggable="${recCanEdit(c)}" data-cand="${escA(c.id)}" data-go="?v=hr&tab=candidate&id=${encodeURIComponent(c.id)}">
          <b>${escA(c.name)}</b><div class="sub2">${escA(c.jobTitle || "")}</div>
          <div class="rec-meta">${recStars(c.rating)}<span class="sub2">${recDaysIn(c)}d in stage</span></div>
          ${(c.interviews || []).some(i => i.date >= hrToday()) ? `<div class="sub2">📅 interview ${amsFmtDate((c.interviews || []).filter(i => i.date >= hrToday()).sort((a, b) => a.date.localeCompare(b.date))[0].date)}</div>` : ""}
        </article>`).join("") || '<div class="rec-empty">—</div>'}</section>`; }).join("")}</div>`;
  $ams("#pj", body).addEventListener("change", e => nav2("job", e.target.value));
  $ams("#pq", body).addEventListener("keydown", e => { if (e.key === "Enter") nav2("q", e.target.value.trim()); });
  $ams("#candCsv", body).addEventListener("click", () => downloadCsv("kii-candidates.csv", [["Reference", "Name", "Email", "Phone", "Vacancy", "Stage", "Rating", "Applied", "Experience (yrs)", "Expected salary", "Notice period", "Source"],
    ...list.map(c => [c.ref || "", c.name, c.email, c.phone || "", c.jobTitle || "", c.stage, c.rating || "", c.appliedAt, c.experience || "", c.expectedSalary || "", c.noticePeriod || "", c.source || ""])]));
  let dragId = null;
  $$ams(".rec-card", body).forEach(card => card.addEventListener("dragstart", e => { dragId = card.dataset.cand; e.dataTransfer.effectAllowed = "move"; }));
  $$ams(".rec-lane", body).forEach(lane => {
    lane.addEventListener("dragover", e => { e.preventDefault(); lane.classList.add("over"); });
    lane.addEventListener("dragleave", () => lane.classList.remove("over"));
    lane.addEventListener("drop", e => {
      e.preventDefault(); lane.classList.remove("over");
      const c = recCand(dragId); if (!c || !recCanEdit(c) || c.stage === lane.dataset.lane) return;
      let note = "";
      if (lane.dataset.lane === "Rejected") { note = prompt(`Reason for not progressing ${c.name} (internal):`); if (note === null) return; }
      recMoveStage(c, lane.dataset.lane, note); route();
    });
  });
}

/* ---------- candidate profile ---------- */
function recCandidate(body) {
  const c = recCand(P.get("id"));
  if (!c) { body.innerHTML = '<div class="ams-card"><div class="empty-state">Candidate not found. <a href="?v=hr&tab=pipeline">Back to pipeline</a></div></div>'; return; }
  const job = recJob(c.jobId) || { title: c.jobTitle, questions: [] }, edit = recCanEdit(c);
  const scores = c.scorecards || [], avg = scores.length ? (scores.reduce((s, x) => s + x.avg, 0) / scores.length).toFixed(1) : null;
  const staffL = amsGetStaff().filter(s => s.active !== false);
  const ob = c.onboarding || {};
  body.innerHTML = `
    <div class="crumbs"><a href="${hrRecruits() ? `?v=hr&tab=pipeline${c.jobId ? "&job=" + encodeURIComponent(c.jobId) : ""}` : "?v=myhr&tab=hiring"}">Candidates</a><span class="sep">›</span><b>${escA(c.name)}</b></div>
    <div class="app-banner"><div class="logo"><span>${escA(c.name.split(" ").map(w => w[0]).slice(0, 2).join(""))}</span></div>
      <div class="who"><h2>${escA(c.name)} ${recStageChip(c.stage)}</h2>
        <div class="tag">Applied for <b>${escA(job.title || c.jobTitle)}</b> · ${amsFmtDate(c.appliedAt)} · ref ${escA(c.ref || c.id)}</div>
        <div class="meta"><div class="m">${IC.doc}<span>Email<b><a href="mailto:${escA(c.email)}">${escA(c.email)}</a></b></span></div>
          <div class="m">${IC.pin}<span>Location<b>${escA(c.location || "—")}</b></span></div>
          <div class="m">${IC.clock}<span>Experience<b>${escA(c.experience ? c.experience + " yrs" : "—")}</b></span></div>
          <div class="m">${IC.money}<span>Expected salary<b>${escA(c.expectedSalary || "—")}</b></span></div>
          <div class="m">${IC.cal}<span>Notice period<b>${escA(c.noticePeriod || "—")}</b></span></div></div></div>
      <div class="actions">${edit ? `<select id="stageSel" class="task-status">${REC_STAGES.map(s => `<option ${s === c.stage ? "selected" : ""}>${s}</option>`).join("")}</select>
        <div class="rec-rate" title="Overall rating">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-rate="${n}" class="${n <= (+c.rating || 0) ? "on" : ""}">★</button>`).join("")}</div>` : ""}</div></div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Application</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${(c.files || []).map(f => `<a href="#" class="abtn ghost sm view-upload" data-fid="${escA(f.fileId)}" data-name="${escA(f.name)}">📎 ${f.kind === "cv" ? "CV" : "Cover letter"} — ${escA(f.name)}</a>`).join("") || '<span class="sub2">No files</span>'}</div>
        <table class="tbl"><tbody>
          <tr><td>Phone</td><td>${c.phone ? `<a href="tel:${escA(c.phone)}">${escA(c.phone)}</a>` : "—"}</td></tr>
          <tr><td>LinkedIn</td><td>${/^https?:\/\//i.test(c.linkedin || "") ? `<a href="${escA(c.linkedin)}" target="_blank" rel="noopener">${escA(c.linkedin)}</a>` : escA(c.linkedin || "—")}</td></tr>
          <tr><td>Portfolio / website</td><td>${/^https?:\/\//i.test(c.portfolio || "") ? `<a href="${escA(c.portfolio)}" target="_blank" rel="noopener">${escA(c.portfolio)}</a>` : escA(c.portfolio || "—")}</td></tr>
          <tr><td>Source</td><td>${escA(c.source || "—")}</td></tr></tbody></table>
        ${c.coverLetter ? `<h4 style="margin:14px 0 6px">Cover letter</h4><div class="rec-letter">${escA(c.coverLetter).replace(/\n/g, "<br>")}</div>` : ""}
        ${(c.answers || []).some(Boolean) ? `<h4 style="margin:14px 0 6px">Screening answers</h4>${c.answers.map((a, i) => a ? `<div class="hr-review"><b>${escA((job.questions || [])[i] || "Question " + (i + 1))}</b><div>${escA(a)}</div></div>` : "").join("")}` : ""}
      </div>
      <div>
        <div class="ams-card"><h3>Interviews</h3>
          ${(c.interviews || []).sort((a, b) => a.date.localeCompare(b.date)).map(iv => `<div class="hr-review"><div class="ms-head"><b>${escA(iv.title || "Interview")}</b><span class="sub2">${amsFmtDate(iv.date)} ${escA(iv.time || "")}</span></div>
            <div class="sub2">${escA(iv.mode)}${iv.link && /^https?:\/\//i.test(iv.link) ? ` · <a href="${escA(iv.link)}" target="_blank" rel="noopener">join ↗</a>` : iv.link ? " · " + escA(iv.link) : ""} · panel: ${escA((iv.panel || []).map(hrName).join(", ") || "—")}</div></div>`).join("") || '<div class="empty-state">No interviews scheduled.</div>'}
          ${edit ? `<form id="ivForm" class="inline-form" style="margin-top:10px"><div class="grid-2">
            <div><label>Title</label><input name="title" value="${(c.interviews || []).length ? "Second interview" : "First interview"}" maxlength="80"></div>
            <div><label>Mode</label><select name="mode"><option>In person</option><option>Video call</option><option>Phone</option></select></div>
            <div><label>Date *</label><input type="date" name="date" required min="${hrToday()}"></div><div><label>Time</label><input type="time" name="time"></div>
            <div style="grid-column:1/-1"><label>Location or meeting link</label><input name="link" maxlength="300"></div>
            <div style="grid-column:1/-1"><label>Interview panel</label><div class="rec-panel">${staffL.map(s => `<label class="inline-check"><input type="checkbox" name="panel" value="${escA(s.id)}" ${s.id === staff.id ? "checked" : ""}> ${escA(s.name)}</label>`).join("")}</div></div></div>
            <button class="abtn sm" style="margin-top:8px">Schedule &amp; notify panel</button></form>` : ""}</div>
        <div class="ams-card"><h3>Stage history</h3>${(c.history || []).slice().reverse().map(h => `<div class="hr-hist">${recStageChip(h.stage)} <span class="sub2">${amsFmtDateTime(h.at)} · ${escA(h.by || "")}</span>${h.note ? `<div class="sub2">${escA(h.note)}</div>` : ""}</div>`).join("")}</div>
      </div>
    </div>

    <div class="ams-card"><h3>Interview scorecards ${avg ? `<span class="sub2">average ${avg} / 5 from ${scores.length}</span>` : ""}</h3>
      ${scores.length ? `<table class="tbl"><thead><tr><th>Interviewer</th>${REC_CRITERIA.map(k => `<th>${escA(k)}</th>`).join("")}<th>Average</th><th>Recommendation</th><th>Notes</th></tr></thead><tbody>
        ${scores.map(s => `<tr><td><b>${escA(s.by)}</b><div class="sub2">${amsFmtDate(s.at)}</div></td>${REC_CRITERIA.map(k => `<td>${escA(s.scores?.[k] || "—")}</td>`).join("")}
          <td><b>${s.avg.toFixed(1)}</b></td><td><span class="chip ${/yes/i.test(s.rec) ? "chip-approved" : "chip-rejected"}">${escA(s.rec)}</span></td><td class="sub2">${escA(s.notes || "")}</td></tr>`).join("")}</tbody></table>`
        : '<div class="empty-state">No scorecards yet. Structured, independent scorecards — written before the panel discusses — give fairer and better hiring decisions.</div>'}
      ${edit || (c.interviews || []).some(iv => (iv.panel || []).includes(staff.id)) ? `<form id="scForm" class="inline-form" style="margin-top:10px"><b>Your scorecard</b>
        <div class="grid-2">${REC_CRITERIA.map(k => `<div><label>${escA(k)}</label><select name="sc_${REC_CRITERIA.indexOf(k)}">${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${n === 3 ? "selected" : ""}>${n} — ${["", "Poor", "Below bar", "Meets bar", "Strong", "Exceptional"][n]}</option>`).join("")}</select></div>`).join("")}
          <div><label>Recommendation</label><select name="rec">${REC_RECOMMEND.map(r => `<option>${r}</option>`).join("")}</select></div>
          <div style="grid-column:1/-1"><label>Evidence &amp; notes</label><textarea name="notes" rows="2" maxlength="2000" placeholder="What did the candidate say or do that supports your scores?"></textarea></div></div>
        <button class="abtn sm" style="margin-top:8px">Submit scorecard</button></form>` : ""}</div>

    <div class="grid-2col">
      <div class="ams-card"><h3>Internal notes</h3>
        ${(c.notes || []).slice().reverse().map(n => `<div class="hr-hist"><div>${escA(n.text)}</div><div class="sub2">${escA(n.by)} · ${amsFmtDateTime(n.at)}</div></div>`).join("") || '<div class="empty-state">No notes.</div>'}
        ${edit ? `<form id="noteForm" class="inline-form" style="margin-top:8px"><textarea name="text" rows="2" required maxlength="2000" placeholder="Visible to recruiters and the hiring manager only. Type @name to notify a colleague."></textarea><button class="abtn sm" style="margin-top:6px">Add note</button></form>` : ""}</div>
      <div class="ams-card"><h3>Email the candidate</h3><div class="sub2" style="margin-bottom:8px">Opens your email app with a ready-to-edit message.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${Object.keys(REC_MAIL).map(k => `<a class="abtn ghost sm" href="${escA(recMailto(c, job, k))}">${escA(k)}</a>`).join("")}</div></div>
    </div>

    ${["Offer", "Hired"].includes(c.stage) ? `<div class="grid-2col">
      <div class="ams-card"><h3>Offer</h3>
        <form id="offerForm" class="inline-form" style="margin:0"><div class="grid-2">
          <div><label>Monthly basic salary</label><input type="number" name="salary" min="0" value="${escA(c.offer?.salary || job.salaryMin || "")}" ${edit && hrRecruits() ? "" : "disabled"}></div>
          <div><label>Currency</label><select name="currency">${["USD", "IQD"].map(x => `<option ${x === (c.offer?.currency || job.currency || "USD") ? "selected" : ""}>${x}</option>`).join("")}</select></div>
          <div><label>Start date</label><input type="date" name="start" value="${escA(c.offer?.start || "")}"></div>
          <div><label>Contract type</label><select name="contract">${hrSettings().contractTypes.map(x => `<option ${x === c.offer?.contract ? "selected" : ""}>${escA(x)}</option>`).join("")}</select></div>
          <div style="grid-column:1/-1"><label>Allowances / benefits</label><input name="benefits" maxlength="300" value="${escA(c.offer?.benefits || "")}" placeholder="Housing 300 USD, transport 100 USD, health insurance"></div>
          <div><label>Offer status</label><select name="status">${["Draft", "Sent", "Accepted", "Declined"].map(x => `<option ${x === (c.offer?.status || "Draft") ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
          ${hrRecruits() ? `<div style="display:flex;gap:8px;margin-top:10px"><button class="abtn sm">Save offer</button><button type="button" class="abtn ghost sm" id="offerPrint">${IC.report} Offer letter</button></div>` : ""}</form></div>
      ${c.stage === "Hired" ? `<div class="ams-card"><h3>Onboarding</h3>
        ${REC_ONBOARD.map((t, i) => `<label class="hr-check"><input type="checkbox" data-ob="${i}" ${ob[i] ? "checked" : ""} ${hrRecruits() ? "" : "disabled"}> ${escA(t)}${ob[i] ? ` <span class="sub2">${escA(ob[i].by)} · ${amsFmtDate(ob[i].at)}</span>` : ""}</label>`).join("")}
        <div class="pbar" style="margin-top:10px"><i style="width:${Object.keys(ob).length / REC_ONBOARD.length * 100}%;background:#16a34a"></i></div>
        ${hrIsHR() ? (c.employeeId ? `<a class="abtn ghost sm" style="margin-top:10px" href="?v=hr&tab=employee&id=${encodeURIComponent(c.employeeId)}">Open employee profile →</a>`
          : `<button class="abtn sm" id="mkEmp" style="margin-top:10px">${IC.plus} Create employee profile</button>`) : ""}</div>` : ""}
    </div>` : ""}
    ${hrRecruits() ? `<div class="ams-card" style="border-left:3px solid #dc2626"><h3>Data protection</h3>
      <div class="sub2">Delete this candidate's personal data and files when they ask, or when your retention period ends.</div>
      <button class="abtn ghost sm" id="candDel" style="margin-top:8px;color:#dc2626">Delete candidate and files</button></div>` : ""}`;

  const save = () => { hrUpsert(HRK.CANDS, c); route(); };
  $ams("#stageSel", body)?.addEventListener("change", e => {
    let note = "";
    if (e.target.value === "Rejected") { note = prompt("Reason for not progressing (internal):"); if (note === null) { e.target.value = c.stage; return; } }
    if (e.target.value === "Hired" && !confirm(`Mark ${c.name} as hired? The onboarding checklist opens.`)) { e.target.value = c.stage; return; }
    recMoveStage(c, e.target.value, note); route();
  });
  $$ams("[data-rate]", body).forEach(b => b.addEventListener("click", () => { c.rating = +b.dataset.rate; save(); }));
  $ams("#ivForm", body)?.addEventListener("submit", e => {
    e.preventDefault(); const f = e.target, panel = $$ams("[name=panel]:checked", f).map(x => x.value);
    if (!panel.length) return alert("Choose at least one interviewer.");
    (c.interviews = c.interviews || []).push({ id: amsUid("iv"), title: f.title.value.trim(), mode: f.mode.value, date: f.date.value, time: f.time.value, link: f.link.value.trim(), panel, by: staff.name });
    if (["Applied", "Screening"].includes(c.stage)) recMoveStage(c, "Interview"); else hrUpsert(HRK.CANDS, c);
    panel.filter(id => id !== staff.id).forEach(id => amsNotify(id, `Interview: ${c.name} (${c.jobTitle}) on ${amsFmtDate(f.date.value)} ${f.time.value} — please submit your scorecard after`, "admin.html?v=hr&tab=candidate&id=" + c.id));
    route();
  });
  $ams("#scForm", body)?.addEventListener("submit", e => {
    e.preventDefault(); const f = e.target, scores = Object.fromEntries(REC_CRITERIA.map((k, i) => [k, +f["sc_" + i].value]));
    const sc = { by: staff.name, byId: staff.id, at: new Date().toISOString(), scores, avg: Object.values(scores).reduce((s, v) => s + v, 0) / REC_CRITERIA.length, rec: f.rec.value, notes: f.notes.value.trim() };
    c.scorecards = [...(c.scorecards || []).filter(x => x.byId !== staff.id), sc];
    save();
  });
  $ams("#noteForm", body)?.addEventListener("submit", e => {
    e.preventDefault(); const text = e.target.text.value.trim();
    (c.notes = c.notes || []).push({ text, by: staff.name, at: new Date().toISOString() });
    amsNotifyMentions(text, "admin.html?v=hr&tab=candidate&id=" + c.id, staff.id);
    save();
  });
  $ams("#offerForm", body)?.addEventListener("submit", e => {
    e.preventDefault(); const f = e.target;
    c.offer = { salary: +f.salary.value || 0, currency: f.currency.value, start: f.start.value, contract: f.contract.value, benefits: f.benefits.value.trim(), status: f.status.value, by: staff.name, at: new Date().toISOString() };
    amsAudit(staff.name, "Offer updated", `${c.name}: ${c.offer.status}`);
    save();
  });
  $ams("#offerPrint", body)?.addEventListener("click", () => recPrintOffer(c, job));
  $$ams("[data-ob]", body).forEach(cb => cb.addEventListener("change", () => {
    c.onboarding = c.onboarding || {};
    if (cb.checked) c.onboarding[cb.dataset.ob] = { by: staff.name, at: new Date().toISOString() }; else delete c.onboarding[cb.dataset.ob];
    save();
  }));
  $ams("#mkEmp", body)?.addEventListener("click", () => {
    const p = hrSavePerson({ id: amsUid("emp"), name: c.name, email: c.email, jobTitle: job.title || c.jobTitle, department: job.department || "",
      managerId: job.hiringManagerId || "", hireDate: c.offer?.start || hrToday(), contractType: c.offer?.contract || "", status: "Active", location: job.location || "",
      pay: c.offer?.salary ? { base: c.offer.salary, currency: c.offer.currency, effective: c.offer.start || hrToday(), allowances: [], deductions: [],
        history: [{ effective: c.offer.start || hrToday(), base: c.offer.salary, currency: c.offer.currency, reason: "Starting salary", by: staff.name, at: new Date().toISOString() }] } : undefined,
      career: job.level ? { track: hrSettings().ladder.find(t => t.levels.some(l => l.code === job.level))?.id, level: job.level, since: c.offer?.start || hrToday() } : undefined,
      personal: { phone: c.phone || "" }, fromCandidate: c.id, createdAt: new Date().toISOString() });
    c.employeeId = p.id; hrUpsert(HRK.CANDS, c);
    amsAudit(staff.name, "New hire added to HR", `${c.name} — ${job.title || ""}`);
    alert("Employee profile created. To give them a system login, add them in Team & Roles with the same email.");
    nav("?v=hr&tab=employee&id=" + encodeURIComponent(p.id));
  });
  $ams("#candDel", body)?.addEventListener("click", async () => {
    if (!confirm(`Permanently delete ${c.name}'s application, notes and uploaded files? This cannot be undone.`)) return;
    if (window.KIIServer?.enabled) for (const f of c.files || []) { try { await fetch("/api/files?id=" + encodeURIComponent(f.fileId), { method: "DELETE", headers: { "X-KII": "1" } }); } catch { } }
    hrSave(HRK.CANDS, hrGet(HRK.CANDS).filter(x => x.id !== c.id));
    amsAudit(staff.name, "Candidate data deleted", `${c.ref || c.id} (${c.jobTitle || ""})`);
    nav("?v=hr&tab=pipeline");
  });
  bindUploadViewers(body);
}

/* ---------- candidate emails (mailto — works with any email app, nothing is sent automatically) ---------- */
const REC_MAIL = {
  "Acknowledge": (c, j) => [`Your application for ${j.title} — KII`, `Dear ${c.name},\n\nThank you for applying for the ${j.title} position at the Kurdistan Innovation Institute (reference ${c.ref || ""}). We have received your application and our team is reviewing it carefully.\n\nWe will contact you about the next steps.\n\nKind regards,\n${staff.name}\nPeople & Culture, KII`],
  "Invite to interview": (c, j) => { const iv = (c.interviews || []).filter(i => i.date >= hrToday()).sort((a, b) => a.date.localeCompare(b.date))[0];
    return [`Interview invitation — ${j.title}, KII`, `Dear ${c.name},\n\nWe enjoyed reading your application for the ${j.title} position and would like to invite you to an interview.\n\n${iv ? `Date: ${amsFmtDate(iv.date)} ${iv.time || ""}\nFormat: ${iv.mode}${iv.link ? "\nWhere / link: " + iv.link : ""}` : "Please let us know your availability over the coming week."}\n\nThe conversation will take about 45 minutes. Please reply to confirm, and tell us if you need any adjustments to take part.\n\nKind regards,\n${staff.name}\nPeople & Culture, KII`]; },
  "Offer": (c, j) => [`Offer of employment — ${j.title}, KII`, `Dear ${c.name},\n\nWe are delighted to offer you the position of ${j.title} at the Kurdistan Innovation Institute.${c.offer?.salary ? `\n\nMonthly basic salary: ${hrMoney(c.offer.salary, c.offer.currency)}` : ""}${c.offer?.start ? `\nProposed start date: ${amsFmtDate(c.offer.start)}` : ""}\n\nYour formal offer letter is attached. We would be glad to answer any questions.\n\nWelcome to the team!\n${staff.name}\nPeople & Culture, KII`],
  "Not progressing": (c, j) => [`Your application for ${j.title} — KII`, `Dear ${c.name},\n\nThank you for your interest in the ${j.title} position and for the time you invested in your application.\n\nAfter careful consideration, we have decided not to progress your application on this occasion. This was not an easy decision given the quality of applicants.\n\nWe encourage you to apply for future roles that match your experience, and we wish you every success.\n\nKind regards,\n${staff.name}\nPeople & Culture, KII`],
};
const recMailto = (c, j, k) => { const [sub, txt] = REC_MAIL[k](c, j); return `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(txt)}`; };

function recPrintOffer(c, j) {
  const o = c.offer || {}, w = window.open("", "_blank");
  if (!w) return alert("Please allow pop-ups to print the offer letter.");
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Offer letter — ${escA(c.name)}</title><style>
    body{font:14px/1.7 'Segoe UI',Arial,sans-serif;color:#14202b;margin:0;padding:40px 48px}
    .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #166e4a;padding-bottom:14px}.hd img{height:56px}.hd .rt{text-align:right;font-size:12px;color:#64748b}
    h1{font-size:1.3rem;color:#0a2c1e;margin:26px 0 14px}table{border-collapse:collapse;margin:14px 0;width:100%}td{padding:8px 10px;border:1px solid #d7e7de}td:first-child{background:#f6faf8;font-weight:600;width:34%}
    .sigs{display:flex;gap:60px;margin-top:70px}.sig{flex:1;border-top:1.5px solid #14202b;padding-top:8px;font-size:.82rem;color:#475569}.sig b{display:block;font-size:.95rem;color:#14202b}
    .printbtn{margin-top:24px;padding:10px 26px;background:#166e4a;color:#fff;border:0;border-radius:8px;cursor:pointer}@media print{body{padding:14mm}.printbtn{display:none}}
  </style></head><body>
  <div class="hd"><img src="${location.origin}${location.pathname.replace(/[^/]*$/, "")}asset/kii_logocl.png" alt="KII"><div class="rt">Kurdistan Innovation Institute<br>People &amp; Culture</div></div>
  <p style="margin-top:24px">${escA(amsFmtDate(new Date().toISOString()))}</p><p>To: <b>${escA(c.name)}</b><br>${escA(c.email)}</p>
  <h1>Offer of Employment — ${escA(j.title || c.jobTitle)}</h1>
  <p>Dear ${escA(c.name)},</p>
  <p>Following our recent conversations, we are delighted to offer you the position of <b>${escA(j.title || c.jobTitle)}</b> at the Kurdistan Innovation Institute, on the terms below.</p>
  <table><tr><td>Position</td><td>${escA(j.title || c.jobTitle)}</td></tr><tr><td>Department</td><td>${escA(j.department || "—")}</td></tr>
    <tr><td>Reporting to</td><td>${escA(j.hiringManagerId ? hrName(j.hiringManagerId) : "—")}</td></tr><tr><td>Location</td><td>${escA(j.location || "—")}${j.workplace ? " (" + escA(j.workplace) + ")" : ""}</td></tr>
    <tr><td>Contract</td><td>${escA(o.contract || j.type || "—")}</td></tr><tr><td>Start date</td><td>${o.start ? escA(amsFmtDate(o.start)) : "To be agreed"}</td></tr>
    <tr><td>Monthly basic salary</td><td>${o.salary ? hrMoney(o.salary, o.currency) : "—"}</td></tr><tr><td>Allowances &amp; benefits</td><td>${escA(o.benefits || "As per KII policy")}</td></tr>
    <tr><td>Probation</td><td>${hrSettings().probationMonths} months</td></tr><tr><td>Annual leave</td><td>${hrSettings().leaveTypes.find(t => t.id === "annual")?.days ?? 21} working days per year</td></tr></table>
  <p>This offer is subject to satisfactory references and verification of your documents. Please sign and return a copy to confirm your acceptance within seven days.</p>
  <p>We are excited about what you will bring to KII and look forward to welcoming you.</p><p>Sincerely,</p>
  <div class="sigs"><div class="sig"><b>${escA(staff.name)}</b>For the Kurdistan Innovation Institute</div><div class="sig"><b>${escA(c.name)}</b>Accepted (signature &amp; date)</div></div>
  <button class="printbtn" onclick="window.print()">Print / Save as PDF</button></body></html>`);
  w.document.close();
}
