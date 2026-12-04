ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "শুরুর তারিখ শেষ তারিখের পরে।" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " কর্মদিবস" : " কর্মদিবস"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "থেকে " + fmtDate(r.start) + " পর্যন্ত " + fmtDate(r.end) + " আছে " + r.total + " মোট দিন, " + r.weekend + " টি সপ্তাহান্তের দিন, বাকি " + r.business + " কর্মদিবস।"
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "কর্মদিবস: " + r.business;
ctx.legendB.textContent = "সপ্তাহান্তের দিন: " + r.weekend;
ctx.bar.setAttribute("aria-label", "মোট দিনের মধ্যে কর্মদিবসের বার");
renderTable(ctx.breakBody, [
["শুরুর তারিখ", fmtDate(r.start)],
["শেষ তারিখ", fmtDate(r.end)],
["মোট দিন (দুটো প্রান্তই গণনা করা হয়েছে)", "" + r.total],
["সপ্তাহান্তের দিন", "" + r.weekend],
["কর্মদিবস (আপনার ফলাফল)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" }],
["width", { min: 0, rangeMsg: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" }],
["depth", { min: 0, rangeMsg: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" }],
["waste", { min: 0, max: 100, rangeMsg: "বর্জ্য 0% থেকে 100%-এর মধ্যে হতে হবে।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " ঘনমিটার"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "স্ল্যাবের প্রয়োজন " + fmtNum(r.withWaste, 2) + " ঘনমিটার কংক্রিট বর্জ্যসহ, যা " + r.bags + " 25 kg-এর ব্যাগ এবং ওজন " + fmtNum(r.weight, 2) + " কেজি।"
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "অর্ডার করার আয়তন: " + fmtNum(r.withWaste, 2) + " ঘনমিটার";
ctx.legendB.textContent = "বর্জ্য ছাড়া আয়তন: " + fmtNum(r.vol, 2) + " ঘনমিটার";
ctx.bar.setAttribute("aria-label", "5 ঘনমিটারের মধ্যে অর্ডার করার আয়তনের বার");
renderTable(ctx.breakBody, [
["বর্জ্য ছাড়া আয়তন", fmtNum(r.vol, 2) + " ঘনমিটার"],
["বর্জ্যসহ আয়তন (আপনার ফলাফল)", fmtNum(r.withWaste, 2) + " ঘনমিটার"],
["25 kg ব্যাগ লাগবে", "" + r.bags],
["কংক্রিটের ওজন", fmtNum(r.weight, 2) + " কেজি"]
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
if (!f) return { ok: false, state: "invalid", message: "সেই তারিখ বৈধ নয়। ডেট পিকার ব্যবহার করুন।" };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "লক্ষ্য তারিখ অতীতে।" };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " দিন, " + r.hours + " ঘণ্টা, " + r.minutes + " মিনিট, " + r.seconds + " সেকেন্ড";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "পর্যন্ত " + fmtDate(r.target) + " আছে " + r.days + " দিন, " + r.hours + " ঘণ্টা, " + r.minutes + " মিনিট এবং " + r.seconds + " সেকেন্ড বাকি। সংখ্যা আপডেট করতে পৃষ্ঠাটি রিফ্রেশ করুন।"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "বাকি দিন: " + r.days;
ctx.legendB.textContent = "লক্ষ্য তারিখ: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "এক বছরের মধ্যে বাকি দিনের বার");
renderTable(ctx.breakBody, [
["লক্ষ্য তারিখ", fmtDate(r.target)],
["বাকি দিন", "" + r.days],
["বাকি সপ্তাহ", fmtNum(r.days / 7, 2)],
["মোট বাকি ঘণ্টা", fmtNum(r.days * 24 + r.hours, 0)],
["বাকি সময় (আপনার ফলাফল)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "হার 0% থেকে 100%-এর মধ্যে হতে হবে।" }],
["variable_rate", { min: 0, max: 100, rangeMsg: "হার 0% থেকে 100%-এর মধ্যে হতে হবে।" }],
["term", { min: 1, max: 50, rangeMsg: "মেয়াদ 1 থেকে 50 বছরের মধ্যে হতে হবে।" }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "দুটো ঋণের খরচ একই: $" + fmtNum(r.fixedTotal, 2) + " মোট।";
if (r.fixedTotal < r.varTotal) return "স্থির হার $" + fmtNum(r.varTotal - r.fixedTotal, 2) + " সস্তা";
return "পরিবর্তনশীল হার $" + fmtNum(r.fixedTotal - r.varTotal, 2) + " সস্তা";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "নির্দিষ্ট খরচ " + fmtMoney("USD", r.fixedTotal) + " মোট এবং পরিবর্তনশীল খরচ " + fmtMoney("USD", r.varTotal) + " মোট " + r.months + " মাস, যদি পরিবর্তনশীল হার কখনো না বদলায়।"
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "স্থির মোট: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "পরিবর্তনশীল মোট: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "দামি মোটের মধ্যে সস্তা মোটের বার");
renderTable(ctx.breakBody, [
["স্থির মাসিক পেমেন্ট", fmtMoney("USD", r.fixedPay)],
["পরিবর্তনশীল মাসিক পেমেন্ট", fmtMoney("USD", r.varPay)],
["স্থির মোট খরচ", fmtMoney("USD", r.fixedTotal)],
["পরিবর্তনশীল মোট খরচ", fmtMoney("USD", r.varTotal)],
["পার্থক্য (আপনার ফলাফল)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["costs", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["hours", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " প্রতি ঘণ্টা"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "মেটাতে " + fmtMoney("USD", r.total) + " ধরে " + fmtNum(r.hours, 2) + " বিলযোগ্য ঘণ্টা, চার্জ " + fmtMoney("USD", r.rate) + " প্রতি ঘণ্টা।"
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "লক্ষ্য আয়: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "ব্যবসার খরচ: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "মোট বার্ষিক খরচের মধ্যে লক্ষ্য আয়ের বার");
renderTable(ctx.breakBody, [
["লক্ষ্য বার্ষিক আয়", fmtMoney("USD", r.salary)],
["বার্ষিক ব্যবসার খরচ", fmtMoney("USD", r.costs)],
["মেটাতে বার্ষিক মোট", fmtMoney("USD", r.total)],
["বিলযোগ্য ঘণ্টা", fmtNum(r.hours, 2)],
["ঘণ্টাপ্রতি হার (আপনার ফলাফল)", fmtMoney("USD", r.rate) + " প্রতি ঘণ্টা"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["rate", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "পেমেন্টের তারিখ নির্ধারিত তারিখের আগে, তাই কোনো দেরির সুদ পাওনা নেই।" };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " চালান " + fmtNum(r.rate, 2) + "% প্রতি বছর, প্রদান " + r.days + " দিন দেরি, পাওনা " + fmtMoney("USD", r.interest) + " সুদে।"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "দেরির দিন: " + r.days;
ctx.legendB.textContent = "সুদ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "এক বছরের মধ্যে দেরির দিনের বার");
renderTable(ctx.breakBody, [
["চালানের পরিমাণ", fmtMoney("USD", r.amount)],
["বার্ষিক সুদের হার", fmtNum(r.rate, 2) + "%"],
["দেরির দিন", "" + r.days],
["পাওনা সুদ (আপনার ফলাফল)", fmtMoney("USD", r.interest)],
["মোট প্রদেয় (চালান + সুদ)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["a_bonus", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["a_benefits", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["b_salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["b_bonus", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["b_benefits", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "দুটো অফারই সমান: $" + fmtNum(r.aTotal, 2) + " প্রতিটি।";
if (r.aTotal > r.bTotal) return "অফার A $" + fmtNum(r.aTotal - r.bTotal, 2) + " ভালো";
return "অফার B $" + fmtNum(r.bTotal - r.aTotal, 2) + " ভালো";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "অফার A-এর মূল্য $" + fmtNum(r.aTotal, 2) + " প্রতি বছর এবং অফার B-এর মূল্য $" + fmtNum(r.bTotal, 2) + " প্রতি বছর।"
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "অফার A মোট: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "অফার B মোট: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "দুটি মোটের মধ্যে ভালো অফারের বার");
renderTable(ctx.breakBody, [
["অফার A: বেতন", fmtMoney("USD", r.a.a_salary)],
["অফার A: বোনাস + সুবিধা", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["অফার A মোট (আপনার ফলাফল)", fmtMoney("USD", r.aTotal)],
["অফার B: বেতন", fmtMoney("USD", r.b.b_salary)],
["অফার B: বোনাস + সুবিধা", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["অফার B মোট", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["rate", { min: 0, max: 100, rangeMsg: "হার 0% থেকে 100%-এর মধ্যে হতে হবে।" }],
["term", { min: 1, max: 50, rangeMsg: "মেয়াদ 1 থেকে 50 বছরের মধ্যে হতে হবে।" }],
["extra", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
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
sentenceText: "প্রদান " + fmtMoney("USD", r.extra) + " প্রতি মাসে অতিরিক্ত সঞ্চয় করে " + fmtMoney("USD", r.saved) + " সুদে এবং ঋণ শেষ করে " + r.monthsSaved + " মাস আগে।"
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "সাশ্রয় করা সুদ: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "অতিরিক্ত পেমেন্ট ছাড়া সুদ: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "অতিরিক্ত পেমেন্ট ছাড়া সুদের মধ্যে সাশ্রয় করা সুদের বার");
renderTable(ctx.breakBody, [
["সাধারণ মাসিক পেমেন্ট", fmtMoney("USD", r.basePay)],
["অতিরিক্ত পেমেন্ট ছাড়া মাস", "" + r.baseMonths],
["অতিরিক্ত পেমেন্ট ছাড়া সুদ", fmtMoney("USD", r.baseInterest)],
["অতিরিক্ত পেমেন্টসহ মাস", "" + r.newMonths],
["অতিরিক্ত পেমেন্টসহ সুদ", fmtMoney("USD", r.newInterest)],
["সাশ্রয় করা সুদ (আপনার ফলাফল)", fmtMoney("USD", r.saved)],
["সাশ্রয় করা মাস", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["hours", { min: 0, max: 168, rangeMsg: "সপ্তাহে ঘণ্টা 0 থেকে 168-এর মধ্যে হতে হবে।" }]]);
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
sent = "অস্ট্রেলিয়ায়, " + fmtNum(r.otHours, 2) + " ওভারটাইম ঘণ্টার বেতন " + fmtMoney("USD", r.pay) + ": প্রথম " + fmtNum(first2, 2) + " ঘণ্টা " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") এবং অন্যটি " + fmtNum(rest, 2) + " ঘণ্টা " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "অস্ট্রেলিয়ায়, " + fmtNum(r.otHours, 2) + " ওভারটাইম ঘণ্টা " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") পে " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "USA-তে, " + fmtNum(r.otHours, 2) + " ওভারটাইম ঘণ্টা " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") পে " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "ওভারটাইম ঘণ্টা: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "সাধারণ ঘণ্টা: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "কাজের ঘণ্টার মধ্যে ওভারটাইম ঘণ্টার বার");
renderTable(ctx.breakBody, [
["ঘণ্টাপ্রতি হার", fmtMoney("USD", r.rate)],
["ওভারটাইম হার", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["মোট কাজের ঘণ্টা", fmtNum(r.hours, 2)],
["সাধারণ ঘণ্টা", fmtNum(r.ordinary, 2)],
["ওভারটাইম ঘণ্টা", fmtNum(r.otHours, 2)],
["ওভারটাইম বেতন (আপনার ফলাফল)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["coats", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["coverage", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["waste", { min: 0, max: 100, rangeMsg: "বর্জ্য 0% থেকে 100%-এর মধ্যে হতে হবে।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " লিটার"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "জন্য " + fmtNum(r.area, 2) + " বর্গমিটার সঙ্গে " + fmtNum(r.coats, 2) + " কোট লাগবে " + fmtNum(r.litres, 2) + " লিটার রং, যা " + r.tins + " 5 লিটারের টিন।"
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "প্রয়োজনীয় রং: " + fmtNum(r.litres, 2) + " লিটার";
ctx.legendB.textContent = "5 লিটারের টিন: " + r.tins;
ctx.bar.setAttribute("aria-label", "20 লিটারের মধ্যে প্রয়োজনীয় লিটারের বার");
renderTable(ctx.breakBody, [
["দেয়ালের ক্ষেত্রফল", fmtNum(r.area, 2) + " বর্গমিটার"],
["Coats", fmtNum(r.coats, 2)],
["এক কোটের জন্য রং", fmtNum(r.perCoat, 2) + " লিটার"],
["প্রয়োজনীয় রং (আপনার ফলাফল)", fmtNum(r.litres, 2) + " লিটার"],
["5 লিটারের টিন লাগবে", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["weeks", { min: 0, max: 52, rangeMsg: "ছুটির সপ্তাহ 0 থেকে 52-এর মধ্যে হতে হবে।" }],
["pay_rate", { min: 0, max: 100, rangeMsg: "বেতনের হার 100%-এর বেশি হতে পারে না।" }]]);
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
sentenceText: "সাপ্তাহিক বেতন " + fmtMoney("USD", r.weekly) + " জন্য " + fmtNum(r.weeks, 2) + " সপ্তাহ " + fmtNum(r.payRate, 2) + "% দেয় " + fmtMoney("USD", r.total) + " ছুটির জন্য।"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "ছুটির বেতন: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "বার্ষিক বেতন: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "বার্ষিক বেতনের মধ্যে ছুটির বেতনের বার");
renderTable(ctx.breakBody, [
["বার্ষিক বেতন", fmtMoney("USD", r.salary)],
["সাপ্তাহিক বেতন", fmtMoney("USD", r.weekly)],
["ছুটির সপ্তাহ", fmtNum(r.weeks, 2)],
["বেতনের হার", fmtNum(r.payRate, 2) + "%"],
["মোট ছুটির বেতন (আপনার ফলাফল)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "সেই পাসওয়ার্ড 128 অক্ষরের বেশি, যা এখানে যাচাই করা যায় না।" };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "খুব দুর্বল" : (entropy < 36 ? "দুর্বল" : (entropy < 60 ? "মোটামুটি" : (entropy < 80 ? "শক্তিশালী" : "খুব শক্তিশালী")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " বিট)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "এই পাসওয়ার্ডটি " + r.band + " সঙ্গে " + r.bits + " বিট এনট্রপি। এটি শুধুমাত্র আপনার ব্রাউজারে যাচাই করা হয়েছে এবং কোথাও পাঠানো হয়নি।"
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "শক্তি: " + r.band + " (" + r.bits + " বিট)";
ctx.legendB.textContent = "দৈর্ঘ্য: " + r.length + " অক্ষর";
ctx.bar.setAttribute("aria-label", "128 বিটের মধ্যে এনট্রপির বার");
renderTable(ctx.breakBody, [
["পাসওয়ার্ডের দৈর্ঘ্য", "" + r.length + " অক্ষর"],
["ছোট হাতের অক্ষর (a-z)", r.hasLower ? "হ্যাঁ (+26)" : "No"],
["বড় হাতের অক্ষর (A-Z)", r.hasUpper ? "হ্যাঁ (+26)" : "No"],
["অঙ্ক (0-9)", r.hasDigit ? "হ্যাঁ (+10)" : "No"],
["Symbols", r.hasSymbol ? "হ্যাঁ (+33)" : "No"],
["অক্ষর সেটের আকার", "" + r.pool],
["এনট্রপি (আপনার ফলাফল)", r.bits + " বিট"],
["ক্র্যাক করতে আনুমানিক সময়", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "শেষ মাসিকের প্রথম দিন ভবিষ্যতে হতে পারে না।" };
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
sentenceText: "আনুমানিক নির্ধারিত তারিখ " + fmtDate(r.due) + ", শেষ মাসিকের প্রথম দিনের 280 দিন পর। এটি শুধুমাত্র একটি অনুমান, চিকিৎসা পরামর্শ নয়।"
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "নির্ধারিত তারিখ: " + fmtDate(r.due);
ctx.legendB.textContent = "শেষ মাসিকের প্রথম দিন: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40 সপ্তাহের মধ্যে পার হওয়া সপ্তাহের বার");
renderTable(ctx.breakBody, [
["শেষ মাসিকের প্রথম দিন", fmtDate(r.lmp)],
["12 সপ্তাহের স্ক্যান (প্রায়)", fmtDate(r.scan12)],
["20 সপ্তাহের স্ক্যান (প্রায়)", fmtDate(r.scan20)],
["প্রথম ত্রৈমাসিক শেষ (13 সপ্তাহ, 6 দিন)", fmtDate(r.t1end)],
["দ্বিতীয় ত্রৈমাসিক শেষ (27 সপ্তাহ, 6 দিন)", fmtDate(r.t2end)],
["পূর্ণ মেয়াদ (37 সপ্তাহ)", fmtDate(r.fullTerm)],
["আনুমানিক নির্ধারিত তারিখ (আপনার ফলাফল)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["worked", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["year_days", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "কাজের দিন বছরের কর্মদিবসের চেয়ে বেশি হতে পারে না।" };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " দিন"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "সঙ্গে " + fmtNum(r.worked, 2) + " এর " + fmtNum(r.yearDays, 2) + " কর্মদিবস সম্পন্ন, আপনি উপার্জন করেছেন " + fmtNum(r.earned, 2) + " দিন আপনার " + fmtNum(r.allowance, 2) + "-দিনের ভাতা।"
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "অর্জিত দিন: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "এখনো অর্জন করার দিন: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "বার্ষিক ভাতার মধ্যে অর্জিত দিনের বার");
renderTable(ctx.breakBody, [
["বার্ষিক ভাতা", fmtNum(r.allowance, 2) + " দিন"],
["কর্মদিবস সম্পন্ন", fmtNum(r.worked, 2)],
["বছরে কর্মদিবস", fmtNum(r.yearDays, 2)],
["অর্জিত দিন (আপনার ফলাফল)", fmtNum(r.earned, 2) + " দিন"],
["এখনো অর্জন করার দিন", fmtNum(r.allowance - r.earned, 2) + " দিন"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "বয়স 16 থেকে 100-এর মধ্যে হতে হবে।" }],
["years", { min: 0, max: 60, rangeMsg: "চাকরির বছর 0 থেকে 60-এর মধ্যে হতে হবে।" }],
["weekly_pay", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "বিধিবদ্ধ ছাঁটাই বেতনের জন্য অন্তত 2 পূর্ণ বছরের চাকরি দরকার।" };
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
sentenceText: fmtNum(r.weeks, 2) + " সপ্তাহের বেতন " + fmtMoney("GBP", r.capped) + " প্রতি সপ্তাহে বিধিবদ্ধ ছাঁটাই বেতন " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "বেতনের সপ্তাহ: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "সবাই সর্বোচ্চ যা পেতে পারে: 30 সপ্তাহ";
ctx.bar.setAttribute("aria-label", "30 সপ্তাহের সর্বোচ্চের মধ্যে বেতনের সপ্তাহের বার");
renderTable(ctx.breakBody, [
["22 বছরের কম (প্রতিটি 0.5 সপ্তাহ)", "" + r.under22],
["22 থেকে 40 বছর বয়স (প্রতিটি 1 সপ্তাহ)", "" + r.mid],
["41 বা তার বেশি বয়স (প্রতিটি 1.5 সপ্তাহ)", "" + r.over41],
["মোট বেতনের সপ্তাহ", fmtNum(r.weeks, 2)],
["ব্যবহৃত সাপ্তাহিক বেতন (£751.00-এ সীমাবদ্ধ)", fmtMoney("GBP", r.capped)],
["বিধিবদ্ধ ছাঁটাই বেতন (আপনার ফলাফল)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["যুক্তরাষ্ট্র", "$", us], ["অস্ট্রেলিয়া", "A$", au], ["কানাডা", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "এ " + fmtNum(r.salary, 2) + " প্রতিটি মুদ্রায়, UK দেয় £" + fmtNum(r.uk, 2) + ", USA দেয় $" + fmtNum(r.us, 2) + ", অস্ট্রেলিয়া দেয় A$" + fmtNum(r.au, 2) + " এবং কানাডা দেয় C$" + fmtNum(r.ca, 2) + "। এটি শুধুমাত্র একটি অনুমান, পেশাদার পরামর্শ নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "সেরা হাতে পাওয়া বেতন: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "মোট বেতন: " + fmtNum(r.salary, 2) + " প্রতিটি মুদ্রায়";
ctx.bar.setAttribute("aria-label", "মোট বেতনের মধ্যে সেরা হাতে পাওয়া বেতনের বার");
renderTable(ctx.breakBody, [
["UK হাতে পাওয়া বেতন", "£" + fmtNum(r.uk, 2)],
["USA হাতে পাওয়া বেতন", "$" + fmtNum(r.us, 2)],
["অস্ট্রেলিয়া হাতে পাওয়া বেতন", "A$" + fmtNum(r.au, 2)],
["কানাডা হাতে পাওয়া বেতন", "C$" + fmtNum(r.ca, 2)],
["সর্বোচ্চ হাতে পাওয়া বেতন (আপনার ফলাফল)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["sacrifice", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "ত্যাগ করা পরিমাণ বেতনের চেয়ে বেশি হতে পারে না।" };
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
sentenceText: "ত্যাগ করা " + fmtMoney("AUD", r.sacrifice) + " সাশ্রয় করে " + fmtMoney("AUD", r.saved) + " করে; হাতে পাওয়া বেতন কমে হয় " + fmtMoney("AUD", r.takeAfter) + " এবং " + fmtMoney("AUD", r.superIn) + " সুপারে যায়।"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "সাশ্রয় করা কর: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "ত্যাগ করা হয়েছে: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "ত্যাগ করা পরিমাণের মধ্যে সাশ্রয় করা করের বার");
renderTable(ctx.breakBody, [
["পুরো বেতনের উপর কর", fmtMoney("AUD", r.taxBefore)],
["ত্যাগের পর কর", fmtMoney("AUD", r.taxAfter)],
["সাশ্রয় করা কর (আপনার ফলাফল)", fmtMoney("AUD", r.saved)],
["হাতে পাওয়া বেতন আগে", fmtMoney("AUD", r.takeBefore)],
["হাতে পাওয়া বেতন পরে", fmtMoney("AUD", r.takeAfter)],
["সুপারে পরিমাণ (15% তহবিল করের পর)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["sacrifice", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "ত্যাগ করা পরিমাণ বেতনের চেয়ে বেশি হতে পারে না।" };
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
sentenceText: "ত্যাগ করা " + fmtMoney("GBP", r.sacrifice) + " সাশ্রয় করে " + fmtMoney("GBP", r.saved) + " কর এবং National Insurance-এ; হাতে পাওয়া বেতন কমে হয় " + fmtMoney("GBP", r.takeAfter) + " এবং " + fmtMoney("GBP", r.sacrifice) + " আপনার পেনশনে যায়।"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "সাশ্রয় করা কর এবং National Insurance: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "ত্যাগ করা হয়েছে: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "ত্যাগ করা পরিমাণের মধ্যে সঞ্চয়ের বার");
renderTable(ctx.breakBody, [
["আয়কর আগে", fmtMoney("GBP", r.taxBefore)],
["National Insurance আগে", fmtMoney("GBP", r.niBefore)],
["আয়কর পরে", fmtMoney("GBP", r.taxAfter)],
["National Insurance পরে", fmtMoney("GBP", r.niAfter)],
["মোট সাশ্রয় (আপনার ফলাফল)", fmtMoney("GBP", r.saved)],
["হাতে পাওয়া বেতন পরে", fmtMoney("GBP", r.takeAfter)],
["পেনশনে পরিমাণ", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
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
sentenceText: "একটি " + fmtMoney("USD", r.price) + " কেনাকাটা " + r.name + " মূল বিক্রয় কর " + fmtMoney("USD", r.tax) + ", তাই মোট " + fmtMoney("USD", r.price + r.tax) + "। কাউন্টি এবং শহরের কর আরও যোগ হতে পারে।"
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "মূল বিক্রয় কর: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "করের আগে দাম: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "মোট প্রদেয় অর্থের মধ্যে মূল বিক্রয় করের বার");
renderTable(ctx.breakBody, [
["করের আগে দাম", fmtMoney("USD", r.price)],
["মূল হার " + r.name, fmtNum(r.rate, 3) + "%"],
["মূল বিক্রয় কর (আপনার ফলাফল)", fmtMoney("USD", r.tax)],
["মোট প্রদেয়", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["loan_rate", { min: 0, max: 100, rangeMsg: "হার 0% থেকে 100%-এর মধ্যে হতে হবে।" }],
["savings_rate", { min: 0, max: 100, rangeMsg: "হার 0% থেকে 100%-এর মধ্যে হতে হবে।" }],
["months", { min: 1, max: 600, rangeMsg: "মাস 1 থেকে 600-এর মধ্যে হতে হবে।" }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "দুটো পছন্দই সমান: $" + fmtNum(r.loanSaved, 2) + " যেকোনোভাবে লাভ।";
if (r.loanSaved > r.savInt) return "ঋণ শোধ করা $" + fmtNum(r.loanSaved - r.savInt, 2) + " জেতে";
return "সঞ্চয় $" + fmtNum(r.savInt - r.loanSaved, 2) + " জেতে";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ধরে " + r.months + " মাস, ঋণ শোধ করলে সাশ্রয় হয় " + fmtMoney("USD", r.loanSaved) + " সুদে এবং সঞ্চয় আয় করে " + fmtMoney("USD", r.savInt) + " সুদে।"
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "ঋণের সুদ সাশ্রয়: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "অর্জিত সঞ্চয়ের সুদ: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "দুটি লাভের মধ্যে জয়ী পছন্দের বার");
renderTable(ctx.breakBody, [
["মাসিক পরিমাণ", fmtMoney("USD", r.amount)],
["তুলনা করা মাস", "" + r.months],
["ঋণের সুদ সাশ্রয়", fmtMoney("USD", r.loanSaved)],
["অর্জিত সঞ্চয়ের সুদ", fmtMoney("USD", r.savInt)],
["বিজয়ী (আপনার ফলাফল)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "ঘণ্টা ঋণাত্মক হতে পারে না।" }],
["day_rate", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["night_hours", { min: 0, rangeMsg: "ঘণ্টা ঋণাত্মক হতে পারে না।" }],
["night_rate", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["weekend_hours", { min: 0, rangeMsg: "ঘণ্টা ঋণাত্মক হতে পারে না।" }],
["weekend_rate", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }]]);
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
sentenceText: "দিনের বেতন " + fmtMoney("USD", r.day) + " + রাতের বেতন " + fmtMoney("USD", r.night) + " + সপ্তাহান্তের বেতন " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " শিফটের জন্য।"
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "দিনের বেতন: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "রাত + সপ্তাহান্তের বেতন: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "মোট শিফট বেতনের মধ্যে দিনের বেতনের বার");
renderTable(ctx.breakBody, [
["দিনের বেতন (" + fmtNum(r.v.day_hours, 2) + " ঘণ্টা)", fmtMoney("USD", r.day)],
["রাতের বেতন (" + fmtNum(r.v.night_hours, 2) + " ঘণ্টা)", fmtMoney("USD", r.night)],
["সপ্তাহান্তের বেতন (" + fmtNum(r.v.weekend_hours, 2) + " ঘণ্টা)", fmtMoney("USD", r.weekend)],
["মোট বেতন (আপনার ফলাফল)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "সেই জাগার সময় বৈধ নয়। ঘণ্টা ও মিনিট ব্যবহার করুন।" };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "ঘুম আসতে সময় 0 থেকে 120 মিনিটের মধ্যে হতে হবে।" }]]);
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
sentenceText: "জাগতে " + r.wake + " 90 মিনিটের 5টি ঘুমের চক্রের পর, ঘুমাতে যান " + r.bed[5] + "। 6টি চক্রের জন্য ঘুমাতে যান " + r.bed[6] + ", এবং 4টি চক্র " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "সেরা ঘুমের সময় (5 চক্র, 7.5 ঘণ্টা): " + r.bed[5];
ctx.legendB.textContent = "6 চক্র (9 ঘণ্টা): " + r.bed[6] + "  |  4 চক্র (6 ঘণ্টা): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9 ঘণ্টার মধ্যে 7.5 ঘণ্টা ঘুমের বার");
renderTable(ctx.breakBody, [
["জাগার সময়", r.wake],
["ঘুম আসতে সময় (মিনিট)", "" + Math.round(r.fall)],
["6 চক্রের (9 ঘণ্টা) ঘুমের সময়", r.bed[6]],
["5 চক্রের (7.5 ঘণ্টা, আপনার ফলাফল) ঘুমের সময়", r.bed[5]],
["4 চক্রের (6 ঘণ্টা) ঘুমের সময়", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "ধাপ প্রতিদিন 0 থেকে 100,000-এর মধ্যে হতে হবে।" }],
["weight", { min: 20, max: 300, rangeMsg: "ওজন 20 থেকে 300 kg-এর মধ্যে হতে হবে।" }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " ক্যালোরি"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " ধাপ " + fmtNum(r.weight, 2) + " কেজি প্রায় পোড়ায় " + r.kcal + " ক্যালোরি। এটি শুধুমাত্র একটি সাধারণ নির্দেশিকা, চিকিৎসা পরামর্শ নয়।"
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "পোড়ানো ক্যালোরি: " + r.kcal;
ctx.legendB.textContent = "ধাপ: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000 ধাপের মধ্যে ধাপের বার");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["শরীরের ওজন", fmtNum(r.weight, 2) + " কেজি"],
["5,000 ধাপের ক্যালোরি", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 ধাপের ক্যালোরি", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 ধাপের ক্যালোরি", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["পোড়ানো ক্যালোরি (আপনার ফলাফল)", r.kcal + " ক্যালোরি"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "এটি বৈধ IPv4 ঠিকানা নয়। ডট দিয়ে আলাদা করে 0 থেকে 255-এর মধ্যে চারটি সংখ্যা ব্যবহার করুন।" };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "এটি বৈধ IPv4 ঠিকানা নয়। ডট দিয়ে আলাদা করে 0 থেকে 255-এর মধ্যে চারটি সংখ্যা ব্যবহার করুন।" };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "এটি বৈধ IPv4 ঠিকানা নয়। ডট দিয়ে আলাদা করে 0 থেকে 255-এর মধ্যে চারটি সংখ্যা ব্যবহার করুন।" };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "প্রিফিক্স দৈর্ঘ্য 0 থেকে 32 হতে হবে।" }]]);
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
sentenceText: "নেটওয়ার্ক " + ipText(r.network) + ", ব্রডকাস্ট " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " ব্যবহারযোগ্য হোস্ট।"
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "নেটওয়ার্ক: " + ipText(r.network);
ctx.legendB.textContent = "ব্রডকাস্ট: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32 বিটের মধ্যে প্রিফিক্স দৈর্ঘ্যের বার");
renderTable(ctx.breakBody, [
["ঠিকানা দেওয়া হয়েছে", r.ip],
["সাবনেট মাস্ক", ipText(r.mask)],
["নেটওয়ার্ক ঠিকানা (আপনার ফলাফল)", ipText(r.network) + "/" + r.prefix],
["ব্রডকাস্ট ঠিকানা", ipText(r.broadcast)],
["প্রথম ব্যবহারযোগ্য হোস্ট", ipText(r.first)],
["শেষ ব্যবহারযোগ্য হোস্ট", ipText(r.last)],
["ব্যবহারযোগ্য হোস্ট", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "পরিমাণ ঋণাত্মক হতে পারে না।" }],
["tile_length", { min: 0, rangeMsg: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" }],
["tile_width", { min: 0, rangeMsg: "দৈর্ঘ্য শূন্যের বেশি হতে হবে।" }],
["waste", { min: 0, max: 100, rangeMsg: "বর্জ্য 0% থেকে 100%-এর মধ্যে হতে হবে।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " টাইলস"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "জন্য " + fmtNum(r.area, 2) + " বর্গমিটার লাগবে " + r.tiles + " টাইলস, যা " + r.boxes + " 10-এর বাক্স।"
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "প্রয়োজনীয় টাইলস: " + r.tiles;
ctx.legendB.textContent = "10-এর বাক্স: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500 টাইলের মধ্যে প্রয়োজনীয় টাইলের বার");
renderTable(ctx.breakBody, [
["মেঝের ক্ষেত্রফল", fmtNum(r.area, 2) + " বর্গমিটার"],
["একটি টাইলের ক্ষেত্রফল", fmtNum(r.tileArea, 4) + " বর্গমিটার"],
["বর্জ্য ছাড়া টাইলস", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["প্রয়োজনীয় টাইলস (আপনার ফলাফল)", "" + r.tiles],
["10-এর বাক্স লাগবে", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "ওজন 20 থেকে 300 kg-এর মধ্যে হতে হবে।" }],
["activity", { min: 0, max: 5, rangeMsg: "কার্যকলাপ প্রতিদিন 0 থেকে 5 ঘণ্টার মধ্যে হতে হবে।" }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " লিটার"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "এ " + fmtNum(r.weight, 2) + " কেজি সঙ্গে " + fmtNum(r.activity, 2) + " সক্রিয় ঘণ্টা, লক্ষ্য রাখুন " + fmtNum(r.litres, 1) + " লিটার পানি প্রতিদিন। এটি শুধুমাত্র একটি সাধারণ নির্দেশিকা, চিকিৎসা পরামর্শ নয়।"
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "দৈনিক গ্রহণ: " + fmtNum(r.litres, 1) + " লিটার";
ctx.legendB.textContent = "নির্দেশিকা: দিনে সর্বোচ্চ প্রায় 4 লিটার";
ctx.bar.setAttribute("aria-label", "4 লিটারের মধ্যে দৈনিক গ্রহণের বার");
renderTable(ctx.breakBody, [
["মূল পরিমাণ (প্রতি kg-এ 35 ml)", fmtNum(r.base, 2) + " লিটার"],
["কার্যকলাপের জন্য অতিরিক্ত (প্রতি ঘণ্টায় 400 ml)", fmtNum(r.extra, 2) + " লিটার"],
["দৈনিক পানি গ্রহণ (আপনার ফলাফল)", fmtNum(r.litres, 1) + " লিটার"],
["মিলিলিটারে", fmtNum(r.litres * 1000, 0) + " মিলি"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "ছুটি ঋণাত্মক হতে পারে না।" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "শুরুর তারিখ শেষ তারিখের পরে।" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "ছুটি সীমার মধ্যে কর্মদিবসের চেয়ে বেশি হতে পারে না।" };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " কর্মদিবস" : " কর্মদিবস"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "থেকে " + fmtDate(r.start) + " পর্যন্ত " + fmtDate(r.end) + " আছে " + r.business + " " + pluralWord(r.business, "কর্মদিবস", "কর্মদিবস") + ", এবং সঙ্গে " + r.holidays + " " + pluralWord(r.holidays, "সরকারি ছুটি", "সরকারি ছুটি") + " বাদ দিলে আছে " + r.working + " " + pluralWord(r.working, "কর্মদিবস", "কর্মদিবস") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "কর্মদিবস: " + r.working;
ctx.legendB.textContent = "ছুটির আগে কর্মদিবস: " + r.business;
ctx.bar.setAttribute("aria-label", "কর্মদিবসের মধ্যে কাজের দিনের বার");
renderTable(ctx.breakBody, [
["শুরুর তারিখ", fmtDate(r.start)],
["শেষ তারিখ", fmtDate(r.end)],
["মোট দিন (দুটো প্রান্তই গণনা করা হয়েছে)", "" + r.total],
["সপ্তাহান্তের দিন", "" + r.weekend],
["কর্মদিবস", "" + r.business],
["সরকারি ছুটি", "" + r.holidays],
["কর্মদিবস (আপনার ফলাফল)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "কুকুরের বয়স (বছর)", min: 0, allowZero: false, max: 30 }
        ], "আপনার কুকুরের বয়স বছরে লিখুন, মানব-বছরের সমতুল্য এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।");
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
          ? "লগারিদমিক সূত্র অনুযায়ী একটি " + fmtSci(r.age) + "-বছর বয়সী কুকুর প্রায় " + fmtNum(r.log, 0) + " মানব বছরে। আকারের টেবিল দেয় " + fmtNum(r.table, 0) + " জন্য " + r.size + " কুকুর। পুরনো “7 দিয়ে গুণ” নিয়মে হতো " + fmtNum(r.myth, 0) + " — এটি একটি ভ্রান্ত ধারণা, কারণ কুকুর প্রথম দুই বছর দ্রুত পার করে, তারপর অনেক ধীরে বুড়ো হয়।"
          : "একটি কুকুরছানা " + fmtSci(r.age) + " বছর প্রায় " + fmtNum(r.table, 0) + " মানব বছরে আকারের টেবিল অনুযায়ী (কুকুরের জীবনের প্রথম বছর প্রায় 15 মানব বছর)। লগারিদমিক সূত্র শুধু 1 বছর বয়স থেকে প্রযোজ্য। পুরনো “7 দিয়ে গুণ” নিয়মে হতো " + fmtNum(r.myth, 0) + " — এটি একটি ভ্রান্ত ধারণা, কারণ কুকুর শুরুতে তার চেয়ে অনেক দ্রুত পরিপক্ক হয়।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " মানব বছর",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "মানব বছর: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "কুকুরের বছর: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "বার দেখায় " + fmtNum(r.value, 0) + " 100-এর স্কেলে মানব বছর");
        var rows = [
          ["কুকুরের বয়স", fmtSci(r.age) + pluralWord(r.age, " বছর", " বছর")],
          ["মানব বছর, লগারিদমিক সূত্র (আপনার ফলাফল)", r.log !== null ? fmtNum(r.log, 0) : "1 বছর বয়স থেকে প্রযোজ্য"],
          ["মানব বছর, আকারের টেবিল — ছোট কুকুর", fmtNum(r.small, 0)],
          ["মানব বছর, আকারের টেবিল — মাঝারি কুকুর", fmtNum(r.medium, 0)],
          ["মানব বছর, আকারের টেবিল — বড় কুকুর", fmtNum(r.large, 0)],
          ["পুরনো 7-বছরের নিয়ম (একটি ভ্রান্ত ধারণা)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "উপরে একটি তারিখ বেছে নিন, সেই রাতের চাঁদের পর্যায় এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।" };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "সেই তারিখ পড়া যায়নি। তারিখটি আবার বেছে নিন।" };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["অমাবস্যা", "বর্ধমান অর্ধচন্দ্র", "প্রথম চতুর্থাংশ", "বর্ধমান পূর্ণপ্রায় চাঁদ", "পূর্ণিমা", "ক্ষীয়মাণ পূর্ণপ্রায় চাঁদ", "শেষ চতুর্থাংশ", "ক্ষীয়মাণ অর্ধচন্দ্র"];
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
          sentenceText: "" + fmtDateLong(r.date) + " চাঁদ একটি " + r.name + ", " + fmtNum(r.age, 1) + " দিন চলছে তার 29.53-দিনের চক্রের, এবং " + fmtNum(r.illum, 0) + "% আলোকিত। পরবর্তী অমাবস্যা " + fmtDateLong(r.nextNew) + " এবং পরবর্তী পূর্ণিমা " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "সূর্যের আলোয় আলোকিত: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "চাঁদের বয়স: " + fmtNum(r.age, 1) + " দিন";
        ctx.bar.setAttribute("aria-label", "বার দেখায় " + fmtNum(r.illum, 0) + " শতাংশ চাঁদের আলোকিত অংশ");
        renderTable(ctx.breakBody, [
          ["চাঁদের পর্যায় (আপনার ফলাফল)", r.name],
          ["আলোকিত অংশ", fmtNum(r.illum, 1) + "%"],
          ["চাঁদের বয়স", fmtNum(r.age, 1) + " দিন"],
          ["পরবর্তী অমাবস্যা", fmtDateLong(r.nextNew)],
          ["পরবর্তী পূর্ণিমা", fmtDateLong(r.nextFull)],
          ["যাচাইয়ের তারিখ", fmtDateLong(r.date)]
        ]);
      }
    };

})();
