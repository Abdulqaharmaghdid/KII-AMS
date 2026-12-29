/* ===== KII Finance — budgets, expense claims and the payments queue ===== */
/* Money flows in from three places: payroll (payslips), procurement (PRs/POs) and
   applicant support grants. This view reads all three, adds expense claims and
   budgets, and gives the Finance Manager one queue of everything waiting to be paid. */
"use strict";
const FINK = { EXP: "kii_ams_expenses", BUD: "kii_ams_budgets" };
const FIN_CATS = ["Payroll", "Procurement", "Support grants", "Office & Facilities",
  "Travel & Transport", "Events & Outreach", "Equipment & IT", "Professional services", "Other"];
const finGet = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
/* item-level save with optimistic concurrency, same scheme as amsSavePr */
function finUpsert(k, item) {
  const l = finGet(k), i = l.findIndex(x => x.id === item.id);
  const cur = i >= 0 ? l[i] : null;
  item.baseVer = cur ? cur.ver || 0 : 0;
  item.ver = (cur ? cur.ver || 0 : 0) + 1;
  item.updatedAt = new Date().toISOString();
  if (i >= 0) l[i] = item; else l.unshift(item);
  localStorage.setItem(k, JSON.stringify(l));
  return item;
}
const finRemove = (k, id) => localStorage.setItem(k, JSON.stringify(finGet(k).filter(x => x.id !== id)));
const finMoney = (n, cur) => hrMoney(n, cur);
const finYearOf = d => String(d || "").slice(0, 4);
const finMonthOf = d => String(d || "").slice(0, 7);
/* group money by currency → "1,200.00 USD + 45,000 IQD" */
const finSumBy = rows => {
  const m = {};
  rows.forEach(r => { m[r.cur || "USD"] = (m[r.cur || "USD"] || 0) + (+r.amount || 0); });
  const parts = Object.entries(m).map(([c, n]) => finMoney(n, c));
  return parts.join(" + ") || finMoney(0, "USD");
};
const finIsManager = () => can("manage_financials") || can("manage_payroll");
const finNextNo = () => `EXP-${new Date().getFullYear()}-${String(finGet(FINK.EXP).length + 1).padStart(4, "0")}`;

/* ---------- one row per thing awaiting payment, across every money stream ---------- */
function finPayments() {
  const q = [];
  hrPaymentSlips().filter(s => s.status === "Issued").forEach(s => q.push({
    type: "Payroll", title: `${s.name} — ${hrMonthName(s.period)}`, sub: `Net salary · ${s.period}`,
    amount: s.net, cur: s.currency, age: s.issuedAt || s.period, kind: "slip", id: s.id }));
  finGet(FINK.EXP).filter(x => x.status === "Approved").forEach(x => q.push({
    type: "Expense", title: `${x.no} — ${x.title}`, sub: `${x.category} · ${x.requestedBy}`,
    amount: x.amount, cur: x.currency, age: x.approvedAt || x.date, kind: "exp", id: x.id }));
  amsGetPrs().filter(p => ["purchase", "delivered", "hold"].includes(p.status)).forEach(p => q.push({
    type: "Procurement", title: `${p.no} — ${prSummary(p)}`, sub: (PRX.STATUS[p.status] || [p.status])[0],
    amount: prTotal(p), cur: p.currency, age: p.updatedAt || p.createdAt, kind: "pr", id: p.id }));
  amsGetApplicants().forEach(a => (a.procurement || []).filter(p => !p.v2 && p.status === "Approved").forEach(p => q.push({
    type: "Support", title: `${p.id} — ${p.title}`, sub: `Grant payment · ${a.name}`,
    amount: p.amount, cur: supportCurrency(a), age: p.approvedAt || p.date, kind: "sup", id: `${a.id}|${p.id}` })));
  return q.sort((a, b) => String(a.age).localeCompare(String(b.age)));
}
/* paid-out rows for the register / overview (newest first) */
function finPaidRows(limit) {
  const rows = [];
  hrPaymentSlips().filter(s => s.status === "Paid").forEach(s => rows.push({
    type: "Payroll", title: `${s.name} — ${hrMonthName(s.period)}`, amount: s.net, cur: s.currency, at: s.paidAt || s.period, by: s.paidBy }));
  finGet(FINK.EXP).filter(x => x.status === "Paid").forEach(x => rows.push({
    type: "Expense", title: `${x.no} — ${x.title}`, amount: x.amount, cur: x.currency, at: x.paidAt || x.date, by: x.paidBy }));
  amsGetPrs().filter(p => p.status === "completed").forEach(p => rows.push({
    type: "Procurement", title: `${p.no} — ${prSummary(p)}`, amount: prTotal(p), cur: p.currency, at: p.receipt?.at || p.updatedAt, by: p.delivery?.by }));
  amsGetApplicants().forEach(a => (a.procurement || []).filter(p => !p.v2 && p.status === "Paid").forEach(p => rows.push({
    type: "Support", title: `${p.id} — ${p.title} (${a.name})`, amount: p.amount, cur: supportCurrency(a), at: p.paidAt || p.date, by: p.paidBy })));
  return rows.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit || 50);
}

