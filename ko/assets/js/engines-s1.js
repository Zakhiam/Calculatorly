ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "날짜 중 하나가 실제 달력 날짜가 아닙니다. 달력 상자에서 두 날짜를 모두 선택합니다." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "생년월일은 1900년 이후여야 합니다. 나중에 날짜를 선택하세요." };
if (asof < dob) return { state: "invalid", message: "생년월일이 측정하려는 날짜 이후입니다. 해당 날짜 또는 그 이전의 생년월일을 선택하세요." };
var y = asof.getUTCFullYear() - dob.getUTCFullYear();
var m = asof.getUTCMonth() - dob.getUTCMonth();
var d = asof.getUTCDate() - dob.getUTCDate();
if (d < 0) {
m--;
var prev = new Date(Date.UTC(asof.getUTCFullYear(), asof.getUTCMonth(), 0));
d += prev.getUTCDate();
}
if (m < 0) { y--; m += 12; }
var totalDays = Math.round((asof - dob) / 86400000);
return { state: "ok", value: y, years: y, months: m, days: d, totalDays: totalDays, totalMonths: y * 12 + m, totalWeeks: Math.floor(totalDays / 7) };
},
format: function (r) {
return r.years + (r.years === 1 ? "년 " : "년 ") + r.months + (r.months === 1 ? "개월 " : "개월 ") + r.days + (r.days === 1 ? "일" : "일");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? "년 " : "년 ") + r.months + (r.months === 1 ? "개월 " : "개월 ") + r.days + (r.days === 1 ? "일" : "일");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "당신의 나이는 " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " 총 일."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "나이: " + text;
ctx.legendB.textContent = "총 생존 일수: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "나이를 연 단위로 표시하는 막대 " + r.years + " 100까지의 규모로");
renderTable(ctx.breakBody, [
["나이(결과)", text],
["총 개월 수", fmtNum(r.totalMonths, 0)],
["총 주", fmtNum(r.totalWeeks, 0)],
["총 일수", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "자동차 가격", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "이자율", min: 0, max: 100 }, { id: "years", label: "기간(년)", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "보증금은 자동차 가격보다 높을 수 없습니다. 보증금을 낮추거나 가격을 올려주세요." };
}
var borrowed = price - deposit;
var pay = monthlyPayment(borrowed, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, price: price, deposit: deposit, borrowed: borrowed, rate: rate, years: years, total: total, interest: total - borrowed };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "귀하의 월별 지불액은 다음과 같습니다. " + fmtNum(r.value, 2) + " 대출을 위해 " + fmtNum(r.borrowed, 2) +
" (자동차 가격은 " + fmtNum(r.price, 2) + " 보증금을 적게 " + fmtNum(r.deposit, 2) + ") 이상 " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ~에 " + fmtNum(r.rate, 2) + "연간 %, 자국 통화로 표시됩니다."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "총 이자: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "빌린 금액: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "총 이자를 표시하는 막대 " + fmtNum(r.interest, 2) + " 지불한 총액 중에서 " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["자동차 가격", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["빌린 금액", fmtNum(r.borrowed, 2)],
["월별 결제(결과)", fmtNum(r.value, 2)],
["총이자", fmtNum(r.interest, 2)],
["지불한 총액 " + fmtNum(r.years, 0) + " 년", fmtNum(r.total, 2)]
]);
}
};
ENGINES["bmi"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Weight", min: 0 }, { id: "height", label: "Height", min: 0 }],
"Type your weight and height and your BMI appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height;
var units = v.units || "metric";
if (units === "metric") {
if (h < 50 || h > 250) return { state: "invalid", message: "높이는 50~250 사이여야 합니다. 해당 범위의 키를 입력하세요." };
if (w < 10 || w > 400) return { state: "invalid", message: "체중(kg)은 10~400 사이여야 합니다. 해당 범위의 체중을 입력하세요." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "인치 단위의 높이는 20에서 100 사이여야 합니다. 해당 범위의 높이를 입력하세요." };
if (w < 22 || w > 880) return { state: "invalid", message: "파운드 단위의 체중은 22에서 880 사이여야 합니다. 해당 범위의 체중을 입력하세요." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "건강한 체중" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " 파운드";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "당신의 BMI는 " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "귀하의 BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "당신의 키에 맞는 건강한 체중: " + fmtNum(r.low, 1) + " 에 " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "BMI를 보여주는 막대 " + fmtNum(r.value, 1) + " 40까지 규모로");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " 센티미터" : " 안으로")],
["BMI(결과)", fmtNum(r.value, 1)],
["Category", r.cat],
["당신의 키에 맞는 건강한 체중 범위", fmtNum(r.low, 1) + " 에 " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "킬로그램 단위의 무게", min: 30, max: 300 }, { id: "height", label: "높이(센티미터)", min: 100, max: 250 }, { id: "age", label: "나이(세)", min: 10, max: 100 }],
"Type your weight, height, age and sex and your resting burn appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
return { state: "ok", value: Math.round(bmr), weight: w, height: h, age: age, sex: sex, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "기초 대사율(BMR)은 대략 " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "기초대사량: " + fmtNum(r.value, 0) + " 하루 칼로리";
ctx.legendB.textContent = "가벼운 활동에 필요한 일일 요구 사항: " + fmtNum(Math.round(r.value * 1.375), 0) + " 칼로리";
ctx.bar.setAttribute("aria-label", "BMR을 표시하는 바 " + fmtNum(r.value, 0) + " 3,000개 규모로");
renderTable(ctx.breakBody, [
["휴식 중 BMR(결과)", fmtNum(r.value, 0) + " 하루 칼로리"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " 하루 칼로리"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " 하루 칼로리"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " 하루 칼로리"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "킬로그램 단위의 무게", min: 30, max: 300 }, { id: "height", label: "높이(센티미터)", min: 100, max: 250 }, { id: "age", label: "나이(세)", min: 10, max: 100 }],
"Type your weight, height, age and activity level and your daily calories appear here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var act = Number(v.activity) || 1.55;
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
var tdee = Math.round(bmr * act);
return { state: "ok", value: tdee, weight: w, height: h, age: age, sex: sex, act: act, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "일일 필요 칼로리(TDEE)는 약 " + fmtNum(r.value, 0) + " 하루 칼로리. 그게 당신이 쉬고 있는 화상이에요 " +
fmtNum(r.bmr, 0) + " 칼로리 곱하기 활동 계수 " + r.act + ". 이는 단지 가이드일 뿐 다이어트 계획이 아닙니다."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "일일 칼로리(TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "휴식중 화상(BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "일일 칼로리를 표시하는 바 " + fmtNum(r.value, 0) + " 4,000개 규모로");
renderTable(ctx.breakBody, [
["휴식중 화상(BMR)", fmtNum(r.bmr, 0) + " 하루 칼로리"],
["활동 요인", String(r.act)],
["일일 칼로리, TDEE(결과)", fmtNum(r.value, 0) + " 하루 칼로리"],
["일주일에 약 0.5kg을 감량하려면", fmtNum(r.value - 500, 0) + " 하루 칼로리"],
["천천히 체중을 늘리려면", fmtNum(r.value + 500, 0) + " 하루 칼로리"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0 }, { id: "rate", label: "연이자율", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the future value appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var n = Number(v.times) || 12;
var fv = p * Math.pow(1 + rate / 100 / n, n * years);
var eff = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: fv, principal: p, rate: rate, years: years, n: n, interest: fv - p, eff: eff };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: fmtNum(r.principal, 2) + " 성장하다 " + fmtNum(r.value, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" ~에 " + fmtNum(r.rate, 2) + "연간 %(복리) " + (r.n === 1 ? "일년에 한 번" : r.n + " 일년에 몇번") + ", 자국 통화로."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "벌어들인 이자: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "시작 금액: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "받은 이자를 표시하는 막대 " + fmtNum(r.interest, 2) + " 미래 가치에서 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["시작 금액", fmtNum(r.principal, 2)],
["이자수익", fmtNum(r.interest, 2)],
["미래 가치(결과)", fmtNum(r.value, 2)],
["연간 실질 요율", fmtPct(r.eff)]
]);
}
};
ENGINES["date"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), secondRaw = (v.second || "").trim();
if (startRaw === "" || secondRaw === "") {
return { state: "empty", message: "Pick the two dates and type the number of days, and the answer appears here \u2014 no button to press." };
}
var start = parseDate(startRaw), second = parseDate(secondRaw);
if (!start || !second) return { state: "invalid", message: "날짜 중 하나가 실제 달력 날짜가 아닙니다. 달력 상자에서 두 날짜를 모두 선택합니다." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "두 날짜 모두 1900년에서 2100년 사이여야 합니다. 해당 범위 내의 날짜를 선택하세요." };
}
var g = readNums(v, [{ id: "days", label: "일수", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + "일"; },
render: function (ctx, r) {
var betweenText = r.value + "일";
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " 일 전 " : fmtNum(r.days, 0) + " 일 후 ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "있다 " + betweenText + " 사이에 " + fmtDateLong(r.start) + " 그리고 " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " 이다 " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "날짜 사이의 일수: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "바 표시 " + betweenText + " 1년 단위로");
renderTable(ctx.breakBody, [
["두 날짜 사이의 일수(결과)", betweenText],
[fmtNum(r.days, 0) + " 일 후 " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " 일 전 " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
]);
}
};
ENGINES["discount"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "pct", label: "Discount", min: 0, max: 100 }],
"Type the price and the discount percent and the sale price appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, pct = g.values.pct;
var saved = price * pct / 100;
return { state: "ok", value: price - saved, price: price, pct: pct, saved: saved };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "판매 가격은 " + fmtNum(r.value, 2) + " 저장 후 " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% 할인된 가격 " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "판매 가격: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "당신은 다음을 저장합니다: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "판매 가격을 표시하는 바 " + fmtNum(r.value, 2) + " 정가에서 " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["정가", fmtNum(r.price, 2)],
["할인(" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["당신은 저장", fmtNum(r.saved, 2)],
["판매 가격(결과)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "첫 번째 상위 번호", min: -LIMIT, max: LIMIT }, { id: "d1", label: "첫 번째 하단 번호", min: -LIMIT, max: LIMIT }, { id: "n2", label: "두 번째 상위 번호", min: -LIMIT, max: LIMIT }, { id: "d2", label: "두 번째 하단 숫자", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "분수의 맨 아래에는 0이 있을 수 없습니다. 하단 0 숫자를 다른 숫자로 변경하세요." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "분수에는 위쪽과 아래쪽에 정수가 필요합니다. 예를 들어 1/2와 같이 정수를 입력합니다." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "0의 가치가 있는 분수로 나눌 수 없습니다. 두 번째 분수를 0이 아닌 분수로 변경합니다." };
num = n1 * d2; den = d1 * n2;
}
if (den < 0) { num = -num; den = -den; }
var a = Math.abs(num), b = Math.abs(den);
while (b !== 0) { var t = a % b; a = b; b = t; }
var gcd = a || 1;
num = num / gcd; den = den / gcd;
var dec = num / den;
return { state: "ok", value: dec, num: num, den: den, n1: n1, d1: d1, n2: n2, d2: d2, op: op };
},
format: function (r) { return (r.den === 1) ? String(r.num) : r.num + "/" + r.den; },
render: function (ctx, r) {
var opSym = { add: "+", subtract: "\u2212", multiply: "\u00d7", divide: "\u00f7" }[r.op] || "+";
var frac = (r.den === 1) ? String(r.num) : r.num + "/" + r.den;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: frac,
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (약 " + fmtNum(r.value, 2) + " 소수로)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "답변: " + frac;
ctx.legendB.textContent = "소수로: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "답변을 표시하는 바 " + frac + " 1의 몫으로");
renderTable(ctx.breakBody, [
["첫 번째 분수", r.n1 + "/" + r.d1],
["두 번째 분수", r.n2 + "/" + r.d2],
["분수 답(결과)", frac],
["소수 답", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
return { state: "ok", value: tax, salary: salary, taxable: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "귀하의 소득세는 " + fmtMoney("AUD", r.value) + " 1년 월급으로 " + fmtMoney("AUD", r.salary) +
", 청구된 공제나 상쇄 없이 해결되었습니다. 메디케어 추가 부담금은 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "면세 기준액: A$18,200";
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("AUD", r.value) + " 월급에서 " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("AUD", r.salary)],
["면세 기준액", "A$18,200"],
["소득세(결과)", fmtMoney("AUD", r.value)],
["한 달에 소득세", fmtMoney("AUD", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var gross = cents(marginalTax(salary, CA_BRACKETS));
var bpa = cents(caBpa(salary));
var credit = cents(bpa * 0.14);
var tax = caFederalTax(salary);
return { state: "ok", value: tax, salary: salary, gross: gross, bpa: bpa, credit: credit, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "귀하의 연방 소득세는 " + fmtMoney("CAD", r.value) + " 1년 월급으로 " + fmtMoney("CAD", r.salary) +
", 기본 개인금액 적립 후 " + fmtMoney("CAD", r.credit) + ". 지방세는 포함되어 있지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "연방 소득세: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "기본 개인 금액: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "연방 소득세를 표시하는 막대 " + fmtMoney("CAD", r.value) + " 월급에서 " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("CAD", r.salary)],
["크레딧 전 괄호에 대한 세금", fmtMoney("CAD", r.gross)],
["기본 개인 금액", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["연방 소득세(귀하의 결과)", fmtMoney("CAD", r.value)],
["월별 연방세", fmtMoney("CAD", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }, { id: "code", label: "세금 코드 번호", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var pa = code * 10;
if (salary > 100000) pa = Math.max(0, pa - (salary - 100000) / 2);
var taxable = Math.max(0, salary - pa);
var tax = ukTax(salary, code);
return { state: "ok", value: tax, salary: salary, code: code, pa: cents(pa), taxable: cents(taxable), monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "귀하의 소득세는 " + fmtMoney("GBP", r.value) + " 1년 월급으로 " + fmtMoney("GBP", r.salary) +
", 개인 용돈 후 " + fmtMoney("GBP", r.pa) + " 세금 코드에 " + fmtNum(r.code, 0) + "L. 국민보험은 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "소득세: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "과세 소득: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "소득세를 표시하는 막대 " + fmtMoney("GBP", r.value) + " 월급에서 " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("GBP", r.salary)],
["개인 수당", "\u2212" + fmtMoney("GBP", r.pa)],
["과세소득", fmtMoney("GBP", r.taxable)],
["소득세(결과)", fmtMoney("GBP", r.value)],
["한 달에 소득세", fmtMoney("GBP", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and pick a filing status and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var ded = US_STD_DED[status] || US_STD_DED.single;
var taxable = Math.max(0, salary - ded);
var tax = usFederalTax(salary, status);
return { state: "ok", value: tax, salary: salary, status: status, ded: ded, taxable: taxable, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "귀하의 연방 소득세는 " + fmtMoney("USD", r.value) + " 1년 월급으로 " + fmtMoney("USD", r.salary) +
", 이후 " + fmtMoney("USD", r.ded) + " 표준공제. 주세와 FICA는 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "연방 소득세: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "과세 소득: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "연방 소득세를 표시하는 막대 " + fmtMoney("USD", r.value) + " 월급에서 " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("USD", r.salary)],
["표준공제", "\u2212" + fmtMoney("USD", r.ded)],
["과세소득", fmtMoney("USD", r.taxable)],
["연방 소득세(귀하의 결과)", fmtMoney("USD", r.value)],
["월별 연방세", fmtMoney("USD", r.monthly)],
["실효세율", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "명목 연율", min: 0, max: 100 }],
"Type the nominal yearly rate and the yearly yield appears here \u2014 no button to press.");
if (!g.ok) return g;
var rate = g.values.rate;
var n = Number(v.times) || 12;
var apy = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: apy, rate: rate, n: n, grown: 100 * (1 + apy / 100) };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: "연간수익률(APY)은 " + fmtPct(r.value) + " 명목 금리에 대해 " + fmtNum(r.rate, 2) +
"%(연간 복리) " + (r.n === 1 ? "일년에 한 번" : r.n + " 일년에 몇번") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "명목 금리: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "연간 수익률을 보여주는 막대 " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["명목 연율", fmtPct(r.rate)],
["1년에 복리로 계산된 시간", String(r.n)],
["연간 수익률, APY(결과)", fmtPct(r.value)],
["1년 안에 100이 자라는 것", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "대출금액", min: 0 }, { id: "rate", label: "이자율", min: 0, max: 100 }, { id: "years", label: "기간(년)", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "귀하의 월별 지불액은 다음과 같습니다. " + fmtNum(r.value, 2) + " 대출을 위해 " + fmtNum(r.loan, 2) +
" 이상 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ~에 " + fmtNum(r.rate, 2) + "연간 %, 자국 통화로 표시됩니다."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "총 이자: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "빌린 금액: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "총 이자를 표시하는 막대 " + fmtNum(r.interest, 2) + " 지불한 총액 중에서 " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["빌린 금액", fmtNum(r.loan, 2)],
["월별 결제(결과)", fmtNum(r.value, 2)],
["총이자", fmtNum(r.interest, 2)],
["지불한 총액 " + fmtNum(r.years, 0) + " 년", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "대출금액", min: 0 }, { id: "rate", label: "이자율", min: 0, max: 100 }, { id: "years", label: "기간(년)", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var n = years * 12;
var total = pay * n;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan, country: v.country || "uk" };
},
format: function (r) {
var sym = { uk: "\u00A3", us: "$", au: "A$", ca: "C$" }[r.country] || "\u00A3";
return sym + fmtNum(r.value, 2);
},
render: function (ctx, r) {
var cur = { uk: "GBP", us: "USD", au: "AUD", ca: "CAD" }[r.country] || "GBP";
var note = {
uk: "United Kingdom \u2014 payment in pounds (\u00A3). Lender fees and insurance are not included.",
us: "USA \u2014 payment in dollars ($). Taxes, insurance and lender fees are not included.",
au: "Australia \u2014 payment in Australian dollars (A$). Lender fees and insurance are not included.",
ca: "Canada \u2014 payment in Canadian dollars (C$). Taxes, insurance and lender fees are not included."
}[r.country] || "";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(cur, r.value),
sentenceText: "귀하의 월별 지불액은 다음과 같습니다. " + fmtMoney(cur, r.value) + " 대출을 위해 " + fmtMoney(cur, r.loan) +
" 이상 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ~에 " + fmtNum(r.rate, 2) + "연간 %."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "총 이자: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "총 이자를 표시하는 막대 " + fmtMoney(cur, r.interest) + " 지불한 총액 중에서 " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["대출금액", fmtMoney(cur, r.loan)],
["월별 결제(결과)", fmtMoney(cur, r.value)],
["총이자", fmtMoney(cur, r.interest)],
["지불한 총액 " + fmtNum(r.years, 0) + " 년", fmtMoney(cur, r.total)]
]);
}
};
ENGINES["percentage-increase-decrease"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.a === 0) return { state: "zero" };
return { state: "ok", value: ((s.b - s.a) / s.a) * 100, a: s.a, b: s.b };
},
format: function (r) {
var w = r.value > 0 ? " 증가" : (r.value < 0 ? " 감소" : " 변화 없음");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "증가" : (r.value < 0 ? "감소" : "변화 없음");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "에서 " + fmtNum(r.a, 2) + " 에 " + fmtNum(r.b, 2) + " 이다 " + word + " 의 " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "새 값: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "두 값 중 더 큰 값을 기준으로 측정됨";
ctx.bar.setAttribute("aria-label", "새 값을 표시하는 막대 " + fmtNum(r.b, 2) + " 기존 가치에 비해 " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["이전 값", fmtNum(r.a, 2)],
["새로운 가치", fmtNum(r.b, 2)],
["차이(" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["변경(결과)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
]);
}
};
ENGINES["percentage-of-a-number"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
return { state: "ok", value: (s.a / 100) * s.b, a: s.a, b: s.b };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var part = r.value, rest = r.b - part;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(part, 2),
sentenceText: fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " 이다 " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "결과: " + fmtNum(part, 2);
ctx.legendB.textContent = "나머지: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "바 표시 " + fmtNum(part, 2) + " 밖으로 " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1%의 " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " (귀하의 결과)", fmtNum(part, 2)],
["남은 것 (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["정수", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "현재 절감액", min: 0 }, { id: "monthly", label: "월간 저축", min: 0 }, { id: "rate", label: "예상되는 연간 성장률", min: 0, max: 100 }, { id: "years", label: "퇴직까지 남은 기간", min: 0, allowZero: false, max: 80 }],
"Type your current savings, monthly saving, expected yearly growth and years, and the projection appears here \u2014 no button to press.");
if (!g.ok) return g;
var cur = g.values.current, mon = g.values.monthly, rate = g.values.rate, years = g.values.years;
var r = rate / 100 / 12, n = years * 12;
var growth = Math.pow(1 + r, n);
var fv = (r === 0) ? cur + mon * n : cur * growth + mon * (growth - 1) / r;
var paid = cur + mon * n;
return { state: "ok", value: fv, current: cur, monthly: mon, rate: rate, years: years, paid: paid, growth: fv - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "귀하의 저축은 가치가 있을 수 있습니다 " + fmtNum(r.value, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" 그들이 자라면 " + fmtNum(r.rate, 2) + "연간 %를 절감하면 " + fmtNum(r.monthly, 2) +
" 한 달, 자국 통화로. 성장률은 약속이 아닌 본인의 가정입니다."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "성장: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "지불 방법: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "성장을 보여주는 막대 " + fmtNum(r.growth, 2) + " 투영된 냄비 밖으로 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["현재 절감액", fmtNum(r.current, 2)],
["월간 저축", fmtNum(r.monthly, 2)],
["지불한 총액", fmtNum(r.paid, 2)],
["성장 " + fmtNum(r.rate, 2) + "연간 %", fmtNum(r.growth, 2)],
["예상되는 냄비(결과)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }, { id: "hours", label: "주당 시간", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "1년에 근무한 주 수", min: 0, allowZero: false, max: 52 }],
"Type the yearly salary, hours per week and weeks a year and the hourly rate appears here \u2014 no button to press.");
if (!g.ok) return g;
var s = g.values.salary, h = g.values.hours, w = g.values.weeks;
var hoursYear = h * w;
return { state: "ok", value: s / hoursYear, salary: s, hours: h, weeks: w, hoursYear: hoursYear };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "귀하의 시간당 요금은 " + fmtNum(r.value, 2) + " 연봉의 경우 " + fmtNum(r.salary, 2) +
" ~에 " + fmtNum(r.hours, 0) + " 일주일에 몇 시간 동안 " + fmtNum(r.weeks, 0) + " 1년에 몇 주씩, 자국 통화로."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "시간당 요금: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "연간 시간: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "시간당 요금을 표시하는 막대 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["연봉", fmtNum(r.salary, 2)],
["주당 시간", fmtNum(r.hours, 0)],
["연간 주", fmtNum(r.weeks, 0)],
["연간 시간", fmtNum(r.hoursYear, 0)],
["시간당 요율(결과)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "세금 전 가격", min: 0 }, { id: "rate", label: "판매세율", min: 0, max: 100 }],
"Type the price and the sales tax rate and the total to pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var tax = price * rate / 100;
return { state: "ok", value: price + tax, price: price, rate: rate, tax: tax };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "지불할 총액은 " + fmtNum(r.value, 2) + ": 가격 " + fmtNum(r.price, 2) + " + 판매세 " +
fmtNum(r.tax, 2) + " ~에 " + fmtNum(r.rate, 2) + "%, 자국 통화로 표시됩니다."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "판매세: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "세금 전 가격: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "판매세를 표시하는 막대 " + fmtNum(r.tax, 2) + " 전체 중에서 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["세금 전 가격", fmtNum(r.price, 2)],
["판매세율", fmtNum(r.rate, 2) + "%"],
["판매세", fmtNum(r.tax, 2)],
["지불할 총액(결과)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "목표 금액", min: 0, allowZero: false }, { id: "years", label: "절약할 수 있는 기간", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "연이자율", min: 0, max: 100 }],
"Type the target, the years and the yearly rate and the monthly amount appears here \u2014 no button to press.");
if (!g.ok) return g;
var target = g.values.target, years = g.values.years, rate = g.values.rate;
var r = rate / 100 / 12, n = years * 12;
var pmt = (r === 0) ? target / n : target * r / (Math.pow(1 + r, n) - 1);
var paid = pmt * n;
return { state: "ok", value: pmt, target: target, years: years, rate: rate, months: n, paid: paid, interest: target - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "저장 " + fmtNum(r.value, 2) + " 한 달 동안 " + fmtNum(r.months, 0) + " 도달하는데 몇 달 " +
fmtNum(r.target, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ~에 " + fmtNum(r.rate, 2) + "연간 %, 자국 통화로 표시됩니다."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "지불 날짜: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "이자가 추가됩니다: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "지불 금액을 보여주는 막대 " + fmtNum(r.paid, 2) + " 목표 밖으로 " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["목표 금액", fmtNum(r.target, 2)],
["월간 절약(결과)", fmtNum(r.value, 2)],
["개월간 절약", fmtNum(r.months, 0)],
["지불한 총액", fmtNum(r.paid, 2)],
["도중에 얻은 이자", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "그 합계가 너무 깁니다. 200자 미만으로 유지하세요." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "그 합계는 계산할 수 없습니다. " + (e && e.message ? e.message : "괄호와 기호를 확인하세요.") + " 각도는 도 단위이고 %는 퍼센트(50%는 0.5)를 의미합니다." };
}
if (!isFinite(value)) return { state: "invalid", message: "그 합계는 숫자로 표시하기에는 너무 큽니다. 더 작은 숫자를 사용해 보세요." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". 각도는 도 단위이며 답은 소수점 이하 10자리에서 반올림됩니다."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "답변: " + fmtSci(r.value);
ctx.legendB.textContent = "합계: " + r.expr;
ctx.bar.setAttribute("aria-label", "답변을 표시하는 바 " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["답변(결과)", fmtSci(r.value)],
["소수점 2자리까지 답하세요", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0 }, { id: "rate", label: "연이자율", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the total appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var interest = p * rate / 100 * years;
return { state: "ok", value: p + interest, principal: p, rate: rate, years: years, interest: interest };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "총계는 " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " 플러스 " + fmtNum(r.interest, 2) +
"단순한 이자의 " + fmtNum(r.rate, 2) + "연간 % " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", 자국 통화로."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "벌어들인 이자: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "시작 금액: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "이자를 표시하는 막대 " + fmtNum(r.interest, 2) + " 전체 중에서 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["시작 금액", fmtNum(r.principal, 2)],
["단순 이자", fmtNum(r.interest, 2)],
["총 금액(결과)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["standard-deviation"] = {
compute: function (v) {
var raw = (v.list || "").trim();
if (raw === "") {
return { state: "empty", message: "Type at least two numbers, separated by commas, and the standard deviation appears here \u2014 no button to press." };
}
var parts = raw.split(/[\s,;]+/).filter(function (s) { return s !== ""; });
if (parts.length < 2) return { state: "invalid", message: "표준편차에는 두 개 이상의 숫자가 필요합니다. 두 개 이상의 숫자를 쉼표로 구분하여 입력하세요." };
var nums = [];
for (var i = 0; i < parts.length; i++) {
var x = Number(parts[i]);
if (!isFinite(x)) return { state: "invalid", message: "\u201C" + parts[i] + "\u201D is not a number. Type numbers only, separated by commas." };
if (Math.abs(x) > LIMIT) return { state: "limit" };
nums.push(x);
}
var sum = 0, j;
for (j = 0; j < nums.length; j++) sum += nums[j];
var mean = sum / nums.length;
var sq = 0;
for (j = 0; j < nums.length; j++) sq += Math.pow(nums[j] - mean, 2);
var variance = sq / nums.length;
var sd = Math.sqrt(variance);
return { state: "ok", value: sd, nums: nums, mean: mean, variance: variance };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "당신의 표준편차 " + r.nums.length + " 숫자는 " + fmtNum(r.value, 4) +
" (인구 표준편차는 " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "표준편차: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "평균: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "표준편차를 보여주는 막대 " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["숫자는 몇 개인가요?", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["표준편차(결과)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
var levy = auLevy(salary);
var sup = cents(0.12 * salary);
var take = cents(salary - tax - levy);
return { state: "ok", value: take, salary: salary, tax: tax, levy: levy, sup: sup, monthly: take / 12 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("AUD", r.value) + " 일년 (" + fmtMoney("AUD", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("AUD", r.salary) + " 소득세와 메디케어 부과금을 제외한 금액입니다. 고용주도 비용을 지불합니다. " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "세금 및 부과금이 인하되었습니다: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("AUD", r.value) + " 월급에서 " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("AUD", r.salary)],
["소득세", "\u2212" + fmtMoney("AUD", r.tax)],
["메디케어 추가 부담금(2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["연간 실지급(결과)", fmtMoney("AUD", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("AUD", r.monthly)],
["고용주가 지급하는 퇴직연금(12%, 상위)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var fed = caFederalTax(salary);
var cpp = caCpp(salary);
var ei = caEi(salary);
var take = cents(salary - fed - cpp.total - ei);
return { state: "ok", value: take, salary: salary, fed: fed, cpp: cpp, ei: ei, monthly: take / 12 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("CAD", r.value) + " 일년 (" + fmtMoney("CAD", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("CAD", r.salary) + " 연방 소득세, CPP 및 EI 이후. 주세는 포함되지 않으며 퀘벡은 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "연방세, CPP 및 EI가 제거되었습니다. " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("CAD", r.value) + " 월급에서 " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("CAD", r.salary)],
["연방 소득세", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (두 번째 추가 기여)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["고용보험(EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["연간 실지급(결과)", fmtMoney("CAD", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }, { id: "code", label: "세금 코드 번호", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var tax = ukTax(salary, code);
var ni = ukNI(salary);
var take = cents(salary - tax - ni);
return { state: "ok", value: take, salary: salary, code: code, tax: tax, ni: ni, monthly: take / 12 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("GBP", r.value) + " 일년 (" + fmtMoney("GBP", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("GBP", r.salary) + " 소득세 및 국민보험 후, 세금 코드 " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "세금 및 국민 보험이 중단되었습니다. " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("GBP", r.value) + " 월급에서 " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("GBP", r.salary)],
["소득세", "\u2212" + fmtMoney("GBP", r.tax)],
["국민보험(1종)", "\u2212" + fmtMoney("GBP", r.ni)],
["연간 실지급(결과)", fmtMoney("GBP", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "연봉", min: 0 }],
"Type the yearly salary and pick a filing status and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var fed = usFederalTax(salary, status);
var fica = usFica(salary, status);
var take = cents(salary - fed - fica.total);
return { state: "ok", value: take, salary: salary, status: status, fed: fed, fica: fica, monthly: take / 12 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "귀하의 실손 급여는 다음과 같습니다. " + fmtMoney("USD", r.value) + " 일년 (" + fmtMoney("USD", r.monthly) +
" 한 달) 월급에서 " + fmtMoney("USD", r.salary) + " 연방 소득세 및 FICA 이후. 주세는 포함되지 않습니다."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "집에 가져가는 급여: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "세금 및 FICA 폐지: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "집에서 받을 수 있는 급여를 보여주는 바 " + fmtMoney("USD", r.value) + " 월급에서 " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["총 급여", fmtMoney("USD", r.salary)],
["연방 소득세", "\u2212" + fmtMoney("USD", r.fed)],
["사회 보장 (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["메디케어(1.45% + 해당되는 경우 추가 0.9%)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["연간 실지급(결과)", fmtMoney("USD", r.value)],
["한 달에 집에 가져갈 수 있는 급여", fmtMoney("USD", r.monthly)]
]);
}
};
ENGINES["time"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), endRaw = (v.end || "").trim();
if (startRaw === "" || endRaw === "") {
return { state: "empty", message: "Pick the start and end times and the time between them appears here \u2014 no button to press." };
}
var start = parseTime(startRaw), end = parseTime(endRaw);
if (start === null || end === null) return { state: "invalid", message: "시간 중 하나가 유효하지 않습니다. 시는 0~23까지, 분은 0~59까지 실행됩니다." };
var g = readNums(v, [{ id: "hours", label: "더하거나 뺄 시간", min: 0, max: 23 }, { id: "minutes", label: "더하거나 빼는 시간(분)", min: 0, max: 59 }],
"Type the hours and minutes to add or subtract as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var dur = end - start;
if (dur < 0) dur += 1440;
var addMin = g.values.hours * 60 + g.values.minutes;
var dir = v.direction || "add";
var shifted = (dir === "subtract") ? start - addMin : start + addMin;
return { state: "ok", value: dur, start: start, end: end, addMin: addMin, dir: dir, shifted: shifted };
},
format: function (r) { return fmtDuration(r.value); },
render: function (ctx, r) {
var durText = fmtDuration(r.value);
var shiftLabel = (r.dir === "subtract" ? "마이너스 " : "플러스 ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "사이의 시간 " + fmtClock(r.start) + " 그리고 " + fmtClock(r.end) + " 이다 " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " 이다 " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "두 시간 사이의 시간: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "바 표시 " + durText + " 하루 종일");
renderTable(ctx.breakBody, [
["두 시간 사이의 시간(결과)", durText],
[fmtClock(r.start) + " 플러스 " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " 마이너스 " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "청구서 총액", min: 0 }, { id: "tip", label: "팁 비율", min: 0, max: 100 }, { id: "people", label: "인원수", min: 1, allowZero: false, max: 100 }],
"Type the bill, the tip percent and the number of people and each share appears here \u2014 no button to press.");
if (!g.ok) return g;
var bill = g.values.bill, tipPct = g.values.tip, people = g.values.people;
var tipAmt = bill * tipPct / 100;
var total = bill + tipAmt;
var each = total / people;
return { state: "ok", value: each, bill: bill, tipPct: tipPct, people: people, tipAmt: tipAmt, total: total, tipEach: tipAmt / people };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "각각의 " + fmtNum(r.people, 0) + " 사람들은 돈을 지불한다 " + fmtNum(r.value, 2) + ": 청구서 " + fmtNum(r.bill, 2) +
" 게다가 팁 " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%)는 " + fmtNum(r.total, 2) + " 전체적으로 귀하의 통화로 표시됩니다."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "각 사람이 지불하는 비용: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "팁: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "팁을 보여주는 바 " + fmtNum(r.tipAmt, 2) + " 전체 중에서 " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["팁(" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["지불할 총액", fmtNum(r.total, 2)],
["인원수", fmtNum(r.people, 0)],
["각 사람이 지불합니다(결과)", fmtNum(r.value, 2)],
["1인당 팁", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "부가가치세율", min: 0, max: 100 }],
"Type the price and the VAT rate and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var mode = v.mode || "add";
var net, vat, gross;
if (mode === "remove") {
gross = price; net = price / (1 + rate / 100); vat = gross - net;
return { state: "ok", value: net, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
}
net = price; vat = price * rate / 100; gross = net + vat;
return { state: "ok", value: gross, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var sentence = (r.mode === "remove")
? "부가세 제외 가격은 " + fmtNum(r.net, 2) + ": VAT 내부 " + fmtNum(r.gross, 2) + " ~에 " + fmtNum(r.rate, 2) + "%는 " + fmtNum(r.vat, 2) + "."
: "VAT가 포함된 가격은 " + fmtNum(r.gross, 2) + ": 부가가치세 " + fmtNum(r.vat, 2) + " ~에 " + fmtNum(r.rate, 2) + "% 켜짐 " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "부가가치세: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "순 가격: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "VAT를 표시하는 막대 " + fmtNum(r.vat, 2) + " 총 가격에서 " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["순 가격(VAT 별도)", fmtNum(r.net, 2)],
["부가가치세 " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["총 가격(VAT 포함)", fmtNum(r.gross, 2)]
]);
}
};
ENGINES["what-percent"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.b === 0) return { state: "zero" };
return { state: "ok", value: (s.a / s.b) * 100, a: s.a, b: s.b };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: fmtNum(r.a, 2) + " 이다 " + fmtPct(r.value) + " 의 " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "부분: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "나머지 전체: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "바 표시 " + fmtNum(r.a, 2) + " ~로 " + fmtPct(r.value) + " 의 " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["정수", fmtNum(r.b, 2)],
["비중(결과)", fmtPct(r.value)],
["나머지 전체(" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "주식 수", min: 0, allowZero: false }, { id: "price", label: "주가", min: 0, allowZero: false }, { id: "div", label: "주당 연간 배당금", min: 0 }, { id: "divgrowth", label: "연간 배당 성장률", min: -90, max: 100 }, { id: "pricegrowth", label: "연간 주가 성장률", min: -90, max: 100 }, { id: "years", label: "연수", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "배당세율", min: 0, max: 100 }],
          "주식 수, 가격, 배당금, 연수를 입력하면 전망이 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201C연수\u201D는 온전한 연수여야 합니다. 여기의 배당금은 연 1회 지급되기 때문입니다. 정수를 입력하세요." };
        }
        var reinvest = (v.reinvest || "reinvest") !== "cash";
        var startShares = shares, startPrice = price, startValue = shares * price;
        var totalDiv = 0, finalYearDiv = 0, rows = [];
        for (var y = 1; y <= years; y++) {
          var gross = shares * div;
          var net = gross * (1 - tax / 100);
          totalDiv += net;
          finalYearDiv = gross;
          if (reinvest) shares += net / price;
          rows.push({ year: y, gross: gross, net: net, sharesEnd: shares });
          div *= (1 + dg / 100);
          price *= (1 + pg / 100);
        }
        var endValue = shares * price;
        var yoc = startValue > 0 ? finalYearDiv / startValue * 100 : 0;
        return { state: "ok", value: endValue, startShares: startShares, startPrice: startPrice, startValue: startValue,
                 endShares: shares, endPrice: price, totalDiv: totalDiv, finalYearDiv: finalYearDiv, yoc: yoc,
                 years: years, reinvest: reinvest, tax: tax, rows: rows };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: fmtNum(r.startShares, 2) + " 주를 " + fmtNum(r.startValue, 2) + " 에 사면 가치는 " + fmtNum(r.value, 2) +
            " (기간 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "년", "년") + " 년), 그 과정에서 " + fmtNum(r.totalDiv, 2) +
            " 의 세후 배당금을 본인의 통화로 지급합니다. 배당금과 가격은 본인의 가정이므로 약속이 아닙니다."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "가치 증가: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "시작 가치: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "가치 증가 " + fmtNum(growth, 2) + " 를 최종 가치 " + fmtNum(r.value, 2));
        var rows = [
          ["시작 가치 (" + fmtNum(r.startShares, 2) + " 주, " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["받은 배당금 합계 (세후)", fmtNum(r.totalDiv, 2)],
          ["종료 시 주식 수", fmtNum(r.endShares, 2)],
          ["종료 시 주가", fmtNum(r.endPrice, 2)],
          ["최종 포트폴리오 가치 (내 결과)", fmtNum(r.value, 2)],
          ["마지막 해의 배당 수입 (세전)", fmtNum(r.finalYearDiv, 2)],
          ["취득원가 수익률 (마지막 해 배당금 \u00F7 시작 가치)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["" + row.year + "년차 배당금 (세후)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "주당 연간 배당금", min: 0 }, { id: "price", label: "주가", min: 0, allowZero: false }],
          "주당 연간 배당금과 주가를 입력하면 수익률이 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var div = g.values.div, price = g.values.price;
        var y = div / price * 100;
        return { state: "ok", value: y, div: div, price: price, yearly100: div * 100, monthly100: div * 100 / 12 };
      },
      format: function (r) { return fmtPct(r.value); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtPct(r.value),
          sentenceText: "배당금 " + fmtNum(r.div, 2) + ", 주가 " + fmtNum(r.price, 2) +
            " 인 주식의 배당수익률은 " + fmtPct(r.value) + " 입니다. 100주는 연간 " + fmtNum(r.yearly100, 2) +
            ", 월 약 " + fmtNum(r.monthly100, 2) + " 을 본인의 통화로 지급합니다."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "배당수익률: " + fmtPct(r.value);
        ctx.legendB.textContent = "주가: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "배당수익률 " + fmtPct(r.value) + " 를 10%까지의 척도로 보여주는 막대");
        var rows = [
          ["주당 연간 배당금", fmtNum(r.div, 2)],
          ["주가", fmtNum(r.price, 2)],
          ["배당수익률 (내 결과)", fmtPct(r.value)],
          ["100주로부터의 연간 배당금", fmtNum(r.yearly100, 2)],
          ["100주로부터의 평균 월 수입", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["수익률 " + target + "%에 필요한 주당 배당금 (이 가격)", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "배당 금액", min: 0, allowZero: false }],
          "배당 금액을 입력하고 국가와 세율을 선택하면 세금이 여기에 나타납니다 \u2014 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var amount = g.values.amount;
        var country = (v.country || "us") === "ca" ? "ca" : "us";
        if (country === "us") {
          var rate = Number(v.usrate) || 0;
          var qualified = (v.ustype || "qualified") !== "nonqualified";
          var base = amount * rate / 100;
          var niit = (v.niit || "no") === "yes" ? amount * 0.038 : 0;
          var tax = base + niit;
          return { state: "ok", value: tax, country: country, amount: amount, tax: tax, after: amount - tax,
                   rate: rate, qualified: qualified, niit: niit };
        }
        var eligible = String(v.catype || "eligible") !== "noneligible";
        var crate = Number(v.carate) || 0;
        var factor = eligible ? 1.38 : 1.15;
        var taxable = amount * factor;
        var fed = taxable * crate / 100;
        var credit = taxable * (eligible ? 0.150198 : 0.090301);
        var net = Math.max(0, fed - credit);
        return { state: "ok", value: net, country: country, amount: amount, tax: net, after: amount - net,
                 eligible: eligible, crate: crate, taxable: taxable, fed: fed, credit: credit };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var rows;
        if (r.country === "us") {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "미국 연방세: 배당금 " + fmtNum(r.amount, 2) + " " + (r.qualified ? "적격" : "비적격") +
              ", 세율 " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", 여기에 3.8% 순투자소득세" : "") +
              " 에서 세금은 " + fmtNum(r.tax, 2) + ", 세후 남는 금액은 " + fmtNum(r.after, 2) + ", 미국 달러입니다. 주세는 포함되지 않습니다."
          });
          rows = [
            ["배당 금액", fmtNum(r.amount, 2)],
            ["배당 유형", r.qualified ? "적격" : "비적격"],
            ["선택한 연방 세율", fmtPct(r.rate)],
            ["그 세율에서의 연방세", fmtNum(r.amount * r.rate / 100, 2)],
            ["순투자소득세 (3.8%)", fmtNum(r.niit, 2)],
            ["연방세 합계 (내 결과)", fmtNum(r.tax, 2)],
            ["세후 남은 배당금", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "캐나다 연방세: 배당금 " + fmtNum(r.amount, 2) + " " + (r.eligible ? "적격" : "비적격") +
              ", 연방 한계세율 " + fmtNum(r.crate, 2) + "%에서 세금은 " + fmtNum(r.tax, 2) +
              " (연방 배당세액공제 후), 세후 남는 금액은 " + fmtNum(r.after, 2) + ", 캐나다 달러입니다. 주세와 주 공제는 포함되지 않습니다."
          });
          rows = [
            ["배당 금액", fmtNum(r.amount, 2)],
            ["배당 유형", r.eligible ? "적격" : "비적격"],
            ["그로스업 금액 (과세 대상)", fmtNum(r.taxable, 2)],
            ["공제 전 연방세", fmtNum(r.fed, 2)],
            ["연방 배당세액공제", "\u2212" + fmtNum(r.credit, 2)],
            ["순연방세 (내 결과)", fmtNum(r.tax, 2)],
            ["연방세 후 남은 배당금", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "세금: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "남는 금액: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "세금 " + fmtNum(r.tax, 2) + " 를 배당금 " + fmtNum(r.amount, 2));
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var countryEl = ctx.inputs.country;
        if (!countryEl) return;
        var groups = { us: ["ustype", "usrate", "niit"], ca: ["catype", "carate"] };
        var sync = function () {
          var c = countryEl.value === "ca" ? "ca" : "us";
          ["us", "ca"].forEach(function (k) {
            groups[k].forEach(function (id) {
              var el = ctx.inputs[id];
              if (!el) return;
              var wrap = el.closest ? el.closest(".field") : null;
              if (wrap) wrap.style.display = (k === c) ? "" : "none";
            });
          });
        };
        countryEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };
    ENGINES["boat-loan"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "보트 가격", min: 0, allowZero: false },
          { id: "down", label: "계약금", min: 0 },
          { id: "years", label: "대출 기간(년)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "이자율(APR)", min: 0, max: 40 }
        ], "보트 가격, 계약금, 기간, 금리를 입력하면 월 상환액이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“대출 기간(년)”은 5나 10 같은 정수 년수여야 합니다. 정수를 입력해 주세요." };
        if (down >= price) return { state: "invalid", message: "계약금은 보트 가격보다 적어야 합니다. 그렇지 않으면 빌릴 금액이 남지 않습니다. 더 적은 계약금을 입력해 주세요." };
        if (price > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var s = amortSchedule(loan, apr, years);
        var totalPayments = s.payment * years * 12;
        return { state: "ok", value: s.payment, price: price, down: down, loan: loan, years: years, apr: apr,
                 totalInterest: s.totalInterest, totalPayments: totalPayments, totalCost: down + totalPayments, yearly: s.yearly };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "" + fmtNum(r.loan, 2) + "을 " + r.years + pluralWord(r.years, "년 동안 ", "년 동안 ") + "" + fmtNum(r.apr, 2) + "% 금리로 빌리면 월 상환액은 " + fmtNum(r.value, 2) + "입니다. 이자만 해도 " + fmtNum(r.totalInterest, 2) + "가 되어, 계약금을 포함한 총 비용은 " + fmtNum(r.totalCost, 2) + "입니다."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "이자: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "상환 완료: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "이자가 대출 기관에 지불하는 전체 금액의 " + fmtNum(ipct, 1) + "퍼센트를 차지함을 보여주는 막대");
        var rows = [
          ["보트 가격", fmtNum(r.price, 2)],
          ["계약금", fmtNum(r.down, 2)],
          ["대출 금액", fmtNum(r.loan, 2)],
          ["월 상환액(결과)", fmtNum(r.value, 2)],
          ["대출 기간 동안의 총 이자", fmtNum(r.totalInterest, 2)],
          ["총 상환액", fmtNum(r.totalPayments, 2)],
          ["계약금을 포함한 총 비용", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["연도별 잔액 " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "구매 금액", min: 0, allowZero: false },
          { id: "rate", label: "이자율", min: 0, max: 20 },
          { id: "years", label: "보유 기간(년)", min: 0, allowZero: false, max: 30 }
        ], "시리즈를 선택하고 금액, 금리, 보유 기간을 입력하면 가치가 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“보유 기간(년)”은 0.5년 단위(0.5, 1, 1.5, 2 …)여야 합니다. 저축 채권의 이자는 6개월마다 추가되기 때문입니다. 조정해 주세요." };
        if (amount > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var value = amount * Math.pow(1 + rate / 200, per);
        var guaranteed = false;
        if (series === "ee" && years >= 20 && value < amount * 2) { value = amount * 2; guaranteed = true; }
        var redeem = value, penalty = 0;
        if (years < 5) {
          redeem = amount * Math.pow(1 + rate / 200, Math.max(0, per - 0.5));
          if (series === "ee" && years >= 20) redeem = value;
          penalty = value - redeem;
        }
        return { state: "ok", value: value, amount: amount, rate: rate, years: years, series: series,
                 interest: value - amount, redeem: redeem, penalty: penalty, guaranteed: guaranteed };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var name = r.series === "ee" ? " Series EE" : " Series I";
        var sentence = "" + fmtNum(r.amount, 2) + " " + name + " 채권이 " + fmtNum(r.rate, 2) + "% 금리로 " + fmtNum(r.value, 2) + "(" + fmtSci(r.years) + pluralWord(r.years, "년 후)", "년 후)") + "가 되며, 그중 " + fmtNum(r.interest, 2) + "가 이자입니다.";
        if (r.guaranteed) sentence += " 이 수치는 금리만으로는 도달할 수 없기 때문에, 시리즈 EE 채권이 20년 시점에 구매 가격의 최소 두 배 가치가 된다는 재무부의 보장이 적용되었습니다.";
        if (r.penalty > 0) sentence += " 5년 미만에 현금화하면 마지막 3개월분의 이자를 잃어, " + fmtNum(r.redeem, 2) + "가 됩니다.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "얻은 이자: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "투자한 금액: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "이자가 채권 가치의 " + fmtNum(ipct, 1) + "퍼센트를 차지함을 보여주는 막대");
        var rows = [
          ["채권 시리즈", name],
          ["구매 금액", fmtNum(r.amount, 2)],
          ["사용된 금리", fmtNum(r.rate, 2) + "%"],
          ["보유 기간(년)", fmtSci(r.years)],
          ["얻은 이자", fmtNum(r.interest, 2)],
          ["현재 가치(결과)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20년 두 배 보장 적용됨", "예 — 가치가 다음으로 상향되었습니다: " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["오늘 현금화할 경우의 가치(3개월분 이자 몰수)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "주택 가격", min: 0, allowZero: false },
          { id: "down", label: "계약금", min: 0 },
          { id: "income", label: "자영업 소득(2년 평균)", min: 0, allowZero: false },
          { id: "debts", label: "월 부채", min: 0 },
          { id: "rate", label: "이자율", min: 0, max: 30 },
          { id: "years", label: "대출 기간(년)", min: 0, allowZero: false, max: 40 }
        ], "주택 가격, 계약금, 평균 자영업 소득, 부채, 금리, 기간을 입력하면 상환액과 비율이 여기에 표시됩니다 — 버튼을 누를 필요가 없습니다.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“대출 기간(년)”은 15나 30 같은 정수 년수여야 합니다. 정수를 입력해 주세요." };
        if (down >= price) return { state: "invalid", message: "계약금은 주택 가격보다 적어야 합니다. 그렇지 않으면 빌릴 금액이 남지 않습니다. 더 적은 계약금을 입력해 주세요." };
        if (price > LIMIT || income > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var pmt = monthlyPayment(loan, rate, years);
        var mi = income / 12;
        var front = pmt / mi * 100, back = (pmt + debts) / mi * 100;
        var maxPmt = Math.min(0.28 * mi, 0.43 * mi - debts);
        if (maxPmt < 0) maxPmt = 0;
        var maxLoan = 0;
        if (maxPmt > 0) {
          if (rate === 0) maxLoan = maxPmt * years * 12;
          else { var mr = rate / 100 / 12, n = years * 12; maxLoan = maxPmt * (1 - Math.pow(1 + mr, -n)) / mr; }
        }
        return { state: "ok", value: pmt, price: price, down: down, loan: loan, income: income, debts: debts,
                 rate: rate, years: years, mi: mi, front: front, back: back, maxPmt: maxPmt,
                 maxLoan: maxLoan, maxPrice: maxLoan + down, within: pmt <= maxPmt + 1e-9 };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var verdict = r.within
          ? "이 상환액은 대출 기관이 일반적으로 사용하는 28/43 가이던스 범위 안에 있습니다."
          : "이 상환액은 대출 기관이 일반적으로 사용하는 28/43 가이던스를 초과합니다 — 이 수치에서 가이던스 내 최대 상환액은 " + fmtNum(r.maxPmt, 2) + "이며, 계약금과 합하면 약 " + fmtNum(r.maxPrice, 2) + "의 주택까지 가능합니다.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "" + fmtNum(r.loan, 2) + "에 대한 상환액은 " + fmtNum(r.rate, 2) + "% 금리, " + r.years + "년 기간으로 월 " + fmtNum(r.value, 2) + "입니다. 평균 월 소득 " + fmtNum(r.mi, 2) + "에 대해 선행 비율은 " + fmtNum(r.front, 2) + "%이고 후행 비율은 " + fmtNum(r.back, 2) + "%입니다. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "후행 비율: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "일반적인 가이던스 한도: 43%";
        ctx.bar.setAttribute("aria-label", "후행 비율 " + fmtNum(r.back, 2) + "퍼센트(가이던스 한도 43퍼센트와 비교)를 보여주는 막대");
        renderTable(ctx.breakBody, [
          ["주택 가격", fmtNum(r.price, 2)],
          ["계약금", fmtNum(r.down, 2)],
          ["대출 금액", fmtNum(r.loan, 2)],
          ["월 상환액(결과)", fmtNum(r.value, 2)],
          ["평균 월 소득(2년 평균 ÷ 12)", fmtNum(r.mi, 2)],
          ["선행 비율(상환액만)", fmtNum(r.front, 2) + "%"],
          ["후행 비율(상환액 + 부채)", fmtNum(r.back, 2) + "%"],
          ["28/43 가이던스 내 최대 상환액", fmtNum(r.maxPmt, 2)],
          ["가이던스 내에서 가장 비싼 주택(계약금 포함)", fmtNum(r.maxPrice, 2)],
          ["28/43 가이던스 범위 안인가요?", r.within ? "예" : "아니요"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "위에 식을 입력하세요 — 예: 36/48, 7/4, 12:18, 2x+3x — 그러면 간소화된 형태가 여기에 표시됩니다. 먼저 식의 종류를 선택하세요." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 분수가 아닙니다. 36/48처럼 정수를 사용한 분자/분모 형태를 사용하세요." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "분수의 분모는 0이 될 수 없습니다 — 0으로 나누는 것은 답이 없습니다. 분모의 숫자를 변경해 주세요." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("" + Math.abs(num) + "와 " + den + "의 최대공약수는 " + d + "입니다.");
          if (d > 1) steps.push("분자와 분모를 " + d + "로 나눕니다: " + num + " \u00F7 " + d + " = " + rn + ", " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("분자와 분모는 1보다 큰 공약수를 공유하지 않으므로, 이 분수는 이미 가장 간단한 형태입니다.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "분수";
          } else {
            kindLabel = "대분수";
            if (rd === 1) { result = String(rn); steps.push("분모가 분자를 정확히 나누므로, 답은 정수 " + rn + "입니다."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("분자가 분모보다 작으므로, 그대로 진분수가 됩니다: " + result + "입니다."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("" + rn + "를 " + rd + "로 나누면: 몫은 " + whole + "이고 나머지는 " + rem + "가 되어, 대분수는 " + result + "입니다.");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 비율이 아닙니다. 12:18처럼 a:b 형태를 사용하세요." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 비율이 아닙니다. a:b의 양쪽 모두 12:18처럼 숫자여야 합니다." };
          if (b === 0) return { state: "invalid", message: "비율의 두 번째 숫자는 0이 될 수 없습니다. 변경해 주세요." };
          if (a < 0 || b < 0) return { state: "invalid", message: "이 비율 도구는 양수로 작동합니다. 마이너스 기호를 제거해 주세요." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("소수점을 없애기 위해 양쪽에 " + scale + "를 곱합니다: " + ai + ":" + bi + ".");
          steps.push("" + ai + "와 " + bi + "의 최대공약수는 " + g2 + "입니다.");
          if (g2 > 1) steps.push("양쪽을 " + g2 + "로 나눕니다: " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + ", " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "비율";
        } else {
          kindLabel = "대수";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 대수 분수가 아닙니다. 6x/9처럼 정수 위에 항이 있는 형태를 사용하세요." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "분수의 분모는 0이 될 수 없습니다. 변경해 주세요." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "이 도구는 정수 계수를 간소화합니다. 변수 앞에 정수를 사용해 주세요." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("" + ci + "와 " + dn + "의 최대공약수는 " + gg + "입니다.");
            if (gg > 1) steps.push("계수와 분모를 " + gg + "로 나눕니다: " + ci + " \u00F7 " + gg + " = " + (ci / gg) + ", " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 식이 아닙니다. 2x+3x나 10x-4x 같은 항을 사용하세요." };
            var groups = {}, order = [], bad = null;
            for (i = 0; i < tokens.length; i++) {
              var tk = tokens[i], sign = 1;
              if (tk.charAt(0) === "+") tk = tk.slice(1);
              else if (tk.charAt(0) === "-") { sign = -1; tk = tk.slice(1); }
              var mm = tk.match(/^(\d+(?:\.\d+)?)?([a-zA-Z]*)$/);
              if (!mm || (mm[1] === undefined && mm[2] === "")) { bad = tokens[i]; break; }
              var cf = mm[1] === undefined || mm[1] === "" ? 1 : parseFloat(mm[1]);
              var key = mm[2] || "";
              if (!(key in groups)) { groups[key] = 0; order.push(key); }
              groups[key] += sign * cf;
            }
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "”는 이 도구가 읽을 수 있는 식이 아닙니다. 2x+3x, 10x-4x, 3x+2y 같은 간단한 항을 사용하세요 — 항당 변수 하나, 괄호나 거듭제곱은 없습니다." };
            var keys = order.filter(function (k) { return Math.abs(groups[k]) > 1e-12; });
            keys.sort(function (x, y) { if (x === "") return 1; if (y === "") return -1; return x < y ? -1 : 1; });
            if (!keys.length) result = "0";
            else {
              result = keys.map(function (k, ix) {
                var c = groups[k], ac = Math.abs(c);
                var term = k === "" ? fmtSci(ac) : (ac === 1 ? k : fmtSci(ac) + k);
                if (ix === 0) return (c < 0 ? "-" : "") + term;
                return (c < 0 ? " - " : " + ") + term;
              }).join("");
            }
            var combined = order.filter(function (k) { return true; }).length;
            steps.push("동류항을 묶습니다 — 변수 부분이 정확히 같은 항들입니다.");
            steps.push("각 그룹 내의 계수를 더하고 변수 부분은 그대로 유지합니다.");
            if (keys.length < combined) steps.push("합이 0이 되는 그룹은 완전히 사라집니다.");
          }
          barPct = 100;
        }
        return { state: "ok", value: result, result: result, steps: steps, barPct: barPct, kindLabel: kindLabel, typed: raw };
      },
      format: function (r) { return r.result; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.result,
          sentenceText: r.typed + "를 간소화하면 " + r.result + "가 됩니다. 아래 단계는 정확히 어떻게 거기에 도달하는지 보여줍니다 — 반올림하거나 숨긴 부분은 없습니다."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "간소화 결과: " + r.result;
        ctx.legendB.textContent = "입력한 식: " + r.typed;
        ctx.bar.setAttribute("aria-label", "가장 간단한 결과 " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["단계 " + (ix + 1), s]; });
        rows.push([r.kindLabel + " (가장 간단한 형태, 결과)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };



ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0 }, { id: "contribution", label: "연간 납입액", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "가정한 연간 지수 수익률", min: -100, max: 100 }, { id: "cap", label: "Cap", min: 0, max: 100 }, { id: "floor", label: "Floor", min: 0, max: 100 }, { id: "participation", label: "참여율", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, 년 and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "플로어는 캡보다 높을 수 없습니다. 플로어를 낮추거나 캡을 높이면 예시가 여기에 나타납니다." };
        var credited = Math.min(cap, Math.max(floor, idx * part / 100));
        var fullYears = Math.floor(years), frac = years - fullYears;
        var bal = p, paidIn = p, y;
        for (y = 0; y < fullYears; y++) { bal = bal * (1 + credited / 100) + contrib; paidIn += contrib; }
        if (frac > 0) { bal = bal * (1 + credited / 100 * frac) + contrib * frac; paidIn += contrib * frac; }
        return { state: "ok", value: bal, principal: p, contrib: contrib, years: years, credited: credited, paidIn: paidIn, growth: bal - paidIn };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "적립 이율 " + fmtPct(r.credited) + " 연간, " + fmtNum(r.principal, 2) + " 더하기 " + fmtNum(r.contrib, 2) +
            " 연간이 성장하여 " + fmtNum(r.value, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". 이것은 지수 적립이 어떻게 작동하는지에 대한 예시입니다 — 보험 견적도 보험 조언도 아닙니다."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "적립된 성장분: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "넣은 돈: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "적립된 성장분을 표시하는 막대 " + fmtNum(r.growth, 2) + " 최종 가치에서 " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["시작 금액", fmtNum(r.principal, 2)],
          ["추가된 납입액", fmtNum(r.paidIn - r.principal, 2)],
          ["넣은 총액", fmtNum(r.paidIn, 2)],
          ["적립된 성장분", fmtNum(r.growth, 2)],
          ["매년 적립 이율", fmtPct(r.credited)],
          ["최종 가치(결과)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "목표 미래 가치", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "연이자율", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0, allowZero: false }, { id: "rate", label: "연이자율", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "이율이 0이면 돈이 절대 늘어나지 않으므로 시간을 계산할 수 없습니다. 0보다 큰 이율을 입력하세요." };
        if (fv <= p) return { state: "invalid", message: "목표가 시작 금액보다 높지 않으므로 계산할 성장 시간이 없습니다. 시작 금액보다 높은 목표를 입력하세요." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "일년에 한 번" : r.n + " 일년에 몇번";
        var sentence;
        if (r.mode === "principal") {
          sentence = "도달하려면 " + fmtNum(r.fv, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ~에 " + fmtPct(r.rate) +
            " 연간, 복리는 " + nText + ", 시작해야 하는 금액은 " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " 성장하다 " + fmtNum(r.fv, 2) + " 안으로 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " 연간 이율이 다음인 경우에만 " + fmtPct(r.rate) + ", 복리는 " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " 필요합니다 " + fmtNum(r.years, 2) + " 년이 성장하여 " + fmtNum(r.fv, 2) + " ~에 " + fmtPct(r.rate) +
            " 연간, 복리는 " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "시작 금액(결과): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "목표 미래 가치: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "시작 금액을 표시하는 막대 " + fmtNum(r.principal, 2) + " 목표 미래 가치에서 " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "필요한 성장: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "시작 금액: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "필요한 성장을 표시하는 막대 " + fmtNum(r.fv - r.principal, 2) + " 목표 미래 가치에서 " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["목표 미래 가치", fmtNum(r.fv, 2)],
          ["시작 금액" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["연간 이율" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Years" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["복리", r.n === 1 ? "1년에 한 번" : r.n + " 일년에 몇번"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "시작 금액", min: 0 }, { id: "rate", label: "연이자율", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "기간마다 인출하는 금액", min: 0 }],
          "Type the starting amount, yearly rate, 년 and the amount you take out and the balance left appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, rate = g.values.rate, years = g.values.years, w = g.values.withdrawal;
        var n = Number(v.times) || 12;
        var i = rate / 100 / n, periods = Math.round(n * years);
        var bal = p, totW = 0, totI = 0, depPeriod = 0, k, interest, taken;
        for (k = 1; k <= periods; k++) {
          interest = bal * i; bal += interest; totI += interest;
          taken = Math.min(w, bal); bal -= taken; totW += taken;
          if (bal <= 0) { bal = 0; depPeriod = k; break; }
        }
        return { state: "ok", value: bal, principal: p, rate: rate, years: years, n: n, withdrawal: w, totW: totW, totI: totI, depPeriod: depPeriod, periods: periods };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var freq = r.n === 1 ? "매년" : r.n === 2 ? "반기마다" : r.n === 4 ? "분기마다" : r.n === 12 ? "매달" : "기간마다";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " ~에 " + fmtPct(r.rate) + " 연간, 인출은 " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", 소진되는 해는 " + Math.ceil(r.depPeriod / r.n) + " \u2014 그 이후에는 인출할 것이 남지 않습니다. 총 인출액은 " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " ~에 " + fmtPct(r.rate) + " 연간, 인출은 " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", 남습니다 " + fmtNum(r.value, 2) + " 후 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". 인출한 금액은 " + fmtNum(r.totW, 2) + " 그동안.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "벌어들인 이자: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "시작 금액: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "받은 이자를 표시하는 막대 " + fmtNum(r.totI, 2) + " 시작 금액에 대해 " + fmtNum(r.principal, 2));
        var rows = [
          ["시작 금액", fmtNum(r.principal, 2)],
          ["이자수익", fmtNum(r.totI, 2)],
          ["인출한 총액", fmtNum(r.totW, 2)],
          ["최종 잔액(결과)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["돈이 소진됨", "년차 " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "나이(년)", min: 10, max: 100 }, { id: "weight", label: "몸무게(킬로그램)", min: 30, max: 300 }, { id: "height", label: "키(센티미터)", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201C체지방\u201D은 1에서 70 사이의 백분율이거나 칸을 비워 두어야 합니다. 수치를 확인하고 다시 시도하세요." };
        }
        var c = 10 * w + 6.25 * h + (sex === "female" ? -161 : 5);
        var bmr, method;
        if (bf !== null) { bmr = 370 + 21.6 * (w * (1 - bf / 100)); method = "katch"; }
        else { bmr = c - 5 * age; method = "msj"; }
        var rawAge = (c - bmr) / 5;
        var met = roundHalfUp(Math.max(10, Math.min(90, rawAge)), 0);
        return { state: "ok", value: met, bmr: bmr, age: age, sex: sex, bf: bf, method: method, weight: w, height: h };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var diff = r.value - r.age;
        var diffText = diff === 0 ? "실제 나이와 같음" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " 년 " : " 년 ") + (diff > 0 ? "실제 나이보다 많음" : "실제 나이보다 어림");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "귀하의 휴식 시 소모량(BMR)은 약 " + fmtNum(r.bmr, 0) + " 칼로리/일입니다. Mifflin-St Jeor 나이 곡선에서 그것은 다음 나이의 소모량입니다 " +
            fmtNum(r.value, 0) + "세, 귀하의 체형으로, 따라서 대사 나이는 약 " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". 이것은 추정치일 뿐이며 의학적 측정이 아닙니다."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "대사 나이: " + fmtNum(r.value, 0) + " 년";
        ctx.legendB.textContent = "귀하의 실제 나이: " + fmtNum(r.age, 0) + " 년";
        ctx.bar.setAttribute("aria-label", "대사 나이를 표시하는 막대 " + fmtNum(r.value, 0) + " 90년까지의 척도에서");
        renderTable(ctx.breakBody, [
          ["귀하의 실제 나이", fmtNum(r.age, 0) + " 년"],
          ["휴식 시 소모량(BMR)", fmtNum(r.bmr, 0) + " 칼로리/일"],
          ["BMR 방법", r.method === "katch" ? "Katch-McArdle(체지방 사용)" : "Mifflin-St Jeor 방정식"],
          ["대사 나이(결과)", fmtNum(r.value, 0) + " 년"],
          ["실제 나이와 비교", diff === 0 ? "같음" : Math.abs(diff) + (Math.abs(diff) === 1 ? " 년 " : " 년 ") + (diff > 0 ? "많음" : "어림")]
        ]);
      }
    };
