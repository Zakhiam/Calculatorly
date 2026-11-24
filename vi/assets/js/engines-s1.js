ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Một trong các ngày không phải ngày lịch thực. Hãy chọn cả hai ngày từ ô lịch." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Ngày sinh phải từ năm 1900 trở đi. Vui lòng chọn ngày sau đó." };
if (asof < dob) return { state: "invalid", message: "Ngày sinh sau ngày bạn đang đo tới. Hãy chọn ngày sinh vào hoặc trước ngày đó." };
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
return r.years + (r.years === 1 ? " năm, " : " năm, ") + r.months + (r.months === 1 ? " tháng, " : " tháng, ") + r.days + (r.days === 1 ? " ngày" : " ngày");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " năm, " : " năm, ") + r.months + (r.months === 1 ? " tháng, " : " tháng, ") + r.days + (r.days === 1 ? " ngày" : " ngày");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Tuổi của bạn là " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " ngày tổng cộng."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Tuổi: " + text;
ctx.legendB.textContent = "Tổng số ngày đã sống: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tuổi tính bằng năm " + r.years + " trên thang đến 100");
renderTable(ctx.breakBody, [
["Tuổi (kết quả của bạn)", text],
["Tổng số tháng", fmtNum(r.totalMonths, 0)],
["Tổng số tuần", fmtNum(r.totalWeeks, 0)],
["Tổng số ngày", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Giá xe", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Lãi suất", min: 0, max: 100 }, { id: "years", label: "Kỳ hạn tính bằng năm", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Tiền đặt cọc không thể nhiều hơn giá xe. Vui lòng hạ tiền đặt cọc hoặc tăng giá." };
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
sentenceText: "Khoản trả hàng tháng của bạn là " + fmtNum(r.value, 2) + " cho khoản vay " + fmtNum(r.borrowed, 2) +
" (xe có giá " + fmtNum(r.price, 2) + " trừ tiền đặt cọc " + fmtNum(r.deposit, 2) + ") trong " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " lúc " + fmtNum(r.rate, 2) + "% mỗi năm, theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Tổng lãi: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Số tiền đã vay: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng lãi " + fmtNum(r.interest, 2) + " trên tổng đã trả " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Giá xe", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Số tiền đã vay", fmtNum(r.borrowed, 2)],
["Khoản trả hàng tháng (kết quả của bạn)", fmtNum(r.value, 2)],
["Tổng lãi", fmtNum(r.interest, 2)],
["Tổng đã trả trong " + fmtNum(r.years, 0) + " năm", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Chiều cao tính bằng xentimét phải nằm giữa 50 và 250. Vui lòng nhập chiều cao trong khoảng đó." };
if (w < 10 || w > 400) return { state: "invalid", message: "Cân nặng tính bằng kilôgam phải nằm giữa 10 và 400. Vui lòng nhập cân nặng trong khoảng đó." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Chiều cao tính bằng inch phải nằm giữa 20 và 100. Vui lòng nhập chiều cao trong khoảng đó." };
if (w < 22 || w > 880) return { state: "invalid", message: "Cân nặng tính bằng pound phải nằm giữa 22 và 880. Vui lòng nhập cân nặng trong khoảng đó." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "cân nặng khỏe mạnh" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "BMI của bạn là " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI của bạn: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Cân nặng khỏe mạnh cho chiều cao của bạn: " + fmtNum(r.low, 1) + " đến " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị BMI của bạn " + fmtNum(r.value, 1) + " trên thang đến 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " trong")],
["BMI (kết quả của bạn)", fmtNum(r.value, 1)],
["Category", r.cat],
["Khoảng cân nặng khỏe mạnh cho chiều cao của bạn", fmtNum(r.low, 1) + " đến " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Cân nặng tính bằng kilôgam", min: 30, max: 300 }, { id: "height", label: "Chiều cao tính bằng xentimét", min: 100, max: 250 }, { id: "age", label: "Tuổi tính bằng năm", min: 10, max: 100 }],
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
sentenceText: "Tỷ lệ trao đổi chất cơ bản (BMR) của bạn khoảng " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " calo mỗi ngày";
ctx.legendB.textContent = "Nhu cầu hàng ngày với hoạt động nhẹ: " + fmtNum(Math.round(r.value * 1.375), 0) + " calo";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị BMR " + fmtNum(r.value, 0) + " trên thang đến 3,000");
renderTable(ctx.breakBody, [
["BMR khi nghỉ (kết quả của bạn)", fmtNum(r.value, 0) + " calo mỗi ngày"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calo mỗi ngày"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calo mỗi ngày"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calo mỗi ngày"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Cân nặng tính bằng kilôgam", min: 30, max: 300 }, { id: "height", label: "Chiều cao tính bằng xentimét", min: 100, max: 250 }, { id: "age", label: "Tuổi tính bằng năm", min: 10, max: 100 }],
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
sentenceText: "Nhu cầu calo hàng ngày (TDEE) của bạn khoảng " + fmtNum(r.value, 0) + " calo mỗi ngày. Đó là mức đốt cháy khi nghỉ của bạn " +
fmtNum(r.bmr, 0) + " calo nhân với hệ số hoạt động " + r.act + ". Nó chỉ là hướng dẫn, không phải kế hoạch ăn kiêng."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Calo hàng ngày (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Mức đốt cháy khi nghỉ (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị calo hàng ngày " + fmtNum(r.value, 0) + " trên thang đến 4,000");
renderTable(ctx.breakBody, [
["Mức đốt cháy khi nghỉ (BMR)", fmtNum(r.bmr, 0) + " calo mỗi ngày"],
["Hệ số hoạt động", String(r.act)],
["Calo hàng ngày, TDEE (kết quả của bạn)", fmtNum(r.value, 0) + " calo mỗi ngày"],
["Để giảm khoảng nửa kilôgam mỗi tuần", fmtNum(r.value - 500, 0) + " calo mỗi ngày"],
["Để tăng cân từ từ", fmtNum(r.value + 500, 0) + " calo mỗi ngày"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0 }, { id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " tăng lên " + fmtNum(r.value, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" lúc " + fmtNum(r.rate, 2) + "% mỗi năm, cộng dồn " + (r.n === 1 ? "mỗi năm một lần" : r.n + " lần mỗi năm") + ", theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Lãi kiếm được: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Số tiền ban đầu: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lãi kiếm được " + fmtNum(r.interest, 2) + " trên giá trị tương lai " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Số tiền ban đầu", fmtNum(r.principal, 2)],
["Lãi kiếm được", fmtNum(r.interest, 2)],
["Giá trị tương lai (kết quả của bạn)", fmtNum(r.value, 2)],
["Mức hiệu dụng hàng năm", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Một trong các ngày không phải ngày lịch thực. Hãy chọn cả hai ngày từ ô lịch." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Cả hai ngày phải nằm giữa 1900 và 2100. Vui lòng chọn ngày trong khoảng đó." };
}
var g = readNums(v, [{ id: "days", label: "Số ngày", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " ngày" : " ngày"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " ngày" : " ngày");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " ngày trước " : fmtNum(r.days, 0) + " ngày sau ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Có " + betweenText + " giữa " + fmtDateLong(r.start) + " và " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " là " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Ngày giữa các ngày: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + betweenText + " trên thang đến một năm");
renderTable(ctx.breakBody, [
["Ngày giữa hai ngày (kết quả của bạn)", betweenText],
[fmtNum(r.days, 0) + " ngày sau " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " ngày trước " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Giá bán là " + fmtNum(r.value, 2) + " sau khi tiết kiệm " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% giảm giá của " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Giá bán: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Bạn tiết kiệm: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị giá bán " + fmtNum(r.value, 2) + " trên giá đầy đủ " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Giá đầy đủ", fmtNum(r.price, 2)],
["Giảm giá (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Bạn tiết kiệm", fmtNum(r.saved, 2)],
["Giá bán (kết quả của bạn)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Tử số đầu tiên", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Mẫu số đầu tiên", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Tử số thứ hai", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Mẫu số thứ hai", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Phân số không thể có 0 ở mẫu số. Hãy đổi bất kỳ mẫu số 0 nào thành số khác." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Phân số cần số nguyên ở tử số và mẫu số. Hãy nhập số nguyên, ví dụ 1 trên 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Bạn không thể chia cho phân số bằng 0. Hãy đổi phân số thứ hai thành phân số khác 0." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (khoảng " + fmtNum(r.value, 2) + " dạng thập phân)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Đáp án: " + frac;
ctx.legendB.textContent = "Dạng thập phân: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị đáp án " + frac + " tính theo phần của 1");
renderTable(ctx.breakBody, [
["Phân số đầu tiên", r.n1 + "/" + r.d1],
["Phân số thứ hai", r.n2 + "/" + r.d2],
["Đáp án dạng phân số (kết quả của bạn)", frac],
["Đáp án dạng thập phân", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("AUD", r.value) + " mỗi năm trên lương " + fmtMoney("AUD", r.salary) +
", được tính không có khấu trừ hay bù trừ nào được khai. Phí Medicare không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Ngưỡng miễn thuế: A$18,200";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("AUD", r.value) + " trên lương " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("AUD", r.salary)],
["Ngưỡng miễn thuế", "A$18,200"],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("AUD", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("AUD", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập liên bang của bạn là " + fmtMoney("CAD", r.value) + " mỗi năm trên lương " + fmtMoney("CAD", r.salary) +
", sau tín dụng số tiền cá nhân cơ bản " + fmtMoney("CAD", r.credit) + ". Thuế tỉnh không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập liên bang: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Số tiền cá nhân cơ bản: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập liên bang " + fmtMoney("CAD", r.value) + " trên lương " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("CAD", r.salary)],
["Thuế trên các bậc, trước tín dụng", fmtMoney("CAD", r.gross)],
["Số tiền cá nhân cơ bản", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Thuế thu nhập liên bang (kết quả của bạn)", fmtMoney("CAD", r.value)],
["Thuế liên bang mỗi tháng", fmtMoney("CAD", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }, { id: "code", label: "Số mã thuế", min: 0, max: 9999 }],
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
sentenceText: "Thuế thu nhập của bạn là " + fmtMoney("GBP", r.value) + " mỗi năm trên lương " + fmtMoney("GBP", r.salary) +
", sau mức giảm trừ cá nhân " + fmtMoney("GBP", r.pa) + " trên mã thuế " + fmtNum(r.code, 0) + "L. Bảo hiểm Quốc gia không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Thu nhập chịu thuế: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập " + fmtMoney("GBP", r.value) + " trên lương " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("GBP", r.salary)],
["Mức giảm trừ cá nhân", "\u2212" + fmtMoney("GBP", r.pa)],
["Thu nhập chịu thuế", fmtMoney("GBP", r.taxable)],
["Thuế thu nhập (kết quả của bạn)", fmtMoney("GBP", r.value)],
["Thuế thu nhập mỗi tháng", fmtMoney("GBP", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Thuế thu nhập liên bang của bạn là " + fmtMoney("USD", r.value) + " mỗi năm trên lương " + fmtMoney("USD", r.salary) +
", sau " + fmtMoney("USD", r.ded) + " khấu trừ chuẩn. Thuế tiểu bang và FICA không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Thuế thu nhập liên bang: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Thu nhập chịu thuế: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế thu nhập liên bang " + fmtMoney("USD", r.value) + " trên lương " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("USD", r.salary)],
["Khấu trừ chuẩn", "\u2212" + fmtMoney("USD", r.ded)],
["Thu nhập chịu thuế", fmtMoney("USD", r.taxable)],
["Thuế thu nhập liên bang (kết quả của bạn)", fmtMoney("USD", r.value)],
["Thuế liên bang mỗi tháng", fmtMoney("USD", r.monthly)],
["Mức thuế hiệu dụng", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Lãi suất danh nghĩa hàng năm", min: 0, max: 100 }],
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
sentenceText: "Lợi suất hàng năm (APY) là " + fmtPct(r.value) + " cho lãi suất danh nghĩa " + fmtNum(r.rate, 2) +
"% mỗi năm cộng dồn " + (r.n === 1 ? "mỗi năm một lần" : r.n + " lần mỗi năm") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Lãi suất danh nghĩa: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lợi suất hàng năm " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Lãi suất danh nghĩa hàng năm", fmtPct(r.rate)],
["Lần cộng dồn mỗi năm", String(r.n)],
["Lợi suất hàng năm, APY (kết quả của bạn)", fmtPct(r.value)],
["100 tăng lên bao nhiêu trong một năm", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Số tiền vay", min: 0 }, { id: "rate", label: "Lãi suất", min: 0, max: 100 }, { id: "years", label: "Kỳ hạn tính bằng năm", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Khoản trả hàng tháng của bạn là " + fmtNum(r.value, 2) + " cho khoản vay " + fmtNum(r.loan, 2) +
" trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " lúc " + fmtNum(r.rate, 2) + "% mỗi năm, theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Tổng lãi: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Số tiền đã vay: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng lãi " + fmtNum(r.interest, 2) + " trên tổng đã trả " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Số tiền đã vay", fmtNum(r.loan, 2)],
["Khoản trả hàng tháng (kết quả của bạn)", fmtNum(r.value, 2)],
["Tổng lãi", fmtNum(r.interest, 2)],
["Tổng đã trả trong " + fmtNum(r.years, 0) + " năm", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Số tiền vay", min: 0 }, { id: "rate", label: "Lãi suất", min: 0, max: 100 }, { id: "years", label: "Kỳ hạn tính bằng năm", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Khoản trả hàng tháng của bạn là " + fmtMoney(cur, r.value) + " cho khoản vay " + fmtMoney(cur, r.loan) +
" trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " lúc " + fmtNum(r.rate, 2) + "% mỗi năm."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Tổng lãi: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng lãi " + fmtMoney(cur, r.interest) + " trên tổng đã trả " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Số tiền vay", fmtMoney(cur, r.loan)],
["Khoản trả hàng tháng (kết quả của bạn)", fmtMoney(cur, r.value)],
["Tổng lãi", fmtMoney(cur, r.interest)],
["Tổng đã trả trong " + fmtNum(r.years, 0) + " năm", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " tăng" : (r.value < 0 ? " giảm" : " không thay đổi");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "tăng" : (r.value < 0 ? "giảm" : "không thay đổi");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Từ " + fmtNum(r.a, 2) + " đến " + fmtNum(r.b, 2) + " là " + word + " của " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Giá trị mới: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Đo so với giá trị lớn hơn trong hai giá trị";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị giá trị mới " + fmtNum(r.b, 2) + " so với giá trị cũ " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Giá trị cũ", fmtNum(r.a, 2)],
["Giá trị mới", fmtNum(r.b, 2)],
["Chênh lệch (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Thay đổi (kết quả của bạn)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% của " + fmtNum(r.b, 2) + " là " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Kết quả của bạn: " + fmtNum(part, 2);
ctx.legendB.textContent = "Phần còn lại: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + fmtNum(part, 2) + " trên " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% của " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% của " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% của " + fmtNum(r.b, 2) + " (kết quả của bạn)", fmtNum(part, 2)],
["Còn lại (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Số nguyên", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Tiết kiệm hiện tại", min: 0 }, { id: "monthly", label: "Khoản tiết kiệm hàng tháng", min: 0 }, { id: "rate", label: "Tỷ lệ tăng trưởng hàng năm bạn mong đợi", min: 0, max: 100 }, { id: "years", label: "Năm đến khi nghỉ hưu", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Khoản tiết kiệm của bạn có thể trị giá " + fmtNum(r.value, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" nếu chúng tăng trưởng ở mức " + fmtNum(r.rate, 2) + "% mỗi năm và bạn tiết kiệm " + fmtNum(r.monthly, 2) +
" mỗi tháng, theo tiền tệ của bạn. Tỷ lệ tăng trưởng là giả định của riêng bạn, không phải lời hứa."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Tăng trưởng: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Số tiền bạn đóng vào: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tăng trưởng " + fmtNum(r.growth, 2) + " trên quỹ dự kiến " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Tiết kiệm hiện tại", fmtNum(r.current, 2)],
["Khoản tiết kiệm hàng tháng", fmtNum(r.monthly, 2)],
["Tổng bạn đóng vào", fmtNum(r.paid, 2)],
["Tăng trưởng ở mức " + fmtNum(r.rate, 2) + "% mỗi năm", fmtNum(r.growth, 2)],
["Quỹ dự kiến (kết quả của bạn)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }, { id: "hours", label: "Giờ mỗi tuần", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Tuần làm việc mỗi năm", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Mức lương theo giờ của bạn là " + fmtNum(r.value, 2) + " cho lương hàng năm " + fmtNum(r.salary, 2) +
" lúc " + fmtNum(r.hours, 0) + " giờ mỗi tuần trong " + fmtNum(r.weeks, 0) + " tuần mỗi năm, theo tiền tệ của bạn."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Mức lương theo giờ: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Giờ mỗi năm: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị mức lương theo giờ " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Lương hàng năm", fmtNum(r.salary, 2)],
["Giờ mỗi tuần", fmtNum(r.hours, 0)],
["Tuần mỗi năm", fmtNum(r.weeks, 0)],
["Giờ mỗi năm", fmtNum(r.hoursYear, 0)],
["Mức lương theo giờ (kết quả của bạn)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Giá trước thuế", min: 0 }, { id: "rate", label: "Mức thuế bán hàng", min: 0, max: 100 }],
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
sentenceText: "Tổng cần trả là " + fmtNum(r.value, 2) + ": giá của " + fmtNum(r.price, 2) + " cộng thuế bán hàng " +
fmtNum(r.tax, 2) + " lúc " + fmtNum(r.rate, 2) + "%, theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Thuế bán hàng: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Giá trước thuế: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế bán hàng " + fmtNum(r.tax, 2) + " trên tổng " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Giá trước thuế", fmtNum(r.price, 2)],
["Mức thuế bán hàng", fmtNum(r.rate, 2) + "%"],
["Thuế bán hàng", fmtNum(r.tax, 2)],
["Tổng cần trả (kết quả của bạn)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Số tiền mục tiêu", min: 0, allowZero: false }, { id: "years", label: "Năm cần tiết kiệm", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }],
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
sentenceText: "Tiết kiệm " + fmtNum(r.value, 2) + " mỗi tháng cho " + fmtNum(r.months, 0) + " tháng để đạt " +
fmtNum(r.target, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " lúc " + fmtNum(r.rate, 2) + "% mỗi năm, theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Bạn đóng vào: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Lãi cộng thêm: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị số tiền bạn đóng vào " + fmtNum(r.paid, 2) + " trên mục tiêu " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Số tiền mục tiêu", fmtNum(r.target, 2)],
["Khoản tiết kiệm hàng tháng (kết quả của bạn)", fmtNum(r.value, 2)],
["Tháng tiết kiệm", fmtNum(r.months, 0)],
["Tổng bạn đóng vào", fmtNum(r.paid, 2)],
["Lãi kiếm được trên đường", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Phép tính đó quá dài. Hãy giữ dưới 200 ký tự." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Phép tính đó không thể tính được: " + (e && e.message ? e.message : "hãy kiểm tra dấu ngoặc và ký hiệu.") + " Góc tính bằng độ, và % nghĩa là phần trăm (50% là 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Phép tính đó quá lớn để hiển thị thành số. Hãy thử số nhỏ hơn." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Góc tính bằng độ, và đáp án được làm tròn lên một nửa tới 10 chữ số thập phân."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Đáp án: " + fmtSci(r.value);
ctx.legendB.textContent = "Tổng: " + r.expr;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị đáp án " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Đáp án (kết quả của bạn)", fmtSci(r.value)],
["Đáp án tới 2 chữ số thập phân", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0 }, { id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Tổng là " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " cộng " + fmtNum(r.interest, 2) +
" lãi đơn ở mức " + fmtNum(r.rate, 2) + "% mỗi năm trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Lãi kiếm được: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Số tiền ban đầu: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lãi " + fmtNum(r.interest, 2) + " trên tổng " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Số tiền ban đầu", fmtNum(r.principal, 2)],
["Lãi đơn", fmtNum(r.interest, 2)],
["Tổng số tiền (kết quả của bạn)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Độ lệch chuẩn cần ít nhất hai số. Hãy nhập hai số trở lên, cách nhau bằng dấu phẩy." };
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
sentenceText: "Độ lệch chuẩn của " + r.nums.length + " số là " + fmtNum(r.value, 4) +
" (độ lệch chuẩn dân số, được tính từ trung bình của " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Độ lệch chuẩn: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Trung bình: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị độ lệch chuẩn " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Bao nhiêu số", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Độ lệch chuẩn (kết quả của bạn)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("AUD", r.value) + " mỗi năm (" + fmtMoney("AUD", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("AUD", r.salary) + " sau thuế thu nhập và phí Medicare. Nhà tuyển dụng của bạn cũng trả " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Thuế và phí đã trừ: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("AUD", r.value) + " trên lương " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("AUD", r.salary)],
["Thuế thu nhập", "\u2212" + fmtMoney("AUD", r.tax)],
["Phí Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("AUD", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("AUD", r.monthly)],
["Super do nhà tuyển dụng của bạn trả (12%, trên lương)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("CAD", r.value) + " mỗi năm (" + fmtMoney("CAD", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("CAD", r.salary) + " sau thuế thu nhập liên bang, CPP và EI. Thuế tỉnh không được bao gồm, và Quebec không được bao trả."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Thuế liên bang, CPP và EI đã trừ: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("CAD", r.value) + " trên lương " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("CAD", r.salary)],
["Thuế thu nhập liên bang", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (đóng góp bổ sung thứ hai)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Bảo hiểm Việc làm (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("CAD", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }, { id: "code", label: "Số mã thuế", min: 0, max: 9999 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("GBP", r.value) + " mỗi năm (" + fmtMoney("GBP", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("GBP", r.salary) + " sau thuế thu nhập và Bảo hiểm Quốc gia, trên mã thuế " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Thuế và Bảo hiểm Quốc gia đã trừ: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("GBP", r.value) + " trên lương " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("GBP", r.salary)],
["Thuế thu nhập", "\u2212" + fmtMoney("GBP", r.tax)],
["Bảo hiểm Quốc gia (Hạng 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("GBP", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Lương hàng năm", min: 0 }],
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
sentenceText: "Lương thực nhận của bạn là " + fmtMoney("USD", r.value) + " mỗi năm (" + fmtMoney("USD", r.monthly) +
" mỗi tháng) từ lương " + fmtMoney("USD", r.salary) + " sau thuế thu nhập liên bang và FICA. Thuế tiểu bang không được bao gồm."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Lương thực nhận: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Thuế và FICA đã trừ: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận " + fmtMoney("USD", r.value) + " trên lương " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Lương gộp", fmtMoney("USD", r.salary)],
["Thuế thu nhập liên bang", "\u2212" + fmtMoney("USD", r.fed)],
["An sinh xã hội (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% cộng thêm 0.9% nếu áp dụng)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Lương thực nhận mỗi năm (kết quả của bạn)", fmtMoney("USD", r.value)],
["Lương thực nhận mỗi tháng", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Một trong các giờ không hợp lệ. Giờ chạy từ 0 đến 23 và phút chạy từ 0 đến 59." };
var g = readNums(v, [{ id: "hours", label: "Giờ cần cộng hoặc trừ", min: 0, max: 23 }, { id: "minutes", label: "Phút cần cộng hoặc trừ", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "trừ " : "cộng ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Thời gian giữa " + fmtClock(r.start) + " và " + fmtClock(r.end) + " là " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " là " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Thời gian giữa hai giờ: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + durText + " trên cả ngày");
renderTable(ctx.breakBody, [
["Thời gian giữa hai giờ (kết quả của bạn)", durText],
[fmtClock(r.start) + " cộng " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " trừ " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Tổng hóa đơn", min: 0 }, { id: "tip", label: "Phần trăm tiền boa", min: 0, max: 100 }, { id: "people", label: "Số người", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Mỗi " + fmtNum(r.people, 0) + " người trả " + fmtNum(r.value, 2) + ": hóa đơn " + fmtNum(r.bill, 2) +
" cộng tiền boa " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) là " + fmtNum(r.total, 2) + " tổng cộng, theo tiền tệ của bạn."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Mỗi người trả: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tiền boa: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tiền boa " + fmtNum(r.tipAmt, 2) + " trên tổng " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tiền boa (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Tổng cần trả", fmtNum(r.total, 2)],
["Số người", fmtNum(r.people, 0)],
["Mỗi người trả (kết quả của bạn)", fmtNum(r.value, 2)],
["Tiền boa mỗi người", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Mức VAT", min: 0, max: 100 }],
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
? "Giá không gồm VAT là " + fmtNum(r.net, 2) + ": VAT bên trong " + fmtNum(r.gross, 2) + " lúc " + fmtNum(r.rate, 2) + "% là " + fmtNum(r.vat, 2) + "."
: "Giá gồm VAT là " + fmtNum(r.gross, 2) + ": VAT của " + fmtNum(r.vat, 2) + " lúc " + fmtNum(r.rate, 2) + "% trên " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Giá ròng: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị VAT " + fmtNum(r.vat, 2) + " trên giá gộp " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Giá ròng (không gồm VAT)", fmtNum(r.net, 2)],
["VAT ở mức " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Giá gộp (gồm VAT)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " là " + fmtPct(r.value) + " của " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Phần: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Phần còn lại của toàn bộ: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + fmtNum(r.a, 2) + " là " + fmtPct(r.value) + " của " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Số nguyên", fmtNum(r.b, 2)],
["Phần (kết quả của bạn)", fmtPct(r.value)],
["Phần còn lại của toàn bộ (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
