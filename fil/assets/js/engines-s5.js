ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("NZD", r.value) + " sa isang taon (" + fmtMoney("NZD", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("NZD", r.salary) + " pagkatapos ng income tax at ng ACC earners' levy."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Income tax at ACC levy na ibinawas: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("NZD", r.value) + " mula sa sahod " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("NZD", r.salary)],
["Income tax", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC earners' levy", "\u2212" + fmtMoney("NZD", r.acc)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("NZD", r.value)],
["Take-home pay sa isang buwan", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("NZD", r.value) + " sa isang taon sa sahod na " + fmtMoney("NZD", r.salary) +
", na kinalkula nang walang deductions na inaangkin. Hindi kasama ang ACC levy."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Pinakamababang rate: 10.5% hanggang NZ$15,600";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("NZD", r.value) + " mula sa sahod " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("NZD", r.salary)],
["Pinakamababang tax rate", "10.5% hanggang NZ$15,600"],
["Income tax (ang iyong resulta)", fmtMoney("NZD", r.value)],
["Income tax sa isang buwan", fmtMoney("NZD", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("EUR", r.value) + " sa isang taon (" + fmtMoney("EUR", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("EUR", r.salary) + " pagkatapos ng income tax, ng Universal Social Charge at PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Income tax, USC at PRSI na ibinawas: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("EUR", r.value) + " mula sa sahod " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("EUR", r.salary)],
["Income tax", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("EUR", r.value)],
["Take-home pay sa isang buwan", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("EUR", r.value) + " sa isang taon sa sahod na " + fmtMoney("EUR", r.salary) +
", na kinalkula gamit ang standard tax credits. Hindi kasama ang Universal Social Charge at PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tax credits: €4,000.00";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("EUR", r.value) + " mula sa sahod " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("EUR", r.salary)],
["Tax credits", "€4,000.00"],
["Income tax (ang iyong resulta)", fmtMoney("EUR", r.value)],
["Income tax sa isang buwan", fmtMoney("EUR", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("EUR", r.value) + " sa isang taon (" + fmtMoney("EUR", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("EUR", r.salary) + " pagkatapos ng income tax, ng solidarity surcharge at ng social insurance, sa tax class I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Income tax, surcharge at social insurance na ibinawas: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("EUR", r.value) + " mula sa sahod " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("EUR", r.salary)],
["Income tax", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidarity surcharge", "\u2212" + fmtMoney("EUR", r.soli)],
["Social insurance", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("EUR", r.value)],
["Take-home pay sa isang buwan", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("EUR", r.value) + " sa isang taon sa sahod na " + fmtMoney("EUR", r.salary) +
", na kinalkula pagkatapos ng basic allowance at ng work-expenses allowance. Hindi kasama ang social insurance at ang solidarity surcharge."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tax-free allowance: €12,348";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("EUR", r.value) + " mula sa sahod " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("EUR", r.salary)],
["Basic allowance (Grundfreibetrag)", "€12,348"],
["Income tax (ang iyong resulta)", fmtMoney("EUR", r.value)],
["Income tax sa isang buwan", fmtMoney("EUR", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong take-home pay ay " + fmtMoney("SGD", r.value) + " sa isang taon (" + fmtMoney("SGD", r.monthly) +
" sa isang buwan) mula sa sahod na " + fmtMoney("SGD", r.salary) + " pagkatapos ng iyong CPF contribution at income tax."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF at income tax na ibinawas: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng take-home pay " + fmtMoney("SGD", r.value) + " mula sa sahod " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("SGD", r.salary)],
["CPF contribution", "\u2212" + fmtMoney("SGD", r.cpf)],
["Income tax", "\u2212" + fmtMoney("SGD", r.tax)],
["Take-home pay sa isang taon (ang iyong resulta)", fmtMoney("SGD", r.value)],
["Take-home pay sa isang buwan", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Taunang sahod", min: 0 }],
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
sentenceText: "Ang iyong income tax ay " + fmtMoney("SGD", r.value) + " sa isang taon sa sahod na " + fmtMoney("SGD", r.salary) +
", na kinalkula sa iyong chargeable income (sahod bawas ang CPF). Walang ibang relief ang inaangkin."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Income tax: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Tax-free band: 0% hanggang S$20,000";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng income tax " + fmtMoney("SGD", r.value) + " mula sa sahod " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gross salary", fmtMoney("SGD", r.salary)],
["Unang band (0%)", "S$20,000"],
["Income tax (ang iyong resulta)", fmtMoney("SGD", r.value)],
["Income tax sa isang buwan", fmtMoney("SGD", r.monthly)],
["Effective tax rate", fmtPct(r.eff)]
]);
}
};
