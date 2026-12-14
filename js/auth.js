const KIII = window.KIII || { t: s => s, lang: () => "en", translatePage: () => {}, mountSwitcher: () => {} };
/* ===== Auth logic: signup + login ===== */

function showAlert(msg, ok = false) {
  const a = document.getElementById("alert");
  a.dataset.i18n = msg;
  a.textContent = KIII.t(msg);
  a.className = "alert " + (ok ? "alert-ok" : "alert-error");
  a.classList.remove("hidden");
}

/* ---------- Sign Up ---------- */
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  fillCountryCodes(document.getElementById("phoneCode"));
  document.getElementById("phoneCode").value = "+964 (IQ)";

  /* date of birth: shared calendar picker (dd-mm-yyyy display, ISO stored) */
  const dobEl = document.getElementById("dob");
  const dobMax = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
  if (window.KIIDatePicker) KIIDatePicker(dobEl, { max: dobMax });
  const dobValue = () => dobEl.dataset.iso || "";

  /* country / province / town (two-level for Iraq, same as the application form) */
  const countryEl = document.getElementById("country"), provEl = document.getElementById("province"), townEl = document.getElementById("town"), townField = document.getElementById("townField");
  function fill(el, list, placeholder) {
    const option = (key, value) => {
      const city = el === provEl && value && countryEl.value !== "Iraq";
      const item = new Option(city ? KIILocations.cityLabel(countryEl.value, key) : KIII.t(key), value);
      if (!city && KIII.STR?.[key]) item.dataset.i18n = key;
      return item;
    };
    el.replaceChildren(option(placeholder, ""), ...list.map(o => option(o, o)));
  }
  KIILocations.ready.then(() => {
    fill(countryEl, KIILocations.countries(), "Select country"); countryEl.value = "Iraq"; refreshProvince();
  }).catch(() => { fill(countryEl, ["Iraq"], "Select country"); countryEl.value = "Iraq"; });
  function refreshProvince() {
    fill(provEl, countryEl.value === "Iraq" ? KIILocations.mainCities() : KIILocations.cities(countryEl.value), "Select city");
    townField.hidden = true;
  }
  countryEl.addEventListener("change", refreshProvince);
  window.addEventListener("kii:language", () => {
    if (countryEl.value !== "Iraq") for (const option of provEl.options) {
      if (option.value) option.textContent = KIILocations.cityLabel(countryEl.value, option.value);
    }
  });
  provEl.addEventListener("change", () => {
    const show = countryEl.value === "Iraq" && KIILocations.townRegions.includes(provEl.value);
    townField.hidden = !show; if (show) fill(townEl, KIILocations.towns(provEl.value), "Select town / district"); else townEl.value = "";
  });
  /* email local part + domain */
  const emailDomain = document.getElementById("emailDomain"), emailLocal = document.getElementById("emailLocal"), emailFull = document.getElementById("emailFull");
  emailDomain.addEventListener("change", () => {
    const custom = emailDomain.value === "__custom";
    emailFull.classList.toggle("hidden", !custom); emailLocal.disabled = custom; emailDomain.disabled = false;
    if (custom) emailFull.focus();
  });
  const emailValue = () => emailDomain.value === "__custom" ? emailFull.value.trim()
    : (emailLocal.value.trim() ? emailLocal.value.trim() + "@" + emailDomain.value : "");

  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const firstName = document.getElementById("firstName").value.trim();
    const secondName = document.getElementById("secondName").value.trim();
    const thirdName = document.getElementById("thirdName").value.trim();
    const dob = dobValue();
    const passport = document.getElementById("passport").value.trim();
    const country = countryEl.value;
    const city = provEl.value;
    const town = townField.hidden ? "" : townEl.value;
    const phoneCode = document.getElementById("phoneCode").value;
    const phone = document.getElementById("phone").value.trim();
    const email = emailValue();
    const organization = document.getElementById("organization").value.trim();
    const website = document.getElementById("website").value.trim();
    const password = document.getElementById("password").value;
    const password2 = document.getElementById("password2").value;

    if (!firstName || !secondName || !thirdName)
      return showAlert("Please enter your full name (first, second and third name).");
    if (!dob) return showAlert("Please select your date of birth from the calendar.");
    if (!passport) return showAlert("Please enter your passport number.");
    if (!country || !city) return showAlert("Please select your country and city.");
    if (!phoneCode || !phone) return showAlert("Please enter your phone number with country code.");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return showAlert("Please enter a valid email address.");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))
      return showAlert("Password must be at least 8 characters and include letters and numbers.");
    if (password !== password2) return showAlert("Passwords do not match.");
    if (website && !/^https?:\/\/\S+\.\S+/.test(website))
      return showAlert("Website / LinkedIn must be a full link starting with https://");
    const age = (Date.now() - new Date(dob)) / (365.25 * 86400000);
    if (!(age >= 14 && age <= 100)) return showAlert("Please enter a valid date of birth.");
    if (!document.getElementById("privacyConsent").checked)
      return showAlert("Please accept the privacy notice to create your account.");
    const invite = document.getElementById("invite")?.value.trim() || "";
    if (!invite) return showAlert("Please enter the invite code given to you by the KII team.");
    if (window.KIIServer?.enabled) {
      const r = await KIIServer.post("/api/signup", { password, invite, user: { firstName, secondName, thirdName, dob, passport, country, city, town,
        phone: phoneCode + " " + phone, email, organization, website, privacyConsentAt: new Date().toISOString() } });
      if (!r.ok) return showAlert(r.json.error || "Could not create the account. Please try again.");
      window.location.href = "dashboard.html";
      return;
    }
    const localInvite = JSON.parse(localStorage.getItem("kii_invite") || "{}").code;
    if (localInvite && invite !== localInvite)
      return showAlert("Invalid invite code. Please ask KII staff for the correct code.");
    if (KII.findUser(email)) return showAlert("An account with this email already exists. Please sign in.");

    const pw = KII.makePassword(password);
    KII.addUser({
      firstName, secondName, thirdName,
      dob, passport, country, city, town,
      phone: phoneCode + " " + phone,
      email, organization, website,
      passHash: pw.hash, passSalt: pw.salt,
      privacyConsentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    KII.login(email);
    window.location.href = "dashboard.html";
  });
}

