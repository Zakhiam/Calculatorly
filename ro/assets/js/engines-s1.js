ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: " Una dintre date nu este o dată calendaristică reală. Alege ambele date din casetele de calendar." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: " Data nașterii trebuie să fie în 1900 sau mai târziu. Te rugăm să alegi o dată mai târzie." };
if (asof < dob) return { state: "invalid", message: " Data nașterii este după data la care măsori. Alege o dată a nașterii la acea dată sau înainte." };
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
return r.years + (r.years === 1 ? "  an, " : "  ani, ") + r.months + (r.months === 1 ? "  lună, " : "  luni, ") + r.days + (r.days === 1 ? "  zi" : "  zile");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? "  an, " : "  ani, ") + r.months + (r.months === 1 ? "  lună, " : "  luni, ") + r.days + (r.days === 1 ? "  zi" : "  zile");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: " Vârsta ta este " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + "  zile în total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = " Vârsta: " + text;
ctx.legendB.textContent = " Totalul zilelor trăite: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", " Bară care arată vârsta în ani " + r.years + "  pe o scară până la 100");
renderTable(ctx.breakBody, [
[" Vârsta (rezultatul tău)", text],
[" Lunile totale", fmtNum(r.totalMonths, 0)],
[" Săptămânile totale", fmtNum(r.totalWeeks, 0)],
[" Zilele totale", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: " Prețul mașinii", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: " Rata dobânzii", min: 0, max: 100 }, { id: "years", label: " Durata în ani", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: " Avansul nu poate fi mai mare decât prețul mașinii. Te rugăm să micșorezi avansul sau să ridici prețul." };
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
sentenceText: " Rata ta lunară este " + fmtNum(r.value, 2) + "  pentru împrumutul de " + fmtNum(r.borrowed, 2) +
"  (o mașină la prețul de " + fmtNum(r.price, 2) + "  minus un avans de " + fmtNum(r.deposit, 2) + "  ) peste " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  la " + fmtNum(r.rate, 2) + "  % pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = " Dobânda totală: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = " Suma împrumutată: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda totală " + fmtNum(r.interest, 2) + "  din totalul plătit " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
[" Prețul mașinii", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
[" Suma împrumutată", fmtNum(r.borrowed, 2)],
[" Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
[" Dobânda totală", fmtNum(r.interest, 2)],
[" Totalul plătit pe " + fmtNum(r.years, 0) + "  ani", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: " Înălțimea în centimetri trebuie să fie între 50 și 250. Te rugăm să introduci o înălțime în acel interval." };
if (w < 10 || w > 400) return { state: "invalid", message: " Greutatea în kilograme trebuie să fie între 10 și 400. Te rugăm să introduci o greutate în acel interval." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: " Înălțimea în inci trebuie să fie între 20 și 100. Te rugăm să introduci o înălțime în acel interval." };
if (w < 22 || w > 880) return { state: "invalid", message: " Greutatea în livre trebuie să fie între 22 și 880. Te rugăm să introduci o greutate în acel interval." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? " o greutate sănătoasă" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? "  kg" : "  lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: " IMC-ul tău este " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = " IMC-ul tău: " + fmtNum(r.value, 1);
ctx.legendB.textContent = " Greutatea sănătoasă pentru înălțimea ta: " + fmtNum(r.low, 1) + "  la " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", " Bară care arată IMC-ul tău " + fmtNum(r.value, 1) + "  pe o scară până la 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? "  cm" : "  în")],
[" IMC (rezultatul tău)", fmtNum(r.value, 1)],
["Category", r.cat],
[" Intervalul de greutate sănătoasă pentru înălțimea ta", fmtNum(r.low, 1) + "  la " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: " Greutatea în kilograme", min: 30, max: 300 }, { id: "height", label: " Înălțimea în centimetri", min: 100, max: 250 }, { id: "age", label: " Vârsta în ani", min: 10, max: 100 }],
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
sentenceText: " Rata ta metabolică bazală (BMR) este de aproximativ " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = " BMR: " + fmtNum(r.value, 0) + "  calorii pe zi";
ctx.legendB.textContent = " Nevoia zilnică cu activitate ușoară: " + fmtNum(Math.round(r.value * 1.375), 0) + "  calorii";
ctx.bar.setAttribute("aria-label", " Bară care arată BMR " + fmtNum(r.value, 0) + "  pe o scară până la 3,000");
renderTable(ctx.breakBody, [
[" BMR în repaus (rezultatul tău)", fmtNum(r.value, 0) + "  calorii pe zi"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + "  calorii pe zi"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + "  calorii pe zi"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + "  calorii pe zi"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: " Greutatea în kilograme", min: 30, max: 300 }, { id: "height", label: " Înălțimea în centimetri", min: 100, max: 250 }, { id: "age", label: " Vârsta în ani", min: 10, max: 100 }],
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
sentenceText: " Nevoia ta zilnică de calorii (TDEE) este de aproximativ " + fmtNum(r.value, 0) + "  calorii pe zi. Aceasta este arderea ta în repaus de " +
fmtNum(r.bmr, 0) + "  calorii ori un factor de activitate de " + r.act + "  . Este doar un ghid, nu un plan de dietă."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = " Caloriile zilnice (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = " Arderea în repaus (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", " Bară care arată caloriile zilnice " + fmtNum(r.value, 0) + "  pe o scară până la 4,000");
renderTable(ctx.breakBody, [
[" Arderea în repaus (BMR)", fmtNum(r.bmr, 0) + "  calorii pe zi"],
[" Factorul de activitate", String(r.act)],
[" Caloriile zilnice, TDEE (rezultatul tău)", fmtNum(r.value, 0) + "  calorii pe zi"],
[" Pentru a slăbi aproximativ jumătate de kilogram pe săptămână", fmtNum(r.value - 500, 0) + "  calorii pe zi"],
[" Pentru a lua în greutate încet", fmtNum(r.value + 500, 0) + "  calorii pe zi"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: " Suma de pornire", min: 0 }, { id: "rate", label: " Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + "  crește la " + fmtNum(r.value, 2) + "  în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
"  la " + fmtNum(r.rate, 2) + "  % pe an, capitalizată " + (r.n === 1 ? " o dată pe an" : r.n + "  ori pe an") + "  , în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = " Dobânda câștigată: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = " Suma de pornire: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda câștigată " + fmtNum(r.interest, 2) + "  din valoarea viitoare " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
[" Suma de pornire", fmtNum(r.principal, 2)],
[" Dobânda câștigată", fmtNum(r.interest, 2)],
[" Valoarea viitoare (rezultatul tău)", fmtNum(r.value, 2)],
[" Rata anuală efectivă", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: " Una dintre date nu este o dată calendaristică reală. Alege ambele date din casetele de calendar." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: " Ambele date trebuie să fie între 1900 și 2100. Te rugăm să alegi date în acel interval." };
}
var g = readNums(v, [{ id: "days", label: " Numărul de zile", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? "  zi" : "  zile"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? "  zi" : "  zile");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + "  zile înainte de " : fmtNum(r.days, 0) + "  zile după ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: " Sunt " + betweenText + "  între " + fmtDateLong(r.start) + "  și " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + "  este " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = " Zile între date: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", " Bară care arată " + betweenText + "  pe o scară până la un an");
renderTable(ctx.breakBody, [
[" Zile între cele două date (rezultatul tău)", betweenText],
[fmtNum(r.days, 0) + "  zile după " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + "  zile înainte de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: " Prețul de vânzare este " + fmtNum(r.value, 2) + "  după ce economisești " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "  % reducere din prețul lui " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = " Prețul de vânzare: " + fmtNum(r.value, 2);
ctx.legendB.textContent = " Economisești: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată prețul de vânzare " + fmtNum(r.value, 2) + "  din prețul întreg " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
[" Prețul întreg", fmtNum(r.price, 2)],
[" Reducere (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
[" Economisești", fmtNum(r.saved, 2)],
[" Prețul de vânzare (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: " Primul număr de sus", min: -LIMIT, max: LIMIT }, { id: "d1", label: " Primul număr de jos", min: -LIMIT, max: LIMIT }, { id: "n2", label: " Al doilea număr de sus", min: -LIMIT, max: LIMIT }, { id: "d2", label: " Al doilea număr de jos", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: " O fracție nu poate avea zero jos. Schimbă orice număr de jos zero cu alt număr." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: " Fracțiile au nevoie de numere întregi sus și jos. Tastează numere întregi, de exemplu 1 peste 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: " Nu poți împărți la o fracție care valorează zero. Schimbă a doua fracție cu una care nu este zero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + "  (aproximativ " + fmtNum(r.value, 2) + "  ca zecimală)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = " Răspuns: " + frac;
ctx.legendB.textContent = " Ca zecimală: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată răspunsul " + frac + "  ca parte din 1");
renderTable(ctx.breakBody, [
[" Prima fracție", r.n1 + "/" + r.d1],
[" A doua fracție", r.n2 + "/" + r.d2],
[" Răspunsul ca fracție (rezultatul tău)", frac],
[" Răspunsul ca zecimală", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("AUD", r.value) + "  pe an pe un salariu de " + fmtMoney("AUD", r.salary) +
"  , calculat fără nicio deducere sau compensare revendicată. Taxa Medicare nu este inclusă."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = " Pragul fără impozit: A$18,200";
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("AUD", r.value) + "  din salariu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("AUD", r.salary)],
[" Pragul fără impozit", "A$18,200"],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("AUD", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("AUD", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău federal pe venit este " + fmtMoney("CAD", r.value) + "  pe an pe un salariu de " + fmtMoney("CAD", r.salary) +
"  , după creditul pentru suma personală de bază de " + fmtMoney("CAD", r.credit) + "  . Impozitul provincial nu este inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul federal pe venit: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = " Suma personală de bază: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul federal pe venit " + fmtMoney("CAD", r.value) + "  din salariu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("CAD", r.salary)],
[" Impozitul pe tranșe, înainte de credite", fmtMoney("CAD", r.gross)],
[" Suma personală de bază", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
[" Impozitul federal pe venit (rezultatul tău)", fmtMoney("CAD", r.value)],
[" Impozitul federal pe lună", fmtMoney("CAD", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }, { id: "code", label: " Numărul codului fiscal", min: 0, max: 9999 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("GBP", r.value) + "  pe an pe un salariu de " + fmtMoney("GBP", r.salary) +
"  , după o deducere personală de " + fmtMoney("GBP", r.pa) + "  pe codul fiscal " + fmtNum(r.code, 0) + " L. Asigurările Naționale nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = " Venitul impozabil: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("GBP", r.value) + "  din salariu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("GBP", r.salary)],
[" Deducerea personală", "\u2212" + fmtMoney("GBP", r.pa)],
[" Venitul impozabil", fmtMoney("GBP", r.taxable)],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("GBP", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("GBP", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău federal pe venit este " + fmtMoney("USD", r.value) + "  pe an pe un salariu de " + fmtMoney("USD", r.salary) +
"  , după " + fmtMoney("USD", r.ded) + "  deducerea standard. Impozitul de stat și FICA nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul federal pe venit: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = " Venitul impozabil: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul federal pe venit " + fmtMoney("USD", r.value) + "  din salariu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("USD", r.salary)],
[" Deducerea standard", "\u2212" + fmtMoney("USD", r.ded)],
[" Venitul impozabil", fmtMoney("USD", r.taxable)],
[" Impozitul federal pe venit (rezultatul tău)", fmtMoney("USD", r.value)],
[" Impozitul federal pe lună", fmtMoney("USD", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: " Rata nominală anuală", min: 0, max: 100 }],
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
sentenceText: " Randamentul anual (APY) este " + fmtPct(r.value) + "  pentru o rată nominală de " + fmtNum(r.rate, 2) +
"  % pe an capitalizată " + (r.n === 1 ? " o dată pe an" : r.n + "  ori pe an") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = " APY: " + fmtPct(r.value);
ctx.legendB.textContent = " Rata nominală: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", " Bară care arată randamentul anual " + fmtPct(r.value));
renderTable(ctx.breakBody, [
[" Rata nominală anuală", fmtPct(r.rate)],
[" Capitalizări pe an", String(r.n)],
[" Randamentul anual, APY (rezultatul tău)", fmtPct(r.value)],
[" Cât crește 100 într-un an", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: " Suma împrumutului", min: 0 }, { id: "rate", label: " Rata dobânzii", min: 0, max: 100 }, { id: "years", label: " Durata în ani", min: 0, allowZero: false, max: 50 }],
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
sentenceText: " Rata ta lunară este " + fmtNum(r.value, 2) + "  pentru un împrumut de " + fmtNum(r.loan, 2) +
"  peste " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  la " + fmtNum(r.rate, 2) + "  % pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = " Dobânda totală: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = " Suma împrumutată: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda totală " + fmtNum(r.interest, 2) + "  din totalul plătit " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
[" Suma împrumutată", fmtNum(r.loan, 2)],
[" Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
[" Dobânda totală", fmtNum(r.interest, 2)],
[" Totalul plătit pe " + fmtNum(r.years, 0) + "  ani", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: " Suma împrumutului", min: 0 }, { id: "rate", label: " Rata dobânzii", min: 0, max: 100 }, { id: "years", label: " Durata în ani", min: 0, allowZero: false, max: 50 }],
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
sentenceText: " Rata ta lunară este " + fmtMoney(cur, r.value) + "  pentru un împrumut de " + fmtMoney(cur, r.loan) +
"  peste " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  la " + fmtNum(r.rate, 2) + "  % pe an."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = " Dobânda totală: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda totală " + fmtMoney(cur, r.interest) + "  din totalul plătit " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
[" Suma împrumutului", fmtMoney(cur, r.loan)],
[" Rata lunară (rezultatul tău)", fmtMoney(cur, r.value)],
[" Dobânda totală", fmtMoney(cur, r.interest)],
[" Totalul plătit pe " + fmtNum(r.years, 0) + "  ani", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? "  creștere" : (r.value < 0 ? "  scădere" : "  fără schimbare");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? " o creștere" : (r.value < 0 ? " o scădere" : " fără schimbare");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: " De la " + fmtNum(r.a, 2) + "  la " + fmtNum(r.b, 2) + "  este " + word + "  de " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = " Noua valoare: " + fmtNum(r.b, 2);
ctx.legendB.textContent = " Măsurat față de cea mai mare dintre cele două valori";
ctx.bar.setAttribute("aria-label", " Bară care arată noua valoare " + fmtNum(r.b, 2) + "  față de vechea valoare " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
[" Vechea valoare", fmtNum(r.a, 2)],
[" Noua valoare", fmtNum(r.b, 2)],
[" Diferența (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
[" Restul (rezultatul tău)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "  % din " + fmtNum(r.b, 2) + "  este " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = " Rezultatul tău: " + fmtNum(part, 2);
ctx.legendB.textContent = " Restul: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată " + fmtNum(part, 2) + "  din " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
[" 1% din " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
[" 10% din " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "  % din " + fmtNum(r.b, 2) + "  (rezultatul tău)", fmtNum(part, 2)],
[" Ce rămâne (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
[" Număr întreg", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: " Economiile actuale", min: 0 }, { id: "monthly", label: " Economia lunară", min: 0 }, { id: "rate", label: " Rata anuală de creștere pe care o aștepți", min: 0, max: 100 }, { id: "years", label: " Ani până la pensie", min: 0, allowZero: false, max: 80 }],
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
sentenceText: " Economiile tale ar putea valora " + fmtNum(r.value, 2) + "  în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
"  dacă cresc cu " + fmtNum(r.rate, 2) + "  % pe an, iar tu economisești " + fmtNum(r.monthly, 2) +
"  pe lună, în propria ta monedă. Rata de creștere este propria ta presupunere, nu o promisiune."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = " Creșterea: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = " Ce plătești: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată creșterea " + fmtNum(r.growth, 2) + "  din fondul proiectat " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
[" Economiile actuale", fmtNum(r.current, 2)],
[" Economia lunară", fmtNum(r.monthly, 2)],
[" Totalul pe care îl plătești", fmtNum(r.paid, 2)],
[" Creșterea la " + fmtNum(r.rate, 2) + "  % pe an", fmtNum(r.growth, 2)],
[" Fondul proiectat (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }, { id: "hours", label: " Ore pe săptămână", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: " Săptămâni lucrate pe an", min: 0, allowZero: false, max: 52 }],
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
sentenceText: " Tariful tău orar este " + fmtNum(r.value, 2) + "  pentru un salariu anual de " + fmtNum(r.salary, 2) +
"  la " + fmtNum(r.hours, 0) + "  ore pe săptămână pentru " + fmtNum(r.weeks, 0) + "  săptămâni pe an, în propria ta monedă."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = " Tariful orar: " + fmtNum(r.value, 2);
ctx.legendB.textContent = " Ore pe an: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", " Bară care arată tariful orar " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
[" Salariul anual", fmtNum(r.salary, 2)],
[" Ore pe săptămână", fmtNum(r.hours, 0)],
[" Săptămâni pe an", fmtNum(r.weeks, 0)],
[" Ore pe an", fmtNum(r.hoursYear, 0)],
[" Tariful orar (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: " Prețul înainte de impozit", min: 0 }, { id: "rate", label: " Rata taxei pe vânzări", min: 0, max: 100 }],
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
sentenceText: " Totalul de plată este " + fmtNum(r.value, 2) + " : prețul lui " + fmtNum(r.price, 2) + "  plus taxa pe vânzări de " +
fmtNum(r.tax, 2) + "  la " + fmtNum(r.rate, 2) + "  %, în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = " Taxa pe vânzări: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = " Prețul înainte de impozit: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată taxa pe vânzări " + fmtNum(r.tax, 2) + "  din total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
[" Prețul înainte de impozit", fmtNum(r.price, 2)],
[" Rata taxei pe vânzări", fmtNum(r.rate, 2) + "%"],
[" Taxa pe vânzări", fmtNum(r.tax, 2)],
[" Totalul de plată (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: " Suma țintă", min: 0, allowZero: false }, { id: "years", label: " Ani de economisit", min: 0, allowZero: false, max: 100 }, { id: "rate", label: " Rata anuală a dobânzii", min: 0, max: 100 }],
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
sentenceText: " Economisește " + fmtNum(r.value, 2) + "  pe lună pentru " + fmtNum(r.months, 0) + "  luni pentru a ajunge la " +
fmtNum(r.target, 2) + "  în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  la " + fmtNum(r.rate, 2) + "  % pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = " Plătești: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = " Dobânda adaugă: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată ce plătești " + fmtNum(r.paid, 2) + "  din țintă " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
[" Suma țintă", fmtNum(r.target, 2)],
[" Economia lunară (rezultatul tău)", fmtNum(r.value, 2)],
[" Luni de economisire", fmtNum(r.months, 0)],
[" Totalul pe care îl plătești", fmtNum(r.paid, 2)],
[" Dobânda câștigată pe drum", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: " Acea sumă este prea lungă. Păstreaz-o sub 200 de caractere." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: " Acea sumă nu poate fi calculată: " + (e && e.message ? e.message : " verifică parantezele și simbolurile.") + "  Unghiurile sunt în grade, iar % înseamnă procent (50% este 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: " Acea sumă este prea mare pentru a fi arătată ca număr. Încearcă numere mai mici." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + "  . Unghiurile sunt în grade, iar răspunsul se rotunjește în sus la jumătate la 10 zecimale."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = " Răspuns: " + fmtSci(r.value);
ctx.legendB.textContent = " Suma: " + r.expr;
ctx.bar.setAttribute("aria-label", " Bară care arată răspunsul " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
[" Răspuns (rezultatul tău)", fmtSci(r.value)],
[" Răspunsul la 2 zecimale", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: " Suma de pornire", min: 0 }, { id: "rate", label: " Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: " Totalul este " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + "  plus " + fmtNum(r.interest, 2) +
"  de dobândă simplă la " + fmtNum(r.rate, 2) + "  % pe an pentru " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "  , în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = " Dobânda câștigată: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = " Suma de pornire: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda " + fmtNum(r.interest, 2) + "  din total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
[" Suma de pornire", fmtNum(r.principal, 2)],
[" Dobânda simplă", fmtNum(r.interest, 2)],
[" Suma totală (rezultatul tău)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: " Abaterea standard are nevoie de cel puțin două numere. Tastează două sau mai multe numere, separate prin virgule." };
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
sentenceText: " Abaterea standard a " + r.nums.length + "  numere este " + fmtNum(r.value, 4) +
"  (abaterea standard a populației, calculată din media lui " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = " Abaterea standard: " + fmtNum(r.value, 4);
ctx.legendB.textContent = " Media: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", " Bară care arată abaterea standard " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
[" Câte numere", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
[" Abaterea standard (rezultatul tău)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("AUD", r.value) + "  pe an (" + fmtMoney("AUD", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("AUD", r.salary) + "  după impozitul pe venit și taxa Medicare. Angajatorul tău plătește și " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = " Impozitul și taxa scăzute: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("AUD", r.value) + "  din salariu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("AUD", r.salary)],
[" Impozitul pe venit", "\u2212" + fmtMoney("AUD", r.tax)],
[" Taxa Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("AUD", r.value)],
[" Venitul net pe lună", fmtMoney("AUD", r.monthly)],
[" Super plătit de angajatorul tău (12%, peste)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("CAD", r.value) + "  pe an (" + fmtMoney("CAD", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("CAD", r.salary) + "  după impozitul federal pe venit, CPP și EI. Impozitul provincial nu este inclus, iar Quebec nu este acoperit."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = " Impozitul federal, CPP și EI scăzute: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("CAD", r.value) + "  din salariu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("CAD", r.salary)],
[" Impozitul federal pe venit", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
[" CPP2 (a doua contribuție suplimentară)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
[" Asigurarea de șomaj (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("CAD", r.value)],
[" Venitul net pe lună", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }, { id: "code", label: " Numărul codului fiscal", min: 0, max: 9999 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("GBP", r.value) + "  pe an (" + fmtMoney("GBP", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("GBP", r.salary) + "  după impozitul pe venit și Asigurările Naționale, pe codul fiscal " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = " Impozitul și Asigurările Naționale scăzute: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("GBP", r.value) + "  din salariu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("GBP", r.salary)],
[" Impozitul pe venit", "\u2212" + fmtMoney("GBP", r.tax)],
[" Asigurările Naționale (Clasa 1)", "\u2212" + fmtMoney("GBP", r.ni)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("GBP", r.value)],
[" Venitul net pe lună", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("USD", r.value) + "  pe an (" + fmtMoney("USD", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("USD", r.salary) + "  după impozitul federal pe venit și FICA. Impozitul de stat nu este inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = " Impozitul și FICA scăzute: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("USD", r.value) + "  din salariu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("USD", r.salary)],
[" Impozitul federal pe venit", "\u2212" + fmtMoney("USD", r.fed)],
[" Asigurările Sociale (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
[" Medicare (1.45% plus 0.9% în plus dacă se aplică)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
[" Venitul net pe an (rezultatul tău)", fmtMoney("USD", r.value)],
[" Venitul net pe lună", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: " Una dintre ore nu este validă. Orele merg de la 0 la 23, iar minutele de la 0 la 59." };
var g = readNums(v, [{ id: "hours", label: " Ore de adăugat sau de scăzut", min: 0, max: 23 }, { id: "minutes", label: " Minute de adăugat sau de scăzut", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? " minus " : " plus ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: " Timpul dintre " + fmtClock(r.start) + "  și " + fmtClock(r.end) + "  este " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + "  este " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = " Timpul dintre cele două ore: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", " Bară care arată " + durText + "  dintr-o zi întreagă");
renderTable(ctx.breakBody, [
[" Timpul dintre cele două ore (rezultatul tău)", durText],
[fmtClock(r.start) + "  plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + "  minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: " Totalul notei", min: 0 }, { id: "tip", label: " Procentul bacșișului", min: 0, max: 100 }, { id: "people", label: " Numărul de persoane", min: 1, allowZero: false, max: 100 }],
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
sentenceText: " Fiecare dintre " + fmtNum(r.people, 0) + "  persoane plătesc " + fmtNum(r.value, 2) + " : nota de " + fmtNum(r.bill, 2) +
"  plus un bacșiș de " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "  %) este " + fmtNum(r.total, 2) + "  în total, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = " Fiecare persoană plătește: " + fmtNum(r.value, 2);
ctx.legendB.textContent = " Bacșișul: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată bacșișul " + fmtNum(r.tipAmt, 2) + "  din total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
[" Bacșiș (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
[" Totalul de plată", fmtNum(r.total, 2)],
[" Numărul de persoane", fmtNum(r.people, 0)],
[" Fiecare persoană plătește (rezultatul tău)", fmtNum(r.value, 2)],
[" Bacșișul pe persoană", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: " Rata TVA", min: 0, max: 100 }],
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
? " Prețul fără TVA este " + fmtNum(r.net, 2) + " : TVA-ul din " + fmtNum(r.gross, 2) + "  la " + fmtNum(r.rate, 2) + "  % este " + fmtNum(r.vat, 2) + "."
: " Prețul cu TVA este " + fmtNum(r.gross, 2) + " : TVA de " + fmtNum(r.vat, 2) + "  la " + fmtNum(r.rate, 2) + "  % pe " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = " TVA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = " Prețul net: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată TVA " + fmtNum(r.vat, 2) + "  din prețul brut " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
[" Prețul net (fără TVA)", fmtNum(r.net, 2)],
[" TVA la " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
[" Prețul brut (cu TVA)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + "  este " + fmtPct(r.value) + "  de " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = " Partea: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = " Restul întregului: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată " + fmtNum(r.a, 2) + "  ca " + fmtPct(r.value) + "  de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
[" Număr întreg", fmtNum(r.b, 2)],
[" Partea (rezultatul tău)", fmtPct(r.value)],
[" Restul întregului (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
