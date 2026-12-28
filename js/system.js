/* ===== system.js — extracted from js/admin.js; runs in the same global scope (loaded before admin.js) ===== */

/* ============ VIEW: TEAM & ROLES ============ */
function viewTeam(el) {
  const list = amsGetStaff();
  const roles = amsGetRoles();
  const roleEntries = Object.entries(roles);
  const ROLE_COLORS = ["#166e4a", "#0e7490", "#7c3aed", "#b45309", "#be185d", "#1d4ed8", "#a16207", "#0f766e", "#9f1239", "#4d7c0f"];
  const customRoles = roleEntries.filter(([k]) => !ROLES[k]);
  const canEdit = (s) =>
    s.id !== staff.id &&
    (s.role !== "master_admin" || staff.role === "master_admin");

  el.innerHTML = `
    <div class="page-title">Team &amp; Roles</div>
    <div class="page-sub">Manage staff accounts, roles and permissions. Restricted staff cannot sign in.</div>

    <div class="ams-card"><h3>Add Staff Member</h3>
      <form id="addStaffForm" class="inline-form">
        <div class="grid-2">
          <div><label>Full Name</label><input name="name" required></div>
          <div><label>Email</label><input type="email" name="email" required></div>
          <div><label>Temporary password</label><input type="password" name="password" required minlength="8" autocomplete="new-password">
            <div class="sub2" style="margin-top:3px">The staff member must change it at first sign-in.</div></div>
          <div><label>Job Title</label><input name="title" placeholder="e.g. Technical Engineer"></div>
          <div><label>Role</label><select name="role">
            ${roleEntries.filter(([k]) => k !== "master_admin" || staff.role === "master_admin")
              .map(([k, r]) => `<option value="${k}">${r.label}</option>`).join("")}
          </select></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">${IC.plus} Create Staff Account</button>
      </form>
    </div>

    <div class="ams-card"><h3>Access Control — Roles &amp; Permissions</h3>
      <div class="acl-head">
        <div class="sub2">Choose what each role can do across the system. New staff get their role's permissions; individual overrides are below.</div>
        <div class="acl-toggle">
          <button type="button" class="acl-view-btn" data-aclv="matrix">▦ Matrix</button>
          <button type="button" class="acl-view-btn" data-aclv="cards">▤ Cards</button>
        </div>
      </div>
      <div class="acl-scroll" data-acl="matrix"><table class="tbl acl-matrix"><thead><tr>
        <th class="acl-perm-h">Permission</th>
        ${roleEntries.map(([k, r], i) => `<th style="background:${ROLE_COLORS[i % ROLE_COLORS.length]}" title="${escA(r.label)}"><span class="acl-rname">${escA(r.label)}</span>${k === "master_admin" ? '<div class="acl-full">full access</div>' : !ROLES[k] ? `<button class="rc-del" data-roledel="${k}" title="Delete role">×</button>` : ""}</th>`).join("")}
      </tr></thead><tbody>
      ${ALL_PERMS.map(p => `<tr>
        <td><b>${PERM_LABELS[p]}</b><div class="sub2">${p}</div></td>
        ${roleEntries.map(([k, r]) => `<td><input type="checkbox" data-roleperm="${k}|${p}"
          ${r.perms.includes(p) ? "checked" : ""} ${k === "master_admin" ? "disabled" : ""}></td>`).join("")}
      </tr>`).join("")}
      </tbody></table></div>
      <div class="role-cards" data-acl="cards">
      ${roleEntries.map(([k, r], i) => {
        const hue = ROLE_COLORS[i % ROLE_COLORS.length];
        return `<div class="role-card" style="--rc:${hue}">
          <div class="rc-head">
            <div class="rc-name">${escA(r.label)}</div>
            <div class="rc-meta">${k === "master_admin" ? '<span class="rc-full">Full access</span>' : `<span class="rc-count">${r.perms.length}/${ALL_PERMS.length} permissions</span>`}
              ${!ROLES[k] ? `<button class="rc-del" data-roledel="${k}" title="Delete role">×</button>` : ""}</div>
          </div>
          <div class="rc-body">
            ${ALL_PERMS.map(p => `<label class="rc-perm ${r.perms.includes(p) ? "on" : ""}" title="${p}">
              <input type="checkbox" data-roleperm="${k}|${p}" ${r.perms.includes(p) ? "checked" : ""} ${k === "master_admin" ? "disabled" : ""}>
              <span>${PERM_LABELS[p]}</span></label>`).join("")}
          </div>
        </div>`;
      }).join("")}
      </div>
      <div style="margin-top:16px;border-top:1px solid #eef1f5;padding-top:14px">
        <h4 style="margin:0 0 8px">Create Custom Role</h4>
        <form id="newRoleForm" class="inline-form">
          <input name="rlabel" required placeholder="Role name — e.g. Finance Officer"
            style="padding:8px 12px;border:1px solid #d6dee6;border-radius:8px;min-width:240px">
          <div class="perm-grid" style="margin:10px 0">${ALL_PERMS.map(p =>
            `<label><input type="checkbox" name="rperm" value="${p}"> ${PERM_LABELS[p]}</label>`).join("")}</div>
          <button class="abtn sm">${IC.plus} Create Role</button>
        </form>
      </div>
    </div>

    ${staff.role === "master_admin" ? sectorEditorHtml() : ""}

    <div class="ams-card"><h3>Staff Members (${list.length})</h3>
      ${list.map(s => {
        const editable = canEdit(s);
        return `<div class="team-row">
          <div class="head">
            <span class="avatar-sm">${escA(s.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase())}</span>
            <div style="flex:1;min-width:180px">
              <b>${escA(s.name)}</b> ${!s.active ? '<span class="chip chip-rejected">Restricted</span>' : '<span class="chip chip-active">Active</span>'}
              ${s.ooo ? `<span class="chip chip-pending">${s.oooUntil ? "On leave until " + amsFmtDate(s.oooUntil) : "Out of office"}</span>` : ""}
              <div class="sub2">${escA(s.email)} · ${escA(s.title || ROLES[s.role]?.label || s.role)}</div>
            </div>
            ${editable ? `
              <select data-role-id="${s.id}">
                ${roleEntries.filter(([k]) => k !== "master_admin" || staff.role === "master_admin")
                  .map(([k, r]) => `<option value="${k}" ${s.role === k ? "selected" : ""}>${r.label}</option>`).join("")}
              </select>
              <button class="abtn ${s.active ? "danger" : ""} sm" data-toggle="${s.id}">
                ${s.active ? "Restrict" : "Activate"}</button>
              <button class="abtn ghost sm" data-perms="${s.id}">Permissions</button>
              <button class="abtn ghost sm" data-resetpw="${s.id}">Reset password</button>
              <a class="abtn ghost sm" href="?v=reportdoc&type=staff&id=${encodeURIComponent(s.id)}" target="_blank">Report</a>`
            : '<span class="sub2">(cannot edit)</span>'}
          </div>
          <div class="perm-grid hidden" id="perms-${s.id}">
            ${ALL_PERMS.map(p => `<label><input type="checkbox" data-staff="${s.id}" value="${p}"
              ${(s.perms || []).includes(p) ? "checked" : ""} ${editable ? "" : "disabled"}> ${PERM_LABELS[p]}</label>`).join("")}
          </div>
        </div>`;
      }).join("")}
    </div>`;

  $ams("#addStaffForm", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (amsFindStaff(f.email.value.trim())) { alert("A staff account with this email already exists."); return; }
    const role = f.role.value;
    if (f.password.value.length < 8) { alert("Temporary password must be at least 8 characters."); return; }
    amsAddStaff({
      id: amsUid("st"), name: f.name.value.trim(), email: f.email.value.trim(),
      ...amsPwFields(f.password.value), mustChangePassword: true,
      role, title: f.title.value.trim() || roles[role].label,
      active: true, perms: [...roles[role].perms], createdAt: new Date().toISOString(),
    });
    amsAudit(staff.name, "Staff account created", `${f.name.value.trim()} <${f.email.value.trim()}> as ${roles[role].label}`);
    route();
  });

  $$ams("[data-toggle]", el).forEach(b => b.addEventListener("click", () => {
    const s = amsGetStaff().find(x => x.id === b.dataset.toggle);
    if (!s) return;
    if (s.active && !confirm(`Restrict ${s.name}? They will not be able to sign in.`)) return;
    amsUpdateStaff(s.id, { active: !s.active });
    amsAudit(staff.name, s.active ? "Staff restricted" : "Staff activated", s.name);
    route();
  }));

  $$ams("[data-perms]", el).forEach(b => b.addEventListener("click", () =>
    $ams("#perms-" + b.dataset.perms, el).classList.toggle("hidden")));

  /* forgot-password for staff: an admin issues a temporary password; the member
     must set a new one at next sign-in (their other sessions end automatically) */
  $$ams("[data-resetpw]", el).forEach(b => b.addEventListener("click", () => {
    const s = amsGetStaff().find(x => x.id === b.dataset.resetpw);
    if (!s) return;
    const temp = "Kii-" + Math.random().toString(36).slice(2, 8) + Math.floor(Math.random() * 90 + 10);
    if (!confirm(`Reset ${s.name}'s password?\n\nNew temporary password: ${temp}\n\nThey must set a new password at next sign-in. Their other sessions will be signed out.`)) return;
    amsUpdateStaff(s.id, { ...amsPwFields(temp), password: undefined, mustChangePassword: true });
    amsAudit(staff.name, "Password reset issued", s.name + " <" + s.email + ">");
    alert(`Temporary password for ${s.name}: ${temp}\n\nSend it to them privately — it is shown once and cannot be recovered.`);
  }));

  $$ams("[data-role-id]", el).forEach(sel => sel.addEventListener("change", () => {
    const s = amsGetStaff().find(x => x.id === sel.dataset.roleId);
    if (!s) return;
    const rr = amsGetRoles();
    const title = !s.title || s.title === rr[s.role]?.label ? rr[sel.value].label : s.title;
    amsUpdateStaff(s.id, { role: sel.value, title, perms: [...rr[sel.value].perms] });
    amsAudit(staff.name, "Role changed", `${s.name}: ${amsGetRoles()[s.role]?.label || s.role} → ${amsGetRoles()[sel.value].label}`);
    route();
  }));

  $$ams('input[type="checkbox"][data-staff]', el).forEach(cb => cb.addEventListener("change", () => {
    const s = amsGetStaff().find(x => x.id === cb.dataset.staff);
    if (!s) return;
    const perms = new Set(s.perms || []);
    cb.checked ? perms.add(cb.value) : perms.delete(cb.value);
    amsUpdateStaff(s.id, { perms: [...perms] });
    amsAudit(staff.name, cb.checked ? "Permission granted" : "Permission revoked", `${s.name}: ${PERM_LABELS[cb.value]}`);
  }));

  /* ACL: matrix/cards view toggle */
  const aclView = localStorage.getItem("kii_acl_view") || "matrix";
  const applyAclView = v => {
    $$ams("[data-acl]", el).forEach(d => d.style.display = d.dataset.acl === v ? "" : "none");
    $$ams(".acl-view-btn", el).forEach(b => b.classList.toggle("on", b.dataset.aclv === v));
    localStorage.setItem("kii_acl_view", v);
  };
  applyAclView(aclView);
  $$ams(".acl-view-btn", el).forEach(b => b.addEventListener("click", () => applyAclView(b.dataset.aclv)));

  /* ACL: role matrix + custom roles */
  $$ams("[data-roleperm]", el).forEach(cb => cb.addEventListener("change", () => {
    const [roleId, perm] = cb.dataset.roleperm.split("|");
    const def = amsGetRoles()[roleId];
    if (!def) return;
    const perms = cb.checked ? [...new Set([...def.perms, perm])] : def.perms.filter(p => p !== perm);
    amsSaveRole(roleId, { label: def.label, perms });
    amsAudit(staff.name, cb.checked ? "Role permission granted" : "Role permission revoked",
      `${def.label}: ${PERM_LABELS[perm]}`);
    /* propagate the delta to staff on this role — individually-set other perms are kept */
    const affected = amsGetStaff().filter(s => s.role === roleId && (s.perms || []).includes(perm) !== cb.checked);
    if (affected.length && confirm(`${cb.checked ? "Grant" : "Revoke"} “${PERM_LABELS[perm]}” for the ${affected.length} staff member(s) on the ${def.label} role?`))
      affected.forEach(s => { const p = new Set(s.perms || []); cb.checked ? p.add(perm) : p.delete(perm); amsUpdateStaff(s.id, { perms: [...p] }); });
    nav("?v=team");
  }));
  $$ams("[data-roledel]", el).forEach(b => b.addEventListener("click", () => {
    const users = amsGetStaff().filter(s => s.role === b.dataset.roledel);
    if (users.length) { alert(`Cannot delete — ${users.length} staff member(s) still have this role.`); return; }
    if (!confirm(`Delete role "${amsGetRoles()[b.dataset.roledel]?.label}"?`)) return;
    amsDeleteRole(b.dataset.roledel);
    amsAudit(staff.name, "Custom role deleted", b.dataset.roledel);
    nav("?v=team");
  }));
  $ams("#newRoleForm", el)?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const perms = [...f.querySelectorAll('input[name="rperm"]:checked')].map(c => c.value);
    if (!perms.length) { alert("Select at least one permission for the role."); return; }
    const id = "role_" + amsUid("r");
    amsSaveRole(id, { label: f.rlabel.value.trim(), perms });
    amsAudit(staff.name, "Custom role created", `${f.rlabel.value.trim()} (${perms.length} permissions)`);
    nav("?v=team");
  });
  if (staff.role === "master_admin") bindSectorEditor(el);
}