/* ---------- budgets: actual spend by category for a year ---------- */
function finSpend(cat, year, cur) {
  let n = 0;
  if (cat === "Payroll")
    hrPaymentSlips().filter(s => s.status === "Paid" && finYearOf(s.paidAt || s.period) === year && s.currency === cur).forEach(s => n += s.net || 0);
  else if (cat === "Procurement")
    amsGetPrs().filter(p => p.status === "completed" && finYearOf(p.receipt?.at || p.updatedAt) === year && p.currency === cur).forEach(p => n += prTotal(p));
  else if (cat === "Support grants")
    amsGetApplicants().forEach(a => { if (supportCurrency(a) === cur) n += a.spent || 0; });
  else
    finGet(FINK.EXP).filter(x => x.status === "Paid" && x.category === cat && finYearOf(x.paidAt || x.date) === year && x.currency === cur).forEach(x => n += x.amount || 0);
  return n;
}

/* ============ VIEW: FINANCE ============ */
function viewFinance(el) {
  const tab = P.get("tab") || "overview";
  const manage = can("manage_financials");
  const tabs = [["overview", "Overview"], ["payments", "Payments"], ["expenses", "Expenses"], ["budgets", "Budgets"]];
  const tabBar = `<div class="filter-chips" style="margin:0 0 14px">${tabs.map(([k, l]) =>
    `<a class="abtn ghost sm ${tab === k ? "on" : ""}" href="?v=finance&tab=${k}" ${tab === k ? 'style="background:#26443a;color:#fff"' : ""}>${l}</a>`).join("")}</div>`;
  el.innerHTML = `<div class="page-head-row">
      <div><div class="page-title">Finance</div>
      <div class="page-sub">Budgets, expense claims, payroll and procurement payments — every dinar and dollar in one place</div></div>
    </div>${tabBar}<div id="finBody"></div>`;
  const body = $ams("#finBody", el);
  if (tab === "payments") finTabPayments(body, manage);
  else if (tab === "expenses") finTabExpenses(body, manage);
  else if (tab === "budgets") finTabBudgets(body, manage);
  else finTabOverview(body, manage);
}

