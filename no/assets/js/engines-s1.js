ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "En av datoene er ikke en ekte kalenderdato. Velg begge datoene fra kalenderboksene." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Fødselsdatoen må være i 1900 eller senere. Velg en senere dato." };
if (asof < dob) return { state: "invalid", message: "Fødselsdatoen er etter datoen du måler til. Velg en fødselsdato på eller før denne datoen." };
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
return r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " måned, " : " måneder, ") + r.days + (r.days === 1 ? " dag" : " dager");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " måned, " : " måneder, ") + r.days + (r.days === 1 ? " dag" : " dager");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Din alder er " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dager totalt."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Alder: " + text;
ctx.legendB.textContent = "Totalt levde dager: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Søyle som viser alder i år " + r.years + " på en skala til 100");
renderTable(ctx.breakBody, [
["Alder (resultatet ditt)", text],
["Totale måneder", fmtNum(r.totalMonths, 0)],
["Totale uker", fmtNum(r.totalWeeks, 0)],
["Totalt antall dager", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Bilpris", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Rente", min: 0, max: 100 }, { id: "years", label: "Varighet i år", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Egenkapitalen kan ikke være mer enn bilprisen. Vennligst senk egenkapitalen eller øk prisen." };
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
sentenceText: "Din månedlige betaling er " + fmtNum(r.value, 2) + " for lån " + fmtNum(r.borrowed, 2) +
" (en bil priset til " + fmtNum(r.price, 2) + " minus en egenkapital på " + fmtNum(r.deposit, 2) + ") over " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " kl " + fmtNum(r.rate, 2) + "% i året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Lånt beløp: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser totale renter " + fmtNum(r.interest, 2) + " av totalt betalt " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bilpris", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Lånt beløp", fmtNum(r.borrowed, 2)],
["Månedlig betaling (resultatet ditt)", fmtNum(r.value, 2)],
["Total rente", fmtNum(r.interest, 2)],
["Totalt betalt over " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Høyde i centimeter må være mellom 50 og 250. Angi en høyde i dette området." };
if (w < 10 || w > 400) return { state: "invalid", message: "Vekt i kilo må være mellom 10 og 400. Angi en vekt i det området." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Høyde i tommer må være mellom 20 og 100. Angi en høyde i dette området." };
if (w < 22 || w > 880) return { state: "invalid", message: "Vekt i pounds må være mellom 22 og 880. Angi en vekt i det området." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "en sunn vekt" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Din BMI er " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Din BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Sunn vekt for høyden din: " + fmtNum(r.low, 1) + " til " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Søyle som viser BMI " + fmtNum(r.value, 1) + " på en skala til 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " inn")],
["BMI (resultatet ditt)", fmtNum(r.value, 1)],
["Category", r.cat],
["Sunt vektområde for høyden din", fmtNum(r.low, 1) + " til " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vekt i kilo", min: 30, max: 300 }, { id: "height", label: "Høyde i centimeter", min: 100, max: 250 }, { id: "age", label: "Alder i år", min: 10, max: 100 }],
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
sentenceText: "Din basal metabolske rate (BMR) er ca " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalorier om dagen";
ctx.legendB.textContent = "Daglig behov med lett aktivitet: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalorier";
ctx.bar.setAttribute("aria-label", "Søyle som viser BMR " + fmtNum(r.value, 0) + " på en skala til 3,000");
renderTable(ctx.breakBody, [
["BMR i hvile (resultatet ditt)", fmtNum(r.value, 0) + " kalorier om dagen"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalorier om dagen"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalorier om dagen"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalorier om dagen"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vekt i kilo", min: 30, max: 300 }, { id: "height", label: "Høyde i centimeter", min: 100, max: 250 }, { id: "age", label: "Alder i år", min: 10, max: 100 }],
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
sentenceText: "Ditt daglige kaloribehov (TDEE) handler om " + fmtNum(r.value, 0) + " kalorier om dagen. Det er din hvileforbrenning " +
fmtNum(r.bmr, 0) + " kalorier ganger en aktivitetsfaktor på " + r.act + ". Det er kun en veiledning, ikke en diettplan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Daglige kalorier (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Hvileforbrenning (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Søyle som viser daglige kalorier " + fmtNum(r.value, 0) + " på en skala til 4,000");
renderTable(ctx.breakBody, [
["Hvileforbrenning (BMR)", fmtNum(r.bmr, 0) + " kalorier om dagen"],
["Aktivitetsfaktor", String(r.act)],
["Daglige kalorier, TDEE (resultatet ditt)", fmtNum(r.value, 0) + " kalorier om dagen"],
["Å gå ned omtrent et halvt kilo i uken", fmtNum(r.value - 500, 0) + " kalorier om dagen"],
["Å gå sakte opp i vekt", fmtNum(r.value + 500, 0) + " kalorier om dagen"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0 }, { id: "rate", label: "Årlig rente", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " vokser til " + fmtNum(r.value, 2) + " inn " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
" kl " + fmtNum(r.rate, 2) + "% i året, med rentes rente " + (r.n === 1 ? "en gang i året" : r.n + " ganger i året") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Opptjente renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbeløp: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser opptjent renter " + fmtNum(r.interest, 2) + " ut av den fremtidige verdien " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbeløp", fmtNum(r.principal, 2)],
["Opptjente renter", fmtNum(r.interest, 2)],
["Fremtidig verdi (resultatet ditt)", fmtNum(r.value, 2)],
["Effektiv årlig rate", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "En av datoene er ikke en ekte kalenderdato. Velg begge datoene fra kalenderboksene." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Begge datoene må være mellom 1900 og 2100. Velg datoer innenfor dette området." };
}
var g = readNums(v, [{ id: "days", label: "Antall dager", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dag" : " dager"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dag" : " dager");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dager før " : fmtNum(r.days, 0) + " dager etter ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Det finnes " + betweenText + " mellom " + fmtDateLong(r.start) + " og " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " er " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dager mellom datoene: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Søyle viser " + betweenText + " på en skala til ett år");
renderTable(ctx.breakBody, [
["Dager mellom de to datoene (resultatet ditt)", betweenText],
[fmtNum(r.days, 0) + " dager etter " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dager før " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Salgsprisen er " + fmtNum(r.value, 2) + " etter lagring " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% rabatt på prisen på " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Salgspris: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Du sparer: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser salgsprisen " + fmtNum(r.value, 2) + " ut av full pris " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Full pris", fmtNum(r.price, 2)],
["rabatt (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Du sparer", fmtNum(r.saved, 2)],
["Salgspris (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Første toppnummer", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Første nederste nummer", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Andre toppnummer", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Andre nederste nummer", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "En brøk kan ikke ha null på bunnen. Endre et hvilket som helst null nederste tall til et annet tall." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Brøker trenger hele tall på toppen og bunnen. Skriv hele tall, for eksempel 1 over 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Du kan ikke dele på en brøk verdt null. Endre den andre brøken til en som ikke er null." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (ca " + fmtNum(r.value, 2) + " som en desimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Svar: " + frac;
ctx.legendB.textContent = "Som en desimal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser svaret " + frac + " som andel av 1");
renderTable(ctx.breakBody, [
["Første brøk", r.n1 + "/" + r.d1],
["Andre brøkdel", r.n2 + "/" + r.d2],
["Svar som en brøk (resultatet ditt)", frac],
["Svar som en desimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("AUD", r.value) + " et år på en lønn på " + fmtMoney("AUD", r.salary) +
", utarbeidet uten krav om fradrag eller motregning. Medicare-avgiften er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skattefri terskel: A$18,200";
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("AUD", r.value) + " ut av lønnen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("AUD", r.salary)],
["Skattefri terskel", "A$18,200"],
["Inntektsskatt (resultatet ditt)", fmtMoney("AUD", r.value)],
["Inntektsskatt i måneden", fmtMoney("AUD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din føderale inntektsskatt er " + fmtMoney("CAD", r.value) + " et år på en lønn på " + fmtMoney("CAD", r.salary) +
", etter den grunnleggende personlige beløpet kreditt på " + fmtMoney("CAD", r.credit) + ". Provinsskatt er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Føderal inntektsskatt: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Personlig grunnbeløp: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Søyle som viser føderal inntektsskatt " + fmtMoney("CAD", r.value) + " ut av lønnen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("CAD", r.salary)],
["Skatt på parentes, før kreditter", fmtMoney("CAD", r.gross)],
["Personlig grunnbeløp", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Føderal inntektsskatt (resultatet ditt)", fmtMoney("CAD", r.value)],
["Føderal skatt i måneden", fmtMoney("CAD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }, { id: "code", label: "Skattekodenummer", min: 0, max: 9999 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("GBP", r.value) + " et år på en lønn på " + fmtMoney("GBP", r.salary) +
", etter et personlig fradrag på " + fmtMoney("GBP", r.pa) + " på skattekode " + fmtNum(r.code, 0) + "L. Folketrygd er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Skattepliktig inntekt: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("GBP", r.value) + " ut av lønnen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("GBP", r.salary)],
["Personlig godtgjørelse", "\u2212" + fmtMoney("GBP", r.pa)],
["Skattepliktig inntekt", fmtMoney("GBP", r.taxable)],
["Inntektsskatt (resultatet ditt)", fmtMoney("GBP", r.value)],
["Inntektsskatt i måneden", fmtMoney("GBP", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din føderale inntektsskatt er " + fmtMoney("USD", r.value) + " et år på en lønn på " + fmtMoney("USD", r.salary) +
", etter " + fmtMoney("USD", r.ded) + " standard fradrag. Statsskatt og FICA er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Føderal inntektsskatt: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Skattepliktig inntekt: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Søyle som viser føderal inntektsskatt " + fmtMoney("USD", r.value) + " ut av lønnen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("USD", r.salary)],
["Standard fradrag", "\u2212" + fmtMoney("USD", r.ded)],
["Skattepliktig inntekt", fmtMoney("USD", r.taxable)],
["Føderal inntektsskatt (resultatet ditt)", fmtMoney("USD", r.value)],
["Føderal skatt i måneden", fmtMoney("USD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominell årlig rate", min: 0, max: 100 }],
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
sentenceText: "Den årlige avkastningen (APY) er " + fmtPct(r.value) + " for en nominell rente på " + fmtNum(r.rate, 2) +
"% i året med rentes rente " + (r.n === 1 ? "en gang i året" : r.n + " ganger i året") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominell pris: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Søyle som viser den årlige avkastningen " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominell årlig rate", fmtPct(r.rate)],
["Ganger renten legges til i året", String(r.n)],
["Årlig avkastning, APY (resultatet ditt)", fmtPct(r.value)],
["Hva 100 vokser til på ett år", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebeløp", min: 0 }, { id: "rate", label: "Rente", min: 0, max: 100 }, { id: "years", label: "Varighet i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månedlige betaling er " + fmtNum(r.value, 2) + " for et lån på " + fmtNum(r.loan, 2) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " kl " + fmtNum(r.rate, 2) + "% i året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Lånt beløp: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser totale renter " + fmtNum(r.interest, 2) + " av totalt betalt " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Lånt beløp", fmtNum(r.loan, 2)],
["Månedlig betaling (resultatet ditt)", fmtNum(r.value, 2)],
["Total rente", fmtNum(r.interest, 2)],
["Totalt betalt over " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebeløp", min: 0 }, { id: "rate", label: "Rente", min: 0, max: 100 }, { id: "years", label: "Varighet i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månedlige betaling er " + fmtMoney(cur, r.value) + " for et lån på " + fmtMoney(cur, r.loan) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " kl " + fmtNum(r.rate, 2) + "% i året."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale renter: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Søyle som viser totale renter " + fmtMoney(cur, r.interest) + " av totalt betalt " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Lånebeløp", fmtMoney(cur, r.loan)],
["Månedlig betaling (resultatet ditt)", fmtMoney(cur, r.value)],
["Total rente", fmtMoney(cur, r.interest)],
["Totalt betalt over " + fmtNum(r.years, 0) + " år", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " økning" : (r.value < 0 ? " nedgang" : " ingen endring");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "en økning" : (r.value < 0 ? "en nedgang" : "ingen endring");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Fra " + fmtNum(r.a, 2) + " til " + fmtNum(r.b, 2) + " er " + word + " av " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Ny verdi: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Målt mot den største av de to verdiene";
ctx.bar.setAttribute("aria-label", "Søyle som viser den nye verdien " + fmtNum(r.b, 2) + " mot den gamle verdien " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Gammel verdi", fmtNum(r.a, 2)],
["Ny verdi", fmtNum(r.b, 2)],
["Forskjellen (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Endre (resultatet ditt)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% av " + fmtNum(r.b, 2) + " er " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Resultatet ditt: " + fmtNum(part, 2);
ctx.legendB.textContent = "Resten: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Søyle viser " + fmtNum(part, 2) + " ut av " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1 % av " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10 % av " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% av " + fmtNum(r.b, 2) + " (resultatet ditt)", fmtNum(part, 2)],
["Hva er igjen (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Helt tall", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Nåværende besparelser", min: 0 }, { id: "monthly", label: "Månedlig sparing", min: 0 }, { id: "rate", label: "Årlig vekst du forventer", min: 0, max: 100 }, { id: "years", label: "År til pensjonisttilværelsen", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Sparepengene dine kan være verdt " + fmtNum(r.value, 2) + " inn " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
" hvis de vokser kl " + fmtNum(r.rate, 2) + "% i året og du sparer " + fmtNum(r.monthly, 2) +
" en måned, i din egen valuta. Veksthastigheten er din egen antagelse, ikke et løfte."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Vekst: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Hva du betaler inn: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser vekst " + fmtNum(r.growth, 2) + " ut av den projiserte potten " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Nåværende besparelser", fmtNum(r.current, 2)],
["Månedlig sparing", fmtNum(r.monthly, 2)],
["Totalt betaler du inn", fmtNum(r.paid, 2)],
["Vekst kl " + fmtNum(r.rate, 2) + "% i året", fmtNum(r.growth, 2)],
["Prosjektert pott (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }, { id: "hours", label: "Timer per uke", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Uker jobbet i året", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Timeprisen din er " + fmtNum(r.value, 2) + " for en årslønn på " + fmtNum(r.salary, 2) +
" kl " + fmtNum(r.hours, 0) + " timer i uken for " + fmtNum(r.weeks, 0) + " uker i året, i din egen valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Timepris: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Timer i året: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Søyle som viser timeprisen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Årslønn", fmtNum(r.salary, 2)],
["Timer per uke", fmtNum(r.hours, 0)],
["Uker i året", fmtNum(r.weeks, 0)],
["Timer i året", fmtNum(r.hoursYear, 0)],
["Timepris (resultatet ditt)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Pris før skatt", min: 0 }, { id: "rate", label: "Omsetningsavgiftssats", min: 0, max: 100 }],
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
sentenceText: "Summen å betale er " + fmtNum(r.value, 2) + ": prisen på " + fmtNum(r.price, 2) + " pluss merverdiavgift på " +
fmtNum(r.tax, 2) + " kl " + fmtNum(r.rate, 2) + "%, i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Omsetningsavgift: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Pris før skatt: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser omsetningsavgift " + fmtNum(r.tax, 2) + " ut av totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Pris før skatt", fmtNum(r.price, 2)],
["Omsetningsavgiftssats", fmtNum(r.rate, 2) + "%"],
["Omsetningsavgift", fmtNum(r.tax, 2)],
["Totalt å betale (resultatet ditt)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Målbeløp", min: 0, allowZero: false }, { id: "years", label: "År å spare", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Årlig rente", min: 0, max: 100 }],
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
sentenceText: "Lagre " + fmtNum(r.value, 2) + " en måned for " + fmtNum(r.months, 0) + " måneder å nå " +
fmtNum(r.target, 2) + " inn " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " kl " + fmtNum(r.rate, 2) + "% i året, i din egen valuta."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Du betaler inn: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Renter: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser hva du betaler inn " + fmtNum(r.paid, 2) + " ut av målet " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Målbeløp", fmtNum(r.target, 2)],
["Månedlig sparing (resultatet ditt)", fmtNum(r.value, 2)],
["Måneder med sparing", fmtNum(r.months, 0)],
["Totalt betaler du inn", fmtNum(r.paid, 2)],
["Renter opptjent på veien", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Den summen er for lang. Hold den under 200 tegn." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Denne summen kan ikke beregnes: " + (e && e.message ? e.message : "sjekk parentesene og symbolene.") + " Vinkler er i grader, og % betyr prosent (50 % er 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Den summen er for stor til å vises som et tall. Prøv mindre tall." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Vinkler er i grader, og svaret er rundet halvveis opp til 10 desimaler."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Svar: " + fmtSci(r.value);
ctx.legendB.textContent = "Sum: " + r.expr;
ctx.bar.setAttribute("aria-label", "Søyle som viser svaret " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Svar (resultatet ditt)", fmtSci(r.value)],
["Svar med 2 desimaler", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0 }, { id: "rate", label: "Årlig rente", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Totalen er " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " pluss " + fmtNum(r.interest, 2) +
" av enkel renter kl " + fmtNum(r.rate, 2) + "% i året for " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Opptjente renter: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbeløp: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Søyle viser renter " + fmtNum(r.interest, 2) + " ut av totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbeløp", fmtNum(r.principal, 2)],
["Enkel renter", fmtNum(r.interest, 2)],
["Totalbeløp (resultatet ditt)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standardavvik trenger minst to tall. Skriv inn to eller flere tall, atskilt med komma." };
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
sentenceText: "Standardavviket til din " + r.nums.length + " tall er " + fmtNum(r.value, 4) +
" (populasjonsstandardavvik, regnet ut fra gjennomsnittet av " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standardavvik: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Betyr: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Søyle som viser standardavviket " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Hvor mange tall", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standardavvik (resultatet ditt)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("AUD", r.value) + " et år (" + fmtMoney("AUD", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("AUD", r.salary) + " etter inntektsskatt og Medicare-avgiften. Arbeidsgiveren din betaler også " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skatt og avgift fratrukket: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("AUD", r.value) + " ut av lønnen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("AUD", r.salary)],
["Inntektsskatt", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare avgift (2 %)", "\u2212" + fmtMoney("AUD", r.levy)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("AUD", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("AUD", r.monthly)],
["Superbetalt av arbeidsgiveren din (12 %, på toppen)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("CAD", r.value) + " et år (" + fmtMoney("CAD", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("CAD", r.salary) + " etter føderal inntektsskatt, CPP og EI. Provinsiell skatt er ikke inkludert, og Quebec er ikke dekket."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Føderal skatt, CPP og EI tatt av: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("CAD", r.value) + " ut av lønnen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("CAD", r.salary)],
["Føderal inntektsskatt", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (andre tilleggsbidrag)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Arbeidsforsikring (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("CAD", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }, { id: "code", label: "Skattekodenummer", min: 0, max: 9999 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("GBP", r.value) + " et år (" + fmtMoney("GBP", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("GBP", r.salary) + " etter inntektsskatt og folketrygd, på skattekode " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Skatt og folketrygd tatt av: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("GBP", r.value) + " ut av lønnen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("GBP", r.salary)],
["Inntektsskatt", "\u2212" + fmtMoney("GBP", r.tax)],
["Folketrygd (klasse 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("GBP", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("USD", r.value) + " et år (" + fmtMoney("USD", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("USD", r.salary) + " etter føderal inntektsskatt og FICA. Statlig skatt er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Skatt og FICA tatt av: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("USD", r.value) + " ut av lønnen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("USD", r.salary)],
["Føderal inntektsskatt", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% pluss ekstra 0.9% hvis det gjelder)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("USD", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "En av gangene er ikke gyldig. Timer går fra 0 til 23 og minutter går fra 0 til 59." };
var g = readNums(v, [{ id: "hours", label: "Timer å legge til eller trekke fra", min: 0, max: 23 }, { id: "minutes", label: "Minutter å legge til eller trekke fra", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "minus " : "pluss ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Tiden mellom " + fmtClock(r.start) + " og " + fmtClock(r.end) + " er " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " er " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tid mellom de to gangene: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Søyle viser " + durText + " ut av en hel dag");
renderTable(ctx.breakBody, [
["Tid mellom de to gangene (resultatet ditt)", durText],
[fmtClock(r.start) + " pluss " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Regningen totalt", min: 0 }, { id: "tip", label: "Tipsprosent", min: 0, max: 100 }, { id: "people", label: "Antall personer", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Hver av de " + fmtNum(r.people, 0) + " folk betaler " + fmtNum(r.value, 2) + ": regningen av " + fmtNum(r.bill, 2) +
" pluss et tips på " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) er " + fmtNum(r.total, 2) + " totalt i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Hver person betaler: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tips: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser tipset " + fmtNum(r.tipAmt, 2) + " ut av totalen " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tips (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Totalt å betale", fmtNum(r.total, 2)],
["Antall personer", fmtNum(r.people, 0)],
["Hver person betaler (resultatet ditt)", fmtNum(r.value, 2)],
["Tips per person", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "momssats", min: 0, max: 100 }],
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
? "Prisen uten mva er " + fmtNum(r.net, 2) + ": momsen på innsiden " + fmtNum(r.gross, 2) + " kl " + fmtNum(r.rate, 2) + "% er " + fmtNum(r.vat, 2) + "."
: "Prisen med mva er " + fmtNum(r.gross, 2) + ": mva på " + fmtNum(r.vat, 2) + " kl " + fmtNum(r.rate, 2) + "% på " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "mva: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettopris: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser mva " + fmtNum(r.vat, 2) + " ut av bruttoprisen " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettopris (uten mva)", fmtNum(r.net, 2)],
["mva kl " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Bruttopris (med mva)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " er " + fmtPct(r.value) + " av " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Delen: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Resten av helheten: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Søyle viser " + fmtNum(r.a, 2) + " som " + fmtPct(r.value) + " av " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Helt tall", fmtNum(r.b, 2)],
["Del (resultatet ditt)", fmtPct(r.value)],
["Resten av det hele (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Antall aksjer", min: 0, allowZero: false }, { id: "price", label: "Aksjekurs", min: 0, allowZero: false }, { id: "div", label: "Årlig utbytte per aksje", min: 0 }, { id: "divgrowth", label: "Utbyttevekst per år", min: -90, max: 100 }, { id: "pricegrowth", label: "Kursvekst per år", min: -90, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Utbytteskatteprosent", min: 0, max: 100 }],
          "Skriv inn aksjene, kursen, utbyttet og årene, og fremskrivningen vises her — ingen knapp å trykke på.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "«År» må være et helt antall år, fordi utbytter betales én gang i året her. Skriv inn et heltall." };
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
          sentenceText: fmtNum(r.startShares, 2) + " aksjer kjøpt for " + fmtNum(r.startValue, 2) + " kan være verdt " + fmtNum(r.value, 2) +
            " etter " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + ", med " + fmtNum(r.totalDiv, 2) +
            " i utbytter etter skatt underveis, i din egen valuta. Utbytter og kurser er dine egne antakelser, ikke et løfte."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Verdistigning: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Startverdi: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Stolpe som viser en verdistigning på " + fmtNum(growth, 2) + " av sluttverdien " + fmtNum(r.value, 2));
        var rows = [
          ["Startverdi (" + fmtNum(r.startShares, 2) + " aksjer til " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Totale utbytter mottatt (etter skatt)", fmtNum(r.totalDiv, 2)],
          ["Aksjer ved slutten", fmtNum(r.endShares, 2)],
          ["Aksjekurs ved slutten", fmtNum(r.endPrice, 2)],
          ["Porteføljens sluttverdi (resultatet ditt)", fmtNum(r.value, 2)],
          ["Utbytteinntekt det siste året (før skatt)", fmtNum(r.finalYearDiv, 2)],
          ["Avkastning på kostnaden (utbytte det siste året ÷ startverdi)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["År " + row.year + " utbytte (etter skatt)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Årlig utbytte per aksje", min: 0 }, { id: "price", label: "Aksjekurs", min: 0, allowZero: false }],
          "Skriv inn det årlige utbyttet per aksje og aksjekursen, og prosenten vises her — ingen knapp å trykke på.");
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
          sentenceText: "Et utbytte på " + fmtNum(r.div, 2) + " i året på en aksje til " + fmtNum(r.price, 2) +
            " er en utbytteprosent på " + fmtPct(r.value) + ". Hundre aksjer ville betale ut " + fmtNum(r.yearly100, 2) +
            " i året, omtrent " + fmtNum(r.monthly100, 2) + " i måneden, i din egen valuta."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Utbytteprosent: " + fmtPct(r.value);
        ctx.legendB.textContent = "Aksjekurs: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Stolpe som viser en utbytteprosent på " + fmtPct(r.value) + " på en skala til 10%");
        var rows = [
          ["Årlig utbytte per aksje", fmtNum(r.div, 2)],
          ["Aksjekurs", fmtNum(r.price, 2)],
          ["Utbytteprosent (resultatet ditt)", fmtPct(r.value)],
          ["Årlig utbytte fra 100 aksjer", fmtNum(r.yearly100, 2)],
          ["Gjennomsnittlig månedsinntekt fra 100 aksjer", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Utbytte per aksje som trengs for en prosent på " + target + "% til denne kursen", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Utbyttebeløp", min: 0, allowZero: false }],
          "Skriv inn utbyttebeløpet og velg landet og satsene, og skatten vises her — ingen knapp å trykke på.");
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
            sentenceText: "Den amerikanske føderale skatten på et " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "ikke-kvalifisert") +
              " utbytte ved " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", pluss nettoskatten på investeringsinntekt på 3,8%," : "") +
              " er " + fmtNum(r.tax, 2) + ", som etterlater " + fmtNum(r.after, 2) + " etter skatt, i amerikanske dollar. Delstatsskatt er ikke inkludert."
          });
          rows = [
            ["Utbyttebeløp", fmtNum(r.amount, 2)],
            ["Utbyttetype", r.qualified ? "Kvalifisert" : "Ikke-kvalifisert"],
            ["Føderal sats du valgte", fmtPct(r.rate)],
            ["Føderal skatt ved den satsen", fmtNum(r.amount * r.rate / 100, 2)],
            ["Nettoskatt på investeringsinntekt (3,8%)", fmtNum(r.niit, 2)],
            ["Total føderal skatt (resultatet ditt)", fmtNum(r.tax, 2)],
            ["Utbytte igjen etter skatt", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Den canadiske føderale skatten på et " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "ikke-kvalifisert") +
              " utbytte ved en føderal marginalskattesats på " + fmtNum(r.crate, 2) + "% er " + fmtNum(r.tax, 2) +
              " etter den føderale utbytteskattekreditten, som etterlater " + fmtNum(r.after, 2) + " etter føderal skatt, i canadiske dollar. Provinsskatt og den provinsielle kreditten er ikke inkludert."
          });
          rows = [
            ["Utbyttebeløp", fmtNum(r.amount, 2)],
            ["Utbyttetype", r.eligible ? "Kvalifisert" : "Ikke-kvalifisert"],
            ["Opgrosset (skattepliktig) beløp", fmtNum(r.taxable, 2)],
            ["Føderal skatt før kreditten", fmtNum(r.fed, 2)],
            ["Føderal utbytteskattekreditt", "\u2212" + fmtNum(r.credit, 2)],
            ["Føderal nettoskatt (resultatet ditt)", fmtNum(r.tax, 2)],
            ["Utbytte igjen etter føderal skatt", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Skatt: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Du beholder: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Stolpe som viser skatt på " + fmtNum(r.tax, 2) + " av utbyttet på " + fmtNum(r.amount, 2));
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
          { id: "price", label: "B\u00e5tpris", min: 0, allowZero: false },
          { id: "down", label: "Innskudd", min: 0 },
          { id: "years", label: "L\u00e5nets l\u00f8petid (\u00e5r)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Rentesats (APR)", min: 0, max: 40 }
        ], "Skriv inn b\u00e5tprisen, forskuddsbetalingen, l\u00f8petiden og renten, s\u00e5 vises den m\u00e5nedlige betalingen her \u2014 ingen knapp \u00e5 trykke p\u00e5.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u00abL\u00e5nel\u00f8petid (\u00e5r)\u00bb m\u00e5 v\u00e6re et helt antall \u00e5r, som 5 eller 10. Vennligst skriv inn et helt tall." };
        if (down >= price) return { state: "invalid", message: "Forskuddsbetalingen m\u00e5 v\u00e6re mindre enn b\u00e5tprisen, ellers er det ingenting igjen \u00e5 l\u00e5ne. Vennligst skriv inn en mindre forskuddsbetaling." };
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
          sentenceText: "L\u00e5ne " + fmtNum(r.loan, 2) + " over " + r.years + pluralWord(r.years, " \u00e5r", " \u00e5r") + " med " + fmtNum(r.apr, 2) + "% koster " + fmtNum(r.value, 2) + " i m\u00e5neden. Rentene alene blir " + fmtNum(r.totalInterest, 2) + " , s\u00e5 b\u00e5ten koster " + fmtNum(r.totalCost, 2) + " alt inkludert forskuddsbetalingen din."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Renter: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "L\u00e5n tilbakebetalt: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "S\u00f8yle som viser at renter er " + fmtNum(ipct, 1) + " prosent av alt du betaler l\u00e5ngiveren");
        var rows = [
          ["B\u00e5tpris", fmtNum(r.price, 2)],
          ["Innskudd", fmtNum(r.down, 2)],
          ["L\u00e5nebel\u00f8p", fmtNum(r.loan, 2)],
          ["M\u00e5nedlig betaling (resultatet ditt)", fmtNum(r.value, 2)],
          ["Totale renter over l\u00e5net", fmtNum(r.totalInterest, 2)],
          ["Totalt av alle betalinger", fmtNum(r.totalPayments, 2)],
          ["Total kostnad inkludert innskudd", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo igjen etter \u00e5r " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Kj\u00f8pebel\u00f8p", min: 0, allowZero: false },
          { id: "rate", label: "Rentesats", min: 0, max: 20 },
          { id: "years", label: "\u00c5r holdt", min: 0, allowZero: false, max: 30 }
        ], "Velg en serie, skriv inn bel\u00f8pet, renten og hvor lenge obligasjonen holdes, s\u00e5 vises verdien her \u2014 ingen knapp \u00e5 trykke p\u00e5.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u00ab\u00c5r holdt\u00bb m\u00e5 v\u00e6re i hele halv\u00e5r (0,5, 1, 1,5, 2 \u2026) fordi spareobligasjonsrenter legges til hver sjette m\u00e5ned. Vennligst juster det." };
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
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " obligasjon som tjener " + fmtNum(r.rate, 2) + "% ville v\u00e6rt verdt " + fmtNum(r.value, 2) + " etter " + fmtSci(r.years) + pluralWord(r.years, " \u00e5r", " \u00e5r") + " \u2014 " + fmtNum(r.interest, 2) + " av det er renter.";
        if (r.guaranteed) sentence += " Tallet bruker Finansdepartementets garanti om at en Serie EE-obligasjon er verdt minst det dobbelte av kj\u00f8pesummen ved 20 \u00e5r, fordi renten alene ikke f\u00e5r den dit.";
        if (r.penalty > 0) sentence += " Innl\u00f8sning f\u00f8r 5 \u00e5r ville mistet de siste 3 m\u00e5nedene med renter, og gitt " + fmtNum(r.redeem, 2) + " i stedet.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Renter tjent: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Du satte inn: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "S\u00f8yle som viser at renter er " + fmtNum(ipct, 1) + " prosent av obligasjonens verdi");
        var rows = [
          ["Obligasjonsserie", name],
          ["Kj\u00f8pebel\u00f8p", fmtNum(r.amount, 2)],
          ["Rente brukt", fmtNum(r.rate, 2) + "%"],
          ["\u00c5r holdt", fmtSci(r.years)],
          ["Renter tjent", fmtNum(r.interest, 2)],
          ["N\u00e5v\u00e6rende verdi (resultatet ditt)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-\u00e5rs doblingsgaranti anvendt", "Ja \u2014 verdi l\u00f8ftet til " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Verdi hvis innl\u00f8st i dag (3 m\u00e5neders renter tapt)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Boligpris", min: 0, allowZero: false },
          { id: "down", label: "Innskudd", min: 0 },
          { id: "income", label: "Inntekt fra selvstendig virksomhet (2-\u00e5rs gjennomsnitt)", min: 0, allowZero: false },
          { id: "debts", label: "M\u00e5nedlig gjeld", min: 0 },
          { id: "rate", label: "Rentesats", min: 0, max: 30 },
          { id: "years", label: "L\u00e5nets l\u00f8petid (\u00e5r)", min: 0, allowZero: false, max: 40 }
        ], "Skriv inn boligprisen, forskuddsbetalingen, din gjennomsnittlige selvstendig n\u00e6ringsinntekt, gjeld, rente og l\u00f8petid, s\u00e5 vises betalingen og forholdene her \u2014 ingen knapp \u00e5 trykke p\u00e5.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u00abL\u00e5nel\u00f8petid (\u00e5r)\u00bb m\u00e5 v\u00e6re et helt antall \u00e5r, som 15 eller 30. Vennligst skriv inn et helt tall." };
        if (down >= price) return { state: "invalid", message: "Forskuddsbetalingen m\u00e5 v\u00e6re mindre enn boligprisen, ellers er det ingenting igjen \u00e5 l\u00e5ne. Vennligst skriv inn en mindre forskuddsbetaling." };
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
          ? "Den betalingen sitter innenfor 28/43-veiledningen l\u00e5ngivere vanligvis bruker."
          : "Den betalingen er over 28/43-veiledningen l\u00e5ngivere vanligvis bruker \u2014 p\u00e5 disse tallene er den st\u00f8rste betalingen innenfor veiledningen " + fmtNum(r.maxPmt, 2) + " , som st\u00f8tter en bolig rundt " + fmtNum(r.maxPrice, 2) + " med forskuddsbetalingen din.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Betalingen p\u00e5 " + fmtNum(r.loan, 2) + " med " + fmtNum(r.rate, 2) + "% over " + r.years + " \u00e5r er " + fmtNum(r.value, 2) + " i m\u00e5neden. Mot gjennomsnittlig m\u00e5nedsinntekt p\u00e5 " + fmtNum(r.mi, 2) + " er det et frontforhold p\u00e5 " + fmtNum(r.front, 2) + "% og et bakforhold p\u00e5 " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Bakforhold: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Vanlig veiledningsgrense: 43 %";
        ctx.bar.setAttribute("aria-label", "S\u00f8yle som viser bakforholdet " + fmtNum(r.back, 2) + " prosent mot 43 prosent veiledningsgrensen");
        renderTable(ctx.breakBody, [
          ["Boligpris", fmtNum(r.price, 2)],
          ["Innskudd", fmtNum(r.down, 2)],
          ["L\u00e5nebel\u00f8p", fmtNum(r.loan, 2)],
          ["M\u00e5nedlig betaling (resultatet ditt)", fmtNum(r.value, 2)],
          ["Gjennomsnittlig m\u00e5nedsinntekt (2-\u00e5rs gjennomsnitt \u00f7 12)", fmtNum(r.mi, 2)],
          ["Fremre forhold (bare betaling)", fmtNum(r.front, 2) + "%"],
          ["Bakre forhold (betaling + gjeld)", fmtNum(r.back, 2) + "%"],
          ["St\u00f8rste betaling innenfor 28/43-veiledningen", fmtNum(r.maxPmt, 2)],
          ["Dyreste bolig innenfor veiledningen (med innskuddet ditt)", fmtNum(r.maxPrice, 2)],
          ["Innenfor 28/43-veiledningen?", r.within ? "Ja" : "Nei"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Skriv inn et uttrykk ovenfor \u2014 for eksempel 36/48, 7/4, 12:18 eller 2x+3x \u2014 s\u00e5 vises den forenklede formen her. Velg hva slags uttrykk det er f\u00f8rst." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke en br\u00f8k dette verkt\u00f8yet kan lese. Bruk formen topp/bunn med hele tall, som 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Bunnen av en br\u00f8k kan ikke v\u00e6re 0 \u2014 divisjon med null har ikke noe svar. Vennligst endre bunntall." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Den st\u00f8rste felles divisoren til " + Math.abs(num) + " og " + den + " is " + d + ".");
          if (d > 1) steps.push("Del topp og bunn med " + d + ": " + num + " \u00F7 " + d + " = " + rn + " og " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Topp og bunn deler ingen felles faktor st\u00f8rre enn 1, s\u00e5 br\u00f8ken er allerede i laveste ledd.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Br\u00f8k";
          } else {
            kindLabel = "Blandet tall";
            if (rd === 1) { result = String(rn); steps.push("Bunnen deler toppen n\u00f8yaktig, s\u00e5 svaret er det hele tallet " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Toppen er mindre enn bunnen, s\u00e5 den forblir en ekte br\u00f8k: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Del " + rn + " med " + rd + " : det er " + whole + " hele med " + rem + " til overs, og gir det blandede tallet " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke et forhold dette verkt\u00f8yet kan lese. Bruk formen a:b, som 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke et forhold dette verkt\u00f8yet kan lese. Begge sider av a:b m\u00e5 v\u00e6re tall, som 12:18." };
          if (b === 0) return { state: "invalid", message: "Det andre tallet i et forhold kan ikke v\u00e6re 0. Vennligst endre det." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Dette forholdsverkt\u00f8yet fungerer med positive tall. Vennligst fjern minustegnet." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Gang begge sider med " + scale + " for \u00e5 fjerne desimalene: " + ai + ":" + bi + ".");
          steps.push("Den st\u00f8rste felles divisoren til " + ai + " og " + bi + " is " + g2 + ".");
          if (g2 > 1) steps.push("Del begge sider med " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " og " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Forhold";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke en algebraisk br\u00f8k dette verkt\u00f8yet kan lese. Bruk formen 6x/9 \u2014 et ledd over et helt tall." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Bunnen av en br\u00f8k kan ikke v\u00e6re 0. Vennligst endre den." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Dette verkt\u00f8yet forenkler heltallskoeffisienter. Vennligst bruk et helt tall foran variabelen." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Den st\u00f8rste felles divisoren til " + ci + " og " + dn + " is " + gg + ".");
            if (gg > 1) steps.push("Del koeffisienten og bunnen med " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " og " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke et uttrykk dette verkt\u00f8yet kan lese. Bruk ledd som 2x+3x eller 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u00bb er ikke et uttrykk dette verkt\u00f8yet kan lese. Bruk enkle ledd som 2x+3x, 10x-4x eller 3x+2y \u2014 \u00e9n variabel per ledd, ingen parenteser eller potenser." };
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
            steps.push("Grupper de like leddene \u2014 ledd med n\u00f8yaktig den samme variabeldelen.");
            steps.push("Legg sammen koeffisientene inne i hver gruppe og behold variabeldelen uendret.");
            if (keys.length < combined) steps.push("Grupper som legger til null faller helt bort.");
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
          sentenceText: r.typed + " forenkles til " + r.result + ". Trinnene nedenfor viser n\u00f8yaktig hvordan den kommer dit \u2014 ingenting er avrundet eller skjult."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Forenklet: " + r.result;
        ctx.legendB.textContent = "Du skrev: " + r.typed;
        ctx.bar.setAttribute("aria-label", "S\u00f8yle for det forenklede resultatet " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Trinn " + (ix + 1), s]; });
        rows.push([r.kindLabel + " i laveste ledd (resultatet ditt)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0 }, { id: "contribution", label: "Årlig bidrag", min: 0 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Antatt årlig indeksavkastning", min: -100, max: 100 }, { id: "cap", label: "Tak", min: 0, max: 100 }, { id: "floor", label: "Gulv", min: 0, max: 100 }, { id: "participation", label: "Deltakelsesgrad", min: 0, max: 1000 }],
          "Skriv startbeløpet, det årlige bidraget, årene og krediteringsreglene, så vises den illustrerte verdien her \u2014 ingen knapp å trykke på.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Gulvet kan ikke ligge over taket. Senk gulvet eller hev taket, så vises illustrasjonen her." };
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
          sentenceText: "Med en kreditert rente på " + fmtPct(r.credited) + " i året, " + fmtNum(r.principal, 2) + " pluss " + fmtNum(r.contrib, 2) +
            " i året vokser til " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            ". Dette er en illustrasjon av hvordan indekskreditering fungerer \u2014 ikke et forsikringstilbud og ikke forsikringsrådgivning."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Kreditert vekst: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Penger du satte inn: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Søyle som viser kreditert vekst " + fmtNum(r.growth, 2) + " av den endelige verdien " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Startbeløp", fmtNum(r.principal, 2)],
          ["Tillagte bidrag", fmtNum(r.paidIn - r.principal, 2)],
          ["Totalt satte du inn", fmtNum(r.paidIn, 2)],
          ["Kreditert vekst", fmtNum(r.growth, 2)],
          ["Kreditert rente hvert år", fmtPct(r.credited)],
          ["Endelig saldo (resultatet ditt)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Skriv målbeløpet og tallene du kjenner, velg hva som skal løses, så vises det manglende tallet her \u2014 ingen knapp å trykke på.";
        var gF = readNums(v, [{ id: "futureValue", label: "Fremtidig målverdi", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Årlig rente", min: 0, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0, allowZero: false }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0, allowZero: false }, { id: "rate", label: "Årlig rente", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Med en rente på null vokser pengene aldri, så tiden kan ikke regnes ut. Skriv inn en rente over null." };
        if (fv <= p) return { state: "invalid", message: "Målet er ikke over startbeløpet, så det finnes ingen veksttid å regne ut. Skriv inn et mål over startbeløpet." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "en gang i året" : r.n + " ganger i året";
        var sentence;
        if (r.mode === "principal") {
          sentence = "For å nå " + fmtNum(r.fv, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") + " til " + fmtPct(r.rate) +
            " i året, med rentes rente " + nText + ", må du starte med " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " vokser til " + fmtNum(r.fv, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            " bare hvis den årlige renten er " + fmtPct(r.rate) + ", med rentes rente " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " trenger " + fmtNum(r.years, 2) + " år for å vokse til " + fmtNum(r.fv, 2) + " til " + fmtPct(r.rate) +
            " i året, med rentes rente " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Startbeløp (resultatet ditt): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Fremtidig målverdi: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Søyle som viser startbeløpet " + fmtNum(r.principal, 2) + " av den fremtidige målverdien " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Vekst som trengs: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Startbeløp: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Søyle som viser vekst som trengs " + fmtNum(r.fv - r.principal, 2) + " av den fremtidige målverdien " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Fremtidig målverdi", fmtNum(r.fv, 2)],
          ["Startbeløp" + (r.mode === "principal" ? " (resultatet ditt)" : ""), fmtNum(r.principal, 2)],
          ["Årlig rente" + (r.mode === "rate" ? " (resultatet ditt)" : ""), fmtPct(r.rate)],
          ["År" + (r.mode === "years" ? " (resultatet ditt)" : ""), fmtNum(r.years, 2)],
          ["Rentes rente", r.n === 1 ? "En gang i året" : r.n + " ganger i året"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Startbeløp", min: 0 }, { id: "rate", label: "Årlig rente", min: 0, max: 100 }, { id: "years", label: "År", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Beløp som tas ut hver periode", min: 0 }],
          "Skriv startbeløpet, den årlige renten, årene og beløpet du tar ut, så vises saldoen som er igjen her \u2014 ingen knapp å trykke på.");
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
          sentence = fmtNum(r.principal, 2) + " til " + fmtPct(r.rate) + " i året, med uttak på " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", går tom i år " + Math.ceil(r.depPeriod / r.n) + " \u2014 etter det er det ingenting igjen å ta ut. Totalt tok du ut " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " til " + fmtPct(r.rate) + " i året, med uttak på " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", etterlater " + fmtNum(r.value, 2) + " etter " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "år", "år") +
            ". Du tok ut " + fmtNum(r.totW, 2) + " underveis.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Opptjente renter: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Startbeløp: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Søyle som viser opptjente renter " + fmtNum(r.totI, 2) + " mot et startbeløp på " + fmtNum(r.principal, 2));
        var rows = [
          ["Startbeløp", fmtNum(r.principal, 2)],
          ["Opptjente renter", fmtNum(r.totI, 2)],
          ["Totalt tatt ut", fmtNum(r.totW, 2)],
          ["Endelig saldo (resultatet ditt)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Pengene går tom", "År " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Alder i år", min: 10, max: 100 }, { id: "weight", label: "Vekt i kilogram", min: 30, max: 300 }, { id: "height", label: "Høyde i centimeter", min: 100, max: 250 }],
          "Skriv alderen, vekten og høyden din, så vises den metabolske alderen din her \u2014 ingen knapp å trykke på.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CKroppsfett\u201D må være en prosentandel mellom 1 og 70, eller boksen stå tom. Sjekk tallet og prøv igjen." };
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
        var diffText = diff === 0 ? "det samme som din virkelige alder" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " år " : " år ") + (diff > 0 ? "eldre enn din virkelige alder" : "yngre enn din virkelige alder");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Hvileforbrenningen din (BMR) er cirka " + fmtNum(r.bmr, 0) + " kalorier om dagen. På Mifflin-St Jeor-alderskurven er det forbrenningen til en " +
            fmtNum(r.value, 0) + "-åring med din kroppsbygning, så den metabolske alderen din er cirka " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Det er bare et estimat, ikke en medisinsk måling."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolsk alder: " + fmtNum(r.value, 0) + " år";
        ctx.legendB.textContent = "Din virkelige alder: " + fmtNum(r.age, 0) + " år";
        ctx.bar.setAttribute("aria-label", "Søyle som viser metabolsk alder " + fmtNum(r.value, 0) + " på en skala til 90 år");
        renderTable(ctx.breakBody, [
          ["Din virkelige alder", fmtNum(r.age, 0) + " år"],
          ["Hvileforbrenning (BMR)", fmtNum(r.bmr, 0) + " kalorier om dagen"],
          ["BMR-metode", r.method === "katch" ? "Katch-McArdle (bruker kroppsfettet ditt)" : "Mifflin-St Jeor-ligningen"],
          ["Metabolsk alder (resultatet ditt)", fmtNum(r.value, 0) + " år"],
          ["Sammenlignet med din virkelige alder", diff === 0 ? "Det samme" : Math.abs(diff) + (Math.abs(diff) === 1 ? " år " : " år ") + (diff > 0 ? "eldre" : "yngre")]
        ]);
      }
    };

