/* Multi-user test of the local server: real HTTP, real database, three separate browsers
   (two applicants and one staff member). Run: node tests/server.test.cjs */
const assert = require("assert"), fs = require("fs"), os = require("os"), path = require("path");
const PORT = 8099, BASE = `http://localhost:${PORT}`;
process.env.KII_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "kii-server-test-"));
const { server, db } = require("../server/server.cjs");
const { chromium } = require("playwright");
const { application } = require("./application.test.cjs");

let checks = 0;
const check = (ok, msg) => { assert.ok(ok, msg); checks++; };
const api = (p, opts = {}) => fetch(BASE + p, { ...opts, headers: { "X-KII": "1", "Content-Type": "application/json", ...(opts.headers || {}) } });

(async () => {
  await new Promise(r => server.listen(PORT, "127.0.0.1", r));
  const browser = await chromium.launch({ channel: process.env.KII_BROWSER_CHANNEL || "chrome", headless: true });
  const errors = [];
  const ctxA = await browser.newContext(), ctxB = await browser.newContext(), ctxS = await browser.newContext();
  const pageOf = async ctx => { const p = await ctx.newPage(); p.on("pageerror", e => errors.push(e.message)); p.on("dialog", d => d.accept()); return p; };
  try {
    /* ---- anonymous visitors see nothing private; static secrets are not served ---- */
    let st = await (await fetch(BASE + "/api/state")).json();
    check(st.enabled && !st.data.kii_staff && !st.data.kii_users, "anonymous state hides staff and users");
    check((await fetch(BASE + "/api/state", { method: "POST", body: "{}" })).status === 403, "writes without the request header are refused");
    for (const p of ["/data/kii.db", "/server/server.cjs", "/package.json", "/.git/config", "/tests/server.test.cjs"])
      check((await fetch(BASE + p)).status === 404, "not served: " + p);

    /* ---- applicant A signs up through the real form ---- */
    const A = await pageOf(ctxA);
    await A.goto(BASE + "/signup.html");
    await A.fill("#firstName", "Aram"); await A.fill("#secondName", "Karim"); await A.fill("#thirdName", "Ali");
    await A.fill("#passport", "A1234567");
    await A.fill("#dob", "12-04-1995"); await A.locator("#dob").blur();
    await A.waitForFunction(() => document.querySelector("#country").value === "Iraq");
    await A.selectOption("#province", "Erbil");
    await A.fill("#phone", "7501112233"); await A.fill("#emailLocal", "aram.test");
    await A.fill("#password", "Secret123"); await A.fill("#password2", "Secret123"); await A.check("#privacyConsent"); await A.fill("#invite", "KII-2026");
    await Promise.all([A.waitForURL(/dashboard\.html/), A.click("#signupForm button[type=submit]")]);
    check(await A.evaluate(() => localStorage.getItem("kii_session")) === "aram.test@gmail.com", "applicant A signed in by the server");
    const emailA = "aram.test@gmail.com";

    /* applicant A saves an application with an upload */
    const app = application("idea1"); app.data.personal.email = emailA;
    await A.evaluate(async ({ app, emailA }) => {
      const fid = emailA + "/idea1/merged/cv";
      await KII.saveFile(fid, new File(["hello from A"], "cv.pdf", { type: "application/pdf" }));
      app.data.personal.files = { cv: [{ name: "cv.pdf", type: "application/pdf", size: 12, fileId: fid }] };
      app.submitted = true; app.submittedAt = new Date().toISOString(); // staff only see submitted applications
      KII.saveApplication(emailA, app); KII.selectApplication(emailA, "idea1");
    }, { app, emailA });
    const codeA = await A.evaluate(() => KII.nextApplicantCode("Education"));

    /* ---- applicant B (separate browser) ---- */
    const B = await pageOf(ctxB);
    const signupB = await ctxB.request.post(BASE + "/api/signup", { headers: { "X-KII": "1" }, data: { password: "Secret456", invite: "KII-2026",
      user: { firstName: "Bana", secondName: "Omar", thirdName: "Aziz", email: "bana@test.org", privacyConsentAt: new Date().toISOString() } } });
    check(signupB.ok(), "applicant B signed up via API");
    check((await ctxB.request.post(BASE + "/api/signup", { headers: { "X-KII": "1" }, data: { password: "Secret456", invite: "KII-2026",
      user: { firstName: "X", secondName: "Y", thirdName: "Z", email: "BANA@test.org", privacyConsentAt: "x" } } })).status() === 409, "duplicate email refused");
    check((await ctxB.request.post(BASE + "/api/signup", { headers: { "X-KII": "1" }, data: { password: "Secret456", invite: "wrong",
      user: { firstName: "N", secondName: "O", thirdName: "P", email: "nocode@test.org", privacyConsentAt: "x" } } })).status() === 403, "signup without the invite code refused");
    await B.goto(BASE + "/dashboard.html");
    const viewB = await B.evaluate(() => Object.keys(localStorage));
    check(!viewB.some(k => k.includes("aram.test")), "B cannot see A's application");
    check(await B.evaluate(() => KII.getUsers().length) === 1, "B sees only their own account");
    check(await B.evaluate(() => KII.getUsers().every(u => !u.passHash)), "password hashes never reach the browser");
    const codeB = await B.evaluate(() => KII.nextApplicantCode("Education"));
    check(codeA === "EDU001" && codeB === "EDU002", `application codes unique across applicants (${codeA}, ${codeB})`);
    check((await B.evaluate(() => fetch("/api/files?id=" + encodeURIComponent("aram.test@gmail.com/idea1/merged/cv")).then(r => r.status))) === 404, "B cannot download A's file");
    const rej = await B.evaluate(() => fetch("/api/state", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify({ ops: [
      { key: "kii_app_aram.test@gmail.com::idea1", op: "set", value: "{}" },
      { key: "kii_ams_settings", op: "set", value: "{\"deadline\":\"2000-01-01\"}" },
      { key: "kii_form_custom", op: "set", value: "{\"custom\":[]}" },
      { key: "kii_ams_clean_v1", op: "set", value: "" },
      { key: "kii_form_schema", op: "set", value: "garbage" },
      { key: "kii_ams_messages", op: "items", upsert: [{ id: "m_fake", text: "forged message" }] },
      { key: "kii_ams_notifs", op: "items", upsert: [{ id: "n_fake", staffId: "st_nobody", text: "forged alert" }] },
      { key: "kii_staff", op: "items", upsert: [{ id: "st_evil", email: "evil@x.org", role: "master_admin", active: true, perms: ["manage_staff"] }] }] }) }).then(r => r.json()));
    check(rej.rejected.length === 8, "B's attempts to change A's data, settings, form, flags, logs or staff are rejected");
    check((await B.evaluate(() => fetch("/api/state", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify({ ops: [
      { key: "kii_form_schema", op: "set", value: "[{\"id\":\"s1\",\"title\":\"T\",\"fields\":[]}]" }] }) }).then(r => r.json()))).rejected.length === 0,
      "well-formed form schema writes still accepted");
    check((await B.evaluate(() => fetch("/api/state", { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify({ ops: [
      { key: "kii_ams_notifs", op: "items", upsert: [{ id: "n_real", staffId: amsGetStaff()[0].id, text: "legit", date: "x" }] }] }) }).then(r => r.json()))).rejected.length === 0,
      "applicant notifications to a real staff member are accepted");

    /* ---- staff signs in through the real staff page ---- */
    const S = await pageOf(ctxS);
    await S.goto(BASE + "/admin-login.html");
    await S.fill("#staffEmail", "admin@kii.org"); await S.fill("#staffPassword", "admin123");
    await Promise.all([S.waitForURL(/admin\.html/), S.click("#staffLoginForm button[type=submit]")]);
    await S.waitForSelector("#amsNav a");
    /* the admin must replace the temporary password before anything else writes */
    await S.waitForSelector("#pwForm [name=pw]");
    await S.fill("#pwForm [name=pw]", "StaffTest2468");
    await S.fill("#pwForm [name=pw2]", "StaffTest2468");
    await S.locator("#pwForm").evaluate(f => f.requestSubmit());
    check(!await S.evaluate(() => amsCurrentStaff().mustChangePassword), "temporary password replaced: " + errors.join("; "));
    check(await S.evaluate(() => amsGetApplicants().some(a => a.applicantEmail === "aram.test@gmail.com")), "staff AMS sees A's application from another browser");
    check(await S.evaluate(() => KII.getFile("aram.test@gmail.com/idea1/merged/cv").then(f => f && f.text())) === "hello from A", "staff opens A's uploaded file");

    /* staff changes the form; applicants see it on their next page load */
    await S.evaluate(() => KII.saveFormCustom({ custom: [{ key: "cq_test", section: "innovation", label: "Expected launch year?", type: "text", required: false }], hidden: [], overrides: {} }));
    await B.reload();
    check(await B.evaluate(() => KII.formCustom().custom[0]?.label) === "Expected launch year?", "Form Builder change reaches applicants on other devices");

    /* staff moves A to a new stage; A's dashboard sync must not undo it, and A cannot see evaluations */
    await S.evaluate(() => { const l = amsGetApplicants(); const a = l.find(x => x.applicantEmail === "aram.test@gmail.com");
      a.stage = a.stageForced = "Final Decision"; a.evaluations = [{ id: "ev1", score: 4, by: "Expert" }]; amsSaveApplicants(l); });
    await A.goto(BASE + "/dashboard.html");
    await A.waitForTimeout(300);
    check(await A.evaluate(() => amsGetApplicants()[0]?.stage) === "Final Decision", "applicant sees the stage set by staff");
    check(await A.evaluate(() => !amsGetApplicants()[0]?.evaluations), "evaluations are hidden from the applicant");
    await S.reload(); await S.waitForSelector("#amsNav a");
    check(await S.evaluate(() => { const a = amsGetApplicants().find(x => x.applicantEmail === "aram.test@gmail.com"); return a.stage === "Final Decision" && a.evaluations.length === 1; }), "applicant sync never overwrites staff-only fields");

    /* server-side permission guards: a view-only role cannot mutate records,
       an evaluate-only role can only touch evaluation fields, and a temporary
       password blocks every write except changing it */
    await S.evaluate(() => {
      amsAddStaff({ id: "st_focal", name: "Focal", email: "focal@kii.org", ...amsPwFields("Focal12345"), mustChangePassword: false, role: "focal_point", title: "Focal", active: true, perms: ["view_applicants"] });
      amsAddStaff({ id: "st_eval2", name: "Eval", email: "eval2@kii.org", ...amsPwFields("Eval12345"), mustChangePassword: false, role: "evaluator", title: "Evaluator", active: true, perms: ["view_applicants", "evaluate"] });
      amsAddStaff({ id: "st_temp", name: "Temp", email: "temp@kii.org", ...amsPwFields("Temp12345"), mustChangePassword: true, role: "evaluator", title: "Evaluator", active: true, perms: ["view_applicants", "evaluate"] });
    });
    const ctxR = await browser.newContext();
    const loginR = (email, password) => ctxR.request.post(BASE + "/api/staff-login", { headers: { "X-KII": "1" }, data: { email, password } });
    const aramId = "portal:aram.test@gmail.com::idea1";
    check((await loginR("focal@kii.org", "Focal12345")).ok(), "view-only staff signs in");
    const focalRej = await ctxR.request.post(BASE + "/api/state", { headers: { "X-KII": "1" }, data: { ops: [
      { key: "kii_ams_applicants", op: "items", upsert: [{ id: aramId, stage: "Launch & Completion" }] },
      { key: "kii_users", op: "items", upsert: [{ email: emailA, firstName: "Hacked" }] },
      { key: "kii_ams_clean_v1", op: "set", value: "" }] } }).then(r => r.json());
    check(focalRej.rejected.length === 3, "view-only staff cannot edit records, users or the cleanup flag");
    check((await loginR("eval2@kii.org", "Eval12345")).ok(), "evaluator signs in");
    const evalRes = await ctxR.request.post(BASE + "/api/state", { headers: { "X-KII": "1" }, data: { ops: [
      { key: "kii_ams_applicants", op: "items", upsert: [{ id: aramId, stage: "Launch & Completion",
        evaluations: [{ id: "e9", staffId: "st_eval2", status: "Completed", total: 70 }] }] },
      { key: "kii_ams_applicants", op: "items", remove: [aramId] }] } }).then(r => r.json());
    check(evalRes.rejected.length === 1 && evalRes.rejected[0].includes(aramId),
      "evaluator can submit an evaluation but cannot delete the record");
    const stateR = await ctxR.request.get(BASE + "/api/state").then(r => r.json());
    const recR = (JSON.parse(stateR.data.kii_ams_applicants || "[]")).find(a => a.id === aramId);
    check(recR.stage === "Final Decision" && (recR.evaluations || []).some(e => e.id === "e9"),
      "evaluator's write added the evaluation but could not move the stage");

    check((await loginR("temp@kii.org", "Temp12345")).ok(), "temporary-password staff signs in");
    const tempRej = await ctxR.request.post(BASE + "/api/state", { headers: { "X-KII": "1" }, data: { ops: [
      { key: "kii_ams_applicants", op: "items", upsert: [{ id: aramId, evaluations: [] }] },
      { key: "kii_staff", op: "items", upsert: [{ id: "st_temp", passHash: "x$1$hash", passSalt: "s", mustChangePassword: false }] }] } }).then(r => r.json());
    check(tempRej.rejected.length === 1 && tempRej.rejected[0].includes("kii_ams_applicants"),
      "while mustChangePassword is set, only the password change is accepted");
    const tempOk = await ctxR.request.post(BASE + "/api/state", { headers: { "X-KII": "1" }, data: { ops: [
      { key: "kii_ams_applicants", op: "items", upsert: [{ id: aramId,
        evaluations: [{ id: "e10", staffId: "st_temp", status: "Completed" }] }] }] } }).then(r => r.json());
    check(tempOk.rejected.length === 0, "writes work again once the temporary password is replaced");
    await ctxR.close();

    /* chat in both directions */
    await A.evaluate(() => amsPostChat(amsGetApplicants()[0].id, { from: "applicant", name: "Aram", text: "Hello team" }));
    await S.evaluate(() => { const id = amsGetApplicants().find(x => x.applicantEmail === "aram.test@gmail.com").id; amsPostChat(id, { from: "staff", name: "Admin", text: "Hello Aram" }); });
    await A.reload();
    check(await A.evaluate(() => amsGetChat(amsGetApplicants()[0].id).map(m => m.text).join("|")) === "Hello team|Hello Aram", "chat messages from both sides are kept");

    /* live alerts: applicant sends → staff badge; staff replies → applicant toast, no reloads */
    await A.evaluate(async () => {
      amsPostChat(amsGetApplicants()[0].id, { from: "applicant", name: "Aram", text: "Is my review done?" });
      await KIIServer.flush();
    });
    await S.waitForSelector("#chatNavBadge:not(.hidden)", { timeout: 15000 });
    check(true, "applicant message raises the staff sidebar badge without a reload");
    const appId = await S.evaluate(() => amsGetApplicants().find(x => x.applicantEmail === "aram.test@gmail.com").id);
    await S.click("#amsNav [data-v=chat]");
    await S.waitForSelector(".chat-room");
    check(await S.locator(".room-unread").count() >= 1, "unread message marked on the applicant room");
    await S.locator(`a.chat-room[href*="room=app%3A"]`).first().click();
    await S.waitForFunction(() => document.querySelector("#chatNavBadge")?.classList.contains("hidden"), null, { timeout: 8000 });
    check(true, "opening the conversation clears the staff badge");
    /* an earlier staff message is still unread — clear that alert first */
    await A.waitForSelector("#chatToast:not(.hidden)", { timeout: 15000 });
    await A.click("#chatToast button");
    check(await A.locator("#chatToast").evaluate(el => el.classList.contains("hidden")), "opening the chat dismisses the applicant alert");
    await S.fill('#schatForm input[name=text]', "It is with the committee");
    await S.click("#schatForm button.abtn");
    await S.evaluate(() => KIIServer.flush());
    await A.waitForFunction(() => document.getElementById("chatBox")?.innerText.includes("It is with the committee"), null, { timeout: 15000 });
    check(true, "staff reply arrives live in the applicant chat box");
    await A.waitForSelector("#chatToast:not(.hidden)", { timeout: 8000 });
    check(true, "the reply raises a fresh applicant alert");
    await A.click("#chatToast button");

    /* the application view raises the same alert and opens the dashboard chat */
    await A.goto(BASE + "/application.html?application=idea1");
    await A.waitForSelector("#sideNav a", { timeout: 15000 });
    await S.evaluate(() => { const id = amsGetApplicants().find(x => x.applicantEmail === "aram.test@gmail.com").id;
      amsPostChat(id, { from: "staff", name: "Admin", text: "Decision next week" }); });
    await S.evaluate(() => KIIServer.flush());
    await A.waitForSelector("#chatToast:not(.hidden)", { timeout: 15000 });
    check(true, "staff message alerts an applicant who is viewing the application form");
    await A.click("#chatToast button");
    await A.waitForURL(/dashboard\.html\?chat=/);
    await A.waitForFunction(() => document.getElementById("chatBox")?.innerText.includes("Decision next week"), null, { timeout: 15000 });
    check(true, "Open chat lands on the conversation inside the dashboard");
    await S.click("#amsNav [data-v=dashboard]");
    check(await S.locator(".pipeline-row li").count() === 10, `dashboard shows both five-stage pipelines (${S.url()}; ${errors.join("; ")})`);
    await S.click(".insight-switch a:has-text('Project Support')");
    await S.click(".insight-units a:has-text('Percentage')");
    check(await S.locator(".insight-head h2").innerText() === "Project Support Analytics" &&
      await S.locator(".insight-plot b").first().innerText() === "0%", "support charts show percentages for their own empty cohort");
    await S.setViewportSize({ width: 390, height: 844 });
    check(await S.locator(".insight-grid").first().evaluate(e => e.scrollWidth <= e.clientWidth + 1), "analytics panels fit the mobile grid");
    await S.setViewportSize({ width: 1280, height: 800 });
    check(await A.locator("#journeyPanel").isVisible() && await A.locator("#journeyAction").innerText() !== "", "submitted applicant sees their journey and next action");
    await S.click(".pipeline-row a:has-text('Final Decision')");
    check(await S.locator("#fstage").inputValue() === "Final Decision", "stage opens the filtered case list");
    await S.click("#amsNav [data-v=tasks]");
    await S.evaluate(() => {
      amsAddStaff({ id: "board-reviewer", name: "Board Reviewer", email: "board@example.org",
        ...amsPwFields("Reviewer2468"), role: "evaluator", active: true, perms: [] });
      route();
    });
    await S.click("[data-add='In Progress']");
    await S.fill("#boardTitle", "Prepare the committee agenda");
    await S.click("#internalTaskForm [type=submit]");
    const taskCard = S.locator(".board-card").filter({ hasText: "Prepare the committee agenda" });
    check(await taskCard.locator("[data-move]").inputValue() === "In Progress", "quick add uses the selected lane");
    await taskCard.locator("[data-owner]").selectOption("Board Reviewer");
    await taskCard.dragTo(S.locator("[data-lane=Completed]"));
    check(await taskCard.locator("[data-move]").inputValue() === "Completed", "drop moves the card");
    await S.evaluate(() => KIIServer.flush());
    await S.reload();
    check(await S.locator(".board-tools progress").getAttribute("value") === "1", "completion survives reload");
    check(await taskCard.locator("[data-owner]").inputValue() === "Board Reviewer", "card reassignment survives reload");
    await taskCard.locator("[data-move]").selectOption("Open");
    check(await S.locator("[data-lane=Open] .board-card").count() === 1, "dropdown reopens completed work");
    check(!(await A.evaluate(() => fetch("/api/state").then(r => r.json()))).data.kii_ams_itasks, "applicants never receive team board tasks");

    /* sign-out and brute-force lockout */
    await A.evaluate(() => KII.logout());
    check((await A.evaluate(() => fetch("/api/state").then(r => r.json()))).session.applicant === null, "sign-out ends the server session");
    for (let i = 0; i < 5; i++) await api("/api/login", { method: "POST", body: JSON.stringify({ email: emailA, password: "wrong" }) });
    check((await api("/api/login", { method: "POST", body: JSON.stringify({ email: emailA, password: "Secret123" }) })).status === 429, "5 wrong passwords lock the account");

    check(errors.length === 0, "no browser errors: " + errors.join("; "));
    console.log(`PASS: ${checks} server checks (sign-up/sign-in, per-applicant privacy, shared staff view, files, Form Builder sync, staff-only fields, chat, codes, lockout).`);
  } finally {
    await browser.close(); server.close(); db.close();
    fs.rmSync(process.env.KII_DATA_DIR, { recursive: true, force: true });
  }
})().catch(e => { console.error(e); process.exit(1); });