/* ----- overview ----- */
function finTabOverview(body, manage) {
  const slipsDue = hrPaymentSlips().filter(s => s.status === "Issued");
  const committed = amsGetPrs().filter(p => ["purchase", "delivered", "hold"].includes(p.status));
  const expDue = finGet(FINK.EXP).filter(x => x.status === "Approved");
  const month = KII.today().slice(0, 7);
  const paidMonth = finPaidRows(500).filter(r => finMonthOf(r.at) === month);
  const queue = finPayments();
  const buds = finGet(FINK.BUD);
  body.innerHTML = `
    <div class="stat-grid cols4">
      ${statCard("#2563eb", "#dbeafe", IC.money, finSumBy(slipsDue.map(s => ({ amount: s.net, cur: s.currency }))), "Payroll awaiting payment", `${slipsDue.length} issued payslip(s)`)}
      ${statCard("#b45309", "#fef3c7", IC.cart, finSumBy(committed.map(p => ({ amount: prTotal(p), cur: p.currency }))), "Committed procurement", `${committed.length} PO(s) in delivery`)}
      ${statCard("#7c3aed", "#ede9fe", IC.doc, finSumBy(expDue.map(x => ({ amount: x.amount, cur: x.currency }))), "Expenses to pay", `${expDue.length} approved claim(s)`)}
      ${statCard("#15803d", "#d1fae5", IC.check, finSumBy(paidMonth), "Paid out this month", hrMonthName(month))}
    </div>
    <div class="ams-card"><div class="page-head-row"><h3 style="margin:0">Payments queue</h3>
        <a class="abtn ghost sm" href="?v=finance&tab=payments">Open queue</a></div>
      <table class="tbl"><thead><tr><th>Stream</th><th>To pay</th><th>Amount</th><th>Waiting since</th></tr></thead><tbody>
      ${queue.slice(0, 6).map(r => `<tr><td>${escA(r.type)}</td><td><b>${escA(r.title)}</b><div class="sub2">${escA(r.sub)}</div></td>
        <td>${finMoney(r.amount, r.cur)}</td><td class="sub2">${escA(amsFmtDate(r.age) || "—")}</td></tr>`).join("")
        || '<tr><td colspan="4"><div class="empty-state">Nothing waiting for payment — all clear.</div></td></tr>'}
      ${queue.length > 6 ? `<tr><td colspan="4" class="sub2 text-right">${queue.length - 6} more in the queue…</td></tr>` : ""}
      </tbody></table></div>
    ${buds.length ? `<div class="ams-card"><div class="page-head-row"><h3 style="margin:0">Budget health</h3>
        <a class="abtn ghost sm" href="?v=finance&tab=budgets">Manage budgets</a></div>
      <div class="grid-2">${buds.slice(0, 6).map(b => finBudgetCard(b, false)).join("")}</div></div>` : ""}
    <div class="ams-card"><h3>How it works</h3><ol class="md-list">
      <li><b>Payroll</b> — issued payslips appear in the payments queue; after the bank transfer is made, mark them paid (they snap back to People &amp; Culture as Paid).</li>
      <li><b>Procurement</b> — approved purchase orders show as committed spend until Reception &amp; Control completes them in Procurement.</li>
      <li><b>Expenses</b> — operational costs (rent, travel, services) go Requested → Approved → Paid.</li>
      <li><b>Budgets</b> — set a yearly budget per category; spend is tracked automatically from payroll, procurement, support grants and paid expenses.</li></ol></div>`;
}
function finBudgetCard(b, actions = true) {
  const year = b.period || String(new Date().getFullYear());
  const spent = finSpend(b.category, year, b.currency);
  const pct = b.amount ? Math.min(100, Math.round(spent / b.amount * 100)) : 0;
  const over = spent > b.amount;
  return `<div class="fin-bud">
      <div class="page-head-row"><b>${escA(b.name)}</b><span class="chip">${escA(year)}</span></div>
      <div class="sub2">${escA(b.category)}${b.note ? " · " + escA(b.note) : ""}</div>
      <div class="pbar" style="margin:8px 0 4px"><i style="width:${pct}%;background:${over ? "#dc2626" : "#22c55e"}"></i></div>
      <div class="sub2">${finMoney(spent, b.currency)} spent of <b>${finMoney(b.amount, b.currency)}</b> — ${pct}%${over ? ' · <b style="color:#dc2626">over budget</b>' : ""}</div>
      ${actions && can("manage_financials") ? `<div style="margin-top:6px"><button class="abtn danger sm" data-bdel="${escA(b.id)}">Remove</button></div>` : ""}
    </div>`;
}

