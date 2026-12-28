function commsTabs(section) {
  const tabs = { overview: "Overview", requests: "Requests", calendar: "Calendar" };
  for (const [key, type] of Object.entries(Communications.types)) tabs[key] = type.label;
  tabs.reports = "Reports";
  return `<nav class="com-tabs" aria-label="Public Relations">${Object.entries(tabs).map(([k, label]) =>
    `<a href="?v=relations&tab=${k}" ${section === k ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
    <select aria-label="Public Relations section" class="com-jump">${Object.entries(tabs).map(([k, label]) =>
      `<option value="${k}" ${section === k ? "selected" : ""}>${label}</option>`).join("")}</select>`;
}

async function viewCommunications(body, section, id) {
  const C = Communications, today = C.dayInErbil(), team = amsGetStaff().filter(Relations.manages);
  const url = (kind, key = "") => `?v=relations&tab=${kind}${key ? "&id=" + encodeURIComponent(key) : ""}`;
  const go = (kind, label, key, extra = "") => `<a class="abtn ghost sm" href="${url(kind, key)}${extra}">${escA(label)}</a>`;
  const num = n => Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const date = d => d ? amsFmtDate(d + "T12:00:00") : "";
  const empty = text => `<div class="empty-state">${escA(text)}</div>`;
  const head = (title, hint, buttons = "") => `<div class="page-head-row"><div><h2>${escA(title)}</h2><p class="sub2">${escA(hint)}</p></div><div class="com-actions">${buttons}</div></div>`;
  const panel = (title, html) => `<div class="ams-card"><h3>${title}</h3>${html}</div>`;
  let rows, briefs;
  body.textContent = "Loading workspace...";
  try { ({ rows, briefs } = await relationsData({ workspace: true, action: "list" })); }
  catch (e) { body.textContent = e.message; return; }
  if (!body.isConnected) return;
  const list = kind => kind === "request" ? briefs : rows.filter(r => r.kind === kind);
  const lookup = key => rows.find(x => x.id === key);
  const owner = key => team.find(s => s.id === key)?.name || "Former officer";
  const fieldOptions = type => {
    if (Array.isArray(type)) return type.map(v => [v, v]);
    if (type === "lead") return team.map(s => [s.id, s.name]);
    if (["campaign", "asset", "contact", "request"].includes(type)) return list(type).map(x =>
      [x.id, x.title + (type === "asset" && !C.validAsset(x, today) ? " (not cleared)" :
        type === "contact" ? ` / ${x.outlet} / ${x.stage}` : "")]);
  };
  const activePitch = r => !["Covered", "Declined"].includes(r.stage) && lookup(r.contact)?.stage === "Contact permitted";
  const due = x => x.follow || x.date || x.due || x.end || x.expiry;
  const byDate = (a, b) => String(due(a)).localeCompare(String(due(b)));
  const status = x => {
    if (x.kind === "asset" && x.expiry && x.expiry < today) return "Expired";
    if (x.kind === "pitch" && lookup(x.contact)?.stage !== "Contact permitted") return "Outreach blocked";
    if (x.kind === "issue" && x.stage !== "Resolved") return x.severity;
    return x.stage || x.sentiment || x.status;
  };
  const pill = text => `<span class="com-pill" data-state="${escA(text)}">${escA(text)}</span>`;
  function cards(items, message) {
    return items.map(x => `<a class="com-row" href="${url(x.kind || "requests", x.id)}"><div>
      <b>${escA(x.title)}</b><small>${escA([x.channel || x.outlet || x.category || x.service || lookup(x.contact)?.title || C.types[x.kind]?.item,
        lookup(x.campaign)?.title, x.owner ? owner(x.owner) : "Unassigned"].filter(Boolean).join(" / "))}</small></div>
      <div>${pill(status(x))}<small>${date(due(x))} ${escA(x.time || "")}</small></div></a>`).join("") || empty(message);
  }
  function stats(items) {
    return `<div class="com-stats">${items.map(([label, value, target]) => {
      const text = `<strong>${escA(String(value))}</strong><small>${escA(label)}</small>`;
      return target ? `<a href="${target}">${text}</a>` : `<div>${text}</div>`;
    }).join("")}</div>`;
  }
  const posts = list("post"), campaigns = list("campaign");
  if (section === "overview") {
    const active = briefs.filter(x => !Relations.closed(x)).sort(byDate);
    const review = posts.filter(x => x.stage === "In review").sort(byDate);
    const issues = list("issue").filter(x => x.stage !== "Resolved").sort(byDate);
    const follow = list("pitch").filter(x => activePitch(x) && x.follow && x.follow <= today);
    const agenda = [...posts.filter(x => x.stage !== "Published"), ...active].sort(byDate);
    body.innerHTML = `<div class="com-hero"><small>COMMUNICATIONS / ${date(today)} &middot; ERBIL</small>
      <h2>${agenda.length ? `${agenda.filter(x => due(x) <= today).length} deadlines today or earlier` : "Plan your next story"}</h2>
      <div class="com-actions">${go("campaign", "+ Campaign", "new")}${go("post", "+ Publication", "new")}${go("issue", "Log issue", "new")}</div></div>
      ${stats([["Active briefs", active.length, url("requests")], ["Awaiting sign-off", review.length, url("post") + "&filter=In%20review"],
        ["Follow-ups due", follow.length, url("pitch")], ["Open issues", issues.length, url("issue")]])}
      <div class="grid-2col"><div>${panel("Production deadlines", cards(agenda.slice(0, 7), "Create a brief or publication to start your schedule."))}
      ${panel("Outreach due", cards(follow.sort(byDate), "No media follow-ups due."))}</div>
      <div>${panel("Response watch", cards(issues, "No active issues."))}${panel("Editorial sign-off", cards(review, "No publications awaiting approval."))}
      ${panel("Active campaigns", cards(campaigns.filter(x => x.stage === "Active"), "No campaigns in flight."))}</div></div>`;
    return;
  }
  if (section === "calendar") {
    const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(P.get("month")) ? P.get("month") : today.slice(0, 7);
    const first = new Date(`${month}-01T12:00:00`), shift = n => new Date(first.getFullYear(), first.getMonth() + n, 1);
    const move = (n, label) => go("calendar", label, "", "&month=" + hrIso(shift(n)).slice(0, 7));
    const events = [...posts, ...briefs.filter(x => !Relations.closed(x)), ...list("pitch").filter(activePitch),
      ...list("issue").filter(x => x.stage !== "Resolved")].filter(x => due(x)?.startsWith(month)).sort((a, b) => byDate(a, b) || (a.time || "").localeCompare(b.time || ""));
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    body.innerHTML = head(first.toLocaleDateString("en", { month: "long", year: "numeric" }),
      "Erbil time / Publications, open briefs, media follow-ups and crisis briefings",
      move(-1, "Previous") + go("calendar", "Today") + move(1, "Next") + go("post", "+ Publication", "new")) +
      `<div class="ams-card com-month">${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => `<b>${d}</b>`).join("")}
      ${"<div></div>".repeat(first.getDay())}${Array.from({ length: days }, (_, i) => {
        const iso = `${month}-${String(i + 1).padStart(2, "0")}`;
        return `<div class="${iso === today ? "com-today" : ""}"><a href="${url("post", "new")}&date=${iso}" title="Plan a publication">${i + 1}</a>
          ${events.filter(x => due(x) === iso).map(x => `<a class="com-event" data-kind="${x.kind || "brief"}" href="${url(x.kind || "requests", x.id)}">${escA(x.time || x.service || "Follow-up")} &middot; ${escA(x.title)}</a>`).join("")}</div>`;
      }).join("")}</div>` + panel("Monthly agenda", cards(events, "Nothing planned for this month."));
    return;
  }
  if (section === "reports") {
    renderReports();
    return;
  }
  if (!Object.hasOwn(C.types, section)) { body.textContent = "Unknown PR section."; return; }
  const type = C.types[section];
  if (!id) {
    const items = list(section), states = [...new Set(items.map(status))].sort();
    body.innerHTML = head(type.label, type.hint, go(section, `+ New ${type.item}`, "new")) +
      `<div class="ams-card"><div class="inline-form grid-2"><input type="search" placeholder="Search names, topics and leads" aria-label="Search records">
      <select aria-label="Filter status"><option value="">All statuses</option>${states.map(s => `<option>${escA(s)}</option>`).join("")}</select></div><div class="com-list"></div></div>`;
    const search = body.querySelector("input"), filter = body.querySelector("select");
    if (states.includes(P.get("filter"))) filter.value = P.get("filter");
    const paint = () => {
      const matches = items.filter(x => (!filter.value || status(x) === filter.value) &&
        [...Object.values(x), owner(x.owner), lookup(x.contact)?.title, lookup(x.campaign)?.title].some(v =>
          typeof v === "string" && v.toLowerCase().includes(search.value.trim().toLowerCase())));
      body.querySelector(".com-list").innerHTML = cards(matches, items.length ? "No matching records." : `Use New ${type.item} to add the first entry.`);
    };
    search.oninput = filter.onchange = paint;
    paint();
    return;
  }
  const record = list(section).find(x => x.id === id);
  if (!record && id !== "new") { body.textContent = "Record not found."; return; }
  const draft = record || { owner: staff.id, date: P.get("date") || today, campaign: P.get("campaign"), contact: P.get("contact"), request: P.get("request") };
  const brief = briefs.find(x => x.id === draft.request);
  if (!record && brief) Object.assign(draft, { title: brief.title, date: brief.due });
  const fields = [["title", section === "contact" ? "Full name" : "Title", "text", true], ["owner", "Lead", "lead", true], ...type.fields];
  const editable = !["In review", "Published", "Approved"].includes(draft.stage);
  const editing = editable && (!record || P.has("edit"));
  function inputs(schema) {
    return schema.map(([key, label, mode = "text", required]) => {
      const value = draft[key] ?? "", choices = fieldOptions(mode);
      const attrs = `name="${key}" ${required ? "required" : ""}`;
      const control = choices ? `<select ${attrs}>${Array.isArray(mode) ? "" : '<option value="">Select...</option>'}
        ${choices.map(([v, text]) => {
          const blocked = (mode === "contact" && lookup(v)?.stage !== "Contact permitted") ||
            (mode === "asset" && !C.validAsset(lookup(v), today));
          return `<option value="${escA(v)}" ${v === value ? "selected" : ""} ${blocked ? "disabled" : ""}>${escA(text)}</option>`;
        }).join("")}</select>`
        : mode === "area" ? `<textarea ${attrs} rows="5" maxlength="10000">${escA(value)}</textarea>`
        : `<input ${attrs} type="${mode === "count" ? "number" : mode}" ${["count", "number"].includes(mode) ? `min="0" step="${mode === "count" ? 1 : 0.01}"` : ""} value="${escA(String(value))}">`;
      return `<label class="${mode === "area" ? "com-wide" : ""}">${escA(label)}${required ? " *" : ""}${control}</label>`;
    }).join("");
  }
  const form = (inner, buttons) => `<form class="inline-form"><div class="com-fields">${inner}</div><p role="alert"></p><div class="com-actions">${buttons}</div></form>`;
  const button = (op, label) => `<button class="abtn sm" value="${op}">${label}</button>`;
  const related = rows.filter(x => x.campaign === id || x.contact === id || x.asset === id);
  let links = go(section, "Back to list");
  if (record && editable && !editing) links += go(section, "Edit", id, "&edit=1");
  if (editing && record) links += go(section, "Cancel", id);
  if (!editing && section === "campaign") for (const k of ["post", "pitch", "coverage"]) links += go(k, "+ " + C.types[k].item, "new", "&campaign=" + id);
  if (!editing && section === "contact" && draft.stage === "Contact permitted") links += go("pitch", "+ Pitch", "new", "&contact=" + id);
  body.innerHTML = head(editing ? `${record ? "Edit" : "New"} ${type.item}` : draft.title, type.hint, links);
  if (brief) body.innerHTML += panel("Original brief", `<p class="rel-text">${escA(brief.brief)}</p>${go("requests", brief.title, brief.id)}`);
  if (editing) {
    body.innerHTML += form(inputs(fields), button("save", `Save ${type.item}`));
  } else {
    const details = fields.slice(1);
    if (draft.live) details.push(["live", "Live URL", "url"], ["published", "Logged on"]);
    if (draft.measured) details.push(["measured", "Metrics updated"]);
    const info = details.filter(([k]) => draft[k] !== "" && draft[k] != null).map(([k, label, mode]) => {
      const v = draft[k], choice = fieldOptions(mode)?.find(([key]) => key === v);
      const content = mode === "url" ? `<a href="${escA(v)}" target="_blank" rel="noopener noreferrer">Open link</a>` :
        ["asset", "contact", "campaign"].includes(mode) ? go(mode, choice?.[1] || "Open", v) : escA(choice?.[1] || String(v));
      return `<div class="${mode === "area" ? "com-wide" : ""}"><small>${escA(label)}</small><div class="rel-text">${content}</div></div>`;
    }).join("");
    body.innerHTML += panel(pill(status(draft)), `<div class="com-fields">${info}</div>`);
    if (section === "post") {
      const feedback = inputs([["feedback", "Reviewer feedback", "area"]]);
      if (draft.stage === "Draft") body.innerHTML += form("", button("submit", "Submit for approval"));
      if (draft.stage === "In review") {
        const review = C.canApprove(staff) && !draft.editors.includes(staff.id);
        body.innerHTML += form(review ? feedback : "<p>Awaiting an independent PR manager.</p>",
          (review ? button("approve", "Approve copy") + button("revise", "Request revisions") : "") + button("withdraw", "Withdraw to draft"));
      }
      if (draft.stage === "Approved") body.innerHTML += form(inputs([["live", "URL after manual publication", "url"]]),
        button("publish", "Record publication") + button("withdraw", "Return to draft"));
      if (draft.stage === "Published") body.innerHTML += form(inputs(C.metrics), button("measure", "Update cumulative metrics"));
    }
    if (related.length) body.innerHTML += panel("Related work", cards(related));
    body.innerHTML += panel("Activity", draft.history.map(h => `<div class="rel-event"><b>${escA(h.by)} / ${escA(h.action)}</b>
      <small>${amsFmtDateTime(h.time)} ${escA(h.stage || "")}</small><div class="rel-text">${escA(h.note)}</div></div>`).join(""));
  }
  const editor = body.querySelector("form");
  if (editor) editor.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(editor)), op = e.submitter?.value || "save";
    const buttons = editor.querySelectorAll("button");
    buttons.forEach(b => b.disabled = true);
    try {
      const result = await relationsData({ ...data, workspace: true, action: "save", kind: section, op, id: record?.id, version: record?.version });
      if (editor.isConnected) nav(url(section, result.id));
    } catch (err) { editor.querySelector("[role=alert]").textContent = err.message; }
    finally { buttons.forEach(b => b.disabled = false); }
  };

  function renderReports() {
    body.innerHTML = head("Performance", "Manual figures by publication date. Engagement rate = total engagements / impressions.") +
      `<div class="inline-form com-fields"><label>Campaign<select><option value="">All campaigns</option>${campaigns.map(c => `<option value="${escA(c.id)}">${escA(c.title)}</option>`).join("")}</select></label>
      <label>Month<input type="month"></label><button class="abtn sm" type="button">Export CSV</button></div><div class="com-report"></div>`;
    const select = body.querySelector("select"), month = body.querySelector("input");
    const paint = () => {
      const match = x => (!select.value || x.campaign === select.value) && (!month.value || (x.published || x.date).startsWith(month.value));
      const published = posts.filter(x => x.stage === "Published" && match(x)), measured = published.filter(x => x.measured);
      const mentions = list("coverage").filter(match);
      const sum = (items, key) => items.reduce((n, x) => n + Number(x[key] || 0), 0);
      const rate = xs => sum(xs, "impressions") ? num(sum(xs, "engagements") * 100 / sum(xs, "impressions")) + "%" : "N/A";
      const table = [["Channel", "Measured posts", "Impressions", "Engagements", "Rate", "Clicks", "New followers"]];
      for (const channel of new Set(measured.map(x => x.channel))) {
        const xs = measured.filter(x => x.channel === channel);
        table.push([channel, xs.length, sum(xs, "impressions"), sum(xs, "engagements"), rate(xs), sum(xs, "clicks"), sum(xs, "followers")]);
      }
      const outcomes = campaigns.filter(c => !select.value || c.id === select.value);
      const tone = ["Positive", "Neutral", "Mixed", "Negative"].map(t => [t, mentions.filter(x => x.sentiment === t).length]);
      const goals = outcomes.map(c => [c.title, c.kpi, c.target, c.actual, c.currency, c.budget, c.spent]);
      body.querySelector(".com-report").innerHTML = stats([["Posts measured", `${measured.length}/${published.length}`],
        ["Impressions", num(sum(measured, "impressions"))], ["Engagement rate", rate(measured)], ["Earned mentions", mentions.length]]) +
        panel("Channel performance", measured.length ? `<div style="overflow:auto"><table class="tbl">${table.map(row =>
          `<tr>${row.map(cell => `<td>${escA(String(cell))}</td>`).join("")}</tr>`).join("")}</table></div>` : empty("Record metrics on a published item to see channel results.")) +
        panel("Earned media tone", stats(tone) + `<p>Key message present: ${mentions.filter(x => x.message === "Yes").length} of ${mentions.filter(x => x.message !== "Not assessed").length} assessed mentions.</p>`) +
        panel("Campaign outcomes / lifetime", outcomes.map(c => `<a class="com-row" href="${url("campaign", c.id)}"><div><b>${escA(c.title)}</b>
          <small>${escA(c.kpi)}: ${c.actual === "" ? "Not measured" : num(c.actual)} / ${num(c.target)}</small>
          ${c.actual !== "" ? `<progress max="${c.target}" value="${c.actual}"></progress>` : ""}</div>
          <div>${c.currency} ${c.spent || "-"} / ${c.budget || "-"}<small>Spend / budget</small></div></a>`).join("") || empty("No campaign objectives yet."));
      body.querySelector("button").onclick = () => downloadCsv("communications.csv", [
        ["Month", month.value || "All", "Campaign", lookup(select.value)?.title || "All"], ...table, [], ["Tone", "Mentions"], ...tone, [],
        ["Campaign (lifetime)", "Indicator", "Target", "Actual", "Currency", "Budget", "Spend"], ...goals]);
    };
    select.onchange = month.onchange = paint;
    paint();
  }
}
