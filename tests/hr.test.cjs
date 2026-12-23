/* HR privacy & recruitment test against the real server: salaries, leave privacy, approval rights,
   payslips, public vacancies and CV uploads. Run: node tests/hr.test.cjs */
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const PORT = 8097, BASE = `http://localhost:${PORT}`;
process.env.KII_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "kii-hr-test-"));
const { server, db } = require("../server/server.cjs");

let checks = 0;
const check = (ok, msg) => { assert.ok(ok, msg); checks++; };
const sha = s => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const pw = plain => { const salt = crypto.randomBytes(6).toString("hex"); let h = salt + ":" + plain; for (let i = 0; i < 10; i++) h = sha(h + ":" + salt + ":" + plain); return { passHash: "s2:10:" + h, passSalt: salt }; };
const put = (key, v) => db.prepare("INSERT INTO kv (key, value, updated_at, updated_by) VALUES (?, ?, ?, 'test') ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, JSON.stringify(v), new Date().toISOString());
const get = key => JSON.parse(db.prepare("SELECT value FROM kv WHERE key = ?").get(key)?.value || "null");
const HRP = ["manage_hr", "manage_payroll", "manage_recruitment"];
const staff = [
  { id: "st_hr", name: "Hana HR", email: "hr@kii.test", role: "hr_manager", perms: HRP },
  { id: "st_mgr", name: "Mira Manager", email: "mgr@kii.test", role: "technical_manager", perms: ["view_applicants"] },
  { id: "st_emp", name: "Elan Employee", email: "emp@kii.test", role: "evaluator", perms: ["view_applicants"] },
  { id: "st_oth", name: "Omed Other", email: "oth@kii.test", role: "evaluator", perms: ["view_applicants"] },
].map(s => ({ ...s, ...pw("Pass1234"), active: true, title: s.name }));

async function session(email) {
  const r = await fetch(BASE + "/api/staff-login", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify({ email, password: "Pass1234" }) });
  assert.ok(r.ok, "login " + email);
  const cookie = r.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
  const call = (p, opts = {}) => fetch(BASE + p, { ...opts, headers: { "X-KII": "1", "Content-Type": "application/json", Cookie: cookie, ...(opts.headers || {}) } });
  return {
    call,
    state: async () => { const d = (await (await call("/api/state")).json()).data; return k => JSON.parse(d[k] || "null"); },
    items: async (key, upsert, remove = []) => (await (await call("/api/state", { method: "POST", body: JSON.stringify({ ops: [{ key, op: "items", upsert, remove }] }) })).json()).rejected || [],
  };
}
const pdf = "%PDF-1.4\n% test CV\n", b64 = s => Buffer.from(s).toString("base64");

