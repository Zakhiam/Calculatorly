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
fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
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
sentenceText: fmtNum(r.principal, 2) + " erre nő: " + fmtNum(r.value, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") +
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
" alatt " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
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
" alatt " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " ekkor " + fmtNum(r.rate, 2) + "% évente."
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
sentenceText: "Az Ön megtakarítása érhet " + fmtNum(r.value, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") +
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
fmtNum(r.target, 2) + " -ban " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " ekkor " + fmtNum(r.rate, 2) + "% évente, saját pénznemben."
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
" egyszerű kamat, " + fmtNum(r.rate, 2) + "% évente, " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + ", saját pénznemben."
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
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Részvények száma", min: 0, allowZero: false }, { id: "price", label: "Részvényárfolyam", min: 0, allowZero: false }, { id: "div", label: "Éves osztalék részvényenként", min: 0 }, { id: "divgrowth", label: "Osztaléknövekedés évente", min: -90, max: 100 }, { id: "pricegrowth", label: "Részvényárfolyam-növekedés évente", min: -90, max: 100 }, { id: "years", label: "Évek", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Osztalékadókulcs", min: 0, max: 100 }],
          "Írja be a részvényeket, az árfolyamot, az osztalékot és az éveket, és a becslés itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CAz Évek\u201D értéknek egész számú évnek kell lennie, mert az osztalékokat itt évente egyszer fizetik. Kérjük, adjon meg egész számot." };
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
          sentenceText: fmtNum(r.startShares, 2) + " részvény, amelyet " + fmtNum(r.startValue, 2) + "-ért vásároltak, " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " alatt " + fmtNum(r.value, 2) + "-t érhet, és útközben " + fmtNum(r.totalDiv, 2) +
            " osztalékot fizet adó után, az Ön pénznemében. Az osztalékok és az árfolyamok az Ön saját feltételezései, nem ígéret."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Érték növekedése: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Kezdő érték: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Sáv: érték növekedése " + fmtNum(growth, 2) + " a " + fmtNum(r.value, 2) + " végső értékből");
        var rows = [
          ["Kezdő érték (" + fmtNum(r.startShares, 2) + " részvény " + fmtNum(r.startPrice, 2) + "-ért)", fmtNum(r.startValue, 2)],
          ["Kapott osztalékok összesen (adó után)", fmtNum(r.totalDiv, 2)],
          ["Részvények a végén", fmtNum(r.endShares, 2)],
          ["Részvényárfolyam a végén", fmtNum(r.endPrice, 2)],
          ["Portfólió végső értéke (az Ön eredménye)", fmtNum(r.value, 2)],
          ["Osztalékjövedelem az utolsó évben (adó előtt)", fmtNum(r.finalYearDiv, 2)],
          ["Bekerülési hozam (utolsó évi osztalék \u00F7 kezdő érték)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push([row.year + ". év osztaléka (adó után)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Éves osztalék részvényenként", min: 0 }, { id: "price", label: "Részvényárfolyam", min: 0, allowZero: false }],
          "Írja be az éves részvényenkénti osztalékot és a részvényárfolyamot, és a hozam itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia.");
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
          sentenceText: "Egy évi " + fmtNum(r.div, 2) + " osztalék egy " + fmtNum(r.price, 2) +
            " árfolyamú részvényen " + fmtPct(r.value) + " osztalékhozam. Száz részvény évi " + fmtNum(r.yearly100, 2) +
            " osztalékot fizetne, havonta körülbelül " + fmtNum(r.monthly100, 2) + "-t, az Ön pénznemében."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Osztalékhozam: " + fmtPct(r.value);
        ctx.legendB.textContent = "Részvényárfolyam: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Sáv: " + fmtPct(r.value) + " osztalékhozam egy 10%-ig terjedő skálán");
        var rows = [
          ["Éves osztalék részvényenként", fmtNum(r.div, 2)],
          ["Részvényárfolyam", fmtNum(r.price, 2)],
          ["Osztalékhozam (az Ön eredménye)", fmtPct(r.value)],
          ["Éves osztalék 100 részvényből", fmtNum(r.yearly100, 2)],
          ["Átlagos havi jövedelem 100 részvényből", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Részvényenkénti osztalék, amely " + target + "% hozamhoz kell ezen az árfolyamon", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Osztalék összege", min: 0, allowZero: false }],
          "Írja be az osztalék összegét, és válassza ki az országot és a kulcsokat, és az adó itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia.");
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
            sentenceText: "Az USA szövetségi adója egy " + fmtNum(r.amount, 2) + " " + (r.qualified ? "minősített" : "nem minősített") +
              " osztalékra " + fmtNum(r.rate, 2) + "%-kal" + (r.niit > 0 ? ", plusz a 3.8% nettó befektetési jövedelemadó," : "") +
              " " + fmtNum(r.tax, 2) + ", így adó után " + fmtNum(r.after, 2) + " marad, amerikai dollárban. Az állami adó nincs benne."
          });
          rows = [
            ["Osztalék összege", fmtNum(r.amount, 2)],
            ["Osztalék típusa", r.qualified ? "Minősített" : "Nem minősített"],
            ["Az Ön által választott szövetségi kulcs", fmtPct(r.rate)],
            ["Szövetségi adó azon a kulcson", fmtNum(r.amount * r.rate / 100, 2)],
            ["Nettó befektetési jövedelemadó (3.8%)", fmtNum(r.niit, 2)],
            ["Teljes szövetségi adó (az Ön eredménye)", fmtNum(r.tax, 2)],
            ["Adó után maradó osztalék", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "A kanadai szövetségi adó egy " + fmtNum(r.amount, 2) + " " + (r.eligible ? "jogosult" : "nem jogosult") +
              " osztalékra " + fmtNum(r.crate, 2) + "% szövetségi marginális kulccsal " + fmtNum(r.tax, 2) +
              " a szövetségi osztalékadó-jóváírás után, így szövetségi adó után " + fmtNum(r.after, 2) + " marad, kanadai dollárban. A tartományi adó és a tartományi jóváírás nincs benne."
          });
          rows = [
            ["Osztalék összege", fmtNum(r.amount, 2)],
            ["Osztalék típusa", r.eligible ? "Jogosult" : "Nem jogosult"],
            ["Felbruttósított (adóköteles) összeg", fmtNum(r.taxable, 2)],
            ["Szövetségi adó a jóváírás előtt", fmtNum(r.fed, 2)],
            ["Szövetségi osztalékadó-jóváírás", "\u2212" + fmtNum(r.credit, 2)],
            ["Nettó szövetségi adó (az Ön eredménye)", fmtNum(r.tax, 2)],
            ["Szövetségi adó után maradó osztalék", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Adó: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Ön megtart: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Sáv: " + fmtNum(r.tax, 2) + " adó a " + fmtNum(r.amount, 2) + " osztalékból");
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
          { id: "price", label: "Hajó ára", min: 0, allowZero: false },
          { id: "down", label: "Önrész", min: 0 },
          { id: "years", label: "Futamidő (év)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Kamatláb (THM)", min: 0, max: 40 }
        ], "Írja be a hajó árát, az önrészt, a futamidőt és a kamatot, és a havi törlesztés megjelenik itt \u2014 nem kell gombot megnyomni.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CFutamidő (év)\u201D egész számú év legyen, például 5 vagy 10. Kérjük, egész számot adjon meg." };
        if (down >= price) return { state: "invalid", message: "Az önrésznek kisebbnek kell lennie a hajó áránál, különben nem marad mit felvenni. Kérjük, adjon meg kisebb önrészt." };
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
          sentenceText: "Ha felvesz " + fmtNum(r.loan, 2) + " összeget " + r.years + pluralWord(r.years, " év", " év") + " futamidőre, " + fmtNum(r.apr, 2) + "% kamattal, a havi törlesztés " + fmtNum(r.value, 2) + ". Csak a kamat " + fmtNum(r.totalInterest, 2) + ", így a hajó teljes költsége " + fmtNum(r.totalCost, 2) + " az önrésszel együtt."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Kamat: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Visszafizetett hitel: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Sáv: a kamat az összes kifizetés " + fmtNum(ipct, 1) + " százaléka, amelyet a hitelezőnek fizet");
        var rows = [
          ["Hajó ára", fmtNum(r.price, 2)],
          ["Önrész", fmtNum(r.down, 2)],
          ["Felvenni kívánt összeg", fmtNum(r.loan, 2)],
          ["Havi törlesztés (az Ön eredménye)", fmtNum(r.value, 2)],
          ["Teljes kamat a hitel alatt", fmtNum(r.totalInterest, 2)],
          ["Összes kifizetés", fmtNum(r.totalPayments, 2)],
          ["Teljes költség önrésszel együtt", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Hátralévő egyenleg ennyi év után: " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Vásárlási összeg", min: 0, allowZero: false },
          { id: "rate", label: "Kamatláb", min: 0, max: 20 },
          { id: "years", label: "Tartási idő (év)", min: 0, allowZero: false, max: 30 }
        ], "Válasszon sorozatot, írja be az összeget, a kamatot és a tartási időt, és az érték megjelenik itt \u2014 nem kell gombot megnyomni.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201CTartási idő (év)\u201D egész félévekben adandó meg (0.5, 1, 1.5, 2 \u2026), mert a takarékkötvény kamatát félévente írják jóvá. Kérjük, módosítsa." };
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
        var sentence = "Egy " + fmtNum(r.amount, 2) + " " + name + " kötvény " + fmtNum(r.rate, 2) + "% kamattal " + fmtNum(r.value, 2) + " értéket érne " + fmtSci(r.years) + pluralWord(r.years, " év", " év") + " után \u2014 " + fmtNum(r.interest, 2) + " ebből kamat.";
        if (r.guaranteed) sentence += " Az érték a Kincstár garanciáját használja, miszerint egy Series EE kötvény 20 évnél legalább a vételára dupláját éri, mert a kamat önmagában nem juttatja oda.";
        if (r.penalty > 0) sentence += " Az 5 év előtti beváltás az utolsó 3 hónap kamatának elvesztésével járna, így " + fmtNum(r.redeem, 2) + " lenne helyette.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Megszerzett kamat: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Ön befizetett: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Sáv: a kamat az összes kifizetés " + fmtNum(ipct, 1) + " százaléka");
        var rows = [
          ["Kötvénysorozat", name],
          ["Vásárlási összeg", fmtNum(r.amount, 2)],
          ["Alkalmazott kamatláb", fmtNum(r.rate, 2) + "%"],
          ["Tartási idő (év)", fmtSci(r.years)],
          ["Megszerzett kamat", fmtNum(r.interest, 2)],
          ["Jelenlegi érték (az Ön eredménye)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20 éves duplázási garancia alkalmazva", "Igen \u2014 az érték erre emelve: " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Érték mai beváltás esetén (3 hónap kamata elveszik)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Ingatlan ára", min: 0, allowZero: false },
          { id: "down", label: "Önrész", min: 0 },
          { id: "income", label: "Önálló vállalkozói jövedelem (2 éves átlag)", min: 0, allowZero: false },
          { id: "debts", label: "Havi adósságok", min: 0 },
          { id: "rate", label: "Kamatláb", min: 0, max: 30 },
          { id: "years", label: "Futamidő (év)", min: 0, allowZero: false, max: 40 }
        ], "Írja be az ingatlan árát, az önrészt, az átlagos önálló vállalkozói jövedelmét, az adósságait, a kamatot és a futamidőt, és a törlesztés és az arányok megjelennek itt \u2014 nem kell gombot megnyomni.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CFutamidő (év)\u201D egész számú év legyen, például 15 vagy 30. Kérjük, egész számot adjon meg." };
        if (down >= price) return { state: "invalid", message: "Az önrésznek kisebbnek kell lennie az ingatlan áránál, különben nem marad mit felvenni. Kérjük, adjon meg kisebb önrészt." };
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
          ? "Ez a törlesztés belefér a hitelezők által általánosan használt 28/43 irányelvbe."
          : "Ez a törlesztés meghaladja a hitelezők által általánosan használt 28/43 irányelvet \u2014 ezekkel a számokkal az irányelvben maradó legnagyobb törlesztés " + fmtNum(r.maxPmt, 2) + ", amely körülbelül ekkora ingatlant támogat: " + fmtNum(r.maxPrice, 2) + " az Ön önrészével.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "A törlesztés erre: " + fmtNum(r.loan, 2) + ", kamat: " + fmtNum(r.rate, 2) + "%, futamidő: " + r.years + " év, összege " + fmtNum(r.value, 2) + " havonta. Az átlagos havi jövedelem (" + fmtNum(r.mi, 2) + ") mellett az elülső arány " + fmtNum(r.front, 2) + "%, a hátsó arány " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Hátsó arány: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Általános irányadó korlát: 43%";
        ctx.bar.setAttribute("aria-label", "Sáv: a hátsó arány " + fmtNum(r.back, 2) + " százalék a 43 százalékos irányadó korláthoz képest");
        renderTable(ctx.breakBody, [
          ["Ingatlan ára", fmtNum(r.price, 2)],
          ["Önrész", fmtNum(r.down, 2)],
          ["Felvenni kívánt összeg", fmtNum(r.loan, 2)],
          ["Havi törlesztés (az Ön eredménye)", fmtNum(r.value, 2)],
          ["Átlagos havi jövedelem (2 éves átlag \u00F7 12)", fmtNum(r.mi, 2)],
          ["Elülső arány (csak a törlesztés)", fmtNum(r.front, 2) + "%"],
          ["Hátsó arány (törlesztés + adósságok)", fmtNum(r.back, 2) + "%"],
          ["Legnagyobb törlesztés a 28/43 irányelvben", fmtNum(r.maxPmt, 2)],
          ["Legdrágább ingatlan az irányelvben (az Ön önrészével)", fmtNum(r.maxPrice, 2)],
          ["A 28/43 irányelvben van?", r.within ? "Igen" : "Nem"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Írjon be egy kifejezést fent \u2014 például 36/48, 7/4, 12:18 vagy 2x+3x \u2014 és az egyszerűsített alak megjelenik itt. Először válassza ki, milyen kifejezésről van szó." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan tört, amelyet ez az eszköz olvasni tud. Használja a számláló/nevező alakot egész számokkal, például 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "A tört nevezője nem lehet 0 \u2014 a nullával való osztásnak nincs válasza. Kérjük, változtassa meg a nevezőt." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("A(z) " + Math.abs(num) + " és " + den + " legnagyobb közös osztója: " + d + ".");
          if (d > 1) steps.push("Ossza el a számlálót és a nevezőt ezzel: " + d + ": " + num + " \u00F7 " + d + " = " + rn + " és " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("A számlálónak és a nevezőnek nincs 1-nél nagyobb közös osztója, így a tört már a legegyszerűbb alakjában van.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Tört";
          } else {
            kindLabel = "Vegyes szám";
            if (rd === 1) { result = String(rn); steps.push("A nevező pontosan osztja a számlálót, így a válasz az egész szám: " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("A számláló kisebb, mint a nevező, így valódi tört marad: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Számítás: " + rn + " \u00F7 " + rd + ": ez " + whole + " egész, " + rem + " maradékkal, így a vegyes szám: " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan arány, amelyet ez az eszköz olvasni tud. Használja az a:b alakot, például 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan arány, amelyet ez az eszköz olvasni tud. Az a:b mindkét oldalának számnak kell lennie, például 12:18." };
          if (b === 0) return { state: "invalid", message: "Az arány második száma nem lehet 0. Kérjük, változtassa meg." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Ez az arányeszköz pozitív számokkal dolgozik. Kérjük, távolítsa el a mínuszjelet." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Szorozza meg mindkét oldalt ezzel: " + scale + ", hogy eltűnjenek a tizedesek: " + ai + ":" + bi + ".");
          steps.push("A(z) " + ai + " és " + bi + " legnagyobb közös osztója: " + g2 + ".");
          if (g2 > 1) steps.push("Ossza el mindkét oldalt ezzel: " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " és " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Arány";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan algebrai tört, amelyet ez az eszköz olvasni tud. Használja a 6x/9 alakot \u2014 egy tag egy egész szám felett." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "A tört nevezője nem lehet 0. Kérjük, változtassa meg." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Ez az eszköz egész számú együtthatókat egyszerűsít. Kérjük, egész számot írjon a változó elé." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("A(z) " + ci + " és " + dn + " legnagyobb közös osztója: " + gg + ".");
            if (gg > 1) steps.push("Ossza el az együtthatót és a nevezőt ezzel: " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " és " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan kifejezés, amelyet ez az eszköz olvasni tud. Használjon olyan tagokat, mint 2x+3x vagy 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201D nem olyan kifejezés, amelyet ez az eszköz olvasni tud. Használjon egyszerű tagokat, mint 2x+3x, 10x-4x vagy 3x+2y \u2014 tagonként egy változó, zárójelek és hatványok nélkül." };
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
            steps.push("Csoportosítsa az egynemű tagokat \u2014 azokat, amelyeknek pontosan ugyanaz a változórésze.");
            steps.push("Adja össze az együtthatókat minden csoportban, és hagyja a változórészt változatlanul.");
            if (keys.length < combined) steps.push("Azok a csoportok, amelyek összege nulla, teljesen kiesnek.");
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
          sentenceText: r.typed + " egyszerűsítve: " + r.result + ". Az alábbi lépések pontosan megmutatják, hogyan jutunk ide \u2014 semmi sincs kerekítve vagy elrejtve."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Egyszerűsítve: " + r.result;
        ctx.legendB.textContent = "Ön ezt írta: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Sáv az egyszerűsített eredményhez: " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Lépés " + (ix + 1), s]; });
        rows.push([r.kindLabel + " a legegyszerűbb alakban (az Ön eredménye)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Kezdő összeg", min: 0 }, { id: "contribution", label: "Éves hozzájárulás", min: 0 }, { id: "years", label: "Évek", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Feltételezett éves indexhozam", min: -100, max: 100 }, { id: "cap", label: "Felső korlát", min: 0, max: 100 }, { id: "floor", label: "Alsó korlát", min: 0, max: 100 }, { id: "participation", label: "Részvételi arány", min: 0, max: 1000 }],
          "Írja be a kezdő összeget, az éves hozzájárulást, az éveket és a jóváírási szabályokat, és a szemléltetett érték itt jelenik meg \u2014 gomb nélkül.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Az alsó korlát nem lehet a felső korlát felett. Csökkentse az alsó korlátot vagy emelje a felső korlátot, és a szemléltetés itt jelenik meg." };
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
          sentenceText: "Jóváírt kamatlábbal: " + fmtPct(r.credited) + " évente, " + fmtNum(r.principal, 2) + " plusz " + fmtNum(r.contrib, 2) +
            " évente erre nő: " + fmtNum(r.value, 2) + " ennyi idő alatt: " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") +
            ". Ez annak szemléltetése, hogyan működik az indexhez kötött jóváírás \u2014 nem kötvényajánlat és nem biztosítási tanácsadás."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Jóváírt növekedés: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Az Ön által befizetett pénz: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Sáv, amely a jóváírt növekedést mutatja: " + fmtNum(r.growth, 2) + " a végső értékből " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Kezdő összeg", fmtNum(r.principal, 2)],
          ["Hozzáadott hozzájárulások", fmtNum(r.paidIn - r.principal, 2)],
          ["Összesen befizetett", fmtNum(r.paidIn, 2)],
          ["Jóváírt növekedés", fmtNum(r.growth, 2)],
          ["Jóváírt kamatláb minden évben", fmtPct(r.credited)],
          ["Végső érték (az Ön eredménye)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Írja be a célösszeget és az ismert adatokat, válassza ki, mit kell megoldani, és a hiányzó adat itt jelenik meg \u2014 gomb nélkül.";
        var gF = readNums(v, [{ id: "futureValue", label: "Cél jövőbeli érték", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Éves kamatláb", min: 0, max: 100 }, { id: "years", label: "Évek", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Kezdő összeg", min: 0, allowZero: false }, { id: "years", label: "Évek", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Kezdő összeg", min: 0, allowZero: false }, { id: "rate", label: "Éves kamatláb", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Nulla kamatlábbal a pénz sosem nő, így az idő nem számítható ki. Adjon meg nullánál nagyobb kamatlábat." };
        if (fv <= p) return { state: "invalid", message: "A cél nem haladja meg a kezdő összeget, így nincs növekedési idő, amit ki lehetne számítani. Adjon meg a kezdő összegnél nagyobb célt." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "évente egyszer" : r.n + " alkalommal évente";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Ahhoz, hogy elérje: " + fmtNum(r.fv, 2) + " ennyi idő alatt: " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") + " kamatlábbal: " + fmtPct(r.rate) +
            " a year,, kamatos kamattal " + nText + ", ezzel kell kezdenie: " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " erre nő: " + fmtNum(r.fv, 2) + " ennyi idő alatt: " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") +
            " csak akkor, ha az éves kamatláb " + fmtPct(r.rate) + ",, kamatos kamattal " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " számára szükséges " + fmtNum(r.years, 2) + " év, hogy erre nőjön: " + fmtNum(r.fv, 2) + " kamatlábbal: " + fmtPct(r.rate) +
            " a year,, kamatos kamattal " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Kezdő összeg (az Ön eredménye): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Cél jövőbeli érték: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Sáv, amely a kezdő összeget mutatja: " + fmtNum(r.principal, 2) + " a cél jövőbeli értékből " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Szükséges növekedés: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Kezdő összeg: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Sáv, amely a szükséges növekedést mutatja: " + fmtNum(r.fv - r.principal, 2) + " a cél jövőbeli értékből " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Cél jövőbeli érték", fmtNum(r.fv, 2)],
          ["Kezdő összeg" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Éves kamatláb" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Évek" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Kamatozás", r.n === 1 ? "Évente egyszer" : r.n + " alkalommal évente"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Kezdő összeg", min: 0 }, { id: "rate", label: "Éves kamatláb", min: 0, max: 100 }, { id: "years", label: "Évek", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Minden időszakban kivett összeg", min: 0 }],
          "Írja be a kezdő összeget, az éves kamatlábat, az éveket és a kivett összeget, és a megmaradó egyenleg itt jelenik meg \u2014 gomb nélkül.");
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
        var freq = r.n === 1 ? "minden évben" : r.n === 2 ? "minden félévben" : r.n === 4 ? "minden negyedévben" : r.n === 12 ? "minden hónapban" : "minden időszakban";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " kamatlábbal: " + fmtPct(r.rate) + " évente, kivonással: " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", elfogy ebben az évben: " + Math.ceil(r.depPeriod / r.n) + " \u2014 ezután már nincs mit kivenni. Összesen kivett: " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " kamatlábbal: " + fmtPct(r.rate) + " évente, kivonással: " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", megmarad: " + fmtNum(r.value, 2) + " után: " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "év", "év") +
            ". Kivett összesen: " + fmtNum(r.totW, 2) + " útközben.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Megkeresett kamat: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Kezdő összeg: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Sáv, amely a megkeresett kamatot mutatja: " + fmtNum(r.totI, 2) + " egy ekkora kezdő összeggel szemben: " + fmtNum(r.principal, 2));
        var rows = [
          ["Kezdő összeg", fmtNum(r.principal, 2)],
          ["Megkeresett kamat", fmtNum(r.totI, 2)],
          ["Összesen kivéve", fmtNum(r.totW, 2)],
          ["Végső egyenleg (az Ön eredménye)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["A pénz elfogy", "Év: " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Életkor években", min: 10, max: 100 }, { id: "weight", label: "Testsúly kilogrammban", min: 30, max: 300 }, { id: "height", label: "Magasság centiméterben", min: 100, max: 250 }],
          "Írja be az életkorát, testsúlyát és magasságát, és a metabolikus életkora itt jelenik meg \u2014 gomb nélkül.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "A \u201Ctestzsírnak\u201D 1 és 70 közötti százaléknak kell lennie, vagy hagyja üresen a mezőt. Ellenőrizze az adatot, és próbálja újra." };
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
        var diffText = diff === 0 ? "ugyanannyi, mint a valós életkora" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " évvel " : " évvel ") + (diff > 0 ? "idősebb a valós életkoránál" : "fiatalabb a valós életkoránál");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "A nyugalmi égetése (BMR) körülbelül " + fmtNum(r.bmr, 0) + " kalória naponta. A Mifflin-St Jeor életkor-görbén ez egy " +
            fmtNum(r.value, 0) + " éves, az Ön testalkatával rendelkező személy égetése, tehát a metabolikus életkora körülbelül " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Ez csak becslés, nem orvosi mérés."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolikus életkor: " + fmtNum(r.value, 0) + " év";
        ctx.legendB.textContent = "Az Ön valós életkora: " + fmtNum(r.age, 0) + " év";
        ctx.bar.setAttribute("aria-label", "Sáv, amely a metabolikus életkort mutatja: " + fmtNum(r.value, 0) + " 90 éves skálán");
        renderTable(ctx.breakBody, [
          ["Az Ön valós életkora", fmtNum(r.age, 0) + " év"],
          ["Nyugalmi égetés (BMR)", fmtNum(r.bmr, 0) + " kalória naponta"],
          ["BMR módszer", r.method === "katch" ? "Katch-McArdle (a testzsírját használja)" : "Mifflin-St Jeor egyenlet"],
          ["Metabolikus életkor (az Ön eredménye)", fmtNum(r.value, 0) + " év"],
          ["A valós életkorához képest", diff === 0 ? "Ugyanannyi" : Math.abs(diff) + (Math.abs(diff) === 1 ? " évvel " : " évvel ") + (diff > 0 ? "older" : "younger")]
        ]);
      }
    };

