/* ===== KII External Relations — partners & donors, agreements/MoUs, engagement log ===== */
/* Tracks who KII works with outside the organisation: the partner directory,
   the agreements signed with them (with expiry warnings), and a log of every
   meeting, call and event so the relationship history is never lost. */
"use strict";
const XRK = { PARTNERS: "kii_ams_partners", AGR: "kii_ams_agreements", ENG: "kii_ams_engagements" };
const XR_PARTNER_TYPES = ["Donor", "Government", "NGO / INGO", "Private sector", "Academic", "Media", "Community", "Other"];
const XR_AGR_TYPES = ["MoU", "Grant agreement", "Partnership agreement", "Service contract", "Letter of intent", "Other"];
const XR_ENG_TYPES = ["Meeting", "Call", "Email", "Event", "Visit", "Other"];
const xrGet = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
function xrUpsert(k, item) {
  const l = xrGet(k), i = l.findIndex(x => x.id === item.id);
  const cur = i >= 0 ? l[i] : null;
  item.baseVer = cur ? cur.ver || 0 : 0;
  item.ver = (cur ? cur.ver || 0 : 0) + 1;
  item.updatedAt = new Date().toISOString();
  if (i >= 0) l[i] = item; else l.unshift(item);
  localStorage.setItem(k, JSON.stringify(l));
  return item;
}
const xrRemove = (k, id) => localStorage.setItem(k, JSON.stringify(xrGet(k).filter(x => x.id !== id)));
const xrMan = () => can("manage_ext_relations");
const xrPartner = id => xrGet(XRK.PARTNERS).find(p => p.id === id);
const xrPartnerName = id => xrPartner(id)?.name || "—";
/* display status: an "Active" agreement past its expiry shows as Expired */
const xrAgrStatus = a => a.status === "Active" && a.expiry && daysUntil(a.expiry) < 0 ? "Expired" : a.status;
const xrExpClass = a => !a.expiry ? "" : daysUntil(a.expiry) < 0 ? ' style="color:#dc2626;font-weight:700"' : daysUntil(a.expiry) <= 30 ? ' style="color:#dc2626"' : daysUntil(a.expiry) <= 90 ? ' style="color:#b45309"' : "";

/* ============ VIEW: EXTERNAL RELATIONS ============ */
function viewExtRel(el) {
  const tab = P.get("tab") || "overview";
  const tabs = [["overview", "Overview"], ["partners", "Partners"], ["agreements", "Agreements"], ["engagements", "Engagements"]];
  el.innerHTML = `<div class="page-head-row">
      <div><div class="page-title">External Relations</div>
      <div class="page-sub">Partners, donors, agreements and the full history of every outside relationship</div></div>
    </div>
    <div class="filter-chips" style="margin:0 0 14px">${tabs.map(([k, l]) =>
      `<a class="abtn ghost sm" href="?v=extrel&tab=${k}" ${tab === k ? 'style="background:#26443a;color:#fff"' : ""}>${l}</a>`).join("")}</div>
    <div id="xrBody"></div>`;
  const body = $ams("#xrBody", el);
  if (tab === "partners") xrTabPartners(body);
  else if (tab === "agreements") xrTabAgreements(body);
  else if (tab === "engagements") xrTabEngagements(body);
  else xrTabOverview(body);
}

