ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("NZD", r.value) + " ročně (" + fmtMoney("NZD", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("NZD", r.salary) + " po dani z příjmu a odvodu ACC pro výdělečně činné."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Odvedeno na daň z příjmu a odvod ACC: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("NZD", r.value) + " z platu " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("NZD", r.salary)],
["Daň z příjmu", "\u2212" + fmtMoney("NZD", r.tax)],
["Odvod ACC pro výdělečně činné", "\u2212" + fmtMoney("NZD", r.acc)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("NZD", r.value)],
["Čistá mzda měsíčně", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("NZD", r.value) + " ročně při platu ve výši " + fmtMoney("NZD", r.salary) +
", vypočteno bez uplatněných odpočtů. Odvod ACC není zahrnut."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Nejnižší sazba: 10.5% do NZ$15,600";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("NZD", r.value) + " z platu " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("NZD", r.salary)],
["Nejnižší daňová sazba", "10.5% do NZ$15,600"],
["Daň z příjmu (váš výsledek)", fmtMoney("NZD", r.value)],
["Daň z příjmu měsíčně", fmtMoney("NZD", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("EUR", r.value) + " ročně (" + fmtMoney("EUR", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("EUR", r.salary) + " po dani z příjmu, univerzálním sociálním odvodu a PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Odvedeno na daň z příjmu, USC a PRSI: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("EUR", r.value) + " z platu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("EUR", r.salary)],
["Daň z příjmu", "\u2212" + fmtMoney("EUR", r.tax)],
["Univerzální sociální odvod (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("EUR", r.value)],
["Čistá mzda měsíčně", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("EUR", r.value) + " ročně při platu ve výši " + fmtMoney("EUR", r.salary) +
", vypočteno se standardními daňovými zápočty. Univerzální sociální odvod a PRSI nejsou zahrnuty."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Daňové zápočty: €4,000.00";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("EUR", r.value) + " z platu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("EUR", r.salary)],
["Daňové zápočty", "€4,000.00"],
["Daň z příjmu (váš výsledek)", fmtMoney("EUR", r.value)],
["Daň z příjmu měsíčně", fmtMoney("EUR", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("EUR", r.value) + " ročně (" + fmtMoney("EUR", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("EUR", r.salary) + " po dani z příjmu, solidárním příplatku a sociálním pojištění, v daňové třídě I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Odvedeno na daň z příjmu, příplatek a sociální pojištění: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("EUR", r.value) + " z platu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("EUR", r.salary)],
["Daň z příjmu", "\u2212" + fmtMoney("EUR", r.tax)],
["Solidární příplatek", "\u2212" + fmtMoney("EUR", r.soli)],
["Sociální pojištění", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("EUR", r.value)],
["Čistá mzda měsíčně", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("EUR", r.value) + " ročně při platu ve výši " + fmtMoney("EUR", r.salary) +
", vypočteno po základní slevě a slevě na pracovní výdaje. Sociální pojištění a solidární příplatek nejsou zahrnuty."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Sleva osvobozená od daně: €12,348";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("EUR", r.value) + " z platu " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("EUR", r.salary)],
["Základní sleva (Grundfreibetrag)", "€12,348"],
["Daň z příjmu (váš výsledek)", fmtMoney("EUR", r.value)],
["Daň z příjmu měsíčně", fmtMoney("EUR", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše čistá mzda je " + fmtMoney("SGD", r.value) + " ročně (" + fmtMoney("SGD", r.monthly) +
" měsíčně) z platu ve výši " + fmtMoney("SGD", r.salary) + " po vašem příspěvku do CPF a dani z příjmu."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Čistá mzda: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Odvedeno na CPF a daň z příjmu: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující čistou mzdu " + fmtMoney("SGD", r.value) + " z platu " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("SGD", r.salary)],
["Příspěvek do CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Daň z příjmu", "\u2212" + fmtMoney("SGD", r.tax)],
["Čistá mzda ročně (váš výsledek)", fmtMoney("SGD", r.value)],
["Čistá mzda měsíčně", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Roční plat", min: 0 }],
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
sentenceText: "Vaše daň z příjmu je " + fmtMoney("SGD", r.value) + " ročně při platu ve výši " + fmtMoney("SGD", r.salary) +
", vypočteno z vašeho zdanitelného příjmu (plat minus CPF). Nejsou uplatněny žádné další úlevy."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Daň z příjmu: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Pásmo osvobozené od daně: 0% do S$20,000";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující daň z příjmu " + fmtMoney("SGD", r.value) + " z platu " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Hrubý plat", fmtMoney("SGD", r.salary)],
["První pásmo (0%)", "S$20,000"],
["Daň z příjmu (váš výsledek)", fmtMoney("SGD", r.value)],
["Daň z příjmu měsíčně", fmtMoney("SGD", r.monthly)],
["Efektivní daňová sazba", fmtPct(r.eff)]
]);
}
};
