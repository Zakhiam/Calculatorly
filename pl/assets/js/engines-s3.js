ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Data początkowa jest po dacie końcowej." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " dzień roboczy" : " dni roboczych"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Z " + fmtDate(r.start) + " do " + fmtDate(r.end) + " jest " + r.total + " dni łącznie, " + r.weekend + " z nich dni weekendowych, zostaje " + r.business + " dni robocze."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Dni robocze: " + r.business;
ctx.legendB.textContent = "Dni weekendowe: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dni robocze z całkowitej liczby dni");
renderTable(ctx.breakBody, [
["Data początkowa", fmtDate(r.start)],
["Data końcowa", fmtDate(r.end)],
["Całkowita liczba dni (oba końce liczone)", "" + r.total],
["Dni weekendowe", "" + r.weekend],
["Dni robocze (Twój wynik)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Długości muszą być większe od zera." }],
["width", { min: 0, rangeMsg: "Długości muszą być większe od zera." }],
["depth", { min: 0, rangeMsg: "Długości muszą być większe od zera." }],
["waste", { min: 0, max: 100, rangeMsg: "Straty muszą wynosić od 0% do 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Długości muszą być większe od zera." };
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
sentenceText: "Płyta potrzebuje " + fmtNum(r.withWaste, 2) + " m³ betonu ze stratami włącznie, czyli " + r.bags + " worków po 25 kg i waży " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Objętość do zamówienia: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Objętość bez strat: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący objętość do zamówienia z 5 metrów sześciennych");
renderTable(ctx.breakBody, [
["Objętość bez strat", fmtNum(r.vol, 2) + " m³"],
["Objętość ze stratami (Twój wynik)", fmtNum(r.withWaste, 2) + " m³"],
["Potrzebne worki 25 kg", "" + r.bags],
["Waga betonu", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Ta data nie jest prawidłowa. Użyj wyboru daty." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Docelowa data jest w przeszłości." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dni, " + r.hours + " godzin, " + r.minutes + " minut, " + r.seconds + " sekund";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Do " + fmtDate(r.target) + " jest " + r.days + " dni, " + r.hours + " godzin, " + r.minutes + " minut i " + r.seconds + " sekund pozostało. Odśwież stronę, aby zaktualizować liczbę."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Pozostałe dni: " + r.days;
ctx.legendB.textContent = "Docelowa data: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący pozostałe dni z roku");
renderTable(ctx.breakBody, [
["Docelowa data", fmtDate(r.target)],
["Pozostałe dni", "" + r.days],
["Pozostałe tygodnie", fmtNum(r.days / 7, 2)],
["Pozostałe godziny łącznie", fmtNum(r.days * 24 + r.hours, 0)],
["Pozostały czas (Twój wynik)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Stopy muszą wynosić od 0% do 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Stopy muszą wynosić od 0% do 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Termin musi wynosić od 1 do 50 lat." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Oba kredyty kosztują tyle samo: $" + fmtNum(r.fixedTotal, 2) + " łącznie.";
if (r.fixedTotal < r.varTotal) return "Stała jest tańsza o $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Zmienna jest tańsza o $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Koszty stałe " + fmtMoney("USD", r.fixedTotal) + " łącznie, a zmienna kosztuje " + fmtMoney("USD", r.varTotal) + " łącznie przez " + r.months + " miesięcy, jeśli zmienna stopa nigdy się nie zmieni."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Stała suma: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Zmienna suma: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tańszą sumę z droższej sumy");
renderTable(ctx.breakBody, [
["Stała miesięczna rata", fmtMoney("USD", r.fixedPay)],
["Zmienna miesięczna rata", fmtMoney("USD", r.varPay)],
["Stały całkowity koszt", fmtMoney("USD", r.fixedTotal)],
["Zmienny całkowity koszt", fmtMoney("USD", r.varTotal)],
["Różnica (Twój wynik)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["costs", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["hours", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " za godzinę"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Aby pokryć " + fmtMoney("USD", r.total) + " przez " + fmtNum(r.hours, 2) + " rozliczanych godzin, pobieraj " + fmtMoney("USD", r.rate) + " za godzinę."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Docelowy dochód: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Koszty biznesowe: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący docelowy dochód z rocznej sumy do pokrycia");
renderTable(ctx.breakBody, [
["Docelowy roczny dochód", fmtMoney("USD", r.salary)],
["Roczne koszty biznesowe", fmtMoney("USD", r.costs)],
["Roczna suma do pokrycia", fmtMoney("USD", r.total)],
["Rozliczane godziny", fmtNum(r.hours, 2)],
["Stawka godzinowa (Twój wynik)", fmtMoney("USD", r.rate) + " za godzinę"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["rate", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Data płatności jest przed terminem, więc nie są należne odsetki za zwłokę." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktura przy " + fmtNum(r.rate, 2) + "% rocznie, płacone " + r.days + " dni opóźnienia, winien " + fmtMoney("USD", r.interest) + " odsetek."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dni opóźnienia: " + r.days;
ctx.legendB.textContent = "Odsetki: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dni opóźnienia z roku");
renderTable(ctx.breakBody, [
["Kwota faktury", fmtMoney("USD", r.amount)],
["Roczna stopa procentowa", fmtNum(r.rate, 2) + "%"],
["Dni opóźnienia", "" + r.days],
["Należne odsetki (Twój wynik)", fmtMoney("USD", r.interest)],
["Suma do zapłaty (faktura + odsetki)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["a_bonus", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["a_benefits", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["b_salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["b_bonus", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["b_benefits", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Obie oferty są równe: $" + fmtNum(r.aTotal, 2) + " każda.";
if (r.aTotal > r.bTotal) return "Oferta A jest lepsza o $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Oferta B jest lepsza o $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Oferta A jest warta $" + fmtNum(r.aTotal, 2) + " rocznie, a Oferta B jest warta $" + fmtNum(r.bTotal, 2) + " rocznie."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Suma Oferty A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Suma Oferty B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący lepszą ofertę z dwóch sum");
renderTable(ctx.breakBody, [
["Oferta A: pensja", fmtMoney("USD", r.a.a_salary)],
["Oferta A: premia + świadczenia", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Suma Oferty A (Twój wynik)", fmtMoney("USD", r.aTotal)],
["Oferta B: pensja", fmtMoney("USD", r.b.b_salary)],
["Oferta B: premia + świadczenia", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Suma Oferty B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["rate", { min: 0, max: 100, rangeMsg: "Stopy muszą wynosić od 0% do 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Termin musi wynosić od 1 do 50 lat." }],
["extra", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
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
sentenceText: "Płacenie " + fmtMoney("USD", r.extra) + " dodatkowo miesięcznie oszczędza " + fmtMoney("USD", r.saved) + " odsetek i kończy kredyt " + r.monthsSaved + " miesięcy wcześniej."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Zaoszczędzone odsetki: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Odsetki bez dodatkowych rat: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący zaoszczędzone odsetki z odsetek bez dodatkowych rat");
renderTable(ctx.breakBody, [
["Normalna miesięczna rata", fmtMoney("USD", r.basePay)],
["Miesiące bez dodatkowych rat", "" + r.baseMonths],
["Odsetki bez dodatkowych rat", fmtMoney("USD", r.baseInterest)],
["Miesiące z dodatkowymi ratami", "" + r.newMonths],
["Odsetki z dodatkowymi ratami", fmtMoney("USD", r.newInterest)],
["Zaoszczędzone odsetki (Twój wynik)", fmtMoney("USD", r.saved)],
["Zaoszczędzone miesiące", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["hours", { min: 0, max: 168, rangeMsg: "Godziny w tygodniu muszą wynosić od 0 do 168." }]]);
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
sent = "W Australii, " + fmtNum(r.otHours, 2) + " godzin nadgodzin płaci " + fmtMoney("USD", r.pay) + ": pierwszy " + fmtNum(first2, 2) + " godzin przy " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") i pozostałe " + fmtNum(rest, 2) + " godzin przy " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "W Australii, " + fmtNum(r.otHours, 2) + " godzin nadgodzin przy " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") płaci " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "W USA, " + fmtNum(r.otHours, 2) + " godzin nadgodzin przy " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") płaci " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Godziny nadgodzin: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Zwykłe godziny: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący godziny nadgodzin z przepracowanych godzin");
renderTable(ctx.breakBody, [
["Stawka godzinowa", fmtMoney("USD", r.rate)],
["Stawka nadgodzin", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Całkowite przepracowane godziny", fmtNum(r.hours, 2)],
["Zwykłe godziny", fmtNum(r.ordinary, 2)],
["Godziny nadgodzin", fmtNum(r.otHours, 2)],
["Wypłata za nadgodziny (Twój wynik)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["coats", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["coverage", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["waste", { min: 0, max: 100, rangeMsg: "Straty muszą wynosić od 0% do 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litra"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dla " + fmtNum(r.area, 2) + " m² przy " + fmtNum(r.coats, 2) + " warstw, których potrzebujesz " + fmtNum(r.litres, 2) + " litrów farby, czyli " + r.tins + " puszek 5-litrowych."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Potrzebna farba: " + fmtNum(r.litres, 2) + " litrów";
ctx.legendB.textContent = "Puszki 5-litrowe: " + r.tins;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący potrzebne litry z 20 litrów");
renderTable(ctx.breakBody, [
["Powierzchnia ściany", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Farba na jedną warstwę", fmtNum(r.perCoat, 2) + " litrów"],
["Potrzebna farba (Twój wynik)", fmtNum(r.litres, 2) + " litrów"],
["Potrzebne puszki 5-litrowe", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["weeks", { min: 0, max: 52, rangeMsg: "Tygodnie urlopu muszą wynosić od 0 do 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Stawka wynagrodzenia nie może być większa niż 100%." }]]);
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
sentenceText: "Tygodniowe wynagrodzenie " + fmtMoney("USD", r.weekly) + " dla " + fmtNum(r.weeks, 2) + " tygodni przy " + fmtNum(r.payRate, 2) + "% daje " + fmtMoney("USD", r.total) + " za urlop."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Wynagrodzenie za urlop: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Roczna pensja: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wynagrodzenie za urlop z rocznej pensji");
renderTable(ctx.breakBody, [
["Roczna pensja", fmtMoney("USD", r.salary)],
["Tygodniowe wynagrodzenie", fmtMoney("USD", r.weekly)],
["Tygodnie urlopu", fmtNum(r.weeks, 2)],
["Stawka wynagrodzenia", fmtNum(r.payRate, 2) + "%"],
["Całkowite wynagrodzenie za urlop (Twój wynik)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "To hasło ma ponad 128 znaków, których nie można tutaj sprawdzić." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Bardzo słabe" : (entropy < 36 ? "Słabe" : (entropy < 60 ? "Przeciętne" : (entropy < 80 ? "Silne" : "Bardzo silne")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " " + (r.bits === 1 ? "bit" : ((r.bits % 10 >= 2 && r.bits % 10 <= 4 && (r.bits % 100 < 12 || r.bits % 100 > 14)) ? "bity" : "bitów")) + ")"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "To hasło jest " + r.band + " z " + r.bits + " bitów entropii. Zostało sprawdzone tylko w Twojej przeglądarce i nigdy nie zostało nigdzie wysłane."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Siła: " + r.band + " (" + r.bits + " bitów)";
ctx.legendB.textContent = "Długość: " + r.length + " znaków";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący entropię ze 128 bitów");
renderTable(ctx.breakBody, [
["Długość hasła", "" + r.length + " znaków"],
["Małe litery (a-z)", r.hasLower ? "Tak (+26)" : "No"],
["Wielkie litery (A-Z)", r.hasUpper ? "Tak (+26)" : "No"],
["Cyfry (0-9)", r.hasDigit ? "Tak (+10)" : "No"],
["Symbols", r.hasSymbol ? "Tak (+33)" : "No"],
["Rozmiar zestawu znaków", "" + r.pool],
["Entropia (Twój wynik)", r.bits + " bity"],
["Szacowany czas złamania", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Pierwszy dzień ostatniej miesiączki nie może być w przyszłości." };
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
sentenceText: "Szacowany termin porodu to " + fmtDate(r.due) + ", 280 dni po pierwszym dniu ostatniej miesiączki. To tylko szacunek, a nie porada medyczna."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Termin porodu: " + fmtDate(r.due);
ctx.legendB.textContent = "Pierwszy dzień ostatniej miesiączki: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący minione tygodnie z 40 tygodni");
renderTable(ctx.breakBody, [
["Pierwszy dzień ostatniej miesiączki", fmtDate(r.lmp)],
["Badanie w 12 tygodniu (około)", fmtDate(r.scan12)],
["Badanie w 20 tygodniu (około)", fmtDate(r.scan20)],
["Pierwszy trymestr kończy się (13 tygodni, 6 dni)", fmtDate(r.t1end)],
["Drugi trymestr kończy się (27 tygodni, 6 dni)", fmtDate(r.t2end)],
["Pełny termin (37 tygodni)", fmtDate(r.fullTerm)],
["Szacowany termin porodu (Twój wynik)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["worked", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["year_days", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Przepracowane dni nie mogą być większe niż dni pracujące w roku." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dni"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Z " + fmtNum(r.worked, 2) + " z " + fmtNum(r.yearDays, 2) + " dni pracujących wykonanych, zarobiłeś " + fmtNum(r.earned, 2) + " dni z Twojego " + fmtNum(r.allowance, 2) + "-dniowy limit."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Zarobione dni: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dni pozostałe do zarobienia: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący zarobione dni z rocznego limitu");
renderTable(ctx.breakBody, [
["Roczny limit", fmtNum(r.allowance, 2) + " dni"],
["Przepracowane dni pracujące", fmtNum(r.worked, 2)],
["Dni pracujące w roku", fmtNum(r.yearDays, 2)],
["Zarobione dni (Twój wynik)", fmtNum(r.earned, 2) + " dni"],
["Dni pozostałe do zarobienia", fmtNum(r.allowance - r.earned, 2) + " dni"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Wiek musi wynosić od 16 do 100." }],
["years", { min: 0, max: 60, rangeMsg: "Lata pracy muszą wynosić od 0 do 60." }],
["weekly_pay", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Ustawowa odprawa wymaga co najmniej 2 pełnych lat pracy." };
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
sentenceText: fmtNum(r.weeks, 2) + " tygodni wypłaty przy " + fmtMoney("GBP", r.capped) + " tygodniowo daje ustawową odprawę w wysokości " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Tygodnie wypłaty: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Najwięcej, ile ktokolwiek może dostać: 30 tygodni";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tygodnie wypłaty z 30-tygodniowego maksimum");
renderTable(ctx.breakBody, [
["Lata poniżej 22 (0.5 tygodnia każdy)", "" + r.under22],
["Lata w wieku 22 do 40 (1 tydzień każdy)", "" + r.mid],
["Lata w wieku 41 lub więcej (1.5 tygodnia każdy)", "" + r.over41],
["Całkowita liczba tygodni wypłaty", fmtNum(r.weeks, 2)],
["Wykorzystane tygodniowe wynagrodzenie (ograniczone do £751.00)", fmtMoney("GBP", r.capped)],
["Ustawowa odprawa (Twój wynik)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australia", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dnia " + fmtNum(r.salary, 2) + " w każdej walucie, Wielka Brytania zostawia £" + fmtNum(r.uk, 2) + ", USA zostawia $" + fmtNum(r.us, 2) + ", Australia zostawia A$" + fmtNum(r.au, 2) + " a Kanada zostawia C$" + fmtNum(r.ca, 2) + ". To tylko szacunek, a nie profesjonalna porada."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Najlepsza płaca na rękę: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Pensja brutto: " + fmtNum(r.salary, 2) + " w każdej walucie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący najlepszą płacę na rękę z pensji brutto");
renderTable(ctx.breakBody, [
["Płaca na rękę w Wielkiej Brytanii", "£" + fmtNum(r.uk, 2)],
["Płaca na rękę w USA", "$" + fmtNum(r.us, 2)],
["Płaca na rękę w Australii", "A$" + fmtNum(r.au, 2)],
["Płaca na rękę w Kanadzie", "C$" + fmtNum(r.ca, 2)],
["Najwyższa płaca na rękę (Twój wynik)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["sacrifice", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Poświęcona kwota nie może być większa niż pensja." };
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
sentenceText: "Poświęcanie " + fmtMoney("AUD", r.sacrifice) + " oszczędza " + fmtMoney("AUD", r.saved) + " podatku; płaca na rękę spada do " + fmtMoney("AUD", r.takeAfter) + " i " + fmtMoney("AUD", r.superIn) + " trafia do super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Zaoszczędzony podatek: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Poświęcone: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący zaoszczędzony podatek z poświęconej kwoty");
renderTable(ctx.breakBody, [
["Podatek od pełnej pensji", fmtMoney("AUD", r.taxBefore)],
["Podatek po poświęceniu", fmtMoney("AUD", r.taxAfter)],
["Zaoszczędzony podatek (Twój wynik)", fmtMoney("AUD", r.saved)],
["Płaca na rękę przed", fmtMoney("AUD", r.takeBefore)],
["Płaca na rękę po", fmtMoney("AUD", r.takeAfter)],
["Kwota do super (po 15% podatku funduszu)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["sacrifice", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Poświęcona kwota nie może być większa niż pensja." };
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
sentenceText: "Poświęcanie " + fmtMoney("GBP", r.sacrifice) + " oszczędza " + fmtMoney("GBP", r.saved) + " podatku i ubezpieczenia społecznego; płaca na rękę spada do " + fmtMoney("GBP", r.takeAfter) + " i " + fmtMoney("GBP", r.sacrifice) + " trafia do Twojej emerytury."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Zaoszczędzony podatek i ubezpieczenie społeczne: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Poświęcone: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący oszczędność z poświęconej kwoty");
renderTable(ctx.breakBody, [
["Podatek dochodowy przed", fmtMoney("GBP", r.taxBefore)],
["Ubezpieczenie społeczne przed", fmtMoney("GBP", r.niBefore)],
["Podatek dochodowy po", fmtMoney("GBP", r.taxAfter)],
["Ubezpieczenie społeczne po", fmtMoney("GBP", r.niAfter)],
["Całkowita oszczędność (Twój wynik)", fmtMoney("GBP", r.saved)],
["Płaca na rękę po", fmtMoney("GBP", r.takeAfter)],
["Kwota na emeryturę", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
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
sentenceText: "Na " + fmtMoney("USD", r.price) + " zakup w " + r.name + " podstawowy podatek od sprzedaży to " + fmtMoney("USD", r.tax) + ", więc suma to " + fmtMoney("USD", r.price + r.tax) + ". Podatek hrabstwa i miasta może dodać więcej."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Podstawowy podatek od sprzedaży: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Cena przed opodatkowaniem: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podstawowy podatek od sprzedaży z sumy do zapłaty");
renderTable(ctx.breakBody, [
["Cena przed opodatkowaniem", fmtMoney("USD", r.price)],
["Stawka podstawowa w " + r.name, fmtNum(r.rate, 3) + "%"],
["Podstawowy podatek od sprzedaży (Twój wynik)", fmtMoney("USD", r.tax)],
["Suma do zapłaty", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Stopy muszą wynosić od 0% do 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Stopy muszą wynosić od 0% do 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Miesiące muszą wynosić od 1 do 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Oba wybory są równe: $" + fmtNum(r.loanSaved, 2) + " zyskał tak czy inaczej.";
if (r.loanSaved > r.savInt) return "Spłata kredytu wygrywa o $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Oszczędzanie wygrywa o $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Powyżej " + r.months + " miesięcy, spłata kredytu oszczędza " + fmtMoney("USD", r.loanSaved) + " odsetek, a oszczędzanie zarabia " + fmtMoney("USD", r.savInt) + " odsetek."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Zaoszczędzone odsetki od kredytu: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Zarobione odsetki od oszczędności: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący zwycięski wybór z dwóch zysków");
renderTable(ctx.breakBody, [
["Miesięczna kwota", fmtMoney("USD", r.amount)],
["Porównane miesiące", "" + r.months],
["Zaoszczędzone odsetki od kredytu", fmtMoney("USD", r.loanSaved)],
["Zarobione odsetki od oszczędności", fmtMoney("USD", r.savInt)],
["Zwycięzca (Twój wynik)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Godziny nie mogą być ujemne." }],
["day_rate", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["night_hours", { min: 0, rangeMsg: "Godziny nie mogą być ujemne." }],
["night_rate", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["weekend_hours", { min: 0, rangeMsg: "Godziny nie mogą być ujemne." }],
["weekend_rate", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }]]);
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
sentenceText: "Wypłata dzienna " + fmtMoney("USD", r.day) + " + wypłata nocna " + fmtMoney("USD", r.night) + " + wypłata weekendowa " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " za zmianę."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Wypłata dzienna: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Wypłata nocna + weekendowa: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wypłatę dzienną z całkowitej wypłaty za zmianę");
renderTable(ctx.breakBody, [
["Wypłata dzienna (" + fmtNum(r.v.day_hours, 2) + " godzin)", fmtMoney("USD", r.day)],
["Wypłata nocna (" + fmtNum(r.v.night_hours, 2) + " godzin)", fmtMoney("USD", r.night)],
["Wypłata weekendowa (" + fmtNum(r.v.weekend_hours, 2) + " godzin)", fmtMoney("USD", r.weekend)],
["Całkowite wynagrodzenie (Twój wynik)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Ta godzina pobudki nie jest prawidłowa. Użyj godzin i minut." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minuty potrzebne na zaśnięcie muszą wynosić od 0 do 120." }]]);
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
sentenceText: "Aby obudzić się o " + r.wake + " po 5 cyklach snu po 90 minut, idź spać o " + r.bed[5] + ". Dla 6 cykli idź spać o " + r.bed[6] + ", a dla 4 cykli o " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Najlepsza pora snu (5 cykli, 7.5 godziny): " + r.bed[5];
ctx.legendB.textContent = "6 cykli (9 godzin): " + r.bed[6] + " | 4 cykle (6 godzin): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Pasek pokazujący 7.5 godziny snu z 9 godzin");
renderTable(ctx.breakBody, [
["Godzina pobudki", r.wake],
["Minuty potrzebne na zaśnięcie", "" + Math.round(r.fall)],
["Pora snu dla 6 cykli (9 godzin)", r.bed[6]],
["Pora snu dla 5 cykli (7.5 godziny, Twój wynik)", r.bed[5]],
["Pora snu dla 4 cykli (6 godzin)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Kroki muszą wynosić od 0 do 100,000 dziennie." }],
["weight", { min: 20, max: 300, rangeMsg: "Waga musi wynosić od 20 do 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + (r.kcal === 1 ? " kaloria" : ((r.kcal % 10 >= 2 && r.kcal % 10 <= 4 && (r.kcal % 100 < 12 || r.kcal % 100 > 14)) ? " kalorie" : " kalorii")); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " kroków przy " + fmtNum(r.weight, 2) + " kg spala około " + r.kcal + " kalorii. To tylko ogólna wskazówka, a nie porada medyczna."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Spalone kalorie: " + r.kcal;
ctx.legendB.textContent = "Kroki: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kroki z 10,000 kroków");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Masa ciała", fmtNum(r.weight, 2) + " kg"],
["Kalorie za 5,000 kroków", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalorie za 10,000 kroków", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalorie za 15,000 kroków", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Spalone kalorie (Twój wynik)", r.kcal + (r.kcal === 1 ? " kaloria" : ((r.kcal % 10 >= 2 && r.kcal % 10 <= 4 && (r.kcal % 100 < 12 || r.kcal % 100 > 14)) ? " kalorie" : " kalorii"))]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "To nie jest prawidłowy adres IPv4. Użyj czterech liczb od 0 do 255, oddzielonych kropkami." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "To nie jest prawidłowy adres IPv4. Użyj czterech liczb od 0 do 255, oddzielonych kropkami." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "To nie jest prawidłowy adres IPv4. Użyj czterech liczb od 0 do 255, oddzielonych kropkami." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Długość prefiksu musi wynosić od 0 do 32." }]]);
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
sentenceText: "Sieć " + ipText(r.network) + ", rozgłoszeniowy " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " użytecznych hostów."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Sieć: " + ipText(r.network);
ctx.legendB.textContent = "Rozgłoszeniowy: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący długość prefiksu z 32 bitów");
renderTable(ctx.breakBody, [
["Podany adres", r.ip],
["Maska podsieci", ipText(r.mask)],
["Adres sieciowy (Twój wynik)", ipText(r.network) + "/" + r.prefix],
["Adres rozgłoszeniowy", ipText(r.broadcast)],
["Pierwszy użyteczny host", ipText(r.first)],
["Ostatni użyteczny host", ipText(r.last)],
["Użyteczne hosty", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Kwoty nie mogą być ujemne." }],
["tile_length", { min: 0, rangeMsg: "Długości muszą być większe od zera." }],
["tile_width", { min: 0, rangeMsg: "Długości muszą być większe od zera." }],
["waste", { min: 0, max: 100, rangeMsg: "Straty muszą wynosić od 0% do 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " płytek"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dla " + fmtNum(r.area, 2) + " m² potrzebujesz " + r.tiles + " płytek, czyli " + r.boxes + " pudełek po 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Potrzebne płytki: " + r.tiles;
ctx.legendB.textContent = "Pudełka po 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący potrzebne płytki z 500 płytek");
renderTable(ctx.breakBody, [
["Powierzchnia podłogi", fmtNum(r.area, 2) + " m²"],
["Powierzchnia jednej płytki", fmtNum(r.tileArea, 4) + " m²"],
["Płytki bez strat", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Potrzebne płytki (Twój wynik)", "" + r.tiles],
["Potrzebne pudełka po 10", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Waga musi wynosić od 20 do 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktywność musi wynosić od 0 do 5 godzin dziennie." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + (r.litres % 1 !== 0 ? " litra" : (r.litres === 1 ? " litr" : ((r.litres % 10 >= 2 && r.litres % 10 <= 4 && (r.litres % 100 < 12 || r.litres % 100 > 14)) ? " litry" : " litrów"))); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "O " + fmtNum(r.weight, 2) + " kg przy " + fmtNum(r.activity, 2) + " aktywne godziny, celuj w " + fmtNum(r.litres, 1) + " litrów wody dziennie. To tylko ogólna wskazówka, a nie porada medyczna."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Dzienne spożycie: " + fmtNum(r.litres, 1) + " litrów";
ctx.legendB.textContent = "Wskazówka: około 4 litrów dziennie maksymalnie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dzienne spożycie z 4 litrów");
renderTable(ctx.breakBody, [
["Kwota podstawowa (35 ml na kg)", fmtNum(r.base, 2) + " litrów"],
["Dodatkowo za aktywność (400 ml na godzinę)", fmtNum(r.extra, 2) + " litrów"],
["Dzienne spożycie wody (Twój wynik)", fmtNum(r.litres, 1) + " litrów"],
["W mililitrach", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Święta nie mogą być ujemne." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Data początkowa jest po dacie końcowej." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Świąt nie może być więcej niż dni roboczych w zakresie." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " dzień roboczy" : " dni roboczych"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Z " + fmtDate(r.start) + " do " + fmtDate(r.end) + " jest " + r.business + " " + pluralWord(r.business, "dzień roboczy", "dni robocze") + ", i z " + r.holidays + " " + pluralWord(r.holidays, "święto publiczne", "święta publiczne") + " odjęte, zostaje " + r.working + " " + pluralWord(r.working, "dzień roboczy", "dni robocze") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Dni pracujące: " + r.working;
ctx.legendB.textContent = "Dni robocze przed świętami: " + r.business;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dni pracujące z dni roboczych");
renderTable(ctx.breakBody, [
["Data początkowa", fmtDate(r.start)],
["Data końcowa", fmtDate(r.end)],
["Całkowita liczba dni (oba końce liczone)", "" + r.total],
["Dni weekendowe", "" + r.weekend],
["Dni robocze", "" + r.business],
["Święta publiczne", "" + r.holidays],
["Dni pracujące (Twój wynik)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Wiek psa (lata)", min: 0, allowZero: false, max: 30 }
        ], "Wpisz wiek psa w latach, a odpowiednik w latach ludzkich pojawi się tutaj — bez przycisku do naciśnięcia.");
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
          ? "Według wzoru logarytmicznego pies w wieku " + fmtSci(r.age) + " lat ma około " + fmtNum(r.log, 0) + " lat w przeliczeniu na lata ludzkie. Tabela rozmiarów daje " + fmtNum(r.table, 0) + " dla " + (r.size === "small" ? "małego" : r.size === "large" ? "dużego" : "średniego") + " psa. Stara zasada „mnóż przez 7” dałaby " + fmtNum(r.myth, 0) + " — to mit, ponieważ psy błyskawicznie przechodzą przez pierwsze dwa lata życia, a potem starzeją się znacznie wolniej."
          : "Szczeniak w wieku " + fmtSci(r.age) + " lat ma około " + fmtNum(r.table, 0) + " lat ludzkich według tabeli rozmiarów (pierwszy rok życia psa to mniej więcej 15 lat ludzkich). Wzór logarytmiczny obowiązuje dopiero od 1. roku życia. Stara zasada „mnóż przez 7” dałaby " + fmtNum(r.myth, 0) + " — to mit, ponieważ psy na początku dojrzewają znacznie szybciej.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " lat ludzkich",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Lata ludzkie: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Lata psie: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + fmtNum(r.value, 0) + " lat ludzkich w skali do 100");
        var rows = [
          ["Wiek psa", fmtSci(r.age) + (r.age === 1 ? " rok" : " lat")],
          ["Lata ludzkie, wzór logarytmiczny (Twój wynik)", r.log !== null ? fmtNum(r.log, 0) : "Obowiązuje od 1. roku życia"],
          ["Lata ludzkie, tabela rozmiarów — mały pies", fmtNum(r.small, 0)],
          ["Lata ludzkie, tabela rozmiarów — średni pies", fmtNum(r.medium, 0)],
          ["Lata ludzkie, tabela rozmiarów — duży pies", fmtNum(r.large, 0)],
          ["Stara zasada 7 lat (mit)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    
    var PL_MONTHS_MOON = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
    function fmtDatePlMoon(d) { return d.getUTCDate() + " " + PL_MONTHS_MOON[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Wybierz datę powyżej, a faza Księżyca na tę noc pojawi się tutaj — bez przycisku do naciśnięcia." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Tej daty nie udało się odczytać. Wybierz datę jeszcze raz." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nów", "Przybywający sierp", "Pierwsza kwadra", "Przybywający garb", "Pełnia", "Ubywający garb", "Ostatnia kwadra", "Ubywający sierp"];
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
          sentenceText: "Dnia " + fmtDatePlMoon(r.date) + " Księżyc jest w fazie: " + r.name + ", " + fmtNum(r.age, 1) + " dnia swojego 29,53-dniowego cyklu i jest oświetlony w " + fmtNum(r.illum, 0) + "%. Następny nów wypada " + fmtDatePlMoon(r.nextNew) + ", a następna pełnia " + fmtDatePlMoon(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Oświetlenie przez Słońce: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Wiek Księżyca: " + fmtNum(r.age, 1) + " dni";
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + fmtNum(r.illum, 0) + " procent oświetlenia Księżyca");
        renderTable(ctx.breakBody, [
          ["Faza Księżyca (Twój wynik)", r.name],
          ["Oświetlenie", fmtNum(r.illum, 1) + "%"],
          ["Wiek Księżyca", fmtNum(r.age, 1) + " dni"],
          ["Następny nów", fmtDatePlMoon(r.nextNew)],
          ["Następna pełnia", fmtDatePlMoon(r.nextFull)],
          ["Sprawdzona data", fmtDatePlMoon(r.date)]
        ]);
      }
    };


