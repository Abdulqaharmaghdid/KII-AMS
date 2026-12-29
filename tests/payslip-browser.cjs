const assert = require("node:assert/strict"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const { chromium } = require("playwright");
process.env.KII_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "kii-statement-"));
const { server, db } = require("../server/server.cjs");
const get = key => JSON.parse(db.prepare("SELECT value FROM kv WHERE key=?").get(key).value);
const put = (key, items) => db.prepare("INSERT OR REPLACE INTO kv VALUES (?,?,?,?)").run(key, JSON.stringify(items), new Date().toISOString(), "fixture");

(async () => {
  const [seed] = get("kii_staff");
  put("kii_staff", [{ ...seed, mustChangePassword: false }, { ...seed, id: "emp1", name: "Demo Employee", email: "employee@example.test",
    role: "evaluator", active: true, perms: [], mustChangePassword: false }]);
  put("kii_hr_people", [{ id: "emp1", name: "Demo Employee", employeeNo: "KII-018", department: "Innovation", jobTitle: "Program Officer",
    status: "Active", pay: { base: 1800, currency: "USD" } }]);
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const baseURL = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
    const errors = [];
    async function login(email, route) {
      const page = await browser.newPage({ baseURL });
      page.setDefaultTimeout(6000);
      page.on("pageerror", e => errors.push(e.message));
      page.on("dialog", d => { if (d.type() !== "confirm") errors.push(d.message()); return d.accept(); });
      const response = await page.request.post("/api/staff-login", { headers: { "X-KII": "1" }, data: { email, password: "admin123" } });
      assert(response.ok());
      await page.goto("/admin.html?" + route);
      return page;
    }
    async function mobile(page) {
      await page.setViewportSize({ width: 390, height: 820 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "mobile overflow");
    }
    const page = await login(seed.email, "v=hr&tab=payslips");
    await page.fill("#salarySearch", "018");
    await page.click("#newSalary");
    await page.selectOption("#salaryEmployee", "emp1");
    await page.fill("#salaryPeriod", "2027-01");
    await page.click("#salarySelect button");
    for (const [field, value] of Object.entries({ hours: "10", standard: "208", ss: "0" }))
      await page.fill(`#salaryEditor [name=${field}]`, value);
    assert.match(await page.innerText("#salaryTotals"), /1,929.81/);
    await mobile(page);
    await page.click("#salaryPreview");
    await page.waitForSelector(".salary-preview canvas");
    await page.click(".salary-preview .ghost");
    await page.click("#salaryEditor button:first-child");
    await page.click('[data-salary="verify"]');
    await page.click('[data-salary="issue"]');
    await page.waitForSelector('[data-salary="correct"]');
    const [slip] = get("kii_hr_payslips");
    assert.deepEqual([slip.overtime, slip.gross, slip.totalDeductions, slip.net, slip.status], [129.81, 1929.81, 0, 1929.81, "Issued"]);
    assert.equal(slip.paymentDate, "2027-01-31");
    const [profile] = get("kii_hr_people");
    put("kii_hr_people", [{ ...profile, pay: { base: 2500, currency: "USD" } }]);
    const emp = await login("employee@example.test", "v=myhr&tab=pay");
    await mobile(emp);
    await emp.evaluate(() => {
      const draw = CanvasRenderingContext2D.prototype.fillText;
      window.drawn = [];
      CanvasRenderingContext2D.prototype.fillText = function (...args) { window.drawn.push(args[0]); return draw.apply(this, args); };
    });
    assert.deepEqual(errors, []);
    assert.equal(await emp.locator("[data-download]").count(), 1, await emp.innerText("body"));
    const [download] = await Promise.all([emp.waitForEvent("download", { timeout: 30000 }), emp.click("[data-download]")]).catch(e => {
      assert.deepEqual(errors, []);
      throw e;
    });
    const pdf = path.join(process.env.KII_DATA_DIR, "example.pdf");
    await download.saveAs(pdf);
    const data = fs.readFileSync(pdf).toString("latin1");
    assert.match(data, /^%PDF-1.4/);
    assert.match(data, /\/MediaBox \[0 0 595.276 841.89\]/);
    assert.equal(data.match(/\/Type \/Page\b/g).length, 1);
    const drawn = await emp.evaluate(() => window.drawn);
    assert.equal(drawn.filter(line => line === `KII  •  KURDISTAN INNOVATION INSTITUTE  •  ${slip.id}`).length, 3);
    for (const label of [`Reference  ${slip.id}`, "1,800.00", "129.81", "1,929.81", "0.00", "USD  1,929.81",
      "PRIVATE & CONFIDENTIAL", "Annual basic salary   21,600.00", "YTD gross   1,929.81", "YTD net   1,929.81"]) assert(drawn.includes(label), label);
    await page.reload();
    await page.selectOption("#salaryMonth", "02");
    assert.equal(await page.locator("[data-ref]").count(), 0);
    await page.selectOption("#salaryMonth", "01");
    await page.selectOption("#salaryYear", "2027");
    await page.click('[data-salary="correct"]');
    assert.equal(await page.inputValue('#salaryEditor [name="base"]'), "1800");
    await page.fill('#salaryEditor [name="correction"]', "Revised overtime");
    await page.fill('#salaryEditor [name="override"]', "130.50");
    await page.fill('#salaryEditor [name="reason"]', "Payroll adjustment");
    await page.click("#salaryEditor button:first-child");
    await page.click('[data-salary="verify"]');
    await page.click('[data-salary="issue"]');
    await page.getByText("Superseded", { exact: true }).waitFor();
    const rows = get("kii_hr_payslips");
    assert.equal(rows.find(s => s.replaces === slip.id).net, 1930.50);
    assert.deepEqual(rows.find(s => s.id === slip.id), slip);
    await page.goto("/admin.html?v=hr&tab=payroll&pp=2027-01");
    assert.equal(await page.locator("[data-ps]").count(), 1);
    await page.click("#genBtn");
    await page.evaluate(() => KIIServer.flush());
    assert.deepEqual(get("kii_hr_payslips"), rows);
    assert.deepEqual(errors, []);
    console.log("PASS: mobile HR creation, issue, database values, employee A4 PDF", pdf);
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
