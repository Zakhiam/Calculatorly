ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "תאריך ההתחלה הוא אחרי תאריך הסיום." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " יום עסקים" : " ימי עסקים"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "מ-" + fmtDate(r.start) + " ל-" + fmtDate(r.end) + " יש " + r.total + " ימים בסך הכול, " + r.weekend + " מהם ימי סוף שבוע, נשארו " + r.business + " ימי עסקים."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "ימי עסקים: " + r.business;
ctx.legendB.textContent = "ימי סוף שבוע: " + r.weekend;
ctx.bar.setAttribute("aria-label", "תרשים המציג את ימי העסקים מתוך סך הימים");
renderTable(ctx.breakBody, [
["תאריך התחלה", fmtDate(r.start)],
["תאריך סיום", fmtDate(r.end)],
["סך ימים (שני הקצוות נספרים)", "" + r.total],
["ימי סוף שבוע", "" + r.weekend],
["ימי עסקים (התוצאה שלכם)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "אורכים חייבים להיות יותר מאפס." }],
["width", { min: 0, rangeMsg: "אורכים חייבים להיות יותר מאפס." }],
["depth", { min: 0, rangeMsg: "אורכים חייבים להיות יותר מאפס." }],
["waste", { min: 0, max: 100, rangeMsg: "פסולת חייבת להיות בין 0% ל-100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "אורכים חייבים להיות יותר מאפס." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " מ״ק"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "הלוח צריך " + fmtNum(r.withWaste, 2) + " מ״ק של בטון כולל פסולת, שהם " + r.bags + " שקיות של 25 ק״ג ושוקל " + fmtNum(r.weight, 2) + " ק״ג."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "נפח להזמנה: " + fmtNum(r.withWaste, 2) + " מ״ק";
ctx.legendB.textContent = "נפח ללא פסולת: " + fmtNum(r.vol, 2) + " מ״ק";
ctx.bar.setAttribute("aria-label", "תרשים המציג את הנפח להזמנה מתוך 5 מטרים מעוקבים");
renderTable(ctx.breakBody, [
["נפח ללא פסולת", fmtNum(r.vol, 2) + " מ״ק"],
["נפח עם פסולת (התוצאה שלכם)", fmtNum(r.withWaste, 2) + " מ״ק"],
["שקיות של 25 ק״ג נדרשות", "" + r.bags],
["משקל הבטון", fmtNum(r.weight, 2) + " ק״ג"]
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
if (!f) return { ok: false, state: "invalid", message: "תאריך זה אינו תקין. השתמשו בבוחר התאריכים." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "תאריך היעד הוא בעבר." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " ימים, " + r.hours + " שעות, " + r.minutes + " דקות, " + r.seconds + " שניות";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "עד " + fmtDate(r.target) + " יש " + r.days + " ימים, " + r.hours + " שעות, " + r.minutes + " דקות ו-" + r.seconds + " שניות נותרו. רעננו את הדף כדי לעדכן את הספירה."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "ימים נותרו: " + r.days;
ctx.legendB.textContent = "תאריך יעד: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הימים שנותרו מתוך שנה");
renderTable(ctx.breakBody, [
["תאריך יעד", fmtDate(r.target)],
["ימים נותרו", "" + r.days],
["שבועות נותרו", fmtNum(r.days / 7, 2)],
["שעות נותרו בסך הכול", fmtNum(r.days * 24 + r.hours, 0)],
["זמן נותר (התוצאה שלכם)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "שיעורים חייבים להיות בין 0% ל-100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "שיעורים חייבים להיות בין 0% ל-100%." }],
["term", { min: 1, max: 50, rangeMsg: "התקופה חייבת להיות בין 1 ל-50 שנים." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "שתי ההלוואות עולות אותו דבר: $" + fmtNum(r.fixedTotal, 2) + " בסך הכול.";
if (r.fixedTotal < r.varTotal) return "קבוע זול יותר ב-$" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "המשתנה זולה יותר ב-$" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "עלויות קבועות " + fmtMoney("USD", r.fixedTotal) + " בסך הכול ועלויות משתנות " + fmtMoney("USD", r.varTotal) + " בסך הכול על פני " + r.months + " חודשים, אם השיעור המשתנה לעולם לא זז."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "סכום קבוע: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "סכום משתנה: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום הכולל הזול יותר מתוך הסכום היקר יותר");
renderTable(ctx.breakBody, [
["תשלום חודשי קבוע", fmtMoney("USD", r.fixedPay)],
["תשלום חודשי משתנה", fmtMoney("USD", r.varPay)],
["עלות כוללת קבועה", fmtMoney("USD", r.fixedTotal)],
["עלות כוללת משתנה", fmtMoney("USD", r.varTotal)],
["הפרש (התוצאה שלכם)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["costs", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["hours", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " לשעה"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "כדי לכסות " + fmtMoney("USD", r.total) + " על פני " + fmtNum(r.hours, 2) + " שעות לחיוב, חייבו " + fmtMoney("USD", r.rate) + " לשעה."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "הכנסת יעד: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "עלויות עסק: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הכנסת היעד מתוך הסכום השנתי לכיסוי");
renderTable(ctx.breakBody, [
["הכנסה שנתית יעד", fmtMoney("USD", r.salary)],
["עלויות עסק שנתיות", fmtMoney("USD", r.costs)],
["סכום שנתי לכיסוי", fmtMoney("USD", r.total)],
["שעות לחיוב", fmtNum(r.hours, 2)],
["שיעור שעתי (התוצאה שלכם)", fmtMoney("USD", r.rate) + " לשעה"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["rate", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "תאריך התשלום הוא לפני תאריך היעד, אז לא חייבים ריבית איחור." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " חשבונית ב-" + fmtNum(r.rate, 2) + "% בשנה, ששולם " + r.days + " ימים באיחור, חייב " + fmtMoney("USD", r.interest) + " בריבית."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "ימים באיחור: " + r.days;
ctx.legendB.textContent = "ריבית: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הימים באיחור מתוך שנה");
renderTable(ctx.breakBody, [
["סכום חשבונית", fmtMoney("USD", r.amount)],
["שיעור ריבית שנתי", fmtNum(r.rate, 2) + "%"],
["ימים באיחור", "" + r.days],
["ריבית חובה (התוצאה שלכם)", fmtMoney("USD", r.interest)],
["סכום כולל לתשלום (חשבונית + ריבית)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["a_bonus", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["a_benefits", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["b_salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["b_bonus", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["b_benefits", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "שתי ההצעות שוות: $" + fmtNum(r.aTotal, 2) + " כל אחת.";
if (r.aTotal > r.bTotal) return "הצעה A טובה יותר ב-$" + fmtNum(r.aTotal - r.bTotal, 2);
return "הצעה B טובה יותר ב-$" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "הצעה A שווה $" + fmtNum(r.aTotal, 2) + " בשנה והצעה B שווה $" + fmtNum(r.bTotal, 2) + " בשנה."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "סכום הצעה A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "סכום הצעה B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את ההצעה הטובה יותר מתוך שני הסכומים הכוללים");
renderTable(ctx.breakBody, [
["הצעה A: שכר", fmtMoney("USD", r.a.a_salary)],
["הצעה A: בונוס + הטבות", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["סכום הצעה A (התוצאה שלכם)", fmtMoney("USD", r.aTotal)],
["הצעה B: שכר", fmtMoney("USD", r.b.b_salary)],
["הצעה B: בונוס + הטבות", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["סכום הצעה B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["rate", { min: 0, max: 100, rangeMsg: "שיעורים חייבים להיות בין 0% ל-100%." }],
["term", { min: 1, max: 50, rangeMsg: "התקופה חייבת להיות בין 1 ל-50 שנים." }],
["extra", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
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
sentenceText: "תשלום " + fmtMoney("USD", r.extra) + " נוספים בחודש חוסכים " + fmtMoney("USD", r.saved) + " בריבית ומסיים את ההלוואה " + r.monthsSaved + " חודשים מוקדם."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "ריבית שנחסכה: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "ריבית ללא תשלומים נוספים: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הריבית שנחסכה מתוך הריבית ללא תשלומים נוספים");
renderTable(ctx.breakBody, [
["תשלום חודשי רגיל", fmtMoney("USD", r.basePay)],
["חודשים ללא תשלומים נוספים", "" + r.baseMonths],
["ריבית ללא תשלומים נוספים", fmtMoney("USD", r.baseInterest)],
["חודשים עם תשלומים נוספים", "" + r.newMonths],
["ריבית עם תשלומים נוספים", fmtMoney("USD", r.newInterest)],
["ריבית שנחסכה (התוצאה שלכם)", fmtMoney("USD", r.saved)],
["חודשים שנחסכו", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["hours", { min: 0, max: 168, rangeMsg: "שעות בשבוע חייבות להיות בין 0 ל-168." }]]);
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
sent = "באוסטרליה, " + fmtNum(r.otHours, 2) + " שעות נוספות משלמות " + fmtMoney("USD", r.pay) + ": הראשון " + fmtNum(first2, 2) + " שעות ב-" + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") והאחר " + fmtNum(rest, 2) + " שעות ב-" + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "באוסטרליה, " + fmtNum(r.otHours, 2) + " שעות נוספות ב-" + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") משלמים " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "בארה״ב, " + fmtNum(r.otHours, 2) + " שעות נוספות ב-" + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") משלמים " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "שעות נוספות: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "שעות רגילות: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג שעות נוספות מתוך שעות העבודה");
renderTable(ctx.breakBody, [
["שיעור שעתי", fmtMoney("USD", r.rate)],
["שיעור שעות נוספות", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["סך שעות עבודה", fmtNum(r.hours, 2)],
["שעות רגילות", fmtNum(r.ordinary, 2)],
["שעות נוספות", fmtNum(r.otHours, 2)],
["תשלום שעות נוספות (התוצאה שלכם)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["coats", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["coverage", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["waste", { min: 0, max: 100, rangeMsg: "פסולת חייבת להיות בין 0% ל-100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " ליטרים"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "עבור " + fmtNum(r.area, 2) + " מ״ר עם " + fmtNum(r.coats, 2) + " שכבות שאתם צריכים " + fmtNum(r.litres, 2) + " ליטרים של צבע, שהם " + r.tins + " פחיות של 5 ליטרים."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "צבע נדרש: " + fmtNum(r.litres, 2) + " ליטרים";
ctx.legendB.textContent = "פחיות של 5 ליטרים: " + r.tins;
ctx.bar.setAttribute("aria-label", "תרשים המציג את הליטרים הנדרשים מתוך 20 ליטרים");
renderTable(ctx.breakBody, [
["שטח קיר", fmtNum(r.area, 2) + " מ״ר"],
["Coats", fmtNum(r.coats, 2)],
["צבע לשכבה אחת", fmtNum(r.perCoat, 2) + " ליטרים"],
["צבע נדרש (התוצאה שלכם)", fmtNum(r.litres, 2) + " ליטרים"],
["פחיות של 5 ליטרים נדרשות", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["weeks", { min: 0, max: 52, rangeMsg: "שבועות חופשה חייבים להיות בין 0 ל-52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "שיעור השכר לא יכול להיות יותר מ-100%." }]]);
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
sentenceText: "שכר שבועי " + fmtMoney("USD", r.weekly) + " עבור " + fmtNum(r.weeks, 2) + " שבועות ב-" + fmtNum(r.payRate, 2) + "% נותן " + fmtMoney("USD", r.total) + " עבור החופשה."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "שכר חופשה: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "שכר שנתי: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "תרשים המציג את שכר החופשה מתוך השכר השנתי");
renderTable(ctx.breakBody, [
["שכר שנתי", fmtMoney("USD", r.salary)],
["שכר שבועי", fmtMoney("USD", r.weekly)],
["שבועות חופשה", fmtNum(r.weeks, 2)],
["שיעור שכר", fmtNum(r.payRate, 2) + "%"],
["שכר חופשה כולל (התוצאה שלכם)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "סיסמה זו ארוכה מ-128 תווים, ולא ניתן לבדוק אותה כאן." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "חלש מאוד" : (entropy < 36 ? "חלש" : (entropy < 60 ? "הוגן" : (entropy < 80 ? "חזק" : "חזק מאוד")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " ביטים)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "סיסמה זו היא " + r.band + " עם " + r.bits + " ביטים של אנטרופיה. זה נבדק רק בדפדפן שלכם ולעולם לא נשלח לשום מקום."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "חוזק: " + r.band + " (" + r.bits + " ביטים)";
ctx.legendB.textContent = "אורך: " + r.length + " תווים";
ctx.bar.setAttribute("aria-label", "תרשים המציג את האנטרופיה מתוך 128 ביטים");
renderTable(ctx.breakBody, [
["אורך סיסמה", "" + r.length + " תווים"],
["אותיות קטנות (a-z)", r.hasLower ? "כן (+26)" : "No"],
["אותיות גדולות (A-Z)", r.hasUpper ? "כן (+26)" : "No"],
["ספרות (0-9)", r.hasDigit ? "כן (+10)" : "No"],
["Symbols", r.hasSymbol ? "כן (+33)" : "No"],
["גודל קבוצת תווים", "" + r.pool],
["אנטרופיה (התוצאה שלכם)", r.bits + " ביטים"],
["זמן משוער לפיצוח", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "היום הראשון של הווסת האחרונה לא יכול להיות בעתיד." };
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
sentenceText: "תאריך הלידה המשוער הוא " + fmtDate(r.due) + ", 280 ימים אחרי היום הראשון של הווסת האחרונה. זו רק הערכה, לא ייעוץ רפואי."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "תאריך לידה משוער: " + fmtDate(r.due);
ctx.legendB.textContent = "היום הראשון של הווסת האחרונה: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "תרשים המציג את השבועות שעברו מתוך 40 שבועות");
renderTable(ctx.breakBody, [
["היום הראשון של הווסת האחרונה", fmtDate(r.lmp)],
["סריקה של 12 שבועות (בערך)", fmtDate(r.scan12)],
["סריקה של 20 שבועות (בערך)", fmtDate(r.scan20)],
["טרימסטר ראשון מסתיים (13 שבועות, 6 ימים)", fmtDate(r.t1end)],
["טרימסטר שני מסתיים (27 שבועות, 6 ימים)", fmtDate(r.t2end)],
["היריון מלא (37 שבועות)", fmtDate(r.fullTerm)],
["תאריך לידה משוער (התוצאה שלכם)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["worked", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["year_days", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "ימי עבודה לא יכולים להיות יותר מימי העבודה בשנה." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " ימים"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "עם " + fmtNum(r.worked, 2) + " מתוך " + fmtNum(r.yearDays, 2) + " ימי עבודה בוצעו, הרווחתם " + fmtNum(r.earned, 2) + " ימים מה-" + fmtNum(r.allowance, 2) + "-יום קצבה."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "ימים שנצברו: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "ימים שעדיין צריך לצבור: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הימים שנצברו מתוך הקצבה השנתית");
renderTable(ctx.breakBody, [
["קצבה שנתית", fmtNum(r.allowance, 2) + " ימים"],
["ימי עבודה בוצעו", fmtNum(r.worked, 2)],
["ימי עבודה בשנה", fmtNum(r.yearDays, 2)],
["ימים שנצברו (התוצאה שלכם)", fmtNum(r.earned, 2) + " ימים"],
["ימים שעדיין צריך לצבור", fmtNum(r.allowance - r.earned, 2) + " ימים"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "הגיל חייב להיות בין 16 ל-100." }],
["years", { min: 0, max: 60, rangeMsg: "שנות שירות חייבות להיות בין 0 ל-60." }],
["weekly_pay", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "תשלום פיטורים חוקי דורש לפחות 2 שנים מלאות של שירות." };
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
sentenceText: fmtNum(r.weeks, 2) + " שבועות שכר ב-" + fmtMoney("GBP", r.capped) + " בשבוע נותנים תשלום פיטורים חוקי של " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "שבועות שכר: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "הכי הרבה שמישהו יכול לקבל: 30 שבועות";
ctx.bar.setAttribute("aria-label", "תרשים המציג את שבועות השכר מתוך המקסימום של 30 שבועות");
renderTable(ctx.breakBody, [
["שנים מתחת לגיל 22 (0.5 שבוע כל אחת)", "" + r.under22],
["שנים בגילאי 22 עד 40 (שבוע 1 כל אחת)", "" + r.mid],
["שנים בגיל 41 ומעלה (1.5 שבועות כל אחת)", "" + r.over41],
["סך שבועות שכר", fmtNum(r.weeks, 2)],
["שכר שבועי בשימוש (מוגבל ל-£751.00)", fmtMoney("GBP", r.capped)],
["תשלום פיטורים חוקי (התוצאה שלכם)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["בריטניה", "£", uk], ["ארה\u05F4ב", "$", us], ["אוסטרליה", "A$", au], ["קנדה", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ב-" + fmtNum(r.salary, 2) + " בכל מטבע, בריטניה משאירה £" + fmtNum(r.uk, 2) + ", ארה״ב משאירה $" + fmtNum(r.us, 2) + ", אוסטרליה משאירה A$" + fmtNum(r.au, 2) + " וקנדה משאירה C$" + fmtNum(r.ca, 2) + ". זו רק הערכה, לא ייעוץ מקצועי."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "שכר נטו הטוב ביותר: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "שכר ברוטו: " + fmtNum(r.salary, 2) + " בכל מטבע";
ctx.bar.setAttribute("aria-label", "תרשים המציג את שכר הנטו הטוב ביותר מתוך השכר ברוטו");
renderTable(ctx.breakBody, [
["שכר נטו בבריטניה", "£" + fmtNum(r.uk, 2)],
["שכר נטו בארה״ב", "$" + fmtNum(r.us, 2)],
["שכר נטו באוסטרליה", "A$" + fmtNum(r.au, 2)],
["שכר נטו בקנדה", "C$" + fmtNum(r.ca, 2)],
["שכר נטו הגבוה ביותר (התוצאה שלכם)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["sacrifice", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "הסכום המוקרב לא יכול להיות יותר מהשכר." };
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
sentenceText: "הקרבה של " + fmtMoney("AUD", r.sacrifice) + " חוסך " + fmtMoney("AUD", r.saved) + " במס; שכר הנטו יורד ל-" + fmtMoney("AUD", r.takeAfter) + " ו-" + fmtMoney("AUD", r.superIn) + " הולך לסופר."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "מס שנחסך: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "הוקרב: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "תרשים המציג את המס שנחסך מתוך הסכום שהוקרב");
renderTable(ctx.breakBody, [
["מס על השכר המלא", fmtMoney("AUD", r.taxBefore)],
["מס אחרי ההקרבה", fmtMoney("AUD", r.taxAfter)],
["מס שנחסך (התוצאה שלכם)", fmtMoney("AUD", r.saved)],
["שכר נטו לפני", fmtMoney("AUD", r.takeBefore)],
["שכר נטו אחרי", fmtMoney("AUD", r.takeAfter)],
["סכום לסופר (אחרי מס קרן של 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["sacrifice", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "הסכום המוקרב לא יכול להיות יותר מהשכר." };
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
sentenceText: "הקרבה של " + fmtMoney("GBP", r.sacrifice) + " חוסך " + fmtMoney("GBP", r.saved) + " במס וביטוח לאומי; שכר הנטו יורד ל-" + fmtMoney("GBP", r.takeAfter) + " ו-" + fmtMoney("GBP", r.sacrifice) + " הולך לפנסיה שלכם."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "מס וביטוח לאומי שנחסכו: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "הוקרב: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "תרשים המציג את החיסכון מתוך הסכום שהוקרב");
renderTable(ctx.breakBody, [
["מס הכנסה לפני", fmtMoney("GBP", r.taxBefore)],
["ביטוח לאומי לפני", fmtMoney("GBP", r.niBefore)],
["מס הכנסה אחרי", fmtMoney("GBP", r.taxAfter)],
["ביטוח לאומי אחרי", fmtMoney("GBP", r.niAfter)],
["סכום שנחסך (התוצאה שלכם)", fmtMoney("GBP", r.saved)],
["שכר נטו אחרי", fmtMoney("GBP", r.takeAfter)],
["סכום לפנסיה", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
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
sentenceText: "ב-" + fmtMoney("USD", r.price) + " רכישה ב-" + r.name + " מס המכירה הבסיסי הוא " + fmtMoney("USD", r.tax) + ", אז הסכום הכולל הוא " + fmtMoney("USD", r.price + r.tax) + ". מס מחוז ומס עיר יכולים להוסיף עוד."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "מס מכירה בסיסי: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "מחיר לפני מס: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "תרשים המציג את מס המכירה הבסיסי מתוך הסכום הכולל לתשלום");
renderTable(ctx.breakBody, [
["מחיר לפני מס", fmtMoney("USD", r.price)],
["שיעור בסיס ב-" + r.name, fmtNum(r.rate, 3) + "%"],
["מס מכירה בסיסי (התוצאה שלכם)", fmtMoney("USD", r.tax)],
["סכום כולל לתשלום", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "שיעורים חייבים להיות בין 0% ל-100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "שיעורים חייבים להיות בין 0% ל-100%." }],
["months", { min: 1, max: 600, rangeMsg: "חודשים חייבים להיות בין 1 ל-600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "שתי הבחירות שוות: $" + fmtNum(r.loanSaved, 2) + " נצבר כך או כך.";
if (r.loanSaved > r.savInt) return "תשלום ההלוואה מנצח ב-$" + fmtNum(r.loanSaved - r.savInt, 2);
return "חיסכון מנצח ב-$" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "על פני " + r.months + " חודשים, תשלום ההלוואה חוסך " + fmtMoney("USD", r.loanSaved) + " בריבית וחיסכון מרוויח " + fmtMoney("USD", r.savInt) + " בריבית."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "ריבית הלוואה שנחסכה: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "ריבית חיסכון שנצברה: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הבחירה המנצחת מתוך שני הרווחים");
renderTable(ctx.breakBody, [
["סכום חודשי", fmtMoney("USD", r.amount)],
["חודשים שהושוו", "" + r.months],
["ריבית הלוואה שנחסכה", fmtMoney("USD", r.loanSaved)],
["ריבית חיסכון שנצברה", fmtMoney("USD", r.savInt)],
["מנצח (התוצאה שלכם)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "שעות לא יכולות להיות שליליות." }],
["day_rate", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["night_hours", { min: 0, rangeMsg: "שעות לא יכולות להיות שליליות." }],
["night_rate", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["weekend_hours", { min: 0, rangeMsg: "שעות לא יכולות להיות שליליות." }],
["weekend_rate", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }]]);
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
sentenceText: "שכר יום " + fmtMoney("USD", r.day) + " + שכר לילה " + fmtMoney("USD", r.night) + " + שכר סוף שבוע " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " עבור המשמרת."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "שכר יום: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "שכר לילה + סוף שבוע: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "תרשים המציג את שכר היום מתוך שכר המשמרת הכולל");
renderTable(ctx.breakBody, [
["שכר יום (" + fmtNum(r.v.day_hours, 2) + " שעות)", fmtMoney("USD", r.day)],
["שכר לילה (" + fmtNum(r.v.night_hours, 2) + " שעות)", fmtMoney("USD", r.night)],
["שכר סוף שבוע (" + fmtNum(r.v.weekend_hours, 2) + " שעות)", fmtMoney("USD", r.weekend)],
["שכר כולל (התוצאה שלכם)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "שעת ההתעוררות אינה תקינה. השתמשו בשעות ודקות." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "דקות להירדם חייבות להיות בין 0 ל-120." }]]);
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
sentenceText: "כדי להתעורר ב-" + r.wake + " אחרי 5 מחזורי שינה של 90 דקות, לכו לישון ב-" + r.bed[5] + ". עבור 6 מחזורים לכו לישון ב-" + r.bed[6] + ", ועבור 4 מחזורים ב-" + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "שעת השינה הטובה ביותר (5 מחזורים, 7.5 שעות): " + r.bed[5];
ctx.legendB.textContent = "6 מחזורים (9 שעות): " + r.bed[6] + "  |  4 מחזורים (6 שעות): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "תרשים המציג 7.5 שעות שינה מתוך 9 שעות");
renderTable(ctx.breakBody, [
["שעת התעוררות", r.wake],
["דקות להירדם", "" + Math.round(r.fall)],
["שעת שינה ל-6 מחזורים (9 שעות)", r.bed[6]],
["שעת שינה ל-5 מחזורים (7.5 שעות, התוצאה שלכם)", r.bed[5]],
["שעת שינה ל-4 מחזורים (6 שעות)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "צעדים חייבים להיות בין 0 ל-100,000 ביום." }],
["weight", { min: 20, max: 300, rangeMsg: "המשקל חייב להיות בין 20 ל-300 ק״ג." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " קלוריות"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " צעדים ב-" + fmtNum(r.weight, 2) + " ק״ג שורפים כ-" + r.kcal + " קלוריות. זו רק הנחיה כללית, לא ייעוץ רפואי."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "קלוריות שנשרפו: " + r.kcal;
ctx.legendB.textContent = "צעדים: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הצעדים מתוך 10,000 צעדים");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["משקל גוף", fmtNum(r.weight, 2) + " ק״ג"],
["קלוריות ל-5,000 צעדים", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["קלוריות ל-10,000 צעדים", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["קלוריות ל-15,000 צעדים", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["קלוריות שנשרפו (התוצאה שלכם)", r.kcal + " קלוריות"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "זו לא כתובת IPv4 תקינה. השתמשו בארבעה מספרים מ-0 עד 255, מופרדים בנקודות." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "זו לא כתובת IPv4 תקינה. השתמשו בארבעה מספרים מ-0 עד 255, מופרדים בנקודות." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "זו לא כתובת IPv4 תקינה. השתמשו בארבעה מספרים מ-0 עד 255, מופרדים בנקודות." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "אורך הקידומת חייב להיות מ-0 עד 32." }]]);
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
sentenceText: "רשת " + ipText(r.network) + ", שידור " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " מארחים שמישים."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "רשת: " + ipText(r.network);
ctx.legendB.textContent = "שידור: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "תרשים המציג את אורך הקידומת מתוך 32 ביטים");
renderTable(ctx.breakBody, [
["כתובת ניתנה", r.ip],
["מסכת רשת משנה", ipText(r.mask)],
["כתובת רשת (התוצאה שלכם)", ipText(r.network) + "/" + r.prefix],
["כתובת שידור", ipText(r.broadcast)],
["מארח שמיש ראשון", ipText(r.first)],
["מארח שמיש אחרון", ipText(r.last)],
["מארחים שמישים", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "סכומים לא יכולים להיות שליליים." }],
["tile_length", { min: 0, rangeMsg: "אורכים חייבים להיות יותר מאפס." }],
["tile_width", { min: 0, rangeMsg: "אורכים חייבים להיות יותר מאפס." }],
["waste", { min: 0, max: 100, rangeMsg: "פסולת חייבת להיות בין 0% ל-100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " אריחים"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "עבור " + fmtNum(r.area, 2) + " מ״ר שאתם צריכים " + r.tiles + " אריחים, שהם " + r.boxes + " קופסאות של 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "אריחים נדרשים: " + r.tiles;
ctx.legendB.textContent = "קופסאות של 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "תרשים המציג את האריחים הנדרשים מתוך 500 אריחים");
renderTable(ctx.breakBody, [
["שטח רצפה", fmtNum(r.area, 2) + " מ״ר"],
["שטח של אריח אחד", fmtNum(r.tileArea, 4) + " מ״ר"],
["אריחים ללא פסולת", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["אריחים נדרשים (התוצאה שלכם)", "" + r.tiles],
["קופסאות של 10 נדרשות", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "המשקל חייב להיות בין 20 ל-300 ק״ג." }],
["activity", { min: 0, max: 5, rangeMsg: "הפעילות חייבת להיות בין 0 ל-5 שעות ביום." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " ליטרים"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ב-" + fmtNum(r.weight, 2) + " ק״ג עם " + fmtNum(r.activity, 2) + " שעות פעילות, שאפו ל-" + fmtNum(r.litres, 1) + " ליטרים של מים ביום. זו רק הנחיה כללית, לא ייעוץ רפואי."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "צריכה יומית: " + fmtNum(r.litres, 1) + " ליטרים";
ctx.legendB.textContent = "הנחיה: כ-4 ליטרים ביום לכל היותר";
ctx.bar.setAttribute("aria-label", "תרשים המציג את הצריכה היומית מתוך 4 ליטרים");
renderTable(ctx.breakBody, [
["סכום בסיס (35 מ״ל לק״ג)", fmtNum(r.base, 2) + " ליטרים"],
["תוספת לפעילות (400 מ״ל לשעה)", fmtNum(r.extra, 2) + " ליטרים"],
["צריכת מים יומית (התוצאה שלכם)", fmtNum(r.litres, 1) + " ליטרים"],
["במיליליטרים", fmtNum(r.litres * 1000, 0) + " מ״ל"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "חגים לא יכולים להיות שליליים." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "תאריך ההתחלה הוא אחרי תאריך הסיום." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "חגים לא יכולים להיות יותר מימי העסקים בטווח." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " יום עבודה" : " ימי עבודה"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "מ-" + fmtDate(r.start) + " ל-" + fmtDate(r.end) + " יש " + r.business + " " + pluralWord(r.business, "יום עסקים", "ימי עסקים") + ", ועם " + r.holidays + " " + pluralWord(r.holidays, "חג ציבורי", "חגים ציבוריים") + " שהורדו נשארו " + r.working + " " + pluralWord(r.working, "יום עבודה", "ימי עבודה") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "ימי עבודה: " + r.working;
ctx.legendB.textContent = "ימי עסקים לפני חגים: " + r.business;
ctx.bar.setAttribute("aria-label", "תרשים המציג את ימי העבודה מתוך ימי העסקים");
renderTable(ctx.breakBody, [
["תאריך התחלה", fmtDate(r.start)],
["תאריך סיום", fmtDate(r.end)],
["סך ימים (שני הקצוות נספרים)", "" + r.total],
["ימי סוף שבוע", "" + r.weekend],
["ימי עסקים", "" + r.business],
["חגים ציבוריים", "" + r.holidays],
["ימי עבודה (התוצאה שלכם)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "גיל הכלב (שנים)", min: 0, allowZero: false, max: 30 }
        ], "הקלידו את גיל הכלב שלכם בשנים והמקבילה בשנות אדם תופיע כאן — אין כפתור ללחוץ.");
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
          ? "לפי הנוסחה הלוגריתמית " + fmtSci(r.age) + "שנים הוא כ־ " + fmtNum(r.log, 0) + " בשנות אדם. טבלת הגודל נותנת " + fmtNum(r.table, 0) + " עבור " + r.size + " כלב. הכלל הישן של ׳הכפלה ב־7׳ היה אומר " + fmtNum(r.myth, 0) + " — זהו מיתוס, כי כלבים דוהרים בשנתיים הראשונות שלהם ולאחר מכן מזדקנים הרבה יותר לאט."
          : "גור בן " + fmtSci(r.age) + " שנים הוא כ־ " + fmtNum(r.table, 0) + " בשנות אדם בטבלת הגודל (השנה הראשונה בחייו של כלב היא בערך 15 שנות אדם). הנוסחה הלוגריתמית חלה רק מגיל שנה ומעלה. הכלל הישן של ׳הכפלה ב־7׳ היה אומר " + fmtNum(r.myth, 0) + " — זהו מיתוס, כי כלבים מתבגרים הרבה יותר מהר מזה בהתחלה.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " שנות אדם",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "שנות אדם: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "שנות כלב: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "פס המראה " + fmtNum(r.value, 0) + " שנות אדם בסולם עד 100");
        var rows = [
          ["גיל הכלב", fmtSci(r.age) + pluralWord(r.age, " שנה", " years")],
          ["שנות אדם, נוסחה לוגריתמית (התוצאה שלכם)", r.log !== null ? fmtNum(r.log, 0) : "חל מגיל שנה ומעלה"],
          ["שנות אדם, טבלת גודל — כלב קטן", fmtNum(r.small, 0)],
          ["שנות אדם, טבלת גודל — כלב בינוני", fmtNum(r.medium, 0)],
          ["שנות אדם, טבלת גודל — כלב גדול", fmtNum(r.large, 0)],
          ["כלל 7 השנים הישן (מיתוס)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "בחרו תאריך למעלה ושלב הירח לאותו לילה יופיע כאן — אין כפתור ללחוץ." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "לא ניתן היה לקרוא את התאריך הזה. נא לבחור את התאריך מחדש." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["ירח חדש", "סהר מתמלא", "רבע ראשון", "גיבנת מתמלאת", "ירח מלא", "גיבנת דועכת", "רבע אחרון", "סהר דועך"];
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
          sentenceText: "ב־ " + fmtDateLong(r.date) + " הירח הוא " + r.name + ", " + fmtNum(r.age, 1) + " ימים לתוך מחזור 29.53 הימים שלו ו־ " + fmtNum(r.illum, 0) + "% מואר. הירח החדש הבא הוא " + fmtDateLong(r.nextNew) + " והירח המלא הבא הוא " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "מואר על ידי השמש: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "גיל הירח: " + fmtNum(r.age, 1) + " ימים";
        ctx.bar.setAttribute("aria-label", "פס המראה " + fmtNum(r.illum, 0) + " אחוזים מהירח מוארים");
        renderTable(ctx.breakBody, [
          ["שלב הירח (התוצאה שלכם)", r.name],
          ["תאורה", fmtNum(r.illum, 1) + "%"],
          ["גיל הירח", fmtNum(r.age, 1) + " ימים"],
          ["הירח החדש הבא", fmtDateLong(r.nextNew)],
          ["הירח המלא הבא", fmtDateLong(r.nextFull)],
          ["תאריך שנבדק", fmtDateLong(r.date)]
        ]);
      }
    };


