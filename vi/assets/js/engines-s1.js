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
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Số cổ phiếu", min: 0, allowZero: false }, { id: "price", label: "Giá cổ phiếu", min: 0, allowZero: false }, { id: "div", label: "Cổ tức hằng năm trên mỗi cổ phiếu", min: 0 }, { id: "divgrowth", label: "Tăng trưởng cổ tức mỗi năm", min: -90, max: 100 }, { id: "pricegrowth", label: "Tăng trưởng giá cổ phiếu mỗi năm", min: -90, max: 100 }, { id: "years", label: "Số năm", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Thuế suất cổ tức", min: 0, max: 100 }],
          "Nhập số cổ phiếu, giá, cổ tức và số năm và dự toán sẽ xuất hiện ở đây \u2014 không cần nhấn nút.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CSố năm\u201D phải là số năm nguyên, vì cổ tức ở đây được trả mỗi năm một lần. Vui lòng nhập một số nguyên." };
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
          sentenceText: fmtNum(r.startShares, 2) + " cổ phiếu mua với giá " + fmtNum(r.startValue, 2) + " có thể trị giá " + fmtNum(r.value, 2) +
            " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "năm", "năm") + ", và nhận " + fmtNum(r.totalDiv, 2) +
            " cổ tức sau thuế trong suốt quá trình, theo đơn vị tiền tệ của bạn. Cổ tức và giá cả là giả định của chính bạn, không phải lời hứa."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Phần tăng giá trị: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Giá trị ban đầu: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị phần tăng giá trị " + fmtNum(growth, 2) + " trong giá trị cuối " + fmtNum(r.value, 2));
        var rows = [
          ["Giá trị ban đầu (" + fmtNum(r.startShares, 2) + " cổ phiếu giá " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Tổng cổ tức đã nhận (sau thuế)", fmtNum(r.totalDiv, 2)],
          ["Số cổ phiếu cuối kỳ", fmtNum(r.endShares, 2)],
          ["Giá cổ phiếu cuối kỳ", fmtNum(r.endPrice, 2)],
          ["Giá trị danh mục cuối kỳ (kết quả của bạn)", fmtNum(r.value, 2)],
          ["Thu nhập cổ tức năm cuối (trước thuế)", fmtNum(r.finalYearDiv, 2)],
          ["Tỷ suất trên giá vốn (cổ tức năm cuối \u00F7 giá trị ban đầu)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Năm " + row.year + " cổ tức (sau thuế)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Cổ tức hằng năm trên mỗi cổ phiếu", min: 0 }, { id: "price", label: "Giá cổ phiếu", min: 0, allowZero: false }],
          "Nhập cổ tức hằng năm trên mỗi cổ phiếu và giá cổ phiếu và tỷ suất sẽ xuất hiện ở đây \u2014 không cần nhấn nút.");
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
          sentenceText: "Cổ tức " + fmtNum(r.div, 2) + " một năm trên cổ phiếu giá " + fmtNum(r.price, 2) +
            " cho tỷ suất cổ tức " + fmtPct(r.value) + ". Một trăm cổ phiếu sẽ trả " + fmtNum(r.yearly100, 2) +
            " một năm, khoảng " + fmtNum(r.monthly100, 2) + " một tháng, theo đơn vị tiền tệ của bạn."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Tỷ suất cổ tức: " + fmtPct(r.value);
        ctx.legendB.textContent = "Giá cổ phiếu: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tỷ suất cổ tức " + fmtPct(r.value) + " trên thang tới 10%");
        var rows = [
          ["Cổ tức hằng năm trên mỗi cổ phiếu", fmtNum(r.div, 2)],
          ["Giá cổ phiếu", fmtNum(r.price, 2)],
          ["Tỷ suất cổ tức (kết quả của bạn)", fmtPct(r.value)],
          ["Cổ tức hằng năm từ 100 cổ phiếu", fmtNum(r.yearly100, 2)],
          ["Thu nhập trung bình hằng tháng từ 100 cổ phiếu", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Cổ tức trên mỗi cổ phiếu cần cho tỷ suất " + target + "% ở mức giá này", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Số tiền cổ tức", min: 0, allowZero: false }],
          "Nhập số tiền cổ tức và chọn quốc gia cùng các thuế suất, và tiền thuế sẽ xuất hiện ở đây \u2014 không cần nhấn nút.");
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
            sentenceText: "Thuế liên bang của Mỹ trên cổ tức " + fmtNum(r.amount, 2) + " " + (r.qualified ? "đủ điều kiện" : "không đủ điều kiện") +
              " ở " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", cộng thêm thuế thu nhập đầu tư ròng 3.8%," : "") +
              " là " + fmtNum(r.tax, 2) + ", còn lại " + fmtNum(r.after, 2) + " sau thuế, tính bằng đô la Mỹ. Thuế bang không được tính vào."
          });
          rows = [
            ["Số tiền cổ tức", fmtNum(r.amount, 2)],
            ["Loại cổ tức", r.qualified ? "Đủ điều kiện" : "Không đủ điều kiện"],
            ["Thuế suất liên bang bạn đã chọn", fmtPct(r.rate)],
            ["Thuế liên bang ở thuế suất đó", fmtNum(r.amount * r.rate / 100, 2)],
            ["Thuế thu nhập đầu tư ròng (3.8%)", fmtNum(r.niit, 2)],
            ["Tổng thuế liên bang (kết quả của bạn)", fmtNum(r.tax, 2)],
            ["Cổ tức còn lại sau thuế", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Thuế liên bang của Canada trên cổ tức " + fmtNum(r.amount, 2) + " " + (r.eligible ? "đủ điều kiện" : "không đủ điều kiện") +
              " ở mức " + fmtNum(r.crate, 2) + "% thuế suất biên liên bang là " + fmtNum(r.tax, 2) +
              " sau khoản khấu trừ thuế cổ tức liên bang, còn lại " + fmtNum(r.after, 2) + " sau thuế liên bang, tính bằng đô la Canada. Thuế tỉnh và khoản khấu trừ cấp tỉnh không được tính vào."
          });
          rows = [
            ["Số tiền cổ tức", fmtNum(r.amount, 2)],
            ["Loại cổ tức", r.eligible ? "Đủ điều kiện" : "Không đủ điều kiện"],
            ["Số tiền đã cộng gộp (chịu thuế)", fmtNum(r.taxable, 2)],
            ["Thuế liên bang trước khấu trừ", fmtNum(r.fed, 2)],
            ["Khoản khấu trừ thuế cổ tức liên bang", "\u2212" + fmtNum(r.credit, 2)],
            ["Thuế liên bang ròng (kết quả của bạn)", fmtNum(r.tax, 2)],
            ["Cổ tức còn lại sau thuế liên bang", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Thuế: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Bạn giữ lại: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế " + fmtNum(r.tax, 2) + " trong cổ tức " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Giá thuyền", min: 0, allowZero: false },
          { id: "down", label: "Tiền trả trước", min: 0 },
          { id: "years", label: "Thời hạn vay (năm)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Lãi suất (APR)", min: 0, max: 40 }
        ], "Nhập giá thuyền, tiền trả trước, thời hạn và lãi suất và khoản thanh toán hàng tháng sẽ hiện ở đây — không cần nhấn nút.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Thời hạn vay (năm)” phải là số nguyên năm, như 5 hoặc 10. Vui lòng nhập số nguyên." };
        if (down >= price) return { state: "invalid", message: "Tiền trả trước phải nhỏ hơn giá thuyền, nếu không sẽ không còn gì để vay. Vui lòng nhập tiền trả trước nhỏ hơn." };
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
          sentenceText: "Vay " + fmtNum(r.loan, 2) + " trong " + r.years + pluralWord(r.years, " năm", " năm") + " với lãi suất " + fmtNum(r.apr, 2) + "% tốn " + fmtNum(r.value, 2) + " mỗi tháng. Riêng tiền lãi đã là " + fmtNum(r.totalInterest, 2) + ", vì vậy chiếc thuyền tốn " + fmtNum(r.totalCost, 2) + " tất cả bao gồm cả tiền trả trước của bạn."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Tiền lãi: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Đã trả nợ: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tiền lãi là " + fmtNum(ipct, 1) + " phần trăm của mọi thứ bạn trả cho bên cho vay");
        var rows = [
          ["Giá thuyền", fmtNum(r.price, 2)],
          ["Tiền trả trước", fmtNum(r.down, 2)],
          ["Số tiền vay", fmtNum(r.loan, 2)],
          ["Khoản thanh toán hàng tháng (kết quả của bạn)", fmtNum(r.value, 2)],
          ["Tổng tiền lãi trong suốt khoản vay", fmtNum(r.totalInterest, 2)],
          ["Tổng tất cả các khoản thanh toán", fmtNum(r.totalPayments, 2)],
          ["Tổng chi phí bao gồm tiền trả trước", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Số dư còn lại sau năm " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Số tiền mua", min: 0, allowZero: false },
          { id: "rate", label: "Lãi suất", min: 0, max: 20 },
          { id: "years", label: "Số năm nắm giữ", min: 0, allowZero: false, max: 30 }
        ], "Chọn một loại, nhập số tiền, lãi suất và thời gian nắm giữ trái phiếu và giá trị sẽ hiện ở đây — không cần nhấn nút.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“Số năm nắm giữ” phải theo nửa năm nguyên (0.5, 1, 1.5, 2 …) vì lãi trái phiếu tiết kiệm được cộng mỗi sáu tháng. Vui lòng điều chỉnh." };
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
        var sentence = "" + fmtNum(r.amount, 2) + "" + name + " trái phiếu với lãi suất " + fmtNum(r.rate, 2) + "% sẽ có giá trị " + fmtNum(r.value, 2) + " sau " + fmtSci(r.years) + pluralWord(r.years, " năm", " năm") + " — " + fmtNum(r.interest, 2) + " trong đó là tiền lãi.";
        if (r.guaranteed) sentence += " Con số này sử dụng cam kết của Bộ Tài chính rằng trái phiếu Series EE có giá trị ít nhất gấp đôi giá mua sau 20 năm, vì riêng lãi suất không đạt được mức đó.";
        if (r.penalty > 0) sentence += " Rút tiền trước 5 năm sẽ mất 3 tháng lãi cuối cùng, còn lại " + fmtNum(r.redeem, 2) + " thay vào đó.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Tiền lãi kiếm được: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Bạn đã bỏ vào: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tiền lãi là " + fmtNum(ipct, 1) + " phần trăm giá trị của trái phiếu");
        var rows = [
          ["Loại trái phiếu", name],
          ["Số tiền mua", fmtNum(r.amount, 2)],
          ["Lãi suất đã dùng", fmtNum(r.rate, 2) + "%"],
          ["Số năm nắm giữ", fmtSci(r.years)],
          ["Tiền lãi kiếm được", fmtNum(r.interest, 2)],
          ["Giá trị hiện tại (kết quả của bạn)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Đã áp dụng cam kết gấp đôi sau 20 năm", "Có — giá trị được nâng lên " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Giá trị nếu rút hôm nay (mất 3 tháng lãi)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Giá nhà", min: 0, allowZero: false },
          { id: "down", label: "Tiền trả trước", min: 0 },
          { id: "income", label: "Thu nhập tự doanh (trung bình 2 năm)", min: 0, allowZero: false },
          { id: "debts", label: "Các khoản nợ hàng tháng", min: 0 },
          { id: "rate", label: "Lãi suất", min: 0, max: 30 },
          { id: "years", label: "Thời hạn vay (năm)", min: 0, allowZero: false, max: 40 }
        ], "Nhập giá nhà, tiền trả trước, thu nhập tự doanh trung bình, các khoản nợ, lãi suất và thời hạn và khoản thanh toán cùng các tỷ lệ sẽ hiện ở đây — không cần nhấn nút.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Thời hạn vay (năm)” phải là số nguyên năm, như 15 hoặc 30. Vui lòng nhập số nguyên." };
        if (down >= price) return { state: "invalid", message: "Tiền trả trước phải nhỏ hơn giá nhà, nếu không sẽ không còn gì để vay. Vui lòng nhập tiền trả trước nhỏ hơn." };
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
          ? "Khoản thanh toán đó nằm trong hướng dẫn 28/43 mà các bên cho vay thường dùng."
          : "Khoản thanh toán đó cao hơn hướng dẫn 28/43 mà các bên cho vay thường dùng — với các con số này, khoản thanh toán lớn nhất trong hướng dẫn là " + fmtNum(r.maxPmt, 2) + ", hỗ trợ một ngôi nhà khoảng " + fmtNum(r.maxPrice, 2) + " cùng với tiền trả trước của bạn.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Khoản thanh toán trên " + fmtNum(r.loan, 2) + " với lãi suất " + fmtNum(r.rate, 2) + "% trong " + r.years + " năm là " + fmtNum(r.value, 2) + " mỗi tháng. So với thu nhập hàng tháng trung bình " + fmtNum(r.mi, 2) + " đó là tỷ lệ front-end " + fmtNum(r.front, 2) + "% và tỷ lệ back-end " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Tỷ lệ back-end: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Giới hạn hướng dẫn phổ biến: 43%";
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tỷ lệ back-end " + fmtNum(r.back, 2) + " phần trăm so với giới hạn hướng dẫn 43 phần trăm");
        renderTable(ctx.breakBody, [
          ["Giá nhà", fmtNum(r.price, 2)],
          ["Tiền trả trước", fmtNum(r.down, 2)],
          ["Số tiền vay", fmtNum(r.loan, 2)],
          ["Khoản thanh toán hàng tháng (kết quả của bạn)", fmtNum(r.value, 2)],
          ["Thu nhập hàng tháng trung bình (trung bình 2 năm ÷ 12)", fmtNum(r.mi, 2)],
          ["Tỷ lệ front-end (chỉ khoản thanh toán)", fmtNum(r.front, 2) + "%"],
          ["Tỷ lệ back-end (khoản thanh toán + nợ)", fmtNum(r.back, 2) + "%"],
          ["Khoản thanh toán lớn nhất trong hướng dẫn 28/43", fmtNum(r.maxPmt, 2)],
          ["Ngôi nhà đắt nhất trong hướng dẫn (cùng tiền trả trước của bạn)", fmtNum(r.maxPrice, 2)],
          ["Có nằm trong hướng dẫn 28/43 không?", r.within ? "Có" : "Không"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Nhập một biểu thức ở trên — ví dụ 36/48, 7/4, 12:18 hoặc 2x+3x — và dạng rút gọn sẽ hiện ở đây. Hãy chọn trước loại biểu thức." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” không phải là phân số mà công cụ này đọc được. Hãy dùng dạng tử số/mẫu số với số nguyên, như 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Mẫu số của phân số không thể bằng 0 — phép chia cho 0 không có đáp án. Vui lòng thay đổi số ở mẫu." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Ước chung lớn nhất của " + Math.abs(num) + " và " + den + " là " + d + ".");
          if (d > 1) steps.push("Chia tử số và mẫu số cho " + d + ": " + num + " \u00F7 " + d + " = " + rn + " và " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Tử số và mẫu số không có ước chung nào lớn hơn 1, nên phân số đã ở dạng tối giản.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Phân số";
          } else {
            kindLabel = "Hỗn số";
            if (rd === 1) { result = String(rn); steps.push("Mẫu số chia hết tử số, nên đáp án là số nguyên " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Tử số nhỏ hơn mẫu số, nên nó vẫn là phân số thực sự: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Chia " + rn + " cho " + rd + ": tức là " + whole + " nguyên với " + rem + " còn dư, cho ra hỗn số " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” không phải là tỷ lệ mà công cụ này đọc được. Hãy dùng dạng a:b, như 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” không phải là tỷ lệ mà công cụ này đọc được. Cả hai vế của a:b phải là số, như 12:18." };
          if (b === 0) return { state: "invalid", message: "Số thứ hai của một tỷ lệ không thể bằng 0. Vui lòng thay đổi nó." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Công cụ tỷ lệ này làm việc với số dương. Vui lòng bỏ dấu trừ." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Nhân cả hai vế với " + scale + " để xóa số thập phân: " + ai + ":" + bi + ".");
          steps.push("Ước chung lớn nhất của " + ai + " và " + bi + " là " + g2 + ".");
          if (g2 > 1) steps.push("Chia cả hai vế cho " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " và " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Tỷ lệ";
        } else {
          kindLabel = "Đại số";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” không phải là phân số đại số mà công cụ này đọc được. Hãy dùng dạng 6x/9 — một hạng tử trên một số nguyên." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Mẫu số của phân số không thể bằng 0. Vui lòng thay đổi nó." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Công cụ này rút gọn các hệ số nguyên. Vui lòng dùng số nguyên trước biến." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Ước chung lớn nhất của " + ci + " và " + dn + " là " + gg + ".");
            if (gg > 1) steps.push("Chia hệ số và mẫu số cho " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " và " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” không phải là biểu thức mà công cụ này đọc được. Hãy dùng các hạng tử như 2x+3x hoặc 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” không phải là biểu thức mà công cụ này đọc được. Hãy dùng các hạng tử đơn giản như 2x+3x, 10x-4x hoặc 3x+2y — mỗi hạng tử một biến, không có ngoặc hay lũy thừa." };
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
            steps.push("Nhóm các hạng tử đồng dạng — các hạng tử có phần biến giống hệt nhau.");
            steps.push("Cộng các hệ số trong mỗi nhóm và giữ nguyên phần biến.");
            if (keys.length < combined) steps.push("Các nhóm cộng lại bằng 0 sẽ biến mất hoàn toàn.");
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
          sentenceText: r.typed + " rút gọn thành " + r.result + ". Các bước dưới đây cho thấy chính xác cách đạt được điều đó — không có gì bị làm tròn hay che giấu."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Đã rút gọn: " + r.result;
        ctx.legendB.textContent = "Bạn đã nhập: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Thanh cho kết quả đã rút gọn " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Bước " + (ix + 1), s]; });
        rows.push([r.kindLabel + " ở dạng tối giản (kết quả của bạn)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };



ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0 }, { id: "contribution", label: "Đóng góp hàng năm", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Mức sinh lời chỉ số hàng năm giả định", min: -100, max: 100 }, { id: "cap", label: "Cap", min: 0, max: 100 }, { id: "floor", label: "Floor", min: 0, max: 100 }, { id: "participation", label: "Tỷ lệ tham gia", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, năm and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Sàn không thể cao hơn trần. Hạ sàn xuống hoặc nâng trần lên và minh họa sẽ xuất hiện ở đây." };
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
          sentenceText: "Với lãi suất được ghi có " + fmtPct(r.credited) + " mỗi năm, " + fmtNum(r.principal, 2) + " cộng " + fmtNum(r.contrib, 2) +
            " mỗi năm tăng lên " + fmtNum(r.value, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Đây là minh họa cách ghi có theo chỉ số hoạt động — không phải báo giá hợp đồng và không phải lời khuyên bảo hiểm."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Tăng trưởng được ghi có: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Tiền bạn bỏ vào: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tăng trưởng được ghi có " + fmtNum(r.growth, 2) + " trên giá trị cuối cùng " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Số tiền ban đầu", fmtNum(r.principal, 2)],
          ["Đóng góp đã thêm", fmtNum(r.paidIn - r.principal, 2)],
          ["Tổng số bạn bỏ vào", fmtNum(r.paidIn, 2)],
          ["Tăng trưởng được ghi có", fmtNum(r.growth, 2)],
          ["Lãi suất được ghi có mỗi năm", fmtPct(r.credited)],
          ["Giá trị cuối cùng (kết quả của bạn)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "Giá trị tương lai mục tiêu", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0, allowZero: false }, { id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Với lãi suất bằng không, tiền không bao giờ tăng, nên không thể tính thời gian. Nhập lãi suất lớn hơn không." };
        if (fv <= p) return { state: "invalid", message: "Mục tiêu không cao hơn số tiền ban đầu, nên không có thời gian tăng trưởng để tính. Nhập mục tiêu cao hơn số tiền ban đầu." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "mỗi năm một lần" : r.n + " lần mỗi năm";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Để đạt " + fmtNum(r.fv, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " với " + fmtPct(r.rate) +
            " mỗi năm, ghép lãi " + nText + ", bạn cần bắt đầu với " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " tăng lên " + fmtNum(r.fv, 2) + " trong " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " chỉ khi lãi suất hàng năm là " + fmtPct(r.rate) + ", ghép lãi " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " cần " + fmtNum(r.years, 2) + " năm để tăng lên " + fmtNum(r.fv, 2) + " với " + fmtPct(r.rate) +
            " mỗi năm, ghép lãi " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Số tiền ban đầu (kết quả của bạn): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Giá trị tương lai mục tiêu: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Thanh hiển thị số tiền ban đầu " + fmtNum(r.principal, 2) + " trên giá trị tương lai mục tiêu " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Tăng trưởng cần: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Số tiền ban đầu: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Thanh hiển thị tăng trưởng cần " + fmtNum(r.fv - r.principal, 2) + " trên giá trị tương lai mục tiêu " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Giá trị tương lai mục tiêu", fmtNum(r.fv, 2)],
          ["Số tiền ban đầu" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Lãi suất hàng năm" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Years" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Ghép lãi", r.n === 1 ? "Mỗi năm một lần" : r.n + " lần mỗi năm"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Số tiền ban đầu", min: 0 }, { id: "rate", label: "Lãi suất hàng năm", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Số tiền rút ra mỗi kỳ", min: 0 }],
          "Type the starting amount, yearly rate, năm and the amount you take out and the balance left appears here \u2014 no button to press.");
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
        var freq = r.n === 1 ? "mỗi năm" : r.n === 2 ? "mỗi nửa năm" : r.n === 4 ? "mỗi quý" : r.n === 12 ? "hàng tháng" : "mỗi kỳ";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " với " + fmtPct(r.rate) + " mỗi năm, rút ra " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", cạn vào năm " + Math.ceil(r.depPeriod / r.n) + " \u2014 sau đó không còn gì để rút. Tổng cộng bạn đã rút " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " với " + fmtPct(r.rate) + " mỗi năm, rút ra " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", còn lại " + fmtNum(r.value, 2) + " sau " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Bạn đã rút " + fmtNum(r.totW, 2) + " trên đường đi.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Lãi kiếm được: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Số tiền ban đầu: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị lãi kiếm được " + fmtNum(r.totI, 2) + " so với số tiền ban đầu " + fmtNum(r.principal, 2));
        var rows = [
          ["Số tiền ban đầu", fmtNum(r.principal, 2)],
          ["Lãi kiếm được", fmtNum(r.totI, 2)],
          ["Tổng số đã rút", fmtNum(r.totW, 2)],
          ["Số dư cuối cùng (kết quả của bạn)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Tiền cạn", "Năm " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Tuổi theo năm", min: 10, max: 100 }, { id: "weight", label: "Cân nặng tính bằng kilogram", min: 30, max: 300 }, { id: "height", label: "Chiều cao tính bằng centimet", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CMỡ cơ thể\u201D phải là phần trăm từ 1 đến 70, hoặc để trống ô. Kiểm tra con số và thử lại." };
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
        var diffText = diff === 0 ? "giống tuổi thật của bạn" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " năm " : " năm ") + (diff > 0 ? "già hơn tuổi thật của bạn" : "trẻ hơn tuổi thật của bạn");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Mức đốt cháy khi nghỉ ngơi của bạn (BMR) khoảng " + fmtNum(r.bmr, 0) + " calo mỗi ngày. Trên đường cong tuổi Mifflin-St Jeor, đó là mức đốt cháy của một người " +
            fmtNum(r.value, 0) + " tuổi với thân hình của bạn, nên tuổi chuyển hóa của bạn khoảng " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Đây chỉ là ước tính, không phải phép đo y tế."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Tuổi chuyển hóa: " + fmtNum(r.value, 0) + " năm";
        ctx.legendB.textContent = "Tuổi thật của bạn: " + fmtNum(r.age, 0) + " năm";
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị tuổi chuyển hóa " + fmtNum(r.value, 0) + " trên thang đến 90 năm");
        renderTable(ctx.breakBody, [
          ["Tuổi thật của bạn", fmtNum(r.age, 0) + " năm"],
          ["Đốt cháy khi nghỉ ngơi (BMR)", fmtNum(r.bmr, 0) + " calo mỗi ngày"],
          ["Phương pháp BMR", r.method === "katch" ? "Katch-McArdle (dùng mỡ cơ thể của bạn)" : "Phương trình Mifflin-St Jeor"],
          ["Tuổi chuyển hóa (kết quả của bạn)", fmtNum(r.value, 0) + " năm"],
          ["So với tuổi thật của bạn", diff === 0 ? "Giống nhau" : Math.abs(diff) + (Math.abs(diff) === 1 ? " năm " : " năm ") + (diff > 0 ? "già hơn" : "trẻ hơn")]
        ]);
      }
    };
