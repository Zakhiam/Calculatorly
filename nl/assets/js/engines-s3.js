ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "De begindatum ligt na de einddatum." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " werkdag" : " werkdagen"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Van " + fmtDate(r.start) + " naar " + fmtDate(r.end) + " er zijn " + r.total + " dagen in totaal, " + r.weekend + " daarvan weekenddagen, zodat er overblijven " + r.business + " werkdagen."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Werkdagen: " + r.business;
ctx.legendB.textContent = "Weekenddagen: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Balk met de werkdagen van het totaal aantal dagen");
renderTable(ctx.breakBody, [
["Begindatum", fmtDate(r.start)],
["Einddatum", fmtDate(r.end)],
["Totaal aantal dagen (beide einden meegeteld)", "" + r.total],
["Weekenddagen", "" + r.weekend],
["Werkdagen (uw resultaat)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Lengtes moeten meer dan nul zijn." }],
["width", { min: 0, rangeMsg: "Lengtes moeten meer dan nul zijn." }],
["depth", { min: 0, rangeMsg: "Lengtes moeten meer dan nul zijn." }],
["waste", { min: 0, max: 100, rangeMsg: "Afval moet tussen 0% en 100% liggen." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Lengtes moeten meer dan nul zijn." };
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
sentenceText: "De plaat heeft nodig " + fmtNum(r.withWaste, 2) + " m³ beton met snijverlies inbegrepen, dat is " + r.bags + " zakken van 25 kg en weegt " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Te bestellen volume: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume zonder afval: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Balk met het te bestellen volume van 5 kubieke meter");
renderTable(ctx.breakBody, [
["Volume zonder afval", fmtNum(r.vol, 2) + " m³"],
["Volume met afval (uw resultaat)", fmtNum(r.withWaste, 2) + " m³"],
["zakken van 25 kg nodig", "" + r.bags],
["Gewicht van het beton", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Die datum is niet geldig. Gebruik de datumkiezer." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "De doeldatum ligt in het verleden." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dagen, " + r.hours + " uur, " + r.minutes + " minuten, " + r.seconds + " seconden";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tot " + fmtDate(r.target) + " er zijn " + r.days + " dagen, " + r.hours + " uur, " + r.minutes + " minuten en " + r.seconds + " seconden over. Vernieuw de pagina om de telling bij te werken."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Resterende dagen: " + r.days;
ctx.legendB.textContent = "Doeldatum: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Balk met de resterende dagen van een jaar");
renderTable(ctx.breakBody, [
["Doeldatum", fmtDate(r.target)],
["Resterende dagen", "" + r.days],
["Weken over", fmtNum(r.days / 7, 2)],
["Uren die in totaal over zijn", fmtNum(r.days * 24 + r.hours, 0)],
["Resterende tijd (uw resultaat)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Tarieven moeten tussen 0% en 100% liggen." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Tarieven moeten tussen 0% en 100% liggen." }],
["term", { min: 1, max: 50, rangeMsg: "De looptijd moet tussen 1 en 50 jaar liggen." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Beide leningen kosten hetzelfde: $" + fmtNum(r.fixedTotal, 2) + " in totaal.";
if (r.fixedTotal < r.varTotal) return "Vast is goedkoper met $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabel is goedkoper met $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Vaste kosten " + fmtMoney("USD", r.fixedTotal) + " in totaal en variabele kosten " + fmtMoney("USD", r.varTotal) + " in totaal over " + r.months + " maanden, als het variabele tarief nooit beweegt."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Vast totaal: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variabel totaal: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Balk met het goedkopere totaal van het duurdere totaal");
renderTable(ctx.breakBody, [
["Vaste maandelijkse betaling", fmtMoney("USD", r.fixedPay)],
["Variabele maandelijkse betaling", fmtMoney("USD", r.varPay)],
["Vaste totale kosten", fmtMoney("USD", r.fixedTotal)],
["Variabele totale kosten", fmtMoney("USD", r.varTotal)],
["Verschil (uw resultaat)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["costs", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["hours", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " per uur"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Om te dekken " + fmtMoney("USD", r.total) + " over " + fmtNum(r.hours, 2) + " factureerbare uren, vraag " + fmtMoney("USD", r.rate) + " per uur."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Doelinkomen: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Bedrijfskosten: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Balk met het doelinkomen van het jaarlijkse totaal te dekken");
renderTable(ctx.breakBody, [
["Doeljaarinkomen", fmtMoney("USD", r.salary)],
["Jaarlijkse bedrijfskosten", fmtMoney("USD", r.costs)],
["Jaarlijkse totaal te dekken", fmtMoney("USD", r.total)],
["Factureerbare uren", fmtNum(r.hours, 2)],
["Uurtarief (uw resultaat)", fmtMoney("USD", r.rate) + " per uur"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["rate", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "De betaaldatum ligt vóór de vervaldatum, dus er is geen rente wegens te late betaling verschuldigd." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " factuur tegen " + fmtNum(r.rate, 2) + "% per jaar, betaald " + r.days + " dagen te laat, is verschuldigd " + fmtMoney("USD", r.interest) + " aan rente."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dagen te laat: " + r.days;
ctx.legendB.textContent = "Rente: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balk met de dagen te laat van een jaar");
renderTable(ctx.breakBody, [
["Factuurbedrag", fmtMoney("USD", r.amount)],
["Jaarlijkse rente", fmtNum(r.rate, 2) + "%"],
["Dagen te laat", "" + r.days],
["Verschuldigde rente (uw resultaat)", fmtMoney("USD", r.interest)],
["Totaal te betalen (factuur + rente)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["a_bonus", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["a_benefits", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["b_salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["b_bonus", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["b_benefits", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Beide aanbiedingen zijn gelijk: $" + fmtNum(r.aTotal, 2) + " elk.";
if (r.aTotal > r.bTotal) return "Aanbieding A is beter met $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Aanbieding B is beter met $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Aanbod A is $ waard" + fmtNum(r.aTotal, 2) + " per jaar en aanbod B is $ waard" + fmtNum(r.bTotal, 2) + " per jaar."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Totaal aanbod A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Totaal aanbod B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Balk met het betere aanbod van de twee totalen");
renderTable(ctx.breakBody, [
["Aanbod A: salaris", fmtMoney("USD", r.a.a_salary)],
["Aanbod A: bonus + voordelen", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Totaal aanbod A (uw resultaat)", fmtMoney("USD", r.aTotal)],
["Aanbod B: salaris", fmtMoney("USD", r.b.b_salary)],
["Aanbod B: bonus + voordelen", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Totaal aanbod B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["rate", { min: 0, max: 100, rangeMsg: "Tarieven moeten tussen 0% en 100% liggen." }],
["term", { min: 1, max: 50, rangeMsg: "De looptijd moet tussen 1 en 50 jaar liggen." }],
["extra", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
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
sentenceText: "Betalen van " + fmtMoney("USD", r.extra) + " extra per maand bespaart " + fmtMoney("USD", r.saved) + " aan rente en beëindigt de lening " + r.monthsSaved + " maanden eerder."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Bespaarde rente: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Rente zonder extra betalingen: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Balk met de bespaarde rente van de rente zonder extra betalingen");
renderTable(ctx.breakBody, [
["Normale maandelijkse betaling", fmtMoney("USD", r.basePay)],
["Maanden zonder extra betalingen", "" + r.baseMonths],
["Rente zonder extra betalingen", fmtMoney("USD", r.baseInterest)],
["Maanden met extra betalingen", "" + r.newMonths],
["Rente met extra betalingen", fmtMoney("USD", r.newInterest)],
["Bespaarde rente (uw resultaat)", fmtMoney("USD", r.saved)],
["Bespaarde maanden", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["hours", { min: 0, max: 168, rangeMsg: "Uren in een week moeten tussen 0 en 168 liggen." }]]);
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
sent = "In Australië, " + fmtNum(r.otHours, 2) + " overuren betalen " + fmtMoney("USD", r.pay) + ": de eerste " + fmtNum(first2, 2) + " uur tegen " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") en de andere " + fmtNum(rest, 2) + " uur tegen " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "In Australië, " + fmtNum(r.otHours, 2) + " overuren tegen " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betaalt " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "In de VS, " + fmtNum(r.otHours, 2) + " overuren tegen " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") betaalt " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Overuren: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Gewone uren: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Balk met overuren van de gewerkte uren");
renderTable(ctx.breakBody, [
["Uurtarief", fmtMoney("USD", r.rate)],
["Overurentarief", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Totaal aantal gewerkte uren", fmtNum(r.hours, 2)],
["Gewone uren", fmtNum(r.ordinary, 2)],
["Overuren", fmtNum(r.otHours, 2)],
["Overurenloon (uw resultaat)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["coats", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["coverage", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["waste", { min: 0, max: 100, rangeMsg: "Afval moet tussen 0% en 100% liggen." }]]);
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
sentenceText: "Voor " + fmtNum(r.area, 2) + " m² met " + fmtNum(r.coats, 2) + " lagen die u nodig hebt " + fmtNum(r.litres, 2) + " liter verf, dat is " + r.tins + " blikken van 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Benodigde verf: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Blikken van 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Balk met de benodigde liters van 20 liter");
renderTable(ctx.breakBody, [
["Wandoppervlak", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Verf voor één laag", fmtNum(r.perCoat, 2) + " liter"],
["Benodigde verf (uw resultaat)", fmtNum(r.litres, 2) + " liter"],
["blikken van 5 liter nodig", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["weeks", { min: 0, max: 52, rangeMsg: "Weken verlof moeten tussen 0 en 52 liggen." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Het loonpercentage kan niet meer dan 100% zijn." }]]);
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
sentenceText: "Weekloon " + fmtMoney("USD", r.weekly) + " voor " + fmtNum(r.weeks, 2) + " weken tegen " + fmtNum(r.payRate, 2) + "% geeft " + fmtMoney("USD", r.total) + " voor het verlof."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Verlofloon: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Jaarsalaris: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Balk met het verlofloon van het jaarsalaris");
renderTable(ctx.breakBody, [
["Jaarsalaris", fmtMoney("USD", r.salary)],
["Weekloon", fmtMoney("USD", r.weekly)],
["Weken verlof", fmtNum(r.weeks, 2)],
["Loonpercentage", fmtNum(r.payRate, 2) + "%"],
["Totaal verlofloon (uw resultaat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Dat wachtwoord is langer dan 128 tekens, wat hier niet kan worden gecontroleerd." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Zeer zwak" : (entropy < 36 ? "Zwak" : (entropy < 60 ? "Redelijk" : (entropy < 80 ? "Sterk" : "Zeer sterk")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bits)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dit wachtwoord is " + r.band + " met " + r.bits + " bits entropie. Het is alleen in uw browser gecontroleerd en is nergens naartoe gestuurd."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Sterkte: " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "Lengte: " + r.length + " tekens";
ctx.bar.setAttribute("aria-label", "Balk met de entropie van 128 bits");
renderTable(ctx.breakBody, [
["Wachtwoordlengte", "" + r.length + " tekens"],
["Kleine letters (a-z)", r.hasLower ? "Ja (+26)" : "No"],
["Hoofdletters (A-Z)", r.hasUpper ? "Ja (+26)" : "No"],
["Cijfers (0-9)", r.hasDigit ? "Ja (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ja (+33)" : "No"],
["Grootte van de tekenset", "" + r.pool],
["Entropie (uw resultaat)", r.bits + " bits"],
["Geschatte tijd om te kraken", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "De eerste dag van de laatste menstruatie kan niet in de toekomst liggen." };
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
sentenceText: "De geschatte uitgerekende datum is " + fmtDate(r.due) + ", 280 dagen na de eerste dag van de laatste menstruatie. Dit is slechts een schatting, geen medisch advies."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Uitgerekende datum: " + fmtDate(r.due);
ctx.legendB.textContent = "Eerste dag van de laatste menstruatie: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Balk met de verstreken weken van 40 weken");
renderTable(ctx.breakBody, [
["Eerste dag van de laatste menstruatie", fmtDate(r.lmp)],
["12-weken echo (ongeveer)", fmtDate(r.scan12)],
["20-weken echo (ongeveer)", fmtDate(r.scan20)],
["Eerste trimester eindigt (13 weken, 6 dagen)", fmtDate(r.t1end)],
["Tweede trimester eindigt (27 weken, 6 dagen)", fmtDate(r.t2end)],
["Volledige termijn (37 weken)", fmtDate(r.fullTerm)],
["Geschatte uitgerekende datum (uw resultaat)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["worked", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["year_days", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Gewerkte dagen kunnen niet meer zijn dan de werkdagen in het jaar." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dagen"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Met " + fmtNum(r.worked, 2) + " van " + fmtNum(r.yearDays, 2) + " werkdagen gedaan, u hebt verdiend " + fmtNum(r.earned, 2) + " dagen van uw " + fmtNum(r.allowance, 2) + "-dagen vakantie."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Verdiende dagen: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Nog te verdienen dagen: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Balk met de verdiende dagen van de jaarlijkse vakantie");
renderTable(ctx.breakBody, [
["Jaarlijkse vakantie", fmtNum(r.allowance, 2) + " dagen"],
["Voltooide werkdagen", fmtNum(r.worked, 2)],
["Werkdagen in het jaar", fmtNum(r.yearDays, 2)],
["Verdiende dagen (uw resultaat)", fmtNum(r.earned, 2) + " dagen"],
["Nog te verdienen dagen", fmtNum(r.allowance - r.earned, 2) + " dagen"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Leeftijd moet tussen 16 en 100 liggen." }],
["years", { min: 0, max: 60, rangeMsg: "Dienstjaren moeten tussen 0 en 60 liggen." }],
["weekly_pay", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Wettelijke ontslagvergoeding vereist minstens 2 volledige jaren dienstverband." };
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
sentenceText: fmtNum(r.weeks, 2) + " weken loon tegen " + fmtMoney("GBP", r.capped) + " per week geeft een wettelijke ontslagvergoeding van " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Weken loon: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Het meeste dat iemand kan krijgen: 30 weken";
ctx.bar.setAttribute("aria-label", "Balk met de weken loon van het maximum van 30 weken");
renderTable(ctx.breakBody, [
["Jaren onder 22 (0.5 week per jaar)", "" + r.under22],
["Jaren van 22 tot 40 jaar (1 week per jaar)", "" + r.mid],
["Jaren van 41 jaar of ouder (1.5 week per jaar)", "" + r.over41],
["Totaal aantal weken loon", fmtNum(r.weeks, 2)],
["Gebruikt weekloon (begrensd op £751.00)", fmtMoney("GBP", r.capped)],
["Wettelijke ontslagvergoeding (uw resultaat)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["VS", "$", us], ["Australië", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Op " + fmtNum(r.salary, 2) + " in elke valuta, het VK houdt £ over" + fmtNum(r.uk, 2) + ", de VS houdt $ over" + fmtNum(r.us, 2) + ", Australië houdt A$ over" + fmtNum(r.au, 2) + " en Canada houdt C$ over" + fmtNum(r.ca, 2) + ". Dit is slechts een schatting, geen professioneel advies."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Beste nettoloon: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Brutosalaris: " + fmtNum(r.salary, 2) + " in elke valuta";
ctx.bar.setAttribute("aria-label", "Balk met het beste nettoloon van het brutosalaris");
renderTable(ctx.breakBody, [
["Nettoloon VK", "£" + fmtNum(r.uk, 2)],
["Nettoloon VS", "$" + fmtNum(r.us, 2)],
["Nettoloon Australië", "A$" + fmtNum(r.au, 2)],
["Nettoloon Canada", "C$" + fmtNum(r.ca, 2)],
["Hoogste nettoloon (uw resultaat)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["sacrifice", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Het opgeofferde bedrag kan niet meer zijn dan het salaris." };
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
sentenceText: "Opofferen van " + fmtMoney("AUD", r.sacrifice) + " bespaart " + fmtMoney("AUD", r.saved) + " aan belasting; het nettoloon daalt naar " + fmtMoney("AUD", r.takeAfter) + " en " + fmtMoney("AUD", r.superIn) + " gaat naar super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Bespaarde belasting: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Opgeofferd: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Balk met de bespaarde belasting van het opgeofferde bedrag");
renderTable(ctx.breakBody, [
["Belasting over het volledige salaris", fmtMoney("AUD", r.taxBefore)],
["Belasting na de opoffering", fmtMoney("AUD", r.taxAfter)],
["Bespaarde belasting (uw resultaat)", fmtMoney("AUD", r.saved)],
["Nettoloon vóór", fmtMoney("AUD", r.takeBefore)],
["Nettoloon na", fmtMoney("AUD", r.takeAfter)],
["Bedrag in super (na 15% fondsbelasting)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["sacrifice", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Het opgeofferde bedrag kan niet meer zijn dan het salaris." };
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
sentenceText: "Opofferen van " + fmtMoney("GBP", r.sacrifice) + " bespaart " + fmtMoney("GBP", r.saved) + " aan belasting en National Insurance; het nettoloon daalt naar " + fmtMoney("GBP", r.takeAfter) + " en " + fmtMoney("GBP", r.sacrifice) + " gaat naar uw pensioen."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Belasting en National Insurance bespaard: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Opgeofferd: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Balk met de besparing van het opgeofferde bedrag");
renderTable(ctx.breakBody, [
["Inkomstenbelasting vóór", fmtMoney("GBP", r.taxBefore)],
["National Insurance vóór", fmtMoney("GBP", r.niBefore)],
["Inkomstenbelasting na", fmtMoney("GBP", r.taxAfter)],
["National Insurance na", fmtMoney("GBP", r.niAfter)],
["Totaal bespaard (uw resultaat)", fmtMoney("GBP", r.saved)],
["Nettoloon na", fmtMoney("GBP", r.takeAfter)],
["Bedrag in pensioen", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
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
sentenceText: "Op een " + fmtMoney("USD", r.price) + " aankoop in " + r.name + " de basisomzetbelasting is " + fmtMoney("USD", r.tax) + ", dus het totaal is " + fmtMoney("USD", r.price + r.tax) + ". County- en stadsbelasting kunnen meer toevoegen."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Basisomzetbelasting: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Prijs vóór belasting: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Balk met de basisomzetbelasting van het totaal te betalen bedrag");
renderTable(ctx.breakBody, [
["Prijs vóór belasting", fmtMoney("USD", r.price)],
["Basistarief in " + r.name, fmtNum(r.rate, 3) + "%"],
["Basisomzetbelasting (uw resultaat)", fmtMoney("USD", r.tax)],
["Totaal te betalen", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Tarieven moeten tussen 0% en 100% liggen." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Tarieven moeten tussen 0% en 100% liggen." }],
["months", { min: 1, max: 600, rangeMsg: "Maanden moeten tussen 1 en 600 liggen." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Beide keuzes zijn gelijk: $" + fmtNum(r.loanSaved, 2) + " hoe dan ook gewonnen.";
if (r.loanSaved > r.savInt) return "De lening aflossen wint met $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Sparen wint met $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Meer dan " + r.months + " maanden, het aflossen van de lening bespaart " + fmtMoney("USD", r.loanSaved) + " aan rente en sparen levert op " + fmtMoney("USD", r.savInt) + " aan rente."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Bespaarde leningrente: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Verdiende spaarrente: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Balk met de winnende keuze van de twee winsten");
renderTable(ctx.breakBody, [
["Maandbedrag", fmtMoney("USD", r.amount)],
["Vergeleken maanden", "" + r.months],
["Bespaarde leningrente", fmtMoney("USD", r.loanSaved)],
["Verdiende spaarrente", fmtMoney("USD", r.savInt)],
["Winnaar (uw resultaat)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Uren kunnen niet negatief zijn." }],
["day_rate", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["night_hours", { min: 0, rangeMsg: "Uren kunnen niet negatief zijn." }],
["night_rate", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["weekend_hours", { min: 0, rangeMsg: "Uren kunnen niet negatief zijn." }],
["weekend_rate", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }]]);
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
sentenceText: "Dagloon " + fmtMoney("USD", r.day) + " + nachtloon " + fmtMoney("USD", r.night) + " + weekendloon " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " voor de dienst."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Dagloon: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Nacht- + weekendloon: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Balk met het dagloon van het totale dienstloon");
renderTable(ctx.breakBody, [
["Dagloon (" + fmtNum(r.v.day_hours, 2) + " uur)", fmtMoney("USD", r.day)],
["Nachtloon (" + fmtNum(r.v.night_hours, 2) + " uur)", fmtMoney("USD", r.night)],
["Weekendloon (" + fmtNum(r.v.weekend_hours, 2) + " uur)", fmtMoney("USD", r.weekend)],
["Totale beloning (uw resultaat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Die wektijd is niet geldig. Gebruik uren en minuten." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minuten om in slaap te vallen moeten tussen 0 en 120 liggen." }]]);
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
sentenceText: "Om wakker te worden om " + r.wake + " na 5 slaapcycli van 90 minuten, ga naar bed om " + r.bed[5] + ". Ga voor 6 cycli naar bed om " + r.bed[6] + ", en voor 4 cycli om " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Beste bedtijd (5 cycli, 7.5 uur): " + r.bed[5];
ctx.legendB.textContent = "6 cycli (9 uur): " + r.bed[6] + "  |  4 cycli (6 uur): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Balk met 7.5 uur slaap van 9 uur");
renderTable(ctx.breakBody, [
["Wektijd", r.wake],
["Minuten om in slaap te vallen", "" + Math.round(r.fall)],
["Bedtijd voor 6 cycli (9 uur)", r.bed[6]],
["Bedtijd voor 5 cycli (7.5 uur, uw resultaat)", r.bed[5]],
["Bedtijd voor 4 cycli (6 uur)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Stappen moeten tussen 0 en 100,000 per dag liggen." }],
["weight", { min: 20, max: 300, rangeMsg: "Gewicht moet tussen 20 en 300 kg liggen." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calorieën"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " stappen bij " + fmtNum(r.weight, 2) + " kg verbrandt ongeveer " + r.kcal + " calorieën. Dit is slechts een algemene richtlijn, geen medisch advies."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Verbrande calorieën: " + r.kcal;
ctx.legendB.textContent = "Stappen: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Balk met de stappen van 10,000 stappen");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Lichaamsgewicht", fmtNum(r.weight, 2) + " kg"],
["Calorieën voor 5,000 stappen", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calorieën voor 10,000 stappen", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calorieën voor 15,000 stappen", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Verbrande calorieën (uw resultaat)", r.kcal + " calorieën"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Dat is geen geldig IPv4-adres. Gebruik vier getallen van 0 tot 255, gescheiden door punten." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Dat is geen geldig IPv4-adres. Gebruik vier getallen van 0 tot 255, gescheiden door punten." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Dat is geen geldig IPv4-adres. Gebruik vier getallen van 0 tot 255, gescheiden door punten." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "De prefixlengte moet van 0 tot 32 zijn." }]]);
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
sentenceText: "Netwerk " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " bruikbare hosts."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Netwerk: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Balk met de prefixlengte van 32 bits");
renderTable(ctx.breakBody, [
["Adres opgegeven", r.ip],
["Subnetmasker", ipText(r.mask)],
["Netwerkadres (uw resultaat)", ipText(r.network) + "/" + r.prefix],
["Broadcastadres", ipText(r.broadcast)],
["Eerste bruikbare host", ipText(r.first)],
["Laatste bruikbare host", ipText(r.last)],
["Bruikbare hosts", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Bedragen kunnen niet negatief zijn." }],
["tile_length", { min: 0, rangeMsg: "Lengtes moeten meer dan nul zijn." }],
["tile_width", { min: 0, rangeMsg: "Lengtes moeten meer dan nul zijn." }],
["waste", { min: 0, max: 100, rangeMsg: "Afval moet tussen 0% en 100% liggen." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " tegels"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Voor " + fmtNum(r.area, 2) + " m² hebt u nodig " + r.tiles + " tegels, dat is " + r.boxes + " dozen van 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Benodigde tegels: " + r.tiles;
ctx.legendB.textContent = "Dozen van 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Balk met de benodigde tegels van 500 tegels");
renderTable(ctx.breakBody, [
["Vloeroppervlak", fmtNum(r.area, 2) + " m²"],
["Oppervlak van één tegel", fmtNum(r.tileArea, 4) + " m²"],
["Tegels zonder afval", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Benodigde tegels (uw resultaat)", "" + r.tiles],
["Dozen van 10 nodig", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Gewicht moet tussen 20 en 300 kg liggen." }],
["activity", { min: 0, max: 5, rangeMsg: "Activiteit moet tussen 0 en 5 uur per dag liggen." }]]);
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
sentenceText: "Om " + fmtNum(r.weight, 2) + " kg met " + fmtNum(r.activity, 2) + " actieve uren, streef naar " + fmtNum(r.litres, 1) + " liter water per dag. Dit is slechts een algemene richtlijn, geen medisch advies."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Dagelijkse inname: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Richtlijn: hooguit ongeveer 4 liter per dag";
ctx.bar.setAttribute("aria-label", "Balk met de dagelijkse inname van 4 liter");
renderTable(ctx.breakBody, [
["Basisbedrag (35 ml per kg)", fmtNum(r.base, 2) + " liter"],
["Extra voor activiteit (400 ml per uur)", fmtNum(r.extra, 2) + " liter"],
["Dagelijkse waterinname (uw resultaat)", fmtNum(r.litres, 1) + " liter"],
["In milliliters", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Feestdagen kunnen niet negatief zijn." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "De begindatum ligt na de einddatum." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Feestdagen kunnen niet meer zijn dan de werkdagen in het bereik." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " werkdag" : " werkdagen"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Van " + fmtDate(r.start) + " naar " + fmtDate(r.end) + " er zijn " + r.business + " " + pluralWord(r.business, "werkdag", "werkdagen") + ", en met " + r.holidays + " " + pluralWord(r.holidays, "feestdag", "feestdagen") + " eraf zijn er " + r.working + " " + pluralWord(r.working, "werkdag", "werkdagen") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Werkdagen: " + r.working;
ctx.legendB.textContent = "Werkdagen vóór feestdagen: " + r.business;
ctx.bar.setAttribute("aria-label", "Balk met de werkdagen van de werkdagen");
renderTable(ctx.breakBody, [
["Begindatum", fmtDate(r.start)],
["Einddatum", fmtDate(r.end)],
["Totaal aantal dagen (beide einden meegeteld)", "" + r.total],
["Weekenddagen", "" + r.weekend],
["Werkdagen", "" + r.business],
["Feestdagen", "" + r.holidays],
["Werkdagen (uw resultaat)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Leeftijd van de hond (jaren)", min: 0, allowZero: false, max: 30 }
        ], "Typ de leeftijd van uw hond in jaren en het mensenjaren-equivalent verschijnt hier \u2014 geen knop om in te drukken.");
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
          ? "Volgens de logaritmische formule een " + fmtSci(r.age) + "-jarige hond is ongeveer " + fmtNum(r.log, 0) + " in mensenjaren. De groottetabel geeft " + fmtNum(r.table, 0) + " voor een " + r.size + " hond. De oude regel \u201Cvermenigvuldig met 7\u201D zou zeggen " + fmtNum(r.myth, 0) + " \u2014 het is een mythe, omdat honden door hun eerste twee jaar racen en daarna veel langzamer verouderen."
          : "Een puppy van " + fmtSci(r.age) + " jaren is ongeveer " + fmtNum(r.table, 0) + " in mensenjaren op de groottetabel (het eerste jaar van een hondenleven is grofweg 15 mensenjaren). De logaritmische formule geldt alleen vanaf leeftijd 1. De oude regel \u201Cvermenigvuldig met 7\u201D zou zeggen " + fmtNum(r.myth, 0) + " \u2014 het is een mythe, omdat honden vroeg veel sneller volwassen worden dan dat.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " mensenjaren",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Mensenjaren: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Hondenjaren: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Balk die toont " + fmtNum(r.value, 0) + " mensenjaren op een schaal tot 100");
        var rows = [
          ["Leeftijd van de hond", fmtSci(r.age) + pluralWord(r.age, " jaar", " jaren")],
          ["Mensenjaren, logaritmische formule (uw resultaat)", r.log !== null ? fmtNum(r.log, 0) : "Geldt vanaf leeftijd 1"],
          ["Mensenjaren, groottetabel \u2014 kleine hond", fmtNum(r.small, 0)],
          ["Mensenjaren, groottetabel \u2014 middelgrote hond", fmtNum(r.medium, 0)],
          ["Mensenjaren, groottetabel \u2014 grote hond", fmtNum(r.large, 0)],
          ["De oude 7-jaarsregel (een mythe)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Kies hierboven een datum en de maanfase voor die nacht verschijnt hier \u2014 geen knop om in te drukken." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Die datum kon niet worden gelezen. Kies de datum opnieuw." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nieuwe Maan", "Wassende Sikkel", "Eerste kwartier", "Wassende Bolle Maan", "Volle Maan", "Afnemende Bolle Maan", "Laatste Kwartier", "Afnemende Sikkel"];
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
          sentenceText: "Op " + fmtDateLong(r.date) + " de maan is een " + r.name + ", " + fmtNum(r.age, 1) + " dagen in zijn cyclus van 29.53 dagen en " + fmtNum(r.illum, 0) + "% verlicht. De volgende nieuwe maan is " + fmtDateLong(r.nextNew) + " en de volgende volle maan is " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Door de zon verlicht: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Maanleeftijd: " + fmtNum(r.age, 1) + " dagen";
        ctx.bar.setAttribute("aria-label", "Balk die toont " + fmtNum(r.illum, 0) + " procent van de maan verlicht");
        renderTable(ctx.breakBody, [
          ["Maanfase (uw resultaat)", r.name],
          ["Verlichting", fmtNum(r.illum, 1) + "%"],
          ["Maanleeftijd", fmtNum(r.age, 1) + " dagen"],
          ["Volgende nieuwe maan", fmtDateLong(r.nextNew)],
          ["Volgende volle maan", fmtDateLong(r.nextFull)],
          ["Datum gecontroleerd", fmtDateLong(r.date)]
        ]);
      }
    };

