ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("NZD", r.value) + " yılda (" + fmtMoney("NZD", r.monthly) +
" ay) maaşından " + fmtMoney("NZD", r.salary) + " gelir vergisi ve ACC çalışan vergisi sonrası."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Gelir vergisi ve ACC vergisi düşüldü: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("NZD", r.value) + " maaştan " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("NZD", r.salary)],
["Gelir vergisi", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC çalışan vergisi", "\u2212" + fmtMoney("NZD", r.acc)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("NZD", r.value)],
["Aylık eve götürülen ücret", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("NZD", r.value) + " yılda, maaşı " + fmtMoney("NZD", r.salary) +
", hiçbir indirim talep edilmeden hesaplanmıştır. ACC vergisi dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "En düşük oran: NZ$15,600'e kadar %10.5";
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("NZD", r.value) + " maaştan " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("NZD", r.salary)],
["En düşük vergi oranı", "%10.5 ile NZ$15,600 arası"],
["Gelir vergisi (sonucunuz)", fmtMoney("NZD", r.value)],
["Aylık gelir vergisi", fmtMoney("NZD", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("EUR", r.value) + " yılda (" + fmtMoney("EUR", r.monthly) +
" ay) maaşından " + fmtMoney("EUR", r.salary) + " gelir vergisi, Evrensel Sosyal Vergi ve PRSI sonrası."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Gelir vergisi, USC ve PRSI düşüldü: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("EUR", r.value) + " maaştan " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("EUR", r.salary)],
["Gelir vergisi", "\u2212" + fmtMoney("EUR", r.tax)],
["Evrensel Sosyal Vergi (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("EUR", r.value)],
["Aylık eve götürülen ücret", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("EUR", r.value) + " yılda, maaşı " + fmtMoney("EUR", r.salary) +
", standart vergi kredileriyle hesaplanmıştır. Evrensel Sosyal Vergi ve PRSI dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Vergi kredileri: €4,000.00";
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("EUR", r.value) + " maaştan " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("EUR", r.salary)],
["Vergi kredileri", "€4,000.00"],
["Gelir vergisi (sonucunuz)", fmtMoney("EUR", r.value)],
["Aylık gelir vergisi", fmtMoney("EUR", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("EUR", r.value) + " yılda (" + fmtMoney("EUR", r.monthly) +
" ay) maaşından " + fmtMoney("EUR", r.salary) + " gelir vergisi, dayanışma ek vergisi ve sosyal sigorta sonrası, I vergi sınıfında."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Gelir vergisi, ek vergi ve sosyal sigorta düşüldü: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("EUR", r.value) + " maaştan " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("EUR", r.salary)],
["Gelir vergisi", "\u2212" + fmtMoney("EUR", r.tax)],
["Dayanışma ek vergisi", "\u2212" + fmtMoney("EUR", r.soli)],
["Sosyal sigorta", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("EUR", r.value)],
["Aylık eve götürülen ücret", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("EUR", r.value) + " yılda, maaşı " + fmtMoney("EUR", r.salary) +
", temel ödenek ve iş giderleri ödeneği sonrası hesaplanmıştır. Sosyal sigorta ve dayanışma ek vergisi dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Vergiden muaf ödenek: €12,348";
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("EUR", r.value) + " maaştan " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("EUR", r.salary)],
["Temel ödenek (Grundfreibetrag)", "€12,348"],
["Gelir vergisi (sonucunuz)", fmtMoney("EUR", r.value)],
["Aylık gelir vergisi", fmtMoney("EUR", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("SGD", r.value) + " yılda (" + fmtMoney("SGD", r.monthly) +
" ay) maaşından " + fmtMoney("SGD", r.salary) + " CPF katkınız ve gelir verginiz sonrası."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF ve gelir vergisi düşüldü: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("SGD", r.value) + " maaştan " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("SGD", r.salary)],
["CPF katkısı", "\u2212" + fmtMoney("SGD", r.cpf)],
["Gelir vergisi", "\u2212" + fmtMoney("SGD", r.tax)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("SGD", r.value)],
["Aylık eve götürülen ücret", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("SGD", r.value) + " yılda, maaşı " + fmtMoney("SGD", r.salary) +
", vergiye tabi geliriniz üzerinden hesaplanmıştır (maaş eksi CPF). Başka indirim talep edilmemiştir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Vergiden muaf dilim: S$20,000'e kadar %0";
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("SGD", r.value) + " maaştan " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("SGD", r.salary)],
["İlk dilim (%0)", "S$20,000"],
["Gelir vergisi (sonucunuz)", fmtMoney("SGD", r.value)],
["Aylık gelir vergisi", fmtMoney("SGD", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};
