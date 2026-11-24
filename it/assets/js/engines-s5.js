ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("NZD", r.value) + "  all'anno (" + fmtMoney("NZD", r.monthly) +
"  al mese) da uno stipendio di " + fmtMoney("NZD", r.salary) + "  dopo l'imposta sul reddito e il prelievo ACC per i lavoratori."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Imposta sul reddito e prelievo ACC tolti: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("NZD", r.value) + "  sullo stipendio " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("NZD", r.salary)],
["Imposta sul reddito", "\u2212" + fmtMoney("NZD", r.tax)],
["Prelievo ACC per i lavoratori", "\u2212" + fmtMoney("NZD", r.acc)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("NZD", r.value)],
["Retribuzione netta al mese", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("NZD", r.value) + "  all'anno su uno stipendio di " + fmtMoney("NZD", r.salary) +
"  , calcolato senza deduzioni richieste. Il prelievo ACC per i lavoratori non è incluso."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Aliquota più bassa: 10.5% fino a NZ$15,600";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("NZD", r.value) + "  sullo stipendio " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("NZD", r.salary)],
["Aliquota fiscale più bassa", "10.5% fino a NZ$15,600"],
["Imposta sul reddito (il tuo risultato)", fmtMoney("NZD", r.value)],
["Imposta sul reddito al mese", fmtMoney("NZD", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("EUR", r.value) + "  all'anno (" + fmtMoney("EUR", r.monthly) +
"  al mese) da uno stipendio di " + fmtMoney("EUR", r.salary) + "  dopo l'imposta sul reddito, la Universal Social Charge e il PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Imposta sul reddito, USC e PRSI tolti: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("EUR", r.value) + "  sullo stipendio " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("EUR", r.salary)],
["Imposta sul reddito", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("EUR", r.value)],
["Retribuzione netta al mese", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("EUR", r.value) + "  all'anno su uno stipendio di " + fmtMoney("EUR", r.salary) +
"  , calcolato con i crediti d'imposta standard. La Universal Social Charge e il PRSI non sono inclusi."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Crediti d'imposta: €4,000.00";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("EUR", r.value) + "  sullo stipendio " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("EUR", r.salary)],
["Crediti d'imposta", "€4,000.00"],
["Imposta sul reddito (il tuo risultato)", fmtMoney("EUR", r.value)],
["Imposta sul reddito al mese", fmtMoney("EUR", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("EUR", r.value) + "  all'anno (" + fmtMoney("EUR", r.monthly) +
"  al mese) da uno stipendio di " + fmtMoney("EUR", r.salary) + "  dopo l'imposta sul reddito, la tassa di solidarietà e l'assicurazione sociale, in classe fiscale I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Imposta sul reddito, tassa e assicurazione sociale tolti: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("EUR", r.value) + "  sullo stipendio " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("EUR", r.salary)],
["Imposta sul reddito", "\u2212" + fmtMoney("EUR", r.tax)],
["Tassa di solidarietà", "\u2212" + fmtMoney("EUR", r.soli)],
["Assicurazione sociale", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("EUR", r.value)],
["Retribuzione netta al mese", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("EUR", r.value) + "  all'anno su uno stipendio di " + fmtMoney("EUR", r.salary) +
"  , calcolato dopo l'indennità di base e l'indennità per spese di lavoro. L'assicurazione sociale e la tassa di solidarietà non sono incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Indennità esente da imposte: €12,348";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("EUR", r.value) + "  sullo stipendio " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("EUR", r.salary)],
["Indennità di base (Grundfreibetrag)", "€12,348"],
["Imposta sul reddito (il tuo risultato)", fmtMoney("EUR", r.value)],
["Imposta sul reddito al mese", fmtMoney("EUR", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua retribuzione netta è " + fmtMoney("SGD", r.value) + "  all'anno (" + fmtMoney("SGD", r.monthly) +
"  al mese) da uno stipendio di " + fmtMoney("SGD", r.salary) + "  dopo il tuo contributo CPF e l'imposta sul reddito."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Retribuzione netta: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF e imposta sul reddito tolti: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retribuzione netta " + fmtMoney("SGD", r.value) + "  sullo stipendio " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("SGD", r.salary)],
["Contributo CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Imposta sul reddito", "\u2212" + fmtMoney("SGD", r.tax)],
["Retribuzione netta all'anno (il tuo risultato)", fmtMoney("SGD", r.value)],
["Retribuzione netta al mese", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Stipendio annuale", min: 0 }],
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
sentenceText: "La tua imposta sul reddito è " + fmtMoney("SGD", r.value) + "  all'anno su uno stipendio di " + fmtMoney("SGD", r.salary) +
"  , calcolato sul tuo reddito imponibile (stipendio meno CPF). Non vengono richieste altre agevolazioni."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Imposta sul reddito: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Fascia esente da imposte: 0% fino a S$20,000";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'imposta sul reddito " + fmtMoney("SGD", r.value) + "  sullo stipendio " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Stipendio lordo", fmtMoney("SGD", r.salary)],
["Prima fascia (0%)", "S$20,000"],
["Imposta sul reddito (il tuo risultato)", fmtMoney("SGD", r.value)],
["Imposta sul reddito al mese", fmtMoney("SGD", r.monthly)],
["Aliquota fiscale effettiva", fmtPct(r.eff)]
]);
}
};
