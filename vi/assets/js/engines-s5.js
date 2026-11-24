ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("NZD", r.value) + " mỗi năm (" + fmtMoney("NZD", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("NZD", r.salary) + " sau thuế thu nhập và phí người lao động ACC."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Thuế thu nhập và phí ACC đã trừ: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("NZD", r.value) + " trên lương " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("NZD", r.salary)],
["Thuế thu nhập", "\u2212" + fmtMoney("NZD", r.tax)],
["Phí người lao động ACC", "\u2212" + fmtMoney("NZD", r.acc)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("NZD", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("NZD", r.value) + " mỗi năm trên lương " + fmtMoney("NZD", r.salary) +
", được tính không có khấu trừ nào được khai. Phí ACC không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Mức thấp nhất: 10.5% đến NZ$15,600";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("NZD", r.value) + " trên lương " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("NZD", r.salary)],
["Mức thuế thấp nhất", "10.5% đến NZ$15,600"],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("NZD", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("NZD", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("EUR", r.value) + " mỗi năm (" + fmtMoney("EUR", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("EUR", r.salary) + " sau thuế thu nhập, Phí Xã hội Chung và PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Thuế thu nhập, USC và PRSI đã trừ: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("EUR", r.value) + " trên lương " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("EUR", r.salary)],
["Thuế thu nhập", "\u2212" + fmtMoney("EUR", r.tax)],
["Phí Xã hội Chung (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("EUR", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("EUR", r.value) + " mỗi năm trên lương " + fmtMoney("EUR", r.salary) +
", được tính với tín dụng thuế chuẩn. Phí Xã hội Chung và PRSI không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Tín dụng thuế: €4,000.00";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("EUR", r.value) + " trên lương " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("EUR", r.salary)],
["Tín dụng thuế", "€4,000.00"],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("EUR", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("EUR", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("EUR", r.value) + " mỗi năm (" + fmtMoney("EUR", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("EUR", r.salary) + " sau thuế thu nhập, phụ phí đoàn kết và bảo hiểm xã hội, ở hạng thuế I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Thuế thu nhập, phụ phí và bảo hiểm xã hội đã trừ: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("EUR", r.value) + " trên lương " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("EUR", r.salary)],
["Thuế thu nhập", "\u2212" + fmtMoney("EUR", r.tax)],
["Phụ phí đoàn kết", "\u2212" + fmtMoney("EUR", r.soli)],
["Bảo hiểm xã hội", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("EUR", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("EUR", r.value) + " mỗi năm trên lương " + fmtMoney("EUR", r.salary) +
", được tính sau mức giảm trừ cơ bản và mức giảm trừ chi phí làm việc. Bảo hiểm xã hội và phụ phí đoàn kết không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Mức giảm trừ miễn thuế: €12,348";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("EUR", r.value) + " trên lương " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("EUR", r.salary)],
["Mức giảm trừ cơ bản (Grundfreibetrag)", "€12,348"],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("EUR", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("EUR", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("SGD", r.value) + " mỗi năm (" + fmtMoney("SGD", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("SGD", r.salary) + " sau đóng góp CPF của bạn và thuế thu nhập."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF và thuế thu nhập đã trừ: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("SGD", r.value) + " trên lương " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("SGD", r.salary)],
["Đóng góp CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Thuế thu nhập", "\u2212" + fmtMoney("SGD", r.tax)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("SGD", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("SGD", r.value) + " mỗi năm trên lương " + fmtMoney("SGD", r.salary) +
", được tính trên thu nhập chịu thuế của bạn (lương trừ CPF). Không có giảm trừ nào khác được khai."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Bậc miễn thuế: 0% đến S$20,000";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("SGD", r.value) + " trên lương " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("SGD", r.salary)],
["Bậc đầu tiên (0%)", "S$20,000"],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("SGD", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("SGD", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};