/* Sector catalogue (Master Admin only). Applicants see these sectors and sub-sectors in Project Information;
   "Other" is always offered automatically. */
function sectorEditorHtml() {
  const sectors = KII.sectorCatalogue();
  return `<div class="ams-card" id="sectorEditor"><h3>Application Sectors &amp; Sub-sectors</h3>
    <div class="sub2" style="margin-bottom:10px">Applicants choose from this list in the “Project Information” step. “Other (specify)” is always available. Changes apply to new and in-progress applications immediately; submitted applications keep their recorded sector.</div>
    ${sectors.map((s, i) => `<div class="team-row" data-sector="${i}">
      <div class="head">
        <b style="flex:1;min-width:160px">${escA(s.name)}</b>
        <span class="sub2">${s.subSectors.length} sub-sector(s)</span>
        <button class="abtn ghost sm" data-sector-sub="${i}">Sub-sectors</button>
        <button class="abtn danger sm" data-sector-remove="${i}">Remove sector</button>
      </div>
      <div class="perm-grid hidden" id="subsectors-${i}" style="display:block">
        ${s.subSectors.map((sub, j) => `<div style="display:flex;gap:8px;align-items:center;margin:4px 0">
          <span style="flex:1">${escA(sub)}</span>
          <button class="abtn ghost sm" data-sub-remove="${i}:${j}" aria-label="Remove ${escA(sub)}">Remove</button></div>`).join("") || '<div class="sub2">No sub-sectors yet.</div>'}
        <form class="inline-form" data-sub-add="${i}" style="display:flex;gap:8px;margin-top:8px">
          <input name="sub" placeholder="New sub-sector name" required maxlength="80" style="flex:1">
          <button class="abtn sm">${IC.plus} Add sub-sector</button>
        </form>
      </div>
    </div>`).join("")}
    <form id="addSectorForm" class="inline-form" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      <input name="name" placeholder="New sector name" required maxlength="80" style="flex:1;min-width:200px">
      <button class="abtn sm">${IC.plus} Add sector</button>
      <button type="button" class="abtn ghost sm" id="resetSectors">Restore default sectors</button>
    </form>
  </div>`;
}
function bindSectorEditor(el) {
  const save = (sectors, action, detail) => {
    amsSaveSettings({ ...amsGetSettings(), sectors });
    amsAudit(staff.name, action, detail);
    const page = el.closest("#amsContent") || el;
    viewTeam(page);
  };
  const current = () => KII.sectorCatalogue();
  const clean = value => String(value || "").replace(/\s+/g, " ").trim();
  $ams("#addSectorForm", el)?.addEventListener("submit", e => {
    e.preventDefault();
    const name = clean(e.target.name.value), sectors = current();
    if (!name || name.toLowerCase() === "other") return alert("Enter a sector name other than “Other”.");
    if (sectors.some(s => s.name.toLowerCase() === name.toLowerCase())) return alert("This sector already exists.");
    save([...sectors, { name, subSectors: [] }], "Sector added", name);
  });
  $ams("#resetSectors", el)?.addEventListener("click", () => {
    if (!confirm("Restore the default KII sectors and sub-sectors? Your custom list will be replaced.")) return;
    save(JSON.parse(JSON.stringify(KII.DEFAULT_SECTORS)), "Sectors reset to defaults", "");
  });
  $$ams("[data-sector-remove]", el).forEach(b => b.addEventListener("click", () => {
    const sectors = current(), s = sectors[+b.dataset.sectorRemove];
    if (!s || !confirm(`Remove the sector “${s.name}” and its sub-sectors from the application form?`)) return;
    save(sectors.filter((_, i) => i !== +b.dataset.sectorRemove), "Sector removed", s.name);
  }));
  $$ams("[data-sector-sub]", el).forEach(b => b.addEventListener("click", () =>
    $ams("#subsectors-" + b.dataset.sectorSub, el).classList.toggle("hidden")));
  $$ams("[data-sub-remove]", el).forEach(b => b.addEventListener("click", () => {
    const [i, j] = b.dataset.subRemove.split(":").map(Number), sectors = current();
    const removed = sectors[i]?.subSectors[j];
    if (removed == null) return;
    sectors[i].subSectors.splice(j, 1);
    save(sectors, "Sub-sector removed", `${sectors[i].name}: ${removed}`);
  }));
  $$ams("[data-sub-add]", el).forEach(f => f.addEventListener("submit", e => {
    e.preventDefault();
    const i = +f.dataset.subAdd, sectors = current(), sub = clean(f.sub.value);
    if (!sub || sub.toLowerCase() === "other") return alert("Enter a sub-sector name other than “Other”.");
    if (sectors[i].subSectors.some(x => x.toLowerCase() === sub.toLowerCase())) return alert("This sub-sector already exists.");
    sectors[i].subSectors.push(sub);
    save(sectors, "Sub-sector added", `${sectors[i].name}: ${sub}`);
  }));
}

