ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Aloituspäivämäärä on päättymispäivämäärän jälkeen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " arkipäivä" : " arkipäivää"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtDate(r.start) + " " + fmtDate(r.end) + " " + r.total + " päivää yhteensä, " + r.weekend + " niistä viikonloppupäiviä, jättäen " + r.business + " arkipäivää."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Arkipäivät: " + r.business;
ctx.legendB.textContent = "Viikonloppupäivät: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Palkki näyttää arkipäivät päivien kokonaismäärästä");
renderTable(ctx.breakBody, [
["Aloituspäivämäärä", fmtDate(r.start)],
["Päättymispäivämäärä", fmtDate(r.end)],
["Päivien kokonaismäärä (molemmat päät laskettuna)", "" + r.total],
["Viikonloppupäivät", "" + r.weekend],
["Arkipäivät (tuloksesi)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Pituuksien on oltava suurempia kuin nolla." }],
["width", { min: 0, rangeMsg: "Pituuksien on oltava suurempia kuin nolla." }],
["depth", { min: 0, rangeMsg: "Pituuksien on oltava suurempia kuin nolla." }],
["waste", { min: 0, max: 100, rangeMsg: "Hukan on oltava 0% ja 100% välillä." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Pituuksien on oltava suurempia kuin nolla." };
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
sentenceText: "Laatta tarvitsee " + fmtNum(r.withWaste, 2) + " m³ betonia hukka mukaan lukien, mikä on " + r.bags + " säkkiä 25 kg ja painaa " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Tilattava tilavuus: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Tilavuus ilman hukkaa: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tilattavan tilavuuden 5 kuutiometristä");
renderTable(ctx.breakBody, [
["Tilavuus ilman hukkaa", fmtNum(r.vol, 2) + " m³"],
["Tilavuus hukalla (tuloksesi)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg säkkejä tarvitaan", "" + r.bags],
["Betonin paino", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Kyseinen päivämäärä ei ole kelvollinen. Käytä päivämäärävalitsinta." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Tavoitepäivämäärä on menneisyydessä." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " päivää, " + r.hours + " tuntia, " + r.minutes + " minuuttia, " + r.seconds + " sekuntia";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " " + fmtDate(r.target) + " " + r.days + " päivää, " + r.hours + " tuntia, " + r.minutes + " minuuttia ja " + r.seconds + " sekuntia jäljellä. Päivitä sivu päivittääksesi laskun."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Jäljellä olevat päivät: " + r.days;
ctx.legendB.textContent = "Tavoitepäivämäärä: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Palkki näyttää jäljellä olevat päivät vuodesta");
renderTable(ctx.breakBody, [
["Tavoitepäivämäärä", fmtDate(r.target)],
["Jäljellä olevat päivät", "" + r.days],
["Viikkoja jäljellä", fmtNum(r.days / 7, 2)],
["Tunteja jäljellä yhteensä", fmtNum(r.days * 24 + r.hours, 0)],
["Jäljellä oleva aika (tuloksesi)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Korkojen on oltava 0% ja 100% välillä." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Korkojen on oltava 0% ja 100% välillä." }],
["term", { min: 1, max: 50, rangeMsg: "Kauden on oltava 1 ja 50 vuoden välillä." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Molemmat lainat maksavat saman: $" + fmtNum(r.fixedTotal, 2) + " yhteensä.";
if (r.fixedTotal < r.varTotal) return "Kiinteä on halvempi $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Muuttuva on halvempi $" + fmtNum(r.fixedTotal - r.varTotal, 2) + ":lla";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kiinteät kustannukset " + fmtMoney("USD", r.fixedTotal) + " yhteensä ja muuttuvat kustannukset " + fmtMoney("USD", r.varTotal) + " yhteensä " + r.months + " kuukautta, jos muuttuva korko ei koskaan liiku."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Kiinteä kokonaissumma: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Muuttuva kokonaissumma: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Palkki näyttää halvemman kokonaissumman kalliimmasta kokonaissummasta");
renderTable(ctx.breakBody, [
["Kiinteä kuukausimaksu", fmtMoney("USD", r.fixedPay)],
["Muuttuva kuukausimaksu", fmtMoney("USD", r.varPay)],
["Kiinteä kokonaiskustannus", fmtMoney("USD", r.fixedTotal)],
["Muuttuva kokonaiskustannus", fmtMoney("USD", r.varTotal)],
["Ero (tuloksesi)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["costs", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["hours", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " tunnissa"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kattaakseen " + fmtMoney("USD", r.total) + " " + fmtNum(r.hours, 2) + " laskutettavaa tuntia, veloita " + fmtMoney("USD", r.rate) + " tunnissa."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Tavoitetulo: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Yrityskustannukset: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tavoitetulon vuosittaisesta katettavasta kokonaissummasta");
renderTable(ctx.breakBody, [
["Tavoitevuositulo", fmtMoney("USD", r.salary)],
["Vuosittaiset yrityskustannukset", fmtMoney("USD", r.costs)],
["Vuosittainen katettava kokonaissumma", fmtMoney("USD", r.total)],
["Laskutettavat tunnit", fmtNum(r.hours, 2)],
["Tuntipalkka (tuloksesi)", fmtMoney("USD", r.rate) + " tunnissa"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["rate", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Maksupäivämäärä on ennen eräpäivää, joten myöhästymiskorkoa ei ole velkaa." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " lasku " + fmtNum(r.rate, 2) + "% vuodessa, maksettuna " + r.days + " päivää myöhässä, velkaa " + fmtMoney("USD", r.interest) + " korkoa."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Myöhässä olevat päivät: " + r.days;
ctx.legendB.textContent = "Korko: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää myöhässä olevat päivät vuodesta");
renderTable(ctx.breakBody, [
["Laskun summa", fmtMoney("USD", r.amount)],
["Vuosittainen korko", fmtNum(r.rate, 2) + "%"],
["Myöhässä olevat päivät", "" + r.days],
["Velkaa oleva korko (tuloksesi)", fmtMoney("USD", r.interest)],
["Maksettava kokonaissumma (lasku + korko)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["a_bonus", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["a_benefits", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["b_salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["b_bonus", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["b_benefits", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Molemmat tarjoukset ovat yhtä suuret: $" + fmtNum(r.aTotal, 2) + " kukin.";
if (r.aTotal > r.bTotal) return "Tarjous A on parempi $" + fmtNum(r.aTotal - r.bTotal, 2) + ":lla";
return "Tarjous B on parempi $" + fmtNum(r.bTotal - r.aTotal, 2) + ":lla";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tarjous A on arvoltaan $" + fmtNum(r.aTotal, 2) + " vuodessa ja Tarjous B on arvoltaan $" + fmtNum(r.bTotal, 2) + " vuodessa."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Tarjous A kokonaissumma: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Tarjous B kokonaissumma: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää paremman tarjouksen kahdesta kokonaissummasta");
renderTable(ctx.breakBody, [
["Tarjous A: palkka", fmtMoney("USD", r.a.a_salary)],
["Tarjous A: bonus + edut", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Tarjous A kokonaissumma (tuloksesi)", fmtMoney("USD", r.aTotal)],
["Tarjous B: palkka", fmtMoney("USD", r.b.b_salary)],
["Tarjous B: bonus + edut", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Tarjous B kokonaissumma", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["rate", { min: 0, max: 100, rangeMsg: "Korkojen on oltava 0% ja 100% välillä." }],
["term", { min: 1, max: 50, rangeMsg: "Kauden on oltava 1 ja 50 vuoden välillä." }],
["extra", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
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
sentenceText: "Maksaen " + fmtMoney("USD", r.extra) + " ylimääräistä kuukaudessa säästää " + fmtMoney("USD", r.saved) + " korkoa ja päättää lainan " + r.monthsSaved + " kuukautta aikaisemmin."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Säästetty korko: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Korko ilman ylimääräisiä maksuja: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää säästetyn koron korosta ilman ylimääräisiä maksuja");
renderTable(ctx.breakBody, [
["Normaali kuukausimaksu", fmtMoney("USD", r.basePay)],
["Kuukaudet ilman ylimääräisiä maksuja", "" + r.baseMonths],
["Korko ilman ylimääräisiä maksuja", fmtMoney("USD", r.baseInterest)],
["Kuukaudet ylimääräisillä maksuilla", "" + r.newMonths],
["Korko ylimääräisillä maksuilla", fmtMoney("USD", r.newInterest)],
["Säästetty korko (tuloksesi)", fmtMoney("USD", r.saved)],
["Säästetyt kuukaudet", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["hours", { min: 0, max: 168, rangeMsg: "Tuntien viikossa on oltava 0 ja 168 välillä." }]]);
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
sent = "Australiassa, " + fmtNum(r.otHours, 2) + " ylityötunnit maksavat " + fmtMoney("USD", r.pay) + ": ensimmäinen " + fmtNum(first2, 2) + " tuntia " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") ja toinen " + fmtNum(rest, 2) + " tuntia " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Australiassa, " + fmtNum(r.otHours, 2) + " ylityötuntia " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") maksaa " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Yhdysvalloissa, " + fmtNum(r.otHours, 2) + " ylityötuntia " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") maksaa " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Ylityötunnit: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Tavalliset tunnit: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää ylityötunnit tehdyistä tunneista");
renderTable(ctx.breakBody, [
["Tuntipalkka", fmtMoney("USD", r.rate)],
["Ylityökorko", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Tehdyt tunnit yhteensä", fmtNum(r.hours, 2)],
["Tavalliset tunnit", fmtNum(r.ordinary, 2)],
["Ylityötunnit", fmtNum(r.otHours, 2)],
["Ylityöpalkka (tuloksesi)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["coats", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["coverage", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["waste", { min: 0, max: 100, rangeMsg: "Hukan on oltava 0% ja 100% välillä." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litraa"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtNum(r.area, 2) + " m² " + fmtNum(r.coats, 2) + " kerrosta tarvitset " + fmtNum(r.litres, 2) + " litraa maalia, mikä on " + r.tins + " purkkia 5 litraa."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Tarvittava maali: " + fmtNum(r.litres, 2) + " litraa";
ctx.legendB.textContent = "Purkkia 5 litraa: " + r.tins;
ctx.bar.setAttribute("aria-label", "Palkki näyttää tarvittavat litrat 20 litrasta");
renderTable(ctx.breakBody, [
["Seinän pinta-ala", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Maali yhdelle kerrokselle", fmtNum(r.perCoat, 2) + " litraa"],
["Tarvittava maali (tuloksesi)", fmtNum(r.litres, 2) + " litraa"],
["5 litran purkkeja tarvitaan", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["weeks", { min: 0, max: 52, rangeMsg: "Lomaviikkojen on oltava 0 ja 52 välillä." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Palkkakorko ei voi olla yli 100%." }]]);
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
sentenceText: "Viikkopalkka " + fmtMoney("USD", r.weekly) + " " + fmtNum(r.weeks, 2) + " viikkoa " + fmtNum(r.payRate, 2) + "% antaa " + fmtMoney("USD", r.total) + " lomalle."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Lomapalkka: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Vuosipalkka: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Palkki näyttää lomapalkan vuosipalkasta");
renderTable(ctx.breakBody, [
["Vuosipalkka", fmtMoney("USD", r.salary)],
["Viikkopalkka", fmtMoney("USD", r.weekly)],
["Lomaviikot", fmtNum(r.weeks, 2)],
["Palkkakorko", fmtNum(r.payRate, 2) + "%"],
["Lomapalkka yhteensä (tuloksesi)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Kyseinen salasana on yli 128 merkkiä, jota ei voi tarkistaa tässä." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Erittäin heikko" : (entropy < 36 ? "Heikko" : (entropy < 60 ? "Kohtalainen" : (entropy < 80 ? "Vahva" : "Erittäin vahva")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bittiä)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tämä salasana on " + r.band + " " + r.bits + " bittiä entropiaa. Se tarkistettiin vain selaimessasi eikä sitä koskaan lähetetty minnekään."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Vahvuus: " + r.band + " (" + r.bits + " bittiä)";
ctx.legendB.textContent = "Pituus: " + r.length + " merkkiä";
ctx.bar.setAttribute("aria-label", "Palkki näyttää entropian 128 bitistä");
renderTable(ctx.breakBody, [
["Salasanan pituus", "" + r.length + " merkkiä"],
["Pienet kirjaimet (a-z)", r.hasLower ? "Kyllä (+26)" : "No"],
["Isot kirjaimet (A-Z)", r.hasUpper ? "Kyllä (+26)" : "No"],
["Numerot (0-9)", r.hasDigit ? "Kyllä (+10)" : "No"],
["Symbols", r.hasSymbol ? "Kyllä (+33)" : "No"],
["Merkistön koko", "" + r.pool],
["Entropia (tuloksesi)", r.bits + " bittiä"],
["Arvioitu murtamisaika", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Viimeisten kuukautistesi ensimmäinen päivä ei voi olla tulevaisuudessa." };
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
sentenceText: "Arvioitu eräpäivä on " + fmtDate(r.due) + ", 280 päivää viimeisten kuukautistesi ensimmäisen päivän jälkeen. Tämä on vain arvio, ei lääketieteellinen neuvo."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Eräpäivä: " + fmtDate(r.due);
ctx.legendB.textContent = "Viimeisten kuukautisten ensimmäinen päivä: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kuluneet viikot 40 viikosta");
renderTable(ctx.breakBody, [
["Viimeisten kuukautisten ensimmäinen päivä", fmtDate(r.lmp)],
["12 viikon ultraääni (noin)", fmtDate(r.scan12)],
["20 viikon ultraääni (noin)", fmtDate(r.scan20)],
["Ensimmäinen kolmannes päättyy (13 viikkoa, 6 päivää)", fmtDate(r.t1end)],
["Toinen kolmannes päättyy (27 viikkoa, 6 päivää)", fmtDate(r.t2end)],
["Täysiaikainen (37 viikkoa)", fmtDate(r.fullTerm)],
["Arvioitu eräpäivä (tuloksesi)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["worked", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["year_days", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Tehdyt päivät eivät voi olla enemmän kuin vuoden työpäivät." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " päivää"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtNum(r.worked, 2) + " " + fmtNum(r.yearDays, 2) + " työpäivää tehty, olet ansainnut " + fmtNum(r.earned, 2) + " päivää " + fmtNum(r.allowance, 2) + "-päivän loma."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Ansaitut päivät: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Vielä ansaittavat päivät: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää ansaitut päivät vuosilomasta");
renderTable(ctx.breakBody, [
["Vuosittainen vähennys", fmtNum(r.allowance, 2) + " päivää"],
["Tehdyt työpäivät", fmtNum(r.worked, 2)],
["Työpäivät vuodessa", fmtNum(r.yearDays, 2)],
["Ansaitut päivät (tuloksesi)", fmtNum(r.earned, 2) + " päivää"],
["Vielä ansaittavat päivät", fmtNum(r.allowance - r.earned, 2) + " päivää"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Iän on oltava 16 ja 100 välillä." }],
["years", { min: 0, max: 60, rangeMsg: "Palvelusvuosien on oltava 0 ja 60 välillä." }],
["weekly_pay", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Lakisääteinen irtisanomiskorvaus vaatii vähintään 2 täyttä palvelusvuotta." };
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
sentenceText: fmtNum(r.weeks, 2) + " viikkoa palkkaa " + fmtMoney("GBP", r.capped) + " viikossa antaa lakisääteisen irtisanomiskorvauksen " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Palkkaviikot: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Enintään useimmat voivat saada: 30 viikkoa";
ctx.bar.setAttribute("aria-label", "Palkki näyttää palkkaviikot 30 viikon maksimista");
renderTable(ctx.breakBody, [
["Vuodet alle 22 (0.5 viikkoa kukin)", "" + r.under22],
["Vuodet iässä 22–40 (1 viikko kukin)", "" + r.mid],
["Vuodet iässä 41 tai yli (1.5 viikkoa kukin)", "" + r.over41],
["Palkkaviikot yhteensä", fmtNum(r.weeks, 2)],
["Käytetty viikkopalkka (rajattu £751.00:een)", fmtMoney("GBP", r.capped)],
["Lakisääteinen irtisanomiskorvaus (tuloksesi)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["Yhdysvallat", "$", us], ["Australia", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtNum(r.salary, 2) + " jokaisessa valuutassa, Yhdistynyt kuningaskunta jättää £" + fmtNum(r.uk, 2) + ", Yhdysvallat jättää $" + fmtNum(r.us, 2) + ", Australia jättää A$" + fmtNum(r.au, 2) + " ja Kanada jättää C$" + fmtNum(r.ca, 2) + ". Tämä on vain arvio, ei ammatillinen neuvo."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Paras käteen jäävä: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Bruttopalkka: " + fmtNum(r.salary, 2) + " jokaisessa valuutassa";
ctx.bar.setAttribute("aria-label", "Palkki näyttää parhaan käteen jäävän palkan bruttopalkasta");
renderTable(ctx.breakBody, [
["Yhdistyneen kuningaskunnan käteen jäävä palkka", "£" + fmtNum(r.uk, 2)],
["Yhdysvaltojen käteen jäävä palkka", "$" + fmtNum(r.us, 2)],
["Australian käteen jäävä palkka", "A$" + fmtNum(r.au, 2)],
["Kanadan käteen jäävä palkka", "C$" + fmtNum(r.ca, 2)],
["Korkein käteen jäävä (tuloksesi)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["sacrifice", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Vaihdettu määrä ei voi olla suurempi kuin palkka." };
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
sentenceText: "Vaihtaen " + fmtMoney("AUD", r.sacrifice) + " säästää " + fmtMoney("AUD", r.saved) + " veroa; käteen jäävä palkka laskee " + fmtMoney("AUD", r.takeAfter) + " ja " + fmtMoney("AUD", r.superIn) + " menee superiin."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Säästetty vero: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Vaihdettu: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Palkki näyttää säästetyn veron vaihdetusta määrästä");
renderTable(ctx.breakBody, [
["Vero koko palkasta", fmtMoney("AUD", r.taxBefore)],
["Vero vaihdon jälkeen", fmtMoney("AUD", r.taxAfter)],
["Säästetty vero (tuloksesi)", fmtMoney("AUD", r.saved)],
["Käteen jäävä palkka ennen", fmtMoney("AUD", r.takeBefore)],
["Käteen jäävä palkka jälkeen", fmtMoney("AUD", r.takeAfter)],
["Summa superiin (15%:n rahastoveron jälkeen)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["sacrifice", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Vaihdettu määrä ei voi olla suurempi kuin palkka." };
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
sentenceText: "Vaihtaen " + fmtMoney("GBP", r.sacrifice) + " säästää " + fmtMoney("GBP", r.saved) + " veroa ja National Insurancea; käteen jäävä palkka laskee " + fmtMoney("GBP", r.takeAfter) + " ja " + fmtMoney("GBP", r.sacrifice) + " menee eläkkeeseesi."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Säästetty vero ja National Insurance: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Vaihdettu: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Palkki näyttää säästön vaihdetusta määrästä");
renderTable(ctx.breakBody, [
["Tulovero ennen", fmtMoney("GBP", r.taxBefore)],
["National Insurance ennen", fmtMoney("GBP", r.niBefore)],
["Tulovero jälkeen", fmtMoney("GBP", r.taxAfter)],
["National Insurance jälkeen", fmtMoney("GBP", r.niAfter)],
["Säästetty yhteensä (tuloksesi)", fmtMoney("GBP", r.saved)],
["Käteen jäävä palkka jälkeen", fmtMoney("GBP", r.takeAfter)],
["Summa eläkkeeseen", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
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
sentenceText:  fmtMoney("USD", r.price) + " osto " + r.name + " perusmyyntivero on " + fmtMoney("USD", r.tax) + ", joten kokonaissumma on " + fmtMoney("USD", r.price + r.tax) + ". Piirikunnan ja kaupungin vero voivat lisätä enemmän."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Perusmyyntivero: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Hinta ennen veroa: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Palkki näyttää perusmyyntiveron maksettavasta kokonaissummasta");
renderTable(ctx.breakBody, [
["Hinta ennen veroa", fmtMoney("USD", r.price)],
["Peruskorko " + r.name, fmtNum(r.rate, 3) + "%"],
["Perusmyyntivero (tuloksesi)", fmtMoney("USD", r.tax)],
["Maksettava kokonaissumma", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Korkojen on oltava 0% ja 100% välillä." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Korkojen on oltava 0% ja 100% välillä." }],
["months", { min: 1, max: 600, rangeMsg: "Kuukausien on oltava 1 ja 600 välillä." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Molemmat valinnat ovat yhtä suuret: $" + fmtNum(r.loanSaved, 2) + " voitettu kummallakin tavalla.";
if (r.loanSaved > r.savInt) return "Lainan maksaminen voittaa $" + fmtNum(r.loanSaved - r.savInt, 2) + ":lla";
return "Säästäminen voittaa $" + fmtNum(r.savInt - r.loanSaved, 2) + ":lla";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  r.months + " kuukautta, lainan maksaminen säästää " + fmtMoney("USD", r.loanSaved) + " korkoa ja säästäminen ansaitsee " + fmtMoney("USD", r.savInt) + " korkoa."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Säästetty lainakorko: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Säästöjen ansaittu korko: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Palkki näyttää voittavan valinnan kahdesta voitosta");
renderTable(ctx.breakBody, [
["Kuukausittainen summa", fmtMoney("USD", r.amount)],
["Kuukaudet verrattuna", "" + r.months],
["Säästetty lainakorko", fmtMoney("USD", r.loanSaved)],
["Säästöjen ansaittu korko", fmtMoney("USD", r.savInt)],
["Voittaja (tuloksesi)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Tunnit eivät voi olla negatiivisia." }],
["day_rate", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["night_hours", { min: 0, rangeMsg: "Tunnit eivät voi olla negatiivisia." }],
["night_rate", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["weekend_hours", { min: 0, rangeMsg: "Tunnit eivät voi olla negatiivisia." }],
["weekend_rate", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }]]);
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
sentenceText: "Päiväpalkka " + fmtMoney("USD", r.day) + " + yöpalkka " + fmtMoney("USD", r.night) + " + viikonloppupalkka " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " vuorolle."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Päiväpalkka: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Yö- + viikonloppupalkka: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Palkki näyttää päiväpalkan vuoron kokonaispalkasta");
renderTable(ctx.breakBody, [
["Päiväpalkka (" + fmtNum(r.v.day_hours, 2) + " tuntia)", fmtMoney("USD", r.day)],
["Yöpalkka (" + fmtNum(r.v.night_hours, 2) + " tuntia)", fmtMoney("USD", r.night)],
["Viikonloppupalkka (" + fmtNum(r.v.weekend_hours, 2) + " tuntia)", fmtMoney("USD", r.weekend)],
["Palkka yhteensä (tuloksesi)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Kyseinen heräämisaika ei ole kelvollinen. Käytä tunteja ja minuutteja." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Nukahtamiseen kuluvien minuuttien on oltava 0 ja 120 välillä." }]]);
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
sentenceText: "Herätäksesi klo " + r.wake + " 5 90 minuutin unisyklin jälkeen, mene nukkumaan klo " + r.bed[5] + ". 6 syklille mene nukkumaan klo " + r.bed[6] + ", ja 4 syklille klo " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Paras nukkumaanmenoaika (5 sykliä, 7.5 tuntia): " + r.bed[5];
ctx.legendB.textContent = "6 sykliä (9 tuntia): " + r.bed[6] + "  |  4 sykliä (6 tuntia): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Palkki näyttää 7.5 tuntia unta 9 tunnista");
renderTable(ctx.breakBody, [
["Heräämisaika", r.wake],
["Minuutit nukahtamiseen", "" + Math.round(r.fall)],
["Nukkumaanmenoaika 6 syklille (9 tuntia)", r.bed[6]],
["Nukkumaanmenoaika 5 syklille (7.5 tuntia, tuloksesi)", r.bed[5]],
["Nukkumaanmenoaika 4 syklille (6 tuntia)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Askelten on oltava 0 ja 100,000 välillä päivässä." }],
["weight", { min: 20, max: 300, rangeMsg: "Painon on oltava 20 ja 300 kg välillä." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " kaloria"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " askelta " + fmtNum(r.weight, 2) + " kg polttaa noin " + r.kcal + " kaloria. Tämä on vain yleinen ohje, ei lääketieteellinen neuvo."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Poltetut kalorit: " + r.kcal;
ctx.legendB.textContent = "Askeleet: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Palkki näyttää askeleet 10,000 askeleesta");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Kehon paino", fmtNum(r.weight, 2) + " kg"],
["Kalorit 5,000 askeleelle", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorit 10,000 askeleelle", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorit 15,000 askeleelle", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Poltetut kalorit (tuloksesi)", r.kcal + " kaloria"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Se ei ole kelvollinen IPv4-osoite. Käytä neljää lukua 0–255, pisteillä erotettuna." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Se ei ole kelvollinen IPv4-osoite. Käytä neljää lukua 0–255, pisteillä erotettuna." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Se ei ole kelvollinen IPv4-osoite. Käytä neljää lukua 0–255, pisteillä erotettuna." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Etuliitteen pituuden on oltava 0–32." }]]);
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
sentenceText: "Verkko " + ipText(r.network) + ", lähetys " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " käytettävää isäntää."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Verkko: " + ipText(r.network);
ctx.legendB.textContent = "Lähetys: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Palkki näyttää etuliitteen pituuden 32 bitistä");
renderTable(ctx.breakBody, [
["Annettu osoite", r.ip],
["Aliverkon peite", ipText(r.mask)],
["Verkko-osoite (tuloksesi)", ipText(r.network) + "/" + r.prefix],
["Lähetysosoite", ipText(r.broadcast)],
["Ensimmäinen käytettävä isäntä", ipText(r.first)],
["Viimeinen käytettävä isäntä", ipText(r.last)],
["Käytettävät isännät", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Summat eivät voi olla negatiivisia." }],
["tile_length", { min: 0, rangeMsg: "Pituuksien on oltava suurempia kuin nolla." }],
["tile_width", { min: 0, rangeMsg: "Pituuksien on oltava suurempia kuin nolla." }],
["waste", { min: 0, max: 100, rangeMsg: "Hukan on oltava 0% ja 100% välillä." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " laattaa"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtNum(r.area, 2) + " m² tarvitset " + r.tiles + " laattaa, mikä on " + r.boxes + " laatikkoa 10 kpl."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Tarvittavat laatat: " + r.tiles;
ctx.legendB.textContent = "Laatikoita 10 kpl: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Palkki näyttää tarvittavat laatat 500 laatasta");
renderTable(ctx.breakBody, [
["Lattian pinta-ala", fmtNum(r.area, 2) + " m²"],
["Yhden laatan pinta-ala", fmtNum(r.tileArea, 4) + " m²"],
["Laatat ilman hukkaa", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Tarvittavat laatat (tuloksesi)", "" + r.tiles],
["Laatikoita 10 kpl tarvitaan", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Painon on oltava 20 ja 300 kg välillä." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktiivisuuden on oltava 0 ja 5 tunnin välillä päivässä." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litraa"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtNum(r.weight, 2) + " kg " + fmtNum(r.activity, 2) + " aktiivista tuntia, pyri " + fmtNum(r.litres, 1) + " litraa vettä päivässä. Tämä on vain yleinen ohje, ei lääketieteellinen neuvo."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Päivittäinen saanti: " + fmtNum(r.litres, 1) + " litraa";
ctx.legendB.textContent = "Ohje: noin 4 litraa päivässä enintään";
ctx.bar.setAttribute("aria-label", "Palkki näyttää päivittäisen saannin 4 litrasta");
renderTable(ctx.breakBody, [
["Perusmäärä (35 ml per kg)", fmtNum(r.base, 2) + " litraa"],
["Lisää aktiivisuudesta (400 ml tunnissa)", fmtNum(r.extra, 2) + " litraa"],
["Päivittäinen veden saanti (tuloksesi)", fmtNum(r.litres, 1) + " litraa"],
["Millilitroina", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Vapaapäivät eivät voi olla negatiivisia." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Aloituspäivämäärä on päättymispäivämäärän jälkeen." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Vapaapäivät eivät voi olla enemmän kuin arkipäivät aikavälillä." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " työpäivä" : " työpäivää"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText:  fmtDate(r.start) + " " + fmtDate(r.end) + " " + r.business + " " + pluralWord(r.business, "arkipäivä", "arkipäivää") + ", ja " + r.holidays + " " + pluralWord(r.holidays, "pyhäpäivä", "pyhäpäiviä") + " pois otettuna on " + r.working + " " + pluralWord(r.working, "työpäivä", "työpäivää") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Työpäivät: " + r.working;
ctx.legendB.textContent = "Arkipäivät ennen vapaapäiviä: " + r.business;
ctx.bar.setAttribute("aria-label", "Palkki näyttää työpäivät arkipäivistä");
renderTable(ctx.breakBody, [
["Aloituspäivämäärä", fmtDate(r.start)],
["Päättymispäivämäärä", fmtDate(r.end)],
["Päivien kokonaismäärä (molemmat päät laskettuna)", "" + r.total],
["Viikonloppupäivät", "" + r.weekend],
["Arkipäivät", "" + r.business],
["Pyhäpäivät", "" + r.holidays],
["Työpäivät (tuloksesi)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Koiran ik\u00e4 (vuotta)", min: 0, allowZero: false, max: 30 }
        ], "Kirjoita koirasi ik\u00e4 vuosina, niin ihmisen vuosien vastine ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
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
          ? "Logaritmisella kaavalla " + fmtSci(r.age) + "-vuotias koira on noin " + fmtNum(r.log, 0) + " ihmisen vuosina. Kokotaulukko antaa " + fmtNum(r.table, 0) + " " + r.size + " koira. Vanha \u201dkerro 7:ll\u00e4\u201d -s\u00e4\u00e4nt\u00f6 sanoisi " + fmtNum(r.myth, 0) + " \u2014 se on myytti, koska koirat kiit\u00e4v\u00e4t kahden ensimm\u00e4isen vuotensa l\u00e4pi ja ik\u00e4\u00e4ntyv\u00e4t sitten paljon hitaammin."
          : "Pentu, jonka ik\u00e4 on " + fmtSci(r.age) + " vuotta on noin " + fmtNum(r.table, 0) + " ihmisen vuosina kokotaulukossa (koiran el\u00e4m\u00e4n ensimm\u00e4inen vuosi on karkeasti 15 ihmisen vuotta). Logaritminen kaava p\u00e4tee vain i\u00e4st\u00e4 1 yl\u00f6sp\u00e4in. Vanha \u201dkerro 7:ll\u00e4\u201d -s\u00e4\u00e4nt\u00f6 sanoisi " + fmtNum(r.myth, 0) + " \u2014 se on myytti, koska koirat kypsyv\u00e4t paljon nopeammin kuin niin varhain.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " ihmisen vuotta",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Ihmisen vuodet: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Koiranvuodet: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4 " + fmtNum(r.value, 0) + " ihmisen vuotta asteikolla 100");
        var rows = [
          ["Koiran ik\u00e4", fmtSci(r.age) + pluralWord(r.age, " vuosi", " vuotta")],
          ["Ihmisvuodet, logaritminen kaava (tuloksesi)", r.log !== null ? fmtNum(r.log, 0) : "P\u00e4tee i\u00e4st\u00e4 1 yl\u00f6sp\u00e4in"],
          ["Ihmisvuodet, kokotaulukko \u2014 pieni koira", fmtNum(r.small, 0)],
          ["Ihmisvuodet, kokotaulukko \u2014 keskikokoinen koira", fmtNum(r.medium, 0)],
          ["Ihmisvuodet, kokotaulukko \u2014 suuri koira", fmtNum(r.large, 0)],
          ["Vanha 7 vuoden s\u00e4\u00e4nt\u00f6 (myytti)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Valitse p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4 yll\u00e4, niin sen y\u00f6n kuunvaihe ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Sit\u00e4 p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4\u00e4 ei voitu lukea. Valitse p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4 uudelleen." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Uusikuu", "Kasvava sirppi", "Ensimm\u00e4inen nelj\u00e4nnes", "Kasvava kupera kuu", "T\u00e4ysikuu", "V\u00e4henev\u00e4 kupera kuu", "Viimeinen nelj\u00e4nnes", "V\u00e4henev\u00e4 sirppi"];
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
          sentenceText: "P\u00e4iv\u00e4n\u00e4 " + fmtDateLong(r.date) + " kuu on " + r.name + ", " + fmtNum(r.age, 1) + " p\u00e4iv\u00e4\u00e4 29.53 p\u00e4iv\u00e4n jaksossaan ja " + fmtNum(r.illum, 0) + "% valaistu. Seuraava uusikuu on " + fmtDateLong(r.nextNew) + " ja seuraava t\u00e4ysikuu on " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Auringon valaisema: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Kuun ik\u00e4: " + fmtNum(r.age, 1) + " p\u00e4iv\u00e4\u00e4";
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4 " + fmtNum(r.illum, 0) + " prosenttia kuusta valaistuna");
        renderTable(ctx.breakBody, [
          ["Kuunvaihe (tuloksesi)", r.name],
          ["Valaistus", fmtNum(r.illum, 1) + "%"],
          ["Kuun ik\u00e4", fmtNum(r.age, 1) + " p\u00e4iv\u00e4\u00e4"],
          ["Seuraava uusikuu", fmtDateLong(r.nextNew)],
          ["Seuraava t\u00e4ysikuu", fmtDateLong(r.nextFull)],
          ["P\u00e4iv\u00e4m\u00e4\u00e4r\u00e4 tarkistettu", fmtDateLong(r.date)]
        ]);
      }
    };

