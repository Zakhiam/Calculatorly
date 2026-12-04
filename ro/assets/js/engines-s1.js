ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Una dintre date nu este o dată calendaristică reală. Alege ambele date din casetele de calendar." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Data nașterii trebuie să fie în 1900 sau mai târziu. Te rugăm să alegi o dată mai târzie." };
if (asof < dob) return { state: "invalid", message: "Data nașterii este după data la care măsori. Alege o dată a nașterii la acea dată sau înainte." };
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
return r.years + (r.years === 1 ? " an, " : ((r.years >= 20 && (r.years % 100 === 0 || r.years % 100 >= 20)) ? " de ani, " : " ani, ")) + r.months + (r.months === 1 ? " lună, " : ((r.months >= 20 && (r.months % 100 === 0 || r.months % 100 >= 20)) ? " de luni, " : " luni, ")) + r.days + (r.days === 1 ? " zi" : ((r.days >= 20 && (r.days % 100 === 0 || r.days % 100 >= 20)) ? " de zile" : " zile"));
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " an, " : ((r.years >= 20 && (r.years % 100 === 0 || r.years % 100 >= 20)) ? " de ani, " : " ani, ")) + r.months + (r.months === 1 ? " lună, " : ((r.months >= 20 && (r.months % 100 === 0 || r.months % 100 >= 20)) ? " de luni, " : " luni, ")) + r.days + (r.days === 1 ? " zi" : ((r.days >= 20 && (r.days % 100 === 0 || r.days % 100 >= 20)) ? " de zile" : " zile"));
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Vârsta ta este " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " zile în total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Vârsta: " + text;
ctx.legendB.textContent = "Totalul zilelor trăite: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Bară care arată vârsta în ani " + r.years + " pe o scară până la 100");
renderTable(ctx.breakBody, [
["Vârsta (rezultatul tău)", text],
["Lunile totale", fmtNum(r.totalMonths, 0)],
["Săptămânile totale", fmtNum(r.totalWeeks, 0)],
["Zilele totale", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prețul mașinii", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Rata dobânzii", min: 0, max: 100 }, { id: "years", label: "Durata în ani", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Avansul nu poate fi mai mare decât prețul mașinii. Te rugăm să micșorezi avansul sau să ridici prețul." };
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
sentenceText: "Rata ta lunară este " + fmtNum(r.value, 2) + " pentru împrumutul de " + fmtNum(r.borrowed, 2) +
" (o mașină la prețul de " + fmtNum(r.price, 2) + " minus un avans de " + fmtNum(r.deposit, 2) + ") peste " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + " la " + fmtNum(r.rate, 2) + "% pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Dobânda totală: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Suma împrumutată: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda totală " + fmtNum(r.interest, 2) + " din totalul plătit " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Prețul mașinii", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Suma împrumutată", fmtNum(r.borrowed, 2)],
["Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
["Dobânda totală", fmtNum(r.interest, 2)],
["Totalul plătit pe " + fmtNum(r.years, 0) + " ani", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Înălțimea în centimetri trebuie să fie între 50 și 250. Te rugăm să introduci o înălțime în acel interval." };
if (w < 10 || w > 400) return { state: "invalid", message: "Greutatea în kilograme trebuie să fie între 10 și 400. Te rugăm să introduci o greutate în acel interval." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Înălțimea în inci trebuie să fie între 20 și 100. Te rugăm să introduci o înălțime în acel interval." };
if (w < 22 || w > 880) return { state: "invalid", message: "Greutatea în livre trebuie să fie între 22 și 880. Te rugăm să introduci o greutate în acel interval." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "o greutate sănătoasă" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "IMC-ul tău este " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "IMC-ul tău: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Greutatea sănătoasă pentru înălțimea ta: " + fmtNum(r.low, 1) + " la " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Bară care arată IMC-ul tău " + fmtNum(r.value, 1) + " pe o scară până la 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " în")],
["IMC (rezultatul tău)", fmtNum(r.value, 1)],
["Category", r.cat],
["Intervalul de greutate sănătoasă pentru înălțimea ta", fmtNum(r.low, 1) + " la " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Greutatea în kilograme", min: 30, max: 300 }, { id: "height", label: "Înălțimea în centimetri", min: 100, max: 250 }, { id: "age", label: "Vârsta în ani", min: 10, max: 100 }],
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
sentenceText: "Rata ta metabolică bazală (BMR) este de aproximativ " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " calorii pe zi";
ctx.legendB.textContent = "Nevoia zilnică cu activitate ușoară: " + fmtNum(Math.round(r.value * 1.375), 0) + " calorii";
ctx.bar.setAttribute("aria-label", "Bară care arată BMR " + fmtNum(r.value, 0) + " pe o scară până la 3,000");
renderTable(ctx.breakBody, [
["BMR în repaus (rezultatul tău)", fmtNum(r.value, 0) + " calorii pe zi"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calorii pe zi"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calorii pe zi"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calorii pe zi"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Greutatea în kilograme", min: 30, max: 300 }, { id: "height", label: "Înălțimea în centimetri", min: 100, max: 250 }, { id: "age", label: "Vârsta în ani", min: 10, max: 100 }],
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
sentenceText: "Nevoia ta zilnică de calorii (TDEE) este de aproximativ " + fmtNum(r.value, 0) + " calorii pe zi. Aceasta este arderea ta în repaus de " +
fmtNum(r.bmr, 0) + " calorii ori un factor de activitate de " + r.act + ". Este doar un ghid, nu un plan de dietă."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Caloriile zilnice (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Arderea în repaus (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Bară care arată caloriile zilnice " + fmtNum(r.value, 0) + " pe o scară până la 4,000");
renderTable(ctx.breakBody, [
["Arderea în repaus (BMR)", fmtNum(r.bmr, 0) + " calorii pe zi"],
["Factorul de activitate", String(r.act)],
["Caloriile zilnice, TDEE (rezultatul tău)", fmtNum(r.value, 0) + " calorii pe zi"],
["Pentru a slăbi aproximativ jumătate de kilogram pe săptămână", fmtNum(r.value - 500, 0) + " calorii pe zi"],
["Pentru a lua în greutate încet", fmtNum(r.value + 500, 0) + " calorii pe zi"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0 }, { id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " crește la " + fmtNum(r.value, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") +
" la " + fmtNum(r.rate, 2) + "% pe an, capitalizată " + (r.n === 1 ? "o dată pe an" : r.n + " ori pe an") + ", în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Dobânda câștigată: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Suma de pornire: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda câștigată " + fmtNum(r.interest, 2) + " din valoarea viitoare " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Suma de pornire", fmtNum(r.principal, 2)],
["Dobânda câștigată", fmtNum(r.interest, 2)],
["Valoarea viitoare (rezultatul tău)", fmtNum(r.value, 2)],
["Rata anuală efectivă", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Una dintre date nu este o dată calendaristică reală. Alege ambele date din casetele de calendar." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Ambele date trebuie să fie între 1900 și 2100. Te rugăm să alegi date în acel interval." };
}
var g = readNums(v, [{ id: "days", label: "Numărul de zile", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " zi" : ((r.value >= 20 && (r.value % 100 === 0 || r.value % 100 >= 20)) ? " de zile" : " zile")); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " zi" : ((r.value >= 20 && (r.value % 100 === 0 || r.value % 100 >= 20)) ? " de zile" : " zile"));
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " zile înainte de " : fmtNum(r.days, 0) + " zile după ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Sunt " + betweenText + " între " + fmtDateLong(r.start) + " și " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " este " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Zile între date: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Bară care arată " + betweenText + " pe o scară până la un an");
renderTable(ctx.breakBody, [
["Zile între cele două date (rezultatul tău)", betweenText],
[fmtNum(r.days, 0) + " zile după " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " zile înainte de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Prețul de vânzare este " + fmtNum(r.value, 2) + " după ce economisești " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% reducere din prețul lui " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Prețul de vânzare: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Economisești: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată prețul de vânzare " + fmtNum(r.value, 2) + " din prețul întreg " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Prețul întreg", fmtNum(r.price, 2)],
["Reducere (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Economisești", fmtNum(r.saved, 2)],
["Prețul de vânzare (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Primul număr de sus", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Primul număr de jos", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Al doilea număr de sus", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Al doilea număr de jos", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "O fracție nu poate avea zero jos. Schimbă orice număr de jos zero cu alt număr." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Fracțiile au nevoie de numere întregi sus și jos. Tastează numere întregi, de exemplu 1 peste 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Nu poți împărți la o fracție care valorează zero. Schimbă a doua fracție cu una care nu este zero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (aproximativ " + fmtNum(r.value, 2) + " ca zecimală)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Răspuns: " + frac;
ctx.legendB.textContent = "Ca zecimală: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată răspunsul " + frac + " ca parte din 1");
renderTable(ctx.breakBody, [
["Prima fracție", r.n1 + "/" + r.d1],
["A doua fracție", r.n2 + "/" + r.d2],
["Răspunsul ca fracție (rezultatul tău)", frac],
["Răspunsul ca zecimală", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Impozitul tău pe venit este " + fmtMoney("AUD", r.value) + " pe an pe un salariu de " + fmtMoney("AUD", r.salary) +
", calculat fără nicio deducere sau compensare revendicată. Taxa Medicare nu este inclusă."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impozitul pe venit: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Pragul fără impozit: A$18,200";
ctx.bar.setAttribute("aria-label", "Bară care arată impozitul pe venit " + fmtMoney("AUD", r.value) + " din salariu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("AUD", r.salary)],
["Pragul fără impozit", "A$18,200"],
["Impozitul pe venit (rezultatul tău)", fmtMoney("AUD", r.value)],
["Impozitul pe venit pe lună", fmtMoney("AUD", r.monthly)],
["Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Impozitul tău federal pe venit este " + fmtMoney("CAD", r.value) + " pe an pe un salariu de " + fmtMoney("CAD", r.salary) +
", după creditul pentru suma personală de bază de " + fmtMoney("CAD", r.credit) + ". Impozitul provincial nu este inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impozitul federal pe venit: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Suma personală de bază: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Bară care arată impozitul federal pe venit " + fmtMoney("CAD", r.value) + " din salariu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("CAD", r.salary)],
["Impozitul pe tranșe, înainte de credite", fmtMoney("CAD", r.gross)],
["Suma personală de bază", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Impozitul federal pe venit (rezultatul tău)", fmtMoney("CAD", r.value)],
["Impozitul federal pe lună", fmtMoney("CAD", r.monthly)],
["Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }, { id: "code", label: "Numărul codului fiscal", min: 0, max: 9999 }],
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
sentenceText: "Impozitul tău pe venit este " + fmtMoney("GBP", r.value) + " pe an pe un salariu de " + fmtMoney("GBP", r.salary) +
", după o deducere personală de " + fmtMoney("GBP", r.pa) + " pe codul fiscal " + fmtNum(r.code, 0) + "L. Asigurările Naționale nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impozitul pe venit: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Venitul impozabil: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Bară care arată impozitul pe venit " + fmtMoney("GBP", r.value) + " din salariu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("GBP", r.salary)],
["Deducerea personală", "\u2212" + fmtMoney("GBP", r.pa)],
["Venitul impozabil", fmtMoney("GBP", r.taxable)],
["Impozitul pe venit (rezultatul tău)", fmtMoney("GBP", r.value)],
["Impozitul pe venit pe lună", fmtMoney("GBP", r.monthly)],
["Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Impozitul tău federal pe venit este " + fmtMoney("USD", r.value) + " pe an pe un salariu de " + fmtMoney("USD", r.salary) +
", după " + fmtMoney("USD", r.ded) + " deducerea standard. Impozitul de stat și FICA nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impozitul federal pe venit: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Venitul impozabil: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Bară care arată impozitul federal pe venit " + fmtMoney("USD", r.value) + " din salariu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("USD", r.salary)],
["Deducerea standard", "\u2212" + fmtMoney("USD", r.ded)],
["Venitul impozabil", fmtMoney("USD", r.taxable)],
["Impozitul federal pe venit (rezultatul tău)", fmtMoney("USD", r.value)],
["Impozitul federal pe lună", fmtMoney("USD", r.monthly)],
["Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Rata nominală anuală", min: 0, max: 100 }],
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
sentenceText: "Randamentul anual (APY) este " + fmtPct(r.value) + " pentru o rată nominală de " + fmtNum(r.rate, 2) +
"% pe an capitalizată " + (r.n === 1 ? "o dată pe an" : r.n + " ori pe an") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Rata nominală: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Bară care arată randamentul anual " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Rata nominală anuală", fmtPct(r.rate)],
["Capitalizări pe an", String(r.n)],
["Randamentul anual, APY (rezultatul tău)", fmtPct(r.value)],
["Cât crește 100 într-un an", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Suma împrumutului", min: 0 }, { id: "rate", label: "Rata dobânzii", min: 0, max: 100 }, { id: "years", label: "Durata în ani", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Rata ta lunară este " + fmtNum(r.value, 2) + " pentru un împrumut de " + fmtNum(r.loan, 2) +
" peste " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + " la " + fmtNum(r.rate, 2) + "% pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Dobânda totală: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Suma împrumutată: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda totală " + fmtNum(r.interest, 2) + " din totalul plătit " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Suma împrumutată", fmtNum(r.loan, 2)],
["Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
["Dobânda totală", fmtNum(r.interest, 2)],
["Totalul plătit pe " + fmtNum(r.years, 0) + " ani", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Suma împrumutului", min: 0 }, { id: "rate", label: "Rata dobânzii", min: 0, max: 100 }, { id: "years", label: "Durata în ani", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Rata ta lunară este " + fmtMoney(cur, r.value) + " pentru un împrumut de " + fmtMoney(cur, r.loan) +
" peste " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + " la " + fmtNum(r.rate, 2) + "% pe an."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Dobânda totală: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda totală " + fmtMoney(cur, r.interest) + " din totalul plătit " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Suma împrumutului", fmtMoney(cur, r.loan)],
["Rata lunară (rezultatul tău)", fmtMoney(cur, r.value)],
["Dobânda totală", fmtMoney(cur, r.interest)],
["Totalul plătit pe " + fmtNum(r.years, 0) + " ani", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " creștere" : (r.value < 0 ? " scădere" : " fără schimbare");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "o creștere" : (r.value < 0 ? "o scădere" : "fără schimbare");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "De la " + fmtNum(r.a, 2) + " la " + fmtNum(r.b, 2) + " este " + word + " de " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Noua valoare: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Măsurat față de cea mai mare dintre cele două valori";
ctx.bar.setAttribute("aria-label", "Bară care arată noua valoare " + fmtNum(r.b, 2) + " față de vechea valoare " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Vechea valoare", fmtNum(r.a, 2)],
["Noua valoare", fmtNum(r.b, 2)],
["Diferența (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Restul (rezultatul tău)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% din " + fmtNum(r.b, 2) + " este " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Rezultatul tău: " + fmtNum(part, 2);
ctx.legendB.textContent = "Restul: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată " + fmtNum(part, 2) + " din " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% din " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% din " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% din " + fmtNum(r.b, 2) + " (rezultatul tău)", fmtNum(part, 2)],
["Ce rămâne (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Număr întreg", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Economiile actuale", min: 0 }, { id: "monthly", label: "Economia lunară", min: 0 }, { id: "rate", label: "Rata anuală de creștere pe care o aștepți", min: 0, max: 100 }, { id: "years", label: "Ani până la pensie", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Economiile tale ar putea valora " + fmtNum(r.value, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") +
" dacă cresc cu " + fmtNum(r.rate, 2) + "% pe an, iar tu economisești " + fmtNum(r.monthly, 2) +
" pe lună, în propria ta monedă. Rata de creștere este propria ta presupunere, nu o promisiune."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Creșterea: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Ce plătești: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată creșterea " + fmtNum(r.growth, 2) + " din fondul proiectat " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Economiile actuale", fmtNum(r.current, 2)],
["Economia lunară", fmtNum(r.monthly, 2)],
["Totalul pe care îl plătești", fmtNum(r.paid, 2)],
["Creșterea la " + fmtNum(r.rate, 2) + "% pe an", fmtNum(r.growth, 2)],
["Fondul proiectat (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }, { id: "hours", label: "Ore pe săptămână", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Săptămâni lucrate pe an", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Tariful tău orar este " + fmtNum(r.value, 2) + " pentru un salariu anual de " + fmtNum(r.salary, 2) +
" la " + fmtNum(r.hours, 0) + " ore pe săptămână pentru " + fmtNum(r.weeks, 0) + " săptămâni pe an, în propria ta monedă."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tariful orar: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ore pe an: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Bară care arată tariful orar " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Salariul anual", fmtNum(r.salary, 2)],
["Ore pe săptămână", fmtNum(r.hours, 0)],
["Săptămâni pe an", fmtNum(r.weeks, 0)],
["Ore pe an", fmtNum(r.hoursYear, 0)],
["Tariful orar (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prețul înainte de impozit", min: 0 }, { id: "rate", label: "Rata taxei pe vânzări", min: 0, max: 100 }],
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
sentenceText: "Totalul de plată este " + fmtNum(r.value, 2) + ": prețul lui " + fmtNum(r.price, 2) + " plus taxa pe vânzări de " +
fmtNum(r.tax, 2) + " la " + fmtNum(r.rate, 2) + "%, în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Taxa pe vânzări: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Prețul înainte de impozit: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată taxa pe vânzări " + fmtNum(r.tax, 2) + " din total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Prețul înainte de impozit", fmtNum(r.price, 2)],
["Rata taxei pe vânzări", fmtNum(r.rate, 2) + "%"],
["Taxa pe vânzări", fmtNum(r.tax, 2)],
["Totalul de plată (rezultatul tău)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Suma țintă", min: 0, allowZero: false }, { id: "years", label: "Ani de economisit", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }],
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
sentenceText: "Economisește " + fmtNum(r.value, 2) + " pe lună pentru " + fmtNum(r.months, 0) + " luni pentru a ajunge la " +
fmtNum(r.target, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + " la " + fmtNum(r.rate, 2) + "% pe an, în propria ta monedă."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Plătești: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Dobânda adaugă: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată ce plătești " + fmtNum(r.paid, 2) + " din țintă " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Suma țintă", fmtNum(r.target, 2)],
["Economia lunară (rezultatul tău)", fmtNum(r.value, 2)],
["Luni de economisire", fmtNum(r.months, 0)],
["Totalul pe care îl plătești", fmtNum(r.paid, 2)],
["Dobânda câștigată pe drum", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Acea sumă este prea lungă. Păstreaz-o sub 200 de caractere." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Acea sumă nu poate fi calculată: " + (e && e.message ? e.message : "verifică parantezele și simbolurile.") + " Unghiurile sunt în grade, iar % înseamnă procent (50% este 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Acea sumă este prea mare pentru a fi arătată ca număr. Încearcă numere mai mici." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Unghiurile sunt în grade, iar răspunsul se rotunjește în sus la jumătate la 10 zecimale."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Răspuns: " + fmtSci(r.value);
ctx.legendB.textContent = "Suma: " + r.expr;
ctx.bar.setAttribute("aria-label", "Bară care arată răspunsul " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Răspuns (rezultatul tău)", fmtSci(r.value)],
["Răspunsul la 2 zecimale", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0 }, { id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Totalul este " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" de dobândă simplă la " + fmtNum(r.rate, 2) + "% pe an pentru " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + ", în propria ta monedă."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Dobânda câștigată: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Suma de pornire: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată dobânda " + fmtNum(r.interest, 2) + " din total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Suma de pornire", fmtNum(r.principal, 2)],
["Dobânda simplă", fmtNum(r.interest, 2)],
["Suma totală (rezultatul tău)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Abaterea standard are nevoie de cel puțin două numere. Tastează două sau mai multe numere, separate prin virgule." };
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
sentenceText: "Abaterea standard a " + r.nums.length + " numere este " + fmtNum(r.value, 4) +
" (abaterea standard a populației, calculată din media lui " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Abaterea standard: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Media: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Bară care arată abaterea standard " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Câte numere", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Abaterea standard (rezultatul tău)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Venitul tău net este " + fmtMoney("AUD", r.value) + " pe an (" + fmtMoney("AUD", r.monthly) +
" pe lună) dintr-un salariu de " + fmtMoney("AUD", r.salary) + " după impozitul pe venit și taxa Medicare. Angajatorul tău plătește și " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Venitul net: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Impozitul și taxa scăzute: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bară care arată venitul net " + fmtMoney("AUD", r.value) + " din salariu " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("AUD", r.salary)],
["Impozitul pe venit", "\u2212" + fmtMoney("AUD", r.tax)],
["Taxa Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Venitul net pe an (rezultatul tău)", fmtMoney("AUD", r.value)],
["Venitul net pe lună", fmtMoney("AUD", r.monthly)],
["Super plătit de angajatorul tău (12%, peste)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Venitul tău net este " + fmtMoney("CAD", r.value) + " pe an (" + fmtMoney("CAD", r.monthly) +
" pe lună) dintr-un salariu de " + fmtMoney("CAD", r.salary) + " după impozitul federal pe venit, CPP și EI. Impozitul provincial nu este inclus, iar Quebec nu este acoperit."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Venitul net: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Impozitul federal, CPP și EI scăzute: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bară care arată venitul net " + fmtMoney("CAD", r.value) + " din salariu " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("CAD", r.salary)],
["Impozitul federal pe venit", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (a doua contribuție suplimentară)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Asigurarea de șomaj (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Venitul net pe an (rezultatul tău)", fmtMoney("CAD", r.value)],
["Venitul net pe lună", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }, { id: "code", label: "Numărul codului fiscal", min: 0, max: 9999 }],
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
sentenceText: "Venitul tău net este " + fmtMoney("GBP", r.value) + " pe an (" + fmtMoney("GBP", r.monthly) +
" pe lună) dintr-un salariu de " + fmtMoney("GBP", r.salary) + " după impozitul pe venit și Asigurările Naționale, pe codul fiscal " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Venitul net: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Impozitul și Asigurările Naționale scăzute: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bară care arată venitul net " + fmtMoney("GBP", r.value) + " din salariu " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("GBP", r.salary)],
["Impozitul pe venit", "\u2212" + fmtMoney("GBP", r.tax)],
["Asigurările Naționale (Clasa 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Venitul net pe an (rezultatul tău)", fmtMoney("GBP", r.value)],
["Venitul net pe lună", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salariul anual", min: 0 }],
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
sentenceText: "Venitul tău net este " + fmtMoney("USD", r.value) + " pe an (" + fmtMoney("USD", r.monthly) +
" pe lună) dintr-un salariu de " + fmtMoney("USD", r.salary) + " după impozitul federal pe venit și FICA. Impozitul de stat nu este inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Venitul net: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Impozitul și FICA scăzute: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bară care arată venitul net " + fmtMoney("USD", r.value) + " din salariu " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salariul brut", fmtMoney("USD", r.salary)],
["Impozitul federal pe venit", "\u2212" + fmtMoney("USD", r.fed)],
["Asigurările Sociale (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus 0.9% în plus dacă se aplică)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Venitul net pe an (rezultatul tău)", fmtMoney("USD", r.value)],
["Venitul net pe lună", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Una dintre ore nu este validă. Orele merg de la 0 la 23, iar minutele de la 0 la 59." };
var g = readNums(v, [{ id: "hours", label: "Ore de adăugat sau de scăzut", min: 0, max: 23 }, { id: "minutes", label: "Minute de adăugat sau de scăzut", min: 0, max: 59 }],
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
sentenceText: "Timpul dintre " + fmtClock(r.start) + " și " + fmtClock(r.end) + " este " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " este " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Timpul dintre cele două ore: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Bară care arată " + durText + " dintr-o zi întreagă");
renderTable(ctx.breakBody, [
["Timpul dintre cele două ore (rezultatul tău)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Totalul notei", min: 0 }, { id: "tip", label: "Procentul bacșișului", min: 0, max: 100 }, { id: "people", label: "Numărul de persoane", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Fiecare dintre " + fmtNum(r.people, 0) + " persoane plătesc " + fmtNum(r.value, 2) + ": nota de " + fmtNum(r.bill, 2) +
" plus un bacșiș de " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) este " + fmtNum(r.total, 2) + " în total, în propria ta monedă."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Fiecare persoană plătește: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Bacșișul: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată bacșișul " + fmtNum(r.tipAmt, 2) + " din total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Bacșiș (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Totalul de plată", fmtNum(r.total, 2)],
["Numărul de persoane", fmtNum(r.people, 0)],
["Fiecare persoană plătește (rezultatul tău)", fmtNum(r.value, 2)],
["Bacșișul pe persoană", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Rata TVA", min: 0, max: 100 }],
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
? "Prețul fără TVA este " + fmtNum(r.net, 2) + ": TVA-ul din " + fmtNum(r.gross, 2) + " la " + fmtNum(r.rate, 2) + "% este " + fmtNum(r.vat, 2) + "."
: "Prețul cu TVA este " + fmtNum(r.gross, 2) + ": TVA de " + fmtNum(r.vat, 2) + " la " + fmtNum(r.rate, 2) + "% pe " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "TVA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Prețul net: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată TVA " + fmtNum(r.vat, 2) + " din prețul brut " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Prețul net (fără TVA)", fmtNum(r.net, 2)],
["TVA la " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Prețul brut (cu TVA)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " este " + fmtPct(r.value) + " de " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Partea: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Restul întregului: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Bară care arată " + fmtNum(r.a, 2) + " ca " + fmtPct(r.value) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Număr întreg", fmtNum(r.b, 2)],
["Partea (rezultatul tău)", fmtPct(r.value)],
["Restul întregului (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};


ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Numărul de acțiuni", min: 0, allowZero: false }, { id: "price", label: "Prețul acțiunii", min: 0, allowZero: false }, { id: "div", label: "Dividendul anual pe acțiune", min: 0 }, { id: "divgrowth", label: "Creșterea dividendului pe an", min: -90, max: 100 }, { id: "pricegrowth", label: "Creșterea prețului acțiunii pe an", min: -90, max: 100 }, { id: "years", label: "Ani", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Cota de impozit pe dividende", min: 0, max: 100 }],
          "Tastează acțiunile, prețul, dividendul și anii, iar proiecția apare aici \u2014 fără niciun buton de apăsat.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CAnii\u201D trebuie să fie un număr întreg de ani, pentru că dividendele aici sunt plătite o dată pe an. Te rugăm să introduci un număr întreg." };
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
          sentenceText: fmtNum(r.startShares, 2) + " acțiuni cumpărate cu " + fmtNum(r.startValue, 2) + " ar putea valora " + fmtNum(r.value, 2) +
            " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + ", plătind " + fmtNum(r.totalDiv, 2) +
            " în dividende după impozit pe parcurs, în propria monedă. Dividendele și prețurile sunt propriile tale ipoteze, nu o promisiune."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Creșterea în valoare: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Valoarea inițială: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată creșterea în valoare " + fmtNum(growth, 2) + " din valoarea finală " + fmtNum(r.value, 2));
        var rows = [
          ["Valoarea inițială (" + fmtNum(r.startShares, 2) + " acțiuni la " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Dividende totale primite (după impozit)", fmtNum(r.totalDiv, 2)],
          ["Acțiuni la final", fmtNum(r.endShares, 2)],
          ["Prețul acțiunii la final", fmtNum(r.endPrice, 2)],
          ["Valoarea finală a portofoliului (rezultatul tău)", fmtNum(r.value, 2)],
          ["Venitul din dividende în ultimul an (înainte de impozit)", fmtNum(r.finalYearDiv, 2)],
          ["Randamentul raportat la cost (dividendul din ultimul an \u00F7 valoarea inițială)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dividendul din anul " + row.year + " (după impozit)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividendul anual pe acțiune", min: 0 }, { id: "price", label: "Prețul acțiunii", min: 0, allowZero: false }],
          "Tastează dividendul anual pe acțiune și prețul acțiunii, iar randamentul apare aici \u2014 fără niciun buton de apăsat.");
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
          sentenceText: "Un dividend de " + fmtNum(r.div, 2) + " pe an pentru o acțiune cu prețul de " + fmtNum(r.price, 2) +
            " este un randament al dividendului de " + fmtPct(r.value) + ". O sută de acțiuni ar plăti " + fmtNum(r.yearly100, 2) +
            " pe an, aproximativ " + fmtNum(r.monthly100, 2) + " pe lună, în propria monedă."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Randamentul dividendului: " + fmtPct(r.value);
        ctx.legendB.textContent = "Prețul acțiunii: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată un randament al dividendului de " + fmtPct(r.value) + " pe o scară până la 10%");
        var rows = [
          ["Dividendul anual pe acțiune", fmtNum(r.div, 2)],
          ["Prețul acțiunii", fmtNum(r.price, 2)],
          ["Randamentul dividendului (rezultatul tău)", fmtPct(r.value)],
          ["Dividendul anual de la 100 de acțiuni", fmtNum(r.yearly100, 2)],
          ["Venitul lunar mediu de la 100 de acțiuni", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividendul pe acțiune necesar pentru un randament de " + target + "% la acest preț", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Suma dividendului", min: 0, allowZero: false }],
          "Tastează suma dividendului și alege țara și cotele, iar impozitul apare aici \u2014 fără niciun buton de apăsat.");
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
            sentenceText: "Impozitul federal din SUA pentru un dividend " + (r.qualified ? "calificat" : "necalificat") +
              "de " + fmtNum(r.amount, 2) + " la " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", plus impozitul de 3.8% pe venitul net din investiții," : "") +
              " este " + fmtNum(r.tax, 2) + ", lăsând " + fmtNum(r.after, 2) + " după impozit, în dolari americani. Impozitul de stat nu este inclus."
          });
          rows = [
            ["Suma dividendului", fmtNum(r.amount, 2)],
            ["Tipul dividendului", r.qualified ? "Calificat" : "Necalificat"],
            ["Cota federală pe care ai ales-o", fmtPct(r.rate)],
            ["Impozitul federal la acea cotă", fmtNum(r.amount * r.rate / 100, 2)],
            ["Impozitul pe venitul net din investiții (3.8%)", fmtNum(r.niit, 2)],
            ["Impozitul federal total (rezultatul tău)", fmtNum(r.tax, 2)],
            ["Dividendul rămas după impozit", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Impozitul federal canadian pentru un dividend " + (r.eligible ? "eligibil" : "neeligibil") +
              "de " + fmtNum(r.amount, 2) + " la o cotă marginală federală de " + fmtNum(r.crate, 2) + "% este " + fmtNum(r.tax, 2) +
              " după creditul federal pentru impozitul pe dividende, lăsând " + fmtNum(r.after, 2) + " după impozitul federal, în dolari canadieni. Impozitul provincial și creditul provincial nu sunt incluse."
          });
          rows = [
            ["Suma dividendului", fmtNum(r.amount, 2)],
            ["Tipul dividendului", r.eligible ? "Eligibil" : "Neeligibil"],
            ["Suma majorată (impozabilă)", fmtNum(r.taxable, 2)],
            ["Impozitul federal înainte de credit", fmtNum(r.fed, 2)],
            ["Creditul federal pentru impozitul pe dividende", "\u2212" + fmtNum(r.credit, 2)],
            ["Impozitul federal net (rezultatul tău)", fmtNum(r.tax, 2)],
            ["Dividendul rămas după impozitul federal", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Impozit: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Păstrezi: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată impozitul de " + fmtNum(r.tax, 2) + " din dividendul de " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Prețul bărcii", min: 0, allowZero: false },
          { id: "down", label: "Avans", min: 0 },
          { id: "years", label: "Durata creditului (ani)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Rata dobânzii (DAE)", min: 0, max: 40 }
        ], "Tastează prețul bărcii, avansul, durata și rata, iar rata lunară apare aici \u2014 fără niciun buton de apăsat.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201EDurata creditului (ani)\u201D trebuie să fie un număr întreg de ani, ca 5 sau 10. Te rugăm să introduci un număr întreg." };
        if (down >= price) return { state: "invalid", message: "Avansul trebuie să fie mai mic decât prețul bărcii, altfel nu mai rămâne nimic de împrumutat. Te rugăm să introduci un avans mai mic." };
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
          sentenceText: "Împrumutând " + fmtNum(r.loan, 2) + " pe " + r.years + pluralWord(r.years, " an", " ani") + " la " + fmtNum(r.apr, 2) + "% costă " + fmtNum(r.value, 2) + " pe lună. Numai dobânda ajunge la " + fmtNum(r.totalInterest, 2) + ", așa că barca costă " + fmtNum(r.totalCost, 2) + " în total, inclusiv avansul tău."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Dobândă: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Credit rambursat: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată că dobânda este " + fmtNum(ipct, 1) + " la sută din tot ce plătești creditorului");
        var rows = [
          ["Prețul bărcii", fmtNum(r.price, 2)],
          ["Avans", fmtNum(r.down, 2)],
          ["Suma împrumutată", fmtNum(r.loan, 2)],
          ["Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
          ["Dobânda totală pe durata creditului", fmtNum(r.totalInterest, 2)],
          ["Totalul tuturor plăților", fmtNum(r.totalPayments, 2)],
          ["Costul total, inclusiv avansul", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Sold rămas după anul " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Suma cumpărată", min: 0, allowZero: false },
          { id: "rate", label: "Rata dobânzii", min: 0, max: 20 },
          { id: "years", label: "Ani de păstrare", min: 0, allowZero: false, max: 30 }
        ], "Alege o serie, tastează suma, rata și cât timp este păstrată obligațiunea, iar valoarea apare aici \u2014 fără niciun buton de apăsat.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201EAni de păstrare\u201D trebuie să fie în jumătăți de an întregi (0.5, 1, 1.5, 2 \u2026), pentru că dobânda obligațiunilor de economii se adaugă la fiecare șase luni. Te rugăm să ajustezi valoarea." };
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
        var name = r.series === "ee" ? "Seria EE" : "Seria I";
        var sentence = "O obligațiune " + name + " de " + fmtNum(r.amount, 2) + " cu dobândă de " + fmtNum(r.rate, 2) + "% ar valora " + fmtNum(r.value, 2) + " după " + fmtSci(r.years) + pluralWord(r.years, " an", " ani") + " \u2014 din care " + fmtNum(r.interest, 2) + " este dobândă.";
        if (r.guaranteed) sentence += " Cifra folosește garanția Trezoreriei că o obligațiune Seria EE valorează cel puțin dublul prețului de cumpărare la 20 de ani, pentru că rata singură nu ajunge acolo.";
        if (r.penalty > 0) sentence += " Răscumpărarea înainte de 5 ani ar pierde dobânda ultimelor 3 luni, rezultând " + fmtNum(r.redeem, 2) + " în schimb.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Dobândă câștigată: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Ai investit: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată că dobânda este " + fmtNum(ipct, 1) + " la sută din valoarea obligațiunii");
        var rows = [
          ["Seria obligațiunii", name],
          ["Suma cumpărată", fmtNum(r.amount, 2)],
          ["Rata dobânzii folosită", fmtNum(r.rate, 2) + "%"],
          ["Ani de păstrare", fmtSci(r.years)],
          ["Dobândă câștigată", fmtNum(r.interest, 2)],
          ["Valoarea actuală (rezultatul tău)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Garanția de dublare la 20 de ani aplicată", "Da \u2014 valoare ridicată la " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Valoarea dacă este răscumpărată azi (dobânda pe 3 luni pierdută)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Prețul locuinței", min: 0, allowZero: false },
          { id: "down", label: "Avans", min: 0 },
          { id: "income", label: "Venitul din activități independente (media pe 2 ani)", min: 0, allowZero: false },
          { id: "debts", label: "Datorii lunare", min: 0 },
          { id: "rate", label: "Rata dobânzii", min: 0, max: 30 },
          { id: "years", label: "Durata creditului (ani)", min: 0, allowZero: false, max: 40 }
        ], "Tastează prețul locuinței, avansul, venitul tău mediu din activități independente, datoriile, rata și durata, iar rata lunară și rapoartele apar aici \u2014 fără niciun buton de apăsat.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201EDurata creditului (ani)\u201D trebuie să fie un număr întreg de ani, ca 15 sau 30. Te rugăm să introduci un număr întreg." };
        if (down >= price) return { state: "invalid", message: "Avansul trebuie să fie mai mic decât prețul locuinței, altfel nu mai rămâne nimic de împrumutat. Te rugăm să introduci un avans mai mic." };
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
          ? "Această rată se încadrează în orientarea 28/43 folosită de obicei de creditori."
          : "Această rată este peste orientarea 28/43 folosită de obicei de creditori \u2014 cu aceste cifre, cea mai mare rată din orientare este " + fmtNum(r.maxPmt, 2) + ", care susține o locuință de aproximativ " + fmtNum(r.maxPrice, 2) + " cu avansul tău.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Rata pentru " + fmtNum(r.loan, 2) + " la " + fmtNum(r.rate, 2) + "% pe " + r.years + " ani este " + fmtNum(r.value, 2) + " pe lună. Față de un venit lunar mediu de " + fmtNum(r.mi, 2) + ", aceasta înseamnă un raport inițial de " + fmtNum(r.front, 2) + "% și un raport final de " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Raport final: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Limita orientării obișnuite: 43%";
        ctx.bar.setAttribute("aria-label", "Bară care arată raportul final de " + fmtNum(r.back, 2) + " la sută față de limita de orientare de 43 la sută");
        renderTable(ctx.breakBody, [
          ["Prețul locuinței", fmtNum(r.price, 2)],
          ["Avans", fmtNum(r.down, 2)],
          ["Suma împrumutată", fmtNum(r.loan, 2)],
          ["Rata lunară (rezultatul tău)", fmtNum(r.value, 2)],
          ["Venitul lunar mediu (media pe 2 ani \u00F7 12)", fmtNum(r.mi, 2)],
          ["Raport inițial (numai rata)", fmtNum(r.front, 2) + "%"],
          ["Raport final (rata + datorii)", fmtNum(r.back, 2) + "%"],
          ["Cea mai mare rată din orientarea 28/43", fmtNum(r.maxPmt, 2)],
          ["Cea mai scumpă locuință din orientare (cu avansul tău)", fmtNum(r.maxPrice, 2)],
          ["În orientarea 28/43?", r.within ? "Da" : "Nu"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Tastează o expresie mai sus \u2014 de exemplu 36/48, 7/4, 12:18 sau 2x+3x \u2014 iar forma simplificată apare aici. Alege mai întâi ce fel de expresie este." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este o fracție pe care acest instrument o poate citi. Folosește forma numărător/numitor cu numere întregi, ca 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Numitorul unei fracții nu poate fi 0 \u2014 împărțirea la zero nu are răspuns. Te rugăm să schimbi numărul de jos." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Cel mai mare divizor comun al lui " + Math.abs(num) + " și " + den + " este " + d + ".");
          if (d > 1) steps.push("Împarte numărătorul și numitorul la " + d + ": " + num + " \u00F7 " + d + " = " + rn + " și " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Numărătorul și numitorul nu au niciun factor comun mai mare decât 1, așa că fracția este deja în forma cea mai simplă.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Fracție";
          } else {
            kindLabel = "Număr mixt";
            if (rd === 1) { result = String(rn); steps.push("Numitorul îl împarte pe numărător exact, așa că răspunsul este numărul întreg " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Numărătorul este mai mic decât numitorul, așa că rămâne o fracție subunitară: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Împarte " + rn + " la " + rd + ": înseamnă " + whole + " întregi cu " + rem + " rămas, rezultând numărul mixt " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este un raport pe care acest instrument îl poate citi. Folosește forma a:b, ca 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este un raport pe care acest instrument îl poate citi. Ambele părți ale lui a:b trebuie să fie numere, ca 12:18." };
          if (b === 0) return { state: "invalid", message: "Al doilea număr al unui raport nu poate fi 0. Te rugăm să îl schimbi." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Acest instrument de rapoarte lucrează cu numere pozitive. Te rugăm să elimini semnul minus." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Înmulțește ambele părți cu " + scale + " pentru a elimina zecimalele: " + ai + ":" + bi + ".");
          steps.push("Cel mai mare divizor comun al lui " + ai + " și " + bi + " este " + g2 + ".");
          if (g2 > 1) steps.push("Împarte ambele părți la " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " și " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Raport";
        } else {
          kindLabel = "Algebră";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este o fracție algebrică pe care acest instrument o poate citi. Folosește forma 6x/9 \u2014 un termen peste un număr întreg." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Numitorul unei fracții nu poate fi 0. Te rugăm să îl schimbi." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Acest instrument simplifică coeficienți întregi. Te rugăm să folosești un număr întreg în fața variabilei." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Cel mai mare divizor comun al lui " + ci + " și " + dn + " este " + gg + ".");
            if (gg > 1) steps.push("Împarte coeficientul și numitorul la " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " și " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este o expresie pe care acest instrument o poate citi. Folosește termeni ca 2x+3x sau 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201E" + raw + "\u201D nu este o expresie pe care acest instrument o poate citi. Folosește termeni simpli ca 2x+3x, 10x-4x sau 3x+2y \u2014 o variabilă pe termen, fără paranteze sau puteri." };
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
            steps.push("Grupează termenii asemenea \u2014 termenii cu exact aceeași parte variabilă.");
            steps.push("Adună coeficienții din fiecare grup și păstrează partea variabilă neschimbată.");
            if (keys.length < combined) steps.push("Grupurile care se adună la zero dispar complet.");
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
          sentenceText: r.typed + " se simplifică la " + r.result + ". Pașii de mai jos arată exact cum se ajunge acolo \u2014 nimic nu este rotunjit sau ascuns."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Simplificat: " + r.result;
        ctx.legendB.textContent = "Ai tastat: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Bară pentru rezultatul simplificat " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Pasul " + (ix + 1), s]; });
        rows.push([r.kindLabel + " în forma cea mai simplă (rezultatul tău)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0 }, { id: "contribution", label: "Contribuție anuală", min: 0 }, { id: "years", label: "Ani", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Randament anual presupus al indicelui", min: -100, max: 100 }, { id: "cap", label: "Plafon", min: 0, max: 100 }, { id: "floor", label: "Prag minim", min: 0, max: 100 }, { id: "participation", label: "Rată de participare", min: 0, max: 1000 }],
          "Introduceți suma de pornire, contribuția anuală, anii și regulile de creditare, iar valoarea ilustrată apare aici \u2014 fără buton.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Pragul minim nu poate fi peste plafon. Coborâți pragul minim sau ridicați plafonul și ilustrația apare aici." };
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
          sentenceText: "Cu o rată creditată de " + fmtPct(r.credited) + " pe an, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " pe an crește la " + fmtNum(r.value, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") +
            ". Aceasta este o ilustrare a modului în care funcționează creditarea indexată \u2014 nu o ofertă de poliță și nu un sfat de asigurare."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Creștere creditată: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Banii puși de tine: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată creșterea creditată " + fmtNum(r.growth, 2) + " din valoarea finală " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Suma de pornire", fmtNum(r.principal, 2)],
          ["Contribuții adăugate", fmtNum(r.paidIn - r.principal, 2)],
          ["Total pus de tine", fmtNum(r.paidIn, 2)],
          ["Creștere creditată", fmtNum(r.growth, 2)],
          ["Rata creditată în fiecare an", fmtPct(r.credited)],
          ["Valoarea finală (rezultatul tău)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Introduceți suma țintă și cifrele pe care le cunoașteți, alegeți ce se rezolvă, iar cifra lipsă apare aici \u2014 fără buton.";
        var gF = readNums(v, [{ id: "futureValue", label: "Valoarea viitoare țintă", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Ani", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0, allowZero: false }, { id: "years", label: "Ani", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0, allowZero: false }, { id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Cu o rată zero, banii nu cresc niciodată, deci timpul nu poate fi calculat. Introduceți o rată peste zero." };
        if (fv <= p) return { state: "invalid", message: "Ținta nu este peste suma de pornire, deci nu există un timp de creștere de calculat. Introduceți o țintă peste suma de pornire." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "o dată pe an" : r.n + " ori pe an";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Pentru a ajunge la " + fmtNum(r.fv, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") + " la " + fmtPct(r.rate) +
            " a year,, capitalizată " + nText + ", trebuie să pornești cu " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " crește la " + fmtNum(r.fv, 2) + " în " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") +
            " doar dacă rata anuală este " + fmtPct(r.rate) + ",, capitalizată " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " are nevoie de " + fmtNum(r.years, 2) + " ani pentru a crește la " + fmtNum(r.fv, 2) + " la " + fmtPct(r.rate) +
            " a year,, capitalizată " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Suma de pornire (rezultatul tău): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Valoarea viitoare țintă: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Bară care arată suma de pornire " + fmtNum(r.principal, 2) + " din valoarea viitoare țintă " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Creștere necesară: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Suma de pornire: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Bară care arată creșterea necesară " + fmtNum(r.fv - r.principal, 2) + " din valoarea viitoare țintă " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Valoarea viitoare țintă", fmtNum(r.fv, 2)],
          ["Suma de pornire" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Rata anuală" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Ani" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Plafonitalizare", r.n === 1 ? "O dată pe an" : r.n + " ori pe an"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Suma de pornire", min: 0 }, { id: "rate", label: "Rata anuală a dobânzii", min: 0, max: 100 }, { id: "years", label: "Ani", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Suma scoasă în fiecare perioadă", min: 0 }],
          "Introduceți suma de pornire, rata anuală, anii și suma pe care o scoți, iar soldul rămas apare aici \u2014 fără buton.");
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
        var freq = r.n === 1 ? "fiecare an" : r.n === 2 ? "fiecare semestru" : r.n === 4 ? "fiecare trimestru" : r.n === 12 ? "fiecare lună" : "fiecare perioadă";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " la " + fmtPct(r.rate) + " pe an, scoțând " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", se termină în anul " + Math.ceil(r.depPeriod / r.n) + " \u2014 după aceea nu mai rămâne nimic de scos. În total ai scos " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " la " + fmtPct(r.rate) + " pe an, scoțând " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", rămân " + fmtNum(r.value, 2) + " după " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ani") +
            ". Ai scos " + fmtNum(r.totW, 2) + " pe parcurs.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Dobândă câștigată: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Suma de pornire: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Bară care arată dobânda câștigată " + fmtNum(r.totI, 2) + " față de o sumă de pornire de " + fmtNum(r.principal, 2));
        var rows = [
          ["Suma de pornire", fmtNum(r.principal, 2)],
          ["Dobândă câștigată", fmtNum(r.totI, 2)],
          ["Total scos", fmtNum(r.totW, 2)],
          ["Sold final (rezultatul tău)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Banii se termină", "Anul " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Vârsta în ani", min: 10, max: 100 }, { id: "weight", label: "Greutatea în kilograme", min: 30, max: 300 }, { id: "height", label: "Înălțimea în centimetri", min: 100, max: 250 }],
          "Introduceți vârsta, greutatea și înălțimea, iar vârsta metabolică apare aici \u2014 fără buton.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CGrăsimea corporală\u201D trebuie să fie un procent între 1 și 70 sau caseta lăsată goală. Verificați cifra și încercați din nou." };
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
        var diffText = diff === 0 ? "aceeași ca vârsta ta reală" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " an " : " ani ") + (diff > 0 ? "mai mare decât vârsta ta reală" : "mai mică decât vârsta ta reală");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Arderea ta în repaus (BMR) este de aproximativ " + fmtNum(r.bmr, 0) + " calorii pe zi. Pe curba de vârstă Mifflin-St Jeor aceasta este arderea unei persoane de " +
            fmtNum(r.value, 0) + " ani cu constituția ta, deci vârsta ta metabolică este de aproximativ " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Este doar o estimare, nu o măsurătoare medicală."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Vârstă metabolică: " + fmtNum(r.value, 0) + " ani";
        ctx.legendB.textContent = "Vârsta ta reală: " + fmtNum(r.age, 0) + " ani";
        ctx.bar.setAttribute("aria-label", "Bară care arată vârsta metabolică " + fmtNum(r.value, 0) + " pe o scară până la 90 de ani");
        renderTable(ctx.breakBody, [
          ["Vârsta ta reală", fmtNum(r.age, 0) + " ani"],
          ["Ardere în repaus (BMR)", fmtNum(r.bmr, 0) + " calorii pe zi"],
          ["Metoda BMR", r.method === "katch" ? "Katch-McArdle (folosește grăsimea ta corporală)" : "Ecuația Mifflin-St Jeor"],
          ["Vârstă metabolică (rezultatul tău)", fmtNum(r.value, 0) + " ani"],
          ["Comparativ cu vârsta ta reală", diff === 0 ? "Aceeași" : Math.abs(diff) + (Math.abs(diff) === 1 ? " an " : " ani ") + (diff > 0 ? "older" : "younger")]
        ]);
      }
    };

