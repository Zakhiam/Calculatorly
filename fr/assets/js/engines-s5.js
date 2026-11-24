ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("NZD", r.value) + " par an (" + fmtMoney("NZD", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("NZD", r.salary) + " après l'impôt sur le revenu et la cotisation ACC des salariés."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Impôt sur le revenu et cotisation ACC retirés : " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("NZD", r.value) + " sur le salaire " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("NZD", r.salary)],
["Impôt sur le revenu", "\u2212" + fmtMoney("NZD", r.tax)],
["Cotisation ACC des salariés", "\u2212" + fmtMoney("NZD", r.acc)],
["Salaire net par an (votre résultat)", fmtMoney("NZD", r.value)],
["Salaire net par mois", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("NZD", r.value) + " par an sur un salaire de " + fmtMoney("NZD", r.salary) +
", calculé sans déduction demandée. La cotisation ACC n'est pas incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Taux le plus bas : 10.5 % jusqu'à NZ$15,600";
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("NZD", r.value) + " sur le salaire " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("NZD", r.salary)],
["Taux d'imposition le plus bas", "10.5 % jusqu'à NZ$15,600"],
["Impôt sur le revenu (votre résultat)", fmtMoney("NZD", r.value)],
["Impôt sur le revenu par mois", fmtMoney("NZD", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("EUR", r.value) + " par an (" + fmtMoney("EUR", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("EUR", r.salary) + " après l'impôt sur le revenu, la charge sociale universelle et la PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Impôt sur le revenu, USC et PRSI retirés : " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("EUR", r.value) + " sur le salaire " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("EUR", r.salary)],
["Impôt sur le revenu", "\u2212" + fmtMoney("EUR", r.tax)],
["Charge sociale universelle (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Salaire net par an (votre résultat)", fmtMoney("EUR", r.value)],
["Salaire net par mois", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("EUR", r.value) + " par an sur un salaire de " + fmtMoney("EUR", r.salary) +
", calculé avec les crédits d'impôt standard. La charge sociale universelle et la PRSI ne sont pas incluses."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Crédits d'impôt : €4,000.00";
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("EUR", r.value) + " sur le salaire " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("EUR", r.salary)],
["Crédits d'impôt", "€4,000.00"],
["Impôt sur le revenu (votre résultat)", fmtMoney("EUR", r.value)],
["Impôt sur le revenu par mois", fmtMoney("EUR", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("EUR", r.value) + " par an (" + fmtMoney("EUR", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("EUR", r.salary) + " après l'impôt sur le revenu, la surcharge de solidarité et l'assurance sociale, en classe fiscale I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Impôt sur le revenu, surcharge et assurance sociale retirés : " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("EUR", r.value) + " sur le salaire " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("EUR", r.salary)],
["Impôt sur le revenu", "\u2212" + fmtMoney("EUR", r.tax)],
["Surcharge de solidarité", "\u2212" + fmtMoney("EUR", r.soli)],
["Assurance sociale", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Salaire net par an (votre résultat)", fmtMoney("EUR", r.value)],
["Salaire net par mois", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("EUR", r.value) + " par an sur un salaire de " + fmtMoney("EUR", r.salary) +
", calculé après l'abattement de base et l'abattement pour frais professionnels. L'assurance sociale et la surcharge de solidarité ne sont pas incluses."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Abattement non imposable : €12,348";
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("EUR", r.value) + " sur le salaire " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("EUR", r.salary)],
["Abattement de base (Grundfreibetrag)", "€12,348"],
["Impôt sur le revenu (votre résultat)", fmtMoney("EUR", r.value)],
["Impôt sur le revenu par mois", fmtMoney("EUR", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("SGD", r.value) + " par an (" + fmtMoney("SGD", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("SGD", r.salary) + " après votre cotisation CPF et l'impôt sur le revenu."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF et impôt sur le revenu retirés : " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("SGD", r.value) + " sur le salaire " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("SGD", r.salary)],
["Cotisation CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Impôt sur le revenu", "\u2212" + fmtMoney("SGD", r.tax)],
["Salaire net par an (votre résultat)", fmtMoney("SGD", r.value)],
["Salaire net par mois", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("SGD", r.value) + " par an sur un salaire de " + fmtMoney("SGD", r.salary) +
", calculé sur votre revenu imposable (salaire moins CPF). Aucun autre allégement n'est demandé."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Tranche non imposable : 0 % jusqu'à S$20,000";
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("SGD", r.value) + " sur le salaire " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("SGD", r.salary)],
["Première tranche (0 %)", "S$20,000"],
["Impôt sur le revenu (votre résultat)", fmtMoney("SGD", r.value)],
["Impôt sur le revenu par mois", fmtMoney("SGD", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};
