ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Uma das datas não é uma data real do calendário. Escolha ambas as datas nas caixas do calendário." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "A data de nascimento tem de ser em 1900 ou mais tarde. Escolha uma data posterior." };
if (asof < dob) return { state: "invalid", message: "A data de nascimento é posterior à data até à qual está a medir. Escolha uma data de nascimento igual ou anterior a essa data." };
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
return r.years + (r.years === 1 ? " ano, " : " anos, ") + r.months + (r.months === 1 ? " mês, " : " meses, ") + r.days + (r.days === 1 ? " dia" : " dias");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " ano, " : " anos, ") + r.months + (r.months === 1 ? " mês, " : " meses, ") + r.days + (r.days === 1 ? " dia" : " dias");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "A sua idade é " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " dias no total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Idade: " + text;
ctx.legendB.textContent = "Total de dias vividos: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a idade em anos " + r.years + " numa escala até 100");
renderTable(ctx.breakBody, [
["Idade (o seu resultado)", text],
["Meses totais", fmtNum(r.totalMonths, 0)],
["Semanas totais", fmtNum(r.totalWeeks, 0)],
["Dias totais", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Preço do carro", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Taxa de juro", min: 0, max: 100 }, { id: "years", label: "Prazo em anos", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "O depósito não pode ser superior ao preço do carro. Baixe o depósito ou aumente o preço." };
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
sentenceText: "A sua prestação mensal é " + fmtNum(r.value, 2) + " para pedir emprestado " + fmtNum(r.borrowed, 2) +
" (um carro com preço de " + fmtNum(r.price, 2) + " menos um depósito de " + fmtNum(r.deposit, 2) + ") ao longo de " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Juros totais: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montante pedido emprestado: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros totais " + fmtNum(r.interest, 2) + " do total pago " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Preço do carro", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Montante pedido emprestado", fmtNum(r.borrowed, 2)],
["Prestação mensal (o seu resultado)", fmtNum(r.value, 2)],
["Juros totais", fmtNum(r.interest, 2)],
["Total pago ao longo de " + fmtNum(r.years, 0) + " anos", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "A altura em centímetros tem de estar entre 50 e 250. Introduza uma altura dentro desse intervalo." };
if (w < 10 || w > 400) return { state: "invalid", message: "O peso em quilogramas tem de estar entre 10 e 400. Introduza um peso dentro desse intervalo." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "A altura em polegadas tem de estar entre 20 e 100. Introduza uma altura dentro desse intervalo." };
if (w < 22 || w > 880) return { state: "invalid", message: "O peso em libras tem de estar entre 22 e 880. Introduza um peso dentro desse intervalo." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "um peso saudável" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "O seu IMC é " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "O seu IMC: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Peso saudável para a sua altura: " + fmtNum(r.low, 1) + " para " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Barra a mostrar o seu IMC " + fmtNum(r.value, 1) + " numa escala até 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " em")],
["IMC (o seu resultado)", fmtNum(r.value, 1)],
["Category", r.cat],
["Intervalo de peso saudável para a sua altura", fmtNum(r.low, 1) + " para " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso em quilogramas", min: 30, max: 300 }, { id: "height", label: "Altura em centímetros", min: 100, max: 250 }, { id: "age", label: "Idade em anos", min: 10, max: 100 }],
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
sentenceText: "A sua taxa metabólica basal (TMB) é cerca de " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "TMB: " + fmtNum(r.value, 0) + " calorias por dia";
ctx.legendB.textContent = "Necessidade diária com atividade leve: " + fmtNum(Math.round(r.value * 1.375), 0) + " calorias";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a TMB " + fmtNum(r.value, 0) + " numa escala até 3,000");
renderTable(ctx.breakBody, [
["TMB em repouso (o seu resultado)", fmtNum(r.value, 0) + " calorias por dia"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calorias por dia"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calorias por dia"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calorias por dia"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Peso em quilogramas", min: 30, max: 300 }, { id: "height", label: "Altura em centímetros", min: 100, max: 250 }, { id: "age", label: "Idade em anos", min: 10, max: 100 }],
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
sentenceText: "A sua necessidade calórica diária (TDEE) é cerca de " + fmtNum(r.value, 0) + " calorias por dia. Esta é a sua queima em repouso de " +
fmtNum(r.bmr, 0) + " calorias vezes um fator de atividade de " + r.act + ". É apenas um guia, não um plano de dieta."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Calorias diárias (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Queima em repouso (TMB): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as calorias diárias " + fmtNum(r.value, 0) + " numa escala até 4,000");
renderTable(ctx.breakBody, [
["Queima em repouso (TMB)", fmtNum(r.bmr, 0) + " calorias por dia"],
["Fator de atividade", String(r.act)],
["Calorias diárias, TDEE (o seu resultado)", fmtNum(r.value, 0) + " calorias por dia"],
["Para perder cerca de meio quilograma por semana", fmtNum(r.value - 500, 0) + " calorias por dia"],
["Para ganhar peso devagar", fmtNum(r.value + 500, 0) + " calorias por dia"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0 }, { id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " cresce para " + fmtNum(r.value, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" às " + fmtNum(r.rate, 2) + "% ao ano, composto " + (r.n === 1 ? "uma vez por ano" : r.n + " vezes por ano") + ", na sua própria moeda."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Juros ganhos: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montante inicial: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros ganhos " + fmtNum(r.interest, 2) + " do valor futuro " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Montante inicial", fmtNum(r.principal, 2)],
["Juros ganhos", fmtNum(r.interest, 2)],
["Valor futuro (o seu resultado)", fmtNum(r.value, 2)],
["Taxa anual efetiva", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Uma das datas não é uma data real do calendário. Escolha ambas as datas nas caixas do calendário." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Ambas as datas têm de estar entre 1900 e 2100. Escolha datas dentro desse intervalo." };
}
var g = readNums(v, [{ id: "days", label: "Número de dias", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " dia" : " dias"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " dia" : " dias");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " dias antes de " : fmtNum(r.days, 0) + " dias depois de ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Há " + betweenText + " entre " + fmtDateLong(r.start) + " e " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " é " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Dias entre as datas: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra a mostrar " + betweenText + " numa escala até um ano");
renderTable(ctx.breakBody, [
["Dias entre as duas datas (o seu resultado)", betweenText],
[fmtNum(r.days, 0) + " dias depois de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " dias antes de " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "O preço de venda é " + fmtNum(r.value, 2) + " após poupar " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% de desconto no preço de " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Preço de venda: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Poupa: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o preço de venda " + fmtNum(r.value, 2) + " do preço total " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Preço total", fmtNum(r.price, 2)],
["Desconto (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Poupa", fmtNum(r.saved, 2)],
["Preço de venda (o seu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Primeiro número superior", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Primeiro número inferior", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Segundo número superior", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Segundo número inferior", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Uma fração não pode ter zero no denominador. Altere qualquer número zero no denominador para outro número." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "As frações precisam de números inteiros em cima e em baixo. Escreva números inteiros, por exemplo 1 sobre 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Não pode dividir por uma fração que vale zero. Altere a segunda fração para uma que não seja zero." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (cerca de " + fmtNum(r.value, 2) + " como decimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Resposta: " + frac;
ctx.legendB.textContent = "Como decimal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a resposta " + frac + " como parte de 1");
renderTable(ctx.breakBody, [
["Primeira fração", r.n1 + "/" + r.d1],
["Segunda fração", r.n2 + "/" + r.d2],
["Resposta como fração (o seu resultado)", frac],
["Resposta como decimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("AUD", r.value) + " por ano com um salário de " + fmtMoney("AUD", r.salary) +
", calculado sem deduções ou compensações reclamadas. A taxa Medicare não está incluída."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Limiar isento de imposto: A$18,200";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("AUD", r.value) + " do salário " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("AUD", r.salary)],
["Limiar isento de imposto", "A$18,200"],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("AUD", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("AUD", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto federal sobre o rendimento é " + fmtMoney("CAD", r.value) + " por ano com um salário de " + fmtMoney("CAD", r.salary) +
", após o crédito do montante pessoal básico de " + fmtMoney("CAD", r.credit) + ". O imposto provincial não está incluído."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto federal sobre o rendimento: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Montante pessoal básico: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto federal sobre o rendimento " + fmtMoney("CAD", r.value) + " do salário " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("CAD", r.salary)],
["Imposto sobre os escalões, antes dos créditos", fmtMoney("CAD", r.gross)],
["Montante pessoal básico", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Imposto federal sobre o rendimento (o seu resultado)", fmtMoney("CAD", r.value)],
["Imposto federal por mês", fmtMoney("CAD", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }, { id: "code", label: "Número do código fiscal", min: 0, max: 9999 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("GBP", r.value) + " por ano com um salário de " + fmtMoney("GBP", r.salary) +
", após um abono pessoal de " + fmtMoney("GBP", r.pa) + " com o código fiscal " + fmtNum(r.code, 0) + "L. A Segurança Social não está incluída."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Rendimento tributável: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("GBP", r.value) + " do salário " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("GBP", r.salary)],
["Abono pessoal", "\u2212" + fmtMoney("GBP", r.pa)],
["Rendimento tributável", fmtMoney("GBP", r.taxable)],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("GBP", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("GBP", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto federal sobre o rendimento é " + fmtMoney("USD", r.value) + " por ano com um salário de " + fmtMoney("USD", r.salary) +
", após o " + fmtMoney("USD", r.ded) + " dedução padrão. O imposto estadual e o FICA não estão incluídos."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto federal sobre o rendimento: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Rendimento tributável: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto federal sobre o rendimento " + fmtMoney("USD", r.value) + " do salário " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("USD", r.salary)],
["Dedução padrão", "\u2212" + fmtMoney("USD", r.ded)],
["Rendimento tributável", fmtMoney("USD", r.taxable)],
["Imposto federal sobre o rendimento (o seu resultado)", fmtMoney("USD", r.value)],
["Imposto federal por mês", fmtMoney("USD", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Taxa anual nominal", min: 0, max: 100 }],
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
sentenceText: "O rendimento anual (APY) é " + fmtPct(r.value) + " para uma taxa nominal de " + fmtNum(r.rate, 2) +
"% ao ano composto " + (r.n === 1 ? "uma vez por ano" : r.n + " vezes por ano") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Rendimento anual: " + fmtPct(r.value);
ctx.legendB.textContent = "Taxa nominal: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o rendimento anual " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Taxa anual nominal", fmtPct(r.rate)],
["Vezes composto por ano", String(r.n)],
["Rendimento anual, APY (o seu resultado)", fmtPct(r.value)],
["Em que 100 crescem num ano", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Montante do empréstimo", min: 0 }, { id: "rate", label: "Taxa de juro", min: 0, max: 100 }, { id: "years", label: "Prazo em anos", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "A sua prestação mensal é " + fmtNum(r.value, 2) + " para um empréstimo de " + fmtNum(r.loan, 2) +
" ao longo de " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Juros totais: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montante pedido emprestado: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros totais " + fmtNum(r.interest, 2) + " do total pago " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Montante pedido emprestado", fmtNum(r.loan, 2)],
["Prestação mensal (o seu resultado)", fmtNum(r.value, 2)],
["Juros totais", fmtNum(r.interest, 2)],
["Total pago ao longo de " + fmtNum(r.years, 0) + " anos", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Montante do empréstimo", min: 0 }, { id: "rate", label: "Taxa de juro", min: 0, max: 100 }, { id: "years", label: "Prazo em anos", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "A sua prestação mensal é " + fmtMoney(cur, r.value) + " para um empréstimo de " + fmtMoney(cur, r.loan) +
" ao longo de " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " às " + fmtNum(r.rate, 2) + "% ao ano."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Juros totais: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros totais " + fmtMoney(cur, r.interest) + " do total pago " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Montante do empréstimo", fmtMoney(cur, r.loan)],
["Prestação mensal (o seu resultado)", fmtMoney(cur, r.value)],
["Juros totais", fmtMoney(cur, r.interest)],
["Total pago ao longo de " + fmtNum(r.years, 0) + " anos", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " aumento" : (r.value < 0 ? " diminuição" : " sem alteração");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "um aumento" : (r.value < 0 ? "uma diminuição" : "sem alteração");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "De " + fmtNum(r.a, 2) + " para " + fmtNum(r.b, 2) + " é " + word + " de " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Novo valor: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Medido em relação ao maior dos dois valores";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o novo valor " + fmtNum(r.b, 2) + " em relação ao valor anterior " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Valor antigo", fmtNum(r.a, 2)],
["Novo valor", fmtNum(r.b, 2)],
["Diferença (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Troco (o seu resultado)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " é " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "O seu resultado: " + fmtNum(part, 2);
ctx.legendB.textContent = "O resto: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar " + fmtNum(part, 2) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% de " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% de " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " (o seu resultado)", fmtNum(part, 2)],
["O que resta (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Número inteiro", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Poupanças atuais", min: 0 }, { id: "monthly", label: "Poupança mensal", min: 0 }, { id: "rate", label: "Taxa de crescimento anual que espera", min: 0, max: 100 }, { id: "years", label: "Anos até à reforma", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "As suas poupanças podem valer " + fmtNum(r.value, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" se crescerem a " + fmtNum(r.rate, 2) + "% ao ano e poupa " + fmtNum(r.monthly, 2) +
" por mês, na sua própria moeda. A taxa de crescimento é uma suposição sua, não uma promessa."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Crescimento: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "O que paga: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o crescimento " + fmtNum(r.growth, 2) + " do fundo projetado " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Poupanças atuais", fmtNum(r.current, 2)],
["Poupança mensal", fmtNum(r.monthly, 2)],
["Total que paga", fmtNum(r.paid, 2)],
["Crescimento a " + fmtNum(r.rate, 2) + "% ao ano", fmtNum(r.growth, 2)],
["Fundo projetado (o seu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }, { id: "hours", label: "Horas por semana", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Semanas trabalhadas por ano", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "A sua taxa horária é " + fmtNum(r.value, 2) + " para um salário anual de " + fmtNum(r.salary, 2) +
" às " + fmtNum(r.hours, 0) + " horas por semana durante " + fmtNum(r.weeks, 0) + " semanas por ano, na sua própria moeda."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Taxa horária: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Horas por ano: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a taxa horária " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Salário anual", fmtNum(r.salary, 2)],
["Horas por semana", fmtNum(r.hours, 0)],
["Semanas por ano", fmtNum(r.weeks, 0)],
["Horas por ano", fmtNum(r.hoursYear, 0)],
["Taxa horária (o seu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Preço antes de impostos", min: 0 }, { id: "rate", label: "Taxa do imposto sobre vendas", min: 0, max: 100 }],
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
sentenceText: "O total a pagar é " + fmtNum(r.value, 2) + ": o preço de " + fmtNum(r.price, 2) + " mais imposto sobre vendas de " +
fmtNum(r.tax, 2) + " às " + fmtNum(r.rate, 2) + "%, na sua própria moeda."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Imposto sobre vendas: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Preço antes de impostos: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre vendas " + fmtNum(r.tax, 2) + " do total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Preço antes de impostos", fmtNum(r.price, 2)],
["Taxa do imposto sobre vendas", fmtNum(r.rate, 2) + "%"],
["Imposto sobre vendas", fmtNum(r.tax, 2)],
["Total a pagar (o seu resultado)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Montante pretendido", min: 0, allowZero: false }, { id: "years", label: "Anos para poupar", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }],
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
sentenceText: "Poupe " + fmtNum(r.value, 2) + " por mês durante " + fmtNum(r.months, 0) + " meses para atingir " +
fmtNum(r.target, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Paga: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Os juros somam: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o que paga " + fmtNum(r.paid, 2) + " do objetivo " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Montante pretendido", fmtNum(r.target, 2)],
["Poupança mensal (o seu resultado)", fmtNum(r.value, 2)],
["Meses de poupança", fmtNum(r.months, 0)],
["Total que paga", fmtNum(r.paid, 2)],
["Juros ganhos pelo caminho", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Essa soma é demasiado longa. Mantenha-a abaixo de 200 caracteres." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Essa soma não pode ser calculada: " + (e && e.message ? e.message : "verifique os parênteses e os símbolos.") + "Os ângulos estão em graus e % significa percentagem (50% é 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Essa soma é demasiado grande para mostrar como número. Experimente números menores." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Os ângulos estão em graus e a resposta é arredondada para cima (metade para cima) até 10 casas decimais."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Resposta: " + fmtSci(r.value);
ctx.legendB.textContent = "Soma: " + r.expr;
ctx.bar.setAttribute("aria-label", "Barra a mostrar a resposta " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Resposta (o seu resultado)", fmtSci(r.value)],
["Resposta com 2 casas decimais", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0 }, { id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "O total é " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " mais " + fmtNum(r.interest, 2) +
" de juros simples a " + fmtNum(r.rate, 2) + "% ao ano durante " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", na sua própria moeda."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Juros ganhos: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montante inicial: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros " + fmtNum(r.interest, 2) + " do total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Montante inicial", fmtNum(r.principal, 2)],
["Juros simples", fmtNum(r.interest, 2)],
["Montante total (o seu resultado)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "O desvio-padrão precisa de pelo menos dois números. Escreva dois ou mais números, separados por vírgulas." };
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
sentenceText: "O desvio-padrão do seu " + r.nums.length + " números é " + fmtNum(r.value, 4) +
" (desvio-padrão populacional, calculado a partir da média de " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Desvio-padrão: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Média: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o desvio-padrão " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Quantos números", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Desvio-padrão (o seu resultado)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("AUD", r.value) + " por ano (" + fmtMoney("AUD", r.monthly) +
" por mês) de um salário de " + fmtMoney("AUD", r.salary) + " após o imposto sobre o rendimento e a taxa Medicare. O seu empregador também paga " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Imposto e taxa retirados: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("AUD", r.value) + " do salário " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("AUD", r.salary)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("AUD", r.tax)],
["Taxa Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Salário líquido por ano (o seu resultado)", fmtMoney("AUD", r.value)],
["Salário líquido por mês", fmtMoney("AUD", r.monthly)],
["Super pago pelo seu empregador (12%, além disso)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("CAD", r.value) + " por ano (" + fmtMoney("CAD", r.monthly) +
" por mês) de um salário de " + fmtMoney("CAD", r.salary) + " após o imposto federal sobre o rendimento, o CPP e o EI. O imposto provincial não está incluído e o Quebeque não está abrangido."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Imposto federal, CPP e EI retirados: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("CAD", r.value) + " do salário " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("CAD", r.salary)],
["Imposto federal sobre o rendimento", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (segunda contribuição adicional)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Seguro de Emprego (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Salário líquido por ano (o seu resultado)", fmtMoney("CAD", r.value)],
["Salário líquido por mês", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }, { id: "code", label: "Número do código fiscal", min: 0, max: 9999 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("GBP", r.value) + " por ano (" + fmtMoney("GBP", r.monthly) +
" por mês) de um salário de " + fmtMoney("GBP", r.salary) + " após o imposto sobre o rendimento e a Segurança Social, com o código fiscal " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Imposto e Segurança Social retirados: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("GBP", r.value) + " do salário " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("GBP", r.salary)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("GBP", r.tax)],
["Segurança Social (Classe 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Salário líquido por ano (o seu resultado)", fmtMoney("GBP", r.value)],
["Salário líquido por mês", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("USD", r.value) + " por ano (" + fmtMoney("USD", r.monthly) +
" por mês) de um salário de " + fmtMoney("USD", r.salary) + " após o imposto federal sobre o rendimento e o FICA. O imposto estadual não está incluído."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Imposto e FICA retirados: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("USD", r.value) + " do salário " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("USD", r.salary)],
["Imposto federal sobre o rendimento", "\u2212" + fmtMoney("USD", r.fed)],
["Segurança Social (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% mais 0.9% extra se aplicável)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Salário líquido por ano (o seu resultado)", fmtMoney("USD", r.value)],
["Salário líquido por mês", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Uma das horas não é válida. As horas vão de 0 a 23 e os minutos de 0 a 59." };
var g = readNums(v, [{ id: "hours", label: "Horas a somar ou subtrair", min: 0, max: 23 }, { id: "minutes", label: "Minutos a somar ou subtrair", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "menos " : "mais ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "O tempo entre " + fmtClock(r.start) + " e " + fmtClock(r.end) + " é " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " é " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Tempo entre as duas horas: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Barra a mostrar " + durText + " de um dia inteiro");
renderTable(ctx.breakBody, [
["Tempo entre as duas horas (o seu resultado)", durText],
[fmtClock(r.start) + " mais " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " menos " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Total da fatura", min: 0 }, { id: "tip", label: "Percentagem da gorjeta", min: 0, max: 100 }, { id: "people", label: "Número de pessoas", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Cada um dos " + fmtNum(r.people, 0) + " pessoas pagam " + fmtNum(r.value, 2) + ": a fatura de " + fmtNum(r.bill, 2) +
" mais uma gorjeta de " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) é " + fmtNum(r.total, 2) + " no total, na sua própria moeda."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Cada pessoa paga: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Gorjeta: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a gorjeta " + fmtNum(r.tipAmt, 2) + " do total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Gorjeta (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Total a pagar", fmtNum(r.total, 2)],
["Número de pessoas", fmtNum(r.people, 0)],
["Cada pessoa paga (o seu resultado)", fmtNum(r.value, 2)],
["Gorjeta por pessoa", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Taxa de IVA", min: 0, max: 100 }],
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
? "O preço sem IVA é " + fmtNum(r.net, 2) + ": o IVA dentro de " + fmtNum(r.gross, 2) + " às " + fmtNum(r.rate, 2) + "% é " + fmtNum(r.vat, 2) + "."
: "O preço com IVA é " + fmtNum(r.gross, 2) + ": IVA de " + fmtNum(r.vat, 2) + " às " + fmtNum(r.rate, 2) + "% em " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "IVA: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Preço líquido: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o IVA " + fmtNum(r.vat, 2) + " do preço bruto " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Preço líquido (sem IVA)", fmtNum(r.net, 2)],
["IVA a " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Preço bruto (com IVA)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " é " + fmtPct(r.value) + " de " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "A parte: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "O resto do todo: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar " + fmtNum(r.a, 2) + " como " + fmtPct(r.value) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Número inteiro", fmtNum(r.b, 2)],
["Parte (o seu resultado)", fmtPct(r.value)],
["Resto do todo (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
