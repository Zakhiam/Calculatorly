ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("NZD", r.value) + " 일년 (" + fmtMoney("NZD", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("NZD", r.salary) + " 소득세와 ACC 소득자 부담금을 제외한 금액입니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "소득세 및 ACC 부과금이 폐지되었습니다. " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("NZD", r.value) + " 월급에서 " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("NZD", r.salary)],
["소득세", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC 소득자 부담금", "\u2212" + fmtMoney("NZD", r.acc)],
["연간 실지급(결과)", fmtMoney("NZD", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 소득세는 " + fmtMoney("NZD", r.value) + " 1년 월급으로 " + fmtMoney("NZD", r.salary) +
", 공제 청구 없이 처리되었습니다. ACC 부과금은 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "최저 요율: 10.5% ~ NZ$15,600";
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("NZD", r.value) + " 월급에서 " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("NZD", r.salary)],
["최저 세율", "10.5% ~ NZ$15,600"],
["소득세(결과)", fmtMoney("NZD", r.value)],
["한 달에 소득세", fmtMoney("NZD", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("EUR", r.value) + " 일년 (" + fmtMoney("EUR", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("EUR", r.salary) + " 소득세 다음에는 Universal Social Charge와 PRSI가 있습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "소득세, USC 및 PRSI가 제거되었습니다. " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("EUR", r.value) + " 월급에서 " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("EUR", r.salary)],
["소득세", "\u2212" + fmtMoney("EUR", r.tax)],
["보편적 사회부담금(USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["연간 실지급(결과)", fmtMoney("EUR", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 소득세는 " + fmtMoney("EUR", r.value) + " 1년 월급으로 " + fmtMoney("EUR", r.salary) +
", 표준 세액공제를 적용했습니다. 보편적 사회 부담금(Universal Social Charge)과 PRSI는 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "세금 공제: €4,000.00";
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("EUR", r.value) + " 월급에서 " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("EUR", r.salary)],
["세금 공제", "€4,000.00"],
["소득세(결과)", fmtMoney("EUR", r.value)],
["한 달에 소득세", fmtMoney("EUR", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("EUR", r.value) + " 일년 (" + fmtMoney("EUR", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("EUR", r.salary) + " 소득세, 연대할증료, 사회보험 후 세금 클래스 I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "소득세, 할증료, 사회보험이 제외됩니다. " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("EUR", r.value) + " 월급에서 " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("EUR", r.salary)],
["소득세", "\u2212" + fmtMoney("EUR", r.tax)],
["연대 추가 요금", "\u2212" + fmtMoney("EUR", r.soli)],
["사회보험", "\u2212" + fmtMoney("EUR", r.soc.total)],
["연간 실지급(결과)", fmtMoney("EUR", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 소득세는 " + fmtMoney("EUR", r.value) + " 1년 월급으로 " + fmtMoney("EUR", r.salary) +
", 기본수당과 근로경비수당을 차감한 후 계산함. 사회보험 및 연대할증료는 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "면세 수당: €12,348";
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("EUR", r.value) + " 월급에서 " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("EUR", r.salary)],
["기본 수당(Grundfreibetrag)", "€12,348"],
["소득세(결과)", fmtMoney("EUR", r.value)],
["한 달에 소득세", fmtMoney("EUR", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("SGD", r.value) + " 일년 (" + fmtMoney("SGD", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("SGD", r.salary) + " CPF 기여금과 소득세를 납부한 후."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF 및 소득세 공제: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("SGD", r.value) + " 월급에서 " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("SGD", r.salary)],
["CPF 기여", "\u2212" + fmtMoney("SGD", r.cpf)],
["소득세", "\u2212" + fmtMoney("SGD", r.tax)],
["연간 실지급(결과)", fmtMoney("SGD", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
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
sentenceText: "귀하의 소득세는 " + fmtMoney("SGD", r.value) + " 1년 월급으로 " + fmtMoney("SGD", r.salary) +
", 청구 대상 소득(급여에서 CPF를 뺀 금액)을 계산했습니다. 다른 구제책은 청구되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "면세 범위: 0% ~ S$20,000";
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("SGD", r.value) + " 월급에서 " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("SGD", r.salary)],
["첫 번째 밴드(0%)", "S$20,000"],
["소득세(결과)", fmtMoney("SGD", r.value)],
["한 달에 소득세", fmtMoney("SGD", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};
