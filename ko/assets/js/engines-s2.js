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
format: function (r) { return r.months + " 개월, " + money(r.interest) + " 이자"; },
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
return "눈덩이: " + r.snow.months + " 개월, " + money(r.snow.interest) + " 이자. 눈사태: " + r.aval.months + " 개월, " + money(r.aval.interest) + " 이자.";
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
format: function (r) { return "휘발유: " + money(r.petrol) + " 1년, 전기: " + money(r.ev) + " 일년"; },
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
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "건강한 범위 " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " 파운드). 디바인 이상: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "건강한 범위: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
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
if (r.ia < r.ib) return "대출 A 비용 " + money(r.ib - r.ia) + " 총 이자가 적다";
if (r.ib < r.ia) return "대출 A 비용 " + money(r.ia - r.ib) + " 총 이자가 더 많음";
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
format: function (r) { return "단백질 " + r.protein + " g, 탄수화물 " + r.carbs + " 지, 지방 " + r.fat + " g"; },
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
format: function (r) { return fmtPace(r.perKm) + " 분/km, " + fmtPace(r.perMile) + " 분/마일"; },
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
if (r.saving > 0) return "저장 " + money(r.saving) + " 한 달";
if (r.saving < 0) return "비용 " + money(-r.saving) + " 한 달 더";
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
if (r.buying < r.renting) return "구입하는 것이 더 저렴합니다. " + money(r.renting - r.buying);
if (r.renting < r.buying) return "렌트가 더 저렴해요 " + money(r.buying - r.renting);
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
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " 이다 " + fmtNum(r.converted, 4) + " " + r.to + ". 반전은 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "변환됨: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "원본: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "변환된 값을 표시하는 막대 " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["변환된 값(결과)", fmtNum(r.converted, 4) + " " + r.to]];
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
