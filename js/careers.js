/* ===== Public careers page: open positions, job detail, online application (CV + cover letter) =====
   Vacancies come from GET /api/jobs and applications go to POST /api/apply, which validates the files
   and stores them where only recruiters can open them. The API is same-origin when server.cjs serves
   the page; on a static host (e.g. GitHub Pages) set window.KII_API_BASE in careers.html to the
   deployed server URL. With no API at all the page falls back to this browser's storage (demo). */
(function () {
  "use strict";
  const KIII = window.KIII || { t: s => s, STR: {}, mountSwitcher() {}, translatePage() {} };
  const esc = KII.escapeHtml, T = s => KIII.t(s);
  Object.assign(KIII.STR, {
    "Careers": { ku: "هەلی کار", ar: "الوظائف" },
    "All positions": { ku: "هەموو پۆستەکان", ar: "جميع الوظائف" },
    "Build Kurdistan's innovation future with us": { ku: "لەگەڵ ئێمە داهاتووی داهێنانی کوردستان بنیات بنێ", ar: "اصنع معنا مستقبل الابتكار في كوردستان" },
    "Join a team that helps founders, researchers and young innovators turn ideas into real impact.": { ku: "پەیوەندی بکە بە تیمێک کە یارمەتی دامەزرێنەران، توێژەران و داهێنەرانی گەنج دەدات بیرۆکەکانیان بکەنە کاریگەریی ڕاستەقینە.", ar: "انضم إلى فريق يساعد المؤسسين والباحثين والمبتكرين الشباب على تحويل أفكارهم إلى أثر حقيقي." },
    "Loading positions…": { ku: "پۆستەکان باردەکرێن…", ar: "جارٍ تحميل الوظائف…" },
    "Open positions": { ku: "پۆستە بەردەستەکان", ar: "الوظائف المتاحة" },
    "Search positions": { ku: "گەڕان لە پۆستەکان", ar: "ابحث عن وظيفة" },
    "All departments": { ku: "هەموو بەشەکان", ar: "جميع الأقسام" },
    "All types": { ku: "هەموو جۆرەکان", ar: "جميع الأنواع" },
    "No open positions right now.": { ku: "لە ئێستادا هیچ پۆستێکی بەردەست نییە.", ar: "لا توجد وظائف متاحة حالياً." },
    "We can't reach the recruitment server right now.": { ku: "لە ئێستادا ناتوانین پەیوەندی بە سێرڤەری دامەزراندنەوە بکەین.", ar: "لا يمكننا الوصول إلى خادم التوظيف حالياً." },
    "Please try again in a few minutes.": { ku: "تکایە دوای چەند خولەکێک دووبارە هەوڵبدەرەوە.", ar: "يرجى المحاولة مرة أخرى بعد بضع دقائق." },
    "Please try again in a few minutes, or email your CV to": { ku: "تکایە دوای چەند خولەکێک دووبارە هەوڵبدەرەوە، یان سی ڤییەکەت بنێرە بۆ", ar: "يرجى المحاولة مرة أخرى بعد بضع دقائق، أو أرسل سيرتك الذاتية إلى" },
    "New roles are posted here first — please check back soon.": { ku: "پۆستە نوێیەکان یەکەمجار لێرە بڵاودەکرێنەوە — تکایە دواتر سەردان بکەرەوە.", ar: "تُنشر الوظائف الجديدة هنا أولاً — يرجى العودة قريباً." },
    "View & apply": { ku: "بینین و پێشکەشکردن", ar: "عرض والتقديم" },
    "Apply by": { ku: "دوا وادەی پێشکەشکردن", ar: "آخر موعد للتقديم" },
    "Open until filled": { ku: "کراوەیە تا پڕدەبێتەوە", ar: "مفتوح حتى شغل الوظيفة" },
    "About the role": { ku: "دەربارەی پۆستەکە", ar: "عن الوظيفة" },
    "What you will do": { ku: "ئەرکەکانت", ar: "ما ستقوم به" },
    "What we are looking for": { ku: "ئەوەی بەدوایدا دەگەڕێین", ar: "ما نبحث عنه" },
    "Nice to have": { ku: "باشە ئەگەر هەبێت", ar: "ميزة إضافية" },
    "What we offer": { ku: "ئەوەی پێشکەشی دەکەین", ar: "ما نقدمه" },
    "Salary": { ku: "مووچە", ar: "الراتب" },
    "per month": { ku: "مانگانە", ar: "شهرياً" },
    "Apply for this position": { ku: "بۆ ئەم پۆستە پێشکەش بکە", ar: "قدّم على هذه الوظيفة" },
    "Full name": { ku: "ناوی تەواو", ar: "الاسم الكامل" },
    "Email": { ku: "ئیمەیڵ", ar: "البريد الإلكتروني" },
    "Phone": { ku: "ژمارەی تەلەفۆن", ar: "رقم الهاتف" },
    "Current city": { ku: "شاری ئێستا", ar: "المدينة الحالية" },
    "LinkedIn profile": { ku: "پرۆفایلی LinkedIn", ar: "حساب LinkedIn" },
    "Portfolio or website": { ku: "پۆرتفۆلیۆ یان ماڵپەڕ", ar: "معرض الأعمال أو الموقع" },
    "Years of relevant experience": { ku: "ساڵانی ئەزموونی پەیوەندیدار", ar: "سنوات الخبرة ذات الصلة" },
    "Expected monthly salary": { ku: "مووچەی مانگانەی چاوەڕوانکراو", ar: "الراتب الشهري المتوقع" },
    "Optional": { ku: "ئارەزوومەندانە", ar: "اختياري" },
    "Notice period": { ku: "ماوەی ئاگادارکردنەوە", ar: "فترة الإشعار" },
    "Immediately": { ku: "دەستبەجێ", ar: "فوراً" },
    "2 weeks": { ku: "٢ هەفتە", ar: "أسبوعان" },
    "1 month": { ku: "١ مانگ", ar: "شهر واحد" },
    "2 months": { ku: "٢ مانگ", ar: "شهران" },
    "3 months or more": { ku: "٣ مانگ یان زیاتر", ar: "٣ أشهر أو أكثر" },
    "How did you hear about this role?": { ku: "چۆن ئاگاداری ئەم پۆستە بوویت؟", ar: "كيف عرفت عن هذه الوظيفة؟" },
    "CV / résumé": { ku: "سی ڤی", ar: "السيرة الذاتية" },
    "PDF or Word, up to 5 MB": { ku: "PDF یان Word، تا ٥ مێگابایت", ar: "PDF أو Word، حتى ٥ ميغابايت" },
    "Cover letter": { ku: "نامەی پێشکەشکردن", ar: "رسالة التغطية" },
    "Write it here, upload a file, or both.": { ku: "لێرە بینووسە، پەڕگەیەک بار بکە، یان هەردووکیان.", ar: "اكتبها هنا أو ارفع ملفاً أو كليهما." },
    "Cover letter file": { ku: "پەڕگەی نامەی پێشکەشکردن", ar: "ملف رسالة التغطية" },
    "Tell us why you are excited about this role and what you would bring to KII.": { ku: "پێمان بڵێ بۆچی ئەم پۆستەت بەدڵە و چی دەهێنیتە KII.", ar: "أخبرنا لماذا تتحمس لهذه الوظيفة وماذا ستضيف إلى KII." },
    "I agree that KII may store and process my application to assess it for this and similar roles, and delete it on request.": { ku: "ڕازیم KII داواکارییەکەم هەڵبگرێت و بەکاری بهێنێت بۆ هەڵسەنگاندن بۆ ئەم پۆستە و پۆستی هاوشێوە، و بە داواکاری بیسڕێتەوە.", ar: "أوافق على أن يحتفظ KII بطلبي ويعالجه لتقييمه لهذه الوظيفة ووظائف مشابهة، وأن يحذفه عند الطلب." },
    "Submit application": { ku: "ناردنی داواکاری", ar: "إرسال الطلب" },
    "Submitting…": { ku: "دەنێردرێت…", ar: "جارٍ الإرسال…" },
    "Application received": { ku: "داواکارییەکەت گەیشت", ar: "تم استلام طلبك" },
    "Thank you for applying. Your reference number is": { ku: "سوپاس بۆ پێشکەشکردن. ژمارەی ئاماژەکەت", ar: "شكراً لتقديمك. رقمك المرجعي هو" },
    "What happens next": { ku: "دواتر چی ڕوودەدات", ar: "ما الخطوات التالية" },
    "Our team reviews every application carefully.": { ku: "تیمەکەمان هەموو داواکارییەک بە وردی پێداچوونەوەی بۆ دەکات.", ar: "يراجع فريقنا كل طلب بعناية." },
    "If your profile matches, we will invite you to an interview.": { ku: "ئەگەر پرۆفایلەکەت گونجاو بێت، بانگهێشتی چاوپێکەوتنت دەکەین.", ar: "إذا تطابق ملفك، سندعوك لإجراء مقابلة." },
    "We aim to update every candidate, whatever the outcome.": { ku: "هەوڵدەدەین هەموو کاندیدێک ئاگادار بکەینەوە، ئەنجام هەرچییەک بێت.", ar: "نحرص على إبلاغ كل مرشح بالنتيجة أياً كانت." },
    "See other positions": { ku: "پۆستەکانی تر ببینە", ar: "شاهد وظائف أخرى" },
    "Share this job": { ku: "ئەم کارە بڵاو بکەرەوە", ar: "شارك هذه الوظيفة" },
    "Copy link": { ku: "لینک کۆپی بکە", ar: "نسخ الرابط" },
    "Link copied.": { ku: "لینکەکە کۆپی کرا.", ar: "تم نسخ الرابط." },
    "This position is no longer open.": { ku: "ئەم پۆستە ئیتر کراوە نییە.", ar: "هذه الوظيفة لم تعد متاحة." },
    "Please complete all required fields.": { ku: "تکایە هەموو خانە پێویستەکان پڕ بکەرەوە.", ar: "يرجى تعبئة جميع الحقول المطلوبة." },
    "Please enter a valid email address.": { ku: "تکایە ئیمەیڵێکی دروست بنووسە.", ar: "يرجى إدخال بريد إلكتروني صحيح." },
    "Please attach your CV.": { ku: "تکایە سی ڤییەکەت هاوپێچ بکە.", ar: "يرجى إرفاق سيرتك الذاتية." },
    "Files must be PDF or Word documents up to 5 MB.": { ku: "پەڕگەکان دەبێت PDF یان Word بن و تا ٥ مێگابایت.", ar: "يجب أن تكون الملفات بصيغة PDF أو Word وبحجم لا يتجاوز ٥ ميغابايت." },
    "Please accept the privacy notice.": { ku: "تکایە ئاگادارنامەی تایبەتمەندی قبوڵ بکە.", ar: "يرجى قبول إشعار الخصوصية." },
    "Something went wrong. Please try again.": { ku: "هەڵەیەک ڕوویدا. تکایە دووبارە هەوڵ بدەرەوە.", ar: "حدث خطأ ما. يرجى المحاولة مرة أخرى." },
    "Online applications are temporarily unavailable.": { ku: "پێشکەشکردنی ئۆنلاین بۆ ئێستا بەردەست نییە.", ar: "التقديم عبر الإنترنت غير متاح مؤقتاً." },
    "Please check back soon.": { ku: "تکایە بەم زووانە سەردان بکەرەوە.", ar: "يرجى العودة قريباً." },
    "Send application by email": { ku: "داواکارییەکە بە ئیمەیڵ بنێرە", ar: "أرسل الطلب بالبريد الإلكتروني" },
    "Your email app will open with your application details — please attach your CV before sending.": { ku: "بەرنامەی ئیمەیڵەکەت بە وردەکاریی داواکارییەکەت دەکرێتەوە — تکایە پێش ناردن سی ڤییەکەت هاوپێچ بکە.", ar: "سيفتح بريدك الإلكتروني مع تفاصيل طلبك — يرجى إرفاق سيرتك الذاتية قبل الإرسال." },
    "Your email draft is ready — press Send in your email app, and remember to attach your CV file.": { ku: "ڕەشنووسی ئیمەیڵەکەت ئامادەیە — لە بەرنامەی ئیمەیڵەکەت Send دابگرە، و لەبیر مەکە پەڕگەی سی ڤی هاوپێچ بکەیت.", ar: "مسودة بريدك جاهزة — اضغط إرسال في تطبيق البريد، وتذكر إرفاق ملف سيرتك الذاتية." },
    "openings": { ku: "شوێنی بەتاڵ", ar: "شواغر" },
    "KII is an equal-opportunity employer. We welcome applicants of every background, gender and ability.": { ku: "KII خاوەنکارێکی یەکسانی هەلە. بەخێرهاتنی پێشکەشکارانی هەموو پاشخان، ڕەگەز و توانایەک دەکەین.", ar: "KII جهة توظيف تتيح فرصاً متكافئة، ونرحب بالمتقدمين من جميع الخلفيات والأجناس والقدرات." },
  });

  const app = document.getElementById("careersApp");
  const qs = new URLSearchParams(location.search);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const fmt = iso => iso ? KII.fmtDate(iso) : "";
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, MAX = 5 * 1024 * 1024, EXT = /\.(pdf|docx?|rtf|odt)$/i;
  let jobs = [], apiDown = false, staticMode = false;
  /* API base for the public endpoints: "" when the page is served by server.cjs itself;
     on a static host (e.g. GitHub Pages) set window.KII_API_BASE in careers.html to the
     deployed server URL. When neither exists the page falls back to per-browser demo data. */
  const REMOTE = String(window.KII_API_BASE || "").replace(/\/+$/, "");
  const apiBase = () => (window.KIIServer?.enabled ? "" : REMOTE);
  const apiPost = async (path, body) => {
    const r = await fetch(apiBase() + path, { method: "POST", headers: { "X-KII": "1", "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
    let json = {}; try { json = await r.json(); } catch { }
    return { ok: r.ok, status: r.status, json };
  };

  async function load() {
    if (window.KIIServer?.enabled || REMOTE) {
      try { const r = await fetch(apiBase() + "/api/jobs"); jobs = r.ok ? ((await r.json()).jobs || []) : (apiDown = true, []); }
      catch { apiDown = true; jobs = []; }
      /* a configured remote that fails means "the site can't reach the recruitment server",
         not "there are no jobs" — show the unreachable state instead of the demo fallback */
    } else {
      /* static hosting: a jobs.json exported from HR → Vacancies ("Export careers file") lists the
         real vacancies; applications then go by pre-filled email (KII_CAREERS_EMAIL) */
      try {
        const r = await fetch("jobs.json"); const data = r.ok ? await r.json() : null;
        if (Array.isArray(data)) { jobs = data.filter(j => j && j.id && (!j.closing || j.closing >= today())); staticMode = true; }
      } catch { }
      if (!staticMode) try { jobs = (JSON.parse(localStorage.getItem("kii_hr_jobs")) || []).filter(j => j.status === "Open" && (!j.closing || j.closing >= today())); } catch { jobs = []; }
    }
    render();
  }
  const metaChips = j => [j.department, j.location, j.workplace, j.type, j.openings > 1 ? `${j.openings} ${T("openings")}` : ""]
    .filter(Boolean).map(x => `<span class="car-chip">${esc(T(x))}</span>`).join("");
  const salary = j => j.showSalary && (j.salaryMin || j.salaryMax)
    ? `${[j.salaryMin, j.salaryMax].filter(Boolean).map(n => Number(n).toLocaleString()).join(" – ")} ${esc(j.currency || "USD")} ${T("per month")}` : "";
  const list = (title, arr) => (arr || []).length ? `<h3>${T(title)}</h3><ul class="car-list">${arr.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "";

  function render() {
    const id = qs.get("job");
    if (id) return renderJob(jobs.find(j => j.id === id));
    const depts = [...new Set(jobs.map(j => j.department).filter(Boolean))].sort(), types = [...new Set(jobs.map(j => j.type).filter(Boolean))];
    app.innerHTML = `
      <div class="card"><div class="car-head"><h1>${T("Open positions")} <span class="car-count">${jobs.length}</span></h1></div>
        ${jobs.length ? `<div class="car-filters"><input type="text" id="cq" placeholder="${esc(T("Search positions"))}">
          <select id="cd"><option value="">${T("All departments")}</option>${depts.map(d => `<option>${esc(d)}</option>`).join("")}</select>
          <select id="ct"><option value="">${T("All types")}</option>${types.map(d => `<option value="${esc(d)}">${esc(T(d))}</option>`).join("")}</select></div>
          <div id="jobList"></div>`
        : apiDown
          ? `<div class="car-empty"><b>${T("We can't reach the recruitment server right now.")}</b><p>${window.KII_CAREERS_EMAIL
            ? `${T("Please try again in a few minutes, or email your CV to")} <a href="mailto:${esc(window.KII_CAREERS_EMAIL)}">${esc(window.KII_CAREERS_EMAIL)}</a>.`
            : T("Please try again in a few minutes.")}</p></div>`
          : `<div class="car-empty"><b>${T("No open positions right now.")}</b><p>${T("New roles are posted here first — please check back soon.")}</p></div>`}
        <p class="car-eeo">${T("KII is an equal-opportunity employer. We welcome applicants of every background, gender and ability.")}</p></div>`;
    if (!jobs.length) return;
    const paint = () => {
      const q = document.getElementById("cq").value.trim().toLowerCase(), d = document.getElementById("cd").value, t = document.getElementById("ct").value;
      const shown = jobs.filter(j => (!q || [j.title, j.about, j.department, j.location].join(" ").toLowerCase().includes(q)) && (!d || j.department === d) && (!t || j.type === t));
      document.getElementById("jobList").innerHTML = shown.map(j => `
        <a class="car-job" href="careers.html?job=${encodeURIComponent(j.id)}${qs.get("src") ? "&src=" + encodeURIComponent(qs.get("src")) : ""}">
          <div><h2>${esc(j.title)}</h2><div class="car-chips">${metaChips(j)}</div>
            <p>${esc(String(j.about || "").slice(0, 180))}${String(j.about || "").length > 180 ? "…" : ""}</p></div>
          <div class="car-side"><span class="car-close">${j.closing ? `${T("Apply by")} ${fmt(j.closing)}` : T("Open until filled")}</span><span class="btn btn-sm">${T("View & apply")}</span></div>
        </a>`).join("") || `<div class="car-empty">—</div>`;
    };
    ["cq", "cd", "ct"].forEach(i => document.getElementById(i).addEventListener("input", paint));
    paint();
  }

  function renderJob(j) {
    if (!j) {
      app.innerHTML = `<div class="card car-empty"><b>${T("This position is no longer open.")}</b><p><a class="btn btn-secondary" href="careers.html">${T("See other positions")}</a></p></div>`;
      return;
    }
    document.title = `${j.title} — Careers at KII`;
    const share = location.href.split("#")[0];
    const shareTo = src => { const u = new URL(share); u.searchParams.set("src", src); return u.href; };
    app.innerHTML = `
      <div class="car-layout">
        <article class="card car-detail">
          <a href="careers.html" class="car-back">← ${T("All positions")}</a>
          <h1>${esc(j.title)}</h1><div class="car-chips">${metaChips(j)}</div>
          <div class="car-facts">${salary(j) ? `<div><small>${T("Salary")}</small><b>${salary(j)}</b></div>` : ""}
            <div><small>${T("Apply by")}</small><b>${j.closing ? fmt(j.closing) : T("Open until filled")}</b></div></div>
          ${j.about ? `<h3>${T("About the role")}</h3><p class="car-about">${esc(j.about).replace(/\n/g, "<br>")}</p>` : ""}
          ${list("What you will do", j.responsibilities)}${list("What we are looking for", j.requirements)}${list("Nice to have", j.niceToHave)}${list("What we offer", j.benefits)}
          <div class="car-share"><b>${T("Share this job")}</b>
            <button type="button" class="btn btn-secondary btn-sm" id="copyLink">${T("Copy link")}</button>
            <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareTo("linkedin"))}">LinkedIn</a>
            <a class="btn btn-secondary btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(j.title + " — KII " + shareTo("whatsapp"))}">WhatsApp</a>
            <a class="btn btn-secondary btn-sm" href="mailto:?subject=${encodeURIComponent(j.title + " — KII")}&body=${encodeURIComponent(shareTo("email"))}">${T("Email")}</a></div>
        </article>
        <aside class="card car-apply" id="applyCard">
          <h2>${T("Apply for this position")}</h2>
          <div id="carAlert" class="alert alert-error hidden"></div>
          ${staticMode && !window.KII_CAREERS_EMAIL
            ? `<div class="car-empty"><b>${T("Online applications are temporarily unavailable.")}</b><p>${T("Please check back soon.")}</p></div>`
            : `<form id="applyForm" novalidate>
            <div class="field"><label>${T("Full name")} <span class="req">*</span></label><input type="text" name="name" maxlength="120" required autocomplete="name"></div>
            <div class="grid-2">
              <div class="field"><label>${T("Email")} <span class="req">*</span></label><input type="email" name="email" maxlength="160" required autocomplete="email"></div>
              <div class="field"><label>${T("Phone")} <span class="req">*</span></label><input type="tel" name="phone" maxlength="40" required autocomplete="tel"></div>
              <div class="field"><label>${T("Current city")}</label><input type="text" name="location" maxlength="120"></div>
              <div class="field"><label>${T("Years of relevant experience")}</label><select name="experience"><option value="">—</option>${["0-1", "1-3", "3-5", "5-10", "10+"].map(x => `<option>${x}</option>`).join("")}</select></div>
              <div class="field"><label>${T("LinkedIn profile")}</label><input type="url" name="linkedin" maxlength="300" placeholder="https://linkedin.com/in/…"></div>
              <div class="field"><label>${T("Portfolio or website")}</label><input type="url" name="portfolio" maxlength="300" placeholder="https://"></div>
              <div class="field"><label>${T("Expected monthly salary")} <span class="muted">(${T("Optional")})</span></label><input type="text" name="expectedSalary" maxlength="60"></div>
              <div class="field"><label>${T("Notice period")}</label><select name="noticePeriod"><option value="">—</option>${["Immediately", "2 weeks", "1 month", "2 months", "3 months or more"].map(x => `<option value="${x}">${T(x)}</option>`).join("")}</select></div>
            </div>
            <div class="field"><label>${T("How did you hear about this role?")}</label><select name="source">${["Careers page", "LinkedIn", "Facebook / Instagram", "University", "Referral from a friend", "Job board", "Other"].map(x => `<option ${x.toLowerCase().startsWith(String(qs.get("src") || "careers").toLowerCase()) ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></div>
            ${(j.questions || []).map((q, i) => `<div class="field"><label>${esc(q)} <span class="req">*</span></label><textarea name="q${i}" rows="3" maxlength="2000" required></textarea></div>`).join("")}
            <div class="field"><label>${T("CV / résumé")} <span class="req">*</span></label><input type="file" name="cv" accept=".pdf,.doc,.docx,.rtf,.odt" required><div class="hint">${T("PDF or Word, up to 5 MB")}</div></div>
            <div class="field"><label>${T("Cover letter")}</label><textarea name="coverLetter" rows="5" maxlength="6000" placeholder="${esc(T("Tell us why you are excited about this role and what you would bring to KII."))}"></textarea>
              <div class="hint">${T("Write it here, upload a file, or both.")}</div></div>
            <div class="field"><label>${T("Cover letter file")} <span class="muted">(${T("Optional")})</span></label><input type="file" name="coverFile" accept=".pdf,.doc,.docx,.rtf,.odt"></div>
            <div class="car-hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
            <label class="car-consent"><input type="checkbox" name="consent"> ${T("I agree that KII may store and process my application to assess it for this and similar roles, and delete it on request.")}</label>
            <button class="btn btn-block" id="applyBtn">${T(staticMode ? "Send application by email" : "Submit application")}</button>
            ${staticMode ? `<div class="hint" style="margin-top:8px">${T("Your email app will open with your application details — please attach your CV before sending.")}</div>` : ""}
          </form>`}
        </aside>
      </div>`;
    document.getElementById("copyLink").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(share); alert(T("Link copied.")); } catch { prompt(T("Copy link"), share); }
    });
    document.getElementById("applyForm")?.addEventListener("submit", e => submit(e, j));
  }

  const toB64 = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.onerror = rej; r.readAsDataURL(file); });
  async function submit(e, j) {
    e.preventDefault();
    const f = e.target, alertBox = document.getElementById("carAlert"), btn = document.getElementById("applyBtn");
    const fail = msg => { alertBox.textContent = T(msg); alertBox.classList.remove("hidden"); alertBox.scrollIntoView({ behavior: "smooth", block: "center" }); };
    alertBox.classList.add("hidden");
    const val = n => f[n].value.trim(), answers = (j.questions || []).map((_, i) => val("q" + i));
    if (!val("name") || !val("email") || !val("phone") || answers.some(a => !a)) return fail("Please complete all required fields.");
    if (!EMAIL.test(val("email"))) return fail("Please enter a valid email address.");
    const cv = f.cv.files[0], cover = f.coverFile.files[0];
    if (!cv) return fail("Please attach your CV.");
    if ([cv, cover].filter(Boolean).some(x => !EXT.test(x.name) || x.size > MAX)) return fail("Files must be PDF or Word documents up to 5 MB.");
    if (!f.consent.checked) return fail("Please accept the privacy notice.");
    btn.disabled = true; btn.textContent = T("Submitting…");
    const payload = { jobId: j.id, name: val("name"), email: val("email"), phone: val("phone"), location: val("location"), experience: f.experience.value,
      linkedin: val("linkedin"), portfolio: val("portfolio"), expectedSalary: val("expectedSalary"), noticePeriod: f.noticePeriod.value, source: f.source.value,
      coverLetter: val("coverLetter"), answers, consent: true, website: f.website.value };
    try {
      let ref;
      if (window.KIIServer?.enabled || REMOTE) {
        payload.files = [{ kind: "cv", name: cv.name, type: cv.type, data: await toB64(cv) }];
        if (cover) payload.files.push({ kind: "cover", name: cover.name, type: cover.type, data: await toB64(cover) });
        const r = window.KIIServer?.enabled ? await KIIServer.post("/api/apply", payload) : await apiPost("/api/apply", payload);
        if (!r.ok) throw new Error(r.json?.error || "Something went wrong. Please try again.");
        ref = r.json.ref;
      } else if (staticMode && window.KII_CAREERS_EMAIL) {
        /* static site without an application server: hand the application to the
           candidate's email client; they attach the files before sending */
        const lines = [
          `Position: ${j.title}${j.department ? " (" + j.department + ")" : ""}`,
          `Name: ${payload.name}`, `Email: ${payload.email}`, `Phone: ${payload.phone}`,
          payload.location && `City: ${payload.location}`,
          payload.experience && `Relevant experience: ${payload.experience} years`,
          payload.expectedSalary && `Expected monthly salary: ${payload.expectedSalary}`,
          payload.noticePeriod && `Notice period: ${payload.noticePeriod}`,
          payload.linkedin && `LinkedIn: ${payload.linkedin}`,
          payload.portfolio && `Portfolio: ${payload.portfolio}`,
          payload.source && `Heard via: ${payload.source}`,
          ...(j.questions || []).map((q, i) => `${q}\n${payload.answers[i] || ""}`),
          payload.coverLetter && `Cover letter:\n${payload.coverLetter}`,
          "", `ATTACHMENTS — please attach before sending: CV = ${cv.name}${cover ? `, cover letter = ${cover.name}` : ""}`,
        ].filter(x => x !== false && x != null && x !== "");
        location.href = `mailto:${encodeURIComponent(window.KII_CAREERS_EMAIL)}?subject=${encodeURIComponent(`Job application: ${j.title} — ${payload.name}`)}&body=${encodeURIComponent(lines.join("\n").slice(0, 8000))}`;
        done(null, j); return;
      } else ref = await saveLocally(payload, j, cv, cover);
      done(ref, j);
    } catch (err) {
      btn.disabled = false; btn.textContent = T("Submit application");
      fail(err.message || "Something went wrong. Please try again.");
    }
  }
  /* static demo: the application stays in this browser (staff opening the AMS in the same browser will see it) */
  async function saveLocally(p, j, cv, cover) {
    const list = JSON.parse(localStorage.getItem("kii_hr_candidates") || "[]");
    if (list.some(c => c.jobId === j.id && String(c.email).toLowerCase() === p.email.toLowerCase())) throw new Error("You have already applied for this position. We will be in touch.");
    const id = "cand_" + Math.random().toString(36).slice(2, 12), files = [];
    for (const [kind, file] of [["cv", cv], ["cover", cover]]) if (file) {
      const fid = `hr/cand/${id}/${kind}-${file.name}`;
      if (await KII.saveFile(fid, file)) files.push({ kind, fileId: fid, name: file.name, size: file.size });
    }
    const now = new Date().toISOString(), ref = `KII-${new Date().getFullYear()}-${id.slice(5, 10).toUpperCase()}`;
    const { website, consent, ...rest } = p;
    list.unshift({ ...rest, id, ref, jobTitle: j.title, email: p.email.toLowerCase(), files, stage: "Applied", appliedAt: now, consentAt: now, history: [{ stage: "Applied", at: now, by: "Candidate" }] });
    localStorage.setItem("kii_hr_candidates", JSON.stringify(list));
    return ref;
  }
  function done(ref, j) {
    document.getElementById("applyCard").innerHTML = `<div class="car-done"><div class="car-tick">✓</div><h2>${T(ref ? "Application received" : "Email draft prepared")}</h2>
      <p>${ref ? `${T("Thank you for applying. Your reference number is")} <b>${esc(ref)}</b>.`
        : T("Your email draft is ready — press Send in your email app, and remember to attach your CV file.")}</p>
      <h3>${T("What happens next")}</h3><ol><li>${T("Our team reviews every application carefully.")}</li><li>${T("If your profile matches, we will invite you to an interview.")}</li><li>${T("We aim to update every candidate, whatever the outcome.")}</li></ol>
      <a class="btn btn-secondary" href="careers.html">${T("See other positions")}</a></div>`;
    document.getElementById("applyCard").scrollIntoView({ behavior: "smooth" });
  }

  KIII.mountSwitcher(document.getElementById("langSwitch"));
  KIII.translatePage();
  window.addEventListener("kii:language", () => {
    const f = document.getElementById("applyForm"); /* never wipe a half-filled application */
    const typed = f && [...f.elements].some(x => (x.type === "file" ? x.files.length : x.tagName !== "SELECT" && x.type !== "checkbox" && x.value));
    if (!document.querySelector(".car-done") && !typed) render();
    KIII.translatePage();
  });
  load();
})();
