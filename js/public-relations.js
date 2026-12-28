/* Shared workflow for server requests and the browser-only demo. */
const Relations = (() => {
  const services = ["Social media", "Graphic design", "Photography", "Video production", "Event coverage",
    "Press release", "Media outreach", "Website content", "Translation", "Other"];
  const priorities = ["Normal", "High", "Urgent"];
  const closed = r => ["Completed", "Cancelled", "Declined"].includes(r.status);
  const manages = s => !!s?.active && (s.role === "master_admin" || s.perms?.includes("manage_relations"));
  const visible = (rows, me) => rows.filter(r => manages(me) || r.requester === me.id);
  function next(r, me) {
    if (closed(r)) return [];
    const states = [];
    if (manages(me)) {
      if (r.status === "Submitted") states.push("In progress", "Declined");
      if (r.status === "In progress") states.push("Ready for review");
    }
    if (me.id === r.requester) {
      if (r.status === "Ready for review") states.push("Completed", "In progress");
      states.push("Cancelled");
    }
    return states;
  }
  function update(rows, me, team, data, id) {
    const text = (key, max = 200) => String(data[key] || "").trim().slice(0, max);
    const note = text("note", 3000), owner = text("owner"), link = text("link", 2000);
    const time = new Date().toISOString();
    const fail = message => { throw Object.assign(new Error(message), { status: 400 }); };
    if (link && !/^https?:\/\/[^\s]+$/i.test(link)) fail("Enter a full http or https link.");
    const old = data.id && visible(rows, me).find(r => r.id === data.id);
    let r;
    if (!data.id) {
      const title = text("title"), brief = text("brief", 5000), due = text("due");
      if (!title || !brief || !services.includes(data.service) || !priorities.includes(data.priority))
        fail("Complete the request title, service, priority and brief.");
      if (!/^\d{4}-\d\d-\d\d$/.test(due) || !Number.isFinite(Date.parse(due)) || new Date(due).toISOString().slice(0, 10) !== due)
        fail("Enter a valid deadline.");
      r = { id, title, brief, due, service: data.service, priority: data.priority, audience: text("audience"),
        requester: me.id, owner: "", status: "Submitted", history: [] };
    } else {
      if (!old || closed(old)) fail("This request is unavailable or closed.");
      if (old.history.length !== data.version) fail("Someone updated this request. Refresh before saving.");
      r = { ...old };
      if (data.status && data.status !== old.status) {
        if (!next(old, me).includes(data.status)) fail("That status change is not available.");
        if (!note && !link && ["Declined", "Ready for review", "Cancelled"].includes(data.status)) fail("Add an explanation or delivery link.");
        if (old.status === "Ready for review" && data.status === "In progress" && !note) fail("Describe the changes needed.");
        r.status = data.status;
      }
    }
    if (owner && owner !== r.owner) {
      if (!manages(me) || !team.some(s => s.id === owner && manages(s))) fail("Choose an active PR officer.");
      r.owner = owner;
    }
    if (r.status === "In progress" && !r.owner) r.owner = me.id;
    if (old && old.status === r.status && old.owner === r.owner && !note && !link) fail("Add a comment or change the request.");
    r.history = [...r.history, { time, by: me.name, status: r.status, owner: r.owner, note, link }];
    const recipients = new Set([r.requester, r.owner, old?.owner]);
    if (!r.owner) team.filter(manages).forEach(s => recipients.add(s.id));
    return { record: r, notify: [...recipients].filter(x => x && x !== me.id) };
  }
  return { services, priorities, manages, visible, closed, next, update };
})();
if (typeof module !== "undefined") module.exports = Relations;

async function relationsData(data) {
  if (window.KIIServer?.enabled) {
    const result = await KIIServer.post("/api/relations", data);
    if (!result.ok) throw new Error(result.json.error || "Could not reach Public Relations. Check the server version.");
    return result.json;
  }
  const key = "demo_relations", rows = JSON.parse(localStorage.getItem(key) || "[]");
  if (data.workspace) {
    if (!Relations.manages(staff)) throw new Error("PR access required.");
    const records = JSON.parse(localStorage.getItem("demo_communications") || "[]");
    if (data.action === "list") return { rows: records, briefs: rows };
    const { record, notify } = Communications.update(records, rows, staff, amsGetStaff().filter(Relations.manages), data, amsUid("com"));
    localStorage.setItem("demo_communications", JSON.stringify([record, ...records.filter(x => x.id !== record.id)]));
    notify.forEach(id => amsNotify(id, `Public Relations: ${record.kind} updated`, `admin.html?v=relations&tab=${record.kind}&id=${record.id}`));
    amsAudit(staff.name, "Public Relations", `${record.id}: ${data.op}`);
    return { id: record.id };
  }
  if (data.action === "list") return { rows: Relations.visible(rows, staff) };
  const { record, notify } = Relations.update(rows, staff, amsGetStaff(), data, amsUid("rel"));
  localStorage.setItem(key, JSON.stringify([record, ...rows.filter(r => r.id !== record.id)]));
  notify.forEach(id => amsNotify(id, `Public Relations: ${record.status}`, "admin.html?v=relations&id=" + record.id));
  amsAudit(staff.name, "Public Relations", `${record.id}: ${record.status}`);
  return { id: record.id };
}

