/* Only the projected events leave the server. The static demo uses the same projection. */
function teamCalendarFeed(me, read, today) {
  const canSee = p => me.perms?.includes(p) || me.role === "master_admin";
  const people = read("kii_hr_people", []), staffList = read("kii_staff", []), accounts = staffList.filter(s => s.active);
  const readStaffIds = new Set(staffList.map(s => s.id));
  const profiles = new Map(people.map(p => [p.id, p]));
  const directory = [...accounts, ...people.filter(p => !p.linked && p.status !== "Left" && !readStaffIds.has(p.id))]
    .map(s => ({ id: s.id, name: s.name, department: profiles.get(s.id)?.department || "" }));
  const ids = new Set(directory.map(s => s.id)), aliases = new Map();
  const norm = s => String(s || "").trim().toLowerCase();
  for (const s of accounts) for (const key of [s.name, s.email].map(norm).filter(Boolean)) {
    if (!aliases.has(key)) aliases.set(key, s.id);
    else if (aliases.get(key) !== s.id) aliases.set(key, null);
  }
  const resolve = values => [...new Set(values.map(v => ids.has(v) ? v : aliases.get(norm(v))).filter(Boolean))];
  const events = [];
  function add(kind, day, title, members, extra = {}) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day)) return;
    events.push({ kind, day, title, members: members.filter(x => ids.has(x)), ...extra });
  }
  const settings = read("kii_hr_settings", {}), rules = read("kii_ams_settings", {});
  const blind = rules.blindReview && me.role === "evaluator";
  const leaveTypes = settings.leaveTypes || [];
  for (const r of read("kii_hr_leave", [])) {
    const own = r.staffId === me.id, manager = profiles.get(r.staffId)?.managerId === me.id;
    if (!ids.has(r.staffId) || !(r.status === "Approved" || (r.status === "Pending" && (own || manager || canSee("manage_hr"))))) continue;
    const remote = leaveTypes.find(t => t.id === r.type)?.notLeave ?? (r.type === "remote");
    const title = remote ? "Remote work" : "On leave";
    add(remote ? "Remote" : "Leave", r.from, title + (r.half ? " (half day)" : "") + (r.status === "Pending" ? " - pending" : ""),
      [r.staffId], { end: r.to, pending: r.status === "Pending", half: !!r.half,
        href: own ? "?v=myhr&tab=leave" : canSee("manage_hr") ? "?v=hr&tab=leave" : manager ? "?v=myhr&tab=team" : "" });
  }
  for (const s of accounts) {
    if (!s.ooo || (s.oooUntil && s.oooUntil <= today)) continue;
    add("Away", today, "Out of office", [s.id], { until: s.oooUntil || "" });
  }
  function meeting(m, applicant) {
    if (["Cancelled", "Canceled"].includes(m.status)) return;
    const attendees = resolve(m.attendees || []), organizer = resolve([m.byId || m.by]);
    const members = attendees.length ? attendees : organizer;
    const details = (canSee("manage_meetings") || members.includes(me.id) || organizer.includes(me.id)) &&
      (!applicant || (canSee("view_applicants") && !blind));
    if (!details && !members.length) return;
    add("Meetings", m.date, details ? m.title || "Meeting" : "Busy - meeting", members, {
      time: m.timeStart || m.time || "", finish: m.timeEnd || "", done: m.status === "Done",
      href: details && canSee("manage_meetings") ? "?v=meetings&mo=" + String(m.date).slice(0, 7) : ""
    });
  }
  read("kii_ams_imeets", []).forEach(m => meeting(m, false));
  function task(t, app) {
    const members = resolve([t.assignedTo, ...(t.assignees || [])]);
    if (!canSee("manage_tasks") && t.byId !== me.id && !members.includes(me.id)) return;
    if (["Cancelled", "Canceled"].includes(t.status)) return;
    add("Tasks", t.due, app && blind ? "Application task" : t.task, members, { time: t.dueTime, done: t.status === "Completed",
      href: app ? `?v=applicant&id=${encodeURIComponent(app.id)}&tab=tasks` : "?v=tasks" });
  }
  read("kii_ams_itasks", []).forEach(t => task(t));
  for (const a of read("kii_ams_applicants", [])) {
    if (a.archived) continue;
    (a.meetings || []).forEach(m => meeting(m, true));
    if (!canSee("view_applicants")) continue;
    (a.tasks || []).forEach(t => task(t, a));
    for (const m of a.milestones || []) add("Milestones", m.due, blind ? "Project milestone" : m.title,
      resolve([m.owner || a.assignedToName]), { done: m.status === "Approved", href: `?v=applicant&id=${encodeURIComponent(a.id)}&tab=milestones` });
  }
  const jobs = new Map(read("kii_hr_jobs", []).map(j => [j.id, j]));
  const recruiter = canSee("manage_hr") || canSee("manage_recruitment");
  for (const c of read("kii_hr_candidates", [])) for (const iv of c.interviews || []) {
    if (iv.status === "Cancelled") continue;
    const members = iv.panel || [];
    if (!recruiter && jobs.get(c.jobId)?.hiringManagerId !== me.id && !members.includes(me.id)) continue;
    add("Interviews", iv.date, `${iv.title || "Interview"}: ${c.name}`, members,
      { time: iv.time, href: `?v=hr&tab=candidate&id=${encodeURIComponent(c.id)}` });
  }
  if (recruiter) for (const j of jobs.values()) if (j.status === "Open")
    add("Deadlines", j.closing, "Vacancy closes: " + j.title, [j.hiringManagerId], { href: "?v=hr&tab=jobs" });
  add("Deadlines", rules.deadline, rules.callName || "Application deadline", []);
  const pr = canSee("manage_relations");
  for (const b of read("kii_relations", [])) {
    if ((!pr && b.requester !== me.id) || ["Cancelled", "Declined"].includes(b.status)) continue;
    add("PR", b.due, b.title, [...new Set([b.requester, b.owner])], { done: b.status === "Completed", href: "?v=relations&id=" + encodeURIComponent(b.id) });
  }
  if (pr) {
    const records = read("kii_communications", []);
    const permitted = new Set(records.filter(x => x.kind === "contact" && x.stage === "Contact permitted").map(x => x.id));
    for (const x of records) {
      const info = { href: `?v=relations&tab=${x.kind}&id=${encodeURIComponent(x.id)}`, time: x.time };
      if (x.kind === "post") add("PR", x.date, `${x.channel}: ${x.title}`, [x.owner], { ...info, done: x.stage === "Published" });
      if (x.kind === "campaign") add("PR", x.end, `Campaign ends: ${x.title}`, [x.owner], { ...info, done: x.stage === "Finished" });
      if (x.kind === "issue" && x.stage !== "Resolved") add("PR", x.date, "Crisis briefing: " + x.title, [x.owner], info);
      if (x.kind === "pitch" && permitted.has(x.contact) && !["Covered", "Declined"].includes(x.stage))
        add("PR", x.follow || x.date, "Outreach: " + x.title, [x.owner], info);
    }
  }
  return { directory, events, weekend: settings.weekend, holidays: settings.holidays };
}
if (typeof module !== "undefined") module.exports = teamCalendarFeed;

