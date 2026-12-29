/* HR privacy & recruitment test against the real server: salaries, leave privacy, approval rights,
   payslips, public vacancies and CV uploads. Run: node tests/hr.test.cjs */
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const PORT = 8097, BASE = `http://localhost:${PORT}`;
process.env.KII_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "kii-hr-test-"));
const { server, db } = require("../server/server.cjs");
const Payslip = require("../js/payslip.js");

let checks = 0;
const check = (ok, msg) => { assert.ok(ok, msg); checks++; };
const sha = s => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const pw = plain => { const salt = crypto.randomBytes(6).toString("hex"); let h = salt + ":" + plain; for (let i = 0; i < 10; i++) h = sha(h + ":" + salt + ":" + plain); return { passHash: "s2:10:" + h, passSalt: salt }; };
const put = (key, v) => db.prepare("INSERT INTO kv (key, value, updated_at, updated_by) VALUES (?, ?, ?, 'test') ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, JSON.stringify(v), new Date().toISOString());
const get = key => JSON.parse(db.prepare("SELECT value FROM kv WHERE key = ?").get(key)?.value || "null");
const HRP = ["manage_hr", "manage_payroll", "manage_recruitment"];
const staff = [
  { id: "st_hr", name: "Hana HR", email: "hr@kii.test", role: "hr_manager", perms: HRP },
  { id: "st_hr_view", name: "HR Officer", email: "hr-view@kii.test", role: "hr_officer", perms: ["manage_hr", "view_financials"] },
  { id: "st_mgr", name: "Mira Manager", email: "mgr@kii.test", role: "technical_manager", perms: ["view_applicants", "manage_relations"] },
  { id: "st_pr", name: "PR lead", email: "pr@kii.test", role: "pr_manager", perms: ["manage_relations", "approve_relations"] },
  { id: "st_emp", name: "Elan Employee", email: "emp@kii.test", role: "evaluator", perms: ["view_applicants"] },
  { id: "st_oth", name: "Omed Other", email: "oth@kii.test", role: "evaluator", perms: ["view_applicants"] },
  { id: "st_fin", name: "Fara Finance", email: "fin@kii.test", role: "finance_manager", perms: ["view_applicants", "view_financials", "manage_financials"] },
  { id: "st_xr", name: "Xavier Relations", email: "xr@kii.test", role: "external_relations_manager", perms: ["view_ext_relations", "manage_ext_relations"] },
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

    const request = (user, data) => user.call("/api/relations", { method: "POST", body: JSON.stringify(data) });
    const list = async user => (await (await request(user, { action: "list" })).json()).rows;
    const brief = { action: "save", service: "Event coverage", title: "Demo day", due: "2030-01-10", priority: "High", brief: "Photograph speakers" };
    const { id } = await (await request(emp, brief)).json();
    check(id && (await list(mgr))[0].requester === "st_emp", "PR receives staff brief");
    check(!(await list(oth)).length && !(await oth.state())("kii_relations"), "unrelated staff cannot see briefs");
    const start = { action: "save", id, version: 1, status: "In progress" };
    check(!(await request(emp, start)).ok, "requester cannot take PR actions");
    check((await request(mgr, start)).ok && (await list(emp))[0].owner === "st_mgr", "PR takes ownership");
    check(!(await request(mgr, { ...start, note: "stale" })).ok, "stale edits rejected");
    check((await request(mgr, { ...start, version: 2, status: "Ready for review", link: "https://example.org/photos" })).ok, "PR delivers work");
    check((await request(emp, { ...start, version: 3, status: "Completed" })).ok, "requester approves");
    check((await request(mgr, { ...brief, owner: "st_mgr" })).ok && (await list(emp)).length === 1, "PR self-assigned work stays separate");

    const lead = await session("pr@kii.test");
    const save = (user, data) => request(user, { workspace: true, action: "save", op: "save", owner: "st_mgr", ...data });
    const workspace = async () => (await (await request(mgr, { workspace: true, action: "list" })).json()).rows;
    const asset = { kind: "asset", title: "Brand kit", link: "https://example.org/logo", category: "Logo", stage: "Cleared", terms: "Web" };
    const assetId = (await (await save(mgr, asset)).json()).id;
    const draft = { kind: "post", title: "Showcase", date: "2030-01-05", time: "09:00", copy: "Join us", language: "English", channel: "Website", asset: assetId };
    const post = (await (await save(mgr, draft)).json()).id;
    check(assetId && post && (await workspace()).length === 2, "PR workspace saves linked assets and copy");
    check(!(await save(mgr, { ...draft, id: post, version: 0 })).ok, "stale publication changes blocked");
    const expired = (await (await save(mgr, { ...asset, expiry: "2020-01-01" })).json()).id;
    check(expired && !(await save(mgr, { ...draft, asset: expired })).ok, "expired asset cannot be attached");
    const own = (await (await save(lead, draft)).json()).id;
    check(own && !(await save(lead, { id: own, version: 1, op: "submit" })).ok, "sole approver needs an independent reviewer for their own copy");
    check((await request(emp, { workspace: true, action: "list" })).status === 403 && !(await emp.state())("kii_communications"), "workspace is PR-only");
    check((await save(mgr, { id: post, version: 1, op: "submit" })).ok, "submit for approval");
    check(!(await save(mgr, { id: post, version: 2, op: "approve" })).ok, "authors cannot approve");
    check((await save(lead, { id: post, version: 2, op: "approve" })).ok, "lead signs off");
    check(!(await save(mgr, { ...draft, id: post, version: 3, copy: "Replacement" })).ok, "approved copy locked");
    check((await save(mgr, { ...asset, id: assetId, version: 1, stage: "Restricted" })).ok, "restrict linked asset");
    check(!(await save(mgr, { id: post, version: 3, op: "publish", live: "https://example.org/showcase" })).ok, "changed rights block publication");
    const person = (await (await save(mgr, { kind: "contact", title: "Editor", outlet: "News", stage: "Do not contact" })).json()).id;
    check(person && !(await save(mgr, { kind: "pitch", title: "News", stage: "Planned", date: draft.date, message: "Hello", contact: person })).ok, "opt-out respected");

    const calendar = async user => (await user.call("/api/team-calendar")).json();
    put("kii_ams_imeets", [
      { date: "2026-03-02", timeStart: "09:30", attendees: ["OTH@kii.test"], title: "Confidential meeting", agenda: ["Sensitive topic"] },
      { date: "2026-03-02", attendees: ["Elan Employee"], title: "Cancelled meeting", status: "Cancelled" }
    ]);
    put("kii_ams_itasks", [{ task: "Private task", assignedTo: "Omed Other", due: "2026-03-03" }]);
    const schedule = await calendar(emp), colleague = await calendar(oth);
    check((await fetch(BASE + "/api/team-calendar")).status === 403, "no anonymous calendar");
    check(schedule.events.some(x => x.kind === "Leave" && x.members.includes("st_oth") && x.end === "2026-03-03"), "approved availability includes the full range");
    check(!/flu|sick|dentist|2026-04-01|IQ002|base|Private task|Confidential meeting|Sensitive topic|Cancelled meeting/.test(JSON.stringify(schedule)), "calendar omits private data and cancelled meetings");
    check(schedule.events.some(x => x.title === "Busy - meeting" && x.time === "09:30" && x.members.includes("st_oth")), "busy time resolves staff email");
    check(colleague.events.some(x => x.title === "Confidential meeting") && colleague.events.some(x => x.pending), "attendee sees title and own pending leave");
    check(!colleague.events.some(x => x.kind === "PR") && (await calendar(mgr)).events.some(x => x.kind === "PR"), "PR work is scoped");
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
    /* payroll lifecycle: Draft -> Verified -> Issued -> Paid, issued slips immutable */
    const slip = get("kii_hr_payslips").find(x => x.id === "ps_new");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Issued" }])).length === 1, "a draft cannot be issued before verification");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Paid" }])).length === 1, "a draft cannot jump to paid");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Verified", verifiedBy: "Hana HR" }])).length === 0, "draft verifies");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Verified", net: 1 }])).length === 1, "a verified slip must return to draft before correction");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Issued", issuedBy: "Hana HR", bank: { account: "IQ1" } }])).length === 0, "verified payslip issues");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Issued", net: 5000 }])).length === 1, "an issued payslip's amounts are locked");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Paid", paidBy: "Hana HR" }])).length === 0, "issued payslip can be marked paid");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Paid", net: 7 }])).length === 1, "a paid payslip is immutable");
    check((await hr.items("kii_hr_payslips", [{ ...slip, status: "Draft" }])).length === 1, "a paid payslip cannot be reopened");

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
    check((await calendar(oth)).events.some(x => x.kind === "Interviews") && !(await calendar(emp)).events.some(x => x.kind === "Interviews"), "interview visible to panel, not unrelated staff");

    /* ---- employee documents ---- */
    const up = (who, id) => who.call("/api/files?id=" + encodeURIComponent(id), { method: "PUT", body: "note", headers: { "Content-Type": "text/plain", "X-File-Name": "note.txt" } });
    check((await up(emp, "hr/emp/st_oth/x.txt")).status === 403, "an employee cannot upload into a colleague's HR folder");
    check((await up(emp, "hr/emp/st_emp/sick.txt")).ok, "an employee can attach their own sick note");
    check((await oth.call("/api/files?id=" + encodeURIComponent("hr/emp/st_emp/sick.txt"))).status === 404, "colleagues cannot open someone's sick note");
    check((await mgr.call("/api/files?id=" + encodeURIComponent("hr/emp/st_emp/sick.txt"))).ok, "the line manager can open their report's sick note");

    /* ---- announcements: item-level, publisher-gated ---- */
    check((await emp.items("kii_ams_announce", [{ id: "an_1", title: "Leak", body: "x" }])).length === 1, "ordinary staff cannot publish announcements");
    check((await mgr.items("kii_ams_announce", [{ id: "an_1", title: "News", body: "Update", date: "2026-01-05", by: "Mira Manager" }])).length === 0, "a manager can publish an announcement");
    check((await mgr.items("kii_ams_announce", [{ id: "an_1", title: "News v2", body: "Update" }])).length === 0, "an authorized role can correct an announcement");
    check((await mgr.items("kii_ams_announce", [], ["an_1"])).length === 0, "an authorized role can delete an announcement");
    check((await mgr.items("kii_ams_announce", [], ["an_1"])).length === 0 || !get("kii_ams_announce").length, "announcement deleted");
    s = await emp.state();
    check(Array.isArray(s("kii_ams_announce")), "all staff can read announcements");

    /* ---- purchase requests: optimistic concurrency on the shared record ---- */
    put("kii_ams_prs", [{ id: "pr_1", no: "PR-001", title: "Laptop", status: "review", ver: 3, requester: { id: "st_emp" } }]);
    const pr1 = get("kii_ams_prs")[0];
    check((await emp.items("kii_ams_prs", [{ ...pr1, title: "Laptop bag", baseVer: 2, ver: 4 }])).length === 1, "a stale PR edit is rejected");
    check((await emp.items("kii_ams_prs", [{ ...pr1, title: "Laptop bag", baseVer: 3, ver: 4 }])).length === 0, "the requester's fresh edit saves");
    check(get("kii_ams_prs")[0].ver === 4 && get("kii_ams_prs")[0].title === "Laptop bag", "the fresh PR edit landed");

    /* ---- internal tasks: every assignee can update, not just the first ---- */
    put("kii_ams_itasks", [{ id: "it_shared", task: "Shared", assignedTo: "Omed Other", assignees: ["Omed Other", "Elan Employee"], byId: "st_oth", status: "Open", ver: 1 }]);
    check((await emp.items("kii_ams_itasks", [{ id: "it_shared", task: "Shared", assignedTo: "Omed Other", assignees: ["Omed Other", "Elan Employee"], status: "In Progress", baseVer: 1, ver: 2 }])).length === 0,
      "a secondary assignee can update a shared task");
    check(get("kii_ams_itasks").find(t => t.id === "it_shared").status === "In Progress", "the shared task update landed");
    check((await oth.items("kii_ams_itasks", [{ ...get("kii_ams_itasks").find(t => t.id === "it_shared"), assignedTo: "Elan Employee", baseVer: 2, ver: 3 }])).length === 1,
      "a member cannot reassign ownership without manage_tasks");

    /* ---- finance: payslip projection, pay-only writes, budgets, expenses ---- */
    const fin = await session("fin@kii.test");
    put("kii_hr_payslips", get("kii_hr_payslips").concat([
      { id: "ps_fin_1", staffId: "st_oth", name: "Omed Other", period: "2026-04", net: 1900, gross: 2200, totalDeductions: 300, currency: "USD", status: "Issued" }]));
    s = await fin.state();
    const finSlips = s("kii_hr_payslips");
    check(finSlips.length === get("kii_hr_payslips").filter(Payslip.issued).length && finSlips.every(x => x.net !== undefined && x.gross === undefined && x.totalDeductions === undefined),
      "finance sees only a payment projection for released slips");
    check((await fin.items("kii_hr_payslips", [{ id: "ps_x", staffId: "st_oth", period: "2026-05", net: 1, status: "Draft" }])).length === 1,
      "finance cannot create payslips");
    check((await fin.items("kii_hr_payslips", [{ ...get("kii_hr_payslips").find(x => x.id === "ps_fin_1"), status: "Paid", net: 1, paidBy: "Fara Finance" }])).length === 0,
      "finance can mark an issued payslip paid");
    check(get("kii_hr_payslips").find(x => x.id === "ps_fin_1").net === 1900 && get("kii_hr_payslips").find(x => x.id === "ps_fin_1").paidBy === "Fara Finance",
      "the pay-only write cannot change slip amounts");
    put("kii_hr_payslips", get("kii_hr_payslips").concat([
      { id: "ps_fin_2", staffId: "st_oth", name: "Omed Other", period: "2026-05", net: 1900, currency: "USD", status: "Verified" }]));
    check((await fin.items("kii_hr_payslips", [{ ...get("kii_hr_payslips").find(x => x.id === "ps_fin_2"), status: "Issued" }])).length === 1,
      "finance cannot issue a payslip (payroll's step only)");
    const key = "kii_hr_payslips";
    const inputs = { base: "1800", hours: "10", standard: "208", multiplier: "1.5", rate: "", override: "",
      allowance: "0", ss: "0", tax: "0", unpaid: "0", other: "0", employerRate: "12" };
    const usdDraft = { id: "ps_test", period: "2027-01", staffId: "st_emp", status: "Draft", inputs, version: 1, paymentDate: "2027-01-31" };
    const record = (id = usdDraft.id) => get(key).find(x => x.id === id);
    const open = (who, id = usdDraft.id) => who.call("/api/payslip", { method: "POST", body: JSON.stringify({ id, download: true }) });
    check(!(await hr.items(key, [usdDraft])).length, "USD draft saves");
    const calc = record();
    const officer = await session("hr-view@kii.test");
    check(!(await officer.state())(key).length && (await officer.items(key, [{ ...usdDraft, id: "other", period: "2027-02" }])).length === 1,
      "general HR and financial viewing permissions do not grant payroll access");
    check((await hr.items(key, [usdDraft])).length === 1, "stale draft save rejected");
    check(calc.overtime === 129.81 && calc.gross === 1929.81 && calc.totalDeductions === 0 && calc.net === 1929.81, "exact USD example stored");
    check(Payslip.calculate({ ...inputs, rate: "0.01", hours: "1" }).overtime === 0.02, "half-cent overtime rounds up");
    check(Payslip.calculate({ ...inputs, override: "40", reason: "Agreed amount", ss: "10", tax: "2.50", other: "1", unpaid: "5" }).net === 1821.5, "override and deductions");
    check((await hr.items(key, [{ ...usdDraft, version: 2, inputs: { ...inputs, override: "40" } }])).length === 1, "manual overtime requires a reason");
    check((await hr.items(key, [{ ...usdDraft, id: "duplicate" }])).length === 1, "employee-period uniqueness");
    check(!(await open(emp)).ok && !(await open(oth)).ok, "draft is private");
    check(!(await hr.items(key, [{ ...calc, status: "Verified", version: 2 }])).length, "verify individual statement");
    check(!(await hr.items(key, [{ ...record(), status: "Issued", version: 3, net: 1 }])).length && record().net === 1929.81, "issue preserves verified amount");
    const doc = await (await open(emp)).json();
    check(!(await officer.state())(key).length && !(await open(officer)).ok, "general HR cannot open a released statement");
    check((await fetch(BASE + "/api/payslip", { method: "POST", headers: { "X-KII": "1" }, body: JSON.stringify({ id: usdDraft.id }) })).status === 403, "no anonymous payslip access");
    check(doc.slip.net === record().net && doc.ytd[2] === 1929.81 && !(await open(oth)).ok && !(await open(fin)).ok, "document source restricted and matches issued totals");
    check((await hr.items(key, [], [usdDraft.id])).length === 1, "issued records cannot be deleted");
    check(!(await hr.items(key, [{ ...record(), status: "Paid", net: 1 }])).length && record().net === 1929.81 && (await open(emp)).ok, "payment preserves values and access");
    const revision = { ...usdDraft, id: "rev1", replaces: usdDraft.id, correctionReason: "Allowance adjustment", inputs: { ...inputs, allowance: "10" } };
    for (const [version, status] of [[1, "Draft"], [2, "Verified"], [3, "Paid"]])
      check(!(await hr.items(key, [{ ...revision, version, status }])).length, "revision " + status);
    check(record().net === 1929.81 && record("rev1").net === 1939.81 && !Payslip.current(get(key)).some(r => r.id === usdDraft.id), "original is retained without double counting");
    check(get("kii_ams_audit").some(e => e.action === "Payslip download" && e.detail === usdDraft.id), "document access audited");
    check(((await oth.state())("kii_ams_budgets") || []).length === 0 && ((await oth.state())("kii_ams_expenses") || []).length === 0,
      "ordinary staff see no budgets and only their own expenses");
    check((await oth.items("kii_ams_budgets", [{ id: "bud_x", name: "x", category: "Other", amount: 100, currency: "USD" }])).length === 1,
      "non-finance staff cannot create budgets");
    check((await fin.items("kii_ams_budgets", [{ id: "bud_1", name: "Ops", category: "Office & Facilities", period: "2026", amount: 5000, currency: "USD", ver: 1 }])).length === 0,
      "finance can create a budget");
    check((await fin.items("kii_ams_budgets", [{ ...get("kii_ams_budgets")[0], amount: 6000, baseVer: 0, ver: 2 }])).length === 1,
      "a stale budget edit is rejected");
    check((await fin.items("kii_ams_budgets", [{ ...get("kii_ams_budgets")[0], amount: 6000, baseVer: 1, ver: 2 }])).length === 0,
      "a fresh budget edit saves");
    check((await oth.items("kii_ams_expenses", [{ id: "exp_evil", title: "Forged", amount: 9, currency: "USD", status: "Approved", requestedById: "st_oth" }])).length === 1,
      "staff cannot raise a pre-approved expense claim");
    check((await emp.items("kii_ams_expenses", [{ id: "exp_0", title: "Forged owner", amount: 9, currency: "USD", status: "Requested", requestedById: "st_fin" }])).length === 1,
      "a claim filed under someone else's name is rejected");
    check((await emp.items("kii_ams_expenses", [{ id: "exp_1", no: "EXP-1", title: "Taxi", category: "Travel & Transport", amount: 12, currency: "USD", status: "Requested", requestedById: "st_emp" }])).length === 0,
      "any staff member can file their own expense claim");
    check((await emp.items("kii_ams_expenses", [{ ...get("kii_ams_expenses").find(x => x.id === "exp_1"), status: "Approved" }])).length === 1,
      "the requester cannot approve their own claim");
    check((await fin.items("kii_ams_expenses", [{ ...get("kii_ams_expenses").find(x => x.id === "exp_1"), status: "Approved" }])).length === 0,
      "finance approves the claim");
    check((await emp.items("kii_ams_expenses", [{ ...get("kii_ams_expenses").find(x => x.id === "exp_1"), title: "Taxi x2" }])).length === 1,
      "the requester cannot edit an approved claim");
    check((await fin.items("kii_ams_expenses", [{ ...get("kii_ams_expenses").find(x => x.id === "exp_1"), status: "Paid", paidBy: "Fara Finance" }])).length === 0,
      "finance pays the claim");
    check((await fin.items("kii_ams_expenses", [{ ...get("kii_ams_expenses").find(x => x.id === "exp_1"), amount: 1 }])).length === 1,
      "a paid expense is immutable");
    check((await emp.items("kii_ams_expenses", [], ["exp_1"])).length === 1,
      "the requester cannot delete a paid claim");
    s = await emp.state();
    check(s("kii_ams_expenses").length === 1 && s("kii_ams_expenses")[0].id === "exp_1",
      "staff see their own expense claims");

    /* ---- external relations: gated directory, manager-only writes ---- */
    check(((await emp.state())("kii_ams_partners") || []).length === 0,
      "staff without view_ext_relations see no partners");
    check((await emp.items("kii_ams_partners", [{ id: "xp_1", name: "Donor Org", type: "Donor" }])).length === 1,
      "staff without manage_ext_relations cannot add partners");
    check((await fin.items("kii_ams_partners", [{ id: "xp_1", name: "Donor Org", type: "Donor", status: "Active", ver: 1 }])).length === 1,
      "view-only finance perms cannot write partners either");
    const xr = await session("xr@kii.test");
    check((await xr.items("kii_ams_partners", [{ id: "xp_1", name: "Donor Org", type: "Donor", status: "Active", ver: 1 }])).length === 0,
      "the external-relations manager adds a partner");
    check((await xr.items("kii_ams_partners", [{ ...get("kii_ams_partners")[0], contact: "New Person", baseVer: 0, ver: 2 }])).length === 1,
      "a stale partner edit is rejected");
    check((await xr.items("kii_ams_agreements", [{ id: "xa_1", partnerId: "xp_1", title: "MoU", type: "MoU", status: "Active", expiry: "2027-01-01" }])).length === 0
      && (await xr.items("kii_ams_engagements", [{ id: "xe_1", partnerId: "xp_1", type: "Meeting", date: "2026-12-20", summary: "Kickoff" }])).length === 0,
      "agreements and engagements save for the manager");
    check((await fin.items("kii_ams_partners", [], ["xp_1"])).length === 1 && (await xr.items("kii_ams_partners", [], ["xp_1"])).length === 0,
      "only the external-relations manager can remove a partner");

    /* ---- applicants never see HR data ---- */
    const sign = await fetch(BASE + "/api/signup", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" },
      body: JSON.stringify({ password: "Secret123", invite: "KII-2026", user: { firstName: "A", secondName: "B", thirdName: "C", email: "app@x.test", privacyConsentAt: "x" } }) });
    const appCookie = sign.headers.getSetCookie().map(c => c.split(";")[0]).join("; ");
    const appState = (await (await fetch(BASE + "/api/state", { headers: { Cookie: appCookie } })).json()).data;
    check(!Object.keys(appState).some(k => k.startsWith("kii_hr_")), "applicants receive no HR data");

    console.log(`PASS: ${checks} HR + finance checks (salary privacy, leave privacy and approvals, payslips, vacancies, CV uploads, panels, budgets, expenses, payments).`);
  } catch (e) { console.error("FAIL:", e.message); process.exitCode = 1; }
  finally { server.close(); }
})();
