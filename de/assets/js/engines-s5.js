ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("NZD", r.value) + " pro Jahr (" + fmtMoney("NZD", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("NZD", r.salary) + " nach Einkommensteuer und ACC-Arbeitnehmerabgabe."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Einkommensteuer und ACC-Abgabe abgezogen: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("NZD", r.value) + " vom Gehalt " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("NZD", r.salary)],
["Einkommensteuer", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-Arbeitnehmerabgabe", "\u2212" + fmtMoney("NZD", r.acc)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("NZD", r.value)],
["Nettogehalt pro Monat", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("NZD", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("NZD", r.salary) +
", berechnet ohne geltend gemachte Abzüge. Die ACC-Abgabe ist nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Niedrigster Satz: 10.5% bis NZ$15,600";
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("NZD", r.value) + " vom Gehalt " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("NZD", r.salary)],
["Niedrigster Steuersatz", "10.5% bis NZ$15,600"],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("NZD", r.value)],
["Einkommensteuer pro Monat", fmtMoney("NZD", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("EUR", r.value) + " pro Jahr (" + fmtMoney("EUR", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("EUR", r.salary) + " nach Einkommensteuer, Allgemeiner Sozialabgabe und PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Einkommensteuer, USC und PRSI abgezogen: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("EUR", r.value) + " vom Gehalt " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("EUR", r.salary)],
["Einkommensteuer", "\u2212" + fmtMoney("EUR", r.tax)],
["Allgemeine Sozialabgabe (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("EUR", r.value)],
["Nettogehalt pro Monat", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("EUR", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("EUR", r.salary) +
", berechnet mit den Standardsteuergutschriften. Die Allgemeine Sozialabgabe und PRSI sind nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Steuergutschriften: €4,000.00";
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("EUR", r.value) + " vom Gehalt " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("EUR", r.salary)],
["Steuergutschriften", "€4,000.00"],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("EUR", r.value)],
["Einkommensteuer pro Monat", fmtMoney("EUR", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("EUR", r.value) + " pro Jahr (" + fmtMoney("EUR", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("EUR", r.salary) + " nach Einkommensteuer, Solidaritätszuschlag und Sozialversicherung, in Steuerklasse I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Einkommensteuer, Zuschlag und Sozialversicherung abgezogen: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("EUR", r.value) + " vom Gehalt " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("EUR", r.salary)],
["Einkommensteuer", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidaritätszuschlag", "\u2212" + fmtMoney("EUR", r.soli)],
["Sozialversicherung", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("EUR", r.value)],
["Nettogehalt pro Monat", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("EUR", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("EUR", r.salary) +
", berechnet nach dem Grundfreibetrag und der Werbungskostenpauschale. Sozialversicherung und Solidaritätszuschlag sind nicht enthalten."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Steuerfreier Freibetrag: €12,348";
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("EUR", r.value) + " vom Gehalt " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("EUR", r.salary)],
["Grundfreibetrag (Grundfreibetrag)", "€12,348"],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("EUR", r.value)],
["Einkommensteuer pro Monat", fmtMoney("EUR", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihr Nettogehalt beträgt " + fmtMoney("SGD", r.value) + " pro Jahr (" + fmtMoney("SGD", r.monthly) +
" pro Monat) aus einem Gehalt von " + fmtMoney("SGD", r.salary) + " nach Ihrem CPF-Beitrag und Ihrer Einkommensteuer."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettogehalt: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF und Einkommensteuer abgezogen: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt Nettogehalt " + fmtMoney("SGD", r.value) + " vom Gehalt " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("SGD", r.salary)],
["CPF-Beitrag", "\u2212" + fmtMoney("SGD", r.cpf)],
["Einkommensteuer", "\u2212" + fmtMoney("SGD", r.tax)],
["Nettogehalt pro Jahr (Ihr Ergebnis)", fmtMoney("SGD", r.value)],
["Nettogehalt pro Monat", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Jahresgehalt", min: 0 }],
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
sentenceText: "Ihre Einkommensteuer beträgt " + fmtMoney("SGD", r.value) + " pro Jahr bei einem Gehalt von " + fmtMoney("SGD", r.salary) +
", berechnet auf Ihr zu versteuerndes Einkommen (Gehalt abzüglich CPF). Es werden keine weiteren Erleichterungen geltend gemacht."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Einkommensteuer: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Steuerfreier Abschnitt: 0% bis S$20,000";
ctx.bar.setAttribute("aria-label", "Balken zeigt Einkommensteuer " + fmtMoney("SGD", r.value) + " vom Gehalt " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttogehalt", fmtMoney("SGD", r.salary)],
["Erster Abschnitt (0%)", "S$20,000"],
["Einkommensteuer (Ihr Ergebnis)", fmtMoney("SGD", r.value)],
["Einkommensteuer pro Monat", fmtMoney("SGD", r.monthly)],
["Effektiver Steuersatz", fmtPct(r.eff)]
]);
}
};
