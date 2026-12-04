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
fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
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
sentenceText: fmtNum(r.principal, 2) + " cresce para " + fmtNum(r.value, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") +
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
" ao longo de " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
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
" ao longo de " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + " às " + fmtNum(r.rate, 2) + "% ao ano."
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
sentenceText: "As suas poupanças podem valer " + fmtNum(r.value, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") +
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
fmtNum(r.target, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + " às " + fmtNum(r.rate, 2) + "% ao ano, na sua própria moeda."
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
" de juros simples a " + fmtNum(r.rate, 2) + "% ao ano durante " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + ", na sua própria moeda."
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

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Número de ações", min: 0, allowZero: false }, { id: "price", label: "Preço da ação", min: 0, allowZero: false }, { id: "div", label: "Dividendo anual por ação", min: 0 }, { id: "divgrowth", label: "Crescimento do dividendo por ano", min: -90, max: 100 }, { id: "pricegrowth", label: "Crescimento do preço da ação por ano", min: -90, max: 100 }, { id: "years", label: "Anos", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Taxa de imposto sobre dividendos", min: 0, max: 100 }],
          "Escreva as ações, o preço, o dividendo e os anos e a projeção aparece aqui — sem botão para premir.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“Anos” tem de ser um número inteiro de anos, porque os dividendos aqui são pagos uma vez por ano. Introduza um número inteiro." };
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
          sentenceText: fmtNum(r.startShares, 2) + " ações compradas por " + fmtNum(r.startValue, 2) + " poderão valer " + fmtNum(r.value, 2) +
            " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + ", pagando " + fmtNum(r.totalDiv, 2) +
            " em dividendos após impostos ao longo do caminho, na sua própria moeda. Os dividendos e os preços são as suas próprias premissas, não uma promessa."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Crescimento em valor: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Valor inicial: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Barra a mostrar o crescimento em valor " + fmtNum(growth, 2) + " do valor final " + fmtNum(r.value, 2));
        var rows = [
          ["Valor inicial (" + fmtNum(r.startShares, 2) + " ações a " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Total de dividendos recebidos (após impostos)", fmtNum(r.totalDiv, 2)],
          ["Ações no fim", fmtNum(r.endShares, 2)],
          ["Preço da ação no fim", fmtNum(r.endPrice, 2)],
          ["Valor final da carteira (o seu resultado)", fmtNum(r.value, 2)],
          ["Rendimento de dividendos no ano final (antes de impostos)", fmtNum(r.finalYearDiv, 2)],
          ["Rendimento sobre o custo (dividendo do ano final ÷ valor inicial)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dividendo do ano " + row.year + " (após impostos)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividendo anual por ação", min: 0 }, { id: "price", label: "Preço da ação", min: 0, allowZero: false }],
          "Escreva o dividendo anual por ação e o preço da ação e o rendimento aparece aqui — sem botão para premir.");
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
          sentenceText: "Um dividendo de " + fmtNum(r.div, 2) + " por ano sobre uma ação com preço de " + fmtNum(r.price, 2) +
            " é um rendimento de dividendos de " + fmtPct(r.value) + ". Cem ações pagariam " + fmtNum(r.yearly100, 2) +
            " por ano, cerca de " + fmtNum(r.monthly100, 2) + " por mês, na sua própria moeda."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Rendimento de dividendos: " + fmtPct(r.value);
        ctx.legendB.textContent = "Preço da ação: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Barra a mostrar um rendimento de dividendos de " + fmtPct(r.value) + " numa escala até 10%");
        var rows = [
          ["Dividendo anual por ação", fmtNum(r.div, 2)],
          ["Preço da ação", fmtNum(r.price, 2)],
          ["Rendimento de dividendos (o seu resultado)", fmtPct(r.value)],
          ["Dividendo anual de 100 ações", fmtNum(r.yearly100, 2)],
          ["Rendimento mensal médio de 100 ações", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividendo por ação necessário para um rendimento de " + target + "% a este preço", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Montante do dividendo", min: 0, allowZero: false }],
          "Escreva o montante do dividendo e escolha o país e as taxas, e o imposto aparece aqui — sem botão para premir.");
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
            sentenceText: "O imposto federal dos EUA sobre um dividendo " + (r.qualified ? "qualificado" : "não qualificado") +
              " de " + fmtNum(r.amount, 2) + " a " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", mais o imposto sobre o rendimento líquido de investimentos de 3.8%," : "") +
              " é " + fmtNum(r.tax, 2) + ", restando " + fmtNum(r.after, 2) + " após impostos, em dólares dos EUA. O imposto estadual não está incluído."
          });
          rows = [
            ["Montante do dividendo", fmtNum(r.amount, 2)],
            ["Tipo de dividendo", r.qualified ? "Qualificado" : "Não qualificado"],
            ["Taxa federal que escolheu", fmtPct(r.rate)],
            ["Imposto federal a essa taxa", fmtNum(r.amount * r.rate / 100, 2)],
            ["Imposto sobre o rendimento líquido de investimentos (3.8%)", fmtNum(r.niit, 2)],
            ["Imposto federal total (o seu resultado)", fmtNum(r.tax, 2)],
            ["Dividendo restante após impostos", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "O imposto federal canadiano sobre um dividendo " + (r.eligible ? "elegível" : "não elegível") +
              " de " + fmtNum(r.amount, 2) + " a uma taxa marginal federal de " + fmtNum(r.crate, 2) + "% é " + fmtNum(r.tax, 2) +
              " após o crédito fiscal federal sobre dividendos, restando " + fmtNum(r.after, 2) + " após o imposto federal, em dólares canadianos. O imposto provincial e o crédito provincial não estão incluídos."
          });
          rows = [
            ["Montante do dividendo", fmtNum(r.amount, 2)],
            ["Tipo de dividendo", r.eligible ? "Elegível" : "Não elegível"],
            ["Montante majorado (tributável)", fmtNum(r.taxable, 2)],
            ["Imposto federal antes do crédito", fmtNum(r.fed, 2)],
            ["Crédito fiscal federal sobre dividendos", "−" + fmtNum(r.credit, 2)],
            ["Imposto federal líquido (o seu resultado)", fmtNum(r.tax, 2)],
            ["Dividendo restante após o imposto federal", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Imposto: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Fica com: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto de " + fmtNum(r.tax, 2) + " de um dividendo de " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Preço do barco", min: 0, allowZero: false },
          { id: "down", label: "Entrada", min: 0 },
          { id: "years", label: "Prazo do empréstimo (anos)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Taxa de juro (APR)", min: 0, max: 40 }
        ], "Escreva o preço do barco, a entrada, o prazo e a taxa e a prestação mensal aparece aqui \u2014 sem botão para premir.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CPrazo do empréstimo (anos)\u201D tem de ser um número inteiro de anos, como 5 ou 10. Introduza um número inteiro." };
        if (down >= price) return { state: "invalid", message: "A entrada tem de ser inferior ao preço do barco, ou não resta nada para pedir emprestado. Introduza uma entrada menor." };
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
          sentenceText: "Pedir emprestados " + fmtNum(r.loan, 2) + " durante " + r.years + pluralWord(r.years, " ano", " anos") + " a " + fmtNum(r.apr, 2) + "% custa " + fmtNum(r.value, 2) + " por mês. Só os juros somam " + fmtNum(r.totalInterest, 2) + ", por isso o barco custa " + fmtNum(r.totalCost, 2) + " no total, incluindo a sua entrada."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Juros: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Empréstimo devolvido: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Barra que mostra que os juros são " + fmtNum(ipct, 1) + " por cento de tudo o que paga ao credor");
        var rows = [
          ["Preço do barco", fmtNum(r.price, 2)],
          ["Entrada", fmtNum(r.down, 2)],
          ["Valor emprestado", fmtNum(r.loan, 2)],
          ["Prestação mensal (o seu resultado)", fmtNum(r.value, 2)],
          ["Juros totais do empréstimo", fmtNum(r.totalInterest, 2)],
          ["Total de todos os pagamentos", fmtNum(r.totalPayments, 2)],
          ["Custo total incluindo a entrada", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo restante após o ano " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Valor da compra", min: 0, allowZero: false },
          { id: "rate", label: "Taxa de juro", min: 0, max: 20 },
          { id: "years", label: "Anos detido", min: 0, allowZero: false, max: 30 }
        ], "Escolha uma série, escreva o valor, a taxa e durante quanto tempo o título é detido e o valor aparece aqui \u2014 sem botão para premir.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201CAnos detido\u201D tem de ser em meios anos inteiros (0.5, 1, 1.5, 2 \u2026) porque os juros dos títulos de poupança são adicionados de seis em seis meses. Ajuste-o." };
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
        var sentence = "Um título " + name + " de " + fmtNum(r.amount, 2) + " a render " + fmtNum(r.rate, 2) + "% valeria " + fmtNum(r.value, 2) + " após " + fmtSci(r.years) + pluralWord(r.years, " ano", " anos") + " \u2014 " + fmtNum(r.interest, 2) + " disso são juros.";
        if (r.guaranteed) sentence += " O valor usa a garantia do Tesouro de que um título Series EE vale pelo menos o dobro do seu preço de compra aos 20 anos, porque a taxa por si só não chega lá.";
        if (r.penalty > 0) sentence += " Levantá-lo antes dos 5 anos faria perder os últimos 3 meses de juros, dando " + fmtNum(r.redeem, 2) + " em vez disso.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Juros ganhos: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Você investiu: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Barra que mostra que os juros são " + fmtNum(ipct, 1) + " por cento do valor do título");
        var rows = [
          ["Série do título", name],
          ["Valor da compra", fmtNum(r.amount, 2)],
          ["Taxa de juro usada", fmtNum(r.rate, 2) + "%"],
          ["Anos detido", fmtSci(r.years)],
          ["Juros ganhos", fmtNum(r.interest, 2)],
          ["Valor atual (o seu resultado)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Garantia de duplicação aos 20 anos aplicada", "Sim \u2014 valor elevado para " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Valor se levantado hoje (perdem-se 3 meses de juros)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Preço da casa", min: 0, allowZero: false },
          { id: "down", label: "Entrada", min: 0 },
          { id: "income", label: "Rendimento de trabalho independente (média de 2 anos)", min: 0, allowZero: false },
          { id: "debts", label: "Dívidas mensais", min: 0 },
          { id: "rate", label: "Taxa de juro", min: 0, max: 30 },
          { id: "years", label: "Prazo do empréstimo (anos)", min: 0, allowZero: false, max: 40 }
        ], "Escreva o preço da casa, a entrada, o seu rendimento médio de trabalho independente, as dívidas, a taxa e o prazo e a prestação e os rácios aparecem aqui \u2014 sem botão para premir.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201CPrazo do empréstimo (anos)\u201D tem de ser um número inteiro de anos, como 15 ou 30. Introduza um número inteiro." };
        if (down >= price) return { state: "invalid", message: "A entrada tem de ser inferior ao preço da casa, ou não resta nada para pedir emprestado. Introduza uma entrada menor." };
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
          ? "Essa prestação fica dentro da orientação 28/43 que os credores usam habitualmente."
          : "Essa prestação está acima da orientação 28/43 que os credores usam habitualmente \u2014 com estes valores, a maior prestação dentro da orientação é " + fmtNum(r.maxPmt, 2) + ", que permite uma casa de cerca de " + fmtNum(r.maxPrice, 2) + " com a sua entrada.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "A prestação de " + fmtNum(r.loan, 2) + " a " + fmtNum(r.rate, 2) + "% durante " + r.years + " anos é " + fmtNum(r.value, 2) + " por mês. Face a um rendimento mensal médio de " + fmtNum(r.mi, 2) + " isso é um rácio inicial de " + fmtNum(r.front, 2) + "% e um rácio total de " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Rácio total: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Limite de orientação habitual: 43%";
        ctx.bar.setAttribute("aria-label", "Barra que mostra o rácio total de " + fmtNum(r.back, 2) + " por cento face ao limite de orientação de 43 por cento");
        renderTable(ctx.breakBody, [
          ["Preço da casa", fmtNum(r.price, 2)],
          ["Entrada", fmtNum(r.down, 2)],
          ["Valor emprestado", fmtNum(r.loan, 2)],
          ["Prestação mensal (o seu resultado)", fmtNum(r.value, 2)],
          ["Rendimento mensal médio (média de 2 anos \u00F7 12)", fmtNum(r.mi, 2)],
          ["Rácio inicial (só a prestação)", fmtNum(r.front, 2) + "%"],
          ["Rácio total (prestação + dívidas)", fmtNum(r.back, 2) + "%"],
          ["Maior prestação dentro da orientação 28/43", fmtNum(r.maxPmt, 2)],
          ["Casa mais cara dentro da orientação (com a sua entrada)", fmtNum(r.maxPrice, 2)],
          ["Dentro da orientação 28/43?", r.within ? "Sim" : "Não"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Escreva uma expressão acima \u2014 por exemplo 36/48, 7/4, 12:18 ou 2x+3x \u2014 e a forma simplificada aparece aqui. Escolha primeiro que tipo de expressão é." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma fração que esta ferramenta consiga ler. Use a forma numerador/denominador com números inteiros, como 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "O denominador de uma fração não pode ser 0 \u2014 a divisão por zero não tem resposta. Altere o número de baixo." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("O maior divisor comum de " + Math.abs(num) + " e " + den + " é " + d + ".");
          if (d > 1) steps.push("Divida numerador e denominador por " + d + ": " + num + " \u00F7 " + d + " = " + rn + " e " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Numerador e denominador não partilham nenhum fator comum maior que 1, por isso a fração já está na sua forma mais simples.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Fração";
          } else {
            kindLabel = "Número misto";
            if (rd === 1) { result = String(rn); steps.push("O denominador divide o numerador exatamente, por isso a resposta é o número inteiro " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("O numerador é menor que o denominador, por isso fica uma fração própria: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Divida " + rn + " por " + rd + ": isso é " + whole + " inteiros com " + rem + " de resto, dando o número misto " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma razão que esta ferramenta consiga ler. Use a forma a:b, como 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma razão que esta ferramenta consiga ler. Ambos os lados de a:b têm de ser números, como 12:18." };
          if (b === 0) return { state: "invalid", message: "O segundo número de uma razão não pode ser 0. Altere-o." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Esta ferramenta de razões trabalha com números positivos. Retire o sinal de menos." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Multiplique ambos os lados por " + scale + " para eliminar as casas decimais: " + ai + ":" + bi + ".");
          steps.push("O maior divisor comum de " + ai + " e " + bi + " é " + g2 + ".");
          if (g2 > 1) steps.push("Divida ambos os lados por " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " e " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Razão";
        } else {
          kindLabel = "Álgebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma fração algébrica que esta ferramenta consiga ler. Use a forma 6x/9 \u2014 um termo sobre um número inteiro." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "O denominador de uma fração não pode ser 0. Altere-o." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Esta ferramenta simplifica coeficientes inteiros. Use um número inteiro à frente da variável." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("The greatest common divisor of " + ci + " and " + dn + " is " + gg + ".");
            if (gg > 1) steps.push("Divide the coefficient and the bottom by " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " and " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma expressão que esta ferramenta consiga ler. Use termos como 2x+3x ou 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201D não é uma expressão que esta ferramenta consiga ler. Use termos simples como 2x+3x, 10x-4x ou 3x+2y \u2014 uma variável por termo, sem parênteses nem potências." };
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
            steps.push("Agrupe os termos semelhantes \u2014 termos com exatamente a mesma parte variável.");
            steps.push("Some os coeficientes dentro de cada grupo e mantenha a parte variável inalterada.");
            if (keys.length < combined) steps.push("Os grupos que somam zero desaparecem por completo.");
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
          sentenceText: r.typed + " simplifica para " + r.result + ". Os passos abaixo mostram exatamente como se chega lá \u2014 nada é arredondado nem escondido."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Simplificado: " + r.result;
        ctx.legendB.textContent = "Você escreveu: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Barra para o resultado simplificado " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Passo " + (ix + 1), s]; });
        rows.push([r.kindLabel + " na sua forma mais simples (o seu resultado)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };


ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0 }, { id: "contribution", label: "Contribuição anual", min: 0 }, { id: "years", label: "Anos", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Retorno anual assumido do índice", min: -100, max: 100 }, { id: "cap", label: "Teto", min: 0, max: 100 }, { id: "floor", label: "Piso", min: 0, max: 100 }, { id: "participation", label: "Taxa de participação", min: 0, max: 1000 }],
          "Digite o montante inicial, a contribuição anual, os anos e as regras de crédito e o valor ilustrado aparece aqui \u2014 sem botão para pressionar.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "O piso não pode ficar acima do teto. Baixe o piso ou suba o teto e a ilustração aparece aqui." };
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
          sentenceText: "Com uma taxa creditada de " + fmtPct(r.credited) + " por ano, " + fmtNum(r.principal, 2) + " mais " + fmtNum(r.contrib, 2) +
            " por ano cresce para " + fmtNum(r.value, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") +
            ". Isto é uma ilustração de como funciona o crédito indexado \u2014 não é uma cotação de apólice nem aconselhamento de seguros."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Crescimento creditado: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Dinheiro que você colocou: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Barra mostrando o crescimento creditado " + fmtNum(r.growth, 2) + " do valor final " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Montante inicial", fmtNum(r.principal, 2)],
          ["Contribuições adicionadas", fmtNum(r.paidIn - r.principal, 2)],
          ["Total que você colocou", fmtNum(r.paidIn, 2)],
          ["Crescimento creditado", fmtNum(r.growth, 2)],
          ["Taxa creditada a cada ano", fmtPct(r.credited)],
          ["Valor final (o seu resultado)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Digite o montante alvo e os valores que conhece, escolha o que quer descobrir, e o valor em falta aparece aqui \u2014 sem botão para pressionar.";
        var gF = readNums(v, [{ id: "futureValue", label: "Valor futuro alvo", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }, { id: "years", label: "Anos", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0, allowZero: false }, { id: "years", label: "Anos", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0, allowZero: false }, { id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Com uma taxa de zero o dinheiro nunca cresce, por isso o tempo não pode ser calculado. Introduza uma taxa acima de zero." };
        if (fv <= p) return { state: "invalid", message: "O alvo não está acima do montante inicial, por isso não há tempo de crescimento para calcular. Introduza um alvo acima do montante inicial." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "uma vez por ano" : r.n + " vezes por ano";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Para chegar a " + fmtNum(r.fv, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") + " a " + fmtPct(r.rate) +
            " por ano, capitalizado " + nText + ", precisa de começar com " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " cresce para " + fmtNum(r.fv, 2) + " em " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") +
            " apenas se a taxa anual for de " + fmtPct(r.rate) + ", capitalizado " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " precisa de " + fmtNum(r.years, 2) + " anos para crescer para " + fmtNum(r.fv, 2) + " a " + fmtPct(r.rate) +
            " por ano, capitalizado " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Montante inicial (o seu resultado): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Valor futuro alvo: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Barra mostrando o montante inicial " + fmtNum(r.principal, 2) + " do valor futuro alvo " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Crescimento necessário: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Montante inicial: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Barra mostrando o crescimento necessário " + fmtNum(r.fv - r.principal, 2) + " do valor futuro alvo " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Valor futuro alvo", fmtNum(r.fv, 2)],
          ["Montante inicial" + (r.mode === "principal" ? " (o seu resultado)" : ""), fmtNum(r.principal, 2)],
          ["Taxa anual" + (r.mode === "rate" ? " (o seu resultado)" : ""), fmtPct(r.rate)],
          ["Anos" + (r.mode === "anos" ? " (o seu resultado)" : ""), fmtNum(r.years, 2)],
          ["Capitalização", r.n === 1 ? "Uma vez por ano" : r.n + " vezes por ano"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Montante inicial", min: 0 }, { id: "rate", label: "Taxa de juro anual", min: 0, max: 100 }, { id: "years", label: "Anos", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Montante retirado em cada período", min: 0 }],
          "Digite o montante inicial, a taxa anual, os anos e o montante que retira e o saldo restante aparece aqui \u2014 sem botão para pressionar.");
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
        var freq = r.n === 1 ? "a cada ano" : r.n === 2 ? "a cada semestre" : r.n === 4 ? "a cada trimestre" : r.n === 12 ? "a cada mês" : "a cada período";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " a " + fmtPct(r.rate) + " por ano, retirando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", acaba no ano " + Math.ceil(r.depPeriod / r.n) + " \u2014 depois disso não resta nada para retirar. No total retirou " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " a " + fmtPct(r.rate) + " por ano, retirando " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", deixa " + fmtNum(r.value, 2) + " após " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ano", "anos") +
            ". Você retirou " + fmtNum(r.totW, 2) + " pelo caminho.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Juros ganhos: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Montante inicial: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Barra mostrando os juros ganhos " + fmtNum(r.totI, 2) + " face a um montante inicial de " + fmtNum(r.principal, 2));
        var rows = [
          ["Montante inicial", fmtNum(r.principal, 2)],
          ["Juros ganhos", fmtNum(r.totI, 2)],
          ["Total retirado", fmtNum(r.totW, 2)],
          ["Saldo final (o seu resultado)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["O dinheiro acaba", "Ano " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Idade em anos", min: 10, max: 100 }, { id: "weight", label: "Peso em quilogramas", min: 30, max: 300 }, { id: "height", label: "Altura em centímetros", min: 100, max: 250 }],
          "Digite a sua idade, peso e altura e a sua idade metabólica aparece aqui \u2014 sem botão para pressionar.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CGordura corporal\u201D deve ser uma percentagem entre 1 e 70, ou a caixa deve ficar em branco. Verifique o valor e tente novamente." };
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
        var diffText = diff === 0 ? "a mesma que a sua idade real" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " ano " : " anos ") + (diff > 0 ? "a mais do que a sua idade real" : "a menos do que a sua idade real");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "O seu gasto em repouso (TMB) é de cerca de " + fmtNum(r.bmr, 0) + " calorias por dia. Na curva de idade de Mifflin-St Jeor esse é o gasto de uma pessoa de " +
            fmtNum(r.value, 0) + " anos com o seu porte, por isso a sua idade metabólica é de cerca de " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". É apenas uma estimativa, não uma medição médica."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Idade metabólica: " + fmtNum(r.value, 0) + " anos";
        ctx.legendB.textContent = "A sua idade real: " + fmtNum(r.age, 0) + " anos";
        ctx.bar.setAttribute("aria-label", "Barra mostrando a idade metabólica " + fmtNum(r.value, 0) + " numa escala até aos 90 anos");
        renderTable(ctx.breakBody, [
          ["A sua idade real", fmtNum(r.age, 0) + " anos"],
          ["Gasto em repouso (TMB)", fmtNum(r.bmr, 0) + " calorias por dia"],
          ["Método de TMB", r.method === "katch" ? "Katch-McArdle (usa a sua gordura corporal)" : "Equação de Mifflin-St Jeor"],
          ["Idade metabólica (o seu resultado)", fmtNum(r.value, 0) + " anos"],
          ["Comparada com a sua idade real", diff === 0 ? "A mesma" : Math.abs(diff) + (Math.abs(diff) === 1 ? " ano " : " anos ") + (diff > 0 ? "a mais" : "a menos")]
        ]);
      }
    };