async function viewTeamCalendar(body) {
  const today = Communications.dayInErbil();
  body.innerHTML = `<section class="team-cal"><div class="page-head-row"><div><div class="page-title">Team Calendar</div>
    <p class="sub2">Staff availability and deadlines &middot; Erbil time &middot; Private meetings appear as busy.</p></div>
    <div class="com-actions">${can("manage_meetings") ? '<a class="abtn ghost sm" href="?v=meetings">Meetings</a>' : ""}
    <a class="abtn sm" href="?v=myhr&tab=leave&new=1">Request leave</a></div></div>
    <div class="ams-card tc-body">Loading schedule...</div></section>`;
  const root = body.querySelector(".tc-body");
  let feed;
  try {
    if (window.KIIServer?.enabled) {
      await KIIServer.flush?.();
      const res = await fetch("/api/team-calendar", { cache: "no-store" });
      if (!res.ok) throw new Error();
      feed = await res.json();
    } else {
      const keys = { kii_communications: "demo_communications", kii_relations: "demo_relations" };
      feed = teamCalendarFeed(staff, (key, fallback) => JSON.parse(localStorage.getItem(keys[key] || key)) || fallback, today);
    }
  } catch {
    root.innerHTML = `Could not load the shared schedule. <button class="abtn ghost sm">Try again</button>`;
    root.querySelector("button").onclick = route;
    return;
  }
  if (!root.isConnected) return;
  const { directory, events, weekend = HR_DEFAULTS.weekend, holidays = HR_DEFAULTS.holidays } = feed;
  const people = new Map(directory.map(s => [s.id, s]));
  const departments = [...new Set(directory.map(s => s.department).filter(Boolean))].sort();
  const kinds = ["Meetings", "Leave", "Away", "Remote", "Holidays", "Tasks", "Milestones", "Interviews", "Deadlines", "PR"];
  const colors = ["#2767bb", "#a54670", "#b55028", "#08776e", "#9c6900", "#6351a3", "#58677a", "#076b99", "#bf3838", "#217447"];
  const color = kind => colors[kinds.indexOf(kind)];
  const option = (v, label) => `<option value="${escA(v)}">${escA(label)}</option>`;
  const unique = rows => new Set(rows.flatMap(x => x.members)).size;
  let chosen = /^\d{4}-\d\d-\d\d$/.test(P.get("day")) && hrIso(hrDate(P.get("day"))) === P.get("day") ? P.get("day") : today;
  let mode = ["month", "week", "day", "agenda"].includes(P.get("mode")) ? P.get("mode") : "month";
  const selected = new Set(P.has("types") ? P.get("types").split(",").filter(k => kinds.includes(k)) : kinds);
  const shift = (iso, n) => { const d = hrDate(iso); d.setDate(d.getDate() + n); return hrIso(d); };
  const label = iso => hrDate(iso).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const who = x => x.members.map(id => people.get(id)?.name).filter(Boolean).join(", ");
  const time = x => [x.time, x.finish].filter(Boolean).join(" - ");
  root.innerHTML = `<div class="tc-filters inline-form">
    <label>Team<select id="tcTeam"><option value="">All departments</option>${departments.map(d => option(d, d)).join("")}</select></label>
    <label>Person<select id="tcPerson"></select></label>
    <label>Find events<input id="tcSearch" type="search" placeholder="Name or keyword"></label>
    <button class="abtn ghost sm" id="tcMine">My schedule</button><button class="abtn ghost sm" id="tcReset">Reset</button></div>
    <div class="tc-types" aria-label="Event types"><button data-kind="all">All types</button>${kinds.map(k =>
      `<button data-kind="${k}" style="--event:${color(k)}">${k}</button>`).join("")}
      <label><input type="checkbox" id="tcDone"> Include completed</label></div>
    <div class="tc-bar"><div class="com-actions"><button class="abtn ghost sm" data-step="-1" aria-label="Previous period">&larr;</button>
    <button class="abtn ghost sm" data-step="0">Today</button><button class="abtn ghost sm" data-step="1" aria-label="Next period">&rarr;</button>
    <strong id="tcPeriod"></strong></div><div class="com-actions">${["month", "week", "day", "agenda"].map(m =>
      `<button class="abtn ghost sm" data-mode="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}
    <button class="abtn ghost sm" id="tcRefresh">Refresh</button></div></div><div id="tcResults"></div>`;
  const get = id => root.querySelector("#tc" + id);
  const team = get("Team"), person = get("Person"), search = get("Search"), done = get("Done"), results = get("Results");
  function setPeople(key) {
    person.innerHTML = '<option value="">Everyone</option>' + directory.filter(s => !team.value || s.department === team.value)
      .sort((a, b) => a.name.localeCompare(b.name)).map(s => option(s.id, `${s.name}${s.id === staff.id ? " (me)" : ""}`)).join("");
    person.value = key || "";
  }
  team.value = P.get("team") || "";
  setPeople(P.get("person"));
  done.checked = P.has("completed");
  function paint() {
    const params = new URLSearchParams({ v: "calendar", day: chosen, mode });
    if (team.value) params.set("team", team.value);
    if (person.value) params.set("person", person.value);
    if (done.checked) params.set("completed", "1");
    if (selected.size !== kinds.length) params.set("types", [...selected].join(","));
    if (view === "calendar") history.replaceState(null, "", "?" + params);
    root.querySelectorAll("[data-kind]").forEach(b => b.setAttribute("aria-pressed", b.dataset.kind === "all" ? selected.size === kinds.length : selected.has(b.dataset.kind)));
    root.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    const d = hrDate(chosen), month = chosen.slice(0, 7), week = mode === "week", day = mode === "day";
    const start = day ? chosen : week ? shift(chosen, -d.getDay()) : month + "-01";
    const count = day ? 1 : week ? 7 : new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const days = Array.from({ length: count }, (_, i) => shift(start, i));
    get("Period").textContent = day ? label(chosen) : week ? `${label(start)} - ${label(days[6])}` :
      d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    const query = search.value.trim().toLowerCase();
    const matches = x => selected.has(x.kind) && (done.checked || !x.done) &&
      ((!team.value && !person.value) || x.kind === "Holidays" || x.members.some(id =>
        (!team.value || people.get(id)?.department === team.value) && (!person.value || id === person.value))) &&
      `${x.title} ${who(x)} ${x.kind}`.toLowerCase().includes(query);
    const buckets = new Map(days.map(iso => [iso, []]));
    for (const iso of days) {
      for (const h of holidays.filter(h => h.date === iso || h.md === iso.slice(5))) {
        const holiday = { kind: "Holidays", members: [], title: h.name, day: iso };
        if (matches(holiday)) buckets.get(iso).push(holiday);
      }
    }
    for (const x of events) {
      if (!matches(x)) continue;
      if (!x.end && x.kind !== "Away") { buckets.get(x.day)?.push(x); continue; }
      for (const iso of days) {
        if (iso < x.day || (x.end && iso > x.end) || (x.until && iso >= x.until)) continue;
        if (x.kind !== "Away" && (weekend.includes(hrDate(iso).getDay()) || holidays.some(h => h.date === iso || h.md === iso.slice(5)))) continue;
        buckets.get(iso).push(x);
      }
    }
    for (const items of buckets.values()) items.sort((a, b) => String(a.time || "").localeCompare(b.time || ""));
    const current = buckets.get(chosen) || [];
    const summary = [["In meetings", ["Meetings", "Interviews"]], ["Away", ["Leave", "Away"]], ["Remote", ["Remote"]]]
      .map(([text, types]) => `${unique(current.filter(x => types.includes(x.kind) && !x.pending && !x.done))} ${text.toLowerCase()}`).join(" / ");
    function agenda(iso) {
      const items = buckets.get(iso);
      return `<section class="tc-agenda"><h3>${label(iso)} <span class="sub2">${iso === chosen ? summary : ""}</span></h3>
        ${items.map(x => {
          const tag = x.href ? "a" : "div";
          return `<${tag} class="tc-line" style="--event:${color(x.kind)}" ${x.href ? `href="${escA(x.href)}"` : ""}>
            <div><b>${x.kind}</b><small>${escA(time(x))}${x.done ? " Completed" : ""}</small></div>
            <div><strong>${escA(x.title)}</strong><small>${escA(who(x))}</small></div>${x.href ? "<span>&rarr;</span>" : ""}</${tag}>`;
        }).join("") || '<p class="sub2">No matching events for this day.</p>'}</section>`;
    }
    if (mode === "agenda" || day) {
      results.innerHTML = days.filter(iso => day || buckets.get(iso).length).map(agenda).join("") || '<div class="empty-state">No matching events this month.</div>';
      return;
    }
    results.innerHTML = `<div class="tc-grid">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(n => `<strong>${n}</strong>`).join("")}
      ${"<div></div>".repeat(hrDate(start).getDay())}${days.map(iso => {
        const items = buckets.get(iso), limit = week ? 8 : 3;
        return `<button class="tc-day ${weekend.includes(hrDate(iso).getDay()) ? "tc-weekend" : ""}" data-date="${iso}" aria-label="${label(iso)}, ${items.length} events" aria-pressed="${iso === chosen}">
          <b class="${iso === today ? "tc-today" : ""}">${+iso.slice(-2)}</b>
          ${items.slice(0, limit).map(x => `<span style="--event:${color(x.kind)}" title="${escA([time(x), x.title, who(x)].filter(Boolean).join(" / "))}">${escA([x.time, who(x), x.title].filter(Boolean).join(" / "))}</span>`).join("")}
          ${items.length > limit ? `<small>+${items.length - limit} more</small>` : ""}</button>`;
      }).join("")}</div>${agenda(chosen)}`;
  }
  team.onchange = () => { setPeople(""); paint(); };
  search.oninput = person.onchange = done.onchange = paint;
  root.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    const { step, mode: next, date, kind } = b.dataset;
    if (b.id === "tcRefresh") return route();
    if (b.id === "tcReset" || b.id === "tcMine") {
      team.value = search.value = ""; setPeople(b.id === "tcMine" ? staff.id : "");
      done.checked = false; kinds.forEach(k => selected.add(k));
    } else if (kind === "all") kinds.forEach(k => selected.add(k));
    else if (kind) {
      if (selected.size === kinds.length) selected.clear();
      if (selected.has(kind)) selected.delete(kind); else selected.add(kind);
      if (!selected.size) kinds.forEach(k => selected.add(k));
    } else if (next) mode = next;
    else if (date) chosen = date;
    else if (step === "0") chosen = today;
    else if (step) {
      if (mode === "day" || mode === "week") chosen = shift(chosen, Number(step) * (mode === "day" ? 1 : 7));
      else {
        const d = hrDate(chosen);
        chosen = hrIso(new Date(d.getFullYear(), d.getMonth() + Number(step), 1));
      }
    }
    paint();
  };
  paint();
}