/* ---------- Sign In ---------- */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    if (window.KIIServer?.enabled) {
      const r = await KIIServer.post("/api/login", { email, password });
      if (!r.ok) return showAlert(r.json.error || "Invalid email or password.");
      window.location.href = "dashboard.html";
      return;
    }
    const mins = KII.isLocked(email);
    if (mins) return showAlert(KIII.t("Too many failed attempts. Please try again in {0} minute(s).").replace("{0}", mins));
    const user = KII.findUser(email);
    if (!user || !KII.checkPassword(user, password)) {
      KII.recordFail(email);
      return showAlert("Invalid email or password.");
    }
    KII.clearFails(email);
    if (KII.weakPassword(user)) { // migrate legacy / low-iteration password hashes
      const pw = KII.makePassword(password);
      KII.updateUser(user.email, { passHash: pw.hash, passSalt: pw.salt, password: undefined });
    }
    KII.login(user.email);
    window.location.href = "dashboard.html";
  });
}

/* ---------- Forgot password (6-digit code — emailed when a mail hook is
   configured on the server, otherwise shown on screen in this demo) ---------- */
const forgotForm = document.getElementById("forgotForm");
if (forgotForm) {
  const loginBox = document.getElementById("loginForm");
  const s1 = document.getElementById("fpStep1"), s2 = document.getElementById("fpStep2");
  const devBox = document.getElementById("fpDevCode");
  let fpEmail = "";

  document.getElementById("forgotLink").addEventListener("click", (e) => {
    e.preventDefault();
    loginBox.classList.add("hidden"); forgotForm.classList.remove("hidden");
    s1.classList.remove("hidden"); s2.classList.add("hidden"); devBox.classList.add("hidden");
    document.getElementById("alert").classList.add("hidden");
  });
  document.getElementById("fpBack").addEventListener("click", (e) => {
    e.preventDefault();
    forgotForm.classList.add("hidden"); loginBox.classList.remove("hidden");
    document.getElementById("alert").classList.add("hidden");
  });

  const newCode = () => String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
  const codeHash = (salt, code) => KII.sha256(salt + ":" + code);

  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    fpEmail = document.getElementById("fpEmail").value.trim();
    if (!fpEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fpEmail))
      return showAlert("Please enter a valid email address.");
    if (window.KIIServer?.enabled) {
      const r = await KIIServer.post("/api/forgot", { email: fpEmail });
      if (!r.ok) return showAlert(r.json.error || "Could not send the code. Please try again.");
      if (r.json.devCode) { // no mail service configured — the demo shows the code it would have emailed
        devBox.textContent = `Demo mode — no email service is connected, so your reset code is: ${r.json.devCode}`;
        devBox.classList.remove("hidden");
      }
    } else {
      const u = KII.findUser(fpEmail); // same response whether the account exists or not
      if (u) {
        const code = newCode();
        KII.updateUser(u.email, { resetHash: codeHash(u.passSalt || "", code), resetExp: Date.now() + 30 * 60000 });
        devBox.textContent = `Demo mode — no email service is connected, so your reset code is: ${code}`;
        devBox.classList.remove("hidden");
      }
    }
    s1.classList.add("hidden"); s2.classList.remove("hidden");
    showAlert("If an account exists for that email, a reset code has been sent. It expires in 30 minutes.", true);
  });

  document.getElementById("fpResetBtn").addEventListener("click", async () => {
    const code = document.getElementById("fpCode").value.trim();
    const pw = document.getElementById("fpPassword").value;
    const pw2 = document.getElementById("fpPassword2").value;
    if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw))
      return showAlert("Password must be at least 8 characters and include letters and numbers.");
    if (pw !== pw2) return showAlert("Passwords do not match.");
    if (window.KIIServer?.enabled) {
      const r = await KIIServer.post("/api/reset", { email: fpEmail, code, password: pw });
      if (!r.ok) return showAlert(r.json.error || "Invalid or expired reset code.");
    } else {
      const u = KII.findUser(fpEmail);
      if (!u || !u.resetHash || !u.resetExp || u.resetExp < Date.now() || codeHash(u.passSalt || "", code) !== u.resetHash)
        return showAlert("Invalid or expired reset code. Please request a new one.");
      const p = KII.makePassword(pw);
      KII.updateUser(u.email, { passHash: p.hash, passSalt: p.salt, password: undefined, resetHash: undefined, resetExp: undefined });
    }
    showAlert("Password updated. Please sign in with your new password.", true);
    forgotForm.classList.add("hidden"); loginBox.classList.remove("hidden");
  });
}
