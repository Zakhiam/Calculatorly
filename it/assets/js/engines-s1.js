ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Una delle date non è una data di calendario reale. Scegli entrambe le date dalle caselle del calendario." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "La data di nascita deve essere nel 1900 o dopo. Per favore scegli una data successiva." };
if (asof < dob) return { state: "invalid", message: "La data di nascita è dopo la data a cui stai misurando. Scegli una data di nascita alla data o prima di quella data." };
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
return r.years + (r.years === 1 ? " anno, " : " anni, ") + r.months + (r.months === 1 ? " mese, " : " mesi, ") + r.days + (r.days === 1 ? " giorno" : " giorni");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " anno, " : " anni, ") + r.months + (r.months === 1 ? " mese, " : " mesi, ") + r.days + (r.days === 1 ? " giorno" : " giorni");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "La tua età è " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " giorni in totale."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Età: " + text;
ctx.legendB.textContent = "Giorni totali vissuti: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'età in anni " + r.years + " su una scala a 100");
renderTable(ctx.breakBody, [
["Età (il tuo risultato)", text],
["Mesi totali", fmtNum(r.totalMonths, 0)],
["Settimane totali", fmtNum(r.totalWeeks, 0)],
["Giorni totali", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prezzo dell'auto", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Tasso di interesse", min: 0, max: 100 }, { id: "years", label: "Durata in anni", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "L'anticipo non può essere più del prezzo dell'auto. Per favore abbassa l'anticipo o alza il prezzo." };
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
sentenceText: "La tua rata mensile è " + fmtNum(r.value, 2) + " per prendere in prestito " + fmtNum(r.borrowed, 2) +
" (un'auto al prezzo di " + fmtNum(r.price, 2) + " meno un anticipo di " + fmtNum(r.deposit, 2) + ") in " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + " a " + fmtNum(r.rate, 2) + "% all'anno, nella tua valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interessi totali: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Importo preso in prestito: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi totali " + fmtNum(r.interest, 2) + " sul totale pagato " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Prezzo dell'auto", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Importo preso in prestito", fmtNum(r.borrowed, 2)],
["Rata mensile (il tuo risultato)", fmtNum(r.value, 2)],
["Interessi totali", fmtNum(r.interest, 2)],
["Totale pagato in " + fmtNum(r.years, 0) + " anni", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "L'altezza in centimetri deve essere tra 50 e 250. Per favore inserisci un'altezza in quell'intervallo." };
if (w < 10 || w > 400) return { state: "invalid", message: "Il peso in chilogrammi deve essere tra 10 e 400. Per favore inserisci un peso in quell'intervallo." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "L'altezza in pollici deve essere tra 20 e 100. Per favore inserisci un'altezza in quell'intervallo." };
if (w < 22 || w > 880) return { state: "invalid", message: "Il peso in libbre deve essere tra 22 e 880. Per favore inserisci un peso in quell'intervallo." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "un peso sano" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Il tuo BMI è " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Il tuo BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Peso sano per la tua altezza: " + fmtNum(r.low, 1) + " a " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Barra che mostra il tuo BMI " + fmtNum(r.value, 1) + " su una scala a 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
["BMI (il tuo risultato)", fmtNum(r.value, 1)],
["Category", r.cat],
["Intervallo di peso sano per la tua altezza", fmtNum(r.low, 1) + " a " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso in chilogrammi", min: 30, max: 300 }, { id: "height", label: "Altezza in centimetri", min: 100, max: 250 }, { id: "age", label: "Età in anni", min: 10, max: 100 }],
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
sentenceText: "Il tuo tasso metabolico basale (BMR) è circa " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " calorie al giorno";
ctx.legendB.textContent = "Fabbisogno giornaliero con attività leggera: " + fmtNum(Math.round(r.value * 1.375), 0) + " calorie";
ctx.bar.setAttribute("aria-label", "Barra che mostra il BMR " + fmtNum(r.value, 0) + " su una scala a 3,000");
renderTable(ctx.breakBody, [
["BMR a riposo (il tuo risultato)", fmtNum(r.value, 0) + " calorie al giorno"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calorie al giorno"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calorie al giorno"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calorie al giorno"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso in chilogrammi", min: 30, max: 300 }, { id: "height", label: "Altezza in centimetri", min: 100, max: 250 }, { id: "age", label: "Età in anni", min: 10, max: 100 }],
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
sentenceText: "Il tuo fabbisogno calorico giornaliero (TDEE) è circa " + fmtNum(r.value, 0) + " calorie al giorno. È il tuo consumo a riposo di " +
fmtNum(r.bmr, 0) + " calorie per un fattore di attività di " + r.act + ". È solo una guida, non un piano dietetico."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Calorie giornaliere (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Consumo a riposo (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Barra che mostra le calorie giornaliere " + fmtNum(r.value, 0) + " su una scala a 4,000");
renderTable(ctx.breakBody, [
["Consumo a riposo (BMR)", fmtNum(r.bmr, 0) + " calorie al giorno"],
["Fattore di attività", String(r.act)],
["Calorie giornaliere, TDEE (il tuo risultato)", fmtNum(r.value, 0) + " calorie al giorno"],
["Per perdere circa mezzo chilogrammo a settimana", fmtNum(r.value - 500, 0) + " calorie al giorno"],
["Per aumentare di peso lentamente", fmtNum(r.value + 500, 0) + " calorie al giorno"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0 }, { id: "rate", label: "Tasso di interesse annuale", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " cresce a " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") +
" a " + fmtNum(r.rate, 2) + "% all'anno, capitalizzato " + (r.n === 1 ? "una volta all'anno" : r.n + " volte all'anno") + ", nella tua valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interessi guadagnati: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Importo iniziale: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi guadagnati " + fmtNum(r.interest, 2) + " sul valore futuro " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Importo iniziale", fmtNum(r.principal, 2)],
["Interessi guadagnati", fmtNum(r.interest, 2)],
["Valore futuro (il tuo risultato)", fmtNum(r.value, 2)],
["Tasso annuale effettivo", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Una delle date non è una data di calendario reale. Scegli entrambe le date dalle caselle del calendario." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Entrambe le date devono essere tra il 1900 e il 2100. Per favore scegli date dentro quell'intervallo." };
}
var g = readNums(v, [{ id: "days", label: "Numero di giorni", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " giorno" : " giorni"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " giorno" : " giorni");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " giorni prima " : fmtNum(r.days, 0) + " giorni dopo ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Ci sono " + betweenText + " tra " + fmtDateLong(r.start) + " e " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " è " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Giorni tra le date: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra che mostra " + betweenText + " su una scala a un anno");
renderTable(ctx.breakBody, [
["Giorni tra le due date (il tuo risultato)", betweenText],
[fmtNum(r.days, 0) + " giorni dopo " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " giorni prima " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Il prezzo in saldo è " + fmtNum(r.value, 2) + " dopo aver risparmiato " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% di sconto sul prezzo di " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Prezzo in saldo: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Risparmi: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra il prezzo in saldo " + fmtNum(r.value, 2) + " sul prezzo intero " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Prezzo intero", fmtNum(r.price, 2)],
["Sconto (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Risparmi", fmtNum(r.saved, 2)],
["Prezzo in saldo (il tuo risultato)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Primo numero superiore", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Primo numero inferiore", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Secondo numero superiore", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Secondo numero inferiore", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Una frazione non può avere zero in basso. Cambia qualsiasi numero inferiore zero con un altro numero." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Le frazioni hanno bisogno di numeri interi in alto e in basso. Digita numeri interi, per esempio 1 su 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Non puoi dividere per una frazione che vale zero. Cambia la seconda frazione con una che non è zero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (circa " + fmtNum(r.value, 2) + " come decimale)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Risposta: " + frac;
ctx.legendB.textContent = "Come decimale: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra la risposta " + frac + " come quota di 1");
renderTable(ctx.breakBody, [
["Prima frazione", r.n1 + "/" + r.d1],
["Seconda frazione", r.n2 + "/" + r.d2],
["Risposta come frazione (il tuo risultato)", frac],
["Risposta come decimale", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("AUD", r.value) + " all'anno su uno stipendio di " + fmtMoney("AUD", r.salary) +
", calcolato senza deduzioni o compensazioni richieste. Il prelievo Medicare non è incluso."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Soglia esente da imposte: A$18,200";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("AUD", r.value) + " sullo stipendio " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("AUD", r.salary)],
["Soglia esente da imposte", "A$18,200"],
["Imposta sul reddito (il tuo risultato)", fmtMoney("AUD", r.value)],
["Imposta sul reddito al mese", fmtMoney("AUD", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta federale sul reddito è " + fmtMoney("CAD", r.value) + " all'anno su uno stipendio di " + fmtMoney("CAD", r.salary) +
", dopo il credito dell'importo personale di base di " + fmtMoney("CAD", r.credit) + ". L'imposta provinciale non è inclusa."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta federale sul reddito: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Importo personale di base: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta federale sul reddito " + fmtMoney("CAD", r.value) + " sullo stipendio " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("CAD", r.salary)],
["Imposta sulle fasce, prima dei crediti", fmtMoney("CAD", r.gross)],
["Importo personale di base", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Imposta federale sul reddito (il tuo risultato)", fmtMoney("CAD", r.value)],
["Imposta federale al mese", fmtMoney("CAD", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }, { id: "code", label: "Numero di codice fiscale", min: 0, max: 9999 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("GBP", r.value) + " all'anno su uno stipendio di " + fmtMoney("GBP", r.salary) +
", dopo un'indennità personale di " + fmtMoney("GBP", r.pa) + " sul codice fiscale " + fmtNum(r.code, 0) + "L. La National Insurance non è inclusa."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Reddito imponibile: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("GBP", r.value) + " sullo stipendio " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("GBP", r.salary)],
["Indennità personale", "\u2212" + fmtMoney("GBP", r.pa)],
["Reddito imponibile", fmtMoney("GBP", r.taxable)],
["Imposta sul reddito (il tuo risultato)", fmtMoney("GBP", r.value)],
["Imposta sul reddito al mese", fmtMoney("GBP", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta federale sul reddito è " + fmtMoney("USD", r.value) + " all'anno su uno stipendio di " + fmtMoney("USD", r.salary) +
", dopo il " + fmtMoney("USD", r.ded) + " deduzione standard. L'imposta statale e FICA non sono incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta federale sul reddito: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Reddito imponibile: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta federale sul reddito " + fmtMoney("USD", r.value) + " sullo stipendio " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("USD", r.salary)],
["Deduzione standard", "\u2212" + fmtMoney("USD", r.ded)],
["Reddito imponibile", fmtMoney("USD", r.taxable)],
["Imposta federale sul reddito (il tuo risultato)", fmtMoney("USD", r.value)],
["Imposta federale al mese", fmtMoney("USD", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Tasso nominale annuale", min: 0, max: 100 }],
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
sentenceText: "Il rendimento annuale (APY) è " + fmtPct(r.value) + " per un tasso nominale del " + fmtNum(r.rate, 2) +
"% all'anno capitalizzato " + (r.n === 1 ? "una volta all'anno" : r.n + " volte all'anno") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Tasso nominale: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Barra che mostra il rendimento annuale " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Tasso nominale annuale", fmtPct(r.rate)],
["Volte capitalizzato all'anno", String(r.n)],
["Rendimento annuale, APY (il tuo risultato)", fmtPct(r.value)],
["A quanto crescono 100 in un anno", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Importo del prestito", min: 0 }, { id: "rate", label: "Tasso di interesse", min: 0, max: 100 }, { id: "years", label: "Durata in anni", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "La tua rata mensile è " + fmtNum(r.value, 2) + " per un prestito di " + fmtNum(r.loan, 2) +
" in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + " a " + fmtNum(r.rate, 2) + "% all'anno, nella tua valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interessi totali: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Importo preso in prestito: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi totali " + fmtNum(r.interest, 2) + " sul totale pagato " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Importo preso in prestito", fmtNum(r.loan, 2)],
["Rata mensile (il tuo risultato)", fmtNum(r.value, 2)],
["Interessi totali", fmtNum(r.interest, 2)],
["Totale pagato in " + fmtNum(r.years, 0) + " anni", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Importo del prestito", min: 0 }, { id: "rate", label: "Tasso di interesse", min: 0, max: 100 }, { id: "years", label: "Durata in anni", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "La tua rata mensile è " + fmtMoney(cur, r.value) + " per un prestito di " + fmtMoney(cur, r.loan) +
" in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + " a " + fmtNum(r.rate, 2) + "% all'anno."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interessi totali: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi totali " + fmtMoney(cur, r.interest) + " sul totale pagato " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Importo del prestito", fmtMoney(cur, r.loan)],
["Rata mensile (il tuo risultato)", fmtMoney(cur, r.value)],
["Interessi totali", fmtMoney(cur, r.interest)],
["Totale pagato in " + fmtNum(r.years, 0) + " anni", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " aumento" : (r.value < 0 ? " diminuzione" : " nessuna variazione");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "un aumento" : (r.value < 0 ? "una diminuzione" : "nessuna variazione");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Da " + fmtNum(r.a, 2) + " a " + fmtNum(r.b, 2) + " è " + word + " di " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nuovo valore: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Misurato contro il maggiore dei due valori";
ctx.bar.setAttribute("aria-label", "Barra che mostra il nuovo valore " + fmtNum(r.b, 2) + " contro il vecchio valore " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Vecchio valore", fmtNum(r.a, 2)],
["Nuovo valore", fmtNum(r.b, 2)],
["Differenza (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Variazione (il tuo risultato)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% di " + fmtNum(r.b, 2) + " è " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Il tuo risultato: " + fmtNum(part, 2);
ctx.legendB.textContent = "Il resto: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra " + fmtNum(part, 2) + " su " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% di " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% di " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% di " + fmtNum(r.b, 2) + " (il tuo risultato)", fmtNum(part, 2)],
["Cosa resta (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Numero intero", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Risparmi attuali", min: 0 }, { id: "monthly", label: "Risparmio mensile", min: 0 }, { id: "rate", label: "Tasso di crescita annuale previsto", min: 0, max: 100 }, { id: "years", label: "Anni fino alla pensione", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "I tuoi risparmi potrebbero valere " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") +
" se crescono al " + fmtNum(r.rate, 2) + "% all'anno e risparmi " + fmtNum(r.monthly, 2) +
" al mese, nella tua valuta. Il tasso di crescita è una tua ipotesi, non una promessa."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Crescita: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Quanto versi: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra la crescita " + fmtNum(r.growth, 2) + " sul monte previsto " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Risparmi attuali", fmtNum(r.current, 2)],
["Risparmio mensile", fmtNum(r.monthly, 2)],
["Totale che versi", fmtNum(r.paid, 2)],
["Crescita a " + fmtNum(r.rate, 2) + "% all'anno", fmtNum(r.growth, 2)],
["Monte previsto (il tuo risultato)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }, { id: "hours", label: "Ore a settimana", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Settimane lavorate all'anno", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "La tua tariffa oraria è " + fmtNum(r.value, 2) + " per uno stipendio annuale di " + fmtNum(r.salary, 2) +
" a " + fmtNum(r.hours, 0) + " ore a settimana per " + fmtNum(r.weeks, 0) + " settimane all'anno, nella tua valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tariffa oraria: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ore all'anno: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Barra che mostra la tariffa oraria " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Stipendio annuale", fmtNum(r.salary, 2)],
["Ore a settimana", fmtNum(r.hours, 0)],
["Settimane all'anno", fmtNum(r.weeks, 0)],
["Ore all'anno", fmtNum(r.hoursYear, 0)],
["Tariffa oraria (il tuo risultato)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prezzo prima dell'imposta", min: 0 }, { id: "rate", label: "Aliquota dell'imposta sulle vendite", min: 0, max: 100 }],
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
sentenceText: "Il totale da pagare è " + fmtNum(r.value, 2) + ": il prezzo di " + fmtNum(r.price, 2) + " più imposta sulle vendite di " +
fmtNum(r.tax, 2) + " a " + fmtNum(r.rate, 2) + "%, nella tua valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Imposta sulle vendite: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Prezzo prima dell'imposta: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sulle vendite " + fmtNum(r.tax, 2) + " sul totale " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Prezzo prima dell'imposta", fmtNum(r.price, 2)],
["Aliquota dell'imposta sulle vendite", fmtNum(r.rate, 2) + "%"],
["Imposta sulle vendite", fmtNum(r.tax, 2)],
["Totale da pagare (il tuo risultato)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Importo obiettivo", min: 0, allowZero: false }, { id: "years", label: "Anni per risparmiare", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Tasso di interesse annuale", min: 0, max: 100 }],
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
sentenceText: "Risparmia " + fmtNum(r.value, 2) + " al mese per " + fmtNum(r.months, 0) + " mesi per raggiungere " +
fmtNum(r.target, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + " a " + fmtNum(r.rate, 2) + "% all'anno, nella tua valuta."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Versi: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Gli interessi aggiungono: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra ciò che versi " + fmtNum(r.paid, 2) + " sull'obiettivo " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Importo obiettivo", fmtNum(r.target, 2)],
["Risparmio mensile (il tuo risultato)", fmtNum(r.value, 2)],
["Mesi di risparmio", fmtNum(r.months, 0)],
["Totale che versi", fmtNum(r.paid, 2)],
["Interessi guadagnati lungo il percorso", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Quella somma è troppo lunga. Tienila sotto 200 caratteri." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Quella somma non può essere calcolata: " + (e && e.message ? e.message : "controlla le parentesi e i simboli.") + " Gli angoli sono in gradi, e % significa percentuale (il 50% è 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Quella somma è troppo grande da mostrare come numero. Prova numeri più piccoli." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Gli angoli sono in gradi, e la risposta è arrotondata per eccesso a 10 cifre decimali."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Risposta: " + fmtSci(r.value);
ctx.legendB.textContent = "Somma: " + r.expr;
ctx.bar.setAttribute("aria-label", "Barra che mostra la risposta " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Risposta (il tuo risultato)", fmtSci(r.value)],
["Risposta a 2 cifre decimali", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0 }, { id: "rate", label: "Tasso di interesse annuale", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Il totale è " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " più " + fmtNum(r.interest, 2) +
" di interesse semplice a " + fmtNum(r.rate, 2) + "% all'anno per " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + ", nella tua valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interessi guadagnati: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Importo iniziale: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi " + fmtNum(r.interest, 2) + " sul totale " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Importo iniziale", fmtNum(r.principal, 2)],
["Interesse semplice", fmtNum(r.interest, 2)],
["Importo totale (il tuo risultato)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "La deviazione standard ha bisogno di almeno due numeri. Digita due o più numeri, separati da virgole." };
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
sentenceText: "La deviazione standard dei tuoi " + r.nums.length + " numeri è " + fmtNum(r.value, 4) +
" (deviazione standard della popolazione, calcolata dalla media di " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Deviazione standard: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Media: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Barra che mostra la deviazione standard " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Quanti numeri", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Deviazione standard (il tuo risultato)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("AUD", r.value) + " all'anno (" + fmtMoney("AUD", r.monthly) +
" al mese) da uno stipendio di " + fmtMoney("AUD", r.salary) + " dopo l'imposta sul reddito e il prelievo Medicare. Il tuo datore di lavoro paga anche " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Imposta e prelievo tolti: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("AUD", r.value) + " sullo stipendio " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("AUD", r.salary)],
["Imposta sul reddito", "\u2212" + fmtMoney("AUD", r.tax)],
["Prelievo Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("AUD", r.value)],
["Retribuzione netta al mese", fmtMoney("AUD", r.monthly)],
["Super pagato dal tuo datore di lavoro (12%, in più)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("CAD", r.value) + " all'anno (" + fmtMoney("CAD", r.monthly) +
" al mese) da uno stipendio di " + fmtMoney("CAD", r.salary) + " dopo l'imposta federale sul reddito, CPP ed EI. L'imposta provinciale non è inclusa, e il Quebec non è coperto."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Imposta federale, CPP ed EI tolti: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("CAD", r.value) + " sullo stipendio " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("CAD", r.salary)],
["Imposta federale sul reddito", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (secondo contributo aggiuntivo)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Assicurazione per l'impiego (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("CAD", r.value)],
["Retribuzione netta al mese", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }, { id: "code", label: "Numero di codice fiscale", min: 0, max: 9999 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("GBP", r.value) + " all'anno (" + fmtMoney("GBP", r.monthly) +
" al mese) da uno stipendio di " + fmtMoney("GBP", r.salary) + " dopo l'imposta sul reddito e la National Insurance, sul codice fiscale " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Imposta e National Insurance tolti: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("GBP", r.value) + " sullo stipendio " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("GBP", r.salary)],
["Imposta sul reddito", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Classe 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("GBP", r.value)],
["Retribuzione netta al mese", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("USD", r.value) + " all'anno (" + fmtMoney("USD", r.monthly) +
" al mese) da uno stipendio di " + fmtMoney("USD", r.salary) + " dopo l'imposta federale sul reddito e FICA. L'imposta statale non è inclusa."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Imposta e FICA tolti: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("USD", r.value) + " sullo stipendio " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("USD", r.salary)],
["Imposta federale sul reddito", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% più 0.9% extra se si applica)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("USD", r.value)],
["Retribuzione netta al mese", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Uno degli orari non è valido. Le ore vanno da 0 a 23 e i minuti da 0 a 59." };
var g = readNums(v, [{ id: "hours", label: "Ore da aggiungere o sottrarre", min: 0, max: 23 }, { id: "minutes", label: "Minuti da aggiungere o sottrarre", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "meno " : "più ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Il tempo tra " + fmtClock(r.start) + " e " + fmtClock(r.end) + " è " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " è " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tempo tra i due orari: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra che mostra " + durText + " su un'intera giornata");
renderTable(ctx.breakBody, [
["Tempo tra i due orari (il tuo risultato)", durText],
[fmtClock(r.start) + " più " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " meno " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Totale del conto", min: 0 }, { id: "tip", label: "Percentuale di mancia", min: 0, max: 100 }, { id: "people", label: "Numero di persone", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Ciascuno dei " + fmtNum(r.people, 0) + " persone pagano " + fmtNum(r.value, 2) + ": il conto di " + fmtNum(r.bill, 2) +
" più una mancia di " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) è " + fmtNum(r.total, 2) + " in totale, nella tua valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Ogni persona paga: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Mancia: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra la mancia " + fmtNum(r.tipAmt, 2) + " sul totale " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Mancia (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Totale da pagare", fmtNum(r.total, 2)],
["Numero di persone", fmtNum(r.people, 0)],
["Ogni persona paga (il tuo risultato)", fmtNum(r.value, 2)],
["Mancia per persona", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Aliquota IVA", min: 0, max: 100 }],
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
? "Il prezzo senza IVA è " + fmtNum(r.net, 2) + ": l'IVA dentro " + fmtNum(r.gross, 2) + " a " + fmtNum(r.rate, 2) + "% è " + fmtNum(r.vat, 2) + "."
: "Il prezzo con IVA è " + fmtNum(r.gross, 2) + ": IVA di " + fmtNum(r.vat, 2) + " a " + fmtNum(r.rate, 2) + "% su " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "IVA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Prezzo netto: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'IVA " + fmtNum(r.vat, 2) + " sul prezzo lordo " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Prezzo netto (senza IVA)", fmtNum(r.net, 2)],
["IVA a " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Prezzo lordo (con IVA)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " è " + fmtPct(r.value) + " di " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "La parte: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Il resto del tutto: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra " + fmtNum(r.a, 2) + " come " + fmtPct(r.value) + " di " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Numero intero", fmtNum(r.b, 2)],
["Quota (il tuo risultato)", fmtPct(r.value)],
["Resto del tutto (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

/* ---- Batch A 2026-11-25: dividend, dividend-yield, dividend-tax (Italian) ---- */
ENGINES["dividend"] = {
compute: function (v) {
var g = readNums(v, [{ id: "shares", label: "Numero di azioni", min: 0, allowZero: false }, { id: "price", label: "Prezzo dell'azione", min: 0, allowZero: false }, { id: "div", label: "Dividendo annuo per azione", min: 0 }, { id: "divgrowth", label: "Crescita del dividendo all'anno", min: -90, max: 100 }, { id: "pricegrowth", label: "Crescita del prezzo dell'azione all'anno", min: -90, max: 100 }, { id: "years", label: "Anni", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Aliquota dell'imposta sui dividendi", min: 0, max: 100 }],
"Digita azioni, prezzo, dividendo e anni e la proiezione appare qui \u2014 nessun pulsante da premere.");
if (!g.ok) return g;
var shares = g.values.shares, price = g.values.price, div = g.values.div;
var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
if (years !== Math.floor(years)) {
return { state: "invalid", message: "\u201CAnni\u201D deve essere un numero intero di anni, perché qui i dividendi sono pagati una volta all'anno. Inserisci un numero intero." };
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
sentenceText: fmtNum(r.startShares, 2) + " azioni acquistate per " + fmtNum(r.startValue, 2) + " potrebbero valere " + fmtNum(r.value, 2) +
" in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + ", pagando " + fmtNum(r.totalDiv, 2) +
" in dividendi dopo l'imposta lungo il percorso, nella tua valuta. Dividendi e prezzi sono ipotesi tue, non una promessa."
});
var growth = r.value - r.startValue;
renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
ctx.legendA.textContent = "Crescita del valore: " + fmtNum(growth, 2);
ctx.legendB.textContent = "Valore iniziale: " + fmtNum(r.startValue, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra la crescita del valore " + fmtNum(growth, 2) + " sul valore finale " + fmtNum(r.value, 2));
var rows = [
["Valore iniziale (" + fmtNum(r.startShares, 2) + " azioni a " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
["Dividendi totali ricevuti (dopo l'imposta)", fmtNum(r.totalDiv, 2)],
["Azioni alla fine", fmtNum(r.endShares, 2)],
["Prezzo dell'azione alla fine", fmtNum(r.endPrice, 2)],
["Valore finale del portafoglio (il tuo risultato)", fmtNum(r.value, 2)],
["Reddito da dividendi nell'anno finale (prima dell'imposta)", fmtNum(r.finalYearDiv, 2)],
["Rendimento sul costo (dividendo dell'anno finale \u00F7 valore iniziale)", fmtPct(r.yoc)]
];
r.rows.forEach(function (row) {
rows.push(["Dividendo dell'anno " + row.year + " (dopo l'imposta)", fmtNum(row.net, 2)]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["dividend-yield"] = {
compute: function (v) {
var g = readNums(v, [{ id: "div", label: "Dividendo annuo per azione", min: 0 }, { id: "price", label: "Prezzo dell'azione", min: 0, allowZero: false }],
"Digita il dividendo annuo per azione e il prezzo dell'azione e il rendimento appare qui \u2014 nessun pulsante da premere.");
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
sentenceText: "Un dividendo di " + fmtNum(r.div, 2) + " all'anno su un'azione con prezzo " + fmtNum(r.price, 2) +
" è un rendimento da dividendo del " + fmtPct(r.value) + ". Cento azioni pagherebbero " + fmtNum(r.yearly100, 2) +
" all'anno, circa " + fmtNum(r.monthly100, 2) + " al mese, nella tua valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Rendimento da dividendo: " + fmtPct(r.value);
ctx.legendB.textContent = "Prezzo dell'azione: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra un rendimento da dividendo del " + fmtPct(r.value) + " su una scala fino al 10%");
var rows = [
["Dividendo annuo per azione", fmtNum(r.div, 2)],
["Prezzo dell'azione", fmtNum(r.price, 2)],
["Rendimento da dividendo (il tuo risultato)", fmtPct(r.value)],
["Dividendo annuo da 100 azioni", fmtNum(r.yearly100, 2)],
["Reddito mensile medio da 100 azioni", fmtNum(r.monthly100, 2)]
];
[2, 4, 6, 8, 10].forEach(function (target) {
rows.push(["Dividendo per azione necessario per un rendimento del " + target + "% a questo prezzo", fmtNum(r.price * target / 100, 2)]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["dividend-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "amount", label: "Importo del dividendo", min: 0, allowZero: false }],
"Digita l'importo del dividendo e scegli il paese e le aliquote, e l'imposta appare qui \u2014 nessun pulsante da premere.");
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
sentenceText: "L'imposta federale statunitense su un dividendo " + (r.qualified ? " qualificato " : "non qualificato") +
"di" + fmtNum(r.amount, 2) + " al " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", più l'imposta sul reddito netto da investimenti del 3.8%," : "") +
" è " + fmtNum(r.tax, 2) + ", lasciando " + fmtNum(r.after, 2) + " dopo l'imposta, in dollari USA. L'imposta statale non è inclusa."
});
rows = [
["Importo del dividendo", fmtNum(r.amount, 2)],
["Tipo di dividendo", r.qualified ? "Qualificato" : "Non qualificato"],
["Aliquota federale che hai scelto", fmtPct(r.rate)],
["Imposta federale a quell'aliquota", fmtNum(r.amount * r.rate / 100, 2)],
["Imposta sul reddito netto da investimenti (3.8%)", fmtNum(r.niit, 2)],
["Imposta federale totale (il tuo risultato)", fmtNum(r.tax, 2)],
["Dividendo rimasto dopo l'imposta", fmtNum(r.after, 2)]
];
} else {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.tax, 2),
sentenceText: "L'imposta federale canadese su un dividendo " + (r.eligible ? " idoneo " : "non idoneo") +
"di" + fmtNum(r.amount, 2) + " a un'aliquota marginale federale del " + fmtNum(r.crate, 2) + "% è " + fmtNum(r.tax, 2) +
" dopo il credito d'imposta federale sui dividendi, lasciando " + fmtNum(r.after, 2) + " dopo l'imposta federale, in dollari canadesi. L'imposta provinciale e il credito provinciale non sono inclusi."
});
rows = [
["Importo del dividendo", fmtNum(r.amount, 2)],
["Tipo di dividendo", r.eligible ? "Idoneo" : "Non idoneo"],
["Importo maggiorato (imponibile)", fmtNum(r.taxable, 2)],
["Imposta federale prima del credito", fmtNum(r.fed, 2)],
["Credito d'imposta federale sui dividendi", "\u2212" + fmtNum(r.credit, 2)],
["Imposta federale netta (il tuo risultato)", fmtNum(r.tax, 2)],
["Dividendo rimasto dopo l'imposta federale", fmtNum(r.after, 2)]
];
}
renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
ctx.legendA.textContent = "Imposta: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Ti resta: " + fmtNum(r.after, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra un'imposta di " + fmtNum(r.tax, 2) + " sul dividendo di " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Prezzo della barca", min: 0, allowZero: false },
          { id: "down", label: "Acconto", min: 0 },
          { id: "years", label: "Durata del prestito (anni)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Tasso di interesse (TAEG)", min: 0, max: 40 }
        ], "Digita il prezzo della barca, l’acconto, la durata e il tasso e la rata mensile appare qui — nessun pulsante da premere.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«Durata del prestito (anni)» deve essere un numero intero di anni, come 5 o 10. Inserisci un numero intero." };
        if (down >= price) return { state: "invalid", message: "L’acconto deve essere inferiore al prezzo della barca, altrimenti non resta nulla da prendere in prestito. Inserisci un acconto più piccolo." };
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
          sentenceText: "Prendere in prestito " + fmtNum(r.loan, 2) + " in " + r.years + pluralWord(r.years, " anno", " anni") + " al " + fmtNum(r.apr, 2) + "% costa " + fmtNum(r.value, 2) + " al mese. I soli interessi ammontano a " + fmtNum(r.totalInterest, 2) + ", quindi la barca costa " + fmtNum(r.totalCost, 2) + " tutto compreso, acconto incluso."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Interessi: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Prestito rimborsato: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Barra che mostra che gli interessi sono il " + fmtNum(ipct, 1) + " per cento di tutto ciò che paghi al creditore");
        var rows = [
          ["Prezzo della barca", fmtNum(r.price, 2)],
          ["Acconto", fmtNum(r.down, 2)],
          ["Importo preso in prestito", fmtNum(r.loan, 2)],
          ["Rata mensile (il tuo risultato)", fmtNum(r.value, 2)],
          ["Interessi totali sul prestito", fmtNum(r.totalInterest, 2)],
          ["Totale di tutti i pagamenti", fmtNum(r.totalPayments, 2)],
          ["Costo totale, acconto incluso", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo residuo dopo l’anno " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Importo di acquisto", min: 0, allowZero: false },
          { id: "rate", label: "Tasso di interesse", min: 0, max: 20 },
          { id: "years", label: "Anni di detenzione", min: 0, allowZero: false, max: 30 }
        ], "Scegli una serie, digita l’importo, il tasso e per quanto tempo il titolo è detenuto e il valore appare qui — nessun pulsante da premere.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "«Anni di detenzione» deve essere in mezzi anni interi (0.5, 1, 1.5, 2 …) perché gli interessi dei titoli di risparmio vengono aggiunti ogni sei mesi. Per favore regolalo." };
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
        var sentence = "Un titolo " + fmtNum(r.amount, 2) + " " + name + " che rende " + fmtNum(r.rate, 2) + "% varrebbe " + fmtNum(r.value, 2) + " dopo " + fmtSci(r.years) + pluralWord(r.years, " anno", " anni") + " — " + fmtNum(r.interest, 2) + " di quello sono interessi.";
        if (r.guaranteed) sentence += " La cifra usa la garanzia del Tesoro che un titolo Series EE vale almeno il doppio del suo prezzo di acquisto a 20 anni, perché il tasso da solo non ci arriva.";
        if (r.penalty > 0) sentence += " Incassare prima di 5 anni farebbe perdere gli ultimi 3 mesi di interessi, dando " + fmtNum(r.redeem, 2) + " invece.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Interessi guadagnati: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Hai messo: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Barra che mostra che gli interessi sono il " + fmtNum(ipct, 1) + " per cento del valore del titolo");
        var rows = [
          ["Serie del titolo", name],
          ["Importo di acquisto", fmtNum(r.amount, 2)],
          ["Tasso di interesse usato", fmtNum(r.rate, 2) + "%"],
          ["Anni di detenzione", fmtSci(r.years)],
          ["Interessi guadagnati", fmtNum(r.interest, 2)],
          ["Valore attuale (il tuo risultato)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Garanzia di raddoppio a 20 anni applicata", "Sì — valore portato a " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Valore se incassato oggi (3 mesi di interessi persi)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Prezzo della casa", min: 0, allowZero: false },
          { id: "down", label: "Acconto", min: 0 },
          { id: "income", label: "Reddito da lavoro autonomo (media di 2 anni)", min: 0, allowZero: false },
          { id: "debts", label: "Debiti mensili", min: 0 },
          { id: "rate", label: "Tasso di interesse", min: 0, max: 30 },
          { id: "years", label: "Durata del prestito (anni)", min: 0, allowZero: false, max: 40 }
        ], "Digita il prezzo della casa, l’acconto, il tuo reddito medio da lavoro autonomo, i debiti, il tasso e la durata e la rata e i rapporti appaiono qui — nessun pulsante da premere.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«Durata del prestito (anni)» deve essere un numero intero di anni, come 15 o 30. Inserisci un numero intero." };
        if (down >= price) return { state: "invalid", message: "L’acconto deve essere inferiore al prezzo della casa, altrimenti non resta nulla da prendere in prestito. Inserisci un acconto più piccolo." };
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
          ? "Questa rata rientra nella guida 28/43 che i creditori usano comunemente."
          : "Questa rata è sopra la guida 28/43 che i creditori usano comunemente — con queste cifre la rata più grande dentro la guida è " + fmtNum(r.maxPmt, 2) + ", che sostiene una casa intorno a " + fmtNum(r.maxPrice, 2) + " con il tuo acconto.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "La rata su " + fmtNum(r.loan, 2) + " al " + fmtNum(r.rate, 2) + "% in " + r.years + " anni è " + fmtNum(r.value, 2) + " al mese. A fronte di un reddito mensile medio di " + fmtNum(r.mi, 2) + " è un rapporto front-end del " + fmtNum(r.front, 2) + "% e un rapporto back-end del " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Rapporto back-end: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Limite di guida comune: 43%";
        ctx.bar.setAttribute("aria-label", "Barra che mostra il rapporto back-end " + fmtNum(r.back, 2) + " per cento contro il limite di guida del 43 per cento");
        renderTable(ctx.breakBody, [
          ["Prezzo della casa", fmtNum(r.price, 2)],
          ["Acconto", fmtNum(r.down, 2)],
          ["Importo preso in prestito", fmtNum(r.loan, 2)],
          ["Rata mensile (il tuo risultato)", fmtNum(r.value, 2)],
          ["Reddito mensile medio (media di 2 anni ÷ 12)", fmtNum(r.mi, 2)],
          ["Rapporto front-end (solo rata)", fmtNum(r.front, 2) + "%"],
          ["Rapporto back-end (rata + debiti)", fmtNum(r.back, 2) + "%"],
          ["Rata più grande dentro la guida 28/43", fmtNum(r.maxPmt, 2)],
          ["Casa più costosa dentro la guida (con il tuo acconto)", fmtNum(r.maxPrice, 2)],
          ["Dentro la guida 28/43?", r.within ? "Sì" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Digita un’espressione sopra — per esempio 36/48, 7/4, 12:18 o 2x+3x — e la forma semplificata appare qui. Prima scegli che tipo di espressione è." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "» non è una frazione che questo strumento può leggere. Usa la forma numeratore/denominatore con numeri interi, come 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Il denominatore di una frazione non può essere 0 — la divisione per zero non ha risposta. Per favore cambia il numero sotto." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Il massimo comune divisore di " + Math.abs(num) + " e " + den + " è " + d + ".");
          if (d > 1) steps.push("Dividi numeratore e denominatore per " + d + ": " + num + " ÷ " + d + " = " + rn + " e " + den + " ÷ " + d + " = " + rd + ".");
          else steps.push("Numeratore e denominatore non condividono alcun fattore comune maggiore di 1, quindi la frazione è già ridotta ai minimi termini.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Frazione";
          } else {
            kindLabel = "Numero misto";
            if (rd === 1) { result = String(rn); steps.push("Il denominatore divide il numeratore esattamente, quindi la risposta è il numero intero " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Il numeratore è più piccolo del denominatore, quindi resta una frazione propria: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Dividi " + rn + " per " + rd + ": cioè " + whole + " intero con " + rem + " che resta, dando il numero misto " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "» non è un rapporto che questo strumento può leggere. Usa la forma a:b, come 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "» non è un rapporto che questo strumento può leggere. Entrambi i lati di a:b devono essere numeri, come 12:18." };
          if (b === 0) return { state: "invalid", message: "Il secondo numero di un rapporto non può essere 0. Per favore cambialo." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Questo strumento per i rapporti lavora con numeri positivi. Per favore rimuovi il segno meno." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Moltiplica entrambi i lati per " + scale + " per eliminare i decimali: " + ai + ":" + bi + ".");
          steps.push("Il massimo comune divisore di " + ai + " e " + bi + " è " + g2 + ".");
          if (g2 > 1) steps.push("Dividi entrambi i lati per " + g2 + ": " + ai + " ÷ " + g2 + " = " + (ai / g2) + " e " + bi + " ÷ " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Rapporto";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "» non è una frazione algebrica che questo strumento può leggere. Usa la forma 6x/9 — un termine sopra un numero intero." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Il denominatore di una frazione non può essere 0. Per favore cambialo." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Questo strumento semplifica coefficienti interi. Per favore usa un numero intero davanti alla variabile." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Il massimo comune divisore di " + ci + " e " + dn + " è " + gg + ".");
            if (gg > 1) steps.push("Dividi il coefficiente e il denominatore per " + gg + ": " + ci + " ÷ " + gg + " = " + (ci / gg) + " e " + dn + " ÷ " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "» non è un’espressione che questo strumento può leggere. Usa termini come 2x+3x o 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "» non è un’espressione che questo strumento può leggere. Usa termini semplici come 2x+3x, 10x-4x o 3x+2y — una variabile per termine, niente parentesi o potenze." };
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
            steps.push("Raggruppa i termini simili — termini con esattamente la stessa parte variabile.");
            steps.push("Somma i coefficienti dentro ogni gruppo e mantieni la parte variabile invariata.");
            if (keys.length < combined) steps.push("I gruppi che sommano a zero cadono completamente.");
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
          sentenceText: r.typed + " si semplifica in " + r.result + ". I passi sotto mostrano esattamente come ci arriva — niente è arrotondato o nascosto."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Semplificato: " + r.result;
        ctx.legendB.textContent = "Hai digitato: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Barra per il risultato semplificato " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Passo " + (ix + 1), s]; });
        rows.push([r.kindLabel + " ridotta ai minimi termini (il tuo risultato)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };


ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0 }, { id: "contribution", label: "Contributo annuale", min: 0 }, { id: "years", label: "Anni", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Rendimento annuo presunto dell'indice", min: -100, max: 100 }, { id: "cap", label: "Tetto", min: 0, max: 100 }, { id: "floor", label: "Pavimento", min: 0, max: 100 }, { id: "participation", label: "Tasso di partecipazione", min: 0, max: 1000 }],
          "Digita l'importo iniziale, il contributo annuale, gli anni e le regole di accredito e il valore illustrato appare qui \u2014 senza pulsante da premere.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Il pavimento non può stare sopra il tetto. Abbassa il pavimento o alza il tetto e l'illustrazione appare qui." };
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
          sentenceText: "Con un tasso accreditato del " + fmtPct(r.credited) + " all'anno, " + fmtNum(r.principal, 2) + " più " + fmtNum(r.contrib, 2) +
            " all'anno cresce fino a " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") +
            ". Questa è un'illustrazione di come funziona l'accredito indicizzato \u2014 non è un preventivo di polizza né una consulenza assicurativa."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Crescita accreditata: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Denaro che hai versato: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Barra che mostra la crescita accreditata " + fmtNum(r.growth, 2) + " del valore finale " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Importo iniziale", fmtNum(r.principal, 2)],
          ["Contributi aggiunti", fmtNum(r.paidIn - r.principal, 2)],
          ["Totale che hai versato", fmtNum(r.paidIn, 2)],
          ["Crescita accreditata", fmtNum(r.growth, 2)],
          ["Tasso accreditato ogni anno", fmtPct(r.credited)],
          ["Valore finale (il tuo risultato)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Digita l'importo obiettivo e le cifre che conosci, scegli cosa calcolare, e la cifra mancante appare qui \u2014 senza pulsante da premere.";
        var gF = readNums(v, [{ id: "futureValue", label: "Valore futuro obiettivo", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Tasso di interesse annuo", min: 0, max: 100 }, { id: "years", label: "Anni", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0, allowZero: false }, { id: "years", label: "Anni", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0, allowZero: false }, { id: "rate", label: "Tasso di interesse annuo", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Con un tasso di zero il denaro non cresce mai, quindi il tempo non può essere calcolato. Inserisci un tasso superiore a zero." };
        if (fv <= p) return { state: "invalid", message: "L'obiettivo non è sopra l'importo iniziale, quindi non c'è un tempo di crescita da calcolare. Inserisci un obiettivo sopra l'importo iniziale." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "una volta all'anno" : r.n + " volte all'anno";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Per raggiungere " + fmtNum(r.fv, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") + " al " + fmtPct(r.rate) +
            " all'anno, capitalizzato " + nText + ", devi iniziare con " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " cresce fino a " + fmtNum(r.fv, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") +
            " solo se il tasso annuo è del " + fmtPct(r.rate) + ", capitalizzato " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " ha bisogno di " + fmtNum(r.years, 2) + " anni per crescere fino a " + fmtNum(r.fv, 2) + " al " + fmtPct(r.rate) +
            " all'anno, capitalizzato " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Importo iniziale (il tuo risultato): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Valore futuro obiettivo: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo iniziale " + fmtNum(r.principal, 2) + " del valore futuro obiettivo " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Crescita necessaria: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Importo iniziale: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Barra che mostra la crescita necessaria " + fmtNum(r.fv - r.principal, 2) + " del valore futuro obiettivo " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Valore futuro obiettivo", fmtNum(r.fv, 2)],
          ["Importo iniziale" + (r.mode === "principal" ? " (il tuo risultato)" : ""), fmtNum(r.principal, 2)],
          ["Tasso annuo" + (r.mode === "rate" ? " (il tuo risultato)" : ""), fmtPct(r.rate)],
          ["Anni" + (r.mode === "anni" ? " (il tuo risultato)" : ""), fmtNum(r.years, 2)],
          ["Capitalizzazione", r.n === 1 ? "Una volta all'anno" : r.n + " volte all'anno"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Importo iniziale", min: 0 }, { id: "rate", label: "Tasso di interesse annuo", min: 0, max: 100 }, { id: "years", label: "Anni", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Importo prelevato in ogni periodo", min: 0 }],
          "Digita l'importo iniziale, il tasso annuo, gli anni e l'importo che prelevi e il saldo rimasto appare qui \u2014 senza pulsante da premere.");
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
        var freq = r.n === 1 ? "ogni anno" : r.n === 2 ? "ogni semestre" : r.n === 4 ? "ogni trimestre" : r.n === 12 ? "ogni mese" : "ogni periodo";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " al " + fmtPct(r.rate) + " all'anno, prelevando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", si esaurisce nell'anno " + Math.ceil(r.depPeriod / r.n) + " \u2014 dopo di che non resta nulla da prelevare. In totale hai prelevato " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " al " + fmtPct(r.rate) + " all'anno, prelevando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", lascia " + fmtNum(r.value, 2) + " dopo " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "anno", "anni") +
            ". Hai prelevato " + fmtNum(r.totW, 2) + " lungo il percorso.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Interessi guadagnati: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Importo iniziale: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi guadagnati " + fmtNum(r.totI, 2) + " a fronte di un importo iniziale di " + fmtNum(r.principal, 2));
        var rows = [
          ["Importo iniziale", fmtNum(r.principal, 2)],
          ["Interessi guadagnati", fmtNum(r.totI, 2)],
          ["Totale prelevato", fmtNum(r.totW, 2)],
          ["Saldo finale (il tuo risultato)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Il denaro si esaurisce", "Anno " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Età in anni", min: 10, max: 100 }, { id: "weight", label: "Peso in chilogrammi", min: 30, max: 300 }, { id: "height", label: "Altezza in centimetri", min: 100, max: 250 }],
          "Digita la tua età, peso e altezza e la tua età metabolica appare qui \u2014 senza pulsante da premere.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CGrasso corporeo\u201D deve essere una percentuale tra 1 e 70, oppure la casella deve restare vuota. Controlla la cifra e riprova." };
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
        var diffText = diff === 0 ? "la stessa della tua età reale" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " anno " : " anni ") + (diff > 0 ? "in più rispetto alla tua età reale" : "in meno rispetto alla tua età reale");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Il tuo consumo a riposo (BMR) è di circa " + fmtNum(r.bmr, 0) + " calorie al giorno. Sulla curva di età di Mifflin-St Jeor quello è il consumo di una persona di " +
            fmtNum(r.value, 0) + " anni con la tua corporatura, quindi la tua età metabolica è di circa " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". È solo una stima, non una misurazione medica."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Età metabolica: " + fmtNum(r.value, 0) + " anni";
        ctx.legendB.textContent = "La tua età reale: " + fmtNum(r.age, 0) + " anni";
        ctx.bar.setAttribute("aria-label", "Barra che mostra l'età metabolica " + fmtNum(r.value, 0) + " su una scala fino a 90 anni");
        renderTable(ctx.breakBody, [
          ["La tua età reale", fmtNum(r.age, 0) + " anni"],
          ["Consumo a riposo (BMR)", fmtNum(r.bmr, 0) + " calorie al giorno"],
          ["Metodo BMR", r.method === "katch" ? "Katch-McArdle (usa il tuo grasso corporeo)" : "Equazione di Mifflin-St Jeor"],
          ["Età metabolica (il tuo risultato)", fmtNum(r.value, 0) + " anni"],
          ["Confrontata con la tua età reale", diff === 0 ? "La stessa" : Math.abs(diff) + (Math.abs(diff) === 1 ? " anno " : " anni ") + (diff > 0 ? "in più" : "in meno")]
        ]);
      }
    };
