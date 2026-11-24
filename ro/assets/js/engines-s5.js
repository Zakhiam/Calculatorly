ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("NZD", r.value) + "  pe an (" + fmtMoney("NZD", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("NZD", r.salary) + "  după impozitul pe venit și taxa ACC pentru salariați."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = " Impozitul pe venit și taxa ACC scăzute: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("NZD", r.value) + "  din salariu " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("NZD", r.salary)],
[" Impozitul pe venit", "\u2212" + fmtMoney("NZD", r.tax)],
[" Taxa ACC pentru salariați", "\u2212" + fmtMoney("NZD", r.acc)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("NZD", r.value)],
[" Venitul net pe lună", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("NZD", r.value) + "  pe an pe un salariu de " + fmtMoney("NZD", r.salary) +
"  , calculat fără nicio deducere revendicată. Taxa ACC nu este inclusă."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = " Cea mai mică rată: 10.5% până la NZ$15,600";
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("NZD", r.value) + "  din salariu " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("NZD", r.salary)],
[" Cea mai mică rată de impozit", " 10.5% până la NZ$15,600"],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("NZD", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("NZD", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("EUR", r.value) + "  pe an (" + fmtMoney("EUR", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("EUR", r.salary) + "  după impozitul pe venit, Taxa Socială Universală și PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = " Impozitul pe venit, USC și PRSI scăzute: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("EUR", r.value) + "  din salariu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("EUR", r.salary)],
[" Impozitul pe venit", "\u2212" + fmtMoney("EUR", r.tax)],
[" Taxa Socială Universală (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("EUR", r.value)],
[" Venitul net pe lună", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("EUR", r.value) + "  pe an pe un salariu de " + fmtMoney("EUR", r.salary) +
"  , calculat cu creditele fiscale standard. Taxa Socială Universală și PRSI nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = " Creditele fiscale: €4,000.00";
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("EUR", r.value) + "  din salariu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("EUR", r.salary)],
[" Creditele fiscale", "€4,000.00"],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("EUR", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("EUR", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("EUR", r.value) + "  pe an (" + fmtMoney("EUR", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("EUR", r.salary) + "  după impozitul pe venit, taxa de solidaritate și asigurarea socială, în clasa de impozit I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = " Impozitul pe venit, taxa și asigurarea socială scăzute: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("EUR", r.value) + "  din salariu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("EUR", r.salary)],
[" Impozitul pe venit", "\u2212" + fmtMoney("EUR", r.tax)],
[" Taxa de solidaritate", "\u2212" + fmtMoney("EUR", r.soli)],
[" Asigurarea socială", "\u2212" + fmtMoney("EUR", r.soc.total)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("EUR", r.value)],
[" Venitul net pe lună", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("EUR", r.value) + "  pe an pe un salariu de " + fmtMoney("EUR", r.salary) +
"  , calculat după deducerea de bază și deducerea pentru cheltuieli de muncă. Asigurarea socială și taxa de solidaritate nu sunt incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = " Deducerea fără impozit: €12,348";
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("EUR", r.value) + "  din salariu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("EUR", r.salary)],
[" Deducerea de bază (Grundfreibetrag)", "€12,348"],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("EUR", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("EUR", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Venitul tău net este " + fmtMoney("SGD", r.value) + "  pe an (" + fmtMoney("SGD", r.monthly) +
"  pe lună) dintr-un salariu de " + fmtMoney("SGD", r.salary) + "  după contribuția ta CPF și impozitul pe venit."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Venitul net: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = " CPF și impozitul pe venit scăzute: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", " Bară care arată venitul net " + fmtMoney("SGD", r.value) + "  din salariu " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("SGD", r.salary)],
[" Contribuția CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
[" Impozitul pe venit", "\u2212" + fmtMoney("SGD", r.tax)],
[" Venitul net pe an (rezultatul tău)", fmtMoney("SGD", r.value)],
[" Venitul net pe lună", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: " Salariul anual", min: 0 }],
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
sentenceText: " Impozitul tău pe venit este " + fmtMoney("SGD", r.value) + "  pe an pe un salariu de " + fmtMoney("SGD", r.salary) +
"  , calculat pe venitul tău impozabil (salariul minus CPF). Nu sunt revendicate alte scutiri."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = " Impozitul pe venit: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = " Banda fără impozit: 0% până la S$20,000";
ctx.bar.setAttribute("aria-label", " Bară care arată impozitul pe venit " + fmtMoney("SGD", r.value) + "  din salariu " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
[" Salariul brut", fmtMoney("SGD", r.salary)],
[" Prima bandă (0%)", "S$20,000"],
[" Impozitul pe venit (rezultatul tău)", fmtMoney("SGD", r.value)],
[" Impozitul pe venit pe lună", fmtMoney("SGD", r.monthly)],
[" Rata efectivă de impozit", fmtPct(r.eff)]
]);
}
};
