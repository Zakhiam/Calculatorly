ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Una de las fechas no es una fecha real del calendario. Elige ambas fechas en los cuadros del calendario." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "La fecha de nacimiento debe ser de 1900 o posterior. Elige una fecha posterior." };
if (asof < dob) return { state: "invalid", message: "La fecha de nacimiento es posterior a la fecha hasta la que mides. Elige una fecha de nacimiento igual o anterior a esa fecha." };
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
return r.years + (r.years === 1 ? " año, " : " años, ") + r.months + (r.months === 1 ? " mes, " : " meses, ") + r.days + (r.days === 1 ? " día" : " días");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " año, " : " años, ") + r.months + (r.months === 1 ? " mes, " : " meses, ") + r.days + (r.days === 1 ? " día" : " días");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Tu edad es " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " días en total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Edad: " + text;
ctx.legendB.textContent = "Días totales vividos: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Barra que muestra la edad en años " + r.years + " en una escala hasta 100");
renderTable(ctx.breakBody, [
["Edad (tu resultado)", text],
["Meses totales", fmtNum(r.totalMonths, 0)],
["Semanas totales", fmtNum(r.totalWeeks, 0)],
["Días totales", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Precio del coche", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Tasa de interés", min: 0, max: 100 }, { id: "years", label: "Plazo en años", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "El depósito no puede ser mayor que el precio del coche. Baja el depósito o sube el precio." };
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
sentenceText: "Tu pago mensual es " + fmtNum(r.value, 2) + " por pedir prestado " + fmtNum(r.borrowed, 2) +
" (un coche con un precio de " + fmtNum(r.price, 2) + " menos un depósito de " + fmtNum(r.deposit, 2) + ") durante " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + " a " + fmtNum(r.rate, 2) + "% al año, en tu propia moneda."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interés total: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Cantidad prestada: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés total " + fmtNum(r.interest, 2) + " del total pagado " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Precio del coche", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Cantidad prestada", fmtNum(r.borrowed, 2)],
["Pago mensual (tu resultado)", fmtNum(r.value, 2)],
["Interés total", fmtNum(r.interest, 2)],
["Total pagado durante " + fmtNum(r.years, 0) + " años", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "La altura en centímetros debe estar entre 50 y 250. Introduce una altura dentro de ese rango." };
if (w < 10 || w > 400) return { state: "invalid", message: "El peso en kilogramos debe estar entre 10 y 400. Introduce un peso dentro de ese rango." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "La altura en pulgadas debe estar entre 20 y 100. Introduce una altura dentro de ese rango." };
if (w < 22 || w > 880) return { state: "invalid", message: "El peso en libras debe estar entre 22 y 880. Introduce un peso dentro de ese rango." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "un peso saludable" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Tu IMC es " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Tu IMC: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Peso saludable para tu altura: " + fmtNum(r.low, 1) + " a " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Barra que muestra tu IMC " + fmtNum(r.value, 1) + " en una escala hasta 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " en")],
["IMC (tu resultado)", fmtNum(r.value, 1)],
["Category", r.cat],
["Rango de peso saludable para tu altura", fmtNum(r.low, 1) + " a " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso en kilogramos", min: 30, max: 300 }, { id: "height", label: "Altura en centímetros", min: 100, max: 250 }, { id: "age", label: "Edad en años", min: 10, max: 100 }],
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
sentenceText: "Tu tasa metabólica basal (TMB) es de unos " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "TMB: " + fmtNum(r.value, 0) + " calorías al día";
ctx.legendB.textContent = "Necesidad diaria con actividad ligera: " + fmtNum(Math.round(r.value * 1.375), 0) + " calorías";
ctx.bar.setAttribute("aria-label", "Barra que muestra el TMB " + fmtNum(r.value, 0) + " en una escala hasta 3,000");
renderTable(ctx.breakBody, [
["TMB en reposo (tu resultado)", fmtNum(r.value, 0) + " calorías al día"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calorías al día"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calorías al día"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calorías al día"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso en kilogramos", min: 30, max: 300 }, { id: "height", label: "Altura en centímetros", min: 100, max: 250 }, { id: "age", label: "Edad en años", min: 10, max: 100 }],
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
sentenceText: "Tu necesidad diaria de calorías (TDEE) es de unas " + fmtNum(r.value, 0) + " calorías al día. Esa es tu quema en reposo de " +
fmtNum(r.bmr, 0) + " calorías por un factor de actividad de " + r.act + ". Es solo una guía, no un plan de dieta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Calorías diarias (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Quema en reposo (TMB): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Barra que muestra las calorías diarias " + fmtNum(r.value, 0) + " en una escala hasta 4,000");
renderTable(ctx.breakBody, [
["Quema en reposo (TMB)", fmtNum(r.bmr, 0) + " calorías al día"],
["Factor de actividad", String(r.act)],
["Calorías diarias, TDEE (tu resultado)", fmtNum(r.value, 0) + " calorías al día"],
["Para perder medio kilo a la semana, aprox.", fmtNum(r.value - 500, 0) + " calorías al día"],
["Para subir de peso despacio", fmtNum(r.value + 500, 0) + " calorías al día"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0 }, { id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " crece hasta " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") +
" a " + fmtNum(r.rate, 2) + "% al año, compuesto " + (r.n === 1 ? "una vez al año" : r.n + " veces al año") + ", en tu propia moneda."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interés ganado: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Cantidad inicial: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés ganado " + fmtNum(r.interest, 2) + " del valor futuro " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Cantidad inicial", fmtNum(r.principal, 2)],
["Interés ganado", fmtNum(r.interest, 2)],
["Valor futuro (tu resultado)", fmtNum(r.value, 2)],
["Tasa anual efectiva", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Una de las fechas no es una fecha real del calendario. Elige ambas fechas en los cuadros del calendario." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Ambas fechas deben estar entre 1900 y 2100. Elige fechas dentro de ese rango." };
}
var g = readNums(v, [{ id: "days", label: "Número de días", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " día" : " días"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " día" : " días");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " días antes de " : fmtNum(r.days, 0) + " días después de ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Hay " + betweenText + " entre " + fmtDateLong(r.start) + " y " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " es " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Días entre las fechas: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra que muestra " + betweenText + " en una escala hasta un año");
renderTable(ctx.breakBody, [
["Días entre las dos fechas (tu resultado)", betweenText],
[fmtNum(r.days, 0) + " días después de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " días antes de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "El precio de venta es " + fmtNum(r.value, 2) + " después de ahorrar " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% de descuento sobre el precio de " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Precio de venta: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ahorras: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el precio de venta " + fmtNum(r.value, 2) + " del precio completo " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Precio completo", fmtNum(r.price, 2)],
["Descuento (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Ahorras", fmtNum(r.saved, 2)],
["Precio de venta (tu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Primer número superior", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Primer número inferior", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Segundo número superior", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Segundo número inferior", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Una fracción no puede tener cero abajo. Cambia cualquier número cero de abajo por otro número." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Las fracciones necesitan números enteros arriba y abajo. Escribe números enteros, por ejemplo 1 sobre 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "No se puede dividir entre una fracción que vale cero. Cambia la segunda fracción por una que no sea cero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (unos " + fmtNum(r.value, 2) + " como decimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Respuesta: " + frac;
ctx.legendB.textContent = "Como decimal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra la respuesta " + frac + " como parte de 1");
renderTable(ctx.breakBody, [
["Primera fracción", r.n1 + "/" + r.d1],
["Segunda fracción", r.n2 + "/" + r.d2],
["Respuesta como fracción (tu resultado)", frac],
["Respuesta como decimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("AUD", r.value) + " al año con un salario de " + fmtMoney("AUD", r.salary) +
", calculado sin deducciones ni compensaciones reclamadas. No se incluye la tasa de Medicare."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Umbral libre de impuestos: A$18,200";
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("AUD", r.value) + " del salario " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("AUD", r.salary)],
["Umbral libre de impuestos", "A$18,200"],
["Impuesto sobre la renta (tu resultado)", fmtMoney("AUD", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("AUD", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu impuesto federal sobre la renta es " + fmtMoney("CAD", r.value) + " al año con un salario de " + fmtMoney("CAD", r.salary) +
", después del crédito por la cantidad personal básica de " + fmtMoney("CAD", r.credit) + ". No se incluye el impuesto provincial."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto federal sobre la renta: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Cantidad personal básica: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto federal sobre la renta " + fmtMoney("CAD", r.value) + " del salario " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("CAD", r.salary)],
["Impuesto sobre los tramos, antes de créditos", fmtMoney("CAD", r.gross)],
["Cantidad personal básica", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Impuesto federal sobre la renta (tu resultado)", fmtMoney("CAD", r.value)],
["Impuesto federal al mes", fmtMoney("CAD", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }, { id: "code", label: "Número del código fiscal", min: 0, max: 9999 }],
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
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("GBP", r.value) + " al año con un salario de " + fmtMoney("GBP", r.salary) +
", después de una asignación personal de " + fmtMoney("GBP", r.pa) + " con el código fiscal " + fmtNum(r.code, 0) + "L. No se incluye el Seguro Nacional."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Renta imponible: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("GBP", r.value) + " del salario " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("GBP", r.salary)],
["Deducción personal", "\u2212" + fmtMoney("GBP", r.pa)],
["Renta imponible", fmtMoney("GBP", r.taxable)],
["Impuesto sobre la renta (tu resultado)", fmtMoney("GBP", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("GBP", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu impuesto federal sobre la renta es " + fmtMoney("USD", r.value) + " al año con un salario de " + fmtMoney("USD", r.salary) +
", después del " + fmtMoney("USD", r.ded) + " deducción estándar. No se incluyen el impuesto estatal ni el FICA."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto federal sobre la renta: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Renta imponible: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto federal sobre la renta " + fmtMoney("USD", r.value) + " del salario " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("USD", r.salary)],
["Deducción estándar", "\u2212" + fmtMoney("USD", r.ded)],
["Renta imponible", fmtMoney("USD", r.taxable)],
["Impuesto federal sobre la renta (tu resultado)", fmtMoney("USD", r.value)],
["Impuesto federal al mes", fmtMoney("USD", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Tasa anual nominal", min: 0, max: 100 }],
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
sentenceText: "El rendimiento anual (TAE) es " + fmtPct(r.value) + " para una tasa nominal de " + fmtNum(r.rate, 2) +
"% al año compuesto " + (r.n === 1 ? "una vez al año" : r.n + " veces al año") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "TAE: " + fmtPct(r.value);
ctx.legendB.textContent = "Tasa nominal: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Barra que muestra el rendimiento anual " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Tasa anual nominal", fmtPct(r.rate)],
["Veces compuesto al año", String(r.n)],
["Rendimiento anual, TAE (tu resultado)", fmtPct(r.value)],
["En qué se convierten 100 en un año", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Cantidad del préstamo", min: 0 }, { id: "rate", label: "Tasa de interés", min: 0, max: 100 }, { id: "years", label: "Plazo en años", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Tu pago mensual es " + fmtNum(r.value, 2) + " para un préstamo de " + fmtNum(r.loan, 2) +
" durante " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + " a " + fmtNum(r.rate, 2) + "% al año, en tu propia moneda."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interés total: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Cantidad prestada: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés total " + fmtNum(r.interest, 2) + " del total pagado " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Cantidad prestada", fmtNum(r.loan, 2)],
["Pago mensual (tu resultado)", fmtNum(r.value, 2)],
["Interés total", fmtNum(r.interest, 2)],
["Total pagado durante " + fmtNum(r.years, 0) + " años", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Cantidad del préstamo", min: 0 }, { id: "rate", label: "Tasa de interés", min: 0, max: 100 }, { id: "years", label: "Plazo en años", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Tu pago mensual es " + fmtMoney(cur, r.value) + " para un préstamo de " + fmtMoney(cur, r.loan) +
" durante " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + " a " + fmtNum(r.rate, 2) + "% al año."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Interés total: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés total " + fmtMoney(cur, r.interest) + " del total pagado " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Cantidad del préstamo", fmtMoney(cur, r.loan)],
["Pago mensual (tu resultado)", fmtMoney(cur, r.value)],
["Interés total", fmtMoney(cur, r.interest)],
["Total pagado durante " + fmtNum(r.years, 0) + " años", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " aumento" : (r.value < 0 ? " disminución" : " sin cambios");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "un aumento" : (r.value < 0 ? "una disminución" : "sin cambios");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Desde " + fmtNum(r.a, 2) + " a " + fmtNum(r.b, 2) + " es " + word + " de " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nuevo valor: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Medido frente al mayor de los dos valores";
ctx.bar.setAttribute("aria-label", "Barra que muestra el nuevo valor " + fmtNum(r.b, 2) + " frente al valor anterior " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Valor anterior", fmtNum(r.a, 2)],
["Nuevo valor", fmtNum(r.b, 2)],
["Diferencia (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Cambio (tu resultado)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " es " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Tu resultado: " + fmtNum(part, 2);
ctx.legendB.textContent = "El resto: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra " + fmtNum(part, 2) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% de " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% de " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " (tu resultado)", fmtNum(part, 2)],
["Lo que queda (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Número entero", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Ahorros actuales", min: 0 }, { id: "monthly", label: "Ahorro mensual", min: 0 }, { id: "rate", label: "Tasa de crecimiento anual que esperas", min: 0, max: 100 }, { id: "years", label: "Años hasta la jubilación", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Tus ahorros podrían valer " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") +
" si crecen a " + fmtNum(r.rate, 2) + "% al año y ahorras " + fmtNum(r.monthly, 2) +
" al mes, en tu propia moneda. La tasa de crecimiento es tu propia suposición, no una promesa."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Crecimiento: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Lo que pagas: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el crecimiento " + fmtNum(r.growth, 2) + " del fondo previsto " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Ahorros actuales", fmtNum(r.current, 2)],
["Ahorro mensual", fmtNum(r.monthly, 2)],
["Total que aportas", fmtNum(r.paid, 2)],
["Crecimiento al " + fmtNum(r.rate, 2) + "% al año", fmtNum(r.growth, 2)],
["Fondo previsto (tu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }, { id: "hours", label: "Horas por semana", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Semanas trabajadas al año", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Tu tarifa por hora es " + fmtNum(r.value, 2) + " para un salario anual de " + fmtNum(r.salary, 2) +
" a " + fmtNum(r.hours, 0) + " horas a la semana durante " + fmtNum(r.weeks, 0) + " semanas al año, en tu propia moneda."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tarifa por hora: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Horas al año: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Barra que muestra la tarifa por hora " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Salario anual", fmtNum(r.salary, 2)],
["Horas por semana", fmtNum(r.hours, 0)],
["Semanas al año", fmtNum(r.weeks, 0)],
["Horas al año", fmtNum(r.hoursYear, 0)],
["Tarifa por hora (tu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Precio antes de impuestos", min: 0 }, { id: "rate", label: "Tasa del impuesto sobre las ventas", min: 0, max: 100 }],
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
sentenceText: "El total a pagar es " + fmtNum(r.value, 2) + ": el precio de " + fmtNum(r.price, 2) + " más el impuesto sobre las ventas de " +
fmtNum(r.tax, 2) + " a " + fmtNum(r.rate, 2) + "%, en tu propia moneda."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre las ventas: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Precio antes de impuestos: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre las ventas " + fmtNum(r.tax, 2) + " del total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Precio antes de impuestos", fmtNum(r.price, 2)],
["Tasa del impuesto sobre las ventas", fmtNum(r.rate, 2) + "%"],
["Impuesto sobre las ventas", fmtNum(r.tax, 2)],
["Total a pagar (tu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Cantidad objetivo", min: 0, allowZero: false }, { id: "years", label: "Años para ahorrar", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }],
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
sentenceText: "Ahorra " + fmtNum(r.value, 2) + " al mes durante " + fmtNum(r.months, 0) + " meses para llegar a " +
fmtNum(r.target, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + " a " + fmtNum(r.rate, 2) + "% al año, en tu propia moneda."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Tú aportas: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "El interés añade: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra lo que pagas en " + fmtNum(r.paid, 2) + " del objetivo " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Cantidad objetivo", fmtNum(r.target, 2)],
["Ahorro mensual (tu resultado)", fmtNum(r.value, 2)],
["Meses de ahorro", fmtNum(r.months, 0)],
["Total que aportas", fmtNum(r.paid, 2)],
["Interés ganado por el camino", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Esa suma es demasiado larga. Mantenla por debajo de 200 caracteres." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Esa suma no se puede calcular: " + (e && e.message ? e.message : "revisa los paréntesis y los símbolos.") + "Los ángulos están en grados, y % significa porcentaje (50% es 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Esa suma es demasiado grande para mostrarla como número. Prueba con números más pequeños." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Los ángulos están en grados, y la respuesta se redondea hacia arriba a 10 decimales."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Respuesta: " + fmtSci(r.value);
ctx.legendB.textContent = "Suma: " + r.expr;
ctx.bar.setAttribute("aria-label", "Barra que muestra la respuesta " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Respuesta (tu resultado)", fmtSci(r.value)],
["Respuesta con 2 decimales", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0 }, { id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "El total es " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " más " + fmtNum(r.interest, 2) +
" de interés simple al " + fmtNum(r.rate, 2) + "% al año durante " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + ", en tu propia moneda."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Interés ganado: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Cantidad inicial: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés " + fmtNum(r.interest, 2) + " del total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Cantidad inicial", fmtNum(r.principal, 2)],
["Interés simple", fmtNum(r.interest, 2)],
["Cantidad total (tu resultado)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "La desviación típica necesita al menos dos números. Escribe dos o más números, separados por comas." };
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
sentenceText: "La desviación típica de tu " + r.nums.length + " números es " + fmtNum(r.value, 4) +
" (desviación típica poblacional, calculada a partir de la media de " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Desviación típica: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Media: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Barra que muestra la desviación típica " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Cuántos números", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Desviación típica (tu resultado)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu sueldo neto es " + fmtMoney("AUD", r.value) + " al año (" + fmtMoney("AUD", r.monthly) +
" al mes) con un salario de " + fmtMoney("AUD", r.salary) + " después del impuesto sobre la renta y la tasa de Medicare. Tu empleador también paga " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Impuesto y tasa descontados: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("AUD", r.value) + " del salario " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("AUD", r.salary)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("AUD", r.tax)],
["Tasa de Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Sueldo neto al año (tu resultado)", fmtMoney("AUD", r.value)],
["Sueldo neto al mes", fmtMoney("AUD", r.monthly)],
["Super pagado por tu empleador (12%, además)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu sueldo neto es " + fmtMoney("CAD", r.value) + " al año (" + fmtMoney("CAD", r.monthly) +
" al mes) con un salario de " + fmtMoney("CAD", r.salary) + " después del impuesto federal sobre la renta, el CPP y el EI. No se incluye el impuesto provincial, y Quebec no está cubierto."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Impuesto federal, CPP y EI descontados: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("CAD", r.value) + " del salario " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("CAD", r.salary)],
["Impuesto federal sobre la renta", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (segunda aportación adicional)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Seguro de Empleo (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Sueldo neto al año (tu resultado)", fmtMoney("CAD", r.value)],
["Sueldo neto al mes", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }, { id: "code", label: "Número del código fiscal", min: 0, max: 9999 }],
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
sentenceText: "Tu sueldo neto es " + fmtMoney("GBP", r.value) + " al año (" + fmtMoney("GBP", r.monthly) +
" al mes) con un salario de " + fmtMoney("GBP", r.salary) + " después del impuesto sobre la renta y el Seguro Nacional, con el código fiscal " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Impuesto y Seguro Nacional descontados: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("GBP", r.value) + " del salario " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("GBP", r.salary)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("GBP", r.tax)],
["Seguro Nacional (Clase 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Sueldo neto al año (tu resultado)", fmtMoney("GBP", r.value)],
["Sueldo neto al mes", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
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
sentenceText: "Tu sueldo neto es " + fmtMoney("USD", r.value) + " al año (" + fmtMoney("USD", r.monthly) +
" al mes) con un salario de " + fmtMoney("USD", r.salary) + " después del impuesto federal sobre la renta y el FICA. No se incluye el impuesto estatal."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Impuesto y FICA descontados: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("USD", r.value) + " del salario " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("USD", r.salary)],
["Impuesto federal sobre la renta", "\u2212" + fmtMoney("USD", r.fed)],
["Seguridad Social (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% más un 0.9% extra si aplica)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Sueldo neto al año (tu resultado)", fmtMoney("USD", r.value)],
["Sueldo neto al mes", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Una de las horas no es válida. Las horas van de 0 a 23 y los minutos de 0 a 59." };
var g = readNums(v, [{ id: "hours", label: "Horas para sumar o restar", min: 0, max: 23 }, { id: "minutes", label: "Minutos para sumar o restar", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "menos " : "más ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "El tiempo entre " + fmtClock(r.start) + " y " + fmtClock(r.end) + " es " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " es " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tiempo entre las dos horas: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra que muestra " + durText + " de un día completo");
renderTable(ctx.breakBody, [
["Tiempo entre las dos horas (tu resultado)", durText],
[fmtClock(r.start) + " más " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " menos " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Total de la factura", min: 0 }, { id: "tip", label: "Porcentaje de propina", min: 0, max: 100 }, { id: "people", label: "Número de personas", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Cada uno de los " + fmtNum(r.people, 0) + " personas pagan " + fmtNum(r.value, 2) + ": la factura de " + fmtNum(r.bill, 2) +
" más una propina de " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) es " + fmtNum(r.total, 2) + " en total, en tu propia moneda."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Cada persona paga: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Propina: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra la propina " + fmtNum(r.tipAmt, 2) + " del total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Propina (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Total a pagar", fmtNum(r.total, 2)],
["Número de personas", fmtNum(r.people, 0)],
["Cada persona paga (tu resultado)", fmtNum(r.value, 2)],
["Propina por persona", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Tasa de IVA", min: 0, max: 100 }],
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
? "El precio sin IVA es " + fmtNum(r.net, 2) + ": el IVA dentro de " + fmtNum(r.gross, 2) + " a " + fmtNum(r.rate, 2) + "% es " + fmtNum(r.vat, 2) + "."
: "El precio con IVA es " + fmtNum(r.gross, 2) + ": IVA de " + fmtNum(r.vat, 2) + " a " + fmtNum(r.rate, 2) + "% sobre " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "IVA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Precio neto: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra el IVA " + fmtNum(r.vat, 2) + " del precio bruto " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Precio neto (sin IVA)", fmtNum(r.net, 2)],
["IVA al " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Precio bruto (con IVA)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " es " + fmtPct(r.value) + " de " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "La parte: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "El resto del total: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra " + fmtNum(r.a, 2) + " como " + fmtPct(r.value) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Número entero", fmtNum(r.b, 2)],
["Parte (tu resultado)", fmtPct(r.value)],
["Resto del total (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Número de acciones", min: 0, allowZero: false }, { id: "price", label: "Precio de la acción", min: 0, allowZero: false }, { id: "div", label: "Dividendo anual por acción", min: 0 }, { id: "divgrowth", label: "Crecimiento anual del dividendo", min: -90, max: 100 }, { id: "pricegrowth", label: "Crecimiento anual del precio de la acción", min: -90, max: 100 }, { id: "years", label: "Años", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Tipo impositivo del dividendo", min: 0, max: 100 }],
          "Escribe las acciones, el precio, el dividendo y los años y la proyección aparece aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CAños\u201D debe ser un número entero de años, porque aquí los dividendos se pagan una vez al año. Escribe un número entero." };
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
          sentenceText: fmtNum(r.startShares, 2) + " acciones compradas por " + fmtNum(r.startValue, 2) + " podrían valer " + fmtNum(r.value, 2) +
            " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + ", pagando " + fmtNum(r.totalDiv, 2) +
            " en dividendos después de impuestos por el camino, en tu propia moneda. Los dividendos y los precios son tus propias suposiciones, no una promesa."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Crecimiento del valor: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Valor inicial: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra el crecimiento del valor " + fmtNum(growth, 2) + " del valor final " + fmtNum(r.value, 2));
        var rows = [
          ["Valor inicial (" + fmtNum(r.startShares, 2) + " acciones a " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Dividendos totales recibidos (después de impuestos)", fmtNum(r.totalDiv, 2)],
          ["Acciones al final", fmtNum(r.endShares, 2)],
          ["Precio de la acción al final", fmtNum(r.endPrice, 2)],
          ["Valor final de la cartera (tu resultado)", fmtNum(r.value, 2)],
          ["Ingresos por dividendos en el último año (antes de impuestos)", fmtNum(r.finalYearDiv, 2)],
          ["Rendimiento sobre el coste (dividendo del último año \u00F7 valor inicial)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dividendo del año " + row.year + " (después de impuestos)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividendo anual por acción", min: 0 }, { id: "price", label: "Precio de la acción", min: 0, allowZero: false }],
          "Escribe el dividendo anual por acción y el precio de la acción y el rendimiento aparece aquí \u2014 sin botón que pulsar.");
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
          sentenceText: "Un dividendo de " + fmtNum(r.div, 2) + " al año sobre una acción con un precio de " + fmtNum(r.price, 2) +
            " es un rendimiento por dividendo del " + fmtPct(r.value) + ". Cien acciones pagarían " + fmtNum(r.yearly100, 2) +
            " al año, unas " + fmtNum(r.monthly100, 2) + " al mes, en tu propia moneda."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Rendimiento por dividendo: " + fmtPct(r.value);
        ctx.legendB.textContent = "Precio de la acción: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra un rendimiento por dividendo del " + fmtPct(r.value) + " en una escala hasta el 10%");
        var rows = [
          ["Dividendo anual por acción", fmtNum(r.div, 2)],
          ["Precio de la acción", fmtNum(r.price, 2)],
          ["Rendimiento por dividendo (tu resultado)", fmtPct(r.value)],
          ["Dividendo anual de 100 acciones", fmtNum(r.yearly100, 2)],
          ["Ingreso mensual medio de 100 acciones", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividendo por acción necesario para un rendimiento del " + target + "% a este precio", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Importe del dividendo", min: 0, allowZero: false }],
          "Escribe el importe del dividendo y elige el país y los tipos, y el impuesto aparece aquí \u2014 sin botón que pulsar.");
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
            sentenceText: "El impuesto federal de EE. UU. sobre un dividendo " + (r.qualified ? "calificado" : "no calificado") + " de " + fmtNum(r.amount, 2) +
              " al " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", más el impuesto del 3.8% sobre los ingresos netos de inversión," : "") +
              " es " + fmtNum(r.tax, 2) + ", lo que deja " + fmtNum(r.after, 2) + " después de impuestos, en dólares estadounidenses. El impuesto estatal no está incluido."
          });
          rows = [
            ["Importe del dividendo", fmtNum(r.amount, 2)],
            ["Tipo de dividendo", r.qualified ? "Calificado" : "No calificado"],
            ["Tipo federal que elegiste", fmtPct(r.rate)],
            ["Impuesto federal a ese tipo", fmtNum(r.amount * r.rate / 100, 2)],
            ["Impuesto sobre los ingresos netos de inversión (3.8%)", fmtNum(r.niit, 2)],
            ["Impuesto federal total (tu resultado)", fmtNum(r.tax, 2)],
            ["Dividendo que queda después de impuestos", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "El impuesto federal canadiense sobre un dividendo " + (r.eligible ? "elegible" : "no elegible") + " de " + fmtNum(r.amount, 2) +
              " a un tipo marginal federal del " + fmtNum(r.crate, 2) + "% es " + fmtNum(r.tax, 2) +
              " después del crédito fiscal federal por dividendos, lo que deja " + fmtNum(r.after, 2) + " después del impuesto federal, en dólares canadienses. El impuesto provincial y el crédito provincial no están incluidos."
          });
          rows = [
            ["Importe del dividendo", fmtNum(r.amount, 2)],
            ["Tipo de dividendo", r.eligible ? "Elegible" : "No elegible"],
            ["Importe incrementado (imponible)", fmtNum(r.taxable, 2)],
            ["Impuesto federal antes del crédito", fmtNum(r.fed, 2)],
            ["Crédito fiscal federal por dividendos", "\u2212" + fmtNum(r.credit, 2)],
            ["Impuesto federal neto (tu resultado)", fmtNum(r.tax, 2)],
            ["Dividendo que queda después del impuesto federal", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Impuesto: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Te quedas: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra un impuesto de " + fmtNum(r.tax, 2) + " sobre el dividendo de " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Precio del barco", min: 0, allowZero: false },
          { id: "down", label: "Pago inicial", min: 0 },
          { id: "years", label: "Plazo del préstamo (años)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Tipo de interés (TAE)", min: 0, max: 40 }
        ], "Escribe el precio del barco, el pago inicial, el plazo y el tipo y la cuota mensual aparece aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CPlazo del préstamo (años)\u201D debe ser un número entero de años, como 5 o 10. Escribe un número entero." };
        if (down >= price) return { state: "invalid", message: "El pago inicial debe ser menor que el precio del barco, o no queda nada que pedir prestado. Escribe un pago inicial menor." };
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
          sentenceText: "Pedir prestados " + fmtNum(r.loan, 2) + " durante " + r.years + pluralWord(r.years, " año", " años") + " al " + fmtNum(r.apr, 2) + "% cuesta " + fmtNum(r.value, 2) + " al mes. Solo los intereses suman " + fmtNum(r.totalInterest, 2) + ", así que el barco cuesta " + fmtNum(r.totalCost, 2) + " en total, incluido tu pago inicial."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Intereses: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Préstamo devuelto: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra que los intereses son el " + fmtNum(ipct, 1) + " por ciento de todo lo que pagas al prestamista");
        var rows = [
          ["Precio del barco", fmtNum(r.price, 2)],
          ["Pago inicial", fmtNum(r.down, 2)],
          ["Cantidad prestada", fmtNum(r.loan, 2)],
          ["Cuota mensual (tu resultado)", fmtNum(r.value, 2)],
          ["Intereses totales del préstamo", fmtNum(r.totalInterest, 2)],
          ["Total de todos los pagos", fmtNum(r.totalPayments, 2)],
          ["Coste total incluido el pago inicial", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo restante tras el año " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Cantidad de compra", min: 0, allowZero: false },
          { id: "rate", label: "Tipo de interés", min: 0, max: 20 },
          { id: "years", label: "Años de tenencia", min: 0, allowZero: false, max: 30 }
        ], "Elige una serie, escribe la cantidad, el tipo y cuánto tiempo se tiene el bono y el valor aparece aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201CAños de tenencia\u201D debe ir en medios años enteros (0.5, 1, 1.5, 2 \u2026) porque los intereses de los bonos de ahorro se añaden cada seis meses. Ajústalo." };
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
        var sentence = "Un bono " + name + " de " + fmtNum(r.amount, 2) + " al " + fmtNum(r.rate, 2) + "% valdría " + fmtNum(r.value, 2) + " tras " + fmtSci(r.years) + pluralWord(r.years, " año", " años") + " \u2014 " + fmtNum(r.interest, 2) + " de eso son intereses.";
        if (r.guaranteed) sentence += " La cifra usa la garantía del Tesoro de que un bono Series EE vale al menos el doble de su precio de compra a los 20 años, porque el tipo por sí solo no llega hasta ahí.";
        if (r.penalty > 0) sentence += " Cobrarlo antes de 5 años haría perder los últimos 3 meses de intereses, dando " + fmtNum(r.redeem, 2) + " en su lugar.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Intereses ganados: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Tú pusiste: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra que los intereses son el " + fmtNum(ipct, 1) + " por ciento del valor del bono");
        var rows = [
          ["Serie del bono", name],
          ["Cantidad de compra", fmtNum(r.amount, 2)],
          ["Tipo de interés usado", fmtNum(r.rate, 2) + "%"],
          ["Años de tenencia", fmtSci(r.years)],
          ["Intereses ganados", fmtNum(r.interest, 2)],
          ["Valor actual (tu resultado)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Garantía de duplicación a 20 años aplicada", "Sí \u2014 valor elevado a " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Valor si se cobra hoy (se pierden 3 meses de intereses)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Precio de la vivienda", min: 0, allowZero: false },
          { id: "down", label: "Pago inicial", min: 0 },
          { id: "income", label: "Ingresos de autónomo (media de 2 años)", min: 0, allowZero: false },
          { id: "debts", label: "Deudas mensuales", min: 0 },
          { id: "rate", label: "Tipo de interés", min: 0, max: 30 },
          { id: "years", label: "Plazo del préstamo (años)", min: 0, allowZero: false, max: 40 }
        ], "Escribe el precio de la vivienda, el pago inicial, tus ingresos medios de autónomo, las deudas, el tipo y el plazo y la cuota y los ratios aparecen aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CPlazo del préstamo (años)\u201D debe ser un número entero de años, como 15 o 30. Escribe un número entero." };
        if (down >= price) return { state: "invalid", message: "El pago inicial debe ser menor que el precio de la vivienda, o no queda nada que pedir prestado. Escribe un pago inicial menor." };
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
          ? "Esa cuota queda dentro de la orientación 28/43 que los prestamistas usan habitualmente."
          : "Esa cuota está por encima de la orientación 28/43 que los prestamistas usan habitualmente \u2014 con estas cifras la cuota mayor dentro de la orientación es " + fmtNum(r.maxPmt, 2) + ", que permite una vivienda de unos " + fmtNum(r.maxPrice, 2) + " con tu pago inicial.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "La cuota de " + fmtNum(r.loan, 2) + " al " + fmtNum(r.rate, 2) + "% durante " + r.years + " años es " + fmtNum(r.value, 2) + " al mes. Frente a unos ingresos mensuales medios de " + fmtNum(r.mi, 2) + " eso es un ratio frontal del " + fmtNum(r.front, 2) + "% y un ratio total del " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Ratio total: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Límite de orientación habitual: 43%";
        ctx.bar.setAttribute("aria-label", "Barra que muestra el ratio total " + fmtNum(r.back, 2) + " por ciento frente al límite de orientación del 43 por ciento");
        renderTable(ctx.breakBody, [
          ["Precio de la vivienda", fmtNum(r.price, 2)],
          ["Pago inicial", fmtNum(r.down, 2)],
          ["Cantidad prestada", fmtNum(r.loan, 2)],
          ["Cuota mensual (tu resultado)", fmtNum(r.value, 2)],
          ["Ingresos mensuales medios (media de 2 años \u00F7 12)", fmtNum(r.mi, 2)],
          ["Ratio frontal (solo la cuota)", fmtNum(r.front, 2) + "%"],
          ["Ratio total (cuota + deudas)", fmtNum(r.back, 2) + "%"],
          ["Cuota mayor dentro de la orientación 28/43", fmtNum(r.maxPmt, 2)],
          ["Vivienda más cara dentro de la orientación (con tu pago inicial)", fmtNum(r.maxPrice, 2)],
          ["¿Dentro de la orientación 28/43?", r.within ? "Sí" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Escribe una expresión arriba \u2014 por ejemplo 36/48, 7/4, 12:18 o 2x+3x \u2014 y la forma simplificada aparece aquí. Elige primero qué tipo de expresión es." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una fracción que esta herramienta pueda leer. Usa la forma numerador/denominador con números enteros, como 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "El denominador de una fracción no puede ser 0 \u2014 la división por cero no tiene respuesta. Cambia el número de abajo." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("El máximo común divisor de " + Math.abs(num) + " y " + den + " es " + d + ".");
          if (d > 1) steps.push("Divide arriba y abajo por " + d + ": " + num + " \u00F7 " + d + " = " + rn + " y " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Arriba y abajo no comparten ningún factor común mayor que 1, así que la fracción ya está en su forma más simple.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Fracción";
          } else {
            kindLabel = "Número mixto";
            if (rd === 1) { result = String(rn); steps.push("El denominador divide al numerador exactamente, así que la respuesta es el número entero " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("El numerador es menor que el denominador, así que se queda como fracción propia: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Divide " + rn + " por " + rd + ": eso es " + whole + " enteros con " + rem + " de resto, dando el número mixto " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una razón que esta herramienta pueda leer. Usa la forma a:b, como 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una razón que esta herramienta pueda leer. Ambos lados de a:b deben ser números, como 12:18." };
          if (b === 0) return { state: "invalid", message: "El segundo número de una razón no puede ser 0. Cámbialo." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Esta herramienta de razones trabaja con números positivos. Quita el signo menos." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Multiplica ambos lados por " + scale + " para eliminar los decimales: " + ai + ":" + bi + ".");
          steps.push("El máximo común divisor de " + ai + " y " + bi + " es " + g2 + ".");
          if (g2 > 1) steps.push("Divide ambos lados por " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " y " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Razón";
        } else {
          kindLabel = "Álgebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una fracción algebraica que esta herramienta pueda leer. Usa la forma 6x/9 \u2014 un término sobre un número entero." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "El denominador de una fracción no puede ser 0. Cámbialo." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Esta herramienta simplifica coeficientes enteros. Usa un número entero delante de la variable." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("The greatest common divisor of " + ci + " and " + dn + " is " + gg + ".");
            if (gg > 1) steps.push("Divide the coefficient and the bottom by " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " and " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una expresión que esta herramienta pueda leer. Usa términos como 2x+3x o 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201D no es una expresión que esta herramienta pueda leer. Usa términos simples como 2x+3x, 10x-4x o 3x+2y \u2014 una variable por término, sin paréntesis ni potencias." };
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
            steps.push("Agrupa los términos semejantes \u2014 términos con exactamente la misma parte variable.");
            steps.push("Suma los coeficientes dentro de cada grupo y mantén la parte variable sin cambios.");
            if (keys.length < combined) steps.push("Los grupos que suman cero desaparecen por completo.");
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
          sentenceText: r.typed + " se simplifica a " + r.result + ". Los pasos de abajo muestran exactamente cómo se llega ahí \u2014 nada se redondea ni se oculta."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Simplificado: " + r.result;
        ctx.legendB.textContent = "Escribiste: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Barra para el resultado simplificado " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Paso " + (ix + 1), s]; });
        rows.push([r.kindLabel + " en su forma más simple (tu resultado)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };


ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0 }, { id: "contribution", label: "Aportación anual", min: 0 }, { id: "years", label: "Años", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Rentabilidad anual supuesta del índice", min: -100, max: 100 }, { id: "cap", label: "Tope", min: 0, max: 100 }, { id: "floor", label: "Suelo", min: 0, max: 100 }, { id: "participation", label: "Tasa de participación", min: 0, max: 1000 }],
          "Escribe la cantidad inicial, la aportación anual, los años y las reglas de acreditación y el valor ilustrado aparece aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "El suelo no puede estar por encima del tope. Baja el suelo o sube el tope y la ilustración aparece aquí." };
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
          sentenceText: "Con una tasa acreditada del " + fmtPct(r.credited) + " al año, " + fmtNum(r.principal, 2) + " más " + fmtNum(r.contrib, 2) +
            " al año crece hasta " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") +
            ". Esto es una ilustración de cómo funciona la acreditación por índice \u2014 no es una cotización de póliza ni asesoramiento de seguros."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Crecimiento acreditado: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Dinero que pusiste: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra el crecimiento acreditado " + fmtNum(r.growth, 2) + " del valor final " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Cantidad inicial", fmtNum(r.principal, 2)],
          ["Aportaciones añadidas", fmtNum(r.paidIn - r.principal, 2)],
          ["Total que pusiste", fmtNum(r.paidIn, 2)],
          ["Crecimiento acreditado", fmtNum(r.growth, 2)],
          ["Tasa acreditada cada año", fmtPct(r.credited)],
          ["Valor final (tu resultado)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Escribe la cantidad objetivo y las cifras que conoces, elige qué quieres calcular, y la cifra que falta aparece aquí \u2014 sin botón que pulsar.";
        var gF = readNums(v, [{ id: "futureValue", label: "Valor futuro objetivo", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }, { id: "years", label: "Años", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0, allowZero: false }, { id: "years", label: "Años", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0, allowZero: false }, { id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Con una tasa de cero el dinero nunca crece, así que el tiempo no se puede calcular. Introduce una tasa superior a cero." };
        if (fv <= p) return { state: "invalid", message: "El objetivo no está por encima de la cantidad inicial, así que no hay tiempo de crecimiento que calcular. Introduce un objetivo superior a la cantidad inicial." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "una vez al año" : r.n + " veces al año";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Para llegar a " + fmtNum(r.fv, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") + " al " + fmtPct(r.rate) +
            " al año, compuesto " + nText + ", necesitas empezar con " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " crece hasta " + fmtNum(r.fv, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") +
            " solo si la tasa anual es del " + fmtPct(r.rate) + ", compuesto " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " necesita " + fmtNum(r.years, 2) + " años para crecer hasta " + fmtNum(r.fv, 2) + " al " + fmtPct(r.rate) +
            " al año, compuesto " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Cantidad inicial (tu resultado): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Valor futuro objetivo: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad inicial " + fmtNum(r.principal, 2) + " del valor futuro objetivo " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Crecimiento necesario: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Cantidad inicial: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Barra que muestra el crecimiento necesario " + fmtNum(r.fv - r.principal, 2) + " del valor futuro objetivo " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Valor futuro objetivo", fmtNum(r.fv, 2)],
          ["Cantidad inicial" + (r.mode === "principal" ? " (tu resultado)" : ""), fmtNum(r.principal, 2)],
          ["Tasa anual" + (r.mode === "rate" ? " (tu resultado)" : ""), fmtPct(r.rate)],
          ["Años" + (r.mode === "años" ? " (tu resultado)" : ""), fmtNum(r.years, 2)],
          ["Capitalización", r.n === 1 ? "Una vez al año" : r.n + " veces al año"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Cantidad inicial", min: 0 }, { id: "rate", label: "Tasa anual de interés", min: 0, max: 100 }, { id: "years", label: "Años", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Cantidad retirada en cada periodo", min: 0 }],
          "Escribe la cantidad inicial, la tasa anual, los años y la cantidad que retiras y el saldo restante aparece aquí \u2014 sin botón que pulsar.");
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
        var freq = r.n === 1 ? "cada año" : r.n === 2 ? "cada semestre" : r.n === 4 ? "cada trimestre" : r.n === 12 ? "cada mes" : "cada periodo";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " al " + fmtPct(r.rate) + " al año, retirando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", se agota en el año " + Math.ceil(r.depPeriod / r.n) + " \u2014 después de eso no queda nada que retirar. En total retiraste " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " al " + fmtPct(r.rate) + " al año, retirando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", deja " + fmtNum(r.value, 2) + " tras " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "año", "años") +
            ". Retiraste " + fmtNum(r.totW, 2) + " por el camino.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Interés ganado: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Cantidad inicial: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Barra que muestra el interés ganado " + fmtNum(r.totI, 2) + " frente a una cantidad inicial de " + fmtNum(r.principal, 2));
        var rows = [
          ["Cantidad inicial", fmtNum(r.principal, 2)],
          ["Interés ganado", fmtNum(r.totI, 2)],
          ["Total retirado", fmtNum(r.totW, 2)],
          ["Saldo final (tu resultado)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["El dinero se agota", "Año " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Edad en años", min: 10, max: 100 }, { id: "weight", label: "Peso en kilogramos", min: 30, max: 300 }, { id: "height", label: "Altura en centímetros", min: 100, max: 250 }],
          "Escribe tu edad, peso y altura y tu edad metabólica aparece aquí \u2014 sin botón que pulsar.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CGrasa corporal\u201D debe ser un porcentaje entre 1 y 70, o la casilla debe dejarse en blanco. Revisa la cifra e inténtalo de nuevo." };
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
        var diffText = diff === 0 ? "la misma que tu edad real" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " año " : " años ") + (diff > 0 ? "más que tu edad real" : "menos que tu edad real");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Tu quema en reposo (TMB) es de unos " + fmtNum(r.bmr, 0) + " calorías al día. En la curva de edad de Mifflin-St Jeor esa es la quema de una persona de " +
            fmtNum(r.value, 0) + " años con tu constitución, así que tu edad metabólica es de unos " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Es solo una estimación, no una medición médica."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Edad metabólica: " + fmtNum(r.value, 0) + " años";
        ctx.legendB.textContent = "Tu edad real: " + fmtNum(r.age, 0) + " años";
        ctx.bar.setAttribute("aria-label", "Barra que muestra la edad metabólica " + fmtNum(r.value, 0) + " en una escala hasta los 90 años");
        renderTable(ctx.breakBody, [
          ["Tu edad real", fmtNum(r.age, 0) + " años"],
          ["Quema en reposo (TMB)", fmtNum(r.bmr, 0) + " calorías al día"],
          ["Método de TMB", r.method === "katch" ? "Katch-McArdle (usa tu grasa corporal)" : "Ecuación de Mifflin-St Jeor"],
          ["Edad metabólica (tu resultado)", fmtNum(r.value, 0) + " años"],
          ["Comparada con tu edad real", diff === 0 ? "La misma" : Math.abs(diff) + (Math.abs(diff) === 1 ? " año " : " años ") + (diff > 0 ? "más" : "menos")]
        ]);
      }
    };