/* ============ VIEW: SETTINGS ============ */
function viewSettings(el) {
  el.innerHTML = `
    <div class="page-title">Settings</div>
    <div class="page-sub">Your staff profile</div>
    ${staff.mustChangePassword ? `<div class="ams-card" style="border-left:4px solid #dc2626;background:#fef2f2">
      <b>Please set a new password.</b> For security, you must replace the temporary password before using the system.</div>` : ""}
    <div class="grid-2col">
      <div class="ams-card"><h3>Profile</h3>
        <table class="tbl"><tbody>
          <tr><td>Name</td><td><b>${escA(staff.name)}</b></td></tr>
          <tr><td>Email</td><td>${escA(staff.email)}</td></tr>
          <tr><td>Role</td><td>${escA(ROLES[staff.role]?.label || staff.role)}</td></tr>
          <tr><td>Title</td><td>${escA(staff.title || "—")}</td></tr>
        </tbody></table>
      </div>
      <div class="ams-card"><h3>Change Password</h3>
        <form id="pwForm" class="inline-form" style="margin:0">
          <div><label>New password</label><input type="password" name="pw" minlength="8" required autocomplete="new-password"></div>
          <div><label>Confirm</label><input type="password" name="pw2" required></div>
          <button class="abtn sm" style="margin-top:10px">Update Password</button>
        </form>
      </div>
      <div class="ams-card"><h3>Out of Office</h3>
        <form id="oooForm" class="inline-form" style="margin:0">
          <label class="inline-check"><input type="checkbox" name="ooo" ${staff.ooo ? "checked" : ""}> I am out of office — warn teammates who assign work to me</label>
          <div><label>Back on (optional)</label><input type="date" name="oooUntil" value="${escA(staff.oooUntil || "")}"></div>
          <button class="abtn sm" style="margin-top:10px">Save</button>
        </form>
      </div>
      <div class="ams-card"><h3>Sessions</h3>
        <div class="sub2" style="margin-bottom:8px">If you signed in on a shared or lost device, sign it out from here — this window stays signed in.</div>
        <button class="abtn ghost sm" id="signoutOthers" type="button">Sign out other sessions</button>
      </div>
    </div>
    <div class="ams-card"><h3>Your Permissions</h3>
      <div class="perm-grid">${(staff.perms || []).map(p => `<label>✓ ${PERM_LABELS[p] || p}</label>`).join("") || '<div class="empty-state">No permissions.</div>'}</div>
    </div>
    ${can("manage_staff") ? `<div class="ams-card"><h3>System Settings</h3>
      <form id="sysForm" class="inline-form" style="margin:0">
        <div class="grid-2">
          <div><label>Inactive applicant threshold (days)</label>
            <input type="number" name="inactiveDays" min="7" max="365" value="${amsGetSettings().inactiveDays}">
            <div class="sub2" style="margin-top:3px">Applicants with no activity for this many days are flagged as inactive and trigger alerts/reminders.</div></div>
          <div><label>Automatic reminders</label>
            <select name="reminders">
              <option value="true" ${amsGetSettings().reminders ? "selected" : ""}>Enabled</option>
              <option value="false" ${!amsGetSettings().reminders ? "selected" : ""}>Disabled</option></select>
            <div class="sub2" style="margin-top:3px">Once a day, each staff member gets a notification summarizing their overdue tasks, today's meetings and stale cases.</div></div>
          <div><label>Program call / cohort name</label>
            <input name="callName" value="${escA(amsGetSettings().callName)}" placeholder="e.g. KII Innovation Program 2026 Cohort">
            <div class="sub2" style="margin-top:3px">Shown to applicants on their dashboard.</div></div>
          <div><label>Application deadline</label>
            <input type="date" name="deadline" value="${escA(amsGetSettings().deadline)}">
            <div class="sub2" style="margin-top:3px">Leave empty for rolling applications. After this date applicants cannot submit.</div></div>
          <div><label>Blind review for expert evaluators</label>
            <select name="blindReview">
              <option value="false" ${!amsGetSettings().blindReview ? "selected" : ""}>Off — experts see applicant identity</option>
              <option value="true" ${amsGetSettings().blindReview ? "selected" : ""}>On — hide name, CV, photo, video &amp; references</option></select>
            <div class="sub2" style="margin-top:3px">Reduces bias. Applies to staff with the Evaluator / Expert role.</div></div>
          <div><label>Applicant invite code</label>
            <input name="invite" value="${escA(amsGetInvite().code || "")}" placeholder="e.g. KII-2026" autocomplete="off">
            <div class="sub2" style="margin-top:3px">Required on the public signup page — only people you give this code can create an account. Leave empty to open registration to anyone.</div></div>
        </div>
        <button class="abtn sm" style="margin-top:10px">Save Settings</button>
      </form></div>
      <div class="ams-card"><h3>System Audit Log <span class="sub2">(sign-ins, staff, roles, permissions, settings)</span></h3>
        <div class="filter-bar" style="margin-bottom:10px">
          <div class="fb"><label>By</label><select id="audBy"><option value="">Everyone</option>
            ${[...new Set(amsGetAudit().map(x => x.by).filter(Boolean))].map(n => `<option>${escA(n)}</option>`).join("")}</select></div>
          <div class="fb"><label>Action</label><select id="audAct"><option value="">All</option>
            ${[...new Set(amsGetAudit().map(x => x.action).filter(Boolean))].map(n => `<option>${escA(n)}</option>`).join("")}</select></div>
          <div class="fb" style="flex:1;min-width:160px"><label>Search detail</label><input type="text" id="audQ" placeholder="e.g. applicant code, email…"></div>
          <div class="fb"><label>From</label><input type="date" id="audFrom"></div>
          <div class="fb"><label>To</label><input type="date" id="audTo"></div>
          <div class="fb"><label>&nbsp;</label><button class="abtn ghost sm" id="audCsv" type="button">Export CSV</button></div>
        </div>
        <div id="audCount" class="sub2" style="margin-bottom:6px"></div>
        <table class="tbl"><thead><tr><th>Date</th><th>By</th><th>Action</th><th>Detail</th></tr></thead><tbody id="audBody">
        </tbody></table>
      </div>` : ""}`;
  $ams("#pwForm", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.pw.value !== f.pw2.value) { alert("Passwords do not match."); return; }
    if (f.pw.value.length < 8 || !/[A-Za-z]/.test(f.pw.value) || !/\d/.test(f.pw.value)) { alert("Use at least 8 characters with letters and numbers."); return; }
    if (KII.checkPassword(staff, f.pw.value)) { alert("Please choose a password different from the current one."); return; }
    amsUpdateStaff(staff.id, { ...amsPwFields(f.pw.value), password: undefined, mustChangePassword: false });
    staff.mustChangePassword = false;
    amsAudit(staff.name, "Password changed", "");
    alert("Password updated.");
    nav("?v=settings");
  });
  $ams("#oooForm", el).addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    amsUpdateStaff(staff.id, { ooo: f.ooo.checked, oooUntil: f.ooo.checked ? f.oooUntil.value : "" });
    staff.ooo = f.ooo.checked; staff.oooUntil = f.ooo.checked ? f.oooUntil.value : "";
    amsAudit(staff.name, f.ooo.checked ? "Out of office on" : "Out of office off", f.oooUntil.value || "");
    alert(f.ooo.checked ? "Out of office enabled — teammates will see a warning before assigning you work." : "Out of office cleared.");
  });
  $ams("#signoutOthers", el)?.addEventListener("click", async () => {
    if (!confirm("Sign out every other device and browser signed in as you? This window stays signed in.")) return;
    if (window.KIIServer) {
      try {
        const r = await KIIServer.post("/api/signout-others", { kind: "staff" });
        amsAudit(staff.name, "Other sessions ended", (r.ended || 0) + " session(s)");
        return alert(`Done — ${r.ended || 0} other session(s) were signed out.`);
      } catch { return alert("Could not reach the server. Try again later."); }
    }
    alert("This demo runs entirely in your browser — there are no other sessions to end. On the live server this signs out your other devices.");
  });
  const sys = $ams("#sysForm", el);
  if (sys) sys.addEventListener("submit", (e) => {
    e.preventDefault();
    const next = { ...amsGetSettings(), inactiveDays: +sys.inactiveDays.value, reminders: sys.reminders.value === "true",
      callName: sys.callName.value.trim() || AMS_DEFAULT_SETTINGS.callName, deadline: sys.deadline.value,
      blindReview: sys.blindReview.value === "true" };
    amsSaveSettings(next);
    if (sys.invite.value.trim() !== (amsGetInvite().code || "")) amsSaveInvite(sys.invite.value);
    amsAudit(staff.name, "System settings changed",
      `Inactive ${next.inactiveDays}d · call "${next.callName}" · deadline ${next.deadline || "rolling"} · blind review ${next.blindReview ? "on" : "off"} · invite code ${sys.invite.value.trim() ? "updated" : "cleared (open signup)"}`);
    alert("Settings saved.");
    route();
  });

  /* audit log filtering — narrows the newest 200 entries client-side */
  const renderAudit = () => {
    const body = $ams("#audBody", el);
    if (!body) return;
    const by = $ams("#audBy", el).value, act = $ams("#audAct", el).value,
      q = $ams("#audQ", el).value.trim().toLowerCase(),
      from = $ams("#audFrom", el).value, to = $ams("#audTo", el).value;
    const rows = amsGetAudit().slice(0, 200).filter(x => {
      if (by && x.by !== by) return false;
      if (act && x.action !== act) return false;
      if (q && !String(x.detail || "").toLowerCase().includes(q)
              && !String(x.action || "").toLowerCase().includes(q)) return false;
      const day = String(x.date || "").slice(0, 10);
      if (from && day < from) return false;
      if (to && day > to) return false;
      return true;
    });
    $ams("#audCount", el).textContent = `${rows.length} of ${amsGetAudit().length} entries`;
    body.innerHTML = rows.map(x => `<tr><td class="sub2">${amsFmtDateTime(x.date)}</td><td>${escA(x.by)}</td>
      <td><b>${escA(x.action)}</b></td><td class="sub2">${escA(x.detail)}</td></tr>`).join("")
      || '<tr><td colspan="4"><div class="empty-state">No matching entries.</div></td></tr>';
    lastAuditRows = rows;
  };
  let lastAuditRows = [];
  $ams("#audCsv", el)?.addEventListener("click", () => downloadCsv("kii-audit-log.csv",
    [["Date", "By", "Action", "Detail"], ...lastAuditRows.map(x => [x.date, x.by, x.action, x.detail])]));
  ["audBy", "audAct", "audQ", "audFrom", "audTo"].forEach(id => {
    const f = $ams("#" + id, el);
    if (f) f.addEventListener(f.tagName === "SELECT" ? "change" : "input", renderAudit);
  });
  renderAudit();
}

