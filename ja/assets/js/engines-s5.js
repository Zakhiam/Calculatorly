ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("NZD", r.value) + " 年間（" + fmtMoney("NZD", r.monthly) +
" か月） 給与 " + fmtMoney("NZD", r.salary) + " 所得税とACC労働者負担金の後。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "所得税とACC負担金の差し引き： " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("NZD", r.value) + " 給与から " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("NZD", r.salary)],
["所得税", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC労働者負担金", "\u2212" + fmtMoney("NZD", r.acc)],
["年あたりの手取り（あなたの結果）", fmtMoney("NZD", r.value)],
["月あたりの手取り", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "所得税は " + fmtMoney("NZD", r.value) + " 年間の給与 " + fmtMoney("NZD", r.salary) +
"、控除は申告されていません。ACC負担金は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "最も低い税率：NZ$15,600までの10.5%";
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("NZD", r.value) + " 給与から " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("NZD", r.salary)],
["最も低い税率", "NZ$15,600までの10.5%"],
["所得税（あなたの結果）", fmtMoney("NZD", r.value)],
["月あたりの所得税", fmtMoney("NZD", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("EUR", r.value) + " 年間（" + fmtMoney("EUR", r.monthly) +
" か月） 給与 " + fmtMoney("EUR", r.salary) + " 所得税、ユニバーサル・ソーシャル・チャージ、PRSIの後。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "所得税、USC、PRSIの差し引き： " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("EUR", r.value) + " 給与から " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("EUR", r.salary)],
["所得税", "\u2212" + fmtMoney("EUR", r.tax)],
["ユニバーサル・ソーシャル・チャージ (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["年あたりの手取り（あなたの結果）", fmtMoney("EUR", r.value)],
["月あたりの手取り", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "所得税は " + fmtMoney("EUR", r.value) + " 年間の給与 " + fmtMoney("EUR", r.salary) +
"、標準の税額控除で計算されます。ユニバーサル・ソーシャル・チャージとPRSIは含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "税額控除：€4,000.00";
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("EUR", r.value) + " 給与から " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("EUR", r.salary)],
["税額控除", "€4,000.00"],
["所得税（あなたの結果）", fmtMoney("EUR", r.value)],
["月あたりの所得税", fmtMoney("EUR", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("EUR", r.value) + " 年間（" + fmtMoney("EUR", r.monthly) +
" か月） 給与 " + fmtMoney("EUR", r.salary) + " 所得税、連帯付加税、社会保険の後、税区分Iです。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "所得税、付加税、社会保険の差し引き： " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("EUR", r.value) + " 給与から " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("EUR", r.salary)],
["所得税", "\u2212" + fmtMoney("EUR", r.tax)],
["連帯付加税", "\u2212" + fmtMoney("EUR", r.soli)],
["社会保険", "\u2212" + fmtMoney("EUR", r.soc.total)],
["年あたりの手取り（あなたの結果）", fmtMoney("EUR", r.value)],
["月あたりの手取り", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "所得税は " + fmtMoney("EUR", r.value) + " 年間の給与 " + fmtMoney("EUR", r.salary) +
"、基本控除額と勤務費用控除額の後です。社会保険と連帯付加税は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "非課税控除額：€12,348";
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("EUR", r.value) + " 給与から " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("EUR", r.salary)],
["基本控除額 (Grundfreibetrag)", "€12,348"],
["所得税（あなたの結果）", fmtMoney("EUR", r.value)],
["月あたりの所得税", fmtMoney("EUR", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("SGD", r.value) + " 年間（" + fmtMoney("SGD", r.monthly) +
" か月） 給与 " + fmtMoney("SGD", r.salary) + " CPF拠出と所得税の後。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPFと所得税の差し引き： " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("SGD", r.value) + " 給与から " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("SGD", r.salary)],
["CPF拠出", "\u2212" + fmtMoney("SGD", r.cpf)],
["所得税", "\u2212" + fmtMoney("SGD", r.tax)],
["年あたりの手取り（あなたの結果）", fmtMoney("SGD", r.value)],
["月あたりの手取り", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "所得税は " + fmtMoney("SGD", r.value) + " 年間の給与 " + fmtMoney("SGD", r.salary) +
"、課税所得（給与からCPFを引いたもの）で計算されます。その他の軽減は申告されていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "非課税の税率帯：S$20,000までの0%";
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("SGD", r.value) + " 給与から " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("SGD", r.salary)],
["最初の税率帯（0%）", "S$20,000"],
["所得税（あなたの結果）", fmtMoney("SGD", r.value)],
["月あたりの所得税", fmtMoney("SGD", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};
