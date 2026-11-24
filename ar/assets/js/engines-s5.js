ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("NZD", r.value) + " سنويًا (" + fmtMoney("NZD", r.monthly) +
" شهريًا) من راتب " + fmtMoney("NZD", r.salary) + " بعد ضريبة الدخل ورسم ACC للمكاسب."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "ضريبة الدخل ورسم ACC مخصومة: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("NZD", r.value) + " من الراتب " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("NZD", r.salary)],
["ضريبة الدخل", "\u2212" + fmtMoney("NZD", r.tax)],
["رسم ACC للمكاسب", "\u2212" + fmtMoney("NZD", r.acc)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("NZD", r.value)],
["الأجر الصافي شهريًا", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("NZD", r.value) + " سنويًا على راتب " + fmtMoney("NZD", r.salary) +
"، محسوبة دون أي خصومات مُطالب بها. ورسم ACC غير مشمول."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "أدنى معدل: 10.5% إلى NZ$15,600";
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("NZD", r.value) + " من الراتب " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("NZD", r.salary)],
["أدنى معدل ضريبة", "10.5% إلى NZ$15,600"],
["ضريبة الدخل (نتيجتك)", fmtMoney("NZD", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("NZD", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("EUR", r.value) + " سنويًا (" + fmtMoney("EUR", r.monthly) +
" شهريًا) من راتب " + fmtMoney("EUR", r.salary) + " بعد ضريبة الدخل والرسوم الاجتماعية العامة وPRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ضريبة الدخل وUSC وPRSI مخصومة: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("EUR", r.value) + " من الراتب " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("EUR", r.salary)],
["ضريبة الدخل", "\u2212" + fmtMoney("EUR", r.tax)],
["الرسوم الاجتماعية العامة (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("EUR", r.value)],
["الأجر الصافي شهريًا", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("EUR", r.value) + " سنويًا على راتب " + fmtMoney("EUR", r.salary) +
"، محسوبة بالائتمانات الضريبية القياسية. والرسوم الاجتماعية العامة وPRSI غير مشمولين."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "الائتمانات الضريبية: €4,000.00";
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("EUR", r.value) + " من الراتب " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("EUR", r.salary)],
["الائتمانات الضريبية", "€4,000.00"],
["ضريبة الدخل (نتيجتك)", fmtMoney("EUR", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("EUR", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("EUR", r.value) + " سنويًا (" + fmtMoney("EUR", r.monthly) +
" شهريًا) من راتب " + fmtMoney("EUR", r.salary) + " بعد ضريبة الدخل ورسم التضامن والتأمين الاجتماعي، في الفئة الضريبية I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ضريبة الدخل والرسم الإضافي والتأمين الاجتماعي مخصومة: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("EUR", r.value) + " من الراتب " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("EUR", r.salary)],
["ضريبة الدخل", "\u2212" + fmtMoney("EUR", r.tax)],
["رسم التضامن", "\u2212" + fmtMoney("EUR", r.soli)],
["التأمين الاجتماعي", "\u2212" + fmtMoney("EUR", r.soc.total)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("EUR", r.value)],
["الأجر الصافي شهريًا", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("EUR", r.value) + " سنويًا على راتب " + fmtMoney("EUR", r.salary) +
"، محسوبة بعد المخصص الأساسي ومخصص مصاريف العمل. والتأمين الاجتماعي ورسم التضامن غير مشمولين."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "المخصص المعفي من الضريبة: €12,348";
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("EUR", r.value) + " من الراتب " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("EUR", r.salary)],
["المخصص الأساسي (Grundfreibetrag)", "€12,348"],
["ضريبة الدخل (نتيجتك)", fmtMoney("EUR", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("EUR", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("SGD", r.value) + " سنويًا (" + fmtMoney("SGD", r.monthly) +
" شهريًا) من راتب " + fmtMoney("SGD", r.salary) + " بعد مساهمة CPF وضريبة الدخل."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF وضريبة الدخل مخصومة: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("SGD", r.value) + " من الراتب " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("SGD", r.salary)],
["مساهمة CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["ضريبة الدخل", "\u2212" + fmtMoney("SGD", r.tax)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("SGD", r.value)],
["الأجر الصافي شهريًا", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("SGD", r.value) + " سنويًا على راتب " + fmtMoney("SGD", r.salary) +
"، محسوبة على دخلك الخاضع للرسوم (الراتب ناقص CPF). ولا تُطالب بأي إعفاءات أخرى."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "الشريحة المعفاة من الضريبة: 0% إلى S$20,000";
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("SGD", r.value) + " من الراتب " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("SGD", r.salary)],
["الشريحة الأولى (0%)", "S$20,000"],
["ضريبة الدخل (نتيجتك)", fmtMoney("SGD", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("SGD", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};
