ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatoen er etter sluttdatoen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " virkedag" : " virkedager"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fra " + fmtDate(r.start) + " til " + fmtDate(r.end) + " det finnes " + r.total + " dager totalt, " + r.weekend + " av dem helgedager, drar " + r.business + " virkedager."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Virkedager: " + r.business;
ctx.legendB.textContent = "Helgedager: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Søyle som viser virkedagene av det totale antallet dager");
renderTable(ctx.breakBody, [
["Startdato", fmtDate(r.start)],
["Sluttdato", fmtDate(r.end)],
["Totalt antall dager (begge ender regnet)", "" + r.total],
["Helgedager", "" + r.weekend],
["Virkedager (resultatet ditt)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Lengder må være mer enn null." }],
["width", { min: 0, rangeMsg: "Lengder må være mer enn null." }],
["depth", { min: 0, rangeMsg: "Lengder må være mer enn null." }],
["waste", { min: 0, max: 100, rangeMsg: "Avfall må være mellom 0 % og 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Lengder må være mer enn null." };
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
sentenceText: "Platen trenger " + fmtNum(r.withWaste, 2) + " m³ betong med avfall inkludert, som er " + r.bags + " poser på 25 kg og veier " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volum å bestille: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volum uten avfall: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Søyle som viser volumet på bestilling av 5 kubikkmeter");
renderTable(ctx.breakBody, [
["Volum uten avfall", fmtNum(r.vol, 2) + " m³"],
["Volum med avfall (resultatet ditt)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg poser trengs", "" + r.bags],
["Vekten av betongen", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Den datoen er ikke gyldig. Bruk datovelgeren." };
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
return r.days + " dager, " + r.hours + " timer, " + r.minutes + " minutter, " + r.seconds + " sekunder";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Inntil " + fmtDate(r.target) + " det finnes " + r.days + " dager, " + r.hours + " timer, " + r.minutes + " minutter og " + r.seconds + " sekunder igjen. Oppdater siden for å oppdatere tellingen."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dager igjen: " + r.days;
ctx.legendB.textContent = "Måldato: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Søyle som viser dagene som er igjen av et år");
renderTable(ctx.breakBody, [
["Måldato", fmtDate(r.target)],
["Dager igjen", "" + r.days],
["Uker igjen", fmtNum(r.days / 7, 2)],
["Timer igjen totalt", fmtNum(r.days * 24 + r.hours, 0)],
["Tid igjen (resultatet ditt)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Prisene må være mellom 0 % og 100 %." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Prisene må være mellom 0 % og 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "Løpetiden skal være mellom 1 og 50 år." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Begge lånene koster det samme: $" + fmtNum(r.fixedTotal, 2) + " totalt.";
if (r.fixedTotal < r.varTotal) return "Fast er billigere med $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabel er billigere med $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Faste kostnader " + fmtMoney("USD", r.fixedTotal) + " i totale og variable kostnader " + fmtMoney("USD", r.varTotal) + " totalt over " + r.months + " måneder, hvis den variable renten aldri beveger seg."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fast totalsum: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variabel total: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Søyle som viser den billigste summen av den dyrere totalen");
renderTable(ctx.breakBody, [
["Fast månedlig betaling", fmtMoney("USD", r.fixedPay)],
["Variabel månedlig betaling", fmtMoney("USD", r.varPay)],
["Fast totalkostnad", fmtMoney("USD", r.fixedTotal)],
["Variabel totalkostnad", fmtMoney("USD", r.varTotal)],
["Forskjell (resultatet ditt)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["costs", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["hours", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " per time"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Å dekke " + fmtMoney("USD", r.total) + " over " + fmtNum(r.hours, 2) + " fakturerbare timer, kostnad " + fmtMoney("USD", r.rate) + " en time."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Målinntekt: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Bedriftskostnader: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Søyle som viser målinntekten av den årlige totalen som skal dekkes");
renderTable(ctx.breakBody, [
["Mål årlig inntekt", fmtMoney("USD", r.salary)],
["Årlige forretningskostnader", fmtMoney("USD", r.costs)],
["Årlig total for å dekke", fmtMoney("USD", r.total)],
["Fakturerbare timer", fmtNum(r.hours, 2)],
["Timepris (resultatet ditt)", fmtMoney("USD", r.rate) + " per time"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["rate", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Betalingsdatoen er før forfallsdatoen, så det påløper ingen forsinkelsesrenter." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktura kl " + fmtNum(r.rate, 2) + "% i året, betalt " + r.days + " dager for sent, skylder " + fmtMoney("USD", r.interest) + " i renter."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dager for sent: " + r.days;
ctx.legendB.textContent = "Renter: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Søyle som viser dagene sent i året");
renderTable(ctx.breakBody, [
["Fakturabeløp", fmtMoney("USD", r.amount)],
["Årlig rente", fmtNum(r.rate, 2) + "%"],
["Dager for sent", "" + r.days],
["Skyldte renter (resultatet ditt)", fmtMoney("USD", r.interest)],
["Totalt å betale (faktura + renter)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["a_bonus", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["a_benefits", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["b_salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["b_bonus", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["b_benefits", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Begge tilbudene er like: $" + fmtNum(r.aTotal, 2) + " hver.";
if (r.aTotal > r.bTotal) return "Tilbud A er bedre med $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Tilbud B er bedre med $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tilbud A er verdt $" + fmtNum(r.aTotal, 2) + " et år og tilbud B er verdt $" + fmtNum(r.bTotal, 2) + " et år."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Tilbud Totalt: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Tilbud B totalt: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser det beste tilbudet av de to totalene");
renderTable(ctx.breakBody, [
["Tilbud A: lønn", fmtMoney("USD", r.a.a_salary)],
["Tilbud A: bonus + fordeler", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Tilby totalt (resultatet ditt)", fmtMoney("USD", r.aTotal)],
["Tilbud B: lønn", fmtMoney("USD", r.b.b_salary)],
["Tilbud B: bonus + fordeler", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Tilbud B totalt", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["rate", { min: 0, max: 100, rangeMsg: "Prisene må være mellom 0 % og 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "Løpetiden skal være mellom 1 og 50 år." }],
["extra", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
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
sentenceText: "Betaler " + fmtMoney("USD", r.extra) + " ekstra sparing i måneden " + fmtMoney("USD", r.saved) + " i renter og avslutter lånet " + r.monthsSaved + " måneder for tidlig."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Renter spart: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Renter uten ekstra betalinger: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Søyle som viser rentene som er spart, av renten uten ekstra betalinger");
renderTable(ctx.breakBody, [
["Normal månedlig betaling", fmtMoney("USD", r.basePay)],
["Måneder uten ekstra betalinger", "" + r.baseMonths],
["Renter uten ekstra betalinger", fmtMoney("USD", r.baseInterest)],
["Måneder med ekstra betalinger", "" + r.newMonths],
["Renter med ekstra betalinger", fmtMoney("USD", r.newInterest)],
["Renter spart (resultatet ditt)", fmtMoney("USD", r.saved)],
["Måneder spart", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["hours", { min: 0, max: 168, rangeMsg: "Timer i en uke må være mellom 0 og 168." }]]);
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
sent = "I Australia, " + fmtNum(r.otHours, 2) + " overtidslønn " + fmtMoney("USD", r.pay) + ": den første " + fmtNum(first2, 2) + " timer kl " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") og den andre " + fmtNum(rest, 2) + " timer kl " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "I Australia, " + fmtNum(r.otHours, 2) + " overtidstimer kl " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betale " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "I USA, " + fmtNum(r.otHours, 2) + " overtidstimer kl " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betale " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Overtidstimer: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Ordinære timer: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser overtidstimer ut av arbeidstimer");
renderTable(ctx.breakBody, [
["Timepris", fmtMoney("USD", r.rate)],
["Overtidssats", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Totalt arbeidede timer", fmtNum(r.hours, 2)],
["Ordinære timer", fmtNum(r.ordinary, 2)],
["Overtidstimer", fmtNum(r.otHours, 2)],
["Overtidsbetaling (resultatet ditt)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["coats", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["coverage", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["waste", { min: 0, max: 100, rangeMsg: "Avfall må være mellom 0 % og 100 %." }]]);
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
sentenceText: "For " + fmtNum(r.area, 2) + " m² med " + fmtNum(r.coats, 2) + " strøk du trenger " + fmtNum(r.litres, 2) + " liter maling, som er " + r.tins + " bokser på 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Maling nødvendig: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Bokser på 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Søyle som viser antall liter som trengs av 20 liter");
renderTable(ctx.breakBody, [
["Veggområde", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Maling for ett strøk", fmtNum(r.perCoat, 2) + " liter"],
["Maling nødvendig (resultatet ditt)", fmtNum(r.litres, 2) + " liter"],
["Trenger 5-liters bokser", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["weeks", { min: 0, max: 52, rangeMsg: "Permisjonsuker skal være mellom 0 og 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Lønnssatsen kan ikke være mer enn 100 %." }]]);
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
sentenceText: "Ukentlig lønn " + fmtMoney("USD", r.weekly) + " for " + fmtNum(r.weeks, 2) + " uker kl " + fmtNum(r.payRate, 2) + "% gir " + fmtMoney("USD", r.total) + " for permisjonen."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Permisjonslønn: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Årslønn: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Søyle som viser permisjonslønn ut av årslønnen");
renderTable(ctx.breakBody, [
["Årslønn", fmtMoney("USD", r.salary)],
["Ukentlig lønn", fmtMoney("USD", r.weekly)],
["Uker med permisjon", fmtNum(r.weeks, 2)],
["Lønnssats", fmtNum(r.payRate, 2) + "%"],
["Samlet permisjonslønn (resultatet ditt)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Passordet er på over 128 tegn, som ikke kan sjekkes her." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Veldig svak" : (entropy < 36 ? "Svak" : (entropy < 60 ? "Middels" : (entropy < 80 ? "Sterk" : "Veldig sterk")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " biter)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dette passordet er " + r.band + " med " + r.bits + " biter av entropi. Det ble kun sjekket i nettleseren din og ble aldri sendt noe sted."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Styrke: " + r.band + " (" + r.bits + " biter)";
ctx.legendB.textContent = "Lengde: " + r.length + " tegn";
ctx.bar.setAttribute("aria-label", "Søyle som viser entropien av 128 biter");
renderTable(ctx.breakBody, [
["Passordlengde", "" + r.length + " tegn"],
["Små bokstaver (a-z)", r.hasLower ? "Ja (+26)" : "No"],
["Store bokstaver (A-Z)", r.hasUpper ? "Ja (+26)" : "No"],
["Sifre (0-9)", r.hasDigit ? "Ja (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ja (+33)" : "No"],
["Tegnsettstørrelse", "" + r.pool],
["Entropi (resultatet ditt)", r.bits + " biter"],
["Beregnet tid for å sprekke", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Den første dagen i siste menstruasjon kan ikke ligge i fremtiden." };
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
sentenceText: "Antatt forfallsdato er " + fmtDate(r.due) + ", 280 dager etter den første dagen i siste menstruasjon. Dette er kun et estimat, ikke medisinsk råd."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Forfallsdato: " + fmtDate(r.due);
ctx.legendB.textContent = "Første dag i siste menstruasjon: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Søyle som viser ukene som gikk av 40 uker");
renderTable(ctx.breakBody, [
["Første dag i siste menstruasjon", fmtDate(r.lmp)],
["12-ukers skanning (ca.)", fmtDate(r.scan12)],
["20-ukers skanning (ca.)", fmtDate(r.scan20)],
["Første trimester slutter (13 uker, 6 dager)", fmtDate(r.t1end)],
["Andre trimester slutter (27 uker, 6 dager)", fmtDate(r.t2end)],
["Heltid (37 uker)", fmtDate(r.fullTerm)],
["Estimert forfallsdato (resultatet ditt)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["worked", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["year_days", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Arbeidsdager kan ikke være flere enn arbeidsdagene i året." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dager"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Med " + fmtNum(r.worked, 2) + " av " + fmtNum(r.yearDays, 2) + " arbeidsdager unnagjort, har du tjent " + fmtNum(r.earned, 2) + " dager av din " + fmtNum(r.allowance, 2) + "-dagpenger."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Opptjente dager: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dager igjen å tjene: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser dagene opptjent av den årlige godtgjørelsen");
renderTable(ctx.breakBody, [
["Årlig godtgjørelse", fmtNum(r.allowance, 2) + " dager"],
["Arbeidsdager unnagjort", fmtNum(r.worked, 2)],
["Arbeidsdager i året", fmtNum(r.yearDays, 2)],
["Opptjente dager (resultatet ditt)", fmtNum(r.earned, 2) + " dager"],
["Dager igjen å tjene", fmtNum(r.allowance - r.earned, 2) + " dager"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Alder må være mellom 16 og 100 år." }],
["years", { min: 0, max: 60, rangeMsg: "Tjenesteår må være mellom 0 og 60." }],
["weekly_pay", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Lovpålagt permitteringslønn krever minst 2 hele års opptjening." };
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
sentenceText: fmtNum(r.weeks, 2) + " ukers lønn kl " + fmtMoney("GBP", r.capped) + " en uke gir lovpålagt permitteringslønn på " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Uker med lønn: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "De fleste kan få: 30 uker";
ctx.bar.setAttribute("aria-label", "Søyle som viser ukene med lønn utover 30-ukers maksimum");
renderTable(ctx.breakBody, [
["År under 22 (0.5 uke hver)", "" + r.under22],
["år i alderen 22 til 40 (1 uke hver)", "" + r.mid],
["år over 41 år (1.5 uker hver)", "" + r.over41],
["Totale ukers lønn", fmtNum(r.weeks, 2)],
["Ukelønn brukt (begrenset til £751.00)", fmtMoney("GBP", r.capped)],
["Lovpålagt permitteringslønn (resultatet ditt)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australia", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "På " + fmtNum(r.salary, 2) + " i hver valuta etterlater Storbritannia £" + fmtNum(r.uk, 2) + ", forlater USA $" + fmtNum(r.us, 2) + ", Australia forlater A$" + fmtNum(r.au, 2) + " og Canada forlater C$" + fmtNum(r.ca, 2) + ". Dette er kun et estimat, ikke profesjonelt råd."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Beste ta med hjem: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Brutto lønn: " + fmtNum(r.salary, 2) + " i hver valuta";
ctx.bar.setAttribute("aria-label", "Søyle som viser den beste lønnen etter skatt av bruttolønnen");
renderTable(ctx.breakBody, [
["UK lønn etter skatt", "£" + fmtNum(r.uk, 2)],
["USA tar hjem lønn", "$" + fmtNum(r.us, 2)],
["Australia ta hjem lønn", "A$" + fmtNum(r.au, 2)],
["Canada lønn etter skatt", "C$" + fmtNum(r.ca, 2)],
["Høyeste take-home (resultatet ditt)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["sacrifice", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det ofrede beløpet kan ikke være mer enn lønnen." };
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
sentenceText: "Ofrer " + fmtMoney("AUD", r.sacrifice) + " sparer " + fmtMoney("AUD", r.saved) + " i skatt; lønn etter skatt faller til " + fmtMoney("AUD", r.takeAfter) + " og " + fmtMoney("AUD", r.superIn) + " går i super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skatt spart: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Ofret: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Søyle som viser skatten som er spart av beløpet som er ofret");
renderTable(ctx.breakBody, [
["Skatt på full lønn", fmtMoney("AUD", r.taxBefore)],
["Skatt etter offeret", fmtMoney("AUD", r.taxAfter)],
["Skatt lagret (resultatet ditt)", fmtMoney("AUD", r.saved)],
["Ta med hjem lønn før", fmtMoney("AUD", r.takeBefore)],
["Ta med hjem lønn etter", fmtMoney("AUD", r.takeAfter)],
["Beløp til super (etter 15 % fondsskatt)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["sacrifice", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Det ofrede beløpet kan ikke være mer enn lønnen." };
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
sentenceText: "Ofrer " + fmtMoney("GBP", r.sacrifice) + " sparer " + fmtMoney("GBP", r.saved) + " innen skatt og folketrygd; lønn etter skatt faller til " + fmtMoney("GBP", r.takeAfter) + " og " + fmtMoney("GBP", r.sacrifice) + " går inn i pensjonen din."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Skatt og folketrygd spart: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Ofret: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Søyle som viser sparingen av beløpet som er ofret");
renderTable(ctx.breakBody, [
["Inntektsskatt før", fmtMoney("GBP", r.taxBefore)],
["Folketrygden før", fmtMoney("GBP", r.niBefore)],
["Inntektsskatt etter", fmtMoney("GBP", r.taxAfter)],
["Folketrygden etter", fmtMoney("GBP", r.niAfter)],
["Totalt lagret (resultatet ditt)", fmtMoney("GBP", r.saved)],
["Ta med hjem lønn etter", fmtMoney("GBP", r.takeAfter)],
["Beløp til pensjon", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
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
sentenceText: "På en " + fmtMoney("USD", r.price) + " kjøpe inn " + r.name + " basisomsetningsavgiften er " + fmtMoney("USD", r.tax) + ", så totalen er " + fmtMoney("USD", r.price + r.tax) + ". Fylkes- og byskatt kan legge til mer."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Basis omsetningsavgift: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Pris før skatt: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Søyle som viser basisomsetningsavgiften av totalen som skal betales");
renderTable(ctx.breakBody, [
["Pris før skatt", fmtMoney("USD", r.price)],
["Grunnrente i " + r.name, fmtNum(r.rate, 3) + "%"],
["Grunnleggende omsetningsavgift (resultatet ditt)", fmtMoney("USD", r.tax)],
["Totalt å betale", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Prisene må være mellom 0 % og 100 %." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Prisene må være mellom 0 % og 100 %." }],
["months", { min: 1, max: 600, rangeMsg: "Måneder må være mellom 1 og 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Begge valgene er like: $" + fmtNum(r.loanSaved, 2) + " vunnet uansett.";
if (r.loanSaved > r.savInt) return "Å betale lånet vinner med $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Sparing vinner med $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Over " + r.months + " måneder, sparer du å betale lånet " + fmtMoney("USD", r.loanSaved) + " i renter og spareinntekter " + fmtMoney("USD", r.savInt) + " i renter."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Lånerenter spart: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Opptjente sparerenter: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Søyle som viser vinnervalget av de to gevinstene");
renderTable(ctx.breakBody, [
["Månedlig beløp", fmtMoney("USD", r.amount)],
["Måneder sammenlignet", "" + r.months],
["Lånerenter spart", fmtMoney("USD", r.loanSaved)],
["Opptjente sparerenter", fmtMoney("USD", r.savInt)],
["Vinner (ditt resultat)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["day_rate", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["night_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["night_rate", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["weekend_hours", { min: 0, rangeMsg: "Timer kan ikke være negative." }],
["weekend_rate", { min: 0, rangeMsg: "Beløp kan ikke være negative." }]]);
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
sentenceText: "Dagslønn " + fmtMoney("USD", r.day) + " + nattlønn " + fmtMoney("USD", r.night) + " + helgelønn " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " for skiftet."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Dagslønn: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Natt + helgelønn: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Søyle som viser daglønnen av total skiftlønn");
renderTable(ctx.breakBody, [
["Dagslønn (" + fmtNum(r.v.day_hours, 2) + " timer)", fmtMoney("USD", r.day)],
["Nattlønn (" + fmtNum(r.v.night_hours, 2) + " timer)", fmtMoney("USD", r.night)],
["Helgelønn (" + fmtNum(r.v.weekend_hours, 2) + " timer)", fmtMoney("USD", r.weekend)],
["Total lønn (resultatet ditt)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Den oppvåkningstiden er ikke gyldig. Bruk timer og minutter." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minutter for å sovne må være mellom 0 og 120." }]]);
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
sentenceText: "Å våkne kl " + r.wake + " etter 5 søvnsykluser på 90 minutter, gå i dvale kl " + r.bed[5] + ". For 6 sykluser gå i dvale kl " + r.bed[6] + ", og i 4 sykluser kl " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Beste leggetid (5 sykluser, 7.5 timer): " + r.bed[5];
ctx.legendB.textContent = "6 sykluser (9 timer): " + r.bed[6] + "  |  4 sykluser (6 timer): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Søyle som viser 7.5 timers søvn av 9 timer");
renderTable(ctx.breakBody, [
["Oppvåkningstid", r.wake],
["Minutter å sovne", "" + Math.round(r.fall)],
["Sengetid i 6 sykluser (9 timer)", r.bed[6]],
["Sengetid i 5 sykluser (7.5 timer, resultatet ditt)", r.bed[5]],
["Sengetid for 4 sykluser (6 timer)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Trinn må være mellom 0 og 100,000 om dagen." }],
["weight", { min: 20, max: 300, rangeMsg: "Vekten må være mellom 20 og 300 kg." }]]);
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
sentenceText: fmtNum(r.steps, 0) + " trinn kl " + fmtNum(r.weight, 2) + " kg brenne ca " + r.kcal + " kalorier. Dette er kun en generell veiledning, ikke medisinsk råd."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Forbrente kalorier: " + r.kcal;
ctx.legendB.textContent = "Trinn: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Søyle som viser trinnene av 10,000 trinn");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Kroppsvekt", fmtNum(r.weight, 2) + " kg"],
["Kalorier for 5,000 trinn", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorier for 10,000 skritt", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorier for 15,000 skritt", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Forbrente kalorier (resultatet ditt)", r.kcal + " kalorier"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Bruk fire tall fra 0 til 255, atskilt med prikker." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Bruk fire tall fra 0 til 255, atskilt med prikker." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Det er ikke en gyldig IPv4-adresse. Bruk fire tall fra 0 til 255, atskilt med prikker." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Prefikslengden må være fra 0 til 32." }]]);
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
sentenceText: "Nettverk " + ipText(r.network) + ", kringkaste " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " brukbare verter."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Nettverk: " + ipText(r.network);
ctx.legendB.textContent = "Kringkast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Søyle som viser prefikslengden av 32 biter");
renderTable(ctx.breakBody, [
["Adresse oppgitt", r.ip],
["Subnettmaske", ipText(r.mask)],
["Nettverksadresse (resultatet ditt)", ipText(r.network) + "/" + r.prefix],
["Kringkastingsadresse", ipText(r.broadcast)],
["Første brukbare vert", ipText(r.first)],
["Siste brukbare vert", ipText(r.last)],
["Brukbare verter", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beløp kan ikke være negative." }],
["tile_length", { min: 0, rangeMsg: "Lengder må være mer enn null." }],
["tile_width", { min: 0, rangeMsg: "Lengder må være mer enn null." }],
["waste", { min: 0, max: 100, rangeMsg: "Avfall må være mellom 0 % og 100 %." }]]);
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
sentenceText: "For " + fmtNum(r.area, 2) + " m² du trenger " + r.tiles + " fliser, som er " + r.boxes + " esker med 10 stk."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Fliser nødvendig: " + r.tiles;
ctx.legendB.textContent = "Esker med 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Søyle som viser flisene som trengs av 500 fliser");
renderTable(ctx.breakBody, [
["Gulvareal", fmtNum(r.area, 2) + " m²"],
["Areal av én flis", fmtNum(r.tileArea, 4) + " m²"],
["Fliser uten avfall", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Fliser nødvendig (resultatet ditt)", "" + r.tiles],
["Trenger esker med 10 stk", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Vekten må være mellom 20 og 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktiviteten må være mellom 0 og 5 timer i døgnet." }]]);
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
sentenceText: "kl " + fmtNum(r.weight, 2) + " kg med " + fmtNum(r.activity, 2) + " aktive timer, sikte på " + fmtNum(r.litres, 1) + " liter vann om dagen. Dette er kun en generell veiledning, ikke medisinsk råd."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Daglig inntak: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Veiledning: ca 4 liter om dagen på det meste";
ctx.bar.setAttribute("aria-label", "Søyle som viser det daglige inntaket av 4 liter");
renderTable(ctx.breakBody, [
["Grunnmengde (35 ml per kg)", fmtNum(r.base, 2) + " liter"],
["Ekstra for aktivitet (400 ml per time)", fmtNum(r.extra, 2) + " liter"],
["Daglig vanninntak (resultatet ditt)", fmtNum(r.litres, 1) + " liter"],
["I milliliter", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Helligdager kan ikke være negativt." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Startdatoen er etter sluttdatoen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Helligdager kan ikke være mer enn virkedagene i området." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " arbeidsdag" : " virkedager"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fra " + fmtDate(r.start) + " til " + fmtDate(r.end) + " det finnes " + r.business + " " + pluralWord(r.business, "virkedag", "virkedager") + ", og med " + r.holidays + " " + pluralWord(r.holidays, "helligdag", "helligdager") + " tatt av det er " + r.working + " " + pluralWord(r.working, "arbeidsdag", "virkedager") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Arbeidsdager: " + r.working;
ctx.legendB.textContent = "Virkedager før helligdager: " + r.business;
ctx.bar.setAttribute("aria-label", "Søyle som viser arbeidsdagene av virkedagene");
renderTable(ctx.breakBody, [
["Startdato", fmtDate(r.start)],
["Sluttdato", fmtDate(r.end)],
["Totalt antall dager (begge ender regnet)", "" + r.total],
["Helgedager", "" + r.weekend],
["Virkedager", "" + r.business],
["Helligdager", "" + r.holidays],
["Arbeidsdager (resultatet ditt)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Hundens alder (\u00e5r)", min: 0, allowZero: false, max: 30 }
        ], "Skriv inn hundens alder i \u00e5r, s\u00e5 vises menneske\u00e5rsekvivalenten her \u2014 ingen knapp \u00e5 trykke p\u00e5.");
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
          ? "Etter den logaritmiske formelen er en " + fmtSci(r.age) + "\u00e5r gammel hund er omtrent " + fmtNum(r.log, 0) + " i menneske\u00e5r. St\u00f8rrelsestabellen gir " + fmtNum(r.table, 0) + " for en " + r.size + " hund. Den gamle \u00abgang med 7\u00bb-regelen ville sagt " + fmtNum(r.myth, 0) + " \u2014 det er en myte, fordi hunder raser gjennom de to f\u00f8rste \u00e5rene sine og deretter eldes mye saktere."
          : "En valp p\u00e5 " + fmtSci(r.age) + "\u00e5r er omtrent " + fmtNum(r.table, 0) + " i menneske\u00e5r p\u00e5 st\u00f8rrelsestabellen (det f\u00f8rste \u00e5ret av en hunds liv er omtrent 15 menneske\u00e5r). Den logaritmiske formelen gjelder bare fra alder 1 og opp. Den gamle \u00abgang med 7\u00bb-regelen ville sagt " + fmtNum(r.myth, 0) + " \u2014 det er en myte, fordi hunder modnes langt raskere enn det tidlig.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " menneske\u00e5r",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Menneske\u00e5r: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Hunde\u00e5r: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "S\u00f8yle som viser " + fmtNum(r.value, 0) + " menneske\u00e5r p\u00e5 en skala til 100");
        var rows = [
          ["Hundens alder", fmtSci(r.age) + pluralWord(r.age, " \u00e5r", " \u00e5r")],
          ["Menneske\u00e5r, logaritmisk formel (resultatet ditt)", r.log !== null ? fmtNum(r.log, 0) : "Gjelder fra alder 1 og opp"],
          ["Menneske\u00e5r, st\u00f8rrelsestabell \u2014 liten hund", fmtNum(r.small, 0)],
          ["Menneske\u00e5r, st\u00f8rrelsestabell \u2014 middels hund", fmtNum(r.medium, 0)],
          ["Menneske\u00e5r, st\u00f8rrelsestabell \u2014 stor hund", fmtNum(r.large, 0)],
          ["Den gamle 7-\u00e5rsregelen (en myte)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Velg en dato ovenfor, s\u00e5 vises m\u00e5nefasen for den natten her \u2014 ingen knapp \u00e5 trykke p\u00e5." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Den datoen kunne ikke leses. Vennligst velg datoen p\u00e5 nytt." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nym\u00e5ne", "Voksende sigd", "F\u00f8rste kvarter", "Voksende m\u00e5ne", "Fullm\u00e5ne", "Avtagende m\u00e5ne", "Siste kvarter", "Avtagende sigd"];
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
          sentenceText: "Den " + fmtDateLong(r.date) + " m\u00e5nen er en " + r.name + ", " + fmtNum(r.age, 1) + " dager inn i sin 29,53-dagers syklus og " + fmtNum(r.illum, 0) + "% opplyst. Den neste nym\u00e5nen er " + fmtDateLong(r.nextNew) + " og den neste fullm\u00e5nen er " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Opplyst av solen: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "M\u00e5nealder: " + fmtNum(r.age, 1) + " dager";
        ctx.bar.setAttribute("aria-label", "S\u00f8yle som viser " + fmtNum(r.illum, 0) + " prosent av m\u00e5nen opplyst");
        renderTable(ctx.breakBody, [
          ["M\u00e5nefase (resultatet ditt)", r.name],
          ["Belysning", fmtNum(r.illum, 1) + "%"],
          ["M\u00e5nealder", fmtNum(r.age, 1) + " dager"],
          ["Neste nym\u00e5ne", fmtDateLong(r.nextNew)],
          ["Neste fullm\u00e5ne", fmtDateLong(r.nextFull)],
          ["Dato sjekket", fmtDateLong(r.date)]
        ]);
      }
    };

