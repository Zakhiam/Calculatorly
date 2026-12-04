ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "대출금액" }, { id: "rate", label: "연이자율" }, { id: "years", label: "대출기간" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "대출 기간은 0년이 될 수 없습니다." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "귀하의 월별 지불액은 다음과 같습니다. " + money(r.payment) + ". 위에 " + r.years + " " + pluralWord(r.years, "year", "years") + " 당신이 지불 " + money(total) + " 전체적으로 그 중 " + money(r.totalInterest) + " 이자입니다."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "대출 금액: " + money(r.amount);
ctx.legendB.textContent = "총 이자: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "대출 금액을 표시하는 막대 " + money(r.amount) + " 지불한 총액 중에서 " + money(total));
var rows = [["월별 결제", money(r.payment)], ["지불한 총액 " + r.years + " 년", money(total)], ["총이자", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["연도 " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["연도 " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["연도 " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["월 " + m.month + " 결제", money(r.payment) + " (이자 " + money(m.interest) + ", 교장 " + money(m.principal) + ", 균형 " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "남성 또는 여성을 선택하세요." };
var r = readAll(inputs, [
{ id: "age", label: "Age", min: 10, max: 100 },
{ id: "height", label: "Height", min: 100, max: 250 },
{ id: "waist", label: "Waist", min: 40, max: 200 },
{ id: "neck", label: "Neck", min: 10, max: 100 },
{ id: "hip", label: "Hip", min: 0, max: 200 },
{ id: "weight", label: "Weight", min: 30, max: 300 }]);
if (!r.ok) return r;
if (r.values.waist <= r.values.neck) return { state: "invalid", message: "Waist must be larger than the neck for this formula \u2014 check your measurements." };
var v, cat;
if (sex === "male") {
v = 495 / (1.0324 - 0.19077 * Math.log10(r.values.waist - r.values.neck) + 0.15456 * Math.log10(r.values.height)) - 450;
cat = v < 6 ? "필수지방" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "필수지방" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
}
if (sex === "female" && r.values.waist + r.values.hip - r.values.neck <= 0) return { state: "invalid", message: "Waist plus hip must be larger than the neck for this formula \u2014 check your measurements." };
var fatMass = r.values.weight * v / 100;
return { state: "ok", sex: sex, height: r.values.height, waist: r.values.waist, neck: r.values.neck, hip: r.values.hip, weight: r.values.weight, value: v, category: cat, fatMass: fatMass, leanMass: r.values.weight - fatMass };
},
format: function (r) { return fmtNum(r.value, 1) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1) + "%",
sentenceText: "체지방 정도 " + fmtNum(r.value, 1) + "% (미 해군 방법). 카테고리: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "당신의 체지방: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "카테고리: " + r.category;
ctx.bar.setAttribute("aria-label", "체지방을 보여주는 바 " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["체지방률(결과)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["체지방량", fmtNum(r.fatMass, 1) + " kg"],
["제지방량", fmtNum(r.leanMass, 1) + " kg"],
["허리 마이너스 목", fmtNum(r.waist - r.neck, 2) + " 센티미터"],
["Height", fmtNum(r.height, 2) + " 센티미터"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "월수입" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "요구사항 " + money(r.needs) + ", 원함 " + money(r.wants) + ", 저축 " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "필요 50%, 원하는 30%, 저축 20% " + money(r.income) + " 세금 후 한 달."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "요구사항(50%): " + money(r.needs);
ctx.legendB.textContent = "원하는 것(30%) 및 절감액(20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "소득의 50%에 대한 수요를 보여주는 막대");
renderTable(ctx.breakBody, [
["세후 월 소득", money(r.income)],
["요구 사항 (50%)", money(r.needs)],
["원함 (30%)", money(r.wants)],
["절감액 (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "카드 잔액" }, { id: "rate", label: "연이자율" }, { id: "payment", label: "월별 결제" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "월별 지불액은 $0.00 이상이어야 합니다." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "귀하의 지불 " + money(r.values.payment) + " 월별 이자는 포함되지 않습니다. " + money(firstInterest) + ", 따라서 잔액이 절대 떨어지지 않습니다." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + "개월, 이자 " + money(r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "지불된 총액 " + money(r.totalPaid) + " 이상 " + r.months + " 개월. 첫 달 이자 " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "카드 잔액: " + money(r.balance);
ctx.legendB.textContent = "총 이자: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "카드 잔액을 표시하는 막대 " + money(r.balance) + " 지불한 총액 중에서 " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["카드를 삭제하는 데 몇 개월이 소요됩니다.", r.months + " 개월"],
["지불된 총액", money(r.totalPaid)],
["총 이자(결과)", money(r.interest)],
["첫 달 이자", money(r.firstInterest)],
["마지막 결제", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "환율" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " 비율로 " + fmtNum(r.rate, 2) + " 로 변환 " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "금액: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "변환된 금액: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "금액을 표시하는 막대 " + fmtNum(r.amount, 2) + " 환산금액 대비 " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["변환할 금액", fmtNum(r.amount, 2)],
["환율(귀하가 입력)", fmtNum(r.rate, 2)],
["변환된 금액(결과)", fmtNum(r.converted, 2)],
["역률", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00의 비율로 같은 금액", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "총 월별 지불액" }, { id: "balance1", label: "부채 1 잔액" }, { id: "rate1", label: "부채 1 연이자율" }, { id: "balance2", label: "부채 2 잔액" }, { id: "rate2", label: "부채 2 연간 이자율" }, { id: "balance3", label: "부채 3 잔액" }, { id: "rate3", label: "부채 3 연이자율" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "월별 지불액은 $0.00 이상이어야 합니다." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "부채 " + i });
});
if (!debts.length) return { state: "invalid", message: "잔액이 $0.00 이상인 부채를 하나 이상 추가하세요." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "귀하의 지불 " + money(r.values.payment) + " 월별 이자는 포함되지 않습니다. " + money(firstInterest) + ", 그래서 부채는 결코 떨어지지 않습니다." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "이 지불은 결코 부채를 청산하지 않습니다." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "눈덩이: " + r.snow.months + "개월, 이자 " + money(r.snow.interest) + ". 눈사태: " + r.aval.months + "개월, 이자 " + money(r.aval.interest) + ".";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "총부채 " + money(r.total) + ". 눈덩이 주문: " + r.snowOrder + ". 눈사태 명령: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "총 부채: " + money(r.total);
ctx.legendB.textContent = "눈사태 이자: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "총 부채를 표시하는 막대 " + money(r.total) + " 부채와 눈사태 이자에서 벗어났습니다.");
renderTable(ctx.breakBody, [
["총부채", money(r.total)],
["월별 결제", money(r.payment)],
["눈덩이 달", r.snow.months + " 개월"],
["눈덩이 이자", money(r.snow.interest)],
["눈사태 개월", r.aval.months + " 개월"],
["눈사태 이자", money(r.aval.interest)],
["눈덩이 주문", r.snowOrder],
["눈사태 명령", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "집값" }, { id: "percent", label: "예금 비율", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "예금 " + money(r.deposit) + " 에 " + money(r.price) + " 집에서 대출을 갚다 " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "보증금: " + money(r.deposit);
ctx.legendB.textContent = "빌릴 수 있는 대출금: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "보증금을 표시하는 막대 " + money(r.deposit) + " 집값 외 " + money(r.price));
renderTable(ctx.breakBody, [
["집값", money(r.price)],
["예금 비율", fmtNum(r.percent, 2) + "%"],
["입금(결과)", money(r.deposit)],
["빌릴게 남은 대출", money(r.loan)],
["5% 예금", money(r.price * 0.05)],
["10% 예금", money(r.price * 0.10)],
["20% 예금", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "1년 동안 주행한 마일" }, { id: "mpg", label: "갤런당 마일" }, { id: "fuel_price", label: "갤런당 휘발유 가격" }, { id: "kwh_per_mile", label: "마일당 kWh 사용" }, { id: "elec_price", label: "kWh당 전기요금" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "휘발유: 연간 " + money(r.petrol) + ", 전기: 연간 " + money(r.ev); },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "연간 0마일의 경우 둘 다 연간 $0.00의 비용이 듭니다.";
else if (r.petrol < r.ev) sentence = "휘발유 비용 " + money(diff) + " 1년 미만. 휘발유는 " + money(r.petrol / r.miles) + " 마일당; 전기는 " + money(r.ev / r.miles) + " 마일당.";
else if (r.ev < r.petrol) sentence = "전기요금 " + money(diff) + " 1년 미만. 휘발유는 " + money(r.petrol / r.miles) + " 마일당; 전기는 " + money(r.ev / r.miles) + " 마일당.";
else sentence = "둘 다 1년 비용은 동일합니다.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "휘발유: " + money(r.petrol) + " 일년";
ctx.legendB.textContent = "전기: " + money(r.ev) + " 일년";
ctx.bar.setAttribute("aria-label", "가장 소중한 사람에 비해 더 저렴한 연간 비용을 보여주는 막대");
renderTable(ctx.breakBody, [
["연간 휘발유 비용", money(r.petrol)],
["연간 전기요금", money(r.ev)],
["연간 차이", money(diff)],
["마일당 휘발유 비용", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["마일당 전기요금", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "코스 " + i + " 신용 시간", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "코스 " + i + " 성적은 A, B, C, D, F이어야 합니다." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "코스 " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "코스 " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "성적과 학점이 포함된 강좌를 하나 이상 추가하세요." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "총 성적 포인트 " + fmtNum(r.totalPoints, 2) + " 이상 " + r.totalCredits + " 크레딧."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "귀하의 평점: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "최고 등급: 4.00";
ctx.bar.setAttribute("aria-label", "GPA를 표시하는 막대 " + fmtNum(r.gpa, 2) + " 4.00 중에서");
var rows = [["총 학점", "" + r.totalCredits], ["총 성적 포인트", fmtNum(r.totalPoints, 2)], ["GPA(결과)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["코스 " + (i + 1) + " (" + c.grade + ", " + c.credits + " 크레딧)", fmtNum(c.points, 2) + " 포인트"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "연간 수입" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "기타 월별 부채 지불" }, { id: "rate", label: "주택담보대출 이자율" }, { id: "years", label: "주택담보대출 기간" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "주택담보대출 기간은 0년이 될 수 없습니다." };
var mp = r.values.income / 12 * 0.28 - r.values.debts;
if (mp <= 0) return { state: "invalid", message: "With these debts, no monthly payment fits the 28% rule \u2014 the largest payment is $0.00 or less. Lower your debts or raise your income." };
var rr = r.values.rate / 100 / 12, n = r.values.years * 12;
var loan = rr === 0 ? mp * n : mp * (1 - Math.pow(1 + rr, -n)) / rr;
return { state: "ok", income: r.values.income, deposit: r.values.deposit, debts: r.values.debts, rate: r.values.rate, years: r.values.years, payment: mp, loan: loan, price: loan + r.values.deposit };
},
format: function (r) { return money(r.price); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.price),
sentenceText: "월별 결제금액 중 최대 금액 " + money(r.payment) + " 대출을 지원합니다 " + money(r.loan) + "; 당신과 함께 " + money(r.deposit) + " 예금의 최고 가격은 " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "최대 대출: " + money(r.loan);
ctx.legendB.textContent = "보증금: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "가장 큰 대출을 보여주는 막대 " + money(r.loan) + " 가장 높은 가격 중에서 " + money(r.price));
renderTable(ctx.breakBody, [
["월수입", money(r.income / 12)],
["월수입의 28%", money(r.income / 12 * 0.28)],
["월별 최대 상환액(부채 다음으로)", money(r.payment)],
["최대 대출", money(r.loan)],
["Deposit", money(r.deposit)],
["최고 집값", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "남성 또는 여성을 선택하세요." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "~" + fmtNum(r.high, 1) + "kg"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "건강한 범위 " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " 파운드). 디바인 이상: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "건강한 범위: " + fmtNum(r.low, 1) + "~" + fmtNum(r.high, 1) + "kg";
ctx.legendB.textContent = "디바인 이상: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "건강한 범위 내의 Devine 이상적인 체중을 보여주는 바");
renderTable(ctx.breakBody, [
["최저 건강 체중", fmtNum(r.low, 1) + " kg"],
["최고 건강 체중", fmtNum(r.high, 1) + " kg"],
["최저 건강 체중", fmtNum(r.low * 2.20462, 1) + " 파운드"],
["최고 건강 체중", fmtNum(r.high * 2.20462, 1) + " 파운드"],
["이상적인 체중을 정의하세요", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "연간 인플레이션율" }]);
if (!r.ok) return r;
var adj = r.values.amount * Math.pow(1 + r.values.rate / 100, r.values.years);
return { state: "ok", amount: r.values.amount, years: r.values.years, rate: r.values.rate, adjusted: adj };
},
format: function (r) { return money(r.adjusted); },
render: function (ctx, r) {
var rise = r.adjusted - r.amount;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.adjusted),
sentenceText: r.amount === 0 ? "$0.00의 금액은 요율에 관계없이 $0.00로 유지됩니다." :
money(r.amount) + " ~에서 " + r.years + " 몇 년 전 " + fmtNum(r.rate, 2) + "연간 %는 " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "과거 금액: " + money(r.amount);
ctx.legendB.textContent = "오늘의 금액: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "과거 금액을 표시하는 막대 " + money(r.amount) + " 오늘 금액 중 " + money(r.adjusted));
renderTable(ctx.breakBody, [
["지난 1년간의 금액", money(r.amount)],
["오늘의 금액(결과)", money(r.adjusted)],
["달러 상승", money(rise)],
["퍼센트 상승", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["연 2%로 같은 금액", money(r.amount * Math.pow(1.02, r.years))],
["연 5%로 같은 금액", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "대출금액" }, { id: "rate_a", label: "대출A금리" }, { id: "years_a", label: "대출기간" }, { id: "amount_b", label: "대출B금액" }, { id: "rate_b", label: "B대출 금리" }, { id: "years_b", label: "대출 B 기간" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "대출 기간은 0년이 될 수 없습니다." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "대출 A의 총 이자 비용은 " + money(r.ib - r.ia) + "입니다.";
if (r.ib < r.ia) return "대출 A의 총 이자 비용은 " + money(r.ia - r.ib) + " 더 높습니다.";
return "두 대출 모두 총 이자가 동일합니다.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "대출 A: " + money(r.pa) + " 한 달, " + money(r.ia) + " 이자. 대출 B: " + money(r.pb) + " 한 달, " + money(r.ib) + " 이자."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "더 저렴한 대출 이자: " + money(cheaper);
ctx.legendB.textContent = "가장 소중한 대출 이자: " + money(dearer);
ctx.bar.setAttribute("aria-label", "더 저렴한 총 이자를 보여주는 막대 " + money(cheaper) + " 가장 소중한 사람을 상대로 " + money(dearer));
renderTable(ctx.breakBody, [
["대출 월별 지불액", money(r.pa)],
["대출 A 총 이자", money(r.ia)],
["대출금 A총액 지급", money(r.ta)],
["대출 B 월별 지불", money(r.pb)],
["대출 B 총 이자", money(r.ib)],
["대출 B 총액 지불", money(r.tb)],
["총이자의 차이", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "일일 칼로리" },
{ id: "protein", label: "단백질 퍼센트", max: 100 },
{ id: "carbs", label: "탄수화물 비율", max: 100 },
{ id: "fat", label: "지방 비율", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "단백질 " + r.protein + "g, 탄수화물 " + r.carbs + "g, 지방 " + r.fat + "g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "단백질은 " + kcalP + " 칼로리, 탄수화물 " + kcalC + " 그리고 뚱뚱해 " + kcalF + ", 둥근 그램에서."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "단백질 칼로리: " + kcalP;
ctx.legendB.textContent = "탄수화물과 지방 칼로리: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "총 칼로리 중 단백질 칼로리를 표시하는 막대");
renderTable(ctx.breakBody, [
["Protein", r.protein + " 지(" + kcalP + " 칼로리)"],
["Carbs", r.carbs + " 지(" + kcalC + " 칼로리)"],
["Fat", r.fat + " 지(" + kcalF + " 칼로리)"],
["반올림된 그램의 합계", total + " 칼로리"]
]);
}
};
ENGINES["pace"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "distance", label: "Distance" }, { id: "time", label: "Time" }]);
if (!r.ok) return r;
if (r.values.distance === 0) return { state: "zero", message: "The distance cannot be zero \u2014 a pace over zero distance has no answer." };
var perKm = r.values.time / r.values.distance;
return { state: "ok", distance: r.values.distance, time: r.values.time, perKm: perKm, perMile: perKm * 1.60934 };
},
format: function (r) { return fmtPace(r.perKm) + "분/km, " + fmtPace(r.perMile) + "분/마일"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "속도 " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) 이상 " + fmtNum(r.distance, 2) + " km 단위 " + fmtNum(r.time, 2) + " 분."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "km당 속도: " + fmtPace(r.perKm) + " 분/km";
ctx.legendB.textContent = "마일당 속도: " + fmtPace(r.perMile) + " 분/마일";
ctx.bar.setAttribute("aria-label", "속도를 표시하는 막대 " + fmtNum(kmh, 2) + " 20km/h 중 km/h");
renderTable(ctx.breakBody, [
["킬로미터당 속도", fmtPace(r.perKm) + " 분/km"],
["마일당 속도", fmtPace(r.perMile) + " 분/마일"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " 시속"],
["Distance", fmtNum(r.distance, 2) + " 킬로미터"],
["Time", fmtNum(r.time, 2) + " 분"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "마지막 생리의 첫날로 유효한 날짜를 선택하세요." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "마지막 기간은 미래에 시작할 수 없습니다." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "마감일이 지났습니다." : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "이는 마지막 기간의 첫날부터 40주입니다. 당신은 대략 " + r.weeks + " 오늘 임신 주."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "임신 주수: " + r.weeks;
ctx.legendB.textContent = "완전 임신: 40주";
ctx.bar.setAttribute("aria-label", "바 표시 " + r.weeks + " 40주 중 몇 주");
renderTable(ctx.breakBody, [
["예상 마감일(결과)", fmtDate(r.due)],
["임신 주", r.weeks + " 주"],
["Trimester", r.trimester],
["마지막 기간의 첫날", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "대출 잔액" }, { id: "current_rate", label: "현재 환율" }, { id: "new_rate", label: "새로운 요율" }, { id: "years", label: "새로운 대출 기간" }, { id: "costs", label: "재융자 수수료" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "새로운 대출 기간은 0년이 될 수 없습니다." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "한 달에 " + money(r.saving) + " 절약";
if (r.saving < 0) return "한 달에 " + money(-r.saving) + " 추가 비용";
return "월 납입액에는 변동이 없습니다.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "이전 결제 " + money(r.oldPayment) + ", 새 결제 " + money(r.newPayment) + ". " +
(r.saving > 0 ? "는 " + money(r.costs) + " 수수료는 스스로 지불합니다. " + r.breakEven + " 개월." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "결제금액은 동일합니다.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "월간 절약: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "기존 월별 결제액: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "월간 절감액을 표시하는 막대 " + money(Math.max(0, r.saving)) + " 이전 지불에 대해 " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["이전 월별 결제", money(r.oldPayment)],
["새로운 월별 결제", money(r.newPayment)],
["월간 절약(결과)", money(r.saving)],
["재융자 수수료", money(r.costs)],
["손익분기 월", r.breakEven !== null ? r.breakEven + " 개월" : "손익 분기점 없음"],
["전체 기간 동안 절약(수수료 제외)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "월세" }, { id: "price", label: "집값" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "주택담보대출 이자율" }, { id: "years", label: "비교할 연도" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "연도 수는 0일 수 없습니다." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "보증금은 집값보다 높을 수 없습니다." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "구매 비용은 " + money(r.renting - r.buying) + " 더 저렴합니다.";
if (r.renting < r.buying) return "임대 비용은 " + money(r.buying - r.renting) + " 더 저렴합니다.";
return "둘다 비용은 비슷해요";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "구매 비용 " + money(r.buying) + " 이상 " + r.years + " 연령; 임대 비용 " + money(r.renting) + ". " +
(r.breakEven !== null ? "두 합계는 약 후에 만납니다. " + fmtNum(r.breakEven, 2) + " 년." : "임대료는 월별 주택담보대출 지불금보다 낮으므로 두 총액이 결코 만나지 않습니다.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "더 저렴한 선택 합계: " + money(cheaper);
ctx.legendB.textContent = "가장 소중한 선택 합계: " + money(dearer);
ctx.bar.setAttribute("aria-label", "더 저렴한 총액을 보여주는 막대 " + money(cheaper) + " 가장 소중한 총계에 대해 " + money(dearer));
renderTable(ctx.breakBody, [
["월별 주택담보대출 지불(30년 기간)", money(r.payment)],
["총 구매 비용 " + r.years + " 년", money(r.buying)],
["총 임대 비용 " + r.years + " 년", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["손익분기 연도", r.breakEven !== null ? "소개 " + fmtNum(r.breakEven, 2) + " 년" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "할인율", max: 100 },
{ id: "tax", label: "세율", max: 100 },
{ id: "tip", label: "팁 비율", max: 100 }]);
if (!r.ok) return r;
var discd = r.values.price * (1 - r.values.discount / 100);
var taxAmt = discd * r.values.tax / 100;
var sub = discd + taxAmt;
var tipAmt = sub * r.values.tip / 100;
return { state: "ok", price: r.values.price, discount: r.values.discount, discountAmount: r.values.price - discd, discounted: discd, taxAmount: taxAmt, tipAmount: tipAmt, total: sub + tipAmt };
},
format: function (r) { return money(r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.total),
sentenceText: "이후 " + money(r.discountAmount) + " 할인, " + money(r.taxAmount) + " 세금과 " + money(r.tipAmount) + " 팁, 총액은 " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "최종 합계: " + money(r.total);
ctx.legendB.textContent = "할인 전 가격: " + money(r.price);
ctx.bar.setAttribute("aria-label", "최종 합계를 표시하는 막대 " + money(r.total) + " 시작가 대비 " + money(r.price));
renderTable(ctx.breakBody, [
["할인 전 가격", money(r.price)],
["할인(" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["할인 후 가격", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["최종 합계(결과)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "길이, 무게, 부피, 온도, 면적, 속도 등 변환 대상을 선택하세요." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "온도 단위를 선택하세요: 섭씨, 화씨, 켈빈." };
var c;
if (from === "\u00B0C") c = r.values.value;
else if (from === "\u00B0F") c = (r.values.value - 32) * 5 / 9;
else c = r.values.value - 273.15;
var out;
if (to === "\u00B0C") out = c;
else if (to === "\u00B0F") out = c * 9 / 5 + 32;
else out = c + 273.15;
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: out, factor: null };
}
var factors = UNIT_FACTORS[cat];
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "시작 단위와 끝 단위를 선택하세요. " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to); },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to),
sentenceText: fmtNum(r.value, 2) + " " + r.from + " 이다 " + fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to) + ". 반전은 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "변환됨: " + fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to);
ctx.legendB.textContent = "원본: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "변환된 값을 표시하는 막대 " + fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to));
var rows = [["변환된 값(결과)", fmtNum(r.converted, 4) + ({ "ft": "피트", "lb": "파운드" }[r.to] || r.to)]];
if (r.factor !== null) rows.push(["환산계수", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["역변환", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
renderTable(ctx.breakBody, rows);
},
init: function (ctx) {
var catEl = ctx.inputs.category, fromEl = ctx.inputs.from, toEl = ctx.inputs.to;
if (!catEl || !fromEl || !toEl) return;
var fill = function (sel, units, keep) {
while (sel.firstChild) sel.removeChild(sel.firstChild);
units.forEach(function (u) {
var o = document.createElement("option");
o.value = u[0]; o.textContent = u[1];
sel.appendChild(o);
});
var ok = false;
units.forEach(function (u) { if (u[0] === keep) ok = true; });
sel.value = ok ? keep : units[0][0];
};
var sync = function () {
var units = UNIT_OPTIONS[catEl.value] || UNIT_OPTIONS.length;
fill(fromEl, units, fromEl.value);
fill(toEl, units, toEl.value);
};
catEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
sync();
}
};
ENGINES["unit-price"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price_a", label: "팩 A 가격" }, { id: "size_a", label: "팩 A 사이즈" }, { id: "price_b", label: "팩 B 가격" }, { id: "size_b", label: "팩 B 사이즈" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "팩 A가 더 나은 가치";
if (r.ub < r.ua) return "팩 B가 더 나은 가치";
return "두 팩 모두 가격은 동일합니다";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "팩 A는 $를 절약합니다" + fmtNum(r.ub - r.ua, 4) + " 단위당." :
r.ub < r.ua ? "팩 B는 $를 절약합니다" + fmtNum(r.ua - r.ub, 4) + " 단위당." : "두 팩 모두 단위당 가격이 동일합니다.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "팩 A: $" + fmtNum(r.ua, 4) + " 단위당. 팩 B: $" + fmtNum(r.ub, 4) + " 단위당. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "더 저렴한 팩: $" + fmtNum(cheaper, 4) + " 단위당";
ctx.legendB.textContent = "가장 소중한 팩: $" + fmtNum(dearer, 4) + " 단위당";
ctx.bar.setAttribute("aria-label", "가장 소중한 제품에 비해 더 저렴한 단가를 보여주는 바");
renderTable(ctx.breakBody, [
["팩 A 단가", "$" + fmtNum(r.ua, 4) + " 단위당"],
["팩 B 단가", "$" + fmtNum(r.ub, 4) + " 단위당"],
["단위별 차이", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["더 나은 가치(귀하의 결과)", verdict]
]);
}
};
ENGINES["conception"] = {
      compute: function (inputs) {
        var method = String(inputs.method || "lmp");
        var raw = (inputs.date === null || inputs.date === undefined) ? "" : String(inputs.date).trim();
        if (raw === "") return { state: "empty", message: "선택한 방법의 날짜를 선택하면 수정 추정치가 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "그 날짜는 실제 달력 날짜가 아닙니다. 달력 칸에서 날짜를 선택하세요." };
        var conception, due, lmpImplied;
        if (method === "due") {
          due = date;
          conception = addDays(date, -266);
          lmpImplied = addDays(date, -280);
        } else if (method === "scan") {
          var w = numVal(inputs.scanweeks, { label: "검사 시 임신 주수", min: 0, max: 45 });
          if (!w.ok) return w;
          var d = numVal(inputs.scandays, { label: "검사 시 추가 일수", min: 0, max: 6 });
          if (!d.ok) return d;
          var ga = w.value * 7 + d.value;
          conception = addDays(date, -ga + 14);
          due = addDays(conception, 266);
          lmpImplied = addDays(date, -ga);
        } else {
          var cyc = numVal(inputs.cycle, { label: "주기 길이", min: 20, max: 45 });
          if (!cyc.ok) return cyc;
          lmpImplied = date;
          conception = addDays(date, cyc.value - 14);
          due = addDays(date, 280 + (cyc.value - 28));
        }
        var now = new Date();
        var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        var gaDays = daysBetween(lmpImplied, today);
        return { state: "ok", method: method, conception: conception, due: due, lmpImplied: lmpImplied,
                 fertileStart: addDays(conception, -5), fertileEnd: addDays(conception, 1),
                 gaDays: gaDays, weeksToday: Math.floor(gaDays / 7), daysToday: gaDays % 7,
                 pregnantNow: gaDays >= 0 && gaDays <= 280, daysSinceConception: daysBetween(conception, today) };
      },
      format: function (r) { return fmtDate(r.conception); },
      render: function (ctx, r) {
        var sentence = "수정은 다음 날짜에 일어났을 가능성이 가장 높습니다: " + fmtDate(r.conception) +
          ". 가장 가임력이 높은 기간은 " + fmtDate(r.fertileStart) + " ~ " + fmtDate(r.fertileEnd) +
          " 이며, 추정 예정일은 " + fmtDate(r.due) + ".";
        if (r.pregnantNow) {
          sentence += " 오늘 기준으로 약 " + r.weeksToday + " " + pluralWord(r.weeksToday, "주", "주") +
            " " + r.daysToday + " " + pluralWord(r.daysToday, "일", "일") + " 임신 중입니다.";
        }
        sentence += " 이는 추정치일 뿐 의학적 조언이 아닙니다.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtDate(r.conception), sentenceText: sentence
        });
        renderBar(ctx.bar, r.gaDays > 280 ? 100 : Math.max(0, r.gaDays / 280 * 100));
        ctx.legendA.textContent = "가장 가능성이 높은 수정일: " + fmtDate(r.conception);
        ctx.legendB.textContent = "추정 예정일: " + fmtDate(r.due);
        ctx.bar.setAttribute("aria-label", "마지막 생리부터 예정일까지의 임신 진행을 보여주는 막대");
        var rows = [
          ["가장 가능성이 높은 수정일 (내 결과)", fmtDate(r.conception)],
          ["가장 가임력이 높은 기간", fmtDate(r.fertileStart) + " ~ " + fmtDate(r.fertileEnd)],
          ["추정 예정일", fmtDate(r.due)]
        ];
        if (r.pregnantNow) rows.push(["오늘의 임신 주수", r.weeksToday + " 주, " + r.daysToday + " 일"]);
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var methodEl = ctx.inputs.method;
        if (!methodEl) return;
        var groups = { lmp: ["cycle"], due: [], scan: ["scanweeks", "scandays"] };
        var all = ["cycle", "scanweeks", "scandays"];
        var sync = function () {
          var m = methodEl.value || "lmp";
          var show = groups[m] || [];
          all.forEach(function (id) {
            var el = ctx.inputs[id];
            if (!el) return;
            var wrap = el.closest ? el.closest(".field") : null;
            if (wrap) wrap.style.display = (show.indexOf(id) !== -1) ? "" : "none";
          });
          var dateLabel = document.querySelector("label[for='in-date']");
          if (dateLabel) {
            dateLabel.textContent = m === "due" ? "본인의 예정일" : m === "scan" ? "초음파 검사 날짜" : "마지막 생리의 첫날";
          }
        };
        methodEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };
ENGINES["ovulation"] = {
      compute: function (inputs) {
        var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        if (raw === "") return { state: "empty", message: "마지막 생리의 첫날을 선택하고 주기 길이를 입력하면 배란일이 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다." };
        var lmp = parseDate(raw);
        if (!lmp) return { state: "invalid", message: "그 날짜는 실제 달력 날짜가 아닙니다. 달력 칸에서 날짜를 선택하세요." };
        var cyc = numVal(inputs.cycle, { label: "주기 길이", min: 20, max: 45 });
        if (!cyc.ok) return cyc;
        var cycle = cyc.value;
        var ovulation = addDays(lmp, cycle - 14);
        return { state: "ok", lmp: lmp, cycle: cycle, ovulation: ovulation,
                 fertileStart: addDays(ovulation, -5), fertileEnd: addDays(ovulation, 1),
                 nextPeriod: addDays(lmp, cycle), cycleDay: cycle - 14 };
      },
      format: function (r) { return fmtDate(r.ovulation); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtDate(r.ovulation),
          sentenceText: "주기 " + r.cycle + " 일, 시작일 " + fmtDate(r.lmp) + ", 배란은 다음 날짜일 가능성이 가장 높습니다: " +
            fmtDate(r.ovulation) + " (주기의 " + r.cycleDay + " 일째). 가장 가임력이 높은 기간은 " +
            fmtDate(r.fertileStart) + " ~ " + fmtDate(r.fertileEnd) + " 이며, 다음 생리 예정일은 " +
            fmtDate(r.nextPeriod) + " 입니다. 이는 추정치일 뿐 의학적 조언이 아닙니다."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.cycleDay / r.cycle * 100)));
        ctx.legendA.textContent = "배란일: " + fmtDate(r.ovulation);
        ctx.legendB.textContent = "다음 생리: " + fmtDate(r.nextPeriod);
        ctx.bar.setAttribute("aria-label", "배란일 " + r.cycleDay + ", 주기 " + r.cycle + " 일");
        renderTable(ctx.breakBody, [
          ["배란일 (내 결과)", fmtDate(r.ovulation)],
          ["가장 가임력이 높은 기간", fmtDate(r.fertileStart) + " ~ " + fmtDate(r.fertileEnd)],
          ["다음 생리 예정일", fmtDate(r.nextPeriod)],
          ["마지막 생리의 첫날", fmtDate(r.lmp)],
          ["주기 길이", r.cycle + " 일"]
        ]);
      }
    };
ENGINES["pregnancy-week"] = {
      compute: function (inputs) {
        var lmpRaw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        var asofRaw = (inputs.asof === null || inputs.asof === undefined) ? "" : String(inputs.asof).trim();
        if (lmpRaw === "" || asofRaw === "") {
          return { state: "empty", message: "마지막 생리의 첫날과 측정 대상 날짜를 선택하면 임신 주수가 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다." };
        }
        var lmp = parseDate(lmpRaw), asof = parseDate(asofRaw);
        if (!lmp || !asof) return { state: "invalid", message: "날짜 중 하나가 실제 달력 날짜가 아닙니다. 두 날짜 모두 달력 칸에서 선택하세요." };
        if (asof.getTime() < lmp.getTime()) return { state: "invalid", message: "측정 대상 날짜가 마지막 생리의 첫날보다 앞입니다. 그날 또는 그 이후의 측정 대상 날짜를 선택하세요." };
        var diff = daysBetween(lmp, asof);
        var weeks = Math.floor(diff / 7), days = diff % 7;
        var trimester = diff <= 97 ? "첫 번째 삼분기 (1~13주)" : diff <= 195 ? "두 번째 삼분기 (14~27주)" : "세 번째 삼분기 (28~40주)";
        return { state: "ok", lmp: lmp, asof: asof, diff: diff, weeks: weeks, days: days,
                 trimester: trimester, due: addDays(lmp, 280), daysToDue: 280 - diff };
      },
      format: function (r) {
        return r.weeks + " " + pluralWord(r.weeks, "주", "주") + ", " + r.days + " " + pluralWord(r.days, "일", "일");
      },
      render: function (ctx, r) {
        var text = this.format(r);
        var dueText = r.daysToDue > 0 ? " 추정 예정일은 " + fmtDate(r.due) + ", " + r.daysToDue + " " + pluralWord(r.daysToDue, "일", "일") + " 남았습니다."
          : r.daysToDue === 0 ? " 측정 대상 날짜는 추정 예정일 자체입니다."
          : " 추정 예정일은 " + fmtDate(r.due) + ", " + (-r.daysToDue) + " " + pluralWord(-r.daysToDue, "일", "일") + " 전에, 측정 대상 날짜보다 앞이었습니다.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: text,
          sentenceText: "" + fmtDate(r.asof) + " 기준으로 임신 " + r.weeks + " " + pluralWord(r.weeks, "주", "주") +
            " " + r.days + " " + pluralWord(r.days, "일", "일") + " \u2014 " +
            (r.trimester.indexOf("첫 번째 삼분기") === 0 ? "첫 번째" : r.trimester.indexOf("두 번째 삼분기") === 0 ? "두 번째" : "세 번째") +
            " 삼분기입니다." + dueText + " 이는 추정치일 뿐 의학적 조언이 아닙니다."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.diff / 280 * 100)));
        ctx.legendA.textContent = "임신 주수: " + text;
        ctx.legendB.textContent = "전체 임신 기간: 40주";
        ctx.bar.setAttribute("aria-label", "표시: " + text + " (40주 중)");
        renderTable(ctx.breakBody, [
          ["임신 주수 (내 결과)", text],
          ["삼분기", r.trimester],
          ["총 임신 일수", fmtNum(r.diff, 0)],
          ["추정 예정일", fmtDate(r.due)],
          ["예정일까지의 일수", r.daysToDue >= 0 ? fmtNum(r.daysToDue, 0) : "지난 일수: " + fmtNum(-r.daysToDue, 0)]
        ]);
      }
    };
    /* CDC BMI-for-age LMS parameters (2000 CDC Growth Charts, public data file bmiagerev.csv).
   One row per month of age: ages 24, 24.5, 25.5 ... 239.5, 240, 240.5 months.
   Each row is [L, M, S]. Row index for a child of N completed months is found
   through CDC_BMI_AGES (the row for N + 0.5 months, the CDC mid-month convention). */
var CDC_BMI_BOYS = [
[-2.01118,16.57503,0.080592],[-1.98237,16.54777,0.080127],[-1.92410,16.49443,0.079234],[-1.86550,16.44260,0.078389],
[-1.80726,16.39224,0.077594],[-1.75012,16.34334,0.076846],[-1.69482,16.29584,0.076148],[-1.64211,16.24972,0.075499],
[-1.59274,16.20495,0.074899],[-1.54744,16.16150,0.074348],[-1.50690,16.11933,0.073846],[-1.47177,16.07843,0.073393],
[-1.44263,16.03876,0.072990],[-1.41999,16.00030,0.072634],[-1.40428,15.96304,0.072328],[-1.39586,15.92695,0.072069],
[-1.39494,15.89203,0.071857],[-1.40167,15.85824,0.071691],[-1.41610,15.82559,0.071571],[-1.43816,15.79406,0.071495],
[-1.46767,15.76364,0.071462],[-1.50438,15.73434,0.071471],[-1.54794,15.70614,0.071519],[-1.59790,15.67904,0.071606],
[-1.65373,15.65305,0.071730],[-1.71487,15.62817,0.071889],[-1.78067,15.60441,0.072082],[-1.85047,15.58176,0.072306],
[-1.92355,15.56025,0.072561],[-1.99922,15.53987,0.072844],[-2.07671,15.52065,0.073154],[-2.15535,15.50258,0.073491],
[-2.23444,15.48569,0.073852],[-2.31332,15.46998,0.074236],[-2.39138,15.45546,0.074643],[-2.46803,15.44214,0.075072],
[-2.54278,15.43003,0.075522],[-2.61517,15.41914,0.075992],[-2.68479,15.40947,0.076482],[-2.75132,15.40103,0.076991],
[-2.81446,15.39382,0.077519],[-2.87402,15.38783,0.078065],[-2.92984,15.38307,0.078630],[-2.98180,15.37953,0.079211],
[-3.02983,15.37721,0.079810],[-3.07392,15.37609,0.080426],[-3.11409,15.37618,0.081058],[-3.15039,15.37745,0.081706],
[-3.18289,15.37991,0.082370],[-3.21171,15.38353,0.083048],[-3.23695,15.38831,0.083741],[-3.25876,15.39423,0.084448],
[-3.27728,15.40127,0.085168],[-3.29268,15.40943,0.085900],[-3.30512,15.41869,0.086645],[-3.31477,15.42902,0.087400],
[-3.32179,15.44042,0.088167],[-3.32635,15.45288,0.088943],[-3.32860,15.46636,0.089728],[-3.32873,15.48087,0.090522],
[-3.32687,15.49637,0.091323],[-3.32319,15.51287,0.092131],[-3.31783,15.53034,0.092946],[-3.31092,15.54876,0.093765],
[-3.30261,15.56812,0.094589],[-3.29302,15.58841,0.095417],[-3.28226,15.60961,0.096248],[-3.27045,15.63171,0.097082],
[-3.25770,15.65469,0.097917],[-3.24411,15.67853,0.098753],[-3.22976,15.70323,0.099589],[-3.21475,15.72877,0.100424],
[-3.19916,15.75513,0.101259],[-3.18306,15.78231,0.102091],[-3.16652,15.81029,0.102921],[-3.14961,15.83905,0.103748],
[-3.13239,15.86858,0.104571],[-3.11491,15.89888,0.105390],[-3.09723,15.92992,0.106204],[-3.07938,15.96169,0.107013],
[-3.06142,15.99419,0.107815],[-3.04339,16.02741,0.108611],[-3.02531,16.06132,0.109400],[-3.00723,16.09591,0.110182],
[-2.98916,16.13119,0.110955],[-2.97115,16.16712,0.111721],[-2.95321,16.20371,0.112477],[-2.93536,16.24094,0.113224],
[-2.91764,16.27880,0.113962],[-2.90004,16.31728,0.114689],[-2.88259,16.35637,0.115407],[-2.86531,16.39606,0.116113],
[-2.84820,16.43633,0.116809],[-2.83129,16.47718,0.117493],[-2.81456,16.51860,0.118166],[-2.79804,16.56057,0.118827],
[-2.78174,16.60309,0.119476],[-2.76565,16.64614,0.120112],[-2.74978,16.68972,0.120737],[-2.73414,16.73381,0.121348],
[-2.71873,16.77840,0.121947],[-2.70356,16.82350,0.122533],[-2.68861,16.86907,0.123105],[-2.67390,16.91512,0.123664],
[-2.65943,16.96164,0.124210],[-2.64519,17.00862,0.124742],[-2.63119,17.05604,0.125261],[-2.61741,17.10390,0.125766],
[-2.60387,17.15218,0.126257],[-2.59056,17.20089,0.126735],[-2.57747,17.25000,0.127198],[-2.56461,17.29951,0.127648],
[-2.55197,17.34942,0.128084],[-2.53954,17.39970,0.128506],[-2.52733,17.45036,0.128914],[-2.51532,17.50138,0.129309],
[-2.50352,17.55276,0.129690],[-2.49192,17.60448,0.130057],[-2.48051,17.65653,0.130410],[-2.46930,17.70892,0.130750],
[-2.45827,17.76162,0.131076],[-2.44743,17.81463,0.131389],[-2.43676,17.86795,0.131689],[-2.42626,17.92155,0.131975],
[-2.41592,17.97544,0.132248],[-2.40575,18.02961,0.132508],[-2.39573,18.08404,0.132756],[-2.38586,18.13873,0.132991],
[-2.37613,18.19367,0.133213],[-2.36654,18.24884,0.133423],[-2.35709,18.30426,0.133620],[-2.34776,18.35989,0.133806],
[-2.33855,18.41574,0.133979],[-2.32946,18.47180,0.134141],[-2.32047,18.52805,0.134292],[-2.31160,18.58450,0.134431],
[-2.30282,18.64113,0.134559],[-2.29413,18.69793,0.134677],[-2.28553,18.75489,0.134783],[-2.27702,18.81202,0.134880],
[-2.26858,18.86929,0.134966],[-2.26021,18.92670,0.135042],[-2.25191,18.98424,0.135108],[-2.24367,19.04191,0.135165],
[-2.23549,19.09970,0.135212],[-2.22736,19.15759,0.135251],[-2.21928,19.21558,0.135281],[-2.21124,19.27366,0.135302],
[-2.20324,19.33182,0.135316],[-2.19527,19.39006,0.135321],[-2.18734,19.44837,0.135318],[-2.17943,19.50673,0.135309],
[-2.17154,19.56514,0.135292],[-2.16367,19.62360,0.135268],[-2.15582,19.68208,0.135238],[-2.14799,19.74060,0.135201],
[-2.14016,19.79912,0.135158],[-2.13234,19.85766,0.135110],[-2.12454,19.91620,0.135057],[-2.11674,19.97473,0.134998],
[-2.10894,20.03324,0.134934],[-2.10115,20.09172,0.134866],[-2.09336,20.15017,0.134794],[-2.08557,20.20858,0.134718],
[-2.07779,20.26694,0.134638],[-2.07002,20.32524,0.134556],[-2.06225,20.38346,0.134470],[-2.05450,20.44162,0.134382],
[-2.04675,20.49968,0.134291],[-2.03902,20.55765,0.134198],[-2.03130,20.61551,0.134104],[-2.02361,20.67326,0.134009],
[-2.01594,20.73089,0.133912],[-2.00831,20.78839,0.133815],[-2.00071,20.84574,0.133718],[-1.99315,20.90294,0.133620],
[-1.98564,20.95999,0.133523],[-1.97819,21.01686,0.133427],[-1.97081,21.07356,0.133332],[-1.96350,21.13007,0.133238],
[-1.95627,21.18638,0.133146],[-1.94913,21.24248,0.133057],[-1.94210,21.29836,0.132970],[-1.93518,21.35402,0.132885],
[-1.92838,21.40944,0.132804],[-1.92171,21.46461,0.132727],[-1.91519,21.51952,0.132654],[-1.90883,21.57417,0.132585],
[-1.90264,21.62854,0.132521],[-1.89663,21.68262,0.132462],[-1.89082,21.73640,0.132409],[-1.88521,21.78988,0.132361],
[-1.87982,21.84304,0.132320],[-1.87467,21.89587,0.132286],[-1.86976,21.94836,0.132260],[-1.86511,22.00051,0.132240],
[-1.86073,22.05229,0.132229],[-1.85663,22.10371,0.132227],[-1.85283,22.15476,0.132233],[-1.84932,22.20541,0.132249],
[-1.84613,22.25567,0.132275],[-1.84326,22.30553,0.132311],[-1.84072,22.35497,0.132357],[-1.83852,22.40399,0.132415],
[-1.83666,22.45257,0.132485],[-1.83514,22.50072,0.132566],[-1.83397,22.54841,0.132661],[-1.83316,22.59565,0.132768],
[-1.83270,22.64243,0.132889],[-1.83258,22.68873,0.133024],[-1.83282,22.73456,0.133174],[-1.83340,22.77990,0.133339],
[-1.83432,22.82474,0.133519],[-1.83556,22.86909,0.133716],[-1.83712,22.91293,0.133930],[-1.83899,22.95626,0.134160],
[-1.84115,22.99908,0.134408],[-1.84233,23.02029,0.134539],[-1.84358,23.04138,0.134675],
];
var CDC_BMI_GIRLS = [
[-0.98661,16.42340,0.085452],[-1.02450,16.38804,0.085026],[-1.10270,16.31897,0.084214],[-1.18397,16.25208,0.083455],
[-1.26807,16.18735,0.082748],[-1.35475,16.12475,0.082093],[-1.44369,16.06429,0.081488],[-1.53454,16.00593,0.080932],
[-1.62693,15.94967,0.080426],[-1.72043,15.89548,0.079968],[-1.81464,15.84336,0.079558],[-1.90908,15.79329,0.079194],
[-2.00330,15.74526,0.078877],[-2.09683,15.69924,0.078605],[-2.18921,15.65523,0.078379],[-2.27999,15.61321,0.078197],
[-2.36873,15.57317,0.078059],[-2.45502,15.53508,0.077964],[-2.53847,15.49893,0.077913],[-2.61873,15.46470,0.077904],
[-2.69549,15.43238,0.077937],[-2.76846,15.40193,0.078011],[-2.83743,15.37335,0.078127],[-2.90218,15.34661,0.078283],
[-2.96258,15.32168,0.078478],[-3.01852,15.29855,0.078713],[-3.06994,15.27719,0.078987],[-3.11680,15.25757,0.079298],
[-3.15911,15.23967,0.079646],[-3.19691,15.22347,0.080030],[-3.23028,15.20894,0.080450],[-3.25930,15.19606,0.080904],
[-3.28410,15.18480,0.081392],[-3.30481,15.17513,0.081913],[-3.32160,15.16703,0.082465],[-3.33462,15.16047,0.083047],
[-3.34405,15.15543,0.083659],[-3.35008,15.15188,0.084300],[-3.35289,15.14980,0.084968],[-3.35269,15.14917,0.085663],
[-3.34966,15.14995,0.086382],[-3.34400,15.15213,0.087126],[-3.33589,15.15567,0.087892],[-3.32552,15.16056,0.088680],
[-3.31308,15.16678,0.089489],[-3.29873,15.17429,0.090317],[-3.28265,15.18309,0.091164],[-3.26500,15.19313,0.092028],
[-3.24594,15.20441,0.092908],[-3.22561,15.21690,0.093803],[-3.20415,15.23058,0.094712],[-3.18169,15.24543,0.095634],
[-3.15836,15.26142,0.096567],[-3.13428,15.27854,0.097511],[-3.10956,15.29676,0.098465],[-3.08429,15.31607,0.099427],
[-3.05858,15.33644,0.100397],[-3.03251,15.35785,0.101373],[-3.00616,15.38029,0.102355],[-2.97961,15.40374,0.103342],
[-2.95293,15.42817,0.104332],[-2.92619,15.45357,0.105325],[-2.89944,15.47991,0.106320],[-2.87273,15.50718,0.107316],
[-2.84612,15.53537,0.108313],[-2.81966,15.56444,0.109308],[-2.79337,15.59439,0.110303],[-2.76731,15.62520,0.111295],
[-2.74150,15.65684,0.112284],[-2.71597,15.68930,0.113269],[-2.69075,15.72257,0.114250],[-2.66587,15.75662,0.115225],
[-2.64134,15.79143,0.116195],[-2.61719,15.82700,0.117159],[-2.59343,15.86329,0.118115],[-2.57008,15.90030,0.119064],
[-2.54714,15.93802,0.120004],[-2.52464,15.97641,0.120936],[-2.50257,16.01546,0.121858],[-2.48095,16.05517,0.122771],
[-2.45979,16.09551,0.123673],[-2.43908,16.13646,0.124564],[-2.41884,16.17801,0.125445],[-2.39906,16.22014,0.126313],
[-2.37976,16.26284,0.127170],[-2.36092,16.30609,0.128014],[-2.34256,16.34988,0.128845],[-2.32466,16.39418,0.129663],
[-2.30724,16.43899,0.130467],[-2.29029,16.48428,0.131258],[-2.27380,16.53005,0.132034],[-2.25778,16.57627,0.132797],
[-2.24223,16.62293,0.133545],[-2.22713,16.67002,0.134277],[-2.21250,16.71751,0.134995],[-2.19831,16.76540,0.135698],
[-2.18458,16.81368,0.136385],[-2.17130,16.86231,0.137057],[-2.15845,16.91130,0.137713],[-2.14605,16.96062,0.138353],
[-2.13408,17.01026,0.138978],[-2.12255,17.06021,0.139586],[-2.11144,17.11045,0.140178],[-2.10075,17.16097,0.140754],
[-2.09048,17.21174,0.141314],[-2.08062,17.26277,0.141857],[-2.07117,17.31403,0.142384],[-2.06213,17.36551,0.142895],
[-2.05348,17.41719,0.143390],[-2.04524,17.46907,0.143868],[-2.03738,17.52112,0.144330],[-2.02991,17.57333,0.144776],
[-2.02282,17.62570,0.145206],[-2.01611,17.67820,0.145620],[-2.00977,17.73082,0.146017],[-2.00380,17.78356,0.146399],
[-1.99820,17.83638,0.146765],[-1.99296,17.88929,0.147115],[-1.98807,17.94227,0.147450],[-1.98354,17.99531,0.147769],
[-1.97936,18.04838,0.148073],[-1.97552,18.10149,0.148361],[-1.97202,18.15461,0.148635],[-1.96886,18.20774,0.148894],
[-1.96604,18.26085,0.149138],[-1.96354,18.31395,0.149367],[-1.96137,18.36701,0.149582],[-1.95952,18.42002,0.149783],
[-1.95799,18.47298,0.149971],[-1.95677,18.52586,0.150144],[-1.95587,18.57866,0.150304],[-1.95527,18.63136,0.150451],
[-1.95497,18.68396,0.150584],[-1.95498,18.73643,0.150705],[-1.95528,18.78878,0.150813],[-1.95587,18.84098,0.150910],
[-1.95676,18.89302,0.150994],[-1.95792,18.94490,0.151066],[-1.95937,18.99660,0.151127],[-1.96110,19.04811,0.151176],
[-1.96310,19.09942,0.151215],[-1.96537,19.15052,0.151243],[-1.96791,19.20139,0.151261],[-1.97071,19.25204,0.151269],
[-1.97376,19.30243,0.151267],[-1.97707,19.35257,0.151256],[-1.98063,19.40245,0.151235],[-1.98444,19.45204,0.151206],
[-1.98848,19.50136,0.151169],[-1.99276,19.55037,0.151123],[-1.99728,19.59907,0.151070],[-2.00201,19.64746,0.151010],
[-2.00697,19.69552,0.150942],[-2.01215,19.74325,0.150868],[-2.01753,19.79062,0.150787],[-2.02312,19.83764,0.150701],
[-2.02891,19.88429,0.150609],[-2.03489,19.93057,0.150512],[-2.04106,19.97646,0.150410],[-2.04741,20.02195,0.150303],
[-2.05393,20.06704,0.150193],[-2.06062,20.11172,0.150079],[-2.06746,20.15598,0.149962],[-2.07446,20.19981,0.149843],
[-2.08160,20.24320,0.149720],[-2.08888,20.28614,0.149596],[-2.09628,20.32862,0.149471],[-2.10380,20.37064,0.149344],
[-2.11143,20.41219,0.149217],[-2.11916,20.45326,0.149090],[-2.12698,20.49383,0.148963],[-2.13487,20.53392,0.148837],
[-2.14284,20.57349,0.148712],[-2.15087,20.61256,0.148589],[-2.15894,20.65111,0.148468],[-2.16704,20.68912,0.148349],
[-2.17518,20.72661,0.148234],[-2.18332,20.76355,0.148123],[-2.19146,20.79994,0.148015],[-2.19958,20.83578,0.147913],
[-2.20768,20.87105,0.147815],[-2.21574,20.90576,0.147723],[-2.22374,20.93988,0.147638],[-2.23167,20.97343,0.147559],
[-2.23951,21.00638,0.147488],[-2.24726,21.03874,0.147424],[-2.25489,21.07049,0.147369],[-2.26238,21.10163,0.147323],
[-2.26973,21.13216,0.147287],[-2.27692,21.16206,0.147260],[-2.28393,21.19134,0.147245],[-2.29073,21.21997,0.147241],
[-2.29732,21.24797,0.147248],[-2.30369,21.27532,0.147269],[-2.30980,21.30202,0.147302],[-2.31565,21.32805,0.147350],
[-2.32122,21.35343,0.147411],[-2.32648,21.37812,0.147488],[-2.33143,21.40215,0.147580],[-2.33604,21.42548,0.147689],
[-2.34030,21.44813,0.147815],[-2.34418,21.47008,0.147959],[-2.34768,21.49134,0.148121],[-2.35077,21.51188,0.148302],
[-2.35344,21.53171,0.148502],[-2.35568,21.55082,0.148724],[-2.35746,21.56921,0.148966],[-2.35876,21.58686,0.149230],
[-2.35959,21.60378,0.149517],[-2.35991,21.61996,0.149827],[-2.35971,21.63539,0.150161],[-2.35898,21.65006,0.150521],
[-2.35771,21.66397,0.150905],[-2.35589,21.67712,0.151317],[-2.35350,21.68949,0.151755],[-2.35053,21.70108,0.152221],
[-2.34696,21.71189,0.152716],[-2.34496,21.71700,0.152975],[-2.34280,21.72191,0.153241],
];
var CDC_BMI_AGES = [24, 24.5];
for (var _ci = 25; _ci <= 239; _ci++) CDC_BMI_AGES.push(_ci + 0.5);
CDC_BMI_AGES.push(240, 240.5);
ENGINES["baby-age"] = {
      compute: function (v) {
        var dobRaw = v.dob == null ? "" : String(v.dob).trim();
        var asofRaw = v.asof == null ? "" : String(v.asof).trim();
        if (dobRaw === "" || asofRaw === "") {
          var missing = [];
          if (dobRaw === "") missing.push("출생일");
          if (asofRaw === "") missing.push("“이 날짜 기준 나이”의 날짜");
          return { state: "empty", message: "" + missing.join("와 ") + "를 입력하면 아기의 정확한 나이가 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다." };
        }
        var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
        if (!dob || !asof) return { state: "invalid", message: "그 날짜 중 하나를 읽을 수 없었습니다. 두 날짜를 다시 선택해 주세요." };
        if (dob.getFullYear() < 1900) return { state: "invalid", message: "1900년 이전의 출생일은 아기에게 맞을 수 없습니다. 연도를 확인해 주세요." };
        if (asof < dob) return { state: "invalid", message: "“이 날짜 기준 나이”의 날짜가 출생일보다 앞입니다. 출생일 당일 또는 그 이후의 날짜를 선택해 주세요." };
        var y = asof.getFullYear() - dob.getFullYear();
        var mo = asof.getMonth() - dob.getMonth();
        var d = asof.getDate() - dob.getDate();
        if (d < 0) { mo -= 1; var pm = new Date(asof.getFullYear(), asof.getMonth(), 0); d += pm.getDate(); }
        if (mo < 0) { y -= 1; mo += 12; }
        var totalDays = daysBetween(dob, asof);
        var totalMonths = y * 12 + mo;
        var weeks = Math.floor(totalDays / 7), wdays = totalDays % 7;
        function addMonths(dt, n) {
          var t = new Date(dt.getFullYear(), dt.getMonth() + n, 1);
          var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
          t.setDate(Math.min(dt.getDate(), last));
          return t;
        }
        function msLabel(n) {
          if (n % 12 === 0) return (n / 12) + pluralWord(n / 12, "년", "년");
          if (n > 12) return Math.floor(n / 12) + pluralWord(Math.floor(n / 12), "년", "년") + " " + (n % 12) + pluralWord(n % 12, "개월", "개월");
          return n + pluralWord(n, "개월", "개월");
        }
        var msList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 21, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204, 216, 228, 240];
        function fmtParts(yy, mm, dd) {
          var parts = [];
          if (yy) parts.push(yy + pluralWord(yy, "년", "년"));
          if (mm) parts.push(mm + pluralWord(mm, "개월", "개월"));
          if (dd || !parts.length) parts.push(dd + pluralWord(dd, "일", "일"));
          return parts.join(", ");
        }
        var nextMs = null, prevDate = dob;
        for (var i = 0; i < msList.length; i++) {
          var md = addMonths(dob, msList[i]);
          if (md > asof) { nextMs = { n: msList[i], date: md, label: msLabel(msList[i]) }; break; }
          if (md.getTime() === asof.getTime()) { nextMs = { n: msList[i], date: md, label: msLabel(msList[i]), today: true }; break; }
          prevDate = md;
        }
        var pct = 100;
        if (nextMs && !nextMs.today) {
          var span = daysBetween(prevDate, nextMs.date);
          pct = span > 0 ? daysBetween(prevDate, asof) / span * 100 : 100;
        }
        return { state: "ok", value: fmtParts(y, mo, d), years: y, months: mo, days: d, totalDays: totalDays,
                 totalMonths: totalMonths, weeks: weeks, wdays: wdays, dob: dob, asof: asof, nextMs: nextMs, pct: pct };
      },
      format: function (r) { return r.value; },
      render: function (ctx, r) {
        var msText = r.nextMs
          ? (r.nextMs.today
              ? " 오늘은 정확히 " + r.nextMs.label + " 마일스톤인 날입니다."
              : " 다음 마일스톤은 " + r.nextMs.label + ", 날짜는 " + fmtDateLong(r.nextMs.date) + "입니다.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.value,
          sentenceText: "아기는 생후 " + r.value + "입니다 — 총 " + fmtNum(r.totalDays, 0) + "일입니다." + msText
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "나이: " + r.value;
        ctx.legendB.textContent = r.nextMs ? "다음 마일스톤: " + r.nextMs.label + " (" + fmtDate(r.nextMs.date) + ")" : "다음 마일스톤: —";
        ctx.bar.setAttribute("aria-label", "이전 마일스톤에서 다음 마일스톤까지의 진행 상황을 보여주는 막대");
        renderTable(ctx.breakBody, [
          ["나이(결과)", r.value],
          ["총 일수", fmtNum(r.totalDays, 0)],
          ["주 단위 나이", fmtNum(r.weeks, 0) + pluralWord(r.weeks, "주", "주") + (r.wdays ? "와 " + r.wdays + pluralWord(r.wdays, "일", "일") : "")],
          ["완료된 개월 수", fmtNum(r.totalMonths, 0) + (r.days ? "개월과 " + r.days + pluralWord(r.days, "일의 추가분", "일의 추가분") : "")],
          ["출생일", fmtDateLong(r.dob)],
          ["나이 측정일", fmtDateLong(r.asof)],
          ["다음 마일스톤", r.nextMs ? r.nextMs.label + " \u2014 " + fmtDateLong(r.nextMs.date) + (r.nextMs.today ? " (오늘)" : "") : "\u2014"]
        ]);
      }
    };

    ENGINES["child-bmi"] = {
      compute: function (v) {
        var sex = (v.sex || "boy") === "girl" ? "girl" : "boy";
        var units = v.units || "metric";
        var g = readNums(v, [
          { id: "ageyears", label: "나이(년)", min: 0, max: 20 },
          { id: "agemonths", label: "나이(추가 개월)", min: 0, max: 11 },
          { id: "height", label: "신장", min: 0, allowZero: false },
          { id: "weight", label: "체중", min: 0, allowZero: false }
        ], "아이의 나이, 신장, 체중을 입력하면 BMI 백분위수가 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var ay = g.values.ageyears, am = g.values.agemonths, h = g.values.height, w = g.values.weight;
        if (ay !== Math.floor(ay) || am !== Math.floor(am)) return { state: "invalid", message: "나이는 10년 6개월처럼 정수 년과 정수 추가 개월이어야 합니다. 나이를 조정해 주세요." };
        var totalMonths = ay * 12 + am;
        if (totalMonths < 24 || totalMonths > 240) return { state: "invalid", message: "CDC BMI-for-age 차트는 2세부터 20세까지를 다룹니다. 그 범위 밖의 아이는 성인 BMI 계산기나 임상의의 차트를 사용하세요." };
        if (units === "metric") {
          if (h < 50 || h > 250) return { state: "invalid", message: "센티미터 단위 신장은 50에서 250 사이여야 합니다. 그 범위의 신장을 입력해 주세요." };
          if (w < 5 || w > 400) return { state: "invalid", message: "킬로그램 단위 체중은 5에서 400 사이여야 합니다. 그 범위의 체중을 입력해 주세요." };
        } else {
          if (h < 20 || h > 100) return { state: "invalid", message: "인치 단위 신장은 20에서 100 사이여야 합니다. 그 범위의 신장을 입력해 주세요." };
          if (w < 11 || w > 880) return { state: "invalid", message: "파운드 단위 체중은 11에서 880 사이여야 합니다. 그 범위의 체중을 입력해 주세요." };
        }
        var bmi = units === "metric" ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
        var idx = CDC_BMI_AGES.indexOf(totalMonths + 0.5);
        if (idx < 0) return { state: "invalid", message: "그 나이는 CDC 표의 범위 밖입니다. 나이를 확인해 주세요." };
        var row = (sex === "boy" ? CDC_BMI_BOYS : CDC_BMI_GIRLS)[idx];
        var L = row[0], M = row[1], S = row[2];
        var z = (Math.pow(bmi / M, L) - 1) / (L * S);
        function normCdf(x) {
          var t = 1 / (1 + 0.2316419 * Math.abs(x));
          var d = 0.3989422804014327 * Math.exp(-x * x / 2);
          var p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
          return x > 0 ? 1 - p : p;
        }
        var pct = normCdf(z) * 100;
        var cat = pct < 5 ? "저체중" : pct < 85 ? "건강 체중" : pct < 95 ? "과체중" : "비만";
        function bmiAt(zz) { return M * Math.pow(1 + L * S * zz, 1 / L); }
        return { state: "ok", value: pct, bmi: bmi, z: z, pct: pct, cat: cat, sex: sex, units: units,
                 ageyears: ay, agemonths: am, totalMonths: totalMonths, height: h, weight: w,
                 lowBmi: bmiAt(-1.644854), highBmi: bmiAt(1.036433) };
      },
      format: function (r) {
        var whole = Math.max(1, Math.min(99, roundHalfUp(r.pct, 0)));
        var sfx = "";
        var mod10 = whole % 10, mod100 = whole % 100;
        if (mod10 === 1 && mod100 !== 11) sfx = "";
        else if (mod10 === 2 && mod100 !== 12) sfx = "";
        else if (mod10 === 3 && mod100 !== 13) sfx = "";
        return whole + sfx + " 백분위수(" + r.cat + ")";
      },
      render: function (ctx, r) {
        var ageText = r.ageyears + pluralWord(r.ageyears, "세", "세") + (r.agemonths ? " " + r.agemonths + pluralWord(r.agemonths, "개월", "개월") : "");
        var rangeText = r.cat === "건강 체중" ? "건강 체중 범위(5 백분위수부터 85 백분위수 미만)"
          : r.cat === "저체중" ? "저체중 범위(5 백분위수 미만)"
          : r.cat === "과체중" ? "과체중 범위(85 백분위수부터 95 백분위수 미만)"
          : "비만 범위(95 백분위수 이상)";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: this.format(r),
          sentenceText: "BMI가 " + fmtNum(r.bmi, 2) + "인 이 " + (r.sex === "boy" ? "남자아이" : "여자아이") + "는 나이 " + ageText + "에 " + fmtNum(r.pct, 1) + " 백분위수에 위치합니다 — " + rangeText + " (CDC 성장 차트 기준). 이는 선별 가이드이며 진단이 아닙니다. 아이들은 매우 다른 속도로 성장합니다."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "백분위수: " + fmtNum(r.pct, 1);
        ctx.legendB.textContent = "건강 범위: 5~85 백분위수";
        ctx.bar.setAttribute("aria-label", "BMI 백분위수" + fmtNum(r.pct, 1) + "(0부터 100까지의 척도)를 보여주는 막대");
        renderTable(ctx.breakBody, [
          ["BMI(체질량 지수)", fmtNum(r.bmi, 2)],
          ["백분위수(결과)", fmtNum(r.pct, 1)],
          ["범주", r.cat],
          ["Z-score (CDC LMS)", fmtNum(r.z, 2)],
          ["이 나이의 건강 BMI 범위(5~85 백분위수)", fmtNum(r.lowBmi, 1) + " ~ " + fmtNum(r.highBmi, 1)],
          ["나이", ageText],
          ["신장", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
          ["체중", fmtNum(r.weight, 1) + (r.units === "metric" ? " kg" : " lb")]
        ]);
      }
    };

    ENGINES["body-type"] = {
      compute: function (v) {
        var sex = (v.sex || "female") === "male" ? "male" : "female";
        var units = v.units || "in";
        var bustRaw = v.bust == null ? "" : String(v.bust).trim();
        var waistRaw = v.waist == null ? "" : String(v.waist).trim();
        var hipRaw = v.hip == null ? "" : String(v.hip).trim();
        if (bustRaw === "" || waistRaw === "" || (sex === "female" && hipRaw === "")) {
          return { state: "empty", message: "" + (sex === "male" ? "가슴과 허리" : "가슴, 허리, 엉덩이") + " 측정값을 위에 입력하면 체형이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다." };
        }
        var specs = [
          { id: "bust", label: sex === "male" ? "가슴" : "가슴", min: 0, allowZero: false },
          { id: "waist", label: "허리", min: 0, allowZero: false }
        ];
        if (sex === "female") specs.push({ id: "hip", label: "엉덩이", min: 0, allowZero: false });
        var g = readNums(v, specs, "위에 측정값을 입력하면 체형이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var conv = units === "cm" ? 1 / 2.54 : 1;
        var bust = g.values.bust * conv, waist = g.values.waist * conv, hip = sex === "female" ? g.values.hip * conv : 0;
        if (bust < 10 || bust > 100 || waist < 10 || waist > 100 || (sex === "female" && (hip < 10 || hip > 100))) {
          return { state: "invalid", message: "그 측정값은 범위를 벗어난 것 같습니다 — 변환 후 각각 10에서 100인치 사이여야 합니다. 측정값과 선택한 단위를 확인해 주세요." };
        }
        var cat, detail;
        if (sex === "female") {
          var bw = bust - waist, hw = hip - waist, hb = hip - bust, bh = bust - hip;
          if (bw >= 9 && hw >= 10 && hb < 3.6 && bh <= 1) { cat = "모래시계형"; detail = "가슴과 엉덩이의 크기가 비슷하고 둘 다 허리보다 확실히 넓습니다(최소 9인치/25cm 더 좁음) — 고전적인 모래시계 패턴입니다."; }
          else if (hb >= 3.6) { cat = "배형"; detail = "엉덩이가 가슴보다 최소 3.6인치(약 9cm) 더 넓어, 가장 넓은 지점이 엉덩이에 있습니다 — 배(삼각형) 패턴입니다."; }
          else if (bh >= 3.6) { cat = "역삼각형"; detail = "가슴이 엉덩이보다 최소 3.6인치(약 9cm) 더 넓어, 가장 넓은 지점이 어깨와 가슴에 있습니다 — 역삼각형 패턴입니다."; }
          else if (bw < 9 && hw < 10 && waist >= 0.9 * bust) { cat = "사과형"; detail = "가슴과 엉덩이 사이에 강한 차이가 없이 허리가 가슴 측정값에 가깝습니다(약 10% 이내) — 사과(타원) 패턴입니다."; }
          else { cat = "직사각형"; detail = "가슴, 허리, 엉덩이가 상당히 가깝고 허리에서 강한 잘록함이 없습니다 — 직사각형(스트레이트) 패턴입니다."; }
          return { state: "ok", value: cat, cat: cat, detail: detail, sex: sex, units: units, bust: bust, waist: waist, hip: hip,
                   bw: bw, hw: hw, barPct: Math.max(0, Math.min(100, waist / Math.max(bust, hip) * 100)) };
        }
        var drop = bust - waist;
        if (drop >= 6) { cat = "역삼각형"; detail = "가슴이 허리보다 6인치(약 15cm) 이상 더 넓습니다 — 운동형 역삼각형(V자) 패턴입니다."; }
        else if (drop >= 2) { cat = "사다리꼴형"; detail = "가슴이 허리보다 조금 더 넓습니다(2~6인치) — 평균적인 남성 체형에 가까운 사다리꼴 패턴입니다."; }
        else if (drop > -2) { cat = "직사각형"; detail = "가슴과 허리가 서로 약 2인치 이내에 있습니다 — 직사각형(스트레이트) 패턴입니다."; }
        else if (drop > -6) { cat = "삼각형"; detail = "허리가 가슴보다 2~6인치 더 넓습니다 — 삼각형(배) 패턴입니다."; }
        else { cat = "타원형"; detail = "허리가 가슴보다 6인치(약 15cm) 이상 더 넓습니다 — 타원(사과) 패턴입니다."; }
        return { state: "ok", value: cat, cat: cat, detail: detail, sex: sex, units: units, bust: bust, waist: waist, hip: 0,
                 drop: drop, barPct: Math.max(0, Math.min(100, waist / bust * 100)) };
      },
      format: function (r) { return r.cat; },
      render: function (ctx, r) {
        var unitName = r.units === "cm" ? " cm" : " in";
        var typed = function (inches) { return fmtNum(r.units === "cm" ? inches * 2.54 : inches, 1) + unitName; };
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.cat,
          sentenceText: "측정값은 " + r.cat.toLowerCase() + " 패턴을 따릅니다. " + r.detail + " 체형 라벨은 대략적인 의류 핏 가이드이며, 건강 지표가 아닙니다."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "체형: " + r.cat;
        ctx.legendB.textContent = r.sex === "male" ? "가슴에서 허리를 뺀 값: " + fmtNum(r.drop, 1) + " in" : "허리 잘록함: " + fmtNum(Math.min(r.bw, r.hw), 1) + " in";
        ctx.bar.setAttribute("aria-label", "허리와 가장 넓은 측정값을 비교하는 막대");
        var rows = [
          [r.sex === "male" ? "가슴" : "가슴", typed(r.bust)],
          ["허리", typed(r.waist)]
        ];
        if (r.sex === "female") {
          rows.push(["엉덩이", typed(r.hip)]);
          rows.push(["가슴에서 허리를 뺀 값", fmtNum(r.bw, 1) + " in"]);
          rows.push(["엉덩이에서 허리를 뺀 값", fmtNum(r.hw, 1) + " in"]);
        } else {
          rows.push(["가슴에서 허리를 뺀 값(“드롭”)", fmtNum(r.drop, 1) + " in"]);
        }
        rows.push(["체형(결과)", r.cat]);
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var sexEl = ctx.inputs.sex;
        if (!sexEl) return;
        var hipEl = ctx.inputs.hip;
        var bustLabel = document.querySelector('label[for="in-bust"]');
        var sync = function () {
          var male = sexEl.value === "male";
          if (hipEl && hipEl.closest) { var wrap = hipEl.closest(".field"); if (wrap) wrap.style.display = male ? "none" : ""; }
          if (bustLabel) bustLabel.textContent = male ? "가슴" : "가슴";
        };
        sexEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };

