ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Số tiền vay" }, { id: "rate", label: "Lãi suất hàng năm" }, { id: "years", label: "Kỳ hạn khoản vay" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Kỳ hạn khoản vay không thể bằng 0 năm." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Khoản trả hàng tháng của bạn là " + money(r.payment) + ". Trên " + r.years + " " + pluralWord(r.years, "year", "years") + " bạn trả " + money(total) + " tổng cộng, trong đó " + money(r.totalInterest) + " là lãi."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Số tiền vay: " + money(r.amount);
ctx.legendB.textContent = "Tổng lãi: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị số tiền vay " + money(r.amount) + " trên tổng đã trả " + money(total));
var rows = [["Khoản trả hàng tháng", money(r.payment)], ["Tổng đã trả trong " + r.years + " năm", money(total)], ["Tổng lãi", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Năm " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Năm " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Năm " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Tháng " + m.month + " khoản trả", money(r.payment) + " (lãi " + money(m.interest) + ", tiền gốc " + money(m.principal) + ", số dư " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Hãy chọn nam hoặc nữ." };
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
cat = v < 6 ? "Mỡ thiết yếu" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Mỡ thiết yếu" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Mỡ cơ thể khoảng " + fmtNum(r.value, 1) + "% (phương pháp Hải quân Mỹ). Hạng mục: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Mỡ cơ thể của bạn: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Hạng mục: " + r.category;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị mỡ cơ thể " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Phần trăm mỡ cơ thể (kết quả của bạn)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Khối lượng mỡ", fmtNum(r.fatMass, 1) + " kg"],
["Khối lượng nạc", fmtNum(r.leanMass, 1) + " kg"],
["Eo trừ cổ", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Thu nhập hàng tháng" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Nhu cầu " + money(r.needs) + ", Mong muốn " + money(r.wants) + ", Tiết kiệm " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% cho nhu cầu, 30% cho mong muốn và 20% cho tiết kiệm, từ " + money(r.income) + " mỗi tháng sau thuế."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Nhu cầu (50%): " + money(r.needs);
ctx.legendB.textContent = "Mong muốn (30%) và tiết kiệm (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị nhu cầu ở mức 50% thu nhập");
renderTable(ctx.breakBody, [
["Thu nhập hàng tháng sau thuế", money(r.income)],
["Nhu cầu (50%)", money(r.needs)],
["Mong muốn (30%)", money(r.wants)],
["Tiết kiệm (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Số dư thẻ" }, { id: "rate", label: "Lãi suất hàng năm" }, { id: "payment", label: "Khoản trả hàng tháng" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Khoản trả hàng tháng phải trên $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Khoản trả của bạn " + money(r.values.payment) + " không đủ tiền lãi hàng tháng " + money(firstInterest) + ", vì vậy số dư không bao giờ giảm." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " tháng, " + money(r.interest) + " lãi"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tổng đã trả " + money(r.totalPaid) + " trong " + r.months + " tháng. Lãi tháng đầu tiên " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Số dư thẻ: " + money(r.balance);
ctx.legendB.textContent = "Tổng lãi: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị số dư thẻ " + money(r.balance) + " trên tổng đã trả " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Tháng để trả hết thẻ", r.months + " tháng"],
["Tổng đã trả", money(r.totalPaid)],
["Tổng lãi (kết quả của bạn)", money(r.interest)],
["Lãi tháng đầu tiên", money(r.firstInterest)],
["Khoản trả cuối cùng", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Tỷ giá" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " ở mức " + fmtNum(r.rate, 2) + " đổi thành " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Số tiền: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Số tiền đã đổi: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị số tiền " + fmtNum(r.amount, 2) + " so với số tiền đã đổi " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Số tiền cần đổi", fmtNum(r.amount, 2)],
["Tỷ giá (do bạn nhập)", fmtNum(r.rate, 2)],
["Số tiền đã đổi (kết quả của bạn)", fmtNum(r.converted, 2)],
["Tỷ giá ngược", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Cùng số tiền ở mức 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Tổng khoản trả hàng tháng" }, { id: "balance1", label: "Số dư nợ 1" }, { id: "rate1", label: "Mức hàng năm nợ 1" }, { id: "balance2", label: "Số dư nợ 2" }, { id: "rate2", label: "Mức hàng năm nợ 2" }, { id: "balance3", label: "Số dư nợ 3" }, { id: "rate3", label: "Mức hàng năm nợ 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Khoản trả hàng tháng phải trên $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Nợ " + i });
});
if (!debts.length) return { state: "invalid", message: "Hãy thêm ít nhất một khoản nợ có số dư trên $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Khoản trả của bạn " + money(r.values.payment) + " không đủ tiền lãi hàng tháng " + money(firstInterest) + ", vì vậy nợ không bao giờ giảm." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Khoản trả này không bao giờ trả hết nợ." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Quả cầu tuyết: " + r.snow.months + " tháng, " + money(r.snow.interest) + " lãi. Tuyết lở: " + r.aval.months + " tháng, " + money(r.aval.interest) + " lãi.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tổng nợ " + money(r.total) + ". Thứ tự quả cầu tuyết: " + r.snowOrder + ". Thứ tự tuyết lở: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Tổng nợ: " + money(r.total);
ctx.legendB.textContent = "Lãi tuyết lở: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng nợ " + money(r.total) + " thoát nợ cộng lãi tuyết lở");
renderTable(ctx.breakBody, [
["Tổng nợ", money(r.total)],
["Khoản trả hàng tháng", money(r.payment)],
["Tháng quả cầu tuyết", r.snow.months + " tháng"],
["Lãi quả cầu tuyết", money(r.snow.interest)],
["Tháng tuyết lở", r.aval.months + " tháng"],
["Lãi tuyết lở", money(r.aval.interest)],
["Thứ tự quả cầu tuyết", r.snowOrder],
["Thứ tự tuyết lở", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Giá nhà" }, { id: "percent", label: "Phần trăm tiền đặt cọc", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Tiền đặt cọc " + money(r.deposit) + " vào " + money(r.price) + " nhà để lại khoản vay " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Tiền đặt cọc: " + money(r.deposit);
ctx.legendB.textContent = "Khoản vay còn lại cần vay: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tiền đặt cọc " + money(r.deposit) + " trên giá nhà " + money(r.price));
renderTable(ctx.breakBody, [
["Giá nhà", money(r.price)],
["Phần trăm tiền đặt cọc", fmtNum(r.percent, 2) + "%"],
["Tiền đặt cọc (kết quả của bạn)", money(r.deposit)],
["Khoản vay còn lại cần vay", money(r.loan)],
["Tiền đặt cọc ở mức 5%", money(r.price * 0.05)],
["Tiền đặt cọc ở mức 10%", money(r.price * 0.10)],
["Tiền đặt cọc ở mức 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Dặm lái trong một năm" }, { id: "mpg", label: "Dặm mỗi gallon" }, { id: "fuel_price", label: "Giá xăng mỗi gallon" }, { id: "kwh_per_mile", label: "kWh dùng mỗi dặm" }, { id: "elec_price", label: "Giá điện mỗi kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Xăng: " + money(r.petrol) + " mỗi năm, Điện: " + money(r.ev) + " mỗi năm"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Với 0 dặm mỗi năm, cả hai tốn $0.00 mỗi năm.";
else if (r.petrol < r.ev) sentence = "Chi phí xăng " + money(diff) + " ít hơn mỗi năm. Xăng là " + money(r.petrol / r.miles) + " mỗi dặm; điện là " + money(r.ev / r.miles) + " mỗi dặm.";
else if (r.ev < r.petrol) sentence = "Chi phí điện " + money(diff) + " ít hơn mỗi năm. Xăng là " + money(r.petrol / r.miles) + " mỗi dặm; điện là " + money(r.ev / r.miles) + " mỗi dặm.";
else sentence = "Cả hai tốn như nhau mỗi năm.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Xăng: " + money(r.petrol) + " mỗi năm";
ctx.legendB.textContent = "Điện: " + money(r.ev) + " mỗi năm";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị chi phí hàng năm rẻ hơn so với đắt nhất");
renderTable(ctx.breakBody, [
["Chi phí xăng mỗi năm", money(r.petrol)],
["Chi phí điện mỗi năm", money(r.ev)],
["Chênh lệch mỗi năm", money(diff)],
["Chi phí xăng mỗi dặm", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Chi phí điện mỗi dặm", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Khóa học " + i + " giờ tín chỉ", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Khóa học " + i + " điểm phải là A, B, C, D hoặc F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Khóa học " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Khóa học " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Hãy thêm ít nhất một khóa học có điểm và tín chỉ." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Tổng điểm số " + fmtNum(r.totalPoints, 2) + " trong " + r.totalCredits + " tín chỉ."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA của bạn: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Đỉnh thang: 4.00";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị GPA " + fmtNum(r.gpa, 2) + " trên 4.00");
var rows = [["Tổng tín chỉ", "" + r.totalCredits], ["Tổng điểm số", fmtNum(r.totalPoints, 2)], ["GPA (kết quả của bạn)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Khóa học " + (i + 1) + " (" + c.grade + ", " + c.credits + " tín chỉ)", fmtNum(c.points, 2) + " điểm"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Thu nhập hàng năm" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Khoản trả nợ hàng tháng khác" }, { id: "rate", label: "Mức vay mua nhà" }, { id: "years", label: "Kỳ hạn vay mua nhà" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Kỳ hạn vay mua nhà không thể bằng 0 năm." };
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
sentenceText: "Khoản trả hàng tháng lớn nhất " + money(r.payment) + " hỗ trợ khoản vay " + money(r.loan) + "; với " + money(r.deposit) + " tiền đặt cọc giá cao nhất là " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Khoản vay lớn nhất: " + money(r.loan);
ctx.legendB.textContent = "Tiền đặt cọc: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị khoản vay lớn nhất " + money(r.loan) + " trên giá cao nhất " + money(r.price));
renderTable(ctx.breakBody, [
["Thu nhập hàng tháng", money(r.income / 12)],
["28% thu nhập hàng tháng", money(r.income / 12 * 0.28)],
["Khoản trả hàng tháng lớn nhất (sau nợ)", money(r.payment)],
["Khoản vay lớn nhất", money(r.loan)],
["Deposit", money(r.deposit)],
["Giá nhà cao nhất", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Hãy chọn nam hoặc nữ." };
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
sentenceText: "Khoảng khỏe mạnh " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Lý tưởng Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Khoảng khỏe mạnh: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Lý tưởng Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị cân nặng lý tưởng Devine trong khoảng khỏe mạnh");
renderTable(ctx.breakBody, [
["Cân nặng khỏe mạnh thấp nhất", fmtNum(r.low, 1) + " kg"],
["Cân nặng khỏe mạnh cao nhất", fmtNum(r.high, 1) + " kg"],
["Cân nặng khỏe mạnh thấp nhất", fmtNum(r.low * 2.20462, 1) + " lb"],
["Cân nặng khỏe mạnh cao nhất", fmtNum(r.high * 2.20462, 1) + " lb"],
["Cân nặng lý tưởng Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Tỷ lệ lạm phát hàng năm" }]);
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
sentenceText: r.amount === 0 ? "Số tiền $0.00 vẫn là $0.00, bất kể mức nào." :
money(r.amount) + " từ " + r.years + " năm trước ở mức " + fmtNum(r.rate, 2) + "% mỗi năm là " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Số tiền trước đây: " + money(r.amount);
ctx.legendB.textContent = "Số tiền hôm nay: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị số tiền trước đây " + money(r.amount) + " trên số tiền hôm nay " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Số tiền trong năm trước", money(r.amount)],
["Số tiền theo tiền hôm nay (kết quả của bạn)", money(r.adjusted)],
["Tăng tính bằng đô la", money(rise)],
["Tăng tính bằng phần trăm", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Cùng số tiền ở mức 2% mỗi năm", money(r.amount * Math.pow(1.02, r.years))],
["Cùng số tiền ở mức 5% mỗi năm", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Số tiền khoản vay A" }, { id: "rate_a", label: "Mức khoản vay A" }, { id: "years_a", label: "Kỳ hạn khoản vay A" }, { id: "amount_b", label: "Số tiền khoản vay B" }, { id: "rate_b", label: "Mức khoản vay B" }, { id: "years_b", label: "Kỳ hạn khoản vay B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Kỳ hạn khoản vay không thể bằng 0 năm." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Khoản vay A tốn " + money(r.ib - r.ia) + " ít hơn tổng lãi";
if (r.ib < r.ia) return "Khoản vay A tốn " + money(r.ia - r.ib) + " nhiều hơn tổng lãi";
return "Cả hai khoản vay tốn như nhau tổng lãi";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Khoản vay A: " + money(r.pa) + " mỗi tháng, " + money(r.ia) + " lãi. Khoản vay B: " + money(r.pb) + " mỗi tháng, " + money(r.ib) + " lãi."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Lãi khoản vay rẻ hơn: " + money(cheaper);
ctx.legendB.textContent = "Lãi khoản vay đắt nhất: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng lãi rẻ hơn " + money(cheaper) + " so với đắt nhất " + money(dearer));
renderTable(ctx.breakBody, [
["Khoản trả hàng tháng khoản vay A", money(r.pa)],
["Tổng lãi khoản vay A", money(r.ia)],
["Tổng đã trả khoản vay A", money(r.ta)],
["Khoản trả hàng tháng khoản vay B", money(r.pb)],
["Tổng lãi khoản vay B", money(r.ib)],
["Tổng đã trả khoản vay B", money(r.tb)],
["Chênh lệch tổng lãi", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Calo hàng ngày" },
{ id: "protein", label: "Phần trăm protein", max: 100 },
{ id: "carbs", label: "Phần trăm Carbs", max: 100 },
{ id: "fat", label: "Phần trăm mỡ", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Carbs " + r.carbs + " g, Chất béo " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein cho " + kcalP + " calo, carbs " + kcalC + " và chất béo " + kcalF + ", từ gam đã làm tròn."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Calo protein: " + kcalP;
ctx.legendB.textContent = "Calo Carbs và chất béo: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị calo protein trên tổng");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " calo)"],
["Carbs", r.carbs + " g (" + kcalC + " calo)"],
["Fat", r.fat + " g (" + kcalF + " calo)"],
["Tổng từ gam đã làm tròn", total + " calo"]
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
format: function (r) { return fmtPace(r.perKm) + " phút/km, " + fmtPace(r.perMile) + " phút/dặm"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tốc độ " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) trên " + fmtNum(r.distance, 2) + " km trong " + fmtNum(r.time, 2) + " phút."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Nhịp độ mỗi km: " + fmtPace(r.perKm) + " phút/km";
ctx.legendB.textContent = "Nhịp độ mỗi dặm: " + fmtPace(r.perMile) + " phút/dặm";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tốc độ " + fmtNum(kmh, 2) + " km/h trên 20 km/h");
renderTable(ctx.breakBody, [
["Nhịp độ mỗi kilômét", fmtPace(r.perKm) + " phút/km"],
["Nhịp độ mỗi dặm", fmtPace(r.perMile) + " phút/dặm"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " phút"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Hãy chọn ngày hợp lệ cho ngày đầu tiên của kỳ kinh cuối cùng của bạn." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Kỳ kinh cuối cùng không thể bắt đầu trong tương lai." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Quá ngày đáo hạn" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Đó là 40 tuần từ ngày đầu tiên của kỳ kinh cuối cùng. Bạn đang khoảng " + r.weeks + " tuần mang thai hôm nay."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Tuần mang thai: " + r.weeks;
ctx.legendB.textContent = "Thai kỳ đầy đủ: 40 tuần";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị " + r.weeks + " tuần trên 40");
renderTable(ctx.breakBody, [
["Ngày dự sinh ước tính (kết quả của bạn)", fmtDate(r.due)],
["Tuần thai kỳ", r.weeks + " tuần"],
["Trimester", r.trimester],
["Ngày đầu tiên của kỳ kinh cuối cùng", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Số dư khoản vay" }, { id: "current_rate", label: "Mức hiện tại" }, { id: "new_rate", label: "Mức mới" }, { id: "years", label: "Kỳ hạn khoản vay mới" }, { id: "costs", label: "Phí tái cấp vốn" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Kỳ hạn khoản vay mới không thể bằng 0 năm." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Tiết kiệm " + money(r.saving) + " mỗi tháng";
if (r.saving < 0) return "Chi phí " + money(-r.saving) + " nhiều hơn mỗi tháng";
return "Không thay đổi khoản trả hàng tháng";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Khoản trả cũ " + money(r.oldPayment) + ", khoản trả mới " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " phí tự hoàn vốn trong " + r.breakEven + " tháng." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Các khoản trả giống nhau.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Khoản tiết kiệm hàng tháng: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Khoản trả hàng tháng cũ: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị khoản tiết kiệm hàng tháng " + money(Math.max(0, r.saving)) + " so với khoản trả cũ " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Khoản trả hàng tháng cũ", money(r.oldPayment)],
["Khoản trả hàng tháng mới", money(r.newPayment)],
["Khoản tiết kiệm hàng tháng (kết quả của bạn)", money(r.saving)],
["Phí tái cấp vốn", money(r.costs)],
["Tháng hòa vốn", r.breakEven !== null ? r.breakEven + " tháng" : "Không có tháng hòa vốn"],
["Tiết kiệm trong toàn bộ kỳ hạn (sau phí)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Tiền thuê hàng tháng" }, { id: "price", label: "Giá nhà" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Mức vay mua nhà" }, { id: "years", label: "Năm cần so sánh" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Số năm không thể bằng 0." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Tiền đặt cọc không thể nhiều hơn giá nhà." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Mua rẻ hơn " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Thuê rẻ hơn " + money(r.buying - r.renting);
return "Cả hai tốn như nhau";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Chi phí mua " + money(r.buying) + " trong " + r.years + " năm; thuê tốn " + money(r.renting) + ". " +
(r.breakEven !== null ? "Hai tổng gặp nhau sau khoảng " + fmtNum(r.breakEven, 2) + " năm." : "Tiền thuê thấp hơn khoản trả vay mua nhà hàng tháng, vì vậy hai tổng không bao giờ gặp nhau.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Tổng lựa chọn rẻ hơn: " + money(cheaper);
ctx.legendB.textContent = "Tổng lựa chọn đắt nhất: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng rẻ hơn " + money(cheaper) + " so với tổng đắt nhất " + money(dearer));
renderTable(ctx.breakBody, [
["Khoản trả vay mua nhà hàng tháng (kỳ hạn 30 năm)", money(r.payment)],
["Tổng chi phí mua trong " + r.years + " năm", money(r.buying)],
["Tổng chi phí thuê trong " + r.years + " năm", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Năm hòa vốn", r.breakEven !== null ? "Khoảng " + fmtNum(r.breakEven, 2) + " năm" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Phần trăm giảm giá", max: 100 },
{ id: "tax", label: "Phần trăm thuế", max: 100 },
{ id: "tip", label: "Phần trăm tiền boa", max: 100 }]);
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
sentenceText: "Sau " + money(r.discountAmount) + " giảm giá, " + money(r.taxAmount) + " thuế và " + money(r.tipAmount) + " tiền boa, tổng là " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Tổng cuối cùng: " + money(r.total);
ctx.legendB.textContent = "Giá trước giảm giá: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Thanh hiển thị tổng cuối cùng " + money(r.total) + " so với giá ban đầu " + money(r.price));
renderTable(ctx.breakBody, [
["Giá trước giảm giá", money(r.price)],
["Giảm giá (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Giá sau giảm giá", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Tổng cuối cùng (kết quả của bạn)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Hãy chọn thứ bạn đang đổi: chiều dài, cân nặng, thể tích, nhiệt độ, diện tích hoặc tốc độ." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Hãy chọn đơn vị nhiệt độ: Celsius, Fahrenheit hoặc Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Hãy chọn đơn vị từ và đơn vị đến cho " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " là " + fmtNum(r.converted, 4) + " " + r.to + ". Ngược lại là 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Đã đổi: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Gốc: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Thanh hiển thị giá trị đã đổi " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Giá trị đã đổi (kết quả của bạn)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Hệ số đổi", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Đổi ngược", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Giá gói A" }, { id: "size_a", label: "Kích thước gói A" }, { id: "price_b", label: "Giá gói B" }, { id: "size_b", label: "Kích thước gói B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Gói A có giá trị tốt hơn";
if (r.ub < r.ua) return "Gói B có giá trị tốt hơn";
return "Cả hai gói tốn như nhau";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Gói A tiết kiệm $" + fmtNum(r.ub - r.ua, 4) + " mỗi đơn vị." :
r.ub < r.ua ? "Gói B tiết kiệm $" + fmtNum(r.ua - r.ub, 4) + " mỗi đơn vị." : "Cả hai gói tốn như nhau mỗi đơn vị.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Gói A: $" + fmtNum(r.ua, 4) + " mỗi đơn vị. Gói B: $" + fmtNum(r.ub, 4) + " mỗi đơn vị. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Gói rẻ hơn: $" + fmtNum(cheaper, 4) + " mỗi đơn vị";
ctx.legendB.textContent = "Gói đắt nhất: $" + fmtNum(dearer, 4) + " mỗi đơn vị";
ctx.bar.setAttribute("aria-label", "Thanh hiển thị giá mỗi đơn vị rẻ hơn so với đắt nhất");
renderTable(ctx.breakBody, [
["Giá mỗi đơn vị gói A", "$" + fmtNum(r.ua, 4) + " mỗi đơn vị"],
["Giá mỗi đơn vị gói B", "$" + fmtNum(r.ub, 4) + " mỗi đơn vị"],
["Chênh lệch mỗi đơn vị", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Giá trị tốt hơn (kết quả của bạn)", verdict]
]);
}
};