(async () => {
  await new Promise(r => server.listen(PORT, "127.0.0.1", r));
  try {
    put("kii_staff", staff);
    put("kii_hr_people", [
      { id: "st_emp", name: "Elan Employee", managerId: "st_mgr", department: "Technical", pay: { base: 1000, currency: "USD" }, bank: { account: "IQ001122" }, personal: { nid: "X1" } },
      { id: "st_oth", name: "Omed Other", department: "Finance", pay: { base: 2000, currency: "USD" } }]);
    put("kii_hr_leave", [
      { id: "lv_oth_sick", staffId: "st_oth", name: "Omed Other", type: "sick", from: "2026-03-02", to: "2026-03-03", days: 2, status: "Approved", reason: "flu" },
      { id: "lv_oth_pend", staffId: "st_oth", name: "Omed Other", type: "annual", from: "2026-04-01", to: "2026-04-02", days: 2, status: "Pending" },
      { id: "lv_emp_sick", staffId: "st_emp", name: "Elan Employee", type: "sick", from: "2026-02-02", to: "2026-02-02", days: 1, status: "Approved", reason: "dentist" }]);
    put("kii_hr_payslips", [
      { id: "ps_emp_1", staffId: "st_emp", period: "2026-01", net: 950, status: "Issued" }, { id: "ps_emp_2", staffId: "st_emp", period: "2026-02", net: 950, status: "Draft" },
      { id: "ps_oth_1", staffId: "st_oth", period: "2026-01", net: 1900, status: "Issued" }]);
    put("kii_hr_jobs", [
      { id: "job_open", title: "Program Officer", status: "Open", hiringManagerId: "st_mgr", salaryMin: 900, salaryMax: 1200, showSalary: false, internalNote: "budget code 7" },
      { id: "job_draft", title: "Secret Role", status: "Draft" },
      { id: "job_old", title: "Expired Role", status: "Open", closing: "2020-01-01" }]);

    const hr = await session("hr@kii.test"), mgr = await session("mgr@kii.test"), emp = await session("emp@kii.test"), oth = await session("oth@kii.test");

    /* ---- salary & personal data privacy ---- */
    let s = await emp.state();
    const empPeople = s("kii_hr_people");
    check(empPeople.find(p => p.id === "st_emp").pay.base === 1000, "employee sees their own salary");
    check(!("pay" in empPeople.find(p => p.id === "st_oth")) && !("personal" in empPeople.find(p => p.id === "st_oth")), "employee never sees a colleague's salary or personal data");
    check(empPeople.find(p => p.id === "st_oth").department === "Finance", "colleague directory card is visible");
    s = await mgr.state();
    const mgrEmp = s("kii_hr_people").find(p => p.id === "st_emp");
    check(mgrEmp.managerId === "st_mgr" && !("pay" in mgrEmp) && !("bank" in mgrEmp) && !("personal" in mgrEmp), "a line manager does not see a report's pay, bank or personal data");
    s = await hr.state();
    check(s("kii_hr_people").find(p => p.id === "st_oth").pay.base === 2000, "HR sees salaries");

    /* ---- leave privacy ---- */
    s = await emp.state();
    let lv = s("kii_hr_leave");
    check(!lv.some(r => r.id === "lv_oth_pend"), "colleagues' pending requests are hidden");
    const othSick = lv.find(r => r.id === "lv_oth_sick");
    check(othSick && othSick.type === "private" && !("reason" in othSick), "a colleague's approved leave shows as 'on leave' without type or reason (sick leave stays private)");
    s = await mgr.state();
    check(s("kii_hr_leave").find(r => r.id === "lv_emp_sick")?.type === "sick", "the line manager sees the real leave type of their report");

    /* ---- leave approval rights ---- */
    const req = { id: "lv_new", staffId: "st_emp", name: "Elan Employee", type: "annual", from: "2026-05-03", to: "2026-05-05", days: 3, status: "Pending" };
    check((await emp.items("kii_hr_leave", [{ ...req, id: "lv_self_ok", status: "Approved" }])).length === 1, "an employee cannot create a pre-approved request");
    check((await emp.items("kii_hr_leave", [{ ...req, staffId: "st_oth", id: "lv_for_other" }])).length === 1, "an employee cannot request leave for someone else");
    check((await emp.items("kii_hr_leave", [req])).length === 0, "an employee can request their own leave");
    check((await emp.items("kii_hr_leave", [{ ...req, status: "Approved" }])).length === 1, "an employee cannot approve their own request");
    check((await oth.items("kii_hr_leave", [{ ...req, status: "Approved" }])).length === 1, "a colleague who is not the manager cannot approve");
    check((await mgr.items("kii_hr_leave", [{ ...req, status: "Approved", decidedBy: "Mira Manager", days: 99 }])).length === 0, "the line manager can approve");
    const stored = get("kii_hr_leave").find(r => r.id === "lv_new");
    check(stored.status === "Approved" && stored.days === 3, "approval stores the decision but cannot alter the requested days");
    check((await emp.items("kii_hr_leave", [{ ...stored, status: "Cancelled" }])).length === 0 && get("kii_hr_leave").find(r => r.id === "lv_new").status === "Cancelled", "an employee can cancel their own leave");
    check((await mgr.items("kii_hr_leave", [], ["lv_emp_sick"])).length === 1, "only HR can delete leave records");

    /* ---- self-service writes cannot touch pay ---- */
    s = await emp.state();
    const mine = s("kii_hr_people").find(p => p.id === "st_emp");
    check((await emp.items("kii_hr_people", [{ ...mine, pay: { base: 99999, currency: "USD" }, goals: [{ title: "Ship v2", progress: 40 }] }])).length === 0, "employee profile write accepted for own goals");
    const after = get("kii_hr_people").find(p => p.id === "st_emp");
    check(after.pay.base === 1000 && after.goals[0].progress === 40, "an employee cannot raise their own salary, but can update goal progress");
    check((await emp.items("kii_hr_people", [{ id: "st_oth", name: "Omed Other", goals: [] }])).length === 1, "an employee cannot edit a colleague's profile");

    /* ---- payslips ---- */
    s = await emp.state();
    const slips = s("kii_hr_payslips");
    check(slips.length === 1 && slips[0].id === "ps_emp_1", "an employee sees only their own issued payslips (no drafts, no colleagues)");
    check((await emp.items("kii_hr_payslips", [{ id: "ps_emp_1", staffId: "st_emp", net: 5000, status: "Issued" }])).length === 1, "an employee cannot edit a payslip");
    check((await hr.items("kii_hr_payslips", [{ id: "ps_new", staffId: "st_oth", period: "2026-03", net: 1900, status: "Draft" }])).length === 0, "payroll staff can create payslips");

    /* ---- public vacancies ---- */
    const pub = (await (await fetch(BASE + "/api/jobs")).json()).jobs;
    check(pub.length === 1 && pub[0].id === "job_open", "only open, unexpired vacancies are public");
    check(!("hiringManagerId" in pub[0]) && !("internalNote" in pub[0]) && !("salaryMin" in pub[0]), "public vacancies hide internal fields and an unpublished salary");
    s = await emp.state();
    check(s("kii_hr_jobs").every(j => j.status === "Open") && !s("kii_hr_jobs").some(j => j.id === "job_draft"), "staff without recruiting rights do not see draft vacancies");

    /* ---- applying ---- */
    const apply = body => fetch(BASE + "/api/apply", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const base = { jobId: "job_open", name: "Sara Candidate", email: "Sara@cand.test", phone: "0750", consent: true };
    check((await apply({ ...base, files: [] })).status === 400, "a CV is required");
    check((await apply({ ...base, files: [{ kind: "cv", name: "cv.pdf", data: b64("MZ fake executable") }] })).status === 400, "a file that is not really a document is refused");
    check((await apply({ ...base, consent: false, files: [{ kind: "cv", name: "cv.pdf", data: b64(pdf) }] })).status === 400, "privacy consent is required");
    check((await apply({ ...base, jobId: "job_draft", files: [{ kind: "cv", name: "cv.pdf", data: b64(pdf) }] })).status === 400, "draft vacancies refuse applications");
    check((await apply({ ...base, jobId: "job_old", files: [{ kind: "cv", name: "cv.pdf", data: b64(pdf) }] })).status === 400, "expired vacancies refuse applications");
    const ok = await apply({ ...base, coverLetter: "Hello", files: [{ kind: "cv", name: "my cv.pdf", type: "application/pdf", data: b64(pdf) }, { kind: "cover", name: "cover.docx", data: b64("PK\u0003\u0004docx") }] });
    const okJson = await ok.json();
    check(ok.ok && /^KII-\d{4}-/.test(okJson.ref), "a valid application returns a reference number");
    check((await apply({ ...base, email: "sara@CAND.test", files: [{ kind: "cv", name: "cv.pdf", data: b64(pdf) }] })).status === 409, "duplicate applications are refused");
    const before = get("kii_hr_candidates").length;
    check((await apply({ ...base, email: "bot@spam.test", website: "http://spam", files: [] })).ok && get("kii_hr_candidates").length === before, "the honeypot silently drops bots");
    const cand = get("kii_hr_candidates")[0];
    check(cand.email === "sara@cand.test" && cand.stage === "Applied" && cand.files.length === 2, "the candidate is stored with both files");
    check(get("kii_ams_notifs").some(n => n.staffId === "st_hr" && n.link.includes(cand.id)) && get("kii_ams_notifs").some(n => n.staffId === "st_mgr"), "recruiters and the hiring manager are notified");

    /* ---- candidate & CV privacy ---- */
    s = await emp.state();
    check(!(s("kii_hr_candidates") || []).length, "ordinary staff cannot see candidates");
    s = await mgr.state();
    check(s("kii_hr_candidates").some(c => c.id === cand.id), "the hiring manager sees candidates for their vacancy");
    const cv = cand.files.find(f => f.kind === "cv").fileId;
    check((await emp.call("/api/files?id=" + encodeURIComponent(cv))).status === 404, "ordinary staff cannot download a CV");
    check((await fetch(BASE + "/api/files?id=" + encodeURIComponent(cv))).status === 404, "anonymous visitors cannot download a CV");
    const dl = await mgr.call("/api/files?id=" + encodeURIComponent(cv));
    check(dl.ok && (await dl.text()).startsWith("%PDF"), "the hiring manager can open the CV");
    /* an interviewer added to the panel can read the candidate and add only their own scorecard */
    const c2 = { ...get("kii_hr_candidates")[0], interviews: [{ id: "iv1", date: "2026-06-01", panel: ["st_oth"] }] };
    check((await hr.items("kii_hr_candidates", [c2])).length === 0, "HR schedules an interview");
    s = await oth.state();
    check(s("kii_hr_candidates").some(c => c.id === cand.id), "an interview panel member can see the candidate");
    check((await oth.items("kii_hr_candidates", [{ ...c2, stage: "Hired", scorecards: [{ byId: "st_oth", avg: 4 }, { byId: "st_hr", avg: 1 }] }])).length === 0, "panel scorecard accepted");
    const c3 = get("kii_hr_candidates")[0];
    check(c3.stage === "Applied" && c3.scorecards.length === 1 && c3.scorecards[0].byId === "st_oth", "a panel member can add only their own scorecard — not move the stage or write for others");

    /* ---- employee documents ---- */
    const up = (who, id) => who.call("/api/files?id=" + encodeURIComponent(id), { method: "PUT", body: "note", headers: { "Content-Type": "text/plain", "X-File-Name": "note.txt" } });
    check((await up(emp, "hr/emp/st_oth/x.txt")).status === 403, "an employee cannot upload into a colleague's HR folder");
    check((await up(emp, "hr/emp/st_emp/sick.txt")).ok, "an employee can attach their own sick note");
    check((await oth.call("/api/files?id=" + encodeURIComponent("hr/emp/st_emp/sick.txt"))).status === 404, "colleagues cannot open someone's sick note");
    check((await mgr.call("/api/files?id=" + encodeURIComponent("hr/emp/st_emp/sick.txt"))).ok, "the line manager can open their report's sick note");

    /* ---- applicants never see HR data ---- */
    const sign = await fetch(BASE + "/api/signup", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" },
      body: JSON.stringify({ password: "Secret123", invite: "KII-2026", user: { firstName: "A", secondName: "B", thirdName: "C", email: "app@x.test", privacyConsentAt: "x" } }) });
    const appCookie = sign.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
    const appState = (await (await fetch(BASE + "/api/state", { headers: { Cookie: appCookie } })).json()).data;
    check(!Object.keys(appState).some(k => k.startsWith("kii_hr_")), "applicants receive no HR data");

    console.log(`PASS: ${checks} HR checks (salary privacy, leave privacy and approvals, payslips, public vacancies, CV upload validation and access, interview panels).`);
  } catch (e) { console.error("FAIL:", e.message); process.exitCode = 1; }
  finally { server.close(); }
})();
