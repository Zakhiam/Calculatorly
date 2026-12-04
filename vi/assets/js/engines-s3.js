ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ngày bắt đầu sau ngày kết thúc." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " ngày làm việc" : " ngày làm việc"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Từ " + fmtDate(r.start) + " đến " + fmtDate(r.end) + " có " + r.total + " ngày tổng cộng, " + r.weekend + " trong số đó là ngày cuối tuần, còn lại " + r.business + " ngày làm việc."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Ngày làm việc: " + r.business;
ctx.legendB.textContent = "Ngày cuối tuần: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị ngày làm việc trên tổng số ngày");
renderTable(ctx.breakBody, [
["Ngày bắt đầu", fmtDate(r.start)],
["Ngày kết thúc", fmtDate(r.end)],
["Tổng số ngày (cả hai đầu được tính)", "" + r.total],
["Ngày cuối tuần", "" + r.weekend],
["Ngày làm việc (kết quả của bạn)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Chiều dài phải lớn hơn 0." }],
["width", { min: 0, rangeMsg: "Chiều dài phải lớn hơn 0." }],
["depth", { min: 0, rangeMsg: "Chiều dài phải lớn hơn 0." }],
["waste", { min: 0, max: 100, rangeMsg: "Hao phí phải nằm giữa 0% và 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Chiều dài phải lớn hơn 0." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " m³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tấm sàn cần " + fmtNum(r.withWaste, 2) + " m³ bê tông bao gồm hao phí, tức là " + r.bags + " bao 25 kg và nặng " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Thể tích cần đặt: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Thể tích không tính hao phí: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thể tích cần đặt trên 5 mét khối");
renderTable(ctx.breakBody, [
["Thể tích không tính hao phí", fmtNum(r.vol, 2) + " m³"],
["Thể tích có hao phí (kết quả của bạn)", fmtNum(r.withWaste, 2) + " m³"],
["Bao 25 kg cần", "" + r.bags],
["Khối lượng bê tông", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Ngày đó không hợp lệ. Hãy dùng bộ chọn ngày." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Ngày mục tiêu đã qua." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " ngày, " + r.hours + " giờ, " + r.minutes + " phút, " + r.seconds + " giây";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Đến " + fmtDate(r.target) + " có " + r.days + " ngày, " + r.hours + " giờ, " + r.minutes + " phút và " + r.seconds + " giây còn lại. Làm mới trang để cập nhật số đếm."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Ngày còn lại: " + r.days;
ctx.legendB.textContent = "Ngày mục tiêu: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị ngày còn lại trên một năm");
renderTable(ctx.breakBody, [
["Ngày mục tiêu", fmtDate(r.target)],
["Ngày còn lại", "" + r.days],
["Tuần còn lại", fmtNum(r.days / 7, 2)],
["Tổng giờ còn lại", fmtNum(r.days * 24 + r.hours, 0)],
["Thời gian còn lại (kết quả của bạn)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Mức phải nằm giữa 0% và 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Mức phải nằm giữa 0% và 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Kỳ hạn phải nằm giữa 1 và 50 năm." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Cả hai khoản vay tốn như nhau: tổng cộng $" + fmtNum(r.fixedTotal, 2) + ".";
if (r.fixedTotal < r.varTotal) return "Cố định rẻ hơn $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Biến đổi rẻ hơn $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Chi phí cố định " + fmtMoney("USD", r.fixedTotal) + " tổng cộng và chi phí biến đổi " + fmtMoney("USD", r.varTotal) + " tổng cộng trong " + r.months + " tháng, nếu mức biến đổi không bao giờ thay đổi."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Tổng cố định: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Tổng biến đổi: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng rẻ hơn trên tổng đắt hơn");
renderTable(ctx.breakBody, [
["Khoản trả cố định hàng tháng", fmtMoney("USD", r.fixedPay)],
["Khoản trả biến đổi hàng tháng", fmtMoney("USD", r.varPay)],
["Tổng chi phí cố định", fmtMoney("USD", r.fixedTotal)],
["Tổng chi phí biến đổi", fmtMoney("USD", r.varTotal)],
["Chênh lệch (kết quả của bạn)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["costs", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["hours", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " mỗi giờ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Để bao trả " + fmtMoney("USD", r.total) + " trong " + fmtNum(r.hours, 2) + " giờ có thể tính phí, tính " + fmtMoney("USD", r.rate) + " mỗi giờ."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Thu nhập mục tiêu: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Chi phí kinh doanh: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thu nhập mục tiêu trên tổng hàng năm cần bao trả");
renderTable(ctx.breakBody, [
["Thu nhập hàng năm mục tiêu", fmtMoney("USD", r.salary)],
["Chi phí kinh doanh hàng năm", fmtMoney("USD", r.costs)],
["Tổng hàng năm cần bao trả", fmtMoney("USD", r.total)],
["Giờ có thể tính phí", fmtNum(r.hours, 2)],
["Mức lương theo giờ (kết quả của bạn)", fmtMoney("USD", r.rate) + " mỗi giờ"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["rate", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Ngày trả trước ngày đáo hạn, vì vậy không nợ lãi chậm." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " hóa đơn ở mức " + fmtNum(r.rate, 2) + "% mỗi năm, trả " + r.days + " ngày muộn, nợ " + fmtMoney("USD", r.interest) + " tiền lãi."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Ngày muộn: " + r.days;
ctx.legendB.textContent = "Lãi: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị ngày muộn trên một năm");
renderTable(ctx.breakBody, [
["Số tiền hóa đơn", fmtMoney("USD", r.amount)],
["Lãi suất hàng năm", fmtNum(r.rate, 2) + "%"],
["Ngày muộn", "" + r.days],
["Lãi phải trả (kết quả của bạn)", fmtMoney("USD", r.interest)],
["Tổng cần trả (hóa đơn + lãi)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["a_bonus", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["a_benefits", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["b_salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["b_bonus", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["b_benefits", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Cả hai đề nghị bằng nhau: mỗi đề nghị $" + fmtNum(r.aTotal, 2) + ".";
if (r.aTotal > r.bTotal) return "Đề nghị A tốt hơn $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Đề nghị B tốt hơn $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Đề nghị A trị giá $" + fmtNum(r.aTotal, 2) + " mỗi năm và Đề nghị B trị giá $" + fmtNum(r.bTotal, 2) + " mỗi năm."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Tổng đề nghị A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Tổng đề nghị B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị đề nghị tốt hơn trên hai tổng");
renderTable(ctx.breakBody, [
["Đề nghị A: lương", fmtMoney("USD", r.a.a_salary)],
["Đề nghị A: thưởng + phúc lợi", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Tổng đề nghị A (kết quả của bạn)", fmtMoney("USD", r.aTotal)],
["Đề nghị B: lương", fmtMoney("USD", r.b.b_salary)],
["Đề nghị B: thưởng + phúc lợi", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Tổng đề nghị B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["rate", { min: 0, max: 100, rangeMsg: "Mức phải nằm giữa 0% và 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Kỳ hạn phải nằm giữa 1 và 50 năm." }],
["extra", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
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
sentenceText: "Trả " + fmtMoney("USD", r.extra) + " thêm mỗi tháng tiết kiệm " + fmtMoney("USD", r.saved) + " tiền lãi và kết thúc khoản vay " + r.monthsSaved + " tháng sớm."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Lãi tiết kiệm được: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Lãi không có khoản trả thêm: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lãi tiết kiệm được trên lãi không có khoản trả thêm");
renderTable(ctx.breakBody, [
["Khoản trả hàng tháng bình thường", fmtMoney("USD", r.basePay)],
["Tháng không có khoản trả thêm", "" + r.baseMonths],
["Lãi không có khoản trả thêm", fmtMoney("USD", r.baseInterest)],
["Tháng có khoản trả thêm", "" + r.newMonths],
["Lãi có khoản trả thêm", fmtMoney("USD", r.newInterest)],
["Lãi tiết kiệm được (kết quả của bạn)", fmtMoney("USD", r.saved)],
["Tháng đã tiết kiệm", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["hours", { min: 0, max: 168, rangeMsg: "Giờ trong một tuần phải nằm giữa 0 và 168." }]]);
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
sent = "Ở Úc, " + fmtNum(r.otHours, 2) + " giờ làm thêm trả " + fmtMoney("USD", r.pay) + ": đầu tiên " + fmtNum(first2, 2) + " giờ với " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") và cái còn lại " + fmtNum(rest, 2) + " giờ với " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Ở Úc, " + fmtNum(r.otHours, 2) + " giờ làm thêm ở mức " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") trả " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Ở Mỹ, " + fmtNum(r.otHours, 2) + " giờ làm thêm ở mức " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") trả " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Giờ làm thêm: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Giờ bình thường: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị giờ làm thêm trên giờ đã làm");
renderTable(ctx.breakBody, [
["Mức lương theo giờ", fmtMoney("USD", r.rate)],
["Mức làm thêm", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Tổng giờ đã làm", fmtNum(r.hours, 2)],
["Giờ bình thường", fmtNum(r.ordinary, 2)],
["Giờ làm thêm", fmtNum(r.otHours, 2)],
["Lương làm thêm (kết quả của bạn)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["coats", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["coverage", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["waste", { min: 0, max: 100, rangeMsg: "Hao phí phải nằm giữa 0% và 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " lít"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Cho " + fmtNum(r.area, 2) + " m² với " + fmtNum(r.coats, 2) + " lớp bạn cần " + fmtNum(r.litres, 2) + " lít sơn, tức là " + r.tins + " thùng 5 lít."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Sơn cần: " + fmtNum(r.litres, 2) + " lít";
ctx.legendB.textContent = "Thùng 5 lít: " + r.tins;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lít cần trên 20 lít");
renderTable(ctx.breakBody, [
["Diện tích tường", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Sơn cho một lớp", fmtNum(r.perCoat, 2) + " lít"],
["Sơn cần (kết quả của bạn)", fmtNum(r.litres, 2) + " lít"],
["Thùng 5 lít cần", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["weeks", { min: 0, max: 52, rangeMsg: "Tuần nghỉ phép phải nằm giữa 0 và 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Mức lương không thể trên 100%." }]]);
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
sentenceText: "Lương hàng tuần " + fmtMoney("USD", r.weekly) + " cho " + fmtNum(r.weeks, 2) + " tuần ở mức " + fmtNum(r.payRate, 2) + "% cho " + fmtMoney("USD", r.total) + " cho kỳ nghỉ."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Lương nghỉ phép: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Lương hàng năm: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương nghỉ phép trên lương hàng năm");
renderTable(ctx.breakBody, [
["Lương hàng năm", fmtMoney("USD", r.salary)],
["Lương hàng tuần", fmtMoney("USD", r.weekly)],
["Tuần nghỉ phép", fmtNum(r.weeks, 2)],
["Mức lương", fmtNum(r.payRate, 2) + "%"],
["Tổng lương nghỉ phép (kết quả của bạn)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Mật khẩu đó dài hơn 128 ký tự, không thể kiểm tra ở đây." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Rất yếu" : (entropy < 36 ? "Yếu" : (entropy < 60 ? "Khá" : (entropy < 80 ? "Mạnh" : "Rất mạnh")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bit)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mật khẩu này là " + r.band + " với " + r.bits + " bit entropy. Nó chỉ được kiểm tra trong trình duyệt của bạn và không bao giờ được gửi đi đâu."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Độ mạnh: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Chiều dài: " + r.length + " ký tự";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị entropy trên 128 bit");
renderTable(ctx.breakBody, [
["Độ dài mật khẩu", "" + r.length + " ký tự"],
["Chữ thường (a-z)", r.hasLower ? "Có (+26)" : "No"],
["Chữ hoa (A-Z)", r.hasUpper ? "Có (+26)" : "No"],
["Chữ số (0-9)", r.hasDigit ? "Có (+10)" : "No"],
["Symbols", r.hasSymbol ? "Có (+33)" : "No"],
["Kích thước bộ ký tự", "" + r.pool],
["Entropy (kết quả của bạn)", r.bits + " bit"],
["Thời gian ước tính để bẻ khóa", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Ngày đầu tiên của kỳ kinh cuối cùng không thể trong tương lai." };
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
sentenceText: "Ngày dự sinh ước tính là " + fmtDate(r.due) + ", 280 ngày sau ngày đầu tiên của kỳ kinh cuối cùng. Đây chỉ là ước tính, không phải lời khuyên y tế."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Ngày dự sinh: " + fmtDate(r.due);
ctx.legendB.textContent = "Ngày đầu tiên của kỳ kinh cuối cùng: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tuần đã qua trên 40 tuần");
renderTable(ctx.breakBody, [
["Ngày đầu tiên của kỳ kinh cuối cùng", fmtDate(r.lmp)],
["Siêu âm 12 tuần (khoảng)", fmtDate(r.scan12)],
["Siêu âm 20 tuần (khoảng)", fmtDate(r.scan20)],
["Ba tháng đầu kết thúc (13 tuần, 6 ngày)", fmtDate(r.t1end)],
["Ba tháng giữa kết thúc (27 tuần, 6 ngày)", fmtDate(r.t2end)],
["Đủ tháng (37 tuần)", fmtDate(r.fullTerm)],
["Ngày dự sinh ước tính (kết quả của bạn)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["worked", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["year_days", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Ngày đã làm không thể nhiều hơn ngày làm việc trong năm." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " ngày"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Với " + fmtNum(r.worked, 2) + " của " + fmtNum(r.yearDays, 2) + " ngày làm việc đã làm, bạn đã tích lũy " + fmtNum(r.earned, 2) + " ngày trong " + fmtNum(r.allowance, 2) + "-ngày mức cho phép."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Ngày đã tích lũy: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Ngày vẫn còn cần tích lũy: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị ngày đã tích lũy trên mức cho phép hàng năm");
renderTable(ctx.breakBody, [
["Mức cho phép hàng năm", fmtNum(r.allowance, 2) + " ngày"],
["Ngày làm việc đã làm", fmtNum(r.worked, 2)],
["Ngày làm việc trong năm", fmtNum(r.yearDays, 2)],
["Ngày đã tích lũy (kết quả của bạn)", fmtNum(r.earned, 2) + " ngày"],
["Ngày vẫn còn cần tích lũy", fmtNum(r.allowance - r.earned, 2) + " ngày"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Tuổi phải nằm giữa 16 và 100." }],
["years", { min: 0, max: 60, rangeMsg: "Năm làm việc phải nằm giữa 0 và 60." }],
["weekly_pay", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Trợ cấp thôi việc theo luật định cần ít nhất 2 năm làm việc liên tục đầy đủ." };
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
sentenceText: fmtNum(r.weeks, 2) + " tuần lương ở mức " + fmtMoney("GBP", r.capped) + " mỗi tuần cho trợ cấp thôi việc theo luật định là " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Tuần lương: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Nhiều nhất ai cũng có thể nhận: 30 tuần";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tuần lương trên tối đa 30 tuần");
renderTable(ctx.breakBody, [
["Năm dưới 22 tuổi (mỗi năm 0.5 tuần)", "" + r.under22],
["Năm tuổi 22 đến 40 (mỗi năm 1 tuần)", "" + r.mid],
["Năm tuổi 41 trở lên (mỗi năm 1.5 tuần)", "" + r.over41],
["Tổng tuần lương", fmtNum(r.weeks, 2)],
["Lương hàng tuần đã dùng (giới hạn ở £751.00)", fmtMoney("GBP", r.capped)],
["Trợ cấp thôi việc theo luật định (kết quả của bạn)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["Mỹ", "$", us], ["Úc", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Vào " + fmtNum(r.salary, 2) + " trong mỗi tiền tệ, Vương quốc Anh để lại £" + fmtNum(r.uk, 2) + ", Mỹ để lại $" + fmtNum(r.us, 2) + ", Úc để lại A$" + fmtNum(r.au, 2) + " và Canada để lại C$" + fmtNum(r.ca, 2) + ". Đây chỉ là ước tính, không phải lời khuyên chuyên môn."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Lương thực nhận tốt nhất: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Lương gộp: " + fmtNum(r.salary, 2) + " trong mỗi tiền tệ";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương thực nhận tốt nhất trên lương gộp");
renderTable(ctx.breakBody, [
["Lương thực nhận Vương quốc Anh", "£" + fmtNum(r.uk, 2)],
["Lương thực nhận Mỹ", "$" + fmtNum(r.us, 2)],
["Lương thực nhận Úc", "A$" + fmtNum(r.au, 2)],
["Lương thực nhận Canada", "C$" + fmtNum(r.ca, 2)],
["Lương thực nhận cao nhất (kết quả của bạn)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["sacrifice", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Số tiền hy sinh không thể nhiều hơn lương." };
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
sentenceText: "Hy sinh " + fmtMoney("AUD", r.sacrifice) + " tiết kiệm " + fmtMoney("AUD", r.saved) + " thuế; lương thực nhận giảm xuống " + fmtMoney("AUD", r.takeAfter) + " và " + fmtMoney("AUD", r.superIn) + " đi vào super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Thuế tiết kiệm được: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Đã hy sinh: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế tiết kiệm được trên số tiền hy sinh");
renderTable(ctx.breakBody, [
["Thuế trên toàn bộ lương", fmtMoney("AUD", r.taxBefore)],
["Thuế sau khi hy sinh", fmtMoney("AUD", r.taxAfter)],
["Thuế tiết kiệm được (kết quả của bạn)", fmtMoney("AUD", r.saved)],
["Lương thực nhận trước", fmtMoney("AUD", r.takeBefore)],
["Lương thực nhận sau", fmtMoney("AUD", r.takeAfter)],
["Số tiền vào super (sau thuế quỹ 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["sacrifice", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Số tiền hy sinh không thể nhiều hơn lương." };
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
sentenceText: "Hy sinh " + fmtMoney("GBP", r.sacrifice) + " tiết kiệm " + fmtMoney("GBP", r.saved) + " thuế và Bảo hiểm Quốc gia; lương thực nhận giảm xuống " + fmtMoney("GBP", r.takeAfter) + " và " + fmtMoney("GBP", r.sacrifice) + " đi vào lương hưu của bạn."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Thuế và Bảo hiểm Quốc gia tiết kiệm được: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Đã hy sinh: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị khoản tiết kiệm trên số tiền hy sinh");
renderTable(ctx.breakBody, [
["Thuế thu nhập trước", fmtMoney("GBP", r.taxBefore)],
["Bảo hiểm Quốc gia trước", fmtMoney("GBP", r.niBefore)],
["Thuế thu nhập sau", fmtMoney("GBP", r.taxAfter)],
["Bảo hiểm Quốc gia sau", fmtMoney("GBP", r.niAfter)],
["Tổng đã tiết kiệm (kết quả của bạn)", fmtMoney("GBP", r.saved)],
["Lương thực nhận sau", fmtMoney("GBP", r.takeAfter)],
["Số tiền vào lương hưu", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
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
sentenceText: "Vào " + fmtMoney("USD", r.price) + " mua trong " + r.name + " thuế bán hàng cơ bản là " + fmtMoney("USD", r.tax) + ", vì vậy tổng là " + fmtMoney("USD", r.price + r.tax) + ". Thuế quận và thành phố có thể cộng thêm."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Thuế bán hàng cơ bản: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Giá trước thuế: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị thuế bán hàng cơ bản trên tổng cần trả");
renderTable(ctx.breakBody, [
["Giá trước thuế", fmtMoney("USD", r.price)],
["Mức cơ bản ở " + r.name, fmtNum(r.rate, 3) + "%"],
["Thuế bán hàng cơ bản (kết quả của bạn)", fmtMoney("USD", r.tax)],
["Tổng cần trả", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Mức phải nằm giữa 0% và 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Mức phải nằm giữa 0% và 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Tháng phải nằm giữa 1 và 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Cả hai lựa chọn đều bằng nhau: $" + fmtNum(r.loanSaved, 2) + " tăng theo cả hai cách.";
if (r.loanSaved > r.savInt) return "Trả khoản vay thắng $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Tiết kiệm thắng $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Trên " + r.months + " tháng, trả khoản vay tiết kiệm " + fmtMoney("USD", r.loanSaved) + " tiền lãi và tiết kiệm kiếm được " + fmtMoney("USD", r.savInt) + " tiền lãi."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Lãi khoản vay tiết kiệm được: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Lãi tiết kiệm kiếm được: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lựa chọn thắng trên hai lợi nhuận");
renderTable(ctx.breakBody, [
["Số tiền hàng tháng", fmtMoney("USD", r.amount)],
["Tháng đã so sánh", "" + r.months],
["Lãi khoản vay tiết kiệm được", fmtMoney("USD", r.loanSaved)],
["Lãi tiết kiệm kiếm được", fmtMoney("USD", r.savInt)],
["Người thắng (kết quả của bạn)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Giờ không thể âm." }],
["day_rate", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["night_hours", { min: 0, rangeMsg: "Giờ không thể âm." }],
["night_rate", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["weekend_hours", { min: 0, rangeMsg: "Giờ không thể âm." }],
["weekend_rate", { min: 0, rangeMsg: "Số tiền không thể âm." }]]);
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
sentenceText: "Lương ngày " + fmtMoney("USD", r.day) + " + lương đêm " + fmtMoney("USD", r.night) + " + lương cuối tuần " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " cho ca làm."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Lương ngày: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Lương đêm + cuối tuần: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lương ngày trên tổng lương ca");
renderTable(ctx.breakBody, [
["Lương ngày (" + fmtNum(r.v.day_hours, 2) + " giờ)", fmtMoney("USD", r.day)],
["Lương đêm (" + fmtNum(r.v.night_hours, 2) + " giờ)", fmtMoney("USD", r.night)],
["Lương cuối tuần (" + fmtNum(r.v.weekend_hours, 2) + " giờ)", fmtMoney("USD", r.weekend)],
["Tổng lương (kết quả của bạn)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Giờ thức dậy đó không hợp lệ. Hãy dùng giờ và phút." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Phút để ngủ phải nằm giữa 0 và 120." }]]);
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
sentenceText: "Để thức dậy lúc " + r.wake + " sau 5 chu kỳ giấc ngủ 90 phút, hãy đi ngủ lúc " + r.bed[5] + ". Với 6 chu kỳ hãy đi ngủ lúc " + r.bed[6] + ", và cho 4 chu kỳ lúc " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Giờ đi ngủ tốt nhất (5 chu kỳ, 7.5 giờ): " + r.bed[5];
ctx.legendB.textContent = "6 chu kỳ (9 giờ): " + r.bed[6] + "  |  4 chu kỳ (6 giờ): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Thanh hiển thị 7.5 giờ ngủ trên 9 giờ");
renderTable(ctx.breakBody, [
["Giờ thức dậy", r.wake],
["Phút để ngủ", "" + Math.round(r.fall)],
["Giờ đi ngủ cho 6 chu kỳ (9 giờ)", r.bed[6]],
["Giờ đi ngủ cho 5 chu kỳ (7.5 giờ, kết quả của bạn)", r.bed[5]],
["Giờ đi ngủ cho 4 chu kỳ (6 giờ)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Bước phải nằm giữa 0 và 100,000 mỗi ngày." }],
["weight", { min: 20, max: 300, rangeMsg: "Cân nặng phải nằm giữa 20 và 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calo"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " bước với " + fmtNum(r.weight, 2) + " kg đốt khoảng " + r.kcal + " calo. Đây chỉ là hướng dẫn chung, không phải lời khuyên y tế."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calo đã đốt: " + r.kcal;
ctx.legendB.textContent = "Bước: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị bước trên 10,000 bước");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Cân nặng", fmtNum(r.weight, 2) + " kg"],
["Calo cho 5,000 bước", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calo cho 10,000 bước", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calo cho 15,000 bước", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calo đã đốt (kết quả của bạn)", r.kcal + " calo"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Đó không phải địa chỉ IPv4 hợp lệ. Hãy dùng bốn số từ 0 đến 255, cách nhau bằng dấu chấm." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Đó không phải địa chỉ IPv4 hợp lệ. Hãy dùng bốn số từ 0 đến 255, cách nhau bằng dấu chấm." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Đó không phải địa chỉ IPv4 hợp lệ. Hãy dùng bốn số từ 0 đến 255, cách nhau bằng dấu chấm." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Độ dài tiền tố phải từ 0 đến 32." }]]);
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
sentenceText: "Mạng " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " máy chủ có thể dùng."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Mạng: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị độ dài tiền tố trên 32 bit");
renderTable(ctx.breakBody, [
["Địa chỉ đã cho", r.ip],
["Mặt nạ mạng con", ipText(r.mask)],
["Địa chỉ mạng (kết quả của bạn)", ipText(r.network) + "/" + r.prefix],
["Địa chỉ broadcast", ipText(r.broadcast)],
["Máy chủ có thể dùng đầu tiên", ipText(r.first)],
["Máy chủ có thể dùng cuối cùng", ipText(r.last)],
["Máy chủ có thể dùng", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Số tiền không thể âm." }],
["tile_length", { min: 0, rangeMsg: "Chiều dài phải lớn hơn 0." }],
["tile_width", { min: 0, rangeMsg: "Chiều dài phải lớn hơn 0." }],
["waste", { min: 0, max: 100, rangeMsg: "Hao phí phải nằm giữa 0% và 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " viên gạch"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Cho " + fmtNum(r.area, 2) + " m² bạn cần " + r.tiles + " gạch, tức là " + r.boxes + " hộp 10 viên."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Gạch cần: " + r.tiles;
ctx.legendB.textContent = "Hộp 10 viên: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị gạch cần trên 500 viên gạch");
renderTable(ctx.breakBody, [
["Diện tích sàn", fmtNum(r.area, 2) + " m²"],
["Diện tích một viên gạch", fmtNum(r.tileArea, 4) + " m²"],
["Gạch không tính hao phí", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Gạch cần (kết quả của bạn)", "" + r.tiles],
["Hộp 10 viên cần", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Cân nặng phải nằm giữa 20 và 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Hoạt động phải nằm giữa 0 và 5 giờ mỗi ngày." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " lít"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lúc " + fmtNum(r.weight, 2) + " kg với " + fmtNum(r.activity, 2) + " giờ hoạt động, hãy hướng tới " + fmtNum(r.litres, 1) + " lít nước mỗi ngày. Đây chỉ là hướng dẫn chung, không phải lời khuyên y tế."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Lượng uống hàng ngày: " + fmtNum(r.litres, 1) + " lít";
ctx.legendB.textContent = "Hướng dẫn: tối đa khoảng 4 lít mỗi ngày";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị lượng uống hàng ngày trên 4 lít");
renderTable(ctx.breakBody, [
["Số tiền cơ bản (35 ml mỗi kg)", fmtNum(r.base, 2) + " lít"],
["Thêm cho hoạt động (400 ml mỗi giờ)", fmtNum(r.extra, 2) + " lít"],
["Lượng nước uống hàng ngày (kết quả của bạn)", fmtNum(r.litres, 1) + " lít"],
["Tính bằng mililit", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Ngày lễ không thể âm." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ngày bắt đầu sau ngày kết thúc." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Ngày lễ không thể nhiều hơn ngày làm việc trong khoảng." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " ngày làm việc" : " ngày làm việc"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Từ " + fmtDate(r.start) + " đến " + fmtDate(r.end) + " có " + r.business + " " + pluralWord(r.business, "ngày làm việc", "ngày làm việc") + ", và với " + r.holidays + " " + pluralWord(r.holidays, "ngày lễ công cộng", "ngày lễ công cộng") + " đã trừ còn " + r.working + " " + pluralWord(r.working, "ngày làm việc", "ngày làm việc") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Ngày làm việc: " + r.working;
ctx.legendB.textContent = "Ngày làm việc trước ngày lễ: " + r.business;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị ngày làm việc trên ngày làm việc");
renderTable(ctx.breakBody, [
["Ngày bắt đầu", fmtDate(r.start)],
["Ngày kết thúc", fmtDate(r.end)],
["Tổng số ngày (cả hai đầu được tính)", "" + r.total],
["Ngày cuối tuần", "" + r.weekend],
["Ngày làm việc", "" + r.business],
["Ngày lễ công cộng", "" + r.holidays],
["Ngày làm việc (kết quả của bạn)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Tuổi của chó (năm)", min: 0, allowZero: false, max: 30 }
        ], "Nhập tuổi của chó theo năm và tuổi tương đương theo năm người sẽ hiện ở đây — không cần nhấn nút.");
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
          ? "Theo công thức logarit, một chú chó " + fmtSci(r.age) + " tuổi khoảng " + fmtNum(r.log, 0) + " theo năm người. Bảng kích thước cho " + fmtNum(r.table, 0) + " cho chó cỡ " + r.size + ". Quy tắc cũ “nhân với 7” sẽ nói " + fmtNum(r.myth, 0) + " — đó là một quan niệm sai, vì chó trải qua hai năm đầu rất nhanh rồi già đi chậm hơn nhiều."
          : "Một chú chó con " + fmtSci(r.age) + " tuổi khoảng " + fmtNum(r.table, 0) + " theo năm người trên bảng kích thước (năm đầu tiên của chó khoảng 15 năm người). Công thức logarit chỉ áp dụng từ 1 tuổi trở lên. Quy tắc cũ “nhân với 7” sẽ nói " + fmtNum(r.myth, 0) + " — đó là một quan niệm sai, vì chó trưởng thành nhanh hơn thế nhiều khi còn nhỏ.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " năm người",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Năm người: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Năm chó: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + fmtNum(r.value, 0) + " năm người trên thang đến 100");
        var rows = [
          ["Tuổi của chó", fmtSci(r.age) + pluralWord(r.age, " năm", " năm")],
          ["Năm người, công thức logarit (kết quả của bạn)", r.log !== null ? fmtNum(r.log, 0) : "Áp dụng từ 1 tuổi trở lên"],
          ["Năm người, bảng kích thước — chó nhỏ", fmtNum(r.small, 0)],
          ["Năm người, bảng kích thước — chó trung bình", fmtNum(r.medium, 0)],
          ["Năm người, bảng kích thước — chó lớn", fmtNum(r.large, 0)],
          ["Quy tắc 7 năm cũ (một quan niệm sai)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Chọn một ngày ở trên và pha mặt trăng cho đêm đó sẽ hiện ở đây — không cần nhấn nút." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Không đọc được ngày đó. Vui lòng chọn lại ngày." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Trăng mới", "Trăng lưỡi liềm đầu tháng", "Trăng thượng huyền", "Trăng khuyết đầu tháng", "Trăng tròn", "Trăng khuyết cuối tháng", "Trăng hạ huyền", "Trăng lưỡi liềm cuối tháng"];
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
          sentenceText: "Vào " + fmtDateLong(r.date) + " mặt trăng là " + r.name + ", " + fmtNum(r.age, 1) + " ngày trong chu kỳ 29.53 ngày của nó và được chiếu sáng " + fmtNum(r.illum, 0) + "%. Trăng mới tiếp theo là " + fmtDateLong(r.nextNew) + " và trăng tròn tiếp theo là " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Được mặt trời chiếu sáng: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Tuổi trăng: " + fmtNum(r.age, 1) + " ngày";
        ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + fmtNum(r.illum, 0) + " phần trăm mặt trăng được chiếu sáng");
        renderTable(ctx.breakBody, [
          ["Pha mặt trăng (kết quả của bạn)", r.name],
          ["Độ chiếu sáng", fmtNum(r.illum, 1) + "%"],
          ["Tuổi trăng", fmtNum(r.age, 1) + " ngày"],
          ["Trăng mới tiếp theo", fmtDateLong(r.nextNew)],
          ["Trăng tròn tiếp theo", fmtDateLong(r.nextFull)],
          ["Ngày đã kiểm tra", fmtDateLong(r.date)]
        ]);
      }
    };

