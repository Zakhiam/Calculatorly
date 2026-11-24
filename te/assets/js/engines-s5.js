ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("NZD", r.value) + " సంవత్సరానికి (" + fmtMoney("NZD", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("NZD", r.salary) + " ఆదాయ పన్ను, ACC earners' levy తర్వాత."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "ఆదాయ పన్ను, ACC levy తీసివేయబడింది: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("NZD", r.value) + " జీతంలో " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("NZD", r.salary)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC earners' levy", "\u2212" + fmtMoney("NZD", r.acc)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("NZD", r.value)],
["నెలకు take-home pay", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("NZD", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("NZD", r.salary) +
", deductions claim చేయకుండా లెక్కించబడింది. ACC levy చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "అత్యల్ప రేటు: 10.5% నుంచి NZ$15,600";
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("NZD", r.value) + " జీతంలో " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("NZD", r.salary)],
["అత్యల్ప పన్ను రేటు", "10.5% నుంచి NZ$15,600"],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("NZD", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("NZD", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("EUR", r.value) + " సంవత్సరానికి (" + fmtMoney("EUR", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("EUR", r.salary) + " ఆదాయ పన్ను, Universal Social Charge, PRSI తర్వాత."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ఆదాయ పన్ను, USC, PRSI తీసివేయబడింది: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("EUR", r.value) + " జీతంలో " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("EUR", r.salary)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("EUR", r.value)],
["నెలకు take-home pay", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("EUR", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("EUR", r.salary) +
", standard tax creditsతో లెక్కించబడింది. Universal Social Charge, PRSI చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "పన్ను credits: €4,000.00";
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("EUR", r.value) + " జీతంలో " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("EUR", r.salary)],
["పన్ను credits", "€4,000.00"],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("EUR", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("EUR", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("EUR", r.value) + " సంవత్సరానికి (" + fmtMoney("EUR", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("EUR", r.salary) + " ఆదాయ పన్ను, solidarity surcharge, సామాజిక బీమా తర్వాత, tax class Iలో."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ఆదాయ పన్ను, surcharge, సామాజిక బీమా తీసివేయబడింది: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("EUR", r.value) + " జీతంలో " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("EUR", r.salary)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidarity surcharge", "\u2212" + fmtMoney("EUR", r.soli)],
["సామాజిక బీమా", "\u2212" + fmtMoney("EUR", r.soc.total)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("EUR", r.value)],
["నెలకు take-home pay", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("EUR", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("EUR", r.salary) +
", basic allowance, work-expenses allowance తర్వాత లెక్కించబడింది. సామాజిక బీమా, solidarity surcharge చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "పన్ను-రహిత allowance: €12,348";
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("EUR", r.value) + " జీతంలో " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("EUR", r.salary)],
["Basic allowance (Grundfreibetrag)", "€12,348"],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("EUR", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("EUR", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("SGD", r.value) + " సంవత్సరానికి (" + fmtMoney("SGD", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("SGD", r.salary) + " మీ CPF contribution, ఆదాయ పన్ను తర్వాత."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF, ఆదాయ పన్ను తీసివేయబడింది: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("SGD", r.value) + " జీతంలో " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("SGD", r.salary)],
["CPF contribution", "\u2212" + fmtMoney("SGD", r.cpf)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("SGD", r.tax)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("SGD", r.value)],
["నెలకు take-home pay", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("SGD", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("SGD", r.salary) +
", మీ chargeable incomeపై లెక్కించబడింది (CPF మైనస్ జీతం). ఇతర reliefs claim చేయబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "పన్ను-రహిత band: 0% నుంచి S$20,000";
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("SGD", r.value) + " జీతంలో " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("SGD", r.salary)],
["మొదటి band (0%)", "S$20,000"],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("SGD", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("SGD", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};
