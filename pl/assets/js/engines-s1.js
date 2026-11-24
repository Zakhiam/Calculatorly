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
return r.years + (r.years === 1 ? " rok, " : " lat, ") + r.months + (r.months === 1 ? " miesiąc, " : " miesięcy, ") + r.days + (r.days === 1 ? "  dzień" : "  dni");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " rok, " : " lat, ") + r.months + (r.months === 1 ? " miesiąc, " : " miesięcy, ") + r.days + (r.days === 1 ? "  dzień" : "  dni");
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
"  (samochód w cenie " + fmtNum(r.price, 2) + " minus depozyt w wysokości " + fmtNum(r.deposit, 2) + ") przez " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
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
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? "  cm" : " w")],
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
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + "  kalorii dziennie";
ctx.legendB.textContent = "Dzienne zapotrzebowanie przy lekkiej aktywności: " + fmtNum(Math.round(r.value * 1.375), 0) + "  kalorie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący BMR " + fmtNum(r.value, 0) + " w skali do 3,000");
renderTable(ctx.breakBody, [
["BMR w spoczynku (Twój wynik)", fmtNum(r.value, 0) + "  kalorii dziennie"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + "  kalorii dziennie"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + "  kalorii dziennie"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + "  kalorii dziennie"]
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
sentenceText: "Twoje dzienne zapotrzebowanie na kalorie (TDEE) to około " + fmtNum(r.value, 0) + "  kalorii dziennie. To Twoje spoczynkowe spalanie " +
fmtNum(r.bmr, 0) + "  kalorii razy współczynnik aktywności " + r.act + ". To tylko wskazówka, a nie plan diety."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Dzienne kalorie (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Spalanie spoczynkowe (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący dzienne kalorie " + fmtNum(r.value, 0) + " w skali do 4,000");
renderTable(ctx.breakBody, [
["Spalanie spoczynkowe (BMR)", fmtNum(r.bmr, 0) + "  kalorii dziennie"],
["Współczynnik aktywności", String(r.act)],
["Dzienne kalorie, TDEE (Twój wynik)", fmtNum(r.value, 0) + "  kalorii dziennie"],
["Aby stracić około pół kilograma tygodniowo", fmtNum(r.value - 500, 0) + "  kalorii dziennie"],
["Aby powoli przytyć", fmtNum(r.value + 500, 0) + "  kalorii dziennie"]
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
sentenceText: fmtNum(r.principal, 2) + " rośnie do " + fmtNum(r.value, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
"  przy " + fmtNum(r.rate, 2) + "% rocznie, kapitalizowane " + (r.n === 1 ? "raz w roku" : r.n + " razy w roku") + ", w Twojej własnej walucie."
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
format: function (r) { return r.value + (r.value === 1 ? "  dzień" : "  dni"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? "  dzień" : "  dni");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + "  dni przed " : fmtNum(r.days, 0) + "  dni po ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Jest " + betweenText + "  między " + fmtDateLong(r.start) + "  i " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " do " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dni między datami: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + betweenText + " w skali do jednego roku");
renderTable(ctx.breakBody, [
["Dni między dwiema datami (Twój wynik)", betweenText],
[fmtNum(r.days, 0) + "  dni po " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + "  dni przed " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Cena sprzedaży to " + fmtNum(r.value, 2) + "  po zaoszczędzeniu " + fmtNum(r.saved, 2) +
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + "  (około " + fmtNum(r.value, 2) + "  jako liczba dziesiętna)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Odpowiedź: " + frac;
ctx.legendB.textContent = "Jako liczba dziesiętna: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący odpowiedź " + frac + "  jako udział z 1");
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("AUD", r.value) + "  rocznie od pensji " + fmtMoney("AUD", r.salary) +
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
sentenceText: "Twój federalny podatek dochodowy to " + fmtMoney("CAD", r.value) + "  rocznie od pensji " + fmtMoney("CAD", r.salary) +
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("GBP", r.value) + "  rocznie od pensji " + fmtMoney("GBP", r.salary) +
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
sentenceText: "Twój federalny podatek dochodowy to " + fmtMoney("USD", r.value) + "  rocznie od pensji " + fmtMoney("USD", r.salary) +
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
" przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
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
" przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  przy " + fmtNum(r.rate, 2) + "% rocznie."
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
ctx.bar.setAttribute("aria-label", "Pasek pokazujący nową wartość " + fmtNum(r.b, 2) + "  wobec starej wartości " + fmtNum(r.a, 2));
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
[fmtNum(r.a, 2) + "% z " + fmtNum(r.b, 2) + "  (Twój wynik)", fmtNum(part, 2)],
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
sentenceText: "Twoje oszczędności mogą być warte " + fmtNum(r.value, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" jeśli rosną przy " + fmtNum(r.rate, 2) + "% rocznie, a oszczędzasz " + fmtNum(r.monthly, 2) +
"  miesięcznie, w Twojej własnej walucie. Stopa wzrostu to Twoje własne założenie, a nie obietnica."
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
"  przy " + fmtNum(r.hours, 0) + " godzin tygodniowo przez " + fmtNum(r.weeks, 0) + " tygodni rocznie, w Twojej własnej walucie."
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
fmtNum(r.tax, 2) + "  przy " + fmtNum(r.rate, 2) + "%, w Twojej własnej walucie."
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
sentenceText: "Zaoszczędź " + fmtNum(r.value, 2) + "  miesięcznie dla " + fmtNum(r.months, 0) + " miesięcy, aby osiągnąć " +
fmtNum(r.target, 2) + " w " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  przy " + fmtNum(r.rate, 2) + "% rocznie, w Twojej własnej walucie."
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
return { state: "invalid", message: "Tej sumy nie można obliczyć: " + (e && e.message ? e.message : "sprawdź nawiasy i symbole.") + "  Kąty są w stopniach, a % oznacza procent (50% to 0.5)." };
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
" odsetek prostych przy " + fmtNum(r.rate, 2) + "% rocznie przez " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", w Twojej własnej walucie."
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
"  (odchylenie standardowe populacji, obliczone ze średniej " + fmtNum(r.mean, 4) + ")."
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("AUD", r.value) + "  rocznie (" + fmtMoney("AUD", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("AUD", r.salary) + "  po podatku dochodowym i opłacie Medicare. Twój pracodawca płaci też " +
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("CAD", r.value) + "  rocznie (" + fmtMoney("CAD", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("CAD", r.salary) + "  po federalnym podatku dochodowym, CPP i EI. Podatek prowincjonalny nie jest wliczony, a Quebec nie jest objęty."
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("GBP", r.value) + "  rocznie (" + fmtMoney("GBP", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("GBP", r.salary) + "  po podatku dochodowym i ubezpieczeniu społecznym, na kodzie podatkowym " + fmtNum(r.code, 0) + "L."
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("USD", r.value) + "  rocznie (" + fmtMoney("USD", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("USD", r.salary) + "  po federalnym podatku dochodowym i FICA. Podatek stanowy nie jest wliczony."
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
sentenceText: "Czas między " + fmtClock(r.start) + "  i " + fmtClock(r.end) + " do " + durText +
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
? "Cena bez VAT to " + fmtNum(r.net, 2) + ": VAT wewnątrz " + fmtNum(r.gross, 2) + "  przy " + fmtNum(r.rate, 2) + "% to " + fmtNum(r.vat, 2) + "."
: "Cena z VAT to " + fmtNum(r.gross, 2) + ": VAT w wysokości " + fmtNum(r.vat, 2) + "  przy " + fmtNum(r.rate, 2) + "% od " + fmtNum(r.net, 2) + ".";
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
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + fmtNum(r.a, 2) + "  jako " + fmtPct(r.value) + " z " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Liczba całkowita", fmtNum(r.b, 2)],
["Udział (Twój wynik)", fmtPct(r.value)],
["Reszta całości (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