/* ----- overview ----- */
function xrTabOverview(body) {
  const partners = xrGet(XRK.PARTNERS), agrs = xrGet(XRK.AGR), engs = xrGet(XRK.ENG);
  const active = partners.filter(p => p.status === "Active").length;
  const liveAgr = agrs.filter(a => xrAgrStatus(a) === "Active");
  const expiring = liveAgr.filter(a => a.expiry && daysUntil(a.expiry) <= 90).sort((a, b) => a.expiry.localeCompare(b.expiry));
  const recentEng = engs.filter(e => daysUntil(e.date) >= -30).length;
  body.innerHTML = `
    <div class="stat-grid cols4">
      ${statCard("#2563eb", "#dbeafe", IC.users, active, "Active partners", `${partners.length} total in the directory`)}
      ${statCard("#15803d", "#d1fae5", IC.doc, liveAgr.length, "Active agreements", `${agrs.length} total`)}
      ${statCard(expiring.length ? "#dc2626" : "#0f766e", expiring.length ? "#fee2e2" : "#ccfbf1", IC.alertc, expiring.length, "Expiring ≤ 90 days", "agreements needing renewal")}
      ${statCard("#b45309", "#fef3c7", IC.meet, recentEng, "Engagements · 30 days", "meetings, calls, events")}
    </div>
    <div class="grid-2col">
      <div class="ams-card"><div class="page-head-row"><h3 style="margin:0">Agreements needing attention</h3>
          <a class="abtn ghost sm" href="?v=extrel&tab=agreements">All agreements</a></div>
        <table class="tbl"><thead><tr><th>Agreement</th><th>Partner</th><th>Expiry</th><th>Status</th></tr></thead><tbody>
        ${(expiring.length ? expiring : liveAgr.filter(a => a.expiry).slice(0, 5)).map(a => `<tr>
          <td><b>${escA(a.title)}</b><div class="sub2">${escA(a.type)}</div></td><td>${escA(xrPartnerName(a.partnerId))}</td>
          <td${xrExpClass(a)}>${escA(amsFmtDate(a.expiry) || "—")}</td><td>${chipStatus(xrAgrStatus(a))}</td></tr>`).join("")
          || '<tr><td colspan="4"><div class="empty-state">No agreements recorded yet.</div></td></tr>'}
        </tbody></table></div>
      <div class="ams-card"><div class="page-head-row"><h3 style="margin:0">Latest engagements</h3>
          <a class="abtn ghost sm" href="?v=extrel&tab=engagements">Full log</a></div>
        <table class="tbl"><thead><tr><th>When</th><th>With</th><th>What</th><th>By</th></tr></thead><tbody>
        ${engs.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6).map(e => `<tr>
          <td class="sub2" style="white-space:nowrap">${escA(amsFmtDate(e.date))}</td><td><b>${escA(xrPartnerName(e.partnerId))}</b></td>
          <td>${escA(e.type)}<div class="sub2">${escA((e.summary || "").slice(0, 70))}</div></td><td class="sub2">${escA(e.by || "—")}</td></tr>`).join("")
          || '<tr><td colspan="4"><div class="empty-state">No engagements logged yet.</div></td></tr>'}
        </tbody></table></div>
    </div>
    <div class="ams-card"><h3>How it works</h3><ol class="md-list">
      <li><b>Partners</b> — every organisation KII deals with (donors, ministries, NGOs, companies) with their contact person and status: Prospect → Active → Inactive.</li>
      <li><b>Agreements</b> — MoUs, grant agreements and contracts linked to a partner. Anything within 90 days of expiry is flagged so renewals never slip.</li>
      <li><b>Engagements</b> — log every meeting, call or event so the next person knows exactly where the relationship stands.</li></ol></div>`;
}

