ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Eines der Daten ist kein echtes Kalenderdatum. Wählen Sie beide Daten aus den Kalenderfeldern." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Das Geburtsdatum muss 1900 oder später sein. Bitte wählen Sie ein späteres Datum." };
if (asof < dob) return { state: "invalid", message: "Das Geburtsdatum liegt nach dem Datum, bis zu dem Sie messen. Wählen Sie ein Geburtsdatum an oder vor diesem Datum." };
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
return r.years + (r.years === 1 ? " Jahr, " : " Jahre, ") + r.months + (r.months === 1 ? " Monat, " : " Monate, ") + r.days + (r.days === 1 ? " Tag" : " Tage");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " Jahr, " : " Jahre, ") + r.months + (r.months === 1 ? " Monat, " : " Monate, ") + r.days + (r.days === 1 ? " Tag" : " Tage");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Ihr Alter ist " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " Tage insgesamt."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Alter: " + text;
ctx.legendB.textContent = "Gelebte Tage insgesamt: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Balken zeigt Alter in Jahren " + r.years + " auf einer Skala bis 100");
renderTable(ctx.breakBody, [
["Alter (Ihr Ergebnis)", text],
["Monate gesamt", fmtNum(r.totalMonths, 0)],
["Wochen gesamt", fmtNum(r.totalWeeks, 0)],
["Tage gesamt", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Autopreis", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Zinssatz", min: 0, max: 100 }, { id: "years", label: "Laufzeit in Jahren", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Die Anzahlung darf nicht mehr sein als der Autopreis. Bitte senken Sie die Anzahlung oder erhöhen Sie den Preis." };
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
sentenceText: "Ihre Monatsrate beträgt " + fmtNum(r.value, 2) + " für die Aufnahme von " + fmtNum(r.borrowed, 2) +
" (ein Auto zum Preis von " + fmtNum(r.price, 2) + " abzüglich einer Anzahlung von " + fmtNum(r.deposit, 2) + ") über " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Gesamtzinsen: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Geliehener Betrag: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Gesamtzinsen " + fmtNum(r.interest, 2) + " von der gezahlten Summe " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Autopreis", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Geliehener Betrag", fmtNum(r.borrowed, 2)],
["Monatsrate (Ihr Ergebnis)", fmtNum(r.value, 2)],
["Gesamtzinsen", fmtNum(r.interest, 2)],
["Gezahlt gesamt über " + fmtNum(r.years, 0) + " Jahre", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Die Größe in Zentimetern muss zwischen 50 und 250 liegen. Bitte geben Sie eine Größe in diesem Bereich ein." };
if (w < 10 || w > 400) return { state: "invalid", message: "Das Gewicht in Kilogramm muss zwischen 10 und 400 liegen. Bitte geben Sie ein Gewicht in diesem Bereich ein." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Die Größe in Zoll muss zwischen 20 und 100 liegen. Bitte geben Sie eine Größe in diesem Bereich ein." };
if (w < 22 || w > 880) return { state: "invalid", message: "Das Gewicht in Pfund muss zwischen 22 und 880 liegen. Bitte geben Sie ein Gewicht in diesem Bereich ein." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "ein gesundes Gewicht" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Ihr BMI ist " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Ihr BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Gesundes Gewicht für Ihre Größe: " + fmtNum(r.low, 1) + " zu " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Balken zeigt Ihren BMI " + fmtNum(r.value, 1) + " auf einer Skala bis 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
["BMI (Ihr Ergebnis)", fmtNum(r.value, 1)],
["Category", r.cat],
["Gesunder Gewichtsbereich für Ihre Größe", fmtNum(r.low, 1) + " zu " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Gewicht in Kilogramm", min: 30, max: 300 }, { id: "height", label: "Größe in Zentimetern", min: 100, max: 250 }, { id: "age", label: "Alter in Jahren", min: 10, max: 100 }],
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
sentenceText: "Ihr Grundumsatz (BMR) beträgt etwa " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "Grundumsatz: " + fmtNum(r.value, 0) + " Kalorien pro Tag";
ctx.legendB.textContent = "Täglicher Bedarf bei leichter Aktivität: " + fmtNum(Math.round(r.value * 1.375), 0) + " Kalorien";
ctx.bar.setAttribute("aria-label", "Balken zeigt Grundumsatz " + fmtNum(r.value, 0) + " auf einer Skala bis 3,000");
renderTable(ctx.breakBody, [
["Grundumsatz in Ruhe (Ihr Ergebnis)", fmtNum(r.value, 0) + " Kalorien pro Tag"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " Kalorien pro Tag"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " Kalorien pro Tag"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " Kalorien pro Tag"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Gewicht in Kilogramm", min: 30, max: 300 }, { id: "height", label: "Größe in Zentimetern", min: 100, max: 250 }, { id: "age", label: "Alter in Jahren", min: 10, max: 100 }],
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
sentenceText: "Ihr täglicher Kalorienbedarf (TDEE) beträgt etwa " + fmtNum(r.value, 0) + " Kalorien pro Tag. Das ist Ihr Ruheumsatz von " +
fmtNum(r.bmr, 0) + " Kalorien mal ein Aktivitätsfaktor von " + r.act + ". Es ist nur eine Orientierung, kein Diätplan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Tägliche Kalorien (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Ruheverbrauch (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Balken zeigt tägliche Kalorien " + fmtNum(r.value, 0) + " auf einer Skala bis 4,000");
renderTable(ctx.breakBody, [
["Ruheverbrauch (BMR)", fmtNum(r.bmr, 0) + " Kalorien pro Tag"],
["Aktivitätsfaktor", String(r.act)],
["Tägliche Kalorien, TDEE (Ihr Ergebnis)", fmtNum(r.value, 0) + " Kalorien pro Tag"],
["Um etwa ein halbes Kilogramm pro Woche abzunehmen", fmtNum(r.value - 500, 0) + " Kalorien pro Tag"],
["Um langsam zuzunehmen", fmtNum(r.value + 500, 0) + " Kalorien pro Tag"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0 }, { id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " wächst auf " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" zu " + fmtNum(r.rate, 2) + "% pro Jahr, verzinst " + (r.n === 1 ? "einmal pro Jahr" : r.n + " mal pro Jahr") + ", in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Verdiente Zinsen: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbetrag: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt verdiente Zinsen " + fmtNum(r.interest, 2) + " vom Zukunftswert " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbetrag", fmtNum(r.principal, 2)],
["Verdiente Zinsen", fmtNum(r.interest, 2)],
["Zukunftswert (Ihr Ergebnis)", fmtNum(r.value, 2)],
["Effektiver Jahressatz", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Eines der Daten ist kein echtes Kalenderdatum. Wählen Sie beide Daten aus den Kalenderfeldern." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Beide Daten müssen zwischen 1900 und 2100 liegen. Bitte wählen Sie Daten innerhalb dieses Bereichs." };
}
var g = readNums(v, [{ id: "days", label: "Anzahl der Tage", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " Tag" : " Tage"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " Tag" : " Tage");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " Tage vor " : fmtNum(r.days, 0) + " Tage nach ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Es gibt " + betweenText + " zwischen " + fmtDateLong(r.start) + " und " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " ist " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Tage zwischen den Daten: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Balken zeigt " + betweenText + " auf einer Skala bis ein Jahr");
renderTable(ctx.breakBody, [
["Tage zwischen den beiden Daten (Ihr Ergebnis)", betweenText],
[fmtNum(r.days, 0) + " Tage nach " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " Tage vor " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Der Verkaufspreis ist " + fmtNum(r.value, 2) + " nach dem Sparen von " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% Rabatt auf den Preis von " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Verkaufspreis: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Sie sparen: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Verkaufspreis " + fmtNum(r.value, 2) + " vom vollen Preis " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Voller Preis", fmtNum(r.price, 2)],
["Rabatt (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Sie sparen", fmtNum(r.saved, 2)],
["Verkaufspreis (Ihr Ergebnis)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Erste obere Zahl", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Erste untere Zahl", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Zweite obere Zahl", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Zweite untere Zahl", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Ein Bruch darf unten keine Null haben. Ändern Sie jede untere Nullzahl in eine andere Zahl." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Brüche brauchen ganze Zahlen oben und unten. Geben Sie ganze Zahlen ein, zum Beispiel 1 über 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Sie können nicht durch einen Bruch teilen, der null wert ist. Ändern Sie den zweiten Bruch in einen, der nicht null ist." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (etwa " + fmtNum(r.value, 2) + " als Dezimalzahl)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Antwort: " + frac;
ctx.legendB.textContent = "Als Dezimalzahl: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Antwort " + frac + " als Anteil von 1");
renderTable(ctx.breakBody, [
["Erster Bruch", r.n1 + "/" + r.d1],
["Zweiter Bruch", r.n2 + "/" + r.d2],
["Antwort als Bruch (Ihr Ergebnis)", frac],
["Antwort als Dezimalzahl", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("AUD", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("AUD", r.salary) +
", berechnet ohne geltend gemachte Abzüge oder Freibeträge. Die Medicare-Abgabe ist nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Steuerfreie Grenze: A$18,200";
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("AUD", r.value) + " vom Gehalt " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("AUD", r.salary)],
["Steuerfreie Grenze", "A$18,200"],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("AUD", r.value)],
["Einkommensteuer pro Monat", fmtMoney("AUD", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Bundeseinkommensteuer beträgt " + fmtMoney("CAD", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("CAD", r.salary) +
", nach der Gutschrift für den persönlichen Grundbetrag von " + fmtMoney("CAD", r.credit) + ". Provinzsteuer ist nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Bundeseinkommensteuer: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Persönlicher Grundbetrag: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Balken zeigt Bundeseinkommensteuer " + fmtMoney("CAD", r.value) + " vom Gehalt " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("CAD", r.salary)],
["Steuer auf die Abschnitte, vor Gutschriften", fmtMoney("CAD", r.gross)],
["Persönlicher Grundbetrag", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Bundeseinkommensteuer (Ihr Ergebnis)", fmtMoney("CAD", r.value)],
["Bundessteuer pro Monat", fmtMoney("CAD", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }, { id: "code", label: "Steuercodenummer", min: 0, max: 9999 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("GBP", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("GBP", r.salary) +
", nach einem persönlichen Freibetrag von " + fmtMoney("GBP", r.pa) + " auf Steuercode " + fmtNum(r.code, 0) + "L. Die Sozialversicherung ist nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Zu versteuerndes Einkommen: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("GBP", r.value) + " vom Gehalt " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("GBP", r.salary)],
["Persönlicher Freibetrag", "\u2212" + fmtMoney("GBP", r.pa)],
["Zu versteuerndes Einkommen", fmtMoney("GBP", r.taxable)],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("GBP", r.value)],
["Einkommensteuer pro Monat", fmtMoney("GBP", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Bundeseinkommensteuer beträgt " + fmtMoney("USD", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("USD", r.salary) +
", nach dem " + fmtMoney("USD", r.ded) + " Standardabzug. Bundesstaatssteuer und FICA sind nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Bundeseinkommensteuer: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Zu versteuerndes Einkommen: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Balken zeigt Bundeseinkommensteuer " + fmtMoney("USD", r.value) + " vom Gehalt " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("USD", r.salary)],
["Standardabzug", "\u2212" + fmtMoney("USD", r.ded)],
["Zu versteuerndes Einkommen", fmtMoney("USD", r.taxable)],
["Bundeseinkommensteuer (Ihr Ergebnis)", fmtMoney("USD", r.value)],
["Bundessteuer pro Monat", fmtMoney("USD", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominaler Jahressatz", min: 0, max: 100 }],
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
sentenceText: "Die jährliche Rendite (APY) ist " + fmtPct(r.value) + " für einen Nominalzins von " + fmtNum(r.rate, 2) +
"% pro Jahr, verzinst " + (r.n === 1 ? "einmal pro Jahr" : r.n + " mal pro Jahr") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominalzins: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Balken zeigt die jährliche Rendite " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominaler Jahressatz", fmtPct(r.rate)],
["Verzinsungen pro Jahr", String(r.n)],
["Jährliche Rendite, APY (Ihr Ergebnis)", fmtPct(r.value)],
["Wozu 100 in einem Jahr wachsen", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Darlehensbetrag", min: 0 }, { id: "rate", label: "Zinssatz", min: 0, max: 100 }, { id: "years", label: "Laufzeit in Jahren", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ihre Monatsrate beträgt " + fmtNum(r.value, 2) + " für ein Darlehen von " + fmtNum(r.loan, 2) +
" über " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Gesamtzinsen: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Geliehener Betrag: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Gesamtzinsen " + fmtNum(r.interest, 2) + " von der gezahlten Summe " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Geliehener Betrag", fmtNum(r.loan, 2)],
["Monatsrate (Ihr Ergebnis)", fmtNum(r.value, 2)],
["Gesamtzinsen", fmtNum(r.interest, 2)],
["Gezahlt gesamt über " + fmtNum(r.years, 0) + " Jahre", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Darlehensbetrag", min: 0 }, { id: "rate", label: "Zinssatz", min: 0, max: 100 }, { id: "years", label: "Laufzeit in Jahren", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ihre Monatsrate beträgt " + fmtMoney(cur, r.value) + " für ein Darlehen von " + fmtMoney(cur, r.loan) +
" über " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Gesamtzinsen: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Balken zeigt Gesamtzinsen " + fmtMoney(cur, r.interest) + " von der gezahlten Summe " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Darlehensbetrag", fmtMoney(cur, r.loan)],
["Monatsrate (Ihr Ergebnis)", fmtMoney(cur, r.value)],
["Gesamtzinsen", fmtMoney(cur, r.interest)],
["Gezahlt gesamt über " + fmtNum(r.years, 0) + " Jahre", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " Zunahme" : (r.value < 0 ? " Abnahme" : " keine Änderung");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "eine Zunahme" : (r.value < 0 ? "eine Abnahme" : "keine Änderung");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Von " + fmtNum(r.a, 2) + " zu " + fmtNum(r.b, 2) + " ist " + word + " von " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Neuer Wert: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Gemessen am größeren der beiden Werte";
ctx.bar.setAttribute("aria-label", "Balken zeigt den neuen Wert " + fmtNum(r.b, 2) + " gegenüber dem alten Wert " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Alter Wert", fmtNum(r.a, 2)],
["Neuer Wert", fmtNum(r.b, 2)],
["Differenz (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Wechselgeld (Ihr Ergebnis)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% von " + fmtNum(r.b, 2) + " ist " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Ihr Ergebnis: " + fmtNum(part, 2);
ctx.legendB.textContent = "Der Rest: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt " + fmtNum(part, 2) + " von " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% von " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% von " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% von " + fmtNum(r.b, 2) + " (Ihr Ergebnis)", fmtNum(part, 2)],
["Was übrig bleibt (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Ganze Zahl", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Aktuelle Ersparnisse", min: 0 }, { id: "monthly", label: "Monatliche Ersparnis", min: 0 }, { id: "rate", label: "Jährliche Wachstumsrate, die Sie erwarten", min: 0, max: 100 }, { id: "years", label: "Jahre bis zur Rente", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Ihre Ersparnisse könnten wert sein " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" wenn sie mit " + fmtNum(r.rate, 2) + "% pro Jahr und Sie sparen " + fmtNum(r.monthly, 2) +
" pro Monat, in Ihrer eigenen Währung. Der Wachstumssatz ist Ihre eigene Annahme, kein Versprechen."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Wachstum: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Was Sie einzahlen: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Wachstum " + fmtNum(r.growth, 2) + " vom geplanten Topf " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Aktuelle Ersparnisse", fmtNum(r.current, 2)],
["Monatliche Ersparnis", fmtNum(r.monthly, 2)],
["Gesamt, was Sie einzahlen", fmtNum(r.paid, 2)],
["Wachstum bei " + fmtNum(r.rate, 2) + "% pro Jahr", fmtNum(r.growth, 2)],
["Prognostizierter Topf (Ihr Ergebnis)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }, { id: "hours", label: "Stunden pro Woche", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Gearbeitete Wochen pro Jahr", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Ihr Stundensatz beträgt " + fmtNum(r.value, 2) + " für ein Jahresgehalt von " + fmtNum(r.salary, 2) +
" zu " + fmtNum(r.hours, 0) + " Stunden pro Woche für " + fmtNum(r.weeks, 0) + " Wochen pro Jahr, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Stundensatz: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Stunden pro Jahr: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Stundensatz " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Jahresgehalt", fmtNum(r.salary, 2)],
["Stunden pro Woche", fmtNum(r.hours, 0)],
["Wochen pro Jahr", fmtNum(r.weeks, 0)],
["Stunden pro Jahr", fmtNum(r.hoursYear, 0)],
["Stundensatz (Ihr Ergebnis)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Preis vor Steuern", min: 0 }, { id: "rate", label: "Umsatzsteuersatz", min: 0, max: 100 }],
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
sentenceText: "Die zu zahlende Summe ist " + fmtNum(r.value, 2) + ": der Preis von " + fmtNum(r.price, 2) + " plus Umsatzsteuer von " +
fmtNum(r.tax, 2) + " zu " + fmtNum(r.rate, 2) + "%, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Umsatzsteuer: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Preis vor Steuern: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Umsatzsteuer " + fmtNum(r.tax, 2) + " von der Summe " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Preis vor Steuern", fmtNum(r.price, 2)],
["Umsatzsteuersatz", fmtNum(r.rate, 2) + "%"],
["Umsatzsteuer", fmtNum(r.tax, 2)],
["Zu zahlende Summe (Ihr Ergebnis)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Zielbetrag", min: 0, allowZero: false }, { id: "years", label: "Jahre zum Sparen", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }],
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
sentenceText: "Sparen " + fmtNum(r.value, 2) + " pro Monat für " + fmtNum(r.months, 0) + " Monate, um zu erreichen " +
fmtNum(r.target, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Sie zahlen ein: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Zinsen kommen dazu: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt, was Sie einzahlen " + fmtNum(r.paid, 2) + " vom Ziel " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Zielbetrag", fmtNum(r.target, 2)],
["Monatliche Ersparnis (Ihr Ergebnis)", fmtNum(r.value, 2)],
["Sparmonate", fmtNum(r.months, 0)],
["Gesamt, was Sie einzahlen", fmtNum(r.paid, 2)],
["Unterwegs verdiente Zinsen", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Diese Summe ist zu lang. Halten Sie sie unter 200 Zeichen." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Diese Summe kann nicht berechnet werden: " + (e && e.message ? e.message : "prüfen Sie die Klammern und Symbole.") + " Winkel sind in Grad, und % bedeutet Prozent (50% ist 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Diese Summe ist zu groß, um als Zahl angezeigt zu werden. Versuchen Sie kleinere Zahlen." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Winkel sind in Grad, und die Antwort wird kaufmännisch auf 10 Dezimalstellen gerundet."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Antwort: " + fmtSci(r.value);
ctx.legendB.textContent = "Summe: " + r.expr;
ctx.bar.setAttribute("aria-label", "Balken zeigt die Antwort " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Antwort (Ihr Ergebnis)", fmtSci(r.value)],
["Antwort auf 2 Dezimalstellen", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0 }, { id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Die Summe ist " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" an einfachen Zinsen zu " + fmtNum(r.rate, 2) + "% pro Jahr für " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Verdiente Zinsen: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbetrag: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Zinsen " + fmtNum(r.interest, 2) + " von der Summe " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbetrag", fmtNum(r.principal, 2)],
["Einfache Zinsen", fmtNum(r.interest, 2)],
["Gesamtbetrag (Ihr Ergebnis)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Die Standardabweichung braucht mindestens zwei Zahlen. Geben Sie zwei oder mehr Zahlen ein, getrennt durch Kommas." };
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
sentenceText: "Die Standardabweichung Ihrer " + r.nums.length + " Zahlen ist " + fmtNum(r.value, 4) +
" (Standardabweichung der Grundgesamtheit, berechnet aus dem Mittelwert von " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standardabweichung: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mittelwert: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Standardabweichung " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Wie viele Zahlen", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standardabweichung (Ihr Ergebnis)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("AUD", r.value) + " pro Jahr (" + fmtMoney("AUD", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("AUD", r.salary) + " nach Einkommensteuer und Medicare-Abgabe. Ihr Arbeitgeber zahlt außerdem " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Steuer und Abgabe abgezogen: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("AUD", r.value) + " vom Gehalt " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("AUD", r.salary)],
["Einkommensteuer", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-Abgabe (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("AUD", r.value)],
["Nettogehalt pro Monat", fmtMoney("AUD", r.monthly)],
["Superannuation, vom Arbeitgeber gezahlt (12%, zusätzlich)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("CAD", r.value) + " pro Jahr (" + fmtMoney("CAD", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("CAD", r.salary) + " nach Bundeseinkommensteuer, CPP und EI. Provinzsteuer ist nicht enthalten, und Quebec ist nicht abgedeckt."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Bundessteuer, CPP und EI abgezogen: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("CAD", r.value) + " vom Gehalt " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("CAD", r.salary)],
["Bundeseinkommensteuer", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (zweiter zusätzlicher Beitrag)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Arbeitslosenversicherung (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("CAD", r.value)],
["Nettogehalt pro Monat", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }, { id: "code", label: "Steuercodenummer", min: 0, max: 9999 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("GBP", r.value) + " pro Jahr (" + fmtMoney("GBP", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("GBP", r.salary) + " nach Einkommensteuer und Sozialversicherung, auf Steuercode " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Steuer und Sozialversicherung abgezogen: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("GBP", r.value) + " vom Gehalt " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("GBP", r.salary)],
["Einkommensteuer", "\u2212" + fmtMoney("GBP", r.tax)],
["Sozialversicherung (Klasse 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("GBP", r.value)],
["Nettogehalt pro Monat", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("USD", r.value) + " pro Jahr (" + fmtMoney("USD", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("USD", r.salary) + " nach Bundeseinkommensteuer und FICA. Bundesstaatssteuer ist nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Steuer und FICA abgezogen: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("USD", r.value) + " vom Gehalt " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("USD", r.salary)],
["Bundeseinkommensteuer", "\u2212" + fmtMoney("USD", r.fed)],
["Sozialversicherung (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus zusätzlich 0.9%, falls zutreffend)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("USD", r.value)],
["Nettogehalt pro Monat", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Eine der Zeiten ist ungültig. Stunden gehen von 0 bis 23 und Minuten von 0 bis 59." };
var g = readNums(v, [{ id: "hours", label: "Hinzuzufügende oder abzuziehende Stunden", min: 0, max: 23 }, { id: "minutes", label: "Hinzuzufügende oder abzuziehende Minuten", min: 0, max: 59 }],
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
sentenceText: "Die Zeit zwischen " + fmtClock(r.start) + " und " + fmtClock(r.end) + " ist " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " ist " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Zeit zwischen den beiden Zeiten: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Balken zeigt " + durText + " von einem ganzen Tag");
renderTable(ctx.breakBody, [
["Zeit zwischen den beiden Zeiten (Ihr Ergebnis)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Rechnungssumme", min: 0 }, { id: "tip", label: "Trinkgeldanteil", min: 0, max: 100 }, { id: "people", label: "Anzahl der Personen", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Jede der " + fmtNum(r.people, 0) + " Personen zahlen " + fmtNum(r.value, 2) + ": die Rechnung von " + fmtNum(r.bill, 2) +
" plus ein Trinkgeld von " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) ist " + fmtNum(r.total, 2) + " insgesamt, in Ihrer eigenen Währung."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Jede Person zahlt: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Trinkgeld: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt das Trinkgeld " + fmtNum(r.tipAmt, 2) + " von der Summe " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Trinkgeld (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Zu zahlende Summe", fmtNum(r.total, 2)],
["Anzahl der Personen", fmtNum(r.people, 0)],
["Jede Person zahlt (Ihr Ergebnis)", fmtNum(r.value, 2)],
["Trinkgeld pro Person", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Mehrwertsteuersatz", min: 0, max: 100 }],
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
? "Der Preis ohne Mehrwertsteuer ist " + fmtNum(r.net, 2) + ": die enthaltene Mehrwertsteuer " + fmtNum(r.gross, 2) + " zu " + fmtNum(r.rate, 2) + "% sind " + fmtNum(r.vat, 2) + "."
: "Der Preis mit Mehrwertsteuer ist " + fmtNum(r.gross, 2) + ": Mehrwertsteuer von " + fmtNum(r.vat, 2) + " zu " + fmtNum(r.rate, 2) + "% auf " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "Mehrwertsteuer: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettopreis: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt Mehrwertsteuer " + fmtNum(r.vat, 2) + " vom Bruttopreis " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettopreis (ohne Mehrwertsteuer)", fmtNum(r.net, 2)],
["Mehrwertsteuer bei " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Bruttopreis (inkl. Mehrwertsteuer)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " ist " + fmtPct(r.value) + " von " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Der Teil: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Der Rest des Ganzen: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt " + fmtNum(r.a, 2) + " als " + fmtPct(r.value) + " von " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Ganze Zahl", fmtNum(r.b, 2)],
["Anteil (Ihr Ergebnis)", fmtPct(r.value)],
["Rest des Ganzen (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
