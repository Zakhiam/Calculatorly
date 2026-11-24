ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("NZD", r.value) + " ต่อปี (" + fmtMoney("NZD", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("NZD", r.salary) + " หลังภาษีเงินได้และเงินสมทบผู้มีรายได้ ACC"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "ภาษีเงินได้และค่าธรรมเนียม ACC ที่หักออก: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("NZD", r.value) + " จากเป้าหมาย " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("NZD", r.salary)],
["ภาษีเงินได้", "\u2212" + fmtMoney("NZD", r.tax)],
["เงินสมทบผู้มีรายได้ ACC", "\u2212" + fmtMoney("NZD", r.acc)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("NZD", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("NZD", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("NZD", r.salary) +
", คำนวณโดยไม่มีการหักลดหย่อนใด ๆ ไม่รวมเงินสมทบ ACC"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "อัตราต่ำสุด: 10.5% ถึง NZ$15,600";
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("NZD", r.value) + " จากเป้าหมาย " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("NZD", r.salary)],
["อัตราภาษีต่ำสุด", "10.5% ถึง NZ$15,600"],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("NZD", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("NZD", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("EUR", r.value) + " ต่อปี (" + fmtMoney("EUR", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("EUR", r.salary) + " หลังภาษีเงินได้ ค่าธรรมเนียมสังคมสากล และ PRSI"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ภาษีเงินได้ USC และ PRSI ที่หักออก: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("EUR", r.value) + " จากเป้าหมาย " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("EUR", r.salary)],
["ภาษีเงินได้", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("EUR", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("EUR", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("EUR", r.salary) +
", คำนวณด้วยเครดิตภาษีมาตรฐาน ไม่รวมค่าธรรมเนียมสังคมสากลและ PRSI"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "เครดิตภาษี: €4,000.00";
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("EUR", r.value) + " จากเป้าหมาย " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("EUR", r.salary)],
["เครดิตภาษี", "€4,000.00"],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("EUR", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("EUR", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("EUR", r.value) + " ต่อปี (" + fmtMoney("EUR", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("EUR", r.salary) + " หลังภาษีเงินได้ ค่าธรรมเนียมเพิ่มเติมเพื่อความเป็นน้ำหนึ่งใจเดียวกัน และประกันสังคม ในชั้นภาษี I"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ภาษีเงินได้ เงินเพิ่ม และประกันสังคมที่หักออก: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("EUR", r.value) + " จากเป้าหมาย " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("EUR", r.salary)],
["ภาษีเงินได้", "\u2212" + fmtMoney("EUR", r.tax)],
["เงินเพิ่มความเป็นน้ำหนึ่งใจเดียวกัน", "\u2212" + fmtMoney("EUR", r.soli)],
["ประกันสังคม", "\u2212" + fmtMoney("EUR", r.soc.total)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("EUR", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("EUR", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("EUR", r.salary) +
", คำนวณหลังค่าลดหย่อนพื้นฐานและค่าลดหย่อนค่าใช้จ่ายในการทำงาน ไม่รวมประกันสังคมและค่าธรรมเนียมเพิ่มเติมเพื่อความเป็นน้ำหนึ่งใจเดียวกัน"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "ค่าลดหย่อนปลอดภาษี: €12,348";
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("EUR", r.value) + " จากเป้าหมาย " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("EUR", r.salary)],
["ค่าลดหย่อนพื้นฐาน (Grundfreibetrag)", "€12,348"],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("EUR", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("EUR", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("SGD", r.value) + " ต่อปี (" + fmtMoney("SGD", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("SGD", r.salary) + " หลังเงินสมทบ CPF และภาษีเงินได้ของคุณ"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF และภาษีเงินได้ที่หักออก: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("SGD", r.value) + " จากเป้าหมาย " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("SGD", r.salary)],
["เงินสมทบ CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["ภาษีเงินได้", "\u2212" + fmtMoney("SGD", r.tax)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("SGD", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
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
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("SGD", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("SGD", r.salary) +
", คำนวณจากรายได้ที่ต้องเสียภาษีของคุณ (เงินเดือนลบ CPF) ไม่มีการขอการลดหย่อนอื่น ๆ"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "วงเล็บปลอดภาษี: 0% ถึง S$20,000";
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("SGD", r.value) + " จากเป้าหมาย " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("SGD", r.salary)],
["วงเล็บแรก (0%)", "S$20,000"],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("SGD", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("SGD", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
