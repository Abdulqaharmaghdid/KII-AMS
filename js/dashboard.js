const KIII = window.KIII || { t: s => s, lang: () => "en", rtl: () => false, apply: () => {}, mountSwitcher: () => {}, translatePage: () => {} };
/* ===== Dashboard logic ===== */

const user = KII.requireAuth();
if (user) {
  document.getElementById("userName").textContent =
    user.firstName + " " + user.secondName + " " + user.thirdName;

  document.getElementById("logoutLink").addEventListener("click", (e) => {
    e.preventDefault();
    KII.logout();
    window.location.href = "index.html";
  });
  document.getElementById("darkLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    const on = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", on);
    localStorage.setItem("kii_dark", on ? "1" : "0");
  });

  if (window.KIIServer) KIIServer.chatIdentity = "applicant:" + user.email;
  KIII.mountSwitcher(document.getElementById("langSwitch"));

  /* ----- account card: contact details + self-service password change ----- */
  document.getElementById("accName").textContent = [user.firstName, user.secondName, user.thirdName].filter(Boolean).join(" ");
  document.getElementById("accEmail").textContent = user.email;
  const accPhone = document.getElementById("accPhone"), accCode = document.getElementById("accPhoneCode"), accInput = document.getElementById("accPhoneInput");
  const showPhone = v => { accPhone.textContent = v || "—"; };
  showPhone(user.phone);
  fillCountryCodes(accCode);
  const pm = /^(\+\d[\d ]*?)\s*(.*)$/.exec(user.phone || "");
  if (pm) { accCode.value = pm[1].trim(); accInput.value = pm[2]; }
  document.getElementById("phoneForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = accCode.value + " " + accInput.value.trim();
    KII.updateUser(user.email, { phone });
    user.phone = phone; showPhone(phone);
    try { const list = amsGetApplicants(); list.forEach(a => {
      if ((a.applicantEmail || "").toLowerCase() === user.email.toLowerCase()) {
        a.applicantPhone = phone; a.lastActivity = new Date().toISOString();
        (a.activities = a.activities || []).unshift({ date: new Date().toISOString(), by: "Applicant", icon: "app", title: "Phone updated", desc: "Applicant updated their phone number" });
      }
    }); amsSaveApplicants(list); } catch { }
    alert(KIII.t("Phone number updated."));
  });
  document.getElementById("pwChangeForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.pw.value !== f.pw2.value) return alert(KIII.t("Passwords do not match."));
    if (f.pw.value.length < 8 || !/[A-Za-z]/.test(f.pw.value) || !/\d/.test(f.pw.value)) return alert(KIII.t("Use at least 8 characters with letters and numbers."));
    if (f.pw.value === f.cur.value) return alert(KIII.t("Please choose a password different from the current one."));
    if (window.KIIServer?.enabled) { // password hashes never leave the server — it verifies and rehashes
      const r = await KIIServer.post("/api/password", { current: f.cur.value, password: f.pw.value });
      if (!r.ok) return alert(KIII.t(r.json?.error || "Could not change the password."));
    } else {
      if (!KII.checkPassword(KII.findUser(user.email), f.cur.value)) return alert(KIII.t("Current password is incorrect."));
      const pw = KII.makePassword(f.pw.value);
      KII.updateUser(user.email, { passHash: pw.hash, passSalt: pw.salt, password: undefined });
    }
    f.reset();
    alert(KIII.t("Password updated. Other devices have been signed out."));
  });
  KIII.translatePage();
  let app = KII.getApplication(user.email);
  if (!app) {
    app = KII.getApplications(user.email)[0] || null;
    if (app) KII.selectApplication(user.email, app.id || "legacy");
  }
  /* ?chat=<appId> opens that idea's conversation (used by the application-page chat alert) */
  const openChat = new URLSearchParams(location.search).get("chat");
  if (openChat) {
    const target = KII.getApplications(user.email).find(a => (a.id || "legacy") === openChat);
    if (target) { app = target; KII.selectApplication(user.email, target.id || "legacy"); }
  }
  document.getElementById("startBtn").addEventListener("click", async () => {
    const openDrafts = KII.getApplications(user.email).filter(a => !a.submitted && a.status !== "Withdrawn");
    if (openDrafts.length >= 3) {
      alert(KIII.t("You can have up to 3 applications in progress. Submit, finish, or delete one before starting another idea."));
      return;
    }
    app = {
      id: crypto.randomUUID(), schemaVersion: 2,
      category: "",
      startedAt: new Date().toISOString(),
      status: "InProgress",
      season: KII.reviewSeason(),
      submitted: false,
      currentSection: "instruction",
      completedSections: [],
      data: {},
    };
    if (!KII.saveApplication(user.email, app)) return;
    KII.selectApplication(user.email, app.id);
    await window.KIIServer?.flush?.(); // the new idea must reach the server before the form page loads
    window.location.href = "application.html?application=" + encodeURIComponent(app.id);
  });
  document.getElementById("newIdeaBtn").addEventListener("click", () => document.getElementById("startBtn").click());
  document.getElementById("ideaSelect").addEventListener("change", e => {
    KII.selectApplication(user.email, e.target.value);
    app = KII.getApplication(user.email);
    render();
  });

  const STATUS_BADGE = {
    "InProgress": "badge-progress",
    "Done": "badge-done",
    "Inactive": "badge-inactive",
    "Delay": "badge-delay",
  };

  const STATUS_LABEL = { InProgress: "In Progress", Done: "Submitted", Inactive: "Inactive", Delay: "Delayed" };

  function countCompleted(a) {
    return (a.completedSections || []).length;
  }

  function render() {
    const ideas = KII.getApplications(user.email);
    document.getElementById("ideaSelect").innerHTML = ideas.map(idea =>
      `<option value="${escHtml(idea.id || "legacy")}" ${(idea.id || "legacy") === (app?.id || "legacy") ? "selected" : ""}>${escHtml(idea.data?.innovation?.title || idea.data?.supporting?.title || KIII.t("Untitled idea"))} — ${KIII.t(idea.submitted ? "Submitted" : idea.status === "Withdrawn" ? "Withdrawn" : "Draft")}</option>`).join("");
    document.getElementById("ideaSelect").disabled = !ideas.length;
    recId = KII.portalId(user.email, app);
    const has = !!app;
    document.getElementById("categoryCard").classList.toggle("hidden", has);
    document.getElementById("appCard").classList.toggle("hidden", !has);
    if (!has) {
      document.getElementById("trackerWrap").classList.add("hidden");
      document.getElementById("journeyPanel").classList.add("hidden");
      const ps = KII.programSettings();
      const daysLeft = ps.deadline ? Math.ceil((new Date(ps.deadline + "T23:59:59") - Date.now()) / 86400000) : null;
      const cc = document.getElementById("categoryCard");
      cc.querySelector(".dl-note")?.remove();
      if (daysLeft != null) cc.insertAdjacentHTML("beforeend",
        `<div class="dl-note alert ${daysLeft < 0 || daysLeft <= 7 ? "alert-error" : "alert-info"}" style="margin-top:10px">${daysLeft < 0
          ? `${KIII.t("Submissions for")} ${escHtml(ps.callName || KIII.t("this call"))} ${KIII.t("closed on")} ${KII.fmtDate(ps.deadline)}.`
          : `${KIII.t("Submission deadline:")} <strong>${KII.fmtDate(ps.deadline)}</strong> — ${daysLeft === 0 ? KIII.t("today") : daysLeft === 1 ? KIII.t("1 day left") : daysLeft + " " + KIII.t("days left")}`}</div>`);
      return;
    }

    document.getElementById("dApplicant").textContent =
      user.firstName + " " + user.secondName + " " + user.thirdName;
    document.getElementById("dCategory").textContent = app.category;
    document.getElementById("dStarted").textContent = KII.fmtDate(app.startedAt);

    const st = document.getElementById("dStatus");
    const withdrawn = app.status === "Withdrawn";
    const revision = !app.submitted && !!app.revisionNote;
    st.textContent = KIII.t(withdrawn ? "Withdrawn" : revision ? "Revision requested" : STATUS_LABEL[app.status] || app.status);
    st.className = "badge " + (withdrawn ? "badge-inactive" : revision ? "badge-delay" : STATUS_BADGE[app.status] || "badge-inactive");

    document.getElementById("dSeason").textContent = app.season || KII.reviewSeason();
    const codeEl = document.getElementById("dCode");
    if (codeEl) codeEl.textContent = app.applicantCode || "\u2014";
    renderTracker();

    const done = countCompleted(app);
    const total = KII.applicationSteps(app);
    const pct = app.submitted ? 100 : Math.min(100, Math.round((done / total) * 100));
    document.getElementById("progressFill").style.width = pct + "%";
    document.getElementById("dCompletion").textContent = pct + "%";
    document.getElementById("progressLabel").textContent =
      withdrawn ? KIII.t("You withdrew this application.") :
      app.submitted ? KIII.t("Application submitted — under review.")
        : done + " " + KIII.t("of") + " " + total + " " + KIII.t("sections completed.");

    /* notices: revision request, call deadline */
    const ps = KII.programSettings();
    const notes = [];
    if (revision) notes.push(`<div class="alert alert-info"><strong>${KIII.t("KII requested changes to your application:")}</strong><br>${escHtml(app.revisionNote)}<br>
      ${KIII.t("Open your application, update the requested sections and resubmit.")}</div>`);
    if (ps.deadline && !app.submitted && !withdrawn) {
      const daysLeft = Math.ceil((new Date(ps.deadline + "T23:59:59") - Date.now()) / 86400000);
      notes.push(daysLeft < 0
        ? `<div class="alert alert-error">${KIII.t("The deadline for")} ${escHtml(ps.callName || KIII.t("this call"))} (${KII.fmtDate(ps.deadline)}) ${KIII.t("has passed. Submissions are closed.")}</div>`
        : `<div class="alert ${daysLeft <= 7 ? "alert-error" : "alert-info"}">${KIII.t("Submission deadline for")} ${escHtml(ps.callName || KIII.t("this call"))}: <strong>${KII.fmtDate(ps.deadline)}</strong>
            — <b>${daysLeft === 0 ? KIII.t("today") : daysLeft === 1 ? KIII.t("1 day left") : daysLeft + " " + KIII.t("days left")}</b>${daysLeft <= 7 ? ". " + KIII.t("Submit soon.") : ""}</div>`);
    }
    document.getElementById("noticeBox").innerHTML = notes.join("");

    const cancelBtn = document.getElementById("cancelBtn");
    cancelBtn.textContent = KIII.t(app.submitted ? "Withdraw Application" : "Delete Idea");
    cancelBtn.classList.toggle("hidden", withdrawn);
    document.getElementById("pdfBtn").classList.toggle("hidden", !app.submitted);
    const url = "application.html?application=" + encodeURIComponent(app.id || "legacy");
    const view = app.submitted || withdrawn;
    const open = document.getElementById("openBtn");
    open.textContent = KIII.t(view ? "View Application" : "Open Application");
    open.href = url + (view ? "&s=review" : "");
    document.getElementById("pdfBtn").href = url + "&s=review&print=1";
  }

  document.getElementById("cancelBtn").addEventListener("click", () => {
    if (app.submitted) {
      // submitted applications are kept for the record — mark as withdrawn instead of deleting
      const reason = prompt(KIII.t("Withdraw your application? The KII team will be informed.") + "\n\n" + KIII.t("Reason (optional):"), "");
      if (reason === null) return;
      app.status = "Withdrawn";
      app.submitted = false;
      app.withdrawnAt = new Date().toISOString();
      app.withdrawReason = reason;
      KII.saveApplication(user.email, app);
      render();
      return;
    }
    if (!confirm(KIII.t("Delete this idea? All entered data and uploaded files will be permanently removed."))) return;
    KII.deleteApplication(user.email, app.id || "legacy");
    try { amsSyncPortal(); } catch { }
    app = KII.getApplication(user.email);
    document.getElementById("startBtn").disabled = false;
    render();
  });

  /* ===== progress tracking, tasks, notifications, chat ===== */
  const escHtml = KII.escapeHtml;
  let recId = KII.portalId(user.email, app);

  function getRec() {
    const rec = amsGetApplicant(recId);
    const pd = rec?.portalData;
    // Only rebuild the AMS mirror when the submission lifecycle has changed.
    if (pd && pd.submitted === !!app.submitted && !!pd.withdrawn === (app.status === "Withdrawn") &&
        (pd.revisionNote || "") === (app.revisionNote || "") &&
        (pd.resubmittedAt || "") === (app.resubmittedAt || "") &&
        (pd.submittedAt || "") === (app.submittedAt || "")) return rec;
    if (!rec && !app.submitted && app.status !== "Withdrawn" && !app.revisionNote) return null;
    try { return amsSyncPortal().find(x => x.id === recId) || null; } catch { return rec || null; }
  }

  function renderTracker() {
    const wrap = document.getElementById("trackerWrap");
    const rec = app && getRec();
    wrap.classList.toggle("hidden", !rec);
    document.getElementById("journeyPanel").classList.toggle("hidden", !rec);
    if (!rec) return;

    // --- two-workflow stage stepper ---
    const wf = rec.workflow === "B" ? "B" : "A";
    const lane = (w, label, stages, extra = "") => {
      const reached = w === "A" || wf === "B";
      const cur = wf === w ? stages.indexOf(rec.stage) : (w === "A" ? stages.length : -1);
      return `<div class="wf-lane ${reached ? "" : "upcoming"}"><div class="journey-caption"><span>${w}</span><div><small>Workflow ${w}</small><h2>${label}</h2></div><b>${KIII.t(wf === w ? "Current workflow" : reached ? "Evaluation complete" : "After approval")}</b></div>
        <div class="stepper" style="margin:4px 0 8px">${stages.map((s, i) => `
          <div class="step ${i < cur ? "done" : ""} ${i === cur ? "active" : ""}">
            <div class="sdot">${i < cur ? "✓" : i + 1}</div>
            <div class="slab">${KIII.t(s)}</div>
          </div>${i < stages.length - 1 ? '<div class="sline"></div>' : ""}`).join("")}</div>${extra}</div>`;
    };
    /* evaluation milestone flow — the eight checkpoints of Workflow A */
    const wfMs = WF_A_MILESTONES.map(m => ({ label: m.label, done: !!(rec.wfMilestones || {})[m.id]?.done }));
    const firstOpenA = wfMs.findIndex(m => !m.done);
    const msFlowA = `<div class="journey-caption" style="margin:2px 0 2px"><div><small>${KIII.t("Evaluation milestones")}</small><h2 style="font-size:.95rem">${KIII.t("Evaluation checkpoints")}</h2></div>
        <b>${wfMs.filter(m => m.done).length} ${KIII.t("of")} ${wfMs.length} ${KIII.t("completed")}</b></div>
      <div class="stepper" style="margin:0 0 4px">${wfMs.map((m, i) => `
        <div class="step ${m.done ? "done" : i === firstOpenA ? "active" : ""}">
          <div class="sdot">${m.done ? "✓" : i + 1}</div>
          <div class="slab">${escHtml(m.label)}</div>
        </div>${i < wfMs.length - 1 ? '<div class="sline"></div>' : ""}`).join("")}</div>`;
    document.getElementById("stageStepper").innerHTML =
      lane("A", KIII.t("Application Evaluation"), WF_A_STAGES, msFlowA) + lane("B", KIII.t("Project Development & Support"), WF_B_STAGES);
    const stg = document.getElementById("dStage");
    stg.textContent = KIII.t(rec.stage);
    document.getElementById("dStageDesc").textContent = KIII.t((typeof STAGE_INFO !== "undefined" && STAGE_INFO[rec.stage]) || "");
    document.getElementById("dState").textContent = KIII.t(rec.state || "Active");
    const oc = document.getElementById("dOutcome");
    // the A-workflow decision stays hidden until staff record the notification milestone
    const showOutcome = rec.outcome && (rec.decisionNotified || wf === "B");
    oc.textContent = KIII.t(showOutcome ? rec.outcome : "No decision announced");

    // --- milestones & progress reports ---
    const ms = rec.milestones || [];
    const milestoneSummary = document.getElementById("journeyMilestones");
    milestoneSummary.classList.toggle("hidden", wf !== "B");
    const firstOpenB = ms.findIndex(m => m.status !== "Approved");
    milestoneSummary.innerHTML = wf !== "B" ? "" : `<b>${KIII.t("Project milestones")}</b>
      ${ms.length ? `<div class="stepper" style="margin:10px 0 6px">${ms.map((m, i) => `
        <div class="step ${m.status === "Approved" ? "done" : i === firstOpenB ? "active" : ""}">
          <div class="sdot">${m.status === "Approved" ? "✓" : i + 1}</div>
          <div class="slab">${escHtml(m.title)}</div>
          <div class="sub2" style="font-size:.7rem">${escHtml(KIII.t(m.status))}</div>
        </div>${i < ms.length - 1 ? '<div class="sline"></div>' : ""}`).join("")}</div>
        <a href="#msCard">${KIII.t("View milestones and submit reports")}</a>`
      : `<p>${KIII.t("Your support team has not scheduled any milestones yet.")}</p>`}`;
    document.getElementById("msCard").classList.toggle("hidden", !ms.length);
    document.getElementById("msList").innerHTML = ms.map(m => {
      const canReport = m.status === "Planned" || m.status === "Revision needed";
      return `<div class="ms-line">
        <div class="ms-head"><b>${escHtml(m.title)}</b>
          <span class="tbadge ${m.status === "Approved" ? "done" : ""}">${escHtml(KIII.t(m.status))}</span></div>
        <div class="sub2">${KIII.t("Due")} ${KII.fmtDate(m.due)}${m.tranche ? " · " + KIII.t("Tranche") + " $" + Number(m.tranche).toLocaleString() : ""}${m.deliverable ? " · " + KIII.t("Evidence") + ": " + escHtml(m.deliverable) : ""}</div>
        ${m.reviewNote ? `<div class="alert alert-info" style="margin:8px 0 0">${KIII.t("KII feedback:")} ${escHtml(m.reviewNote)}</div>` : ""}
        ${m.report ? `<div class="sub2" style="margin-top:6px"><i>${KIII.t("Your report")} (${KII.fmtDate(m.report.date)}):</i> ${escHtml(m.report.text)}</div>` : ""}
        ${canReport ? `<form class="ms-form" data-ms="${escHtml(m.id)}">
          <textarea name="text" required placeholder="${KIII.t("What did you achieve? Include results, evidence links and any problems.")}"></textarea>
          <button class="btn btn-sm">${KIII.t("Submit progress report")}</button></form>` : ""}
      </div>`;
    }).join("");

    // --- tasks assigned to applicant ---
    const myTasks = (rec.tasks || []).filter(t => t.assignedTo === "Applicant");
    const next = myTasks.filter(t => t.status !== "Completed").sort((a,b) => (a.due || "9999").localeCompare(b.due || "9999"))[0];
    const report = ms.find(m => m.status === "Planned" || m.status === "Revision needed");
    document.getElementById("journeyAction").textContent = !app.submitted && app.revisionNote ? KIII.t("Update your application and resubmit it for review.") :
      next ? next.task + (next.due ? " · " + KIII.t("Due") + " " + KII.fmtDate(next.due) : "") :
      report ? KIII.t("Submit a progress report:") + " " + report.title : KIII.t("No action assigned. Check your messages for updates from KII.");
    document.getElementById("taskList").innerHTML = myTasks.length
      ? myTasks.map(t => `<div class="task-item">
          <label class="task-line ${t.status === "Completed" ? "done" : ""}">
            <input type="checkbox" data-task="${t.id}" ${t.status === "Completed" ? "checked" : ""}>
            <span class="tt">${escHtml(t.task)}</span>
            ${t.desc ? `<span class="td">${escHtml(t.desc)}</span>` : ""}
            <span class="tbadge ${t.status === "Completed" ? "done" : ""}">${KIII.t(t.status)}</span>
            <span class="tdue">${KIII.t("Due")} ${KII.fmtDate(t.due)}</span>
          </label>
          ${t.response ? `<div class="task-resp">
              <div class="sub2"><b>${KIII.t("Your response")}</b> · ${KII.fmtDate(t.response.date)}</div>
              ${t.response.text ? `<div class="tr-text">${escHtml(t.response.text)}</div>` : ""}
              ${(t.response.files || []).map(f => f.fileId
                ? `<a href="#" class="view-upload tr-file" data-fid="${escHtml(f.fileId)}" data-name="${escHtml(f.name)}">${escHtml(f.name)}</a>`
                : `<span class="tr-file">${escHtml(f.name)}</span>`).join(" ")}
            </div>` : ""}
          <details class="task-resp-details" ${t.response ? "" : "open"}>
            <summary>${KIII.t(t.response ? "Send an updated response" : "Respond — text, report, image, video or file")}</summary>
            <form class="task-resp-form" data-task="${t.id}">
              <textarea name="text" rows="2" placeholder="${KIII.t("Write your response or report… (optional if you attach a file)")}"></textarea>
              <div class="trf-row">
                <input type="file" name="file" multiple accept="image/*,video/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip">
                <button class="btn btn-sm">${KIII.t("Submit response")}</button>
              </div>
            </form>
          </details>
        </div>`).join("")
      : `<p class="sub" style="margin:0">${KIII.t("No tasks assigned to you yet.")}</p>`;

    // --- meetings scheduled for the applicant ---
    const meets = (rec.meetings || []).filter(m => m.status !== "Cancelled")
      .sort((x, y) => String(x.date || "").localeCompare(String(y.date || "")));
    const todayIso = new Date().toISOString().slice(0, 10);
    const upcoming = meets.filter(m => m.status === "Scheduled" && (!m.date || m.date >= todayIso));
    const pastMeets = meets.filter(m => !upcoming.includes(m)).slice(-4);
    const meetCard = document.getElementById("meetCard");
    meetCard.classList.toggle("hidden", !meets.length);
    const meetLine = m => `<div class="ms-line">
        <div class="ms-head"><b>${escHtml(m.title)}</b>
          <span class="tbadge ${m.status === "Done" ? "done" : ""}">${escHtml(KIII.t(m.status === "Done" ? "Held" : m.status))}</span></div>
        <div class="sub2">${KII.fmtDate(m.date)}${m.timeStart ? " · " + escHtml(m.timeStart) + (m.timeEnd ? "–" + escHtml(m.timeEnd) : "") : ""}</div>
        <div class="sub2">${m.mode === "Online"
          ? KIII.t("Online meeting") + (m.link ? ` — <a href="${escHtml(m.link)}" target="_blank" rel="noopener">${KIII.t("Join meeting")} ↗</a>` : ` — ${KIII.t("link to follow")}`)
          : m.mode === "Hybrid" ? KIII.t("Hybrid") + (m.location ? " — " + escHtml(m.location) : "") + (m.link ? ` · <a href="${escHtml(m.link)}" target="_blank" rel="noopener">${KIII.t("Join")} ↗</a>` : "")
          : escHtml(m.location || KIII.t("Venue to be confirmed"))}</div>
        ${m.reschedHistory?.length ? `<div class="sub2" style="margin-top:4px"><i>${KIII.t("Rescheduled:")} ${KII.fmtDate(m.reschedHistory[m.reschedHistory.length - 1].from)} → ${KII.fmtDate(m.date)} — ${escHtml(m.reschedHistory[m.reschedHistory.length - 1].reason || "")}</i></div>` : ""}
      </div>`;
    document.getElementById("meetList").innerHTML =
      upcoming.map(meetLine).join("") +
      (pastMeets.length ? `<div class="sub2" style="margin:10px 0 4px"><b>${KIII.t("Earlier meetings")}</b></div>` + pastMeets.map(meetLine).join("") : "");

    // --- notifications / sent emails ---
    const msgs = amsGetMessages().filter(m => m.appId === rec.id).slice(0, 6);
    document.getElementById("notifList").innerHTML = msgs.length
      ? msgs.map(m => `<div class="notif-line">
          <span class="nico">✉</span>
          <div><b>${escHtml(m.subject)}</b>
            <div class="sub2">${escHtml(m.tpl || "")} · ${KIII.t("sent")} ${KII.fmtDate(m.date)} ${KIII.t("by KII")}</div>
          </div></div>`).join("")
      : `<p class="sub" style="margin:0">${KIII.t("No notifications yet.")}</p>`;

    paintChat(rec);
  }

  function paintChat(rec) {
    const chat = amsGetChat(rec.id);
    const box = document.getElementById("chatBox");
    if (!box) return;
    box.innerHTML = chat.length
      ? chat.map(m => `<div class="chat-msg ${m.from === "applicant" ? "mine" : "theirs"}">
          ${m.text ? `<div class="cm">${escHtml(m.text)}</div>` : ""}
          ${(m.files || []).map(f => f.fileId ? `<a href="#" class="chat-file" data-fid="${escHtml(f.fileId)}">📄 ${escHtml(f.name)}</a>` : "").join("")}
          <div class="cm-meta">${escHtml(m.from === "applicant" ? m.name : "KII")} · ${new Date(m.date).toLocaleString(KIII.lang() === "en" ? "en-GB" : KIII.lang())}</div>
        </div>`).join("")
      : `<p class="sub" style="margin:0">${KIII.t("No messages yet — say hello to the KII team.")}</p>`;
    box.scrollTop = box.scrollHeight;
    box.onclick = async (e) => {
      const a = e.target.closest(".chat-file");
      if (!a) return;
      e.preventDefault();
      const f = await KII.getFile(a.dataset.fid);
      if (f) window.open(URL.createObjectURL(f), "_blank");
    };
  }

  // applicant completes a task -> update AMS record + activity + notify
  document.getElementById("taskList").addEventListener("change", (e) => {
    const cb = e.target.closest("input[data-task]");
    if (!cb) return;
    const list = amsGetApplicants();
    const rec = list.find(x => x.id === recId);
    const t = rec && (rec.tasks || []).find(x => x.id === cb.dataset.task);
    if (!t) return;
    t.status = cb.checked ? "Completed" : "Open";
    const fullName = user.firstName + " " + user.secondName + " " + user.thirdName;
    (rec.activities = rec.activities || []).unshift({
      date: new Date().toISOString(), icon: "task",
      title: cb.checked ? "Applicant completed a task" : "Applicant reopened a task",
      desc: t.task, by: "Applicant",
    });
    rec.lastActivity = new Date().toISOString();
    amsSaveApplicants(list);
    amsGetStaff().forEach(s => { if (s.active && (s.name === rec.assignedToName || (s.perms || []).includes("manage_tasks")))
      amsNotify(s.id, `${fullName} ${cb.checked ? "completed" : "reopened"} task "${t.task}" (${rec.name})`, `admin.html?v=applicant&id=${encodeURIComponent(rec.id)}&tab=tasks`); });
    renderTracker();
  });

  // applicant submits a task response (text and/or files) -> AMS record + notify staff
  document.getElementById("taskList").addEventListener("submit", async (e) => {
    const form = e.target.closest(".task-resp-form");
    if (!form) return;
    e.preventDefault();
    const text = form.text.value.trim();
    const files = Array.from(form.file.files || []);
    if (!text && !files.length) { alert(KIII.t("Write a response or attach a file first.")); return; }
    const list = amsGetApplicants();
    const rec = list.find(x => x.id === recId);
    const t = rec && (rec.tasks || []).find(x => x.id === form.dataset.task);
    if (!t) return;
    const btn = form.querySelector("button[type=submit], button");
    if (btn) { btn.disabled = true; btn.textContent = KIII.t("Uploading…"); }
    const metas = [];
    for (const f of files) {
      const meta = { name: f.name, size: f.size, type: f.type };
      const fid = `taskresp/${rec.id}/${t.id}/${Date.now()}_${metas.length}`;
      if (await KII.saveFile(fid, f)) meta.fileId = fid;
      metas.push(meta);
    }
    t.response = { text, date: new Date().toISOString(), files: metas };
    t.status = "Completed";
    const fullName = user.firstName + " " + user.secondName + " " + user.thirdName;
    (rec.activities = rec.activities || []).unshift({
      date: new Date().toISOString(), icon: "task",
      title: "Applicant submitted a task response",
      desc: t.task + (metas.length ? ` — ${metas.length} file(s)` : ""), by: "Applicant",
    });
    rec.lastActivity = new Date().toISOString();
    amsSaveApplicants(list);
    amsGetStaff().forEach(s => { if (s.active && (s.name === rec.assignedToName || (s.perms || []).includes("manage_tasks")))
      amsNotify(s.id, `${fullName} submitted a response for task "${t.task}" (${rec.name})`, `admin.html?v=applicant&id=${encodeURIComponent(rec.id)}&tab=tasks`); });
    renderTracker();
  });

  // open an uploaded task-response file
  document.getElementById("taskList").addEventListener("click", async (e) => {
    const link = e.target.closest(".view-upload");
    if (!link) return;
    e.preventDefault();
    const file = await KII.getFile(link.dataset.fid);
    if (!file) { alert(KIII.t("File not found in local storage.")); return; }
    const url = URL.createObjectURL(file);
    const win = window.open(url, "_blank");
    if (!win) { const a = document.createElement("a"); a.href = url; a.download = link.dataset.name || "file"; a.click(); }
  });

  // applicant submits a milestone progress report -> AMS record + notify responsible staff
  document.getElementById("msList").addEventListener("submit", (e) => {
    const form = e.target.closest(".ms-form");
    if (!form) return;
    e.preventDefault();
    const text = form.text.value.trim();
    if (!text) return;
    const list = amsGetApplicants();
    const rec = list.find(x => x.id === recId);
    const m = rec && (rec.milestones || []).find(x => x.id === form.dataset.ms);
    if (!m) return;
    m.report = { text, date: new Date().toISOString() };
    m.status = "Report submitted";
    rec.lastActivity = m.report.date;
    (rec.activities = rec.activities || []).unshift({ date: m.report.date, icon: "doc",
      title: "Milestone progress report submitted", desc: m.title, by: "Applicant" });
    amsSaveApplicants(list);
    const link = `admin.html?v=applicant&id=${encodeURIComponent(rec.id)}&tab=milestones`;
    amsGetStaff().filter(s => s.active && (s.name === rec.assignedToName || (s.perms || []).includes("manage_financials")))
      .forEach(s => amsNotify(s.id, `Progress report submitted for milestone "${m.title}" (${rec.name})`, link));
    renderTracker();
  });

  document.querySelector('#chatForm input[type=file]')?.addEventListener("change", (e) => {
    const p = document.getElementById("chatPicked");
    if (p) p.innerHTML = [...e.target.files].map(f => `<span class="chat-file">📎 ${escHtml(f.name)}</span>`).join("");
  });
  document.getElementById("chatForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const rec = getRec();
    const btn = e.target.querySelector("button");
    const text = e.target.text.value.trim();
    const files = [];
    const picked = [...(e.target.files?.files || [])];
    if (picked.length) { btn.disabled = true; btn.textContent = KIII.t("Uploading…"); }
    for (const fl of picked) {
      const fid = amsUid("f");
      if (await KII.saveFile(fid, fl)) files.push({ fileId: fid, name: fl.name, size: fl.size, type: fl.type });
      else alert(KIII.t("Could not upload") + ` "${fl.name}" — ` + KIII.t("it may be too large, please try again."));
    }
    btn.disabled = false; btn.textContent = KIII.t("Send");
    if (!rec || (!text && !files.length)) return;
    const fullName = user.firstName + " " + user.secondName + " " + user.thirdName;
    amsPostChat(rec.id, { from: "applicant", name: fullName, text, files });
    if (e.target.files) e.target.files.value = "";
    const pEl = document.getElementById("chatPicked");
    if (pEl) pEl.innerHTML = "";
    const s = rec.assignedToName && amsGetStaff().find(x => x.name === rec.assignedToName);
    if (s) amsNotify(s.id, `New chat message from ${fullName} (${rec.name})`, `admin.html?v=applicant&id=${encodeURIComponent(rec.id)}&tab=chat`);
    e.target.text.value = "";
    markChatRead("app:" + rec.id, "applicant:" + user.email);
    renderTracker();
  });

  /* ---------- live chat: new staff messages refresh the box and raise an alert ---------- */
  function chatAlert() {
    const ideas = KII.getApplications(user.email);
    const unread = amsChatUnreadApplicant(ideas.map(i => KII.portalId(user.email, i)), "applicant:" + user.email);
    const total = Object.values(unread).reduce((a, b) => a + b, 0);
    const toast = document.getElementById("chatToast");
    const badge = document.getElementById("chatBadge");
    const currentUnread = app && unread[recId] || 0;
    if (badge) { badge.textContent = currentUnread > 99 ? "99+" : currentUnread; badge.classList.toggle("hidden", !currentUnread); }
    if (!toast) return;
    if (!total) { toast.classList.add("hidden"); return; }
    const firstId = Object.keys(unread)[0];
    const firstIdea = ideas.find(i => KII.portalId(user.email, i) === firstId);
    const title = firstIdea?.data?.innovation?.title || firstIdea?.data?.supporting?.title || KIII.t("your application");
    toast.innerHTML = `<b>💬 ${total} ${KIII.t(total > 1 ? "new messages" : "new message")} ${KIII.t("from the KII team")}</b>
      <span>${KIII.t("on")} “${escHtml(title)}”</span><button type="button">${KIII.t("Open chat")}</button>`;
    toast.classList.remove("hidden");
    toast.querySelector("button").onclick = () => {
      if (firstIdea && (firstIdea.id || "legacy") !== (app?.id || "legacy")) {
        KII.selectApplication(user.email, firstIdea.id || "legacy");
        app = firstIdea; render();
      }
      markChatRead("app:" + firstId, "applicant:" + user.email);
      toast.classList.add("hidden");
      document.getElementById("chatBox")?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
  }
  window.addEventListener("kii:chat", () => {
    chatAlert();
    const rec = app && getRec();
    if (rec) paintChat(rec);
  });
  /* a chat is marked read when the applicant interacts with it */
  document.getElementById("chatBox")?.addEventListener("click", () => app && markChatRead("app:" + recId));
  chatAlert();

  window.addEventListener("kii:language", () => {
    // Keep the actual response controls (including their FileLists) across a tracker repaint.
    const formKey = f => f.className + ":" + (f.dataset.task || f.dataset.ms);
    const drafts = new Map([...document.querySelectorAll(".ms-form, .task-resp-form")].map(f =>
      [formKey(f), { form: f, open: f.closest("details")?.open }]));
    render();
    document.querySelectorAll(".ms-form, .task-resp-form").forEach(f => {
      const draft = drafts.get(formKey(f));
      if (!draft) return;
      const original = draft.form;
      original.elements.text.placeholder = f.elements.text.placeholder;
      const button = original.querySelector("button");
      button.textContent = button.disabled ? KIII.t("Uploading…") : f.querySelector("button").textContent;
      if (f.closest("details")) f.closest("details").open = draft.open;
      f.replaceWith(original);
    });
    chatAlert();
  });
  render();
  if (openChat) { // the applicant chose "Open chat" — land on the conversation, already read
    const box = document.getElementById("chatBox");
    if (app && box) { markChatRead("app:" + recId); box.scrollIntoView({ block: "center" }); }
  }
}
