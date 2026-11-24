ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Az egyik dátum nem valós naptári dátum. Válassza ki mindkét dátumot a naptármezőkből." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "A születési dátumnak 1900-ban vagy később kell lennie. Kérjük, válasszon későbbi dátumot." };
if (asof < dob) return { state: "invalid", message: "A születési dátum a mérési dátum után van. Válasszon születési dátumot az adott dátumon vagy előtte." };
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
return r.years + (r.years === 1 ? " év, " : " év, ") + r.months + (r.months === 1 ? " hónap, " : " hónap, ") + r.days + (r.days === 1 ? " nap" : " nap");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " év, " : " év, ") + r.months + (r.months === 1 ? " hónap, " : " hónap, ") + r.days + (r.days === 1 ? " nap" : " nap");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Az Ön életkora " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " nap összesen."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Életkor: " + text;
ctx.legendB.textContent = "Összes megélt nap: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Sáv, amely az életkort mutatja években: " + r.years + " 100-as skálán");
renderTable(ctx.breakBody, [
["Életkor (az Ön eredménye)", text],
["Összes hónap", fmtNum(r.totalMonths, 0)],
["Összes hét", fmtNum(r.totalWeeks, 0)],
["Összes nap", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Autó ára", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Kamatláb", min: 0, max: 100 }, { id: "years", label: "Futamidő években", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "A befizetés nem lehet több, mint az autó ára. Kérjük, csökkentse a befizetést vagy növelje az árat." };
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
sentenceText: "Az Ön havi fizetése " + fmtNum(r.value, 2) + " ekkora összeg felvételéhez: " + fmtNum(r.borrowed, 2) +
" (egy autó, amelynek ára " + fmtNum(r.price, 2) + " kevesebb egy ekkora befizetéssel: " + fmtNum(r.deposit, 2) + ") több mint " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Összes kamat: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Felvenni kívánt összeg: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely az összes kamatot mutatja: " + fmtNum(r.interest, 2) + " a befizetett összegből " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Autó ára", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Felvenni kívánt összeg", fmtNum(r.borrowed, 2)],
["Havi fizetés (az Ön eredménye)", fmtNum(r.value, 2)],
["Összes kamat", fmtNum(r.interest, 2)],
["Összes befizetés " + fmtNum(r.years, 0) + " év", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "A magasságnak centiméterben 50 és 250 között kell lennie. Kérjük, adjon meg magasságot ezen a tartományon belül." };
if (w < 10 || w > 400) return { state: "invalid", message: "A súlynak kilogrammban 10 és 400 között kell lennie. Kérjük, adjon meg súlyt ezen a tartományon belül." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "A magasságnak hüvelykben 20 és 100 között kell lennie. Kérjük, adjon meg magasságot ezen a tartományon belül." };
if (w < 22 || w > 880) return { state: "invalid", message: "A súlynak fontban 22 és 880 között kell lennie. Kérjük, adjon meg súlyt ezen a tartományon belül." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "egészséges testsúly" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " font";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "Az Ön BMI-je " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Az Ön BMI-je: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Egészséges súly az Ön magasságához: " + fmtNum(r.low, 1) + " -hoz " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Sáv, amely az Ön BMI-jét mutatja: " + fmtNum(r.value, 1) + " 40-es skálán");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " -ben")],
["BMI (az Ön eredménye)", fmtNum(r.value, 1)],
["Category", r.cat],
["Egészséges súlytartomány az Ön magasságához", fmtNum(r.low, 1) + " -hoz " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Súly kilogrammban", min: 30, max: 300 }, { id: "height", label: "Magasság centiméterben", min: 100, max: 250 }, { id: "age", label: "Életkor években", min: 10, max: 100 }],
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
sentenceText: "Az Ön alapanyagcseréje (BMR) körülbelül " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalória naponta";
ctx.legendB.textContent = "Napi szükséglet könnyű aktivitással: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalória";
ctx.bar.setAttribute("aria-label", "Sáv, amely a BMR-t mutatja: " + fmtNum(r.value, 0) + " 3,000-es skálán");
renderTable(ctx.breakBody, [
["BMR nyugalomban (az Ön eredménye)", fmtNum(r.value, 0) + " kalória naponta"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalória naponta"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalória naponta"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalória naponta"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Súly kilogrammban", min: 30, max: 300 }, { id: "height", label: "Magasság centiméterben", min: 100, max: 250 }, { id: "age", label: "Életkor években", min: 10, max: 100 }],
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
sentenceText: "Az Ön napi kalóriaszükséglete (TDEE) körülbelül " + fmtNum(r.value, 0) + " kalória naponta. Ez az Ön nyugalmi kalóriaégetése: " +
fmtNum(r.bmr, 0) + " kalória szorozva egy ekkora aktivitási tényezővel: " + r.act + ". Ez csak útmutató, nem diétaterv."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Napi kalória (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Nyugalmi kalóriaégetés (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Sáv, amely a napi kalóriát mutatja: " + fmtNum(r.value, 0) + " 4,000-es skálán");
renderTable(ctx.breakBody, [
["Nyugalmi kalóriaégetés (BMR)", fmtNum(r.bmr, 0) + " kalória naponta"],
["Aktivitási tényező", String(r.act)],
["Napi kalória, TDEE (az Ön eredménye)", fmtNum(r.value, 0) + " kalória naponta"],
["Hetente körülbelül fél kilogramm fogyáshoz", fmtNum(r.value - 500, 0) + " kalória naponta"],
["Lassú hízáshoz", fmtNum(r.value + 500, 0) + " kalória naponta"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Kiinduló összeg", min: 0 }, { id: "rate", label: "Éves kamatláb", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " erre nő: " + fmtNum(r.value, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" ekkor " + fmtNum(r.rate, 2) + "% évente, kamatos kamattal " + (r.n === 1 ? "évente egyszer" : r.n + " alkalommal évente") + ", saját pénznemben."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Megkeresett kamat: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Kiinduló összeg: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megkeresett kamatot mutatja: " + fmtNum(r.interest, 2) + " a jövőbeli értékből " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Kiinduló összeg", fmtNum(r.principal, 2)],
["Megkeresett kamat", fmtNum(r.interest, 2)],
["Jövőbeli érték (az Ön eredménye)", fmtNum(r.value, 2)],
["Effektív éves kamatláb", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Az egyik dátum nem valós naptári dátum. Válassza ki mindkét dátumot a naptármezőkből." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Mindkét dátumnak 1900 és 2100 között kell lennie. Kérjük, válasszon dátumot ezen a tartományon belül." };
}
var g = readNums(v, [{ id: "days", label: "Napok száma", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " nap" : " nap"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " nap" : " nap");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " nappal korábban: " : fmtNum(r.days, 0) + " nappal később: ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Van " + betweenText + " között " + fmtDateLong(r.start) + " és " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Napok a dátumok között: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Sáv, amely mutatja: " + betweenText + " egyéves skálán");
renderTable(ctx.breakBody, [
["Napok a két dátum között (az Ön eredménye)", betweenText],
[fmtNum(r.days, 0) + " nappal később: " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " nappal korábban: " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Az eladási ár " + fmtNum(r.value, 2) + " megtakarítás után " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% kedvezmény árából: " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Eladási ár: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ön megtakarít: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely az eladási árat mutatja: " + fmtNum(r.value, 2) + " a teljes árból " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Teljes ár", fmtNum(r.price, 2)],
["Kedvezmény (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Ön megtakarít", fmtNum(r.saved, 2)],
["Eladási ár (az Ön eredménye)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Első számláló", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Első nevező", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Második számláló", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Második nevező", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Egy tört nevezője nem lehet nulla. Cserélje ki a nullás nevezőt egy másik számra." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "A törtekhez egész számok kellenek a számlálóban és a nevezőben. Írjon egész számokat, például 1 per 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Nem oszthat nullával érő törttel. Cserélje ki a második törtet egy nem nullára." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (körülbelül " + fmtNum(r.value, 2) + " tizedes törtként)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Válasz: " + frac;
ctx.legendB.textContent = "Tizedes törtként: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a választ mutatja: " + frac + " 1-hez viszonyított arányként");
renderTable(ctx.breakBody, [
["Első tört", r.n1 + "/" + r.d1],
["Második tört", r.n2 + "/" + r.d2],
["Válasz törtként (az Ön eredménye)", frac],
["Válasz tizedes törtként", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("AUD", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("AUD", r.salary) +
", levonások vagy beszámítások igénylése nélkül számítva. A Medicare-járulék nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Adómentes küszöb: A$18,200";
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("AUD", r.value) + " a fizetésből " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("AUD", r.salary)],
["Adómentes küszöb", "A$18,200"],
["Jövedelemadó (az Ön eredménye)", fmtMoney("AUD", r.value)],
["Jövedelemadó havonta", fmtMoney("AUD", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön szövetségi jövedelemadója " + fmtMoney("CAD", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("CAD", r.salary) +
", az alapvető személyi összeg jóváírása után: " + fmtMoney("CAD", r.credit) + ". A tartományi adó nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Szövetségi jövedelemadó: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Alapvető személyi összeg: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Sáv, amely a szövetségi jövedelemadót mutatja: " + fmtMoney("CAD", r.value) + " a fizetésből " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("CAD", r.salary)],
["Adó a sávok alapján, jóváírások előtt", fmtMoney("CAD", r.gross)],
["Alapvető személyi összeg", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Szövetségi jövedelemadó (az Ön eredménye)", fmtMoney("CAD", r.value)],
["Szövetségi adó havonta", fmtMoney("CAD", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }, { id: "code", label: "Adókód száma", min: 0, max: 9999 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("GBP", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("GBP", r.salary) +
", személyi kedvezmény után: " + fmtMoney("GBP", r.pa) + " ezen adókód mellett: " + fmtNum(r.code, 0) + "L. A National Insurance nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Adóköteles jövedelem: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("GBP", r.value) + " a fizetésből " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("GBP", r.salary)],
["Személyi kedvezmény", "\u2212" + fmtMoney("GBP", r.pa)],
["Adóköteles jövedelem", fmtMoney("GBP", r.taxable)],
["Jövedelemadó (az Ön eredménye)", fmtMoney("GBP", r.value)],
["Jövedelemadó havonta", fmtMoney("GBP", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön szövetségi jövedelemadója " + fmtMoney("USD", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("USD", r.salary) +
", a(z) " + fmtMoney("USD", r.ded) + " standard levonás. Az állami adó és a FICA nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Szövetségi jövedelemadó: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Adóköteles jövedelem: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Sáv, amely a szövetségi jövedelemadót mutatja: " + fmtMoney("USD", r.value) + " a fizetésből " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("USD", r.salary)],
["Standard levonás", "\u2212" + fmtMoney("USD", r.ded)],
["Adóköteles jövedelem", fmtMoney("USD", r.taxable)],
["Szövetségi jövedelemadó (az Ön eredménye)", fmtMoney("USD", r.value)],
["Szövetségi adó havonta", fmtMoney("USD", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Névleges éves kamatláb", min: 0, max: 100 }],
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
sentenceText: "Az éves hozam (APY) " + fmtPct(r.value) + " ekkora névleges kamatláb mellett: " + fmtNum(r.rate, 2) +
"% évente kamatos kamattal " + (r.n === 1 ? "évente egyszer" : r.n + " alkalommal évente") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Névleges kamatláb: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Sáv, amely az éves hozamot mutatja: " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Névleges éves kamatláb", fmtPct(r.rate)],
["Évente kamatoztatva: ", String(r.n)],
["Éves hozam, APY (az Ön eredménye)", fmtPct(r.value)],
["Mennyire nő 100 egy év alatt", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Hitelösszeg", min: 0 }, { id: "rate", label: "Kamatláb", min: 0, max: 100 }, { id: "years", label: "Futamidő években", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Az Ön havi fizetése " + fmtNum(r.value, 2) + " ekkora hitelhez: " + fmtNum(r.loan, 2) +
" alatt " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Összes kamat: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Felvenni kívánt összeg: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely az összes kamatot mutatja: " + fmtNum(r.interest, 2) + " a befizetett összegből " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Felvenni kívánt összeg", fmtNum(r.loan, 2)],
["Havi fizetés (az Ön eredménye)", fmtNum(r.value, 2)],
["Összes kamat", fmtNum(r.interest, 2)],
["Összes befizetés " + fmtNum(r.years, 0) + " év", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Hitelösszeg", min: 0 }, { id: "rate", label: "Kamatláb", min: 0, max: 100 }, { id: "years", label: "Futamidő években", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Az Ön havi fizetése " + fmtMoney(cur, r.value) + " ekkora hitelhez: " + fmtMoney(cur, r.loan) +
" alatt " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ekkor " + fmtNum(r.rate, 2) + "% évente."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Összes kamat: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Sáv, amely az összes kamatot mutatja: " + fmtMoney(cur, r.interest) + " a befizetett összegből " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Hitelösszeg", fmtMoney(cur, r.loan)],
["Havi fizetés (az Ön eredménye)", fmtMoney(cur, r.value)],
["Összes kamat", fmtMoney(cur, r.interest)],
["Összes befizetés " + fmtNum(r.years, 0) + " év", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " növekedés" : (r.value < 0 ? " csökkenés" : " nincs változás");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "növekedés" : (r.value < 0 ? "csökkenés" : "nincs változás");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Ettől: " + fmtNum(r.a, 2) + " -hoz " + fmtNum(r.b, 2) + " " + word + " -ból " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Új érték: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "A két érték közül a nagyobbhoz viszonyítva";
ctx.bar.setAttribute("aria-label", "Sáv, amely az új értéket mutatja: " + fmtNum(r.b, 2) + " a régi értékhez képest " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Régi érték", fmtNum(r.a, 2)],
["Új érték", fmtNum(r.b, 2)],
["Különbség (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Visszajáró (az Ön eredménye)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% -a " + fmtNum(r.b, 2) + " " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Az Ön eredménye: " + fmtNum(part, 2);
ctx.legendB.textContent = "A maradék: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely mutatja: " + fmtNum(part, 2) + " a(z) " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1%-a " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10%-a " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% -a " + fmtNum(r.b, 2) + " (az Ön eredménye)", fmtNum(part, 2)],
["Ami marad (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Egész szám", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Jelenlegi megtakarítás", min: 0 }, { id: "monthly", label: "Havi megtakarítás", min: 0 }, { id: "rate", label: "Éves növekedési ütem, amelyre számít", min: 0, max: 100 }, { id: "years", label: "Nyugdíjig hátralévő évek", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Az Ön megtakarítása érhet " + fmtNum(r.value, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" ha évi " + fmtNum(r.rate, 2) + "% évente, és megtakarít " + fmtNum(r.monthly, 2) +
" havonta, saját pénznemben. A növekedési ütem az Ön saját feltételezése, nem ígéret."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Növekedés: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Amit befizet: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a növekedést mutatja: " + fmtNum(r.growth, 2) + " a tervezett nyugdíjalapból " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Jelenlegi megtakarítás", fmtNum(r.current, 2)],
["Havi megtakarítás", fmtNum(r.monthly, 2)],
["Összesen, amit befizet", fmtNum(r.paid, 2)],
["Növekedés: " + fmtNum(r.rate, 2) + "% évente", fmtNum(r.growth, 2)],
["Tervezett nyugdíjalap (az Ön eredménye)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }, { id: "hours", label: "Heti óraszám", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Évente ledolgozott hetek", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Az Ön órabére " + fmtNum(r.value, 2) + " ekkora éves fizetéshez: " + fmtNum(r.salary, 2) +
" ekkor " + fmtNum(r.hours, 0) + " óra hetente, " + fmtNum(r.weeks, 0) + " hét évente, saját pénznemben."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Órabér: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Órák évente: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Sáv, amely az órabért mutatja: " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Éves fizetés", fmtNum(r.salary, 2)],
["Heti óraszám", fmtNum(r.hours, 0)],
["Hetek évente", fmtNum(r.weeks, 0)],
["Órák évente", fmtNum(r.hoursYear, 0)],
["Órabér (az Ön eredménye)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Adó előtti ár", min: 0 }, { id: "rate", label: "Forgalmi adókulcs", min: 0, max: 100 }],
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
sentenceText: "A fizetendő összeg " + fmtNum(r.value, 2) + ": ára: " + fmtNum(r.price, 2) + " plusz ekkora forgalmi adó: " +
fmtNum(r.tax, 2) + " ekkor " + fmtNum(r.rate, 2) + "%, saját pénznemben."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Forgalmi adó: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Adó előtti ár: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a forgalmi adót mutatja: " + fmtNum(r.tax, 2) + " az összegből " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Adó előtti ár", fmtNum(r.price, 2)],
["Forgalmi adókulcs", fmtNum(r.rate, 2) + "%"],
["Forgalmi adó", fmtNum(r.tax, 2)],
["Fizetendő összeg (az Ön eredménye)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Célösszeg", min: 0, allowZero: false }, { id: "years", label: "Megtakarítási évek", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Éves kamatláb", min: 0, max: 100 }],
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
sentenceText: "Megtakarítás " + fmtNum(r.value, 2) + " havonta, " + fmtNum(r.months, 0) + " hónap az eléréséhez: " +
fmtNum(r.target, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Ön befizet: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "A kamat hozzáad: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely azt mutatja, mennyit fizet be: " + fmtNum(r.paid, 2) + " a célból " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Célösszeg", fmtNum(r.target, 2)],
["Havi megtakarítás (az Ön eredménye)", fmtNum(r.value, 2)],
["Megtakarítási hónapok", fmtNum(r.months, 0)],
["Összesen, amit befizet", fmtNum(r.paid, 2)],
["Útközben megkeresett kamat", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Ez az összeg túl hosszú. Tartsa 200 karakter alatt." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Ez az összeg nem számítható ki: " + (e && e.message ? e.message : "ellenőrizze a zárójeleket és a szimbólumokat.") + "A szögek fokban vannak megadva, a % pedig százalékot jelent (50% = 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Ez az összeg túl nagy ahhoz, hogy számként megjelenjen. Próbáljon kisebb számokat." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". A szögek fokban vannak megadva, a válasz pedig 10 tizedesjegyre kerekítve, felfelé."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Válasz: " + fmtSci(r.value);
ctx.legendB.textContent = "Összeg: " + r.expr;
ctx.bar.setAttribute("aria-label", "Sáv, amely a választ mutatja: " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Válasz (az Ön eredménye)", fmtSci(r.value)],
["Válasz 2 tizedesjegyre", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Kiinduló összeg", min: 0 }, { id: "rate", label: "Éves kamatláb", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Az összeg " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plusz " + fmtNum(r.interest, 2) +
" egyszerű kamat, " + fmtNum(r.rate, 2) + "% évente, " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", saját pénznemben."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Megkeresett kamat: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Kiinduló összeg: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a kamatot mutatja: " + fmtNum(r.interest, 2) + " az összegből " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Kiinduló összeg", fmtNum(r.principal, 2)],
["Egyszerű kamat", fmtNum(r.interest, 2)],
["Teljes összeg (az Ön eredménye)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "A szóráshoz legalább két szám kell. Írjon be két vagy több számot vesszővel elválasztva." };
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
sentenceText: "Az Ön szórással: " + r.nums.length + " szám " + fmtNum(r.value, 4) +
" (sokasági szórás, az alábbiak átlagából számítva: " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Szórás: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Átlag: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Sáv, amely a szórást mutatja: " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Hány szám", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Szórás (az Ön eredménye)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("AUD", r.value) + " évente (" + fmtMoney("AUD", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("AUD", r.salary) + " jövedelemadó és a Medicare-járulék után. A munkáltatója ezen felül fizet " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Levont adó és járulék: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("AUD", r.value) + " a fizetésből " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("AUD", r.salary)],
["Jövedelemadó", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-járulék (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("AUD", r.value)],
["Nettó fizetés havonta", fmtMoney("AUD", r.monthly)],
["A munkáltató által fizetett nyugdíjalap (12%, felül)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("CAD", r.value) + " évente (" + fmtMoney("CAD", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("CAD", r.salary) + " szövetségi jövedelemadó, CPP és EI után. A tartományi adó nincs benne, és Quebec nem tartozik bele."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Levont szövetségi adó, CPP és EI: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("CAD", r.value) + " a fizetésből " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("CAD", r.salary)],
["Szövetségi jövedelemadó", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (második kiegészítő hozzájárulás)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Foglalkoztatási biztosítás (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("CAD", r.value)],
["Nettó fizetés havonta", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }, { id: "code", label: "Adókód száma", min: 0, max: 9999 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("GBP", r.value) + " évente (" + fmtMoney("GBP", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("GBP", r.salary) + " jövedelemadó és társadalombiztosítási járulék után, ezen adókód mellett: " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Levont adó és National Insurance: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("GBP", r.value) + " a fizetésből " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("GBP", r.salary)],
["Jövedelemadó", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (1. osztály)", "\u2212" + fmtMoney("GBP", r.ni)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("GBP", r.value)],
["Nettó fizetés havonta", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("USD", r.value) + " évente (" + fmtMoney("USD", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("USD", r.salary) + " szövetségi jövedelemadó és FICA után. Az állami adó nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Levont adó és FICA: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("USD", r.value) + " a fizetésből " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("USD", r.salary)],
["Szövetségi jövedelemadó", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plusz extra 0.9%, ha vonatkozik)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("USD", r.value)],
["Nettó fizetés havonta", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Az egyik időpont nem érvényes. Az órák 0 és 23, a percek 0 és 59 között vannak." };
var g = readNums(v, [{ id: "hours", label: "Hozzáadandó vagy levonandó órák", min: 0, max: 23 }, { id: "minutes", label: "Hozzáadandó vagy levonandó percek", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "mínusz " : "plusz ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "A köztük lévő idő: " + fmtClock(r.start) + " és " + fmtClock(r.end) + " " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "A két időpont közötti idő: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Sáv, amely mutatja: " + durText + " egy teljes napból");
renderTable(ctx.breakBody, [
["A két időpont közötti idő (az Ön eredménye)", durText],
[fmtClock(r.start) + " plusz " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " mínusz " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Számla végösszege", min: 0 }, { id: "tip", label: "Borravaló százalék", min: 0, max: 100 }, { id: "people", label: "Személyek száma", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Mindegyik " + fmtNum(r.people, 0) + " fő fizet " + fmtNum(r.value, 2) + ": a számla összege: " + fmtNum(r.bill, 2) +
" plusz egy ekkora borravaló: " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) " + fmtNum(r.total, 2) + " összesen, saját pénznemben."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Egy főre jutó fizetés: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Borravaló: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely a borravalót mutatja: " + fmtNum(r.tipAmt, 2) + " az összegből " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Borravaló (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Fizetendő összeg", fmtNum(r.total, 2)],
["Személyek száma", fmtNum(r.people, 0)],
["Egy főre jutó fizetés (az Ön eredménye)", fmtNum(r.value, 2)],
["Borravaló személyenként", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "ÁFA-kulcs", min: 0, max: 100 }],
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
? "Az ÁFA nélküli ár " + fmtNum(r.net, 2) + ": a benne lévő ÁFA: " + fmtNum(r.gross, 2) + " ekkor " + fmtNum(r.rate, 2) + "% " + fmtNum(r.vat, 2) + "."
: "Az ÁFÁ-s ár " + fmtNum(r.gross, 2) + ": ÁFA: " + fmtNum(r.vat, 2) + " ekkor " + fmtNum(r.rate, 2) + "% -on " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "ÁFA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettó ár: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely az ÁFÁ-t mutatja: " + fmtNum(r.vat, 2) + " a bruttó árból " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettó ár (ÁFA nélkül)", fmtNum(r.net, 2)],
["ÁFA: " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Bruttó ár (ÁFÁ-val)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " " + fmtPct(r.value) + " -ból " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "A rész: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Az egész maradéka: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely mutatja: " + fmtNum(r.a, 2) + " mint " + fmtPct(r.value) + " -ból " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Egész szám", fmtNum(r.b, 2)],
["Részesedés (az Ön eredménye)", fmtPct(r.value)],
["Az egész maradéka (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
