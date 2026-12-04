ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "En af datoerne er ikke en rigtig kalenderdato. Vælg begge datoer fra kalenderfelterne." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Fødselsdatoen skal være i 1900 eller senere. Vælg en senere dato." };
if (asof < dob) return { state: "invalid", message: "Fødselsdatoen er efter den dato, du måler til. Vælg en fødselsdato på eller før den dato." };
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
return r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " måned, " : " måneder, ") + r.days + (r.days === 1 ? " dag" : " dage");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " måned, " : " måneder, ") + r.days + (r.days === 1 ? " dag" : " dage");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Din alder er " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dage i alt."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Alder: " + text;
ctx.legendB.textContent = "Samlede levede dage: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Søjle, der viser alder i år " + r.years + " på en skala til 100");
renderTable(ctx.breakBody, [
["Alder (dit resultat)", text],
["Samlede måneder", fmtNum(r.totalMonths, 0)],
["Samlede uger", fmtNum(r.totalWeeks, 0)],
["Samlede dage", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Bilpris", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Rentesats", min: 0, max: 100 }, { id: "years", label: "Løbetid i år", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Udbetalingen kan ikke være større end bilprisen. Sænk udbetalingen, eller hæv prisen." };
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
sentenceText: "Din månedlige ydelse er " + fmtNum(r.value, 2) + " for at låne " + fmtNum(r.borrowed, 2) +
" (en bil til " + fmtNum(r.price, 2) + " minus en udbetaling på " + fmtNum(r.deposit, 2) + ") over " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtNum(r.rate, 2) + "% om året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Samlede renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Beløb lånt: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de samlede renter " + fmtNum(r.interest, 2) + " ud af det samlede betalte beløb " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bilpris", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Beløb lånt", fmtNum(r.borrowed, 2)],
["Månedlig ydelse (dit resultat)", fmtNum(r.value, 2)],
["Samlede renter", fmtNum(r.interest, 2)],
["Samlet betalt over " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Højde i centimeter skal være mellem 50 og 250. Indtast en højde i det interval." };
if (w < 10 || w > 400) return { state: "invalid", message: "Vægt i kilogram skal være mellem 10 og 400. Indtast en vægt i det interval." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Højde i tommer skal være mellem 20 og 100. Indtast en højde i det interval." };
if (w < 22 || w > 880) return { state: "invalid", message: "Vægt i pund skal være mellem 22 og 880. Indtast en vægt i det interval." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "en sund vægt" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Dit BMI er " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Dit BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Sund vægt for din højde: " + fmtNum(r.low, 1) + " til " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Søjle, der viser dit BMI " + fmtNum(r.value, 1) + " på en skala til 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " i")],
["BMI (dit resultat)", fmtNum(r.value, 1)],
["Category", r.cat],
["Sundt vægtinterval for din højde", fmtNum(r.low, 1) + " til " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vægt i kilogram", min: 30, max: 300 }, { id: "height", label: "Højde i centimeter", min: 100, max: 250 }, { id: "age", label: "Alder i år", min: 10, max: 100 }],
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
sentenceText: "Dit basalstofskifte (BMR) er omkring " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalorier om dagen";
ctx.legendB.textContent = "Dagligt behov ved let aktivitet: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalorier";
ctx.bar.setAttribute("aria-label", "Søjle, der viser BMR " + fmtNum(r.value, 0) + " på en skala til 3,000");
renderTable(ctx.breakBody, [
["BMR i hvile (dit resultat)", fmtNum(r.value, 0) + " kalorier om dagen"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalorier om dagen"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalorier om dagen"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalorier om dagen"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vægt i kilogram", min: 30, max: 300 }, { id: "height", label: "Højde i centimeter", min: 100, max: 250 }, { id: "age", label: "Alder i år", min: 10, max: 100 }],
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
sentenceText: "Dit daglige kaloriebehov (TDEE) er omkring " + fmtNum(r.value, 0) + " kalorier om dagen. Det er din hvileforbrænding på " +
fmtNum(r.bmr, 0) + " kalorier gange en aktivitetsfaktor på " + r.act + ". Det er kun en rettesnor, ikke en kostplan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Daglige kalorier (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Hvileforbrænding (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Søjle, der viser daglige kalorier " + fmtNum(r.value, 0) + " på en skala til 4,000");
renderTable(ctx.breakBody, [
["Hvileforbrænding (BMR)", fmtNum(r.bmr, 0) + " kalorier om dagen"],
["Aktivitetsfaktor", String(r.act)],
["Daglige kalorier, TDEE (dit resultat)", fmtNum(r.value, 0) + " kalorier om dagen"],
["For at tabe omkring et halvt kilo om ugen", fmtNum(r.value - 500, 0) + " kalorier om dagen"],
["For at tage langsomt på i vægt", fmtNum(r.value + 500, 0) + " kalorier om dagen"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0 }, { id: "rate", label: "Årlig rentesats", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " vokser til " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
" til " + fmtNum(r.rate, 2) + "% om året, med rentetilskrivning " + (r.n === 1 ? "én gang om året" : r.n + " gange om året") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Optjente renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbeløb: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser optjente renter " + fmtNum(r.interest, 2) + " ud af fremtidsværdien " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbeløb", fmtNum(r.principal, 2)],
["Optjente renter", fmtNum(r.interest, 2)],
["Fremtidsværdi (dit resultat)", fmtNum(r.value, 2)],
["Effektiv årlig sats", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "En af datoerne er ikke en rigtig kalenderdato. Vælg begge datoer fra kalenderfelterne." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Begge datoer skal være mellem 1900 og 2100. Vælg datoer inden for det interval." };
}
var g = readNums(v, [{ id: "days", label: "Antal dage", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dag" : " dage"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dag" : " dage");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dage før " : fmtNum(r.days, 0) + " dage efter ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Der er " + betweenText + " mellem " + fmtDateLong(r.start) + " og " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " er " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dage mellem datoerne: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Søjle, der viser " + betweenText + " på en skala til et år");
renderTable(ctx.breakBody, [
["Dage mellem de to datoer (dit resultat)", betweenText],
[fmtNum(r.days, 0) + " dage efter " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dage før " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Salgsprisen er " + fmtNum(r.value, 2) + " efter at have sparet " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% rabat på prisen på " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Salgspris: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Du sparer: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser salgsprisen " + fmtNum(r.value, 2) + " ud af den fulde pris " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Fuld pris", fmtNum(r.price, 2)],
["Rabat (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Du sparer", fmtNum(r.saved, 2)],
["Salgspris (dit resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Første øverste tal", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Første nederste tal", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Andet øverste tal", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Andet nederste tal", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "En brøk kan ikke have nul nederst. Ændr ethvert nederste tal på nul til et andet tal." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Brøker har brug for hele tal øverst og nederst. Skriv hele tal, for eksempel 1 over 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Du kan ikke dividere med en brøk, der er nul værd. Ændr den anden brøk til en, der ikke er nul." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (omkring " + fmtNum(r.value, 2) + " som decimaltal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Svar: " + frac;
ctx.legendB.textContent = "Som decimaltal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser svaret " + frac + " som andel af 1");
renderTable(ctx.breakBody, [
["Første brøk", r.n1 + "/" + r.d1],
["Anden brøk", r.n2 + "/" + r.d2],
["Svar som brøk (dit resultat)", frac],
["Svar som decimaltal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("AUD", r.value) + " om året på en løn på " + fmtMoney("AUD", r.salary) +
", regnet ud uden fradrag eller modregninger. Medicare-afgiften er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skattefri grænse: A$18,200";
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("AUD", r.value) + " ud af lønnen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("AUD", r.salary)],
["Skattefri grænse", "A$18,200"],
["Indkomstskat (dit resultat)", fmtMoney("AUD", r.value)],
["Indkomstskat om måneden", fmtMoney("AUD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din føderale indkomstskat er " + fmtMoney("CAD", r.value) + " om året på en løn på " + fmtMoney("CAD", r.salary) +
", efter fradraget for det grundlæggende personlige beløb på " + fmtMoney("CAD", r.credit) + ". Provinsskat er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Føderal indkomstskat: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Grundlæggende personligt beløb: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Søjle, der viser føderal indkomstskat " + fmtMoney("CAD", r.value) + " ud af lønnen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("CAD", r.salary)],
["Skat på trinnene, før fradrag", fmtMoney("CAD", r.gross)],
["Grundlæggende personligt beløb", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Føderal indkomstskat (dit resultat)", fmtMoney("CAD", r.value)],
["Føderal skat om måneden", fmtMoney("CAD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }, { id: "code", label: "Skattekodenummer", min: 0, max: 9999 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("GBP", r.value) + " om året på en løn på " + fmtMoney("GBP", r.salary) +
", efter et personfradrag på " + fmtMoney("GBP", r.pa) + " på skattekode " + fmtNum(r.code, 0) + "L. National Insurance er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Skattepligtig indkomst: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("GBP", r.value) + " ud af lønnen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("GBP", r.salary)],
["Personfradrag", "\u2212" + fmtMoney("GBP", r.pa)],
["Skattepligtig indkomst", fmtMoney("GBP", r.taxable)],
["Indkomstskat (dit resultat)", fmtMoney("GBP", r.value)],
["Indkomstskat om måneden", fmtMoney("GBP", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din føderale indkomstskat er " + fmtMoney("USD", r.value) + " om året på en løn på " + fmtMoney("USD", r.salary) +
", efter " + fmtMoney("USD", r.ded) + " standardfradrag. Statsskat og FICA er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Føderal indkomstskat: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Skattepligtig indkomst: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Søjle, der viser føderal indkomstskat " + fmtMoney("USD", r.value) + " ud af lønnen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("USD", r.salary)],
["Standardfradrag", "\u2212" + fmtMoney("USD", r.ded)],
["Skattepligtig indkomst", fmtMoney("USD", r.taxable)],
["Føderal indkomstskat (dit resultat)", fmtMoney("USD", r.value)],
["Føderal skat om måneden", fmtMoney("USD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominel årlig sats", min: 0, max: 100 }],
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
sentenceText: "Det årlige afkast (APY) er " + fmtPct(r.value) + " for en nominel sats på " + fmtNum(r.rate, 2) +
"% om året med rentetilskrivning " + (r.n === 1 ? "én gang om året" : r.n + " gange om året") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominel sats: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det årlige afkast " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominel årlig sats", fmtPct(r.rate)],
["Gange rentetilskrivning om året", String(r.n)],
["Årligt afkast, APY (dit resultat)", fmtPct(r.value)],
["Hvad 100 vokser til på ét år", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebeløb", min: 0 }, { id: "rate", label: "Rentesats", min: 0, max: 100 }, { id: "years", label: "Løbetid i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månedlige ydelse er " + fmtNum(r.value, 2) + " for et lån på " + fmtNum(r.loan, 2) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtNum(r.rate, 2) + "% om året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Samlede renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Beløb lånt: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser de samlede renter " + fmtNum(r.interest, 2) + " ud af det samlede betalte beløb " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Beløb lånt", fmtNum(r.loan, 2)],
["Månedlig ydelse (dit resultat)", fmtNum(r.value, 2)],
["Samlede renter", fmtNum(r.interest, 2)],
["Samlet betalt over " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebeløb", min: 0 }, { id: "rate", label: "Rentesats", min: 0, max: 100 }, { id: "years", label: "Løbetid i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månedlige ydelse er " + fmtMoney(cur, r.value) + " for et lån på " + fmtMoney(cur, r.loan) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtNum(r.rate, 2) + "% om året."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Samlede renter: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Søjle, der viser de samlede renter " + fmtMoney(cur, r.interest) + " ud af det samlede betalte beløb " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Lånebeløb", fmtMoney(cur, r.loan)],
["Månedlig ydelse (dit resultat)", fmtMoney(cur, r.value)],
["Samlede renter", fmtMoney(cur, r.interest)],
["Samlet betalt over " + fmtNum(r.years, 0) + " år", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " stigning" : (r.value < 0 ? " fald" : " ingen ændring");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "en stigning" : (r.value < 0 ? "et fald" : "ingen ændring");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Fra " + fmtNum(r.a, 2) + " til " + fmtNum(r.b, 2) + " er " + word + " af " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Ny værdi: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Målt mod den største af de to værdier";
ctx.bar.setAttribute("aria-label", "Søjle, der viser den nye værdi " + fmtNum(r.b, 2) + " mod den gamle værdi " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Gammel værdi", fmtNum(r.a, 2)],
["Ny værdi", fmtNum(r.b, 2)],
["Forskel (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Ændring (dit resultat)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% af " + fmtNum(r.b, 2) + " er " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Dit resultat: " + fmtNum(part, 2);
ctx.legendB.textContent = "Resten: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser " + fmtNum(part, 2) + " ud af " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% af " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% af " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% af " + fmtNum(r.b, 2) + " (dit resultat)", fmtNum(part, 2)],
["Hvad der er tilbage (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Helt tal", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Nuværende opsparing", min: 0 }, { id: "monthly", label: "Månedlig besparelse", min: 0 }, { id: "rate", label: "Årlig vækstrate, du forventer", min: 0, max: 100 }, { id: "years", label: "År til pensionen", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Din opsparing kunne være værd " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
" hvis de vokser med " + fmtNum(r.rate, 2) + "% om året, og du sparer " + fmtNum(r.monthly, 2) +
" om måneden, i din egen valuta. Vækstraten er din egen antagelse, ikke et løfte."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Vækst: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Hvad du indbetaler: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser vækst " + fmtNum(r.growth, 2) + " ud af den forventede pulje " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Nuværende opsparing", fmtNum(r.current, 2)],
["Månedlig besparelse", fmtNum(r.monthly, 2)],
["Total, du indbetaler", fmtNum(r.paid, 2)],
["Vækst ved " + fmtNum(r.rate, 2) + "% om året", fmtNum(r.growth, 2)],
["Forventet pulje (dit resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }, { id: "hours", label: "Timer om ugen", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Uger arbejdet om året", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Din timeløn er " + fmtNum(r.value, 2) + " for en årsløn på " + fmtNum(r.salary, 2) +
" til " + fmtNum(r.hours, 0) + " timer om ugen i " + fmtNum(r.weeks, 0) + " uger om året, i din egen valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Timeløn: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Timer om året: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Søjle, der viser timelønnen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Årsløn", fmtNum(r.salary, 2)],
["Timer om ugen", fmtNum(r.hours, 0)],
["Uger om året", fmtNum(r.weeks, 0)],
["Timer om året", fmtNum(r.hoursYear, 0)],
["Timeløn (dit resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Pris før skat", min: 0 }, { id: "rate", label: "Momssats", min: 0, max: 100 }],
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
sentenceText: "Totalen, der skal betales, er " + fmtNum(r.value, 2) + ": prisen på " + fmtNum(r.price, 2) + " plus moms på " +
fmtNum(r.tax, 2) + " til " + fmtNum(r.rate, 2) + "%, i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Moms: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Pris før skat: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser moms " + fmtNum(r.tax, 2) + " ud af totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Pris før skat", fmtNum(r.price, 2)],
["Momssats", fmtNum(r.rate, 2) + "%"],
["Moms", fmtNum(r.tax, 2)],
["Total at betale (dit resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Målbeløb", min: 0, allowZero: false }, { id: "years", label: "År at spare", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Årlig rentesats", min: 0, max: 100 }],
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
sentenceText: "Spar " + fmtNum(r.value, 2) + " om måneden i " + fmtNum(r.months, 0) + " måneder for at nå " +
fmtNum(r.target, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtNum(r.rate, 2) + "% om året, i din egen valuta."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Du indbetaler: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Renter tilføjer: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser, hvad du indbetaler " + fmtNum(r.paid, 2) + " ud af målet " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Målbeløb", fmtNum(r.target, 2)],
["Månedlig besparelse (dit resultat)", fmtNum(r.value, 2)],
["Måneder med opsparing", fmtNum(r.months, 0)],
["Total, du indbetaler", fmtNum(r.paid, 2)],
["Renter optjent undervejs", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Det regnestykke er for langt. Hold det under 200 tegn." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Det regnestykke kan ikke regnes ud: " + (e && e.message ? e.message : "tjek parenteserne og symbolerne.") + " Vinkler er i grader, og % betyder procent (50% er 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Det regnestykke er for stort til at vise som et tal. Prøv mindre tal." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Vinkler er i grader, og svaret rundes op til 10 decimaler (halvdelen rundes op)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Svar: " + fmtSci(r.value);
ctx.legendB.textContent = "Sum: " + r.expr;
ctx.bar.setAttribute("aria-label", "Søjle, der viser svaret " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Svar (dit resultat)", fmtSci(r.value)],
["Svar med 2 decimaler", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0 }, { id: "rate", label: "Årlig rentesats", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Totalen er " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" i simpel rente til " + fmtNum(r.rate, 2) + "% om året i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Optjente renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbeløb: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser renter " + fmtNum(r.interest, 2) + " ud af totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbeløb", fmtNum(r.principal, 2)],
["Simpel rente", fmtNum(r.interest, 2)],
["Samlet beløb (dit resultat)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standardafvigelse kræver mindst to tal. Skriv to eller flere tal, adskilt af kommaer." };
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
sentenceText: "Standardafvigelsen af dine " + r.nums.length + " tal er " + fmtNum(r.value, 4) +
" (populationsstandardafvigelse, regnet ud fra gennemsnittet af " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standardafvigelse: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Gennemsnit: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Søjle, der viser standardafvigelsen " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Hvor mange tal", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standardafvigelse (dit resultat)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("AUD", r.value) + " om året (" + fmtMoney("AUD", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("AUD", r.salary) + " efter indkomstskat og Medicare-afgiften. Din arbejdsgiver betaler også " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skat og afgift trukket fra: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("AUD", r.value) + " ud af lønnen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("AUD", r.salary)],
["Indkomstskat", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-afgift (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Nettoløn om året (dit resultat)", fmtMoney("AUD", r.value)],
["Nettoløn om måneden", fmtMoney("AUD", r.monthly)],
["Super betalt af din arbejdsgiver (12%, oveni)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("CAD", r.value) + " om året (" + fmtMoney("CAD", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("CAD", r.salary) + " efter føderal indkomstskat, CPP og EI. Provinsskat er ikke medregnet, og Quebec er ikke dækket."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Føderal skat, CPP og EI trukket fra: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("CAD", r.value) + " ud af lønnen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("CAD", r.salary)],
["Føderal indkomstskat", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (andet tillægsbidrag)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Arbejdsløshedsforsikring (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Nettoløn om året (dit resultat)", fmtMoney("CAD", r.value)],
["Nettoløn om måneden", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }, { id: "code", label: "Skattekodenummer", min: 0, max: 9999 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("GBP", r.value) + " om året (" + fmtMoney("GBP", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("GBP", r.salary) + " efter indkomstskat og National Insurance, på skattekode " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Skat og National Insurance trukket fra: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("GBP", r.value) + " ud af lønnen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("GBP", r.salary)],
["Indkomstskat", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Class 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Nettoløn om året (dit resultat)", fmtMoney("GBP", r.value)],
["Nettoløn om måneden", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("USD", r.value) + " om året (" + fmtMoney("USD", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("USD", r.salary) + " efter føderal indkomstskat og FICA. Statsskat er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Skat og FICA trukket fra: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("USD", r.value) + " ud af lønnen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("USD", r.salary)],
["Føderal indkomstskat", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus ekstra 0.9% hvis det gælder)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Nettoløn om året (dit resultat)", fmtMoney("USD", r.value)],
["Nettoløn om måneden", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Et af tidspunkterne er ikke gyldigt. Timer går fra 0 til 23 og minutter fra 0 til 59." };
var g = readNums(v, [{ id: "hours", label: "Timer, der skal lægges til eller trækkes fra", min: 0, max: 23 }, { id: "minutes", label: "Minutter, der skal lægges til eller trækkes fra", min: 0, max: 59 }],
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
sentenceText: "Tiden mellem " + fmtClock(r.start) + " og " + fmtClock(r.end) + " er " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " er " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tid mellem de to tidspunkter: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Søjle, der viser " + durText + " ud af en hel dag");
renderTable(ctx.breakBody, [
["Tid mellem de to tidspunkter (dit resultat)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Regning i alt", min: 0 }, { id: "tip", label: "Drikkepengeprocent", min: 0, max: 100 }, { id: "people", label: "Antal personer", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Hver af " + fmtNum(r.people, 0) + " personer betaler " + fmtNum(r.value, 2) + ": regningen på " + fmtNum(r.bill, 2) +
" plus drikkepenge på " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) er " + fmtNum(r.total, 2) + " i alt, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Hver person betaler: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Drikkepenge: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser drikkepengene " + fmtNum(r.tipAmt, 2) + " ud af totalen " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Drikkepenge (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Total at betale", fmtNum(r.total, 2)],
["Antal personer", fmtNum(r.people, 0)],
["Hver person betaler (dit resultat)", fmtNum(r.value, 2)],
["Drikkepenge pr. person", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Momssats", min: 0, max: 100 }],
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
? "Prisen uden moms er " + fmtNum(r.net, 2) + ": momsen inde i " + fmtNum(r.gross, 2) + " til " + fmtNum(r.rate, 2) + "% er " + fmtNum(r.vat, 2) + "."
: "Prisen med moms er " + fmtNum(r.gross, 2) + ": moms på " + fmtNum(r.vat, 2) + " til " + fmtNum(r.rate, 2) + "% på " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "Moms: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettopris: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser moms " + fmtNum(r.vat, 2) + " ud af bruttoprisen " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettopris (uden moms)", fmtNum(r.net, 2)],
["Moms ved " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Bruttopris (med moms)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " er " + fmtPct(r.value) + " af " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Delen: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Resten af helheden: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser " + fmtNum(r.a, 2) + " som " + fmtPct(r.value) + " af " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Helt tal", fmtNum(r.b, 2)],
["Andel (dit resultat)", fmtPct(r.value)],
["Resten af helheden (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Antal aktier", min: 0, allowZero: false }, { id: "price", label: "Aktiekurs", min: 0, allowZero: false }, { id: "div", label: "Årligt udbytte pr. aktie", min: 0 }, { id: "divgrowth", label: "Udbyttevækst om året", min: -90, max: 100 }, { id: "pricegrowth", label: "Kursvækst om året", min: -90, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Udbytteskatteprocent", min: 0, max: 100 }],
          "Skriv aktierne, kursen, udbyttet og årene, og fremskrivningen vises her — ingen knap at trykke på.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\"År\" skal være et helt antal år, fordi udbytter udbetales én gang om året her. Skriv et helt tal." };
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
          sentenceText: fmtNum(r.startShares, 2) + " aktier købt for " + fmtNum(r.startValue, 2) + " kan være " + fmtNum(r.value, 2) +
            " værd efter " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + ", med " + fmtNum(r.totalDiv, 2) +
            " i udbytter efter skat undervejs, i din egen valuta. Udbytter og kurser er dine egne antagelser, ikke et løfte."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Værdistigning: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Startværdi: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Søjle, der viser en værdistigning på " + fmtNum(growth, 2) + " af slutværdien " + fmtNum(r.value, 2));
        var rows = [
          ["Startværdi (" + fmtNum(r.startShares, 2) + " aktier til " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Samlede udbytter modtaget (efter skat)", fmtNum(r.totalDiv, 2)],
          ["Aktier ved slutningen", fmtNum(r.endShares, 2)],
          ["Aktiekurs ved slutningen", fmtNum(r.endPrice, 2)],
          ["Porteføljens slutværdi (dit resultat)", fmtNum(r.value, 2)],
          ["Udbytteindkomst det sidste år (før skat)", fmtNum(r.finalYearDiv, 2)],
          ["Afkast af omkostningen (udbytte det sidste år ÷ startværdi)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["År " + row.year + " udbytte (efter skat)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Årligt udbytte pr. aktie", min: 0 }, { id: "price", label: "Aktiekurs", min: 0, allowZero: false }],
          "Skriv det årlige udbytte pr. aktie og aktiekursen, og procenten vises her — ingen knap at trykke på.");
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
          sentenceText: "Et udbytte på " + fmtNum(r.div, 2) + " om året på en aktie til " + fmtNum(r.price, 2) +
            " er en udbytteprocent på " + fmtPct(r.value) + ". Hundrede aktier ville udbetale " + fmtNum(r.yearly100, 2) +
            " om året, omkring " + fmtNum(r.monthly100, 2) + " om måneden, i din egen valuta."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Udbytteprocent: " + fmtPct(r.value);
        ctx.legendB.textContent = "Aktiekurs: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Søjle, der viser en udbytteprocent på " + fmtPct(r.value) + " på en skala til 10%");
        var rows = [
          ["Årligt udbytte pr. aktie", fmtNum(r.div, 2)],
          ["Aktiekurs", fmtNum(r.price, 2)],
          ["Udbytteprocent (dit resultat)", fmtPct(r.value)],
          ["Årligt udbytte fra 100 aktier", fmtNum(r.yearly100, 2)],
          ["Gennemsnitlig månedlig indkomst fra 100 aktier", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Udbytte pr. aktie, der skal til for en procent på " + target + "% til denne kurs", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Udbyttebeløb", min: 0, allowZero: false }],
          "Skriv udbyttebeløbet og vælg landet og satserne, og skatten vises her — ingen knap at trykke på.");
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
            sentenceText: "Den amerikanske føderale skat på et " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "ikke-kvalificeret") +
              " udbytte ved " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", plus nettoskatten på investeringsindkomst på 3,8%," : "") +
              " er " + fmtNum(r.tax, 2) + ", hvilket efterlader " + fmtNum(r.after, 2) + " efter skat, i amerikanske dollars. Delstatsskat er ikke medregnet."
          });
          rows = [
            ["Udbyttebeløb", fmtNum(r.amount, 2)],
            ["Udbyttetype", r.qualified ? "Kvalificeret" : "Ikke-kvalificeret"],
            ["Føderal sats, du valgte", fmtPct(r.rate)],
            ["Føderal skat ved den sats", fmtNum(r.amount * r.rate / 100, 2)],
            ["Nettoskat på investeringsindkomst (3,8%)", fmtNum(r.niit, 2)],
            ["Samlet føderal skat (dit resultat)", fmtNum(r.tax, 2)],
            ["Udbytte tilbage efter skat", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Den canadiske føderale skat på et " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "ikke-kvalificeret") +
              " udbytte ved en føderal marginalskattesats på " + fmtNum(r.crate, 2) + "% er " + fmtNum(r.tax, 2) +
              " efter den føderale udbytteskattekredit, hvilket efterlader " + fmtNum(r.after, 2) + " efter føderal skat, i canadiske dollars. Provinsskat og den provinsielle kredit er ikke medregnet."
          });
          rows = [
            ["Udbyttebeløb", fmtNum(r.amount, 2)],
            ["Udbyttetype", r.eligible ? "Kvalificeret" : "Ikke-kvalificeret"],
            ["Opgrosset (skattepligtigt) beløb", fmtNum(r.taxable, 2)],
            ["Føderal skat før kreditten", fmtNum(r.fed, 2)],
            ["Føderal udbytteskattekredit", "\u2212" + fmtNum(r.credit, 2)],
            ["Føderal nettoskat (dit resultat)", fmtNum(r.tax, 2)],
            ["Udbytte tilbage efter føderal skat", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Skat: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Du beholder: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Søjle, der viser skat på " + fmtNum(r.tax, 2) + " af udbyttet på " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Bådens pris", min: 0, allowZero: false },
          { id: "down", label: "Udbetaling", min: 0 },
          { id: "years", label: "Låneløbetid (år)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Rentesats (ÅOP)", min: 0, max: 40 }
        ], "Skriv b\u00E5dens pris, udbetaling, l\u00F8betid og rente, og den m\u00E5nedlige betaling vises her \u2014 ingen knap at trykke p\u00E5.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201DL\u00E5nel\u00F8betid (\u00E5r)\u201D skal v\u00E6re et helt antal \u00E5r, som 5 eller 10. Indtast venligst et heltal." };
        if (down >= price) return { state: "invalid", message: "Udbetalingen skal være mindre end bådens pris, ellers er der intet tilbage at låne. Indtast venligst en mindre udbetaling." };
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
          sentenceText: "Låner " + fmtNum(r.loan, 2) + " over " + r.years + pluralWord(r.years, " år", " år") + " ved " + fmtNum(r.apr, 2) + "% koster " + fmtNum(r.value, 2) + " om måneden. Renten alene løber op i " + fmtNum(r.totalInterest, 2) + ", så båden koster " + fmtNum(r.totalCost, 2) + " alt inklusive din udbetaling."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Rente: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Lån tilbagebetalt: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Søjle der viser, at renten er " + fmtNum(ipct, 1) + " procent af alt, hvad du betaler långiveren");
        var rows = [
          ["Bådens pris", fmtNum(r.price, 2)],
          ["Udbetaling", fmtNum(r.down, 2)],
          ["Lånebeløb", fmtNum(r.loan, 2)],
          ["Månedlig betaling (dit resultat)", fmtNum(r.value, 2)],
          ["Samlet rente over lånet", fmtNum(r.totalInterest, 2)],
          ["Sum af alle betalinger", fmtNum(r.totalPayments, 2)],
          ["Samlet pris inklusive udbetaling", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Restgæld efter år " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Købsbeløb", min: 0, allowZero: false },
          { id: "rate", label: "Rentesats", min: 0, max: 20 },
          { id: "years", label: "År holdt", min: 0, allowZero: false, max: 30 }
        ], "V\u00E6lg en serie, skriv bel\u00F8bet, renten og hvor l\u00E6nge obligationen holdes, og v\u00E6rdien vises her \u2014 ingen knap at trykke p\u00E5.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201D\u00C5r holdt\u201D skal v\u00E6re i hele halve \u00E5r (0.5, 1, 1.5, 2 \u2026), fordi spareobligationsrente l\u00E6gges til hver sjette m\u00E5ned. Juster det venligst." };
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
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " obligation, der tjener " + fmtNum(r.rate, 2) + "% ville være værd " + fmtNum(r.value, 2) + " efter " + fmtSci(r.years) + pluralWord(r.years, " år", " år") + " \u2014 " + fmtNum(r.interest, 2) + " af det er rente.";
        if (r.guaranteed) sentence += " Tallet bruger statskassens garanti for, at en Series EE-obligation er mindst det dobbelte af k\u00F8bsprisen v\u00E6rd ved 20 \u00E5r, fordi renten alene ikke f\u00E5r den derhen.";
        if (r.penalty > 0) sentence += " Indløsning før 5 år ville fortabte de sidste 3 måneders rente, hvilket giver " + fmtNum(r.redeem, 2) + " i stedet.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Tjent rente: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Du satte ind: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Søjle der viser, at renten er " + fmtNum(ipct, 1) + " procent af obligationens v\u00E6rdi");
        var rows = [
          ["Obligationsserie", name],
          ["Købsbeløb", fmtNum(r.amount, 2)],
          ["Anvendt rentesats", fmtNum(r.rate, 2) + "%"],
          ["År holdt", fmtSci(r.years)],
          ["Tjent rente", fmtNum(r.interest, 2)],
          ["Nuværende værdi (dit resultat)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-års fordoblingsgaranti anvendt", "Ja \u2014 v\u00E6rdi l\u00F8ftet til " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["V\u00E6rdi ved indl\u00F8sning i dag (3 m\u00E5neders rente fortabt)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Boligpris", min: 0, allowZero: false },
          { id: "down", label: "Udbetaling", min: 0 },
          { id: "income", label: "Indkomst fra selvstændig virksomhed (2-års gennemsnit)", min: 0, allowZero: false },
          { id: "debts", label: "Månedlig gæld", min: 0 },
          { id: "rate", label: "Rentesats", min: 0, max: 30 },
          { id: "years", label: "Låneløbetid (år)", min: 0, allowZero: false, max: 40 }
        ], "Skriv boligprisen, udbetalingen, din gennemsnitlige indkomst fra selvst\u00E6ndig virksomhed, g\u00E6ld, rente og l\u00F8betid, og betalingen og forholdene vises her \u2014 ingen knap at trykke p\u00E5.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201DL\u00E5nel\u00F8betid (\u00E5r)\u201D skal v\u00E6re et helt antal \u00E5r, som 15 eller 30. Indtast venligst et heltal." };
        if (down >= price) return { state: "invalid", message: "Udbetalingen skal være mindre end boligprisen, ellers er der intet tilbage at låne. Indtast venligst en mindre udbetaling." };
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
          ? "Den betaling ligger inden for 28/43-vejledningen, långivere almindeligvis bruger."
          : "Den betaling er over 28/43-vejledningen, l\u00E5ngivere almindeligvis bruger \u2014 p\u00E5 disse tal er den st\u00F8rste betaling inden for vejledningen " + fmtNum(r.maxPmt, 2) + ", hvilket understøtter en bolig omkring " + fmtNum(r.maxPrice, 2) + " med din udbetaling.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Betalingen på " + fmtNum(r.loan, 2) + " ved " + fmtNum(r.rate, 2) + "% over " + r.years + " år er " + fmtNum(r.value, 2) + " om måneden. Mod en gennemsnitlig månedlig indkomst på " + fmtNum(r.mi, 2) + " det er et forende-forhold på " + fmtNum(r.front, 2) + "% og et bagende-forhold på " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Bagende-forhold: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Almindelig vejledningsgrænse: 43%";
        ctx.bar.setAttribute("aria-label", "Søjle der viser bagende-forholdet " + fmtNum(r.back, 2) + " procent mod vejledningsgrænsen på 43 procent");
        renderTable(ctx.breakBody, [
          ["Boligpris", fmtNum(r.price, 2)],
          ["Udbetaling", fmtNum(r.down, 2)],
          ["Lånebeløb", fmtNum(r.loan, 2)],
          ["Månedlig betaling (dit resultat)", fmtNum(r.value, 2)],
          ["Gennemsnitlig m\u00E5nedlig indkomst (2-\u00E5rs gennemsnit \u00F7 12)", fmtNum(r.mi, 2)],
          ["Forende-forhold (kun betaling)", fmtNum(r.front, 2) + "%"],
          ["Bagende-forhold (betaling + gæld)", fmtNum(r.back, 2) + "%"],
          ["Største betaling inden for 28/43-vejledningen", fmtNum(r.maxPmt, 2)],
          ["Dyreste bolig inden for vejledningen (med din udbetaling)", fmtNum(r.maxPrice, 2)],
          ["Inden for 28/43-vejledningen?", r.within ? "Ja" : "Nej"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Skriv et udtryk ovenfor \u2014 for eksempel 36/48, 7/4, 12:18 eller 2x+3x \u2014 og den forenklede form vises her. V\u00E6lg f\u00F8rst, hvilken slags udtryk det er." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke en br\u00F8k, dette v\u00E6rkt\u00F8j kan l\u00E6se. Brug formen top/bund med heltal, som 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Bunden af en br\u00F8k kan ikke v\u00E6re 0 \u2014 division med nul har intet svar. \u00C6ndr venligst bundtallet." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Den største fælles divisor af " + Math.abs(num) + " og " + den + " er " + d + ".");
          if (d > 1) steps.push("Divider top og bund med " + d + ": " + num + " \u00F7 " + d + " = " + rn + " og " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Top og bund deler ingen fælles faktor større end 1, så brøken er allerede i laveste led.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Brøk";
          } else {
            kindLabel = "Blandet tal";
            if (rd === 1) { result = String(rn); steps.push("Bunden dividerer toppen præcist, så svaret er heltallet " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Toppen er mindre end bunden, så den forbliver en ægte brøk: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Divider " + rn + " af " + rd + ": det er " + whole + " helt med " + rem + " til overs, hvilket giver det blandede tal " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke et forhold, dette v\u00E6rkt\u00F8j kan l\u00E6se. Brug formen a:b, som 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke et forhold, dette v\u00E6rkt\u00F8j kan l\u00E6se. Begge sider af a:b skal v\u00E6re tal, som 12:18." };
          if (b === 0) return { state: "invalid", message: "Det andet tal i et forhold kan ikke være 0. Ændr det venligst." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Dette forholdsværktøj virker med positive tal. Fjern venligst minustegnet." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Gang begge sider med " + scale + " for at rydde decimalerne: " + ai + ":" + bi + ".");
          steps.push("Den største fælles divisor af " + ai + " og " + bi + " er " + g2 + ".");
          if (g2 > 1) steps.push("Divider begge sider med " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " og " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Forhold";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke en algebraisk br\u00F8k, dette v\u00E6rkt\u00F8j kan l\u00E6se. Brug formen 6x/9 \u2014 et led over et heltal." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Bunden af en brøk kan ikke være 0. Ændr den venligst." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Dette værktøj forenkler heltal koefficienter. Brug venligst et heltal foran variablen." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Den største fælles divisor af " + ci + " og " + dn + " er " + gg + ".");
            if (gg > 1) steps.push("Divider koefficienten og bunden med " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " og " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke et udtryk, dette v\u00E6rkt\u00F8j kan l\u00E6se. Brug led som 2x+3x eller 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201D er ikke et udtryk, dette v\u00E6rkt\u00F8j kan l\u00E6se. Brug enkle led som 2x+3x, 10x-4x eller 3x+2y \u2014 \u00E9n variabel pr. led, ingen parenteser eller potenser." };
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
            steps.push("Grupper de ens led \u2014 led med pr\u00E6cis den samme variabeldel.");
            steps.push("Læg koefficienterne sammen inde i hver gruppe og behold variabeldelen uændret.");
            if (keys.length < combined) steps.push("Grupper, der lægger sig til nul, falder helt ud.");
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
          sentenceText: r.typed + " forenkles til " + r.result + ". Trinene nedenfor viser pr\u00E6cis, hvordan den kommer derhen \u2014 intet afrundes eller skjules."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Forenklet: " + r.result;
        ctx.legendB.textContent = "Du skrev: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Søjle for det forenklede resultat " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Trin " + (ix + 1), s]; });
        rows.push([r.kindLabel + " i laveste led (dit resultat)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0 }, { id: "contribution", label: "Årligt bidrag", min: 0 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Antaget årligt indeksafkast", min: -100, max: 100 }, { id: "cap", label: "Loft", min: 0, max: 100 }, { id: "floor", label: "Gulv", min: 0, max: 100 }, { id: "participation", label: "Deltagelsesgrad", min: 0, max: 1000 }],
          "Skriv startbeløbet, det årlige bidrag, årene og krediteringsreglerne, og den illustrerede værdi vises her \u2014 ingen knap at trykke på.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Gulvet kan ikke ligge over loftet. Sænk gulvet eller hæv loftet, og illustrationen vises her." };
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
          sentenceText: "Med en krediteret sats på " + fmtPct(r.credited) + " om året, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " om året vokser til " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            ". Dette er en illustration af, hvordan indekskreditering fungerer \u2014 ikke et policetilbud og ikke forsikringsrådgivning."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Krediteret vækst: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Penge, du har sat ind: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Søjle, der viser krediteret vækst " + fmtNum(r.growth, 2) + " ud af den endelige værdi " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Startbeløb", fmtNum(r.principal, 2)],
          ["Tilføjede bidrag", fmtNum(r.paidIn - r.principal, 2)],
          ["I alt har du sat ind", fmtNum(r.paidIn, 2)],
          ["Krediteret vækst", fmtNum(r.growth, 2)],
          ["Krediteret sats hvert år", fmtPct(r.credited)],
          ["Endelig værdi (dit resultat)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Skriv målbeløbet og de tal, du kender, vælg hvad der skal løses for, og det manglende tal vises her \u2014 ingen knap at trykke på.";
        var gF = readNums(v, [{ id: "futureValue", label: "Målfremtidsværdi", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Årlig rentesats", min: 0, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0, allowZero: false }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0, allowZero: false }, { id: "rate", label: "Årlig rentesats", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Med en sats på nul vokser pengene aldrig, så tiden kan ikke regnes ud. Indtast en sats over nul." };
        if (fv <= p) return { state: "invalid", message: "Målet ligger ikke over startbeløbet, så der er ingen væksttid at regne ud. Indtast et mål over startbeløbet." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "én gang om året" : r.n + " gange om året";
        var sentence;
        if (r.mode === "principal") {
          sentence = "For at nå " + fmtNum(r.fv, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtPct(r.rate) +
            " om året, med rentetilskrivning " + nText + ", skal du starte med " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " vokser til " + fmtNum(r.fv, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            " kun hvis den årlige sats er " + fmtPct(r.rate) + ", med rentetilskrivning " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " skal bruge " + fmtNum(r.years, 2) + " år til at vokse til " + fmtNum(r.fv, 2) + " til " + fmtPct(r.rate) +
            " om året, med rentetilskrivning " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Startbeløb (dit resultat): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Målfremtidsværdi: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Søjle, der viser startbeløbet " + fmtNum(r.principal, 2) + " ud af målfremtidsværdien " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Vækst, der er brug for: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Startbeløb: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Søjle, der viser vækst, der er brug for " + fmtNum(r.fv - r.principal, 2) + " ud af målfremtidsværdien " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Målfremtidsværdi", fmtNum(r.fv, 2)],
          ["Startbeløb" + (r.mode === "principal" ? " (dit resultat)" : ""), fmtNum(r.principal, 2)],
          ["Årlig sats" + (r.mode === "rate" ? " (dit resultat)" : ""), fmtPct(r.rate)],
          ["År" + (r.mode === "years" ? " (dit resultat)" : ""), fmtNum(r.years, 2)],
          ["Rentetilskrivning", r.n === 1 ? "Én gang om året" : r.n + " gange om året"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbeløb", min: 0 }, { id: "rate", label: "Årlig rentesats", min: 0, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Beløb, der tages ud hver periode", min: 0 }],
          "Skriv startbeløbet, den årlige sats, årene og beløbet, du tager ud, og saldoen, der er tilbage, vises her \u2014 ingen knap at trykke på.");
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
        var freq = r.n === 1 ? "hvert år" : r.n === 2 ? "hvert halvår" : r.n === 4 ? "hvert kvartal" : r.n === 12 ? "hver måned" : "hver periode";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " til " + fmtPct(r.rate) + " om året, med udtag på " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", løber tør i år " + Math.ceil(r.depPeriod / r.n) + " \u2014 efter det er der intet tilbage at tage ud. I alt tog du ud " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " til " + fmtPct(r.rate) + " om året, med udtag på " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", efterlader " + fmtNum(r.value, 2) + " efter " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            ". Du tog ud " + fmtNum(r.totW, 2) + " undervejs.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Optjente renter: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Startbeløb: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Søjle, der viser optjente renter " + fmtNum(r.totI, 2) + " mod et startbeløb på " + fmtNum(r.principal, 2));
        var rows = [
          ["Startbeløb", fmtNum(r.principal, 2)],
          ["Optjente renter", fmtNum(r.totI, 2)],
          ["I alt taget ud", fmtNum(r.totW, 2)],
          ["Endelig saldo (dit resultat)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Pengene løber tør", "År " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Alder i år", min: 10, max: 100 }, { id: "weight", label: "Vægt i kilogram", min: 30, max: 300 }, { id: "height", label: "Højde i centimeter", min: 100, max: 250 }],
          "Skriv din alder, vægt og højde, og din metaboliske alder vises her \u2014 ingen knap at trykke på.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CKropsfedt\u201D skal være en procentdel mellem 1 og 70, eller feltet skal stå tomt. Tjek tallet og prøv igen." };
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
        var diffText = diff === 0 ? "det samme som din rigtige alder" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " år " : " år ") + (diff > 0 ? "ældre end din rigtige alder" : "yngre end din rigtige alder");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Din hvileforbrænding (BMR) er cirka " + fmtNum(r.bmr, 0) + " kalorier om dagen. På Mifflin-St Jeor-alderskurven er det forbrændingen hos en " +
            fmtNum(r.value, 0) + "-årig med din kropsbygning, så din metaboliske alder er cirka " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Det er kun et skøn, ikke en medicinsk måling."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolisk alder: " + fmtNum(r.value, 0) + " år";
        ctx.legendB.textContent = "Din rigtige alder: " + fmtNum(r.age, 0) + " år";
        ctx.bar.setAttribute("aria-label", "Søjle, der viser metabolisk alder " + fmtNum(r.value, 0) + " på en skala til 90 år");
        renderTable(ctx.breakBody, [
          ["Din rigtige alder", fmtNum(r.age, 0) + " år"],
          ["Hvileforbrænding (BMR)", fmtNum(r.bmr, 0) + " kalorier om dagen"],
          ["BMR-metode", r.method === "katch" ? "Katch-McArdle (bruger dit kropsfedt)" : "Mifflin-St Jeor-ligningen"],
          ["Metabolisk alder (dit resultat)", fmtNum(r.value, 0) + " år"],
          ["Sammenlignet med din rigtige alder", diff === 0 ? "Det samme" : Math.abs(diff) + (Math.abs(diff) === 1 ? " år " : " år ") + (diff > 0 ? "ældre" : "yngre")]
        ]);
      }
    };

