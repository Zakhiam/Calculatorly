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
return r.years + (r.years === 1 ? " rok, " : (r.years >= 2 && r.years <= 4 ? " roky, " : " let, ")) + r.months + (r.months === 1 ? " měsíc, " : (r.months >= 2 && r.months <= 4 ? " měsíce, " : " měsíců, ")) + r.days + (r.days === 1 ? " den" : (r.days >= 2 && r.days <= 4 ? " dny" : " dnů"));
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " rok, " : (r.years >= 2 && r.years <= 4 ? " roky, " : " let, ")) + r.months + (r.months === 1 ? " měsíc, " : (r.months >= 2 && r.months <= 4 ? " měsíce, " : " měsíců, ")) + r.days + (r.days === 1 ? " den" : (r.days >= 2 && r.days <= 4 ? " dny" : " dnů"));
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
fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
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
sentenceText: fmtNum(r.principal, 2) + " vzroste na " + fmtNum(r.value, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") +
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
format: function (r) { return r.value + (r.value === 1 ? " den" : (r.value >= 2 && r.value <= 4 ? " dny" : " dnů")); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " den" : (r.value >= 2 && r.value <= 4 ? " dny" : " dnů"));
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + (r.days >= 2 && r.days <= 4 ? " dny před " : " dnů před ") : fmtNum(r.days, 0) + (r.days >= 2 && r.days <= 4 ? " dny po " : " dnů po "));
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
[fmtNum(r.days, 0) + (r.days >= 2 && r.days <= 4 ? " dny po " : " dnů po ") + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + (r.days >= 2 && r.days <= 4 ? " dny před " : " dnů před ") + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
" za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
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
" za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + " v " + fmtNum(r.rate, 2) + "% ročně."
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
sentenceText: "Vaše úspory by mohly mít hodnotu " + fmtNum(r.value, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") +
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
fmtNum(r.target, 2) + " v " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + " v " + fmtNum(r.rate, 2) + "% ročně, ve vaší vlastní měně."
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
" jednoduchého úroku při " + fmtNum(r.rate, 2) + "% ročně po dobu " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + ", ve vaší vlastní měně."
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
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Počet akcií", min: 0, allowZero: false }, { id: "price", label: "Cena akcie", min: 0, allowZero: false }, { id: "div", label: "Roční dividenda na akcii", min: 0 }, { id: "divgrowth", label: "Roční růst dividendy", min: -90, max: 100 }, { id: "pricegrowth", label: "Roční růst ceny akcie", min: -90, max: 100 }, { id: "years", label: "Roky", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Sazba daně z dividend", min: 0, max: 100 }],
          "Zadejte počet akcií, cenu, dividendu a roky a projekce se objeví zde \u2014 není třeba mačkat tlačítko.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CRoky\u201D musí být celé číslo let, protože dividendy se zde vyplácejí jednou ročně. Zadejte prosím celé číslo." };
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
          sentenceText: fmtNum(r.startShares, 2) + " akcií koupených za " + fmtNum(r.startValue, 2) + " by mohlo mít hodnotu " + fmtNum(r.value, 2) +
            " za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + ", přičemž by cestou vyplatily " + fmtNum(r.totalDiv, 2) +
            " na dividendách po zdanění, ve vaší vlastní měně. Dividendy a ceny jsou vaše vlastní předpoklady, ne slib."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Růst hodnoty: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Počáteční hodnota: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Pruh zobrazující růst hodnoty " + fmtNum(growth, 2) + " z konečné hodnoty " + fmtNum(r.value, 2));
        var rows = [
          ["Počáteční hodnota (" + fmtNum(r.startShares, 2) + " akcií po " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Celkové přijaté dividendy (po zdanění)", fmtNum(r.totalDiv, 2)],
          ["Akcie na konci", fmtNum(r.endShares, 2)],
          ["Cena akcie na konci", fmtNum(r.endPrice, 2)],
          ["Konečná hodnota portfolia (váš výsledek)", fmtNum(r.value, 2)],
          ["Dividendový příjem v posledním roce (před zdaněním)", fmtNum(r.finalYearDiv, 2)],
          ["Výnos z nákladů (dividenda posledního roku \u00F7 počáteční hodnota)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dividenda roku " + row.year + " (po zdanění)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Roční dividenda na akcii", min: 0 }, { id: "price", label: "Cena akcie", min: 0, allowZero: false }],
          "Zadejte roční dividendu na akcii a cenu akcie a výnos se objeví zde \u2014 není třeba mačkat tlačítko.");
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
          sentenceText: "Dividenda " + fmtNum(r.div, 2) + " ročně u akcie s cenou " + fmtNum(r.price, 2) +
            " je dividendový výnos " + fmtPct(r.value) + ". Sto akcií by vyplatilo " + fmtNum(r.yearly100, 2) +
            " ročně, asi " + fmtNum(r.monthly100, 2) + " měsíčně, ve vaší vlastní měně."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Dividendový výnos: " + fmtPct(r.value);
        ctx.legendB.textContent = "Cena akcie: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Pruh zobrazující dividendový výnos " + fmtPct(r.value) + " na stupnici do 10 %");
        var rows = [
          ["Roční dividenda na akcii", fmtNum(r.div, 2)],
          ["Cena akcie", fmtNum(r.price, 2)],
          ["Dividendový výnos (váš výsledek)", fmtPct(r.value)],
          ["Roční dividenda ze 100 akcií", fmtNum(r.yearly100, 2)],
          ["Průměrný měsíční příjem ze 100 akcií", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividenda na akcii potřebná pro " + target + "% výnos při této ceně", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Částka dividendy", min: 0, allowZero: false }],
          "Zadejte částku dividendy a vyberte zemi a sazby a daň se objeví zde \u2014 není třeba mačkat tlačítko.");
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
            sentenceText: "Federální daň USA z " + (r.qualified ? "kvalifikované" : "nekvalifikované") +
              " dividendy " + fmtNum(r.amount, 2) + " při " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", plus daň z čistého investičního příjmu ve výši 3.8 %," : "") +
              " je " + fmtNum(r.tax, 2) + ", takže po zdanění zbývá " + fmtNum(r.after, 2) + ", v amerických dolarech. Státní daň není zahrnuta."
          });
          rows = [
            ["Částka dividendy", fmtNum(r.amount, 2)],
            ["Typ dividendy", r.qualified ? "Kvalifikovaná" : "Nekvalifikovaná"],
            ["Federální sazba, kterou jste vybrali", fmtPct(r.rate)],
            ["Federální daň při této sazbě", fmtNum(r.amount * r.rate / 100, 2)],
            ["Daň z čistého investičního příjmu (3.8 %)", fmtNum(r.niit, 2)],
            ["Celková federální daň (váš výsledek)", fmtNum(r.tax, 2)],
            ["Dividenda zbývající po zdanění", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Kanadská federální daň ze " + (r.eligible ? "způsobilé" : "nezpůsobilé") +
              " dividendy " + fmtNum(r.amount, 2) + " při federální mezní sazbě " + fmtNum(r.crate, 2) + " % je " + fmtNum(r.tax, 2) +
              " po federálním zápočtu daně z dividend, takže po federální dani zbývá " + fmtNum(r.after, 2) + ", v kanadských dolarech. Provinční daň a provinční zápočet nejsou zahrnuty."
          });
          rows = [
            ["Částka dividendy", fmtNum(r.amount, 2)],
            ["Typ dividendy", r.eligible ? "Způsobilá" : "Nezpůsobilá"],
            ["Navýšená (zdanitelná) částka", fmtNum(r.taxable, 2)],
            ["Federální daň před zápočtem", fmtNum(r.fed, 2)],
            ["Federální zápočet daně z dividend", "\u2212" + fmtNum(r.credit, 2)],
            ["Čistá federální daň (váš výsledek)", fmtNum(r.tax, 2)],
            ["Dividenda zbývající po federální dani", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Daň: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Zůstane vám: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Pruh zobrazující daň " + fmtNum(r.tax, 2) + " z dividendy " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Cena lodi", min: 0, allowZero: false },
          { id: "down", label: "Akontace", min: 0 },
          { id: "years", label: "Doba splácení (roky)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Úroková sazba (RPSN)", min: 0, max: 40 }
        ], "Zadejte cenu lodi, akontaci, dobu splácení a sazbu a měsíční splátka se zobrazí zde — bez tlačítka.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Doba splácení (roky)“ musí být celé číslo let, například 5 nebo 10. Zadejte prosím celé číslo." };
        if (down >= price) return { state: "invalid", message: "Akontace musí být nižší než cena lodi, jinak nezbývá nic k půjčení. Zadejte prosím nižší akontaci." };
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
          sentenceText: "Půjčka " + fmtNum(r.loan, 2) + " na " + r.years + pluralWord(r.years, " rok", " let") + " při sazbě " + fmtNum(r.apr, 2) + "% stojí " + fmtNum(r.value, 2) + " měsíčně. Samotný úrok činí " + fmtNum(r.totalInterest, 2) + ", takže loď celkem stojí " + fmtNum(r.totalCost, 2) + " včetně vaší akontace."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Úrok: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Splacená půjčka: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Sloupec ukazující, že úrok tvoří " + fmtNum(ipct, 1) + " procent všeho, co zaplatíte věřiteli");
        var rows = [
          ["Cena lodi", fmtNum(r.price, 2)],
          ["Akontace", fmtNum(r.down, 2)],
          ["Půjčená částka", fmtNum(r.loan, 2)],
          ["Měsíční splátka (váš výsledek)", fmtNum(r.value, 2)],
          ["Celkový úrok za půjčku", fmtNum(r.totalInterest, 2)],
          ["Součet všech splátek", fmtNum(r.totalPayments, 2)],
          ["Celková cena včetně akontace", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Zůstatek po roce " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Kupní částka", min: 0, allowZero: false },
          { id: "rate", label: "Úroková sazba", min: 0, max: 20 },
          { id: "years", label: "Roky držení", min: 0, allowZero: false, max: 30 }
        ], "Vyberte sérii, zadejte částku, sazbu a dobu držení dluhopisu a hodnota se zobrazí zde — bez tlačítka.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "„Roky držení“ musí být v celých půlrocích (0,5; 1; 1,5; 2 …), protože úrok spořicího dluhopisu se připisuje každých šest měsíců. Upravte prosím hodnotu." };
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
        var name = r.series === "ee" ? "Série EE" : "Série I";
        var sentence = "Dluhopis " + fmtNum(r.amount, 2) + " " + name + " se sazbou " + fmtNum(r.rate, 2) + "% má hodnotu " + fmtNum(r.value, 2) + " po " + fmtSci(r.years) + pluralWord(r.years, " roce", " letech") + " — " + fmtNum(r.interest, 2) + " z toho je úrok.";
        if (r.guaranteed) sentence += " Číslo využívá záruku ministerstva financí, že dluhopis série EE má po 20 letech hodnotu alespoň dvojnásobku kupní ceny, protože samotná sazba by na to nestačila.";
        if (r.penalty > 0) sentence += " Předčasné vyplacení před 5 lety by znamenalo ztrátu úroku za poslední 3 měsíce, tedy " + fmtNum(r.redeem, 2) + " místo toho.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Získaný úrok: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Vložili jste: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Sloupec ukazující, že úrok tvoří " + fmtNum(ipct, 1) + " procent hodnoty dluhopisu");
        var rows = [
          ["Série dluhopisu", name],
          ["Kupní částka", fmtNum(r.amount, 2)],
          ["Použitá úroková sazba", fmtNum(r.rate, 2) + "%"],
          ["Roky držení", fmtSci(r.years)],
          ["Získaný úrok", fmtNum(r.interest, 2)],
          ["Aktuální hodnota (váš výsledek)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Uplatněna 20letá záruka zdvojnásobení", "Ano — hodnota navýšena na " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Hodnota při dnešním vyplacení (úrok za 3 měsíce propadá)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Cena nemovitosti", min: 0, allowZero: false },
          { id: "down", label: "Akontace", min: 0 },
          { id: "income", label: "Příjem ze samostatné výdělečné činnosti (2letý průměr)", min: 0, allowZero: false },
          { id: "debts", label: "Měsíční dluhy", min: 0 },
          { id: "rate", label: "Úroková sazba", min: 0, max: 30 },
          { id: "years", label: "Doba splácení (roky)", min: 0, allowZero: false, max: 40 }
        ], "Zadejte cenu nemovitosti, akontaci, průměrný příjem ze samostatné výdělečné činnosti, dluhy, sazbu a dobu splácení a splátka i poměry se zobrazí zde — bez tlačítka.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "„Doba splácení (roky)“ musí být celé číslo let, například 15 nebo 30. Zadejte prosím celé číslo." };
        if (down >= price) return { state: "invalid", message: "Akontace musí být nižší než cena nemovitosti, jinak nezbývá nic k půjčení. Zadejte prosím nižší akontaci." };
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
          ? "Tato splátka se vejde do pravidla 28/43, které věřitelé běžně používají."
          : "Tato splátka je nad pravidlem 28/43, které věřitelé běžně používají — při těchto číslech je největší splátka v rámci pravidla " + fmtNum(r.maxPmt, 2) + ", což odpovídá nemovitosti kolem " + fmtNum(r.maxPrice, 2) + " s vaší akontací.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Splátka půjčky " + fmtNum(r.loan, 2) + " při sazbě " + fmtNum(r.rate, 2) + "% na " + r.years + " let je " + fmtNum(r.value, 2) + " měsíčně. Vůči průměrnému měsíčnímu příjmu " + fmtNum(r.mi, 2) + " to je přední poměr " + fmtNum(r.front, 2) + " % a zadní poměr " + fmtNum(r.back, 2) + " %. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Zadní poměr: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Běžný limit vodítka: 43%";
        ctx.bar.setAttribute("aria-label", "Sloupec ukazující zadní poměr " + fmtNum(r.back, 2) + " procent vůči 43procentnímu limitu vodítka");
        renderTable(ctx.breakBody, [
          ["Cena nemovitosti", fmtNum(r.price, 2)],
          ["Akontace", fmtNum(r.down, 2)],
          ["Půjčená částka", fmtNum(r.loan, 2)],
          ["Měsíční splátka (váš výsledek)", fmtNum(r.value, 2)],
          ["Průměrný měsíční příjem (2letý průměr ÷ 12)", fmtNum(r.mi, 2)],
          ["Přední poměr (jen splátka)", fmtNum(r.front, 2) + "%"],
          ["Zadní poměr (splátka + dluhy)", fmtNum(r.back, 2) + "%"],
          ["Největší splátka v rámci vodítka 28/43", fmtNum(r.maxPmt, 2)],
          ["Nejdražší nemovitost v rámci vodítka (s vaší akontací)", fmtNum(r.maxPrice, 2)],
          ["V rámci vodítka 28/43?", r.within ? "Ano" : "Ne"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Zadejte výraz výše — například 36/48, 7/4, 12:18 nebo 2x+3x — a zjednodušený tvar se zobrazí zde. Nejprve vyberte, o jaký druh výrazu jde." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "“ není zlomek, který tento nástroj umí přečíst. Použijte tvar čitatel/jmenovatel s celými čísly, například 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Jmenovatel zlomku nemůže být 0 — dělení nulou nemá výsledek. Změňte prosím jmenovatele." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Největší společný dělitel čísel " + Math.abs(num) + " a " + den + " je " + d + ".");
          if (d > 1) steps.push("Vydělte čitatele i jmenovatele číslem " + d + ": " + num + " \u00F7 " + d + " = " + rn + " a " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Čitatel a jmenovatel nemají společný dělitel větší než 1, takže zlomek je už v základním tvaru.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Zlomek";
          } else {
            kindLabel = "Smíšené číslo";
            if (rd === 1) { result = String(rn); steps.push("Jmenovatel dělí čitatele beze zbytku, takže výsledkem je celé číslo " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Čitatel je menší než jmenovatel, takže zůstává pravý zlomek: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Vydělte " + rn + " číslem " + rd + ": that is " + whole + " celých a " + rem + " zbývá, což dává smíšené číslo " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "“ není poměr, který tento nástroj umí přečíst. Použijte tvar a:b, například 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "“ není poměr, který tento nástroj umí přečíst. Obě strany poměru a:b musí být čísla, například 12:18." };
          if (b === 0) return { state: "invalid", message: "Druhé číslo poměru nemůže být 0. Změňte ho prosím." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Tento nástroj pro poměry pracuje s kladnými čísly. Odstraňte prosím znaménko minus." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Vynásobte obě strany číslem " + scale + ", abyste odstranili desetinná místa: " + ai + ":" + bi + ".");
          steps.push("Největší společný dělitel čísel " + ai + " a " + bi + " je " + g2 + ".");
          if (g2 > 1) steps.push("Vydělte obě strany číslem " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " a " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Poměr";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "“ není algebraický zlomek, který tento nástroj umí přečíst. Použijte tvar 6x/9 — člen nad celým číslem." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Jmenovatel zlomku nemůže být 0. Změňte ho prosím." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Tento nástroj zjednodušuje celočíselné koeficienty. Použijte prosím před proměnnou celé číslo." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Největší společný dělitel čísel " + ci + " a " + dn + " je " + gg + ".");
            if (gg > 1) steps.push("Vydělte koeficient i jmenovatele číslem " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " a " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "“ není výraz, který tento nástroj umí přečíst. Použijte členy jako 2x+3x nebo 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "“ není výraz, který tento nástroj umí přečíst. Použijte jednoduché členy jako 2x+3x, 10x-4x nebo 3x+2y — jedna proměnná na člen, bez závorek a mocnin." };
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
            steps.push("Seskupte stejnorodé členy — členy se stejnou částí s proměnnou.");
            steps.push("Sečtěte koeficienty v každé skupině a část s proměnnou ponechte beze změny.");
            if (keys.length < combined) steps.push("Skupiny, jejichž součet je nula, zcela vypadnou.");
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
          sentenceText: r.typed + " se zjednoduší na " + r.result + ". Kroky níže ukazují přesně, jak se k výsledku dojde — nic se nezaokrouhluje ani neskrývá."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Zjednodušeno: " + r.result;
        ctx.legendB.textContent = "Zadali jste: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Sloupec pro zjednodušený výsledek " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Krok " + (ix + 1), s]; });
        rows.push([r.kindLabel + " v základním tvaru (váš výsledek)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Počáteční částka", min: 0 }, { id: "contribution", label: "Roční příspěvek", min: 0 }, { id: "years", label: "Roky", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Předpokládaný roční výnos indexu", min: -100, max: 100 }, { id: "cap", label: "Strop", min: 0, max: 100 }, { id: "floor", label: "Dolní hranice", min: 0, max: 100 }, { id: "participation", label: "Míra účasti", min: 0, max: 1000 }],
          "Zadejte počáteční částku, roční příspěvek, roky a pravidla připisování a ilustrovaná hodnota se zobrazí zde \u2014 bez tlačítka.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Dolní hranice nemůže být nad stropem. Snižte dolní hranici nebo zvyšte strop a ilustrace se zobrazí zde." };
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
          sentenceText: "S připsanou sazbou " + fmtPct(r.credited) + " ročně, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " ročně vyroste na " + fmtNum(r.value, 2) + " za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") +
            ". Toto je ilustrace toho, jak funguje indexové připisování \u2014 ne nabídka pojistky ani pojistné poradenství."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Připsaný růst: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Peníze, které jste vložili: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Sloupec zobrazující připsaný růst " + fmtNum(r.growth, 2) + " z konečné hodnoty " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Počáteční částka", fmtNum(r.principal, 2)],
          ["Přidané příspěvky", fmtNum(r.paidIn - r.principal, 2)],
          ["Celkem jste vložili", fmtNum(r.paidIn, 2)],
          ["Připsaný růst", fmtNum(r.growth, 2)],
          ["Připsaná sazba každý rok", fmtPct(r.credited)],
          ["Konečná hodnota (váš výsledek)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Zadejte cílovou částku a údaje, které znáte, vyberte, co se má vyřešit, a chybějící údaj se zobrazí zde \u2014 bez tlačítka.";
        var gF = readNums(v, [{ id: "futureValue", label: "Cílová budoucí hodnota", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }, { id: "years", label: "Roky", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Počáteční částka", min: 0, allowZero: false }, { id: "years", label: "Roky", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Počáteční částka", min: 0, allowZero: false }, { id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Při nulové sazbě peníze nikdy nerostou, takže dobu nelze spočítat. Zadejte sazbu vyšší než nula." };
        if (fv <= p) return { state: "invalid", message: "Cíl není nad počáteční částkou, takže není žádná doba růstu k výpočtu. Zadejte cíl nad počáteční částkou." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "jednou ročně" : r.n + " krát ročně";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Abyste dosáhli " + fmtNum(r.fv, 2) + " za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") + " při " + fmtPct(r.rate) +
            " a year,, složených " + nText + ", musíte začít s " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " vyroste na " + fmtNum(r.fv, 2) + " za " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") +
            " pouze pokud je roční sazba " + fmtPct(r.rate) + ",, složených " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " potřebuje " + fmtNum(r.years, 2) + " let, aby vyrostlo na " + fmtNum(r.fv, 2) + " při " + fmtPct(r.rate) +
            " a year,, složených " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Počáteční částka (váš výsledek): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Cílová budoucí hodnota: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Sloupec zobrazující počáteční částku " + fmtNum(r.principal, 2) + " z cílové budoucí hodnoty " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Potřebný růst: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Počáteční částka: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Sloupec zobrazující potřebný růst " + fmtNum(r.fv - r.principal, 2) + " z cílové budoucí hodnoty " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Cílová budoucí hodnota", fmtNum(r.fv, 2)],
          ["Počáteční částka" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Roční sazba" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Roky" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Skládání", r.n === 1 ? "Jednou ročně" : r.n + " krát ročně"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Počáteční částka", min: 0 }, { id: "rate", label: "Roční úroková sazba", min: 0, max: 100 }, { id: "years", label: "Roky", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Částka vybíraná v každém období", min: 0 }],
          "Zadejte počáteční částku, roční sazbu, roky a částku, kterou vybíráte, a zbývající zůstatek se zobrazí zde \u2014 bez tlačítka.");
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
        var freq = r.n === 1 ? "každý rok" : r.n === 2 ? "každý půlrok" : r.n === 4 ? "každé čtvrtletí" : r.n === 12 ? "každý měsíc" : "každé období";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " při " + fmtPct(r.rate) + " ročně, s výběrem " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", dojde v roce " + Math.ceil(r.depPeriod / r.n) + " \u2014 poté už není co vybírat. Celkem jste vybrali " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " při " + fmtPct(r.rate) + " ročně, s výběrem " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", zbývá " + fmtNum(r.value, 2) + " po " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "rok", "let") +
            ". Celkem jste vybrali " + fmtNum(r.totW, 2) + " během té doby.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Získané úroky: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Počáteční částka: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Sloupec zobrazující získané úroky " + fmtNum(r.totI, 2) + " oproti počáteční částce " + fmtNum(r.principal, 2));
        var rows = [
          ["Počáteční částka", fmtNum(r.principal, 2)],
          ["Získané úroky", fmtNum(r.totI, 2)],
          ["Celkem vybráno", fmtNum(r.totW, 2)],
          ["Konečný zůstatek (váš výsledek)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Peníze dojdou", "Rok " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Věk v letech", min: 10, max: 100 }, { id: "weight", label: "Hmotnost v kilogramech", min: 30, max: 300 }, { id: "height", label: "Výška v centimetrech", min: 100, max: 250 }],
          "Zadejte svůj věk, hmotnost a výšku a váš metabolický věk se zobrazí zde \u2014 bez tlačítka.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CTělesný tuk\u201D musí být procento mezi 1 a 70, nebo pole nechte prázdné. Zkontrolujte údaj a zkuste to znovu." };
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
        var diffText = diff === 0 ? "stejný jako váš skutečný věk" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " rok " : " let ") + (diff > 0 ? "starší než váš skutečný věk" : "mladší než váš skutečný věk");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Vaše klidové spalování (BMR) je asi " + fmtNum(r.bmr, 0) + " kalorií denně. Na věkové křivce Mifflin-St Jeor je to spalování " +
            fmtNum(r.value, 0) + "leté osoby s vaší postavou, takže váš metabolický věk je asi " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Je to pouze odhad, ne lékařské měření."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolický věk: " + fmtNum(r.value, 0) + " let";
        ctx.legendB.textContent = "Váš skutečný věk: " + fmtNum(r.age, 0) + " let";
        ctx.bar.setAttribute("aria-label", "Sloupec zobrazující metabolický věk " + fmtNum(r.value, 0) + " na stupnici do 90 let");
        renderTable(ctx.breakBody, [
          ["Váš skutečný věk", fmtNum(r.age, 0) + " let"],
          ["Klidové spalování (BMR)", fmtNum(r.bmr, 0) + " kalorií denně"],
          ["Metoda BMR", r.method === "katch" ? "Katch-McArdle (používá váš tělesný tuk)" : "Rovnice Mifflin-St Jeor"],
          ["Metabolický věk (váš výsledek)", fmtNum(r.value, 0) + " let"],
          ["Ve srovnání s vaším skutečným věkem", diff === 0 ? "Stejný" : Math.abs(diff) + (Math.abs(diff) === 1 ? " rok " : " let ") + (diff > 0 ? "older" : "younger")]
        ]);
      }
    };

