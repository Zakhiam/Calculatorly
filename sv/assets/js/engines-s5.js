ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("NZD", r.value) + " om året (" + fmtMoney("NZD", r.monthly) +
" i månaden) från en lön på " + fmtMoney("NZD", r.salary) + " efter inkomstskatt och ACC-avgiften för inkomsttagare."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Inkomstskatt och ACC-avgift avdragna: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("NZD", r.value) + " av lönen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("NZD", r.salary)],
["Inkomstskatt", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-avgift för inkomsttagare", "\u2212" + fmtMoney("NZD", r.acc)],
["Nettolön om året (ditt resultat)", fmtMoney("NZD", r.value)],
["Nettolön i månaden", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("NZD", r.value) + " om året på en lön på " + fmtMoney("NZD", r.salary) +
", uträknad utan avdrag. ACC-avgiften ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Lägsta sats: 10.5 % till NZ$15,600";
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("NZD", r.value) + " av lönen " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("NZD", r.salary)],
["Lägsta skattesats", "10.5 % till NZ$15,600"],
["Inkomstskatt (ditt resultat)", fmtMoney("NZD", r.value)],
["Inkomstskatt i månaden", fmtMoney("NZD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("EUR", r.value) + " om året (" + fmtMoney("EUR", r.monthly) +
" i månaden) från en lön på " + fmtMoney("EUR", r.salary) + " efter inkomstskatt, Universal Social Charge och PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inkomstskatt, USC och PRSI avdragna: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("EUR", r.value) + " av lönen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("EUR", r.salary)],
["Inkomstskatt", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Nettolön om året (ditt resultat)", fmtMoney("EUR", r.value)],
["Nettolön i månaden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("EUR", r.value) + " om året på en lön på " + fmtMoney("EUR", r.salary) +
", uträknad med de vanliga skattekrediterna. Universal Social Charge och PRSI ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattekrediter: €4,000.00";
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("EUR", r.value) + " av lönen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("EUR", r.salary)],
["Skattekrediter", "€4,000.00"],
["Inkomstskatt (ditt resultat)", fmtMoney("EUR", r.value)],
["Inkomstskatt i månaden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("EUR", r.value) + " om året (" + fmtMoney("EUR", r.monthly) +
" i månaden) från en lön på " + fmtMoney("EUR", r.salary) + " efter inkomstskatt, solidaritetstillägget och socialförsäkringen, i skatteklass I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Inkomstskatt, tillägg och socialförsäkring avdragna: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("EUR", r.value) + " av lönen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("EUR", r.salary)],
["Inkomstskatt", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidaritetstillägg", "\u2212" + fmtMoney("EUR", r.soli)],
["Socialförsäkring", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Nettolön om året (ditt resultat)", fmtMoney("EUR", r.value)],
["Nettolön i månaden", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("EUR", r.value) + " om året på en lön på " + fmtMoney("EUR", r.salary) +
", uträknad efter grundavdraget och avdraget för arbetsutgifter. Socialförsäkringen och solidaritetstillägget ingår inte."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Skattefritt belopp: €12,348";
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("EUR", r.value) + " av lönen " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("EUR", r.salary)],
["Grundavdrag (Grundfreibetrag)", "€12,348"],
["Inkomstskatt (ditt resultat)", fmtMoney("EUR", r.value)],
["Inkomstskatt i månaden", fmtMoney("EUR", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din nettolön är " + fmtMoney("SGD", r.value) + " om året (" + fmtMoney("SGD", r.monthly) +
" i månaden) från en lön på " + fmtMoney("SGD", r.salary) + " efter ditt CPF-bidrag och inkomstskatt."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettolön: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF och inkomstskatt avdragna: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nettolön " + fmtMoney("SGD", r.value) + " av lönen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("SGD", r.salary)],
["CPF-bidrag", "\u2212" + fmtMoney("SGD", r.cpf)],
["Inkomstskatt", "\u2212" + fmtMoney("SGD", r.tax)],
["Nettolön om året (ditt resultat)", fmtMoney("SGD", r.value)],
["Nettolön i månaden", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Årslön", min: 0 }],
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
sentenceText: "Din inkomstskatt är " + fmtMoney("SGD", r.value) + " om året på en lön på " + fmtMoney("SGD", r.salary) +
", uträknad på din beskattningsbara inkomst (lön minus CPF). Inga andra lättnader görs gällande."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Inkomstskatt: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Skattefritt band: 0 % till S$20,000";
ctx.bar.setAttribute("aria-label", "Stapel som visar inkomstskatt " + fmtMoney("SGD", r.value) + " av lönen " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttolön", fmtMoney("SGD", r.salary)],
["Första bandet (0 %)", "S$20,000"],
["Inkomstskatt (ditt resultat)", fmtMoney("SGD", r.value)],
["Inkomstskatt i månaden", fmtMoney("SGD", r.monthly)],
["Effektiv skattesats", fmtPct(r.eff)]
]);
}
};
