ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("NZD", r.value) + " évente (" + fmtMoney("NZD", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("NZD", r.salary) + " jövedelemadó és az ACC keresői járulék után."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Levont jövedelemadó és ACC járulék: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("NZD", r.value) + " a fizetésből " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("NZD", r.salary)],
["Jövedelemadó", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC keresői járulék", "\u2212" + fmtMoney("NZD", r.acc)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("NZD", r.value)],
["Nettó fizetés havonta", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("NZD", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("NZD", r.salary) +
", levonások igénylése nélkül számítva. Az ACC járulék nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Legalacsonyabb kamatláb: 10.5% NZ$15,600-ig";
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("NZD", r.value) + " a fizetésből " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("NZD", r.salary)],
["Legalacsonyabb adókulcs", "10.5% NZ$15,600-ig"],
["Jövedelemadó (az Ön eredménye)", fmtMoney("NZD", r.value)],
["Jövedelemadó havonta", fmtMoney("NZD", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("EUR", r.value) + " évente (" + fmtMoney("EUR", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("EUR", r.salary) + " jövedelemadó, Universal Social Charge és PRSI után."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Levont jövedelemadó, USC és PRSI: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("EUR", r.value) + " a fizetésből " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("EUR", r.salary)],
["Jövedelemadó", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("EUR", r.value)],
["Nettó fizetés havonta", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("EUR", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("EUR", r.salary) +
", a standard adójóváírásokkal számítva. A Universal Social Charge és a PRSI nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Adójóváírások: €4,000.00";
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("EUR", r.value) + " a fizetésből " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("EUR", r.salary)],
["Adójóváírások", "€4,000.00"],
["Jövedelemadó (az Ön eredménye)", fmtMoney("EUR", r.value)],
["Jövedelemadó havonta", fmtMoney("EUR", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("EUR", r.value) + " évente (" + fmtMoney("EUR", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("EUR", r.salary) + " jövedelemadó, szolidaritási pótlék és társadalombiztosítás után, az I. adósávban."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Levont jövedelemadó, pótlék és társadalombiztosítás: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("EUR", r.value) + " a fizetésből " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("EUR", r.salary)],
["Jövedelemadó", "\u2212" + fmtMoney("EUR", r.tax)],
["Szolidaritási pótlék", "\u2212" + fmtMoney("EUR", r.soli)],
["Társadalombiztosítás", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("EUR", r.value)],
["Nettó fizetés havonta", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("EUR", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("EUR", r.salary) +
", az alapkedvezmény és a munkaköltség-kedvezmény után számítva. A társadalombiztosítás és a szolidaritási pótlék nincs benne."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Adómentes keret: €12,348";
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("EUR", r.value) + " a fizetésből " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("EUR", r.salary)],
["Alapkedvezmény (Grundfreibetrag)", "€12,348"],
["Jövedelemadó (az Ön eredménye)", fmtMoney("EUR", r.value)],
["Jövedelemadó havonta", fmtMoney("EUR", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön nettó fizetése " + fmtMoney("SGD", r.value) + " évente (" + fmtMoney("SGD", r.monthly) +
" havonta) egy ekkora fizetésből: " + fmtMoney("SGD", r.salary) + " CPF-hozzájárulása és jövedelemadója után."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Nettó fizetés: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF és levont jövedelemadó: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a nettó fizetést mutatja: " + fmtMoney("SGD", r.value) + " a fizetésből " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("SGD", r.salary)],
["CPF-hozzájárulás", "\u2212" + fmtMoney("SGD", r.cpf)],
["Jövedelemadó", "\u2212" + fmtMoney("SGD", r.tax)],
["Nettó fizetés évente (az Ön eredménye)", fmtMoney("SGD", r.value)],
["Nettó fizetés havonta", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Éves fizetés", min: 0 }],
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
sentenceText: "Az Ön jövedelemadója " + fmtMoney("SGD", r.value) + " évente egy ekkora fizetés mellett: " + fmtMoney("SGD", r.salary) +
", az adóköteles jövedelem alapján számítva (fizetés mínusz CPF). Más kedvezmény nincs igényelve."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Jövedelemadó: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Adómentes sáv: 0% S$20,000-ig";
ctx.bar.setAttribute("aria-label", "Sáv, amely a jövedelemadót mutatja: " + fmtMoney("SGD", r.value) + " a fizetésből " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Bruttó fizetés", fmtMoney("SGD", r.salary)],
["Első sáv (0%)", "S$20,000"],
["Jövedelemadó (az Ön eredménye)", fmtMoney("SGD", r.value)],
["Jövedelemadó havonta", fmtMoney("SGD", r.monthly)],
["Effektív adókulcs", fmtPct(r.eff)]
]);
}
};
