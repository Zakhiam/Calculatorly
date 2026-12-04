ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La data di inizio è dopo la data di fine." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " giorno lavorativo" : " giorni lavorativi"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Da " + fmtDate(r.start) + " a " + fmtDate(r.end) + " ci sono " + r.total + " giorni in totale, " + r.weekend + " di essi giorni del fine settimana, lasciando " + r.business + " giorni lavorativi."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Giorni lavorativi: " + r.business;
ctx.legendB.textContent = "Giorni del fine settimana: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Barra che mostra i giorni lavorativi sui giorni totali");
renderTable(ctx.breakBody, [
["Data di inizio", fmtDate(r.start)],
["Data di fine", fmtDate(r.end)],
["Giorni totali (entrambe le estremità contate)", "" + r.total],
["Giorni del fine settimana", "" + r.weekend],
["Giorni lavorativi (il tuo risultato)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Le lunghezze devono essere maggiori di zero." }],
["width", { min: 0, rangeMsg: "Le lunghezze devono essere maggiori di zero." }],
["depth", { min: 0, rangeMsg: "Le lunghezze devono essere maggiori di zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Gli scarti devono essere tra 0% e 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Le lunghezze devono essere maggiori di zero." };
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
sentenceText: "La lastra ha bisogno di " + fmtNum(r.withWaste, 2) + " m³ di calcestruzzo con scarti inclusi, che sono " + r.bags + " sacchi da 25 kg e pesa " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volume da ordinare: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume senza scarti: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Barra che mostra il volume da ordinare su 5 metri cubi");
renderTable(ctx.breakBody, [
["Volume senza scarti", fmtNum(r.vol, 2) + " m³"],
["Volume con scarti (il tuo risultato)", fmtNum(r.withWaste, 2) + " m³"],
["Sacchi da 25 kg necessari", "" + r.bags],
["Peso del calcestruzzo", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Quella data non è valida. Usa il selettore di data." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "La data obiettivo è nel passato." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " giorni, " + r.hours + " ore, " + r.minutes + " minuti, " + r.seconds + " secondi";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fino a " + fmtDate(r.target) + " ci sono " + r.days + " giorni, " + r.hours + " ore, " + r.minutes + " minuti e " + r.seconds + " secondi rimasti. Aggiorna la pagina per aggiornare il conteggio."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Giorni rimasti: " + r.days;
ctx.legendB.textContent = "Data obiettivo: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Barra che mostra i giorni rimasti su un anno");
renderTable(ctx.breakBody, [
["Data obiettivo", fmtDate(r.target)],
["Giorni rimasti", "" + r.days],
["Settimane rimaste", fmtNum(r.days / 7, 2)],
["Ore rimaste in totale", fmtNum(r.days * 24 + r.hours, 0)],
["Tempo rimasto (il tuo risultato)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Le aliquote devono essere tra 0% e 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Le aliquote devono essere tra 0% e 100%." }],
["term", { min: 1, max: 50, rangeMsg: "La durata deve essere tra 1 e 50 anni." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Entrambi i prestiti costano lo stesso: $" + fmtNum(r.fixedTotal, 2) + " in totale.";
if (r.fixedTotal < r.varTotal) return "Il fisso è più economico di $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabile è più economico di $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Costi fissi " + fmtMoney("USD", r.fixedTotal) + " in totale e i costi variabili " + fmtMoney("USD", r.varTotal) + " in totale in " + r.months + " mesi, se il tasso variabile non si muove mai."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Totale fisso: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Totale variabile: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Barra che mostra il totale più economico sul totale più caro");
renderTable(ctx.breakBody, [
["Rata mensile fissa", fmtMoney("USD", r.fixedPay)],
["Rata mensile variabile", fmtMoney("USD", r.varPay)],
["Costo totale fisso", fmtMoney("USD", r.fixedTotal)],
["Costo totale variabile", fmtMoney("USD", r.varTotal)],
["Differenza (il tuo risultato)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["costs", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["hours", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " all'ora"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Per coprire " + fmtMoney("USD", r.total) + " in " + fmtNum(r.hours, 2) + " ore fatturabili, addebita " + fmtMoney("USD", r.rate) + " all'ora."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Reddito obiettivo: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Costi aziendali: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Barra che mostra il reddito obiettivo sul totale annuale da coprire");
renderTable(ctx.breakBody, [
["Reddito annuale obiettivo", fmtMoney("USD", r.salary)],
["Costi aziendali annuali", fmtMoney("USD", r.costs)],
["Totale annuale da coprire", fmtMoney("USD", r.total)],
["Ore fatturabili", fmtNum(r.hours, 2)],
["Tariffa oraria (il tuo risultato)", fmtMoney("USD", r.rate) + " all'ora"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["rate", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "La data di pagamento è prima della data di scadenza, quindi non sono dovuti interessi di ritardo." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " fattura a " + fmtNum(r.rate, 2) + "% all'anno, pagato " + r.days + " giorni di ritardo, deve " + fmtMoney("USD", r.interest) + " in interessi."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Giorni di ritardo: " + r.days;
ctx.legendB.textContent = "Interessi: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra che mostra i giorni di ritardo su un anno");
renderTable(ctx.breakBody, [
["Importo della fattura", fmtMoney("USD", r.amount)],
["Tasso di interesse annuale", fmtNum(r.rate, 2) + "%"],
["Giorni di ritardo", "" + r.days],
["Interessi dovuti (il tuo risultato)", fmtMoney("USD", r.interest)],
["Totale da pagare (fattura + interessi)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["a_bonus", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["a_benefits", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["b_salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["b_bonus", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["b_benefits", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Entrambe le offerte sono uguali: $" + fmtNum(r.aTotal, 2) + " ciascuna.";
if (r.aTotal > r.bTotal) return "L'offerta A è migliore di $" + fmtNum(r.aTotal - r.bTotal, 2);
return "L'offerta B è migliore di $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "L'offerta A vale $" + fmtNum(r.aTotal, 2) + " all'anno e l'offerta B vale $" + fmtNum(r.bTotal, 2) + " all'anno."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Totale dell'offerta A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Totale dell'offerta B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'offerta migliore sui due totali");
renderTable(ctx.breakBody, [
["Offerta A: stipendio", fmtMoney("USD", r.a.a_salary)],
["Offerta A: bonus + benefit", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Totale dell'offerta A (il tuo risultato)", fmtMoney("USD", r.aTotal)],
["Offerta B: stipendio", fmtMoney("USD", r.b.b_salary)],
["Offerta B: bonus + benefit", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Totale dell'offerta B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["rate", { min: 0, max: 100, rangeMsg: "Le aliquote devono essere tra 0% e 100%." }],
["term", { min: 1, max: 50, rangeMsg: "La durata deve essere tra 1 e 50 anni." }],
["extra", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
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
sentenceText: "Pagando " + fmtMoney("USD", r.extra) + " extra al mese fa risparmiare " + fmtMoney("USD", r.saved) + " in interessi e finisce il prestito " + r.monthsSaved + " mesi prima."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Interessi risparmiati: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Interessi senza pagamenti extra: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi risparmiati sugli interessi senza pagamenti extra");
renderTable(ctx.breakBody, [
["Rata mensile normale", fmtMoney("USD", r.basePay)],
["Mesi senza pagamenti extra", "" + r.baseMonths],
["Interessi senza pagamenti extra", fmtMoney("USD", r.baseInterest)],
["Mesi con pagamenti extra", "" + r.newMonths],
["Interessi con pagamenti extra", fmtMoney("USD", r.newInterest)],
["Interessi risparmiati (il tuo risultato)", fmtMoney("USD", r.saved)],
["Mesi risparmiati", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["hours", { min: 0, max: 168, rangeMsg: "Le ore in una settimana devono essere tra 0 e 168." }]]);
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
sent = "In Australia, " + fmtNum(r.otHours, 2) + " ore di straordinario pagano " + fmtMoney("USD", r.pay) + ": il primo " + fmtNum(first2, 2) + " ore a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") e l'altro " + fmtNum(rest, 2) + " ore a " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "In Australia, " + fmtNum(r.otHours, 2) + " ore di straordinario a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagano " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Negli USA, " + fmtNum(r.otHours, 2) + " ore di straordinario a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagano " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Ore di straordinario: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Ore ordinarie: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra le ore di straordinario sulle ore lavorate");
renderTable(ctx.breakBody, [
["Tariffa oraria", fmtMoney("USD", r.rate)],
["Tariffa degli straordinari", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Ore totali lavorate", fmtNum(r.hours, 2)],
["Ore ordinarie", fmtNum(r.ordinary, 2)],
["Ore di straordinario", fmtNum(r.otHours, 2)],
["Retribuzione degli straordinari (il tuo risultato)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["coats", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["coverage", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["waste", { min: 0, max: 100, rangeMsg: "Gli scarti devono essere tra 0% e 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litri"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Per " + fmtNum(r.area, 2) + " m² con " + fmtNum(r.coats, 2) + " mani di cui hai bisogno " + fmtNum(r.litres, 2) + " litri di vernice, che sono " + r.tins + " latte da 5 litri."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Vernice necessaria: " + fmtNum(r.litres, 2) + " litri";
ctx.legendB.textContent = "Latte da 5 litri: " + r.tins;
ctx.bar.setAttribute("aria-label", "Barra che mostra i litri necessari su 20 litri");
renderTable(ctx.breakBody, [
["Area della parete", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Vernice per una mano", fmtNum(r.perCoat, 2) + " litri"],
["Vernice necessaria (il tuo risultato)", fmtNum(r.litres, 2) + " litri"],
["Latte da 5 litri necessarie", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["weeks", { min: 0, max: 52, rangeMsg: "Le settimane di congedo devono essere tra 0 e 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "La percentuale di retribuzione non può essere più del 100%." }]]);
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
sentenceText: "Retribuzione settimanale " + fmtMoney("USD", r.weekly) + " per " + fmtNum(r.weeks, 2) + " settimane a " + fmtNum(r.payRate, 2) + "% dà " + fmtMoney("USD", r.total) + " per il congedo."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Retribuzione del congedo: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Stipendio annuale: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione del congedo sullo stipendio annuale");
renderTable(ctx.breakBody, [
["Stipendio annuale", fmtMoney("USD", r.salary)],
["Retribuzione settimanale", fmtMoney("USD", r.weekly)],
["Settimane di congedo", fmtNum(r.weeks, 2)],
["Tariffa di retribuzione", fmtNum(r.payRate, 2) + "%"],
["Retribuzione totale del congedo (il tuo risultato)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Quella password è oltre 128 caratteri, che non possono essere controllati qui." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Molto debole" : (entropy < 36 ? "Debole" : (entropy < 60 ? "Discreto" : (entropy < 80 ? "Forte" : "Molto forte")));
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
sentenceText: "Questa password è " + r.band + " con " + r.bits + " bit di entropia. È stata controllata solo nel tuo browser e non è mai stata inviata da nessuna parte."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Forza: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Lunghezza: " + r.length + " caratteri";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'entropia su 128 bit");
renderTable(ctx.breakBody, [
["Lunghezza della password", "" + r.length + " caratteri"],
["Lettere minuscole (a-z)", r.hasLower ? "Sì (+26)" : "No"],
["Lettere maiuscole (A-Z)", r.hasUpper ? "Sì (+26)" : "No"],
["Cifre (0-9)", r.hasDigit ? "Sì (+10)" : "No"],
["Symbols", r.hasSymbol ? "Sì (+33)" : "No"],
["Dimensione dell'insieme di caratteri", "" + r.pool],
["Entropia (il tuo risultato)", r.bits + " bit"],
["Tempo stimato per violarla", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Il primo giorno dell'ultimo ciclo non può essere nel futuro." };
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
sentenceText: "La data di scadenza stimata è " + fmtDate(r.due) + ", 280 giorni dopo il primo giorno dell'ultimo ciclo. Questa è solo una stima, non un consiglio medico."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Data di scadenza: " + fmtDate(r.due);
ctx.legendB.textContent = "Primo giorno dell'ultimo ciclo: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Barra che mostra le settimane passate su 40 settimane");
renderTable(ctx.breakBody, [
["Primo giorno dell'ultimo ciclo", fmtDate(r.lmp)],
["Ecografia della 12ª settimana (circa)", fmtDate(r.scan12)],
["Ecografia della 20ª settimana (circa)", fmtDate(r.scan20)],
["Il primo trimestre finisce (13 settimane, 6 giorni)", fmtDate(r.t1end)],
["Il secondo trimestre finisce (27 settimane, 6 giorni)", fmtDate(r.t2end)],
["Termine completo (37 settimane)", fmtDate(r.fullTerm)],
["Data di scadenza stimata (il tuo risultato)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["worked", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["year_days", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "I giorni lavorati non possono essere più dei giorni lavorativi nell'anno." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " giorni"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Con " + fmtNum(r.worked, 2) + " di " + fmtNum(r.yearDays, 2) + " giorni lavorativi fatti, hai maturato " + fmtNum(r.earned, 2) + " giorni dei tuoi " + fmtNum(r.allowance, 2) + "-giorni di indennità."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Giorni maturati: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Giorni ancora da maturare: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra i giorni maturati sull'indennità annuale");
renderTable(ctx.breakBody, [
["Indennità annuale", fmtNum(r.allowance, 2) + " giorni"],
["Giorni lavorativi fatti", fmtNum(r.worked, 2)],
["Giorni lavorativi nell'anno", fmtNum(r.yearDays, 2)],
["Giorni maturati (il tuo risultato)", fmtNum(r.earned, 2) + " giorni"],
["Giorni ancora da maturare", fmtNum(r.allowance - r.earned, 2) + " giorni"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "L'età deve essere tra 16 e 100." }],
["years", { min: 0, max: 60, rangeMsg: "Gli anni di servizio devono essere tra 0 e 60." }],
["weekly_pay", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "L'indennità di licenziamento legale ha bisogno di almeno 2 anni interi di servizio." };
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
sentenceText: fmtNum(r.weeks, 2) + " settimane di retribuzione a " + fmtMoney("GBP", r.capped) + " a settimana dà un'indennità di licenziamento legale di " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Settimane di retribuzione: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Il massimo che chiunque può ottenere: 30 settimane";
ctx.bar.setAttribute("aria-label", "Barra che mostra le settimane di retribuzione sul massimo di 30 settimane");
renderTable(ctx.breakBody, [
["Anni sotto i 22 (0.5 settimane ciascuno)", "" + r.under22],
["Anni di età da 22 a 40 (1 settimana ciascuno)", "" + r.mid],
["Anni di età da 41 in su (1.5 settimane ciascuno)", "" + r.over41],
["Settimane totali di retribuzione", fmtNum(r.weeks, 2)],
["Retribuzione settimanale usata (con tetto a £751.00)", fmtMoney("GBP", r.capped)],
["Indennità di licenziamento legale (il tuo risultato)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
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
sentenceText: "Il " + fmtNum(r.salary, 2) + " in ogni valuta, il Regno Unito lascia £" + fmtNum(r.uk, 2) + ", gli USA lasciano $" + fmtNum(r.us, 2) + ", l'Australia lascia A$" + fmtNum(r.au, 2) + " e il Canada lascia C$" + fmtNum(r.ca, 2) + ". Questa è solo una stima, non un consiglio professionale."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Migliore retribuzione netta: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Stipendio lordo: " + fmtNum(r.salary, 2) + " in ogni valuta";
ctx.bar.setAttribute("aria-label", "Barra che mostra la migliore retribuzione netta sullo stipendio lordo");
renderTable(ctx.breakBody, [
["Retribuzione netta Regno Unito", "£" + fmtNum(r.uk, 2)],
["Retribuzione netta USA", "$" + fmtNum(r.us, 2)],
["Retribuzione netta Australia", "A$" + fmtNum(r.au, 2)],
["Retribuzione netta Canada", "C$" + fmtNum(r.ca, 2)],
["Retribuzione netta più alta (il tuo risultato)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["sacrifice", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "L'importo rinunciato non può essere più dello stipendio." };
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
sentenceText: "Rinunciando " + fmtMoney("AUD", r.sacrifice) + " fa risparmiare " + fmtMoney("AUD", r.saved) + " in imposte; la retribuzione netta scende a " + fmtMoney("AUD", r.takeAfter) + " e " + fmtMoney("AUD", r.superIn) + " va in super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Imposta risparmiata: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Rinunciato: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta risparmiata sull'importo rinunciato");
renderTable(ctx.breakBody, [
["Imposta sull'intero stipendio", fmtMoney("AUD", r.taxBefore)],
["Imposta dopo la rinuncia", fmtMoney("AUD", r.taxAfter)],
["Imposta risparmiata (il tuo risultato)", fmtMoney("AUD", r.saved)],
["Retribuzione netta prima", fmtMoney("AUD", r.takeBefore)],
["Retribuzione netta dopo", fmtMoney("AUD", r.takeAfter)],
["Importo in super (dopo l'imposta del fondo del 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["sacrifice", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "L'importo rinunciato non può essere più dello stipendio." };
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
sentenceText: "Rinunciando " + fmtMoney("GBP", r.sacrifice) + " fa risparmiare " + fmtMoney("GBP", r.saved) + " in imposte e National Insurance; la retribuzione netta scende a " + fmtMoney("GBP", r.takeAfter) + " e " + fmtMoney("GBP", r.sacrifice) + " va nella tua pensione."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Imposta e National Insurance risparmiate: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Rinunciato: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra che mostra il risparmio sull'importo rinunciato");
renderTable(ctx.breakBody, [
["Imposta sul reddito prima", fmtMoney("GBP", r.taxBefore)],
["National Insurance prima", fmtMoney("GBP", r.niBefore)],
["Imposta sul reddito dopo", fmtMoney("GBP", r.taxAfter)],
["National Insurance dopo", fmtMoney("GBP", r.niAfter)],
["Totale risparmiato (il tuo risultato)", fmtMoney("GBP", r.saved)],
["Retribuzione netta dopo", fmtMoney("GBP", r.takeAfter)],
["Importo nella pensione", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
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
sentenceText: "Su un " + fmtMoney("USD", r.price) + " acquisto in " + r.name + " l'imposta base sulle vendite è " + fmtMoney("USD", r.tax) + ", quindi il totale è " + fmtMoney("USD", r.price + r.tax) + ". L'imposta di contea e città può aggiungere di più."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Imposta base sulle vendite: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Prezzo prima dell'imposta: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta base sulle vendite sul totale da pagare");
renderTable(ctx.breakBody, [
["Prezzo prima dell'imposta", fmtMoney("USD", r.price)],
["Aliquota base in " + r.name, fmtNum(r.rate, 3) + "%"],
["Imposta base sulle vendite (il tuo risultato)", fmtMoney("USD", r.tax)],
["Totale da pagare", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Le aliquote devono essere tra 0% e 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Le aliquote devono essere tra 0% e 100%." }],
["months", { min: 1, max: 600, rangeMsg: "I mesi devono essere tra 1 e 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Entrambe le scelte sono uguali: $" + fmtNum(r.loanSaved, 2) + " guadagnati in entrambi i casi.";
if (r.loanSaved > r.savInt) return "Pagare il prestito vince di $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Il risparmio vince di $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Oltre " + r.months + " mesi, pagare il prestito fa risparmiare " + fmtMoney("USD", r.loanSaved) + " in interessi e i risparmi guadagnano " + fmtMoney("USD", r.savInt) + " in interessi."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Interessi del prestito risparmiati: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Interessi di risparmio guadagnati: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Barra che mostra la scelta vincente sui due guadagni");
renderTable(ctx.breakBody, [
["Importo mensile", fmtMoney("USD", r.amount)],
["Mesi confrontati", "" + r.months],
["Interessi del prestito risparmiati", fmtMoney("USD", r.loanSaved)],
["Interessi di risparmio guadagnati", fmtMoney("USD", r.savInt)],
["Vincitore (il tuo risultato)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Le ore non possono essere negative." }],
["day_rate", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["night_hours", { min: 0, rangeMsg: "Le ore non possono essere negative." }],
["night_rate", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["weekend_hours", { min: 0, rangeMsg: "Le ore non possono essere negative." }],
["weekend_rate", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }]]);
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
sentenceText: "Retribuzione diurna " + fmtMoney("USD", r.day) + " + retribuzione notturna " + fmtMoney("USD", r.night) + " + retribuzione del fine settimana " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " per il turno."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Retribuzione diurna: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Retribuzione notturna + del fine settimana: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione diurna sulla retribuzione totale del turno");
renderTable(ctx.breakBody, [
["Retribuzione diurna (" + fmtNum(r.v.day_hours, 2) + " ore)", fmtMoney("USD", r.day)],
["Retribuzione notturna (" + fmtNum(r.v.night_hours, 2) + " ore)", fmtMoney("USD", r.night)],
["Retribuzione del fine settimana (" + fmtNum(r.v.weekend_hours, 2) + " ore)", fmtMoney("USD", r.weekend)],
["Retribuzione totale (il tuo risultato)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Quell'ora di sveglia non è valida. Usa ore e minuti." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "I minuti per addormentarsi devono essere tra 0 e 120." }]]);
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
sentenceText: "Per svegliarti alle " + r.wake + " dopo 5 cicli di sonno di 90 minuti, vai a dormire alle " + r.bed[5] + ". Per 6 cicli vai a dormire alle " + r.bed[6] + ", e per 4 cicli alle " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Migliore ora di andare a letto (5 cicli, 7.5 ore): " + r.bed[5];
ctx.legendB.textContent = "6 cicli (9 ore): " + r.bed[6] + "  | 4 cicli (6 ore): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Barra che mostra 7.5 ore di sonno su 9 ore");
renderTable(ctx.breakBody, [
["Ora di sveglia", r.wake],
["Minuti per addormentarsi", "" + Math.round(r.fall)],
["Ora di andare a letto per 6 cicli (9 ore)", r.bed[6]],
["Ora di andare a letto per 5 cicli (7.5 ore, il tuo risultato)", r.bed[5]],
["Ora di andare a letto per 4 cicli (6 ore)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "I passi devono essere tra 0 e 100,000 al giorno." }],
["weight", { min: 20, max: 300, rangeMsg: "Il peso deve essere tra 20 e 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calorie"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " passi a " + fmtNum(r.weight, 2) + " kg bruciano circa " + r.kcal + " calorie. Questa è solo una guida generale, non un consiglio medico."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calorie bruciate: " + r.kcal;
ctx.legendB.textContent = "Passi: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Barra che mostra i passi su 10,000 passi");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Peso corporeo", fmtNum(r.weight, 2) + " kg"],
["Calorie per 5,000 passi", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calorie per 10,000 passi", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calorie per 15,000 passi", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calorie bruciate (il tuo risultato)", r.kcal + " calorie"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Non è un indirizzo IPv4 valido. Usa quattro numeri da 0 a 255, separati da punti." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Non è un indirizzo IPv4 valido. Usa quattro numeri da 0 a 255, separati da punti." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Non è un indirizzo IPv4 valido. Usa quattro numeri da 0 a 255, separati da punti." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "La lunghezza del prefisso deve essere da 0 a 32." }]]);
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
sentenceText: "Rete " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " host utilizzabili."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Rete: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Barra che mostra la lunghezza del prefisso su 32 bit");
renderTable(ctx.breakBody, [
["Indirizzo dato", r.ip],
["Maschera di sottorete", ipText(r.mask)],
["Indirizzo di rete (il tuo risultato)", ipText(r.network) + "/" + r.prefix],
["Indirizzo broadcast", ipText(r.broadcast)],
["Primo host utilizzabile", ipText(r.first)],
["Ultimo host utilizzabile", ipText(r.last)],
["Host utilizzabili", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Gli importi non possono essere negativi." }],
["tile_length", { min: 0, rangeMsg: "Le lunghezze devono essere maggiori di zero." }],
["tile_width", { min: 0, rangeMsg: "Le lunghezze devono essere maggiori di zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Gli scarti devono essere tra 0% e 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " piastrelle"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Per " + fmtNum(r.area, 2) + " m² di cui hai bisogno " + r.tiles + " piastrelle, che sono " + r.boxes + " scatole da 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Piastrelle necessarie: " + r.tiles;
ctx.legendB.textContent = "Scatole da 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Barra che mostra le piastrelle necessarie su 500 piastrelle");
renderTable(ctx.breakBody, [
["Area del pavimento", fmtNum(r.area, 2) + " m²"],
["Area di una piastrella", fmtNum(r.tileArea, 4) + " m²"],
["Piastrelle senza scarti", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Piastrelle necessarie (il tuo risultato)", "" + r.tiles],
["Scatole da 10 necessarie", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Il peso deve essere tra 20 e 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "L'attività deve essere tra 0 e 5 ore al giorno." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litri"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtNum(r.weight, 2) + " kg con " + fmtNum(r.activity, 2) + " ore attive, punta a " + fmtNum(r.litres, 1) + " litri di acqua al giorno. Questa è solo una guida generale, non un consiglio medico."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Assunzione giornaliera: " + fmtNum(r.litres, 1) + " litri";
ctx.legendB.textContent = "Guida: circa 4 litri al giorno al massimo";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'assunzione giornaliera su 4 litri");
renderTable(ctx.breakBody, [
["Importo base (35 ml per kg)", fmtNum(r.base, 2) + " litri"],
["Extra per attività (400 ml all'ora)", fmtNum(r.extra, 2) + " litri"],
["Assunzione giornaliera di acqua (il tuo risultato)", fmtNum(r.litres, 1) + " litri"],
["In millilitri", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Le festività non possono essere negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La data di inizio è dopo la data di fine." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Le festività non possono essere più dei giorni lavorativi nell'intervallo." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " giorno lavorativo" : " giorni lavorativi"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Da " + fmtDate(r.start) + " a " + fmtDate(r.end) + " ci sono " + r.business + " " + pluralWord(r.business, "giorno lavorativo", "giorni lavorativi") + " , e con " + r.holidays + " " + pluralWord(r.holidays, "festività pubblica", "festività pubbliche") + " tolti ci sono " + r.working + " " + pluralWord(r.working, "giorno lavorativo", "giorni lavorativi") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Giorni lavorativi: " + r.working;
ctx.legendB.textContent = "Giorni lavorativi prima delle festività: " + r.business;
ctx.bar.setAttribute("aria-label", "Barra che mostra i giorni lavorativi sui giorni lavorativi");
renderTable(ctx.breakBody, [
["Data di inizio", fmtDate(r.start)],
["Data di fine", fmtDate(r.end)],
["Giorni totali (entrambe le estremità contate)", "" + r.total],
["Giorni del fine settimana", "" + r.weekend],
["Giorni lavorativi", "" + r.business],
["Festività pubbliche", "" + r.holidays],
["Giorni lavorativi (il tuo risultato)", "" + r.working]
]);
}
};

function fmtDataITMoon(d) { return d.getUTCDate() + " " + ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"][d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Età del cane (anni)", min: 0, allowZero: false, max: 30 }
        ], "Digita l’età del tuo cane in anni e l’equivalente in anni umani appare qui — nessun pulsante da premere.");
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
          ? "Con la formula logaritmica un cane di " + fmtSci(r.age) + " anni ha circa " + fmtNum(r.log, 0) + " in anni umani. La tabella delle taglie dà " + fmtNum(r.table, 0) + " per un cane " + ({small: "piccolo", medium: "medio", large: "grande"})[r.size] + ". La vecchia regola \u201Cmoltiplica per 7\u201D direbbe " + fmtNum(r.myth, 0) + " — è un mito, perché i cani corrono attraverso i loro primi due anni e poi invecchiano molto più lentamente."
          : "Un cucciolo di " + fmtSci(r.age) + " anni ha circa " + fmtNum(r.table, 0) + " in anni umani sulla tabella delle taglie (il primo anno di vita di un cane è circa 15 anni umani). La formula logaritmica si applica solo dall’età 1 in su. La vecchia regola «moltiplica per 7» direbbe " + fmtNum(r.myth, 0) + " — è un mito, perché i cani maturano molto più in fretta all’inizio.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " anni umani",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Anni umani: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Anni del cane: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Barra che mostra " + fmtNum(r.value, 0) + " anni umani su una scala fino a 100");
        var rows = [
          ["Età del cane", fmtSci(r.age) + pluralWord(r.age, " anno", " anni")],
          ["Anni umani, formula logaritmica (il tuo risultato)", r.log !== null ? fmtNum(r.log, 0) : "Si applica dall’età 1 in su"],
          ["Anni umani, tabella delle taglie — cane piccolo", fmtNum(r.small, 0)],
          ["Anni umani, tabella delle taglie — cane medio", fmtNum(r.medium, 0)],
          ["Anni umani, tabella delle taglie — cane grande", fmtNum(r.large, 0)],
          ["La vecchia regola dei 7 anni (un mito)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Scegli una data sopra e la fase lunare per quella notte appare qui — nessun pulsante da premere." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Quella data non ha potuto essere letta. Per favore scegli di nuovo la data." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Luna nuova", "Luna crescente", "Primo quarto", "Gibbosa crescente", "Luna piena", "Gibbosa calante", "Ultimo quarto", "Luna calante"];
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
          sentenceText: "Il " + fmtDataITMoon(r.date) + " la luna è una " + r.name + ", " + fmtNum(r.age, 1) + " giorni nel suo ciclo di 29.53 giorni e " + fmtNum(r.illum, 0) + "% illuminata. La prossima luna nuova è " + fmtDataITMoon(r.nextNew) + " e la prossima luna piena è " + fmtDataITMoon(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Illuminata dal sole: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Età della luna: " + fmtNum(r.age, 1) + " giorni";
        ctx.bar.setAttribute("aria-label", "Barra che mostra " + fmtNum(r.illum, 0) + " per cento della luna illuminata");
        renderTable(ctx.breakBody, [
          ["Fase lunare (il tuo risultato)", r.name],
          ["Illuminazione", fmtNum(r.illum, 1) + "%"],
          ["Età della luna", fmtNum(r.age, 1) + " giorni"],
          ["Prossima luna nuova", fmtDataITMoon(r.nextNew)],
          ["Prossima luna piena", fmtDataITMoon(r.nextFull)],
          ["Data controllata", fmtDataITMoon(r.date)]
        ]);
      }
    };

