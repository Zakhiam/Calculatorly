ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "تاريخ البداية بعد تاريخ النهاية." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + " " + arQtyWord(r.business, "يوم عمل", "أيام عمل", "يوم عمل"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "من " + fmtDate(r.start) + " إلى " + fmtDate(r.end) + " هناك " + r.total + " أيام إجمالًا، " + r.weekend + " منها أيام عطلة نهاية أسبوع، تاركًا " + r.business + " أيام عمل."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "أيام العمل: " + r.business;
ctx.legendB.textContent = "أيام عطلة نهاية الأسبوع: " + r.weekend;
ctx.bar.setAttribute("aria-label", "شريط يعرض أيام العمل من إجمالي الأيام");
renderTable(ctx.breakBody, [
["تاريخ البداية", fmtDate(r.start)],
["تاريخ النهاية", fmtDate(r.end)],
["إجمالي الأيام (مع عدّ الطرفين)", "" + r.total],
["أيام عطلة نهاية الأسبوع", "" + r.weekend],
["أيام العمل (نتيجتك)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "يجب أن تكون الأطوال أكثر من صفر." }],
["width", { min: 0, rangeMsg: "يجب أن تكون الأطوال أكثر من صفر." }],
["depth", { min: 0, rangeMsg: "يجب أن تكون الأطوال أكثر من صفر." }],
["waste", { min: 0, max: 100, rangeMsg: "يجب أن يكون الهدر بين 0% و100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "يجب أن تكون الأطوال أكثر من صفر." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " م³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "البلاطة تحتاج " + fmtNum(r.withWaste, 2) + " م³ من الخرسانة مع الهدر، وهي " + r.bags + " أكياس 25 كغ ويزن " + fmtNum(r.weight, 2) + " كغ."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "الحجم المطلوب: " + fmtNum(r.withWaste, 2) + " م³";
ctx.legendB.textContent = "الحجم دون هدر: " + fmtNum(r.vol, 2) + " م³";
ctx.bar.setAttribute("aria-label", "شريط يعرض الحجم المطلوب من 5 أمتار مكعبة");
renderTable(ctx.breakBody, [
["الحجم دون هدر", fmtNum(r.vol, 2) + " م³"],
["الحجم مع الهدر (نتيجتك)", fmtNum(r.withWaste, 2) + " م³"],
["أكياس 25 كغ اللازمة", "" + r.bags],
["وزن الخرسانة", fmtNum(r.weight, 2) + " كغ"]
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
if (!f) return { ok: false, state: "invalid", message: "ذلك التاريخ غير صالح. استخدم منتقي التاريخ." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "التاريخ المستهدف في الماضي." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " " + arQtyWord(r.days, "يوم", "أيام", "يومًا") + "، " + r.hours + " " + arQtyWord(r.hours, "ساعة", "ساعات", "ساعة") + "، " + r.minutes + " " + arQtyWord(r.minutes, "دقيقة", "دقائق", "دقيقة") + "، " + r.seconds + " " + arQtyWord(r.seconds, "ثانية", "ثوانٍ", "ثانية");
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "حتى " + fmtDate(r.target) + " هناك " + r.days + " أيام، " + r.hours + " ساعات، " + r.minutes + " دقائق و " + r.seconds + " ثانية متبقية. حدّث الصفحة لتحديث العد."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "الأيام المتبقية: " + r.days;
ctx.legendB.textContent = "التاريخ المستهدف: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأيام المتبقية من سنة");
renderTable(ctx.breakBody, [
["التاريخ المستهدف", fmtDate(r.target)],
["الأيام المتبقية", "" + r.days],
["الأسابيع المتبقية", fmtNum(r.days / 7, 2)],
["الساعات المتبقية إجمالًا", fmtNum(r.days * 24 + r.hours, 0)],
["الوقت المتبقي (نتيجتك)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "يجب أن تكون المعدلات بين 0% و100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "يجب أن تكون المعدلات بين 0% و100%." }],
["term", { min: 1, max: 50, rangeMsg: "يجب أن تكون المدة بين 1 و50 سنة." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "كلا القرضين يكلفان نفس الشيء: $" + fmtNum(r.fixedTotal, 2) + " إجمالًا.";
if (r.fixedTotal < r.varTotal) return "الثابت أرخص بـ $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "المتغير أرخص بـ $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "التكاليف الثابتة " + fmtMoney("USD", r.fixedTotal) + " إجمالًا وتكاليف متغيرة " + fmtMoney("USD", r.varTotal) + " إجمالًا على مدى " + r.months + " أشهر، إذا لم يتحرك المعدل المتغير أبدًا."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "الإجمالي الثابت: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "الإجمالي المتغير: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجمالي الأرخص من الإجمالي الأغلى");
renderTable(ctx.breakBody, [
["الدفعة الشهرية الثابتة", fmtMoney("USD", r.fixedPay)],
["الدفعة الشهرية المتغيرة", fmtMoney("USD", r.varPay)],
["التكلفة الإجمالية الثابتة", fmtMoney("USD", r.fixedTotal)],
["التكلفة الإجمالية المتغيرة", fmtMoney("USD", r.varTotal)],
["الفرق (نتيجتك)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["costs", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["hours", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " في الساعة"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "لتغطية " + fmtMoney("USD", r.total) + " على مدى " + fmtNum(r.hours, 2) + " ساعة قابلة للفوترة، افرض " + fmtMoney("USD", r.rate) + " في الساعة."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "الدخل المستهدف: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "تكاليف العمل: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "شريط يعرض الدخل المستهدف من الإجمالي السنوي الواجب تغطيته");
renderTable(ctx.breakBody, [
["الدخل السنوي المستهدف", fmtMoney("USD", r.salary)],
["تكاليف العمل السنوية", fmtMoney("USD", r.costs)],
["الإجمالي السنوي الواجب تغطيته", fmtMoney("USD", r.total)],
["ساعات قابلة للفوترة", fmtNum(r.hours, 2)],
["معدل الساعة (نتيجتك)", fmtMoney("USD", r.rate) + " في الساعة"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["rate", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "تاريخ الدفع قبل تاريخ الاستحقاق، فلا فائدة متأخرة مستحقة." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " فاتورة بمعدل " + fmtNum(r.rate, 2) + "% سنويًا، مدفوعة " + r.days + " أيام متأخرة، يدين بـ " + fmtMoney("USD", r.interest) + " كفائدة."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "الأيام المتأخرة: " + r.days;
ctx.legendB.textContent = "الفائدة: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأيام المتأخرة من سنة");
renderTable(ctx.breakBody, [
["مبلغ الفاتورة", fmtMoney("USD", r.amount)],
["معدل الفائدة السنوي", fmtNum(r.rate, 2) + "%"],
["الأيام المتأخرة", "" + r.days],
["الفائدة المستحقة (نتيجتك)", fmtMoney("USD", r.interest)],
["الإجمالي الواجب دفعه (فاتورة + فائدة)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["a_bonus", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["a_benefits", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["b_salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["b_bonus", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["b_benefits", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "كلا العرضين متساويان: $" + fmtNum(r.aTotal, 2) + " كل منها.";
if (r.aTotal > r.bTotal) return "العرض أ أفضل بـ $" + fmtNum(r.aTotal - r.bTotal, 2);
return "العرض ب أفضل بـ $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "العرض أ يساوي $" + fmtNum(r.aTotal, 2) + " سنويًا والعرض ب يساوي $" + fmtNum(r.bTotal, 2) + " سنويًا."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "إجمالي العرض أ: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "إجمالي العرض ب: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض العرض الأفضل من الإجماليين");
renderTable(ctx.breakBody, [
["العرض أ: راتب", fmtMoney("USD", r.a.a_salary)],
["العرض أ: مكافأة + مزايا", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["إجمالي العرض أ (نتيجتك)", fmtMoney("USD", r.aTotal)],
["العرض ب: راتب", fmtMoney("USD", r.b.b_salary)],
["العرض ب: مكافأة + مزايا", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["إجمالي العرض ب", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["rate", { min: 0, max: 100, rangeMsg: "يجب أن تكون المعدلات بين 0% و100%." }],
["term", { min: 1, max: 50, rangeMsg: "يجب أن تكون المدة بين 1 و50 سنة." }],
["extra", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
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
sentenceText: "دفع " + fmtMoney("USD", r.extra) + " إضافية شهريًا توفر " + fmtMoney("USD", r.saved) + " كفائدة وينهي القرض " + r.monthsSaved + " أشهر مبكرًا."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "الفائدة الموفرة: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "الفائدة دون دفعات إضافية: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة الموفرة من الفائدة دون دفعات إضافية");
renderTable(ctx.breakBody, [
["الدفعة الشهرية العادية", fmtMoney("USD", r.basePay)],
["الأشهر دون دفعات إضافية", "" + r.baseMonths],
["الفائدة دون دفعات إضافية", fmtMoney("USD", r.baseInterest)],
["الأشهر مع الدفعات الإضافية", "" + r.newMonths],
["الفائدة مع الدفعات الإضافية", fmtMoney("USD", r.newInterest)],
["الفائدة الموفرة (نتيجتك)", fmtMoney("USD", r.saved)],
["الأشهر الموفرة", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["hours", { min: 0, max: 168, rangeMsg: "يجب أن تكون الساعات في الأسبوع بين 0 و168." }]]);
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
sent = "في أستراليا، " + fmtNum(r.otHours, 2) + " ساعات العمل الإضافي تدفع " + fmtMoney("USD", r.pay) + ": الأول " + fmtNum(first2, 2) + " ساعات بمعدل " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") والأخرى " + fmtNum(rest, 2) + " ساعات بمعدل " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "في أستراليا، " + fmtNum(r.otHours, 2) + " ساعات عمل إضافي بمعدل " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") تدفع " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "في الولايات المتحدة، " + fmtNum(r.otHours, 2) + " ساعات عمل إضافي بمعدل " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") تدفع " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "ساعات العمل الإضافي: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "الساعات العادية: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض ساعات العمل الإضافي من ساعات العمل");
renderTable(ctx.breakBody, [
["معدل الساعة", fmtMoney("USD", r.rate)],
["معدل العمل الإضافي", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["إجمالي ساعات العمل", fmtNum(r.hours, 2)],
["الساعات العادية", fmtNum(r.ordinary, 2)],
["ساعات العمل الإضافي", fmtNum(r.otHours, 2)],
["أجر العمل الإضافي (نتيجتك)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["coats", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["coverage", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["waste", { min: 0, max: 100, rangeMsg: "يجب أن يكون الهدر بين 0% و100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " لتر"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "لـ " + fmtNum(r.area, 2) + " م² مع " + fmtNum(r.coats, 2) + " طبقات تحتاج " + fmtNum(r.litres, 2) + " لترًا من الطلاء، وهي " + r.tins + " علب 5 لترات."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "الطلاء اللازم: " + fmtNum(r.litres, 2) + " لتر";
ctx.legendB.textContent = "علب 5 لترات: " + r.tins;
ctx.bar.setAttribute("aria-label", "شريط يعرض اللترات اللازمة من 20 لترًا");
renderTable(ctx.breakBody, [
["مساحة الجدار", fmtNum(r.area, 2) + " م²"],
["Coats", fmtNum(r.coats, 2)],
["طلاء لطبقة واحدة", fmtNum(r.perCoat, 2) + " لتر"],
["الطلاء اللازم (نتيجتك)", fmtNum(r.litres, 2) + " لتر"],
["علب 5 لترات اللازمة", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["weeks", { min: 0, max: 52, rangeMsg: "يجب أن تكون أسابيع الإجازة بين 0 و52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "لا يمكن أن يكون معدل الأجر أكثر من 100%." }]]);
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
sentenceText: "الأجر الأسبوعي " + fmtMoney("USD", r.weekly) + " لـ " + fmtNum(r.weeks, 2) + " أسابيع بمعدل " + fmtNum(r.payRate, 2) + "% تعطي " + fmtMoney("USD", r.total) + " للإجازة."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "أجر الإجازة: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "الراتب السنوي: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "شريط يعرض أجر الإجازة من الراتب السنوي");
renderTable(ctx.breakBody, [
["الراتب السنوي", fmtMoney("USD", r.salary)],
["الأجر الأسبوعي", fmtMoney("USD", r.weekly)],
["أسابيع الإجازة", fmtNum(r.weeks, 2)],
["معدل الأجر", fmtNum(r.payRate, 2) + "%"],
["إجمالي أجر الإجازة (نتيجتك)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "كلمة المرور هذه فوق 128 حرفًا، ولا يمكن فحصها هنا." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "ضعيف جدًا" : (entropy < 36 ? "ضعيف" : (entropy < 60 ? "مقبول" : (entropy < 80 ? "قوية" : "قوي جدًا")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " " + arQtyWord(r.bits, "بت", "بتات", "بتًا") + ")"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "كلمة المرور هذه هي " + r.band + " مع " + r.bits + " بت من الإنتروبيا. وقد فُحص في متصفحك فقط ولم يُرسل إلى أي مكان."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "القوة: " + r.band + " (" + r.bits + " بت)";
ctx.legendB.textContent = "الطول: " + r.length + " حرفًا";
ctx.bar.setAttribute("aria-label", "شريط يعرض الإنتروبيا من 128 بت");
renderTable(ctx.breakBody, [
["طول كلمة المرور", "" + r.length + " حرفًا"],
["حروف صغيرة (a-z)", r.hasLower ? "نعم (+26)" : "No"],
["حروف كبيرة (A-Z)", r.hasUpper ? "نعم (+26)" : "No"],
["أرقام (0-9)", r.hasDigit ? "نعم (+10)" : "No"],
["Symbols", r.hasSymbol ? "نعم (+33)" : "No"],
["حجم مجموعة الأحرف", "" + r.pool],
["الإنتروبيا (نتيجتك)", r.bits + " بت"],
["الوقت التقديري للكسر", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "لا يمكن أن يكون أول يوم في آخر دورة في المستقبل." };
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
sentenceText: "موعد الولادة التقديري هو " + fmtDate(r.due) + "، بعد 280 يومًا من أول يوم في آخر دورة. وهذا تقدير فقط، وليس نصيحة طبية."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "موعد الولادة: " + fmtDate(r.due);
ctx.legendB.textContent = "أول يوم في آخر دورة: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأسابيع المنقضية من 40 أسبوعًا");
renderTable(ctx.breakBody, [
["أول يوم في آخر دورة", fmtDate(r.lmp)],
["فحص 12 أسبوعًا (حوالي)", fmtDate(r.scan12)],
["فحص 20 أسبوعًا (حوالي)", fmtDate(r.scan20)],
["ينتهي الثلث الأول (13 أسبوعًا، 6 أيام)", fmtDate(r.t1end)],
["ينتهي الثلث الثاني (27 أسبوعًا، 6 أيام)", fmtDate(r.t2end)],
["المدة الكاملة (37 أسبوعًا)", fmtDate(r.fullTerm)],
["موعد الولادة التقديري (نتيجتك)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["worked", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["year_days", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "لا يمكن أن تكون أيام العمل أكثر من أيام العمل في السنة." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " " + arQtyWord(r.earned, "يوم", "أيام", "يومًا"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "مع " + fmtNum(r.worked, 2) + " من " + fmtNum(r.yearDays, 2) + " أيام عمل منجزة، كسبت " + fmtNum(r.earned, 2) + " أيام من " + fmtNum(r.allowance, 2) + "-يوم مخصص."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "الأيام المكتسبة: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "الأيام المتبقية للكسب: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأيام المكتسبة من المخصص السنوي");
renderTable(ctx.breakBody, [
["المخصص السنوي", fmtNum(r.allowance, 2) + " أيام"],
["أيام العمل المنجزة", fmtNum(r.worked, 2)],
["أيام العمل في السنة", fmtNum(r.yearDays, 2)],
["الأيام المكتسبة (نتيجتك)", fmtNum(r.earned, 2) + " أيام"],
["الأيام المتبقية للكسب", fmtNum(r.allowance - r.earned, 2) + " أيام"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "يجب أن يكون العمر بين 16 و100." }],
["years", { min: 0, max: 60, rangeMsg: "يجب أن تكون سنوات الخدمة بين 0 و60." }],
["weekly_pay", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "يحتاج أجر الفصل القانوني سنتين كاملتين على الأقل من الخدمة." };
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
sentenceText: fmtNum(r.weeks, 2) + " أسابيع أجر بمعدل " + fmtMoney("GBP", r.capped) + " أسبوعيًا يعطي أجر فصل قانونيًا قدره " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "أسابيع الأجر: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "أقصى ما يمكن لأي شخص الحصول عليه: 30 أسبوعًا";
ctx.bar.setAttribute("aria-label", "شريط يعرض أسابيع الأجر من الحد الأقصى 30 أسبوعًا");
renderTable(ctx.breakBody, [
["سنوات دون 22 (0.5 أسبوع لكل منها)", "" + r.under22],
["سنوات العمر من 22 إلى 40 (أسبوع واحد لكل منها)", "" + r.mid],
["سنوات العمر 41 أو أكثر (1.5 أسبوع لكل منها)", "" + r.over41],
["إجمالي أسابيع الأجر", fmtNum(r.weeks, 2)],
["الأجر الأسبوعي المستخدم (بحد أقصى £751.00)", fmtMoney("GBP", r.capped)],
["أجر الفصل القانوني (نتيجتك)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["المملكة المتحدة", "£", uk], ["الولايات المتحدة", "$", us], ["أستراليا", "A$", au], ["كندا", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "في " + fmtNum(r.salary, 2) + " بكل عملة، المملكة المتحدة تترك £" + fmtNum(r.uk, 2) + "، والولايات المتحدة تترك $" + fmtNum(r.us, 2) + "، وأستراليا تترك A$" + fmtNum(r.au, 2) + " وكندا تترك C$" + fmtNum(r.ca, 2) + ". وهذا تقدير فقط، وليس نصيحة مهنية."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "أفضل أجر صافٍ: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "الراتب الإجمالي: " + fmtNum(r.salary, 2) + " بكل عملة";
ctx.bar.setAttribute("aria-label", "شريط يعرض أفضل أجر صافٍ من الراتب الإجمالي");
renderTable(ctx.breakBody, [
["الأجر الصافي في المملكة المتحدة", "£" + fmtNum(r.uk, 2)],
["الأجر الصافي في الولايات المتحدة", "$" + fmtNum(r.us, 2)],
["الأجر الصافي في أستراليا", "A$" + fmtNum(r.au, 2)],
["الأجر الصافي في كندا", "C$" + fmtNum(r.ca, 2)],
["أعلى أجر صافٍ (نتيجتك)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["sacrifice", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "لا يمكن أن يكون المبلغ المضحى به أكثر من الراتب." };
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
sentenceText: "التضحية بـ " + fmtMoney("AUD", r.sacrifice) + " يوفر " + fmtMoney("AUD", r.saved) + " كضريبة؛ وينخفض الأجر الصافي إلى " + fmtMoney("AUD", r.takeAfter) + " و " + fmtMoney("AUD", r.superIn) + " يذهب إلى التقاعد."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "الضريبة الموفرة: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "مضحى به: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "شريط يعرض الضريبة الموفرة من المبلغ المضحى به");
renderTable(ctx.breakBody, [
["الضريبة على الراتب الكامل", fmtMoney("AUD", r.taxBefore)],
["الضريبة بعد التضحية", fmtMoney("AUD", r.taxAfter)],
["الضريبة الموفرة (نتيجتك)", fmtMoney("AUD", r.saved)],
["الأجر الصافي قبل", fmtMoney("AUD", r.takeBefore)],
["الأجر الصافي بعد", fmtMoney("AUD", r.takeAfter)],
["المبلغ إلى التقاعد (بعد ضريبة صندوق 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["sacrifice", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "لا يمكن أن يكون المبلغ المضحى به أكثر من الراتب." };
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
sentenceText: "التضحية بـ " + fmtMoney("GBP", r.sacrifice) + " يوفر " + fmtMoney("GBP", r.saved) + " كضريبة وتأمين وطني؛ وينخفض الأجر الصافي إلى " + fmtMoney("GBP", r.takeAfter) + " و " + fmtMoney("GBP", r.sacrifice) + " يذهب إلى معاشك."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "الضريبة والتأمين الوطني الموفرة: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "مضحى به: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "شريط يعرض التوفير من المبلغ المضحى به");
renderTable(ctx.breakBody, [
["ضريبة الدخل قبل", fmtMoney("GBP", r.taxBefore)],
["التأمين الوطني قبل", fmtMoney("GBP", r.niBefore)],
["ضريبة الدخل بعد", fmtMoney("GBP", r.taxAfter)],
["التأمين الوطني بعد", fmtMoney("GBP", r.niAfter)],
["الإجمالي الموفر (نتيجتك)", fmtMoney("GBP", r.saved)],
["الأجر الصافي بعد", fmtMoney("GBP", r.takeAfter)],
["المبلغ إلى المعاش", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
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
sentenceText: "في " + fmtMoney("USD", r.price) + " شراء في " + r.name + " ضريبة المبيعات الأساسية هي " + fmtMoney("USD", r.tax) + "، فالإجمالي هو " + fmtMoney("USD", r.price + r.tax) + ". وقد تضيف ضريبة المقاطعة والمدينة المزيد."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "ضريبة المبيعات الأساسية: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "السعر قبل الضريبة: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة المبيعات الأساسية من الإجمالي الواجب دفعه");
renderTable(ctx.breakBody, [
["السعر قبل الضريبة", fmtMoney("USD", r.price)],
["المعدل الأساسي في " + r.name, fmtNum(r.rate, 3) + "%"],
["ضريبة المبيعات الأساسية (نتيجتك)", fmtMoney("USD", r.tax)],
["الإجمالي الواجب دفعه", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "يجب أن تكون المعدلات بين 0% و100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "يجب أن تكون المعدلات بين 0% و100%." }],
["months", { min: 1, max: 600, rangeMsg: "يجب أن تكون الشهور بين 1 و600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "الخياران متساويان: $" + fmtNum(r.loanSaved, 2) + " مكتسب في كلتا الحالتين.";
if (r.loanSaved > r.savInt) return "سداد القرض يفوز بـ $" + fmtNum(r.loanSaved - r.savInt, 2);
return "الادخار يفوز بـ $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "على مدى " + r.months + " أشهر، وسداد القرض يوفر " + fmtMoney("USD", r.loanSaved) + " كفائدة والادخار يكسب " + fmtMoney("USD", r.savInt) + " كفائدة."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "فائدة القرض الموفرة: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "فائدة الادخار المكتسبة: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "شريط يعرض الخيار الفائز من الربحين");
renderTable(ctx.breakBody, [
["المبلغ الشهري", fmtMoney("USD", r.amount)],
["الأشهر المقارنة", "" + r.months],
["فائدة القرض الموفرة", fmtMoney("USD", r.loanSaved)],
["فائدة الادخار المكتسبة", fmtMoney("USD", r.savInt)],
["الفائز (نتيجتك)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "لا يمكن أن تكون الساعات سالبة." }],
["day_rate", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["night_hours", { min: 0, rangeMsg: "لا يمكن أن تكون الساعات سالبة." }],
["night_rate", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["weekend_hours", { min: 0, rangeMsg: "لا يمكن أن تكون الساعات سالبة." }],
["weekend_rate", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }]]);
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
sentenceText: "أجر اليوم " + fmtMoney("USD", r.day) + " + أجر الليل " + fmtMoney("USD", r.night) + " + أجر عطلة نهاية الأسبوع " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " للمناوبة."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "أجر اليوم: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "أجر الليل + عطلة نهاية الأسبوع: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "شريط يعرض أجر اليوم من إجمالي أجر المناوبة");
renderTable(ctx.breakBody, [
["أجر اليوم (" + fmtNum(r.v.day_hours, 2) + " ساعات)", fmtMoney("USD", r.day)],
["أجر الليل (" + fmtNum(r.v.night_hours, 2) + " ساعات)", fmtMoney("USD", r.night)],
["أجر عطلة نهاية الأسبوع (" + fmtNum(r.v.weekend_hours, 2) + " ساعات)", fmtMoney("USD", r.weekend)],
["إجمالي الأجر (نتيجتك)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "وقت الاستيقاظ ذلك غير صالح. استخدم الساعات والدقائق." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "يجب أن تكون دقائق النوم بين 0 و120." }]]);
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
sentenceText: "للاستيقاظ في " + r.wake + " بعد 5 دورات نوم مدة كل منها 90 دقيقة، اذهب إلى النوم في " + r.bed[5] + ". ولـ 6 دورات اذهب إلى النوم في " + r.bed[6] + "، ولـ 4 دورات في " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "أفضل وقت نوم (5 دورات، 7.5 ساعات): " + r.bed[5];
ctx.legendB.textContent = "6 دورات (9 ساعات): " + r.bed[6] + " |  4 دورات (6 ساعات): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "شريط يعرض 7.5 ساعات نوم من 9 ساعات");
renderTable(ctx.breakBody, [
["وقت الاستيقاظ", r.wake],
["دقائق لتغفو", "" + Math.round(r.fall)],
["وقت النوم لـ 6 دورات (9 ساعات)", r.bed[6]],
["وقت النوم لـ 5 دورات (7.5 ساعات، نتيجتك)", r.bed[5]],
["وقت النوم لـ 4 دورات (6 ساعات)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "يجب أن تكون الخطوات بين 0 و100,000 يوميًا." }],
["weight", { min: 20, max: 300, rangeMsg: "يجب أن يكون الوزن بين 20 و300 كغ." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " سعرة حرارية"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " خطوات بمعدل " + fmtNum(r.weight, 2) + " كغ يحرق حوالي " + r.kcal + " سعرة حرارية. وهذا دليل عام فقط، وليس نصيحة طبية."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "السعرات الحرارية المحروقة: " + r.kcal;
ctx.legendB.textContent = "الخطوات: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "شريط يعرض الخطوات من 10,000 خطوة");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["وزن الجسم", fmtNum(r.weight, 2) + " كغ"],
["سعرات حرارية لـ 5,000 خطوة", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["سعرات حرارية لـ 10,000 خطوة", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["سعرات حرارية لـ 15,000 خطوة", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["السعرات الحرارية المحروقة (نتيجتك)", r.kcal + " سعرة حرارية"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "هذا ليس عنوان IPv4 صالحًا. استخدم أربعة أرقام من 0 إلى 255، مفصولة بنقاط." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "هذا ليس عنوان IPv4 صالحًا. استخدم أربعة أرقام من 0 إلى 255، مفصولة بنقاط." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "هذا ليس عنوان IPv4 صالحًا. استخدم أربعة أرقام من 0 إلى 255، مفصولة بنقاط." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "يجب أن يكون طول البادئة من 0 إلى 32." }]]);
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
sentenceText: "الشبكة " + ipText(r.network) + "، البث " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " مضيفين قابلين للاستخدام."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "الشبكة: " + ipText(r.network);
ctx.legendB.textContent = "البث: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "شريط يعرض طول البادئة من 32 بت");
renderTable(ctx.breakBody, [
["العنوان المعطى", r.ip],
["قناع الشبكة الفرعية", ipText(r.mask)],
["عنوان الشبكة (نتيجتك)", ipText(r.network) + "/" + r.prefix],
["عنوان البث", ipText(r.broadcast)],
["أول مضيف قابل للاستخدام", ipText(r.first)],
["آخر مضيف قابل للاستخدام", ipText(r.last)],
["مضيفون قابلون للاستخدام", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "لا يمكن أن تكون المبالغ سالبة." }],
["tile_length", { min: 0, rangeMsg: "يجب أن تكون الأطوال أكثر من صفر." }],
["tile_width", { min: 0, rangeMsg: "يجب أن تكون الأطوال أكثر من صفر." }],
["waste", { min: 0, max: 100, rangeMsg: "يجب أن يكون الهدر بين 0% و100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " " + arQtyWord(r.tiles, "بلاطة", "بلاطات", "بلاطة"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "لـ " + fmtNum(r.area, 2) + " م² تحتاج " + r.tiles + " بلاطات، وهي " + r.boxes + " صناديق من 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "البلاط اللازم: " + r.tiles;
ctx.legendB.textContent = "صناديق من 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "شريط يعرض البلاط اللازم من 500 بلاطة");
renderTable(ctx.breakBody, [
["مساحة الأرضية", fmtNum(r.area, 2) + " م²"],
["مساحة بلاطة واحدة", fmtNum(r.tileArea, 4) + " م²"],
["بلاط دون هدر", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["البلاط اللازم (نتيجتك)", "" + r.tiles],
["صناديق من 10 اللازمة", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "يجب أن يكون الوزن بين 20 و300 كغ." }],
["activity", { min: 0, max: 5, rangeMsg: "يجب أن يكون النشاط بين 0 و5 ساعات يوميًا." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " لتر"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "في " + fmtNum(r.weight, 2) + " كغ مع " + fmtNum(r.activity, 2) + " ساعة نشاط، استهدف " + fmtNum(r.litres, 1) + " لترًا من الماء يوميًا. وهذا دليل عام فقط، وليس نصيحة طبية."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "المدخول اليومي: " + fmtNum(r.litres, 1) + " لتر";
ctx.legendB.textContent = "دليل: حوالي 4 لترات يوميًا كحد أقصى";
ctx.bar.setAttribute("aria-label", "شريط يعرض المدخول اليومي من 4 لترات");
renderTable(ctx.breakBody, [
["المبلغ الأساسي (35 مل لكل كغ)", fmtNum(r.base, 2) + " لتر"],
["إضافي للنشاط (400 مل في الساعة)", fmtNum(r.extra, 2) + " لتر"],
["مدخول الماء اليومي (نتيجتك)", fmtNum(r.litres, 1) + " لتر"],
["بالملليلترات", fmtNum(r.litres * 1000, 0) + " مل"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "لا يمكن أن تكون العطل سالبة." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "تاريخ البداية بعد تاريخ النهاية." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "لا يمكن أن تكون العطل أكثر من أيام العمل في النطاق." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + " " + arQtyWord(r.working, "يوم عمل", "أيام عمل", "يوم عمل"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "من " + fmtDate(r.start) + " إلى " + fmtDate(r.end) + " هناك " + r.business + " " + pluralWord(r.business, "يوم عمل", "أيام عمل") + "، ومع " + r.holidays + " " + pluralWord(r.holidays, "عطلة رسمية", "عطل رسمية") + " مخصومًا يتبقى " + r.working + " " + pluralWord(r.working, "يوم عمل", "أيام عمل") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "أيام العمل: " + r.working;
ctx.legendB.textContent = "أيام العمل قبل العطل: " + r.business;
ctx.bar.setAttribute("aria-label", "شريط يعرض أيام العمل من أيام العمل");
renderTable(ctx.breakBody, [
["تاريخ البداية", fmtDate(r.start)],
["تاريخ النهاية", fmtDate(r.end)],
["إجمالي الأيام (مع عدّ الطرفين)", "" + r.total],
["أيام عطلة نهاية الأسبوع", "" + r.weekend],
["أيام العمل", "" + r.business],
["العطل الرسمية", "" + r.holidays],
["أيام العمل (نتيجتك)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "عمر الكلب (بالسنوات)", min: 0, allowZero: false, max: 30 }
        ], "اكتب عمر كلبك بالسنوات وسيظهر المعادل بالسنوات البشرية هنا — بدون زر للضغط عليه.");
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
          ? "بصيغة اللوغاريتم، كلب " + fmtSci(r.age) + "-عام من العمر يبلغ حوالي " + fmtNum(r.log, 0) + " بالسنوات البشرية. يعطي جدول الحجم " + fmtNum(r.table, 0) + " لكلب " + r.size + " كلب. قاعدة «الضرب في 7» القديمة ستقول " + fmtNum(r.myth, 0) + " — إنها خرافة، لأن الكلاب تتسابق عبر أول عامين ثم تتقدم في العمر ببطء أكبر بكثير."
          : "جرو عمره " + fmtSci(r.age) + " عاماً يبلغ حوالي " + fmtNum(r.table, 0) + " بالسنوات البشرية على جدول الحجم (السنة الأولى من حياة كلب تعادل تقريباً 15 عاماً بشرياً). تنطبق صيغة اللوغاريتم فقط من عمر عام واحد فأعلى. قاعدة «الضرب في 7» القديمة ستقول " + fmtNum(r.myth, 0) + " — إنها خرافة، لأن الكلاب تنضج أسرع بكثير من ذلك في البداية.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " سنوات بشرية",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "سنوات بشرية: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "سنوات الكلب: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "شريط يوضح " + fmtNum(r.value, 0) + " سنوات بشرية على مقياس حتى 100");
        var rows = [
          ["عمر الكلب", fmtSci(r.age) + pluralWord(r.age, " عام", " years")],
          ["سنوات بشرية، صيغة لوغاريتمية (نتيجتك)", r.log !== null ? fmtNum(r.log, 0) : "ينطبق من عمر عام واحد فأعلى"],
          ["سنوات بشرية، جدول الحجم — كلب صغير", fmtNum(r.small, 0)],
          ["سنوات بشرية، جدول الحجم — كلب متوسط", fmtNum(r.medium, 0)],
          ["سنوات بشرية، جدول الحجم — كلب كبير", fmtNum(r.large, 0)],
          ["قاعدة الـ 7 سنوات القديمة (خرافة)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "اختر تاريخاً أعلاه وسيظهر طور القمر لتلك الليلة هنا — بدون زر للضغط عليه." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "تعذر قراءة ذلك التاريخ. يرجى اختيار التاريخ من جديد." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["قمر جديد", "هلال متزايد", "الربع الأول", "أحدب متزايد", "قمر كامل", "أحدب متناقص", "الربع الأخير", "هلال متناقص"];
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
          sentenceText: "في " + fmtDateLong(r.date) + " القمر هو " + r.name + ", " + fmtNum(r.age, 1) + " يوماً في دورته البالغة 29.53 يوم و " + fmtNum(r.illum, 0) + "% مضاء. القمر الجديد التالي هو " + fmtDateLong(r.nextNew) + " والقمر الكامل التالي هو " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "مضاء بالشمس: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "عمر القمر: " + fmtNum(r.age, 1) + " أيام";
        ctx.bar.setAttribute("aria-label", "شريط يوضح " + fmtNum(r.illum, 0) + " بالمئة من القمر مضاءً");
        renderTable(ctx.breakBody, [
          ["طور القمر (نتيجتك)", r.name],
          ["الإضاءة", fmtNum(r.illum, 1) + "%"],
          ["عمر القمر", fmtNum(r.age, 1) + " أيام"],
          ["القمر الجديد التالي", fmtDateLong(r.nextNew)],
          ["القمر الكامل التالي", fmtDateLong(r.nextFull)],
          ["التاريخ الذي تم فحصه", fmtDateLong(r.date)]
        ]);
      }
    };


