"use strict";

function hrPayslips(body) {
  if (!hrSeesPay()) return;
  const people = hrEmployees(), all = hrGet(HRK.SLIPS).sort((a, b) => b.period.localeCompare(a.period));
  const current = Payslip.current(all);
  const years = [...new Set([String(hrYear()), ...all.map(s => s.period.slice(0, 4))])].sort().reverse();
  body.innerHTML = `<div class="ams-card salary-panel">
    <div class="page-head-row"><h3>Payslip Management</h3><button class="abtn sm" id="newSalary">${IC.plus} New payslip</button></div>
    <div class="filter-bar"><label>Employee<input id="salarySearch" type="text" placeholder="Name or employee ID"></label>
    <label>Month<select id="salaryMonth"><option value="">All months</option>${Array.from({ length: 12 }, (_, i) =>
      `<option value="${String(i + 1).padStart(2, "0")}">${new Date(2024, i, 1).toLocaleString(undefined, { month: "long" })}</option>`).join("")}</select></label>
    <label>Year<select id="salaryYear"><option value="">All years</option>${years.map(y => `<option>${escA(y)}</option>`).join("")}</select></label></div></div>
    <div id="salaryEditor"></div><div class="ams-card salary-panel"><h3>Payslip history</h3>
    <table class="tbl"><thead><tr><th>Employee</th><th>Month / Reference</th><th>Net salary</th><th>Status</th><th>Actions</th></tr></thead><tbody id="salaryRows"></tbody></table></div>`;
  const get = id => $ams("#" + id, body);
  const matches = e => [e.name, e.employeeNo, e.staffId || e.id].join(" ").toLowerCase().includes(get("salarySearch").value.toLowerCase().trim());
  const action = (key, label) => `<button class="abtn ghost sm" data-salary="${key}">${label}</button>`;
  function paint() {
    const month = get("salaryMonth").value, year = get("salaryYear").value;
    get("salaryRows").innerHTML = all.filter(s => matches(s) && (!month || s.period.endsWith("-" + month)) && s.period.startsWith(year)).map(s => {
      const replaced = !current.includes(s), pending = current.some(r => r.replaces === s.id);
      const usd = s.currency === "USD";
      return `<tr data-ref="${escA(s.id)}"><td><b>${escA(s.name)}</b><div class="sub2">${escA(s.employeeNo || s.staffId)}</div></td>
        <td>${escA(hrMonthName(s.period))}<div class="sub2">${escA(s.id)}</div></td><td>${escA(hrMoney(s.net, s.currency))}</td>
        <td>${hrChip(replaced ? "Superseded" : s.status)}${s.replaces ? `<div class="sub2">Correction: ${escA(s.correctionReason)}</div>` : ""}
          ${s.inputs && s.inputs.override !== "" ? `<div class="sub2">Manual overtime: ${escA(s.inputs.reason)}</div>` : ""}</td>
        <td><div class="salary-actions">${action("view", "Preview")}${action("pdf", "Download PDF")}
        ${s.status === "Draft" ? (usd ? action("edit", "Edit") : "") + action("verify", "Verify") + action("remove", "Discard") : ""}
        ${s.status === "Verified" ? action("return", "Return to draft") + action("issue", "Issue") : ""}
        ${usd && Payslip.issued(s) && !replaced && !pending ? action("correct", "Correct") : ""}</div></td></tr>`;
    }).join("") || '<tr><td colspan="5"><div class="empty-state">No matching payslips.</div></td></tr>';
  }
  function selectPeople() {
    const select = get("salaryEmployee");
    if (!select) return;
    const last = select.value;
    select.innerHTML = '<option value="">Select an employee</option>' + people.filter(matches).map(e =>
      `<option value="${escA(e.id)}">${escA(e.name)} · ${escA(e.employeeNo || e.id)} · ${escA(e.status || "Active")}</option>`).join("");
    select.value = last;
  }
  get("salarySearch").oninput = () => { paint(); selectPeople(); };
  get("salaryMonth").onchange = get("salaryYear").onchange = paint;
  paint();
  get("newSalary").onclick = () => {
    const period = `${get("salaryYear").value || hrYear()}-${get("salaryMonth").value || hrToday().slice(5, 7)}`;
    get("salaryEditor").innerHTML = `<form class="ams-card inline-form" id="salarySelect"><div class="grid-2">
      <label>Employee<select required id="salaryEmployee"></select></label><label>Payroll month and year<input type="month" required id="salaryPeriod" value="${period}"></label>
      </div><button class="abtn sm">Continue</button></form>`;
    selectPeople();
    get("salarySelect").onsubmit = event => {
      event.preventDefault();
      const e = hrEmp(get("salaryEmployee").value), period = get("salaryPeriod").value;
      if (!e || !/^\d{4}-(0[1-9]|1[0-2])$/.test(period)) return;
      if (e.pay?.currency === "IQD") return alert("This employee is paid in IQD. Use Payroll for IQD statements.");
      if (hrGet(HRK.SLIPS).some(s => s.staffId === e.id && s.period === period))
        return alert("A payslip already exists. Open its draft or use Correct in the history.");
      salaryEditor(get("salaryEditor"), hrCalcSlip(e, period), "new");
    };
  };
  get("salaryRows").onclick = event => {
    const btn = event.target.closest("[data-salary]");
    if (!btn) return;
    const s = all.find(x => x.id === btn.closest("tr").dataset.ref), op = btn.dataset.salary;
    if (op === "view" || op === "pdf") return showSalary(s, op === "pdf");
    if (op === "edit" || op === "correct") return salaryEditor(get("salaryEditor"), s, op);
    if (!confirm(`${btn.textContent}: ${s.name} · ${s.period} · ${hrMoney(s.net, s.currency)}?`)) return;
    const now = new Date().toISOString();
    if (op === "remove") {
      const list = hrGet(HRK.SLIPS);
      if (!list.some(x => x.id === s.id && x.status === "Draft")) return route();
      hrSave(HRK.SLIPS, list.filter(x => x.id !== s.id));
      amsAudit(staff.name, "Payslip draft removed", s.id);
      return route();
    }
    if (op === "verify") return saveSalary({ ...s, status: "Verified", verifiedAt: now, verifiedBy: staff.name });
    if (op === "return") return saveSalary({ ...s, status: "Draft", verifiedAt: undefined, verifiedBy: undefined });
    if (op === "issue") {
      const bank = hrEmp(s.staffId)?.bank, prev = all.find(x => x.id === s.replaces);
      saveSalary({ ...s, status: prev?.status === "Paid" ? "Paid" : "Issued", issuedAt: now, issuedBy: staff.name,
        paidAt: prev?.paidAt, paidBy: prev?.paidBy, bank: { name: bank?.name || "", account: bank?.account || "" } });
    }
  };
}