/* ----- payments queue ----- */
function finTabPayments(body, manage) {
  const queue = finPayments(), paid = finPaidRows(30);
  const paySlip = can("manage_financials") || can("manage_payroll");
  body.innerHTML = `
    <div class="ams-card"><h3>Awaiting payment — ${queue.length}</h3>
      <div class="sub2" style="margin:-4px 0 10px">Everything approved and ready to be paid, oldest first. Salaries and expenses are paid from here; purchase orders complete in Procurement; grant payments complete on the applicant's Financial Support tab.</div>
      <table class="tbl"><thead><tr><th>Stream</th><th>To pay</th><th>Amount</th><th>Waiting since</th><th></th></tr></thead><tbody>
      ${queue.map(r => `<tr><td>${escA(r.type)}</td>
        <td><b>${escA(r.title)}</b><div class="sub2">${escA(r.sub)}</div></td>
        <td><b class="money-green">${finMoney(r.amount, r.cur)}</b></td>
        <td class="sub2">${escA(amsFmtDate(r.age) || "—")}</td>
        <td style="white-space:nowrap">${r.kind === "slip" && paySlip ? `<button class="abtn sm" data-payslip="${escA(r.id)}">Pay salary</button>` : ""}
          ${r.kind === "exp" && manage ? `<button class="abtn sm" data-payexp="${escA(r.id)}">Pay expense</button>` : ""}
          ${r.kind === "pr" ? `<a class="abtn ghost sm" href="?v=pr&id=${encodeURIComponent(r.id)}">Open PO</a>` : ""}
          ${r.kind === "sup" ? `<a class="abtn ghost sm" href="?v=applicant&id=${encodeURIComponent(r.id.split("|")[0])}&tab=financials">Open</a>` : ""}</td></tr>`).join("")
        || '<tr><td colspan="5"><div class="empty-state">Nothing waiting for payment — all clear.</div></td></tr>'}
      </tbody></table></div>
    <div class="ams-card"><h3>Recently paid</h3>
      <table class="tbl"><thead><tr><th>Stream</th><th>Paid</th><th>Amount</th><th>Date</th><th>By</th></tr></thead><tbody>
      ${paid.map(r => `<tr><td>${escA(r.type)}</td><td><b>${escA(r.title)}</b></td>
        <td>${finMoney(r.amount, r.cur)}</td><td class="sub2">${escA(amsFmtDate(r.at) || "—")}</td><td class="sub2">${escA(r.by || "—")}</td></tr>`).join("")
        || '<tr><td colspan="5"><div class="empty-state">No payments recorded yet.</div></td></tr>'}
      </tbody></table></div>`;
  $$ams("[data-payslip]", body).forEach(b => b.addEventListener("click", () => {
    const s = hrGet(HRK.SLIPS).find(x => x.id === b.dataset.payslip);
    if (!s || s.status !== "Issued" || !confirm(`Pay ${s.name}'s net salary of ${finMoney(s.net, s.currency)} for ${hrMonthName(s.period)}?`)) return;
    hrUpsert(HRK.SLIPS, { ...s, status: "Paid", paidAt: new Date().toISOString(), paidBy: staff.name });
    amsAudit(staff.name, "Finance", `Payslip ${s.id} (${hrMonthName(s.period)}) marked paid`);
    route();
  }));
  $$ams("[data-payexp]", body).forEach(b => b.addEventListener("click", () => {
    const x = finGet(FINK.EXP).find(e => e.id === b.dataset.payexp);
    if (!x || x.status !== "Approved" || !confirm(`Pay ${finMoney(x.amount, x.currency)} for "${x.title}"?`)) return;
    finUpsert(FINK.EXP, { ...x, status: "Paid", paidAt: new Date().toISOString(), paidBy: staff.name });
    amsAudit(staff.name, "Finance", `Expense ${x.no} paid (${finMoney(x.amount, x.currency)})`);
    route();
  }));
}

