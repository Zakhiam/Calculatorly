ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Data de început este după data de sfârșit." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " zi lucrătoare" : " zile lucrătoare"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De la " + fmtDate(r.start) + " la " + fmtDate(r.end) + " sunt " + r.total + " zile în total, " + r.weekend + " dintre ele zile de weekend, rămânând " + r.business + " zile lucrătoare."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Zile lucrătoare: " + r.business;
ctx.legendB.textContent = "Zile de weekend: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Bară care arată zilele lucrătoare din totalul de zile");
renderTable(ctx.breakBody, [
["Data de început", fmtDate(r.start)],
["Data de sfârșit", fmtDate(r.end)],
["Zilele totale (ambele capete numărate)", "" + r.total],
["Zile de weekend", "" + r.weekend],
["Zile lucrătoare (rezultatul tău)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Lungimile trebuie să fie mai mari decât zero." }],
["width", { min: 0, rangeMsg: "Lungimile trebuie să fie mai mari decât zero." }],
["depth", { min: 0, rangeMsg: "Lungimile trebuie să fie mai mari decât zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Pierderile trebuie să fie între 0% și 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Lungimile trebuie să fie mai mari decât zero." };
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
sentenceText: "Placa are nevoie de " + fmtNum(r.withWaste, 2) + " m³ de beton cu pierderile incluse, adică " + r.bags + " saci de 25 kg și cântărește " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volumul de comandat: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volumul fără pierderi: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Bară care arată volumul de comandat din 5 metri cubi");
renderTable(ctx.breakBody, [
["Volumul fără pierderi", fmtNum(r.vol, 2) + " m³"],
["Volumul cu pierderi (rezultatul tău)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg saci necesari", "" + r.bags],
["Greutatea betonului", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Acea dată nu este validă. Folosește selectorul de dată." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Data țintă este în trecut." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + ((r.days >= 20 && (r.days % 100 === 0 || r.days % 100 >= 20)) ? " de zile, " : " zile, ") + r.hours + ((r.hours >= 20 && (r.hours % 100 === 0 || r.hours % 100 >= 20)) ? " de ore, " : " ore, ") + r.minutes + (r.minutes === 1 ? " minut, " : ((r.minutes >= 20 && (r.minutes % 100 === 0 || r.minutes % 100 >= 20)) ? " de minute, " : " minute, ")) + r.seconds + (r.seconds === 1 ? " secundă" : ((r.seconds >= 20 && (r.seconds % 100 === 0 || r.seconds % 100 >= 20)) ? " de secunde" : " secunde"));
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Până la " + fmtDate(r.target) + " sunt " + r.days + " zile, " + r.hours + " ore, " + r.minutes + " minute și " + r.seconds + " secunde rămase. Reîmprospătează pagina pentru a actualiza numărătoarea."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Zile rămase: " + r.days;
ctx.legendB.textContent = "Data țintă: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Bară care arată zilele rămase dintr-un an");
renderTable(ctx.breakBody, [
["Data țintă", fmtDate(r.target)],
["Zile rămase", "" + r.days],
["Săptămâni rămase", fmtNum(r.days / 7, 2)],
["Ore rămase în total", fmtNum(r.days * 24 + r.hours, 0)],
["Timpul rămas (rezultatul tău)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Ratele trebuie să fie între 0% și 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Ratele trebuie să fie între 0% și 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Durata trebuie să fie între 1 și 50 de ani." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Ambele împrumuturi costă la fel: $" + fmtNum(r.fixedTotal, 2) + " în total.";
if (r.fixedTotal < r.varTotal) return "Fixul este mai ieftin cu $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabila este mai ieftină cu $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Costuri fixe " + fmtMoney("USD", r.fixedTotal) + " în total și costurile variabile " + fmtMoney("USD", r.varTotal) + " în total pe " + r.months + " luni, dacă rata variabilă nu se mișcă niciodată."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Totalul fix: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Totalul variabil: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Bară care arată totalul mai ieftin din totalul mai scump");
renderTable(ctx.breakBody, [
["Plata lunară fixă", fmtMoney("USD", r.fixedPay)],
["Rata lunară variabilă", fmtMoney("USD", r.varPay)],
["Costul total fix", fmtMoney("USD", r.fixedTotal)],
["Costul total variabil", fmtMoney("USD", r.varTotal)],
["Diferența (rezultatul tău)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["costs", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["hours", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " pe oră"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pentru a acoperi " + fmtMoney("USD", r.total) + " peste " + fmtNum(r.hours, 2) + " ore facturabile, taxează " + fmtMoney("USD", r.rate) + " pe oră."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Venitul țintă: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Costurile afacerii: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Bară care arată venitul țintă din totalul anual de acoperit");
renderTable(ctx.breakBody, [
["Venitul anual țintă", fmtMoney("USD", r.salary)],
["Costurile anuale ale afacerii", fmtMoney("USD", r.costs)],
["Totalul anual de acoperit", fmtMoney("USD", r.total)],
["Ore facturabile", fmtNum(r.hours, 2)],
["Tariful orar (rezultatul tău)", fmtMoney("USD", r.rate) + " pe oră"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["rate", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Data plății este înainte de data scadentă, deci nu se datorează dobândă de întârziere." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " factură la " + fmtNum(r.rate, 2) + "% pe an, plătită " + r.days + " zile întârziere, datorează " + fmtMoney("USD", r.interest) + " în dobândă."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Zile de întârziere: " + r.days;
ctx.legendB.textContent = "Dobânda: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bară care arată zilele de întârziere dintr-un an");
renderTable(ctx.breakBody, [
["Suma facturii", fmtMoney("USD", r.amount)],
["Rata anuală a dobânzii", fmtNum(r.rate, 2) + "%"],
["Zile de întârziere", "" + r.days],
["Dobânda datorată (rezultatul tău)", fmtMoney("USD", r.interest)],
["Totalul de plată (factura + dobânda)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["a_bonus", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["a_benefits", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["b_salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["b_bonus", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["b_benefits", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Ambele oferte sunt egale: $" + fmtNum(r.aTotal, 2) + " fiecare.";
if (r.aTotal > r.bTotal) return "Oferta A este mai bună cu $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Oferta B este mai bună cu $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Oferta A valorează $" + fmtNum(r.aTotal, 2) + " pe an, iar Oferta B valorează $" + fmtNum(r.bTotal, 2) + " pe an."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Totalul ofertei A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Totalul ofertei B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată oferta mai bună dintre cele două totaluri");
renderTable(ctx.breakBody, [
["Oferta A: salariul", fmtMoney("USD", r.a.a_salary)],
["Oferta A: bonus + beneficii", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Totalul ofertei A (rezultatul tău)", fmtMoney("USD", r.aTotal)],
["Oferta B: salariul", fmtMoney("USD", r.b.b_salary)],
["Oferta B: bonus + beneficii", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Totalul ofertei B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["rate", { min: 0, max: 100, rangeMsg: "Ratele trebuie să fie între 0% și 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Durata trebuie să fie între 1 și 50 de ani." }],
["extra", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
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
sentenceText: "Plătind " + fmtMoney("USD", r.extra) + " în plus pe lună economisesc " + fmtMoney("USD", r.saved) + " în dobândă și încheie împrumutul " + r.monthsSaved + " luni mai devreme."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Dobânda economisită: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Dobânda fără plăți suplimentare: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda economisită din dobânda fără plăți suplimentare");
renderTable(ctx.breakBody, [
["Rata lunară normală", fmtMoney("USD", r.basePay)],
["Luni fără plăți suplimentare", "" + r.baseMonths],
["Dobânda fără plăți suplimentare", fmtMoney("USD", r.baseInterest)],
["Luni cu plăți suplimentare", "" + r.newMonths],
["Dobânda cu plăți suplimentare", fmtMoney("USD", r.newInterest)],
["Dobânda economisită (rezultatul tău)", fmtMoney("USD", r.saved)],
["Luni economisite", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["hours", { min: 0, max: 168, rangeMsg: "Orele pe săptămână trebuie să fie între 0 și 168." }]]);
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
sent = "În Australia, " + fmtNum(r.otHours, 2) + " ore suplimentare plătesc " + fmtMoney("USD", r.pay) + ": primul " + fmtNum(first2, 2) + " ore la " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") și celălalt " + fmtNum(rest, 2) + " ore la " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "În Australia, " + fmtNum(r.otHours, 2) + " ore suplimentare la " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") plătesc " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "În SUA, " + fmtNum(r.otHours, 2) + " ore suplimentare la " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") plătesc " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Ore suplimentare: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Ore obișnuite: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată orele suplimentare din orele lucrate");
renderTable(ctx.breakBody, [
["Tariful orar", fmtMoney("USD", r.rate)],
["Tariful orelor suplimentare", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Orele totale lucrate", fmtNum(r.hours, 2)],
["Ore obișnuite", fmtNum(r.ordinary, 2)],
["Ore suplimentare", fmtNum(r.otHours, 2)],
["Plata orelor suplimentare (rezultatul tău)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["coats", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["coverage", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["waste", { min: 0, max: 100, rangeMsg: "Pierderile trebuie să fie între 0% și 100%." }]]);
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
sentenceText: "Pentru " + fmtNum(r.area, 2) + " m² cu " + fmtNum(r.coats, 2) + " straturi de care ai nevoie " + fmtNum(r.litres, 2) + " litri de vopsea, adică " + r.tins + " cutii de 5 litri."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Vopsea necesară: " + fmtNum(r.litres, 2) + " litri";
ctx.legendB.textContent = "Cutii de 5 litri: " + r.tins;
ctx.bar.setAttribute("aria-label", "Bară care arată litri necesari din 20 de litri");
renderTable(ctx.breakBody, [
["Suprafața peretelui", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Vopsea pentru un strat", fmtNum(r.perCoat, 2) + " litri"],
["Vopsea necesară (rezultatul tău)", fmtNum(r.litres, 2) + " litri"],
["5 litri cutii necesare", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["weeks", { min: 0, max: 52, rangeMsg: "Săptămânile de concediu trebuie să fie între 0 și 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Tariful de plată nu poate fi mai mare de 100%." }]]);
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
sentenceText: "Plata săptămânală " + fmtMoney("USD", r.weekly) + " pentru " + fmtNum(r.weeks, 2) + " săptămâni la " + fmtNum(r.payRate, 2) + "% dă " + fmtMoney("USD", r.total) + " pentru concediu."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Plata concediului: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Salariul anual: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Bară care arată plata concediului din salariul anual");
renderTable(ctx.breakBody, [
["Salariul anual", fmtMoney("USD", r.salary)],
["Plata săptămânală", fmtMoney("USD", r.weekly)],
["Săptămâni de concediu", fmtNum(r.weeks, 2)],
["Tariful de plată", fmtNum(r.payRate, 2) + "%"],
["Plata totală a concediului (rezultatul tău)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Acea parolă are peste 128 de caractere, ceea ce nu poate fi verificat aici." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Foarte slabă" : (entropy < 36 ? "Slabă" : (entropy < 60 ? "Acceptabilă" : (entropy < 80 ? "Puternică" : "Foarte puternică")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + ((r.bits >= 20 && (r.bits % 100 === 0 || r.bits % 100 >= 20)) ? " de biți)" : " biți)"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Această parolă este " + r.band + " cu " + r.bits + " biți de entropie. A fost verificată doar în browserul tău și nu a fost trimisă niciodată nicăieri."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Puterea: " + r.band + " (" + r.bits + " biți)";
ctx.legendB.textContent = "Lungimea: " + r.length + " caractere";
ctx.bar.setAttribute("aria-label", "Bară care arată entropia din 128 de biți");
renderTable(ctx.breakBody, [
["Lungimea parolei", "" + r.length + " caractere"],
["Litere mici (a-z)", r.hasLower ? "Da (+26)" : "No"],
["Litere mari (A-Z)", r.hasUpper ? "Da (+26)" : "No"],
["Cifre (0-9)", r.hasDigit ? "Da (+10)" : "No"],
["Symbols", r.hasSymbol ? "Da (+33)" : "No"],
["Mărimea setului de caractere", "" + r.pool],
["Entropia (rezultatul tău)", r.bits + " biți"],
["Timpul estimat de spargere", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Prima zi a ultimei menstruații nu poate fi în viitor." };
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
sentenceText: "Data estimată a nașterii este " + fmtDate(r.due) + ", la 280 de zile după prima zi a ultimei menstruații. Aceasta este doar o estimare, nu un sfat medical."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Data nașterii: " + fmtDate(r.due);
ctx.legendB.textContent = "Prima zi a ultimei menstruații: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Bară care arată săptămânile trecute din 40 de săptămâni");
renderTable(ctx.breakBody, [
["Prima zi a ultimei menstruații", fmtDate(r.lmp)],
["12 săptămâni ecografie (aproximativ)", fmtDate(r.scan12)],
["20 săptămâni ecografie (aproximativ)", fmtDate(r.scan20)],
["Primul trimestru se încheie (13 săptămâni, 6 zile)", fmtDate(r.t1end)],
["Al doilea trimestru se încheie (27 de săptămâni, 6 zile)", fmtDate(r.t2end)],
["Termenul complet (37 de săptămâni)", fmtDate(r.fullTerm)],
["Data estimată a nașterii (rezultatul tău)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["worked", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["year_days", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Zilele lucrate nu pot fi mai multe decât zilele lucrătoare din an." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " zile"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Cu " + fmtNum(r.worked, 2) + " de " + fmtNum(r.yearDays, 2) + " zile lucrătoare făcute, ai câștigat " + fmtNum(r.earned, 2) + " zile din " + fmtNum(r.allowance, 2) + "-alocație de o zi."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Zile câștigate: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Zile încă de câștigat: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată zilele câștigate din alocația anuală");
renderTable(ctx.breakBody, [
["Alocația anuală", fmtNum(r.allowance, 2) + " zile"],
["Zile lucrătoare făcute", fmtNum(r.worked, 2)],
["Zile lucrătoare în an", fmtNum(r.yearDays, 2)],
["Zile câștigate (rezultatul tău)", fmtNum(r.earned, 2) + " zile"],
["Zile încă de câștigat", fmtNum(r.allowance - r.earned, 2) + " zile"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Vârsta trebuie să fie între 16 și 100." }],
["years", { min: 0, max: 60, rangeMsg: "Anii de serviciu trebuie să fie între 0 și 60." }],
["weekly_pay", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Indemnizația legală de concediere are nevoie de cel puțin 2 ani întregi de serviciu." };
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
sentenceText: fmtNum(r.weeks, 2) + " săptămâni de plată la " + fmtMoney("GBP", r.capped) + " pe săptămână dă indemnizația legală de concediere de " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Săptămâni de plată: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Maximumul pe care îl poate obține oricine: 30 de săptămâni";
ctx.bar.setAttribute("aria-label", "Bară care arată săptămânile de plată din maximul de 30 de săptămâni");
renderTable(ctx.breakBody, [
["Ani sub 22 (0.5 săptămâni fiecare)", "" + r.under22],
["Ani cu vârsta de la 22 la 40 (1 săptămână fiecare)", "" + r.mid],
["Ani cu vârsta de 41 sau peste (1.5 săptămâni fiecare)", "" + r.over41],
["Săptămânile totale de plată", fmtNum(r.weeks, 2)],
["Plata săptămânală folosită (limitată la £751.00)", fmtMoney("GBP", r.capped)],
["Indemnizația legală de concediere (rezultatul tău)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["SUA", "$", us], ["Australia", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pe " + fmtNum(r.salary, 2) + " în fiecare monedă, Regatul Unit lasă £" + fmtNum(r.uk, 2) + ", SUA lasă $" + fmtNum(r.us, 2) + ", Australia lasă A$" + fmtNum(r.au, 2) + " iar Canada lasă C$" + fmtNum(r.ca, 2) + ". Aceasta este doar o estimare, nu un sfat profesional."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Cel mai bun venit net: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Salariul brut: " + fmtNum(r.salary, 2) + " în fiecare monedă";
ctx.bar.setAttribute("aria-label", "Bară care arată cel mai bun venit net din salariul brut");
renderTable(ctx.breakBody, [
["Venitul net din Regatul Unit", "£" + fmtNum(r.uk, 2)],
["Venitul net din SUA", "$" + fmtNum(r.us, 2)],
["Venitul net din Australia", "A$" + fmtNum(r.au, 2)],
["Venitul net din Canada", "C$" + fmtNum(r.ca, 2)],
["Cel mai mare venit net (rezultatul tău)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["sacrifice", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Suma sacrificată nu poate fi mai mare decât salariul." };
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
sentenceText: "Sacrificând " + fmtMoney("AUD", r.sacrifice) + " economisește " + fmtMoney("AUD", r.saved) + " în impozit; venitul net scade la " + fmtMoney("AUD", r.takeAfter) + " și " + fmtMoney("AUD", r.superIn) + " intră în super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impozitul economisit: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Sacrificat: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bară care arată impozitul economisit din suma sacrificată");
renderTable(ctx.breakBody, [
["Impozitul pe salariul întreg", fmtMoney("AUD", r.taxBefore)],
["Impozitul după sacrificiu", fmtMoney("AUD", r.taxAfter)],
["Impozitul economisit (rezultatul tău)", fmtMoney("AUD", r.saved)],
["Venitul net înainte", fmtMoney("AUD", r.takeBefore)],
["Venitul net după", fmtMoney("AUD", r.takeAfter)],
["Suma în super (după impozitul de 15% al fondului)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["sacrifice", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Suma sacrificată nu poate fi mai mare decât salariul." };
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
sentenceText: "Sacrificând " + fmtMoney("GBP", r.sacrifice) + " economisește " + fmtMoney("GBP", r.saved) + " în impozit și Asigurări Naționale; venitul net scade la " + fmtMoney("GBP", r.takeAfter) + " și " + fmtMoney("GBP", r.sacrifice) + " intră în pensia ta."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impozitul și Asigurările Naționale economisite: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Sacrificat: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bară care arată economia din suma sacrificată");
renderTable(ctx.breakBody, [
["Impozitul pe venit înainte", fmtMoney("GBP", r.taxBefore)],
["Asigurările Naționale înainte", fmtMoney("GBP", r.niBefore)],
["Impozitul pe venit după", fmtMoney("GBP", r.taxAfter)],
["Asigurările Naționale după", fmtMoney("GBP", r.niAfter)],
["Totalul economisit (rezultatul tău)", fmtMoney("GBP", r.saved)],
["Venitul net după", fmtMoney("GBP", r.takeAfter)],
["Suma în pensie", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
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
sentenceText: "Pe o " + fmtMoney("USD", r.price) + " cumpărătură în " + r.name + " taxa de bază pe vânzări este " + fmtMoney("USD", r.tax) + ", deci totalul este " + fmtMoney("USD", r.price + r.tax) + ". Impozitul de comitat și de oraș poate adăuga mai mult."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Taxa de bază pe vânzări: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Prețul înainte de impozit: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Bară care arată taxa de bază pe vânzări din totalul de plată");
renderTable(ctx.breakBody, [
["Prețul înainte de impozit", fmtMoney("USD", r.price)],
["Rata de bază în " + r.name, fmtNum(r.rate, 3) + "%"],
["Taxa de bază pe vânzări (rezultatul tău)", fmtMoney("USD", r.tax)],
["Totalul de plată", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Ratele trebuie să fie între 0% și 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Ratele trebuie să fie între 0% și 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Lunile trebuie să fie între 1 și 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Ambele alegeri sunt egale: $" + fmtNum(r.loanSaved, 2) + " câștigate în orice caz.";
if (r.loanSaved > r.savInt) return "Plata împrumutului câștigă cu $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Economisirea câștigă cu $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Peste " + r.months + " luni, plata împrumutului economisește " + fmtMoney("USD", r.loanSaved) + " în dobândă, iar economisirea câștigă " + fmtMoney("USD", r.savInt) + " în dobândă."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Dobânda economisită la împrumut: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Dobânda câștigată la economii: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Bară care arată alegerea câștigătoare dintre cele două câștiguri");
renderTable(ctx.breakBody, [
["Suma lunară", fmtMoney("USD", r.amount)],
["Luni comparate", "" + r.months],
["Dobânda economisită la împrumut", fmtMoney("USD", r.loanSaved)],
["Dobânda câștigată la economii", fmtMoney("USD", r.savInt)],
["Câștigătorul (rezultatul tău)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Orele nu pot fi negative." }],
["day_rate", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["night_hours", { min: 0, rangeMsg: "Orele nu pot fi negative." }],
["night_rate", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["weekend_hours", { min: 0, rangeMsg: "Orele nu pot fi negative." }],
["weekend_rate", { min: 0, rangeMsg: "Sumele nu pot fi negative." }]]);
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
sentenceText: "Plata de zi " + fmtMoney("USD", r.day) + " + plata de noapte " + fmtMoney("USD", r.night) + " + plata de weekend " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " pentru tură."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Plata de zi: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Plata de noapte + weekend: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Bară care arată plata de zi din plata totală a turei");
renderTable(ctx.breakBody, [
["Plata de zi (" + fmtNum(r.v.day_hours, 2) + " ore)", fmtMoney("USD", r.day)],
["Plata de noapte (" + fmtNum(r.v.night_hours, 2) + " ore)", fmtMoney("USD", r.night)],
["Plata de weekend (" + fmtNum(r.v.weekend_hours, 2) + " ore)", fmtMoney("USD", r.weekend)],
["Plata totală (rezultatul tău)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Acea oră de trezire nu este validă. Folosește ore și minute." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minutele până să adormi trebuie să fie între 0 și 120." }]]);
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
sentenceText: "Pentru a te trezi la " + r.wake + " după 5 cicluri de somn de 90 de minute, mergi la culcare la " + r.bed[5] + ". Pentru 6 cicluri mergi la culcare la " + r.bed[6] + ", și pentru 4 cicluri la " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Cea mai bună oră de culcare (5 cicluri, 7.5 ore): " + r.bed[5];
ctx.legendB.textContent = "6 cicluri (9 ore): " + r.bed[6] + "  |  4 cicluri (6 ore): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Bară care arată 7.5 ore de somn din 9 ore");
renderTable(ctx.breakBody, [
["Ora de trezire", r.wake],
["Minute până să adormi", "" + Math.round(r.fall)],
["Ora de culcare pentru 6 cicluri (9 ore)", r.bed[6]],
["Ora de culcare pentru 5 cicluri (7.5 ore, rezultatul tău)", r.bed[5]],
["Ora de culcare pentru 4 cicluri (6 ore)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Pașii trebuie să fie între 0 și 100,000 pe zi." }],
["weight", { min: 20, max: 300, rangeMsg: "Greutatea trebuie să fie între 20 și 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + ((r.kcal >= 20 && (r.kcal % 100 === 0 || r.kcal % 100 >= 20)) ? " de calorii" : " calorii"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " pași la " + fmtNum(r.weight, 2) + " kg ard aproximativ " + r.kcal + " calorii. Acesta este doar un ghid general, nu un sfat medical."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calorii arse: " + r.kcal;
ctx.legendB.textContent = "Pași: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Bară care arată pașii din 10,000 de pași");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Greutatea corporală", fmtNum(r.weight, 2) + " kg"],
["Calorii pentru 5,000 de pași", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calorii pentru 10,000 de pași", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calorii pentru 15,000 de pași", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calorii arse (rezultatul tău)", r.kcal + " calorii"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Aceasta nu este o adresă IPv4 validă. Folosește patru numere de la 0 la 255, separate prin puncte." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Aceasta nu este o adresă IPv4 validă. Folosește patru numere de la 0 la 255, separate prin puncte." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Aceasta nu este o adresă IPv4 validă. Folosește patru numere de la 0 la 255, separate prin puncte." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Lungimea prefixului trebuie să fie de la 0 la 32." }]]);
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
sentenceText: "Rețeaua " + ipText(r.network) + ", difuzarea " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " gazde utilizabile."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Rețeaua: " + ipText(r.network);
ctx.legendB.textContent = "Difuzare: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Bară care arată lungimea prefixului din 32 de biți");
renderTable(ctx.breakBody, [
["Adresa dată", r.ip],
["Masca de subrețea", ipText(r.mask)],
["Adresa de rețea (rezultatul tău)", ipText(r.network) + "/" + r.prefix],
["Adresa de difuzare", ipText(r.broadcast)],
["Prima gazdă utilizabilă", ipText(r.first)],
["Ultima gazdă utilizabilă", ipText(r.last)],
["Gazde utilizabile", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Sumele nu pot fi negative." }],
["tile_length", { min: 0, rangeMsg: "Lungimile trebuie să fie mai mari decât zero." }],
["tile_width", { min: 0, rangeMsg: "Lungimile trebuie să fie mai mari decât zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Pierderile trebuie să fie între 0% și 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + ((r.tiles >= 20 && (r.tiles % 100 === 0 || r.tiles % 100 >= 20)) ? " de plăci" : " plăci"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pentru " + fmtNum(r.area, 2) + " m² de care ai nevoie " + r.tiles + " plăci, adică " + r.boxes + " cutii de 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Plăci necesare: " + r.tiles;
ctx.legendB.textContent = "Cutii de 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Bară care arată plăcile necesare din 500 de plăci");
renderTable(ctx.breakBody, [
["Suprafața podelei", fmtNum(r.area, 2) + " m²"],
["Suprafața unei plăci", fmtNum(r.tileArea, 4) + " m²"],
["Plăci fără pierderi", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Plăci necesare (rezultatul tău)", "" + r.tiles],
["Cutii de 10 necesare", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Greutatea trebuie să fie între 20 și 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Activitatea trebuie să fie între 0 și 5 ore pe zi." }]]);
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
sentenceText: "La " + fmtNum(r.weight, 2) + " kg cu " + fmtNum(r.activity, 2) + " ore active, țintește " + fmtNum(r.litres, 1) + " litri de apă pe zi. Acesta este doar un ghid general, nu un sfat medical."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Aportul zilnic: " + fmtNum(r.litres, 1) + " litri";
ctx.legendB.textContent = "Ghid: aproximativ 4 litri pe zi cel mult";
ctx.bar.setAttribute("aria-label", "Bară care arată aportul zilnic din 4 litri");
renderTable(ctx.breakBody, [
["Cantitatea de bază (35 ml pe kg)", fmtNum(r.base, 2) + " litri"],
["În plus pentru activitate (400 ml pe oră)", fmtNum(r.extra, 2) + " litri"],
["Aportul zilnic de apă (rezultatul tău)", fmtNum(r.litres, 1) + " litri"],
["În mililitri", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Sărbătorile nu pot fi negative." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Data de început este după data de sfârșit." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Sărbătorile nu pot fi mai multe decât zilele lucrătoare din interval." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " zi lucrătoare" : " zile lucrătoare"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De la " + fmtDate(r.start) + " la " + fmtDate(r.end) + " sunt " + r.business + " " + pluralWord(r.business, "zi lucrătoare", "zile lucrătoare") + ", și cu " + r.holidays + " " + pluralWord(r.holidays, "sărbătoare legală", "sărbători legale") + " scăzute rămân " + r.working + " " + pluralWord(r.working, "zi lucrătoare", "zile lucrătoare") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Zile lucrătoare: " + r.working;
ctx.legendB.textContent = "Zile lucrătoare înainte de sărbători: " + r.business;
ctx.bar.setAttribute("aria-label", "Bară care arată zilele lucrătoare din zilele lucrătoare");
renderTable(ctx.breakBody, [
["Data de început", fmtDate(r.start)],
["Data de sfârșit", fmtDate(r.end)],
["Zilele totale (ambele capete numărate)", "" + r.total],
["Zile de weekend", "" + r.weekend],
["Zile lucrătoare", "" + r.business],
["Sărbători legale", "" + r.holidays],
["Zile lucrătoare (rezultatul tău)", "" + r.working]
]);
}
};

var RO_MONTHS_S3 = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
function fmtDateRo(d) { return d.getUTCDate() + " " + RO_MONTHS_S3[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Vârsta câinelui (ani)", min: 0, allowZero: false, max: 30 }
        ], "Tastează vârsta câinelui tău în ani, iar echivalentul în ani umani apare aici \u2014 fără niciun buton de apăsat.");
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
          ? "După formula logaritmică, un câine de " + fmtSci(r.age) + " ani are aproximativ " + fmtNum(r.log, 0) + " ani în ani umani. Tabelul de talie dă " + fmtNum(r.table, 0) + " pentru un câine " + (r.size === "small" ? "mic" : r.size === "large" ? "mare" : "mediu") + ". Vechea regulă \u201Eînmulțește cu 7\u201D ar spune " + fmtNum(r.myth, 0) + " \u2014 este un mit, pentru că câinii trec în viteză prin primii doi ani și apoi îmbătrânesc mult mai încet."
          : "Un cățel de " + fmtSci(r.age) + " ani are aproximativ " + fmtNum(r.table, 0) + " ani în ani umani pe tabelul de talie (primul an din viața unui câine înseamnă aproximativ 15 ani umani). Formula logaritmică se aplică numai de la vârsta de 1 an în sus. Vechea regulă \u201Eînmulțește cu 7\u201D ar spune " + fmtNum(r.myth, 0) + " \u2014 este un mit, pentru că câinii se maturizează mult mai repede la început.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " ani umani",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Ani umani: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Ani de câine: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Bară care arată " + fmtNum(r.value, 0) + " ani umani pe o scară până la 100");
        var rows = [
          ["Vârsta câinelui", fmtSci(r.age) + pluralWord(r.age, " an", " ani")],
          ["Ani umani, formula logaritmică (rezultatul tău)", r.log !== null ? fmtNum(r.log, 0) : "Se aplică de la vârsta de 1 an în sus"],
          ["Ani umani, tabelul de talie \u2014 câine mic", fmtNum(r.small, 0)],
          ["Ani umani, tabelul de talie \u2014 câine mediu", fmtNum(r.medium, 0)],
          ["Ani umani, tabelul de talie \u2014 câine mare", fmtNum(r.large, 0)],
          ["Vechea regulă de 7 ani (un mit)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Alege o dată mai sus, iar faza lunii pentru acea noapte apare aici \u2014 fără niciun buton de apăsat." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Această dată nu a putut fi citită. Te rugăm să alegi din nou data." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Lună nouă", "Semilună în creștere", "Primul pătrar", "Lună gibosă în creștere", "Lună plină", "Lună gibosă în descreștere", "Ultimul pătrar", "Semilună în descreștere"];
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
          sentenceText: "Pe " + fmtDateRo(r.date) + " luna este \u201E" + r.name + "\u201D, la " + fmtNum(r.age, 1) + " zile din ciclul său de 29,53 zile și luminată în proporție de " + fmtNum(r.illum, 0) + "%. Următoarea lună nouă este pe " + fmtDateRo(r.nextNew) + ", iar următoarea lună plină pe " + fmtDateRo(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Luminată de soare: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Vârsta lunii: " + fmtNum(r.age, 1) + " zile";
        ctx.bar.setAttribute("aria-label", "Bară care arată " + fmtNum(r.illum, 0) + " la sută din lună luminată");
        renderTable(ctx.breakBody, [
          ["Faza lunii (rezultatul tău)", r.name],
          ["Iluminare", fmtNum(r.illum, 1) + "%"],
          ["Vârsta lunii", fmtNum(r.age, 1) + " zile"],
          ["Următoarea lună nouă", fmtDateRo(r.nextNew)],
          ["Următoarea lună plină", fmtDateRo(r.nextFull)],
          ["Data verificată", fmtDateRo(r.date)]
        ]);
      }
    };

