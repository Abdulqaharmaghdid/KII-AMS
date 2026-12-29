"use strict";

function salaryLetterhead(ctx, logo, reference) {
  ctx.save();
  const mark = document.createElement("canvas");
  mark.width = 1158;
  mark.height = Math.round(mark.width * logo.naturalHeight / logo.naturalWidth);
  const ink = mark.getContext("2d");
  ink.drawImage(logo, 0, 0, mark.width, mark.height);
  ink.globalCompositeOperation = "source-in";
  ink.fillStyle = "#124b90";
  ink.fillRect(0, 0, mark.width, mark.height);
  ctx.globalAlpha = 0.045;
  ctx.drawImage(mark, 104.5, 343 - mark.height / 6, 386, mark.height / 3);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#a9c5df";
  ctx.lineWidth = 0.5;
  ctx.strokeRect(15, 16, 565, 811);
  ctx.save();
  ctx.beginPath();
  ctx.rect(16, 17, 563, 809);
  ctx.clip();
  const wash = ctx.createLinearGradient(0, 0, 196, 0);
  wash.addColorStop(0, "rgba(25,93,168,.24)");
  wash.addColorStop(0.26, "rgba(25,93,168,.085)");
  wash.addColorStop(1, "rgba(25,93,168,0)");
  ctx.strokeStyle = wash;
  ctx.lineWidth = 0.36;
  const weave = new Path2D();
  for (let i = 0; i <= 52; i++) {
    for (let y = 16; y <= 827; y++) {
      const t = y * Math.PI / 103;
      const x = 23 + i * 2.9 + (6 + i * 0.65) * Math.sin(t + i * 0.12) + 4 * Math.sin(t * 3 - i * 0.25);
      if (y === 16) weave.moveTo(x, y);
      else weave.lineTo(x, y);
    }
  }
  ctx.stroke(weave);
  ctx.translate(595, 843);
  ctx.rotate(Math.PI);
  ctx.stroke(weave);
  ctx.restore();

  ctx.strokeStyle = "rgba(25,93,168,.29)";
  ctx.lineWidth = 0.38;
  for (const x of [28, 567]) {
    for (const y of [28, 813]) {
      ctx.beginPath();
      for (let j = 0; j <= 720; j++) {
        const t = j * Math.PI / 72, r = 7 + 3 * Math.cos(12 * t / 5);
        ctx.lineTo(x + r * Math.cos(t), y + r * Math.sin(t));
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#7198bc";
  ctx.font = "bold 3.8px Arial, sans-serif";
  ctx.textAlign = "center";
  const line = `KII  •  KURDISTAN INNOVATION INSTITUTE  •  ${reference}`;
  for (const x of [126, 297.5, 469]) ctx.fillText(line, x, 822, 160);
  ctx.restore();
}

async function salaryDocument(s, ytd) {
  const logo = new Image();
  logo.src = "asset/kii_logocl.png";
  await logo.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1785;
  canvas.height = 2526;
  const ctx = canvas.getContext("2d");
  ctx.scale(3, 3);
  const ink = "#242729", grey = "#565c60", light = "#f5f6f6", rule = "#d6d9da";
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function text(value, x, y, size = 10, color = ink, bold = false, width = 240, right = false) {
    ctx.font = `${bold ? 700 : 400} ${size}px Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = right ? "right" : "left";
    ctx.fillText(String(value || "—"), x, y, width);
  }
  function paragraph(value, x, y, size, color, width) {
    ctx.font = `${size}px Arial, sans-serif`;
    let line = "";
    for (const word of value.split(" ")) {
      if (ctx.measureText(line + word).width > width) {
        text(line.trim(), x, y, size, color, false, width);
        y += size + 4;
        line = "";
      }
      line += word + " ";
    }
    text(line.trim(), x, y, size, color, false, width);
  }
  const currency = s.currency || "USD", places = currency === "IQD" ? 0 : 2;
  const fmt = n => Number(n ?? 0).toLocaleString("en-US", { minimumFractionDigits: places, maximumFractionDigits: places });
  const period = hrDate(s.period + "-01").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  box(0, 0, 595, 842, "#fff");
  salaryLetterhead(ctx, logo, s.id);
  ctx.drawImage(logo, 37, 28, 124, 47);
  text("PRIVATE & CONFIDENTIAL", 557, 41, 9, ink, true, 240, true);
  text("Kurdistan Innovation Institute", 557, 57, 10, grey, false, 260, true);
  text("People & Culture   /   Payroll", 557, 72, 9, grey, false, 240, true);
  box(38, 90, 519, 0.7, rule);
  text("Salary statement", 38, 124, 21, ink, true);
  text(period, 557, 123, 15, ink, false, 230, true);
  text(`Reference  ${s.id}`, 38, 144, 9, grey, false, 320);
  text(Payslip.issued(s) ? `ISSUED   /   ${currency}` : `DRAFT   /   NOT ISSUED   /   ${currency}`, 557, 144, 9, grey, true, 190, true);
  box(38, 163, 519, 103, light);
  const fields = [["Employee", s.name], ["Employee ID", s.employeeNo || s.staffId], ["Employment status", s.employmentStatus],
    ["Department", s.department], ["Position", s.jobTitle], ["Payment date", s.paymentDate || s.paidAt?.slice(0, 10)]];
  fields.forEach(([label, value], i) => {
    const x = 51 + (i % 3) * 169, y = 183 + Math.floor(i / 3) * 45;
    text(label, x, y, 9, grey);
    text(value, x, y + 17, 11, ink, i === 0, 153);
  });
  function column(x, label, rows, total, amount) {
    text(label, x, 296, 12, ink, true);
    text(currency, x + 249, 296, 9, grey, false, 42, true);
    box(x, 304, 249, 0.7, grey);
    const step = 112 / Math.max(4, rows.length);
    rows.forEach(([name, n], i) => {
      const y = 305 + step * (i + 0.67);
      text(name, x, y, 10, ink, false, 149);
      text(fmt(n), x + 249, y, 10, ink, false, 94, true);
      box(x, 305 + step * (i + 1), 249, 0.5, rule);
    });
    box(x, 420, 249, 30, light);
    text(total, x + 7, 439, 10, ink, true, 132);
    text(fmt(amount), x + 242, 439, 11, ink, true, 99, true);
  }
  const compact = rows => rows.length <= 5 ? rows : [...rows.slice(0, 4), ["Additional items", rows.slice(4).reduce((n, r) => n + Number(r[1]), 0)]];
  const lines = rows => (rows || []).map(r => [r.name, r.amount]);
  column(38, "Earnings", compact([["Basic monthly salary", s.base], ["Overtime payment", s.overtime], ...lines(s.allowances),
    ...(s.bonus ? [["Bonus", s.bonus]] : [])]), "Total gross earnings", s.gross);
  column(308, "Deductions", compact(lines(s.deductions)), "Total deductions", s.totalDeductions);
  box(38, 470, 519, 1, ink);
  text("Net salary payable", 38, 502, 12, grey, true);
  text(`${currency}  ${fmt(s.net)}`, 557, 505, 22, ink, true, 280, true);
  paragraph(Payslip.words(s.net, currency), 38, 529, 10, grey, 519);
  box(38, 560, 519, 0.7, rule);
  text("Overtime details", 38, 590, 12, ink, true);
  const p = s.inputs;
  const details = [["Standard hours", p?.standard || s.standard], ["Hourly rate", s.hourlyRate != null ? fmt(s.hourlyRate) : null],
    ["Overtime hours", String(s.overtimeHours || 0)], ["Multiplier", (p || s).multiplier && `${(p || s).multiplier}×`], ["Payment", fmt(s.overtime)]];
  details.forEach(([label, value], i) => {
    text(label, 38 + i * 105, 614, 9, grey);
    text(value, 38 + i * 105, 631, 11, ink, false, 96);
  });
  if (p) text(p.override !== "" ? "Manual overtime adjustment applied" : p.rate !== "" ? "Custom hourly rate" :
    "Hourly rate shown rounded. Overtime uses the unrounded rate.", 38, 650, 8, grey, false, 518);
  if (s.base || ytd) {
    box(38, 675, 519, 58, light);
    text(`Annual summary (${currency})`, 50, 696, 11, ink, true);
    const cells = s.base ? [["Annual basic salary", s.base * 12]] : [];
    if (ytd) cells.push(["YTD gross", ytd[0]], ["YTD deductions", ytd[1]], ["YTD net", ytd[2]]);
    const gap = 495 / cells.length;
    cells.forEach(([label, n], i) => text(`${label}   ${fmt(n)}`, 50 + gap * i, 718, 10, ink, false, gap - 8));
  }
  if (s.replaces) text(`Replacement for ${s.replaces}`, 38, 750, 9, grey, false, 510);
  box(38, 762, 519, 0.7, rule);
  paragraph("This is a computer-generated salary statement issued by Kurdistan Innovation Institute (KII). No handwritten signature is required. This document is confidential and intended solely for the named employee.", 38, 782, 9, grey, 519);
  return canvas;
}

async function salaryPdf(canvas) {
  const jpeg = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.97));
  if (!jpeg) throw Error("Could not encode the payslip.");
  const parts = ["%PDF-1.4\n"], offsets = [0];
  let length = parts[0].length;
  function object(...chunks) {
    offsets.push(length);
    for (const part of [`${offsets.length - 1} 0 obj\n`, ...chunks, "\nendobj\n"]) {
      parts.push(part);
      length += typeof part === "string" ? part.length : part.size;
    }
  }
  object("<< /Type /Catalog /Pages 2 0 R >>");
  object("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>");
  object(`<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.size} >>\nstream\n`, jpeg, "\nendstream");
  const draw = "q 595.276 0 0 841.89 0 0 cm /Sheet Do Q\n";
  object(`<< /Length ${draw.length} >>\nstream\n${draw}endstream`);
  parts.push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`, ...offsets.slice(1).map(n => `${String(n).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}

async function showSalary(slip, download = false, unsaved = false) {
  try {
    let s = slip, ytd;
    if (!s || !(hrSeesPay() || (s.staffId === staff.id && Payslip.issued(s)))) throw Error("Payslip unavailable.");
    if (!unsaved && window.KIIServer?.enabled) {
      await KIIServer.flush();
      const r = await KIIServer.post("/api/payslip", { id: s.id, download });
      if (!r.ok) throw Error("Cannot access this payslip. Refresh and check your sign-in.");
      ({ slip: s, ytd } = r.json);
    } else if (!unsaved) {
      ytd = Payslip.yearTotals(s, hrGet(HRK.SLIPS));
      amsAudit(staff.name, download ? "Payslip download" : "Payslip view", s.id);
    }
    const page = await salaryDocument(s, ytd);
    if (download) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await salaryPdf(page));
      a.download = `KII-${Payslip.issued(s) ? "" : "DRAFT-"}${s.id.replace(/[^\w.-]/g, "_")}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      return;
    }
    const modal = document.createElement("dialog");
    modal.className = "salary-preview";
    modal.setAttribute("aria-label", "Payslip preview");
    modal.innerHTML = `<div class="page-head-row"><button class="abtn sm">Download PDF</button><button class="abtn ghost sm">Close</button></div>`;
    page.setAttribute("aria-label", `${s.name}, ${s.period}, net salary ${s.net} ${s.currency}`);
    modal.append(page);
    modal.querySelector("button").onclick = () => showSalary(s, true, unsaved);
    modal.querySelector(".ghost").onclick = () => modal.close();
    modal.onclose = () => modal.remove();
    document.body.append(modal);
    modal.showModal();
  } catch (error) { alert(error.message); }
}