/* ----- expense claims ----- */
function finTabExpenses(body, manage) {
  const f = P.get("f") || "open";
  const all = finGet(FINK.EXP).sort((a, b) => String(b.created).localeCompare(String(a.created)));
  const sets = { open: all.filter(x => ["Requested", "Approved"].includes(x.status)), mine: all.filter(x => x.requestedById === staff.id), closed: all.filter(x => ["Paid", "Rejected", "Cancelled"].includes(x.status)), all };
  const list = sets[f] || sets.open;
  const chips = { open: "Open", mine: "My claims", closed: "Closed", all: "All" };
  body.innerHTML = `
    <div class="page-head-row"><div class="filter-chips">${Object.entries(chips).map(([k, l]) =>
      `<a class="abtn ghost sm" href="?v=finance&tab=expenses&f=${k}" ${k === f ? 'style="background:#26443a;color:#fff"' : ""}>${l} (${sets[k].length})</a>`).join("")}</div>
      <button class="abtn sm" id="finNewExp">${IC.plus} New expense claim</button></div>
    <div class="ams-card hidden" id="finExpForm"><h3>New expense claim</h3>
      <form id="expForm" class="inline-form"><div class="grid-2">
        <div><label>Title *</label><input name="title" required maxlength="120" placeholder="e.g. Office rent — March"></div>
        <div><label>Category *</label><select name="category">${FIN_CATS.filter(c => !["Payroll", "Procurement", "Support grants"].includes(c)).map(c => `<option>${c}</option>`).join("")}</select></div>
        <div><label>Amount *</label><input name="amount" type="number" min="0.01" step="0.01" required></div>
        <div><label>Currency</label><select name="currency"><option>USD</option><option>IQD</option></select></div>
        <div><label>Vendor / payee</label><input name="vendor" maxlength="120"></div>
        <div><label>Date</label><input name="date" type="date" value="${KII.today()}"></div>
      </div><label style="margin-top:8px">Note</label><textarea name="note" rows="2" maxlength="500"></textarea>
      <div style="margin-top:10px"><button class="abtn sm">Submit claim</button>
      <span class="sub2"> Goes to the Finance Manager as <b>Requested</b> → Approved → Paid.</span></div></form></div>
    <div class="ams-card"><table class="tbl"><thead><tr><th>#</th><th>Expense</th><th>Amount</th><th>Requested by</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map(x => `<tr><td><b>${escA(x.no)}</b></td>
        <td><b>${escA(x.title)}</b><div class="sub2">${escA(x.category)}${x.vendor ? " · " + escA(x.vendor) : ""}${x.note ? " · " + escA(x.note) : ""}</div></td>
        <td>${finMoney(x.amount, x.currency)}</td><td>${escA(x.requestedBy || "—")}</td>
        <td class="sub2">${escA(amsFmtDate(x.date) || "—")}</td><td>${chipStatus(x.status)}</td>
        <td style="white-space:nowrap">
          ${manage && x.status === "Requested" ? `<button class="abtn sm" data-xap="${escA(x.id)}">Approve</button> <button class="abtn danger sm" data-xrj="${escA(x.id)}">Reject</button>` : ""}
          ${manage && x.status === "Approved" ? `<button class="abtn sm" data-xpd="${escA(x.id)}">Pay</button>` : ""}
          ${x.requestedById === staff.id && x.status === "Requested" ? `<button class="abtn ghost sm" data-xxx="${escA(x.id)}">Cancel</button>` : ""}
        </td></tr>`).join("") || '<tr><td colspan="7"><div class="empty-state">No expense claims here.</div></td></tr>'}
      </tbody></table></div>`;
  $ams("#finNewExp", body).addEventListener("click", () => $ams("#finExpForm", body).classList.toggle("hidden"));
  $ams("#expForm", body).addEventListener("submit", e => {
    e.preventDefault();
    const fm = e.target;
    finUpsert(FINK.EXP, { id: amsUid("exp"), no: finNextNo(), title: fm.title.value.trim(), category: fm.category.value,
      amount: +fm.amount.value, currency: fm.currency.value, vendor: fm.vendor.value.trim(), note: fm.note.value.trim(),
      date: fm.date.value || KII.today(), status: "Requested", requestedBy: staff.name, requestedById: staff.id,
      created: new Date().toISOString() });
    amsAudit(staff.name, "Finance", `Expense claim submitted: ${fm.title.value.trim()}`);
    P.set("f", "all"); route();
  });
  const upd = (id, patch, label) => {
    const x = finGet(FINK.EXP).find(e => e.id === id); if (!x) return;
    finUpsert(FINK.EXP, { ...x, ...patch }); amsAudit(staff.name, "Finance", `${x.no} ${label}`); route();
  };
  $$ams("[data-xap]", body).forEach(b => b.addEventListener("click", () =>
    upd(b.dataset.xap, { status: "Approved", approvedBy: staff.name, approvedAt: new Date().toISOString() }, "approved")));
  $$ams("[data-xrj]", body).forEach(b => b.addEventListener("click", () =>
    upd(b.dataset.xrj, { status: "Rejected", rejectedBy: staff.name, rejectedAt: new Date().toISOString() }, "rejected")));
  $$ams("[data-xpd]", body).forEach(b => b.addEventListener("click", () => {
    const x = finGet(FINK.EXP).find(e => e.id === b.dataset.xpd);
    if (x && confirm(`Pay ${finMoney(x.amount, x.currency)} for "${x.title}"?`))
      upd(x.id, { status: "Paid", paidAt: new Date().toISOString(), paidBy: staff.name }, "paid");
  }));
  $$ams("[data-xxx]", body).forEach(b => b.addEventListener("click", () =>
    upd(b.dataset.xxx, { status: "Cancelled" }, "cancelled by requester")));
}

