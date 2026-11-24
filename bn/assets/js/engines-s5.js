ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("NZD", r.value) + " প্রতি বছর (" + fmtMoney("NZD", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("NZD", r.salary) + " আয়কর এবং ACC উপার্জনকারীদের লেভির পর।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "আয়কর এবং ACC লেভি কাটা হয়েছে: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("NZD", r.value) + " বেতনের মধ্যে " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("NZD", r.salary)],
["আয়কর", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC উপার্জনকারীদের লেভি", "\u2212" + fmtMoney("NZD", r.acc)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("NZD", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("NZD", r.value) + " প্রতি বছর বেতন " + fmtMoney("NZD", r.salary) +
", কোনো ছাড় দাবি না করে হিসাব করা। ACC লেভি অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "সর্বনিম্ন হার: 10.5% NZ$15,600 পর্যন্ত";
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("NZD", r.value) + " বেতনের মধ্যে " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("NZD", r.salary)],
["সর্বনিম্ন করের হার", "10.5% NZ$15,600 পর্যন্ত"],
["আয়কর (আপনার ফলাফল)", fmtMoney("NZD", r.value)],
["মাসিক আয়কর", fmtMoney("NZD", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("EUR", r.value) + " প্রতি বছর (" + fmtMoney("EUR", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("EUR", r.salary) + " আয়কর, Universal Social Charge এবং PRSI-এর পর।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "আয়কর, USC এবং PRSI কাটা হয়েছে: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("EUR", r.value) + " বেতনের মধ্যে " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("EUR", r.salary)],
["আয়কর", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("EUR", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("EUR", r.value) + " প্রতি বছর বেতন " + fmtMoney("EUR", r.salary) +
", স্ট্যান্ডার্ড ট্যাক্স ক্রেডিট দিয়ে হিসাব করা। Universal Social Charge এবং PRSI অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ট্যাক্স ক্রেডিট: €4,000.00";
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("EUR", r.value) + " বেতনের মধ্যে " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("EUR", r.salary)],
["ট্যাক্স ক্রেডিট", "€4,000.00"],
["আয়কর (আপনার ফলাফল)", fmtMoney("EUR", r.value)],
["মাসিক আয়কর", fmtMoney("EUR", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("EUR", r.value) + " প্রতি বছর (" + fmtMoney("EUR", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("EUR", r.salary) + " আয়কর, সংহতি সারচার্জ এবং সামাজিক বীমার পর, ট্যাক্স ক্লাস I-এ।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "আয়কর, সারচার্জ এবং সামাজিক বীমা কাটা হয়েছে: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("EUR", r.value) + " বেতনের মধ্যে " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("EUR", r.salary)],
["আয়কর", "\u2212" + fmtMoney("EUR", r.tax)],
["সংহতি সারচার্জ", "\u2212" + fmtMoney("EUR", r.soli)],
["সামাজিক বীমা", "\u2212" + fmtMoney("EUR", r.soc.total)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("EUR", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("EUR", r.value) + " প্রতি বছর বেতন " + fmtMoney("EUR", r.salary) +
", মৌলিক ভাতা এবং কাজের খরচের ভাতার পর হিসাব করা। সামাজিক বীমা এবং সংহতি সারচার্জ অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "করমুক্ত ভাতা: €12,348";
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("EUR", r.value) + " বেতনের মধ্যে " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("EUR", r.salary)],
["মৌলিক ভাতা (Grundfreibetrag)", "€12,348"],
["আয়কর (আপনার ফলাফল)", fmtMoney("EUR", r.value)],
["মাসিক আয়কর", fmtMoney("EUR", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("SGD", r.value) + " প্রতি বছর (" + fmtMoney("SGD", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("SGD", r.salary) + " আপনার CPF অবদান এবং আয়করের পর।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF এবং আয়কর কাটা হয়েছে: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("SGD", r.value) + " বেতনের মধ্যে " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("SGD", r.salary)],
["CPF অবদান", "\u2212" + fmtMoney("SGD", r.cpf)],
["আয়কর", "\u2212" + fmtMoney("SGD", r.tax)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("SGD", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("SGD", r.value) + " প্রতি বছর বেতন " + fmtMoney("SGD", r.salary) +
", আপনার করযোগ্য আয়ের উপর হিসাব করা (বেতন বিয়োগ CPF)। অন্য কোনো ছাড় দাবি করা হয়নি।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "করমুক্ত ব্যান্ড: 0% থেকে S$20,000";
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("SGD", r.value) + " বেতনের মধ্যে " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("SGD", r.salary)],
["প্রথম ব্যান্ড (0%)", "S$20,000"],
["আয়কর (আপনার ফলাফল)", fmtMoney("SGD", r.value)],
["মাসিক আয়কর", fmtMoney("SGD", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};
