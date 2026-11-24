ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("NZD", r.value) + " setahun (" + fmtMoney("NZD", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("NZD", r.salary) + " selepas cukai pendapatan dan levi pencari ACC."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Cukai pendapatan dan levi ACC ditolak: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("NZD", r.value) + " daripada gaji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("NZD", r.salary)],
["Cukai pendapatan", "\u2212" + fmtMoney("NZD", r.tax)],
["Levi pencari ACC", "\u2212" + fmtMoney("NZD", r.acc)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("NZD", r.value)],
["Gaji bersih sebulan", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("NZD", r.value) + " setahun ke atas gaji " + fmtMoney("NZD", r.salary) +
", dikira tanpa potongan yang dituntut. Levi ACC tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Kadar terendah: 10.5% hingga NZ$15,600";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("NZD", r.value) + " daripada gaji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("NZD", r.salary)],
["Kadar cukai terendah", "10.5% hingga NZ$15,600"],
["Cukai pendapatan (keputusan anda)", fmtMoney("NZD", r.value)],
["Cukai pendapatan sebulan", fmtMoney("NZD", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("EUR", r.value) + " setahun (" + fmtMoney("EUR", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("EUR", r.salary) + " selepas cukai pendapatan, Caj Sosial Sejagat dan PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Cukai pendapatan, USC dan PRSI ditolak: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("EUR", r.value) + " daripada gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("EUR", r.salary)],
["Cukai pendapatan", "\u2212" + fmtMoney("EUR", r.tax)],
["Caj Sosial Sejagat (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("EUR", r.value)],
["Gaji bersih sebulan", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("EUR", r.value) + " setahun ke atas gaji " + fmtMoney("EUR", r.salary) +
", dikira dengan kredit cukai piawai. Caj Sosial Sejagat dan PRSI tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Kredit cukai: €4,000.00";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("EUR", r.value) + " daripada gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("EUR", r.salary)],
["Kredit cukai", "€4,000.00"],
["Cukai pendapatan (keputusan anda)", fmtMoney("EUR", r.value)],
["Cukai pendapatan sebulan", fmtMoney("EUR", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("EUR", r.value) + " setahun (" + fmtMoney("EUR", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("EUR", r.salary) + " selepas cukai pendapatan, surcaj solidariti dan insurans sosial, dalam kelas cukai I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Cukai pendapatan, surcaj dan insurans sosial ditolak: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("EUR", r.value) + " daripada gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("EUR", r.salary)],
["Cukai pendapatan", "\u2212" + fmtMoney("EUR", r.tax)],
["Surcaj solidariti", "\u2212" + fmtMoney("EUR", r.soli)],
["Insurans sosial", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("EUR", r.value)],
["Gaji bersih sebulan", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("EUR", r.value) + " setahun ke atas gaji " + fmtMoney("EUR", r.salary) +
", dikira selepas elaun asas dan elaun perbelanjaan kerja. Insurans sosial dan surcaj solidariti tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Elaun bebas cukai: €12,348";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("EUR", r.value) + " daripada gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("EUR", r.salary)],
["Elaun asas (Grundfreibetrag)", "€12,348"],
["Cukai pendapatan (keputusan anda)", fmtMoney("EUR", r.value)],
["Cukai pendapatan sebulan", fmtMoney("EUR", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("SGD", r.value) + " setahun (" + fmtMoney("SGD", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("SGD", r.salary) + " selepas caruman CPF dan cukai pendapatan anda."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF dan cukai pendapatan ditolak: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("SGD", r.value) + " daripada gaji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("SGD", r.salary)],
["Caruman CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Cukai pendapatan", "\u2212" + fmtMoney("SGD", r.tax)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("SGD", r.value)],
["Gaji bersih sebulan", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("SGD", r.value) + " setahun ke atas gaji " + fmtMoney("SGD", r.salary) +
", dikira ke atas pendapatan boleh dicaj anda (gaji tolak CPF). Tiada pelepasan lain dituntut."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Kurungan bebas cukai: 0% hingga S$20,000";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("SGD", r.value) + " daripada gaji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("SGD", r.salary)],
["Kurungan pertama (0%)", "S$20,000"],
["Cukai pendapatan (keputusan anda)", fmtMoney("SGD", r.value)],
["Cukai pendapatan sebulan", fmtMoney("SGD", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};
