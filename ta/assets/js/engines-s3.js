ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "தொடக்க தேதி முடிவு தேதிக்குப் பிறகு உள்ளது." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " வணிக நாள்" : " வணிக நாட்கள்"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "இலிருந்து " + fmtDate(r.start) + " க்கு " + fmtDate(r.end) + " உள்ளன " + r.total + " மொத்த நாட்கள், " + r.weekend + " அவற்றில் வார இறுதி நாட்கள், விட்டுச் செல்கிறது " + r.business + " வணிக நாட்கள்."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "வணிக நாட்கள்: " + r.business;
ctx.legendB.textContent = "வார இறுதி நாட்கள்: " + r.weekend;
ctx.bar.setAttribute("aria-label", "மொத்த நாட்களில் வணிக நாட்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["தொடக்க தேதி", fmtDate(r.start)],
["முடிவு தேதி", fmtDate(r.end)],
["மொத்த நாட்கள் (இரு முனைகளும் எண்ணப்பட்டன)", "" + r.total],
["வார இறுதி நாட்கள்", "" + r.weekend],
["வணிக நாட்கள் (உங்கள் முடிவு)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." }],
["width", { min: 0, rangeMsg: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." }],
["depth", { min: 0, rangeMsg: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." }],
["waste", { min: 0, max: 100, rangeMsg: "கழிவு 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " மீ³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ஸ்லாப்பிற்கு தேவை " + fmtNum(r.withWaste, 2) + " மீ³ கழிவு உட்பட கான்கிரீட், அது " + r.bags + " 25 கிலோ பைகள் மற்றும் எடை " + fmtNum(r.weight, 2) + " கிலோ."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "ஆர்டர் செய்ய வேண்டிய தொகுதி: " + fmtNum(r.withWaste, 2) + " மீ³";
ctx.legendB.textContent = "கழிவு இல்லாத தொகுதி: " + fmtNum(r.vol, 2) + " மீ³";
ctx.bar.setAttribute("aria-label", "5 கன மீட்டரில் ஆர்டர் செய்ய வேண்டிய தொகுதியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["கழிவு இல்லாத தொகுதி", fmtNum(r.vol, 2) + " மீ³"],
["கழிவுடன் தொகுதி (உங்கள் முடிவு)", fmtNum(r.withWaste, 2) + " மீ³"],
["25 கிலோ பைகள் தேவை", "" + r.bags],
["கான்கிரீட்டின் எடை", fmtNum(r.weight, 2) + " கிலோ"]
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
if (!f) return { ok: false, state: "invalid", message: "அந்த தேதி செல்லுபடியாகாது. தேதி தேர்வியைப் பயன்படுத்துங்கள்." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "இலக்கு தேதி கடந்த காலத்தில் உள்ளது." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " நாட்கள், " + r.hours + " மணி நேரம், " + r.minutes + " நிமிடங்கள், " + r.seconds + " வினாடிகள்";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "வரை " + fmtDate(r.target) + " உள்ளன " + r.days + " நாட்கள், " + r.hours + " மணி நேரம், " + r.minutes + " நிமிடங்கள் மற்றும் " + r.seconds + " வினாடிகள் மீதமுள்ளன. எண்ணிக்கையைப் புதுப்பிக்க பக்கத்தைப் புதுப்பிக்கவும்."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "மீதமுள்ள நாட்கள்: " + r.days;
ctx.legendB.textContent = "இலக்கு தேதி: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "ஒரு ஆண்டில் மீதமுள்ள நாட்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["இலக்கு தேதி", fmtDate(r.target)],
["மீதமுள்ள நாட்கள்", "" + r.days],
["மீதமுள்ள வாரங்கள்", fmtNum(r.days / 7, 2)],
["மொத்தம் மீதமுள்ள மணி நேரங்கள்", fmtNum(r.days * 24 + r.hours, 0)],
["மீதமுள்ள நேரம் (உங்கள் முடிவு)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "விகிதங்கள் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "விகிதங்கள் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }],
["term", { min: 1, max: 50, rangeMsg: "காலம் 1 மற்றும் 50 ஆண்டுகள் இடையே இருக்க வேண்டும்." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "இரு கடன்களும் ஒரே செலவு: $" + fmtNum(r.fixedTotal, 2) + " மொத்தம்.";
if (r.fixedTotal < r.varTotal) return "நிலையானது மலிவானது $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "மாறும் மலிவானது $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "நிலையான செலவுகள் " + fmtMoney("USD", r.fixedTotal) + " மொத்தம் மற்றும் மாறும் செலவுகள் " + fmtMoney("USD", r.varTotal) + " மொத்தம் " + r.months + " மாதங்கள், மாறும் விகிதம் ஒருபோதும் நகராவிட்டால்."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "நிலையான மொத்தம்: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "மாறும் மொத்தம்: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "விலையுயர்ந்த மொத்தத்தில் மலிவான மொத்தத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["நிலையான மாதத் தவணை", fmtMoney("USD", r.fixedPay)],
["மாறும் மாதத் தவணை", fmtMoney("USD", r.varPay)],
["நிலையான மொத்த செலவு", fmtMoney("USD", r.fixedTotal)],
["மாறும் மொத்த செலவு", fmtMoney("USD", r.varTotal)],
["வித்தியாசம் (உங்கள் முடிவு)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["costs", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["hours", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " மணி நேரத்திற்கு"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ஈடு செய்ய " + fmtMoney("USD", r.total) + " மேல் " + fmtNum(r.hours, 2) + " பில் செய்யக்கூடிய மணி நேரங்கள், கட்டணம் " + fmtMoney("USD", r.rate) + " மணி நேரம்."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "இலக்கு வருமானம்: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "வணிக செலவுகள்: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "ஈடு செய்ய வேண்டிய ஆண்டு மொத்தத்தில் இலக்கு வருமானத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["இலக்கு ஆண்டு வருமானம்", fmtMoney("USD", r.salary)],
["ஆண்டு வணிக செலவுகள்", fmtMoney("USD", r.costs)],
["ஈடு செய்ய வேண்டிய ஆண்டு மொத்தம்", fmtMoney("USD", r.total)],
["பில் செய்யக்கூடிய மணி நேரங்கள்", fmtNum(r.hours, 2)],
["மணி நேர விகிதம் (உங்கள் முடிவு)", fmtMoney("USD", r.rate) + " மணி நேரத்திற்கு"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["rate", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "கட்டண தேதி எதிர்பார்க்கும் தேதிக்கு முன் உள்ளது, எனவே தாமத வட்டி எதுவும் செலுத்த வேண்டியதில்லை." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " விலைப்பட்டியல் " + fmtNum(r.rate, 2) + "% ஆண்டு, செலுத்தப்பட்டது " + r.days + " நாட்கள் தாமதம், கடன் " + fmtMoney("USD", r.interest) + " வட்டியில்."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "தாமத நாட்கள்: " + r.days;
ctx.legendB.textContent = "வட்டி: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "ஒரு ஆண்டில் தாமத நாட்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["விலைப்பட்டியல் தொகை", fmtMoney("USD", r.amount)],
["ஆண்டு வட்டி விகிதம்", fmtNum(r.rate, 2) + "%"],
["தாமத நாட்கள்", "" + r.days],
["செலுத்த வேண்டிய வட்டி (உங்கள் முடிவு)", fmtMoney("USD", r.interest)],
["செலுத்த வேண்டிய மொத்தம் (விலைப்பட்டியல் + வட்டி)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["a_bonus", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["a_benefits", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["b_salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["b_bonus", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["b_benefits", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "இரு வாய்ப்புகளும் சமம்: $" + fmtNum(r.aTotal, 2) + " ஒவ்வொன்றும்.";
if (r.aTotal > r.bTotal) return "வாய்ப்பு A சிறந்தது $" + fmtNum(r.aTotal - r.bTotal, 2);
return "வாய்ப்பு B சிறந்தது $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "வாய்ப்பு A மதிப்பு $" + fmtNum(r.aTotal, 2) + " ஆண்டு மற்றும் வாய்ப்பு B மதிப்பு $" + fmtNum(r.bTotal, 2) + " ஆண்டு."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "வாய்ப்பு A மொத்தம்: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "வாய்ப்பு B மொத்தம்: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "இரு மொத்தங்களில் சிறந்த வாய்ப்பைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["வாய்ப்பு A: சம்பளம்", fmtMoney("USD", r.a.a_salary)],
["வாய்ப்பு A: போனஸ் + பலன்கள்", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["வாய்ப்பு A மொத்தம் (உங்கள் முடிவு)", fmtMoney("USD", r.aTotal)],
["வாய்ப்பு B: சம்பளம்", fmtMoney("USD", r.b.b_salary)],
["வாய்ப்பு B: போனஸ் + பலன்கள்", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["வாய்ப்பு B மொத்தம்", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["rate", { min: 0, max: 100, rangeMsg: "விகிதங்கள் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }],
["term", { min: 1, max: 50, rangeMsg: "காலம் 1 மற்றும் 50 ஆண்டுகள் இடையே இருக்க வேண்டும்." }],
["extra", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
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
sentenceText: "செலுத்துதல் " + fmtMoney("USD", r.extra) + " மாதம் கூடுதலாக மிச்சமாக்குகிறது " + fmtMoney("USD", r.saved) + " வட்டியில் மற்றும் கடனை முடிக்கிறது " + r.monthsSaved + " மாதங்கள் முன்னதாக."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "மிச்சமான வட்டி: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "கூடுதல் கட்டணங்கள் இல்லாத வட்டி: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "கூடுதல் கட்டணங்கள் இல்லாத வட்டியில் மிச்சமான வட்டியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["சாதாரண மாதத் தவணை", fmtMoney("USD", r.basePay)],
["கூடுதல் கட்டணங்கள் இல்லாத மாதங்கள்", "" + r.baseMonths],
["கூடுதல் கட்டணங்கள் இல்லாத வட்டி", fmtMoney("USD", r.baseInterest)],
["கூடுதல் கட்டணங்களுடன் மாதங்கள்", "" + r.newMonths],
["கூடுதல் கட்டணங்களுடன் வட்டி", fmtMoney("USD", r.newInterest)],
["மிச்சமான வட்டி (உங்கள் முடிவு)", fmtMoney("USD", r.saved)],
["மிச்சமான மாதங்கள்", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["hours", { min: 0, max: 168, rangeMsg: "ஒரு வாரத்தில் மணி நேரங்கள் 0 மற்றும் 168 இடையே இருக்க வேண்டும்." }]]);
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
sent = "ஆஸ்திரேலியாவில், " + fmtNum(r.otHours, 2) + " மிகைநேர மணி நேரங்கள் ஊதியம் " + fmtMoney("USD", r.pay) + ": முதல் " + fmtNum(first2, 2) + " மணி நேரங்கள் " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") மற்றும் மற்ற " + fmtNum(rest, 2) + " மணி நேரங்கள் " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "ஆஸ்திரேலியாவில், " + fmtNum(r.otHours, 2) + " மிகைநேர மணி நேரங்கள் " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") செலுத்துகிறது " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "USA-இல், " + fmtNum(r.otHours, 2) + " மிகைநேர மணி நேரங்கள் " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") செலுத்துகிறது " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "மிகைநேர மணி நேரங்கள்: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "சாதாரண மணி நேரங்கள்: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "வேலை செய்த மணி நேரங்களில் மிகைநேர மணி நேரங்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மணி நேர விகிதம்", fmtMoney("USD", r.rate)],
["மிகைநேர விகிதம்", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["வேலை செய்த மொத்த மணி நேரம்", fmtNum(r.hours, 2)],
["சாதாரண மணி நேரங்கள்", fmtNum(r.ordinary, 2)],
["மிகைநேர மணி நேரங்கள்", fmtNum(r.otHours, 2)],
["மிகைநேர ஊதியம் (உங்கள் முடிவு)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["coats", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["coverage", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["waste", { min: 0, max: 100, rangeMsg: "கழிவு 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " லிட்டர்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "க்கு " + fmtNum(r.area, 2) + " மீ² உடன் " + fmtNum(r.coats, 2) + " உங்களுக்கு தேவையான பூச்சுகள் " + fmtNum(r.litres, 2) + " லிட்டர் பெயிண்ட், அது " + r.tins + " 5 லிட்டர் டின்கள்."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "தேவையான பெயிண்ட்: " + fmtNum(r.litres, 2) + " லிட்டர்";
ctx.legendB.textContent = "5 லிட்டர் டின்கள்: " + r.tins;
ctx.bar.setAttribute("aria-label", "20 லிட்டரில் தேவையான லிட்டர்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["சுவர் பரப்பளவு", fmtNum(r.area, 2) + " மீ²"],
["Coats", fmtNum(r.coats, 2)],
["ஒரு பூச்சுக்கு பெயிண்ட்", fmtNum(r.perCoat, 2) + " லிட்டர்"],
["தேவையான பெயிண்ட் (உங்கள் முடிவு)", fmtNum(r.litres, 2) + " லிட்டர்"],
["5-லிட்டர் டின்கள் தேவை", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["weeks", { min: 0, max: 52, rangeMsg: "விடுமுறை வாரங்கள் 0 மற்றும் 52 இடையே இருக்க வேண்டும்." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "ஊதிய விகிதம் 100%-க்கு மேல் இருக்க முடியாது." }]]);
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
sentenceText: "வாராந்திர ஊதியம் " + fmtMoney("USD", r.weekly) + " க்கு " + fmtNum(r.weeks, 2) + " வாரங்கள் " + fmtNum(r.payRate, 2) + "% அளிக்கிறது " + fmtMoney("USD", r.total) + " விடுமுறைக்கு."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "விடுப்பு ஊதியம்: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "ஆண்டு சம்பளம்: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "ஆண்டு சம்பளத்தில் விடுப்பு ஊதியத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["ஆண்டு சம்பளம்", fmtMoney("USD", r.salary)],
["வாராந்திர ஊதியம்", fmtMoney("USD", r.weekly)],
["விடுமுறை வாரங்கள்", fmtNum(r.weeks, 2)],
["ஊதிய விகிதம்", fmtNum(r.payRate, 2) + "%"],
["மொத்த விடுப்பு ஊதியம் (உங்கள் முடிவு)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "அந்த கடவுச்சொல் 128 எழுத்துகளுக்கு மேல் உள்ளது, இங்கு சரிபார்க்க முடியாது." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "மிகவும் பலவீனமான" : (entropy < 36 ? "பலவீனமான" : (entropy < 60 ? "நியாயமானது" : (entropy < 80 ? "வலுவான" : "மிகவும் வலுவான")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " பிட்கள்)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "இந்த கடவுச்சொல் " + r.band + " உடன் " + r.bits + " எண்ட்ராபி பிட்கள். இது உங்கள் உலாவியில் மட்டுமே சரிபார்க்கப்பட்டது மற்றும் எங்கும் அனுப்பப்படவில்லை."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "வலிமை: " + r.band + " (" + r.bits + " பிட்கள்)";
ctx.legendB.textContent = "நீளம்: " + r.length + " எழுத்துகள்";
ctx.bar.setAttribute("aria-label", "128 பிட்களில் எண்ட்ராபியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["கடவுச்சொல் நீளம்", "" + r.length + " எழுத்துகள்"],
["சிறிய எழுத்துகள் (a-z)", r.hasLower ? "ஆம் (+26)" : "No"],
["பெரிய எழுத்துகள் (A-Z)", r.hasUpper ? "ஆம் (+26)" : "No"],
["இலக்கங்கள் (0-9)", r.hasDigit ? "ஆம் (+10)" : "No"],
["Symbols", r.hasSymbol ? "ஆம் (+33)" : "No"],
["எழுத்து தொகுப்பு அளவு", "" + r.pool],
["எண்ட்ராபி (உங்கள் முடிவு)", r.bits + " பிட்கள்"],
["உடைக்க மதிப்பிடப்பட்ட நேரம்", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "கடைசி மாதவிடாயின் முதல் நாள் எதிர்காலத்தில் இருக்க முடியாது." };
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
sentenceText: "மதிப்பிடப்பட்ட எதிர்பார்க்கும் தேதி " + fmtDate(r.due) + ", கடைசி மாதவிடாயின் முதல் நாளுக்குப் பிறகு 280 நாட்கள். இது மதிப்பீடு மட்டுமே, மருத்துவ ஆலோசனை அல்ல."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "எதிர்பார்க்கும் தேதி: " + fmtDate(r.due);
ctx.legendB.textContent = "கடைசி மாதவிடாயின் முதல் நாள்: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40 வாரங்களில் கடந்த வாரங்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["கடைசி மாதவிடாயின் முதல் நாள்", fmtDate(r.lmp)],
["12-வார ஸ்கேன் (சுமார்)", fmtDate(r.scan12)],
["20-வார ஸ்கேன் (சுமார்)", fmtDate(r.scan20)],
["முதல் மூன்று மாத காலம் முடிவடைகிறது (13 வாரங்கள், 6 நாட்கள்)", fmtDate(r.t1end)],
["இரண்டாவது மூன்று மாத காலம் முடிவடைகிறது (27 வாரங்கள், 6 நாட்கள்)", fmtDate(r.t2end)],
["முழு காலம் (37 வாரங்கள்)", fmtDate(r.fullTerm)],
["மதிப்பிடப்பட்ட எதிர்பார்க்கும் தேதி (உங்கள் முடிவு)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["worked", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["year_days", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "வேலை செய்த நாட்கள் ஆண்டில் உள்ள வேலை நாட்களை விட அதிகமாக இருக்க முடியாது." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " நாட்கள்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "உடன் " + fmtNum(r.worked, 2) + " இன் " + fmtNum(r.yearDays, 2) + " வேலை நாட்கள் முடிந்தன, நீங்கள் சம்பாதித்துள்ளீர்கள் " + fmtNum(r.earned, 2) + " நாட்கள் உங்கள் " + fmtNum(r.allowance, 2) + "-நாள் ஒதுக்கீடு."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "சம்பாதித்த நாட்கள்: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "இன்னும் சம்பாதிக்க வேண்டிய நாட்கள்: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "ஆண்டு ஒதுக்கீட்டில் சம்பாதித்த நாட்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["ஆண்டு ஒதுக்கீடு", fmtNum(r.allowance, 2) + " நாட்கள்"],
["முடிந்த வேலை நாட்கள்", fmtNum(r.worked, 2)],
["ஆண்டில் வேலை நாட்கள்", fmtNum(r.yearDays, 2)],
["சம்பாதித்த நாட்கள் (உங்கள் முடிவு)", fmtNum(r.earned, 2) + " நாட்கள்"],
["இன்னும் சம்பாதிக்க வேண்டிய நாட்கள்", fmtNum(r.allowance - r.earned, 2) + " நாட்கள்"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "வயது 16 மற்றும் 100 இடையே இருக்க வேண்டும்." }],
["years", { min: 0, max: 60, rangeMsg: "சேவை ஆண்டுகள் 0 மற்றும் 60 இடையே இருக்க வேண்டும்." }],
["weekly_pay", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "சட்டப்பூர்வ பணிநீக்க இழப்பீட்டிற்கு குறைந்தது 2 முழு ஆண்டுகள் சேவை தேவை." };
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
sentenceText: fmtNum(r.weeks, 2) + " ஊதிய வாரங்கள் " + fmtMoney("GBP", r.capped) + " வாரம் சட்டப்பூர்வ பணிநீக்க இழப்பீட்டை அளிக்கிறது " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "ஊதிய வாரங்கள்: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "பெரும்பாலோர் பெறக்கூடியது: 30 வாரங்கள்";
ctx.bar.setAttribute("aria-label", "30-வார அதிகபட்சத்தில் ஊதிய வாரங்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["22-க்கு கீழ் ஆண்டுகள் (ஒவ்வொன்றும் 0.5 வாரம்)", "" + r.under22],
["22 முதல் 40 வயது ஆண்டுகள் (ஒவ்வொன்றும் 1 வாரம்)", "" + r.mid],
["41 அல்லது அதற்கு மேற்பட்ட வயது ஆண்டுகள் (ஒவ்வொன்றும் 1.5 வாரங்கள்)", "" + r.over41],
["ஊதியத்தின் மொத்த வாரங்கள்", fmtNum(r.weeks, 2)],
["பயன்படுத்தப்பட்ட வாராந்திர ஊதியம் (£751.00-இல் வரம்பிடப்பட்டது)", fmtMoney("GBP", r.capped)],
["சட்டப்பூர்வ பணிநீக்க இழப்பீடு (உங்கள் முடிவு)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["ஆஸ்திரேலியா", "A$", au], ["கனடா", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "இல் " + fmtNum(r.salary, 2) + " ஒவ்வொரு நாணயத்திலும், UK £-ஐ விட்டுச் செல்கிறது" + fmtNum(r.uk, 2) + ", USA $-ஐ விட்டுச் செல்கிறது" + fmtNum(r.us, 2) + ", ஆஸ்திரேலியா A$-ஐ விட்டுச் செல்கிறது" + fmtNum(r.au, 2) + " மற்றும் கனடா C$-ஐ விட்டுச் செல்கிறது" + fmtNum(r.ca, 2) + ". இது மதிப்பீடு மட்டுமே, தொழில்முறை ஆலோசனை அல்ல."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "சிறந்த கைக்கு வரும்: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "மொத்த சம்பளம்: " + fmtNum(r.salary, 2) + " ஒவ்வொரு நாணயத்திலும்";
ctx.bar.setAttribute("aria-label", "மொத்த சம்பளத்தில் சிறந்த கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["UK கைக்கு வரும் சம்பளம்", "£" + fmtNum(r.uk, 2)],
["USA கைக்கு வரும் சம்பளம்", "$" + fmtNum(r.us, 2)],
["ஆஸ்திரேலியா கைக்கு வரும் சம்பளம்", "A$" + fmtNum(r.au, 2)],
["கனடா கைக்கு வரும் சம்பளம்", "C$" + fmtNum(r.ca, 2)],
["அதிகபட்ச கைக்கு வரும் (உங்கள் முடிவு)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["sacrifice", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "தியாகம் செய்யப்பட்ட தொகை சம்பளத்தை விட அதிகமாக இருக்க முடியாது." };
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
sentenceText: "தியாகம் செய்தல் " + fmtMoney("AUD", r.sacrifice) + " மிச்சமாக்குகிறது " + fmtMoney("AUD", r.saved) + " வரியில்; கைக்கு வரும் சம்பளம் குறைகிறது " + fmtMoney("AUD", r.takeAfter) + " மற்றும் " + fmtMoney("AUD", r.superIn) + " சூப்பருக்குள் செல்கிறது."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "மிச்சமாகும் வரி: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "தியாகம் செய்யப்பட்டது: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "தியாகம் செய்யப்பட்ட தொகையில் மிச்சமான வரியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["முழு சம்பளத்தின் மீதான வரி", fmtMoney("AUD", r.taxBefore)],
["தியாகத்திற்குப் பிறகு வரி", fmtMoney("AUD", r.taxAfter)],
["மிச்சமாகும் வரி (உங்கள் முடிவு)", fmtMoney("AUD", r.saved)],
["முன் கைக்கு வரும் சம்பளம்", fmtMoney("AUD", r.takeBefore)],
["பிறகு கைக்கு வரும் சம்பளம்", fmtMoney("AUD", r.takeAfter)],
["சூப்பருக்குள் தொகை (15% நிதி வரிக்குப் பிறகு)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["sacrifice", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "தியாகம் செய்யப்பட்ட தொகை சம்பளத்தை விட அதிகமாக இருக்க முடியாது." };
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
sentenceText: "தியாகம் செய்தல் " + fmtMoney("GBP", r.sacrifice) + " மிச்சமாக்குகிறது " + fmtMoney("GBP", r.saved) + " வரி மற்றும் தேசிய காப்பீட்டில்; கைக்கு வரும் சம்பளம் குறைகிறது " + fmtMoney("GBP", r.takeAfter) + " மற்றும் " + fmtMoney("GBP", r.sacrifice) + " உங்கள் ஓய்வூதியத்திற்குள் செல்கிறது."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "மிச்சமான வரி மற்றும் தேசிய காப்பீடு: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "தியாகம் செய்யப்பட்டது: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "தியாகம் செய்யப்பட்ட தொகையில் சேமிப்பைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["முன் வருமான வரி", fmtMoney("GBP", r.taxBefore)],
["முன் தேசிய காப்பீடு", fmtMoney("GBP", r.niBefore)],
["பிறகு வருமான வரி", fmtMoney("GBP", r.taxAfter)],
["பிறகு தேசிய காப்பீடு", fmtMoney("GBP", r.niAfter)],
["மொத்தம் மிச்சமானது (உங்கள் முடிவு)", fmtMoney("GBP", r.saved)],
["பிறகு கைக்கு வரும் சம்பளம்", fmtMoney("GBP", r.takeAfter)],
["ஓய்வூதியத்திற்குள் தொகை", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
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
sentenceText: "ஒரு " + fmtMoney("USD", r.price) + " வாங்குதல் " + r.name + " அடிப்படை விற்பனை வரி " + fmtMoney("USD", r.tax) + ", எனவே மொத்தம் " + fmtMoney("USD", r.price + r.tax) + ". மாவட்ட மற்றும் நகர வரி மேலும் சேர்க்கலாம்."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "அடிப்படை விற்பனை வரி: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "வரிக்கு முன் விலை: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "செலுத்த வேண்டிய மொத்தத்தில் அடிப்படை விற்பனை வரியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["வரிக்கு முன் விலை", fmtMoney("USD", r.price)],
["அடிப்படை விகிதம் " + r.name, fmtNum(r.rate, 3) + "%"],
["அடிப்படை விற்பனை வரி (உங்கள் முடிவு)", fmtMoney("USD", r.tax)],
["செலுத்த வேண்டிய மொத்தம்", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "விகிதங்கள் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "விகிதங்கள் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }],
["months", { min: 1, max: 600, rangeMsg: "மாதங்கள் 1 மற்றும் 600 இடையே இருக்க வேண்டும்." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "இரு தேர்வுகளும் சமம்: $" + fmtNum(r.loanSaved, 2) + " எப்படியும் பெறப்பட்டது.";
if (r.loanSaved > r.savInt) return "கடனைச் செலுத்துவது வெல்கிறது $" + fmtNum(r.loanSaved - r.savInt, 2);
return "சேமிப்பு வெல்கிறது $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "மேல் " + r.months + " மாதங்கள், கடனைச் செலுத்துவது மிச்சமாக்குகிறது " + fmtMoney("USD", r.loanSaved) + " வட்டியில் மற்றும் சேமிப்பு சம்பாதிக்கிறது " + fmtMoney("USD", r.savInt) + " வட்டியில்."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "மிச்சமான கடன் வட்டி: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "சம்பாதித்த சேமிப்பு வட்டி: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "இரு லாபங்களில் வெல்லும் தேர்வைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மாத தொகை", fmtMoney("USD", r.amount)],
["ஒப்பிடப்பட்ட மாதங்கள்", "" + r.months],
["மிச்சமான கடன் வட்டி", fmtMoney("USD", r.loanSaved)],
["சம்பாதித்த சேமிப்பு வட்டி", fmtMoney("USD", r.savInt)],
["வெற்றியாளர் (உங்கள் முடிவு)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "மணி நேரங்கள் எதிர்மறையாக இருக்க முடியாது." }],
["day_rate", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["night_hours", { min: 0, rangeMsg: "மணி நேரங்கள் எதிர்மறையாக இருக்க முடியாது." }],
["night_rate", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["weekend_hours", { min: 0, rangeMsg: "மணி நேரங்கள் எதிர்மறையாக இருக்க முடியாது." }],
["weekend_rate", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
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
sentenceText: "பகல் ஊதியம் " + fmtMoney("USD", r.day) + " + இரவு ஊதியம் " + fmtMoney("USD", r.night) + " + வார இறுதி ஊதியம் " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " ஷிப்டுக்கு."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "பகல் ஊதியம்: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "இரவு + வார இறுதி ஊதியம்: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "மொத்த ஷிப்ட் ஊதியத்தில் பகல் ஊதியத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["பகல் ஊதியம் (" + fmtNum(r.v.day_hours, 2) + " மணி நேரங்கள்)", fmtMoney("USD", r.day)],
["இரவு ஊதியம் (" + fmtNum(r.v.night_hours, 2) + " மணி நேரங்கள்)", fmtMoney("USD", r.night)],
["வார இறுதி ஊதியம் (" + fmtNum(r.v.weekend_hours, 2) + " மணி நேரங்கள்)", fmtMoney("USD", r.weekend)],
["மொத்த ஊதியம் (உங்கள் முடிவு)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "அந்த எழும் நேரம் செல்லுபடியாகாது. மணி நேரங்கள் மற்றும் நிமிடங்களைப் பயன்படுத்துங்கள்." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "தூங்க ஆகும் நிமிடங்கள் 0 மற்றும் 120 இடையே இருக்க வேண்டும்." }]]);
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
sentenceText: "எழ " + r.wake + " 90 நிமிடங்கள் கொண்ட 5 தூக்க சுழற்சிகளுக்குப் பிறகு, தூங்கச் செல்லுங்கள் " + r.bed[5] + ". 6 சுழற்சிகளுக்கு தூங்கச் செல்லுங்கள் " + r.bed[6] + ", மற்றும் 4 சுழற்சிகளுக்கு " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "சிறந்த படுக்கை நேரம் (5 சுழற்சிகள், 7.5 மணி நேரம்): " + r.bed[5];
ctx.legendB.textContent = "6 சுழற்சிகள் (9 மணி நேரம்): " + r.bed[6] + "  |  4 சுழற்சிகள் (6 மணி நேரம்): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9 மணி நேரத்தில் 7.5 மணி நேர தூக்கத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["எழும் நேரம்", r.wake],
["தூங்க ஆகும் நிமிடங்கள்", "" + Math.round(r.fall)],
["6 சுழற்சிகளுக்கு (9 மணி நேரம்) படுக்கை நேரம்", r.bed[6]],
["5 சுழற்சிகளுக்கு (7.5 மணி நேரம், உங்கள் முடிவு) படுக்கை நேரம்", r.bed[5]],
["4 சுழற்சிகளுக்கு (6 மணி நேரம்) படுக்கை நேரம்", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "அடிகள் ஒரு நாளைக்கு 0 மற்றும் 100,000 இடையே இருக்க வேண்டும்." }],
["weight", { min: 20, max: 300, rangeMsg: "எடை 20 மற்றும் 300 கிலோ இடையே இருக்க வேண்டும்." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " கலோரிகள்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " அடிகள் " + fmtNum(r.weight, 2) + " கிலோ சுமார் எரிக்கிறது " + r.kcal + " கலோரிகள். இது பொதுவான வழிகாட்டி மட்டுமே, மருத்துவ ஆலோசனை அல்ல."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "எரிந்த கலோரிகள்: " + r.kcal;
ctx.legendB.textContent = "அடிகள்: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000 அடிகளில் அடிகளைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["உடல் எடை", fmtNum(r.weight, 2) + " கிலோ"],
["5,000 அடிகளுக்கு கலோரிகள்", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 அடிகளுக்கு கலோரிகள்", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 அடிகளுக்கு கலோரிகள்", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["எரிந்த கலோரிகள் (உங்கள் முடிவு)", r.kcal + " கலோரிகள்"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "அது செல்லுபடியாகும் IPv4 முகவரி அல்ல. புள்ளிகளால் பிரிக்கப்பட்ட 0 முதல் 255 வரையிலான நான்கு எண்களைப் பயன்படுத்துங்கள்." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "அது செல்லுபடியாகும் IPv4 முகவரி அல்ல. புள்ளிகளால் பிரிக்கப்பட்ட 0 முதல் 255 வரையிலான நான்கு எண்களைப் பயன்படுத்துங்கள்." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "அது செல்லுபடியாகும் IPv4 முகவரி அல்ல. புள்ளிகளால் பிரிக்கப்பட்ட 0 முதல் 255 வரையிலான நான்கு எண்களைப் பயன்படுத்துங்கள்." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "முன்னொட்டு நீளம் 0 முதல் 32 வரை இருக்க வேண்டும்." }]]);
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
sentenceText: "வலையமைப்பு " + ipText(r.network) + ", ஒளிபரப்பு " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " பயன்படுத்தக்கூடிய ஹோஸ்டுகள்."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "வலையமைப்பு: " + ipText(r.network);
ctx.legendB.textContent = "ஒளிபரப்பு: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32 பிட்களில் முன்னொட்டு நீளத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["முகவரி கொடுக்கப்பட்டது", r.ip],
["சப்நெட் மாஸ்க்", ipText(r.mask)],
["வலையமைப்பு முகவரி (உங்கள் முடிவு)", ipText(r.network) + "/" + r.prefix],
["ஒளிபரப்பு முகவரி", ipText(r.broadcast)],
["முதல் பயன்படுத்தக்கூடிய ஹோஸ்ட்", ipText(r.first)],
["கடைசி பயன்படுத்தக்கூடிய ஹோஸ்ட்", ipText(r.last)],
["பயன்படுத்தக்கூடிய ஹோஸ்டுகள்", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "தொகைகள் எதிர்மறையாக இருக்க முடியாது." }],
["tile_length", { min: 0, rangeMsg: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." }],
["tile_width", { min: 0, rangeMsg: "நீளங்கள் பூஜ்ஜியத்தை விட அதிகமாக இருக்க வேண்டும்." }],
["waste", { min: 0, max: 100, rangeMsg: "கழிவு 0% மற்றும் 100% இடையே இருக்க வேண்டும்." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " ஓடுகள்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "க்கு " + fmtNum(r.area, 2) + " மீ² உங்களுக்கு தேவை " + r.tiles + " ஓடுகள், அது " + r.boxes + " 10 பெட்டிகள்."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "தேவையான ஓடுகள்: " + r.tiles;
ctx.legendB.textContent = "10 பெட்டிகள்: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500 ஓடுகளில் தேவையான ஓடுகளைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["தரை பரப்பளவு", fmtNum(r.area, 2) + " மீ²"],
["ஒரு ஓட்டின் பரப்பளவு", fmtNum(r.tileArea, 4) + " மீ²"],
["கழிவு இல்லாத ஓடுகள்", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["தேவையான ஓடுகள் (உங்கள் முடிவு)", "" + r.tiles],
["10 பெட்டிகள் தேவை", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "எடை 20 மற்றும் 300 கிலோ இடையே இருக்க வேண்டும்." }],
["activity", { min: 0, max: 5, rangeMsg: "செயல்பாடு ஒரு நாளைக்கு 0 மற்றும் 5 மணி நேரங்களுக்கு இடையே இருக்க வேண்டும்." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " லிட்டர்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "இல் " + fmtNum(r.weight, 2) + " கிலோ உடன் " + fmtNum(r.activity, 2) + " சுறுசுறுப்பான மணி நேரங்கள், இலக்கு " + fmtNum(r.litres, 1) + " ஒரு நாளைக்கு லிட்டர் தண்ணீர். இது பொதுவான வழிகாட்டி மட்டுமே, மருத்துவ ஆலோசனை அல்ல."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "தினசரி உட்கொள்ளல்: " + fmtNum(r.litres, 1) + " லிட்டர்";
ctx.legendB.textContent = "வழிகாட்டி: ஒரு நாளைக்கு அதிகபட்சம் சுமார் 4 லிட்டர்";
ctx.bar.setAttribute("aria-label", "4 லிட்டரில் தினசரி உட்கொள்ளலைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["அடிப்படை தொகை (கிலோவுக்கு 35 மிலி)", fmtNum(r.base, 2) + " லிட்டர்"],
["செயல்பாட்டிற்கு கூடுதல் (மணி நேரத்திற்கு 400 மிலி)", fmtNum(r.extra, 2) + " லிட்டர்"],
["தினசரி நீர் உட்கொள்ளல் (உங்கள் முடிவு)", fmtNum(r.litres, 1) + " லிட்டர்"],
["மில்லிலிட்டர்களில்", fmtNum(r.litres * 1000, 0) + " மிலி"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "விடுமுறைகள் எதிர்மறையாக இருக்க முடியாது." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "தொடக்க தேதி முடிவு தேதிக்குப் பிறகு உள்ளது." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "விடுமுறைகள் வரம்பில் உள்ள வணிக நாட்களை விட அதிகமாக இருக்க முடியாது." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " வேலை நாள்" : " வேலை நாட்கள்"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "இலிருந்து " + fmtDate(r.start) + " க்கு " + fmtDate(r.end) + " உள்ளன " + r.business + " " + pluralWord(r.business, "வணிக நாள்", "வணிக நாட்கள்") + ", மற்றும் உடன் " + r.holidays + " " + pluralWord(r.holidays, "பொது விடுமுறை", "பொது விடுமுறைகள்") + " எடுக்கப்பட்ட பிறகு உள்ளன " + r.working + " " + pluralWord(r.working, "வேலை நாள்", "வேலை நாட்கள்") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "வேலை நாட்கள்: " + r.working;
ctx.legendB.textContent = "விடுமுறைகளுக்கு முன் வணிக நாட்கள்: " + r.business;
ctx.bar.setAttribute("aria-label", "வணிக நாட்களில் வேலை நாட்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["தொடக்க தேதி", fmtDate(r.start)],
["முடிவு தேதி", fmtDate(r.end)],
["மொத்த நாட்கள் (இரு முனைகளும் எண்ணப்பட்டன)", "" + r.total],
["வார இறுதி நாட்கள்", "" + r.weekend],
["வணிக நாட்கள்", "" + r.business],
["பொது விடுமுறைகள்", "" + r.holidays],
["வேலை நாட்கள் (உங்கள் முடிவு)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "நாயின் வயது (ஆண்டுகள்)", min: 0, allowZero: false, max: 30 }
        ], "உங்கள் நாயின் வயதை ஆண்டுகளில் தட்டச்சு செய்யவும், மனித-ஆண்டுகள் சமானம் இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை.");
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
          ? "மடக்கைச் சூத்திரத்தின்படி ஒரு " + fmtSci(r.age) + "-வயது நாய் சுமார் " + fmtNum(r.log, 0) + " மனித ஆண்டுகளில். அளவு அட்டவணை தருகிறது " + fmtNum(r.table, 0) + " க்கு " + r.size + " நாய். பழைய “7 ஆல் பெருக்கு” விதி சொல்லும் " + fmtNum(r.myth, 0) + " — அது ஒரு கட்டுக்கதை, ஏனெனில் நாய்கள் முதல் இரண்டு ஆண்டுகளை வேகமாகக் கடந்து பின்னர் மிக மெதுவாக வயதாகின்றன."
          : "நாய்க்குட்டி " + fmtSci(r.age) + " ஆண்டுகள் சுமார் " + fmtNum(r.table, 0) + " மனித ஆண்டுகளில் அளவு அட்டவணையில் (நாயின் வாழ்க்கையின் முதல் ஆண்டு சுமார் 15 மனித ஆண்டுகள்). மடக்கைச் சூத்திரம் 1 வயது முதல் மட்டுமே பொருந்தும். பழைய “7 ஆல் பெருக்கு” விதி சொல்லும் " + fmtNum(r.myth, 0) + " — அது ஒரு கட்டுக்கதை, ஏனெனில் நாய்கள் ஆரம்பத்தில் அதை விட மிக வேகமாக முதிர்ச்சியடைகின்றன.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " மனித ஆண்டுகள்",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "மனித ஆண்டுகள்: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "நாய் ஆண்டுகள்: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது " + fmtNum(r.value, 0) + " 100 அளவில் மனித ஆண்டுகள்");
        var rows = [
          ["நாயின் வயது", fmtSci(r.age) + pluralWord(r.age, " ஆண்டு", " ஆண்டுகள்")],
          ["மனித ஆண்டுகள், மடக்கைச் சூத்திரம் (உங்கள் முடிவு)", r.log !== null ? fmtNum(r.log, 0) : "1 வயது முதல் பொருந்தும்"],
          ["மனித ஆண்டுகள், அளவு அட்டவணை — சிறிய நாய்", fmtNum(r.small, 0)],
          ["மனித ஆண்டுகள், அளவு அட்டவணை — நடுத்தர நாய்", fmtNum(r.medium, 0)],
          ["மனித ஆண்டுகள், அளவு அட்டவணை — பெரிய நாய்", fmtNum(r.large, 0)],
          ["பழைய 7-ஆண்டு விதி (கட்டுக்கதை)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "மேலே தேதியைத் தேர்ந்தெடுக்கவும், அந்த இரவுக்கான சந்திர கட்டம் இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "அந்தத் தேதியைப் படிக்க முடியவில்லை. தேதியை மீண்டும் தேர்ந்தெடுக்கவும்." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["அமாவாசை", "வளரும் பிறை", "முதல் கால்பகுதி", "வளரும் கூன்நிலவு", "பௌர்ணமி", "தேயும் கூன்நிலவு", "கடைசி கால்பகுதி", "தேயும் பிறை"];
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
          sentenceText: "" + fmtDateLong(r.date) + " சந்திரன் ஒரு " + r.name + ", " + fmtNum(r.age, 1) + " நாட்கள் அதன் 29.53-நாள் சுழற்சியில் மற்றும் " + fmtNum(r.illum, 0) + "% ஒளிபெற்றது. அடுத்த அமாவாசை " + fmtDateLong(r.nextNew) + " மற்றும் அடுத்த பௌர்ணமி " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "சூரியனால் ஒளிபெற்றது: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "சந்திர வயது: " + fmtNum(r.age, 1) + " நாட்கள்";
        ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது " + fmtNum(r.illum, 0) + " சதவீதம் சந்திரன் ஒளிபெற்றது");
        renderTable(ctx.breakBody, [
          ["சந்திர கட்டம் (உங்கள் முடிவு)", r.name],
          ["ஒளிர்வு", fmtNum(r.illum, 1) + "%"],
          ["சந்திர வயது", fmtNum(r.age, 1) + " நாட்கள்"],
          ["அடுத்த அமாவாசை", fmtDateLong(r.nextNew)],
          ["அடுத்த பௌர்ணமி", fmtDateLong(r.nextFull)],
          ["சரிபார்க்கப்பட்ட தேதி", fmtDateLong(r.date)]
        ]);
      }
    };

})();
