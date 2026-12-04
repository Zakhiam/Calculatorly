ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "آغاز کی تاریخ اختتامی تاریخ کے بعد ہے۔" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " کاروباری دن" : " کاروباری دن"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "سے " + fmtDate(r.start) + " کو " + fmtDate(r.end) + " وہاں ہیں " + r.total + " کل دن، " + r.weekend + " ان میں سے ہفتے کے آخر کے دن، چھوڑ کر " + r.business + " کاروباری دن"
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "کاروباری دن: " + r.business;
ctx.legendB.textContent = "ویک اینڈ کے دن: " + r.weekend;
ctx.bar.setAttribute("aria-label", "بار کل دنوں میں سے کاروباری دن دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["تاریخ شروع", fmtDate(r.start)],
["اختتامی تاریخ", fmtDate(r.end)],
["کل دن (دونوں سرے شمار کیے گئے)", "" + r.total],
["ویک اینڈ کے دن", "" + r.weekend],
["کاروباری دن (آپ کا نتیجہ)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "لمبائی صفر سے زیادہ ہونی چاہیے۔" }],
["width", { min: 0, rangeMsg: "لمبائی صفر سے زیادہ ہونی چاہیے۔" }],
["depth", { min: 0, rangeMsg: "لمبائی صفر سے زیادہ ہونی چاہیے۔" }],
["waste", { min: 0, max: 100, rangeMsg: "فضلہ 0% اور 100% کے درمیان ہونا چاہیے۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "لمبائی صفر سے زیادہ ہونی چاہیے۔" };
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
sentenceText: "سلیب کی ضرورت ہے۔ " + fmtNum(r.withWaste, 2) + " کچرے کے ساتھ کنکریٹ کا m³ شامل ہے، جو کہ ہے۔ " + r.bags + " 25 کلوگرام اور وزنی بیگ " + fmtNum(r.weight, 2) + " کلو"
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "آرڈر کرنے کا حجم: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "فضلہ کے بغیر حجم: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "بار 5 کیوبک میٹر میں سے آرڈر کرنے کے لیے والیوم دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["فضلہ کے بغیر حجم", fmtNum(r.vol, 2) + " m³"],
["فضلہ کے ساتھ حجم (آپ کا نتیجہ)", fmtNum(r.withWaste, 2) + " m³"],
["25 کلو بیگ کی ضرورت ہے۔", "" + r.bags],
["کنکریٹ کا وزن", fmtNum(r.weight, 2) + " کلو"]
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
if (!f) return { ok: false, state: "invalid", message: "وہ تاریخ درست نہیں ہے۔ تاریخ چننے والا استعمال کریں۔" };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "ہدف کی تاریخ ماضی میں ہے۔" };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " دن، " + r.hours + " گھنٹے، " + r.minutes + " منٹ، " + r.seconds + " سیکنڈ";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "تک " + fmtDate(r.target) + " وہاں ہیں " + r.days + " دن " + r.hours + " گھنٹے، " + r.minutes + " منٹ اور " + r.seconds + " سیکنڈ باقی شمار کو اپ ڈیٹ کرنے کے لیے صفحہ کو ریفریش کریں۔"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "باقی دن: " + r.days;
ctx.legendB.textContent = "ہدف کی تاریخ: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "بار ایک سال کے چھوڑے ہوئے دن دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["ہدف کی تاریخ", fmtDate(r.target)],
["دن رہ گئے۔", "" + r.days],
["ہفتے باقی ہیں۔", fmtNum(r.days / 7, 2)],
["کل میں گھنٹے باقی ہیں۔", fmtNum(r.days * 24 + r.hours, 0)],
["باقی وقت (آپ کا نتیجہ)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "شرحیں 0% اور 100% کے درمیان ہونی چاہئیں۔" }],
["variable_rate", { min: 0, max: 100, rangeMsg: "شرحیں 0% اور 100% کے درمیان ہونی چاہئیں۔" }],
["term", { min: 1, max: 50, rangeMsg: "مدت 1 سے 50 سال کے درمیان ہونی چاہیے۔" }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "دونوں قرضوں کی لاگت یکساں ہے: مجموعی طور پر $" + fmtNum(r.fixedTotal, 2) + "۔";
if (r.fixedTotal < r.varTotal) return "فکسڈ $" + fmtNum(r.varTotal - r.fixedTotal, 2) + " سے سستا ہے۔";
return "متغیر $" + fmtNum(r.fixedTotal - r.varTotal, 2) + " سے سستا ہے۔";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "مقررہ اخراجات " + fmtMoney("USD", r.fixedTotal) + " کل اور متغیر اخراجات میں " + fmtMoney("USD", r.varTotal) + " مجموعی طور پر " + r.months + " مہینوں، اگر متغیر شرح کبھی حرکت نہیں کرتی ہے۔"
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "مقررہ کل: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "متغیر کل: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "بار مہنگے کل میں سے سستا ٹوٹل دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["فکسڈ ماہانہ ادائیگی", fmtMoney("USD", r.fixedPay)],
["متغیر ماہانہ ادائیگی", fmtMoney("USD", r.varPay)],
["فکسڈ کل لاگت", fmtMoney("USD", r.fixedTotal)],
["متغیر کل لاگت", fmtMoney("USD", r.varTotal)],
["فرق (آپ کا نتیجہ)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["costs", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["hours", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " فی گھنٹہ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ڈھانپنا " + fmtMoney("USD", r.total) + " ختم " + fmtNum(r.hours, 2) + " بل کے قابل گھنٹے، چارج " + fmtMoney("USD", r.rate) + " ایک گھنٹہ"
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "ہدف آمدنی: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "کاروباری اخراجات: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "بار جس کا احاطہ کرنے کے لیے سالانہ کل میں سے ہدف کی آمدنی ظاہر ہوتی ہے۔");
renderTable(ctx.breakBody, [
["ہدف سالانہ آمدنی", fmtMoney("USD", r.salary)],
["سالانہ کاروباری اخراجات", fmtMoney("USD", r.costs)],
["کور کرنے کے لیے سالانہ کل", fmtMoney("USD", r.total)],
["بل کے قابل اوقات", fmtNum(r.hours, 2)],
["گھنٹہ کی شرح (آپ کا نتیجہ)", fmtMoney("USD", r.rate) + " فی گھنٹہ"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["rate", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "ادائیگی کی تاریخ مقررہ تاریخ سے پہلے ہے، اس لیے دیر سے سود واجب الادا نہیں ہے۔" };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " پر رسید " + fmtNum(r.rate, 2) + "% ایک سال، ادا کیا " + r.days + " دن کی تاخیر، واجب الادا " + fmtMoney("USD", r.interest) + " سود میں"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "دن دیر سے: " + r.days;
ctx.legendB.textContent = "سود: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "بار ایک سال کے بعد کے دن دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["رسید کی رقم", fmtMoney("USD", r.amount)],
["سالانہ شرح سود", fmtNum(r.rate, 2) + "%"],
["دن کی تاخیر", "" + r.days],
["واجب الادا سود (آپ کا نتیجہ)", fmtMoney("USD", r.interest)],
["ادائیگی کے لیے کل (انوائس + سود)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["a_bonus", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["a_benefits", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["b_salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["b_bonus", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["b_benefits", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "دونوں پیشکشیں برابر ہیں: $" + fmtNum(r.aTotal, 2) + " ہر ایک۔";
if (r.aTotal > r.bTotal) return "پیشکش A $" + fmtNum(r.aTotal - r.bTotal, 2) + " سے بہتر ہے۔";
return "پیشکش B $" + fmtNum(r.bTotal - r.aTotal, 2) + " سے بہتر ہے۔";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "پیشکش A کی قیمت $ ہے۔" + fmtNum(r.aTotal, 2) + " ایک سال اور پیشکش B کی قیمت $ ہے۔" + fmtNum(r.bTotal, 2) + " ایک سال"
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "کل پیشکش: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "پیشکش B کل: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "بار دو ٹوٹل میں سے بہتر پیشکش دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["پیشکش A: تنخواہ", fmtMoney("USD", r.a.a_salary)],
["پیشکش A: بونس + فوائد", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["کل پیشکش (آپ کا نتیجہ)", fmtMoney("USD", r.aTotal)],
["پیشکش B: تنخواہ", fmtMoney("USD", r.b.b_salary)],
["پیشکش B: بونس + فوائد", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["B کل پیش کریں۔", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["rate", { min: 0, max: 100, rangeMsg: "شرحیں 0% اور 100% کے درمیان ہونی چاہئیں۔" }],
["term", { min: 1, max: 50, rangeMsg: "مدت 1 سے 50 سال کے درمیان ہونی چاہیے۔" }],
["extra", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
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
sentenceText: "ادا کرنا " + fmtMoney("USD", r.extra) + " ایک مہینہ اضافی بچاتا ہے۔ " + fmtMoney("USD", r.saved) + " سود میں اور قرض ختم کرتا ہے۔ " + r.monthsSaved + " مہینے پہلے."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "سود بچا لیا: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "اضافی ادائیگیوں کے بغیر سود: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "اضافی ادائیگیوں کے بغیر سود میں سے بچائے گئے سود کو ظاہر کرنے والا بار");
renderTable(ctx.breakBody, [
["عام ماہانہ ادائیگی", fmtMoney("USD", r.basePay)],
["اضافی ادائیگیوں کے بغیر مہینے", "" + r.baseMonths],
["اضافی ادائیگیوں کے بغیر سود", fmtMoney("USD", r.baseInterest)],
["اضافی ادائیگیوں کے ساتھ مہینے", "" + r.newMonths],
["اضافی ادائیگیوں کے ساتھ سود", fmtMoney("USD", r.newInterest)],
["سود بچ گئی (آپ کا نتیجہ)", fmtMoney("USD", r.saved)],
["مہینے بچ گئے۔", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["hours", { min: 0, max: 168, rangeMsg: "ایک ہفتے میں گھنٹے 0 اور 168 کے درمیان ہونے چاہئیں۔" }]]);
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
sent = "آسٹریلیا میں، " + fmtNum(r.otHours, 2) + " اوور ٹائم گھنٹے کی ادائیگی " + fmtMoney("USD", r.pay) + ": پہلا " + fmtNum(first2, 2) + " گھنٹے پر " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") اور دوسرا " + fmtNum(rest, 2) + " گھنٹے پر " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "آسٹریلیا میں، " + fmtNum(r.otHours, 2) + " پر اوور ٹائم گھنٹے " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") ادا کریں۔ " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "امریکہ میں، " + fmtNum(r.otHours, 2) + " پر اوور ٹائم گھنٹے " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") ادا کریں۔ " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "اوور ٹائم گھنٹے: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "عام گھنٹے: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "بار کام کے اوقات میں سے اوور ٹائم گھنٹے دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["فی گھنٹہ کی شرح", fmtMoney("USD", r.rate)],
["اوور ٹائم کی شرح", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["کل گھنٹے کام کیا۔", fmtNum(r.hours, 2)],
["عام گھنٹے", fmtNum(r.ordinary, 2)],
["اوور ٹائم گھنٹے", fmtNum(r.otHours, 2)],
["اوور ٹائم تنخواہ (آپ کا نتیجہ)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["coats", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["coverage", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["waste", { min: 0, max: 100, rangeMsg: "فضلہ 0% اور 100% کے درمیان ہونا چاہیے۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " لیٹر"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "کے لیے " + fmtNum(r.area, 2) + " m² کے ساتھ " + fmtNum(r.coats, 2) + " کوٹ آپ کی ضرورت ہے " + fmtNum(r.litres, 2) + " پینٹ کے لیٹر، جو ہے " + r.tins + " 5 لیٹر کے ٹن."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "پینٹ کی ضرورت ہے: " + fmtNum(r.litres, 2) + " لیٹر";
ctx.legendB.textContent = "ٹن 5 لیٹر: " + r.tins;
ctx.bar.setAttribute("aria-label", "بار 20 لیٹر میں سے ضروری لیٹر دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["دیوار کا علاقہ", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["ایک کوٹ کے لیے پینٹ کریں۔", fmtNum(r.perCoat, 2) + " لیٹر"],
["پینٹ کی ضرورت ہے (آپ کا نتیجہ)", fmtNum(r.litres, 2) + " لیٹر"],
["5 لیٹر ٹن کی ضرورت ہے۔", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["weeks", { min: 0, max: 52, rangeMsg: "چھٹی کے ہفتوں کا وقت 0 اور 52 کے درمیان ہونا چاہیے۔" }],
["pay_rate", { min: 0, max: 100, rangeMsg: "تنخواہ کی شرح 100% سے زیادہ نہیں ہو سکتی۔" }]]);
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
sentenceText: "ہفتہ وار تنخواہ " + fmtMoney("USD", r.weekly) + " کے لیے " + fmtNum(r.weeks, 2) + " ہفتوں میں " + fmtNum(r.payRate, 2) + "% دیتا ہے۔ " + fmtMoney("USD", r.total) + " چھٹی کے لیے"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "چھٹی کی تنخواہ: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "سالانہ تنخواہ: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "بار جس میں چھٹی کی تنخواہ سالانہ تنخواہ میں سے ظاہر ہوتی ہے۔");
renderTable(ctx.breakBody, [
["سالانہ تنخواہ", fmtMoney("USD", r.salary)],
["ہفتہ وار تنخواہ", fmtMoney("USD", r.weekly)],
["ہفتوں کی چھٹی", fmtNum(r.weeks, 2)],
["ادائیگی کی شرح", fmtNum(r.payRate, 2) + "%"],
["چھٹی کی کل تنخواہ (آپ کا نتیجہ)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "وہ پاس ورڈ 128 حروف سے زیادہ ہے، جسے یہاں چیک نہیں کیا جا سکتا۔" };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "بہت کمزور" : (entropy < 36 ? "کمزور" : (entropy < 60 ? "فیئر" : (entropy < 80 ? "مضبوط" : "بہت مضبوط")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " بٹس)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "یہ پاس ورڈ ہے۔ " + r.band + " کے ساتھ " + r.bits + " اینٹروپی کے بٹس اسے صرف آپ کے براؤزر میں چیک کیا گیا تھا اور اسے کبھی بھی کہیں نہیں بھیجا گیا تھا۔"
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "طاقت: " + r.band + " (" + r.bits + " بٹس)";
ctx.legendB.textContent = "لمبائی: " + r.length + " حروف";
ctx.bar.setAttribute("aria-label", "بار 128 بٹس میں سے اینٹروپی دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["پاس ورڈ کی لمبائی", "" + r.length + " حروف"],
["چھوٹے حروف (a-z)", r.hasLower ? "ہاں (+26)" : "No"],
["بڑے حروف (A-Z)", r.hasUpper ? "ہاں (+26)" : "No"],
["ہندسے (0-9)", r.hasDigit ? "ہاں (+10)" : "No"],
["Symbols", r.hasSymbol ? "ہاں (+33)" : "No"],
["کریکٹر سیٹ سائز", "" + r.pool],
["اینٹروپی (آپ کا نتیجہ)", r.bits + " بٹس"],
["ٹوٹنے کا تخمینہ وقت", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "آخری پیریڈ کا پہلا دن مستقبل میں نہیں ہو سکتا۔" };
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
sentenceText: "متوقع مقررہ تاریخ ہے۔ " + fmtDate(r.due) + "آخری مدت کے پہلے دن کے 280 دن بعد۔ یہ صرف ایک تخمینہ ہے، طبی مشورہ نہیں۔"
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "مقررہ تاریخ: " + fmtDate(r.due);
ctx.legendB.textContent = "آخری مدت کا پہلا دن: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "بار جو 40 ہفتوں میں سے گزرے ہوئے ہفتوں کو دکھاتا ہے۔");
renderTable(ctx.breakBody, [
["آخری پیریڈ کا پہلا دن", fmtDate(r.lmp)],
["12 ہفتے کا اسکین (تقریباً)", fmtDate(r.scan12)],
["20 ہفتے کا اسکین (تقریباً)", fmtDate(r.scan20)],
["پہلا سہ ماہی ختم ہوتا ہے (13 ہفتے، 6 دن)", fmtDate(r.t1end)],
["دوسرا سہ ماہی ختم ہوتا ہے (27 ہفتے، 6 دن)", fmtDate(r.t2end)],
["مکمل مدت (37 ہفتے)", fmtDate(r.fullTerm)],
["متوقع مقررہ تاریخ (آپ کا نتیجہ)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["worked", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["year_days", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "کام کیے گئے دن سال میں کام کے دنوں سے زیادہ نہیں ہو سکتے۔" };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " دن"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "کے ساتھ " + fmtNum(r.worked, 2) + " کی " + fmtNum(r.yearDays, 2) + " کام کے دن ہو گئے، آپ نے کمایا " + fmtNum(r.earned, 2) + " آپ کے دن " + fmtNum(r.allowance, 2) + "- دن کا الاؤنس۔"
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "کمائے گئے دن: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "کمانے کے باقی دن: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "بار جو سالانہ الاؤنس سے کمائے گئے دن دکھاتا ہے۔");
renderTable(ctx.breakBody, [
["سالانہ الاؤنس", fmtNum(r.allowance, 2) + " دن"],
["کام کے دن ہو گئے۔", fmtNum(r.worked, 2)],
["سال میں کام کے دن", fmtNum(r.yearDays, 2)],
["کمائے گئے دن (آپ کا نتیجہ)", fmtNum(r.earned, 2) + " دن"],
["کمانے میں ابھی دن باقی ہیں۔", fmtNum(r.allowance - r.earned, 2) + " دن"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "عمر 16 اور 100 کے درمیان ہونی چاہیے۔" }],
["years", { min: 0, max: 60, rangeMsg: "سروس کے سال 0 اور 60 کے درمیان ہونے چاہئیں۔" }],
["weekly_pay", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "قانونی فالتو تنخواہ کے لیے کم از کم 2 پورے سال کی خدمت کی ضرورت ہے۔" };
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
sentenceText: fmtNum(r.weeks, 2) + " پر تنخواہ کے ہفتوں " + fmtMoney("GBP", r.capped) + " ایک ہفتہ کی قانونی فالتو تنخواہ دیتا ہے۔ " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "تنخواہ کے ہفتے: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "زیادہ تر کوئی بھی حاصل کر سکتا ہے: 30 ہفتے";
ctx.bar.setAttribute("aria-label", "بار جو 30 ہفتوں کی زیادہ سے زیادہ ادائیگی کے ہفتوں کو دکھاتا ہے۔");
renderTable(ctx.breakBody, [
["22 سال سے کم عمر (0.5 ہفتہ ہر)", "" + r.under22],
["22 سے 40 سال کی عمر (ہر ایک کے لیے 1 ہفتہ)", "" + r.mid],
["41 سال یا اس سے زیادہ عمر کے سال (1.5 ہر ہفتے)", "" + r.over41],
["تنخواہ کے کل ہفتوں", fmtNum(r.weeks, 2)],
["استعمال شدہ ہفتہ وار تنخواہ (£751.00 پر محدود)", fmtMoney("GBP", r.capped)],
["قانونی فالتو تنخواہ (آپ کا نتیجہ)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["آسٹریلیا", "A$", au], ["کینیڈا", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "پر " + fmtNum(r.salary, 2) + " ہر کرنسی میں، برطانیہ £ چھوڑتا ہے۔" + fmtNum(r.uk, 2) + ", USA چھوڑتا ہے $" + fmtNum(r.us, 2) + "، آسٹریلیا A$ چھوڑتا ہے۔" + fmtNum(r.au, 2) + " اور کینیڈا C$ چھوڑ دیتا ہے۔" + fmtNum(r.ca, 2) + ". یہ صرف ایک تخمینہ ہے، پیشہ ورانہ مشورہ نہیں۔"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "بہترین خالص تنخواہ: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "مجموعی تنخواہ: " + fmtNum(r.salary, 2) + " ہر کرنسی میں";
ctx.bar.setAttribute("aria-label", "بار جس میں مجموعی تنخواہ میں سے بہترین خالص تنخواہ دکھائی جاتی ہے۔");
renderTable(ctx.breakBody, [
["یوکے ٹیک ہوم تنخواہ", "£" + fmtNum(r.uk, 2)],
["USA ٹیک ہوم تنخواہ", "$" + fmtNum(r.us, 2)],
["آسٹریلیا ٹیک ہوم تنخواہ", "A$" + fmtNum(r.au, 2)],
["کینیڈا ٹیک ہوم تنخواہ", "C$" + fmtNum(r.ca, 2)],
["سب سے زیادہ خالص تنخواہ (آپ کا نتیجہ)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["sacrifice", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "قربان کی گئی رقم تنخواہ سے زیادہ نہیں ہو سکتی۔" };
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
sentenceText: "قربانی دینا " + fmtMoney("AUD", r.sacrifice) + " بچاتا ہے " + fmtMoney("AUD", r.saved) + " ٹیکس میں؛ خالص تنخواہ گر کر " + fmtMoney("AUD", r.takeAfter) + " اور " + fmtMoney("AUD", r.superIn) + " سپر میں جاتا ہے."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ٹیکس بچایا: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "قربانی: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "قربان کی گئی رقم میں سے بچائے گئے ٹیکس کو ظاہر کرنے والا بار");
renderTable(ctx.breakBody, [
["پوری تنخواہ پر ٹیکس", fmtMoney("AUD", r.taxBefore)],
["قربانی کے بعد ٹیکس", fmtMoney("AUD", r.taxAfter)],
["ٹیکس بچ گیا (آپ کا نتیجہ)", fmtMoney("AUD", r.saved)],
["ٹیک ہوم ادائیگی سے پہلے", fmtMoney("AUD", r.takeBefore)],
["خالص تنخواہ بعد", fmtMoney("AUD", r.takeAfter)],
["رقم سپر میں (15% فنڈ ٹیکس کے بعد)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["sacrifice", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "قربان کی گئی رقم تنخواہ سے زیادہ نہیں ہو سکتی۔" };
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
sentenceText: "قربانی دینا " + fmtMoney("GBP", r.sacrifice) + " بچاتا ہے " + fmtMoney("GBP", r.saved) + " ٹیکس اور نیشنل انشورنس میں؛ خالص تنخواہ گر کر " + fmtMoney("GBP", r.takeAfter) + " اور " + fmtMoney("GBP", r.sacrifice) + " آپ کی پنشن میں جاتا ہے۔"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ٹیکس اور نیشنل انشورنس کی بچت: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "قربانی: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "قربان کی گئی رقم میں سے بچت کو ظاہر کرنے والا بار");
renderTable(ctx.breakBody, [
["پہلے انکم ٹیکس", fmtMoney("GBP", r.taxBefore)],
["نیشنل انشورنس سے پہلے", fmtMoney("GBP", r.niBefore)],
["انکم ٹیکس کے بعد", fmtMoney("GBP", r.taxAfter)],
["نیشنل انشورنس کے بعد", fmtMoney("GBP", r.niAfter)],
["کل محفوظ شدہ (آپ کا نتیجہ)", fmtMoney("GBP", r.saved)],
["خالص تنخواہ بعد", fmtMoney("GBP", r.takeAfter)],
["پنشن میں رقم", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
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
sentenceText: "پر a " + fmtMoney("USD", r.price) + " میں خریدیں " + r.name + " بیس سیلز ٹیکس ہے " + fmtMoney("USD", r.tax) + "، تو کل ہے۔ " + fmtMoney("USD", r.price + r.tax) + ". کاؤنٹی اور سٹی ٹیکس میں مزید اضافہ ہو سکتا ہے۔"
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "بیس سیلز ٹیکس: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "ٹیکس سے پہلے قیمت: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "بار جس میں ادا کرنے کے لیے کل میں سے بنیادی سیلز ٹیکس دکھایا گیا ہے۔");
renderTable(ctx.breakBody, [
["ٹیکس سے پہلے کی قیمت", fmtMoney("USD", r.price)],
["میں بنیادی شرح " + r.name, fmtNum(r.rate, 3) + "%"],
["بیس سیلز ٹیکس (آپ کا نتیجہ)", fmtMoney("USD", r.tax)],
["ادا کرنے کے لیے کل", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["loan_rate", { min: 0, max: 100, rangeMsg: "شرحیں 0% اور 100% کے درمیان ہونی چاہئیں۔" }],
["savings_rate", { min: 0, max: 100, rangeMsg: "شرحیں 0% اور 100% کے درمیان ہونی چاہئیں۔" }],
["months", { min: 1, max: 600, rangeMsg: "مہینے 1 اور 600 کے درمیان ہونے چاہئیں۔" }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "دونوں انتخاب برابر ہیں: $" + fmtNum(r.loanSaved, 2) + " کسی بھی طرح سے حاصل کیا.";
if (r.loanSaved > r.savInt) return "قرض کی ادائیگی $" + fmtNum(r.loanSaved - r.savInt, 2) + " سے جیت جاتی ہے۔";
return "بچت $" + fmtNum(r.savInt - r.loanSaved, 2) + " سے جیت جاتی ہے۔";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ختم " + r.months + " مہینوں، قرض کی ادائیگی سے بچت ہوتی ہے۔ " + fmtMoney("USD", r.loanSaved) + " سود اور بچت کی آمدنی میں " + fmtMoney("USD", r.savInt) + " سود میں"
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "قرض کی سود بچ گئی: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "بچت سے حاصل کردہ سود: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "بار دو فوائد میں سے جیتنے والے انتخاب کو دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["ماہانہ رقم", fmtMoney("USD", r.amount)],
["مہینوں کا موازنہ", "" + r.months],
["قرض کا سود بچ گیا۔", fmtMoney("USD", r.loanSaved)],
["بچت پر سود حاصل ہوا۔", fmtMoney("USD", r.savInt)],
["فاتح (آپ کا نتیجہ)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "گھنٹے منفی نہیں ہو سکتے۔" }],
["day_rate", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["night_hours", { min: 0, rangeMsg: "گھنٹے منفی نہیں ہو سکتے۔" }],
["night_rate", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["weekend_hours", { min: 0, rangeMsg: "گھنٹے منفی نہیں ہو سکتے۔" }],
["weekend_rate", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }]]);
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
sentenceText: "دن کی تنخواہ " + fmtMoney("USD", r.day) + " + رات کی تنخواہ " + fmtMoney("USD", r.night) + " + ہفتے کے آخر میں تنخواہ " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " شفٹ کے لیے"
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "دن کی تنخواہ: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "رات + ہفتے کے آخر میں تنخواہ: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "بار جس میں کل شفٹ کی تنخواہ میں سے دن کی تنخواہ دکھائی جاتی ہے۔");
renderTable(ctx.breakBody, [
["دن کی تنخواہ (" + fmtNum(r.v.day_hours, 2) + " گھنٹے)", fmtMoney("USD", r.day)],
["رات کی تنخواہ (" + fmtNum(r.v.night_hours, 2) + " گھنٹے)", fmtMoney("USD", r.night)],
["ہفتے کے آخر میں تنخواہ (" + fmtNum(r.v.weekend_hours, 2) + " گھنٹے)", fmtMoney("USD", r.weekend)],
["کل تنخواہ (آپ کا نتیجہ)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "وہ جاگنے کا وقت درست نہیں ہے۔ گھنٹے اور منٹ استعمال کریں۔" };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "سونے کے منٹ 0 اور 120 کے درمیان ہونے چاہئیں۔" }]]);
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
sentenceText: "پر جاگنا " + r.wake + " 90 منٹ کے 5 نیند کے چکروں کے بعد، پر سو جائیں۔ " + r.bed[5] + ". 6 چکروں کے لیے سو جائیں۔ " + r.bed[6] + "، اور 4 سائیکلوں کے لیے " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "سونے کا بہترین وقت (5 سائیکل، 7.5 گھنٹے): " + r.bed[5];
ctx.legendB.textContent = "6 سائیکل (9 گھنٹے): " + r.bed[6] + "  |  4 سائیکل (6 گھنٹے): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "بار 9 گھنٹوں میں سے 7.5 گھنٹے کی نیند دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["جاگنے کا وقت", r.wake],
["سو جانے میں منٹ", "" + Math.round(r.fall)],
["سونے کا وقت 6 سائیکل (9 گھنٹے)", r.bed[6]],
["سونے کا وقت 5 سائیکلوں کے لیے (7.5 گھنٹے، آپ کا نتیجہ)", r.bed[5]],
["سونے کا وقت 4 سائیکل (6 گھنٹے)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "اقدامات ایک دن میں 0 اور 100,000 کے درمیان ہونے چاہئیں۔" }],
["weight", { min: 20, max: 300, rangeMsg: "وزن 20 سے 300 کلوگرام کے درمیان ہونا چاہیے۔" }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " کیلوریز"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " پر قدم " + fmtNum(r.weight, 2) + " کلو جلنے کے بارے میں " + r.kcal + " کیلوریز یہ صرف ایک عام گائیڈ ہے، طبی مشورہ نہیں۔"
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "جلی ہوئی کیلوریز: " + r.kcal;
ctx.legendB.textContent = "مراحل: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "بار جو 10,000 مراحل سے باہر کے مراحل دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["جسمانی وزن", fmtNum(r.weight, 2) + " کلو"],
["5,000 قدموں کے لیے کیلوریز", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 قدموں کے لیے کیلوریز", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 قدموں کے لیے کیلوریز", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["کیلوری جل گئی (آپ کا نتیجہ)", r.kcal + " کیلوریز"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "یہ ایک درست IPv4 پتہ نہیں ہے۔ 0 سے 255 تک چار نمبر استعمال کریں، نقطوں سے الگ۔" };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "یہ ایک درست IPv4 پتہ نہیں ہے۔ 0 سے 255 تک چار نمبر استعمال کریں، نقطوں سے الگ۔" };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "یہ ایک درست IPv4 پتہ نہیں ہے۔ 0 سے 255 تک چار نمبر استعمال کریں، نقطوں سے الگ۔" };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "سابقہ ​​کی لمبائی 0 سے 32 تک ہونی چاہیے۔" }]]);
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
sentenceText: "نیٹ ورک " + ipText(r.network) + "، نشر کرنا " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " قابل استعمال میزبان۔"
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "نیٹ ورک: " + ipText(r.network);
ctx.legendB.textContent = "نشر: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "بار 32 بٹس میں سے سابقہ ​​لمبائی دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["پتہ دیا ہے۔", r.ip],
["سب نیٹ ماسک", ipText(r.mask)],
["نیٹ ورک کا پتہ (آپ کا نتیجہ)", ipText(r.network) + "/" + r.prefix],
["نشر کرنے کا پتہ", ipText(r.broadcast)],
["سب سے پہلے قابل استعمال میزبان", ipText(r.first)],
["آخری قابل استعمال میزبان", ipText(r.last)],
["قابل استعمال میزبان", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "رقم منفی نہیں ہو سکتی۔" }],
["tile_length", { min: 0, rangeMsg: "لمبائی صفر سے زیادہ ہونی چاہیے۔" }],
["tile_width", { min: 0, rangeMsg: "لمبائی صفر سے زیادہ ہونی چاہیے۔" }],
["waste", { min: 0, max: 100, rangeMsg: "فضلہ 0% اور 100% کے درمیان ہونا چاہیے۔" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " ٹائلیں"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "کے لیے " + fmtNum(r.area, 2) + " m² آپ کی ضرورت ہے۔ " + r.tiles + " ٹائلیں، جو ہے " + r.boxes + " 10 کے باکس."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "ٹائل کی ضرورت ہے: " + r.tiles;
ctx.legendB.textContent = "10 کے خانے: " + r.boxes;
ctx.bar.setAttribute("aria-label", "بار 500 ٹائلوں میں سے ضروری ٹائلیں دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["فرش کا علاقہ", fmtNum(r.area, 2) + " m²"],
["ایک ٹائل کا رقبہ", fmtNum(r.tileArea, 4) + " m²"],
["بغیر فضلہ کے ٹائلیں۔", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["ٹائلیں درکار ہیں (آپ کا نتیجہ)", "" + r.tiles],
["10 کے خانے کی ضرورت ہے۔", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "وزن 20 سے 300 کلوگرام کے درمیان ہونا چاہیے۔" }],
["activity", { min: 0, max: 5, rangeMsg: "سرگرمی روزانہ 0 سے 5 گھنٹے کے درمیان ہونی چاہیے۔" }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " لیٹر"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "پر " + fmtNum(r.weight, 2) + " کے ساتھ کلو " + fmtNum(r.activity, 2) + " فعال گھنٹے، مقصد " + fmtNum(r.litres, 1) + " ایک دن میں لیٹر پانی. یہ صرف ایک عام گائیڈ ہے، طبی مشورہ نہیں۔"
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "روزانہ کی خوراک: " + fmtNum(r.litres, 1) + " لیٹر";
ctx.legendB.textContent = "گائیڈ: ایک دن میں زیادہ سے زیادہ 4 لیٹر";
ctx.bar.setAttribute("aria-label", "بار 4 لیٹر میں سے روزانہ کی مقدار کو ظاہر کرتا ہے۔");
renderTable(ctx.breakBody, [
["بنیادی رقم (35 ملی لیٹر فی کلوگرام)", fmtNum(r.base, 2) + " لیٹر"],
["سرگرمی کے لیے اضافی (400 ملی لیٹر فی گھنٹہ)", fmtNum(r.extra, 2) + " لیٹر"],
["روزانہ پانی کی مقدار (آپ کا نتیجہ)", fmtNum(r.litres, 1) + " لیٹر"],
["ملی لیٹر میں", fmtNum(r.litres * 1000, 0) + " ملی لیٹر"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "چھٹیاں منفی نہیں ہو سکتیں۔" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "آغاز کی تاریخ اختتامی تاریخ کے بعد ہے۔" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "تعطیلات رینج میں کاروباری دنوں سے زیادہ نہیں ہوسکتی ہیں۔" };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " کام کا دن" : " کام کے دن"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "سے " + fmtDate(r.start) + " کو " + fmtDate(r.end) + " وہاں ہیں " + r.business + " " + pluralWord(r.business, "کاروباری دن", "کاروباری دن") + "، اور ساتھ " + r.holidays + " " + pluralWord(r.holidays, "عام تعطیل", "عوامی تعطیلات") + " اتار لیا وہاں ہیں " + r.working + " " + pluralWord(r.working, "کام کا دن", "کام کے دن") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "کام کے دن: " + r.working;
ctx.legendB.textContent = "تعطیلات سے پہلے کاروباری دن: " + r.business;
ctx.bar.setAttribute("aria-label", "بار کاروباری دنوں میں سے کام کے دن دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["تاریخ شروع", fmtDate(r.start)],
["اختتامی تاریخ", fmtDate(r.end)],
["کل دن (دونوں سرے شمار کیے گئے)", "" + r.total],
["ویک اینڈ کے دن", "" + r.weekend],
["کاروباری دن", "" + r.business],
["عام تعطیلات", "" + r.holidays],
["کام کے دن (آپ کا نتیجہ)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "کتے کی عمر (سال)", min: 0, allowZero: false, max: 30 }
        ], "اپنے کتے کی عمر سالوں میں لکھیں اور انسانی سال مساوی یہاں ظاہر ہوتا ہے — کوئی بٹن دبانا نہیں۔");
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
          ? "لوگارتھمک فارمولے سے ایک " + fmtSci(r.age) + "سال کا کتا تقریباً ہے " + fmtNum(r.log, 0) + " انسانی سالوں میں۔ سائز جدول دیتا ہے " + fmtNum(r.table, 0) + " کے لیے " + r.size + " کتا۔ پرانا «7 سے ضرب دیں» اصول کہے گا " + fmtNum(r.myth, 0) + " — یہ ایک مفروضہ کہانی ہے، کیونکہ کتے اپنے پہلے دو سال تیزی سے گزارتے ہیں اور پھر بہت آہستہ بوڑھے ہوتے ہیں۔"
          : "ایک کتے کا بچہ جس کی عمر " + fmtSci(r.age) + " سال تقریباً ہے " + fmtNum(r.table, 0) + " سائز جدول پر انسانی سالوں میں (کتے کی زندگی کا پہلا سال تقریباً 15 انسانی سال ہے)۔ لوگارتھمک فارمولا صرف عمر 1 سے لاگو ہوتا ہے۔ پرانا «7 سے ضرب دیں» اصول کہے گا " + fmtNum(r.myth, 0) + " — یہ ایک مفروضہ کہانی ہے، کیونکہ کتے اس سے کہیں تیزی سے بالغ ہوتے ہیں شروع میں۔";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " انسانی سال",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "انسانی سال: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "کتے کے سال: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "دکھانے والا بار " + fmtNum(r.value, 0) + " انسانی سال 100 تک کے پیمانے پر");
        var rows = [
          ["کتے کی عمر", fmtSci(r.age) + pluralWord(r.age, " سال", " years")],
          ["انسانی سال، لوگارتھمک فارمولا (آپ کا نتیجہ)", r.log !== null ? fmtNum(r.log, 0) : "عمر 1 سے لاگو ہوتا ہے"],
          ["انسانی سال، سائز جدول — چھوٹا کتا", fmtNum(r.small, 0)],
          ["انسانی سال، سائز جدول — درمیانہ کتا", fmtNum(r.medium, 0)],
          ["انسانی سال، سائز جدول — بڑا کتا", fmtNum(r.large, 0)],
          ["پرانا 7 سالہ اصول (ایک مفروضہ کہانی)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "اوپر تاریخ منتخب کریں اور اس رات کا چاند کا مرحلہ یہاں ظاہر ہوتا ہے — کوئی بٹن دبانا نہیں۔" };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "وہ تاریخ پڑھی نہیں جا سکی۔ براہ کرم تاریخ دوبارہ منتخب کریں۔" };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["نیا چاند", "بڑھتا ہلال", "پہلا ربع", "بڑھتا گبس", "پورا چاند", "گھٹتا گبس", "آخری ربع", "گھٹتا ہلال"];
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
          sentenceText: "کو " + fmtDateLong(r.date) + " چاند ہے " + r.name + ", " + fmtNum(r.age, 1) + " اس کے 29.53 دن کے چکر میں دن اور " + fmtNum(r.illum, 0) + "% روشن۔ اگلا نیا چاند ہے " + fmtDateLong(r.nextNew) + " اور اگلا پورا چاند ہے " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "سورج سے روشن: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "چاند کی عمر: " + fmtNum(r.age, 1) + " دن";
        ctx.bar.setAttribute("aria-label", "دکھانے والا بار " + fmtNum(r.illum, 0) + " چاند کا فیصد روشن");
        renderTable(ctx.breakBody, [
          ["چاند کا مرحلہ (آپ کا نتیجہ)", r.name],
          ["روشنی", fmtNum(r.illum, 1) + "%"],
          ["چاند کی عمر", fmtNum(r.age, 1) + " دن"],
          ["اگلا نیا چاند", fmtDateLong(r.nextNew)],
          ["اگلا پورا چاند", fmtDateLong(r.nextFull)],
          ["جانچی گئی تاریخ", fmtDateLong(r.date)]
        ]);
      }
    };