/* ----- budgets ----- */
function finTabBudgets(body, manage) {
  const buds = finGet(FINK.BUD).sort((a, b) => String(a.category).localeCompare(String(b.category)));
  body.innerHTML = `
    ${manage ? `<div class="ams-card"><h3>Set a budget</h3>
      <form id="budForm" class="inline-form"><div class="grid-2">
        <div><label>Name *</label><input name="name" required maxlength="80" placeholder="e.g. Operations budget 2026"></div>
        <div><label>Category *</label><select name="category">${FIN_CATS.map(c => `<option>${c}</option>`).join("")}</select></div>
        <div><label>Year *</label><input name="period" required maxlength="4" pattern="\\d{4}" value="${new Date().getFullYear()}"></div>
        <div><label>Amount *</label><input name="amount" type="number" min="1" step="0.01" required></div>
        <div><label>Currency</label><select name="currency"><option>USD</option><option>IQD</option></select></div>
        <div><label>Note</label><input name="note" maxlength="160"></div>
      </div><button class="abtn sm" style="margin-top:10px">Save budget</button>
      <span class="sub2"> Spend is counted automatically: payroll → paid payslips · procurement → completed POs · support grants → applicant spending · other categories → paid expenses.</span></form></div>` : ""}
    <div class="grid-2">${buds.map(b => finBudgetCard(b)).join("") ||
      `<div class="ams-card"><div class="empty-state">No budgets yet${manage ? " — set one above to start tracking spend" : ""}.</div></div>`}</div>`;
  const f = $ams("#budForm", body);
  if (f) f.addEventListener("submit", e => {
    e.preventDefault();
    finUpsert(FINK.BUD, { id: amsUid("bud"), name: f.name.value.trim(), category: f.category.value,
      period: f.period.value.trim(), amount: +f.amount.value, currency: f.currency.value,
      note: f.note.value.trim(), created: new Date().toISOString() });
    amsAudit(staff.name, "Finance", `Budget set: ${f.name.value.trim()}`); route();
  });
  $$ams("[data-bdel]", body).forEach(b => b.addEventListener("click", () => {
    const x = finGet(FINK.BUD).find(e => e.id === b.dataset.bdel);
    if (x && confirm(`Remove the "${x.name}" budget?`)) { finRemove(FINK.BUD, x.id); amsAudit(staff.name, "Finance", `Budget removed: ${x.name}`); route(); }
  }));
}
