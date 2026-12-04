ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "A kezdő dátum a befejező dátum után van." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " munkanap" : " munkanap"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ettől: " + fmtDate(r.start) + " -hoz " + fmtDate(r.end) + " van " + r.total + " nap összesen, " + r.weekend + " hétvégi nap, marad " + r.business + " munkanap."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Munkanapok: " + r.business;
ctx.legendB.textContent = "Hétvégi napok: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Sáv, amely a munkanapokat mutatja az összes naphoz képest");
renderTable(ctx.breakBody, [
["Kezdő dátum", fmtDate(r.start)],
["Befejező dátum", fmtDate(r.end)],
["Összes nap (mindkét végpont számítva)", "" + r.total],
["Hétvégi napok", "" + r.weekend],
["Munkanapok (az Ön eredménye)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "A hosszaknak nullánál nagyobbnak kell lenniük." }],
["width", { min: 0, rangeMsg: "A hosszaknak nullánál nagyobbnak kell lenniük." }],
["depth", { min: 0, rangeMsg: "A hosszaknak nullánál nagyobbnak kell lenniük." }],
["waste", { min: 0, max: 100, rangeMsg: "A hulladéknak 0% és 100% között kell lennie." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "A hosszaknak nullánál nagyobbnak kell lenniük." };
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
sentenceText: "A lemezhez kell " + fmtNum(r.withWaste, 2) + " m³ beton hulladékkal együtt, ami " + r.bags + " zsák 25 kg-os kiszerelésben, súlya " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Megrendelendő mennyiség: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Mennyiség hulladék nélkül: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Sáv, amely a megrendelendő mennyiséget mutatja 5 köbméterhez képest");
renderTable(ctx.breakBody, [
["Mennyiség hulladék nélkül", fmtNum(r.vol, 2) + " m³"],
["Mennyiség hulladékkal (az Ön eredménye)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg-os zsák szükséges", "" + r.bags],
["A beton súlya", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Ez a dátum nem érvényes. Használja a dátumválasztót." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "A céldátum a múltban van." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " nap, " + r.hours + " óra, " + r.minutes + " perc, " + r.seconds + " másodperc";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Amíg: " + fmtDate(r.target) + " van " + r.days + " nap, " + r.hours + " óra, " + r.minutes + " perc és " + r.seconds + " másodperc van hátra. Frissítse az oldalt a számláló frissítéséhez."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Hátralévő napok: " + r.days;
ctx.legendB.textContent = "Céldátum: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Sáv, amely a hátralévő napokat mutatja egy évhez képest");
renderTable(ctx.breakBody, [
["Céldátum", fmtDate(r.target)],
["Hátralévő napok", "" + r.days],
["Hátralévő hetek", fmtNum(r.days / 7, 2)],
["Összes hátralévő óra", fmtNum(r.days * 24 + r.hours, 0)],
["Hátralévő idő (az Ön eredménye)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "A kamatlábaknak 0% és 100% között kell lenniük." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "A kamatlábaknak 0% és 100% között kell lenniük." }],
["term", { min: 1, max: 50, rangeMsg: "A futamidőnek 1 és 50 év között kell lennie." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Mindkét hitel ugyanannyiba kerül: összesen $" + fmtNum(r.fixedTotal, 2) + ".";
if (r.fixedTotal < r.varTotal) return "A fix kamatláb olcsóbb ennyivel: $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "A változó kamatláb olcsóbb ennyivel: $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fix költségek " + fmtMoney("USD", r.fixedTotal) + " összesen, és a változó költségek " + fmtMoney("USD", r.varTotal) + " összesen " + r.months + " hónap, ha a változó kamatláb sosem mozdul."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fix összeg: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Változó összeg: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Sáv, amely az olcsóbb végösszeget mutatja a drágább végösszeghez képest");
renderTable(ctx.breakBody, [
["Fix havi fizetés", fmtMoney("USD", r.fixedPay)],
["Változó havi fizetés", fmtMoney("USD", r.varPay)],
["Fix összköltség", fmtMoney("USD", r.fixedTotal)],
["Változó összköltség", fmtMoney("USD", r.varTotal)],
["Különbség (az Ön eredménye)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["costs", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["hours", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " óránként"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fedezéséhez: " + fmtMoney("USD", r.total) + " alatt " + fmtNum(r.hours, 2) + " számlázható óra, számítson fel " + fmtMoney("USD", r.rate) + " óránként."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Céljövedelem: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Üzleti költségek: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Sáv, amely a céljövedelmet mutatja a fedezendő éves összeghez képest");
renderTable(ctx.breakBody, [
["Éves céljövedelem", fmtMoney("USD", r.salary)],
["Éves üzleti költségek", fmtMoney("USD", r.costs)],
["Éves fedezendő összeg", fmtMoney("USD", r.total)],
["Számlázható órák", fmtNum(r.hours, 2)],
["Órabér (az Ön eredménye)", fmtMoney("USD", r.rate) + " óránként"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["rate", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "A fizetési dátum a határidő előtt van, ezért nem jár késedelmi kamat." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " számla, " + fmtNum(r.rate, 2) + "% évente, fizetve " + r.days + " nap késedelem, tartozik " + fmtMoney("USD", r.interest) + " kamatban."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Késedelmes napok: " + r.days;
ctx.legendB.textContent = "Kamat: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a késedelmes napokat mutatja egy évhez képest");
renderTable(ctx.breakBody, [
["Számla összege", fmtMoney("USD", r.amount)],
["Éves kamatláb", fmtNum(r.rate, 2) + "%"],
["Késedelmes napok", "" + r.days],
["Tartozó kamat (az Ön eredménye)", fmtMoney("USD", r.interest)],
["Fizetendő összeg (számla + kamat)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["a_bonus", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["a_benefits", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["b_salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["b_bonus", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["b_benefits", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Mindkét ajánlat egyenlő: $" + fmtNum(r.aTotal, 2) + " darabonként.";
if (r.aTotal > r.bTotal) return "Az A ajánlat jobb ennyivel: $" + fmtNum(r.aTotal - r.bTotal, 2);
return "A B ajánlat jobb ennyivel: $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Az A ajánlat értéke $" + fmtNum(r.aTotal, 2) + " évente, és a B ajánlat értéke $" + fmtNum(r.bTotal, 2) + " évente."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Az A ajánlat végösszege: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "A B ajánlat végösszege: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a jobb ajánlatot mutatja a két végösszeg közül");
renderTable(ctx.breakBody, [
["A ajánlat: fizetés", fmtMoney("USD", r.a.a_salary)],
["A ajánlat: bónusz + juttatások", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Az A ajánlat végösszege (az Ön eredménye)", fmtMoney("USD", r.aTotal)],
["B ajánlat: fizetés", fmtMoney("USD", r.b.b_salary)],
["B ajánlat: bónusz + juttatások", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["A B ajánlat végösszege", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["rate", { min: 0, max: 100, rangeMsg: "A kamatlábaknak 0% és 100% között kell lenniük." }],
["term", { min: 1, max: 50, rangeMsg: "A futamidőnek 1 és 50 év között kell lennie." }],
["extra", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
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
sentenceText: "Fizetés " + fmtMoney("USD", r.extra) + " havi extra megtakarít " + fmtMoney("USD", r.saved) + " kamatban, és a hitel véget ér " + r.monthsSaved + " hónappal korábban."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Megspórolt kamat: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Kamat extra befizetések nélkül: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megspórolt kamatot mutatja az extra befizetések nélküli kamathoz képest");
renderTable(ctx.breakBody, [
["Normál havi fizetés", fmtMoney("USD", r.basePay)],
["Hónapok extra befizetések nélkül", "" + r.baseMonths],
["Kamat extra befizetések nélkül", fmtMoney("USD", r.baseInterest)],
["Hónapok extra befizetésekkel", "" + r.newMonths],
["Kamat extra befizetésekkel", fmtMoney("USD", r.newInterest)],
["Megspórolt kamat (az Ön eredménye)", fmtMoney("USD", r.saved)],
["Megspórolt hónapok", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["hours", { min: 0, max: 168, rangeMsg: "A heti óraszámnak 0 és 168 között kell lennie." }]]);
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
sent = "Ausztráliában, " + fmtNum(r.otHours, 2) + " túlóra fizetése " + fmtMoney("USD", r.pay) + ": az első " + fmtNum(first2, 2) + " óra, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") és a másik " + fmtNum(rest, 2) + " óra, " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Ausztráliában, " + fmtNum(r.otHours, 2) + " túlóra, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") fizet " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Az USA-ban, " + fmtNum(r.otHours, 2) + " túlóra, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") fizet " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Túlórák: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Rendes órák: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a túlórákat mutatja a ledolgozott órákhoz képest");
renderTable(ctx.breakBody, [
["Órabér", fmtMoney("USD", r.rate)],
["Túlóradíj", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Összes ledolgozott óra", fmtNum(r.hours, 2)],
["Rendes órák", fmtNum(r.ordinary, 2)],
["Túlórák", fmtNum(r.otHours, 2)],
["Túlórapénz (az Ön eredménye)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["coats", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["coverage", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["waste", { min: 0, max: 100, rangeMsg: "A hulladéknak 0% és 100% között kell lennie." }]]);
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
sentenceText: "Esetén: " + fmtNum(r.area, 2) + " m², " + fmtNum(r.coats, 2) + " réteg szükséges " + fmtNum(r.litres, 2) + " liter festék, ami " + r.tins + " doboz 5 literes kiszerelésben."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Szükséges festék: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "5 literes doboz: " + r.tins;
ctx.bar.setAttribute("aria-label", "Sáv, amely a szükséges litereket mutatja 20 literhez képest");
renderTable(ctx.breakBody, [
["Falfelület", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Festék egy réteghez", fmtNum(r.perCoat, 2) + " liter"],
["Szükséges festék (az Ön eredménye)", fmtNum(r.litres, 2) + " liter"],
["5 literes doboz szükséges", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["weeks", { min: 0, max: 52, rangeMsg: "A szabadság heteinek 0 és 52 között kell lenniük." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "A fizetési ráta nem lehet több 100%-nál." }]]);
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
sentenceText: "Heti fizetés " + fmtMoney("USD", r.weekly) + " számára " + fmtNum(r.weeks, 2) + " hét, " + fmtNum(r.payRate, 2) + "% ad " + fmtMoney("USD", r.total) + " a szabadságra."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Szabadság alatti fizetés: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Éves fizetés: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Sáv, amely a szabadság alatti fizetést mutatja az éves fizetéshez képest");
renderTable(ctx.breakBody, [
["Éves fizetés", fmtMoney("USD", r.salary)],
["Heti fizetés", fmtMoney("USD", r.weekly)],
["Szabadság hetei", fmtNum(r.weeks, 2)],
["Fizetési ráta", fmtNum(r.payRate, 2) + "%"],
["Teljes szabadság alatti fizetés (az Ön eredménye)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Ez a jelszó több mint 128 karakterből áll, amelyet itt nem lehet ellenőrizni." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Nagyon gyenge" : (entropy < 36 ? "Gyenge" : (entropy < 60 ? "Közepes" : (entropy < 80 ? "Erős" : "Nagyon erős")));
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
sentenceText: "Ez a jelszó " + r.band + " -val " + r.bits + " bit entrópia. Csak a böngészőjében ellenőriztük, és sehová nem küldtük el."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Erősség: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Hossz: " + r.length + " karakter";
ctx.bar.setAttribute("aria-label", "Sáv, amely az entrópiát mutatja 128 bithez képest");
renderTable(ctx.breakBody, [
["Jelszó hossza", "" + r.length + " karakter"],
["Kisbetűk (a-z)", r.hasLower ? "Igen (+26)" : "No"],
["Nagybetűk (A-Z)", r.hasUpper ? "Igen (+26)" : "No"],
["Számjegyek (0-9)", r.hasDigit ? "Igen (+10)" : "No"],
["Symbols", r.hasSymbol ? "Igen (+33)" : "No"],
["Karakterkészlet mérete", "" + r.pool],
["Entrópia (az Ön eredménye)", r.bits + " bit"],
["Becsült feltörési idő", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Az utolsó menstruáció első napja nem lehet a jövőben." };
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
sentenceText: "A becsült szülési dátum " + fmtDate(r.due) + ", 280 nappal az utolsó menstruáció első napja után. Ez csak becslés, nem orvosi tanács."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Határidő: " + fmtDate(r.due);
ctx.legendB.textContent = "Az utolsó menstruáció első napja: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Sáv, amely az eltelt heteket mutatja 40 héthez képest");
renderTable(ctx.breakBody, [
["Az utolsó menstruáció első napja", fmtDate(r.lmp)],
["12 hetes vizsgálat (körülbelül)", fmtDate(r.scan12)],
["20 hetes vizsgálat (körülbelül)", fmtDate(r.scan20)],
["Az első trimeszter vége (13 hét, 6 nap)", fmtDate(r.t1end)],
["A második trimeszter vége (27 hét, 6 nap)", fmtDate(r.t2end)],
["Teljes idő (37 hét)", fmtDate(r.fullTerm)],
["Becsült szülési dátum (az Ön eredménye)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["worked", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["year_days", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "A ledolgozott napok száma nem lehet több, mint az év munkanapjainak száma." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " nap"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ezzel: " + fmtNum(r.worked, 2) + " -ból " + fmtNum(r.yearDays, 2) + " ledolgozott munkanap, keresett " + fmtNum(r.earned, 2) + " nap az Ön " + fmtNum(r.allowance, 2) + "-napos juttatás."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Megszerzett napok: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Még megszerezhető napok: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megszerzett napokat mutatja az éves kerethez képest");
renderTable(ctx.breakBody, [
["Éves keret", fmtNum(r.allowance, 2) + " nap"],
["Ledolgozott munkanapok", fmtNum(r.worked, 2)],
["Munkanapok az évben", fmtNum(r.yearDays, 2)],
["Megszerzett napok (az Ön eredménye)", fmtNum(r.earned, 2) + " nap"],
["Még megszerezhető napok", fmtNum(r.allowance - r.earned, 2) + " nap"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Az életkornak 16 és 100 között kell lennie." }],
["years", { min: 0, max: 60, rangeMsg: "A szolgálati éveknek 0 és 60 között kell lenniük." }],
["weekly_pay", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "A törvényes végkielégítéshez legalább 2 teljes év munkaviszony kell." };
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
sentenceText: fmtNum(r.weeks, 2) + " hét fizetés, " + fmtMoney("GBP", r.capped) + " hetente törvényes végkielégítést jelent, amelynek összege " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Fizetett hetek: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "A legtöbb, amit bárki kaphat: 30 hét";
ctx.bar.setAttribute("aria-label", "Sáv, amely a fizetett heteket mutatja a 30 hetes maximumhoz képest");
renderTable(ctx.breakBody, [
["22 év alatti évek (hetente 0.5 hét)", "" + r.under22],
["22 és 40 év közötti évek (hetente 1 hét)", "" + r.mid],
["41 éves vagy annál idősebb évek (hetente 1.5 hét)", "" + r.over41],
["Összes fizetett hét", fmtNum(r.weeks, 2)],
["Felhasznált heti fizetés (legfeljebb £751.00)", fmtMoney("GBP", r.capped)],
["Törvényes végkielégítés (az Ön eredménye)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Ausztrália", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ekkor: " + fmtNum(r.salary, 2) + " minden pénznemben az Egyesült Királyságban marad £" + fmtNum(r.uk, 2) + ", az USA esetében marad $" + fmtNum(r.us, 2) + ", Ausztrália esetében marad A$" + fmtNum(r.au, 2) + " és Kanada esetében marad C$" + fmtNum(r.ca, 2) + ". Ez csak becslés, nem szakmai tanács."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Legjobb nettó fizetés: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Bruttó fizetés: " + fmtNum(r.salary, 2) + " minden pénznemben";
ctx.bar.setAttribute("aria-label", "Sáv, amely a legjobb nettó fizetést mutatja a bruttó fizetéshez képest");
renderTable(ctx.breakBody, [
["Egyesült királyságbeli nettó fizetés", "£" + fmtNum(r.uk, 2)],
["USA-beli nettó fizetés", "$" + fmtNum(r.us, 2)],
["Ausztráliai nettó fizetés", "A$" + fmtNum(r.au, 2)],
["Kanadai nettó fizetés", "C$" + fmtNum(r.ca, 2)],
["Legmagasabb nettó fizetés (az Ön eredménye)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["sacrifice", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "A feláldozott összeg nem lehet több, mint a fizetés." };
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
sentenceText: "Feláldozás " + fmtMoney("AUD", r.sacrifice) + " megtakarít " + fmtMoney("AUD", r.saved) + " adóban; a nettó fizetés csökken " + fmtMoney("AUD", r.takeAfter) + " és " + fmtMoney("AUD", r.superIn) + " a nyugdíjalapba (super) kerül."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Megspórolt adó: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Feláldozva: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megspórolt adót mutatja a feláldozott összeghez képest");
renderTable(ctx.breakBody, [
["Adó a teljes fizetésre", fmtMoney("AUD", r.taxBefore)],
["Adó a feláldozás után", fmtMoney("AUD", r.taxAfter)],
["Megspórolt adó (az Ön eredménye)", fmtMoney("AUD", r.saved)],
["Nettó fizetés előtt", fmtMoney("AUD", r.takeBefore)],
["Nettó fizetés után", fmtMoney("AUD", r.takeAfter)],
["Nyugdíjalapba fizetett összeg (15% alapadó után)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["sacrifice", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "A feláldozott összeg nem lehet több, mint a fizetés." };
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
sentenceText: "Feláldozás " + fmtMoney("GBP", r.sacrifice) + " megtakarít " + fmtMoney("GBP", r.saved) + " adóban és társadalombiztosítási járulékban; a nettó fizetés csökken " + fmtMoney("GBP", r.takeAfter) + " és " + fmtMoney("GBP", r.sacrifice) + " a nyugdíjába kerül."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Megspórolt adó és National Insurance: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Feláldozva: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megtakarítást mutatja a feláldozott összeghez képest");
renderTable(ctx.breakBody, [
["Jövedelemadó előtt", fmtMoney("GBP", r.taxBefore)],
["National Insurance előtt", fmtMoney("GBP", r.niBefore)],
["Jövedelemadó után", fmtMoney("GBP", r.taxAfter)],
["National Insurance után", fmtMoney("GBP", r.niAfter)],
["Összes megtakarítás (az Ön eredménye)", fmtMoney("GBP", r.saved)],
["Nettó fizetés után", fmtMoney("GBP", r.takeAfter)],
["Nyugdíjba fizetett összeg", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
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
sentenceText: "Egy " + fmtMoney("USD", r.price) + " vásárlás ekkor: " + r.name + " az alap forgalmi adó " + fmtMoney("USD", r.tax) + ", így az összeg " + fmtMoney("USD", r.price + r.tax) + ". A megyei és városi adó tovább növelheti."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Alap forgalmi adó: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Adó előtti ár: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Sáv, amely az alap forgalmi adót mutatja a fizetendő összeghez képest");
renderTable(ctx.breakBody, [
["Adó előtti ár", fmtMoney("USD", r.price)],
["Alapkamat: " + r.name, fmtNum(r.rate, 3) + "%"],
["Alap forgalmi adó (az Ön eredménye)", fmtMoney("USD", r.tax)],
["Fizetendő összeg", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "A kamatlábaknak 0% és 100% között kell lenniük." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "A kamatlábaknak 0% és 100% között kell lenniük." }],
["months", { min: 1, max: 600, rangeMsg: "A hónapoknak 1 és 600 között kell lenniük." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Mindkét választás egyenlő: $" + fmtNum(r.loanSaved, 2) + " mindenképpen nyereség.";
if (r.loanSaved > r.savInt) return "A hitel törlesztése nyer ennyivel: $" + fmtNum(r.loanSaved - r.savInt, 2);
return "A megtakarítás nyer ennyivel: $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Több mint " + r.months + " hónap, a hitel törlesztése megtakarít " + fmtMoney("USD", r.loanSaved) + " kamatban, és a megtakarítás hoz " + fmtMoney("USD", r.savInt) + " kamatban."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Megspórolt hitelkamat: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Megkeresett megtakarítási kamat: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nyertes választást mutatja a két nyereség közül");
renderTable(ctx.breakBody, [
["Havi összeg", fmtMoney("USD", r.amount)],
["Összehasonlított hónapok", "" + r.months],
["Megspórolt hitelkamat", fmtMoney("USD", r.loanSaved)],
["Megkeresett megtakarítási kamat", fmtMoney("USD", r.savInt)],
["Nyertes (az Ön eredménye)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Az órák száma nem lehet negatív." }],
["day_rate", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["night_hours", { min: 0, rangeMsg: "Az órák száma nem lehet negatív." }],
["night_rate", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["weekend_hours", { min: 0, rangeMsg: "Az órák száma nem lehet negatív." }],
["weekend_rate", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }]]);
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
sentenceText: "Nappali fizetés " + fmtMoney("USD", r.day) + " + éjszakai pótlék " + fmtMoney("USD", r.night) + " + hétvégi pótlék " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " a műszakra."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Nappali fizetés: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Éjszakai + hétvégi fizetés: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nappali fizetést mutatja a teljes műszakbérhez képest");
renderTable(ctx.breakBody, [
["Nappali fizetés (" + fmtNum(r.v.day_hours, 2) + " óra)", fmtMoney("USD", r.day)],
["Éjszakai fizetés (" + fmtNum(r.v.night_hours, 2) + " óra)", fmtMoney("USD", r.night)],
["Hétvégi fizetés (" + fmtNum(r.v.weekend_hours, 2) + " óra)", fmtMoney("USD", r.weekend)],
["Teljes fizetés (az Ön eredménye)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Ez az ébredési idő nem érvényes. Használjon órákat és perceket." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Az elalváshoz szükséges perceknek 0 és 120 között kell lenniük." }]]);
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
sentenceText: "Ébredés ekkor: " + r.wake + " 5 alvási ciklus (90 perc) után feküdjön le ekkor: " + r.bed[5] + ". 6 ciklus esetén feküdjön le ekkor: " + r.bed[6] + ", és 4 ciklus esetén " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Legjobb lefekvési idő (5 ciklus, 7.5 óra): " + r.bed[5];
ctx.legendB.textContent = "6 ciklus (9 óra): " + r.bed[6] + "  |  4 ciklus (6 óra): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Sáv, amely 9 órából 7.5 óra alvást mutat");
renderTable(ctx.breakBody, [
["Ébredési idő", r.wake],
["Elalváshoz szükséges percek", "" + Math.round(r.fall)],
["Lefekvési idő 6 ciklus esetén (9 óra)", r.bed[6]],
["Lefekvési idő 5 ciklus esetén (7.5 óra, az Ön eredménye)", r.bed[5]],
["Lefekvési idő 4 ciklus esetén (6 óra)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "A lépéseknek napi 0 és 100,000 között kell lenniük." }],
["weight", { min: 20, max: 300, rangeMsg: "A súlynak 20 és 300 kg között kell lennie." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " kalória"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " lépés, " + fmtNum(r.weight, 2) + " kg körülbelül " + r.kcal + " kalória. Ez csak általános útmutató, nem orvosi tanács."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Elégetett kalória: " + r.kcal;
ctx.legendB.textContent = "Lépések: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Sáv, amely a lépéseket mutatja 10,000 lépéshez képest");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Testsúly", fmtNum(r.weight, 2) + " kg"],
["Kalória 5,000 lépésre", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalória 10,000 lépésre", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalória 15,000 lépésre", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Elégetett kalória (az Ön eredménye)", r.kcal + " kalória"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Ez nem érvényes IPv4-cím. Használjon négy számot 0 és 255 között, pontokkal elválasztva." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Ez nem érvényes IPv4-cím. Használjon négy számot 0 és 255 között, pontokkal elválasztva." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Ez nem érvényes IPv4-cím. Használjon négy számot 0 és 255 között, pontokkal elválasztva." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Az előtag hosszának 0 és 32 között kell lennie." }]]);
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
sentenceText: "Hálózat " + ipText(r.network) + ", adás " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " használható hoszt."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Hálózat: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Sáv, amely az előtag hosszát mutatja 32 bithez képest");
renderTable(ctx.breakBody, [
["Megadott cím", r.ip],
["Alhálózati maszk", ipText(r.mask)],
["Hálózati cím (az Ön eredménye)", ipText(r.network) + "/" + r.prefix],
["Broadcast-cím", ipText(r.broadcast)],
["Első használható hoszt", ipText(r.first)],
["Utolsó használható hoszt", ipText(r.last)],
["Használható hosztok", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Az összegek nem lehetnek negatívak." }],
["tile_length", { min: 0, rangeMsg: "A hosszaknak nullánál nagyobbnak kell lenniük." }],
["tile_width", { min: 0, rangeMsg: "A hosszaknak nullánál nagyobbnak kell lenniük." }],
["waste", { min: 0, max: 100, rangeMsg: "A hulladéknak 0% és 100% között kell lennie." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " csempe"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Esetén: " + fmtNum(r.area, 2) + " m² szükséges " + r.tiles + " csempe, ami " + r.boxes + " doboz 10-es kiszerelésben."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Szükséges csempék: " + r.tiles;
ctx.legendB.textContent = "10-es doboz: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Sáv, amely a szükséges csempéket mutatja 500 csempéhez képest");
renderTable(ctx.breakBody, [
["Alapterület", fmtNum(r.area, 2) + " m²"],
["Egy csempe területe", fmtNum(r.tileArea, 4) + " m²"],
["Csempék hulladék nélkül", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Szükséges csempék (az Ön eredménye)", "" + r.tiles],
["10-es doboz szükséges", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "A súlynak 20 és 300 kg között kell lennie." }],
["activity", { min: 0, max: 5, rangeMsg: "Az aktivitásnak napi 0 és 5 óra között kell lennie." }]]);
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
sentenceText: "Ekkor: " + fmtNum(r.weight, 2) + " kg, " + fmtNum(r.activity, 2) + " aktív óra, célozza meg a(z) " + fmtNum(r.litres, 1) + " liter víz naponta. Ez csak általános útmutató, nem orvosi tanács."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Napi bevitel: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Útmutató: legfeljebb napi körülbelül 4 liter";
ctx.bar.setAttribute("aria-label", "Sáv, amely a napi bevitelt mutatja 4 literhez képest");
renderTable(ctx.breakBody, [
["Alapmennyiség (35 ml testtömeg-kilogrammonként)", fmtNum(r.base, 2) + " liter"],
["Extra aktivitáshoz (400 ml óránként)", fmtNum(r.extra, 2) + " liter"],
["Napi vízbevitel (az Ön eredménye)", fmtNum(r.litres, 1) + " liter"],
["Milliliterben", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Az ünnepek száma nem lehet negatív." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "A kezdő dátum a befejező dátum után van." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Az ünnepek száma nem lehet több, mint a tartomány munkanapjainak száma." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " munkanap" : " munkanap"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ettől: " + fmtDate(r.start) + " -hoz " + fmtDate(r.end) + " van " + r.business + " " + pluralWord(r.business, "munkanap", "munkanap") + ", és " + r.holidays + " " + pluralWord(r.holidays, "munkaszüneti nap", "munkaszüneti napok") + " levonása után marad " + r.working + " " + pluralWord(r.working, "munkanap", "munkanap") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Munkanapok: " + r.working;
ctx.legendB.textContent = "Munkanapok az ünnepek előtt: " + r.business;
ctx.bar.setAttribute("aria-label", "Sáv, amely a munkanapokat mutatja az összes munkanaphoz képest");
renderTable(ctx.breakBody, [
["Kezdő dátum", fmtDate(r.start)],
["Befejező dátum", fmtDate(r.end)],
["Összes nap (mindkét végpont számítva)", "" + r.total],
["Hétvégi napok", "" + r.weekend],
["Munkanapok", "" + r.business],
["Munkaszüneti napok", "" + r.holidays],
["Munkanapok (az Ön eredménye)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "A kutya életkora (év)", min: 0, allowZero: false, max: 30 }
        ], "Írja be a kutyája életkorát években, és az emberi években kifejezett megfelelője megjelenik itt \u2014 nem kell gombot megnyomni.");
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
          ? "A logaritmikus képlet szerint egy " + fmtSci(r.age) + " éves kutya körülbelül " + fmtNum(r.log, 0) + " emberi éves. A mérettáblázat szerint " + fmtNum(r.table, 0) + " egy " + (r.size === "small" ? "kicsi" : r.size === "large" ? "nagy" : "közepes") + " kutyánál. A régi \u201Cszorozd meg 7-tel\u201D szabály szerint " + fmtNum(r.myth, 0) + " \u2014 ez mítosz, mert a kutyák az első két évükön átszaladnak, utána sokkal lassabban öregszenek."
          : "Egy " + fmtSci(r.age) + " éves kölyök körülbelül " + fmtNum(r.table, 0) + " emberi éves a mérettáblázat szerint (a kutya életének első éve nagyjából 15 emberi év). A logaritmikus képlet csak 1 éves kortól érvényes. A régi \u201Cszorozd meg 7-tel\u201D szabály szerint " + fmtNum(r.myth, 0) + " \u2014 ez mítosz, mert a kutyák korán sokkal gyorsabban érnek.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " emberi év",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Emberi évek: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Kutyaévek: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Sáv: " + fmtNum(r.value, 0) + " emberi év 100-as skálán");
        var rows = [
          ["A kutya életkora", fmtSci(r.age) + pluralWord(r.age, " év", " év")],
          ["Emberi évek, logaritmikus képlet (az Ön eredménye)", r.log !== null ? fmtNum(r.log, 0) : "1 éves kortól érvényes"],
          ["Emberi évek, mérettáblázat \u2014 kicsi kutya", fmtNum(r.small, 0)],
          ["Emberi évek, mérettáblázat \u2014 közepes kutya", fmtNum(r.medium, 0)],
          ["Emberi évek, mérettáblázat \u2014 nagy kutya", fmtNum(r.large, 0)],
          ["A régi 7 éves szabály (mítosz)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Válasszon dátumot fent, és az aznapi holdfázis megjelenik itt \u2014 nem kell gombot megnyomni." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Ez a dátum nem volt olvasható. Kérjük, válassza ki a dátumot újra." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Újhold", "Növő sarló", "Első negyed", "Növő púpos", "Telihold", "Fogyó púpos", "Utolsó negyed", "Fogyó sarló"];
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
          sentenceText: "Ekkor: " + fmtDateLong(r.date) + " a hold fázisa: " + r.name + ", " + fmtNum(r.age, 1) + " napja a 29,53 napos ciklusnak, és " + fmtNum(r.illum, 0) + "%-ban megvilágított. A következő újhold: " + fmtDateLong(r.nextNew) + ", a következő telihold: " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "A nap megvilágítja: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "A hold kora: " + fmtNum(r.age, 1) + " nap";
        ctx.bar.setAttribute("aria-label", "Sáv: a hold " + fmtNum(r.illum, 0) + " százaléka megvilágított");
        renderTable(ctx.breakBody, [
          ["Holdfázis (az Ön eredménye)", r.name],
          ["Megvilágítottság", fmtNum(r.illum, 1) + "%"],
          ["A hold kora", fmtNum(r.age, 1) + " nap"],
          ["Következő újhold", fmtDateLong(r.nextNew)],
          ["Következő telihold", fmtDateLong(r.nextFull)],
          ["Ellenőrzött dátum", fmtDateLong(r.date)]
        ]);
      }
    };

