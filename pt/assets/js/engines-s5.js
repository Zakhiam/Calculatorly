ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("NZD", r.value) + " por ano (" + fmtMoney("NZD", r.monthly) +
" por mês) de um salário de " + fmtMoney("NZD", r.salary) + " após o imposto sobre o rendimento e a taxa ACC para trabalhadores."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Imposto sobre o rendimento e taxa ACC retirados: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("NZD", r.value) + " do salário " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("NZD", r.salary)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("NZD", r.tax)],
["Taxa ACC para trabalhadores", "\u2212" + fmtMoney("NZD", r.acc)],
["Salário líquido por ano (o seu resultado)", fmtMoney("NZD", r.value)],
["Salário líquido por mês", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("NZD", r.value) + " por ano com um salário de " + fmtMoney("NZD", r.salary) +
", calculado sem deduções reclamadas. A taxa ACC não está incluída."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Taxa mais baixa: 10.5% até NZ$15,600";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("NZD", r.value) + " do salário " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("NZD", r.salary)],
["Taxa de imposto mais baixa", "10.5% até NZ$15,600"],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("NZD", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("NZD", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("EUR", r.value) + " por ano (" + fmtMoney("EUR", r.monthly) +
" por mês) de um salário de " + fmtMoney("EUR", r.salary) + " após o imposto sobre o rendimento, a Taxa Social Universal e o PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Imposto sobre o rendimento, USC e PRSI retirados: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("EUR", r.value) + " do salário " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("EUR", r.salary)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("EUR", r.tax)],
["Taxa Social Universal (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Salário líquido por ano (o seu resultado)", fmtMoney("EUR", r.value)],
["Salário líquido por mês", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("EUR", r.value) + " por ano com um salário de " + fmtMoney("EUR", r.salary) +
", calculado com os créditos fiscais padrão. A Taxa Social Universal e o PRSI não estão incluídos."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Créditos fiscais: €4,000.00";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("EUR", r.value) + " do salário " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("EUR", r.salary)],
["Créditos fiscais", "€4,000.00"],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("EUR", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("EUR", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("EUR", r.value) + " por ano (" + fmtMoney("EUR", r.monthly) +
" por mês) de um salário de " + fmtMoney("EUR", r.salary) + " após o imposto sobre o rendimento, a sobretaxa de solidariedade e a segurança social, na classe fiscal I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Imposto sobre o rendimento, sobretaxa e segurança social retirados: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("EUR", r.value) + " do salário " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("EUR", r.salary)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("EUR", r.tax)],
["Sobretaxa de solidariedade", "\u2212" + fmtMoney("EUR", r.soli)],
["Segurança social", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Salário líquido por ano (o seu resultado)", fmtMoney("EUR", r.value)],
["Salário líquido por mês", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("EUR", r.value) + " por ano com um salário de " + fmtMoney("EUR", r.salary) +
", calculado após o abono básico e o abono de despesas de trabalho. A segurança social e a sobretaxa de solidariedade não estão incluídas."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Abono isento de imposto: €12,348";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("EUR", r.value) + " do salário " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("EUR", r.salary)],
["Abono básico (Grundfreibetrag)", "€12,348"],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("EUR", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("EUR", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu salário líquido é " + fmtMoney("SGD", r.value) + " por ano (" + fmtMoney("SGD", r.monthly) +
" por mês) de um salário de " + fmtMoney("SGD", r.salary) + " após a sua contribuição para o CPF e o imposto sobre o rendimento."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salário líquido: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF e imposto sobre o rendimento retirados: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o salário líquido " + fmtMoney("SGD", r.value) + " do salário " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("SGD", r.salary)],
["Contribuição CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Imposto sobre o rendimento", "\u2212" + fmtMoney("SGD", r.tax)],
["Salário líquido por ano (o seu resultado)", fmtMoney("SGD", r.value)],
["Salário líquido por mês", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salário anual", min: 0 }],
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
sentenceText: "O seu imposto sobre o rendimento é " + fmtMoney("SGD", r.value) + " por ano com um salário de " + fmtMoney("SGD", r.salary) +
", calculado sobre o seu rendimento tributável (salário menos CPF). Não são reclamados outros abatimentos."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposto sobre o rendimento: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Escalão isento de imposto: 0% até S$20,000";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto sobre o rendimento " + fmtMoney("SGD", r.value) + " do salário " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salário bruto", fmtMoney("SGD", r.salary)],
["Primeiro escalão (0%)", "S$20,000"],
["Imposto sobre o rendimento (o seu resultado)", fmtMoney("SGD", r.value)],
["Imposto sobre o rendimento por mês", fmtMoney("SGD", r.monthly)],
["Taxa efetiva de imposto", fmtPct(r.eff)]
]);
}
};
