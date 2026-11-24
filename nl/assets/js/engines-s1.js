ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Een van de datums is geen echte kalenderdatum. Kies beide datums uit de kalenderboxen." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "De geboortedatum moet in 1900 of later liggen. Kies een latere datum." };
if (asof < dob) return { state: "invalid", message: "De geboortedatum ligt na de datum tot waar u meet. Kies een geboortedatum op of vóór die datum." };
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
return r.years + (r.years === 1 ? " jaar, " : " jaren, ") + r.months + (r.months === 1 ? " maand, " : " maanden, ") + r.days + (r.days === 1 ? " dag" : " dagen");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " jaar, " : " jaren, ") + r.months + (r.months === 1 ? " maand, " : " maanden, ") + r.days + (r.days === 1 ? " dag" : " dagen");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Uw leeftijd is " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dagen in totaal."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Leeftijd: " + text;
ctx.legendB.textContent = "Totaal aantal geleefde dagen: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Balk met leeftijd in jaren " + r.years + " op een schaal tot 100");
renderTable(ctx.breakBody, [
["Leeftijd (uw resultaat)", text],
["Totaal aantal maanden", fmtNum(r.totalMonths, 0)],
["Totaal aantal weken", fmtNum(r.totalWeeks, 0)],
["Totaal aantal dagen", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Autoprijs", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Rentetarief", min: 0, max: 100 }, { id: "years", label: "Looptijd in jaren", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "De aanbetaling kan niet meer zijn dan de autoprijs. Verlaag de aanbetaling of verhoog de prijs." };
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
sentenceText: "Uw maandelijkse betaling is " + fmtNum(r.value, 2) + " voor het lenen van " + fmtNum(r.borrowed, 2) +
" (een auto met een prijs van " + fmtNum(r.price, 2) + " min een aanbetaling van " + fmtNum(r.deposit, 2) + ") over " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " tegen " + fmtNum(r.rate, 2) + "% per jaar, in uw eigen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale rente: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Geleend bedrag: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Balk met totale rente " + fmtNum(r.interest, 2) + " van het totaal betaalde " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Autoprijs", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Geleend bedrag", fmtNum(r.borrowed, 2)],
["Maandelijkse betaling (uw resultaat)", fmtNum(r.value, 2)],
["Totale rente", fmtNum(r.interest, 2)],
["Totaal betaald over " + fmtNum(r.years, 0) + " jaren", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Lengte in centimeters moet tussen 50 en 250 liggen. Voer een lengte in dat bereik in." };
if (w < 10 || w > 400) return { state: "invalid", message: "Gewicht in kilogram moet tussen 10 en 400 liggen. Voer een gewicht in dat bereik in." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Lengte in inches moet tussen 20 en 100 liggen. Voer een lengte in dat bereik in." };
if (w < 22 || w > 880) return { state: "invalid", message: "Gewicht in pounds moet tussen 22 en 880 liggen. Voer een gewicht in dat bereik in." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "een gezond gewicht" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Uw BMI is " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Uw BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Gezond gewicht voor uw lengte: " + fmtNum(r.low, 1) + " naar " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Balk met uw BMI " + fmtNum(r.value, 1) + " op een schaal tot 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
["BMI (uw resultaat)", fmtNum(r.value, 1)],
["Category", r.cat],
["Gezond gewichtsbereik voor uw lengte", fmtNum(r.low, 1) + " naar " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Gewicht in kilogram", min: 30, max: 300 }, { id: "height", label: "Lengte in centimeters", min: 100, max: 250 }, { id: "age", label: "Leeftijd in jaren", min: 10, max: 100 }],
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
sentenceText: "Uw basale stofwisseling (BMR) is ongeveer " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " calorieën per dag";
ctx.legendB.textContent = "Dagelijkse behoefte bij lichte activiteit: " + fmtNum(Math.round(r.value * 1.375), 0) + " calorieën";
ctx.bar.setAttribute("aria-label", "Balk met BMR " + fmtNum(r.value, 0) + " op een schaal tot 3,000");
renderTable(ctx.breakBody, [
["BMR in rust (uw resultaat)", fmtNum(r.value, 0) + " calorieën per dag"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calorieën per dag"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calorieën per dag"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calorieën per dag"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Gewicht in kilogram", min: 30, max: 300 }, { id: "height", label: "Lengte in centimeters", min: 100, max: 250 }, { id: "age", label: "Leeftijd in jaren", min: 10, max: 100 }],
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
sentenceText: "Uw dagelijkse caloriebehoefte (TDEE) is ongeveer " + fmtNum(r.value, 0) + " calorieën per dag. Dat is uw rustverbruik van " +
fmtNum(r.bmr, 0) + " calorieën maal een activiteitsfactor van " + r.act + ". Het is slechts een richtlijn, geen dieetplan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Dagelijkse calorieën (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Rustverbruik (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Balk met dagelijkse calorieën " + fmtNum(r.value, 0) + " op een schaal tot 4,000");
renderTable(ctx.breakBody, [
["Rustverbruik (BMR)", fmtNum(r.bmr, 0) + " calorieën per dag"],
["Activiteitsfactor", String(r.act)],
["Dagelijkse calorieën, TDEE (uw resultaat)", fmtNum(r.value, 0) + " calorieën per dag"],
["Om ongeveer een halve kilo per week af te vallen", fmtNum(r.value - 500, 0) + " calorieën per dag"],
["Om langzaam aan te komen", fmtNum(r.value + 500, 0) + " calorieën per dag"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbedrag", min: 0 }, { id: "rate", label: "Jaarlijkse rente", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " groeit naar " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" tegen " + fmtNum(r.rate, 2) + "% per jaar, samengesteld " + (r.n === 1 ? "eenmaal per jaar" : r.n + " keer per jaar") + ", in uw eigen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Verdiende rente: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbedrag: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Balk met verdiende rente " + fmtNum(r.interest, 2) + " van de toekomstige waarde " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbedrag", fmtNum(r.principal, 2)],
["Verdiende rente", fmtNum(r.interest, 2)],
["Toekomstige waarde (uw resultaat)", fmtNum(r.value, 2)],
["Effectief jaartarief", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Een van de datums is geen echte kalenderdatum. Kies beide datums uit de kalenderboxen." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Beide datums moeten tussen 1900 en 2100 liggen. Kies datums binnen dat bereik." };
}
var g = readNums(v, [{ id: "days", label: "Aantal dagen", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dag" : " dagen"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dag" : " dagen");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dagen vóór " : fmtNum(r.days, 0) + " dagen na ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Er zijn " + betweenText + " tussen " + fmtDateLong(r.start) + " en " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " is " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dagen tussen de datums: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Balk met " + betweenText + " op een schaal tot één jaar");
renderTable(ctx.breakBody, [
["Dagen tussen de twee datums (uw resultaat)", betweenText],
[fmtNum(r.days, 0) + " dagen na " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dagen vóór " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "De verkoopprijs is " + fmtNum(r.value, 2) + " na het sparen van " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% korting op de prijs van " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Verkoopprijs: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "U bespaart: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Balk met de verkoopprijs " + fmtNum(r.value, 2) + " van de volledige prijs " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Volledige prijs", fmtNum(r.price, 2)],
["Korting (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["U bespaart", fmtNum(r.saved, 2)],
["Verkoopprijs (uw resultaat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Eerste bovenste getal", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Eerste onderste getal", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Tweede bovenste getal", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Tweede onderste getal", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Een breuk kan geen nul onderaan hebben. Verander elk onderste getal dat nul is in een ander getal." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Breuken hebben hele getallen boven en onder nodig. Typ hele getallen, bijvoorbeeld 1 boven 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "U kunt niet delen door een breuk ter waarde van nul. Verander de tweede breuk in een die niet nul is." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (ongeveer " + fmtNum(r.value, 2) + " als decimaal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Antwoord: " + frac;
ctx.legendB.textContent = "Als decimaal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Balk met het antwoord " + frac + " als deel van 1");
renderTable(ctx.breakBody, [
["Eerste breuk", r.n1 + "/" + r.d1],
["Tweede breuk", r.n2 + "/" + r.d2],
["Antwoord als breuk (uw resultaat)", frac],
["Antwoord als decimaal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("AUD", r.value) + " per jaar op een salaris van " + fmtMoney("AUD", r.salary) +
", berekend zonder aftrekposten of kortingen. De Medicare-heffing is niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Belastingvrije drempel: A$18,200";
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("AUD", r.value) + " van het salaris " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("AUD", r.salary)],
["Belastingvrije drempel", "A$18,200"],
["Inkomstenbelasting (uw resultaat)", fmtMoney("AUD", r.value)],
["Inkomstenbelasting per maand", fmtMoney("AUD", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw federale inkomstenbelasting is " + fmtMoney("CAD", r.value) + " per jaar op een salaris van " + fmtMoney("CAD", r.salary) +
", na het basispersoonsbedragkrediet van " + fmtMoney("CAD", r.credit) + ". Provinciale belasting is niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federale inkomstenbelasting: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Basispersoonsbedrag: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Balk met federale inkomstenbelasting " + fmtMoney("CAD", r.value) + " van het salaris " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("CAD", r.salary)],
["Belasting over de schijven, vóór kredieten", fmtMoney("CAD", r.gross)],
["Basispersoonsbedrag", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federale inkomstenbelasting (uw resultaat)", fmtMoney("CAD", r.value)],
["Federale belasting per maand", fmtMoney("CAD", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }, { id: "code", label: "Belastingcodenummer", min: 0, max: 9999 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("GBP", r.value) + " per jaar op een salaris van " + fmtMoney("GBP", r.salary) +
", na een persoonlijke belastingvrije som van " + fmtMoney("GBP", r.pa) + " op belastingcode " + fmtNum(r.code, 0) + "L. National Insurance is niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Belastbaar inkomen: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("GBP", r.value) + " van het salaris " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("GBP", r.salary)],
["Persoonlijke belastingvrije som", "\u2212" + fmtMoney("GBP", r.pa)],
["Belastbaar inkomen", fmtMoney("GBP", r.taxable)],
["Inkomstenbelasting (uw resultaat)", fmtMoney("GBP", r.value)],
["Inkomstenbelasting per maand", fmtMoney("GBP", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw federale inkomstenbelasting is " + fmtMoney("USD", r.value) + " per jaar op een salaris van " + fmtMoney("USD", r.salary) +
", na de " + fmtMoney("USD", r.ded) + " standaardaftrek. Staatsbelasting en FICA zijn niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federale inkomstenbelasting: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Belastbaar inkomen: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Balk met federale inkomstenbelasting " + fmtMoney("USD", r.value) + " van het salaris " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("USD", r.salary)],
["Standaardaftrek", "\u2212" + fmtMoney("USD", r.ded)],
["Belastbaar inkomen", fmtMoney("USD", r.taxable)],
["Federale inkomstenbelasting (uw resultaat)", fmtMoney("USD", r.value)],
["Federale belasting per maand", fmtMoney("USD", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominaal jaartarief", min: 0, max: 100 }],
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
sentenceText: "Het jaarlijkse rendement (APY) is " + fmtPct(r.value) + " voor een nominaal tarief van " + fmtNum(r.rate, 2) +
"% per jaar samengesteld " + (r.n === 1 ? "eenmaal per jaar" : r.n + " keer per jaar") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominaal tarief: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Balk met het jaarlijkse rendement " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominaal jaartarief", fmtPct(r.rate)],
["Aantal samenstellingen per jaar", String(r.n)],
["Jaarlijks rendement, APY (uw resultaat)", fmtPct(r.value)],
["Waar 100 in één jaar naar groeit", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Leenbedrag", min: 0 }, { id: "rate", label: "Rentetarief", min: 0, max: 100 }, { id: "years", label: "Looptijd in jaren", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Uw maandelijkse betaling is " + fmtNum(r.value, 2) + " voor een lening van " + fmtNum(r.loan, 2) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " tegen " + fmtNum(r.rate, 2) + "% per jaar, in uw eigen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale rente: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Geleend bedrag: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Balk met totale rente " + fmtNum(r.interest, 2) + " van het totaal betaalde " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Geleend bedrag", fmtNum(r.loan, 2)],
["Maandelijkse betaling (uw resultaat)", fmtNum(r.value, 2)],
["Totale rente", fmtNum(r.interest, 2)],
["Totaal betaald over " + fmtNum(r.years, 0) + " jaren", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Leenbedrag", min: 0 }, { id: "rate", label: "Rentetarief", min: 0, max: 100 }, { id: "years", label: "Looptijd in jaren", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Uw maandelijkse betaling is " + fmtMoney(cur, r.value) + " voor een lening van " + fmtMoney(cur, r.loan) +
" over " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " tegen " + fmtNum(r.rate, 2) + "% per jaar."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Totale rente: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Balk met totale rente " + fmtMoney(cur, r.interest) + " van het totaal betaalde " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Leenbedrag", fmtMoney(cur, r.loan)],
["Maandelijkse betaling (uw resultaat)", fmtMoney(cur, r.value)],
["Totale rente", fmtMoney(cur, r.interest)],
["Totaal betaald over " + fmtNum(r.years, 0) + " jaren", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " stijging" : (r.value < 0 ? " daling" : " geen verandering");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "een stijging" : (r.value < 0 ? "een daling" : "geen verandering");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Van " + fmtNum(r.a, 2) + " naar " + fmtNum(r.b, 2) + " is " + word + " van " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nieuwe waarde: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Gemeten tegen de grootste van de twee waarden";
ctx.bar.setAttribute("aria-label", "Balk met de nieuwe waarde " + fmtNum(r.b, 2) + " tegen de oude waarde " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Oude waarde", fmtNum(r.a, 2)],
["Nieuwe waarde", fmtNum(r.b, 2)],
["Verschil (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Verandering (uw resultaat)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% van " + fmtNum(r.b, 2) + " is " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Uw resultaat: " + fmtNum(part, 2);
ctx.legendB.textContent = "De rest: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Balk met " + fmtNum(part, 2) + " van de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% van " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% van " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% van " + fmtNum(r.b, 2) + " (uw resultaat)", fmtNum(part, 2)],
["Wat er over is (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Heel getal", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Huidig spaargeld", min: 0 }, { id: "monthly", label: "Maandelijkse besparing", min: 0 }, { id: "rate", label: "Jaarlijkse groei die u verwacht", min: 0, max: 100 }, { id: "years", label: "Jaren tot pensionering", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Uw spaargeld zou waard kunnen zijn " + fmtNum(r.value, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" als ze groeien met " + fmtNum(r.rate, 2) + "% per jaar en u spaart " + fmtNum(r.monthly, 2) +
" per maand, in uw eigen valuta. Het groeipercentage is uw eigen aanname, geen belofte."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Groei: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Wat u inlegt: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Balk met groei " + fmtNum(r.growth, 2) + " van het geprojecteerde potje " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Huidig spaargeld", fmtNum(r.current, 2)],
["Maandelijkse besparing", fmtNum(r.monthly, 2)],
["Totaal dat u inlegt", fmtNum(r.paid, 2)],
["Groei tegen " + fmtNum(r.rate, 2) + "% per jaar", fmtNum(r.growth, 2)],
["Voorspelde pot (uw resultaat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }, { id: "hours", label: "Uren per week", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Weken gewerkt per jaar", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Uw uurtarief is " + fmtNum(r.value, 2) + " voor een jaarsalaris van " + fmtNum(r.salary, 2) +
" tegen " + fmtNum(r.hours, 0) + " uur per week gedurende " + fmtNum(r.weeks, 0) + " weken per jaar, in uw eigen valuta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Uurtarief: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Uren per jaar: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Balk met het uurtarief " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Jaarsalaris", fmtNum(r.salary, 2)],
["Uren per week", fmtNum(r.hours, 0)],
["Weken per jaar", fmtNum(r.weeks, 0)],
["Uren per jaar", fmtNum(r.hoursYear, 0)],
["Uurtarief (uw resultaat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prijs vóór belasting", min: 0 }, { id: "rate", label: "Omzetbelastingtarief", min: 0, max: 100 }],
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
sentenceText: "Het totaal te betalen is " + fmtNum(r.value, 2) + ": de prijs van " + fmtNum(r.price, 2) + " plus omzetbelasting van " +
fmtNum(r.tax, 2) + " tegen " + fmtNum(r.rate, 2) + "%, in uw eigen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Omzetbelasting: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Prijs vóór belasting: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Balk met omzetbelasting " + fmtNum(r.tax, 2) + " van het totaal " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Prijs vóór belasting", fmtNum(r.price, 2)],
["Omzetbelastingtarief", fmtNum(r.rate, 2) + "%"],
["Omzetbelasting", fmtNum(r.tax, 2)],
["Totaal te betalen (uw resultaat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Doelbedrag", min: 0, allowZero: false }, { id: "years", label: "Jaren om te sparen", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Jaarlijkse rente", min: 0, max: 100 }],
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
sentenceText: "Bespaar " + fmtNum(r.value, 2) + " per maand voor " + fmtNum(r.months, 0) + " maanden om te bereiken " +
fmtNum(r.target, 2) + " in " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " tegen " + fmtNum(r.rate, 2) + "% per jaar, in uw eigen valuta."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "U betaalt in: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Rente voegt toe: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Balk met wat u inlegt " + fmtNum(r.paid, 2) + " van het doel " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Doelbedrag", fmtNum(r.target, 2)],
["Maandelijkse besparing (uw resultaat)", fmtNum(r.value, 2)],
["Maanden sparen", fmtNum(r.months, 0)],
["Totaal dat u inlegt", fmtNum(r.paid, 2)],
["Rente die onderweg is verdiend", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Die som is te lang. Houd hem onder 200 tekens." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Die som kan niet worden berekend: " + (e && e.message ? e.message : "controleer de haakjes en symbolen.") + "Hoeken zijn in graden, en % betekent procent (50% is 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Die som is te groot om als getal weer te geven. Probeer kleinere getallen." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Hoeken zijn in graden, en het antwoord wordt afgerond op 10 decimalen met halven naar boven."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Antwoord: " + fmtSci(r.value);
ctx.legendB.textContent = "Som: " + r.expr;
ctx.bar.setAttribute("aria-label", "Balk met het antwoord " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Antwoord (uw resultaat)", fmtSci(r.value)],
["Antwoord tot 2 decimalen", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Startbedrag", min: 0 }, { id: "rate", label: "Jaarlijkse rente", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Het totaal is " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" aan enkelvoudige rente tegen " + fmtNum(r.rate, 2) + "% per jaar gedurende " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", in uw eigen valuta."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Verdiende rente: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Startbedrag: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Balk met rente " + fmtNum(r.interest, 2) + " van het totaal " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Startbedrag", fmtNum(r.principal, 2)],
["Enkelvoudige rente", fmtNum(r.interest, 2)],
["Totaalbedrag (uw resultaat)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standaardafwijking heeft minstens twee getallen nodig. Typ twee of meer getallen, gescheiden door komma’s." };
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
sentenceText: "De standaardafwijking van uw " + r.nums.length + " getallen is " + fmtNum(r.value, 4) +
" (populatiestandaardafwijking, berekend uit het gemiddelde van " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standaardafwijking: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Gemiddelde: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Balk met de standaardafwijking " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Hoeveel getallen", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standaardafwijking (uw resultaat)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("AUD", r.value) + " per jaar (" + fmtMoney("AUD", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("AUD", r.salary) + " na inkomstenbelasting en de Medicare-heffing. Uw werkgever betaalt ook " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Belasting en heffing eraf: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("AUD", r.value) + " van het salaris " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("AUD", r.salary)],
["Inkomstenbelasting", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-heffing (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("AUD", r.value)],
["Nettoloon per maand", fmtMoney("AUD", r.monthly)],
["Super betaald door uw werkgever (12%, erbovenop)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("CAD", r.value) + " per jaar (" + fmtMoney("CAD", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("CAD", r.salary) + " na federale inkomstenbelasting, CPP en EI. Provinciale belasting is niet inbegrepen, en Quebec wordt niet gedekt."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Federale belasting, CPP en EI eraf: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("CAD", r.value) + " van het salaris " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("CAD", r.salary)],
["Federale inkomstenbelasting", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (tweede aanvullende bijdrage)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Werkloosheidsverzekering (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("CAD", r.value)],
["Nettoloon per maand", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }, { id: "code", label: "Belastingcodenummer", min: 0, max: 9999 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("GBP", r.value) + " per jaar (" + fmtMoney("GBP", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("GBP", r.salary) + " na inkomstenbelasting en National Insurance, op belastingcode " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Belasting en National Insurance eraf: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("GBP", r.value) + " van het salaris " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("GBP", r.salary)],
["Inkomstenbelasting", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (klasse 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("GBP", r.value)],
["Nettoloon per maand", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("USD", r.value) + " per jaar (" + fmtMoney("USD", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("USD", r.salary) + " na federale inkomstenbelasting en FICA. Staatsbelasting is niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Belasting en FICA eraf: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("USD", r.value) + " van het salaris " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("USD", r.salary)],
["Federale inkomstenbelasting", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus extra 0.9% als die geldt)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Nettoloon per jaar (uw resultaat)", fmtMoney("USD", r.value)],
["Nettoloon per maand", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Een van de tijden is niet geldig. Uren lopen van 0 tot 23 en minuten van 0 tot 59." };
var g = readNums(v, [{ id: "hours", label: "Uren om op te tellen of af te trekken", min: 0, max: 23 }, { id: "minutes", label: "Minuten om op te tellen of af te trekken", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "min " : "plus ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "De tijd tussen " + fmtClock(r.start) + " en " + fmtClock(r.end) + " is " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " is " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tijd tussen de twee tijden: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Balk met " + durText + " van een hele dag");
renderTable(ctx.breakBody, [
["Tijd tussen de twee tijden (uw resultaat)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " min " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Totaal van de rekening", min: 0 }, { id: "tip", label: "Fooiprocentage", min: 0, max: 100 }, { id: "people", label: "Aantal personen", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Elk van de " + fmtNum(r.people, 0) + " personen betaalt " + fmtNum(r.value, 2) + ": de rekening van " + fmtNum(r.bill, 2) +
" plus een fooi van " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) is " + fmtNum(r.total, 2) + " in totaal, in uw eigen valuta."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Elke persoon betaalt: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Fooi: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Balk met de fooi " + fmtNum(r.tipAmt, 2) + " van het totaal " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Fooi (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Totaal te betalen", fmtNum(r.total, 2)],
["Aantal personen", fmtNum(r.people, 0)],
["Elke persoon betaalt (uw resultaat)", fmtNum(r.value, 2)],
["Fooi per persoon", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Btw-tarief", min: 0, max: 100 }],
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
? "De prijs zonder btw is " + fmtNum(r.net, 2) + ": de btw in " + fmtNum(r.gross, 2) + " tegen " + fmtNum(r.rate, 2) + "% is " + fmtNum(r.vat, 2) + "."
: "De prijs met btw is " + fmtNum(r.gross, 2) + ": btw van " + fmtNum(r.vat, 2) + " tegen " + fmtNum(r.rate, 2) + "% op " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "Btw: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettoprijs: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Balk met btw " + fmtNum(r.vat, 2) + " van de brutoprijs " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettoprijs (zonder btw)", fmtNum(r.net, 2)],
["Btw tegen " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Brutoprijs (met btw)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " is " + fmtPct(r.value) + " van " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Het deel: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "De rest van het geheel: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Balk met " + fmtNum(r.a, 2) + " als " + fmtPct(r.value) + " van " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Heel getal", fmtNum(r.b, 2)],
["Aandeel (uw resultaat)", fmtPct(r.value)],
["Rest van het geheel (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
