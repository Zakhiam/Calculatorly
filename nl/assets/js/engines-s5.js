ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("NZD", r.value) + " per jaar (" + fmtMoney("NZD", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("NZD", r.salary) + " na inkomstenbelasting en de ACC-heffing voor verdieners."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Inkomstenbelasting en ACC-heffing eraf: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("NZD", r.value) + " van het salaris " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("NZD", r.salary)],
["Inkomstenbelasting", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-heffing voor verdieners", "\u2212" + fmtMoney("NZD", r.acc)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("NZD", r.value)],
["Nettoloon per maand", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("NZD", r.value) + " per jaar op een salaris van " + fmtMoney("NZD", r.salary) +
", berekend zonder aftrekposten. De ACC-heffing is niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Laagste tarief: 10.5% tot NZ$15,600";
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("NZD", r.value) + " van het salaris " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("NZD", r.salary)],
["Laagste belastingtarief", "10.5% tot NZ$15,600"],
["Inkomstenbelasting (uw resultaat)", fmtMoney("NZD", r.value)],
["Inkomstenbelasting per maand", fmtMoney("NZD", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("EUR", r.value) + " per jaar (" + fmtMoney("EUR", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("EUR", r.salary) + " na inkomstenbelasting, de universele sociale heffing en PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inkomstenbelasting, USC en PRSI eraf: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("EUR", r.value) + " van het salaris " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("EUR", r.salary)],
["Inkomstenbelasting", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("EUR", r.value)],
["Nettoloon per maand", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("EUR", r.value) + " per jaar op een salaris van " + fmtMoney("EUR", r.salary) +
", berekend met de standaard belastingkredieten. De universele sociale heffing en PRSI zijn niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Belastingkredieten: €4,000.00";
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("EUR", r.value) + " van het salaris " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("EUR", r.salary)],
["Belastingkredieten", "€4,000.00"],
["Inkomstenbelasting (uw resultaat)", fmtMoney("EUR", r.value)],
["Inkomstenbelasting per maand", fmtMoney("EUR", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("EUR", r.value) + " per jaar (" + fmtMoney("EUR", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("EUR", r.salary) + " na inkomstenbelasting, de solidariteitstoeslag en sociale verzekering, in belastingklasse I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inkomstenbelasting, toeslag en sociale verzekering eraf: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("EUR", r.value) + " van het salaris " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("EUR", r.salary)],
["Inkomstenbelasting", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidariteitstoeslag", "\u2212" + fmtMoney("EUR", r.soli)],
["Sociale verzekering", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("EUR", r.value)],
["Nettoloon per maand", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("EUR", r.value) + " per jaar op een salaris van " + fmtMoney("EUR", r.salary) +
", berekend na de basisaftrek en de aftrek voor werkkosten. Sociale verzekering en de solidariteitstoeslag zijn niet inbegrepen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Belastingvrije som: €12,348";
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("EUR", r.value) + " van het salaris " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("EUR", r.salary)],
["Basisaftrek (Grundfreibetrag)", "€12,348"],
["Inkomstenbelasting (uw resultaat)", fmtMoney("EUR", r.value)],
["Inkomstenbelasting per maand", fmtMoney("EUR", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw nettoloon is " + fmtMoney("SGD", r.value) + " per jaar (" + fmtMoney("SGD", r.monthly) +
" per maand) uit een salaris van " + fmtMoney("SGD", r.salary) + " na uw CPF-bijdrage en inkomstenbelasting."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoloon: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF en inkomstenbelasting eraf: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balk met nettoloon " + fmtMoney("SGD", r.value) + " van het salaris " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("SGD", r.salary)],
["CPF-bijdrage", "\u2212" + fmtMoney("SGD", r.cpf)],
["Inkomstenbelasting", "\u2212" + fmtMoney("SGD", r.tax)],
["Nettoloon per jaar (uw resultaat)", fmtMoney("SGD", r.value)],
["Nettoloon per maand", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jaarsalaris", min: 0 }],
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
sentenceText: "Uw inkomstenbelasting is " + fmtMoney("SGD", r.value) + " per jaar op een salaris van " + fmtMoney("SGD", r.salary) +
", berekend over uw belastbare inkomen (salaris min CPF). Er worden geen andere vrijstellingen geclaimd."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstenbelasting: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Belastingvrije schijf: 0% tot S$20,000";
ctx.bar.setAttribute("aria-label", "Balk met inkomstenbelasting " + fmtMoney("SGD", r.value) + " van het salaris " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Brutosalaris", fmtMoney("SGD", r.salary)],
["Eerste schijf (0%)", "S$20,000"],
["Inkomstenbelasting (uw resultaat)", fmtMoney("SGD", r.value)],
["Inkomstenbelasting per maand", fmtMoney("SGD", r.monthly)],
["Effectief belastingtarief", fmtPct(r.eff)]
]);
}
};
