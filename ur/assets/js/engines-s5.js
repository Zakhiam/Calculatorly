ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("NZD", r.value) + " ایک سال (" + fmtMoney("NZD", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("NZD", r.salary) + " انکم ٹیکس اور اے سی سی کمانے والوں کے لیوی کے بعد۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "انکم ٹیکس اور اے سی سی لیوی ختم: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("NZD", r.value) + " تنخواہ سے باہر " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("NZD", r.salary)],
["انکم ٹیکس", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC کمانے والوں کا لیوی", "\u2212" + fmtMoney("NZD", r.acc)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("NZD", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("NZD", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("NZD", r.salary) +
"، بغیر کسی کٹوتیوں کے کام کیا ACC لیوی شامل نہیں ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "سب سے کم شرح: 10.5% سے NZ$15,600";
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("NZD", r.value) + " تنخواہ سے باہر " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("NZD", r.salary)],
["سب سے کم ٹیکس کی شرح", "10.5% سے NZ$15,600"],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("NZD", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("NZD", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("EUR", r.value) + " ایک سال (" + fmtMoney("EUR", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("EUR", r.salary) + " انکم ٹیکس کے بعد، یونیورسل سوشل چارج اور PRSI۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "انکم ٹیکس، یو ایس سی اور پی آر ایس آئی ختم: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("EUR", r.value) + " تنخواہ سے باہر " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("EUR", r.salary)],
["انکم ٹیکس", "\u2212" + fmtMoney("EUR", r.tax)],
["یونیورسل سوشل چارج (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("EUR", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("EUR", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("EUR", r.salary) +
"معیاری ٹیکس کریڈٹس کے ساتھ کام کیا۔ یونیورسل سوشل چارج اور PRSI شامل نہیں ہیں۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ٹیکس کریڈٹ: €4,000.00";
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("EUR", r.value) + " تنخواہ سے باہر " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("EUR", r.salary)],
["ٹیکس کریڈٹس", "€4,000.00"],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("EUR", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("EUR", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("EUR", r.value) + " ایک سال (" + fmtMoney("EUR", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("EUR", r.salary) + " ٹیکس کلاس I میں انکم ٹیکس، یکجہتی سرچارج اور سماجی انشورنس کے بعد۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "انکم ٹیکس، سرچارج اور سوشل انشورنس ختم: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("EUR", r.value) + " تنخواہ سے باہر " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("EUR", r.salary)],
["انکم ٹیکس", "\u2212" + fmtMoney("EUR", r.tax)],
["یکجہتی سرچارج", "\u2212" + fmtMoney("EUR", r.soli)],
["سوشل انشورنس", "\u2212" + fmtMoney("EUR", r.soc.total)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("EUR", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("EUR", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("EUR", r.salary) +
"بنیادی الاؤنس اور کام کے اخراجات کے الاؤنس کے بعد کام کیا۔ سماجی بیمہ اور یکجہتی سرچارج شامل نہیں ہیں۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ٹیکس فری الاؤنس: €12,348";
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("EUR", r.value) + " تنخواہ سے باہر " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("EUR", r.salary)],
["بنیادی الاؤنس (Grundfreibetrag)", "€12,348"],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("EUR", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("EUR", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("SGD", r.value) + " ایک سال (" + fmtMoney("SGD", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("SGD", r.salary) + " آپ کے CPF شراکت اور انکم ٹیکس کے بعد۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF اور انکم ٹیکس ختم: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("SGD", r.value) + " تنخواہ سے باہر " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("SGD", r.salary)],
["CPF کا تعاون", "\u2212" + fmtMoney("SGD", r.cpf)],
["انکم ٹیکس", "\u2212" + fmtMoney("SGD", r.tax)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("SGD", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("SGD", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("SGD", r.salary) +
"، آپ کی قابل چارج آمدنی (تنخواہ کم CPF) پر کام کیا۔ کسی اور ریلیف کا دعویٰ نہیں کیا گیا ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "ٹیکس فری بینڈ: 0% سے S$20,000";
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("SGD", r.value) + " تنخواہ سے باہر " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("SGD", r.salary)],
["پہلا بینڈ (0%)", "S$20,000"],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("SGD", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("SGD", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};
