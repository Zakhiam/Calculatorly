ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваша зарплата на руки — " + fmtMoney("NZD", r.value) + "  в год (" + fmtMoney("NZD", r.monthly) +
"  в месяц) при зарплате " + fmtMoney("NZD", r.salary) + "  после подоходного налога и сбора ACC для работников."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Подоходный налог и сбор ACC сняты: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("NZD", r.value) + "  из зарплаты " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("NZD", r.salary)],
["Подоходный налог", "\u2212" + fmtMoney("NZD", r.tax)],
["сбор ACC для работников", "\u2212" + fmtMoney("NZD", r.acc)],
["Зарплата на руки в год (ваш результат)", fmtMoney("NZD", r.value)],
["Зарплата на руки в месяц", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваш подоходный налог — " + fmtMoney("NZD", r.value) + "  в год при зарплате " + fmtMoney("NZD", r.salary) +
"  , посчитанный без заявленных вычетов. Сбор ACC не включён."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Самая низкая ставка: 10.5% до NZ$15,600";
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("NZD", r.value) + "  из зарплаты " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("NZD", r.salary)],
["Самая низкая ставка налога", "10.5% до NZ$15,600"],
["Подоходный налог (ваш результат)", fmtMoney("NZD", r.value)],
["Подоходный налог в месяц", fmtMoney("NZD", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваша зарплата на руки — " + fmtMoney("EUR", r.value) + "  в год (" + fmtMoney("EUR", r.monthly) +
"  в месяц) при зарплате " + fmtMoney("EUR", r.salary) + "  после подоходного налога, универсального социального сбора и PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Подоходный налог, USC и PRSI сняты: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("EUR", r.value) + "  из зарплаты " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("EUR", r.salary)],
["Подоходный налог", "\u2212" + fmtMoney("EUR", r.tax)],
["Универсальный социальный сбор (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Зарплата на руки в год (ваш результат)", fmtMoney("EUR", r.value)],
["Зарплата на руки в месяц", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваш подоходный налог — " + fmtMoney("EUR", r.value) + "  в год при зарплате " + fmtMoney("EUR", r.salary) +
"  , посчитанный со стандартными налоговыми кредитами. Универсальный социальный сбор и PRSI не включены."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Налоговые кредиты: €4,000.00";
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("EUR", r.value) + "  из зарплаты " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("EUR", r.salary)],
["Налоговые кредиты", "€4,000.00"],
["Подоходный налог (ваш результат)", fmtMoney("EUR", r.value)],
["Подоходный налог в месяц", fmtMoney("EUR", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваша зарплата на руки — " + fmtMoney("EUR", r.value) + "  в год (" + fmtMoney("EUR", r.monthly) +
"  в месяц) при зарплате " + fmtMoney("EUR", r.salary) + "  после подоходного налога, надбавки солидарности и социального страхования, в налоговом классе I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Подоходный налог, надбавка и социальное страхование сняты: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("EUR", r.value) + "  из зарплаты " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("EUR", r.salary)],
["Подоходный налог", "\u2212" + fmtMoney("EUR", r.tax)],
["Надбавка солидарности", "\u2212" + fmtMoney("EUR", r.soli)],
["Социальное страхование", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Зарплата на руки в год (ваш результат)", fmtMoney("EUR", r.value)],
["Зарплата на руки в месяц", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваш подоходный налог — " + fmtMoney("EUR", r.value) + "  в год при зарплате " + fmtMoney("EUR", r.salary) +
"  , посчитанный после базового минимума и минимума рабочих расходов. Социальное страхование и надбавка солидарности не включены."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Необлагаемый минимум: €12,348";
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("EUR", r.value) + "  из зарплаты " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("EUR", r.salary)],
["Базовый минимум (Grundfreibetrag)", "€12,348"],
["Подоходный налог (ваш результат)", fmtMoney("EUR", r.value)],
["Подоходный налог в месяц", fmtMoney("EUR", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваша зарплата на руки — " + fmtMoney("SGD", r.value) + "  в год (" + fmtMoney("SGD", r.monthly) +
"  в месяц) при зарплате " + fmtMoney("SGD", r.salary) + "  после вашего взноса CPF и подоходного налога."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF и подоходный налог сняты: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("SGD", r.value) + "  из зарплаты " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("SGD", r.salary)],
["Взнос CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Подоходный налог", "\u2212" + fmtMoney("SGD", r.tax)],
["Зарплата на руки в год (ваш результат)", fmtMoney("SGD", r.value)],
["Зарплата на руки в месяц", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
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
sentenceText: "Ваш подоходный налог — " + fmtMoney("SGD", r.value) + "  в год при зарплате " + fmtMoney("SGD", r.salary) +
"  , посчитанный с вашего налогооблагаемого дохода (зарплата минус CPF). Никакие другие льготы не заявлены."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Необлагаемая ступень: 0% до S$20,000";
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("SGD", r.value) + "  из зарплаты " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("SGD", r.salary)],
["Первая ступень (0%)", "S$20,000"],
["Подоходный налог (ваш результат)", fmtMoney("SGD", r.value)],
["Подоходный налог в месяц", fmtMoney("SGD", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};
