ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Das Startdatum liegt nach dem Enddatum." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " Werktag" : " Werktage"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Von " + fmtDate(r.start) + " zu " + fmtDate(r.end) + " es gibt " + r.total + " Tage insgesamt, " + r.weekend + " davon Wochenendtage, sodass übrig bleiben " + r.business + " Werktage."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Werktage: " + r.business;
ctx.legendB.textContent = "Wochenendtage: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Balken zeigt die Werktage von den Gesamttagen");
renderTable(ctx.breakBody, [
["Startdatum", fmtDate(r.start)],
["Enddatum", fmtDate(r.end)],
["Tage gesamt (beide Enden gezählt)", "" + r.total],
["Wochenendtage", "" + r.weekend],
["Werktage (Ihr Ergebnis)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Längen müssen größer als null sein." }],
["width", { min: 0, rangeMsg: "Längen müssen größer als null sein." }],
["depth", { min: 0, rangeMsg: "Längen müssen größer als null sein." }],
["waste", { min: 0, max: 100, rangeMsg: "Verschnitt muss zwischen 0% und 100% liegen." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Längen müssen größer als null sein." };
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
sentenceText: "Die Platte braucht " + fmtNum(r.withWaste, 2) + " m³ Beton einschließlich Verschnitt, das sind " + r.bags + " Säcke zu 25 kg und wiegt " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Zu bestellendes Volumen: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volumen ohne Verschnitt: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Balken zeigt das zu bestellende Volumen von 5 Kubikmetern");
renderTable(ctx.breakBody, [
["Volumen ohne Verschnitt", fmtNum(r.vol, 2) + " m³"],
["Volumen mit Verschnitt (Ihr Ergebnis)", fmtNum(r.withWaste, 2) + " m³"],
["Benötigte 25-kg-Säcke", "" + r.bags],
["Gewicht des Betons", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Dieses Datum ist ungültig. Benutzen Sie die Datumsauswahl." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Das Zieldatum liegt in der Vergangenheit." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " Tage, " + r.hours + " Stunden, " + r.minutes + " Minuten, " + r.seconds + " Sekunden";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bis " + fmtDate(r.target) + " es gibt " + r.days + " Tage, " + r.hours + " Stunden, " + r.minutes + " Minuten und " + r.seconds + " Sekunden übrig. Aktualisieren Sie die Seite, um die Zählung zu aktualisieren."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Tage übrig: " + r.days;
ctx.legendB.textContent = "Zieldatum: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Balken zeigt die übrigen Tage von einem Jahr");
renderTable(ctx.breakBody, [
["Zieldatum", fmtDate(r.target)],
["Tage übrig", "" + r.days],
["Wochen übrig", fmtNum(r.days / 7, 2)],
["Verbleibende Stunden insgesamt", fmtNum(r.days * 24 + r.hours, 0)],
["Verbleibende Zeit (Ihr Ergebnis)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Sätze müssen zwischen 0% und 100% liegen." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Sätze müssen zwischen 0% und 100% liegen." }],
["term", { min: 1, max: 50, rangeMsg: "Die Laufzeit muss zwischen 1 und 50 Jahren liegen." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Beide Kredite kosten dasselbe: $" + fmtNum(r.fixedTotal, 2) + " insgesamt.";
if (r.fixedTotal < r.varTotal) return "Fest ist um $" + fmtNum(r.varTotal - r.fixedTotal, 2) + " günstiger";
return "Variabel ist um $" + fmtNum(r.fixedTotal - r.varTotal, 2) + " günstiger";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fixkosten " + fmtMoney("USD", r.fixedTotal) + " insgesamt und variable Kosten " + fmtMoney("USD", r.varTotal) + " insgesamt über " + r.months + " Monate, wenn sich der variable Satz nie bewegt."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Gesamt fest: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Gesamt variabel: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Balken zeigt die günstigere Summe von der teureren Summe");
renderTable(ctx.breakBody, [
["Feste Monatsrate", fmtMoney("USD", r.fixedPay)],
["Variable Monatsrate", fmtMoney("USD", r.varPay)],
["Gesamtkosten fest", fmtMoney("USD", r.fixedTotal)],
["Variable Gesamtkosten", fmtMoney("USD", r.varTotal)],
["Differenz (Ihr Ergebnis)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["costs", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["hours", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " pro Stunde"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Um zu decken " + fmtMoney("USD", r.total) + " über " + fmtNum(r.hours, 2) + " abrechenbare Stunden, verlangen Sie " + fmtMoney("USD", r.rate) + " pro Stunde."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Zieleinkommen: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Geschäftskosten: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Balken zeigt das Zieleinkommen von der jährlich zu deckenden Summe");
renderTable(ctx.breakBody, [
["Jährliches Zieleinkommen", fmtMoney("USD", r.salary)],
["Jährliche Geschäftskosten", fmtMoney("USD", r.costs)],
["Jährlich zu deckende Summe", fmtMoney("USD", r.total)],
["Abrechenbare Stunden", fmtNum(r.hours, 2)],
["Stundensatz (Ihr Ergebnis)", fmtMoney("USD", r.rate) + " pro Stunde"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["rate", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Das Zahlungsdatum liegt vor dem Fälligkeitsdatum, sodass keine Verzugszinsen geschuldet werden." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " Rechnung zu " + fmtNum(r.rate, 2) + "% pro Jahr, gezahlt " + r.days + " Tage verspätet, schuldet " + fmtMoney("USD", r.interest) + " an Zinsen."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Tage verspätet: " + r.days;
ctx.legendB.textContent = "Zinsen: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balken zeigt die verspäteten Tage von einem Jahr");
renderTable(ctx.breakBody, [
["Rechnungsbetrag", fmtMoney("USD", r.amount)],
["Jährlicher Zinssatz", fmtNum(r.rate, 2) + "%"],
["Tage verspätet", "" + r.days],
["Geschuldete Zinsen (Ihr Ergebnis)", fmtMoney("USD", r.interest)],
["Zu zahlende Summe (Rechnung + Zinsen)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["a_bonus", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["a_benefits", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["b_salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["b_bonus", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["b_benefits", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Beide Angebote sind gleich: je $" + fmtNum(r.aTotal, 2) + ".";
if (r.aTotal > r.bTotal) return "Angebot A ist um $" + fmtNum(r.aTotal - r.bTotal, 2) + " besser";
return "Angebot B ist um $" + fmtNum(r.bTotal - r.aTotal, 2) + " besser";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Angebot A ist wert $" + fmtNum(r.aTotal, 2) + " pro Jahr und Angebot B ist $" + fmtNum(r.bTotal, 2) + " pro Jahr."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Angebot A gesamt: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Angebot B gesamt: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt das bessere Angebot von den beiden Summen");
renderTable(ctx.breakBody, [
["Angebot A: Gehalt", fmtMoney("USD", r.a.a_salary)],
["Angebot A: Bonus + Leistungen", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Angebot A gesamt (Ihr Ergebnis)", fmtMoney("USD", r.aTotal)],
["Angebot B: Gehalt", fmtMoney("USD", r.b.b_salary)],
["Angebot B: Bonus + Leistungen", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Angebot B gesamt", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["rate", { min: 0, max: 100, rangeMsg: "Sätze müssen zwischen 0% und 100% liegen." }],
["term", { min: 1, max: 50, rangeMsg: "Die Laufzeit muss zwischen 1 und 50 Jahren liegen." }],
["extra", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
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
sentenceText: "Zahlen " + fmtMoney("USD", r.extra) + " zusätzlich pro Monat spart " + fmtMoney("USD", r.saved) + " an Zinsen und beendet das Darlehen " + r.monthsSaved + " Monate früher."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Gesparte Zinsen: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Zinsen ohne zusätzliche Zahlungen: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Balken zeigt die gesparten Zinsen von den Zinsen ohne zusätzliche Zahlungen");
renderTable(ctx.breakBody, [
["Normale Monatsrate", fmtMoney("USD", r.basePay)],
["Monate ohne zusätzliche Zahlungen", "" + r.baseMonths],
["Zinsen ohne zusätzliche Zahlungen", fmtMoney("USD", r.baseInterest)],
["Monate mit zusätzlichen Zahlungen", "" + r.newMonths],
["Zinsen mit zusätzlichen Zahlungen", fmtMoney("USD", r.newInterest)],
["Gesparte Zinsen (Ihr Ergebnis)", fmtMoney("USD", r.saved)],
["Gesparte Monate", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["hours", { min: 0, max: 168, rangeMsg: "Die Stunden pro Woche müssen zwischen 0 und 168 liegen." }]]);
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
sent = "In Australien, " + fmtNum(r.otHours, 2) + " Überstunden zahlen " + fmtMoney("USD", r.pay) + ": die erste " + fmtNum(first2, 2) + " Stunden zu " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") und die andere " + fmtNum(rest, 2) + " Stunden zu " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "In Australien, " + fmtNum(r.otHours, 2) + " Überstunden zu " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") zahlen " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "In den USA, " + fmtNum(r.otHours, 2) + " Überstunden zu " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") zahlen " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Überstunden: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Reguläre Stunden: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Überstunden von den gearbeiteten Stunden");
renderTable(ctx.breakBody, [
["Stundensatz", fmtMoney("USD", r.rate)],
["Überstundensatz", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Gearbeitete Stunden gesamt", fmtNum(r.hours, 2)],
["Reguläre Stunden", fmtNum(r.ordinary, 2)],
["Überstunden", fmtNum(r.otHours, 2)],
["Überstundenlohn (Ihr Ergebnis)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["coats", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["coverage", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["waste", { min: 0, max: 100, rangeMsg: "Verschnitt muss zwischen 0% und 100% liegen." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " Liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Für " + fmtNum(r.area, 2) + " m² mit " + fmtNum(r.coats, 2) + " Anstriche brauchen Sie " + fmtNum(r.litres, 2) + " Liter Farbe, das sind " + r.tins + " Dosen zu 5 Litern."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Benötigte Farbe: " + fmtNum(r.litres, 2) + " Liter";
ctx.legendB.textContent = "5-Liter-Dosen: " + r.tins;
ctx.bar.setAttribute("aria-label", "Balken zeigt die benötigten Liter von 20 Litern");
renderTable(ctx.breakBody, [
["Wandfläche", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Farbe für einen Anstrich", fmtNum(r.perCoat, 2) + " Liter"],
["Benötigte Farbe (Ihr Ergebnis)", fmtNum(r.litres, 2) + " Liter"],
["Benötigte 5-Liter-Dosen", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["weeks", { min: 0, max: 52, rangeMsg: "Die Urlaubswochen müssen zwischen 0 und 52 liegen." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Der Lohnsatz darf nicht mehr als 100% betragen." }]]);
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
sentenceText: "Wochenlohn " + fmtMoney("USD", r.weekly) + " für " + fmtNum(r.weeks, 2) + " Wochen zu " + fmtNum(r.payRate, 2) + "% ergeben " + fmtMoney("USD", r.total) + " für den Urlaub."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Urlaubslohn: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Jahresgehalt: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Urlaubslohn vom Jahresgehalt");
renderTable(ctx.breakBody, [
["Jahresgehalt", fmtMoney("USD", r.salary)],
["Wochenlohn", fmtMoney("USD", r.weekly)],
["Urlaubswochen", fmtNum(r.weeks, 2)],
["Lohnsatz", fmtNum(r.payRate, 2) + "%"],
["Gesamter Urlaubslohn (Ihr Ergebnis)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Dieses Passwort ist über 128 Zeichen lang, was hier nicht geprüft werden kann." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Sehr schwach" : (entropy < 36 ? "Schwach" : (entropy < 60 ? "Ausreichend" : (entropy < 80 ? "Stark" : "Sehr stark")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " Bits)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dieses Passwort ist " + r.band + " mit " + r.bits + " Bits Entropie. Es wurde nur in Ihrem Browser geprüft und nie irgendwohin gesendet."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Stärke: " + r.band + " (" + r.bits + " Bits)";
ctx.legendB.textContent = "Länge: " + r.length + " Zeichen";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Entropie von 128 Bits");
renderTable(ctx.breakBody, [
["Passwortlänge", "" + r.length + " Zeichen"],
["Kleinbuchstaben (a-z)", r.hasLower ? "Ja (+26)" : "No"],
["Großbuchstaben (A-Z)", r.hasUpper ? "Ja (+26)" : "No"],
["Ziffern (0-9)", r.hasDigit ? "Ja (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ja (+33)" : "No"],
["Zeichensatzgröße", "" + r.pool],
["Entropie (Ihr Ergebnis)", r.bits + " Bits"],
["Geschätzte Zeit zum Knacken", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Der erste Tag der letzten Periode darf nicht in der Zukunft liegen." };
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
sentenceText: "Der voraussichtliche Entbindungstermin ist " + fmtDate(r.due) + ", 280 Tage nach dem ersten Tag der letzten Periode. Dies ist nur eine Schätzung, keine medizinische Beratung."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Fälligkeitsdatum: " + fmtDate(r.due);
ctx.legendB.textContent = "Erster Tag der letzten Periode: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Balken zeigt die vergangenen Wochen von 40 Wochen");
renderTable(ctx.breakBody, [
["Erster Tag der letzten Periode", fmtDate(r.lmp)],
["12-Wochen-Scan (etwa)", fmtDate(r.scan12)],
["20-Wochen-Scan (etwa)", fmtDate(r.scan20)],
["Ende des ersten Trimesters (13 Wochen, 6 Tage)", fmtDate(r.t1end)],
["Ende des zweiten Trimesters (27 Wochen, 6 Tage)", fmtDate(r.t2end)],
["Voll ausgetragen (37 Wochen)", fmtDate(r.fullTerm)],
["Voraussichtlicher Entbindungstermin (Ihr Ergebnis)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["worked", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["year_days", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Die gearbeiteten Tage dürfen nicht mehr sein als die Arbeitstage im Jahr." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " Tage"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mit " + fmtNum(r.worked, 2) + " von " + fmtNum(r.yearDays, 2) + " Arbeitstage geleistet, Sie haben verdient " + fmtNum(r.earned, 2) + " Tage Ihrer " + fmtNum(r.allowance, 2) + "-Tage-Freistellung."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Verdiente Tage: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Noch zu verdienende Tage: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt die verdienten Tage von der Jahresfreistellung");
renderTable(ctx.breakBody, [
["Jährliche Freistellung", fmtNum(r.allowance, 2) + " Tage"],
["Geleistete Arbeitstage", fmtNum(r.worked, 2)],
["Arbeitstage im Jahr", fmtNum(r.yearDays, 2)],
["Verdiente Tage (Ihr Ergebnis)", fmtNum(r.earned, 2) + " Tage"],
["Noch zu verdienende Tage", fmtNum(r.allowance - r.earned, 2) + " Tage"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Das Alter muss zwischen 16 und 100 liegen." }],
["years", { min: 0, max: 60, rangeMsg: "Dienstjahre müssen zwischen 0 und 60 liegen." }],
["weekly_pay", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Gesetzliche Abfindung braucht mindestens 2 volle Dienstjahre." };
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
sentenceText: fmtNum(r.weeks, 2) + " Wochen Lohn zu " + fmtMoney("GBP", r.capped) + " pro Woche ergibt eine gesetzliche Abfindungszahlung von " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Bezahlte Wochen: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Das Meiste, was man bekommen kann: 30 Wochen";
ctx.bar.setAttribute("aria-label", "Balken zeigt die bezahlten Wochen vom 30-Wochen-Maximum");
renderTable(ctx.breakBody, [
["Jahre unter 22 (je 0.5 Woche)", "" + r.under22],
["Jahre im Alter von 22 bis 40 (je 1 Woche)", "" + r.mid],
["Jahre im Alter von 41 oder mehr (je 1.5 Wochen)", "" + r.over41],
["Bezahlte Wochen gesamt", fmtNum(r.weeks, 2)],
["Verwendeter Wochenlohn (begrenzt auf £751.00)", fmtMoney("GBP", r.capped)],
["Gesetzliche Abfindung (Ihr Ergebnis)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Vereinigtes Königreich", "£", uk], ["USA", "$", us], ["Australien", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Am " + fmtNum(r.salary, 2) + " in jeder Währung, das Vereinigte Königreich lässt £" + fmtNum(r.uk, 2) + ", die USA lassen $" + fmtNum(r.us, 2) + ", Australien lässt A$" + fmtNum(r.au, 2) + " und Kanada lässt C$" + fmtNum(r.ca, 2) + ". Dies ist nur eine Schätzung, keine professionelle Beratung."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Bestes Nettogehalt: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Bruttogehalt: " + fmtNum(r.salary, 2) + " in jeder Währung";
ctx.bar.setAttribute("aria-label", "Balken zeigt das beste Nettogehalt vom Bruttogehalt");
renderTable(ctx.breakBody, [
["Britisches Nettogehalt", "£" + fmtNum(r.uk, 2)],
["Nettogehalt USA", "$" + fmtNum(r.us, 2)],
["Australisches Nettogehalt", "A$" + fmtNum(r.au, 2)],
["Kanadisches Nettogehalt", "C$" + fmtNum(r.ca, 2)],
["Höchstes Nettogehalt (Ihr Ergebnis)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["sacrifice", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Der verzichtete Betrag darf nicht mehr sein als das Gehalt." };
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
sentenceText: "Verzichten " + fmtMoney("AUD", r.sacrifice) + " spart " + fmtMoney("AUD", r.saved) + " an Steuern; das Nettogehalt sinkt auf " + fmtMoney("AUD", r.takeAfter) + " und " + fmtMoney("AUD", r.superIn) + " fließen in die Superannuation."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Gesparte Steuer: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Verzichtet: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Balken zeigt die gesparte Steuer vom verzichteten Betrag");
renderTable(ctx.breakBody, [
["Steuer auf das volle Gehalt", fmtMoney("AUD", r.taxBefore)],
["Steuer nach dem Verzicht", fmtMoney("AUD", r.taxAfter)],
["Gesparte Steuer (Ihr Ergebnis)", fmtMoney("AUD", r.saved)],
["Nettogehalt vor", fmtMoney("AUD", r.takeBefore)],
["Nettogehalt nach", fmtMoney("AUD", r.takeAfter)],
["Betrag in die Superannuation (nach 15% Fondssteuer)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["sacrifice", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Der verzichtete Betrag darf nicht mehr sein als das Gehalt." };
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
sentenceText: "Verzichten " + fmtMoney("GBP", r.sacrifice) + " spart " + fmtMoney("GBP", r.saved) + " an Steuern und Sozialversicherung; das Nettogehalt sinkt auf " + fmtMoney("GBP", r.takeAfter) + " und " + fmtMoney("GBP", r.sacrifice) + " fließen in Ihre Rente."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Gesparte Steuer und Sozialversicherung: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Verzichtet: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Ersparnis vom verzichteten Betrag");
renderTable(ctx.breakBody, [
["Einkommensteuer vor", fmtMoney("GBP", r.taxBefore)],
["Sozialversicherung vor", fmtMoney("GBP", r.niBefore)],
["Einkommensteuer nach", fmtMoney("GBP", r.taxAfter)],
["Sozialversicherung nach", fmtMoney("GBP", r.niAfter)],
["Gesamt gespart (Ihr Ergebnis)", fmtMoney("GBP", r.saved)],
["Nettogehalt nach", fmtMoney("GBP", r.takeAfter)],
["Betrag in die Rente", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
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
sentenceText: "Auf einem " + fmtMoney("USD", r.price) + " Kauf in " + r.name + " die Basis-Umsatzsteuer ist " + fmtMoney("USD", r.tax) + ", sodass die Summe ist " + fmtMoney("USD", r.price + r.tax) + ". Bezirks- und Stadtsteuern können mehr hinzufügen."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Basis-Umsatzsteuer: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Preis vor Steuern: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Basis-Umsatzsteuer von der zu zahlenden Summe");
renderTable(ctx.breakBody, [
["Preis vor Steuern", fmtMoney("USD", r.price)],
["Basissatz in " + r.name, fmtNum(r.rate, 3) + "%"],
["Basis-Umsatzsteuer (Ihr Ergebnis)", fmtMoney("USD", r.tax)],
["Zu zahlende Summe", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Sätze müssen zwischen 0% und 100% liegen." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Sätze müssen zwischen 0% und 100% liegen." }],
["months", { min: 1, max: 600, rangeMsg: "Monate müssen zwischen 1 und 600 liegen." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Beide Möglichkeiten sind gleich: $" + fmtNum(r.loanSaved, 2) + " gewonnen, so oder so.";
if (r.loanSaved > r.savInt) return "Die Kredittilgung gewinnt um $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Sparen gewinnt um $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Über " + r.months + " Monate, die Tilgung des Darlehens spart " + fmtMoney("USD", r.loanSaved) + " an Zinsen und Sparen bringt " + fmtMoney("USD", r.savInt) + " an Zinsen."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Gesparte Darlehenszinsen: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Verdiente Sparzinsen: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Balken zeigt die gewinnende Wahl von den beiden Gewinnen");
renderTable(ctx.breakBody, [
["Monatsbetrag", fmtMoney("USD", r.amount)],
["Verglichene Monate", "" + r.months],
["Gesparte Darlehenszinsen", fmtMoney("USD", r.loanSaved)],
["Verdiente Sparzinsen", fmtMoney("USD", r.savInt)],
["Gewinner (Ihr Ergebnis)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Stunden dürfen nicht negativ sein." }],
["day_rate", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["night_hours", { min: 0, rangeMsg: "Stunden dürfen nicht negativ sein." }],
["night_rate", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["weekend_hours", { min: 0, rangeMsg: "Stunden dürfen nicht negativ sein." }],
["weekend_rate", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }]]);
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
sentenceText: "Tageslohn " + fmtMoney("USD", r.day) + " + Nachtlohn " + fmtMoney("USD", r.night) + " + Wochenendlohn " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " für die Schicht."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Tageslohn: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Nacht- + Wochenendlohn: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Tageslohn vom gesamten Schichtlohn");
renderTable(ctx.breakBody, [
["Tageslohn (" + fmtNum(r.v.day_hours, 2) + " Stunden)", fmtMoney("USD", r.day)],
["Nachtlohn (" + fmtNum(r.v.night_hours, 2) + " Stunden)", fmtMoney("USD", r.night)],
["Wochenendlohn (" + fmtNum(r.v.weekend_hours, 2) + " Stunden)", fmtMoney("USD", r.weekend)],
["Gesamtlohn (Ihr Ergebnis)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Diese Weckzeit ist ungültig. Verwenden Sie Stunden und Minuten." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Die Minuten zum Einschlafen müssen zwischen 0 und 120 liegen." }]]);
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
sentenceText: "Um aufzuwachen um " + r.wake + " nach 5 Schlafzyklen zu je 90 Minuten, gehen Sie um " + r.bed[5] + ". Für 6 Zyklen gehen Sie um " + r.bed[6] + ", und für 4 Zyklen um " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Beste Schlafenszeit (5 Zyklen, 7.5 Stunden): " + r.bed[5];
ctx.legendB.textContent = "6 Zyklen (9 Stunden): " + r.bed[6] + "  |  4 Zyklen (6 Stunden): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Balken zeigt 7.5 Stunden Schlaf von 9 Stunden");
renderTable(ctx.breakBody, [
["Weckzeit", r.wake],
["Minuten zum Einschlafen", "" + Math.round(r.fall)],
["Schlafenszeit für 6 Zyklen (9 Stunden)", r.bed[6]],
["Schlafenszeit für 5 Zyklen (7.5 Stunden, Ihr Ergebnis)", r.bed[5]],
["Schlafenszeit für 4 Zyklen (6 Stunden)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Schritte müssen zwischen 0 und 100,000 pro Tag liegen." }],
["weight", { min: 20, max: 300, rangeMsg: "Das Gewicht muss zwischen 20 und 300 kg liegen." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " Kalorien"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " Schritte bei " + fmtNum(r.weight, 2) + " kg verbrennen etwa " + r.kcal + " Kalorien. Dies ist nur eine allgemeine Orientierung, keine medizinische Beratung."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Verbrannte Kalorien: " + r.kcal;
ctx.legendB.textContent = "Schritte: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Schritte von 10,000 Schritten");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Körpergewicht", fmtNum(r.weight, 2) + " kg"],
["Kalorien für 5,000 Schritte", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorien für 10,000 Schritte", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorien für 15,000 Schritte", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Verbrannte Kalorien (Ihr Ergebnis)", r.kcal + " Kalorien"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Das ist keine gültige IPv4-Adresse. Verwenden Sie vier Zahlen von 0 bis 255, getrennt durch Punkte." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Das ist keine gültige IPv4-Adresse. Verwenden Sie vier Zahlen von 0 bis 255, getrennt durch Punkte." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Das ist keine gültige IPv4-Adresse. Verwenden Sie vier Zahlen von 0 bis 255, getrennt durch Punkte." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Die Präfixlänge muss von 0 bis 32 sein." }]]);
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
sentenceText: "Netzwerk " + ipText(r.network) + ", Broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " nutzbare Hosts."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Netzwerk: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Präfixlänge von 32 Bits");
renderTable(ctx.breakBody, [
["Adresse angegeben", r.ip],
["Subnetzmaske", ipText(r.mask)],
["Netzwerkadresse (Ihr Ergebnis)", ipText(r.network) + "/" + r.prefix],
["Broadcast-Adresse", ipText(r.broadcast)],
["Erster nutzbarer Host", ipText(r.first)],
["Letzter nutzbarer Host", ipText(r.last)],
["Nutzbare Hosts", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Beträge dürfen nicht negativ sein." }],
["tile_length", { min: 0, rangeMsg: "Längen müssen größer als null sein." }],
["tile_width", { min: 0, rangeMsg: "Längen müssen größer als null sein." }],
["waste", { min: 0, max: 100, rangeMsg: "Verschnitt muss zwischen 0% und 100% liegen." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " Fliesen"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Für " + fmtNum(r.area, 2) + " m² brauchen Sie " + r.tiles + " Fliesen, das sind " + r.boxes + " Kartons zu 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Benötigte Fliesen: " + r.tiles;
ctx.legendB.textContent = "10er-Kartons: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Balken zeigt die benötigten Fliesen von 500 Fliesen");
renderTable(ctx.breakBody, [
["Grundfläche", fmtNum(r.area, 2) + " m²"],
["Fläche einer Fliese", fmtNum(r.tileArea, 4) + " m²"],
["Fliesen ohne Verschnitt", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Benötigte Fliesen (Ihr Ergebnis)", "" + r.tiles],
["Benötigte 10er-Kartons", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Das Gewicht muss zwischen 20 und 300 kg liegen." }],
["activity", { min: 0, max: 5, rangeMsg: "Die Aktivität muss zwischen 0 und 5 Stunden pro Tag liegen." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " Liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Um " + fmtNum(r.weight, 2) + " kg mit " + fmtNum(r.activity, 2) + " aktive Stunden, streben Sie " + fmtNum(r.litres, 1) + " Liter Wasser pro Tag. Dies ist nur eine allgemeine Orientierung, keine medizinische Beratung."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Tägliche Aufnahme: " + fmtNum(r.litres, 1) + " Liter";
ctx.legendB.textContent = "Orientierung: höchstens etwa 4 Liter pro Tag";
ctx.bar.setAttribute("aria-label", "Balken zeigt die tägliche Aufnahme von 4 Litern");
renderTable(ctx.breakBody, [
["Grundbetrag (35 ml pro kg)", fmtNum(r.base, 2) + " Liter"],
["Zusätzlich für Aktivität (400 ml pro Stunde)", fmtNum(r.extra, 2) + " Liter"],
["Tägliche Wasseraufnahme (Ihr Ergebnis)", fmtNum(r.litres, 1) + " Liter"],
["In Millilitern", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Feiertage dürfen nicht negativ sein." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Das Startdatum liegt nach dem Enddatum." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Die Feiertage dürfen nicht mehr sein als die Werktage im Zeitraum." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " Arbeitstag" : " Arbeitstage"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Von " + fmtDate(r.start) + " zu " + fmtDate(r.end) + " es gibt " + r.business + " " + pluralWord(r.business, "Werktag", "Werktage") + ", und mit " + r.holidays + " " + pluralWord(r.holidays, "Feiertag", "Feiertage") + " abgezogen, gibt es " + r.working + " " + pluralWord(r.working, "Arbeitstag", "Arbeitstage") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Arbeitstage: " + r.working;
ctx.legendB.textContent = "Werktage vor Feiertagen: " + r.business;
ctx.bar.setAttribute("aria-label", "Balken zeigt die Arbeitstage von den Werktagen");
renderTable(ctx.breakBody, [
["Startdatum", fmtDate(r.start)],
["Enddatum", fmtDate(r.end)],
["Tage gesamt (beide Enden gezählt)", "" + r.total],
["Wochenendtage", "" + r.weekend],
["Werktage", "" + r.business],
["Feiertage", "" + r.holidays],
["Arbeitstage (Ihr Ergebnis)", "" + r.working]
]);
}
};


    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Alter des Hundes (Jahre)", min: 0, allowZero: false, max: 30 }
        ], "Geben Sie das Alter Ihres Hundes in Jahren ein, und das Äquivalent in Menschenjahren erscheint hier — kein Knopf zu drücken.");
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
          ? "Nach der logarithmischen Formel ist ein " + fmtSci(r.age) + " Jahre alter Hund etwa " + fmtNum(r.log, 0) + " in Menschenjahren. Die Größentabelle gibt " + fmtNum(r.table, 0) + " für einen " + ({small: "kleinen", medium: "mittelgroßen", large: "großen"})[r.size] + " Hund. Die alte \u201CMal-7\u201D-Regel würde " + fmtNum(r.myth, 0) + " — es ist ein Mythos, denn Hunde rasen durch ihre ersten zwei Jahre und altern danach viel langsamer."
          : "Ein Welpe von " + fmtSci(r.age) + " Jahren ist etwa " + fmtNum(r.table, 0) + " in Menschenjahren nach der Größentabelle (das erste Jahr eines Hundelebens sind etwa 15 Menschenjahre). Die logarithmische Formel gilt erst ab Alter 1. Die alte Regel „mit 7 multiplizieren“ würde sagen " + fmtNum(r.myth, 0) + " — es ist ein Mythos, denn Hunde reifen am Anfang viel schneller als das.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " Menschenjahre",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Menschenjahre: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Hundejahre: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Balken, der " + fmtNum(r.value, 0) + " Menschenjahre auf einer Skala bis 100 zeigt");
        var rows = [
          ["Alter des Hundes", fmtSci(r.age) + pluralWord(r.age, " Jahr", " Jahre")],
          ["Menschenjahre, logarithmische Formel (Ihr Ergebnis)", r.log !== null ? fmtNum(r.log, 0) : "Gilt ab Alter 1"],
          ["Menschenjahre, Größentabelle — kleiner Hund", fmtNum(r.small, 0)],
          ["Menschenjahre, Größentabelle — mittelgroßer Hund", fmtNum(r.medium, 0)],
          ["Menschenjahre, Größentabelle — großer Hund", fmtNum(r.large, 0)],
          ["Die alte 7-Jahres-Regel (ein Mythos)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Wählen Sie oben ein Datum, und die Mondphase für diese Nacht erscheint hier — kein Knopf zu drücken." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Dieses Datum konnte nicht gelesen werden. Bitte wählen Sie das Datum erneut." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Neumond", "Zunehmende Sichel", "Erstes Viertel", "Zunehmender Mond", "Vollmond", "Abnehmender Mond", "Letztes Viertel", "Abnehmende Sichel"];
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
          sentenceText: "Am " + fmtDateLong(r.date) + " ist der Mond ein " + r.name + ", " + fmtNum(r.age, 1) + " Tage in seinem 29.53-Tage-Zyklus und " + fmtNum(r.illum, 0) + "% beleuchtet. Der nächste Neumond ist " + fmtDateLong(r.nextNew) + " und der nächste Vollmond ist " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Von der Sonne beleuchtet: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Mondalter: " + fmtNum(r.age, 1) + " Tage";
        ctx.bar.setAttribute("aria-label", "Balken, der " + fmtNum(r.illum, 0) + " Prozent des Mondes beleuchtet");
        renderTable(ctx.breakBody, [
          ["Mondphase (Ihr Ergebnis)", r.name],
          ["Beleuchtung", fmtNum(r.illum, 1) + "%"],
          ["Mondalter", fmtNum(r.age, 1) + " Tage"],
          ["Nächster Neumond", fmtDateLong(r.nextNew)],
          ["Nächster Vollmond", fmtDateLong(r.nextFull)],
          ["Geprüftes Datum", fmtDateLong(r.date)]
        ]);
      }
    };

