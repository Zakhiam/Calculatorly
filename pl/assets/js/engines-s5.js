ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("NZD", r.value) + "  rocznie (" + fmtMoney("NZD", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("NZD", r.salary) + "  po podatku dochodowym i składce ACC dla zarabiających."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Podatek dochodowy i składka ACC odjęte: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("NZD", r.value) + " z pensji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("NZD", r.salary)],
["Podatek dochodowy", "\u2212" + fmtMoney("NZD", r.tax)],
["Składka ACC dla zarabiających", "\u2212" + fmtMoney("NZD", r.acc)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("NZD", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("NZD", r.value) + "  rocznie od pensji " + fmtMoney("NZD", r.salary) +
", obliczone bez żadnych odliczeń. Składka ACC nie jest wliczona."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Najniższa stopa: 10.5% do NZ$15,600";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("NZD", r.value) + " z pensji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("NZD", r.salary)],
["Najniższa stopa podatkowa", "10.5% do NZ$15,600"],
["Podatek dochodowy (Twój wynik)", fmtMoney("NZD", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("NZD", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("EUR", r.value) + "  rocznie (" + fmtMoney("EUR", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("EUR", r.salary) + "  po podatku dochodowym, Powszechnej składce społecznej i PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Podatek dochodowy, USC i PRSI odjęte: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("EUR", r.value) + " z pensji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("EUR", r.salary)],
["Podatek dochodowy", "\u2212" + fmtMoney("EUR", r.tax)],
["Powszechna składka społeczna (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("EUR", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("EUR", r.value) + "  rocznie od pensji " + fmtMoney("EUR", r.salary) +
", obliczone ze standardowymi ulgami podatkowymi. Powszechna składka społeczna i PRSI nie są wliczone."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Ulgi podatkowe: €4,000.00";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("EUR", r.value) + " z pensji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("EUR", r.salary)],
["Ulgi podatkowe", "€4,000.00"],
["Podatek dochodowy (Twój wynik)", fmtMoney("EUR", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("EUR", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("EUR", r.value) + "  rocznie (" + fmtMoney("EUR", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("EUR", r.salary) + "  po podatku dochodowym, dopłacie solidarnościowej i ubezpieczeniu społecznym, w klasie podatkowej I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Podatek dochodowy, dopłata i ubezpieczenie społeczne odjęte: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("EUR", r.value) + " z pensji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("EUR", r.salary)],
["Podatek dochodowy", "\u2212" + fmtMoney("EUR", r.tax)],
["Dopłata solidarnościowa", "\u2212" + fmtMoney("EUR", r.soli)],
["Ubezpieczenie społeczne", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("EUR", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("EUR", r.value) + "  rocznie od pensji " + fmtMoney("EUR", r.salary) +
", obliczone po kwocie podstawowej i uldze na wydatki służbowe. Ubezpieczenie społeczne i dopłata solidarnościowa nie są wliczone."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Kwota wolna od podatku: €12,348";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("EUR", r.value) + " z pensji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("EUR", r.salary)],
["Kwota podstawowa (Grundfreibetrag)", "€12,348"],
["Podatek dochodowy (Twój wynik)", fmtMoney("EUR", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("EUR", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twoja płaca na rękę to " + fmtMoney("SGD", r.value) + "  rocznie (" + fmtMoney("SGD", r.monthly) +
"  miesięcznie) z pensji " + fmtMoney("SGD", r.salary) + "  po składce CPF i podatku dochodowym."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Płaca na rękę: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF i podatek dochodowy odjęte: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący płacę na rękę " + fmtMoney("SGD", r.value) + " z pensji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("SGD", r.salary)],
["Składka CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Podatek dochodowy", "\u2212" + fmtMoney("SGD", r.tax)],
["Płaca na rękę rocznie (Twój wynik)", fmtMoney("SGD", r.value)],
["Płaca na rękę miesięcznie", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roczna pensja", min: 0 }],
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
sentenceText: "Twój podatek dochodowy to " + fmtMoney("SGD", r.value) + "  rocznie od pensji " + fmtMoney("SGD", r.salary) +
", obliczone od Twojego dochodu podlegającego opłacie (pensja minus CPF). Nie są stosowane żadne inne ulgi."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Podatek dochodowy: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Przedział wolny od podatku: 0% do S$20,000";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący podatek dochodowy " + fmtMoney("SGD", r.value) + " z pensji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Pensja brutto", fmtMoney("SGD", r.salary)],
["Pierwszy przedział (0%)", "S$20,000"],
["Podatek dochodowy (Twój wynik)", fmtMoney("SGD", r.value)],
["Podatek dochodowy miesięcznie", fmtMoney("SGD", r.monthly)],
["Efektywna stopa podatkowa", fmtPct(r.eff)]
]);
}
};