/* ----- partners directory ----- */
function xrTabPartners(body) {
  const manage = xrMan(), q = (P.get("q") || "").toLowerCase();
  const partners = xrGet(XRK.PARTNERS).slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const agrs = xrGet(XRK.AGR), engs = xrGet(XRK.ENG);
  const list = partners.filter(p => !q || [p.name, p.type, p.contact, p.email].join(" ").toLowerCase().includes(q));
  const edit = partners.find(p => p.id === P.get("id"));
  body.innerHTML = `
    <div class="page-head-row"><input id="xrQ" class="tbl-search" placeholder="Search partners…" value="${escA(P.get("q") || "")}" style="max-width:260px;margin:0">
      ${manage ? `<button class="abtn sm" id="xrNewP">${IC.plus} New partner</button>` : ""}</div>
    ${manage ? `<div class="ams-card ${edit || P.get("new") ? "" : "hidden"}" id="xrPForm">
      <h3>${edit ? "Edit partner" : "New partner"}</h3>
      <form id="pForm" class="inline-form"><input type="hidden" name="id" value="${escA(edit?.id || "")}"><div class="grid-2">
        <div><label>Organisation name *</label><input name="name" required maxlength="120" value="${escA(edit?.name || "")}"></div>
        <div><label>Type *</label><select name="type">${XR_PARTNER_TYPES.map(t => `<option ${edit?.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <div><label>Contact person</label><input name="contact" maxlength="80" value="${escA(edit?.contact || "")}"></div>
        <div><label>Email</label><input name="email" type="email" maxlength="120" value="${escA(edit?.email || "")}"></div>
        <div><label>Phone</label><input name="phone" maxlength="40" value="${escA(edit?.phone || "")}"></div>
        <div><label>Location</label><input name="loc" maxlength="80" value="${escA(edit?.loc || "")}" placeholder="City, country"></div>
        <div><label>Status</label><select name="status">${["Prospect", "Active", "Inactive"].map(s => `<option ${edit?.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div><label>Since</label><input name="since" type="date" value="${escA(edit?.since || "")}"></div>
      </div><label style="margin-top:8px">Notes</label><textarea name="notes" rows="2" maxlength="600">${escA(edit?.notes || "")}</textarea>
      <div style="margin-top:10px"><button class="abtn sm">${edit ? "Save changes" : "Add partner"}</button>
      ${edit ? ' <a class="abtn ghost sm" href="?v=extrel&tab=partners">Cancel</a>' : ""}</div></form></div>` : ""}
    <div class="ams-card"><table class="tbl"><thead><tr><th>Organisation</th><th>Type</th><th>Contact</th><th>Agreements</th><th>Last contact</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map(p => {
        const lastEng = engs.filter(e => e.partnerId === p.id).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
        return `<tr><td><b>${escA(p.name)}</b><div class="sub2">${escA(p.loc || "")}${p.notes ? " · " + escA(p.notes.slice(0, 60)) : ""}</div></td>
        <td>${escA(p.type)}</td>
        <td><b>${escA(p.contact || "—")}</b><div class="sub2">${[p.email, p.phone].filter(Boolean).map(escA).join(" · ") || ""}</div></td>
        <td>${agrs.filter(a => a.partnerId === p.id).length || "—"}</td>
        <td class="sub2">${lastEng ? escA(amsFmtDate(lastEng.date)) : "—"}</td>
        <td>${chipStatus(p.status)}</td>
        <td style="white-space:nowrap">${manage ? `<a class="abtn ghost sm" href="?v=extrel&tab=partners&id=${encodeURIComponent(p.id)}">Edit</a>
          <button class="abtn danger sm" data-xpdel="${escA(p.id)}">×</button>` : ""}</td></tr>`; }).join("")
        || '<tr><td colspan="7"><div class="empty-state">No partners match.</div></td></tr>'}
      </tbody></table></div>`;
  $ams("#xrQ", body).addEventListener("input", e => { P.set("q", e.target.value); P.set("tab", "partners"); const u = "?" + P.toString(); history.replaceState(null, "", u); xrTabPartners(body); $ams("#xrQ", body).focus(); });
  $ams("#xrNewP", body)?.addEventListener("click", () => nav("?v=extrel&tab=partners&new=1"));
  const f = $ams("#pForm", body);
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    const cur = f.id.value ? xrPartner(f.id.value) : null;
    xrUpsert(XRK.PARTNERS, { ...(cur || {}), id: cur?.id || amsUid("xp"), name: f.name.value.trim(), type: f.type.value,
      contact: f.contact.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim(), loc: f.loc.value.trim(),
      status: f.status.value, since: f.since.value, notes: f.notes.value.trim(), created: cur?.created || new Date().toISOString() });
    amsAudit(staff.name, "External Relations", `${cur ? "Updated" : "Added"} partner: ${f.name.value.trim()}`);
    history.replaceState(null, "", "?v=extrel&tab=partners"); route();
  });
  $$ams("[data-xpdel]", body).forEach(b => b.addEventListener("click", () => {
    const p = xrPartner(b.dataset.xpdel);
    if (!p) return;
    const linked = xrGet(XRK.AGR).filter(a => a.partnerId === p.id).length;
    if (!confirm(`Remove ${p.name}${linked ? ` and its ${linked} agreement(s)` : ""}? Their engagement history is also removed.`)) return;
    xrGet(XRK.AGR).filter(a => a.partnerId === p.id).forEach(a => xrRemove(XRK.AGR, a.id));
    xrGet(XRK.ENG).filter(e => e.partnerId === p.id).forEach(e => xrRemove(XRK.ENG, e.id));
    xrRemove(XRK.PARTNERS, p.id);
    amsAudit(staff.name, "External Relations", `Removed partner: ${p.name}`); route();
  }));
}

/* ----- agreements ----- */
function xrTabAgreements(body) {
  const manage = xrMan();
  const partners = xrGet(XRK.PARTNERS);
  const agrs = xrGet(XRK.AGR).slice().sort((a, b) => String(b.signed).localeCompare(String(a.signed)));
  const edit = agrs.find(a => a.id === P.get("id"));
  const pSel = v => `<select name="partnerId" required>${partners.map(p => `<option value="${escA(p.id)}" ${v === p.id ? "selected" : ""}>${escA(p.name)}</option>`).join("")}</select>`;
  body.innerHTML = `
    <div class="page-head-row"><h3 style="margin:0">Agreements &amp; MoUs</h3>
      ${manage && partners.length ? `<button class="abtn sm" id="xrNewA">${IC.plus} New agreement</button>` : ""}</div>
    ${!partners.length ? `<div class="ams-card"><div class="empty-state">Add a partner first — agreements link to an organisation.</div></div>` : ""}
    ${manage && partners.length ? `<div class="ams-card ${edit || P.get("new") ? "" : "hidden"}" id="xrAForm">
      <h3>${edit ? "Edit agreement" : "New agreement"}</h3>
      <form id="aForm" class="inline-form"><input type="hidden" name="id" value="${escA(edit?.id || "")}"><div class="grid-2">
        <div><label>Partner *</label>${pSel(edit?.partnerId)}</div>
        <div><label>Title *</label><input name="title" required maxlength="140" value="${escA(edit?.title || "")}" placeholder="e.g. Innovation lab MoU"></div>
        <div><label>Type *</label><select name="type">${XR_AGR_TYPES.map(t => `<option ${edit?.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <div><label>Status</label><select name="status">${["Draft", "Active", "Expired", "Terminated"].map(s => `<option ${edit?.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
        <div><label>Signed</label><input name="signed" type="date" value="${escA(edit?.signed || "")}"></div>
        <div><label>Expiry</label><input name="expiry" type="date" value="${escA(edit?.expiry || "")}"></div>
        <div><label>Value (optional)</label><input name="value" type="number" min="0" step="0.01" value="${edit?.value ?? ""}"></div>
        <div><label>Currency</label><select name="currency">${["USD", "IQD"].map(c => `<option ${edit?.currency === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
      </div><label style="margin-top:8px">Notes</label><textarea name="notes" rows="2" maxlength="600">${escA(edit?.notes || "")}</textarea>
      <div style="margin-top:10px"><button class="abtn sm">${edit ? "Save changes" : "Add agreement"}</button>
      ${edit ? ' <a class="abtn ghost sm" href="?v=extrel&tab=agreements">Cancel</a>' : ""}</div></form></div>` : ""}
    <div class="ams-card"><table class="tbl"><thead><tr><th>Agreement</th><th>Partner</th><th>Signed</th><th>Expiry</th><th>Value</th><th>Status</th><th></th></tr></thead><tbody>
      ${agrs.map(a => `<tr>
        <td><b>${escA(a.title)}</b><div class="sub2">${escA(a.type)}${a.notes ? " · " + escA(a.notes.slice(0, 50)) : ""}</div></td>
        <td>${escA(xrPartnerName(a.partnerId))}</td>
        <td class="sub2">${escA(amsFmtDate(a.signed) || "—")}</td>
        <td${xrExpClass(a)}>${escA(amsFmtDate(a.expiry) || "—")}${a.expiry && daysUntil(a.expiry) >= 0 && daysUntil(a.expiry) <= 90 ? `<div class="sub2">${daysUntil(a.expiry)}d left</div>` : ""}</td>
        <td>${a.value ? hrMoney(a.value, a.currency) : "—"}</td>
        <td>${chipStatus(xrAgrStatus(a))}</td>
        <td style="white-space:nowrap">${manage ? `<a class="abtn ghost sm" href="?v=extrel&tab=agreements&id=${encodeURIComponent(a.id)}">Edit</a>
          <button class="abtn danger sm" data-xadel="${escA(a.id)}">×</button>` : ""}</td></tr>`).join("")
        || '<tr><td colspan="7"><div class="empty-state">No agreements recorded yet.</div></td></tr>'}
      </tbody></table></div>`;
  $ams("#xrNewA", body)?.addEventListener("click", () => nav("?v=extrel&tab=agreements&new=1"));
  const f = $ams("#aForm", body);
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    const cur = f.id.value ? agrs.find(a => a.id === f.id.value) : null;
    xrUpsert(XRK.AGR, { ...(cur || {}), id: cur?.id || amsUid("xa"), partnerId: f.partnerId.value, title: f.title.value.trim(),
      type: f.type.value, status: f.status.value, signed: f.signed.value, expiry: f.expiry.value,
      value: +f.value.value || 0, currency: f.currency.value, notes: f.notes.value.trim(), created: cur?.created || new Date().toISOString() });
    amsAudit(staff.name, "External Relations", `${cur ? "Updated" : "Added"} agreement: ${f.title.value.trim()}`);
    history.replaceState(null, "", "?v=extrel&tab=agreements"); route();
  });
  $$ams("[data-xadel]", body).forEach(b => b.addEventListener("click", () => {
    const a = agrs.find(x => x.id === b.dataset.xadel);
    if (a && confirm(`Remove the "${a.title}" agreement?`)) { xrRemove(XRK.AGR, a.id); amsAudit(staff.name, "External Relations", `Removed agreement: ${a.title}`); route(); }
  }));
}

/* ----- engagement log ----- */
function xrTabEngagements(body) {
  const manage = xrMan();
  const partners = xrGet(XRK.PARTNERS);
  const engs = xrGet(XRK.ENG).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const upcoming = engs.filter(e => e.followUp && daysUntil(e.followUp) >= 0).sort((a, b) => a.followUp.localeCompare(b.followUp));
  body.innerHTML = `
    <div class="page-head-row"><h3 style="margin:0">Engagement log</h3>
      ${manage && partners.length ? `<button class="abtn sm" id="xrNewE">${IC.plus} Log engagement</button>` : ""}</div>
    ${!partners.length ? `<div class="ams-card"><div class="empty-state">Add a partner first — engagements link to an organisation.</div></div>` : ""}
    ${manage && partners.length ? `<div class="ams-card hidden" id="xrEForm"><h3>Log an engagement</h3>
      <form id="eForm" class="inline-form"><div class="grid-2">
        <div><label>Partner *</label><select name="partnerId">${partners.map(p => `<option value="${escA(p.id)}">${escA(p.name)}</option>`).join("")}</select></div>
        <div><label>Type *</label><select name="type">${XR_ENG_TYPES.map(t => `<option>${t}</option>`).join("")}</select></div>
        <div><label>Date *</label><input name="date" type="date" required value="${KII.today()}"></div>
        <div><label>Follow-up date (optional)</label><input name="followUp" type="date"></div>
      </div><label style="margin-top:8px">Summary *</label><textarea name="summary" rows="2" required maxlength="800" placeholder="What was discussed, agreed or promised"></textarea>
      <div style="margin-top:10px"><button class="abtn sm">Log it</button></div></form></div>` : ""}
    ${upcoming.length ? `<div class="ams-card"><h3>Follow-ups due</h3>
      <table class="tbl"><tbody>${upcoming.map(e => `<tr><td class="sub2" style="white-space:nowrap">${escA(amsFmtDate(e.followUp))}</td>
        <td><b>${escA(xrPartnerName(e.partnerId))}</b> — ${escA(e.type)}</td><td class="sub2">${escA((e.summary || "").slice(0, 80))}</td></tr>`).join("")}</tbody></table></div>` : ""}
    <div class="ams-card"><table class="tbl"><thead><tr><th>Date</th><th>Partner</th><th>Type</th><th>Summary</th><th>By</th><th></th></tr></thead><tbody>
      ${engs.map(e => `<tr>
        <td class="sub2" style="white-space:nowrap">${escA(amsFmtDate(e.date))}</td>
        <td><b>${escA(xrPartnerName(e.partnerId))}</b></td><td>${escA(e.type)}</td>
        <td>${escA(e.summary || "")}${e.followUp ? `<div class="sub2">follow-up ${escA(amsFmtDate(e.followUp))}</div>` : ""}</td>
        <td class="sub2">${escA(e.by || "—")}</td>
        <td>${manage ? `<button class="abtn danger sm" data-xedel="${escA(e.id)}">×</button>` : ""}</td></tr>`).join("")
        || '<tr><td colspan="6"><div class="empty-state">No engagements logged yet.</div></td></tr>'}
      </tbody></table></div>`;
  $ams("#xrNewE", body)?.addEventListener("click", () => $ams("#xrEForm", body).classList.toggle("hidden"));
  const f = $ams("#eForm", body);
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    xrUpsert(XRK.ENG, { id: amsUid("xe"), partnerId: f.partnerId.value, type: f.type.value, date: f.date.value,
      followUp: f.followUp.value, summary: f.summary.value.trim(), by: staff.name, byId: staff.id, created: new Date().toISOString() });
    amsAudit(staff.name, "External Relations", `Logged ${f.type.value} with ${xrPartnerName(f.partnerId.value)}`); route();
  });
  $$ams("[data-xedel]", body).forEach(b => b.addEventListener("click", () => {
    if (confirm("Remove this log entry?")) { xrRemove(XRK.ENG, b.dataset.xedel); route(); }
  }));
}
