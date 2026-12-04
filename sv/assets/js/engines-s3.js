ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatumet är efter slutdatumet." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " arbetsdag" : " arbetsdagar"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Från " + fmtDate(r.start) + " till " + fmtDate(r.end) + " det finns " + r.total + " dagar totalt, " + r.weekend + " av dem helgdagar, vilket lämnar " + r.business + " arbetsdagar."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Affärsdagar: " + r.business;
ctx.legendB.textContent = "Helgdagar: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Stapel som visar arbetsdagarna av de totala dagarna");
renderTable(ctx.breakBody, [
["Startdatum", fmtDate(r.start)],
["Slutdatum", fmtDate(r.end)],
["Totala dagar (båda slutdatumen räknade)", "" + r.total],
["Helgdagar", "" + r.weekend],
["Affärsdagar (ditt resultat)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Längder måste vara mer än noll." }],
["width", { min: 0, rangeMsg: "Längder måste vara mer än noll." }],
["depth", { min: 0, rangeMsg: "Längder måste vara mer än noll." }],
["waste", { min: 0, max: 100, rangeMsg: "Spillet måste vara mellan 0 % och 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Längder måste vara mer än noll." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " m³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Plattan behöver " + fmtNum(r.withWaste, 2) + " m³ betong med spill inräknat, vilket är " + r.bags + " säckar på 25 kg och väger " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volym att beställa: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volym utan spill: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Stapel som visar volymen att beställa av 5 kubikmeter");
renderTable(ctx.breakBody, [
["Volym utan spill", fmtNum(r.vol, 2) + " m³"],
["Volym med spill (ditt resultat)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg-säckar behövs", "" + r.bags],
["Betongens vikt", fmtNum(r.weight, 2) + " kg"]
]);
}
};
ENGINES["countdown"] = {
compute: function (vals) {
var t = dateField(vals, "target");
if (!t.ok) return t;
var target = t.value;
var fromRaw = vals.from == null ? "" : String(vals.from).trim();
var from, fromMidnight;
if (fromRaw === "") {
var now = new Date();
from = now;
fromMidnight = false;
} else {
var f = parseDate(fromRaw);
if (!f) return { ok: false, state: "invalid", message: "Det datumet är inte giltigt. Använd datumväljaren." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Måldatumet är i det förflutna." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dagar, " + r.hours + " timmar, " + r.minutes + " minuter, " + r.seconds + " sekunder";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tills " + fmtDate(r.target) + " det finns " + r.days + " dagar, " + r.hours + " timmar, " + r.minutes + " minuter och " + r.seconds + " sekunder kvar. Uppdatera sidan för att uppdatera nedräkningen."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dagar kvar: " + r.days;
ctx.legendB.textContent = "Måldatum: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Stapel som visar dagarna kvar av ett år");
renderTable(ctx.breakBody, [
["Måldatum", fmtDate(r.target)],
["Dagar kvar", "" + r.days],
["Veckor kvar", fmtNum(r.days / 7, 2)],
["Timmar kvar totalt", fmtNum(r.days * 24 + r.hours, 0)],
["Tid kvar (ditt resultat)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Satser måste vara mellan 0 % och 100 %." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Satser måste vara mellan 0 % och 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "Löptiden måste vara mellan 1 och 50 år." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var fPay = loanPayment(v.loan, v.fixed_rate / 100, months);
var vPay = loanPayment(v.loan, v.variable_rate / 100, months);
return { state: "ok", loan: v.loan, months: months,
fixedPay: fPay, varPay: vPay,
fixedTotal: fPay * months, varTotal: vPay * months };
},
format: function (r) {
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Båda lånen kostar lika mycket: $" + fmtNum(r.fixedTotal, 2) + " totalt.";
if (r.fixedTotal < r.varTotal) return "Fast är billigare med $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Rörlig är billigare med $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fasta kostnader " + fmtMoney("USD", r.fixedTotal) + " totalt och rörliga kostnader " + fmtMoney("USD", r.varTotal) + " totalt över " + r.months + " månader, om den rörliga satsen aldrig rör sig."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fast total: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Rörlig total: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Stapel som visar den billigare totalen av den dyrare totalen");
renderTable(ctx.breakBody, [
["Fast månadsbetalning", fmtMoney("USD", r.fixedPay)],
["Rörlig månadsbetalning", fmtMoney("USD", r.varPay)],
["Fast totalkostnad", fmtMoney("USD", r.fixedTotal)],
["Rörlig totalkostnad", fmtMoney("USD", r.varTotal)],
["Skillnad (ditt resultat)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["costs", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["hours", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " i timmen"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "För att täcka " + fmtMoney("USD", r.total) + " över " + fmtNum(r.hours, 2) + " fakturerbara timmar, ta " + fmtMoney("USD", r.rate) + " i timmen."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Målinkomst: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Företagskostnader: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Stapel som visar målinkomsten av den årliga totalen att täcka");
renderTable(ctx.breakBody, [
["Målårsinkomst", fmtMoney("USD", r.salary)],
["Årliga företagskostnader", fmtMoney("USD", r.costs)],
["Årlig total att täcka", fmtMoney("USD", r.total)],
["Fakturerbara timmar", fmtNum(r.hours, 2)],
["Timlön (ditt resultat)", fmtMoney("USD", r.rate) + " i timmen"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["rate", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Betalningsdatumet är före förfallodatumet, så ingen sen ränta är skyldig." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktura till " + fmtNum(r.rate, 2) + " % om året, betalt " + r.days + " dagar sena, är skyldig " + fmtMoney("USD", r.interest) + " i ränta."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dagar sena: " + r.days;
ctx.legendB.textContent = "Ränta: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Stapel som visar de sena dagarna av ett år");
renderTable(ctx.breakBody, [
["Fakturabelopp", fmtMoney("USD", r.amount)],
["Årlig ränta", fmtNum(r.rate, 2) + "%"],
["Dagar sena", "" + r.days],
["Ränta skyldig (ditt resultat)", fmtMoney("USD", r.interest)],
["Totalt att betala (faktura + ränta)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["a_bonus", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["a_benefits", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["b_salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["b_bonus", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["b_benefits", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Båda erbjudandena är lika: $" + fmtNum(r.aTotal, 2) + " vardera.";
if (r.aTotal > r.bTotal) return "Erbjudande A är bättre med $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Erbjudande B är bättre med $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Erbjudande A är värt $" + fmtNum(r.aTotal, 2) + " om året och Erbjudande B är värt $" + fmtNum(r.bTotal, 2) + " om året."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Erbjudande A totalt: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Erbjudande B totalt: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar det bättre erbjudandet av de två totalerna");
renderTable(ctx.breakBody, [
["Erbjudande A: lön", fmtMoney("USD", r.a.a_salary)],
["Erbjudande A: bonus + förmåner", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Erbjudande A totalt (ditt resultat)", fmtMoney("USD", r.aTotal)],
["Erbjudande B: lön", fmtMoney("USD", r.b.b_salary)],
["Erbjudande B: bonus + förmåner", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Erbjudande B totalt", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["rate", { min: 0, max: 100, rangeMsg: "Satser måste vara mellan 0 % och 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "Löptiden måste vara mellan 1 och 50 år." }],
["extra", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var basePay = loanPayment(v.loan, v.rate / 100, months);
var base = simLoan(v.loan, v.rate / 100, basePay);
var over = simLoan(v.loan, v.rate / 100, basePay + v.extra);
return { state: "ok", loan: v.loan, rate: v.rate, term: v.term, extra: v.extra,
basePay: basePay, baseMonths: base.months, baseInterest: base.interest,
newMonths: over.months, newInterest: over.interest,
saved: base.interest - over.interest, monthsSaved: base.months - over.months };
},
format: function (r) { return fmtMoney("USD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Betalar " + fmtMoney("USD", r.extra) + " extra i månaden sparar " + fmtMoney("USD", r.saved) + " i ränta och avslutar lånet " + r.monthsSaved + " månader tidigare."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Ränta sparad: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Ränta utan extra betalningar: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Stapel som visar räntan som sparats av räntan utan extra betalningar");
renderTable(ctx.breakBody, [
["Normal månadsbetalning", fmtMoney("USD", r.basePay)],
["Månader utan extra betalningar", "" + r.baseMonths],
["Ränta utan extra betalningar", fmtMoney("USD", r.baseInterest)],
["Månader med extra betalningar", "" + r.newMonths],
["Ränta med extra betalningar", fmtMoney("USD", r.newInterest)],
["Ränta sparad (ditt resultat)", fmtMoney("USD", r.saved)],
["Månader sparade", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["hours", { min: 0, max: 168, rangeMsg: "Timmar i en vecka måste vara mellan 0 och 168." }]]);
if (!n.ok) return n;
var v = n.values;
var country = vals.country || "us";
var otHours, pay;
if (country === "au") {
otHours = Math.max(0, v.hours - 38);
pay = Math.min(otHours, 2) * 1.5 * v.rate + Math.max(0, otHours - 2) * 2 * v.rate;
} else {
otHours = Math.max(0, v.hours - 40);
pay = otHours * 1.5 * v.rate;
}
return { state: "ok", country: country, rate: v.rate, hours: v.hours,
otHours: otHours, pay: pay, ordinary: Math.min(v.hours, country === "au" ? 38 : 40) };
},
format: function (r) { return fmtMoney("USD", r.pay); },
render: function (ctx, r) {
var otRate = 1.5 * r.rate;
var sent;
if (r.country === "au") {
var first2 = Math.min(r.otHours, 2), rest = Math.max(0, r.otHours - 2);
if (rest > 0) {
sent = "I Australien, " + fmtNum(r.otHours, 2) + " övertidstimmar betalar " + fmtMoney("USD", r.pay) + ": den första " + fmtNum(first2, 2) + " timmar till " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") och den andra " + fmtNum(rest, 2) + " timmar till " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "I Australien, " + fmtNum(r.otHours, 2) + " övertidstimmar till " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betalar " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "I USA, " + fmtNum(r.otHours, 2) + " övertidstimmar till " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betalar " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Övertidstimmar: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Vanliga timmar: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar övertidstimmar av de arbetade timmarna");
renderTable(ctx.breakBody, [
["Timlön", fmtMoney("USD", r.rate)],
["Övertidssats", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Totala timmar arbetade", fmtNum(r.hours, 2)],
["Vanliga timmar", fmtNum(r.ordinary, 2)],
["Övertidstimmar", fmtNum(r.otHours, 2)],
["Övertidslön (ditt resultat)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["coats", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["coverage", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["waste", { min: 0, max: 100, rangeMsg: "Spillet måste vara mellan 0 % och 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "För " + fmtNum(r.area, 2) + " m² med " + fmtNum(r.coats, 2) + " strykningar du behöver " + fmtNum(r.litres, 2) + " liter färg, vilket är " + r.tins + " burkar på 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Färg behövs: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Burkar på 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Stapel som visar litrarna som behövs av 20 liter");
renderTable(ctx.breakBody, [
["Väggarea", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Färg för en strykning", fmtNum(r.perCoat, 2) + " liter"],
["Färg behövs (ditt resultat)", fmtNum(r.litres, 2) + " liter"],
["5-litersburkar behövs", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["weeks", { min: 0, max: 52, rangeMsg: "Veckor ledighet måste vara mellan 0 och 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Lönesatsen kan inte vara mer än 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
var weekly = v.salary / 52;
var total = weekly * v.weeks * v.pay_rate / 100;
return { state: "ok", salary: v.salary, weeks: v.weeks, payRate: v.pay_rate,
weekly: weekly, total: total };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Veckolön " + fmtMoney("USD", r.weekly) + " för " + fmtNum(r.weeks, 2) + " veckor till " + fmtNum(r.payRate, 2) + " % ger " + fmtMoney("USD", r.total) + " för ledigheten."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Ledighetslön: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Årslön: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Stapel som visar ledighetslönen av årslönen");
renderTable(ctx.breakBody, [
["Årslön", fmtMoney("USD", r.salary)],
["Veckolön", fmtMoney("USD", r.weekly)],
["Veckor ledighet", fmtNum(r.weeks, 2)],
["Lönesats", fmtNum(r.payRate, 2) + "%"],
["Total ledighetslön (ditt resultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Det lösenordet är över 128 tecken, vilket inte kan kontrolleras här." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Mycket svag" : (entropy < 36 ? "Svag" : (entropy < 60 ? "Medel" : (entropy < 80 ? "Starkt" : "Mycket starkt")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bitar)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Det här lösenordet är " + r.band + " med " + r.bits + " bitar entropi. Det kontrollerades bara i din webbläsare och skickades aldrig någonstans."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Styrka: " + r.band + " (" + r.bits + " bitar)";
ctx.legendB.textContent = "Längd: " + r.length + " tecken";
ctx.bar.setAttribute("aria-label", "Stapel som visar entropin av 128 bitar");
renderTable(ctx.breakBody, [
["Lösenordslängd", "" + r.length + " tecken"],
["Gemener (a-z)", r.hasLower ? "Ja (+26)" : "No"],
["Versaler (A-Z)", r.hasUpper ? "Ja (+26)" : "No"],
["Siffror (0-9)", r.hasDigit ? "Ja (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ja (+33)" : "No"],
["Teckenuppsättningsstorlek", "" + r.pool],
["Entropi (ditt resultat)", r.bits + " bitar"],
["Uppskattad tid att knäcka", crackTimeText(r.crackSec)]
]);
}
};
ENGINES["pregnancy-planner"] = {
compute: function (vals) {
var d = needDates(vals, ["lmp"]);
if (!d.ok) return d;
var lmp = d.values.lmp;
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Den första dagen av den sista mensen kan inte vara i framtiden." };
var due = addDays(lmp, 280);
return { state: "ok", lmp: lmp, due: due,
t1end: addDays(lmp, 97), t2end: addDays(lmp, 195),
scan12: addDays(lmp, 84), scan20: addDays(lmp, 140),
fullTerm: addDays(lmp, 259),
progress: Math.max(0, Math.min(100, daysBetween(lmp, today) / 280 * 100)) };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Det beräknade förlossningsdatumet är " + fmtDate(r.due) + ", 280 dagar efter den första dagen av den sista mensen. Detta är bara en uppskattning, inte medicinsk rådgivning."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Beräknat förlossningsdatum: " + fmtDate(r.due);
ctx.legendB.textContent = "Första dagen av sista mensen: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Stapel som visar veckorna som gått av 40 veckor");
renderTable(ctx.breakBody, [
["Första dagen av sista mensen", fmtDate(r.lmp)],
["12-veckors ultraljud (cirka)", fmtDate(r.scan12)],
["20-veckors ultraljud (cirka)", fmtDate(r.scan20)],
["Första trimestern slutar (13 veckor, 6 dagar)", fmtDate(r.t1end)],
["Andra trimestern slutar (27 veckor, 6 dagar)", fmtDate(r.t2end)],
["Fullgången (37 veckor)", fmtDate(r.fullTerm)],
["Beräknat förlossningsdatum (ditt resultat)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["worked", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["year_days", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Arbetade dagar kan inte vara fler än arbetsdagarna under året." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dagar"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Med " + fmtNum(r.worked, 2) + " av " + fmtNum(r.yearDays, 2) + " arbetsdagar gjorda, du har tjänat in " + fmtNum(r.earned, 2) + " dagar av din " + fmtNum(r.allowance, 2) + "-dagars tillägg."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Dagar intjänade: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dagar kvar att tjäna in: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar dagarna som tjänats in av det årliga tillägget");
renderTable(ctx.breakBody, [
["Årligt tillägg", fmtNum(r.allowance, 2) + " dagar"],
["Arbetsdagar gjorda", fmtNum(r.worked, 2)],
["Arbetsdagar under året", fmtNum(r.yearDays, 2)],
["Dagar intjänade (ditt resultat)", fmtNum(r.earned, 2) + " dagar"],
["Dagar kvar att tjäna in", fmtNum(r.allowance - r.earned, 2) + " dagar"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Åldern måste vara mellan 16 och 100." }],
["years", { min: 0, max: 60, rangeMsg: "Tjänsteåren måste vara mellan 0 och 60." }],
["weekly_pay", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Lagstadgad uppsägningsersättning kräver minst 2 hela tjänsteår." };
var yrs = Math.min(Math.floor(v.years), 20);
var weeks = 0, under22 = 0, mid = 0, over41 = 0;
for (var k = 0; k < yrs; k++) {
var a = Math.floor(v.age) - k;
if (a <= 22) { weeks += 0.5; under22++; }
else if (a <= 41) { weeks += 1; mid++; }
else { weeks += 1.5; over41++; }
}
var capped = Math.min(v.weekly_pay, 751);
return { state: "ok", age: v.age, years: v.years, weeklyPay: v.weekly_pay,
capped: capped, weeks: weeks, under22: under22, mid: mid, over41: over41,
total: weeks * capped };
},
format: function (r) { return fmtMoney("GBP", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.weeks, 2) + " veckors lön till " + fmtMoney("GBP", r.capped) + " i veckan ger lagstadgad uppsägningsersättning på " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Veckor med lön: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Mest någon kan få: 30 veckor";
ctx.bar.setAttribute("aria-label", "Stapel som visar veckorna med lön av 30-veckorsmaximumet");
renderTable(ctx.breakBody, [
["År under 22 (0.5 vecka vardera)", "" + r.under22],
["År i åldern 22 till 40 (1 vecka vardera)", "" + r.mid],
["År i åldern 41 eller äldre (1.5 veckor vardera)", "" + r.over41],
["Totala veckor med lön", fmtNum(r.weeks, 2)],
["Veckolön använd (begränsad till £751.00)", fmtMoney("GBP", r.capped)],
["Lagstadgad uppsägningsersättning (ditt resultat)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australien", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Den " + fmtNum(r.salary, 2) + " i varje valuta, Storbritannien lämnar £" + fmtNum(r.uk, 2) + ", USA lämnar $" + fmtNum(r.us, 2) + ", Australien lämnar A$" + fmtNum(r.au, 2) + " och Kanada lämnar C$" + fmtNum(r.ca, 2) + ". Detta är endast en uppskattning, inte professionell rådgivning."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Bästa nettolön: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Bruttolön: " + fmtNum(r.salary, 2) + " i varje valuta";
ctx.bar.setAttribute("aria-label", "Stapel som visar den bästa nettolönen av bruttolönen");
renderTable(ctx.breakBody, [
["Storbritanniens nettolön", "£" + fmtNum(r.uk, 2)],
["USA:s nettolön", "$" + fmtNum(r.us, 2)],
["Australiens nettolön", "A$" + fmtNum(r.au, 2)],
["Kanadas nettolön", "C$" + fmtNum(r.ca, 2)],
["Högsta nettolön (ditt resultat)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["sacrifice", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det bortväxlade beloppet kan inte vara mer än lönen." };
var before = auTax(v.salary) + auLevy(v.salary);
var after = auTax(v.salary - v.sacrifice) + auLevy(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: before, taxAfter: after,
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after,
superIn: v.sacrifice * 0.85 };
},
format: function (r) { return fmtMoney("AUD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bortväxlar " + fmtMoney("AUD", r.sacrifice) + " sparar " + fmtMoney("AUD", r.saved) + " i skatt; nettolönen sjunker till " + fmtMoney("AUD", r.takeAfter) + " och " + fmtMoney("AUD", r.superIn) + " går till super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skatt sparad: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Bortväxlat: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Stapel som visar skatten som sparats av det bortväxlade beloppet");
renderTable(ctx.breakBody, [
["Skatt på hela lönen", fmtMoney("AUD", r.taxBefore)],
["Skatt efter växlingen", fmtMoney("AUD", r.taxAfter)],
["Skatt sparad (ditt resultat)", fmtMoney("AUD", r.saved)],
["Nettolön före", fmtMoney("AUD", r.takeBefore)],
["Nettolön efter", fmtMoney("AUD", r.takeAfter)],
["Belopp till super (efter 15 % fondskatt)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["sacrifice", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det bortväxlade beloppet kan inte vara mer än lönen." };
var before = ukTax(v.salary) + ukNI(v.salary);
var after = ukTax(v.salary - v.sacrifice) + ukNI(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: ukTax(v.salary), taxAfter: ukTax(v.salary - v.sacrifice),
niBefore: ukNI(v.salary), niAfter: ukNI(v.salary - v.sacrifice),
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after };
},
format: function (r) { return fmtMoney("GBP", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bortväxlar " + fmtMoney("GBP", r.sacrifice) + " sparar " + fmtMoney("GBP", r.saved) + " i skatt och National Insurance; nettolönen sjunker till " + fmtMoney("GBP", r.takeAfter) + " och " + fmtMoney("GBP", r.sacrifice) + " går till din pension."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skatt och National Insurance sparade: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Bortväxlat: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Stapel som visar besparingen av det bortväxlade beloppet");
renderTable(ctx.breakBody, [
["Inkomstskatt före", fmtMoney("GBP", r.taxBefore)],
["National Insurance före", fmtMoney("GBP", r.niBefore)],
["Inkomstskatt efter", fmtMoney("GBP", r.taxAfter)],
["National Insurance efter", fmtMoney("GBP", r.niAfter)],
["Totalt sparat (ditt resultat)", fmtMoney("GBP", r.saved)],
["Nettolön efter", fmtMoney("GBP", r.takeAfter)],
["Belopp till pension", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var entry = SALES_RATES[vals.state] || ["Unknown", 0];
var tax = n.values.price * entry[1] / 100;
return { state: "ok", price: n.values.price, name: entry[0], rate: entry[1], tax: tax };
},
format: function (r) { return fmtMoney("USD", r.tax); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "På en " + fmtMoney("USD", r.price) + " köp om " + r.name + " grundförsäljningsskatten är " + fmtMoney("USD", r.tax) + ", så totalen är " + fmtMoney("USD", r.price + r.tax) + ". Läns- och stadsskatt kan lägga till mer."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Grundförsäljningsskatt: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Pris före skatt: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Stapel som visar grundförsäljningsskatten av totalen att betala");
renderTable(ctx.breakBody, [
["Pris före skatt", fmtMoney("USD", r.price)],
["Grundsatser i " + r.name, fmtNum(r.rate, 3) + "%"],
["Grundförsäljningsskatt (ditt resultat)", fmtMoney("USD", r.tax)],
["Totalt att betala", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Satser måste vara mellan 0 % och 100 %." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Satser måste vara mellan 0 % och 100 %." }],
["months", { min: 1, max: 600, rangeMsg: "Månader måste vara mellan 1 och 600." }]]);
if (!n.ok) return n;
var v = n.values;
var m = Math.round(v.months);
var loanSaved = v.amount * (v.loan_rate / 100 / 12) * m * (m - 1) / 2;
var iSav = v.savings_rate / 100 / 12;
var savInt = iSav === 0 ? 0 : v.amount * (Math.pow(1 + iSav, m) - 1) / iSav - v.amount * m;
return { state: "ok", amount: v.amount, months: m,
loanSaved: loanSaved, savInt: savInt };
},
format: function (r) {
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Båda valen är lika: $" + fmtNum(r.loanSaved, 2) + " vunnit hur som helst.";
if (r.loanSaved > r.savInt) return "Att betala lånet vinner med $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Att spara vinner med $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Över " + r.months + " månader, att betala lånet sparar " + fmtMoney("USD", r.loanSaved) + " i ränta och sparande ger " + fmtMoney("USD", r.savInt) + " i ränta."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Låneränta sparad: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Sparränta tjänad: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Stapel som visar det vinnande valet av de två vinsterna");
renderTable(ctx.breakBody, [
["Månadsbelopp", fmtMoney("USD", r.amount)],
["Månader jämförda", "" + r.months],
["Låneränta sparad", fmtMoney("USD", r.loanSaved)],
["Sparränta tjänad", fmtMoney("USD", r.savInt)],
["Vinnare (ditt resultat)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Timmar kan inte vara negativa." }],
["day_rate", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["night_hours", { min: 0, rangeMsg: "Timmar kan inte vara negativa." }],
["night_rate", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["weekend_hours", { min: 0, rangeMsg: "Timmar kan inte vara negativa." }],
["weekend_rate", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }]]);
if (!n.ok) return n;
var v = n.values;
var day = v.day_hours * v.day_rate;
var night = v.night_hours * v.night_rate;
var wk = v.weekend_hours * v.weekend_rate;
return { state: "ok", day: day, night: night, weekend: wk,
total: day + night + wk, v: v };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dagslön " + fmtMoney("USD", r.day) + " + nattlön " + fmtMoney("USD", r.night) + " + helglön " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " för skiftet."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Dagslön: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Natt- + helglön: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Stapel som visar dagslönen av den totala skiftlönen");
renderTable(ctx.breakBody, [
["Dagslön (" + fmtNum(r.v.day_hours, 2) + " timmar)", fmtMoney("USD", r.day)],
["Nattlön (" + fmtNum(r.v.night_hours, 2) + " timmar)", fmtMoney("USD", r.night)],
["Helglön (" + fmtNum(r.v.weekend_hours, 2) + " timmar)", fmtMoney("USD", r.weekend)],
["Total lön (ditt resultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Den väckningstiden är inte giltig. Använd timmar och minuter." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minuter att somna måste vara mellan 0 och 120." }]]);
if (!n.ok) return n;
var fall = n.values.fall_asleep;
var bed = {};
[4, 5, 6].forEach(function (c) { bed[c] = fmtTime(wake - fall - c * 90); });
return { state: "ok", wake: raw, fall: fall, bed: bed };
},
format: function (r) { return r.bed[5]; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "För att vakna " + r.wake + " efter 5 sömncykler på 90 minuter, gå och lägg dig " + r.bed[5] + ". För 6 cykler, gå och lägg dig " + r.bed[6] + ", och för 4 cykler vid " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Bästa läggdags (5 cykler, 7.5 timmar): " + r.bed[5];
ctx.legendB.textContent = "6 cykler (9 timmar): " + r.bed[6] + "  |  4 cykler (6 timmar): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Stapel som visar 7.5 timmars sömn av 9 timmar");
renderTable(ctx.breakBody, [
["Väckningstid", r.wake],
["Minuter att somna", "" + Math.round(r.fall)],
["Läggdags för 6 cykler (9 timmar)", r.bed[6]],
["Läggdags för 5 cykler (7.5 timmar, ditt resultat)", r.bed[5]],
["Läggdags för 4 cykler (6 timmar)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Steg måste vara mellan 0 och 100,000 om dagen." }],
["weight", { min: 20, max: 300, rangeMsg: "Vikten måste vara mellan 20 och 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " kalorier"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " steg vid " + fmtNum(r.weight, 2) + " kg bränner cirka " + r.kcal + " kalorier. Detta är bara en allmän vägledning, inte medicinsk rådgivning."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Kalorier brända: " + r.kcal;
ctx.legendB.textContent = "Steg: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Stapel som visar stegen av 10,000 steg");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Kroppsvikt", fmtNum(r.weight, 2) + " kg"],
["Kalorier för 5,000 steg", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorier för 10,000 steg", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorier för 15,000 steg", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Kalorier brända (ditt resultat)", r.kcal + " kalorier"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Det är inte en giltig IPv4-adress. Använd fyra tal från 0 till 255, separerade med punkter." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Det är inte en giltig IPv4-adress. Använd fyra tal från 0 till 255, separerade med punkter." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Det är inte en giltig IPv4-adress. Använd fyra tal från 0 till 255, separerade med punkter." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Prefixlängden måste vara från 0 till 32." }]]);
if (!n.ok) return n;
var prefix = Math.floor(n.values.prefix);
var addr = ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
var network = (addr & mask) >>> 0;
var broadcast = (network | (~mask >>> 0)) >>> 0;
var hosts;
if (prefix === 32) hosts = 1;
else if (prefix === 31) hosts = 0;
else hosts = Math.pow(2, 32 - prefix) - 2;
return { state: "ok", ip: raw, prefix: prefix, addr: addr,
network: network, broadcast: broadcast, mask: mask, hosts: hosts,
first: hosts > 0 ? (network + 1) >>> 0 : network,
last: hosts > 0 ? (broadcast - 1) >>> 0 : broadcast };
},
format: function (r) { return ipText(r.network) + "/" + r.prefix; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Nätverk " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " användbara värdar."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Nätverk: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Stapel som visar prefixlängden av 32 bitar");
renderTable(ctx.breakBody, [
["Adress angiven", r.ip],
["Subnätmask", ipText(r.mask)],
["Nätverksadress (ditt resultat)", ipText(r.network) + "/" + r.prefix],
["Broadcastadress", ipText(r.broadcast)],
["Första användbara värd", ipText(r.first)],
["Sista användbara värd", ipText(r.last)],
["Användbara värdar", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Belopp kan inte vara negativa." }],
["tile_length", { min: 0, rangeMsg: "Längder måste vara mer än noll." }],
["tile_width", { min: 0, rangeMsg: "Längder måste vara mer än noll." }],
["waste", { min: 0, max: 100, rangeMsg: "Spillet måste vara mellan 0 % och 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " plattor"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "För " + fmtNum(r.area, 2) + " m² du behöver " + r.tiles + " plattor, vilket är " + r.boxes + " lådor om 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Plattor behövs: " + r.tiles;
ctx.legendB.textContent = "Lådor om 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Stapel som visar plattorna som behövs av 500 plattor");
renderTable(ctx.breakBody, [
["Golvyta", fmtNum(r.area, 2) + " m²"],
["Area för en platta", fmtNum(r.tileArea, 4) + " m²"],
["Plattor utan spill", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Plattor behövs (ditt resultat)", "" + r.tiles],
["Lådor om 10 behövs", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Vikten måste vara mellan 20 och 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktiviteten måste vara mellan 0 och 5 timmar om dagen." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Vid " + fmtNum(r.weight, 2) + " kg med " + fmtNum(r.activity, 2) + " aktiva timmar, sikta på " + fmtNum(r.litres, 1) + " liter vatten om dagen. Detta är bara en allmän vägledning, inte medicinsk rådgivning."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Dagligt intag: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Vägledning: högst cirka 4 liter om dagen";
ctx.bar.setAttribute("aria-label", "Stapel som visar det dagliga intaget av 4 liter");
renderTable(ctx.breakBody, [
["Grundbelopp (35 ml per kg)", fmtNum(r.base, 2) + " liter"],
["Extra för aktivitet (400 ml per timme)", fmtNum(r.extra, 2) + " liter"],
["Dagligt vattenintag (ditt resultat)", fmtNum(r.litres, 1) + " liter"],
["I milliliter", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Helgdagar kan inte vara negativa." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatumet är efter slutdatumet." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Helgdagar kan inte vara fler än affärsdagarna i intervallet." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " arbetsdag" : " arbetsdagar"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Från " + fmtDate(r.start) + " till " + fmtDate(r.end) + " det finns " + r.business + " " + pluralWord(r.business, "affärsdag", "affärsdagar") + ", och med " + r.holidays + " " + pluralWord(r.holidays, "allmän helgdag", "allmänna helgdagar") + " borttagna finns det " + r.working + " " + pluralWord(r.working, "arbetsdag", "arbetsdagar") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Arbetsdagar: " + r.working;
ctx.legendB.textContent = "Affärsdagar före helgdagar: " + r.business;
ctx.bar.setAttribute("aria-label", "Stapel som visar arbetsdagarna av affärsdagarna");
renderTable(ctx.breakBody, [
["Startdatum", fmtDate(r.start)],
["Slutdatum", fmtDate(r.end)],
["Totala dagar (båda slutdatumen räknade)", "" + r.total],
["Helgdagar", "" + r.weekend],
["Affärsdagar", "" + r.business],
["Allmänna helgdagar", "" + r.holidays],
["Arbetsdagar (ditt resultat)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Hundens \u00E5lder (\u00E5r)", min: 0, allowZero: false, max: 30 }
        ], "Skriv din hunds \u00E5lder i \u00E5r s\u00E5 visas m\u00E4nnisko\u00E5rsmotsvarigheten h\u00E4r \u2014 ingen knapp att trycka p\u00E5.");
        if (!g.ok) return g;
        var age = g.values.age;
        function tableFor(sz) {
          if (age <= 1) return 15 * age;
          if (age <= 2) return 15 + 9 * (age - 1);
          var rate = sz === "small" ? 4 : sz === "large" ? 6 : 5;
          return 24 + rate * (age - 2);
        }
        var log = age >= 1 ? 16 * Math.log(age) + 31 : null;
        var table = tableFor(size);
        return { state: "ok", value: age >= 1 ? log : table, age: age, size: size, log: log, table: table,
                 small: tableFor("small"), medium: tableFor("medium"), large: tableFor("large"), myth: age * 7 };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var sentence = r.log !== null
          ? "Enligt den logaritmiska formeln en " + fmtSci(r.age) + "-årig hund är ungefär " + fmtNum(r.log, 0) + " i människoår. Storlekstabellen ger " + fmtNum(r.table, 0) + " för en " + r.size + " hund. Den gamla regeln \u201Dmultiplicera med 7\u201D skulle s\u00E4ga " + fmtNum(r.myth, 0) + " \u2014 det \u00E4r en myt, eftersom hundar rusar genom sina f\u00F6rsta tv\u00E5 \u00E5r och sedan \u00E5ldras mycket l\u00E5ngsammare."
          : "En valp på " + fmtSci(r.age) + " år är ungefär " + fmtNum(r.table, 0) + " i m\u00E4nnisko\u00E5r p\u00E5 storlekstabellen (det f\u00F6rsta \u00E5ret av en hunds liv \u00E4r grovt 15 m\u00E4nnisko\u00E5r). Den logaritmiska formeln g\u00E4ller endast fr\u00E5n 1 \u00E5rs \u00E5lder. Den gamla regeln \u201Dmultiplicera med 7\u201D skulle s\u00E4ga " + fmtNum(r.myth, 0) + " \u2014 det \u00E4r en myt, eftersom hundar mognar mycket snabbare \u00E4n s\u00E5 tidigt.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " människoår",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Människoår: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Hundår: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Stapel som visar " + fmtNum(r.value, 0) + " människoår på en skala till 100");
        var rows = [
          ["Hundens \u00E5lder", fmtSci(r.age) + pluralWord(r.age, " år", " år")],
          ["Människoår, logaritmisk formel (ditt resultat)", r.log !== null ? fmtNum(r.log, 0) : "Gäller från 1 års ålder"],
          ["M\u00E4nnisko\u00E5r, storlekstabell \u2014 liten hund", fmtNum(r.small, 0)],
          ["M\u00E4nnisko\u00E5r, storlekstabell \u2014 mellanhund", fmtNum(r.medium, 0)],
          ["M\u00E4nnisko\u00E5r, storlekstabell \u2014 stor hund", fmtNum(r.large, 0)],
          ["Den gamla 7-årsregeln (en myt)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "V\u00E4lj ett datum ovan s\u00E5 visas m\u00E5nfasen f\u00F6r den natten h\u00E4r \u2014 ingen knapp att trycka p\u00E5." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Det datumet kunde inte läsas. Välj datumet igen." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nymåne", "Tilltagande skära", "Första kvarteret", "Tilltagande halvmåne", "Fullmåne", "Avtagande halvmåne", "Sista kvarteret", "Avtagande skära"];
        var idx = Math.floor(((age + SYN / 16) % SYN) / (SYN / 8));
        var toNew = SYN - age;
        var toFull = ((SYN / 2 - age) % SYN + SYN) % SYN;
        return { state: "ok", value: names[idx], name: names[idx], age: age, illum: illum, date: date,
                 nextNew: addDays(date, Math.round(toNew)), nextFull: addDays(date, Math.round(toFull)),
                 toNew: toNew, toFull: toFull };
      },
      format: function (r) { return r.name; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.name,
          sentenceText: "Den " + fmtDateLong(r.date) + " månen är en " + r.name + ", " + fmtNum(r.age, 1) + " dagar in i sin 29.53-dagars cykel och " + fmtNum(r.illum, 0) + "% belyst. Nästa nymåne är " + fmtDateLong(r.nextNew) + " och nästa fullmåne är " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Belyst av solen: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Månens ålder: " + fmtNum(r.age, 1) + " dagar";
        ctx.bar.setAttribute("aria-label", "Stapel som visar " + fmtNum(r.illum, 0) + " procent av månen belyst");
        renderTable(ctx.breakBody, [
          ["Månfas (ditt resultat)", r.name],
          ["Belysning", fmtNum(r.illum, 1) + "%"],
          ["Månens ålder", fmtNum(r.age, 1) + " dagar"],
          ["Nästa nymåne", fmtDateLong(r.nextNew)],
          ["Nästa fullmåne", fmtDateLong(r.nextFull)],
          ["Datum kontrollerat", fmtDateLong(r.date)]
        ]);
      }
    };

