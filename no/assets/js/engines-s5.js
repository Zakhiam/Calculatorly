ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("NZD", r.value) + " et år (" + fmtMoney("NZD", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("NZD", r.salary) + " etter inntektsskatt og ACC-inntektsavgiften."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Inntektsskatt og ACC-avgift tatt av: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("NZD", r.value) + " ut av lønnen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("NZD", r.salary)],
["Inntektsskatt", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-inntektsavgift", "\u2212" + fmtMoney("NZD", r.acc)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("NZD", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("NZD", r.value) + " et år på en lønn på " + fmtMoney("NZD", r.salary) +
", utarbeidet uten krav om fradrag. ACC-avgiften er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Laveste rate: 10.5% til NZ$15,600";
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("NZD", r.value) + " ut av lønnen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("NZD", r.salary)],
["Laveste skattesats", "10.5% til NZ$15,600"],
["Inntektsskatt (resultatet ditt)", fmtMoney("NZD", r.value)],
["Inntektsskatt i måneden", fmtMoney("NZD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("EUR", r.value) + " et år (" + fmtMoney("EUR", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("EUR", r.salary) + " etter inntektsskatt, Universal Social Charge og PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inntektsskatt, USC og PRSI tatt av: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("EUR", r.value) + " ut av lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("EUR", r.salary)],
["Inntektsskatt", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("EUR", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("EUR", r.value) + " et år på en lønn på " + fmtMoney("EUR", r.salary) +
", utarbeidet med standard skattefradrag. Universal Social Charge og PRSI er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattefradrag: €4,000.00";
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("EUR", r.value) + " ut av lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("EUR", r.salary)],
["Skattefradrag", "€4,000.00"],
["Inntektsskatt (resultatet ditt)", fmtMoney("EUR", r.value)],
["Inntektsskatt i måneden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("EUR", r.value) + " et år (" + fmtMoney("EUR", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("EUR", r.salary) + " etter inntektsskatt, solidaritetstillegget og trygd, i skatteklasse I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inntektsskatt, tilleggsavgift og trygdeforsikring: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("EUR", r.value) + " ut av lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("EUR", r.salary)],
["Inntektsskatt", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidaritetstillegg", "\u2212" + fmtMoney("EUR", r.soli)],
["Sosialforsikring", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("EUR", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("EUR", r.value) + " et år på en lønn på " + fmtMoney("EUR", r.salary) +
", beregnet etter grunnfradraget og arbeidsutgiftsgodtgjørelsen. Sosialforsikring og solidaritetstillegg er ikke inkludert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattefri godtgjørelse: €12,348";
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("EUR", r.value) + " ut av lønnen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("EUR", r.salary)],
["Grunnfradrag (Grundfreibetrag)", "€12,348"],
["Inntektsskatt (resultatet ditt)", fmtMoney("EUR", r.value)],
["Inntektsskatt i måneden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Lønnen din etter skatt er " + fmtMoney("SGD", r.value) + " et år (" + fmtMoney("SGD", r.monthly) +
" en måned) fra en lønn på " + fmtMoney("SGD", r.salary) + " etter ditt CPF-bidrag og inntektsskatt."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ta med hjem lønn: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF og inntektsskatt tatt av: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Søyle som viser lønn etter skatt " + fmtMoney("SGD", r.value) + " ut av lønnen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("SGD", r.salary)],
["CPF-bidrag", "\u2212" + fmtMoney("SGD", r.cpf)],
["Inntektsskatt", "\u2212" + fmtMoney("SGD", r.tax)],
["Ta med hjem lønn i året (resultatet ditt)", fmtMoney("SGD", r.value)],
["Ta med hjem lønn i måneden", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslønn", min: 0 }],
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
sentenceText: "Din inntektsskatt er " + fmtMoney("SGD", r.value) + " et år på en lønn på " + fmtMoney("SGD", r.salary) +
", beregnet på din belastbare inntekt (lønn minus CPF). Ingen andre lettelser kreves."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inntektsskatt: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Skattefritt bånd: 0 % til S$20,000";
ctx.bar.setAttribute("aria-label", "Søyle som viser inntektsskatt " + fmtMoney("SGD", r.value) + " ut av lønnen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolønn", fmtMoney("SGD", r.salary)],
["Første band (0 %)", "S$20,000"],
["Inntektsskatt (resultatet ditt)", fmtMoney("SGD", r.value)],
["Inntektsskatt i måneden", fmtMoney("SGD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
