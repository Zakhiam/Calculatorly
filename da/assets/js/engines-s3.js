ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatoen er efter slutdatoen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " hverdag" : " hverdage"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fra " + fmtDate(r.start) + " til " + fmtDate(r.end) + " der er " + r.total + " dage i alt, " + r.weekend + " af dem weekenddage, så der er " + r.business + " hverdage."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Hverdage: " + r.business;
ctx.legendB.textContent = "Weekenddage: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Søjle, der viser hverdagen ud af de samlede dage");
renderTable(ctx.breakBody, [
["Startdato", fmtDate(r.start)],
["Slutdato", fmtDate(r.end)],
["Samlede dage (begge ender talt med)", "" + r.total],
["Weekenddage", "" + r.weekend],
["Hverdage (dit resultat)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Længder skal være større end nul." }],
["width", { min: 0, rangeMsg: "Længder skal være større end nul." }],
["depth", { min: 0, rangeMsg: "Længder skal være større end nul." }],
["waste", { min: 0, max: 100, rangeMsg: "Spild skal være mellem 0% og 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Længder skal være større end nul." };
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
sentenceText: "Pladen skal bruge " + fmtNum(r.withWaste, 2) + " m³ beton med spild medregnet, hvilket er " + r.bags + " sække på 25 kg og vejer " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volumen, der skal bestilles: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volumen uden spild: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Søjle, der viser volumenet, der skal bestilles, ud af 5 kubikmeter");
renderTable(ctx.breakBody, [
["Volumen uden spild", fmtNum(r.vol, 2) + " m³"],
["Volumen med spild (dit resultat)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg sække, der skal bruges", "" + r.bags],
["Betonens vægt", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Den dato er ikke gyldig. Brug datovælgeren." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Måldatoen er i fortiden." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dage, " + r.hours + " timer, " + r.minutes + " minutter, " + r.seconds + " sekunder";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Indtil " + fmtDate(r.target) + " der er " + r.days + " dage, " + r.hours + " timer, " + r.minutes + " minutter og " + r.seconds + " sekunder tilbage. Opdater siden for at opdatere optællingen."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dage tilbage: " + r.days;
ctx.legendB.textContent = "Måldato: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de resterende dage ud af et år");
renderTable(ctx.breakBody, [
["Måldato", fmtDate(r.target)],
["Dage tilbage", "" + r.days],
["Uger tilbage", fmtNum(r.days / 7, 2)],
["Timer tilbage i alt", fmtNum(r.days * 24 + r.hours, 0)],
["Tid tilbage (dit resultat)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Satser skal være mellem 0% og 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Satser skal være mellem 0% og 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Løbetiden skal være mellem 1 og 50 år." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Begge lån koster det samme: $" + fmtNum(r.fixedTotal, 2) + " i alt.";
if (r.fixedTotal < r.varTotal) return "Fast er billigere med $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabel er billigere med $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Faste omkostninger " + fmtMoney("USD", r.fixedTotal) + " i alt og variable omkostninger " + fmtMoney("USD", r.varTotal) + " i alt over " + r.months + " måneder, hvis den variable sats aldrig flytter sig."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fast total: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variabel total: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den billigste total ud af den dyreste total");
renderTable(ctx.breakBody, [
["Fast månedlig ydelse", fmtMoney("USD", r.fixedPay)],
["Variabel månedlig ydelse", fmtMoney("USD", r.varPay)],
["Fast samlet omkostning", fmtMoney("USD", r.fixedTotal)],
["Variabel samlet omkostning", fmtMoney("USD", r.varTotal)],
["Forskel (dit resultat)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["costs", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["hours", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " i timen"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "For at dække " + fmtMoney("USD", r.total) + " over " + fmtNum(r.hours, 2) + " fakturerbare timer, opkræv " + fmtMoney("USD", r.rate) + " i timen."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Målindkomst: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Virksomhedsomkostninger: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Søjle, der viser målindkomsten ud af den årlige total, der skal dækkes");
renderTable(ctx.breakBody, [
["Mål for årlig indkomst", fmtMoney("USD", r.salary)],
["Årlige virksomhedsomkostninger", fmtMoney("USD", r.costs)],
["Årlig total, der skal dækkes", fmtMoney("USD", r.total)],
["Fakturerbare timer", fmtNum(r.hours, 2)],
["Timeløn (dit resultat)", fmtMoney("USD", r.rate) + " i timen"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["rate", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Betalingsdatoen er før forfaldsdatoen, så der skyldes ingen forsinkelsesrente." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktura til " + fmtNum(r.rate, 2) + "% om året, betalt " + r.days + " dage forsinket, skylder " + fmtMoney("USD", r.interest) + " i renter."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dage forsinket: " + r.days;
ctx.legendB.textContent = "Renter: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de forsinkede dage ud af et år");
renderTable(ctx.breakBody, [
["Fakturabeløb", fmtMoney("USD", r.amount)],
["Årlig rentesats", fmtNum(r.rate, 2) + "%"],
["Dage forsinket", "" + r.days],
["Renter skyldt (dit resultat)", fmtMoney("USD", r.interest)],
["Total at betale (faktura + renter)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["a_bonus", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["a_benefits", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["b_salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["b_bonus", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["b_benefits", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Begge tilbud er ens: $" + fmtNum(r.aTotal, 2) + " hver.";
if (r.aTotal > r.bTotal) return "Tilbud A er bedre med $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Tilbud B er bedre med $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tilbud A er værd $" + fmtNum(r.aTotal, 2) + " om året, og Tilbud B er værd $" + fmtNum(r.bTotal, 2) + " om året."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Tilbud A total: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Tilbud B total: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det bedste tilbud ud af de to totaler");
renderTable(ctx.breakBody, [
["Tilbud A: løn", fmtMoney("USD", r.a.a_salary)],
["Tilbud A: bonus + frynsegoder", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Tilbud A total (dit resultat)", fmtMoney("USD", r.aTotal)],
["Tilbud B: løn", fmtMoney("USD", r.b.b_salary)],
["Tilbud B: bonus + frynsegoder", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Tilbud B total", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["rate", { min: 0, max: 100, rangeMsg: "Satser skal være mellem 0% og 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Løbetiden skal være mellem 1 og 50 år." }],
["extra", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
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
sentenceText: "Betaler " + fmtMoney("USD", r.extra) + " ekstra om måneden sparer " + fmtMoney("USD", r.saved) + " i renter og afslutter lånet " + r.monthsSaved + " måneder tidligere."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Sparede renter: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Renter uden ekstra betalinger: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de sparede renter ud af renterne uden ekstra betalinger");
renderTable(ctx.breakBody, [
["Normal månedlig ydelse", fmtMoney("USD", r.basePay)],
["Måneder uden ekstra betalinger", "" + r.baseMonths],
["Renter uden ekstra betalinger", fmtMoney("USD", r.baseInterest)],
["Måneder med ekstra betalinger", "" + r.newMonths],
["Renter med ekstra betalinger", fmtMoney("USD", r.newInterest)],
["Sparede renter (dit resultat)", fmtMoney("USD", r.saved)],
["Måneder sparet", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["hours", { min: 0, max: 168, rangeMsg: "Timer i en uge skal være mellem 0 og 168." }]]);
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
sent = "I Australien, " + fmtNum(r.otHours, 2) + " overarbejdstimer giver " + fmtMoney("USD", r.pay) + ": den første " + fmtNum(first2, 2) + " timer til " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") og den anden " + fmtNum(rest, 2) + " timer til " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "I Australien, " + fmtNum(r.otHours, 2) + " overarbejdstimer til " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betaler " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "I USA, " + fmtNum(r.otHours, 2) + " overarbejdstimer til " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betaler " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Overarbejdstimer: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Almindelige timer: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser overarbejdstimer ud af de arbejdede timer");
renderTable(ctx.breakBody, [
["Timeløn", fmtMoney("USD", r.rate)],
["Overarbejdssats", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Samlede arbejdede timer", fmtNum(r.hours, 2)],
["Almindelige timer", fmtNum(r.ordinary, 2)],
["Overarbejdstimer", fmtNum(r.otHours, 2)],
["Overarbejdsløn (dit resultat)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["coats", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["coverage", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["waste", { min: 0, max: 100, rangeMsg: "Spild skal være mellem 0% og 100%." }]]);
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
sentenceText: "For " + fmtNum(r.area, 2) + " m² med " + fmtNum(r.coats, 2) + " lag, du har brug for " + fmtNum(r.litres, 2) + " liter maling, hvilket er " + r.tins + " dåser på 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Maling, der skal bruges: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Dåser med 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Søjle, der viser de liter, der skal bruges, ud af 20 liter");
renderTable(ctx.breakBody, [
["Vægareal", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Maling til ét lag", fmtNum(r.perCoat, 2) + " liter"],
["Maling, der skal bruges (dit resultat)", fmtNum(r.litres, 2) + " liter"],
["5-liters dåser, der skal bruges", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["weeks", { min: 0, max: 52, rangeMsg: "Orlovsuger skal være mellem 0 og 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Lønssatsen kan ikke være over 100%." }]]);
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
sentenceText: "Ugeløn " + fmtMoney("USD", r.weekly) + " for " + fmtNum(r.weeks, 2) + " uger til " + fmtNum(r.payRate, 2) + "% giver " + fmtMoney("USD", r.total) + " for orloven."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Orlovsløn: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Årsløn: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Søjle, der viser orlovslønnen ud af årslønnen");
renderTable(ctx.breakBody, [
["Årsløn", fmtMoney("USD", r.salary)],
["Ugeløn", fmtMoney("USD", r.weekly)],
["Orlovsuger", fmtNum(r.weeks, 2)],
["Lønssats", fmtNum(r.payRate, 2) + "%"],
["Samlet orlovsløn (dit resultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Den adgangskode er over 128 tegn, hvilket ikke kan tjekkes her." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Meget svag" : (entropy < 36 ? "Svag" : (entropy < 60 ? "Rimelig" : (entropy < 80 ? "Stærk" : "Meget stærk")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bit)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Denne adgangskode er " + r.band + " med " + r.bits + " bit entropi. Det blev kun kontrolleret i din browser og blev aldrig sendt nogen steder hen."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Styrke: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Længde: " + r.length + " tegn";
ctx.bar.setAttribute("aria-label", "Søjle, der viser entropien ud af 128 bit");
renderTable(ctx.breakBody, [
["Adgangskodelængde", "" + r.length + " tegn"],
["Små bogstaver (a-z)", r.hasLower ? "Ja (+26)" : "No"],
["Store bogstaver (A-Z)", r.hasUpper ? "Ja (+26)" : "No"],
["Cifre (0-9)", r.hasDigit ? "Ja (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ja (+33)" : "No"],
["Tegnsættets størrelse", "" + r.pool],
["Entropi (dit resultat)", r.bits + " bit"],
["Estimeret tid til at knække", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Den første dag i den sidste menstruation kan ikke være i fremtiden." };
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
sentenceText: "Den estimerede terminsdato er " + fmtDate(r.due) + ", 280 dage efter første dag i den sidste menstruation. Dette er kun et skøn, ikke lægelig rådgivning."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Terminsdato: " + fmtDate(r.due);
ctx.legendB.textContent = "Første dag i sidste menstruation: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de forløbne uger ud af 40 uger");
renderTable(ctx.breakBody, [
["Første dag i sidste menstruation", fmtDate(r.lmp)],
["12-ugers scanning (omkring)", fmtDate(r.scan12)],
["20-ugers scanning (omkring)", fmtDate(r.scan20)],
["Første trimester slutter (13 uger, 6 dage)", fmtDate(r.t1end)],
["Andet trimester slutter (27 uger, 6 dage)", fmtDate(r.t2end)],
["Fuld termin (37 uger)", fmtDate(r.fullTerm)],
["Estimeret terminsdato (dit resultat)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["worked", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["year_days", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Arbejdede dage kan ikke være flere end arbejdsdagene i året." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dage"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Med " + fmtNum(r.worked, 2) + " af " + fmtNum(r.yearDays, 2) + " arbejdsdage overstået, du har optjent " + fmtNum(r.earned, 2) + " dage af din " + fmtNum(r.allowance, 2) + "-dages tilladelse."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Dage optjent: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dage, der mangler at blive optjent: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de optjente dage ud af den årlige tilladelse");
renderTable(ctx.breakBody, [
["Årlig tilladelse", fmtNum(r.allowance, 2) + " dage"],
["Arbejdsdage udført", fmtNum(r.worked, 2)],
["Arbejdsdage i året", fmtNum(r.yearDays, 2)],
["Dage optjent (dit resultat)", fmtNum(r.earned, 2) + " dage"],
["Dage, der mangler at blive optjent", fmtNum(r.allowance - r.earned, 2) + " dage"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Alder skal være mellem 16 og 100." }],
["years", { min: 0, max: 60, rangeMsg: "Anciennitetsår skal være mellem 0 og 60." }],
["weekly_pay", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Lovbestemt fratrædelsesgodtgørelse kræver mindst 2 hele års ansættelse." };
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
sentenceText: fmtNum(r.weeks, 2) + " ugers løn til " + fmtMoney("GBP", r.capped) + " om ugen giver lovbestemt fratrædelsesgodtgørelse på " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Lønuger: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Det meste, nogen kan få: 30 uger";
ctx.bar.setAttribute("aria-label", "Søjle, der viser lønugerne ud af det maksimale 30 uger");
renderTable(ctx.breakBody, [
["År under 22 (0.5 uge hver)", "" + r.under22],
["År i alderen 22 til 40 (1 uge hver)", "" + r.mid],
["År i alderen 41 eller derover (1.5 uge hver)", "" + r.over41],
["Samlede lønuger", fmtNum(r.weeks, 2)],
["Ugeløn brugt (begrænset til £751.00)", fmtMoney("GBP", r.capped)],
["Lovbestemt fratrædelsesgodtgørelse (dit resultat)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australien", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Den " + fmtNum(r.salary, 2) + " i hver valuta, Storbritannien giver £" + fmtNum(r.uk, 2) + ", USA giver $" + fmtNum(r.us, 2) + ", Australien giver A$" + fmtNum(r.au, 2) + " og Canada giver C$" + fmtNum(r.ca, 2) + ". Dette er kun et skøn, ikke professionel rådgivning."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Bedste nettoløn: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Bruttoløn: " + fmtNum(r.salary, 2) + " i hver valuta";
ctx.bar.setAttribute("aria-label", "Søjle, der viser den bedste nettoløn ud af bruttolønnen");
renderTable(ctx.breakBody, [
["Storbritanniens nettoløn", "£" + fmtNum(r.uk, 2)],
["USA's nettoløn", "$" + fmtNum(r.us, 2)],
["Australiens nettoløn", "A$" + fmtNum(r.au, 2)],
["Canadas nettoløn", "C$" + fmtNum(r.ca, 2)],
["Højeste nettoløn (dit resultat)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["sacrifice", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det ofrede beløb kan ikke være større end lønnen." };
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
sentenceText: "Ofret " + fmtMoney("AUD", r.sacrifice) + " sparer " + fmtMoney("AUD", r.saved) + " i skat; nettolønnen falder til " + fmtMoney("AUD", r.takeAfter) + " og " + fmtMoney("AUD", r.superIn) + " går til super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skat sparet: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Ofret: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den sparede skat ud af det ofrede beløb");
renderTable(ctx.breakBody, [
["Skat af den fulde løn", fmtMoney("AUD", r.taxBefore)],
["Skat efter ofringen", fmtMoney("AUD", r.taxAfter)],
["Skat sparet (dit resultat)", fmtMoney("AUD", r.saved)],
["Nettoløn før", fmtMoney("AUD", r.takeBefore)],
["Nettoløn efter", fmtMoney("AUD", r.takeAfter)],
["Beløb til super (efter 15% fondsskat)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["sacrifice", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det ofrede beløb kan ikke være større end lønnen." };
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
sentenceText: "Ofret " + fmtMoney("GBP", r.sacrifice) + " sparer " + fmtMoney("GBP", r.saved) + " i skat og National Insurance; nettolønnen falder til " + fmtMoney("GBP", r.takeAfter) + " og " + fmtMoney("GBP", r.sacrifice) + " går til din pension."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skat og National Insurance sparet: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Ofret: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Søjle, der viser besparelsen ud af det ofrede beløb");
renderTable(ctx.breakBody, [
["Indkomstskat før", fmtMoney("GBP", r.taxBefore)],
["National Insurance før", fmtMoney("GBP", r.niBefore)],
["Indkomstskat efter", fmtMoney("GBP", r.taxAfter)],
["National Insurance efter", fmtMoney("GBP", r.niAfter)],
["Samlet besparelse (dit resultat)", fmtMoney("GBP", r.saved)],
["Nettoløn efter", fmtMoney("GBP", r.takeAfter)],
["Beløb til pension", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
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
sentenceText: "På en " + fmtMoney("USD", r.price) + " køb i " + r.name + " grundmomsen er " + fmtMoney("USD", r.tax) + ", så totalen er " + fmtMoney("USD", r.price + r.tax) + ". Amts- og byskat kan lægge mere til."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Grundmoms: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Pris før skat: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Søjle, der viser grundmomsen ud af totalen, der skal betales");
renderTable(ctx.breakBody, [
["Pris før skat", fmtMoney("USD", r.price)],
["Grundsats i " + r.name, fmtNum(r.rate, 3) + "%"],
["Grundmoms (dit resultat)", fmtMoney("USD", r.tax)],
["Total at betale", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Satser skal være mellem 0% og 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Satser skal være mellem 0% og 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Måneder skal være mellem 1 og 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Begge valg er ens: $" + fmtNum(r.loanSaved, 2) + " vundet uanset hvad.";
if (r.loanSaved > r.savInt) return "At betale lånet vinder med $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Opsparing vinder med $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Over " + r.months + " måneder, sparer det at betale lånet " + fmtMoney("USD", r.loanSaved) + " i renter, og opsparing giver " + fmtMoney("USD", r.savInt) + " i renter."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Sparede lånerenter: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Opsparingsrenter optjent: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det vindende valg ud af de to gevinster");
renderTable(ctx.breakBody, [
["Månedligt beløb", fmtMoney("USD", r.amount)],
["Måneder sammenlignet", "" + r.months],
["Sparede lånerenter", fmtMoney("USD", r.loanSaved)],
["Opsparingsrenter optjent", fmtMoney("USD", r.savInt)],
["Vinder (dit resultat)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["day_rate", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["night_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["night_rate", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["weekend_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["weekend_rate", { min: 0, rangeMsg: "Beløb kan ikke være negative." }]]);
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
sentenceText: "Dagløn " + fmtMoney("USD", r.day) + " + natløn " + fmtMoney("USD", r.night) + " + weekendløn " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " for vagten."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Dagløn: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Nat- og weekendløn: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Søjle, der viser daglønnen ud af den samlede vagtløn");
renderTable(ctx.breakBody, [
["Dagløn (" + fmtNum(r.v.day_hours, 2) + " timer)", fmtMoney("USD", r.day)],
["Natløn (" + fmtNum(r.v.night_hours, 2) + " timer)", fmtMoney("USD", r.night)],
["Weekendløn (" + fmtNum(r.v.weekend_hours, 2) + " timer)", fmtMoney("USD", r.weekend)],
["Samlet løn (dit resultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Det vækketidspunkt er ikke gyldigt. Brug timer og minutter." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minutter til at falde i søvn skal være mellem 0 og 120." }]]);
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
sentenceText: "For at vågne kl. " + r.wake + " efter 5 søvncyklusser på 90 minutter, gå i seng kl. " + r.bed[5] + ". For 6 cyklusser gå i seng kl. " + r.bed[6] + ", og for 4 cyklusser kl. " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Bedste sengetid (5 cyklusser, 7.5 timer): " + r.bed[5];
ctx.legendB.textContent = "6 cyklusser (9 timer): " + r.bed[6] + "  |  4 cyklusser (6 timer): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Søjle, der viser 7.5 timers søvn ud af 9 timer");
renderTable(ctx.breakBody, [
["Vækketidspunkt", r.wake],
["Minutter til at falde i søvn", "" + Math.round(r.fall)],
["Sengetid for 6 cyklusser (9 timer)", r.bed[6]],
["Sengetid for 5 cyklusser (7.5 timer, dit resultat)", r.bed[5]],
["Sengetid for 4 cyklusser (6 timer)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Skridt skal være mellem 0 og 100,000 om dagen." }],
["weight", { min: 20, max: 300, rangeMsg: "Vægt skal være mellem 20 og 300 kg." }]]);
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
sentenceText: fmtNum(r.steps, 0) + " skridt ved " + fmtNum(r.weight, 2) + " kg forbrænder omkring " + r.kcal + " kalorier. Dette er kun en generel rettesnor, ikke lægelig rådgivning."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Kalorier forbrændt: " + r.kcal;
ctx.legendB.textContent = "Skridt: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Søjle, der viser skridtene ud af 10,000 skridt");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Kropsvægt", fmtNum(r.weight, 2) + " kg"],
["Kalorier for 5,000 skridt", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorier for 10,000 skridt", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorier for 15,000 skridt", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Kalorier forbrændt (dit resultat)", r.kcal + " kalorier"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Brug fire tal fra 0 til 255, adskilt af punktummer." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Brug fire tal fra 0 til 255, adskilt af punktummer." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Brug fire tal fra 0 til 255, adskilt af punktummer." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Præfikslængden skal være fra 0 til 32." }]]);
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
sentenceText: "Netværk " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " brugbare værter."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Netværk: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Søjle, der viser præfikslængden ud af 32 bit");
renderTable(ctx.breakBody, [
["Adresse angivet", r.ip],
["Subnetmaske", ipText(r.mask)],
["Netværksadresse (dit resultat)", ipText(r.network) + "/" + r.prefix],
["Broadcast-adresse", ipText(r.broadcast)],
["Første brugbare vært", ipText(r.first)],
["Sidste brugbare vært", ipText(r.last)],
["Brugbare værter", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beløb kan ikke være negative." }],
["tile_length", { min: 0, rangeMsg: "Længder skal være større end nul." }],
["tile_width", { min: 0, rangeMsg: "Længder skal være større end nul." }],
["waste", { min: 0, max: 100, rangeMsg: "Spild skal være mellem 0% og 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " fliser"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "For " + fmtNum(r.area, 2) + " m², du har brug for " + r.tiles + " fliser, hvilket er " + r.boxes + " kasser med 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Fliser, der skal bruges: " + r.tiles;
ctx.legendB.textContent = "Kasser med 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Søjle, der viser de fliser, der skal bruges, ud af 500 fliser");
renderTable(ctx.breakBody, [
["Gulvareal", fmtNum(r.area, 2) + " m²"],
["Areal af én flise", fmtNum(r.tileArea, 4) + " m²"],
["Fliser uden spild", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Fliser, der skal bruges (dit resultat)", "" + r.tiles],
["Kasser med 10, der skal bruges", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Vægt skal være mellem 20 og 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktivitet skal være mellem 0 og 5 timer om dagen." }]]);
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
sentenceText: "Kl. " + fmtNum(r.weight, 2) + " kg med " + fmtNum(r.activity, 2) + " aktive timer, sigt efter " + fmtNum(r.litres, 1) + " liter vand om dagen. Dette er kun en generel rettesnor, ikke lægelig rådgivning."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Dagligt indtag: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Vejledning: omkring 4 liter om dagen højst";
ctx.bar.setAttribute("aria-label", "Søjle, der viser det daglige indtag ud af 4 liter");
renderTable(ctx.breakBody, [
["Grundbeløb (35 ml pr. kg)", fmtNum(r.base, 2) + " liter"],
["Ekstra for aktivitet (400 ml i timen)", fmtNum(r.extra, 2) + " liter"],
["Dagligt vandindtag (dit resultat)", fmtNum(r.litres, 1) + " liter"],
["I milliliter", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Helligdage kan ikke være negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatoen er efter slutdatoen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Helligdage kan ikke være flere end hverdagen i intervallet." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " arbejdsdag" : " arbejdsdage"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fra " + fmtDate(r.start) + " til " + fmtDate(r.end) + " der er " + r.business + " " + pluralWord(r.business, "hverdag", "hverdage") + ", og med " + r.holidays + " " + pluralWord(r.holidays, "helligdag", "helligdage") + " trukket fra er der " + r.working + " " + pluralWord(r.working, "arbejdsdag", "arbejdsdage") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Arbejdsdage: " + r.working;
ctx.legendB.textContent = "Hverdage før helligdage: " + r.business;
ctx.bar.setAttribute("aria-label", "Søjle, der viser arbejdsdagene ud af hverdagen");
renderTable(ctx.breakBody, [
["Startdato", fmtDate(r.start)],
["Slutdato", fmtDate(r.end)],
["Samlede dage (begge ender talt med)", "" + r.total],
["Weekenddage", "" + r.weekend],
["Hverdage", "" + r.business],
["Helligdage", "" + r.holidays],
["Arbejdsdage (dit resultat)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Hundens alder (\u00E5r)", min: 0, allowZero: false, max: 30 }
        ], "Skriv din hunds alder i \u00E5r, og menneske\u00E5rs\u00E6kvivalenten vises her \u2014 ingen knap at trykke p\u00E5.");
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
          ? "Efter den logaritmiske formel en " + fmtSci(r.age) + "-årig hund er omkring " + fmtNum(r.log, 0) + " i menneskeår. Størrelsestabellen giver " + fmtNum(r.table, 0) + " for en " + r.size + " hund. Den gamle \u201Dgang med 7\u201D-regel ville sige " + fmtNum(r.myth, 0) + " \u2014 det er en myte, fordi hunde racer gennem deres f\u00F8rste to \u00E5r og derefter \u00E6ldes meget langsommere."
          : "En hvalp på " + fmtSci(r.age) + " år er omkring " + fmtNum(r.table, 0) + " i menneske\u00E5r p\u00E5 st\u00F8rrelsestabellen (det f\u00F8rste \u00E5r af en hunds liv er groft 15 menneske\u00E5r). Den logaritmiske formel g\u00E6lder kun fra 1 \u00E5r og op. Den gamle \u201Dgang med 7\u201D-regel ville sige " + fmtNum(r.myth, 0) + " \u2014 det er en myte, fordi hunde modnes langt hurtigere end det tidligt.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " menneskeår",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Menneskeår: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Hundeår: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Søjle der viser " + fmtNum(r.value, 0) + " menneskeår på en skala til 100");
        var rows = [
          ["Hundens alder", fmtSci(r.age) + pluralWord(r.age, " år", " år")],
          ["Menneskeår, logaritmisk formel (dit resultat)", r.log !== null ? fmtNum(r.log, 0) : "Gælder fra 1 år og op"],
          ["Menneske\u00E5r, st\u00F8rrelsestabel \u2014 lille hund", fmtNum(r.small, 0)],
          ["Menneske\u00E5r, st\u00F8rrelsestabel \u2014 mellemstor hund", fmtNum(r.medium, 0)],
          ["Menneske\u00E5r, st\u00F8rrelsestabel \u2014 stor hund", fmtNum(r.large, 0)],
          ["Den gamle 7-års regel (en myte)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "V\u00E6lg en dato ovenfor, og m\u00E5nefasen for den nat vises her \u2014 ingen knap at trykke p\u00E5." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Den dato kunne ikke læses. Vælg venligst datoen igen." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nymåne", "Tiltagende segl", "Første kvarter", "Tiltagende måne", "Fuldmåne", "Aftagende måne", "Sidste kvarter", "Aftagende segl"];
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
          sentenceText: "Den " + fmtDateLong(r.date) + " månen er en " + r.name + ", " + fmtNum(r.age, 1) + " dage inde i sin 29.53-dages cyklus og " + fmtNum(r.illum, 0) + "% belyst. Den næste nymåne er " + fmtDateLong(r.nextNew) + " og den næste fuldmåne er " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Belyst af solen: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Månens alder: " + fmtNum(r.age, 1) + " dage";
        ctx.bar.setAttribute("aria-label", "Søjle der viser " + fmtNum(r.illum, 0) + " procent af månen belyst");
        renderTable(ctx.breakBody, [
          ["Månefase (dit resultat)", r.name],
          ["Belysning", fmtNum(r.illum, 1) + "%"],
          ["Månens alder", fmtNum(r.age, 1) + " dage"],
          ["Næste nymåne", fmtDateLong(r.nextNew)],
          ["Næste fuldmåne", fmtDateLong(r.nextFull)],
          ["Dato tjekket", fmtDateLong(r.date)]
        ]);
      }
    };