async function saveSalary(s) {
  hrUpsert(HRK.SLIPS, s);
  if (window.KIIServer?.enabled) {
    await KIIServer.flush();
    if (KIIServer.rejected().length) {
      alert("The server rejected this change. Reloading the saved records.");
      return location.reload();
    }
    if (document.getElementById("kiiSyncDot")?.dataset.state === "offline")
      return alert("The server has not confirmed this change. Reconnect and reload before continuing.");
  } else amsAudit(staff.name, `Payslip ${s.status}${s.inputs?.override ? " · manual overtime" : ""}`, s.id);
  if (Payslip.issued(s) && amsGetStaff().some(x => x.id === s.staffId))
    amsNotify(s.staffId, `Your payslip for ${hrMonthName(s.period)} is ready`, "admin.html?v=myhr&tab=pay");
  route();
}

function salaryEditor(root, s, mode) {
  const policy = hrSettings().payroll, correcting = mode === "correct";
  const [year, month] = s.period.split("-").map(Number);
  const paymentDate = s.paymentDate || s.paidAt?.slice(0, 10) || hrIso(new Date(year, month, 0));
  const id = mode === "edit" ? s.id : `KII-${s.period}-${Array.from(crypto.getRandomValues(new Uint8Array(9)), n => n.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  const sum = rows => (rows || []).reduce((n, r) => n + Math.round(Number(r.amount) * 100), 0) / 100;
  const deduction = prefix => sum((s.deductions || []).filter(r => r.name.startsWith(prefix)));
  const ss = deduction("Social security"), unpaid = deduction("Unpaid leave"), tax = deduction("Income tax");
  const p = s.inputs || { base: s.base || 0, hours: s.overtimeHours || 0, standard: s.standard || policy.standardHours || policy.workDaysMonth * 8,
    rate: "", multiplier: s.multiplier || policy.overtimeRate, override: "", reason: "", employerRate: policy.ssEmployer,
    allowance: hrR2(sum(s.allowances) + (s.bonus || 0)), ss, tax, unpaid, other: hrR2((s.totalDeductions || 0) - ss - tax - unpaid) };
  const field = (name, label, step = "0.01", min = 0) => `<label>${label}<input type="number" name="${name}" step="${step}" min="${min}"
    value="${escA(String(p[name]))}" ${["standard", "multiplier", "base"].includes(name) ? "required" : ""}></label>`;
  root.innerHTML = `<div class="ams-card salary-panel"><h3>${correcting ? "Correct payslip" : "USD payslip"} · ${escA(hrMonthName(s.period))}</h3>
    <p><b>${escA(s.name)}</b> · ${escA([s.employeeNo || s.staffId, s.department, s.jobTitle, s.employmentStatus].filter(Boolean).join(" · "))}</p>
    <form class="inline-form"><div class="salary-grid">
      <label>Payment date<input type="date" name="paymentDate" required value="${escA(paymentDate)}"></label>
      ${field("base", "Basic monthly salary")}${field("allowance", "Other allowances including bonuses")}</div>
    <h3>Overtime</h3><div class="salary-grid">${field("standard", "Standard monthly hours", "0.01", 0.01)}
      ${field("hours", "Overtime hours")}${field("multiplier", "Multiplier", "0.0001", 0.0001)}
      ${field("rate", "Hourly rate · blank for automatic", "0.0001")}${field("override", "Manual overtime · optional")}
      <label>Override reason<input name="reason" maxlength="200" value="${escA(p.reason)}"></label></div>
    <h3>Deductions</h3><p class="sub2">These are fixed amounts in USD. Review them after changing earnings.</p>
    <div class="salary-grid">${field("ss", "Social security")}${field("tax", "Income tax")}${field("unpaid", "Unpaid leave")}${field("other", "Other deductions")}</div>
    ${correcting || s.replaces ? `<label>Correction reason (original retained) <input name="correction" required maxlength="240" value="${escA(correcting ? "" : s.correctionReason)}"></label>
      <p class="sub2">A replacement does not initiate another transfer. Reconcile any paid difference separately.</p>` : ""}
    <div id="salaryTotals" class="salary-actions" aria-live="polite"></div>
    <div class="salary-actions"><button class="abtn sm">Save draft</button><button type="button" class="abtn ghost sm" id="salaryPreview">Preview</button>
      <button type="button" class="abtn ghost sm" id="salaryGenerate">Generate PDF</button><button type="button" class="abtn ghost sm" id="salaryCancel">Cancel</button></div>
    </form></div>`;
  const form = root.querySelector("form"), totals = root.querySelector("#salaryTotals");
  function recalculate() {
    try {
      const data = new FormData(form), inputs = { employerRate: p.employerRate };
      for (const key of ["base", "standard", "hours", "multiplier", "rate", "override", "reason", "allowance", "ss", "tax", "unpaid", "other"])
        inputs[key] = data.get(key) || (["rate", "override", "reason"].includes(key) ? "" : "0");
      const value = Payslip.calculate(inputs);
      totals.innerHTML = [["Rate", value.hourlyRate], ["Overtime", value.overtime], ["Gross", value.gross], ["Deductions", value.totalDeductions], ["Net payable", value.net]]
        .map(([name, n]) => `<span>${name} <b>${hrMoney(n, "USD")}</b></span>`).join("");
      const correctionReason = data.get("correction")?.trim();
      if (!data.get("paymentDate")) throw Error("Enter a valid payment date.");
      return { id, staffId: s.staffId, employeeNo: s.employeeNo, name: s.name, department: s.department, jobTitle: s.jobTitle,
        employmentStatus: s.employmentStatus, period: s.period, paymentDate: data.get("paymentDate"), status: "Draft",
        replaces: correcting ? s.id : s.replaces, correctionReason, version: mode === "edit" ? s.version : 0,
        createdAt: mode === "edit" ? s.createdAt : new Date().toISOString(), by: staff.name, inputs, ...value };
    } catch (err) { totals.textContent = err.message; }
  }
  const run = fn => {
    if (!form.reportValidity()) return;
    const draft = recalculate();
    if (draft?.replaces && !draft.correctionReason) return alert("Enter a correction reason.");
    if (draft) fn(draft);
  };
  form.oninput = recalculate;
  form.onsubmit = event => { event.preventDefault(); run(saveSalary); };
  root.querySelector("#salaryPreview").onclick = () => run(d => showSalary(d, false, true));
  root.querySelector("#salaryGenerate").onclick = () => run(d => showSalary(d, true, true));
  root.querySelector("#salaryCancel").onclick = () => root.replaceChildren();
  recalculate();
  root.scrollIntoView({ block: "nearest" });
}
