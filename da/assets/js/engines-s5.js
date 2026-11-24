ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("NZD", r.value) + " om året (" + fmtMoney("NZD", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("NZD", r.salary) + " efter indkomstskat og ACC-afgiften for indkomstmodtagere."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Indkomstskat og ACC-afgift trukket fra: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("NZD", r.value) + " ud af lønnen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("NZD", r.salary)],
["Indkomstskat", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-afgift for indkomstmodtagere", "\u2212" + fmtMoney("NZD", r.acc)],
["Nettoløn om året (dit resultat)", fmtMoney("NZD", r.value)],
["Nettoløn om måneden", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("NZD", r.value) + " om året på en løn på " + fmtMoney("NZD", r.salary) +
", regnet ud uden fradrag. ACC-afgiften er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Laveste sats: 10.5% til NZ$15,600";
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("NZD", r.value) + " ud af lønnen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("NZD", r.salary)],
["Laveste skattesats", "10.5% til NZ$15,600"],
["Indkomstskat (dit resultat)", fmtMoney("NZD", r.value)],
["Indkomstskat om måneden", fmtMoney("NZD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("EUR", r.value) + " om året (" + fmtMoney("EUR", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("EUR", r.salary) + " efter indkomstskat, den universelle socialafgift og PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Indkomstskat, USC og PRSI trukket fra: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("EUR", r.value) + " ud af lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("EUR", r.salary)],
["Indkomstskat", "\u2212" + fmtMoney("EUR", r.tax)],
["Den universelle socialafgift (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Nettoløn om året (dit resultat)", fmtMoney("EUR", r.value)],
["Nettoløn om måneden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("EUR", r.value) + " om året på en løn på " + fmtMoney("EUR", r.salary) +
", regnet ud med standardskattekreditterne. Den universelle socialafgift og PRSI er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattefradrag: €4,000.00";
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("EUR", r.value) + " ud af lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("EUR", r.salary)],
["Skattefradrag", "€4,000.00"],
["Indkomstskat (dit resultat)", fmtMoney("EUR", r.value)],
["Indkomstskat om måneden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("EUR", r.value) + " om året (" + fmtMoney("EUR", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("EUR", r.salary) + " efter indkomstskat, solidaritetstillægget og socialforsikring, i skatteklasse I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Indkomstskat, tillæg og socialforsikring trukket fra: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("EUR", r.value) + " ud af lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("EUR", r.salary)],
["Indkomstskat", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidaritetstillæg", "\u2212" + fmtMoney("EUR", r.soli)],
["Socialforsikring", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Nettoløn om året (dit resultat)", fmtMoney("EUR", r.value)],
["Nettoløn om måneden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("EUR", r.value) + " om året på en løn på " + fmtMoney("EUR", r.salary) +
", regnet ud efter grundfradraget og fradraget for arbejdsudgifter. Socialforsikring og solidaritetstillægget er ikke medregnet."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattefrit fradrag: €12,348";
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("EUR", r.value) + " ud af lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("EUR", r.salary)],
["Grundfradrag (Grundfreibetrag)", "€12,348"],
["Indkomstskat (dit resultat)", fmtMoney("EUR", r.value)],
["Indkomstskat om måneden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din nettoløn er " + fmtMoney("SGD", r.value) + " om året (" + fmtMoney("SGD", r.monthly) +
" om måneden) fra en løn på " + fmtMoney("SGD", r.salary) + " efter dit CPF-bidrag og indkomstskat."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettoløn: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF og indkomstskat trukket fra: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nettoløn " + fmtMoney("SGD", r.value) + " ud af lønnen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("SGD", r.salary)],
["CPF-bidrag", "\u2212" + fmtMoney("SGD", r.cpf)],
["Indkomstskat", "\u2212" + fmtMoney("SGD", r.tax)],
["Nettoløn om året (dit resultat)", fmtMoney("SGD", r.value)],
["Nettoløn om måneden", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årsløn", min: 0 }],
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
sentenceText: "Din indkomstskat er " + fmtMoney("SGD", r.value) + " om året på en løn på " + fmtMoney("SGD", r.salary) +
", regnet ud af din skattepligtige indkomst (løn minus CPF). Ingen andre fradrag er gjort gældende."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Indkomstskat: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Skattefrit bånd: 0% til S$20,000";
ctx.bar.setAttribute("aria-label", "Søjle, der viser indkomstskat " + fmtMoney("SGD", r.value) + " ud af lønnen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttoløn", fmtMoney("SGD", r.salary)],
["Første bånd (0%)", "S$20,000"],
["Indkomstskat (dit resultat)", fmtMoney("SGD", r.value)],
["Indkomstskat om måneden", fmtMoney("SGD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
