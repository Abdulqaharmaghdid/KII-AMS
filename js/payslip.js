"use strict";

const Payslip = (() => {
  function units(value, precision = 2) {
    const [whole, fraction = ""] = String(value ?? "").split(".");
    if (!/^\d{1,10}(\.\d+)?$/.test(String(value)) || fraction.length > precision)
      throw Error(`Enter a non-negative number with at most ${precision} decimal places.`);
    return BigInt(whole + fraction.padEnd(precision, "0"));
  }
  const round = (n, d) => (n + d / 2n) / d;
  const money = n => {
    if (n > 999999999999n) throw Error("Amount exceeds the payroll limit.");
    return Number(n) / 100;
  };
  function calculate(p) {
    const base = units(p.base), standard = units(p.standard), hours = units(p.hours), multiplier = units(p.multiplier, 4);
    if (!standard || !multiplier) throw Error("Standard hours and multiplier must be positive.");
    const custom = p.rate !== "";
    const rate = custom ? units(p.rate, 4) : null;
    const calculated = custom ? round(rate * hours * multiplier, 100000000n) : round(base * hours * multiplier, standard * 10000n);
    const manual = p.override !== "";
    if (manual && (typeof p.reason !== "string" || !p.reason.trim())) throw Error("Enter the reason for the overtime override.");
    const overtime = manual ? units(p.override) : calculated;
    const allowance = units(p.allowance), gross = base + allowance + overtime;
    const lines = [["Social security", p.ss], ["Income tax", p.tax], ["Unpaid leave", p.unpaid], ["Other deductions", p.other]];
    const total = lines.reduce((n, [, v]) => n + units(v), 0n);
    if (total > gross) throw Error("Deductions cannot exceed gross earnings.");
    const employer = round(base * units(p.employerRate, 4), 1000000n);
    return { currency: "USD", base: money(base), overtimeHours: Number(p.hours),
      hourlyRate: custom ? Number(p.rate) : Number(round(base * 10000n, standard)) / 10000,
      overtime: money(overtime), calculatedOvertime: money(calculated), bonus: 0,
      allowances: [{ name: "Other allowances", amount: money(allowance) }],
      deductions: lines.map(([name, amount]) => ({ name, amount: Number(amount) })),
      otherDeduction: Number(p.other), gross: money(gross), totalDeductions: money(total), net: money(gross - total),
      employerSS: money(employer), employerCost: money(gross + employer) };
  }
  const issued = s => ["Issued", "Paid"].includes(s.status);
  function current(list) {
    const replaced = new Set(list.filter(issued).map(s => s.replaces).filter(Boolean));
    return list.filter(s => !replaced.has(s.id));
  }
  function yearTotals(s, list) {
    if (!issued(s)) return null;
    const year = s.period.slice(0, 4);
    const rows = current(list.filter(r => r.staffId === s.staffId && issued(r) && r.period.startsWith(year) &&
      r.period <= s.period && r.issuedAt && r.issuedAt <= s.issuedAt && (r.period !== s.period || r.id === s.id)));
    if (rows.length !== Number(s.period.slice(5)) || new Set(rows.map(r => r.period)).size !== rows.length ||
      rows.some(r => r.currency !== s.currency || ![r.gross, r.totalDeductions, r.net].every(Number.isFinite))) return null;
    return ["gross", "totalDeductions", "net"].map(key => rows.reduce((sum, r) => sum + Math.round(r[key] * 100), 0) / 100);
  }
  function words(amount, currency) {
    const small = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
    const tens = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
    function say(n) {
      if (n < 20) return small[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? "-" + small[n % 10] : "");
      for (const [d, label] of [[1e9, "billion"], [1e6, "million"], [1000, "thousand"], [100, "hundred"]])
        if (n >= d) return `${say(Math.floor(n / d))} ${label}` + (n % d ? " " + say(n % d) : "");
    }
    const cents = Math.round(Math.abs(amount) * 100), n = Math.floor(cents / 100);
    const text = (amount < 0 ? "minus " : "") + say(n) + (currency === "IQD" ? " Iraqi dinar" : " US dollar") +
      (n === 1 ? "" : "s") + (currency === "IQD" ? "" : ` and ${say(cents % 100)} cent${cents % 100 === 1 ? "" : "s"}`);
    return text[0].toUpperCase() + text.slice(1);
  }
  return { calculate, issued, current, yearTotals, words };
})();
if (typeof module !== "undefined") module.exports = Payslip;
