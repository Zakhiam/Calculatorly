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
fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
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
sentenceText: fmtNum(r.principal, 2) + " wächst auf " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") +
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
" über " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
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
" über " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr."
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
sentenceText: "Ihre Ersparnisse könnten wert sein " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") +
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
fmtNum(r.target, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + " zu " + fmtNum(r.rate, 2) + "% pro Jahr, in Ihrer eigenen Währung."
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
" an einfachen Zinsen zu " + fmtNum(r.rate, 2) + "% pro Jahr für " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + ", in Ihrer eigenen Währung."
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
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Anzahl der Aktien", min: 0, allowZero: false }, { id: "price", label: "Aktienkurs", min: 0, allowZero: false }, { id: "div", label: "Jährliche Dividende pro Aktie", min: 0 }, { id: "divgrowth", label: "Dividendenwachstum pro Jahr", min: -90, max: 100 }, { id: "pricegrowth", label: "Aktienkurswachstum pro Jahr", min: -90, max: 100 }, { id: "years", label: "Jahre", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Dividendensteuersatz", min: 0, max: 100 }],
          "Geben Sie Aktien, Kurs, Dividende und Jahre ein, und die Projektion erscheint hier \u2014 keine Schaltfläche nötig.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CJahre\u201D muss eine ganze Anzahl von Jahren sein, weil Dividenden hier einmal im Jahr gezahlt werden. Bitte geben Sie eine ganze Zahl ein." };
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
          sentenceText: fmtNum(r.startShares, 2) + " Aktien, gekauft für " + fmtNum(r.startValue, 2) + ", könnten in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahren") + " " + fmtNum(r.value, 2) + " wert sein und dabei " + fmtNum(r.totalDiv, 2) +
            " an Dividenden nach Steuer zahlen, in Ihrer eigenen Währung. Dividenden und Kurse sind Ihre eigenen Annahmen, kein Versprechen."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Wertzuwachs: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Startwert: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Balken zeigt Wertzuwachs " + fmtNum(growth, 2) + " vom Endwert " + fmtNum(r.value, 2));
        var rows = [
          ["Startwert (" + fmtNum(r.startShares, 2) + " Aktien zu " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Erhaltene Dividenden insgesamt (nach Steuer)", fmtNum(r.totalDiv, 2)],
          ["Aktien am Ende", fmtNum(r.endShares, 2)],
          ["Aktienkurs am Ende", fmtNum(r.endPrice, 2)],
          ["Endwert des Portfolios (Ihr Ergebnis)", fmtNum(r.value, 2)],
          ["Dividendeneinkommen im letzten Jahr (vor Steuer)", fmtNum(r.finalYearDiv, 2)],
          ["Rendite auf die Kosten (Dividende des letzten Jahres \u00F7 Startwert)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Jahr " + row.year + " Dividende (nach Steuer)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Jährliche Dividende pro Aktie", min: 0 }, { id: "price", label: "Aktienkurs", min: 0, allowZero: false }],
          "Geben Sie die jährliche Dividende pro Aktie und den Aktienkurs ein, und die Rendite erscheint hier \u2014 keine Schaltfläche nötig.");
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
          sentenceText: "Eine Dividende von " + fmtNum(r.div, 2) + " pro Jahr auf eine Aktie mit einem Kurs von " + fmtNum(r.price, 2) +
            " ergibt eine Dividendenrendite von " + fmtPct(r.value) + ". Einhundert Aktien würden " + fmtNum(r.yearly100, 2) +
            " pro Jahr zahlen, etwa " + fmtNum(r.monthly100, 2) + " pro Monat, in Ihrer eigenen Währung."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Dividendenrendite: " + fmtPct(r.value);
        ctx.legendB.textContent = "Aktienkurs: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Balken zeigt eine Dividendenrendite von " + fmtPct(r.value) + " auf einer Skala bis 10%");
        var rows = [
          ["Jährliche Dividende pro Aktie", fmtNum(r.div, 2)],
          ["Aktienkurs", fmtNum(r.price, 2)],
          ["Dividendenrendite (Ihr Ergebnis)", fmtPct(r.value)],
          ["Jährliche Dividende aus 100 Aktien", fmtNum(r.yearly100, 2)],
          ["Durchschnittliches Monatseinkommen aus 100 Aktien", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividende pro Aktie, die für eine Rendite von " + target + "% bei diesem Kurs nötig ist", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Dividendenbetrag", min: 0, allowZero: false }],
          "Geben Sie den Dividendenbetrag ein und wählen Sie Land und Sätze, und die Steuer erscheint hier \u2014 keine Schaltfläche nötig.");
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
            sentenceText: "Die US-Bundessteuer auf eine " + (r.qualified ? "qualifizierte" : "nicht qualifizierte") +
              " Dividende von " + fmtNum(r.amount, 2) + " zu " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", zuzüglich der 3.8% Steuer auf Nettoinvestitionseinkommen," : "") +
              " beträgt " + fmtNum(r.tax, 2) + ", sodass " + fmtNum(r.after, 2) + " nach Steuer übrig bleiben, in US-Dollar. Die Steuer der Bundesstaaten ist nicht enthalten."
          });
          rows = [
            ["Dividendenbetrag", fmtNum(r.amount, 2)],
            ["Dividendenart", r.qualified ? "Qualifiziert" : "Nicht qualifiziert"],
            ["Von Ihnen gewählter Bundessatz", fmtPct(r.rate)],
            ["Bundessteuer zu diesem Satz", fmtNum(r.amount * r.rate / 100, 2)],
            ["Steuer auf Nettoinvestitionseinkommen (3.8%)", fmtNum(r.niit, 2)],
            ["Gesamte Bundessteuer (Ihr Ergebnis)", fmtNum(r.tax, 2)],
            ["Dividende nach Steuer", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Die kanadische Bundessteuer auf eine " + (r.eligible ? "anspruchsberechtigte" : "nicht anspruchsberechtigte") +
              " Dividende von " + fmtNum(r.amount, 2) + " zu einem Bundesgrenzsteuersatz von " + fmtNum(r.crate, 2) + "% beträgt " + fmtNum(r.tax, 2) +
              " nach der bundesweiten Dividendensteuergutschrift, sodass " + fmtNum(r.after, 2) + " nach Bundessteuer übrig bleiben, in kanadischen Dollar. Provinzsteuer und die Provinzgutschrift sind nicht enthalten."
          });
          rows = [
            ["Dividendenbetrag", fmtNum(r.amount, 2)],
            ["Dividendenart", r.eligible ? "Anspruchsberechtigt" : "Nicht anspruchsberechtigt"],
            ["Hochgerechneter (steuerpflichtiger) Betrag", fmtNum(r.taxable, 2)],
            ["Bundessteuer vor der Gutschrift", fmtNum(r.fed, 2)],
            ["Bundesweite Dividendensteuergutschrift", "\u2212" + fmtNum(r.credit, 2)],
            ["Netto-Bundessteuer (Ihr Ergebnis)", fmtNum(r.tax, 2)],
            ["Dividende nach Bundessteuer", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Steuer: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Sie behalten: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Balken zeigt Steuer von " + fmtNum(r.tax, 2) + " von der Dividende von " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Bootpreis", min: 0, allowZero: false },
          { id: "down", label: "Anzahlung", min: 0 },
          { id: "years", label: "Kreditlaufzeit (Jahre)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Zinssatz (eff. Jahreszins)", min: 0, max: 40 }
        ], "Geben Sie Bootpreis, Anzahlung, Laufzeit und Zinssatz ein, und die monatliche Rate erscheint hier — kein Knopf zu drücken.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Kreditlaufzeit (Jahre)“ muss eine ganze Anzahl von Jahren sein, wie 5 oder 10. Bitte geben Sie eine ganze Zahl ein." };
        if (down >= price) return { state: "invalid", message: "Die Anzahlung muss kleiner als der Bootpreis sein, sonst bleibt nichts zu leihen. Bitte geben Sie eine kleinere Anzahlung ein." };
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
          sentenceText: "Leihen von " + fmtNum(r.loan, 2) + " über " + r.years + pluralWord(r.years, " Jahr", " Jahre") + " zu " + fmtNum(r.apr, 2) + "% kostet " + fmtNum(r.value, 2) + " im Monat. Die Zinsen allein betragen " + fmtNum(r.totalInterest, 2) + ", also kostet das Boot " + fmtNum(r.totalCost, 2) + " alles inklusive Ihrer Anzahlung."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Zinsen: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Kredit getilgt: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Balken, der zeigt, dass die Zinsen " + fmtNum(ipct, 1) + " Prozent von allem ausmachen, was Sie dem Kreditgeber zahlen");
        var rows = [
          ["Bootpreis", fmtNum(r.price, 2)],
          ["Anzahlung", fmtNum(r.down, 2)],
          ["Geliehener Betrag", fmtNum(r.loan, 2)],
          ["Monatliche Rate (Ihr Ergebnis)", fmtNum(r.value, 2)],
          ["Gesamtzinsen über den Kredit", fmtNum(r.totalInterest, 2)],
          ["Summe aller Zahlungen", fmtNum(r.totalPayments, 2)],
          ["Gesamtkosten inklusive Anzahlung", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Restbetrag nach Jahr " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Kaufbetrag", min: 0, allowZero: false },
          { id: "rate", label: "Zinssatz", min: 0, max: 20 },
          { id: "years", label: "Jahre gehalten", min: 0, allowZero: false, max: 30 }
        ], "Wählen Sie eine Serie, geben Sie Betrag, Zinssatz und Haltedauer der Anleihe ein, und der Wert erscheint hier — kein Knopf zu drücken.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "„Jahre gehalten“ muss in ganzen Halbjahren sein (0.5, 1, 1.5, 2 …), weil die Zinsen für Sparanleihen alle sechs Monate hinzugefügt werden. Bitte passen Sie es an." };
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
        var name = r.series === "ee" ? "Series EE" : "Series I";
        var sentence = "Eine " + fmtNum(r.amount, 2) + " " + name + " Anleihe mit " + fmtNum(r.rate, 2) + "% wäre " + fmtNum(r.value, 2) + " nach " + fmtSci(r.years) + pluralWord(r.years, " Jahr", " Jahre") + " — " + fmtNum(r.interest, 2) + " davon sind Zinsen.";
        if (r.guaranteed) sentence += " Die Zahl nutzt die Garantie des Finanzministeriums, dass eine Series-EE-Anleihe nach 20 Jahren mindestens das Doppelte ihres Kaufpreises wert ist, weil der Zinssatz allein das nicht schafft.";
        if (r.penalty > 0) sentence += " Einlösen vor 5 Jahren würde die letzten 3 Monate Zinsen verfallen lassen, was " + fmtNum(r.redeem, 2) + " ergibt statt dessen.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Verdiente Zinsen: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Sie haben eingezahlt: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Balken, der zeigt, dass die Zinsen " + fmtNum(ipct, 1) + " Prozent des Anleihewerts");
        var rows = [
          ["Anleiheserie", name],
          ["Kaufbetrag", fmtNum(r.amount, 2)],
          ["Verwendeter Zinssatz", fmtNum(r.rate, 2) + "%"],
          ["Jahre gehalten", fmtSci(r.years)],
          ["Verdiente Zinsen", fmtNum(r.interest, 2)],
          ["Aktueller Wert (Ihr Ergebnis)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-Jahres-Verdopplungsgarantie angewendet", "Ja — Wert angehoben auf " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Wert bei Einlösung heute (3 Monate Zinsen verfallen)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Hauspreis", min: 0, allowZero: false },
          { id: "down", label: "Anzahlung", min: 0 },
          { id: "income", label: "Einkommen aus Selbstständigkeit (2-Jahres-Durchschnitt)", min: 0, allowZero: false },
          { id: "debts", label: "Monatliche Schulden", min: 0 },
          { id: "rate", label: "Zinssatz", min: 0, max: 30 },
          { id: "years", label: "Kreditlaufzeit (Jahre)", min: 0, allowZero: false, max: 40 }
        ], "Geben Sie Hauspreis, Anzahlung, Ihr durchschnittliches Einkommen aus Selbstständigkeit, Schulden, Zinssatz und Laufzeit ein, und Rate und Verhältnisse erscheinen hier — kein Knopf zu drücken.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Kreditlaufzeit (Jahre)“ muss eine ganze Anzahl von Jahren sein, wie 15 oder 30. Bitte geben Sie eine ganze Zahl ein." };
        if (down >= price) return { state: "invalid", message: "Die Anzahlung muss kleiner als der Hauspreis sein, sonst bleibt nichts zu leihen. Bitte geben Sie eine kleinere Anzahlung ein." };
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
          ? "Diese Rate liegt innerhalb der 28/43-Richtwerte, die Kreditgeber üblicherweise verwenden."
          : "Diese Rate liegt über den 28/43-Richtwerten, die Kreditgeber üblicherweise verwenden — bei diesen Zahlen ist die größte Rate innerhalb der Richtwerte " + fmtNum(r.maxPmt, 2) + ", was ein Haus um " + fmtNum(r.maxPrice, 2) + " mit Ihrer Anzahlung ermöglicht.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Die Rate auf " + fmtNum(r.loan, 2) + " zu " + fmtNum(r.rate, 2) + "% über " + r.years + " Jahre beträgt " + fmtNum(r.value, 2) + " im Monat. Gegenüber einem durchschnittlichen Monatseinkommen von " + fmtNum(r.mi, 2) + " ist das ein Front-End-Verhältnis von " + fmtNum(r.front, 2) + "% und ein Back-End-Verhältnis von " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Back-End-Verhältnis: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Üblicher Richtwert: 43%";
        ctx.bar.setAttribute("aria-label", "Balken, der das Back-End-Verhältnis " + fmtNum(r.back, 2) + " Prozent gegenüber dem Richtwert von 43 Prozent zeigt");
        renderTable(ctx.breakBody, [
          ["Hauspreis", fmtNum(r.price, 2)],
          ["Anzahlung", fmtNum(r.down, 2)],
          ["Geliehener Betrag", fmtNum(r.loan, 2)],
          ["Monatliche Rate (Ihr Ergebnis)", fmtNum(r.value, 2)],
          ["Durchschnittliches Monatseinkommen (2-Jahres-Durchschnitt ÷ 12)", fmtNum(r.mi, 2)],
          ["Front-End-Verhältnis (nur Rate)", fmtNum(r.front, 2) + "%"],
          ["Back-End-Verhältnis (Rate + Schulden)", fmtNum(r.back, 2) + "%"],
          ["Größte Rate innerhalb der 28/43-Richtwerte", fmtNum(r.maxPmt, 2)],
          ["Teuerstes Haus innerhalb der Richtwerte (mit Ihrer Anzahlung)", fmtNum(r.maxPrice, 2)],
          ["Innerhalb der 28/43-Richtwerte?", r.within ? "Ja" : "Nein"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Geben Sie oben einen Ausdruck ein — zum Beispiel 36/48, 7/4, 12:18 oder 2x+3x — und die vereinfachte Form erscheint hier. Wählen Sie zuerst, um welche Art von Ausdruck es sich handelt." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "“ ist kein Bruch, den dieses Tool lesen kann. Verwenden Sie die Form Zähler/Nenner mit ganzen Zahlen, wie 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Der Nenner eines Bruchs kann nicht 0 sein — Division durch null hat kein Ergebnis. Bitte ändern Sie die untere Zahl." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Der größte gemeinsame Teiler von " + Math.abs(num) + " und " + den + " ist " + d + ".");
          if (d > 1) steps.push("Teilen Sie Zähler und Nenner durch " + d + ": " + num + " ÷ " + d + " = " + rn + " und " + den + " ÷ " + d + " = " + rd + ".");
          else steps.push("Zähler und Nenner teilen keinen gemeinsamen Faktor größer als 1, also ist der Bruch bereits vollständig gekürzt.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Bruch";
          } else {
            kindLabel = "Gemischte Zahl";
            if (rd === 1) { result = String(rn); steps.push("Der Nenner teilt den Zähler genau, also ist die Antwort die ganze Zahl " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Der Zähler ist kleiner als der Nenner, also bleibt es ein echter Bruch: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Teilen Sie " + rn + " durch " + rd + ": das sind " + whole + " Ganze mit " + rem + " übrig, was die gemischte Zahl " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "“ ist kein Verhältnis, das dieses Tool lesen kann. Verwenden Sie die Form a:b, wie 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "“ ist kein Verhältnis, das dieses Tool lesen kann. Beide Seiten von a:b müssen Zahlen sein, wie 12:18." };
          if (b === 0) return { state: "invalid", message: "Die zweite Zahl eines Verhältnisses kann nicht 0 sein. Bitte ändern Sie sie." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Dieses Verhältnis-Tool arbeitet mit positiven Zahlen. Bitte entfernen Sie das Minuszeichen." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Multiplizieren Sie beide Seiten mit " + scale + ", um die Dezimalzahlen zu beseitigen: " + ai + ":" + bi + ".");
          steps.push("Der größte gemeinsame Teiler von " + ai + " und " + bi + " ist " + g2 + ".");
          if (g2 > 1) steps.push("Teilen Sie beide Seiten durch " + g2 + ": " + ai + " ÷ " + g2 + " = " + (ai / g2) + " und " + bi + " ÷ " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Verhältnis";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "“ ist kein algebraischer Bruch, den dieses Tool lesen kann. Verwenden Sie die Form 6x/9 — ein Term über einer ganzen Zahl." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Der Nenner eines Bruchs kann nicht 0 sein. Bitte ändern Sie ihn." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Dieses Tool vereinfacht ganzzahlige Koeffizienten. Bitte verwenden Sie eine ganze Zahl vor der Variablen." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Der größte gemeinsame Teiler von " + ci + " und " + dn + " ist " + gg + ".");
            if (gg > 1) steps.push("Teilen Sie den Koeffizienten und den Nenner durch " + gg + ": " + ci + " ÷ " + gg + " = " + (ci / gg) + " und " + dn + " ÷ " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "“ ist kein Ausdruck, den dieses Tool lesen kann. Verwenden Sie Terme wie 2x+3x oder 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "“ ist kein Ausdruck, den dieses Tool lesen kann. Verwenden Sie einfache Terme wie 2x+3x, 10x-4x oder 3x+2y — eine Variable pro Term, keine Klammern oder Potenzen." };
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
            steps.push("Gruppieren Sie die gleichen Terme — Terme mit genau demselben Variablenteil.");
            steps.push("Addieren Sie die Koeffizienten innerhalb jeder Gruppe und behalten Sie den Variablenteil unverändert.");
            if (keys.length < combined) steps.push("Gruppen, die sich zu null addieren, fallen vollständig weg.");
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
          sentenceText: r.typed + " vereinfacht sich zu " + r.result + ". Die Schritte unten zeigen genau, wie es dorthin kommt — nichts wird gerundet oder versteckt."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Vereinfacht: " + r.result;
        ctx.legendB.textContent = "Sie gaben ein: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Balken für das vereinfachte Ergebnis " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Schritt " + (ix + 1), s]; });
        rows.push([r.kindLabel + " vollständig gekürzt (Ihr Ergebnis)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };


ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0 }, { id: "contribution", label: "Jährlicher Beitrag", min: 0 }, { id: "years", label: "Jahre", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Angenommene jährliche Indexrendite", min: -100, max: 100 }, { id: "cap", label: "Obergrenze", min: 0, max: 100 }, { id: "floor", label: "Untergrenze", min: 0, max: 100 }, { id: "participation", label: "Beteiligungsquote", min: 0, max: 1000 }],
          "Geben Sie den Startbetrag, den jährlichen Beitrag, die Jahre und die Gutschriftregeln ein, und der dargestellte Wert erscheint hier \u2014 ohne Schaltfläche.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Die Untergrenze darf nicht über der Obergrenze liegen. Senken Sie die Untergrenze oder erhöhen Sie die Obergrenze, und die Darstellung erscheint hier." };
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
          sentenceText: "Mit einem gutgeschriebenen Satz von " + fmtPct(r.credited) + " pro Jahr " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " pro Jahr wächst auf " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") +
            ". Dies ist eine Darstellung, wie die Indexgutschrift funktioniert \u2014 kein Policenangebot und keine Versicherungsberatung."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Gutgeschriebenes Wachstum: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Von Ihnen eingezahltes Geld: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Balken zeigt gutgeschriebenes Wachstum " + fmtNum(r.growth, 2) + " vom Endwert " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Startbetrag", fmtNum(r.principal, 2)],
          ["Hinzugefügte Beiträge", fmtNum(r.paidIn - r.principal, 2)],
          ["Insgesamt von Ihnen eingezahlt", fmtNum(r.paidIn, 2)],
          ["Gutgeschriebenes Wachstum", fmtNum(r.growth, 2)],
          ["Gutgeschriebener Satz pro Jahr", fmtPct(r.credited)],
          ["Endwert (Ihr Ergebnis)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Geben Sie den Zielbetrag und die bekannten Zahlen ein, wählen Sie, was berechnet werden soll, und die fehlende Zahl erscheint hier \u2014 ohne Schaltfläche.";
        var gF = readNums(v, [{ id: "futureValue", label: "Ziel-Zukunftswert", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }, { id: "years", label: "Jahre", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0, allowZero: false }, { id: "years", label: "Jahre", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0, allowZero: false }, { id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Mit einem Satz von null wächst das Geld nie, daher kann die Zeit nicht berechnet werden. Geben Sie einen Satz über null ein." };
        if (fv <= p) return { state: "invalid", message: "Das Ziel liegt nicht über dem Startbetrag, daher gibt es keine Wachstumszeit zu berechnen. Geben Sie ein Ziel über dem Startbetrag ein." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "einmal pro Jahr" : r.n + " mal pro Jahr";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Um " + fmtNum(r.fv, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") + " zu " + fmtPct(r.rate) +
            " pro Jahr zu erreichen, verzinst " + nText + ", müssen Sie mit " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " wächst auf " + fmtNum(r.fv, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") +
            " nur, wenn der jährliche Satz " + fmtPct(r.rate) + ", verzinst " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " braucht " + fmtNum(r.years, 2) + " Jahre, um auf " + fmtNum(r.fv, 2) + " zu " + fmtPct(r.rate) +
            " pro Jahr zu erreichen, verzinst " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Startbetrag (Ihr Ergebnis): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Ziel-Zukunftswert: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Balken zeigt den Startbetrag " + fmtNum(r.principal, 2) + " vom Ziel-Zukunftswert " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Benötigtes Wachstum: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Startbetrag: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Balken zeigt benötigtes Wachstum " + fmtNum(r.fv - r.principal, 2) + " vom Ziel-Zukunftswert " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Ziel-Zukunftswert", fmtNum(r.fv, 2)],
          ["Startbetrag" + (r.mode === "principal" ? " (Ihr Ergebnis)" : ""), fmtNum(r.principal, 2)],
          ["Jährlicher Satz" + (r.mode === "rate" ? " (Ihr Ergebnis)" : ""), fmtPct(r.rate)],
          ["Jahre" + (r.mode === "Jahre" ? " (Ihr Ergebnis)" : ""), fmtNum(r.years, 2)],
          ["Verzinsung", r.n === 1 ? "Einmal pro Jahr" : r.n + " mal pro Jahr"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbetrag", min: 0 }, { id: "rate", label: "Jährlicher Zinssatz", min: 0, max: 100 }, { id: "years", label: "Jahre", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Entnahmebetrag pro Periode", min: 0 }],
          "Geben Sie den Startbetrag, den jährlichen Satz, die Jahre und den Entnahmebetrag ein, und der verbleibende Saldo erscheint hier \u2014 ohne Schaltfläche.");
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
        var freq = r.n === 1 ? "jedes Jahr" : r.n === 2 ? "jedes Halbjahr" : r.n === 4 ? "jedes Quartal" : r.n === 12 ? "jeden Monat" : "jede Periode";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " zu " + fmtPct(r.rate) + " pro Jahr, bei Entnahme von " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", ist im Jahr " + Math.ceil(r.depPeriod / r.n) + " aufgebraucht \u2014 danach ist nichts mehr zu entnehmen. Insgesamt entnommen: " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " zu " + fmtPct(r.rate) + " pro Jahr, bei Entnahme von " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", ergibt " + fmtNum(r.value, 2) + " nach " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "Jahr", "Jahre") +
            " Entnommen wurden " + fmtNum(r.totW, 2) + " unterwegs.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Verdiente Zinsen: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Startbetrag: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Balken zeigt verdiente Zinsen " + fmtNum(r.totI, 2) + " gegenüber einem Startbetrag von " + fmtNum(r.principal, 2));
        var rows = [
          ["Startbetrag", fmtNum(r.principal, 2)],
          ["Verdiente Zinsen", fmtNum(r.totI, 2)],
          ["Insgesamt entnommen", fmtNum(r.totW, 2)],
          ["Endsaldo (Ihr Ergebnis)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Geld aufgebraucht", "Jahr " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Alter in Jahren", min: 10, max: 100 }, { id: "weight", label: "Gewicht in Kilogramm", min: 30, max: 300 }, { id: "height", label: "Größe in Zentimetern", min: 100, max: 250 }],
          "Geben Sie Ihr Alter, Gewicht und Ihre Größe ein, und Ihr metabolisches Alter erscheint hier \u2014 ohne Schaltfläche.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CKörperfett\u201D muss ein Prozentsatz zwischen 1 und 70 sein, oder das Feld bleibt leer. Prüfen Sie die Zahl und versuchen Sie es erneut." };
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
        var diffText = diff === 0 ? "genauso hoch wie Ihr tatsächliches Alter" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " Jahr " : " Jahre ") + (diff > 0 ? "älter als Ihr tatsächliches Alter" : "jünger als Ihr tatsächliches Alter");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Ihr Ruheumsatz (BMR) beträgt etwa " + fmtNum(r.bmr, 0) + " Kalorien pro Tag. Auf der Alterskurve von Mifflin-St Jeor ist das der Umsatz eines " +
            fmtNum(r.value, 0) + "-Jährigen mit Ihrer Statur, Ihr metabolisches Alter beträgt also etwa " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Dies ist nur eine Schätzung, keine medizinische Messung."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolisches Alter: " + fmtNum(r.value, 0) + " Jahre";
        ctx.legendB.textContent = "Ihr tatsächliches Alter: " + fmtNum(r.age, 0) + " Jahre";
        ctx.bar.setAttribute("aria-label", "Balken zeigt metabolisches Alter " + fmtNum(r.value, 0) + " auf einer Skala bis 90 Jahre");
        renderTable(ctx.breakBody, [
          ["Ihr tatsächliches Alter", fmtNum(r.age, 0) + " Jahre"],
          ["Ruheumsatz (BMR)", fmtNum(r.bmr, 0) + " Kalorien pro Tag"],
          ["BMR-Methode", r.method === "katch" ? "Katch-McArdle (nutzt Ihr Körperfett)" : "Mifflin-St-Jeor-Gleichung"],
          ["Metabolisches Alter (Ihr Ergebnis)", fmtNum(r.value, 0) + " Jahre"],
          ["Verglichen mit Ihrem tatsächlichen Alter", diff === 0 ? "Gleich" : Math.abs(diff) + (Math.abs(diff) === 1 ? " Jahr " : " Jahre ") + (diff > 0 ? "älter" : "jünger")]
        ]);
      }
    };
