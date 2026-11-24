ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = nzTax(salary);
var acc = nzAcc(salary);
var take = cents(salary - tax - acc);
return { state: "ok", value: take, salary: salary, tax: tax, acc: acc, monthly: take / 12 };
},
format: function (r) { return fmtMoney("NZD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("NZD", r.value),
sentenceText: "Tu sueldo neto es " + fmtMoney("NZD", r.value) + " al año (" + fmtMoney("NZD", r.monthly) +
" al mes) con un salario de " + fmtMoney("NZD", r.salary) + " después del impuesto sobre la renta y la tasa de la ACC para trabajadores."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Impuesto sobre la renta y tasa de la ACC descontados: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("NZD", r.value) + " del salario " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("NZD", r.salary)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("NZD", r.tax)],
["tasa de la ACC para trabajadores", "\u2212" + fmtMoney("NZD", r.acc)],
["Sueldo neto al año (tu resultado)", fmtMoney("NZD", r.value)],
["Sueldo neto al mes", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = nzTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("NZD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("NZD", r.value),
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("NZD", r.value) + " al año con un salario de " + fmtMoney("NZD", r.salary) +
", calculado sin desgravaciones reclamadas. No se incluye la tasa de la ACC."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Tasa más baja: 10.5% hasta NZ$15,600";
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("NZD", r.value) + " del salario " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("NZD", r.salary)],
["Tasa impositiva más baja", "10.5% hasta NZ$15,600"],
["Impuesto sobre la renta (tu resultado)", fmtMoney("NZD", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("NZD", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = ieTax(salary);
var usc = ieUsc(salary);
var prsi = iePrsi(salary);
var take = cents(salary - tax - usc - prsi);
return { state: "ok", value: take, salary: salary, tax: tax, usc: usc, prsi: prsi, monthly: take / 12 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "Tu sueldo neto es " + fmtMoney("EUR", r.value) + " al año (" + fmtMoney("EUR", r.monthly) +
" al mes) con un salario de " + fmtMoney("EUR", r.salary) + " después del impuesto sobre la renta, la Carga Social Universal y el PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Impuesto sobre la renta, USC y PRSI descontados: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("EUR", r.value) + " del salario " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("EUR", r.salary)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("EUR", r.tax)],
["Carga Social Universal (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Sueldo neto al año (tu resultado)", fmtMoney("EUR", r.value)],
["Sueldo neto al mes", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = ieTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("EUR", r.value) + " al año con un salario de " + fmtMoney("EUR", r.salary) +
", calculado con los créditos fiscales estándar. No se incluyen la Carga Social Universal ni el PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Créditos fiscales: €4,000.00";
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("EUR", r.value) + " del salario " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("EUR", r.salary)],
["Créditos fiscales", "€4,000.00"],
["Impuesto sobre la renta (tu resultado)", fmtMoney("EUR", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("EUR", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = deIncomeTax(salary);
var soli = deSoli(tax);
var soc = deSocial(salary);
var take = cents(salary - tax - soli - soc.total);
return { state: "ok", value: take, salary: salary, tax: tax, soli: soli, soc: soc, monthly: take / 12 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "Tu sueldo neto es " + fmtMoney("EUR", r.value) + " al año (" + fmtMoney("EUR", r.monthly) +
" al mes) con un salario de " + fmtMoney("EUR", r.salary) + " después del impuesto sobre la renta, el recargo de solidaridad y el seguro social, en la clase fiscal I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Impuesto sobre la renta, recargo y seguro social descontados: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("EUR", r.value) + " del salario " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("EUR", r.salary)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("EUR", r.tax)],
["Recargo de solidaridad", "\u2212" + fmtMoney("EUR", r.soli)],
["Seguro social", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Sueldo neto al año (tu resultado)", fmtMoney("EUR", r.value)],
["Sueldo neto al mes", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = deIncomeTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("EUR", r.value) + " al año con un salario de " + fmtMoney("EUR", r.salary) +
", calculado después de la asignación básica y la asignación por gastos de trabajo. No se incluyen el seguro social ni el recargo de solidaridad."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Asignación libre de impuestos: €12,348";
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("EUR", r.value) + " del salario " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("EUR", r.salary)],
["Asignación básica (Grundfreibetrag)", "€12,348"],
["Impuesto sobre la renta (tu resultado)", fmtMoney("EUR", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("EUR", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var cpf = sgCpf(salary);
var tax = sgTax(salary);
var take = cents(salary - cpf - tax);
return { state: "ok", value: take, salary: salary, cpf: cpf, tax: tax, monthly: take / 12 };
},
format: function (r) { return fmtMoney("SGD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("SGD", r.value),
sentenceText: "Tu sueldo neto es " + fmtMoney("SGD", r.value) + " al año (" + fmtMoney("SGD", r.monthly) +
" al mes) con un salario de " + fmtMoney("SGD", r.salary) + " después de tu aportación al CPF y el impuesto sobre la renta."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Sueldo neto: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF e impuesto sobre la renta descontados: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el sueldo neto " + fmtMoney("SGD", r.value) + " del salario " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("SGD", r.salary)],
["Aportación al CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Impuesto sobre la renta", "\u2212" + fmtMoney("SGD", r.tax)],
["Sueldo neto al año (tu resultado)", fmtMoney("SGD", r.value)],
["Sueldo neto al mes", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salario anual", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = sgTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("SGD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("SGD", r.value),
sentenceText: "Tu impuesto sobre la renta es " + fmtMoney("SGD", r.value) + " al año con un salario de " + fmtMoney("SGD", r.salary) +
", calculado sobre tu renta imponible (salario menos CPF). No se reclama ninguna otra desgravación."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impuesto sobre la renta: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Tramo libre de impuestos: 0% hasta S$20,000";
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto sobre la renta " + fmtMoney("SGD", r.value) + " del salario " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salario bruto", fmtMoney("SGD", r.salary)],
["Primer tramo (0%)", "S$20,000"],
["Impuesto sobre la renta (tu resultado)", fmtMoney("SGD", r.value)],
["Impuesto sobre la renta al mes", fmtMoney("SGD", r.monthly)],
["Tasa impositiva efectiva", fmtPct(r.eff)]
]);
}
};
