/* Shared by the PR workspace, the offline demo and the server. */
const Communications = (() => {
  const channels = ["Website", "Press", "LinkedIn", "Instagram", "Facebook", "X", "YouTube", "TikTok", "Newsletter", "Broadcast", "Event"];
  const campaign = ["campaign", "Campaign", "campaign"];
  const link = ["link", "Source URL", "url"];
  const types = {
    campaign: { label: "Campaigns", item: "campaign", hint: "Plan a measurable change for a specific audience.", fields: [
      ["stage", "Phase", ["Planning", "Active", "Paused", "Finished"]], ["start", "Start", "date", true], ["end", "End", "date", true],
      ["audience", "Audience & insight", "text", true], ["objective", "Objective", "area", true], ["strategy", "Key message & strategy", "area"],
      ["kpi", "Outcome indicator (e.g. registrations)", "text", true], ["target", "Target", "number", true], ["actual", "Measured result", "number"],
      ["currency", "Currency", ["USD", "IQD", "EUR"]], ["budget", "Budget", "number"], ["spent", "Spend to date", "number"],
      ["lessons", "Evidence, impact & lessons", "area"], link
    ] },
    post: { label: "Editorial", item: "publication", hint: "Plan content, get independent sign-off and record the live URL. Posting is manual.", fields: [
      campaign, ["request", "Original staff brief", "request"], ["channel", "Channel", channels], ["language", "Language", ["English", "Kurdish", "Arabic", "Multilingual"]],
      ["date", "Planned date", "date", true], ["time", "Time (Erbil)", "time", true], ["asset", "Cleared asset", "asset"],
      ["copy", "Publication copy", "area", true], ["note", "Editorial notes / accessibility text", "area"]
    ] },
    asset: { label: "Brand & assets", item: "asset", hint: "Register shared files, brand standards and permitted uses. Keep access controls on the original file.", fields: [
      ["category", "Format", ["Brand guidelines", "Logo", "Photo", "Video", "Template", "Press kit", "Other"]],
      ["stage", "Rights", ["Pending clearance", "Cleared", "Restricted"]], ["link", "File or folder URL", "url", true],
      ["expiry", "Last licensed day", "date"], ["credit", "Credit / rights holder"], ["terms", "Usage rules, tags & credits", "area", true]
    ] },
    contact: { label: "Media contacts", item: "contact", hint: "Maintain a targeted media list by outlet, beat and contact preference.", fields: [
      ["outlet", "Outlet", "text", true], ["beat", "Beat / topics"], ["market", "Region & language"], ["email", "Work email", "email"],
      ["phone", "Work phone"], ["stage", "Outreach preference", ["Unconfirmed", "Contact permitted", "Do not contact"]],
      ["notes", "Source, consent & preferences", "area"]
    ] },
    pitch: { label: "Outreach", item: "pitch", hint: "Log individual pitches and follow-ups. The workspace does not send email.", fields: [
      campaign, ["contact", "Media contact", "contact", true], ["stage", "Progress", ["Planned", "Sent", "Replied", "Interested", "Declined", "Covered"]],
      ["date", "Pitch date", "date", true], ["follow", "Next follow-up", "date"], ["message", "Pitch & conversation notes", "area", true], link
    ] },
    coverage: { label: "Coverage", item: "mention", hint: "Log earned mentions, evidence and how accurately your message was carried.", fields: [
      campaign, ["outlet", "Outlet", "text", true], ["date", "Published", "date", true], ["medium", "Medium", ["Online", "TV", "Radio", "Print", "Podcast", "Social"]],
      ["sentiment", "Tone", ["Neutral", "Positive", "Negative", "Mixed"]], ["message", "Key message included?", ["Not assessed", "Yes", "No"]],
      ["reach", "Estimated reach", "count"], link, ["notes", "Excerpt / evidence", "area"]
    ] },
    issue: { label: "Crisis desk", item: "issue", hint: "Track verified facts, uncertainty, spokesperson and the next update. Route external statements through Editorial.", fields: [
      ["severity", "Severity", ["Monitor", "Elevated", "Critical"]], ["stage", "Response", ["Assessing", "Responding", "Recovery", "Resolved"]],
      ["spokesperson", "Spokesperson"], ["date", "Next briefing", "date", true], ["time", "Time (Erbil)", "time", true],
      ["facts", "Verified facts & sources", "area", true], ["unknowns", "Unknowns & affected audiences", "area"],
      ["statement", "Draft holding statement (internal)", "area"], ["actions", "Actions & after-action review", "area"], link
    ] }
  };
  const metrics = [["impressions", "Impressions", "count", true], ["engagements", "Engagements", "count", true],
    ["clicks", "Clicks", "count"], ["followers", "New followers", "count"], ["source", "Measurement source", "text", true]];
  const canApprove = s => s.active && (s.role === "master_admin" || s.perms?.includes("approve_relations"));
  const fail = message => { throw Object.assign(new Error(message), { status: 400 }); };
  const validAsset = (a, day) => a?.stage === "Cleared" && (!a.expiry || a.expiry >= day);
  const dayInErbil = () => new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
  function parse(fields, input) {
    const values = {};
    for (const [key, label, type, required] of fields) {
      const v = String(input[key] ?? "").trim();
      const bad = () => fail(`Check ${label}.`);
      if (v.length > (type === "area" ? 10000 : type === "url" ? 2000 : 300)) bad();
      if (!v) { if (required || Array.isArray(type)) bad(); values[key] = ""; continue; }
      if (Array.isArray(type) && !type.includes(v)) bad();
      if (type === "url") {
        let url;
        try { url = new URL(v); } catch { bad(); }
        if (!["http:", "https:"].includes(url.protocol)) bad();
      }
      if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) bad();
      if (type === "date" && (!/^\d{4}-\d\d-\d\d$/.test(v) || !Number.isFinite(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v)) bad();
      if (type === "time" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) bad();
      if (["number", "count"].includes(type) && (!/^\d+(\.\d{1,2})?$/.test(v) || +v > 1e14 || (type === "count" && !Number.isInteger(+v)))) bad();
      values[key] = v;
    }
    return values;
  }
  function update(rows, briefs, me, team, data, id) {
    const old = rows.find(x => x.id === data.id);
    if (data.id && (!old || old.version !== data.version)) fail("Record changed. Refresh before editing.");
    const kind = old?.kind || data.kind, op = data.op;
    if (!Object.hasOwn(types, kind)) fail("Unknown record type.");
    const { fields } = types[kind], today = dayInErbil();
    const find = (type, key) => rows.find(x => x.kind === type && x.id === key);
    const note = String(data.feedback || "").trim().slice(0, 1500);
    let r = { ...old };
    if (op === "save") {
      if (old && ["In review", "Approved", "Published"].includes(old.stage)) fail("Return the publication to draft before editing.");
      r = { ...parse([["title", "Name", "text", true], ["owner", "Lead", "text", true], ...fields], data), kind, id: old?.id || id };
      if (!team.some(s => s.id === r.owner)) fail("Choose an active PR lead.");
      if (r.campaign && !find("campaign", r.campaign)) fail("Select a valid campaign.");
      if (r.request && !briefs.some(x => x.id === r.request)) fail("Select a valid brief.");
      if (kind === "campaign" && (r.end < r.start || +r.target <= 0)) fail("Check the date range and positive target.");
      if (kind === "pitch" && find("contact", r.contact)?.stage !== "Contact permitted") fail("This contact is not cleared for outreach.");
      if (kind === "pitch" && r.follow && r.follow < r.date) fail("Follow-up cannot precede the pitch.");
      if (kind === "post") {
        r.stage = "Draft";
        r.editors = [...new Set([...(old?.editors || []), me.id])];
        r.assetVersion = find("asset", r.asset)?.version;
      }
    } else {
      if (!old || kind !== "post") fail("Select a publication.");
      if (op === "submit" && r.stage === "Draft") {
        if (!team.some(s => canApprove(s) && !r.editors.includes(s.id))) fail("Assign a separate PR approver in Team & Roles first.");
        r.stage = "In review";
      } else if (["approve", "revise"].includes(op) && r.stage === "In review") {
        if (!canApprove(me) || r.editors.includes(me.id)) fail("An independent PR approver must review this version.");
        if (op === "revise" && !note) fail("Explain which changes are required.");
        r.stage = op === "approve" ? "Approved" : "Draft";
      } else if (op === "withdraw" && ["In review", "Approved"].includes(r.stage)) {
        r.stage = "Draft";
      } else if (op === "publish" && r.stage === "Approved") {
        Object.assign(r, parse([["live", "Live URL", "url", true]], data), { stage: "Published", published: today });
      } else if (op === "measure" && r.stage === "Published") {
        Object.assign(r, parse(metrics, data), { measured: today });
      } else fail("That editorial action is unavailable.");
    }
    if (r.asset && !["withdraw", "revise", "measure"].includes(op)) {
      const asset = find("asset", r.asset);
      if (!validAsset(asset, r.date > today ? r.date : today) || asset.version !== r.assetVersion)
        fail("Asset changed, restricted or expired. Edit the draft and recheck usage rights.");
    }
    r.version = (old?.version || 0) + 1;
    r.updated = new Date().toISOString();
    r.history = [{ time: r.updated, by: me.name, action: op === "save" ? old ? "Edited" : "Created" : op,
      stage: r.stage, note }, ...(old?.history || [])];
    const notify = new Set([r.owner]);
    if (op === "submit") team.filter(s => canApprove(s) && !r.editors.includes(s.id)).forEach(s => notify.add(s.id));
    if (kind === "issue" && r.severity === "Critical" && r.stage !== "Resolved") team.forEach(s => notify.add(s.id));
    notify.delete(me.id);
    return { record: r, notify: [...notify] };
  }
  return { types, metrics, update, canApprove, dayInErbil, validAsset };
})();
if (typeof module !== "undefined") module.exports = Communications;
