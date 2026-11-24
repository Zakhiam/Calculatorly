ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Ett av datumen är inte ett riktigt kalenderdatum. Välj båda datumen från kalenderrutorna." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Födelsedatumet måste vara år 1900 eller senare. Välj ett senare datum." };
if (asof < dob) return { state: "invalid", message: "Födelsedatumet är efter datumet du mäter till. Välj ett födelsedatum på eller före det datumet." };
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
return r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " månad, " : " månader, ") + r.days + (r.days === 1 ? " dag" : " dagar");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " år, " : " år, ") + r.months + (r.months === 1 ? " månad, " : " månader, ") + r.days + (r.days === 1 ? " dag" : " dagar");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Din ålder är " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dagar totalt."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Ålder: " + text;
ctx.legendB.textContent = "Totala dagar levda: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Stapel som visar ålder i år " + r.years + " på en skala till 100");
renderTable(ctx.breakBody, [
["Ålder (ditt resultat)", text],
["Totala månader", fmtNum(r.totalMonths, 0)],
["Totala veckor", fmtNum(r.totalWeeks, 0)],
["Totala dagar", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Bilpris", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Ränta", min: 0, max: 100 }, { id: "years", label: "Löptid i år", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Kontantinsatsen kan inte vara mer än bilpriset. Sänk kontantinsatsen eller höj priset." };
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
sentenceText: "Din månadsbetalning är " + fmtNum(r.value, 2) + " för att låna " + fmtNum(r.borrowed, 2) +
" (en bil som kostar " + fmtNum(r.price, 2) + " minus en kontantinsats på " + fmtNum(r.deposit, 2) + ") över " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " vid " + fmtNum(r.rate, 2) + " % om året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total ränta: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Belopp lånat: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar den totala räntan " + fmtNum(r.interest, 2) + " av totalen som betalats " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bilpris", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Belopp lånat", fmtNum(r.borrowed, 2)],
["Månadsbetalning (ditt resultat)", fmtNum(r.value, 2)],
["Total ränta", fmtNum(r.interest, 2)],
["Totalt betalat över " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Längden i centimeter måste vara mellan 50 och 250. Skriv in en längd i det intervallet." };
if (w < 10 || w > 400) return { state: "invalid", message: "Vikten i kilogram måste vara mellan 10 och 400. Skriv in en vikt i det intervallet." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Längden i tum måste vara mellan 20 och 100. Skriv in en längd i det intervallet." };
if (w < 22 || w > 880) return { state: "invalid", message: "Vikten i pounds måste vara mellan 22 och 880. Skriv in en vikt i det intervallet." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "en hälsosam vikt" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Ditt BMI är " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Ditt BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Hälsosam vikt för din längd: " + fmtNum(r.low, 1) + " till " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Stapel som visar ditt BMI " + fmtNum(r.value, 1) + " på en skala till 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " i")],
["BMI (ditt resultat)", fmtNum(r.value, 1)],
["Category", r.cat],
["Hälsosamt viktsintervall för din längd", fmtNum(r.low, 1) + " till " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vikt i kilogram", min: 30, max: 300 }, { id: "height", label: "Längd i centimeter", min: 100, max: 250 }, { id: "age", label: "Ålder i år", min: 10, max: 100 }],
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
sentenceText: "Din viloförbränning (BMR) är cirka " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalorier om dagen";
ctx.legendB.textContent = "Dagligt behov vid lätt aktivitet: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalorier";
ctx.bar.setAttribute("aria-label", "Stapel som visar BMR " + fmtNum(r.value, 0) + " på en skala till 3,000");
renderTable(ctx.breakBody, [
["BMR i vila (ditt resultat)", fmtNum(r.value, 0) + " kalorier om dagen"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalorier om dagen"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalorier om dagen"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalorier om dagen"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Vikt i kilogram", min: 30, max: 300 }, { id: "height", label: "Längd i centimeter", min: 100, max: 250 }, { id: "age", label: "Ålder i år", min: 10, max: 100 }],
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
sentenceText: "Ditt dagliga kaloribehov (TDEE) är cirka " + fmtNum(r.value, 0) + " kalorier om dagen. Det är din viloförbränning på " +
fmtNum(r.bmr, 0) + " kalorier gånger en aktivitetsfaktor på " + r.act + ". Det är bara en vägledning, inte en dietplan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Dagliga kalorier (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Viloförbränning (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Stapel som visar dagliga kalorier " + fmtNum(r.value, 0) + " på en skala till 4,000");
renderTable(ctx.breakBody, [
["Viloförbränning (BMR)", fmtNum(r.bmr, 0) + " kalorier om dagen"],
["Aktivitetsfaktor", String(r.act)],
["Dagliga kalorier, TDEE (ditt resultat)", fmtNum(r.value, 0) + " kalorier om dagen"],
["För att gå ner cirka ett halvt kilogram i veckan", fmtNum(r.value - 500, 0) + " kalorier om dagen"],
["För att gå upp i vikt långsamt", fmtNum(r.value + 500, 0) + " kalorier om dagen"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbelopp", min: 0 }, { id: "rate", label: "Årlig ränta", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " växer till " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" vid " + fmtNum(r.rate, 2) + " % om året, sammansatt " + (r.n === 1 ? "en gång om året" : r.n + " gånger om året") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Ränta tjänad: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbelopp: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar ränta som tjänats " + fmtNum(r.interest, 2) + " av det framtida värdet " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbelopp", fmtNum(r.principal, 2)],
["Ränta tjänad", fmtNum(r.interest, 2)],
["Framtida värde (ditt resultat)", fmtNum(r.value, 2)],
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
if (!start || !second) return { state: "invalid", message: "Ett av datumen är inte ett riktigt kalenderdatum. Välj båda datumen från kalenderrutorna." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Båda datumen måste vara mellan 1900 och 2100. Välj datum inom det intervallet." };
}
var g = readNums(v, [{ id: "days", label: "Antal dagar", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dag" : " dagar"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dag" : " dagar");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dagar före " : fmtNum(r.days, 0) + " dagar efter ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Det finns " + betweenText + " mellan " + fmtDateLong(r.start) + " och " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " är " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dagar mellan datumen: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Stapel som visar " + betweenText + " på en skala till ett år");
renderTable(ctx.breakBody, [
["Dagar mellan de två datumen (ditt resultat)", betweenText],
[fmtNum(r.days, 0) + " dagar efter " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dagar före " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Försäljningspriset är " + fmtNum(r.value, 2) + " efter att ha sparat " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + " % rabatt på priset på " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Försäljningspris: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Du sparar: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar försäljningspriset " + fmtNum(r.value, 2) + " av det fulla priset " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Fullt pris", fmtNum(r.price, 2)],
["Rabatt (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Du sparar", fmtNum(r.saved, 2)],
["Försäljningspris (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Första talet överst", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Första talet underst", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Andra talet överst", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Andra talet underst", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Ett bråk kan inte ha noll underst. Byt varje noll underst till ett annat tal." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Bråk behöver heltal överst och underst. Skriv heltal, till exempel 1 över 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Du kan inte dividera med ett bråk värt noll. Byt det andra bråket till ett som inte är noll." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (cirka " + fmtNum(r.value, 2) + " som ett decimaltal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Svar: " + frac;
ctx.legendB.textContent = "Som ett decimaltal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar svaret " + frac + " som en andel av 1");
renderTable(ctx.breakBody, [
["Första bråket", r.n1 + "/" + r.d1],
["Andra bråket", r.n2 + "/" + r.d2],
["Svar som ett bråk (ditt resultat)", frac],
["Svar som ett decimaltal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("AUD", r.value) + " om året på en lön på " + fmtMoney("AUD", r.salary) +
", uträknad utan avdrag eller kvittningar. Medicare-avgiften ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skattefri tröskel: A$18,200";
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("AUD", r.value) + " av lönen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("AUD", r.salary)],
["Skattefri tröskel", "A$18,200"],
["Inkomstskatt (ditt resultat)", fmtMoney("AUD", r.value)],
["Inkomstskatt i månaden", fmtMoney("AUD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din federala inkomstskatt är " + fmtMoney("CAD", r.value) + " om året på en lön på " + fmtMoney("CAD", r.salary) +
", efter krediten för det grundläggande personliga beloppet på " + fmtMoney("CAD", r.credit) + ". Provinsskatt ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal inkomstskatt: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Grundläggande personligt belopp: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Stapel som visar federal inkomstskatt " + fmtMoney("CAD", r.value) + " av lönen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("CAD", r.salary)],
["Skatt på banden, före krediter", fmtMoney("CAD", r.gross)],
["Grundläggande personligt belopp", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federal inkomstskatt (ditt resultat)", fmtMoney("CAD", r.value)],
["Federal skatt i månaden", fmtMoney("CAD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }, { id: "code", label: "Skattekodsnummer", min: 0, max: 9999 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("GBP", r.value) + " om året på en lön på " + fmtMoney("GBP", r.salary) +
", efter ett grundavdrag på " + fmtMoney("GBP", r.pa) + " på skattekod " + fmtNum(r.code, 0) + "L. National Insurance ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Beskattningsbar inkomst: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("GBP", r.value) + " av lönen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("GBP", r.salary)],
["Grundavdrag", "\u2212" + fmtMoney("GBP", r.pa)],
["Beskattningsbar inkomst", fmtMoney("GBP", r.taxable)],
["Inkomstskatt (ditt resultat)", fmtMoney("GBP", r.value)],
["Inkomstskatt i månaden", fmtMoney("GBP", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din federala inkomstskatt är " + fmtMoney("USD", r.value) + " om året på en lön på " + fmtMoney("USD", r.salary) +
", efter " + fmtMoney("USD", r.ded) + " standardavdrag. Delstatsskatt och FICA ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal inkomstskatt: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Beskattningsbar inkomst: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Stapel som visar federal inkomstskatt " + fmtMoney("USD", r.value) + " av lönen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("USD", r.salary)],
["Standardavdrag", "\u2212" + fmtMoney("USD", r.ded)],
["Beskattningsbar inkomst", fmtMoney("USD", r.taxable)],
["Federal inkomstskatt (ditt resultat)", fmtMoney("USD", r.value)],
["Federal skatt i månaden", fmtMoney("USD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominell årlig ränta", min: 0, max: 100 }],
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
sentenceText: "Den årliga avkastningen (APY) är " + fmtPct(r.value) + " för en nominell ränta på " + fmtNum(r.rate, 2) +
" % om året sammansatt " + (r.n === 1 ? "en gång om året" : r.n + " gånger om året") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominell ränta: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Stapel som visar den årliga avkastningen " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominell årlig ränta", fmtPct(r.rate)],
["Gånger sammansatt om året", String(r.n)],
["Årlig avkastning, APY (ditt resultat)", fmtPct(r.value)],
["Vad 100 växer till på ett år", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebelopp", min: 0 }, { id: "rate", label: "Ränta", min: 0, max: 100 }, { id: "years", label: "Löptid i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månadsbetalning är " + fmtNum(r.value, 2) + " för ett lån på " + fmtNum(r.loan, 2) +
" över " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " vid " + fmtNum(r.rate, 2) + " % om året, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total ränta: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Belopp lånat: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar den totala räntan " + fmtNum(r.interest, 2) + " av totalen som betalats " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Belopp lånat", fmtNum(r.loan, 2)],
["Månadsbetalning (ditt resultat)", fmtNum(r.value, 2)],
["Total ränta", fmtNum(r.interest, 2)],
["Totalt betalat över " + fmtNum(r.years, 0) + " år", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lånebelopp", min: 0 }, { id: "rate", label: "Ränta", min: 0, max: 100 }, { id: "years", label: "Löptid i år", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Din månadsbetalning är " + fmtMoney(cur, r.value) + " för ett lån på " + fmtMoney(cur, r.loan) +
" över " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " vid " + fmtNum(r.rate, 2) + " % om året."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total ränta: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Stapel som visar den totala räntan " + fmtMoney(cur, r.interest) + " av totalen som betalats " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Lånebelopp", fmtMoney(cur, r.loan)],
["Månadsbetalning (ditt resultat)", fmtMoney(cur, r.value)],
["Total ränta", fmtMoney(cur, r.interest)],
["Totalt betalat över " + fmtNum(r.years, 0) + " år", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " ökning" : (r.value < 0 ? " minskning" : " ingen förändring");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "en ökning" : (r.value < 0 ? "en minskning" : "ingen förändring");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Från " + fmtNum(r.a, 2) + " till " + fmtNum(r.b, 2) + " är " + word + " av " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nytt värde: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Mätt mot det större av de två värdena";
ctx.bar.setAttribute("aria-label", "Stapel som visar det nya värdet " + fmtNum(r.b, 2) + " mot det gamla värdet " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Gammalt värde", fmtNum(r.a, 2)],
["Nytt värde", fmtNum(r.b, 2)],
["Skillnad (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Förändring (ditt resultat)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + " % av " + fmtNum(r.b, 2) + " är " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Ditt resultat: " + fmtNum(part, 2);
ctx.legendB.textContent = "Resten: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar " + fmtNum(part, 2) + " av " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1 % av " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10 % av " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + " % av " + fmtNum(r.b, 2) + " (ditt resultat)", fmtNum(part, 2)],
["Vad som är kvar (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Heltal", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Aktuella besparingar", min: 0 }, { id: "monthly", label: "Månatligt sparande", min: 0 }, { id: "rate", label: "Årlig tillväxttakt du förväntar dig", min: 0, max: 100 }, { id: "years", label: "År till pension", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Dina besparingar kan vara värda " + fmtNum(r.value, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" om de växer med " + fmtNum(r.rate, 2) + " % om året och du sparar " + fmtNum(r.monthly, 2) +
" i månaden, i din egen valuta. Tillväxttakten är ditt eget antagande, inte ett löfte."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Tillväxt: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Vad du betalar in: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar tillväxt " + fmtNum(r.growth, 2) + " av den beräknade potten " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Aktuella besparingar", fmtNum(r.current, 2)],
["Månatligt sparande", fmtNum(r.monthly, 2)],
["Total du betalar in", fmtNum(r.paid, 2)],
["Tillväxt vid " + fmtNum(r.rate, 2) + " % om året", fmtNum(r.growth, 2)],
["Beräknad pott (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }, { id: "hours", label: "Timmar per vecka", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Veckor arbetade om året", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Din timlön är " + fmtNum(r.value, 2) + " för en årslön på " + fmtNum(r.salary, 2) +
" vid " + fmtNum(r.hours, 0) + " timmar i veckan i " + fmtNum(r.weeks, 0) + " veckor om året, i din egen valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Timlön: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Timmar om året: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Stapel som visar timlönen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Årslön", fmtNum(r.salary, 2)],
["Timmar per vecka", fmtNum(r.hours, 0)],
["Veckor om året", fmtNum(r.weeks, 0)],
["Timmar om året", fmtNum(r.hoursYear, 0)],
["Timlön (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Pris före skatt", min: 0 }, { id: "rate", label: "Försäljningsskattesats", min: 0, max: 100 }],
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
sentenceText: "Totalen att betala är " + fmtNum(r.value, 2) + ": priset på " + fmtNum(r.price, 2) + " plus försäljningsskatt på " +
fmtNum(r.tax, 2) + " vid " + fmtNum(r.rate, 2) + " %, i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Försäljningsskatt: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Pris före skatt: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar försäljningsskatt " + fmtNum(r.tax, 2) + " av totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Pris före skatt", fmtNum(r.price, 2)],
["Försäljningsskattesats", fmtNum(r.rate, 2) + "%"],
["Försäljningsskatt", fmtNum(r.tax, 2)],
["Totalt att betala (ditt resultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Målbelopp", min: 0, allowZero: false }, { id: "years", label: "År att spara", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Årlig ränta", min: 0, max: 100 }],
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
sentenceText: "Spara " + fmtNum(r.value, 2) + " i månaden för " + fmtNum(r.months, 0) + " månader för att nå " +
fmtNum(r.target, 2) + " i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " vid " + fmtNum(r.rate, 2) + " % om året, i din egen valuta."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Du betalar in: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Ränta tillägger: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar vad du betalar in " + fmtNum(r.paid, 2) + " av målet " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Målbelopp", fmtNum(r.target, 2)],
["Månatligt sparande (ditt resultat)", fmtNum(r.value, 2)],
["Månader av sparande", fmtNum(r.months, 0)],
["Total du betalar in", fmtNum(r.paid, 2)],
["Ränta tjänad på vägen", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Den summan är för lång. Håll den under 200 tecken." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Den summan kan inte räknas ut: " + (e && e.message ? e.message : "kontrollera parenteserna och symbolerna.") + "Vinklar är i grader, och % betyder procent (50 % är 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Den summan är för stor för att visas som ett tal. Prova mindre tal." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Vinklar är i grader, och svaret avrundas, halv upp, till 10 decimaler."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Svar: " + fmtSci(r.value);
ctx.legendB.textContent = "Summa: " + r.expr;
ctx.bar.setAttribute("aria-label", "Stapel som visar svaret " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Svar (ditt resultat)", fmtSci(r.value)],
["Svar till 2 decimaler", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbelopp", min: 0 }, { id: "rate", label: "Årlig ränta", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Totalen är " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" i enkel ränta till " + fmtNum(r.rate, 2) + " % om året i " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", i din egen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Ränta tjänad: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbelopp: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar ränta " + fmtNum(r.interest, 2) + " av totalen " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbelopp", fmtNum(r.principal, 2)],
["Enkel ränta", fmtNum(r.interest, 2)],
["Totalt belopp (ditt resultat)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standardavvikelsen behöver minst två tal. Skriv två eller fler tal, separerade med kommatecken." };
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
sentenceText: "Standardavvikelsen för din " + r.nums.length + " tal är " + fmtNum(r.value, 4) +
" (populationsstandardavvikelse, uträknad från medelvärdet av " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standardavvikelse: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Medelvärde: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Stapel som visar standardavvikelsen " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Hur många tal", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standardavvikelse (ditt resultat)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("AUD", r.value) + " om året (" + fmtMoney("AUD", r.monthly) +
" i månaden) från en lön på " + fmtMoney("AUD", r.salary) + " efter inkomstskatt och Medicare-avgiften. Din arbetsgivare betalar också " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Skatt och avgift avdragna: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("AUD", r.value) + " av lönen " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("AUD", r.salary)],
["Inkomstskatt", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-avgift (2 %)", "\u2212" + fmtMoney("AUD", r.levy)],
["Nettolön om året (ditt resultat)", fmtMoney("AUD", r.value)],
["Nettolön i månaden", fmtMoney("AUD", r.monthly)],
["Super betald av din arbetsgivare (12 %, utöver)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("CAD", r.value) + " om året (" + fmtMoney("CAD", r.monthly) +
" i månaden) från en lön på " + fmtMoney("CAD", r.salary) + " efter federal inkomstskatt, CPP och EI. Provinsskatt ingår inte, och Quebec täcks inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Federal skatt, CPP och EI avdragna: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("CAD", r.value) + " av lönen " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("CAD", r.salary)],
["Federal inkomstskatt", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (andra tilläggsbidrag)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Anställningsförsäkring (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Nettolön om året (ditt resultat)", fmtMoney("CAD", r.value)],
["Nettolön i månaden", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }, { id: "code", label: "Skattekodsnummer", min: 0, max: 9999 }],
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
sentenceText: "Din nettolön är " + fmtMoney("GBP", r.value) + " om året (" + fmtMoney("GBP", r.monthly) +
" i månaden) från en lön på " + fmtMoney("GBP", r.salary) + " efter inkomstskatt och National Insurance, på skattekod " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Skatt och National Insurance avdragna: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("GBP", r.value) + " av lönen " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("GBP", r.salary)],
["Inkomstskatt", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (klass 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Nettolön om året (ditt resultat)", fmtMoney("GBP", r.value)],
["Nettolön i månaden", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("USD", r.value) + " om året (" + fmtMoney("USD", r.monthly) +
" i månaden) från en lön på " + fmtMoney("USD", r.salary) + " efter federal inkomstskatt och FICA. Delstatsskatt ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Skatt och FICA avdragna: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("USD", r.value) + " av lönen " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("USD", r.salary)],
["Federal inkomstskatt", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2 %)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45 % plus extra 0.9 % om det gäller)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Nettolön om året (ditt resultat)", fmtMoney("USD", r.value)],
["Nettolön i månaden", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "En av tiderna är inte giltig. Timmar går 0 till 23 och minuter går 0 till 59." };
var g = readNums(v, [{ id: "hours", label: "Timmar att lägga till eller dra ifrån", min: 0, max: 23 }, { id: "minutes", label: "Minuter att lägga till eller dra ifrån", min: 0, max: 59 }],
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
sentenceText: "Tiden mellan " + fmtClock(r.start) + " och " + fmtClock(r.end) + " är " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " är " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tid mellan de två tiderna: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Stapel som visar " + durText + " av en hel dag");
renderTable(ctx.breakBody, [
["Tid mellan de två tiderna (ditt resultat)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Räkning totalt", min: 0 }, { id: "tip", label: "Dricksprocent", min: 0, max: 100 }, { id: "people", label: "Antal personer", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Var och en av " + fmtNum(r.people, 0) + " personer betalar " + fmtNum(r.value, 2) + ": räkningen på " + fmtNum(r.bill, 2) +
" plus en dricks på " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + " %) är " + fmtNum(r.total, 2) + " totalt, i din egen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Varje person betalar: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Dricks: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar dricksen " + fmtNum(r.tipAmt, 2) + " av totalen " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Dricks (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Totalt att betala", fmtNum(r.total, 2)],
["Antal personer", fmtNum(r.people, 0)],
["Varje person betalar (ditt resultat)", fmtNum(r.value, 2)],
["Dricks per person", fmtNum(r.tipEach, 2)]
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
? "Priset utan moms är " + fmtNum(r.net, 2) + ": momsen i " + fmtNum(r.gross, 2) + " vid " + fmtNum(r.rate, 2) + " % är " + fmtNum(r.vat, 2) + "."
: "Priset med moms är " + fmtNum(r.gross, 2) + ": moms på " + fmtNum(r.vat, 2) + " vid " + fmtNum(r.rate, 2) + " % på " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "Moms: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettopris: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar momsen " + fmtNum(r.vat, 2) + " av bruttopriset " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettopris (utan moms)", fmtNum(r.net, 2)],
["Moms till " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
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
sentenceText: fmtNum(r.a, 2) + " är " + fmtPct(r.value) + " av " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Delen: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Resten av helheten: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar " + fmtNum(r.a, 2) + " som " + fmtPct(r.value) + " av " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Heltal", fmtNum(r.b, 2)],
["Andel (ditt resultat)", fmtPct(r.value)],
["Resten av helheten (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
