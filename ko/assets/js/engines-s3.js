ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "시작일이 종료일 이후입니다." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return "영업일 기준 " + r.business + "일"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에서 " + fmtDate(r.start) + " 에 " + fmtDate(r.end) + " 있다 " + r.total + " 총 일수, " + r.weekend + " 그 중 주말에는 떠나 " + r.business + " 영업일."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "영업일: " + r.business;
ctx.legendB.textContent = "주말: " + r.weekend;
ctx.bar.setAttribute("aria-label", "총 일수 중 영업일수를 표시하는 바");
renderTable(ctx.breakBody, [
["시작일", fmtDate(r.start)],
["종료일", fmtDate(r.end)],
["총 일수(양 끝 포함)", "" + r.total],
["주말", "" + r.weekend],
["영업일(결과)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "길이는 0보다 커야 합니다." }],
["width", { min: 0, rangeMsg: "길이는 0보다 커야 합니다." }],
["depth", { min: 0, rangeMsg: "길이는 0보다 커야 합니다." }],
["waste", { min: 0, max: 100, rangeMsg: "폐기물은 0%에서 100% 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "길이는 0보다 커야 합니다." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + "m³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "슬래브가 필요합니다 " + fmtNum(r.withWaste, 2) + " 폐기물이 포함된 콘크리트의 m³는 다음과 같습니다. " + r.bags + " 25kg의 가방과 무게 " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "주문할 부피: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "낭비 없는 부피: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "5입방미터 중 주문할 양을 표시하는 막대");
renderTable(ctx.breakBody, [
["낭비 없는 부피", fmtNum(r.vol, 2) + " m³"],
["폐기물 포함 부피(결과)", fmtNum(r.withWaste, 2) + " m³"],
["25kg 가방 필요", "" + r.bags],
["콘크리트의 무게", fmtNum(r.weight, 2) + " kg"]
]);
}
};
ENGINES["countdown"] = {
compute: function (vals) {
var t = dateField(vals, "target");
if (!t.ok) return t;
var target = t.value;
var fromRaw = vals.from == null ? "" : String(vals.from).trim();
var from, fromMidnight;
if (fromRaw === "") {
var now = new Date();
from = now;
fromMidnight = false;
} else {
var f = parseDate(fromRaw);
if (!f) return { ok: false, state: "invalid", message: "해당 날짜는 유효하지 않습니다. 날짜 선택기를 사용하세요." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "목표 날짜가 과거입니다." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + "일, " + r.hours + "시간, " + r.minutes + "분, " + r.seconds + "초";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "까지 " + fmtDate(r.target) + " 있다 " + r.days + " 일, " + r.hours + " 시간, " + r.minutes + " 분 그리고 " + r.seconds + " 초 남았습니다. 페이지를 새로 고쳐 개수를 업데이트하세요."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "남은 일수: " + r.days;
ctx.legendB.textContent = "목표 날짜: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "1년 중 남은 날짜를 표시하는 막대");
renderTable(ctx.breakBody, [
["목표일", fmtDate(r.target)],
["남은 일수", "" + r.days],
["남은 주", fmtNum(r.days / 7, 2)],
["총 남은 시간", fmtNum(r.days * 24 + r.hours, 0)],
["남은 시간(결과)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "요율은 0%에서 100% 사이여야 합니다." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "요율은 0%에서 100% 사이여야 합니다." }],
["term", { min: 1, max: 50, rangeMsg: "기간은 1년에서 50년 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var fPay = loanPayment(v.loan, v.fixed_rate / 100, months);
var vPay = loanPayment(v.loan, v.variable_rate / 100, months);
return { state: "ok", loan: v.loan, months: months,
fixedPay: fPay, varPay: vPay,
fixedTotal: fPay * months, varTotal: vPay * months };
},
format: function (r) {
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "두 대출 비용은 동일합니다: 총 $" + fmtNum(r.fixedTotal, 2) + ".";
if (r.fixedTotal < r.varTotal) return "고정은 $" + fmtNum(r.varTotal - r.fixedTotal, 2) + "만큼 저렴합니다.";
return "변수는 $" + fmtNum(r.fixedTotal - r.varTotal, 2) + "만큼 저렴합니다.";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "고정 비용 " + fmtMoney("USD", r.fixedTotal) + " 총비용과 변동비용 " + fmtMoney("USD", r.varTotal) + " 전체적으로 끝났다 " + r.months + " 변동금리가 전혀 움직이지 않는 경우."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "고정 합계: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "가변 합계: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "더 비싼 총액 중에서 더 싼 총액을 보여주는 막대");
renderTable(ctx.breakBody, [
["고정 월별 지불액", fmtMoney("USD", r.fixedPay)],
["가변 월별 결제", fmtMoney("USD", r.varPay)],
["고정 총 비용", fmtMoney("USD", r.fixedTotal)],
["가변 총 비용", fmtMoney("USD", r.varTotal)],
["차이점(결과)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["costs", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["hours", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return "시간당 " + fmtMoney("USD", r.rate); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "덮다 " + fmtMoney("USD", r.total) + " 이상 " + fmtNum(r.hours, 2) + " 청구 가능 시간, 요금 " + fmtMoney("USD", r.rate) + " 한 시간."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "목표소득: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "사업 비용: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "연간 총액 중 목표 소득을 표시하는 막대");
renderTable(ctx.breakBody, [
["목표 연간 소득", fmtMoney("USD", r.salary)],
["연간 사업 비용", fmtMoney("USD", r.costs)],
["감당할 연간 총액", fmtMoney("USD", r.total)],
["청구 가능 시간", fmtNum(r.hours, 2)],
["시간당 요율(결과)", fmtMoney("USD", r.rate) + " 시간당"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["rate", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "납부기한은 만기일 이전이므로 연체이자는 없습니다." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " 송장 " + fmtNum(r.rate, 2) + "연 %, 유료 " + r.days + " 며칠 늦었어, 빚이 있어 " + fmtMoney("USD", r.interest) + " 이자가 있습니다."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "일 지연: " + r.days;
ctx.legendB.textContent = "이자 부분: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "일년중 늦은 날을 보여주는 바");
renderTable(ctx.breakBody, [
["송장 금액", fmtMoney("USD", r.amount)],
["연이자율", fmtNum(r.rate, 2) + "%"],
["며칠 늦음", "" + r.days],
["이자(귀하의 결과)", fmtMoney("USD", r.interest)],
["지불할 총액(송장 + 이자)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["a_bonus", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["a_benefits", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["b_salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["b_bonus", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["b_benefits", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "두 제안 모두 동일합니다: 각각 $" + fmtNum(r.aTotal, 2) + ".";
if (r.aTotal > r.bTotal) return "제안 A가 $" + fmtNum(r.aTotal - r.bTotal, 2) + "만큼 더 좋습니다.";
return "제안 B가 $" + fmtNum(r.bTotal - r.aTotal, 2) + "만큼 더 좋습니다.";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "제안 A의 가치는 $입니다." + fmtNum(r.aTotal, 2) + " 1년이고 제안 B의 가치는 $입니다." + fmtNum(r.bTotal, 2) + " 1년."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "제안 총액: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "제안 B 총액: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "두 합계 중 더 나은 제안을 보여주는 막대");
renderTable(ctx.breakBody, [
["제안 A: 급여", fmtMoney("USD", r.a.a_salary)],
["제안 A: 보너스 + 혜택", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["제안 A 총액(귀하의 결과)", fmtMoney("USD", r.aTotal)],
["제안 B: 급여", fmtMoney("USD", r.b.b_salary)],
["제안 B: 보너스 + 혜택", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["제안 B 합계", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["rate", { min: 0, max: 100, rangeMsg: "요율은 0%에서 100% 사이여야 합니다." }],
["term", { min: 1, max: 50, rangeMsg: "기간은 1년에서 50년 사이여야 합니다." }],
["extra", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var basePay = loanPayment(v.loan, v.rate / 100, months);
var base = simLoan(v.loan, v.rate / 100, basePay);
var over = simLoan(v.loan, v.rate / 100, basePay + v.extra);
return { state: "ok", loan: v.loan, rate: v.rate, term: v.term, extra: v.extra,
basePay: basePay, baseMonths: base.months, baseInterest: base.interest,
newMonths: over.months, newInterest: over.interest,
saved: base.interest - over.interest, monthsSaved: base.months - over.months };
},
format: function (r) { return fmtMoney("USD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "지불 중 " + fmtMoney("USD", r.extra) + " 한 달 더 절약 " + fmtMoney("USD", r.saved) + " 이자를 받고 대출을 종료합니다. " + r.monthsSaved + " 몇 달 일찍."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "절약된 이자: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "추가 지불 없이 이자: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "추가지불 없이 이자에서 절약된 이자를 보여주는 바");
renderTable(ctx.breakBody, [
["일반 월별 결제", fmtMoney("USD", r.basePay)],
["추가 지불이 없는 달", "" + r.baseMonths],
["추가지불 없이 이자", fmtMoney("USD", r.baseInterest)],
["추가 지불이 있는 달", "" + r.newMonths],
["추가지불 이자", fmtMoney("USD", r.newInterest)],
["이자 절약(결과)", fmtMoney("USD", r.saved)],
["개월 절약", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["hours", { min: 0, max: 168, rangeMsg: "주당 시간은 0에서 168 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
var country = vals.country || "us";
var otHours, pay;
if (country === "au") {
otHours = Math.max(0, v.hours - 38);
pay = Math.min(otHours, 2) * 1.5 * v.rate + Math.max(0, otHours - 2) * 2 * v.rate;
} else {
otHours = Math.max(0, v.hours - 40);
pay = otHours * 1.5 * v.rate;
}
return { state: "ok", country: country, rate: v.rate, hours: v.hours,
otHours: otHours, pay: pay, ordinary: Math.min(v.hours, country === "au" ? 38 : 40) };
},
format: function (r) { return fmtMoney("USD", r.pay); },
render: function (ctx, r) {
var otRate = 1.5 * r.rate;
var sent;
if (r.country === "au") {
var first2 = Math.min(r.otHours, 2), rest = Math.max(0, r.otHours - 2);
if (rest > 0) {
sent = "호주에서는 " + fmtNum(r.otHours, 2) + " 초과 근무 수당 " + fmtMoney("USD", r.pay) + ": 첫 번째 " + fmtNum(first2, 2) + " 시간 " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") 그리고 다른 하나는 " + fmtNum(rest, 2) + " 시간 " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "호주에서는 " + fmtNum(r.otHours, 2) + " 초과 근무 시간 " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") 지불 " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "미국에서는 " + fmtNum(r.otHours, 2) + " 초과 근무 시간 " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") 지불 " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "초과 근무 시간: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "정상 영업시간: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "근무 시간 중 초과 근무 시간을 표시하는 막대");
renderTable(ctx.breakBody, [
["시간당 요금", fmtMoney("USD", r.rate)],
["초과근무수당", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["총 근무 시간", fmtNum(r.hours, 2)],
["평상시", fmtNum(r.ordinary, 2)],
["초과 근무 시간", fmtNum(r.otHours, 2)],
["초과 근무 수당(결과)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["coats", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["coverage", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["waste", { min: 0, max: 100, rangeMsg: "폐기물은 0%에서 100% 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + "리터"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에 대한 " + fmtNum(r.area, 2) + " m² " + fmtNum(r.coats, 2) + " 당신에게 필요한 코트 " + fmtNum(r.litres, 2) + " 리터의 페인트, 즉 " + r.tins + " 5리터짜리 통."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "필요한 페인트: " + fmtNum(r.litres, 2) + " 리터";
ctx.legendB.textContent = "5리터짜리 통: " + r.tins;
ctx.bar.setAttribute("aria-label", "20리터 중 필요한 리터를 표시하는 막대");
renderTable(ctx.breakBody, [
["벽 면적", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["1회용 페인트", fmtNum(r.perCoat, 2) + " 리터"],
["페인트 필요(결과)", fmtNum(r.litres, 2) + " 리터"],
["5리터 통이 필요합니다.", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["weeks", { min: 0, max: 52, rangeMsg: "휴가 주는 0에서 52 사이여야 합니다." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "급여율은 100%를 초과할 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
var weekly = v.salary / 52;
var total = weekly * v.weeks * v.pay_rate / 100;
return { state: "ok", salary: v.salary, weeks: v.weeks, payRate: v.pay_rate,
weekly: weekly, total: total };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "주급 " + fmtMoney("USD", r.weekly) + " 에 대한 " + fmtNum(r.weeks, 2) + " 주에 " + fmtNum(r.payRate, 2) + "% 제공 " + fmtMoney("USD", r.total) + " 휴가를 위해."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "급여를 남겨주세요: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "연봉: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "연봉 중 휴가 수당을 보여주는 막대");
renderTable(ctx.breakBody, [
["연봉", fmtMoney("USD", r.salary)],
["주급", fmtMoney("USD", r.weekly)],
["휴가 기간", fmtNum(r.weeks, 2)],
["급여율", fmtNum(r.payRate, 2) + "%"],
["총 휴가 수당(결과)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "해당 비밀번호는 128자를 초과하므로 여기서 확인할 수 없습니다." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "매우 약함" : (entropy < 36 ? "약함" : (entropy < 60 ? "보통" : (entropy < 80 ? "강력" : "매우 강함")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + "(" + r.bits + "비트)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "이 비밀번호는 " + r.band + " 와 " + r.bits + " 약간의 엔트로피. 귀하의 브라우저에서만 확인되었으며 아무데도 전송되지 않았습니다."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "강도: " + r.band + "(" + r.bits + "비트)";
ctx.legendB.textContent = "길이: " + r.length + " 캐릭터";
ctx.bar.setAttribute("aria-label", "128비트 중 엔트로피를 보여주는 막대");
renderTable(ctx.breakBody, [
["비밀번호 길이", "" + r.length + " 캐릭터"],
["소문자(a-z)", r.hasLower ? "예(+26)" : "No"],
["대문자(A-Z)", r.hasUpper ? "예(+26)" : "No"],
["숫자(0-9)", r.hasDigit ? "예(+10)" : "No"],
["Symbols", r.hasSymbol ? "예 (+33)" : "No"],
["문자 세트 크기", "" + r.pool],
["엔트로피(결과)", r.bits + " 비트"],
["크랙 예상 시간", crackTimeText(r.crackSec)]
]);
}
};
ENGINES["pregnancy-planner"] = {
compute: function (vals) {
var d = needDates(vals, ["lmp"]);
if (!d.ok) return d;
var lmp = d.values.lmp;
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "range", message: "마지막 기간의 첫날은 미래일 수 없습니다." };
var due = addDays(lmp, 280);
return { state: "ok", lmp: lmp, due: due,
t1end: addDays(lmp, 97), t2end: addDays(lmp, 195),
scan12: addDays(lmp, 84), scan20: addDays(lmp, 140),
fullTerm: addDays(lmp, 259),
progress: Math.max(0, Math.min(100, daysBetween(lmp, today) / 280 * 100)) };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "예상 만기일은 " + fmtDate(r.due) + ", 마지막 기간의 첫날로부터 280일 후. 이는 추정치일 뿐 의학적 조언이 아닙니다."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "마감일: " + fmtDate(r.due);
ctx.legendB.textContent = "마지막 기간의 첫날: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40주 중 지난 주를 표시하는 막대");
renderTable(ctx.breakBody, [
["마지막 기간의 첫날", fmtDate(r.lmp)],
["12주 스캔(약)", fmtDate(r.scan12)],
["20주 스캔(약)", fmtDate(r.scan20)],
["첫 번째 삼분기 종료(13주, 6일)", fmtDate(r.t1end)],
["두 번째 삼분기 종료(27주, 6일)", fmtDate(r.t2end)],
["전체 기간(37주)", fmtDate(r.fullTerm)],
["예상 마감일(결과)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["worked", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["year_days", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "근무일수는 해당 연도의 근무일수를 초과할 수 없습니다." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + "일"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "와 " + fmtNum(r.worked, 2) + " 의 " + fmtNum(r.yearDays, 2) + " 근무일이 완료되어 수익을 얻었습니다. " + fmtNum(r.earned, 2) + " 당신의 일 " + fmtNum(r.allowance, 2) + "-일 휴가."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "획득 일수: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "아직 적립 가능 일수: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "연간 수당에서 얻은 일수를 표시하는 막대");
renderTable(ctx.breakBody, [
["연간 수당", fmtNum(r.allowance, 2) + " 일"],
["근무일 완료", fmtNum(r.worked, 2)],
["해당 연도의 근무일", fmtNum(r.yearDays, 2)],
["획득 일수(결과)", fmtNum(r.earned, 2) + " 일"],
["아직 벌려면 며칠 남았어", fmtNum(r.allowance - r.earned, 2) + " 일"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "연령은 16세에서 100세 사이여야 합니다." }],
["years", { min: 0, max: 60, rangeMsg: "근속 연수는 0~60세 사이여야 합니다." }],
["weekly_pay", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "법정 정리해고 수당은 최소 2년의 근무 기간이 필요합니다." };
var yrs = Math.min(Math.floor(v.years), 20);
var weeks = 0, under22 = 0, mid = 0, over41 = 0;
for (var k = 0; k < yrs; k++) {
var a = Math.floor(v.age) - k;
if (a <= 22) { weeks += 0.5; under22++; }
else if (a <= 41) { weeks += 1; mid++; }
else { weeks += 1.5; over41++; }
}
var capped = Math.min(v.weekly_pay, 751);
return { state: "ok", age: v.age, years: v.years, weeklyPay: v.weekly_pay,
capped: capped, weeks: weeks, under22: under22, mid: mid, over41: over41,
total: weeks * capped };
},
format: function (r) { return fmtMoney("GBP", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.weeks, 2) + " 몇 주 동안 급여를 받음 " + fmtMoney("GBP", r.capped) + " 일주일에 법정 정리해고 수당이 지급됩니다. " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "급여 주수: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "대부분의 사람이 받을 수 있는 기간: 30주";
ctx.bar.setAttribute("aria-label", "최대 30주 중 지급 기간을 보여주는 막대");
renderTable(ctx.breakBody, [
["22세 미만(각 0.5주)", "" + r.under22],
["22세 ~ 40세 (매주 1주)", "" + r.mid],
["41세 이상(각 1.5주)", "" + r.over41],
["총 급여 주수", fmtNum(r.weeks, 2)],
["사용된 주간 급여(최대 £751.00)", fmtMoney("GBP", r.capped)],
["법정 정리해고 수당(귀하의 결과)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["미국", "$", us], ["호주", "A$", au], ["캐나다", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "켜기 " + fmtNum(r.salary, 2) + " 각 통화에서 영국은 £를 남깁니다." + fmtNum(r.uk, 2) + ", 미국은 $를 떠납니다" + fmtNum(r.us, 2) + ", 호주는 A$를 떠난다" + fmtNum(r.au, 2) + " 캐나다는 C$를 떠납니다." + fmtNum(r.ca, 2) + ". 이는 추정일 뿐 전문적인 조언이 아닙니다."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "최고의 테이크아웃 제품: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "총 급여: " + fmtNum(r.salary, 2) + " 각 통화로";
ctx.bar.setAttribute("aria-label", "총 급여 중 최고의 실손 급여를 보여주는 막대");
renderTable(ctx.breakBody, [
["영국 집으로 가져가는 급여", "£" + fmtNum(r.uk, 2)],
["미국 집으로 가져가는 급여", "$" + fmtNum(r.us, 2)],
["호주 집으로 가져가는 급여", "A$" + fmtNum(r.au, 2)],
["캐나다 테이크 홈 급여", "C$" + fmtNum(r.ca, 2)],
["가장 높은 테이크 홈(결과)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["sacrifice", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "희생된 금액은 급여를 초과할 수 없습니다." };
var before = auTax(v.salary) + auLevy(v.salary);
var after = auTax(v.salary - v.sacrifice) + auLevy(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: before, taxAfter: after,
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after,
superIn: v.sacrifice * 0.85 };
},
format: function (r) { return fmtMoney("AUD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "희생 " + fmtMoney("AUD", r.sacrifice) + " 저장 " + fmtMoney("AUD", r.saved) + " 세금으로; 집에 가져가는 급여는 다음과 같습니다. " + fmtMoney("AUD", r.takeAfter) + " 그리고 " + fmtMoney("AUD", r.superIn) + " 슈퍼에 들어갑니다."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "절약된 세금: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "희생됨: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "희생된 금액 중 절약된 세금을 표시하는 막대");
renderTable(ctx.breakBody, [
["급여 전액에 대한 세금", fmtMoney("AUD", r.taxBefore)],
["희생 후 세금", fmtMoney("AUD", r.taxAfter)],
["세금 절감(결과)", fmtMoney("AUD", r.saved)],
["집에서 지불하기 전에", fmtMoney("AUD", r.takeBefore)],
["이후 집에서 지불", fmtMoney("AUD", r.takeAfter)],
["슈퍼에 들어가는 금액(펀드세 15% 후)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["sacrifice", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "희생된 금액은 급여를 초과할 수 없습니다." };
var before = ukTax(v.salary) + ukNI(v.salary);
var after = ukTax(v.salary - v.sacrifice) + ukNI(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: ukTax(v.salary), taxAfter: ukTax(v.salary - v.sacrifice),
niBefore: ukNI(v.salary), niAfter: ukNI(v.salary - v.sacrifice),
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after };
},
format: function (r) { return fmtMoney("GBP", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "희생 " + fmtMoney("GBP", r.sacrifice) + " 저장 " + fmtMoney("GBP", r.saved) + " 세금 및 국민 보험; 집에 가져가는 급여는 다음과 같습니다. " + fmtMoney("GBP", r.takeAfter) + " 그리고 " + fmtMoney("GBP", r.sacrifice) + " 연금에 들어갑니다."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "세금 및 국민보험 절감: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "희생됨: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "희생된 금액 중 절약된 금액을 보여주는 막대");
renderTable(ctx.breakBody, [
["이전 소득세", fmtMoney("GBP", r.taxBefore)],
["국민보험 이전", fmtMoney("GBP", r.niBefore)],
["이후 소득세", fmtMoney("GBP", r.taxAfter)],
["이후 국민보험", fmtMoney("GBP", r.niAfter)],
["저장된 총계(결과)", fmtMoney("GBP", r.saved)],
["이후 집에서 지불", fmtMoney("GBP", r.takeAfter)],
["연금에 들어가는 금액", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var entry = SALES_RATES[vals.state] || ["Unknown", 0];
var tax = n.values.price * entry[1] / 100;
return { state: "ok", price: n.values.price, name: entry[0], rate: entry[1], tax: tax };
},
format: function (r) { return fmtMoney("USD", r.tax); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에 " + fmtMoney("USD", r.price) + " 에서 구입하다 " + r.name + " 기본 판매세는 " + fmtMoney("USD", r.tax) + "이므로 총계는 다음과 같습니다. " + fmtMoney("USD", r.price + r.tax) + ". 카운티 및 도시 세금이 더 추가될 수 있습니다."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "기본 판매세: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "세금 전 가격: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "지불할 총액 중 기본 판매세를 표시하는 막대");
renderTable(ctx.breakBody, [
["세금 전 가격", fmtMoney("USD", r.price)],
["기본 요율 " + r.name, fmtNum(r.rate, 3) + "%"],
["기본 판매세(결과)", fmtMoney("USD", r.tax)],
["지불할 총액", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "요율은 0%에서 100% 사이여야 합니다." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "요율은 0%에서 100% 사이여야 합니다." }],
["months", { min: 1, max: 600, rangeMsg: "월은 1에서 600 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
var m = Math.round(v.months);
var loanSaved = v.amount * (v.loan_rate / 100 / 12) * m * (m - 1) / 2;
var iSav = v.savings_rate / 100 / 12;
var savInt = iSav === 0 ? 0 : v.amount * (Math.pow(1 + iSav, m) - 1) / iSav - v.amount * m;
return { state: "ok", amount: v.amount, months: m,
loanSaved: loanSaved, savInt: savInt };
},
format: function (r) {
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "두 선택 사항이 모두 동일합니다: $" + fmtNum(r.loanSaved, 2) + " 어느 쪽이든 얻었습니다.";
if (r.loanSaved > r.savInt) return "대출금을 지불하면 $" + fmtNum(r.loanSaved - r.savInt, 2) + "만큼 유리합니다.";
return "저축하면 $" + fmtNum(r.savInt - r.loanSaved, 2) + "만큼 유리합니다.";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "오버 " + r.months + " 개월, 대출금을 지불하면 절약됩니다. " + fmtMoney("USD", r.loanSaved) + " 이자와 저축으로 수익을 얻습니다. " + fmtMoney("USD", r.savInt) + " 이자가 있습니다."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "대출이자 절감: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "저축 이자 획득: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "두 가지 이익 중 유리한 선택을 보여주는 막대");
renderTable(ctx.breakBody, [
["월별 금액", fmtMoney("USD", r.amount)],
["개월 비교", "" + r.months],
["대출 이자 절감", fmtMoney("USD", r.loanSaved)],
["저축이자 적립", fmtMoney("USD", r.savInt)],
["승자(귀하의 결과)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "영업시간은 음수일 수 없습니다." }],
["day_rate", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["night_hours", { min: 0, rangeMsg: "영업시간은 음수일 수 없습니다." }],
["night_rate", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["weekend_hours", { min: 0, rangeMsg: "영업시간은 음수일 수 없습니다." }],
["weekend_rate", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }]]);
if (!n.ok) return n;
var v = n.values;
var day = v.day_hours * v.day_rate;
var night = v.night_hours * v.night_rate;
var wk = v.weekend_hours * v.weekend_rate;
return { state: "ok", day: day, night: night, weekend: wk,
total: day + night + wk, v: v };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "주간 급여 " + fmtMoney("USD", r.day) + " + 야간 수당 " + fmtMoney("USD", r.night) + " + 주말 급여 " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " 교대를 위해."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "주간 급여: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "야간 + 주말 급여: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "총 교대근무 수당 중 당일 수당을 표시하는 막대");
renderTable(ctx.breakBody, [
["일당(" + fmtNum(r.v.day_hours, 2) + " 시간)", fmtMoney("USD", r.day)],
["야간수당(" + fmtNum(r.v.night_hours, 2) + " 시간)", fmtMoney("USD", r.night)],
["주말수당(" + fmtNum(r.v.weekend_hours, 2) + " 시간)", fmtMoney("USD", r.weekend)],
["총 급여(결과)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "해당 기상 시간은 유효하지 않습니다. 시간과 분을 사용하십시오." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "잠들기까지의 시간은 0~120분 사이여야 합니다." }]]);
if (!n.ok) return n;
var fall = n.values.fall_asleep;
var bed = {};
[4, 5, 6].forEach(function (c) { bed[c] = fmtTime(wake - fall - c * 90); });
return { state: "ok", wake: raw, fall: fall, bed: bed };
},
format: function (r) { return r.bed[5]; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "깨어날 시간 " + r.wake + " 90분씩 5번의 수면 주기를 거친 후 잠자리에 드세요. " + r.bed[5] + ". 6주기 동안 잠자리에 들다 " + r.bed[6] + ", 그리고 4주기 동안 " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "최적의 취침 시간(5주기, 7.5시간): " + r.bed[5];
ctx.legendB.textContent = "6사이클(9시간): " + r.bed[6] + "  |  4사이클(6시간): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9시간 중 7.5시간의 수면을 보여주는 막대");
renderTable(ctx.breakBody, [
["기상시간", r.wake],
["잠들기까지 몇 분", "" + Math.round(r.fall)],
["6주기 동안의 취침 시간(9시간)", r.bed[6]],
["5주기 동안 취침 시간(7.5시간, 결과)", r.bed[5]],
["4주기 동안의 취침 시간(6시간)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "걸음 수는 하루에 0에서 100,000 사이여야 합니다." }],
["weight", { min: 20, max: 300, rangeMsg: "체중은 20~300kg 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + "칼로리"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " 단계 " + fmtNum(r.weight, 2) + " kg 연소 " + r.kcal + " 칼로리. 이는 일반적인 지침일 뿐이며 의학적 조언은 아닙니다."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "소모된 칼로리: " + r.kcal;
ctx.legendB.textContent = "단계: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000걸음 중 걸음 수를 표시하는 막대");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["체중", fmtNum(r.weight, 2) + " kg"],
["5,000걸음 칼로리", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000걸음 칼로리", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000걸음 칼로리", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["소모된 칼로리(결과)", r.kcal + " 칼로리"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "유효한 IPv4 주소가 아닙니다. 0부터 255까지의 숫자 4개를 점으로 구분하여 사용하세요." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "유효한 IPv4 주소가 아닙니다. 0부터 255까지의 숫자 4개를 점으로 구분하여 사용하세요." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "유효한 IPv4 주소가 아닙니다. 0부터 255까지의 숫자 4개를 점으로 구분하여 사용하세요." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "접두사 길이는 0에서 32 사이여야 합니다." }]]);
if (!n.ok) return n;
var prefix = Math.floor(n.values.prefix);
var addr = ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
var network = (addr & mask) >>> 0;
var broadcast = (network | (~mask >>> 0)) >>> 0;
var hosts;
if (prefix === 32) hosts = 1;
else if (prefix === 31) hosts = 0;
else hosts = Math.pow(2, 32 - prefix) - 2;
return { state: "ok", ip: raw, prefix: prefix, addr: addr,
network: network, broadcast: broadcast, mask: mask, hosts: hosts,
first: hosts > 0 ? (network + 1) >>> 0 : network,
last: hosts > 0 ? (broadcast - 1) >>> 0 : broadcast };
},
format: function (r) { return ipText(r.network) + "/" + r.prefix; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "네트워크 " + ipText(r.network) + ", 방송 " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " 사용 가능한 호스트."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "네트워크: " + ipText(r.network);
ctx.legendB.textContent = "방송: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32비트 중 접두사 길이를 표시하는 막대");
renderTable(ctx.breakBody, [
["주어진 주소", r.ip],
["서브넷 마스크", ipText(r.mask)],
["네트워크 주소(결과)", ipText(r.network) + "/" + r.prefix],
["방송 주소", ipText(r.broadcast)],
["첫 번째로 사용 가능한 호스트", ipText(r.first)],
["마지막으로 사용 가능한 호스트", ipText(r.last)],
["사용 가능한 호스트", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "금액은 음수일 수 없습니다." }],
["tile_length", { min: 0, rangeMsg: "길이는 0보다 커야 합니다." }],
["tile_width", { min: 0, rangeMsg: "길이는 0보다 커야 합니다." }],
["waste", { min: 0, max: 100, rangeMsg: "폐기물은 0%에서 100% 사이여야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return "타일 " + r.tiles + "개"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에 대한 " + fmtNum(r.area, 2) + " m² 필요 " + r.tiles + " 타일, 즉 " + r.boxes + " 10개들이 상자."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "필요한 타일: " + r.tiles;
ctx.legendB.textContent = "10개들이 상자: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500개의 타일 중 필요한 타일을 표시하는 막대");
renderTable(ctx.breakBody, [
["바닥면적", fmtNum(r.area, 2) + " m²"],
["한 타일의 면적", fmtNum(r.tileArea, 4) + " m²"],
["낭비 없는 타일", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["필요한 타일(결과)", "" + r.tiles],
["10개들이 상자 필요", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "체중은 20~300kg 사이여야 합니다." }],
["activity", { min: 0, max: 5, rangeMsg: "활동은 하루에 0~5시간이어야 합니다." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + "리터"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에서 " + fmtNum(r.weight, 2) + " kg " + fmtNum(r.activity, 2) + " 활동 시간, 목표 " + fmtNum(r.litres, 1) + " 하루에 리터의 물. 이는 일반적인 지침일 뿐이며 의학적 조언은 아닙니다."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "일일 섭취량: " + fmtNum(r.litres, 1) + " 리터";
ctx.legendB.textContent = "기준: 하루 최대 약 4리터";
ctx.bar.setAttribute("aria-label", "4리터 중 일일 섭취량을 보여주는 막대");
renderTable(ctx.breakBody, [
["기본량(kg당 35ml)", fmtNum(r.base, 2) + " 리터"],
["활동을 위한 추가(시간당 400ml)", fmtNum(r.extra, 2) + " 리터"],
["일일 수분 섭취량(결과)", fmtNum(r.litres, 1) + " 리터"],
["밀리리터 단위", fmtNum(r.litres * 1000, 0) + " 밀리리터"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "휴일은 음수가 될 수 없습니다." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "시작일이 종료일 이후입니다." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "휴일은 해당 범위의 영업일보다 길 수 없습니다." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return "영업일 기준 " + r.working + "일"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "에서 " + fmtDate(r.start) + " 에 " + fmtDate(r.end) + " 있다 " + r.business + " " + pluralWord(r.business, "영업일", "영업일") + ", 그리고 " + r.holidays + " " + pluralWord(r.holidays, "공휴일", "공휴일") + " 벗어났어 거기에는 " + r.working + " " + pluralWord(r.working, "근무일", "근무일") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "근무일: " + r.working;
ctx.legendB.textContent = "공휴일 전 영업일: " + r.business;
ctx.bar.setAttribute("aria-label", "영업일 외 영업일을 표시하는 바");
renderTable(ctx.breakBody, [
["시작일", fmtDate(r.start)],
["종료일", fmtDate(r.end)],
["총 일수(양 끝 포함)", "" + r.total],
["주말", "" + r.weekend],
["영업일", "" + r.business],
["공휴일", "" + r.holidays],
["근무일(결과)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "개의 나이(년)", min: 0, allowZero: false, max: 30 }
        ], "개의 나이를 년 단위로 입력하면 사람 나이로 환산한 값이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var age = g.values.age;
        function tableFor(sz) {
          if (age <= 1) return 15 * age;
          if (age <= 2) return 15 + 9 * (age - 1);
          var rate = sz === "small" ? 4 : sz === "large" ? 6 : 5;
          return 24 + rate * (age - 2);
        }
        var log = age >= 1 ? 16 * Math.log(age) + 31 : null;
        var table = tableFor(size);
        return { state: "ok", value: age >= 1 ? log : table, age: age, size: size, log: log, table: table,
                 small: tableFor("small"), medium: tableFor("medium"), large: tableFor("large"), myth: age * 7 };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var sentence = r.log !== null
          ? "로그 공식에 따르면 " + fmtSci(r.age) + "살 된 개는 사람 나이로 약 " + fmtNum(r.log, 0) + "살입니다. 크기 표에서는 " + fmtNum(r.table, 0) + "살로, " + r.size + " 개에 해당합니다. 오래된 “7을 곱하기” 규칙으로는 " + fmtNum(r.myth, 0) + "살이라고 합니다 — 하지만 이는 잘못된 믿음입니다. 개는 처음 2년을 빠르게 지나고 그 후에는 훨씬 천천히 나이 들기 때문입니다."
          : "생후 " + fmtSci(r.age) + "년 된 강아지는 크기 표에서 사람 나이로 약 " + fmtNum(r.table, 0) + "살입니다(개의 생애 첫 1년은 사람 나이로 대략 15년입니다). 로그 공식은 1살부터만 적용됩니다. 오래된 “7을 곱하기” 규칙으로는 " + fmtNum(r.myth, 0) + " — 하지만 이는 잘못된 믿음입니다. 개는 어릴 때 그보다 훨씬 빠르게 성숙하기 때문입니다.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + "살",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "사람 나이: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "개 나이: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "" + fmtNum(r.value, 0) + "살(사람 나이 환산)을 100까지의 척도로 보여주는 막대");
        var rows = [
          ["개의 나이", fmtSci(r.age) + pluralWord(r.age, "살", "살")],
          ["사람 나이, 로그 공식(결과)", r.log !== null ? fmtNum(r.log, 0) : "1살부터 적용"],
          ["사람 나이, 크기 표 — 소형견", fmtNum(r.small, 0)],
          ["사람 나이, 크기 표 — 중형견", fmtNum(r.medium, 0)],
          ["사람 나이, 크기 표 — 대형견", fmtNum(r.large, 0)],
          ["오래된 7년 규칙(잘못된 믿음)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "위에서 날짜를 선택하면 그날 밤의 달의 위상이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "그 날짜를 읽을 수 없었습니다. 날짜를 다시 선택해 주세요." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["신월", "초승달", "상현달", "볼록달(차오르는)", "보름달", "볼록달(기우는)", "하현달", "그믐달"];
        var idx = Math.floor(((age + SYN / 16) % SYN) / (SYN / 8));
        var toNew = SYN - age;
        var toFull = ((SYN / 2 - age) % SYN + SYN) % SYN;
        return { state: "ok", value: names[idx], name: names[idx], age: age, illum: illum, date: date,
                 nextNew: addDays(date, Math.round(toNew)), nextFull: addDays(date, Math.round(toFull)),
                 toNew: toNew, toFull: toFull };
      },
      format: function (r) { return r.name; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.name,
          sentenceText: "" + fmtDateLong(r.date) + "의 달은 " + r.name + "이며, 월령 " + fmtNum(r.age, 1) + "일(29.53일 주기)이고, 빛나는 비율은 " + fmtNum(r.illum, 0) + "%입니다. 다음 신월은 " + fmtDateLong(r.nextNew) + "이며, 다음 보름달은 " + fmtDateLong(r.nextFull) + "입니다."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "태양에 빛나는 비율: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "월령: " + fmtNum(r.age, 1) + "일";
        ctx.bar.setAttribute("aria-label", "" + fmtNum(r.illum, 0) + "퍼센트 빛나는 달을 보여주는 막대");
        renderTable(ctx.breakBody, [
          ["달의 위상(결과)", r.name],
          ["조명률", fmtNum(r.illum, 1) + "%"],
          ["월령", fmtNum(r.age, 1) + "일"],
          ["다음 신월", fmtDateLong(r.nextNew)],
          ["다음 보름달", fmtDateLong(r.nextFull)],
          ["확인한 날짜", fmtDateLong(r.date)]
        ]);
      }
    };

