ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Ang isa sa mga petsa ay hindi tunay na petsa sa kalendaryo. Piliin ang parehong petsa mula sa mga calendar box." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Ang petsa ng kapanganakan ay dapat nasa 1900 o mas huli. Pakipili ng mas huling petsa." };
if (asof < dob) return { state: "invalid", message: "Ang petsa ng kapanganakan ay pagkatapos ng petsang sinusukat mo. Pumili ng petsa ng kapanganakan na nasa petsang iyon o bago ito." };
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
return r.years + (r.years === 1 ? " taon, " : " taon, ") + r.months + (r.months === 1 ? " buwan, " : " buwan, ") + r.days + (r.days === 1 ? " araw" : " araw");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " taon, " : " taon, ") + r.months + (r.months === 1 ? " buwan, " : " buwan, ") + r.days + (r.days === 1 ? " araw" : " araw");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Ang iyong edad ay " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " araw sa kabuuan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Edad: " + text;
ctx.legendB.textContent = "Kabuuang araw na nabuhay: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng edad sa taon " + r.years + " sa scale hanggang 100");
renderTable(ctx.breakBody, [
["Edad (ang iyong resulta)", text],
["Kabuuang buwan", fmtNum(r.totalMonths, 0)],
["Kabuuang linggo", fmtNum(r.totalWeeks, 0)],
["Kabuuang araw", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Presyo ng kotse", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Interest rate", min: 0, max: 100 }, { id: "years", label: "Term sa taon", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Hindi maaaring mas mataas ang deposito kaysa sa presyo ng kotse. Pakibaba ang deposito o pataasin ang presyo." };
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
sentenceText: "Ang iyong buwanang bayad ay " + fmtNum(r.value, 2) + " para sa paghiram ng " + fmtNum(r.borrowed, 2) +
" (isang kotseng nagkakahalaga ng " + fmtNum(r.price, 2) + " bawas ang deposito na " + fmtNum(r.deposit, 2) + ") sa loob ng " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " sa " + fmtNum(r.rate, 2) + "% sa isang taon, sa sarili mong currency."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kabuuang interes: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Halagang hiniram: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuang interes " + fmtNum(r.interest, 2) + " mula sa kabuuang binayaran " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Presyo ng kotse", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Halagang hiniram", fmtNum(r.borrowed, 2)],
["Buwanang bayad (ang iyong resulta)", fmtNum(r.value, 2)],
["Kabuuang interes", fmtNum(r.interest, 2)],
["Kabuuang binayaran sa loob ng " + fmtNum(r.years, 0) + " taon", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Ang taas sa sentimetro ay dapat nasa pagitan ng 50 at 250. Pakilagay ng taas sa saklaw na iyon." };
if (w < 10 || w > 400) return { state: "invalid", message: "Ang timbang sa kilograms ay dapat nasa pagitan ng 10 at 400. Pakilagay ng timbang sa saklaw na iyon." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Ang taas sa pulgada ay dapat nasa pagitan ng 20 at 100. Pakilagay ng taas sa saklaw na iyon." };
if (w < 22 || w > 880) return { state: "invalid", message: "Ang timbang sa pounds ay dapat nasa pagitan ng 22 at 880. Pakilagay ng timbang sa saklaw na iyon." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "isang malusog na timbang" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Ang iyong BMI ay " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Ang iyong BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Malusog na timbang para sa iyong taas: " + fmtNum(r.low, 1) + " sa " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng iyong BMI " + fmtNum(r.value, 1) + " sa scale hanggang 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " sa")],
["BMI (ang iyong resulta)", fmtNum(r.value, 1)],
["Category", r.cat],
["Saklaw ng malusog na timbang para sa iyong taas", fmtNum(r.low, 1) + " sa " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Timbang sa kilograms", min: 30, max: 300 }, { id: "height", label: "Taas sa sentimetro", min: 100, max: 250 }, { id: "age", label: "Edad sa taon", min: 10, max: 100 }],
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
sentenceText: "Ang iyong basal metabolic rate (BMR) ay mga " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " calories sa isang araw";
ctx.legendB.textContent = "Araw-araw na pangangailangan sa light activity: " + fmtNum(Math.round(r.value * 1.375), 0) + " calories";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng BMR " + fmtNum(r.value, 0) + " sa scale hanggang 3,000");
renderTable(ctx.breakBody, [
["BMR sa pahinga (ang iyong resulta)", fmtNum(r.value, 0) + " calories sa isang araw"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calories sa isang araw"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calories sa isang araw"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calories sa isang araw"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Timbang sa kilograms", min: 30, max: 300 }, { id: "height", label: "Taas sa sentimetro", min: 100, max: 250 }, { id: "age", label: "Edad sa taon", min: 10, max: 100 }],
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
sentenceText: "Ang iyong araw-araw na pangangailangan sa calorie (TDEE) ay mga " + fmtNum(r.value, 0) + " calories sa isang araw. Iyan ang iyong resting burn na " +
fmtNum(r.bmr, 0) + " calories na pinarami ng activity factor na " + r.act + ". Ito ay gabay lamang, hindi diet plan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Araw-araw na calories (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Resting burn (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng daily calories " + fmtNum(r.value, 0) + " sa scale hanggang 4,000");
renderTable(ctx.breakBody, [
["Resting burn (BMR)", fmtNum(r.bmr, 0) + " calories sa isang araw"],
["Activity factor", String(r.act)],
["Araw-araw na calories, TDEE (ang iyong resulta)", fmtNum(r.value, 0) + " calories sa isang araw"],
["Para magbawas ng mga kalahating kilo sa isang linggo", fmtNum(r.value - 500, 0) + " calories sa isang araw"],
["Para dahan-dahang tumaba", fmtNum(r.value + 500, 0) + " calories sa isang araw"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0 }, { id: "rate", label: "Taunang interest rate", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " ay lumalaki sa " + fmtNum(r.value, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" sa " + fmtNum(r.rate, 2) + "% sa isang taon, compounded " + (r.n === 1 ? "isang beses sa isang taon" : r.n + " beses sa isang taon") + ", sa sarili mong currency."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interes na kinita: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Panimulang halaga: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kinita na interes " + fmtNum(r.interest, 2) + " mula sa future value " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Panimulang halaga", fmtNum(r.principal, 2)],
["Interes na kinita", fmtNum(r.interest, 2)],
["Future value (ang iyong resulta)", fmtNum(r.value, 2)],
["Effective yearly rate", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Ang isa sa mga petsa ay hindi tunay na petsa sa kalendaryo. Piliin ang parehong petsa mula sa mga calendar box." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Ang parehong petsa ay dapat nasa pagitan ng 1900 at 2100. Pakipili ng mga petsa sa loob ng saklaw na iyon." };
}
var g = readNums(v, [{ id: "days", label: "Bilang ng mga araw", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " araw" : " araw"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " araw" : " araw");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " araw bago ang " : fmtNum(r.days, 0) + " araw pagkatapos ng ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Mayroong " + betweenText + " sa pagitan ng " + fmtDateLong(r.start) + " sa " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " ay " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Mga araw sa pagitan ng mga petsa: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + betweenText + " sa scale hanggang isang taon");
renderTable(ctx.breakBody, [
["Mga araw sa pagitan ng dalawang petsa (ang iyong resulta)", betweenText],
[fmtNum(r.days, 0) + " araw pagkatapos ng " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " araw bago ang " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Ang sale price ay " + fmtNum(r.value, 2) + " pagkatapos mag-ipon ng " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% na diskwento sa presyo ng " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Sale price: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Nakakatipid ka: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng sale price " + fmtNum(r.value, 2) + " mula sa buong presyo " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Buong presyo", fmtNum(r.price, 2)],
["Diskwento (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Nakakatipid ka", fmtNum(r.saved, 2)],
["Sale price (ang iyong resulta)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Unang numero sa itaas", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Unang numero sa ibaba", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Pangalawang numero sa itaas", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Pangalawang numero sa ibaba", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Hindi maaaring magkaroon ng zero sa ibaba ang isang fraction. Palitan ang anumang zero sa ibaba ng ibang numero." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Ang mga fraction ay nangangailangan ng buong numero sa itaas at ibaba. Mag-type ng buong numero, halimbawa 1 over 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Hindi ka maaaring maghati sa fraction na nagkakahalaga ng zero. Palitan ang pangalawang fraction ng isa na hindi zero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (mga " + fmtNum(r.value, 2) + " bilang decimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Sagot: " + frac;
ctx.legendB.textContent = "Bilang decimal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng sagot " + frac + " bilang bahagi ng 1");
renderTable(ctx.breakBody, [
["Unang fraction", r.n1 + "/" + r.d1],
["Pangalawang fraction", r.n2 + "/" + r.d2],
["Sagot bilang fraction (ang iyong resulta)", frac],
["Sagot bilang decimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("AUD", r.value) + " sa isang taon sa sahod na " + fmtMoney("AUD", r.salary) +
", na kinalkula nang walang deductions o offsets na inaangkin. Hindi kasama ang Medicare levy."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Tax-free threshold: A$18,200";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("AUD", r.value) + " mula sa sahod " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("AUD", r.salary)],
["Tax-free threshold", "A$18,200"],
["Income tax (ang iyong resulta)", fmtMoney("AUD", r.value)],
["Income tax sa isang buwan", fmtMoney("AUD", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong federal income tax ay " + fmtMoney("CAD", r.value) + " sa isang taon sa sahod na " + fmtMoney("CAD", r.salary) +
", pagkatapos ng basic personal amount credit na " + fmtMoney("CAD", r.credit) + ". Hindi kasama ang provincial tax."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal income tax: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Basic personal amount: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng federal income tax " + fmtMoney("CAD", r.value) + " mula sa sahod " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("CAD", r.salary)],
["Buwis sa mga bracket, bago ang credits", fmtMoney("CAD", r.gross)],
["Basic personal amount", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federal income tax (ang iyong resulta)", fmtMoney("CAD", r.value)],
["Federal tax sa isang buwan", fmtMoney("CAD", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }, { id: "code", label: "Numero ng tax code", min: 0, max: 9999 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("GBP", r.value) + " sa isang taon sa sahod na " + fmtMoney("GBP", r.salary) +
", pagkatapos ng personal allowance na " + fmtMoney("GBP", r.pa) + " sa tax code " + fmtNum(r.code, 0) + "L. Hindi kasama ang National Insurance."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Taxable income: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("GBP", r.value) + " mula sa sahod " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("GBP", r.salary)],
["Personal allowance", "\u2212" + fmtMoney("GBP", r.pa)],
["Taxable income", fmtMoney("GBP", r.taxable)],
["Income tax (ang iyong resulta)", fmtMoney("GBP", r.value)],
["Income tax sa isang buwan", fmtMoney("GBP", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong federal income tax ay " + fmtMoney("USD", r.value) + " sa isang taon sa sahod na " + fmtMoney("USD", r.salary) +
", pagkatapos ng " + fmtMoney("USD", r.ded) + " standard deduction. Hindi kasama ang state tax at FICA."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal income tax: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Taxable income: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng federal income tax " + fmtMoney("USD", r.value) + " mula sa sahod " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("USD", r.salary)],
["Standard deduction", "\u2212" + fmtMoney("USD", r.ded)],
["Taxable income", fmtMoney("USD", r.taxable)],
["Federal income tax (ang iyong resulta)", fmtMoney("USD", r.value)],
["Federal tax sa isang buwan", fmtMoney("USD", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominal yearly rate", min: 0, max: 100 }],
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
sentenceText: "Ang taunang yield (APY) ay " + fmtPct(r.value) + " para sa nominal rate na " + fmtNum(r.rate, 2) +
"% sa isang taon na compounded " + (r.n === 1 ? "isang beses sa isang taon" : r.n + " beses sa isang taon") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominal rate: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng taunang yield " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominal yearly rate", fmtPct(r.rate)],
["Mga beses na compounded sa isang taon", String(r.n)],
["Taunang yield, APY (ang iyong resulta)", fmtPct(r.value)],
["Kung ano ang kinalalabasan ng 100 sa isang taon", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Halaga ng loan", min: 0 }, { id: "rate", label: "Interest rate", min: 0, max: 100 }, { id: "years", label: "Term sa taon", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ang iyong buwanang bayad ay " + fmtNum(r.value, 2) + " para sa loan na " + fmtNum(r.loan, 2) +
" sa loob ng " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " sa " + fmtNum(r.rate, 2) + "% sa isang taon, sa sarili mong currency."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kabuuang interes: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Halagang hiniram: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuang interes " + fmtNum(r.interest, 2) + " mula sa kabuuang binayaran " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Halagang hiniram", fmtNum(r.loan, 2)],
["Buwanang bayad (ang iyong resulta)", fmtNum(r.value, 2)],
["Kabuuang interes", fmtNum(r.interest, 2)],
["Kabuuang binayaran sa loob ng " + fmtNum(r.years, 0) + " taon", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Halaga ng loan", min: 0 }, { id: "rate", label: "Interest rate", min: 0, max: 100 }, { id: "years", label: "Term sa taon", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ang iyong buwanang bayad ay " + fmtMoney(cur, r.value) + " para sa loan na " + fmtMoney(cur, r.loan) +
" sa loob ng " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " sa " + fmtNum(r.rate, 2) + "% sa isang taon."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kabuuang interes: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuang interes " + fmtMoney(cur, r.interest) + " mula sa kabuuang binayaran " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Halaga ng loan", fmtMoney(cur, r.loan)],
["Buwanang bayad (ang iyong resulta)", fmtMoney(cur, r.value)],
["Kabuuang interes", fmtMoney(cur, r.interest)],
["Kabuuang binayaran sa loob ng " + fmtNum(r.years, 0) + " taon", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " pagtaas" : (r.value < 0 ? " pagbaba" : " walang pagbabago");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "isang pagtaas" : (r.value < 0 ? "isang pagbaba" : "walang pagbabago");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Mula sa " + fmtNum(r.a, 2) + " sa " + fmtNum(r.b, 2) + " ay " + word + " ng " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Bagong halaga: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Sinukat laban sa mas malaki sa dalawang halaga";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng bagong halaga " + fmtNum(r.b, 2) + " laban sa lumang halaga " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Lumang halaga", fmtNum(r.a, 2)],
["Bagong halaga", fmtNum(r.b, 2)],
["Pagkakaiba (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Sukli (ang iyong resulta)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% ng " + fmtNum(r.b, 2) + " ay " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Ang iyong resulta: " + fmtNum(part, 2);
ctx.legendB.textContent = "Ang natitira: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + fmtNum(part, 2) + " mula sa " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% ng " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% ng " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% ng " + fmtNum(r.b, 2) + " (ang iyong resulta)", fmtNum(part, 2)],
["Ano ang natitira (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Buong numero", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Kasalukuyang ipon", min: 0 }, { id: "monthly", label: "Buwanang ipon", min: 0 }, { id: "rate", label: "Taunang growth rate na inaasahan mo", min: 0, max: 100 }, { id: "years", label: "Mga taon hanggang sa pagreretiro", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Maaaring nagkakahalaga ang iyong ipon ng " + fmtNum(r.value, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" kung lumalaki sila sa " + fmtNum(r.rate, 2) + "% sa isang taon at makakatipid ka ng " + fmtNum(r.monthly, 2) +
" sa isang buwan, sa sarili mong currency. Ang growth rate ay sarili mong palagay, hindi pangako."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Paglago: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Ano ang ibinabayad mo: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng paglago " + fmtNum(r.growth, 2) + " mula sa inaasahang pot " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Kasalukuyang ipon", fmtNum(r.current, 2)],
["Buwanang ipon", fmtNum(r.monthly, 2)],
["Kabuuang ibinabayad mo", fmtNum(r.paid, 2)],
["Paglago sa " + fmtNum(r.rate, 2) + "% sa isang taon", fmtNum(r.growth, 2)],
["Inaasahang pot (ang iyong resulta)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }, { id: "hours", label: "Mga oras kada linggo", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Mga linggong nagtrabaho sa isang taon", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Ang iyong hourly rate ay " + fmtNum(r.value, 2) + " para sa taunang sahod na " + fmtNum(r.salary, 2) +
" sa " + fmtNum(r.hours, 0) + " oras sa isang linggo para sa " + fmtNum(r.weeks, 0) + " linggo sa isang taon, sa sarili mong currency."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Hourly rate: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Mga oras sa isang taon: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng hourly rate " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Taunang sahod", fmtNum(r.salary, 2)],
["Mga oras kada linggo", fmtNum(r.hours, 0)],
["Mga linggo sa isang taon", fmtNum(r.weeks, 0)],
["Mga oras sa isang taon", fmtNum(r.hoursYear, 0)],
["Hourly rate (ang iyong resulta)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Presyo bago ang buwis", min: 0 }, { id: "rate", label: "Sales tax rate", min: 0, max: 100 }],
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
sentenceText: "Ang kabuuang babayaran ay " + fmtNum(r.value, 2) + ": ang presyo ng " + fmtNum(r.price, 2) + " plus sales tax na " +
fmtNum(r.tax, 2) + " sa " + fmtNum(r.rate, 2) + "%, sa sarili mong currency."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Sales tax: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Presyo bago ang buwis: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng sales tax " + fmtNum(r.tax, 2) + " mula sa kabuuan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Presyo bago ang buwis", fmtNum(r.price, 2)],
["Sales tax rate", fmtNum(r.rate, 2) + "%"],
["Sales tax", fmtNum(r.tax, 2)],
["Kabuuang babayaran (ang iyong resulta)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Target amount", min: 0, allowZero: false }, { id: "years", label: "Mga taon para mag-ipon", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Taunang interest rate", min: 0, max: 100 }],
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
sentenceText: "Mag-ipon ng " + fmtNum(r.value, 2) + " sa isang buwan para sa " + fmtNum(r.months, 0) + " buwan para maabot ang " +
fmtNum(r.target, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " sa " + fmtNum(r.rate, 2) + "% sa isang taon, sa sarili mong currency."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Ibinabayad mo: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Ang interes ay nagdaragdag ng: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng iyong binabayaran sa " + fmtNum(r.paid, 2) + " mula sa target " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Target amount", fmtNum(r.target, 2)],
["Buwanang ipon (ang iyong resulta)", fmtNum(r.value, 2)],
["Mga buwan ng pag-iipon", fmtNum(r.months, 0)],
["Kabuuang ibinabayad mo", fmtNum(r.paid, 2)],
["Interes na kinita sa daan", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Masyadong mahaba ang sum na iyan. Panatilihin ito sa ilalim ng 200 character." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Hindi makalkula ang sum na iyan: " + (e && e.message ? e.message : "suriin ang mga bracket at simbolo.") + " Ang mga anggulo ay nasa degrees, at ang % ay nangangahulugang porsyento (ang 50% ay 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Masyadong malaki ang sum na iyan para ipakita bilang numero. Subukan ang mas maliliit na numero." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Ang mga anggulo ay nasa degrees, at ang sagot ay ni-round half-up sa 10 decimal places."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Sagot: " + fmtSci(r.value);
ctx.legendB.textContent = "Kabuuan: " + r.expr;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng sagot " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Sagot (ang iyong resulta)", fmtSci(r.value)],
["Sagot sa 2 decimal places", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0 }, { id: "rate", label: "Taunang interest rate", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Ang kabuuan ay " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" ng simple interest sa " + fmtNum(r.rate, 2) + "% sa isang taon para sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", sa sarili mong currency."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interes na kinita: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Panimulang halaga: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng interes " + fmtNum(r.interest, 2) + " mula sa kabuuan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Panimulang halaga", fmtNum(r.principal, 2)],
["Simple interest", fmtNum(r.interest, 2)],
["Kabuuang halaga (ang iyong resulta)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Ang standard deviation ay nangangailangan ng hindi bababa sa dalawang numero. Mag-type ng dalawa o higit pang numero, na pinaghihiwalay ng mga kuwit." };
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
sentenceText: "Ang standard deviation ng iyong " + r.nums.length + " numero ay " + fmtNum(r.value, 4) +
" (standard deviation ng populasyon, na kinalkula mula sa average ng " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standard deviation: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Average: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng standard deviation " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Ilang numero", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standard deviation (ang iyong resulta)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("AUD", r.value) + " sa isang taon (" + fmtMoney("AUD", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("AUD", r.salary) + " pagkatapos ng income tax at ng Medicare levy. Nagbabayad din ang iyong employer ng " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Buwis at levy na ibinawas: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("AUD", r.value) + " mula sa sahod " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("AUD", r.salary)],
["Income tax", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare levy (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("AUD", r.value)],
["Take-home pay sa isang buwan", fmtMoney("AUD", r.monthly)],
["Super na binayaran ng iyong employer (12%, bukod pa)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("CAD", r.value) + " sa isang taon (" + fmtMoney("CAD", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("CAD", r.salary) + " pagkatapos ng federal income tax, CPP at EI. Hindi kasama ang provincial tax, at hindi sakop ang Quebec."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Federal tax, CPP at EI na ibinawas: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("CAD", r.value) + " mula sa sahod " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("CAD", r.salary)],
["Federal income tax", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (pangalawang karagdagang contribution)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Employment Insurance (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("CAD", r.value)],
["Take-home pay sa isang buwan", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }, { id: "code", label: "Numero ng tax code", min: 0, max: 9999 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("GBP", r.value) + " sa isang taon (" + fmtMoney("GBP", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("GBP", r.salary) + " pagkatapos ng income tax at National Insurance, sa tax code " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Buwis at National Insurance na ibinawas: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("GBP", r.value) + " mula sa sahod " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("GBP", r.salary)],
["Income tax", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Class 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("GBP", r.value)],
["Take-home pay sa isang buwan", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("USD", r.value) + " sa isang taon (" + fmtMoney("USD", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("USD", r.salary) + " pagkatapos ng federal income tax at FICA. Hindi kasama ang state tax."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Buwis at FICA na ibinawas: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("USD", r.value) + " mula sa sahod " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("USD", r.salary)],
["Federal income tax", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus dagdag na 0.9% kung naaangkop)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("USD", r.value)],
["Take-home pay sa isang buwan", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Ang isa sa mga oras ay hindi wasto. Ang oras ay 0 hanggang 23 at ang minuto ay 0 hanggang 59." };
var g = readNums(v, [{ id: "hours", label: "Mga oras na idadagdag o ibabawas", min: 0, max: 23 }, { id: "minutes", label: "Mga minutong idadagdag o ibabawas", min: 0, max: 59 }],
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
sentenceText: "Ang oras sa pagitan ng " + fmtClock(r.start) + " sa " + fmtClock(r.end) + " ay " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " ay " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Oras sa pagitan ng dalawang oras: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + durText + " mula sa isang buong araw");
renderTable(ctx.breakBody, [
["Oras sa pagitan ng dalawang oras (ang iyong resulta)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " minus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Kabuuang bill", min: 0 }, { id: "tip", label: "Porsyento ng tip", min: 0, max: 100 }, { id: "people", label: "Bilang ng mga tao", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Ang bawat isa sa " + fmtNum(r.people, 0) + " tao ang nagbabayad ng " + fmtNum(r.value, 2) + ": ang bill na " + fmtNum(r.bill, 2) +
" plus tip na " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) ay " + fmtNum(r.total, 2) + " sa kabuuan, sa sarili mong currency."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Bawat tao ay nagbabayad: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tip: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng tip " + fmtNum(r.tipAmt, 2) + " mula sa kabuuan " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tip (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Kabuuang babayaran", fmtNum(r.total, 2)],
["Bilang ng mga tao", fmtNum(r.people, 0)],
["Bawat tao ay nagbabayad (ang iyong resulta)", fmtNum(r.value, 2)],
["Tip kada tao", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT rate", min: 0, max: 100 }],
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
? "Ang presyo na walang VAT ay " + fmtNum(r.net, 2) + ": ang VAT sa loob ng " + fmtNum(r.gross, 2) + " sa " + fmtNum(r.rate, 2) + "% ay " + fmtNum(r.vat, 2) + "."
: "Ang presyo na may VAT ay " + fmtNum(r.gross, 2) + ": VAT na " + fmtNum(r.vat, 2) + " sa " + fmtNum(r.rate, 2) + "% sa " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Net price: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng VAT " + fmtNum(r.vat, 2) + " mula sa gross price " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Net price (walang VAT)", fmtNum(r.net, 2)],
["VAT sa " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Gross price (may VAT)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " ay " + fmtPct(r.value) + " ng " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Ang bahagi: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Ang natitira sa kabuuan: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + fmtNum(r.a, 2) + " bilang " + fmtPct(r.value) + " ng " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Buong numero", fmtNum(r.b, 2)],
["Bahagi (ang iyong resulta)", fmtPct(r.value)],
["Natitira sa kabuuan (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Bilang ng shares", min: 0, allowZero: false }, { id: "price", label: "Presyo ng share", min: 0, allowZero: false }, { id: "div", label: "Taunang dibidendo bawat share", min: 0 }, { id: "divgrowth", label: "Paglago ng dibidendo bawat taon", min: -90, max: 100 }, { id: "pricegrowth", label: "Paglago ng presyo ng share bawat taon", min: -90, max: 100 }, { id: "years", label: "Mga taon", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Rate ng buwis sa dibidendo", min: 0, max: 100 }],
          "Ilagay ang shares, presyo, dibidendo at mga taon at lilitaw dito ang projection \u2014 walang button na pipindutin.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "Ang \u201CMga taon\u201D ay dapat buong bilang ng taon, dahil ang mga dibidendo dito ay binabayaran isang beses bawat taon. Maglagay ng buong bilang." };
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
          sentenceText: fmtNum(r.startShares, 2) + " shares na binili sa halagang " + fmtNum(r.startValue, 2) + " ay maaaring nagkakahalaga ng " + fmtNum(r.value, 2) +
            " pagkalipas ng " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "taon", "taon") + " taon, na nagbabayad ng " + fmtNum(r.totalDiv, 2) +
            " na dibidendo pagkatapos ng buwis sa daan, sa iyong sariling pera. Ang mga dibidendo at presyo ay iyong sariling mga palagay, hindi isang pangako."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Paglago sa halaga: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Simulang halaga: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng paglago sa halaga " + fmtNum(growth, 2) + " mula sa huling halaga " + fmtNum(r.value, 2));
        var rows = [
          ["Simulang halaga (" + fmtNum(r.startShares, 2) + " shares sa " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Kabuuang mga dibidendong natanggap (pagkatapos ng buwis)", fmtNum(r.totalDiv, 2)],
          ["Shares sa dulo", fmtNum(r.endShares, 2)],
          ["Presyo ng share sa dulo", fmtNum(r.endPrice, 2)],
          ["Huling halaga ng portfolio (iyong resulta)", fmtNum(r.value, 2)],
          ["Kita sa dibidendo sa huling taon (bago ang buwis)", fmtNum(r.finalYearDiv, 2)],
          ["Yield on cost (dibidendo ng huling taon \u00F7 simulang halaga)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Taon " + row.year + " dibidendo (pagkatapos ng buwis)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Taunang dibidendo bawat share", min: 0 }, { id: "price", label: "Presyo ng share", min: 0, allowZero: false }],
          "Ilagay ang taunang dibidendo bawat share at ang presyo ng share at lilitaw dito ang yield \u2014 walang button na pipindutin.");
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
          sentenceText: "Ang dibidendo na " + fmtNum(r.div, 2) + " bawat taon sa isang share na may presyong " + fmtNum(r.price, 2) +
            " ay may dividend yield na " + fmtPct(r.value) + ". Ang isang daang shares ay magbabayad ng " + fmtNum(r.yearly100, 2) +
            " bawat taon, mga " + fmtNum(r.monthly100, 2) + " bawat buwan, sa iyong sariling pera."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Dividend yield: " + fmtPct(r.value);
        ctx.legendB.textContent = "Presyo ng share: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng dividend yield na " + fmtPct(r.value) + " sa iskala hanggang 10%");
        var rows = [
          ["Taunang dibidendo bawat share", fmtNum(r.div, 2)],
          ["Presyo ng share", fmtNum(r.price, 2)],
          ["Dividend yield (iyong resulta)", fmtPct(r.value)],
          ["Taunang dibidendo mula sa 100 shares", fmtNum(r.yearly100, 2)],
          ["Karaniwang buwanang kita mula sa 100 shares", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dibidendo bawat share na kailangan para sa " + target + "% yield sa presyong ito", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Halaga ng dibidendo", min: 0, allowZero: false }],
          "Ilagay ang halaga ng dibidendo at piliin ang bansa at mga rate, at lilitaw dito ang buwis \u2014 walang button na pipindutin.");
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
            sentenceText: "Ang pederal na buwis ng US sa isang " + fmtNum(r.amount, 2) + " " + (r.qualified ? "Qualified" : "Non-qualified") +
              " dibidendo sa " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", kasama ang 3.8% net investment income tax," : "") +
              " ay " + fmtNum(r.tax, 2) + ", na nag-iiwan ng " + fmtNum(r.after, 2) + " pagkatapos ng buwis, sa US dollars. Hindi kasama ang buwis ng estado."
          });
          rows = [
            ["Halaga ng dibidendo", fmtNum(r.amount, 2)],
            ["Uri ng dibidendo", r.qualified ? "Qualified" : "Non-qualified"],
            ["Pederal na rate na pinili mo", fmtPct(r.rate)],
            ["Pederal na buwis sa rate na iyon", fmtNum(r.amount * r.rate / 100, 2)],
            ["Net investment income tax (3.8%)", fmtNum(r.niit, 2)],
            ["Kabuuang pederal na buwis (iyong resulta)", fmtNum(r.tax, 2)],
            ["Dibidendong natira pagkatapos ng buwis", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Ang pederal na buwis ng Canada sa isang " + fmtNum(r.amount, 2) + " " + (r.eligible ? "Eligible" : "Non-eligible") +
              " dibidendo sa " + fmtNum(r.crate, 2) + "% pederal na marginal rate ay " + fmtNum(r.tax, 2) +
              " pagkatapos ng pederal na dividend tax credit, na nag-iiwan ng " + fmtNum(r.after, 2) + " pagkatapos ng pederal na buwis, sa Canadian dollars. Hindi kasama ang buwis ng lalawigan at ang kredito ng lalawigan."
          });
          rows = [
            ["Halaga ng dibidendo", fmtNum(r.amount, 2)],
            ["Uri ng dibidendo", r.eligible ? "Eligible" : "Non-eligible"],
            ["Grossed-up (nabubuwisang) halaga", fmtNum(r.taxable, 2)],
            ["Pederal na buwis bago ang kredito", fmtNum(r.fed, 2)],
            ["Pederal na dividend tax credit", "\u2212" + fmtNum(r.credit, 2)],
            ["Netong pederal na buwis (iyong resulta)", fmtNum(r.tax, 2)],
            ["Dibidendong natira pagkatapos ng pederal na buwis", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Buwis: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Nananatili sa iyo: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng buwis na " + fmtNum(r.tax, 2) + " mula sa dibidendo na " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Presyo ng bangka", min: 0, allowZero: false },
          { id: "down", label: "Down payment", min: 0 },
          { id: "years", label: "Termino ng loan (taon)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Interest rate (APR)", min: 0, max: 40 }
        ], "Ilagay ang presyo ng bangka, down payment, termino at rate at lilitaw dito ang buwanang bayad — walang button na pipindutin.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "Ang “Termino ng loan (taon)” ay dapat buong bilang ng taon, tulad ng 5 o 10. Pakilagay ng buong bilang." };
        if (down >= price) return { state: "invalid", message: "Ang down payment ay dapat mas maliit kaysa presyo ng bangka, o wala nang uutangin. Pakilagay ng mas maliit na down payment." };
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
          sentenceText: "Ang pag-utang ng " + fmtNum(r.loan, 2) + " sa loob ng " + r.years + pluralWord(r.years, " taon", " taon") + " sa " + fmtNum(r.apr, 2) + "% ay nagkakahalaga ng " + fmtNum(r.value, 2) + " bawat buwan. Ang interes lamang ay umaabot sa " + fmtNum(r.totalInterest, 2) + ", kaya ang bangka ay nagkakahalaga ng " + fmtNum(r.totalCost, 2) + " lahat-lahat kasama ang iyong down payment."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Interes: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Loan na nabayaran: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita na ang interes ay " + fmtNum(ipct, 1) + " porsyento ng lahat ng binabayaran mo sa lender");
        var rows = [
          ["Presyo ng bangka", fmtNum(r.price, 2)],
          ["Down payment", fmtNum(r.down, 2)],
          ["Halagang inutang", fmtNum(r.loan, 2)],
          ["Buwanang bayad (iyong resulta)", fmtNum(r.value, 2)],
          ["Kabuuang interes sa loan", fmtNum(r.totalInterest, 2)],
          ["Kabuuan ng lahat ng bayad", fmtNum(r.totalPayments, 2)],
          ["Kabuuang gastos kasama ang down payment", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Balanseng natitira pagkatapos ng taon " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Halagang binili", min: 0, allowZero: false },
          { id: "rate", label: "Interest rate", min: 0, max: 20 },
          { id: "years", label: "Taong hinawakan", min: 0, allowZero: false, max: 30 }
        ], "Pumili ng series, ilagay ang halaga, ang rate at kung gaano katagal hahawakan ang bond at lilitaw dito ang halaga — walang button na pipindutin.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "Ang “Taong hinawakan” ay dapat buong half years (0.5, 1, 1.5, 2 …) dahil ang interes ng savings bond ay idinaragdag bawat anim na buwan. Pakiaayos ito." };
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
        var sentence = "Ang isang " + fmtNum(r.amount, 2) + " " + name + " bond na kumikita ng " + fmtNum(r.rate, 2) + "% ay magkakahalaga ng " + fmtNum(r.value, 2) + " pagkatapos ng " + fmtSci(r.years) + pluralWord(r.years, " taon", " taon") + " — " + fmtNum(r.interest, 2) + " niyon ay interes.";
        if (r.guaranteed) sentence += " Ginagamit ng figure ang garantiya ng Treasury na ang isang Series EE bond ay nagkakahalaga ng hindi bababa sa doble ng presyo ng pagbili nito sa 20 taon, dahil hindi ito mararating ng rate lamang.";
        if (r.penalty > 0) sentence += " Ang pag-cash in bago ang 5 taon ay magpapabawas ng huling 3 buwan ng interes, na magbibigay ng " + fmtNum(r.redeem, 2) + " sa halip.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Interes na kinita: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Inilagay mo: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita na ang interes ay " + fmtNum(ipct, 1) + " porsyento ng halaga ng bond");
        var rows = [
          ["Series ng bond", name],
          ["Halagang binili", fmtNum(r.amount, 2)],
          ["Interest rate na ginamit", fmtNum(r.rate, 2) + "%"],
          ["Taong hinawakan", fmtSci(r.years)],
          ["Interes na kinita", fmtNum(r.interest, 2)],
          ["Kasalukuyang halaga (iyong resulta)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-taong doubling guarantee na inilapat", "Oo — itinaas ang halaga sa " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Halaga kung i-cash in ngayon (3 buwan ng interes ang mawawala)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Presyo ng bahay", min: 0, allowZero: false },
          { id: "down", label: "Down payment", min: 0 },
          { id: "income", label: "Kita sa self-employment (2-taong average)", min: 0, allowZero: false },
          { id: "debts", label: "Buwanang utang", min: 0 },
          { id: "rate", label: "Interest rate", min: 0, max: 30 },
          { id: "years", label: "Termino ng loan (taon)", min: 0, allowZero: false, max: 40 }
        ], "Ilagay ang presyo ng bahay, down payment, ang iyong average na kita sa self-employment, mga utang, rate at termino at lilitaw dito ang bayad at mga ratio — walang button na pipindutin.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "Ang “Termino ng loan (taon)” ay dapat buong bilang ng taon, tulad ng 15 o 30. Pakilagay ng buong bilang." };
        if (down >= price) return { state: "invalid", message: "Ang down payment ay dapat mas maliit kaysa presyo ng bahay, o wala nang uutangin. Pakilagay ng mas maliit na down payment." };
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
          ? "Ang bayad na iyon ay nasa loob ng 28/43 guidance na karaniwang ginagamit ng mga lender."
          : "Ang bayad na iyon ay higit sa 28/43 guidance na karaniwang ginagamit ng mga lender — sa mga numerong ito ang pinakamalaking bayad sa loob ng guidance ay " + fmtNum(r.maxPmt, 2) + ", na sumusuporta sa isang bahay na humigit-kumulang " + fmtNum(r.maxPrice, 2) + " kasama ang iyong down payment.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Ang bayad sa " + fmtNum(r.loan, 2) + " sa " + fmtNum(r.rate, 2) + "% sa loob ng " + r.years + " taon ay " + fmtNum(r.value, 2) + " bawat buwan. Laban sa average na buwanang kita na " + fmtNum(r.mi, 2) + " iyon ay front-end ratio na " + fmtNum(r.front, 2) + "% at back-end ratio na " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Back-end ratio: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Karaniwang guidance limit: 43%";
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng back-end ratio na " + fmtNum(r.back, 2) + " porsyento laban sa 43 porsyentong guidance limit");
        renderTable(ctx.breakBody, [
          ["Presyo ng bahay", fmtNum(r.price, 2)],
          ["Down payment", fmtNum(r.down, 2)],
          ["Halagang inutang", fmtNum(r.loan, 2)],
          ["Buwanang bayad (iyong resulta)", fmtNum(r.value, 2)],
          ["Average na buwanang kita (2-taong average ÷ 12)", fmtNum(r.mi, 2)],
          ["Front-end ratio (bayad lamang)", fmtNum(r.front, 2) + "%"],
          ["Back-end ratio (bayad + utang)", fmtNum(r.back, 2) + "%"],
          ["Pinakamalaking bayad sa loob ng 28/43 guidance", fmtNum(r.maxPmt, 2)],
          ["Pinakamahal na bahay sa loob ng guidance (kasama ang iyong down payment)", fmtNum(r.maxPrice, 2)],
          ["Nasa loob ng 28/43 guidance?", r.within ? "Oo" : "Hindi"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Maglagay ng expression sa itaas — halimbawa 36/48, 7/4, 12:18 o 2x+3x — at lilitaw dito ang pinasimpleng anyo. Piliin muna kung anong uri ng expression ito." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” ay hindi fraction na mababasa ng tool na ito. Gamitin ang anyong top/bottom na may buong bilang, tulad ng 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Ang ibaba ng isang fraction ay hindi maaaring 0 — ang paghahati sa zero ay walang sagot. Pakipalitan ang bilang sa ibaba." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Ang greatest common divisor ng " + Math.abs(num) + " at " + den + " ay " + d + ".");
          if (d > 1) steps.push("Hatiin ang itaas at ibaba sa " + d + ": " + num + " \u00F7 " + d + " = " + rn + " at " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Walang common factor na higit sa 1 ang itaas at ibaba, kaya ang fraction ay nasa lowest terms na.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Fraction";
          } else {
            kindLabel = "Mixed number";
            if (rd === 1) { result = String(rn); steps.push("Ang ibaba ay eksaktong humahati sa itaas, kaya ang sagot ay ang buong bilang na " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Ang itaas ay mas maliit kaysa ibaba, kaya mananatili itong proper fraction: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Hatiin ang " + rn + " sa " + rd + ": iyon ay " + whole + " buo na may " + rem + " natitira, na nagbibigay ng mixed number na " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” ay hindi ratio na mababasa ng tool na ito. Gamitin ang anyong a:b, tulad ng 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” ay hindi ratio na mababasa ng tool na ito. Ang magkabilang panig ng a:b ay dapat mga bilang, tulad ng 12:18." };
          if (b === 0) return { state: "invalid", message: "Ang ikalawang bilang ng isang ratio ay hindi maaaring 0. Pakipalitan ito." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Ang ratio tool na ito ay gumagana sa positibong mga bilang. Pakialis ang minus sign." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("I-multiply ang magkabilang panig sa " + scale + " upang maalis ang mga decimal: " + ai + ":" + bi + ".");
          steps.push("Ang greatest common divisor ng " + ai + " at " + bi + " ay " + g2 + ".");
          if (g2 > 1) steps.push("Hatiin ang magkabilang panig sa " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " at " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Ratio";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” ay hindi algebraic fraction na mababasa ng tool na ito. Gamitin ang anyong 6x/9 — isang term sa ibabaw ng buong bilang." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Ang ibaba ng isang fraction ay hindi maaaring 0. Pakipalitan ito." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Ang tool na ito ay nagpapasimple ng whole-number coefficients. Pakigamit ng buong bilang sa harap ng variable." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Ang greatest common divisor ng " + ci + " at " + dn + " ay " + gg + ".");
            if (gg > 1) steps.push("Hatiin ang coefficient at ang ibaba sa " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " at " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” ay hindi expression na mababasa ng tool na ito. Gumamit ng mga term tulad ng 2x+3x o 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” ay hindi expression na mababasa ng tool na ito. Gumamit ng simpleng mga term tulad ng 2x+3x, 10x-4x o 3x+2y — isang variable bawat term, walang brackets o powers." };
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
            steps.push("Pagsama-samahin ang like terms — mga term na may eksaktong parehong variable part.");
            steps.push("Idagdag ang mga coefficient sa loob ng bawat grupo at panatilihing hindi nagbabago ang variable part.");
            if (keys.length < combined) steps.push("Ang mga grupong nagiging zero ay ganap na nawawala.");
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
          sentenceText: r.typed + " ay napapasimple sa " + r.result + ". Ipinapakita ng mga hakbang sa ibaba kung paano eksaktong nararating iyon — walang ni-round o itinago."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Pinasimple: " + r.result;
        ctx.legendB.textContent = "Inilagay mo: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Bar para sa pinasimpleng resulta na " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Hakbang " + (ix + 1), s]; });
        rows.push([r.kindLabel + " sa lowest terms (iyong resulta)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };



ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0 }, { id: "contribution", label: "Taunang kontribusyon", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Ipinapalagay na taunang index return", min: -100, max: 100 }, { id: "cap", label: "Cap", min: 0, max: 100 }, { id: "floor", label: "Floor", min: 0, max: 100 }, { id: "participation", label: "Participation rate", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, taon and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Ang floor ay hindi maaaring mas mataas sa cap. Babaan ang floor o itaas ang cap sa lilitaw dito ang ilustrasyon." };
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
          sentenceText: "Sa credited rate na " + fmtPct(r.credited) + " sa isang taon, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " sa isang taon ay lumalaki sa " + fmtNum(r.value, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Ito ay isang ilustrasyon kung paano gumagana ang index crediting \u2014 hindi isang policy quote sa hindi payo sa insurance."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Credited growth: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Perang inilagay mo: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng credited growth " + fmtNum(r.growth, 2) + " mula sa huling halaga " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Panimulang halaga", fmtNum(r.principal, 2)],
          ["Mga kontribusyong idinagdag", fmtNum(r.paidIn - r.principal, 2)],
          ["Kabuuang inilagay mo", fmtNum(r.paidIn, 2)],
          ["Credited growth", fmtNum(r.growth, 2)],
          ["Credited rate bawat taon", fmtPct(r.credited)],
          ["Huling halaga (ang iyong resulta)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "Target na future value", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Taunang interest rate", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0, allowZero: false }, { id: "rate", label: "Taunang interest rate", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Sa rate na zero, hindi kailanman lumalaki ang pera, kaya hindi makuwenta ang panahon. Maglagay ng rate na mas mataas sa zero." };
        if (fv <= p) return { state: "invalid", message: "Ang target ay hindi mas mataas sa panimulang halaga, kaya walang panahong paglaki na kukuwentahin. Maglagay ng target na mas mataas sa panimulang halaga." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "isang beses sa isang taon" : r.n + " beses sa isang taon";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Upang maabot ang " + fmtNum(r.fv, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " sa " + fmtPct(r.rate) +
            " sa isang taon, na-compound " + nText + ", kailangan mong magsimula sa " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " ay lumalaki sa " + fmtNum(r.fv, 2) + " sa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " lamang kung ang taunang rate ay " + fmtPct(r.rate) + ", na-compound " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " ay nangangailangan ng " + fmtNum(r.years, 2) + " taon upang lumaki sa " + fmtNum(r.fv, 2) + " sa " + fmtPct(r.rate) +
            " sa isang taon, na-compound " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Panimulang halaga (ang iyong resulta): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Target na future value: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng panimulang halaga " + fmtNum(r.principal, 2) + " mula sa target na future value " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Paglaking kailangan: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Panimulang halaga: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng paglaking kailangan " + fmtNum(r.fv - r.principal, 2) + " mula sa target na future value " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Target na future value", fmtNum(r.fv, 2)],
          ["Panimulang halaga" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Taunang rate" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Years" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Pag-compound", r.n === 1 ? "Isang beses sa isang taon" : r.n + " beses sa isang taon"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Panimulang halaga", min: 0 }, { id: "rate", label: "Taunang interest rate", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Halagang kinukuha bawat period", min: 0 }],
          "Type the starting amount, yearly rate, taon and the amount you take out and the balance left appears here \u2014 no button to press.");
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
        var freq = r.n === 1 ? "bawat taon" : r.n === 2 ? "bawat kalahating taon" : r.n === 4 ? "bawat quarter" : r.n === 12 ? "bawat buwan" : "bawat period";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " sa " + fmtPct(r.rate) + " sa isang taon, kumukuha ng " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", mauubos sa taon " + Math.ceil(r.depPeriod / r.n) + " \u2014 pagkatapos noon ay wala nang matitira pang kukunin. Sa kabuuan, kumuha ka ng " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " sa " + fmtPct(r.rate) + " sa isang taon, kumukuha ng " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", ay nag-iiwan ng " + fmtNum(r.value, 2) + " pagkatapos ng " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Kumuha ka ng " + fmtNum(r.totW, 2) + " sa daan.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Interes na kinita: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Panimulang halaga: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kinita na interes " + fmtNum(r.totI, 2) + " laban sa panimulang halaga na " + fmtNum(r.principal, 2));
        var rows = [
          ["Panimulang halaga", fmtNum(r.principal, 2)],
          ["Interes na kinita", fmtNum(r.totI, 2)],
          ["Kabuuang kinuha", fmtNum(r.totW, 2)],
          ["Huling balanse (ang iyong resulta)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Mauubos ang pera", "Taon " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Edad sa taon", min: 10, max: 100 }, { id: "weight", label: "Timbang sa kilo", min: 30, max: 300 }, { id: "height", label: "Taas sa sentimetro", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CBody fat\u201D ay dapat isang porsyento sa pagitan ng 1 sa 70, o iniwang blangko ang kahon. Suriin ang numero sa subukan muli." };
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
        var diffText = diff === 0 ? "kapareho ng iyong tunay na edad" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " taon " : " taon ") + (diff > 0 ? "mas matanda kaysa iyong tunay na edad" : "mas bata kaysa iyong tunay na edad");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Ang iyong resting burn (BMR) ay humigit-kumulang " + fmtNum(r.bmr, 0) + " calories sa isang araw. Sa Mifflin-St Jeor age curve, iyon ang burn ng isang " +
            fmtNum(r.value, 0) + "-taong-gulang na may iyong pangangatawan, kaya ang iyong metabolic age ay humigit-kumulang " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Ito ay isang pagtatantya lamang, hindi isang medikal na pagsukat."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolic age: " + fmtNum(r.value, 0) + " taon";
        ctx.legendB.textContent = "Ang iyong tunay na edad: " + fmtNum(r.age, 0) + " taon";
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng metabolic age " + fmtNum(r.value, 0) + " sa scale hanggang 90 taon");
        renderTable(ctx.breakBody, [
          ["Ang iyong tunay na edad", fmtNum(r.age, 0) + " taon"],
          ["Resting burn (BMR)", fmtNum(r.bmr, 0) + " calories sa isang araw"],
          ["Paraan ng BMR", r.method === "katch" ? "Katch-McArdle (ginagamit ang iyong body fat)" : "Mifflin-St Jeor equation"],
          ["Metabolic age (ang iyong resulta)", fmtNum(r.value, 0) + " taon"],
          ["Kumpara sa iyong tunay na edad", diff === 0 ? "Pareho" : Math.abs(diff) + (Math.abs(diff) === 1 ? " taon " : " taon ") + (diff > 0 ? "mas matanda" : "mas bata")]
        ]);
      }
    };
