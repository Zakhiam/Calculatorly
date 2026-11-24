ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("NZD", r.value) + " vuodessa (" + fmtMoney("NZD", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("NZD", r.salary) + " tuloveron ja ACC-ansaintamaksun jälkeen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Tulovero ja ACC-maksu pois otettuna: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("NZD", r.value) + " palkasta " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("NZD", r.salary)],
["Tulovero", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC-ansaintamaksu", "\u2212" + fmtMoney("NZD", r.acc)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("NZD", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("NZD", r.value) + " vuodessa palkasta " + fmtMoney("NZD", r.salary) +
", laskettuna ilman vähennyksiä. ACC-maksu ei sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Alhaisin korko: 10.5% NZ$15,600:een asti";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("NZD", r.value) + " palkasta " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("NZD", r.salary)],
["Alhaisin verokorko", "10.5% NZ$15,600:een asti"],
["Tulovero (tuloksesi)", fmtMoney("NZD", r.value)],
["Tulovero kuukaudessa", fmtMoney("NZD", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("EUR", r.value) + " vuodessa (" + fmtMoney("EUR", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("EUR", r.salary) + " tuloveron, Universal Social Chargen ja PRSI:n jälkeen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tulovero, USC ja PRSI pois otettuna: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("EUR", r.value) + " palkasta " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("EUR", r.salary)],
["Tulovero", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("EUR", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("EUR", r.value) + " vuodessa palkasta " + fmtMoney("EUR", r.salary) +
", laskettuna vakiovahyvityksillä. Universal Social Charge ja PRSI eivät sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Verohyvitykset: €4,000.00";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("EUR", r.value) + " palkasta " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("EUR", r.salary)],
["Verohyvitykset", "€4,000.00"],
["Tulovero (tuloksesi)", fmtMoney("EUR", r.value)],
["Tulovero kuukaudessa", fmtMoney("EUR", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("EUR", r.value) + " vuodessa (" + fmtMoney("EUR", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("EUR", r.salary) + " tuloveron, solidaarisuuslisän ja sosiaalivakuutuksen jälkeen, veroluokassa I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tulovero, lisävero ja sosiaalivakuutus pois otettuna: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("EUR", r.value) + " palkasta " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("EUR", r.salary)],
["Tulovero", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidaarisuuslisä", "\u2212" + fmtMoney("EUR", r.soli)],
["Sosiaalivakuutus", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("EUR", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("EUR", r.value) + " vuodessa palkasta " + fmtMoney("EUR", r.salary) +
", laskettuna perusverovapauden ja työkustannusvähennyksen jälkeen. Sosiaalivakuutus ja solidaarisuuslisä eivät sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Verovapaa vähennys: €12,348";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("EUR", r.value) + " palkasta " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("EUR", r.salary)],
["Perusverovapaus (Grundfreibetrag)", "€12,348"],
["Tulovero (tuloksesi)", fmtMoney("EUR", r.value)],
["Tulovero kuukaudessa", fmtMoney("EUR", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("SGD", r.value) + " vuodessa (" + fmtMoney("SGD", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("SGD", r.salary) + " CPF-osuutesi ja tuloveron jälkeen."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF ja tulovero pois otettuna: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("SGD", r.value) + " palkasta " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("SGD", r.salary)],
["CPF-osuus", "\u2212" + fmtMoney("SGD", r.cpf)],
["Tulovero", "\u2212" + fmtMoney("SGD", r.tax)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("SGD", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("SGD", r.value) + " vuodessa palkasta " + fmtMoney("SGD", r.salary) +
", laskettuna verotettavasta tulostasi (palkka miinus CPF). Muita huojennuksia ei ole vaadittu."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Verovapaa porras: 0% S$20,000:een asti";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("SGD", r.value) + " palkasta " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("SGD", r.salary)],
["Ensimmäinen porras (0%)", "S$20,000"],
["Tulovero (tuloksesi)", fmtMoney("SGD", r.value)],
["Tulovero kuukaudessa", fmtMoney("SGD", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};
