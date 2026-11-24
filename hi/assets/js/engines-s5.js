ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("NZD", r.value) + " प्रति वर्ष (" + fmtMoney("NZD", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("NZD", r.salary) + " आयकर और ACC अर्जक levy के बाद।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "आयकर और ACC levy घटाए गए: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("NZD", r.value) + " वेतन में से " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("NZD", r.salary)],
["आयकर", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC अर्जक levy", "\u2212" + fmtMoney("NZD", r.acc)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("NZD", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("NZD", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("NZD", r.salary) +
", बिना किसी कटौती के दावे के निकाला गया। ACC levy शामिल नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "सबसे कम दर: NZ$15,600 तक 10.5%";
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("NZD", r.value) + " वेतन में से " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("NZD", r.salary)],
["सबसे कम कर दर", "NZ$15,600 तक 10.5%"],
["आयकर (आपका परिणाम)", fmtMoney("NZD", r.value)],
["प्रति माह आयकर", fmtMoney("NZD", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("EUR", r.value) + " प्रति वर्ष (" + fmtMoney("EUR", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("EUR", r.salary) + " आयकर, यूनिवर्सल सोशल चार्ज और PRSI के बाद।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "आयकर, USC और PRSI घटाए गए: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("EUR", r.value) + " वेतन में से " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("EUR", r.salary)],
["आयकर", "\u2212" + fmtMoney("EUR", r.tax)],
["यूनिवर्सल सोशल चार्ज (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("EUR", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("EUR", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("EUR", r.salary) +
", मानक कर क्रेडिट के साथ निकाला गया। यूनिवर्सल सोशल चार्ज और PRSI शामिल नहीं हैं।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "कर क्रेडिट: €4,000.00";
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("EUR", r.value) + " वेतन में से " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("EUR", r.salary)],
["कर क्रेडिट", "€4,000.00"],
["आयकर (आपका परिणाम)", fmtMoney("EUR", r.value)],
["प्रति माह आयकर", fmtMoney("EUR", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("EUR", r.value) + " प्रति वर्ष (" + fmtMoney("EUR", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("EUR", r.salary) + " आयकर, एकजुटता अधिभार और सामाजिक बीमा के बाद, कर वर्ग I में।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "आयकर, अधिभार और सामाजिक बीमा घटाए गए: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("EUR", r.value) + " वेतन में से " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("EUR", r.salary)],
["आयकर", "\u2212" + fmtMoney("EUR", r.tax)],
["एकजुटता अधिभार", "\u2212" + fmtMoney("EUR", r.soli)],
["सामाजिक बीमा", "\u2212" + fmtMoney("EUR", r.soc.total)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("EUR", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("EUR", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("EUR", r.salary) +
", मूल भत्ते और कार्य-व्यय भत्ते के बाद निकाला गया। सामाजिक बीमा और एकजुटता अधिभार शामिल नहीं हैं।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "कर-मुक्त भत्ता: €12,348";
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("EUR", r.value) + " वेतन में से " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("EUR", r.salary)],
["मूल भत्ता (Grundfreibetrag)", "€12,348"],
["आयकर (आपका परिणाम)", fmtMoney("EUR", r.value)],
["प्रति माह आयकर", fmtMoney("EUR", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("SGD", r.value) + " प्रति वर्ष (" + fmtMoney("SGD", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("SGD", r.salary) + " आपके CPF योगदान और आयकर के बाद।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF और आयकर घटाए गए: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("SGD", r.value) + " वेतन में से " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("SGD", r.salary)],
["CPF योगदान", "\u2212" + fmtMoney("SGD", r.cpf)],
["आयकर", "\u2212" + fmtMoney("SGD", r.tax)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("SGD", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("SGD", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("SGD", r.salary) +
", आपकी प्रभार्य आय (वेतन घटा CPF) पर निकाला गया। कोई अन्य राहत दावा नहीं की गई।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "कर-मुक्त बैंड: S$20,000 तक 0%";
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("SGD", r.value) + " वेतन में से " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("SGD", r.salary)],
["पहला बैंड (0%)", "S$20,000"],
["आयकर (आपका परिणाम)", fmtMoney("SGD", r.value)],
["प्रति माह आयकर", fmtMoney("SGD", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};