/* ---------- application form builder (Master Admin) ---------- */
const FB_TYPES = {
  text: "Short answer", textarea: "Paragraph", number: "Number", date: "Date", url: "Website link",
  select: "Dropdown (one choice)", checks: "Checkboxes (multiple choices)", yesno: "Yes / No", file: "File upload",
};
const FB_BUILTIN_TYPES = {
  text: "Short answer", textarea: "Paragraph", number: "Number", date: "Date", dob: "Date of birth", url: "Website link",
  select: "Dropdown", search: "Searchable list", checks: "Checkboxes", checkbox: "Tick box", file: "File upload",
  repeat: "Table (repeating rows)", multitext: "List of answers", email: "Email", phone: "Phone", digits: "Number (digits)", month: "Month",
};
/* questions other logic depends on (identity, routing, ID code, budget) cannot be hidden */
const FB_LOCKED = new Set(["instruction.agreeApp", "personal.firstName",
  "personal.secondName", "personal.thirdName", "personal.email", "personal.country", "personal.city", "personal.phoneCode",
  "personal.phone", "innovation.title", "innovation.sector", "innovation.subSector", "support.supportTypes",
  "support.reqCurrency", "support.requirements"]);
function fbSchema() {
  let live = null;
  try { live = KII.formSchemaInfo(); } catch { }
  return (live && live.length ? live : window.KII_FORM_SCHEMA) || [];
}
function viewFormBuilder(el) {
  const sections = fbSchema();
  if (!sections.length) { el.innerHTML = `<div class="ams-card">The form definition could not be loaded. Please reload the page.</div>`; return; }
  const cfg = KII.formCustom();
  cfg.custom ||= []; cfg.hidden ||= []; cfg.overrides ||= {}; cfg.deleted ||= [];
  /* two-step confirmation before any form change is saved (required for every action) */
  const sure = what => confirm(`Are you sure you want to ${what}?`) &&
    confirm(`Please confirm once more — this changes the live application form for every applicant. Continue?`);
  const deletedSet = new Set(cfg.deleted);
  const sec = sections.find(s => s.id === P.get("sec")) || sections[0];
  const editKey = P.get("edit");
  const save = (action, detail) => {
    cfg.updatedAt = new Date().toISOString(); cfg.updatedBy = staff.name;
    KII.saveFormCustom(cfg); amsAudit(staff.name, action, detail);
  };
  const go = (extra = "") => { nav(`?v=formbuilder&sec=${encodeURIComponent(sec.id)}${extra}`); };
  const hiddenSet = new Set(cfg.hidden);
  /* questions in display order: built-ins with custom questions inserted after their anchor */
  const rows = sec.fields.map(f => ({ ...f, id: `${sec.id}.${f.key}`, builtIn: true, o: cfg.overrides[`${sec.id}.${f.key}`] || null }));
  for (const c of cfg.custom.filter(c => c.section === sec.id)) {
    const r = { ...c, id: c.key, builtIn: false };
    const at = c.after ? rows.findIndex(x => x.builtIn && x.key === c.after) : -1;
    if (at < 0) { rows.push(r); continue; }
    let i = at + 1; while (rows[i] && !rows[i].builtIn) i++;
    rows.splice(i, 0, r);
  }
  const counts = { builtIn: sections.reduce((n, s) => n + s.fields.length, 0), hidden: cfg.hidden.length,
    custom: cfg.custom.length, edited: Object.keys(cfg.overrides).length };
  const editing = editKey ? rows.find(r => r.id === editKey) : null;
  const ev = editing ? (editing.builtIn ? { label: editing.o?.label || editing.label, hint: editing.o?.hint ?? editing.hint, required: editing.o?.required ?? editing.required } : editing) : {};
  const typeLabel = r => r.builtIn ? (FB_BUILTIN_TYPES[r.type] || r.type) : FB_TYPES[r.type] || r.type;
  const status = r => r.builtIn ? (deletedSet.has(r.id) ? '<span class="chip chip-rejected">Deleted</span>'
      : hiddenSet.has(r.id) ? '<span class="chip chip-inactive">Hidden</span>' : '<span class="chip chip-active">Shown</span>')
    : (r.active === false ? '<span class="chip chip-inactive">Hidden</span>' : '<span class="chip chip-active">Shown</span>');
  const isReq = r => r.builtIn ? (r.o?.required ?? r.required) : !!r.required;
  el.innerHTML = `
    <div class="crumbs"><a href="?v=dashboard">Dashboard</a><span class="sep">></span><b>Form Builder</b></div>
    <div class="page-title">Application Form Builder</div>
    <div class="page-sub">Edit, add, hide or remove the questions applicants answer. Changes apply to new and draft applications immediately; submitted applications keep the answers they were submitted with.</div>
    <div class="fb-stats">
      <div><b>${counts.builtIn}</b><span>Built-in questions</span></div>
      <div><b>${counts.custom}</b><span>Custom questions</span></div>
      <div><b>${counts.edited}</b><span>Edited questions</span></div>
      <div><b>${counts.hidden}</b><span>Hidden questions</span></div>
    </div>
    <div class="filter-chips fb-sections">${sections.map((s, i) => `<button type="button" data-sec="${escA(s.id)}" class="${s.id === sec.id ? "on" : ""}">${i + 1}. ${escA(s.title)}</button>`).join("")}
      <span class="spacer"></span>
      ${counts.custom + counts.edited + counts.hidden ? `<button type="button" class="abtn danger sm" id="fbReset">Reset all changes</button>` : ""}</div>
    <div class="grid-32 fb-grid">
      <div class="ams-card"><h3>Step ${sections.indexOf(sec) + 1} — ${escA(sec.title)} <span class="sub2">${rows.length} questions</span></h3>
        <table class="tbl fb-table"><thead><tr><th>#</th><th>Question</th><th>Answer type</th><th>Required</th><th>Status</th><th class="text-right">Actions</th></tr></thead><tbody>
        ${rows.map((r, i) => {
          const off = r.builtIn ? (hiddenSet.has(r.id) || deletedSet.has(r.id)) : r.active === false;
          const label = r.builtIn ? (r.o?.label || r.label) : r.label;
          return `<tr class="${off ? "fb-off" : ""}${editing && editing.id === r.id ? " fb-editing" : ""}">
            <td class="sub2">${i + 1}</td>
            <td><b>${escA(label)}</b>
              ${r.builtIn && r.o?.label ? `<div class="sub2">Original: ${escA(r.label)}</div>` : ""}
              ${r.conditional ? '<div class="sub2">Shown only when an earlier answer requires it</div>' : ""}
              ${!r.builtIn && (r.options || []).length ? `<div class="sub2">Options: ${escA(r.options.join(", "))}</div>` : ""}
              <div class="fb-tags">${r.builtIn ? '<span class="fb-tag">Built-in</span>' : '<span class="fb-tag fb-tag-custom">Custom</span>'}${r.builtIn && r.o ? '<span class="fb-tag fb-tag-edit">Edited</span>' : ""}${FB_LOCKED.has(r.id) ? '<span class="fb-tag fb-tag-lock">Core</span>' : ""}</div></td>
            <td class="sub2">${escA(typeLabel(r))}</td>
            <td>${isReq(r) ? '<span class="chip chip-high">Required</span>' : '<span class="chip chip-stage">Optional</span>'}</td>
            <td>${status(r)}</td>
            <td class="text-right fb-actions">
              <button type="button" class="abtn ghost sm" data-fb="edit" data-id="${escA(r.id)}">Edit</button>
              ${r.builtIn ? `${deletedSet.has(r.id)
                  ? `<button type="button" class="abtn ghost sm" data-fb="undelete" data-id="${escA(r.id)}">Restore</button>`
                  : `<button type="button" class="abtn ghost sm" data-fb="toggle" data-id="${escA(r.id)}">${off ? "Show" : "Hide"}</button>
                     <button type="button" class="abtn danger sm" data-fb="delbuilt" data-id="${escA(r.id)}">Delete</button>`}
                ${r.o ? `<button type="button" class="abtn ghost sm" data-fb="restore" data-id="${escA(r.id)}">Reset text</button>` : ""}`
                : `<button type="button" class="abtn ghost sm" data-fb="up" data-id="${escA(r.id)}" title="Move up">↑</button><button type="button" class="abtn ghost sm" data-fb="down" data-id="${escA(r.id)}" title="Move down">↓</button>
                   <button type="button" class="abtn danger sm" data-fb="delete" data-id="${escA(r.id)}">Delete</button>`}
            </td></tr>`; }).join("")}
        </tbody></table>
      </div>
      <div class="ams-card fb-editor"><h3>${editing ? (editing.builtIn ? "Edit built-in question" : "Edit custom question") : "Add a new question"}</h3>
        <form id="fbForm" class="inline-form" style="margin:0">
          <label>Question text *</label>
          <textarea name="label" rows="2" maxlength="300" required>${escA(ev.label || "")}</textarea>
          ${editing?.builtIn ? `<label>Answer type</label><input value="${escA(typeLabel(editing))}" disabled>
            <div class="sub2" style="margin-top:3px">The answer type of built-in questions is fixed because reports, scoring and AMS records depend on it.</div>`
            : `<label>Answer type *</label><select name="type">${Object.entries(FB_TYPES).map(([k, v]) => `<option value="${k}" ${ev.type === k ? "selected" : ""}>${v}</option>`).join("")}</select>
          <div class="fb-opt" data-for="select checks"><label>Choices * <span class="sub2">(one per line)</span></label>
            <textarea name="options" rows="4" placeholder="Option 1&#10;Option 2&#10;Option 3">${escA((ev.options || []).join("\n"))}</textarea></div>
          <div class="fb-opt" data-for="file"><label>Accepted file types</label>
            <input name="extensions" value="${escA((ev.extensions || ["pdf", "jpg", "png"]).join(", "))}" placeholder="pdf, jpg, png">
            <label>Maximum number of files</label><input type="number" name="maxCount" min="1" max="10" value="${ev.maxCount || 3}"></div>
          <div class="fb-opt" data-for="text textarea"><label>Maximum characters</label>
            <input type="number" name="max" min="10" max="5000" value="${ev.max || ""}" placeholder="Default: 300 short / 2000 paragraph"></div>
          <label>Position in "${escA(sec.title)}"</label>
          <select name="after"><option value="">At the end of this step</option>${sec.fields.map(f => `<option value="${escA(f.key)}" ${ev.after === f.key ? "selected" : ""}>After: ${escA((cfg.overrides[`${sec.id}.${f.key}`]?.label || f.label).slice(0, 70))}</option>`).join("")}</select>`}
          <label>Help text for applicants</label>
          <textarea name="hint" rows="2" maxlength="400" placeholder="Optional guidance shown under the question">${escA(ev.hint || "")}</textarea>
          ${editing?.builtIn && editing.conditional ? "" : `<label class="fb-check"><input type="checkbox" name="required" ${ev.required ? "checked" : ""}> Applicants must answer this question</label>`}
          <div class="qa-row" style="margin-top:12px">
            <button class="abtn sm">${editing ? "Save changes" : `${IC.plus} Add question`}</button>
            ${editing ? `<button type="button" class="abtn ghost sm" id="fbCancel">Cancel</button>` : ""}
          </div>
        </form>
        ${cfg.updatedAt ? `<div class="sub2" style="margin-top:10px">Last change: ${amsFmtDateTime(cfg.updatedAt)} by ${escA(cfg.updatedBy || "—")}</div>` : ""}
      </div>
    </div>`;

  $$ams(".fb-sections [data-sec]", el).forEach(b => b.addEventListener("click", () => { nav(`?v=formbuilder&sec=${encodeURIComponent(b.dataset.sec)}`); }));
  const form = $ams("#fbForm", el), typeSel = form.type;
  const syncOpts = () => $$ams(".fb-opt", form).forEach(d => d.classList.toggle("hidden", !typeSel || !d.dataset.for.split(" ").includes(typeSel.value)));
  if (typeSel) { typeSel.addEventListener("change", syncOpts); syncOpts(); }
  $ams("#fbCancel", el)?.addEventListener("click", () => go());
  $ams("#fbReset", el)?.addEventListener("click", () => {
    if (!sure("remove ALL custom questions, edits and hidden/deleted settings and restore the original form? Answers already entered by applicants are kept")) return;
    const n = cfg.custom.length; cfg.custom = []; cfg.hidden = []; cfg.overrides = {}; cfg.deleted = [];
    save("Form reset to original", `${n} custom question(s) removed`); go();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const label = form.label.value.trim(), hint = form.hint.value.trim(), req = form.required ? form.required.checked : undefined;
    if (!label) { alert("Please enter the question text."); return; }
    if (!sure(editing ? `save the changes to "${label}"?` : `add the new question "${label}" to "${sec.title}"?`)) return;
    if (editing?.builtIn) {
      const o = {};
      if (label !== editing.label) o.label = label;
      if (hint !== (editing.hint || "")) o.hint = hint;
      if (req !== undefined && req !== editing.required) o.required = req;
      if (Object.keys(o).length) cfg.overrides[editing.id] = o; else delete cfg.overrides[editing.id];
      save("Form question edited", `${sec.title}: ${label}`); go();
      return;
    }
    const type = typeSel.value;
    const options = [...new Set(form.options.value.split("\n").map(x => x.trim()).filter(Boolean))];
    if (["select", "checks"].includes(type) && options.length < 2) { alert("Please enter at least two choices (one per line)."); return; }
    const q = { section: sec.id, label, type, hint, required: !!req, after: form.after.value,
      options: ["select", "checks"].includes(type) ? options : [] };
    if (type === "file") {
      q.extensions = [...new Set(form.extensions.value.split(/[,\s]+/).map(x => x.replace(/^\./, "").toLowerCase()).filter(x => /^[a-z0-9]{1,5}$/.test(x)))];
      if (!q.extensions.length) q.extensions = ["pdf"];
      q.maxCount = Math.min(10, Math.max(1, +form.maxCount.value || 1));
    }
    if (["text", "textarea"].includes(type) && +form.max.value) q.max = Math.min(5000, Math.max(10, +form.max.value));
    if (editing) {
      Object.assign(cfg.custom.find(c => c.key === editing.key), q);
      save("Form question edited", `${sec.title}: ${label}`);
    } else {
      cfg.custom.push({ ...q, key: "cq_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), active: true, createdAt: new Date().toISOString(), createdBy: staff.name });
      save("Form question added", `${sec.title}: ${label}`);
    }
    go();
  });
  $$ams("[data-fb]", el).forEach(b => b.addEventListener("click", () => {
    const r = rows.find(x => x.id === b.dataset.id); if (!r) return;
    const act = b.dataset.fb, label = r.builtIn ? (r.o?.label || r.label) : r.label;
    if (act === "edit") return go(`&edit=${encodeURIComponent(r.id)}`);
    if (act === "toggle") {
      if (r.builtIn) {
        const on = hiddenSet.has(r.id);
        if (!sure(`${on ? "show" : "hide"} "${label}" ${on ? "in" : "from"} the application form${on ? "" : "? Follow-up questions that depend on it will also stay hidden."}`)) return;
        cfg.hidden = on ? cfg.hidden.filter(x => x !== r.id) : [...cfg.hidden, r.id];
        save(on ? "Form question shown" : "Form question hidden", `${sec.title}: ${label}`);
      } else {
        const c = cfg.custom.find(c => c.key === r.key);
        if (!sure(`${c.active === false ? "show" : "hide"} "${label}"?`)) return;
        c.active = c.active === false;
        save(c.active ? "Form question shown" : "Form question hidden", `${sec.title}: ${label}`);
      }
      return go();
    }
    if (act === "delbuilt") {
      if (!sure(`permanently delete the built-in question "${label}"? Applicants will no longer see it; answers already entered stay in their records`)) return;
      cfg.deleted = [...deletedSet, r.id];
      cfg.hidden = cfg.hidden.filter(x => x !== r.id);
      save("Built-in question deleted", `${sec.title}: ${label}`); return go();
    }
    if (act === "undelete") {
      if (!sure(`restore the built-in question "${label}" to the application form?`)) return;
      cfg.deleted = cfg.deleted.filter(x => x !== r.id);
      save("Built-in question restored", `${sec.title}: ${label}`); return go();
    }
    if (act === "restore") {
      if (!sure(`restore the original wording and settings of "${r.label}"?`)) return;
      delete cfg.overrides[r.id]; save("Form question restored", `${sec.title}: ${r.label}`); return go();
    }
    if (act === "delete") {
      if (!sure(`delete the question "${label}"? Applicants will no longer see it; answers already entered stay in their records`)) return;
      cfg.custom = cfg.custom.filter(c => c.key !== r.key); save("Form question deleted", `${sec.title}: ${label}`); return go();
    }
    if (act === "up" || act === "down") {
      const mine = cfg.custom.filter(c => c.section === sec.id && (c.after || "") === (r.after || ""));
      const i = mine.findIndex(c => c.key === r.key), j = act === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= mine.length) {
        /* step past the neighbouring built-in question */
        const keys = sec.fields.map(f => f.key), pos = r.after ? keys.indexOf(r.after) : keys.length - 1;
        const c = cfg.custom.find(c => c.key === r.key), rest = cfg.custom.filter(x => x !== c);
        if (act === "up") {
          if (pos <= 0) { alert("A question cannot be placed before the first question of a step."); return; }
          c.after = keys[pos - 1]; cfg.custom = [...rest, c];
        } else {
          if (pos >= keys.length - 1) { alert("This question is already at the end of the step."); return; }
          c.after = keys[pos + 1]; cfg.custom = [c, ...rest];
        }
      } else {
        const a = cfg.custom.indexOf(mine[i]), z = cfg.custom.indexOf(mine[j]);
        [cfg.custom[a], cfg.custom[z]] = [cfg.custom[z], cfg.custom[a]];
      }
      save("Form question moved", `${sec.title}: ${label}`); return go();
    }
  }));
}

