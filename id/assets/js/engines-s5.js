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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("NZD", r.value) + " setahun (" + fmtMoney("NZD", r.monthly) +
" sebulan) dari gaji " + fmtMoney("NZD", r.salary) + " setelah pajak penghasilan dan pungutan ACC earners' levy."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Pajak penghasilan dan pungutan ACC dikurangi: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("NZD", r.value) + " dari gaji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("NZD", r.salary)],
["Pajak penghasilan", "\u2212" + fmtMoney("NZD", r.tax)],
["Pungutan ACC earners' levy", "\u2212" + fmtMoney("NZD", r.acc)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("NZD", r.value)],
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("NZD", r.value) + " setahun atas gaji " + fmtMoney("NZD", r.salary) +
", dihitung tanpa potongan yang diklaim. Pungutan ACC tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Tarif terendah: 10.5% menjadi NZ$15,600";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("NZD", r.value) + " dari gaji " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("NZD", r.salary)],
["Tarif pajak terendah", "10.5% menjadi NZ$15,600"],
["Pajak penghasilan (hasil Anda)", fmtMoney("NZD", r.value)],
["Pajak penghasilan sebulan", fmtMoney("NZD", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("EUR", r.value) + " setahun (" + fmtMoney("EUR", r.monthly) +
" sebulan) dari gaji " + fmtMoney("EUR", r.salary) + " setelah pajak penghasilan, Universal Social Charge, dan PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Pajak penghasilan, USC, dan PRSI dikurangi: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("EUR", r.value) + " dari gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("EUR", r.salary)],
["Pajak penghasilan", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("EUR", r.value)],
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("EUR", r.value) + " setahun atas gaji " + fmtMoney("EUR", r.salary) +
", dihitung dengan kredit pajak standar. Universal Social Charge dan PRSI tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Kredit pajak: €4,000.00";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("EUR", r.value) + " dari gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("EUR", r.salary)],
["Kredit pajak", "€4,000.00"],
["Pajak penghasilan (hasil Anda)", fmtMoney("EUR", r.value)],
["Pajak penghasilan sebulan", fmtMoney("EUR", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("EUR", r.value) + " setahun (" + fmtMoney("EUR", r.monthly) +
" sebulan) dari gaji " + fmtMoney("EUR", r.salary) + " setelah pajak penghasilan, pungutan solidaritas, dan asuransi sosial, dalam kelas pajak I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Pajak penghasilan, pungutan, dan asuransi sosial dikurangi: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("EUR", r.value) + " dari gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("EUR", r.salary)],
["Pajak penghasilan", "\u2212" + fmtMoney("EUR", r.tax)],
["Pungutan solidaritas", "\u2212" + fmtMoney("EUR", r.soli)],
["Asuransi sosial", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("EUR", r.value)],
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("EUR", r.value) + " setahun atas gaji " + fmtMoney("EUR", r.salary) +
", dihitung setelah tunjangan dasar dan tunjangan biaya kerja. Asuransi sosial dan pungutan solidaritas tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tunjangan bebas pajak: €12,348";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("EUR", r.value) + " dari gaji " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("EUR", r.salary)],
["Tunjangan dasar (Grundfreibetrag)", "€12,348"],
["Pajak penghasilan (hasil Anda)", fmtMoney("EUR", r.value)],
["Pajak penghasilan sebulan", fmtMoney("EUR", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("SGD", r.value) + " setahun (" + fmtMoney("SGD", r.monthly) +
" sebulan) dari gaji " + fmtMoney("SGD", r.salary) + " setelah iuran CPF dan pajak penghasilan Anda."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF dan pajak penghasilan dikurangi: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("SGD", r.value) + " dari gaji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("SGD", r.salary)],
["Iuran CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Pajak penghasilan", "\u2212" + fmtMoney("SGD", r.tax)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("SGD", r.value)],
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("SGD", r.value) + " setahun atas gaji " + fmtMoney("SGD", r.salary) +
", dihitung atas penghasilan kena pajak Anda (gaji dikurangi CPF). Tidak ada keringanan lain yang diklaim."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Golongan bebas pajak: 0% sampai S$20,000";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("SGD", r.value) + " dari gaji " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("SGD", r.salary)],
["Golongan pertama (0%)", "S$20,000"],
["Pajak penghasilan (hasil Anda)", fmtMoney("SGD", r.value)],
["Pajak penghasilan sebulan", fmtMoney("SGD", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
]);
}
};
