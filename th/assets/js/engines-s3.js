ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "วันที่เริ่มต้นอยู่หลังวันที่สิ้นสุด" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " วันทำการ" : " วันทำการ"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "จาก " + fmtDate(r.start) + " เป็นฐาน " + fmtDate(r.end) + " แผ่น" + r.total + " วันรวมกัน " + r.weekend + " ใน " + r.business + " วันทำการ"
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "วันทำการ: " + r.business;
ctx.legendB.textContent = "วันหยุดสุดสัปดาห์: " + r.weekend;
ctx.bar.setAttribute("aria-label", "แถบแสดงวันทำการจากวันทั้งหมด");
renderTable(ctx.breakBody, [
["วันที่เริ่มต้น", fmtDate(r.start)],
["วันที่สิ้นสุด", fmtDate(r.end)],
["วันทั้งหมด (นับทั้งสองปลาย)", "" + r.total],
["วันหยุดสุดสัปดาห์", "" + r.weekend],
["วันทำการ (ผลลัพธ์ของคุณ)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "ความยาวต้องมากกว่าศูนย์" }],
["width", { min: 0, rangeMsg: "ความยาวต้องมากกว่าศูนย์" }],
["depth", { min: 0, rangeMsg: "ความยาวต้องมากกว่าศูนย์" }],
["waste", { min: 0, max: 100, rangeMsg: "เศษต้องอยู่ระหว่าง 0% ถึง 100%" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "ความยาวต้องมากกว่าศูนย์" };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " ลบ.ม."; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "แผ่นพื้นต้องการ " + fmtNum(r.withWaste, 2) + " ไม่เปลี่ยนแปลง" + r.bags + " ถุง 25 กก. และหนัก " + fmtNum(r.weight, 2) + " กก."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "ปริมาตรที่ต้องสั่ง: " + fmtNum(r.withWaste, 2) + " ลบ.ม.";
ctx.legendB.textContent = "ปริมาตรไม่รวมเศษ: " + fmtNum(r.vol, 2) + " ลบ.ม.";
ctx.bar.setAttribute("aria-label", "แถบแสดงปริมาตรที่ต้องสั่งจาก 5 ลูกบาศก์เมตร");
renderTable(ctx.breakBody, [
["ปริมาตรไม่รวมเศษ", fmtNum(r.vol, 2) + " ลบ.ม."],
["ปริมาตรรวมเศษ (ผลลัพธ์ของคุณ)", fmtNum(r.withWaste, 2) + " ลบ.ม."],
["ถุง 25 กก. ที่ต้องการ", "" + r.bags],
["น้ำหนักของคอนกรีต", fmtNum(r.weight, 2) + " กก."]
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
if (!f) return { ok: false, state: "invalid", message: "วันที่นั้นไม่ถูกต้อง ใช้ตัวเลือกวันที่" };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "วันที่เป้าหมายอยู่ในอดีต" };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " วัน " + r.hours + " ชั่วโมง " + r.minutes + " นาที " + r.seconds + " วินาที";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "จนถึง " + fmtDate(r.target) + " แผ่น" + r.days + " วัน " + r.hours + " ชั่วโมง " + r.minutes + " นาทีและ " + r.seconds + " การหักมาตรฐาน ไม่รวมภาษีของรัฐและ FICA"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "วันที่เหลือ: " + r.days;
ctx.legendB.textContent = "วันที่เป้าหมาย: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "แถบแสดงวันที่เหลือจากหนึ่งปี");
renderTable(ctx.breakBody, [
["วันที่เป้าหมาย", fmtDate(r.target)],
["วันที่เหลือ", "" + r.days],
["สัปดาห์ที่เหลือ", fmtNum(r.days / 7, 2)],
["ชั่วโมงที่เหลือทั้งหมด", fmtNum(r.days * 24 + r.hours, 0)],
["เวลาที่เหลือ (ผลลัพธ์ของคุณ)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "อัตราต้องอยู่ระหว่าง 0% ถึง 100%" }],
["variable_rate", { min: 0, max: 100, rangeMsg: "อัตราต้องอยู่ระหว่าง 0% ถึง 100%" }],
["term", { min: 1, max: 50, rangeMsg: "ระยะเวลาต้องอยู่ระหว่าง 1 ถึง 50 ปี" }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "เงินกู้ทั้งสองมีค่าใช้จ่ายเท่ากัน: รวม $" + fmtNum(r.fixedTotal, 2);
if (r.fixedTotal < r.varTotal) return "อัตราคงที่ถูกกว่า $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "อัตราผันแปรถูกกว่า $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ต้นทุนคงที่ " + fmtMoney("USD", r.fixedTotal) + " รวมกันและอัตราผันแปรเสีย " + fmtMoney("USD", r.varTotal) + " รวมกันตลอด " + r.months + " เดือน หากอัตราผันแปรไม่เคยเปลี่ยน"
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "ยอดรวมแบบคงที่: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "ยอดรวมแบบผันแปร: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "แถบแสดงยอดรวมที่ถูกกว่าจากยอดรวมที่แพงกว่า");
renderTable(ctx.breakBody, [
["ค่างวดรายเดือนแบบคงที่", fmtMoney("USD", r.fixedPay)],
["ค่างวดรายเดือนแบบผันแปร", fmtMoney("USD", r.varPay)],
["ค่าใช้จ่ายรวมแบบคงที่", fmtMoney("USD", r.fixedTotal)],
["ค่าใช้จ่ายรวมแบบผันแปร", fmtMoney("USD", r.varTotal)],
["ส่วนต่าง (ผลลัพธ์ของคุณ)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["costs", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["hours", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " ต่อชั่วโมง"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "เพื่อครอบคลุม " + fmtMoney("USD", r.total) + " ชั่วโมงล่วงเวลาที่ " + fmtNum(r.hours, 2) + " ชั่วโมงที่เรียกเก็บเงินได้ ให้คิด " + fmtMoney("USD", r.rate) + " ต่อชั่วโมง"
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "รายได้เป้าหมาย: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "ต้นทุนธุรกิจ: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "แถบแสดงรายได้เป้าหมายจากยอดรวมรายปีที่ต้องครอบคลุม");
renderTable(ctx.breakBody, [
["รายได้เป้าหมายต่อปี", fmtMoney("USD", r.salary)],
["ต้นทุนธุรกิจรายปี", fmtMoney("USD", r.costs)],
["ยอดรวมรายปีที่ต้องครอบคลุม", fmtMoney("USD", r.total)],
["ชั่วโมงที่เรียกเก็บเงินได้", fmtNum(r.hours, 2)],
["อัตรารายชั่วโมง (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.rate) + " ต่อไมล์"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["rate", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "วันชำระเงินอยู่ก่อนวันครบกำหนด ดังนั้นจึงไม่มีดอกเบี้ยล่าช้าที่ค้างชำระ" };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " ใบแจ้งหนี้ที่ " + fmtNum(r.rate, 2) + "% ต่อปี จ่าย " + r.days + " วันที่ล่าช้า เป็นหนี้ " + fmtMoney("USD", r.interest) + " เป็นดอกเบี้ย"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "วันที่ล่าช้า: " + r.days;
ctx.legendB.textContent = "ดอกเบี้ย: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "แถบแสดงวันที่ล่าช้าจากหนึ่งปี");
renderTable(ctx.breakBody, [
["จำนวนเงินในใบแจ้งหนี้", fmtMoney("USD", r.amount)],
["อัตราดอกเบี้ยรายปี", fmtNum(r.rate, 2) + "%"],
["วันที่ล่าช้า", "" + r.days],
["ดอกเบี้ยที่ค้างชำระ (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.interest)],
["ยอดรวมที่ต้องจ่าย (ใบแจ้งหนี้ + ดอกเบี้ย)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["a_bonus", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["a_benefits", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["b_salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["b_bonus", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["b_benefits", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "ข้อเสนอทั้งสองเท่ากัน: $" + fmtNum(r.aTotal, 2) + " แต่ละข้อ";
if (r.aTotal > r.bTotal) return "ข้อเสนอ A ดีกว่า $" + fmtNum(r.aTotal - r.bTotal, 2);
return "ข้อเสนอ B ดีกว่า $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ข้อเสนอ A มีมูลค่า $" + fmtNum(r.aTotal, 2) + " ต่อปี และข้อเสนอ B มีมูลค่า $" + fmtNum(r.bTotal, 2) + " ต่อปี"
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "ยอดรวมข้อเสนอ A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "ยอดรวมข้อเสนอ B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงข้อเสนอที่ดีกว่าจากยอดรวมสองยอด");
renderTable(ctx.breakBody, [
["ข้อเสนอ A: เงินเดือน", fmtMoney("USD", r.a.a_salary)],
["ข้อเสนอ A: โบนัส + สวัสดิการ", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["ยอดรวมข้อเสนอ A (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.aTotal)],
["ข้อเสนอ B: เงินเดือน", fmtMoney("USD", r.b.b_salary)],
["ข้อเสนอ B: โบนัส + สวัสดิการ", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["ยอดรวมข้อเสนอ B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["rate", { min: 0, max: 100, rangeMsg: "อัตราต้องอยู่ระหว่าง 0% ถึง 100%" }],
["term", { min: 1, max: 50, rangeMsg: "ระยะเวลาต้องอยู่ระหว่าง 1 ถึง 50 ปี" }],
["extra", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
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
sentenceText: "การจ่าย " + fmtMoney("USD", r.extra) + " เงินเพิ่มต่อเดือนประหยัด " + fmtMoney("USD", r.saved) + " เป็นดอกเบี้ยและทำให้เงินกู้หมด " + r.monthsSaved + " เดือนเร็วขึ้น"
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "ดอกเบี้ยที่ประหยัดได้: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "ดอกเบี้ยโดยไม่มีค่างวดเพิ่ม: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยที่ประหยัดได้จากดอกเบี้ยโดยไม่มีค่างวดเพิ่ม");
renderTable(ctx.breakBody, [
["ค่างวดรายเดือนปกติ", fmtMoney("USD", r.basePay)],
["เดือนที่ไม่มีค่างวดเพิ่ม", "" + r.baseMonths],
["ดอกเบี้ยโดยไม่มีค่างวดเพิ่ม", fmtMoney("USD", r.baseInterest)],
["เดือนที่มีค่างวดเพิ่ม", "" + r.newMonths],
["ดอกเบี้ยเมื่อมีค่างวดเพิ่ม", fmtMoney("USD", r.newInterest)],
["ดอกเบี้ยที่ประหยัดได้ (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.saved)],
["เดือนที่ประหยัดได้", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["hours", { min: 0, max: 168, rangeMsg: "ชั่วโมงในหนึ่งสัปดาห์ต้องอยู่ระหว่าง 0 ถึง 168" }]]);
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
sent = "ในออสเตรเลีย " + fmtNum(r.otHours, 2) + " ค่างวด" + fmtMoney("USD", r.pay) + ": ครั้งแรก " + fmtNum(first2, 2) + " ชั่วโมงที่ " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") และอีก " + fmtNum(rest, 2) + " ชั่วโมงที่ " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "ในออสเตรเลีย " + fmtNum(r.otHours, 2) + " ชั่วโมงล่วงเวลาจ่าย " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") จ่าย " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "ในสหรัฐอเมริกา " + fmtNum(r.otHours, 2) + " ชั่วโมงล่วงเวลาจ่าย " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") จ่าย " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "ชั่วโมงล่วงเวลา: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "ชั่วโมงปกติ: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงชั่วโมงล่วงเวลาจากชั่วโมงที่ทำงาน");
renderTable(ctx.breakBody, [
["อัตรารายชั่วโมง", fmtMoney("USD", r.rate)],
["อัตราค่าล่วงเวลา", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["ชั่วโมงทำงานทั้งหมด", fmtNum(r.hours, 2)],
["ชั่วโมงปกติ", fmtNum(r.ordinary, 2)],
["ชั่วโมงล่วงเวลา", fmtNum(r.otHours, 2)],
["ค่าล่วงเวลา (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["coats", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["coverage", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["waste", { min: 0, max: 100, rangeMsg: "เศษต้องอยู่ระหว่าง 0% ถึง 100%" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " ลิตร"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "สำหรับ " + fmtNum(r.area, 2) + " ตร.ม. คุณต้องการ " + fmtNum(r.coats, 2) + " เที่ยวที่คุณต้องการ " + fmtNum(r.litres, 2) + " ลิตรของสี ซึ่งคือ " + r.tins + " ทิป ยอดรวมคือ"
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "สีที่ต้องการ: " + fmtNum(r.litres, 2) + " ลิตร";
ctx.legendB.textContent = "กระป๋องละ 5 ลิตร: " + r.tins;
ctx.bar.setAttribute("aria-label", "แถบแสดงลิตรที่ต้องการจาก 20 ลิตร");
renderTable(ctx.breakBody, [
["พื้นที่ผนัง", fmtNum(r.area, 2) + " ตร.ม. พร้อม "],
["Coats", fmtNum(r.coats, 2)],
["สีสำหรับทาหนึ่งชั้น", fmtNum(r.perCoat, 2) + " ลิตร"],
["สีที่ต้องการ (ผลลัพธ์ของคุณ)", fmtNum(r.litres, 2) + " ลิตร"],
["กระป๋อง 5 ลิตรที่ต้องการ", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["weeks", { min: 0, max: 52, rangeMsg: "สัปดาห์ที่ลาต้องอยู่ระหว่าง 0 ถึง 52" }],
["pay_rate", { min: 0, max: 100, rangeMsg: "อัตราค่าจ้างไม่สามารถมากกว่า 100% ได้" }]]);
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
sentenceText: "ค่าจ้างรายสัปดาห์ " + fmtMoney("USD", r.weekly) + " สำหรับ " + fmtNum(r.weeks, 2) + " สัปดาห์ที่ " + fmtNum(r.payRate, 2) + "% ให้ " + fmtMoney("USD", r.total) + " สำหรับวันหยุด"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "ค่าจ้างวันหยุด: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "เงินเดือนรายปี: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าจ้างวันหยุดจากเงินเดือนต่อปี");
renderTable(ctx.breakBody, [
["เงินเดือนรายปี", fmtMoney("USD", r.salary)],
["ค่าจ้างรายสัปดาห์", fmtMoney("USD", r.weekly)],
["สัปดาห์ที่ลา", fmtNum(r.weeks, 2)],
["อัตราค่าจ้าง", fmtNum(r.payRate, 2) + "%"],
["ค่าจ้างวันหยุดรวม (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "รหัสผ่านนั้นยาวกว่า 128 ตัวอักษร ซึ่งไม่สามารถตรวจสอบที่นี่ได้" };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "อ่อนแอมาก" : (entropy < 36 ? "อ่อนแอ" : (entropy < 60 ? "พอใช้" : (entropy < 80 ? "แข็งแกร่ง" : "แข็งแรงมาก")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " บิต)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "รหัสผ่านนี้คือ " + r.band + " พร้อม " + r.bits + " บิตของเอนโทรปี ตรวจสอบเฉพาะในเบราว์เซอร์ของคุณและไม่เคยถูกส่งไปที่ใด"
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "ความแข็งแรง: " + r.band + " (" + r.bits + " บิต)";
ctx.legendB.textContent = "ความยาว: " + r.length + " ตัวอักษร";
ctx.bar.setAttribute("aria-label", "แถบแสดงเอนโทรปีจาก 128 บิต");
renderTable(ctx.breakBody, [
["ความยาวรหัสผ่าน", "" + r.length + " ตัวอักษร"],
["ตัวอักษรตัวเล็ก (a-z)", r.hasLower ? "ใช่ (+26)" : "No"],
["ตัวอักษรตัวใหญ่ (A-Z)", r.hasUpper ? "ใช่ (+26)" : "No"],
["ตัวเลข (0-9)", r.hasDigit ? "ใช่ (+10)" : "No"],
["Symbols", r.hasSymbol ? "ใช่ (+33)" : "No"],
["ขนาดชุดตัวอักษร", "" + r.pool],
["เอนโทรปี (ผลลัพธ์ของคุณ)", r.bits + " บิต"],
["เวลาที่คาดว่าจะใช้ในการถอดรหัส", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "วันแรกของรอบเดือนสุดท้ายไม่สามารถอยู่ในอนาคตได้" };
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
sentenceText: "วันกำหนดคลอดโดยประมาณคือ " + fmtDate(r.due) + ", 280 วันหลังวันแรกของรอบเดือนสุดท้าย นี่เป็นเพียงค่าประมาณเท่านั้น ไม่ใช่คำแนะนำทางการแพทย์"
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "วันกำหนดคลอด: " + fmtDate(r.due);
ctx.legendB.textContent = "วันแรกของรอบเดือนสุดท้าย: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "แถบแสดงสัปดาห์ที่ผ่านไปจาก 40 สัปดาห์");
renderTable(ctx.breakBody, [
["วันแรกของรอบเดือนสุดท้าย", fmtDate(r.lmp)],
["การสแกน 12 สัปดาห์ (ประมาณ)", fmtDate(r.scan12)],
["การสแกน 20 สัปดาห์ (ประมาณ)", fmtDate(r.scan20)],
["ไตรมาสแรกสิ้นสุด (13 สัปดาห์ 6 วัน)", fmtDate(r.t1end)],
["ไตรมาสที่สองสิ้นสุด (27 สัปดาห์ 6 วัน)", fmtDate(r.t2end)],
["ครบกำหนดเต็มที่ (37 สัปดาห์)", fmtDate(r.fullTerm)],
["วันกำหนดคลอดโดยประมาณ (ผลลัพธ์ของคุณ)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["worked", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["year_days", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "วันที่ทำงานไม่สามารถมากกว่าวันทำงานในปีได้" };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " วัน"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ด้วย " + fmtNum(r.worked, 2) + " ของดอกเบี้ยธรรมดาที่ " + fmtNum(r.yearDays, 2) + " วันทำงานที่ทำไปแล้ว คุณได้รับ " + fmtNum(r.earned, 2) + " วันจาก " + fmtNum(r.allowance, 2) + "-วันของวันหยุด"
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "วันที่ได้รับ: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "วันที่ยังต้องได้รับ: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงวันที่ได้รับจากวันหยุดรายปี");
renderTable(ctx.breakBody, [
["เงินช่วยเหลือรายปี", fmtNum(r.allowance, 2) + " วัน"],
["วันทำงานที่ทำแล้ว", fmtNum(r.worked, 2)],
["วันทำงานในหนึ่งปี", fmtNum(r.yearDays, 2)],
["วันที่ได้รับ (ผลลัพธ์ของคุณ)", fmtNum(r.earned, 2) + " วัน"],
["วันที่ยังต้องได้รับ", fmtNum(r.allowance - r.earned, 2) + " วัน"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "อายุต้องอยู่ระหว่าง 16 ถึง 100" }],
["years", { min: 0, max: 60, rangeMsg: "อายุงานต้องอยู่ระหว่าง 0 ถึง 60 ปี" }],
["weekly_pay", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "ค่าชดเชยการเลิกจ้างตามกฎหมายต้องการอายุงานเต็มอย่างน้อย 2 ปี" };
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
sentenceText: fmtNum(r.weeks, 2) + " สัปดาห์ของค่าจ้างที่ " + fmtMoney("GBP", r.capped) + " ต่อสัปดาห์ ให้เงินชดเชยการเลิกจ้างตามกฎหมาย " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "สัปดาห์ที่ได้รับค่าจ้าง: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "สูงสุดที่ใครก็สามารถได้รับ: 30 สัปดาห์";
ctx.bar.setAttribute("aria-label", "แถบแสดงสัปดาห์ที่ได้รับค่าจ้างจากสูงสุด 30 สัปดาห์");
renderTable(ctx.breakBody, [
["ปีที่อายุต่ำกว่า 22 (0.5 สัปดาห์ต่อปี)", "" + r.under22],
["ปีที่อายุ 22 ถึง 40 (1 สัปดาห์ต่อปี)", "" + r.mid],
["ปีที่อายุ 41 ขึ้นไป (1.5 สัปดาห์ต่อปี)", "" + r.over41],
["สัปดาห์ทั้งหมดที่ได้รับค่าจ้าง", fmtNum(r.weeks, 2)],
["ค่าจ้างรายสัปดาห์ที่ใช้ (จำกัดที่ £751.00)", fmtMoney("GBP", r.capped)],
["ค่าชดเชยการเลิกจ้างตามกฎหมาย (ผลลัพธ์ของคุณ)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["ออสเตรเลีย", "A$", au], ["แคนาดา", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ใน " + fmtNum(r.salary, 2) + " ในแต่ละสกุลเงิน สหราชอาณาจักรเหลือ £" + fmtNum(r.uk, 2) + ", สหรัฐอเมริกาเหลือ $" + fmtNum(r.us, 2) + ", ออสเตรเลียเหลือ A$" + fmtNum(r.au, 2) + " และแคนาดาเหลือ C$" + fmtNum(r.ca, 2) + " นี่เป็นเพียงค่าประมาณเท่านั้น ไม่ใช่คำแนะนำจากผู้เชี่ยวชาญ"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริงที่ดีที่สุด: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "เงินเดือนรวม: " + fmtNum(r.salary, 2) + " ในแต่ละสกุลเงิน";
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริงที่ดีที่สุดจากเงินเดือนรวม");
renderTable(ctx.breakBody, [
["เงินที่ได้รับจริงของสหราชอาณาจักร", "£" + fmtNum(r.uk, 2)],
["เงินที่ได้รับจริงของสหรัฐอเมริกา", "$" + fmtNum(r.us, 2)],
["เงินที่ได้รับจริงของออสเตรเลีย", "A$" + fmtNum(r.au, 2)],
["เงินที่ได้รับจริงของแคนาดา", "C$" + fmtNum(r.ca, 2)],
["เงินที่ได้รับจริงสูงสุด (ผลลัพธ์ของคุณ)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["sacrifice", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "จำนวนเงินที่สละไม่สามารถมากกว่าเงินเดือนได้" };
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
sentenceText: "การสละ " + fmtMoney("AUD", r.sacrifice) + " วินาที" + fmtMoney("AUD", r.saved) + " เป็นภาษี เงินที่ได้รับจริงลดลงเหลือ " + fmtMoney("AUD", r.takeAfter) + " และ " + fmtMoney("AUD", r.superIn) + " เข้า super"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ภาษีที่ประหยัดได้: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "สละ: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีที่ประหยัดได้จากจำนวนที่สละ");
renderTable(ctx.breakBody, [
["ภาษีบนเงินเดือนเต็ม", fmtMoney("AUD", r.taxBefore)],
["ภาษีหลังการสละ", fmtMoney("AUD", r.taxAfter)],
["ภาษีที่ประหยัดได้ (ผลลัพธ์ของคุณ)", fmtMoney("AUD", r.saved)],
["เงินที่ได้รับจริงก่อน", fmtMoney("AUD", r.takeBefore)],
["เงินที่ได้รับจริงหลังจาก", fmtMoney("AUD", r.takeAfter)],
["จำนวนเงินเข้า super (หลังภาษีกองทุน 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["sacrifice", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "จำนวนเงินที่สละไม่สามารถมากกว่าเงินเดือนได้" };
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
sentenceText: "การสละ " + fmtMoney("GBP", r.sacrifice) + " วินาที" + fmtMoney("GBP", r.saved) + " เป็นภาษีและประกันสังคม เงินที่ได้รับจริงลดลงเหลือ " + fmtMoney("GBP", r.takeAfter) + " และ " + fmtMoney("GBP", r.sacrifice) + " เข้าบำนาญของคุณ"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ภาษีและประกันแห่งชาติที่ประหยัดได้: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "สละ: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ประหยัดได้จากจำนวนที่สละ");
renderTable(ctx.breakBody, [
["ภาษีเงินได้ก่อน", fmtMoney("GBP", r.taxBefore)],
["ประกันแห่งชาติก่อน", fmtMoney("GBP", r.niBefore)],
["ภาษีเงินได้หลังจาก", fmtMoney("GBP", r.taxAfter)],
["ประกันแห่งชาติหลังจาก", fmtMoney("GBP", r.niAfter)],
["ยอดรวมที่ประหยัดได้ (ผลลัพธ์ของคุณ)", fmtMoney("GBP", r.saved)],
["เงินที่ได้รับจริงหลังจาก", fmtMoney("GBP", r.takeAfter)],
["จำนวนเงินเข้าบำนาญ", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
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
sentenceText: "ใน " + fmtMoney("USD", r.price) + " ยกกำลัง " + r.name + " มี " + fmtMoney("USD", r.tax) + ", ดังนั้นยอดรวมคือ " + fmtMoney("USD", r.price + r.tax) + " ภาษีมณฑลและเมืองอาจเพิ่มอีก"
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "ภาษีการขายฐาน: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "ราคาก่อนภาษี: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีการขายฐานจากยอดรวมที่ต้องจ่าย");
renderTable(ctx.breakBody, [
["ราคาก่อนภาษี", fmtMoney("USD", r.price)],
["อัตราฐานใน " + r.name, fmtNum(r.rate, 3) + "%"],
["ภาษีการขายฐาน (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.tax)],
["ยอดรวมที่ต้องจ่าย", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["loan_rate", { min: 0, max: 100, rangeMsg: "อัตราต้องอยู่ระหว่าง 0% ถึง 100%" }],
["savings_rate", { min: 0, max: 100, rangeMsg: "อัตราต้องอยู่ระหว่าง 0% ถึง 100%" }],
["months", { min: 1, max: 600, rangeMsg: "เดือนต้องอยู่ระหว่าง 1 ถึง 600" }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "ทั้งสองทางเลือกเท่ากัน: $" + fmtNum(r.loanSaved, 2) + " ได้ไม่ว่าทางใด";
if (r.loanSaved > r.savInt) return "การชำระเงินกู้ชนะ $" + fmtNum(r.loanSaved - r.savInt, 2);
return "การออมชนะ $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "เกิน " + r.months + " เดือน การจ่ายเงินกู้ประหยัด " + fmtMoney("USD", r.loanSaved) + " เป็นดอกเบี้ยและการออมได้ " + fmtMoney("USD", r.savInt) + " เป็นดอกเบี้ย"
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยเงินกู้ที่ประหยัดได้: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "ดอกเบี้ยเงินออมที่ได้รับ: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "แถบแสดงทางเลือกที่ชนะจากกำไรสองตัว");
renderTable(ctx.breakBody, [
["จำนวนเงินรายเดือน", fmtMoney("USD", r.amount)],
["เดือนที่เปรียบเทียบ", "" + r.months],
["ดอกเบี้ยเงินกู้ที่ประหยัดได้", fmtMoney("USD", r.loanSaved)],
["ดอกเบี้ยเงินออมที่ได้รับ", fmtMoney("USD", r.savInt)],
["ผู้ชนะ (ผลลัพธ์ของคุณ)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "ชั่วโมงไม่สามารถเป็นค่าลบได้" }],
["day_rate", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["night_hours", { min: 0, rangeMsg: "ชั่วโมงไม่สามารถเป็นค่าลบได้" }],
["night_rate", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["weekend_hours", { min: 0, rangeMsg: "ชั่วโมงไม่สามารถเป็นค่าลบได้" }],
["weekend_rate", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }]]);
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
sentenceText: "ค่าจ้างกลางวัน " + fmtMoney("USD", r.day) + " + ค่าจ้างกลางคืน " + fmtMoney("USD", r.night) + " + ค่าจ้างวันหยุดสุดสัปดาห์ " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " สำหรับกะ"
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "ค่าจ้างกลางวัน: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "ค่าจ้างกลางคืน + วันหยุดสุดสัปดาห์: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าจ้างกลางวันจากค่าจ้างกะรวม");
renderTable(ctx.breakBody, [
["ค่าจ้างกลางวัน (" + fmtNum(r.v.day_hours, 2) + " ชั่วโมง)", fmtMoney("USD", r.day)],
["ค่าจ้างกลางคืน (" + fmtNum(r.v.night_hours, 2) + " ชั่วโมง)", fmtMoney("USD", r.night)],
["ค่าจ้างวันหยุดสุดสัปดาห์ (" + fmtNum(r.v.weekend_hours, 2) + " ชั่วโมง)", fmtMoney("USD", r.weekend)],
["ค่าจ้างรวม (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "เวลาตื่นนั้นไม่ถูกต้อง ใช้ชั่วโมงและนาที" };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "นาทีที่จะหลับต้องอยู่ระหว่าง 0 ถึง 120" }]]);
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
sentenceText: "เพื่อตื่นที่ " + r.wake + " หลังวงจรการนอน 5 รอบ รอบละ 90 นาที ให้เข้านอนเวลา " + r.bed[5] + " สำหรับ 6 รอบ ให้เข้านอนเวลา " + r.bed[6] + ", และสำหรับ 4 รอบที่ " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "เวลาเข้านอนที่ดีที่สุด (5 รอบ 7.5 ชั่วโมง): " + r.bed[5];
ctx.legendB.textContent = "6 รอบ (9 ชั่วโมง): " + r.bed[6] + "  |  4 รอบ (6 ชั่วโมง): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "แถบแสดงการนอน 7.5 ชั่วโมงจาก 9 ชั่วโมง");
renderTable(ctx.breakBody, [
["เวลาตื่น", r.wake],
["นาทีที่จะหลับ", "" + Math.round(r.fall)],
["เวลาเข้านอนสำหรับ 6 รอบ (9 ชั่วโมง)", r.bed[6]],
["เวลาเข้านอนสำหรับ 5 รอบ (7.5 ชั่วโมง ผลลัพธ์ของคุณ)", r.bed[5]],
["เวลาเข้านอนสำหรับ 4 รอบ (6 ชั่วโมง)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "ก้าวเดินต้องอยู่ระหว่าง 0 ถึง 100,000 ต่อวัน" }],
["weight", { min: 20, max: 300, rangeMsg: "น้ำหนักต้องอยู่ระหว่าง 20 ถึง 300 กก." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " แคลอรี"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " รองรับเงินกู้ " + fmtNum(r.weight, 2) + " กก. เผาผลาญประมาณ " + r.kcal + " แคลอรี นี่เป็นเพียงแนวทางทั่วไปเท่านั้น ไม่ใช่คำแนะนำทางการแพทย์"
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "แคลอรีที่เผาผลาญ: " + r.kcal;
ctx.legendB.textContent = "ก้าวเดิน: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "แถบแสดงก้าวเดินจาก 10,000 ก้าว");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["น้ำหนักตัว", fmtNum(r.weight, 2) + " กก."],
["แคลอรีสำหรับ 5,000 ก้าว", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["แคลอรีสำหรับ 10,000 ก้าว", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["แคลอรีสำหรับ 15,000 ก้าว", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["แคลอรีที่เผาผลาญ (ผลลัพธ์ของคุณ)", r.kcal + " แคลอรี"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "นั่นไม่ใช่แอดเดรส IPv4 ที่ถูกต้อง ใช้ตัวเลขสี่ตัวจาก 0 ถึง 255 คั่นด้วยจุด" };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "นั่นไม่ใช่แอดเดรส IPv4 ที่ถูกต้อง ใช้ตัวเลขสี่ตัวจาก 0 ถึง 255 คั่นด้วยจุด" };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "นั่นไม่ใช่แอดเดรส IPv4 ที่ถูกต้อง ใช้ตัวเลขสี่ตัวจาก 0 ถึง 255 คั่นด้วยจุด" };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "ความยาว prefix ต้องอยู่ระหว่าง 0 ถึง 32" }]]);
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
sentenceText: "เครือข่าย " + ipText(r.network) + ", บรอดคาสต์ " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " โฮสต์ที่ใช้ได้"
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "เครือข่าย: " + ipText(r.network);
ctx.legendB.textContent = "บรอดคาสต์: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "แถบแสดงความยาว prefix จาก 32 บิต");
renderTable(ctx.breakBody, [
["แอดเดรสที่ให้", r.ip],
["ซับเน็ตมาสก์", ipText(r.mask)],
["แอดเดรสเครือข่าย (ผลลัพธ์ของคุณ)", ipText(r.network) + "/" + r.prefix],
["แอดเดรสบรอดคาสต์", ipText(r.broadcast)],
["โฮสต์ที่ใช้ได้ตัวแรก", ipText(r.first)],
["โฮสต์ที่ใช้ได้ตัวสุดท้าย", ipText(r.last)],
["โฮสต์ที่ใช้ได้", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "จำนวนเงินไม่สามารถติดลบได้" }],
["tile_length", { min: 0, rangeMsg: "ความยาวต้องมากกว่าศูนย์" }],
["tile_width", { min: 0, rangeMsg: "ความยาวต้องมากกว่าศูนย์" }],
["waste", { min: 0, max: 100, rangeMsg: "เศษต้องอยู่ระหว่าง 0% ถึง 100%" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return "กระเบื้อง " + r.tiles + " แผ่น"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "สำหรับ " + fmtNum(r.area, 2) + " ลบ.ม." + r.tiles + " ครั้งต่อปี" + r.boxes + " กล่องละ 10 แผ่น"
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "กระเบื้องที่ต้องการ: " + r.tiles;
ctx.legendB.textContent = "กล่องละ 10 แผ่น: " + r.boxes;
ctx.bar.setAttribute("aria-label", "แถบแสดงกระเบื้องที่ต้องการจาก 500 แผ่น");
renderTable(ctx.breakBody, [
["พื้นที่พื้น", fmtNum(r.area, 2) + " ตร.ม. พร้อม "],
["พื้นที่ของกระเบื้องหนึ่งแผ่น", fmtNum(r.tileArea, 4) + " ตร.ม. พร้อม "],
["กระเบื้องไม่รวมเศษ", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["กระเบื้องที่ต้องการ (ผลลัพธ์ของคุณ)", "" + r.tiles],
["กล่องละ 10 แผ่นที่ต้องการ", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "น้ำหนักต้องอยู่ระหว่าง 20 ถึง 300 กก." }],
["activity", { min: 0, max: 5, rangeMsg: "กิจกรรมต้องอยู่ระหว่าง 0 ถึง 5 ชั่วโมงต่อวัน" }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " ลิตร"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ที่ " + fmtNum(r.weight, 2) + " กก. พร้อม " + fmtNum(r.activity, 2) + " ชั่วโมงที่เคลื่อนไหว ตั้งเป้า " + fmtNum(r.litres, 1) + " ลิตรของน้ำต่อวัน นี่เป็นเพียงแนวทางทั่วไปเท่านั้น ไม่ใช่คำแนะนำทางการแพทย์"
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "ปริมาณที่รับต่อวัน: " + fmtNum(r.litres, 1) + " ลิตร";
ctx.legendB.textContent = "แนวทาง: ประมาณ 4 ลิตรต่อวันสูงสุด";
ctx.bar.setAttribute("aria-label", "แถบแสดงปริมาณที่รับต่อวันจาก 4 ลิตร");
renderTable(ctx.breakBody, [
["ปริมาณฐาน (35 มล. ต่อ กก.)", fmtNum(r.base, 2) + " ลิตร"],
["เพิ่มสำหรับกิจกรรม (400 มล. ต่อชั่วโมง)", fmtNum(r.extra, 2) + " ลิตร"],
["ปริมาณน้ำดื่มรายวัน (ผลลัพธ์ของคุณ)", fmtNum(r.litres, 1) + " ลิตร"],
["เป็นมิลลิลิตร", fmtNum(r.litres * 1000, 0) + " มล."]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "วันหยุดไม่สามารถเป็นค่าลบได้" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "วันที่เริ่มต้นอยู่หลังวันที่สิ้นสุด" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "วันหยุดไม่สามารถมากกว่าวันทำการภายในช่วงได้" };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + " วันทำงาน"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "จาก " + fmtDate(r.start) + " เป็นฐาน " + fmtDate(r.end) + " แผ่น" + r.business + " " + pluralWord(r.business, "วันทำการ", "วันทำการ") + ", และพร้อม " + r.holidays + " " + pluralWord(r.holidays, "วันหยุดนักขัตฤกษ์", "วันหยุดนักขัตฤกษ์") + " ภาษีและ " + r.working + " " + pluralWord(r.working, "วันทำงาน", "วันทำงาน") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "วันทำงาน: " + r.working;
ctx.legendB.textContent = "วันทำการก่อนวันหยุด: " + r.business;
ctx.bar.setAttribute("aria-label", "แถบแสดงวันทำงานจากวันทำการ");
renderTable(ctx.breakBody, [
["วันที่เริ่มต้น", fmtDate(r.start)],
["วันที่สิ้นสุด", fmtDate(r.end)],
["วันทั้งหมด (นับทั้งสองปลาย)", "" + r.total],
["วันหยุดสุดสัปดาห์", "" + r.weekend],
["วันทำการ", "" + r.business],
["วันหยุดนักขัตฤกษ์", "" + r.holidays],
["วันทำงาน (ผลลัพธ์ของคุณ)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "อายุของสุนัข (ปี)", min: 0, allowZero: false, max: 30 }
        ], "พิมพ์อายุของสุนัขเป็นปี แล้วค่าที่เทียบเท่าปีมนุษย์จะปรากฏที่นี่ — ไม่ต้องกดปุ่ม");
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
          ? "ตามสูตรลอการิทึม สุนัขอายุ " + fmtSci(r.age) + " ปีมีอายุประมาณ " + fmtNum(r.log, 0) + " ปีในหน่วยปีมนุษย์ ตารางขนาดให้ " + fmtNum(r.table, 0) + " สำหรับสุนัขขนาด " + r.size + " กฎเก่า “คูณด้วย 7” จะบอกว่า " + fmtNum(r.myth, 0) + " — นั่นเป็นความเชื่อผิดๆ เพราะสุนัขผ่านสองปีแรกไปอย่างรวดเร็วแล้วแก่ช้าลงมากหลังจากนั้น"
          : "ลูกสุนัขอายุ " + fmtSci(r.age) + " ปีมีอายุประมาณ " + fmtNum(r.table, 0) + " ปีมนุษย์ตามตารางขนาด (ปีแรกของชีวิตสุนัขเท่ากับประมาณ 15 ปีมนุษย์) สูตรลอการิทึมใช้ได้ตั้งแต่อายุ 1 ปีขึ้นไปเท่านั้น กฎเก่า “คูณด้วย 7” จะบอกว่า " + fmtNum(r.myth, 0) + " — นั่นเป็นความเชื่อผิดๆ เพราะสุนัขโตเร็วกว่านั้นมากในช่วงแรก";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " ปีมนุษย์",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "ปีมนุษย์: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "ปีสุนัข: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "แถบแสดง " + fmtNum(r.value, 0) + " ปีมนุษย์ในมาตราส่วนถึง 100");
        var rows = [
          ["อายุของสุนัข", fmtSci(r.age) + pluralWord(r.age, " ปี", " ปี")],
          ["ปีมนุษย์ สูตรลอการิทึม (ผลลัพธ์ของคุณ)", r.log !== null ? fmtNum(r.log, 0) : "ใช้ได้ตั้งแต่อายุ 1 ปีขึ้นไป"],
          ["ปีมนุษย์ ตารางขนาด — สุนัขเล็ก", fmtNum(r.small, 0)],
          ["ปีมนุษย์ ตารางขนาด — สุนัขขนาดกลาง", fmtNum(r.medium, 0)],
          ["ปีมนุษย์ ตารางขนาด — สุนัขใหญ่", fmtNum(r.large, 0)],
          ["กฎ 7 ปีเก่า (ความเชื่อผิดๆ)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "เลือกวันที่ด้านบน แล้วข้างขึ้นข้างแรมของคืนนั้นจะปรากฏที่นี่ — ไม่ต้องกดปุ่ม" };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "วันที่นั้นอ่านไม่ได้ โปรดเลือกวันที่อีกครั้ง" };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["จันทร์ดับ", "จันทร์เสี้ยวข้างขึ้น", "จันทร์ครึ่งดวงข้างขึ้น", "จันทร์นูนข้างขึ้น", "จันทร์เต็มดวง", "จันทร์นูนข้างแรม", "จันทร์ครึ่งดวงข้างแรม", "จันทร์เสี้ยวข้างแรม"];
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
          sentenceText: "ในวันที่ " + fmtDateLong(r.date) + " ดวงจันทร์เป็น " + r.name + " อายุ " + fmtNum(r.age, 1) + " วันในรอบ 29.53 วัน และสว่าง " + fmtNum(r.illum, 0) + "% จันทร์ดับครั้งถัดไปคือ " + fmtDateLong(r.nextNew) + " และจันทร์เต็มดวงครั้งถัดไปคือ " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "สว่างจากดวงอาทิตย์: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "อายุจันทร์: " + fmtNum(r.age, 1) + " วัน";
        ctx.bar.setAttribute("aria-label", "แถบแสดง " + fmtNum(r.illum, 0) + " เปอร์เซ็นต์ของดวงจันทร์ที่สว่าง");
        renderTable(ctx.breakBody, [
          ["ข้างขึ้นข้างแรม (ผลลัพธ์ของคุณ)", r.name],
          ["ความสว่าง", fmtNum(r.illum, 1) + "%"],
          ["อายุจันทร์", fmtNum(r.age, 1) + " วัน"],
          ["จันทร์ดับครั้งถัดไป", fmtDateLong(r.nextNew)],
          ["จันทร์เต็มดวงครั้งถัดไป", fmtDateLong(r.nextFull)],
          ["วันที่ตรวจสอบ", fmtDateLong(r.date)]
        ]);
      }
    };