async function viewRelations(body) {
  const manager = Relations.manages(staff), people = amsGetStaff(), id = P.get("id");
  if (manager) {
    const section = P.get("tab") || (id ? "requests" : "overview");
    body.innerHTML = `<section class="comms"><div class="page-head-row"><div class="page-title">Public Relations</div>
      <a class="abtn" href="?v=relations&tab=requests&id=new">+ New request</a></div>${commsTabs(section)}<div id="commsBody"></div></section>`;
    body.querySelector(".com-jump").onchange = e => nav("?v=relations&tab=" + e.target.value);
    body = body.querySelector("#commsBody");
    if (section !== "requests") return viewCommunications(body, section, id);
  }
  const name = key => people.find(s => s.id === key)?.name || (key ? "Former staff" : "Unassigned");
  const opts = values => values.map(v => `<option>${escA(v)}</option>`).join("");
  const ownerField = r => !manager ? "" : `<label>PR officer<select name="owner">
    <option value="">${r?.owner ? "Keep current officer" : "PR team inbox"}</option>
    ${people.filter(Relations.manages).map(s => `<option value="${escA(s.id)}" ${s.id === r?.owner ? "selected" : ""}>${escA(s.name)}${s.id === staff.id ? " (me)" : ""}</option>`).join("")}</select></label>`;
  body.innerHTML = `<section class="relations"><div class="page-head-row"><div><div class="page-title">${manager ? "Requests" : "Public Relations"}</div>
    <p class="sub2">${manager ? "Coordinate incoming briefs and your own communications work." : "Request communications support and review the work delivered to you."}</p></div>
    ${id ? '<a class="abtn ghost" href="?v=relations&tab=requests">All requests</a>' : manager ? "" : '<a class="abtn" href="?v=relations&id=new">+ New request</a>'}</div>
    <div class="ams-card" aria-live="polite">Loading requests...</div></section>`;
  const card = body.querySelector(".relations .ams-card");
  const actions = `<label>Reference or delivery link<input type="url" name="link" placeholder="https://..." maxlength="2000"></label>
    <p role="alert"></p><button class="abtn">${id === "new" ? "Submit request" : "Save update"}</button>`;
  let rows = [], r;
  if (id !== "new") {
    try { ({ rows } = await relationsData({ action: "list" })); }
    catch (err) { card.textContent = err.message; return; }
    if (!card.isConnected) return;
    r = rows.find(x => x.id === id);
  }
  if (!id) {
    const active = x => !Relations.closed(x);
    const late = x => active(x) && x.due < hrToday();
    const groups = {
      Active: active,
      ...(manager ? { Unassigned: x => active(x) && !x.owner, "Assigned to me": x => active(x) && x.owner === staff.id } : {}),
      "My requests": x => x.requester === staff.id,
      "For review": x => x.status === "Ready for review",
      Overdue: late, Closed: Relations.closed, All: () => true
    };
    card.innerHTML = `<div class="rel-groups">${Object.keys(groups).map(k => `<button class="abtn ghost sm" data-group="${k}">${k} <b>${rows.filter(groups[k]).length}</b></button>`).join("")}</div>
      <div class="inline-form grid-2"><input type="search" placeholder="Search title, requester or officer" aria-label="Search requests">
      <select aria-label="Filter service"><option value="">All services</option>${opts(Relations.services)}</select></div>
      <div class="rel-results"></div>`;
    let group = "Active";
    const paint = () => {
      const query = card.querySelector("input").value.trim().toLowerCase(), service = card.querySelector("select").value;
      card.querySelectorAll("[data-group]").forEach(b => b.setAttribute("aria-pressed", b.dataset.group === group));
      const matches = rows.filter(groups[group]).filter(x => (!service || x.service === service) &&
        [x.title, name(x.owner), name(x.requester)].some(v => v.toLowerCase().includes(query))).sort((a, b) => a.due.localeCompare(b.due));
      card.querySelector(".rel-results").innerHTML = matches.map(x => `<a class="rel-row" href="?v=relations&id=${encodeURIComponent(x.id)}">
        <div><span class="sub2">${escA(x.service)} / ${escA(x.priority)}</span><br><strong>${escA(x.title)}</strong>
        <div class="sub2">${escA(name(x.requester))} &rarr; ${escA(name(x.owner))}</div></div>
        <div><span class="chip ${Relations.closed(x) ? "chip-inactive" : "chip-stage"}">${escA(x.status)}</span>
        <div class="${late(x) ? "chip chip-overdue" : "sub2"}">${late(x) ? "Overdue" : "Due"} ${amsFmtDate(x.due)}</div></div></a>`).join("") ||
        '<div class="empty-state">No requests in this view. Try All or create a new request.</div>';
    };
    card.querySelectorAll("[data-group]").forEach(b => b.onclick = () => { group = b.dataset.group; paint(); });
    card.oninput = paint;
    paint();
    return;
  }
  if (id === "new") {
    card.innerHTML = `<h3>New communications brief</h3><form class="inline-form">
      <label>Request title *<input name="title" required maxlength="200" placeholder="e.g. Film the startup showcase"></label>
      <div class="grid-2"><label>Service<select name="service">${opts(Relations.services)}</select></label>
      <label>Priority<select name="priority">${opts(Relations.priorities)}</select></label>
      <label>Needed by *<input type="date" name="due" required></label>
      <label>Audience and channels<input name="audience" maxlength="200" placeholder="Founders, LinkedIn and Instagram"></label>
      ${ownerField()}</div><label>Brief *<textarea name="brief" rows="5" required maxlength="5000" placeholder="Goal, deliverables, languages, event time and location"></textarea></label>${actions}</form>`;
  } else if (r) {
    const transitions = Relations.next(r, staff);
    card.innerHTML = `<span class="chip chip-stage">${escA(r.status)}</span><h2>${escA(r.title)}</h2>
      <p>${escA(r.service)} / ${escA(r.priority)} / Due ${amsFmtDate(r.due)}</p>
      <p>Requested by <b>${escA(name(r.requester))}</b> &middot; PR officer: <b>${escA(name(r.owner))}</b></p>
      <p>${escA(r.audience)}</p><p class="rel-text">${escA(r.brief)}</p>
      ${manager ? `<a class="abtn ghost sm" href="?v=relations&tab=post&id=new&request=${encodeURIComponent(r.id)}">Create editorial draft</a>` : ""}
      ${Relations.closed(r) ? "" : `<form class="inline-form"><div class="grid-2">${ownerField(r)}
        <label>Next step<select name="status"><option value="">Keep current status</option>${transitions.map(s =>
          `<option value="${s}">${s === "Completed" ? "Approve and complete" : s === "In progress" && r.status === "Ready for review" ? "Request changes" : s}</option>`).join("")}</select></label></div>
        <label>Comment or feedback<textarea name="note" rows="3" maxlength="3000" placeholder="Share progress, explain a decision or describe revisions"></textarea></label>${actions}</form>`}
      <h3>Activity</h3>${[...r.history].reverse().map(h => `<div class="rel-event"><b>${escA(h.by)} &middot; ${escA(h.status)}</b>
        <div class="sub2">${new Date(h.time).toLocaleString()} / ${escA(name(h.owner))}</div>
        <div class="rel-text">${escA(h.note)}</div>${/^https?:\/\//i.test(h.link) ? `<a target="_blank" rel="noopener noreferrer" href="${escA(h.link)}">Open shared link</a>` : ""}</div>`).join("")}`;
  } else { card.textContent = "Request not found or unavailable to your account."; return; }
  const form = card.querySelector("form");
  if (form) form.onsubmit = async e => {
    e.preventDefault();
    const button = form.querySelector(".abtn");
    button.disabled = true;
    try {
      const result = await relationsData({ ...Object.fromEntries(new FormData(form)), action: "save", id: r?.id, version: r?.history.length });
      if (card.isConnected) nav("?v=relations&id=" + encodeURIComponent(result.id));
    } catch (err) { form.querySelector("[role=alert]").textContent = err.message; }
    finally { button.disabled = false; }
  };
}
