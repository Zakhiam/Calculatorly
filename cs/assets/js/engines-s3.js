ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Počáteční datum je po koncovém datu." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " pracovní den" : (r.business >= 2 && r.business <= 4 ? " pracovní dny" : " pracovních dnů")); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Od " + fmtDate(r.start) + " do " + fmtDate(r.end) + " je " + r.total + " dnů celkem, " + r.weekend + " z nich víkendových dnů, zbývá " + r.business + " pracovních dnů."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Pracovní dny: " + r.business;
ctx.legendB.textContent = "Víkendové dny: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující pracovní dny z celkového počtu dnů");
renderTable(ctx.breakBody, [
["Počáteční datum", fmtDate(r.start)],
["Koncové datum", fmtDate(r.end)],
["Celkový počet dnů (počítány oba konce)", "" + r.total],
["Víkendové dny", "" + r.weekend],
["Pracovní dny (váš výsledek)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Délky musí být větší než nula." }],
["width", { min: 0, rangeMsg: "Délky musí být větší než nula." }],
["depth", { min: 0, rangeMsg: "Délky musí být větší než nula." }],
["waste", { min: 0, max: 100, rangeMsg: "Odpad musí být 0% až 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Délky musí být větší než nula." };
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
sentenceText: "Deska potřebuje " + fmtNum(r.withWaste, 2) + " m³ betonu včetně odpadu, což je " + r.bags + " pytlů po 25 kg a váží " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Objem k objednání: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Objem bez odpadu: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující objem k objednání z 5 krychlových metrů");
renderTable(ctx.breakBody, [
["Objem bez odpadu", fmtNum(r.vol, 2) + " m³"],
["Objem s odpadem (váš výsledek)", fmtNum(r.withWaste, 2) + " m³"],
["Potřeba pytlů po 25 kg", "" + r.bags],
["Hmotnost betonu", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Toto datum není platné. Použijte výběr data." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Cílové datum je v minulosti." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dnů, " + r.hours + " hodin, " + r.minutes + " minut, " + r.seconds + " sekund";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Do " + fmtDate(r.target) + " je " + r.days + " dnů, " + r.hours + " hodin, " + r.minutes + " minut a " + r.seconds + " sekund zbývá. Obnovte stránku pro aktualizaci počtu."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Zbývající dny: " + r.days;
ctx.legendB.textContent = "Cílové datum: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující zbývající dny z roku");
renderTable(ctx.breakBody, [
["Cílové datum", fmtDate(r.target)],
["Zbývající dny", "" + r.days],
["Zbývající týdny", fmtNum(r.days / 7, 2)],
["Zbývající hodiny celkem", fmtNum(r.days * 24 + r.hours, 0)],
["Zbývající čas (váš výsledek)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Sazby musí být 0% až 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Sazby musí být 0% až 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Doba musí být 1 až 50 let." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Obě půjčky stojí stejně: $" + fmtNum(r.fixedTotal, 2) + " celkem.";
if (r.fixedTotal < r.varTotal) return "Fixní je levnější o $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabilní je levnější o $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fixní náklady " + fmtMoney("USD", r.fixedTotal) + " celkem a variabilní náklady " + fmtMoney("USD", r.varTotal) + " celkem za " + r.months + " měsíců, pokud se variabilní sazba nikdy nezmění."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fixní celkem: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variabilní celkem: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující levnější celek z dražšího celku");
renderTable(ctx.breakBody, [
["Fixní měsíční platba", fmtMoney("USD", r.fixedPay)],
["Variabilní měsíční splátka", fmtMoney("USD", r.varPay)],
["Fixní celkové náklady", fmtMoney("USD", r.fixedTotal)],
["Variabilní celkové náklady", fmtMoney("USD", r.varTotal)],
["Rozdíl (váš výsledek)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["costs", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["hours", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " za hodinu"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "K pokrytí " + fmtMoney("USD", r.total) + " za " + fmtNum(r.hours, 2) + " fakturovatelných hodin, účtujte " + fmtMoney("USD", r.rate) + " za hodinu."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Cílový příjem: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Náklady na podnikání: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující cílový příjem z ročního celku k pokrytí");
renderTable(ctx.breakBody, [
["Cílový roční příjem", fmtMoney("USD", r.salary)],
["Roční náklady na podnikání", fmtMoney("USD", r.costs)],
["Roční celek k pokrytí", fmtMoney("USD", r.total)],
["Fakturovatelné hodiny", fmtNum(r.hours, 2)],
["Hodinová sazba (váš výsledek)", fmtMoney("USD", r.rate) + " za hodinu"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["rate", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Datum platby je před termínem splatnosti, takže se neplatí žádné úroky z prodlení." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktura při " + fmtNum(r.rate, 2) + "% ročně, vyplácených " + r.days + " dnů po splatnosti, dluží " + fmtMoney("USD", r.interest) + " na úrocích."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dny po splatnosti: " + r.days;
ctx.legendB.textContent = "Úrok: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující dny po splatnosti z roku");
renderTable(ctx.breakBody, [
["Částka faktury", fmtMoney("USD", r.amount)],
["Roční úroková sazba", fmtNum(r.rate, 2) + "%"],
["Dny po splatnosti", "" + r.days],
["Dlužné úroky (váš výsledek)", fmtMoney("USD", r.interest)],
["Celkem k zaplacení (faktura + úroky)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["a_bonus", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["a_benefits", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["b_salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["b_bonus", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["b_benefits", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Obě nabídky jsou stejné: $" + fmtNum(r.aTotal, 2) + " každý.";
if (r.aTotal > r.bTotal) return "Nabídka A je lepší o $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Nabídka B je lepší o $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Nabídka A má hodnotu $" + fmtNum(r.aTotal, 2) + " ročně a nabídka B má hodnotu $" + fmtNum(r.bTotal, 2) + " ročně."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Celkem nabídky A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Celkem nabídky B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující lepší nabídku ze dvou součtů");
renderTable(ctx.breakBody, [
["Nabídka A: plat", fmtMoney("USD", r.a.a_salary)],
["Nabídka A: bonus + benefity", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Celkem nabídky A (váš výsledek)", fmtMoney("USD", r.aTotal)],
["Nabídka B: plat", fmtMoney("USD", r.b.b_salary)],
["Nabídka B: bonus + benefity", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Celkem nabídky B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["rate", { min: 0, max: 100, rangeMsg: "Sazby musí být 0% až 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Doba musí být 1 až 50 let." }],
["extra", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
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
sentenceText: "Placení " + fmtMoney("USD", r.extra) + " navíc měsíčně ušetří " + fmtMoney("USD", r.saved) + " na úrocích a ukončí půjčku " + r.monthsSaved + " měsíců dříve."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Ušetřené úroky: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Úroky bez mimořádných splátek: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující ušetřené úroky z úroků bez mimořádných splátek");
renderTable(ctx.breakBody, [
["Běžná měsíční splátka", fmtMoney("USD", r.basePay)],
["Měsíce bez mimořádných splátek", "" + r.baseMonths],
["Úroky bez mimořádných splátek", fmtMoney("USD", r.baseInterest)],
["Měsíce s mimořádnými splátkami", "" + r.newMonths],
["Úroky s mimořádnými splátkami", fmtMoney("USD", r.newInterest)],
["Ušetřené úroky (váš výsledek)", fmtMoney("USD", r.saved)],
["Ušetřené měsíce", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["hours", { min: 0, max: 168, rangeMsg: "Hodiny týdně musí být 0 až 168." }]]);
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
sent = "V Austrálii, " + fmtNum(r.otHours, 2) + " hodin přesčasů platí " + fmtMoney("USD", r.pay) + ": první " + fmtNum(first2, 2) + " hodin při " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") a druhý " + fmtNum(rest, 2) + " hodin při " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "V Austrálii, " + fmtNum(r.otHours, 2) + " hodin přesčasů při " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") platí " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "V USA, " + fmtNum(r.otHours, 2) + " hodin přesčasů při " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") platí " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Hodiny přesčasů: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Běžné hodiny: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující hodiny přesčasů z odpracovaných hodin");
renderTable(ctx.breakBody, [
["Hodinová sazba", fmtMoney("USD", r.rate)],
["Sazba za přesčasy", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Celkový počet odpracovaných hodin", fmtNum(r.hours, 2)],
["Běžné hodiny", fmtNum(r.ordinary, 2)],
["Hodiny přesčasů", fmtNum(r.otHours, 2)],
["Mzda za přesčasy (váš výsledek)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["coats", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["coverage", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["waste", { min: 0, max: 100, rangeMsg: "Odpad musí být 0% až 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litru"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pro " + fmtNum(r.area, 2) + " m² s " + fmtNum(r.coats, 2) + " nátěrů potřebujete " + fmtNum(r.litres, 2) + " litrů barvy, což je " + r.tins + " plechovek po 5 litrech."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Potřebná barva: " + fmtNum(r.litres, 2) + " litrů";
ctx.legendB.textContent = "Plechovky po 5 litrech: " + r.tins;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující potřebné litry z 20 litrů");
renderTable(ctx.breakBody, [
["Plocha stěny", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Barva na jeden nátěr", fmtNum(r.perCoat, 2) + " litrů"],
["Potřebná barva (váš výsledek)", fmtNum(r.litres, 2) + " litrů"],
["Potřeba plechovek po 5 litrech", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["weeks", { min: 0, max: 52, rangeMsg: "Týdny dovolené musí být 0 až 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Mzdová sazba nemůže být vyšší než 100%." }]]);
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
sentenceText: "Týdenní mzda " + fmtMoney("USD", r.weekly) + " za " + fmtNum(r.weeks, 2) + " týdnů při " + fmtNum(r.payRate, 2) + "% dává " + fmtMoney("USD", r.total) + " na dovolenou."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Mzda za dovolenou: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Roční plat: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující mzdu za dovolenou z ročního platu");
renderTable(ctx.breakBody, [
["Roční plat", fmtMoney("USD", r.salary)],
["Týdenní mzda", fmtMoney("USD", r.weekly)],
["Týdny dovolené", fmtNum(r.weeks, 2)],
["Mzdová sazba", fmtNum(r.payRate, 2) + "%"],
["Celková mzda za dovolenou (váš výsledek)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Toto heslo má více než 128 znaků, což zde nelze zkontrolovat." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Velmi slabé" : (entropy < 36 ? "Slabé" : (entropy < 60 ? "Průměrné" : (entropy < 80 ? "Silné" : "Velmi silné")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bitů)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Toto heslo je " + r.band + " s " + r.bits + " bitů entropie. Bylo zkontrolováno pouze ve vašem prohlížeči a nikdy nebylo nikam odesláno."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Síla: " + r.band + " (" + r.bits + " bitů)";
ctx.legendB.textContent = "Délka: " + r.length + " znaků";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující entropii ze 128 bitů");
renderTable(ctx.breakBody, [
["Délka hesla", "" + r.length + " znaků"],
["Malá písmena (a-z)", r.hasLower ? "Ano (+26)" : "No"],
["Velká písmena (A-Z)", r.hasUpper ? "Ano (+26)" : "No"],
["Číslice (0-9)", r.hasDigit ? "Ano (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ano (+33)" : "No"],
["Velikost znakové sady", "" + r.pool],
["Entropie (váš výsledek)", r.bits + " bitů"],
["Odhadovaná doba prolomení", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "První den poslední menstruace nemůže být v budoucnosti." };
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
sentenceText: "Odhadovaný termín porodu je " + fmtDate(r.due) + ", 280 dnů po prvním dni poslední menstruace. Toto je pouze odhad, ne lékařská rada."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Termín porodu: " + fmtDate(r.due);
ctx.legendB.textContent = "První den poslední menstruace: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující uplynulé týdny ze 40 týdnů");
renderTable(ctx.breakBody, [
["První den poslední menstruace", fmtDate(r.lmp)],
["Vyšetření ve 12. týdnu (přibližně)", fmtDate(r.scan12)],
["Vyšetření ve 20. týdnu (přibližně)", fmtDate(r.scan20)],
["Konec prvního trimestru (13 týdnů, 6 dnů)", fmtDate(r.t1end)],
["Konec druhého trimestru (27 týdnů, 6 dnů)", fmtDate(r.t2end)],
["Donošené (37 týdnů)", fmtDate(r.fullTerm)],
["Odhadovaný termín porodu (váš výsledek)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["worked", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["year_days", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Odpracované dny nemohou být více než pracovní dny v roce." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dne"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "S " + fmtNum(r.worked, 2) + " z " + fmtNum(r.yearDays, 2) + " odpracovaných pracovních dnů, vydělali jste " + fmtNum(r.earned, 2) + " dnů z vašeho " + fmtNum(r.allowance, 2) + "-denní příspěvek."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Získané dny: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dny, které ještě zbývá získat: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující získané dny z ročního nároku");
renderTable(ctx.breakBody, [
["Roční příspěvek", fmtNum(r.allowance, 2) + " dnů"],
["Odpracované pracovní dny", fmtNum(r.worked, 2)],
["Pracovní dny v roce", fmtNum(r.yearDays, 2)],
["Získané dny (váš výsledek)", fmtNum(r.earned, 2) + " dnů"],
["Dny, které ještě zbývá získat", fmtNum(r.allowance - r.earned, 2) + " dnů"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Věk musí být 16 až 100." }],
["years", { min: 0, max: 60, rangeMsg: "Roky služby musí být 0 až 60." }],
["weekly_pay", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Zákonné odstupné vyžaduje alespoň 2 celé roky služby." };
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
sentenceText: fmtNum(r.weeks, 2) + " týdnů mzdy při " + fmtMoney("GBP", r.capped) + " týdně znamená zákonné odstupné ve výši " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Týdny mzdy: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Nejvíc, co může kdokoli dostat: 30 týdnů";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující týdny mzdy z maxima 30 týdnů");
renderTable(ctx.breakBody, [
["Roky do 22 let (0.5 týdne každý)", "" + r.under22],
["Roky ve věku 22 až 40 (1 týden každý)", "" + r.mid],
["Roky ve věku 41 a více (1.5 týdne každý)", "" + r.over41],
["Celkový počet týdnů mzdy", fmtNum(r.weeks, 2)],
["Použitá týdenní mzda (omezena na £751.00)", fmtMoney("GBP", r.capped)],
["Zákonné odstupné (váš výsledek)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Austrálie", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dne " + fmtNum(r.salary, 2) + " v každé měně, Spojené království ponechává £" + fmtNum(r.uk, 2) + ", USA ponechávají $" + fmtNum(r.us, 2) + ", Austrálie ponechává A$" + fmtNum(r.au, 2) + " a Kanada ponechává C$" + fmtNum(r.ca, 2) + ". Toto je pouze odhad, ne odborná rada."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Nejlepší čistá mzda: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Hrubý plat: " + fmtNum(r.salary, 2) + " v každé měně";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující nejlepší čistou mzdu z hrubého platu");
renderTable(ctx.breakBody, [
["Čistá mzda ve Spojeném království", "£" + fmtNum(r.uk, 2)],
["Čistá mzda v USA", "$" + fmtNum(r.us, 2)],
["Čistá mzda v Austrálii", "A$" + fmtNum(r.au, 2)],
["Čistá mzda v Kanadě", "C$" + fmtNum(r.ca, 2)],
["Nejvyšší čistá mzda (váš výsledek)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["sacrifice", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Obětovaná částka nemůže být vyšší než plat." };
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
sentenceText: "Obětování " + fmtMoney("AUD", r.sacrifice) + " ušetří " + fmtMoney("AUD", r.saved) + " na daních; čistá mzda klesne na " + fmtMoney("AUD", r.takeAfter) + " a " + fmtMoney("AUD", r.superIn) + " jde do penzijního fondu."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Ušetřená daň: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Obětováno: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující ušetřenou daň z obětované částky");
renderTable(ctx.breakBody, [
["Daň z celého platu", fmtMoney("AUD", r.taxBefore)],
["Daň po obětování", fmtMoney("AUD", r.taxAfter)],
["Ušetřená daň (váš výsledek)", fmtMoney("AUD", r.saved)],
["Čistá mzda před", fmtMoney("AUD", r.takeBefore)],
["Čistá mzda po", fmtMoney("AUD", r.takeAfter)],
["Částka do super (po 15% dani fondu)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["sacrifice", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Obětovaná částka nemůže být vyšší než plat." };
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
sentenceText: "Obětování " + fmtMoney("GBP", r.sacrifice) + " ušetří " + fmtMoney("GBP", r.saved) + " na daních a národním pojištění; čistá mzda klesne na " + fmtMoney("GBP", r.takeAfter) + " a " + fmtMoney("GBP", r.sacrifice) + " jde do vašeho důchodu."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Ušetřeno na dani a národním pojištění: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Obětováno: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující úsporu z obětované částky");
renderTable(ctx.breakBody, [
["Daň z příjmu před", fmtMoney("GBP", r.taxBefore)],
["Národní pojištění před", fmtMoney("GBP", r.niBefore)],
["Daň z příjmu po", fmtMoney("GBP", r.taxAfter)],
["Národní pojištění po", fmtMoney("GBP", r.niAfter)],
["Celkem ušetřeno (váš výsledek)", fmtMoney("GBP", r.saved)],
["Čistá mzda po", fmtMoney("GBP", r.takeAfter)],
["Částka do penzijního fondu", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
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
sentenceText: "Na " + fmtMoney("USD", r.price) + " nákup v " + r.name + " základní daň z prodeje je " + fmtMoney("USD", r.tax) + ", takže celkem je " + fmtMoney("USD", r.price + r.tax) + ". Okresní a městská daň může přidat další."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Základní daň z prodeje: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Cena před zdaněním: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující základní daň z prodeje z celkové částky k zaplacení");
renderTable(ctx.breakBody, [
["Cena před zdaněním", fmtMoney("USD", r.price)],
["Základní sazba v " + r.name, fmtNum(r.rate, 3) + "%"],
["Základní daň z prodeje (váš výsledek)", fmtMoney("USD", r.tax)],
["Celkem k zaplacení", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Sazby musí být 0% až 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Sazby musí být 0% až 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Měsíce musí být 1 až 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Obě možnosti jsou stejné: $" + fmtNum(r.loanSaved, 2) + " získáno tak či tak.";
if (r.loanSaved > r.savInt) return "Splacení půjčky vyhrává o $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Spoření vyhrává o $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Více než " + r.months + " měsíců, splacení půjčky ušetří " + fmtMoney("USD", r.loanSaved) + " na úrocích a spoření vydělá " + fmtMoney("USD", r.savInt) + " na úrocích."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Ušetřené úroky z půjčky: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Získané úroky ze spoření: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující vítěznou volbu ze dvou zisků");
renderTable(ctx.breakBody, [
["Měsíční částka", fmtMoney("USD", r.amount)],
["Porovnané měsíce", "" + r.months],
["Ušetřené úroky z půjčky", fmtMoney("USD", r.loanSaved)],
["Získané úroky ze spoření", fmtMoney("USD", r.savInt)],
["Vítěz (váš výsledek)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Hodiny nemohou být záporné." }],
["day_rate", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["night_hours", { min: 0, rangeMsg: "Hodiny nemohou být záporné." }],
["night_rate", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["weekend_hours", { min: 0, rangeMsg: "Hodiny nemohou být záporné." }],
["weekend_rate", { min: 0, rangeMsg: "Částky nemohou být záporné." }]]);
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
sentenceText: "Denní mzda " + fmtMoney("USD", r.day) + " + noční příplatek " + fmtMoney("USD", r.night) + " + víkendový příplatek " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " na směnu."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Denní mzda: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Noční + víkendová mzda: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující denní mzdu z celkové mzdy za směnu");
renderTable(ctx.breakBody, [
["Denní mzda (" + fmtNum(r.v.day_hours, 2) + " hodin)", fmtMoney("USD", r.day)],
["Noční mzda (" + fmtNum(r.v.night_hours, 2) + " hodin)", fmtMoney("USD", r.night)],
["Víkendová mzda (" + fmtNum(r.v.weekend_hours, 2) + " hodin)", fmtMoney("USD", r.weekend)],
["Celková mzda (váš výsledek)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Tento čas probuzení není platný. Použijte hodiny a minuty." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minuty do usnutí musí být 0 až 120." }]]);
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
sentenceText: "K probuzení v " + r.wake + " po 5 spánkových cyklech po 90 minutách jděte spát v " + r.bed[5] + ". Pro 6 cyklů jděte spát v " + r.bed[6] + ", a pro 4 cykly při " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Nejlepší čas spánku (5 cyklů, 7.5 hodin): " + r.bed[5];
ctx.legendB.textContent = "6 cyklů (9 hodin): " + r.bed[6] + "  |  4 cykly (6 hodin): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující 7.5 hodin spánku z 9 hodin");
renderTable(ctx.breakBody, [
["Čas probuzení", r.wake],
["Minuty do usnutí", "" + Math.round(r.fall)],
["Čas spánku pro 6 cyklů (9 hodin)", r.bed[6]],
["Čas spánku pro 5 cyklů (7.5 hodin, váš výsledek)", r.bed[5]],
["Čas spánku pro 4 cykly (6 hodin)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Kroky musí být 0 až 100,000 denně." }],
["weight", { min: 20, max: 300, rangeMsg: "Hmotnost musí být 20 až 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " kalorií"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " kroků při " + fmtNum(r.weight, 2) + " kg spálí asi " + r.kcal + " kalorií. Toto je pouze obecný návod, ne lékařská rada."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Spálené kalorie: " + r.kcal;
ctx.legendB.textContent = "Kroky: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující kroky z 10,000 kroků");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Tělesná hmotnost", fmtNum(r.weight, 2) + " kg"],
["Kalorie na 5,000 kroků", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorie na 10,000 kroků", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorie na 15,000 kroků", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Spálené kalorie (váš výsledek)", r.kcal + " kalorií"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "To není platná adresa IPv4. Použijte čtyři čísla od 0 do 255, oddělená tečkami." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "To není platná adresa IPv4. Použijte čtyři čísla od 0 do 255, oddělená tečkami." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "To není platná adresa IPv4. Použijte čtyři čísla od 0 do 255, oddělená tečkami." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Délka prefixu musí být 0 až 32." }]]);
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
sentenceText: "Síť " + ipText(r.network) + ", vysílání " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " použitelných hostitelů."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Síť: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující délku prefixu z 32 bitů");
renderTable(ctx.breakBody, [
["Zadaná adresa", r.ip],
["Maska podsítě", ipText(r.mask)],
["Síťová adresa (váš výsledek)", ipText(r.network) + "/" + r.prefix],
["Broadcast adresa", ipText(r.broadcast)],
["První použitelný hostitel", ipText(r.first)],
["Poslední použitelný hostitel", ipText(r.last)],
["Použitelní hostitelé", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Částky nemohou být záporné." }],
["tile_length", { min: 0, rangeMsg: "Délky musí být větší než nula." }],
["tile_width", { min: 0, rangeMsg: "Délky musí být větší než nula." }],
["waste", { min: 0, max: 100, rangeMsg: "Odpad musí být 0% až 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " dlaždic"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pro " + fmtNum(r.area, 2) + " m² potřebujete " + r.tiles + " dlaždic, což je " + r.boxes + " krabic po 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Potřebné dlaždice: " + r.tiles;
ctx.legendB.textContent = "Krabice po 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující potřebné dlaždice z 500 dlaždic");
renderTable(ctx.breakBody, [
["Plocha podlahy", fmtNum(r.area, 2) + " m²"],
["Plocha jedné dlaždice", fmtNum(r.tileArea, 4) + " m²"],
["Dlaždice bez odpadu", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Potřebné dlaždice (váš výsledek)", "" + r.tiles],
["Potřeba krabic po 10", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Hmotnost musí být 20 až 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktivita musí být 0 až 5 hodin denně." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + (r.litres % 1 !== 0 ? " litru" : (r.litres === 1 ? " litr" : (r.litres >= 2 && r.litres <= 4 ? " litry" : " litrů"))); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "V " + fmtNum(r.weight, 2) + " kg s " + fmtNum(r.activity, 2) + " aktivních hodin, snažte se o " + fmtNum(r.litres, 1) + (r.litres % 1 !== 0 ? " litru vody denně. Toto je pouze obecný návod, ne lékařská rada." : " litrů vody denně. Toto je pouze obecný návod, ne lékařská rada.")
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Denní příjem: " + fmtNum(r.litres, 1) + (r.litres % 1 !== 0 ? " litru" : " litrů");
ctx.legendB.textContent = "Návod: nejvýše asi 4 litry denně";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující denní příjem ze 4 litrů");
renderTable(ctx.breakBody, [
["Základní množství (35 ml na kg)", fmtNum(r.base, 2) + " litrů"],
["Navíc za aktivitu (400 ml za hodinu)", fmtNum(r.extra, 2) + " litrů"],
["Denní příjem vody (váš výsledek)", fmtNum(r.litres, 1) + " litrů"],
["V mililitrech", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Svátky nemohou být záporné." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Počáteční datum je po koncovém datu." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Svátky nemohou být více než pracovní dny v rozmezí." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " pracovní den" : (r.working >= 2 && r.working <= 4 ? " pracovní dny" : " pracovních dnů")); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Od " + fmtDate(r.start) + " do " + fmtDate(r.end) + " je " + r.business + " " + pluralWord(r.business, "pracovní den", "pracovních dnů") + ", a s " + r.holidays + " " + pluralWord(r.holidays, "státní svátek", "státní svátky") + " odečteno, zbývá " + r.working + " " + pluralWord(r.working, "pracovní den", "pracovních dnů") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Pracovní dny: " + r.working;
ctx.legendB.textContent = "Pracovní dny před svátky: " + r.business;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující odpracované dny z pracovních dnů");
renderTable(ctx.breakBody, [
["Počáteční datum", fmtDate(r.start)],
["Koncové datum", fmtDate(r.end)],
["Celkový počet dnů (počítány oba konce)", "" + r.total],
["Víkendové dny", "" + r.weekend],
["Pracovní dny", "" + r.business],
["Státní svátky", "" + r.holidays],
["Pracovní dny (váš výsledek)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Věk psa (roky)", min: 0, allowZero: false, max: 30 }
        ], "Zadejte věk psa v letech a ekvivalent v lidských letech se zobrazí zde — bez tlačítka.");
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
          ? "Podle logaritmického vzorce je pes starý " + fmtSci(r.age) + " let zhruba " + fmtNum(r.log, 0) + " v lidských letech. Tabulka podle velikosti dává " + fmtNum(r.table, 0) + " pro psa velikosti " + r.size + ". Staré pravidlo „násobit sedmi“ by řeklo " + fmtNum(r.myth, 0) + " — je to mýtus, protože psi profrčí první dva roky a pak stárnou mnohem pomaleji."
          : "Štěně staré " + fmtSci(r.age) + " let má zhruba " + fmtNum(r.table, 0) + " v lidských letech podle tabulky velikostí (první rok života psa je zhruba 15 lidských let). Logaritmický vzorec platí až od 1 roku. Staré pravidlo „násobit sedmi“ by řeklo " + fmtNum(r.myth, 0) + " — je to mýtus, protože psi na začátku dospívají mnohem rychleji.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " lidských let",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Lidské roky: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Psí roky: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Sloupec ukazující " + fmtNum(r.value, 0) + " lidských let na stupnici do 100");
        var rows = [
          ["Věk psa", fmtSci(r.age) + pluralWord(r.age, " rok", " let")],
          ["Lidské roky, logaritmický vzorec (váš výsledek)", r.log !== null ? fmtNum(r.log, 0) : "Platí od 1 roku výše"],
          ["Lidské roky, tabulka velikostí — malý pes", fmtNum(r.small, 0)],
          ["Lidské roky, tabulka velikostí — střední pes", fmtNum(r.medium, 0)],
          ["Lidské roky, tabulka velikostí — velký pes", fmtNum(r.large, 0)],
          ["Staré pravidlo 7 let (mýtus)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Vyberte datum výše a fáze Měsíce pro tu noc se zobrazí zde — bez tlačítka." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Toto datum se nepodařilo přečíst. Vyberte prosím datum znovu." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nov", "Dorůstající srpek", "První čtvrť", "Dorůstající měsíc", "Úplněk", "Ubývající měsíc", "Poslední čtvrť", "Ubývající srpek"];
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
          sentenceText: "Dne " + fmtDateLong(r.date) + " je Měsíc ve fázi " + r.name + ", " + fmtNum(r.age, 1) + " dnů do svého 29,53denního cyklu a je osvětlen z " + fmtNum(r.illum, 0) + " %. Další nov je " + fmtDateLong(r.nextNew) + " a další úplněk je " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Osvětleno sluncem: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Stáří Měsíce: " + fmtNum(r.age, 1) + " dnů";
        ctx.bar.setAttribute("aria-label", "Sloupec ukazující " + fmtNum(r.illum, 0) + " procent osvětleného Měsíce");
        renderTable(ctx.breakBody, [
          ["Fáze Měsíce (váš výsledek)", r.name],
          ["Osvětlení", fmtNum(r.illum, 1) + "%"],
          ["Stáří Měsíce", fmtNum(r.age, 1) + " dnů"],
          ["Další nov", fmtDateLong(r.nextNew)],
          ["Další úplněk", fmtDateLong(r.nextFull)],
          ["Kontrolované datum", fmtDateLong(r.date)]
        ]);
      }
    };

