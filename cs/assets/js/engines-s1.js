ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Jedno z dat není skutečné kalendářní datum. Vyberte obě data z kalendářových polí." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Datum narození musí být v roce 1900 nebo později. Vyberte prosím pozdější datum." };
if (asof < dob) return { state: "invalid", message: "Datum narození je po datu, ke kterému měříte. Vyberte datum narození v tento den nebo dříve." };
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
return r.years + (r.years === 1 ? " rok, " : " let, ") + r.months + (r.months === 1 ? " měsíc, " : " měsíců, ") + r.days + (r.days === 1 ? " den" : " dnů");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " rok, " : " let, ") + r.months + (r.months === 1 ? " měsíc, " : " měsíců, ") + r.days + (r.days === 1 ? " den" : " dnů");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Váš věk je " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dnů celkem."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Věk: " + text;
ctx.legendB.textContent = "Celkový počet prožitých dnů: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující věk v letech " + r.years + " na stupnici do 100");
renderTable(ctx.breakBody, [
["Věk (váš výsledek)", text],
["Celkový počet měsíců", fmtNum(r.totalMonths, 0)],
["Celkový počet týdnů", fmtNum(r.totalWeeks, 0)],
["Celkový počet dnů", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Cena auta", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Úroková sazba", min: 0, max: 100 }, { id: "years", label: "Doba v letech", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Záloha nemůže být vyšší než cena auta. Snižte prosím zálohu nebo zvyšte cenu." };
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
sentenceText: "Vaše měsíční splátka je " + fmtNum(r.value, 2) + " za vypůjčení " + fmtNum(r.borrowed, 2) +
" (auto za cenu " + fmtNum(r.price, 2) + " minus záloha ve výši " + fmtNum(r.deposit, 2) + ") za " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Celkové úroky: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Vypůjčená částka: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celkové úroky " + fmtNum(r.interest, 2) + " z celkové zaplacené částky " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Cena auta", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Vypůjčená částka", fmtNum(r.borrowed, 2)],
["Měsíční splátka (váš výsledek)", fmtNum(r.value, 2)],
["Celkové úroky", fmtNum(r.interest, 2)],
["Celkem zaplaceno za " + fmtNum(r.years, 0) + " let", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Výška v centimetrech musí být 50 až 250. Zadejte prosím výšku v tomto rozmezí." };
if (w < 10 || w > 400) return { state: "invalid", message: "Hmotnost v kilogramech musí být 10 až 400. Zadejte prosím hmotnost v tomto rozmezí." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Výška v palcích musí být 20 až 100. Zadejte prosím výšku v tomto rozmezí." };
if (w < 22 || w > 880) return { state: "invalid", message: "Hmotnost v librách musí být 22 až 880. Zadejte prosím hmotnost v tomto rozmezí." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "zdravá hmotnost" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Vaše BMI je " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Vaše BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Zdravá hmotnost pro vaši výšku: " + fmtNum(r.low, 1) + " do " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující vaše BMI " + fmtNum(r.value, 1) + " na stupnici do 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " v")],
["BMI (váš výsledek)", fmtNum(r.value, 1)],
["Category", r.cat],
["Rozmezí zdravé hmotnosti pro vaši výšku", fmtNum(r.low, 1) + " do " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Hmotnost v kilogramech", min: 30, max: 300 }, { id: "height", label: "Výška v centimetrech", min: 100, max: 250 }, { id: "age", label: "Věk v letech", min: 10, max: 100 }],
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
sentenceText: "Váš bazální metabolismus (BMR) je asi " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalorií denně";
ctx.legendB.textContent = "Denní potřeba při lehké aktivitě: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalorií";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující BMR " + fmtNum(r.value, 0) + " na stupnici do 3,000");
renderTable(ctx.breakBody, [
["BMR v klidu (váš výsledek)", fmtNum(r.value, 0) + " kalorií denně"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalorií denně"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalorií denně"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalorií denně"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Hmotnost v kilogramech", min: 30, max: 300 }, { id: "height", label: "Výška v centimetrech", min: 100, max: 250 }, { id: "age", label: "Věk v letech", min: 10, max: 100 }],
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
sentenceText: "Vaše denní potřeba kalorií (TDEE) je asi " + fmtNum(r.value, 0) + " kalorií denně. To je váš klidový výdej ve výši " +
fmtNum(r.bmr, 0) + " kalorií krát faktor aktivity ve výši " + r.act + ". Je to pouze orientační, ne dietní plán."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Denní kalorie (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Klidový výdej (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující denní kalorie " + fmtNum(r.value, 0) + " na stupnici do 4,000");
renderTable(ctx.breakBody, [
["Klidový výdej (BMR)", fmtNum(r.bmr, 0) + " kalorií denně"],
["Faktor aktivity", String(r.act)],
["Denní kalorie, TDEE (váš výsledek)", fmtNum(r.value, 0) + " kalorií denně"],
["K hubnutí asi o půl kilogramu týdně", fmtNum(r.value - 500, 0) + " kalorií denně"],
["K pomalému přibírání na váze", fmtNum(r.value + 500, 0) + " kalorií denně"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Výchozí částka", min: 0 }, { id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " vzroste na " + fmtNum(r.value, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" v " + fmtNum(r.rate, 2) + "% ročně, složených " + (r.n === 1 ? "jednou ročně" : r.n + " krát ročně") + ", ve vaší vlastní měně."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Získané úroky: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Výchozí částka: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující získané úroky " + fmtNum(r.interest, 2) + " z budoucí hodnoty " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Výchozí částka", fmtNum(r.principal, 2)],
["Získané úroky", fmtNum(r.interest, 2)],
["Budoucí hodnota (váš výsledek)", fmtNum(r.value, 2)],
["Efektivní roční sazba", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Jedno z dat není skutečné kalendářní datum. Vyberte obě data z kalendářových polí." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Obě data musí být mezi 1900 a 2100. Vyberte prosím data v tomto rozmezí." };
}
var g = readNums(v, [{ id: "days", label: "Počet dnů", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " den" : " dnů"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " den" : " dnů");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dnů před " : fmtNum(r.days, 0) + " dnů po ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Je " + betweenText + " mezi " + fmtDateLong(r.start) + " a " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " je " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dnů mezi daty: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující " + betweenText + " na stupnici do jednoho roku");
renderTable(ctx.breakBody, [
["Dnů mezi dvěma daty (váš výsledek)", betweenText],
[fmtNum(r.days, 0) + " dnů po " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dnů před " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Prodejní cena je " + fmtNum(r.value, 2) + " po úspoře " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% z ceny " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Prodejní cena: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ušetříte: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující prodejní cenu " + fmtNum(r.value, 2) + " z plné ceny " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Plná cena", fmtNum(r.price, 2)],
["Sleva (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Ušetříte", fmtNum(r.saved, 2)],
["Prodejní cena (váš výsledek)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "První horní číslo", min: -LIMIT, max: LIMIT }, { id: "d1", label: "První dolní číslo", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Druhé horní číslo", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Druhé dolní číslo", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Zlomek nemůže mít ve jmenovateli nulu. Změňte jakékoli nulové číslo ve jmenovateli na jiné číslo." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Zlomky potřebují celá čísla nahoře i dole. Zadejte celá čísla, například 1 nad 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Nemůžete dělit zlomkem v hodnotě nula. Změňte druhý zlomek na ten, který není nula." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (asi " + fmtNum(r.value, 2) + " jako desetinné číslo)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Odpověď: " + frac;
ctx.legendB.textContent = "Jako desetinné číslo: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující odpověď " + frac + " jako podíl z 1");
renderTable(ctx.breakBody, [
["První zlomek", r.n1 + "/" + r.d1],
["Druhý zlomek", r.n2 + "/" + r.d2],
["Odpověď jako zlomek (váš výsledek)", frac],
["Odpověď jako desetinné číslo", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("AUD", r.value) + " ročně při platu ve výši " + fmtMoney("AUD", r.salary) +
", vypočteno bez uplatněných odpočtů či kompenzací. Odvod Medicare není zahrnut."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Práh osvobození od daně: A$18,200";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("AUD", r.value) + " z platu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("AUD", r.salary)],
["Práh osvobození od daně", "A$18,200"],
["Daň z příjmu (váš výsledek)", fmtMoney("AUD", r.value)],
["Daň z příjmu měsíčně", fmtMoney("AUD", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše federální daň z příjmu je " + fmtMoney("CAD", r.value) + " ročně při platu ve výši " + fmtMoney("CAD", r.salary) +
", po zápočtu základní osobní částky ve výši " + fmtMoney("CAD", r.credit) + ". Provinční daň není zahrnuta."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federální daň z příjmu: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Základní osobní částka: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující federální daň z příjmu " + fmtMoney("CAD", r.value) + " z platu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("CAD", r.salary)],
["Daň z pásem, před zápočty", fmtMoney("CAD", r.gross)],
["Základní osobní částka", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federální daň z příjmu (váš výsledek)", fmtMoney("CAD", r.value)],
["Federální daň měsíčně", fmtMoney("CAD", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }, { id: "code", label: "Číslo daňového kódu", min: 0, max: 9999 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("GBP", r.value) + " ročně při platu ve výši " + fmtMoney("GBP", r.salary) +
", po osobním odpočtu ve výši " + fmtMoney("GBP", r.pa) + " s daňovým kódem " + fmtNum(r.code, 0) + "L. Národní pojištění není zahrnuto."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Zdanitelný příjem: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("GBP", r.value) + " z platu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("GBP", r.salary)],
["Osobní sleva", "\u2212" + fmtMoney("GBP", r.pa)],
["Zdanitelný příjem", fmtMoney("GBP", r.taxable)],
["Daň z příjmu (váš výsledek)", fmtMoney("GBP", r.value)],
["Daň z příjmu měsíčně", fmtMoney("GBP", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše federální daň z příjmu je " + fmtMoney("USD", r.value) + " ročně při platu ve výši " + fmtMoney("USD", r.salary) +
", po " + fmtMoney("USD", r.ded) + " standardní odpočet. Státní daň a FICA nejsou zahrnuty."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federální daň z příjmu: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Zdanitelný příjem: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující federální daň z příjmu " + fmtMoney("USD", r.value) + " z platu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("USD", r.salary)],
["Standardní odpočet", "\u2212" + fmtMoney("USD", r.ded)],
["Zdanitelný příjem", fmtMoney("USD", r.taxable)],
["Federální daň z příjmu (váš výsledek)", fmtMoney("USD", r.value)],
["Federální daň měsíčně", fmtMoney("USD", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominální roční sazba", min: 0, max: 100 }],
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
sentenceText: "Roční výnos (APY) je " + fmtPct(r.value) + " při nominální sazbě ve výši " + fmtNum(r.rate, 2) +
"% ročně složených " + (r.n === 1 ? "jednou ročně" : r.n + " krát ročně") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominální sazba: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující roční výnos " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominální roční sazba", fmtPct(r.rate)],
["Počet složení ročně", String(r.n)],
["Roční výnos, APY (váš výsledek)", fmtPct(r.value)],
["Na co vyroste 100 za jeden rok", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Výše půjčky", min: 0 }, { id: "rate", label: "Úroková sazba", min: 0, max: 100 }, { id: "years", label: "Doba v letech", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Vaše měsíční splátka je " + fmtNum(r.value, 2) + " na půjčku ve výši " + fmtNum(r.loan, 2) +
" za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Celkové úroky: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Vypůjčená částka: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celkové úroky " + fmtNum(r.interest, 2) + " z celkové zaplacené částky " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Vypůjčená částka", fmtNum(r.loan, 2)],
["Měsíční splátka (váš výsledek)", fmtNum(r.value, 2)],
["Celkové úroky", fmtNum(r.interest, 2)],
["Celkem zaplaceno za " + fmtNum(r.years, 0) + " let", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Výše půjčky", min: 0 }, { id: "rate", label: "Úroková sazba", min: 0, max: 100 }, { id: "years", label: "Doba v letech", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Vaše měsíční splátka je " + fmtMoney(cur, r.value) + " na půjčku ve výši " + fmtMoney(cur, r.loan) +
" za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " v " + fmtNum(r.rate, 2) + "% ročně."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Celkové úroky: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celkové úroky " + fmtMoney(cur, r.interest) + " z celkové zaplacené částky " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Výše půjčky", fmtMoney(cur, r.loan)],
["Měsíční splátka (váš výsledek)", fmtMoney(cur, r.value)],
["Celkové úroky", fmtMoney(cur, r.interest)],
["Celkem zaplaceno za " + fmtNum(r.years, 0) + " let", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " nárůst" : (r.value < 0 ? " pokles" : " žádná změna");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "nárůst" : (r.value < 0 ? "pokles" : "žádná změna");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Od " + fmtNum(r.a, 2) + " do " + fmtNum(r.b, 2) + " je " + word + " z " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nová hodnota: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Měřeno vůči větší ze dvou hodnot";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující novou hodnotu " + fmtNum(r.b, 2) + " vůči staré hodnotě " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Stará hodnota", fmtNum(r.a, 2)],
["Nová hodnota", fmtNum(r.b, 2)],
["Rozdíl (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Změna (váš výsledek)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% z " + fmtNum(r.b, 2) + " je " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Váš výsledek: " + fmtNum(part, 2);
ctx.legendB.textContent = "Zbytek: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující " + fmtNum(part, 2) + " z " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% z " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% z " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% z " + fmtNum(r.b, 2) + " (váš výsledek)", fmtNum(part, 2)],
["Co zbývá (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Celé číslo", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Aktuální úspory", min: 0 }, { id: "monthly", label: "Měsíční úspory", min: 0 }, { id: "rate", label: "Roční míra růstu, kterou očekáváte", min: 0, max: 100 }, { id: "years", label: "Roky do důchodu", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Vaše úspory by mohly mít hodnotu " + fmtNum(r.value, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" pokud porostou o " + fmtNum(r.rate, 2) + "% ročně a ušetříte " + fmtNum(r.monthly, 2) +
" měsíčně, ve vaší vlastní měně. Míra růstu je váš vlastní předpoklad, ne slib."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Růst: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Co zaplatíte vy: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující růst " + fmtNum(r.growth, 2) + " z předpokládané částky " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Aktuální úspory", fmtNum(r.current, 2)],
["Měsíční úspory", fmtNum(r.monthly, 2)],
["Celkem zaplatíte vy", fmtNum(r.paid, 2)],
["Růst při " + fmtNum(r.rate, 2) + "% ročně", fmtNum(r.growth, 2)],
["Předpokládaná částka (váš výsledek)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }, { id: "hours", label: "Hodin týdně", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Odpracované týdny ročně", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Vaše hodinová sazba je " + fmtNum(r.value, 2) + " při ročním platu ve výši " + fmtNum(r.salary, 2) +
" v " + fmtNum(r.hours, 0) + " hodin týdně po dobu " + fmtNum(r.weeks, 0) + " týdnů ročně, ve vaší vlastní měně."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Hodinová sazba: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Hodin ročně: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující hodinovou sazbu " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Roční plat", fmtNum(r.salary, 2)],
["Hodin týdně", fmtNum(r.hours, 0)],
["Týdnů ročně", fmtNum(r.weeks, 0)],
["Hodin ročně", fmtNum(r.hoursYear, 0)],
["Hodinová sazba (váš výsledek)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Cena před zdaněním", min: 0 }, { id: "rate", label: "Sazba daně z prodeje", min: 0, max: 100 }],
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
sentenceText: "Celkem k zaplacení je " + fmtNum(r.value, 2) + ": cena " + fmtNum(r.price, 2) + " plus daň z prodeje ve výši " +
fmtNum(r.tax, 2) + " v " + fmtNum(r.rate, 2) + "%, ve vaší vlastní měně."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Daň z prodeje: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Cena před zdaněním: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z prodeje " + fmtNum(r.tax, 2) + " z celku " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Cena před zdaněním", fmtNum(r.price, 2)],
["Sazba daně z prodeje", fmtNum(r.rate, 2) + "%"],
["Daň z prodeje", fmtNum(r.tax, 2)],
["Celkem k zaplacení (váš výsledek)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Cílová částka", min: 0, allowZero: false }, { id: "years", label: "Roky ke spoření", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }],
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
sentenceText: "Ušetřit " + fmtNum(r.value, 2) + " měsíčně za " + fmtNum(r.months, 0) + " měsíců k dosažení " +
fmtNum(r.target, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Zaplatíte vy: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Úrok přidá: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující, co zaplatíte v " + fmtNum(r.paid, 2) + " z cíle " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Cílová částka", fmtNum(r.target, 2)],
["Měsíční úspory (váš výsledek)", fmtNum(r.value, 2)],
["Měsíce spoření", fmtNum(r.months, 0)],
["Celkem zaplatíte vy", fmtNum(r.paid, 2)],
["Získané úroky cestou", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Tento součet je příliš dlouhý. Udržte jej pod 200 znaky." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Tento součet nelze vypočítat: " + (e && e.message ? e.message : "zkontrolujte závorky a symboly.") + " Úhly jsou ve stupních a % znamená procenta (50% je 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Tento součet je příliš velký na zobrazení jako číslo. Zkuste menší čísla." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Úhly jsou ve stupních a odpověď je zaokrouhlena nahoru na 10 desetinných míst."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Odpověď: " + fmtSci(r.value);
ctx.legendB.textContent = "Součet: " + r.expr;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující odpověď " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Odpověď (váš výsledek)", fmtSci(r.value)],
["Odpověď na 2 desetinná místa", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Výchozí částka", min: 0 }, { id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Celkem je " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" jednoduchého úroku při " + fmtNum(r.rate, 2) + "% ročně po dobu " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", ve vaší vlastní měně."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Získané úroky: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Výchozí částka: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující úrok " + fmtNum(r.interest, 2) + " z celku " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Výchozí částka", fmtNum(r.principal, 2)],
["Jednoduchý úrok", fmtNum(r.interest, 2)],
["Celková částka (váš výsledek)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Směrodatná odchylka potřebuje alespoň dvě čísla. Zadejte dvě nebo více čísel oddělených čárkami." };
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
sentenceText: "Směrodatná odchylka vašeho " + r.nums.length + " čísel je " + fmtNum(r.value, 4) +
" (směrodatná odchylka základního souboru, vypočtená z průměru " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Směrodatná odchylka: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Průměr: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující směrodatnou odchylku " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Kolik čísel", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Směrodatná odchylka (váš výsledek)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("AUD", r.value) + " ročně (" + fmtMoney("AUD", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("AUD", r.salary) + " po dani z příjmu a odvodu Medicare. Váš zaměstnavatel navíc platí " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Odvedeno na daň a odvod: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("AUD", r.value) + " z platu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("AUD", r.salary)],
["Daň z příjmu", "\u2212" + fmtMoney("AUD", r.tax)],
["Odvod Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("AUD", r.value)],
["Čistá mzda měsíčně", fmtMoney("AUD", r.monthly)],
["Super hrazené zaměstnavatelem (12%, navíc)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("CAD", r.value) + " ročně (" + fmtMoney("CAD", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("CAD", r.salary) + " po federální dani z příjmu, CPP a EI. Provinční daň není zahrnuta a Québec není pokryt."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Odvedeno na federální daň, CPP a EI: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("CAD", r.value) + " z platu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("CAD", r.salary)],
["Federální daň z příjmu", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (druhý dodatečný příspěvek)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Pojištění zaměstnanosti (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("CAD", r.value)],
["Čistá mzda měsíčně", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }, { id: "code", label: "Číslo daňového kódu", min: 0, max: 9999 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("GBP", r.value) + " ročně (" + fmtMoney("GBP", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("GBP", r.salary) + " po dani z příjmu a národním pojištění, s daňovým kódem " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Odvedeno na daň a národní pojištění: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("GBP", r.value) + " z platu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("GBP", r.salary)],
["Daň z příjmu", "\u2212" + fmtMoney("GBP", r.tax)],
["Národní pojištění (třída 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("GBP", r.value)],
["Čistá mzda měsíčně", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("USD", r.value) + " ročně (" + fmtMoney("USD", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("USD", r.salary) + " po federální dani z příjmu a FICA. Státní daň není zahrnuta."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Odvedeno na daň a FICA: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("USD", r.value) + " z platu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("USD", r.salary)],
["Federální daň z příjmu", "\u2212" + fmtMoney("USD", r.fed)],
["Sociální zabezpečení (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus dalších 0.9%, pokud se vztahuje)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Čistá mzda ročně (váš výsledek)", fmtMoney("USD", r.value)],
["Čistá mzda měsíčně", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Jeden z časů není platný. Hodiny běží 0 až 23 a minuty 0 až 59." };
var g = readNums(v, [{ id: "hours", label: "Hodiny k přičtení nebo odečtení", min: 0, max: 23 }, { id: "minutes", label: "Minuty k přičtení nebo odečtení", min: 0, max: 59 }],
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
sentenceText: "Čas mezi " + fmtClock(r.start) + " a " + fmtClock(r.end) + " je " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " je " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Čas mezi dvěma časy: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující " + durText + " z celého dne");
renderTable(ctx.breakBody, [
["Čas mezi dvěma časy (váš výsledek)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Celkem na účtu", min: 0 }, { id: "tip", label: "Procento spropitného", min: 0, max: 100 }, { id: "people", label: "Počet lidí", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Každý z " + fmtNum(r.people, 0) + " lidí platí " + fmtNum(r.value, 2) + ": účet ve výši " + fmtNum(r.bill, 2) +
" plus spropitné ve výši " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) je " + fmtNum(r.total, 2) + " celkem, ve vaší vlastní měně."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Každá osoba zaplatí: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Spropitné: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující spropitné " + fmtNum(r.tipAmt, 2) + " z celku " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Spropitné (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Celkem k zaplacení", fmtNum(r.total, 2)],
["Počet lidí", fmtNum(r.people, 0)],
["Každá osoba zaplatí (váš výsledek)", fmtNum(r.value, 2)],
["Spropitné na osobu", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Sazba DPH", min: 0, max: 100 }],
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
? "Cena bez DPH je " + fmtNum(r.net, 2) + ": DPH uvnitř " + fmtNum(r.gross, 2) + " v " + fmtNum(r.rate, 2) + "% je " + fmtNum(r.vat, 2) + "."
: "Cena s DPH je " + fmtNum(r.gross, 2) + ": DPH ve výši " + fmtNum(r.vat, 2) + " v " + fmtNum(r.rate, 2) + "% na " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "DPH: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Čistá cena: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující DPH " + fmtNum(r.vat, 2) + " z hrubé ceny " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Čistá cena (bez DPH)", fmtNum(r.net, 2)],
["DPH při " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Hrubá cena (s DPH)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " je " + fmtPct(r.value) + " z " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Část: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Zbytek celku: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující " + fmtNum(r.a, 2) + " jako " + fmtPct(r.value) + " z " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Celé číslo", fmtNum(r.b, 2)],
["Podíl (váš výsledek)", fmtPct(r.value)],
["Zbytek celku (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
