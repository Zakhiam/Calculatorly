ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("NZD", r.value) + " בשנה (" + fmtMoney("NZD", r.monthly) +
" בחודש) משכר של " + fmtMoney("NZD", r.salary) + " אחרי מס הכנסה והיטל ACC לעובדים."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "מס הכנסה והיטל ACC שהורדו: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("NZD", r.value) + " מתוך השכר " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("NZD", r.salary)],
["מס הכנסה", "\u2212" + fmtMoney("NZD", r.tax)],
["היטל ACC לעובדים", "\u2212" + fmtMoney("NZD", r.acc)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("NZD", r.value)],
["שכר נטו בחודש", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("NZD", r.value) + " בשנה על שכר של " + fmtMoney("NZD", r.salary) +
", שחושב ללא ניכויים. היטל ACC לא כלול."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "שיעור נמוך ביותר: 10.5% עד NZ$15,600";
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("NZD", r.value) + " מתוך השכר " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("NZD", r.salary)],
["שיעור מס נמוך ביותר", "10.5% עד NZ$15,600"],
["מס הכנסה (התוצאה שלכם)", fmtMoney("NZD", r.value)],
["מס הכנסה בחודש", fmtMoney("NZD", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("EUR", r.value) + " בשנה (" + fmtMoney("EUR", r.monthly) +
" בחודש) משכר של " + fmtMoney("EUR", r.salary) + " אחרי מס הכנסה, היטל סוציאלי אוניברסלי ו-PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "מס הכנסה, USC ו-PRSI שהורדו: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("EUR", r.value) + " מתוך השכר " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("EUR", r.salary)],
["מס הכנסה", "\u2212" + fmtMoney("EUR", r.tax)],
["היטל סוציאלי אוניברסלי (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("EUR", r.value)],
["שכר נטו בחודש", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("EUR", r.value) + " בשנה על שכר של " + fmtMoney("EUR", r.salary) +
", שחושב עם זיכויי המס הסטנדרטיים. היטל סוציאלי אוניברסלי ו-PRSI לא כלולים."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "זיכויי מס: €4,000.00";
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("EUR", r.value) + " מתוך השכר " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("EUR", r.salary)],
["זיכויי מס", "€4,000.00"],
["מס הכנסה (התוצאה שלכם)", fmtMoney("EUR", r.value)],
["מס הכנסה בחודש", fmtMoney("EUR", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("EUR", r.value) + " בשנה (" + fmtMoney("EUR", r.monthly) +
" בחודש) משכר של " + fmtMoney("EUR", r.salary) + " אחרי מס הכנסה, תוספת הסולידריות וביטוח סוציאלי, במדרגת מס I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "מס הכנסה, תוספת וביטוח סוציאלי שהורדו: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("EUR", r.value) + " מתוך השכר " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("EUR", r.salary)],
["מס הכנסה", "\u2212" + fmtMoney("EUR", r.tax)],
["תוספת סולידריות", "\u2212" + fmtMoney("EUR", r.soli)],
["ביטוח סוציאלי", "\u2212" + fmtMoney("EUR", r.soc.total)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("EUR", r.value)],
["שכר נטו בחודש", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("EUR", r.value) + " בשנה על שכר של " + fmtMoney("EUR", r.salary) +
", שחושב אחרי הקצבה הבסיסית וקצבת הוצאות העבודה. ביטוח סוציאלי ותוספת הסולידריות לא כלולים."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "קצבה פטורה ממס: €12,348";
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("EUR", r.value) + " מתוך השכר " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("EUR", r.salary)],
["קצבה בסיסית (Grundfreibetrag)", "€12,348"],
["מס הכנסה (התוצאה שלכם)", fmtMoney("EUR", r.value)],
["מס הכנסה בחודש", fmtMoney("EUR", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("SGD", r.value) + " בשנה (" + fmtMoney("SGD", r.monthly) +
" בחודש) משכר של " + fmtMoney("SGD", r.salary) + " אחרי תרומת ה-CPF שלכם ומס הכנסה."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF ומס הכנסה שהורדו: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("SGD", r.value) + " מתוך השכר " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("SGD", r.salary)],
["תרומת CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["מס הכנסה", "\u2212" + fmtMoney("SGD", r.tax)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("SGD", r.value)],
["שכר נטו בחודש", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("SGD", r.value) + " בשנה על שכר של " + fmtMoney("SGD", r.salary) +
", שחושב על ההכנסה החייבת שלכם (שכר פחות CPF). לא נדרשו הקלות אחרות."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "מדרגה פטורה ממס: 0% עד S$20,000";
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("SGD", r.value) + " מתוך השכר " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("SGD", r.salary)],
["מדרגה ראשונה (0%)", "S$20,000"],
["מס הכנסה (התוצאה שלכם)", fmtMoney("SGD", r.value)],
["מס הכנסה בחודש", fmtMoney("SGD", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};
