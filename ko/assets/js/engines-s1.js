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
return r.years + (r.years === 1 ? " 년, " : " 년, ") + r.months + (r.months === 1 ? " 달, " : " 개월, ") + r.days + (r.days === 1 ? " 일" : " 일");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " 년, " : " 년, ") + r.months + (r.months === 1 ? " 달, " : " 개월, ") + r.days + (r.days === 1 ? " 일" : " 일");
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
format: function (r) { return r.value + (r.value === 1 ? " 일" : " 일"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " 일" : " 일");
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
var w = r.value > 0 ? " 증가하다" : (r.value < 0 ? " 감소하다" : " 변화 없음");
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
