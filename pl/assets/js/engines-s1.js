ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Jedna z dat nie jest prawdziwą datą kalendarzową. Wybierz obie daty z pól kalendarza." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Data urodzenia musi być w 1900 roku lub później. Wybierz późniejszą datę." };
if (asof < dob) return { state: "invalid", message: "Data urodzenia jest po dacie, do której mierzysz. Wybierz datę urodzenia w tym dniu lub wcześniej." };
var y = asof.getUTCFullYear() - dob.getUTCFullYear();
var m = asof.getUTCMonth() - dob.getUTCMonth();
var d = asof.getUTCDate() - dob.getUTCDate();
if (d < 0) {
m--;
var prev = new Date(Date.UTC(asof.getUTCFullYear(), asof.getUTCMonth(), 0));
d += prev.getUTCDate();
}
if (m < 0) { y--; m += 12; }
var totalDays = Math.round((asof - dob) / 86400000);
return { state: "ok", value: y, years: y, months: m, days: d, totalDays: totalDays, totalMonths: y * 12 + m, totalWeeks: Math.floor(totalDays / 7) };
},
format: function (r) {
return r.years + (r.years === 1 ? " rok, " : " lat, ") + r.months + (r.months === 1 ? " miesiąc, " : ((r.months % 10 >= 2 && r.months % 10 <= 4 && (r.months % 100 < 12 || r.months % 100 > 14)) ? " miesiące, " : " miesięcy, ")) + r.days + (r.days === 1 ? " dzień" : " dni");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " rok, " : " lat, ") + r.months + (r.months === 1 ? " miesiąc, " : ((r.months % 10 >= 2 && r.months % 10 <= 4 && (r.months % 100 < 12 || r.months % 100 > 14)) ? " miesiące, " : " miesięcy, ")) + r.days + (r.days === 1 ? " dzień" : " dni");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Twój wiek to " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dni łącznie."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Wiek: " + text;
ctx.legendB.textContent = "Całkowita liczba przeżytych dni: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wiek w latach " + r.years + " w skali do 100");
renderTable(ctx.breakBody, [
["Wiek (Twój wynik)", text],
["Całkowita liczba miesięcy", fmtNum(r.totalMonths, 0)],
["Całkowita liczba tygodni", fmtNum(r.totalWeeks, 0)],
["Całkowita liczba dni", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Cena samochodu", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Termin w latach", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Depozyt nie może być większy niż cena samochodu. Obniż depozyt lub podnieś cenę." };
}
var borrowed = price - deposit;
var pay = monthlyPayment(borrowed, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, price: price, deposit: deposit, borrowed: borrowed, rate: rate, years: years, total: total, interest: total - borrowed };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Twoja miesięczna rata to " + fmtNum(r.value, 2) + " za pożyczenie " + fmtNum(r.borrowed, 2) +
" (samochód w cenie " + fmtNum(r.price, 2) + " minus depozyt w wysokości " + fmtNum(r.deposit, 2) + ") przez " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + " przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Całkowite odsetki: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Pożyczona kwota: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący całkowite odsetki " + fmtNum(r.interest, 2) + " z całkowitej zapłaty " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Cena samochodu", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Pożyczona kwota", fmtNum(r.borrowed, 2)],
["Miesięczna rata (Twój wynik)", fmtNum(r.value, 2)],
["Całkowite odsetki", fmtNum(r.interest, 2)],
["Całkowita zapłata przez " + fmtNum(r.years, 0) + " lat", fmtNum(r.total, 2)]
]);
}
};
ENGINES["bmi"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Weight", min: 0 }, { id: "height", label: "Height", min: 0 }],
"Type your weight and height and your BMI appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height;
var units = v.units || "metric";
if (units === "metric") {
if (h < 50 || h > 250) return { state: "invalid", message: "Wzrost w centymetrach musi wynosić od 50 do 250. Wpisz wzrost w tym zakresie." };
if (w < 10 || w > 400) return { state: "invalid", message: "Waga w kilogramach musi wynosić od 10 do 400. Wpisz wagę w tym zakresie." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Wzrost w calach musi wynosić od 20 do 100. Wpisz wzrost w tym zakresie." };
if (w < 22 || w > 880) return { state: "invalid", message: "Waga w funtach musi wynosić od 22 do 880. Wpisz wagę w tym zakresie." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "zdrowa waga" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "Twoje BMI to " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Twoje BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Zdrowa waga dla Twojego wzrostu: " + fmtNum(r.low, 1) + " do " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący Twoje BMI " + fmtNum(r.value, 1) + " w skali do 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " w")],
["BMI (Twój wynik)", fmtNum(r.value, 1)],
["Category", r.cat],
["Zdrowy zakres wagi dla Twojego wzrostu", fmtNum(r.low, 1) + " do " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Waga w kilogramach", min: 30, max: 300 }, { id: "height", label: "Wzrost w centymetrach", min: 100, max: 250 }, { id: "age", label: "Wiek w latach", min: 10, max: 100 }],
"Type your weight, height, age and sex and your resting burn appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
return { state: "ok", value: Math.round(bmr), weight: w, height: h, age: age, sex: sex, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "Twoja podstawowa przemiana materii (BMR) to około " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalorii dziennie";
ctx.legendB.textContent = "Dzienne zapotrzebowanie przy lekkiej aktywności: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalorie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący BMR " + fmtNum(r.value, 0) + " w skali do 3,000");
renderTable(ctx.breakBody, [
["BMR w spoczynku (Twój wynik)", fmtNum(r.value, 0) + " kalorii dziennie"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalorii dziennie"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalorii dziennie"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalorii dziennie"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Waga w kilogramach", min: 30, max: 300 }, { id: "height", label: "Wzrost w centymetrach", min: 100, max: 250 }, { id: "age", label: "Wiek w latach", min: 10, max: 100 }],
"Type your weight, height, age and activity level and your daily calories appear here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var act = Number(v.activity) || 1.55;
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
var tdee = Math.round(bmr * act);
return { state: "ok", value: tdee, weight: w, height: h, age: age, sex: sex, act: act, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "Twoje dzienne zapotrzebowanie na kalorie (TDEE) to około " + fmtNum(r.value, 0) + " kalorii dziennie. To Twoje spoczynkowe spalanie " +
fmtNum(r.bmr, 0) + " kalorii razy współczynnik aktywności " + r.act + ". To tylko wskazówka, a nie plan diety."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Dzienne kalorie (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Spalanie spoczynkowe (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dzienne kalorie " + fmtNum(r.value, 0) + " w skali do 4,000");
renderTable(ctx.breakBody, [
["Spalanie spoczynkowe (BMR)", fmtNum(r.bmr, 0) + " kalorii dziennie"],
["Współczynnik aktywności", String(r.act)],
["Dzienne kalorie, TDEE (Twój wynik)", fmtNum(r.value, 0) + " kalorii dziennie"],
["Aby stracić około pół kilograma tygodniowo", fmtNum(r.value - 500, 0) + " kalorii dziennie"],
["Aby powoli przytyć", fmtNum(r.value + 500, 0) + " kalorii dziennie"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0 }, { id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the future value appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var n = Number(v.times) || 12;
var fv = p * Math.pow(1 + rate / 100 / n, n * years);
var eff = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: fv, principal: p, rate: rate, years: years, n: n, interest: fv - p, eff: eff };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: fmtNum(r.principal, 2) + " rośnie do " + fmtNum(r.value, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") +
" przy " + fmtNum(r.rate, 2) + "% rocznie, kapitalizowane " + (r.n === 1 ? "raz w roku" : r.n + " razy w roku") + ", w Twojej własnej walucie."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Zarobione odsetki: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Kwota początkowa: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący zarobione odsetki " + fmtNum(r.interest, 2) + " z przyszłej wartości " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Kwota początkowa", fmtNum(r.principal, 2)],
["Zarobione odsetki", fmtNum(r.interest, 2)],
["Wartość przyszła (Twój wynik)", fmtNum(r.value, 2)],
["Efektywna roczna stopa", fmtPct(r.eff)]
]);
}
};
ENGINES["date"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), secondRaw = (v.second || "").trim();
if (startRaw === "" || secondRaw === "") {
return { state: "empty", message: "Pick the two dates and type the number of days, and the answer appears here \u2014 no button to press." };
}
var start = parseDate(startRaw), second = parseDate(secondRaw);
if (!start || !second) return { state: "invalid", message: "Jedna z dat nie jest prawdziwą datą kalendarzową. Wybierz obie daty z pól kalendarza." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Obie daty muszą być między 1900 a 2100 rokiem. Wybierz daty w tym zakresie." };
}
var g = readNums(v, [{ id: "days", label: "Liczba dni", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dzień" : " dni"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dzień" : " dni");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dni przed " : fmtNum(r.days, 0) + " dni po ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Jest " + betweenText + " między " + fmtDateLong(r.start) + " i " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " do " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dni między datami: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + betweenText + " w skali do jednego roku");
renderTable(ctx.breakBody, [
["Dni między dwiema datami (Twój wynik)", betweenText],
[fmtNum(r.days, 0) + " dni po " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dni przed " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
]);
}
};
ENGINES["discount"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "pct", label: "Discount", min: 0, max: 100 }],
"Type the price and the discount percent and the sale price appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, pct = g.values.pct;
var saved = price * pct / 100;
return { state: "ok", value: price - saved, price: price, pct: pct, saved: saved };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Cena sprzedaży to " + fmtNum(r.value, 2) + " po zaoszczędzeniu " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% z ceny " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Cena promocyjna: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Oszczędzasz: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący cenę promocyjną " + fmtNum(r.value, 2) + " z pełnej ceny " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Pełna cena", fmtNum(r.price, 2)],
["Rabat (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Oszczędzasz", fmtNum(r.saved, 2)],
["Cena promocyjna (Twój wynik)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Pierwsza górna liczba", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Pierwsza dolna liczba", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Druga górna liczba", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Druga dolna liczba", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Ułamek nie może mieć zera na dole. Zmień każdą zerową dolną liczbę na inną liczbę." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Ułamki potrzebują liczb całkowitych na górze i na dole. Wpisz liczby całkowite, na przykład 1 przez 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Nie można dzielić przez ułamek wart zero. Zmień drugi ułamek na taki, który nie jest zerowy." };
num = n1 * d2; den = d1 * n2;
}
if (den < 0) { num = -num; den = -den; }
var a = Math.abs(num), b = Math.abs(den);
while (b !== 0) { var t = a % b; a = b; b = t; }
var gcd = a || 1;
num = num / gcd; den = den / gcd;
var dec = num / den;
return { state: "ok", value: dec, num: num, den: den, n1: n1, d1: d1, n2: n2, d2: d2, op: op };
},
format: function (r) { return (r.den === 1) ? String(r.num) : r.num + "/" + r.den; },
render: function (ctx, r) {
var opSym = { add: "+", subtract: "\u2212", multiply: "\u00d7", divide: "\u00f7" }[r.op] || "+";
var frac = (r.den === 1) ? String(r.num) : r.num + "/" + r.den;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: frac,
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (około " + fmtNum(r.value, 2) + " jako liczba dziesiętna)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Odpowiedź: " + frac;
ctx.legendB.textContent = "Jako liczba dziesiętna: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący odpowiedź " + frac + " jako udział z 1");
renderTable(ctx.breakBody, [
["Pierwszy ułamek", r.n1 + "/" + r.d1],
["Drugi ułamek", r.n2 + "/" + r.d2],
["Odpowiedź jako ułamek (Twój wynik)", frac],
["Odpowiedź jako liczba dziesiętna", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
return { state: "ok", value: tax, salary: salary, taxable: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "Twój podatek dochodowy to " + fmtMoney("AUD", r.value) + " rocznie od pensji " + fmtMoney("AUD", r.salary) +
", obliczone bez żadnych odliczeń ani ulg. Opłata Medicare nie jest wliczona."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Próg wolny od podatku: A$18,200";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("AUD", r.value) + " z pensji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("AUD", r.salary)],
["Próg wolny od podatku", "A$18,200"],
["Podatek dochodowy (Twój wynik)", fmtMoney("AUD", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("AUD", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var gross = cents(marginalTax(salary, CA_BRACKETS));
var bpa = cents(caBpa(salary));
var credit = cents(bpa * 0.14);
var tax = caFederalTax(salary);
return { state: "ok", value: tax, salary: salary, gross: gross, bpa: bpa, credit: credit, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "Twój federalny podatek dochodowy to " + fmtMoney("CAD", r.value) + " rocznie od pensji " + fmtMoney("CAD", r.salary) +
", po uldze podstawowej kwoty osobistej " + fmtMoney("CAD", r.credit) + ". Podatek prowincjonalny nie jest wliczony."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federalny podatek dochodowy: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Podstawowa kwota osobista: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący federalny podatek dochodowy " + fmtMoney("CAD", r.value) + " z pensji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("CAD", r.salary)],
["Podatek od przedziałów, przed ulgami", fmtMoney("CAD", r.gross)],
["Podstawowa kwota osobista", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federalny podatek dochodowy (Twój wynik)", fmtMoney("CAD", r.value)],
["Podatek federalny miesięcznie", fmtMoney("CAD", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }, { id: "code", label: "Numer kodu podatkowego", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var pa = code * 10;
if (salary > 100000) pa = Math.max(0, pa - (salary - 100000) / 2);
var taxable = Math.max(0, salary - pa);
var tax = ukTax(salary, code);
return { state: "ok", value: tax, salary: salary, code: code, pa: cents(pa), taxable: cents(taxable), monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "Twój podatek dochodowy to " + fmtMoney("GBP", r.value) + " rocznie od pensji " + fmtMoney("GBP", r.salary) +
", po kwocie wolnej od podatku " + fmtMoney("GBP", r.pa) + " na kodzie podatkowym " + fmtNum(r.code, 0) + "L. Ubezpieczenie społeczne nie jest wliczone."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Dochód podlegający opodatkowaniu: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("GBP", r.value) + " z pensji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("GBP", r.salary)],
["Kwota wolna od podatku", "\u2212" + fmtMoney("GBP", r.pa)],
["Dochód podlegający opodatkowaniu", fmtMoney("GBP", r.taxable)],
["Podatek dochodowy (Twój wynik)", fmtMoney("GBP", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("GBP", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and pick a filing status and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var ded = US_STD_DED[status] || US_STD_DED.single;
var taxable = Math.max(0, salary - ded);
var tax = usFederalTax(salary, status);
return { state: "ok", value: tax, salary: salary, status: status, ded: ded, taxable: taxable, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Twój federalny podatek dochodowy to " + fmtMoney("USD", r.value) + " rocznie od pensji " + fmtMoney("USD", r.salary) +
", po " + fmtMoney("USD", r.ded) + " standardowego odliczenia. Podatek stanowy i FICA nie są wliczone."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federalny podatek dochodowy: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Dochód podlegający opodatkowaniu: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący federalny podatek dochodowy " + fmtMoney("USD", r.value) + " z pensji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("USD", r.salary)],
["Odliczenie standardowe", "\u2212" + fmtMoney("USD", r.ded)],
["Dochód podlegający opodatkowaniu", fmtMoney("USD", r.taxable)],
["Federalny podatek dochodowy (Twój wynik)", fmtMoney("USD", r.value)],
["Podatek federalny miesięcznie", fmtMoney("USD", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominalna roczna stopa", min: 0, max: 100 }],
"Type the nominal yearly rate and the yearly yield appears here \u2014 no button to press.");
if (!g.ok) return g;
var rate = g.values.rate;
var n = Number(v.times) || 12;
var apy = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: apy, rate: rate, n: n, grown: 100 * (1 + apy / 100) };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: "Roczny zysk (APY) to " + fmtPct(r.value) + " dla stopy nominalnej " + fmtNum(r.rate, 2) +
"% rocznie kapitalizowane " + (r.n === 1 ? "raz w roku" : r.n + " razy w roku") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Stopa nominalna: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący roczny zysk " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominalna roczna stopa", fmtPct(r.rate)],
["Liczba kapitalizacji rocznie", String(r.n)],
["Roczny zysk, APY (Twój wynik)", fmtPct(r.value)],
["Do czego rośnie 100 w ciągu jednego roku", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Kwota kredytu", min: 0 }, { id: "rate", label: "Stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Termin w latach", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Twoja miesięczna rata to " + fmtNum(r.value, 2) + " dla kredytu w wysokości " + fmtNum(r.loan, 2) +
" przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + " przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Całkowite odsetki: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Pożyczona kwota: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący całkowite odsetki " + fmtNum(r.interest, 2) + " z całkowitej zapłaty " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Pożyczona kwota", fmtNum(r.loan, 2)],
["Miesięczna rata (Twój wynik)", fmtNum(r.value, 2)],
["Całkowite odsetki", fmtNum(r.interest, 2)],
["Całkowita zapłata przez " + fmtNum(r.years, 0) + " lat", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Kwota kredytu", min: 0 }, { id: "rate", label: "Stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Termin w latach", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var n = years * 12;
var total = pay * n;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan, country: v.country || "uk" };
},
format: function (r) {
var sym = { uk: "\u00A3", us: "$", au: "A$", ca: "C$" }[r.country] || "\u00A3";
return sym + fmtNum(r.value, 2);
},
render: function (ctx, r) {
var cur = { uk: "GBP", us: "USD", au: "AUD", ca: "CAD" }[r.country] || "GBP";
var note = {
uk: "United Kingdom \u2014 payment in pounds (\u00A3). Lender fees and insurance are not included.",
us: "USA \u2014 payment in dollars ($). Taxes, insurance and lender fees are not included.",
au: "Australia \u2014 payment in Australian dollars (A$). Lender fees and insurance are not included.",
ca: "Canada \u2014 payment in Canadian dollars (C$). Taxes, insurance and lender fees are not included."
}[r.country] || "";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(cur, r.value),
sentenceText: "Twoja miesięczna rata to " + fmtMoney(cur, r.value) + " dla kredytu w wysokości " + fmtMoney(cur, r.loan) +
" przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + " przy " + fmtNum(r.rate, 2) + "% rocznie."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Całkowite odsetki: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący całkowite odsetki " + fmtMoney(cur, r.interest) + " z całkowitej zapłaty " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Kwota kredytu", fmtMoney(cur, r.loan)],
["Miesięczna rata (Twój wynik)", fmtMoney(cur, r.value)],
["Całkowite odsetki", fmtMoney(cur, r.interest)],
["Całkowita zapłata przez " + fmtNum(r.years, 0) + " lat", fmtMoney(cur, r.total)]
]);
}
};
ENGINES["percentage-increase-decrease"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.a === 0) return { state: "zero" };
return { state: "ok", value: ((s.b - s.a) / s.a) * 100, a: s.a, b: s.b };
},
format: function (r) {
var w = r.value > 0 ? " wzrost" : (r.value < 0 ? " spadek" : " bez zmiany");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "wzrost" : (r.value < 0 ? "spadek" : "bez zmiany");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Z " + fmtNum(r.a, 2) + " do " + fmtNum(r.b, 2) + " do " + word + " z " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nowa wartość: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Mierzone względem większej z dwóch wartości";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący nową wartość " + fmtNum(r.b, 2) + " wobec starej wartości " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Stara wartość", fmtNum(r.a, 2)],
["Nowa wartość", fmtNum(r.b, 2)],
["Różnica (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Zmiana (Twój wynik)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
]);
}
};
ENGINES["percentage-of-a-number"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
return { state: "ok", value: (s.a / 100) * s.b, a: s.a, b: s.b };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var part = r.value, rest = r.b - part;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(part, 2),
sentenceText: fmtNum(r.a, 2) + "% z " + fmtNum(r.b, 2) + " do " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Twój wynik: " + fmtNum(part, 2);
ctx.legendB.textContent = "Reszta: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + fmtNum(part, 2) + " z " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% z " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% z " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% z " + fmtNum(r.b, 2) + " (Twój wynik)", fmtNum(part, 2)],
["Co pozostało (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Liczba całkowita", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Bieżące oszczędności", min: 0 }, { id: "monthly", label: "Miesięczna oszczędność", min: 0 }, { id: "rate", label: "Roczna stopa wzrostu, której oczekujesz", min: 0, max: 100 }, { id: "years", label: "Lata do emerytury", min: 0, allowZero: false, max: 80 }],
"Type your current savings, monthly saving, expected yearly growth and years, and the projection appears here \u2014 no button to press.");
if (!g.ok) return g;
var cur = g.values.current, mon = g.values.monthly, rate = g.values.rate, years = g.values.years;
var r = rate / 100 / 12, n = years * 12;
var growth = Math.pow(1 + r, n);
var fv = (r === 0) ? cur + mon * n : cur * growth + mon * (growth - 1) / r;
var paid = cur + mon * n;
return { state: "ok", value: fv, current: cur, monthly: mon, rate: rate, years: years, paid: paid, growth: fv - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Twoje oszczędności mogą być warte " + fmtNum(r.value, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") +
" jeśli rosną przy " + fmtNum(r.rate, 2) + "% rocznie, a oszczędzasz " + fmtNum(r.monthly, 2) +
" miesięcznie, w Twojej własnej walucie. Stopa wzrostu to Twoje własne założenie, a nie obietnica."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Wzrost: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Ile wpłacasz: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wzrost " + fmtNum(r.growth, 2) + " z prognozowanego kapitału " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Bieżące oszczędności", fmtNum(r.current, 2)],
["Miesięczna oszczędność", fmtNum(r.monthly, 2)],
["Suma, którą wpłacasz", fmtNum(r.paid, 2)],
["Wzrost przy " + fmtNum(r.rate, 2) + "% rocznie", fmtNum(r.growth, 2)],
["Prognozowana pula (Twój wynik)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }, { id: "hours", label: "Godziny tygodniowo", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Przepracowane tygodnie w roku", min: 0, allowZero: false, max: 52 }],
"Type the yearly salary, hours per week and weeks a year and the hourly rate appears here \u2014 no button to press.");
if (!g.ok) return g;
var s = g.values.salary, h = g.values.hours, w = g.values.weeks;
var hoursYear = h * w;
return { state: "ok", value: s / hoursYear, salary: s, hours: h, weeks: w, hoursYear: hoursYear };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Twoja stawka godzinowa to " + fmtNum(r.value, 2) + " dla rocznej pensji " + fmtNum(r.salary, 2) +
" przy " + fmtNum(r.hours, 0) + " godzin tygodniowo przez " + fmtNum(r.weeks, 0) + " tygodni rocznie, w Twojej własnej walucie."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Stawka godzinowa: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Godziny w roku: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący stawkę godzinową " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Roczna pensja", fmtNum(r.salary, 2)],
["Godziny tygodniowo", fmtNum(r.hours, 0)],
["Tygodnie w roku", fmtNum(r.weeks, 0)],
["Godziny w roku", fmtNum(r.hoursYear, 0)],
["Stawka godzinowa (Twój wynik)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Cena przed opodatkowaniem", min: 0 }, { id: "rate", label: "Stopa podatku od sprzedaży", min: 0, max: 100 }],
"Type the price and the sales tax rate and the total to pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var tax = price * rate / 100;
return { state: "ok", value: price + tax, price: price, rate: rate, tax: tax };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Suma do zapłaty to " + fmtNum(r.value, 2) + ": cena " + fmtNum(r.price, 2) + " plus podatek od sprzedaży " +
fmtNum(r.tax, 2) + " przy " + fmtNum(r.rate, 2) + "%, w Twojej własnej walucie."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Podatek od sprzedaży: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Cena przed opodatkowaniem: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek od sprzedaży " + fmtNum(r.tax, 2) + " z sumy " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Cena przed opodatkowaniem", fmtNum(r.price, 2)],
["Stopa podatku od sprzedaży", fmtNum(r.rate, 2) + "%"],
["Podatek od sprzedaży", fmtNum(r.tax, 2)],
["Suma do zapłaty (Twój wynik)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Docelowa kwota", min: 0, allowZero: false }, { id: "years", label: "Lata oszczędzania", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }],
"Type the target, the years and the yearly rate and the monthly amount appears here \u2014 no button to press.");
if (!g.ok) return g;
var target = g.values.target, years = g.values.years, rate = g.values.rate;
var r = rate / 100 / 12, n = years * 12;
var pmt = (r === 0) ? target / n : target * r / (Math.pow(1 + r, n) - 1);
var paid = pmt * n;
return { state: "ok", value: pmt, target: target, years: years, rate: rate, months: n, paid: paid, interest: target - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Zaoszczędź " + fmtNum(r.value, 2) + " miesięcznie dla " + fmtNum(r.months, 0) + " miesięcy, aby osiągnąć " +
fmtNum(r.target, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + " przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Wpłacasz: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Odsetki dodają: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący, ile wpłacasz " + fmtNum(r.paid, 2) + " z celu " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Docelowa kwota", fmtNum(r.target, 2)],
["Miesięczna oszczędność (Twój wynik)", fmtNum(r.value, 2)],
["Miesiące oszczędzania", fmtNum(r.months, 0)],
["Suma, którą wpłacasz", fmtNum(r.paid, 2)],
["Zarobione odsetki po drodze", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Ta suma jest za długa. Utrzymaj ją poniżej 200 znaków." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Tej sumy nie można obliczyć: " + (e && e.message ? e.message : "sprawdź nawiasy i symbole.") + " Kąty są w stopniach, a % oznacza procent (50% to 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Ta suma jest za duża, aby pokazać ją jako liczbę. Spróbuj mniejszych liczb." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Kąty są w stopniach, a odpowiedź jest zaokrąglana w połowie w górę do 10 miejsc po przecinku."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Odpowiedź: " + fmtSci(r.value);
ctx.legendB.textContent = "Suma: " + r.expr;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący odpowiedź " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Odpowiedź (Twój wynik)", fmtSci(r.value)],
["Odpowiedź z dokładnością do 2 miejsc po przecinku", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0 }, { id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the total appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var interest = p * rate / 100 * years;
return { state: "ok", value: p + interest, principal: p, rate: rate, years: years, interest: interest };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Suma to " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" odsetek prostych przy " + fmtNum(r.rate, 2) + "% rocznie przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + ", w Twojej własnej walucie."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Zarobione odsetki: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Kwota początkowa: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący odsetki " + fmtNum(r.interest, 2) + " z sumy " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Kwota początkowa", fmtNum(r.principal, 2)],
["Odsetki proste", fmtNum(r.interest, 2)],
["Całkowita kwota (Twój wynik)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["standard-deviation"] = {
compute: function (v) {
var raw = (v.list || "").trim();
if (raw === "") {
return { state: "empty", message: "Type at least two numbers, separated by commas, and the standard deviation appears here \u2014 no button to press." };
}
var parts = raw.split(/[\s,;]+/).filter(function (s) { return s !== ""; });
if (parts.length < 2) return { state: "invalid", message: "Odchylenie standardowe potrzebuje co najmniej dwóch liczb. Wpisz dwie lub więcej liczb, oddzielonych przecinkami." };
var nums = [];
for (var i = 0; i < parts.length; i++) {
var x = Number(parts[i]);
if (!isFinite(x)) return { state: "invalid", message: "\u201C" + parts[i] + "\u201D is not a number. Type numbers only, separated by commas." };
if (Math.abs(x) > LIMIT) return { state: "limit" };
nums.push(x);
}
var sum = 0, j;
for (j = 0; j < nums.length; j++) sum += nums[j];
var mean = sum / nums.length;
var sq = 0;
for (j = 0; j < nums.length; j++) sq += Math.pow(nums[j] - mean, 2);
var variance = sq / nums.length;
var sd = Math.sqrt(variance);
return { state: "ok", value: sd, nums: nums, mean: mean, variance: variance };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Odchylenie standardowe Twojego " + r.nums.length + " liczb to " + fmtNum(r.value, 4) +
" (odchylenie standardowe populacji, obliczone ze średniej " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Odchylenie standardowe: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Średnia: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący odchylenie standardowe " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Ile liczb", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Odchylenie standardowe (Twój wynik)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
var levy = auLevy(salary);
var sup = cents(0.12 * salary);
var take = cents(salary - tax - levy);
return { state: "ok", value: take, salary: salary, tax: tax, levy: levy, sup: sup, monthly: take / 12 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "Twoja płaca na rękę to " + fmtMoney("AUD", r.value) + " rocznie (" + fmtMoney("AUD", r.monthly) +
" miesięcznie) z pensji " + fmtMoney("AUD", r.salary) + " po podatku dochodowym i opłacie Medicare. Twój pracodawca płaci też " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Podatek i składka odjęte: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("AUD", r.value) + " z pensji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("AUD", r.salary)],
["Podatek dochodowy", "\u2212" + fmtMoney("AUD", r.tax)],
["Opłata Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("AUD", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("AUD", r.monthly)],
["Super płacone przez Twojego pracodawcę (12%, dodatkowo)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var fed = caFederalTax(salary);
var cpp = caCpp(salary);
var ei = caEi(salary);
var take = cents(salary - fed - cpp.total - ei);
return { state: "ok", value: take, salary: salary, fed: fed, cpp: cpp, ei: ei, monthly: take / 12 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "Twoja płaca na rękę to " + fmtMoney("CAD", r.value) + " rocznie (" + fmtMoney("CAD", r.monthly) +
" miesięcznie) z pensji " + fmtMoney("CAD", r.salary) + " po federalnym podatku dochodowym, CPP i EI. Podatek prowincjonalny nie jest wliczony, a Quebec nie jest objęty."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Podatek federalny, CPP i EI odjęte: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("CAD", r.value) + " z pensji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("CAD", r.salary)],
["Federalny podatek dochodowy", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (druga dodatkowa składka)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Ubezpieczenie od bezrobocia (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("CAD", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }, { id: "code", label: "Numer kodu podatkowego", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var tax = ukTax(salary, code);
var ni = ukNI(salary);
var take = cents(salary - tax - ni);
return { state: "ok", value: take, salary: salary, code: code, tax: tax, ni: ni, monthly: take / 12 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "Twoja płaca na rękę to " + fmtMoney("GBP", r.value) + " rocznie (" + fmtMoney("GBP", r.monthly) +
" miesięcznie) z pensji " + fmtMoney("GBP", r.salary) + " po podatku dochodowym i ubezpieczeniu społecznym, na kodzie podatkowym " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Podatek i ubezpieczenie społeczne odjęte: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("GBP", r.value) + " z pensji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("GBP", r.salary)],
["Podatek dochodowy", "\u2212" + fmtMoney("GBP", r.tax)],
["Ubezpieczenie społeczne (klasa 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("GBP", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
"Type the yearly salary and pick a filing status and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var fed = usFederalTax(salary, status);
var fica = usFica(salary, status);
var take = cents(salary - fed - fica.total);
return { state: "ok", value: take, salary: salary, status: status, fed: fed, fica: fica, monthly: take / 12 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Twoja płaca na rękę to " + fmtMoney("USD", r.value) + " rocznie (" + fmtMoney("USD", r.monthly) +
" miesięcznie) z pensji " + fmtMoney("USD", r.salary) + " po federalnym podatku dochodowym i FICA. Podatek stanowy nie jest wliczony."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Podatek i FICA odjęte: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("USD", r.value) + " z pensji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("USD", r.salary)],
["Federalny podatek dochodowy", "\u2212" + fmtMoney("USD", r.fed)],
["Ubezpieczenie społeczne (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus dodatkowe 0.9%, jeśli dotyczy)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("USD", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("USD", r.monthly)]
]);
}
};
ENGINES["time"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), endRaw = (v.end || "").trim();
if (startRaw === "" || endRaw === "") {
return { state: "empty", message: "Pick the start and end times and the time between them appears here \u2014 no button to press." };
}
var start = parseTime(startRaw), end = parseTime(endRaw);
if (start === null || end === null) return { state: "invalid", message: "Jedna z godzin nie jest prawidłowa. Godziny biegną od 0 do 23, a minuty od 0 do 59." };
var g = readNums(v, [{ id: "hours", label: "Godziny do dodania lub odjęcia", min: 0, max: 23 }, { id: "minutes", label: "Minuty do dodania lub odjęcia", min: 0, max: 59 }],
"Type the hours and minutes to add or subtract as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var dur = end - start;
if (dur < 0) dur += 1440;
var addMin = g.values.hours * 60 + g.values.minutes;
var dir = v.direction || "add";
var shifted = (dir === "subtract") ? start - addMin : start + addMin;
return { state: "ok", value: dur, start: start, end: end, addMin: addMin, dir: dir, shifted: shifted };
},
format: function (r) { return fmtDuration(r.value); },
render: function (ctx, r) {
var durText = fmtDuration(r.value);
var shiftLabel = (r.dir === "subtract" ? "minus " : "plus ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Czas między " + fmtClock(r.start) + " i " + fmtClock(r.end) + " do " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " do " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Czas między dwoma godzinami: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + durText + " z całego dnia");
renderTable(ctx.breakBody, [
["Czas między dwoma godzinami (Twój wynik)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Suma rachunku", min: 0 }, { id: "tip", label: "Procent napiwku", min: 0, max: 100 }, { id: "people", label: "Liczba osób", min: 1, allowZero: false, max: 100 }],
"Type the bill, the tip percent and the number of people and each share appears here \u2014 no button to press.");
if (!g.ok) return g;
var bill = g.values.bill, tipPct = g.values.tip, people = g.values.people;
var tipAmt = bill * tipPct / 100;
var total = bill + tipAmt;
var each = total / people;
return { state: "ok", value: each, bill: bill, tipPct: tipPct, people: people, tipAmt: tipAmt, total: total, tipEach: tipAmt / people };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Każdy z " + fmtNum(r.people, 0) + " osób płaci " + fmtNum(r.value, 2) + ": rachunek " + fmtNum(r.bill, 2) +
" plus napiwek " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) to " + fmtNum(r.total, 2) + " łącznie, w Twojej własnej walucie."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Każda osoba płaci: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Napiwek: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący napiwek " + fmtNum(r.tipAmt, 2) + " z sumy " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Napiwek (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Suma do zapłaty", fmtNum(r.total, 2)],
["Liczba osób", fmtNum(r.people, 0)],
["Każda osoba płaci (Twój wynik)", fmtNum(r.value, 2)],
["Napiwek na osobę", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Stopa VAT", min: 0, max: 100 }],
"Type the price and the VAT rate and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var mode = v.mode || "add";
var net, vat, gross;
if (mode === "remove") {
gross = price; net = price / (1 + rate / 100); vat = gross - net;
return { state: "ok", value: net, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
}
net = price; vat = price * rate / 100; gross = net + vat;
return { state: "ok", value: gross, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var sentence = (r.mode === "remove")
? "Cena bez VAT to " + fmtNum(r.net, 2) + ": VAT wewnątrz " + fmtNum(r.gross, 2) + " przy " + fmtNum(r.rate, 2) + "% to " + fmtNum(r.vat, 2) + "."
: "Cena z VAT to " + fmtNum(r.gross, 2) + ": VAT w wysokości " + fmtNum(r.vat, 2) + " przy " + fmtNum(r.rate, 2) + "% od " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Cena netto: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący VAT " + fmtNum(r.vat, 2) + " z ceny brutto " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Cena netto (bez VAT)", fmtNum(r.net, 2)],
["VAT przy " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Cena brutto (z VAT)", fmtNum(r.gross, 2)]
]);
}
};
ENGINES["what-percent"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.b === 0) return { state: "zero" };
return { state: "ok", value: (s.a / s.b) * 100, a: s.a, b: s.b };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: fmtNum(r.a, 2) + " do " + fmtPct(r.value) + " z " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Część: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Reszta całości: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + fmtNum(r.a, 2) + " jako " + fmtPct(r.value) + " z " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Liczba całkowita", fmtNum(r.b, 2)],
["Udział (Twój wynik)", fmtPct(r.value)],
["Reszta całości (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Liczba akcji", min: 0, allowZero: false }, { id: "price", label: "Cena akcji", min: 0, allowZero: false }, { id: "div", label: "Roczna dywidenda na akcję", min: 0 }, { id: "divgrowth", label: "Roczny wzrost dywidendy", min: -90, max: 100 }, { id: "pricegrowth", label: "Roczny wzrost ceny akcji", min: -90, max: 100 }, { id: "years", label: "Lata", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Stawka podatku od dywidendy", min: 0, max: 100 }],
          "Wpisz liczbę akcji, cenę, dywidendę i lata, a prognoza pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CLata\u201D muszą być liczbą całkowitą, ponieważ dywidendy są tu wypłacane raz w roku. Wpisz liczbę całkowitą." };
        }
        var reinvest = (v.reinvest || "reinvest") !== "cash";
        var startShares = shares, startPrice = price, startValue = shares * price;
        var totalDiv = 0, finalYearDiv = 0, rows = [];
        for (var y = 1; y <= years; y++) {
          var gross = shares * div;
          var net = gross * (1 - tax / 100);
          totalDiv += net;
          finalYearDiv = gross;
          if (reinvest) shares += net / price;
          rows.push({ year: y, gross: gross, net: net, sharesEnd: shares });
          div *= (1 + dg / 100);
          price *= (1 + pg / 100);
        }
        var endValue = shares * price;
        var yoc = startValue > 0 ? finalYearDiv / startValue * 100 : 0;
        return { state: "ok", value: endValue, startShares: startShares, startPrice: startPrice, startValue: startValue,
                 endShares: shares, endPrice: price, totalDiv: totalDiv, finalYearDiv: finalYearDiv, yoc: yoc,
                 years: years, reinvest: reinvest, tax: tax, rows: rows };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: fmtNum(r.startShares, 2) + " akcji kupionych za " + fmtNum(r.startValue, 2) + " mogłoby być wartych " + fmtNum(r.value, 2) +
            " za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + ", wypłacając po drodze " + fmtNum(r.totalDiv, 2) +
            " dywidend po opodatkowaniu, w Twojej walucie. Dywidendy i ceny to Twoje własne założenia, nie obietnica."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Wzrost wartości: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Wartość początkowa: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący wzrost wartości " + fmtNum(growth, 2) + " z wartości końcowej " + fmtNum(r.value, 2));
        var rows = [
          ["Wartość początkowa (" + fmtNum(r.startShares, 2) + " akcji po " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Łączne otrzymane dywidendy (po opodatkowaniu)", fmtNum(r.totalDiv, 2)],
          ["Akcje na końcu", fmtNum(r.endShares, 2)],
          ["Cena akcji na końcu", fmtNum(r.endPrice, 2)],
          ["Końcowa wartość portfela (Twój wynik)", fmtNum(r.value, 2)],
          ["Dochód z dywidend w ostatnim roku (przed opodatkowaniem)", fmtNum(r.finalYearDiv, 2)],
          ["Stopa dywidendy względem kosztu (dywidenda z ostatniego roku \u00F7 wartość początkowa)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dywidenda w roku " + row.year + " (po opodatkowaniu)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Roczna dywidenda na akcję", min: 0 }, { id: "price", label: "Cena akcji", min: 0, allowZero: false }],
          "Wpisz roczną dywidendę na akcję i cenę akcji, a stopa dywidendy pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var div = g.values.div, price = g.values.price;
        var y = div / price * 100;
        return { state: "ok", value: y, div: div, price: price, yearly100: div * 100, monthly100: div * 100 / 12 };
      },
      format: function (r) { return fmtPct(r.value); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtPct(r.value),
          sentenceText: "Dywidenda " + fmtNum(r.div, 2) + " rocznie od akcji wycenionej na " + fmtNum(r.price, 2) +
            " to stopa dywidendy " + fmtPct(r.value) + ". Sto akcji wypłacałoby " + fmtNum(r.yearly100, 2) +
            " rocznie, około " + fmtNum(r.monthly100, 2) + " miesięcznie, w Twojej walucie."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Stopa dywidendy: " + fmtPct(r.value);
        ctx.legendB.textContent = "Cena akcji: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący stopę dywidendy " + fmtPct(r.value) + " w skali do 10%");
        var rows = [
          ["Roczna dywidenda na akcję", fmtNum(r.div, 2)],
          ["Cena akcji", fmtNum(r.price, 2)],
          ["Stopa dywidendy (Twój wynik)", fmtPct(r.value)],
          ["Roczna dywidenda ze 100 akcji", fmtNum(r.yearly100, 2)],
          ["Średni miesięczny dochód ze 100 akcji", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dywidenda na akcję potrzebna do stopy " + target + "% przy tej cenie", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Kwota dywidendy", min: 0, allowZero: false }],
          "Wpisz kwotę dywidendy i wybierz kraj oraz stawki, a podatek pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var amount = g.values.amount;
        var country = (v.country || "us") === "ca" ? "ca" : "us";
        if (country === "us") {
          var rate = Number(v.usrate) || 0;
          var qualified = (v.ustype || "qualified") !== "nonqualified";
          var base = amount * rate / 100;
          var niit = (v.niit || "no") === "yes" ? amount * 0.038 : 0;
          var tax = base + niit;
          return { state: "ok", value: tax, country: country, amount: amount, tax: tax, after: amount - tax,
                   rate: rate, qualified: qualified, niit: niit };
        }
        var eligible = String(v.catype || "eligible") !== "noneligible";
        var crate = Number(v.carate) || 0;
        var factor = eligible ? 1.38 : 1.15;
        var taxable = amount * factor;
        var fed = taxable * crate / 100;
        var credit = taxable * (eligible ? 0.150198 : 0.090301);
        var net = Math.max(0, fed - credit);
        return { state: "ok", value: net, country: country, amount: amount, tax: net, after: amount - net,
                 eligible: eligible, crate: crate, taxable: taxable, fed: fed, credit: credit };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var rows;
        if (r.country === "us") {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Podatek federalny w USA od dywidendy " + (r.qualified ? "kwalifikowanej" : "niekwalifikowanej") + " w wysokości " + fmtNum(r.amount, 2) +
              " przy stawce " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", powiększony o podatek od dochodów z inwestycji netto (NIIT) w wysokości 3.8%," : "") +
              " wynosi " + fmtNum(r.tax, 2) + ", co zostawia " + fmtNum(r.after, 2) + " po opodatkowaniu, w dolarach amerykańskich. Podatek stanowy nie jest wliczony."
          });
          rows = [
            ["Kwota dywidendy", fmtNum(r.amount, 2)],
            ["Rodzaj dywidendy", r.qualified ? "Kwalifikowana" : "Niekwalifikowana"],
            ["Wybrana stawka federalna", fmtPct(r.rate)],
            ["Podatek federalny przy tej stawce", fmtNum(r.amount * r.rate / 100, 2)],
            ["Podatek od dochodów z inwestycji netto (NIIT) (3.8%)", fmtNum(r.niit, 2)],
            ["Łączny podatek federalny (Twój wynik)", fmtNum(r.tax, 2)],
            ["Dywidenda pozostała po opodatkowaniu", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Kanadyjski podatek federalny od dywidendy " + (r.eligible ? "uprawnionej" : "nieuprawnionej") + " w wysokości " + fmtNum(r.amount, 2) +
              " przy federalnej stawce krańcowej " + fmtNum(r.crate, 2) + "% wynosi " + fmtNum(r.tax, 2) +
              " po uwzględnieniu federalnej ulgi podatkowej od dywidend, co zostawia " + fmtNum(r.after, 2) + " po podatku federalnym, w dolarach kanadyjskich. Podatek prowincjonalny i ulga prowincjonalna nie są wliczone."
          });
          rows = [
            ["Kwota dywidendy", fmtNum(r.amount, 2)],
            ["Rodzaj dywidendy", r.eligible ? "Uprawniona" : "Nieuprawniona"],
            ["Kwota po podwyższeniu (opodatkowana)", fmtNum(r.taxable, 2)],
            ["Podatek federalny przed ulgą", fmtNum(r.fed, 2)],
            ["Federalna ulga podatkowa od dywidend", "\u2212" + fmtNum(r.credit, 2)],
            ["Podatek federalny netto (Twój wynik)", fmtNum(r.tax, 2)],
            ["Dywidenda pozostała po podatku federalnym", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Podatek: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Zostaje Ci: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek " + fmtNum(r.tax, 2) + " z dywidendy " + fmtNum(r.amount, 2));
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var countryEl = ctx.inputs.country;
        if (!countryEl) return;
        var groups = { us: ["ustype", "usrate", "niit"], ca: ["catype", "carate"] };
        var sync = function () {
          var c = countryEl.value === "ca" ? "ca" : "us";
          ["us", "ca"].forEach(function (k) {
            groups[k].forEach(function (id) {
              var el = ctx.inputs[id];
              if (!el) return;
              var wrap = el.closest ? el.closest(".field") : null;
              if (wrap) wrap.style.display = (k === c) ? "" : "none";
            });
          });
        };
        countryEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };

    ENGINES["boat-loan"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Cena łodzi", min: 0, allowZero: false },
          { id: "down", label: "Wpłata własna", min: 0 },
          { id: "years", label: "Okres kredytu (lata)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Oprocentowanie (APR)", min: 0, max: 40 }
        ], "Wpisz cenę łodzi, wpłatę własną, okres i oprocentowanie, a miesięczna rata pojawi się tutaj — bez przycisku do naciśnięcia.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Okres kredytu (lata)” musi być całkowitą liczbą lat, na przykład 5 lub 10. Wpisz liczbę całkowitą." };
        if (down >= price) return { state: "invalid", message: "Wpłata własna musi być mniejsza od ceny łodzi, inaczej nie ma czego pożyczać. Wpisz mniejszą wpłatę własną." };
        if (price > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var s = amortSchedule(loan, apr, years);
        var totalPayments = s.payment * years * 12;
        return { state: "ok", value: s.payment, price: price, down: down, loan: loan, years: years, apr: apr,
                 totalInterest: s.totalInterest, totalPayments: totalPayments, totalCost: down + totalPayments, yearly: s.yearly };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Pożyczając " + fmtNum(r.loan, 2) + " na " + r.years + pluralWord(r.years, " rok", " lata") + " przy " + fmtNum(r.apr, 2) + "% kosztuje " + fmtNum(r.value, 2) + " miesięcznie. Same odsetki wynoszą " + fmtNum(r.totalInterest, 2) + ", więc łódź kosztuje łącznie " + fmtNum(r.totalCost, 2) + " wraz z Twoją wpłatą własną."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Odsetki: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Spłacony kredyt: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący, że odsetki to " + fmtNum(ipct, 1) + " procent wszystkiego, co płacisz kredytodawcy");
        var rows = [
          ["Cena łodzi", fmtNum(r.price, 2)],
          ["Wpłata własna", fmtNum(r.down, 2)],
          ["Kwota pożyczki", fmtNum(r.loan, 2)],
          ["Miesięczna rata (Twój wynik)", fmtNum(r.value, 2)],
          ["Łączne odsetki od kredytu", fmtNum(r.totalInterest, 2)],
          ["Suma wszystkich rat", fmtNum(r.totalPayments, 2)],
          ["Łączny koszt z wpłatą własną", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo po roku " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Kwota zakupu", min: 0, allowZero: false },
          { id: "rate", label: "Oprocentowanie", min: 0, max: 20 },
          { id: "years", label: "Lata trzymania", min: 0, allowZero: false, max: 30 }
        ], "Wybierz serię, wpisz kwotę, oprocentowanie i czas trzymania obligacji, a wartość pojawi się tutaj — bez przycisku do naciśnięcia.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "„Lata trzymania” muszą być w całych półroczach (0,5, 1, 1,5, 2 …), ponieważ odsetki od obligacji oszczędnościowych są dopisywane co sześć miesięcy. Popraw tę wartość." };
        if (amount > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var value = amount * Math.pow(1 + rate / 200, per);
        var guaranteed = false;
        if (series === "ee" && years >= 20 && value < amount * 2) { value = amount * 2; guaranteed = true; }
        var redeem = value, penalty = 0;
        if (years < 5) {
          redeem = amount * Math.pow(1 + rate / 200, Math.max(0, per - 0.5));
          if (series === "ee" && years >= 20) redeem = value;
          penalty = value - redeem;
        }
        return { state: "ok", value: value, amount: amount, rate: rate, years: years, series: series,
                 interest: value - amount, redeem: redeem, penalty: penalty, guaranteed: guaranteed };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var name = r.series === "ee" ? "Seria EE" : "Seria I";
        var sentence = "Obligacja za " + fmtNum(r.amount, 2) + " " + name + " oprocentowana na " + fmtNum(r.rate, 2) + "% byłaby warta " + fmtNum(r.value, 2) + " po " + fmtSci(r.years) + pluralWord(r.years, " rok", " lata") + " \u2014 " + fmtNum(r.interest, 2) + " z tego to odsetki.";
        if (r.guaranteed) sentence += " Wynik opiera się na gwarancji Skarbu Państwa, że obligacja serii EE po 20 latach jest warta co najmniej dwukrotność ceny zakupu, ponieważ samo oprocentowanie do tego nie wystarcza.";
        if (r.penalty > 0) sentence += " Wykup przed upływem 5 lat oznaczałby utratę odsetek z ostatnich 3 miesięcy, co dałoby " + fmtNum(r.redeem, 2) + " zamiast tego.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Zarobione odsetki: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Wprowadziłeś: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący, że odsetki to " + fmtNum(ipct, 1) + " procent wartości obligacji");
        var rows = [
          ["Seria obligacji", name],
          ["Kwota zakupu", fmtNum(r.amount, 2)],
          ["Zastosowane oprocentowanie", fmtNum(r.rate, 2) + "%"],
          ["Lata trzymania", fmtSci(r.years)],
          ["Zarobione odsetki", fmtNum(r.interest, 2)],
          ["Aktualna wartość (Twój wynik)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Zastosowano 20-letnią gwarancję podwojenia", "Tak — wartość podniesiona do " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Wartość przy wykupie dziś (utrata odsetek z 3 miesięcy)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Cena domu", min: 0, allowZero: false },
          { id: "down", label: "Wpłata własna", min: 0 },
          { id: "income", label: "Dochód z działalności (średnia z 2 lat)", min: 0, allowZero: false },
          { id: "debts", label: "Miesięczne długi", min: 0 },
          { id: "rate", label: "Oprocentowanie", min: 0, max: 30 },
          { id: "years", label: "Okres kredytu (lata)", min: 0, allowZero: false, max: 40 }
        ], "Wpisz cenę domu, wpłatę własną, średni dochód z działalności, długi, oprocentowanie i okres, a rata i wskaźniki pojawią się tutaj — bez przycisku do naciśnięcia.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Okres kredytu (lata)” musi być całkowitą liczbą lat, na przykład 15 lub 30. Wpisz liczbę całkowitą." };
        if (down >= price) return { state: "invalid", message: "Wpłata własna musi być mniejsza od ceny domu, inaczej nie ma czego pożyczać. Wpisz mniejszą wpłatę własną." };
        if (price > LIMIT || income > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var pmt = monthlyPayment(loan, rate, years);
        var mi = income / 12;
        var front = pmt / mi * 100, back = (pmt + debts) / mi * 100;
        var maxPmt = Math.min(0.28 * mi, 0.43 * mi - debts);
        if (maxPmt < 0) maxPmt = 0;
        var maxLoan = 0;
        if (maxPmt > 0) {
          if (rate === 0) maxLoan = maxPmt * years * 12;
          else { var mr = rate / 100 / 12, n = years * 12; maxLoan = maxPmt * (1 - Math.pow(1 + mr, -n)) / mr; }
        }
        return { state: "ok", value: pmt, price: price, down: down, loan: loan, income: income, debts: debts,
                 rate: rate, years: years, mi: mi, front: front, back: back, maxPmt: maxPmt,
                 maxLoan: maxLoan, maxPrice: maxLoan + down, within: pmt <= maxPmt + 1e-9 };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var verdict = r.within
          ? "Ta rata mieści się w wytycznych 28/43, których powszechnie używają kredytodawcy."
          : "Ta rata przekracza wytyczne 28/43, których powszechnie używają kredytodawcy — przy tych liczbach największa rata mieszcząca się w wytycznych to " + fmtNum(r.maxPmt, 2) + ", co pozwala na dom za około " + fmtNum(r.maxPrice, 2) + " z Twoją wpłatą własną.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Rata za dom za " + fmtNum(r.loan, 2) + " przy " + fmtNum(r.rate, 2) + "% w okresie " + r.years + " lat wynosi " + fmtNum(r.value, 2) + " miesięcznie. Przy średnim miesięcznym dochodzie " + fmtNum(r.mi, 2) + " daje to wskaźnik front-end " + fmtNum(r.front, 2) + "% i wskaźnik back-end " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Wskaźnik back-end: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Wspólny limit z wytycznych: 43%";
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący wskaźnik back-end " + fmtNum(r.back, 2) + " procent wobec limitu 43 procent z wytycznych");
        renderTable(ctx.breakBody, [
          ["Cena domu", fmtNum(r.price, 2)],
          ["Wpłata własna", fmtNum(r.down, 2)],
          ["Kwota pożyczki", fmtNum(r.loan, 2)],
          ["Miesięczna rata (Twój wynik)", fmtNum(r.value, 2)],
          ["Średni miesięczny dochód (średnia z 2 lat ÷ 12)", fmtNum(r.mi, 2)],
          ["Wskaźnik front-end (tylko rata)", fmtNum(r.front, 2) + "%"],
          ["Wskaźnik back-end (rata + długi)", fmtNum(r.back, 2) + "%"],
          ["Największa rata w granicach wytycznych 28/43", fmtNum(r.maxPmt, 2)],
          ["Najdroższy dom w granicach wytycznych (z Twoją wpłatą własną)", fmtNum(r.maxPrice, 2)],
          ["W granicach wytycznych 28/43?", r.within ? "Tak" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Wpisz powyżej wyrażenie — na przykład 36/48, 7/4, 12:18 lub 2x+3x — a uproszczona postać pojawi się tutaj. Najpierw wybierz rodzaj wyrażenia." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” nie jest ułamkiem, który to narzędzie potrafi odczytać. Użyj postaci góra/dół z liczbami całkowitymi, na przykład 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Mianownik ułamka nie może być równy 0 — dzielenie przez zero nie ma wyniku. Zmień dolną liczbę." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Największy wspólny dzielnik liczb " + Math.abs(num) + " i " + den + " wynosi " + d + ".");
          if (d > 1) steps.push("Podziel górę i dół przez " + d + ": " + num + " \u00F7 " + d + " = " + rn + " i " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Góra i dół nie mają wspólnego dzielnika większego od 1, więc ułamek jest już w najprostszej postaci.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Ułamek";
          } else {
            kindLabel = "Liczba mieszana";
            if (rd === 1) { result = String(rn); steps.push("Dół dzieli górę dokładnie, więc odpowiedzią jest liczba całkowita " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Góra jest mniejsza od dołu, więc zostaje ułamek właściwy: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Podziel " + rn + " przez " + rd + ": to znaczy " + whole + " całości i " + rem + " w reszcie, co daje liczbę mieszaną " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” nie jest stosunkiem, który to narzędzie potrafi odczytać. Użyj postaci a:b, na przykład 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” nie jest stosunkiem, który to narzędzie potrafi odczytać. Obie strony a:b muszą być liczbami, na przykład 12:18." };
          if (b === 0) return { state: "invalid", message: "Druga liczba stosunku nie może być równa 0. Zmień ją." };
          if (a < 0 || b < 0) return { state: "invalid", message: "To narzędzie do stosunków działa na liczbach dodatnich. Usuń znak minus." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Pomnóż obie strony przez " + scale + ", aby usunąć części dziesiętne: " + ai + ":" + bi + ".");
          steps.push("Największy wspólny dzielnik liczb " + ai + " i " + bi + " wynosi " + g2 + ".");
          if (g2 > 1) steps.push("Podziel obie strony przez " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " i " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Stosunek";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” nie jest ułamkiem algebraicznym, który to narzędzie potrafi odczytać. Użyj postaci 6x/9 — wyraz nad liczbą całkowitą." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Mianownik ułamka nie może być równy 0. Zmień go." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "To narzędzie upraszcza współczynniki całkowite. Użyj liczby całkowitej przed zmienną." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Największy wspólny dzielnik liczb " + ci + " i " + dn + " wynosi " + gg + ".");
            if (gg > 1) steps.push("Podziel współczynnik i dół przez " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " i " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” nie jest wyrażeniem, które to narzędzie potrafi odczytać. Użyj wyrazów, jak 2x+3x lub 10x-4x." };
            var groups = {}, order = [], bad = null;
            for (i = 0; i < tokens.length; i++) {
              var tk = tokens[i], sign = 1;
              if (tk.charAt(0) === "+") tk = tk.slice(1);
              else if (tk.charAt(0) === "-") { sign = -1; tk = tk.slice(1); }
              var mm = tk.match(/^(\d+(?:\.\d+)?)?([a-zA-Z]*)$/);
              if (!mm || (mm[1] === undefined && mm[2] === "")) { bad = tokens[i]; break; }
              var cf = mm[1] === undefined || mm[1] === "" ? 1 : parseFloat(mm[1]);
              var key = mm[2] || "";
              if (!(key in groups)) { groups[key] = 0; order.push(key); }
              groups[key] += sign * cf;
            }
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” nie jest wyrażeniem, które to narzędzie potrafi odczytać. Użyj prostych wyrazów, jak 2x+3x, 10x-4x lub 3x+2y — jedna zmienna w wyrazie, bez nawiasów i potęg." };
            var keys = order.filter(function (k) { return Math.abs(groups[k]) > 1e-12; });
            keys.sort(function (x, y) { if (x === "") return 1; if (y === "") return -1; return x < y ? -1 : 1; });
            if (!keys.length) result = "0";
            else {
              result = keys.map(function (k, ix) {
                var c = groups[k], ac = Math.abs(c);
                var term = k === "" ? fmtSci(ac) : (ac === 1 ? k : fmtSci(ac) + k);
                if (ix === 0) return (c < 0 ? "-" : "") + term;
                return (c < 0 ? " - " : " + ") + term;
              }).join("");
            }
            var combined = order.filter(function (k) { return true; }).length;
            steps.push("Pogrupuj wyrazy podobne — wyrazy z dokładnie tą samą częścią zmienną.");
            steps.push("Dodaj współczynniki w każdej grupie i zachowaj część zmienną bez zmian.");
            if (keys.length < combined) steps.push("Grupy sumujące się do zera znikają całkowicie.");
          }
          barPct = 100;
        }
        return { state: "ok", value: result, result: result, steps: steps, barPct: barPct, kindLabel: kindLabel, typed: raw };
      },
      format: function (r) { return r.result; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.result,
          sentenceText: r.typed + " upraszcza się do " + r.result + ". Kroki poniżej pokazują dokładnie, jak do tego dochodzi — nic nie jest zaokrąglane ani ukrywane."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Po uproszczeniu: " + r.result;
        ctx.legendB.textContent = "Wpisałeś: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Pasek dla uproszczonego wyniku " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Krok " + (ix + 1), s]; });
        rows.push([r.kindLabel + " w najprostszej postaci (Twój wynik)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0 }, { id: "contribution", label: "Roczna wpłata", min: 0 }, { id: "years", label: "Lata", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Zakładana roczna stopa indeksu", min: -100, max: 100 }, { id: "cap", label: "Górny limit", min: 0, max: 100 }, { id: "floor", label: "Dolny limit", min: 0, max: 100 }, { id: "participation", label: "Wskaźnik partycypacji", min: 0, max: 1000 }],
          "Wpisz kwotę początkową, roczną wpłatę, lata i zasady dopisywania, a zilustrowana wartość pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Dolny limit nie może być powyżej górnego limitu. Obniż dolny limit lub podnieś górny limit, a ilustracja pojawi się tutaj." };
        var credited = Math.min(cap, Math.max(floor, idx * part / 100));
        var fullYears = Math.floor(years), frac = years - fullYears;
        var bal = p, paidIn = p, y;
        for (y = 0; y < fullYears; y++) { bal = bal * (1 + credited / 100) + contrib; paidIn += contrib; }
        if (frac > 0) { bal = bal * (1 + credited / 100 * frac) + contrib * frac; paidIn += contrib * frac; }
        return { state: "ok", value: bal, principal: p, contrib: contrib, years: years, credited: credited, paidIn: paidIn, growth: bal - paidIn };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Przy dopisanej stopie " + fmtPct(r.credited) + " rocznie, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " rocznie rośnie do " + fmtNum(r.value, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") +
            ". To ilustracja działania indeksowanego dopisywania \u2014 nie wycena polisy ani porada ubezpieczeniowa."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Dopisany wzrost: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Wpłacone przez Ciebie pieniądze: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący dopisany wzrost " + fmtNum(r.growth, 2) + " z wartości końcowej " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Kwota początkowa", fmtNum(r.principal, 2)],
          ["Dodane wpłaty", fmtNum(r.paidIn - r.principal, 2)],
          ["Łącznie wpłacono", fmtNum(r.paidIn, 2)],
          ["Dopisany wzrost", fmtNum(r.growth, 2)],
          ["Dopisana stopa co roku", fmtPct(r.credited)],
          ["Wartość końcowa (Twój wynik)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Wpisz kwotę docelową i znane Ci dane, wybierz, co obliczyć, a brakująca wartość pojawi się tutaj \u2014 bez przycisku.";
        var gF = readNums(v, [{ id: "futureValue", label: "Docelowa wartość przyszła", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Lata", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0, allowZero: false }, { id: "years", label: "Lata", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0, allowZero: false }, { id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Przy zerowej stopie pieniądze nigdy nie rosną, więc czasu nie da się obliczyć. Wpisz stopę powyżej zera." };
        if (fv <= p) return { state: "invalid", message: "Cel nie jest powyżej kwoty początkowej, więc nie ma czasu wzrostu do obliczenia. Wpisz cel powyżej kwoty początkowej." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "raz w roku" : r.n + " razy w roku";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Aby osiągnąć " + fmtNum(r.fv, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") + " przy " + fmtPct(r.rate) +
            " a year,, kapitalizowane " + nText + ", musisz zacząć od " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " rośnie do " + fmtNum(r.fv, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") +
            " tylko jeśli roczna stopa wynosi " + fmtPct(r.rate) + ",, kapitalizowane " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " potrzebuje " + fmtNum(r.years, 2) + " lat, aby urosnąć do " + fmtNum(r.fv, 2) + " przy " + fmtPct(r.rate) +
            " a year,, kapitalizowane " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Kwota początkowa (Twój wynik): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Docelowa wartość przyszła: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę początkową " + fmtNum(r.principal, 2) + " z docelowej wartości przyszłej " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Potrzebny wzrost: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Kwota początkowa: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Pasek pokazujący potrzebny wzrost " + fmtNum(r.fv - r.principal, 2) + " z docelowej wartości przyszłej " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Docelowa wartość przyszła", fmtNum(r.fv, 2)],
          ["Kwota początkowa" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Roczna stopa" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Lata" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Kapitalizacja", r.n === 1 ? "Raz w roku" : r.n + " razy w roku"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Kwota początkowa", min: 0 }, { id: "rate", label: "Roczna stopa procentowa", min: 0, max: 100 }, { id: "years", label: "Lata", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Kwota wypłacana co okres", min: 0 }],
          "Wpisz kwotę początkową, roczną stopę, lata i kwotę, którą wypłacasz, a pozostałe saldo pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var p = g.values.principal, rate = g.values.rate, years = g.values.years, w = g.values.withdrawal;
        var n = Number(v.times) || 12;
        var i = rate / 100 / n, periods = Math.round(n * years);
        var bal = p, totW = 0, totI = 0, depPeriod = 0, k, interest, taken;
        for (k = 1; k <= periods; k++) {
          interest = bal * i; bal += interest; totI += interest;
          taken = Math.min(w, bal); bal -= taken; totW += taken;
          if (bal <= 0) { bal = 0; depPeriod = k; break; }
        }
        return { state: "ok", value: bal, principal: p, rate: rate, years: years, n: n, withdrawal: w, totW: totW, totI: totI, depPeriod: depPeriod, periods: periods };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var freq = r.n === 1 ? "co roku" : r.n === 2 ? "co pół roku" : r.n === 4 ? "co kwartał" : r.n === 12 ? "co miesiąc" : "co okres";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " przy " + fmtPct(r.rate) + " rocznie, wypłacając " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", kończy się w roku " + Math.ceil(r.depPeriod / r.n) + " \u2014 potem nie ma już czego wypłacać. Łącznie wypłacono " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " przy " + fmtPct(r.rate) + " rocznie, wypłacając " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", zostaje " + fmtNum(r.value, 2) + " po " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "lat") +
            ". Wypłacono " + fmtNum(r.totW, 2) + " po drodze.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Zarobione odsetki: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Kwota początkowa: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący zarobione odsetki " + fmtNum(r.totI, 2) + " wobec kwoty początkowej " + fmtNum(r.principal, 2));
        var rows = [
          ["Kwota początkowa", fmtNum(r.principal, 2)],
          ["Zarobione odsetki", fmtNum(r.totI, 2)],
          ["Łącznie wypłacono", fmtNum(r.totW, 2)],
          ["Saldo końcowe (Twój wynik)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Pieniądze się kończą", "Rok " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Wiek w latach", min: 10, max: 100 }, { id: "weight", label: "Waga w kilogramach", min: 30, max: 300 }, { id: "height", label: "Wzrost w centymetrach", min: 100, max: 250 }],
          "Wpisz swój wiek, wagę i wzrost, a Twój wiek metaboliczny pojawi się tutaj \u2014 bez przycisku.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CTkanka tłuszczowa\u201D musi być procentem między 1 a 70 albo pole musi zostać puste. Sprawdź wartość i spróbuj ponownie." };
        }
        var c = 10 * w + 6.25 * h + (sex === "female" ? -161 : 5);
        var bmr, method;
        if (bf !== null) { bmr = 370 + 21.6 * (w * (1 - bf / 100)); method = "katch"; }
        else { bmr = c - 5 * age; method = "msj"; }
        var rawAge = (c - bmr) / 5;
        var met = roundHalfUp(Math.max(10, Math.min(90, rawAge)), 0);
        return { state: "ok", value: met, bmr: bmr, age: age, sex: sex, bf: bf, method: method, weight: w, height: h };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var diff = r.value - r.age;
        var diffText = diff === 0 ? "taki sam jak Twój rzeczywisty wiek" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " rok " : " lat ") + (diff > 0 ? "starszy niż Twój rzeczywisty wiek" : "młodszy niż Twój rzeczywisty wiek");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Twoje spalanie spoczynkowe (BMR) wynosi około " + fmtNum(r.bmr, 0) + " kalorii dziennie. Na krzywej wieku Mifflin-St Jeor jest to spalanie " +
            fmtNum(r.value, 0) + "-latka o Twojej budowie, więc Twój wiek metaboliczny wynosi około " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". To tylko szacunek, nie pomiar medyczny."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Wiek metaboliczny: " + fmtNum(r.value, 0) + " lat";
        ctx.legendB.textContent = "Twój rzeczywisty wiek: " + fmtNum(r.age, 0) + " lat";
        ctx.bar.setAttribute("aria-label", "Pasek pokazujący wiek metaboliczny " + fmtNum(r.value, 0) + " w skali do 90 lat");
        renderTable(ctx.breakBody, [
          ["Twój rzeczywisty wiek", fmtNum(r.age, 0) + " lat"],
          ["Spalanie spoczynkowe (BMR)", fmtNum(r.bmr, 0) + " kalorii dziennie"],
          ["Metoda BMR", r.method === "katch" ? "Katch-McArdle (używa Twojej tkanki tłuszczowej)" : "Równanie Mifflin-St Jeor"],
          ["Wiek metaboliczny (Twój wynik)", fmtNum(r.value, 0) + " lat"],
          ["W porównaniu z rzeczywistym wiekiem", diff === 0 ? "Taki sam" : Math.abs(diff) + (Math.abs(diff) === 1 ? " rok " : " lat ") + (diff > 0 ? "older" : "younger")]
        ]);
      }
    };

