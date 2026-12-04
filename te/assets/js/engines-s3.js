ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "ప్రారంభ తేదీ ముగింపు తేదీ తర్వాత ఉంది." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " వ్యాపార రోజు" : " వ్యాపార రోజులు"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "నుంచి " + fmtDate(r.start) + " కు " + fmtDate(r.end) + " ఉన్నాయి " + r.total + " మొత్తం రోజులు, " + r.weekend + " వాటిలో వారాంతపు రోజులు, మిగిలింది " + r.business + " వ్యాపార రోజులు."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "వ్యాపార రోజులు: " + r.business;
ctx.legendB.textContent = "వారాంతపు రోజులు: " + r.weekend;
ctx.bar.setAttribute("aria-label", "మొత్తం రోజులలో వ్యాపార రోజులను చూపే బార్");
renderTable(ctx.breakBody, [
["ప్రారంభ తేదీ", fmtDate(r.start)],
["ముగింపు తేదీ", fmtDate(r.end)],
["మొత్తం రోజులు (రెండు చివరలు లెక్కించబడ్డాయి)", "" + r.total],
["వారాంతపు రోజులు", "" + r.weekend],
["వ్యాపార రోజులు (మీ ఫలితం)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." }],
["width", { min: 0, rangeMsg: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." }],
["depth", { min: 0, rangeMsg: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." }],
["waste", { min: 0, max: 100, rangeMsg: "వృథా 0% నుంచి 100% మధ్య ఉండాలి." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." };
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
sentenceText: "slabకు అవసరం " + fmtNum(r.withWaste, 2) + " m³ కాంక్రీట్, వృథా చేర్చి, అది " + r.bags + " 25 kg బ్యాగ్‌లు, బరువు " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "ఆర్డర్ చేయాల్సిన volume: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "వృథా లేకుండా volume: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "5 cubic metresలో ఆర్డర్ చేయాల్సిన volumeను చూపే బార్");
renderTable(ctx.breakBody, [
["వృథా లేకుండా volume", fmtNum(r.vol, 2) + " m³"],
["వృథాతో volume (మీ ఫలితం)", fmtNum(r.withWaste, 2) + " m³"],
["అవసరమైన 25 kg బ్యాగ్‌లు", "" + r.bags],
["కాంక్రీట్ బరువు", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "ఆ తేదీ చెల్లదు. date pickerను ఉపయోగించండి." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "లక్ష్య తేదీ గతంలో ఉంది." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " రోజులు, " + r.hours + " గంటలు, " + r.minutes + " నిమిషాలు, " + r.seconds + " సెకన్లు";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "వరకు " + fmtDate(r.target) + " ఉన్నాయి " + r.days + " రోజులు, " + r.hours + " గంటలు, " + r.minutes + " నిమిషాలు, " + r.seconds + " సెకన్లు మిగిలాయి. లెక్కను నవీకరించడానికి పేజీని రిఫ్రెష్ చేయండి."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "మిగిలిన రోజులు: " + r.days;
ctx.legendB.textContent = "లక్ష్య తేదీ: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "ఒక సంవత్సరంలో మిగిలిన రోజులను చూపే బార్");
renderTable(ctx.breakBody, [
["లక్ష్య తేదీ", fmtDate(r.target)],
["మిగిలిన రోజులు", "" + r.days],
["మిగిలిన వారాలు", fmtNum(r.days / 7, 2)],
["మొత్తం మిగిలిన గంటలు", fmtNum(r.days * 24 + r.hours, 0)],
["మిగిలిన సమయం (మీ ఫలితం)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "రేట్లు 0% నుంచి 100% మధ్య ఉండాలి." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "రేట్లు 0% నుంచి 100% మధ్య ఉండాలి." }],
["term", { min: 1, max: 50, rangeMsg: "కాలం 1 నుంచి 50 సంవత్సరాల మధ్య ఉండాలి." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "రెండు లోన్‌లకు ఒకే ఖర్చు: $" + fmtNum(r.fixedTotal, 2) + " మొత్తం.";
if (r.fixedTotal < r.varTotal) return "స్థిరమైనది $" + fmtNum(r.varTotal - r.fixedTotal, 2) + " చౌకైనది";
return "Variable $" + fmtNum(r.fixedTotal - r.varTotal, 2) + " చౌక";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Fixed ఖర్చులు " + fmtMoney("USD", r.fixedTotal) + " మొత్తం, variable ఖర్చులు " + fmtMoney("USD", r.varTotal) + " మొత్తం " + r.months + " నెలలు, variable రేటు ఎప్పుడూ కదలకపోతే."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fixed మొత్తం: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variable మొత్తం: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "ఖరీదైన మొత్తంలో చౌకైన మొత్తాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["Fixed నెలవారీ చెల్లింపు", fmtMoney("USD", r.fixedPay)],
["Variable నెలవారీ చెల్లింపు", fmtMoney("USD", r.varPay)],
["Fixed మొత్తం ఖర్చు", fmtMoney("USD", r.fixedTotal)],
["Variable మొత్తం ఖర్చు", fmtMoney("USD", r.varTotal)],
["తేడా (మీ ఫలితం)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["costs", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["hours", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " గంటకు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "కవర్ చేయడానికి " + fmtMoney("USD", r.total) + " పైన " + fmtNum(r.hours, 2) + " billable గంటలు, వసూలు చేయండి " + fmtMoney("USD", r.rate) + " గంటకు."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "లక్ష్య ఆదాయం: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "వ్యాపార ఖర్చులు: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "కవర్ చేయాల్సిన వార్షిక మొత్తంలో లక్ష్య ఆదాయాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["లక్ష్య వార్షిక ఆదాయం", fmtMoney("USD", r.salary)],
["వార్షిక వ్యాపార ఖర్చులు", fmtMoney("USD", r.costs)],
["కవర్ చేయాల్సిన వార్షిక మొత్తం", fmtMoney("USD", r.total)],
["Billable గంటలు", fmtNum(r.hours, 2)],
["గంట రేటు (మీ ఫలితం)", fmtMoney("USD", r.rate) + " గంటకు"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["rate", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "చెల్లింపు తేదీ గడువు తేదీకి ముందు, కాబట్టి ఆలస్య వడ్డీ చెల్లించాల్సిన అవసరం లేదు." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " invoice వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, చెల్లించబడింది " + r.days + " రోజులు ఆలస్యం, అప్పు " + fmtMoney("USD", r.interest) + " వడ్డీలో."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "ఆలస్యమైన రోజులు: " + r.days;
ctx.legendB.textContent = "వడ్డీ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "ఒక సంవత్సరంలో ఆలస్యమైన రోజులను చూపే బార్");
renderTable(ctx.breakBody, [
["ఇన్‌వాయిస్ మొత్తం", fmtMoney("USD", r.amount)],
["వార్షిక వడ్డీ రేటు", fmtNum(r.rate, 2) + "%"],
["ఆలస్యమైన రోజులు", "" + r.days],
["చెల్లించాల్సిన వడ్డీ (మీ ఫలితం)", fmtMoney("USD", r.interest)],
["చెల్లించాల్సిన మొత్తం (invoice + వడ్డీ)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["a_bonus", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["a_benefits", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["b_salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["b_bonus", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["b_benefits", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "రెండు ఆఫర్‌లు సమానం: $" + fmtNum(r.aTotal, 2) + " ప్రతిదానికి.";
if (r.aTotal > r.bTotal) return "ఆఫర్ A $" + fmtNum(r.aTotal - r.bTotal, 2) + " మంచిది";
return "ఆఫర్ B $" + fmtNum(r.bTotal - r.aTotal, 2) + " మంచిది";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ఆఫర్ A విలువ $" + fmtNum(r.aTotal, 2) + " సంవత్సరానికి, ఆఫర్ B విలువ $" + fmtNum(r.bTotal, 2) + " సంవత్సరానికి."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "ఆఫర్ A మొత్తం: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "ఆఫర్ B మొత్తం: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "రెండు మొత్తాలలో మంచి ఆఫర్‌ను చూపే బార్");
renderTable(ctx.breakBody, [
["ఆఫర్ A: జీతం", fmtMoney("USD", r.a.a_salary)],
["ఆఫర్ A: bonus + benefits", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["ఆఫర్ A మొత్తం (మీ ఫలితం)", fmtMoney("USD", r.aTotal)],
["ఆఫర్ B: జీతం", fmtMoney("USD", r.b.b_salary)],
["ఆఫర్ B: bonus + benefits", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["ఆఫర్ B మొత్తం", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["rate", { min: 0, max: 100, rangeMsg: "రేట్లు 0% నుంచి 100% మధ్య ఉండాలి." }],
["term", { min: 1, max: 50, rangeMsg: "కాలం 1 నుంచి 50 సంవత్సరాల మధ్య ఉండాలి." }],
["extra", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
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
sentenceText: "చెల్లిస్తూ " + fmtMoney("USD", r.extra) + " నెలకు అదనంగా ఆదా చేస్తుంది " + fmtMoney("USD", r.saved) + " వడ్డీలో, లోన్‌ను ముగిస్తుంది " + r.monthsSaved + " నెలలు ముందు."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "ఆదా చేసిన వడ్డీ: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "అదనపు చెల్లింపులు లేకుండా వడ్డీ: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "అదనపు చెల్లింపులు లేకుండా వడ్డీలో ఆదా చేసిన వడ్డీను చూపే బార్");
renderTable(ctx.breakBody, [
["సాధారణ నెలవారీ చెల్లింపు", fmtMoney("USD", r.basePay)],
["అదనపు చెల్లింపులు లేకుండా నెలలు", "" + r.baseMonths],
["అదనపు చెల్లింపులు లేకుండా వడ్డీ", fmtMoney("USD", r.baseInterest)],
["అదనపు చెల్లింపులతో నెలలు", "" + r.newMonths],
["అదనపు చెల్లింపులతో వడ్డీ", fmtMoney("USD", r.newInterest)],
["ఆదా చేసిన వడ్డీ (మీ ఫలితం)", fmtMoney("USD", r.saved)],
["ఆదా చేసిన నెలలు", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["hours", { min: 0, max: 168, rangeMsg: "వారంలో గంటలు 0 నుంచి 168 మధ్య ఉండాలి." }]]);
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
sent = "Australiaలో, " + fmtNum(r.otHours, 2) + " ఓవర్‌టైమ్ గంటలు చెల్లిస్తాయి " + fmtMoney("USD", r.pay) + ": మొదటి " + fmtNum(first2, 2) + " గంటలు వద్ద " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") మరియు మరొక " + fmtNum(rest, 2) + " గంటలు వద్ద " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Australiaలో, " + fmtNum(r.otHours, 2) + " ఓవర్‌టైమ్ గంటలు వద్ద " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") చెల్లిస్తారు " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "USAలో, " + fmtNum(r.otHours, 2) + " ఓవర్‌టైమ్ గంటలు వద్ద " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") చెల్లిస్తారు " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "ఓవర్‌టైమ్ గంటలు: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "సాధారణ గంటలు: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "పని చేసిన గంటలలో ఓవర్‌టైమ్ గంటలను చూపే బార్");
renderTable(ctx.breakBody, [
["గంట రేటు", fmtMoney("USD", r.rate)],
["ఓవర్‌టైమ్ రేటు", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["పని చేసిన మొత్తం గంటలు", fmtNum(r.hours, 2)],
["సాధారణ గంటలు", fmtNum(r.ordinary, 2)],
["ఓవర్‌టైమ్ గంటలు", fmtNum(r.otHours, 2)],
["ఓవర్‌టైమ్ జీతం (మీ ఫలితం)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["coats", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["coverage", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["waste", { min: 0, max: 100, rangeMsg: "వృథా 0% నుంచి 100% మధ్య ఉండాలి." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " లీటర్లు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "కోసం " + fmtNum(r.area, 2) + " m² తో " + fmtNum(r.coats, 2) + " మీకు అవసరమైన పూతలు " + fmtNum(r.litres, 2) + " లీటర్ల పెయింట్, అది " + r.tins + " 5 లీటర్ల డబ్బాలు."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "అవసరమైన పెయింట్: " + fmtNum(r.litres, 2) + " లీటర్లు";
ctx.legendB.textContent = "5 లీటర్ల డబ్బాలు: " + r.tins;
ctx.bar.setAttribute("aria-label", "20 లీటర్లలో అవసరమైన లీటర్లను చూపే బార్");
renderTable(ctx.breakBody, [
["గోడ వైశాల్యం", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["ఒక పూతకు పెయింట్", fmtNum(r.perCoat, 2) + " లీటర్లు"],
["అవసరమైన పెయింట్ (మీ ఫలితం)", fmtNum(r.litres, 2) + " లీటర్లు"],
["అవసరమైన 5-లీటర్ డబ్బాలు", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["weeks", { min: 0, max: 52, rangeMsg: "సెలవు వారాలు 0 నుంచి 52 మధ్య ఉండాలి." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "చెల్లింపు రేటు 100% కంటే ఎక్కువ ఉండకూడదు." }]]);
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
sentenceText: "వారపు జీతం " + fmtMoney("USD", r.weekly) + " కోసం " + fmtNum(r.weeks, 2) + " వారాలు వద్ద " + fmtNum(r.payRate, 2) + "% ఇస్తుంది " + fmtMoney("USD", r.total) + " సెలవుకు."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "సెలవు జీతం: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "వార్షిక జీతం: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "వార్షిక జీతంలో సెలవు జీతాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["వార్షిక జీతం", fmtMoney("USD", r.salary)],
["వారపు జీతం", fmtMoney("USD", r.weekly)],
["సెలవు వారాలు", fmtNum(r.weeks, 2)],
["చెల్లింపు రేటు", fmtNum(r.payRate, 2) + "%"],
["మొత్తం సెలవు జీతం (మీ ఫలితం)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "ఆ పాస్‌వర్డ్ 128 అక్షరాల కంటే ఎక్కువ, దాన్ని ఇక్కడ తనిఖీ చేయలేము." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "చాలా బలహీనమైనది" : (entropy < 36 ? "Weak" : (entropy < 60 ? "Fair" : (entropy < 80 ? "Strong" : "చాలా బలమైనది")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bits)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ఈ పాస్‌వర్డ్ " + r.band + " తో " + r.bits + " bits entropy. అది మీ బ్రౌజర్‌లో మాత్రమే తనిఖీ చేయబడింది, ఎక్కడికీ పంపబడలేదు."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "బలం: " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "పొడవు: " + r.length + " అక్షరాలు";
ctx.bar.setAttribute("aria-label", "128 bitsలో entropyను చూపే బార్");
renderTable(ctx.breakBody, [
["పాస్‌వర్డ్ పొడవు", "" + r.length + " అక్షరాలు"],
["చిన్న అక్షరాలు (a-z)", r.hasLower ? "అవును (+26)" : "No"],
["పెద్ద అక్షరాలు (A-Z)", r.hasUpper ? "అవును (+26)" : "No"],
["అంకెలు (0-9)", r.hasDigit ? "అవును (+10)" : "No"],
["Symbols", r.hasSymbol ? "అవును (+33)" : "No"],
["Character set పరిమాణం", "" + r.pool],
["Entropy (మీ ఫలితం)", r.bits + " bits"],
["crack చేయడానికి అంచనా సమయం", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "చివరి period మొదటి రోజు భవిష్యత్తులో ఉండకూడదు." };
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
sentenceText: "అంచనా గడువు తేదీ " + fmtDate(r.due) + ", చివరి period మొదటి రోజు తర్వాత 280 రోజులు. ఇది అంచనా మాత్రమే, వైద్య సలహా కాదు."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "గడువు తేదీ: " + fmtDate(r.due);
ctx.legendB.textContent = "చివరి period మొదటి రోజు: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40 వారాలలో గడిచిన వారాలను చూపే బార్");
renderTable(ctx.breakBody, [
["చివరి period మొదటి రోజు", fmtDate(r.lmp)],
["12-వారాల స్కాన్ (సుమారు)", fmtDate(r.scan12)],
["20-వారాల స్కాన్ (సుమారు)", fmtDate(r.scan20)],
["మొదటి trimester ముగుస్తుంది (13 వారాలు, 6 రోజులు)", fmtDate(r.t1end)],
["రెండవ trimester ముగుస్తుంది (27 వారాలు, 6 రోజులు)", fmtDate(r.t2end)],
["పూర్తి కాలం (37 వారాలు)", fmtDate(r.fullTerm)],
["అంచనా గడువు తేదీ (మీ ఫలితం)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["worked", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["year_days", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "పని చేసిన రోజులు సంవత్సరంలో పని దినాల కంటే ఎక్కువ ఉండకూడదు." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " రోజులు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "తో " + fmtNum(r.worked, 2) + " యొక్క " + fmtNum(r.yearDays, 2) + " పని దినాలు పూర్తయ్యాయి, మీరు సంపాదించారు " + fmtNum(r.earned, 2) + " రోజులు మీ " + fmtNum(r.allowance, 2) + "-రోజు allowance."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "సంపాదించిన రోజులు: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "ఇంకా సంపాదించాల్సిన రోజులు: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "వార్షిక allowanceలో సంపాదించిన రోజులను చూపే బార్");
renderTable(ctx.breakBody, [
["వార్షిక allowance", fmtNum(r.allowance, 2) + " రోజులు"],
["పూర్తయిన పని దినాలు", fmtNum(r.worked, 2)],
["సంవత్సరంలో పని దినాలు", fmtNum(r.yearDays, 2)],
["సంపాదించిన రోజులు (మీ ఫలితం)", fmtNum(r.earned, 2) + " రోజులు"],
["ఇంకా సంపాదించాల్సిన రోజులు", fmtNum(r.allowance - r.earned, 2) + " రోజులు"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "వయస్సు 16 నుంచి 100 మధ్య ఉండాలి." }],
["years", { min: 0, max: 60, rangeMsg: "సేవ సంవత్సరాలు 0 నుంచి 60 మధ్య ఉండాలి." }],
["weekly_pay", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "చట్టబద్ధమైన redundancy జీతానికి కనీసం 2 పూర్తి సంవత్సరాల సేవ అవసరం." };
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
sentenceText: fmtNum(r.weeks, 2) + " వారాల జీతం వద్ద " + fmtMoney("GBP", r.capped) + " వారానికి చట్టబద్ధమైన redundancy జీతం ఇస్తుంది " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "జీతం వారాలు: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "ఎవరైనా పొందగలిగే గరిష్ఠం: 30 వారాలు";
ctx.bar.setAttribute("aria-label", "30-వారాల గరిష్ఠంలో జీతం వారాలను చూపే బార్");
renderTable(ctx.breakBody, [
["22 కంటే తక్కువ సంవత్సరాలు (ఒక్కోదానికి 0.5 వారం)", "" + r.under22],
["22 నుంచి 40 సంవత్సరాల వయస్సు (ఒక్కోదానికి 1 వారం)", "" + r.mid],
["41 లేదా అంతకంటే ఎక్కువ వయస్సు (ఒక్కోదానికి 1.5 వారాలు)", "" + r.over41],
["జీతం మొత్తం వారాలు", fmtNum(r.weeks, 2)],
["ఉపయోగించిన వారపు జీతం (£751.00 వద్ద capped)", fmtMoney("GBP", r.capped)],
["చట్టబద్ధమైన redundancy జీతం (మీ ఫలితం)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australia", "A$", au], ["కెనడా", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "పై " + fmtNum(r.salary, 2) + " ప్రతి కరెన్సీలో, UK £ వదిలేస్తుంది" + fmtNum(r.uk, 2) + ", USA $ వదిలేస్తుంది" + fmtNum(r.us, 2) + ", Australia A$ వదిలేస్తుంది" + fmtNum(r.au, 2) + " మరియు Canada C$ వదిలేస్తుంది" + fmtNum(r.ca, 2) + ". ఇది అంచనా మాత్రమే, వృత్తిపరమైన సలహా కాదు."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "ఉత్తమ take-home: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "స్థూల జీతం: " + fmtNum(r.salary, 2) + " ప్రతి కరెన్సీలో";
ctx.bar.setAttribute("aria-label", "స్థూల జీతంలో ఉత్తమ take-home payను చూపే బార్");
renderTable(ctx.breakBody, [
["UK take-home pay", "£" + fmtNum(r.uk, 2)],
["USA take-home pay", "$" + fmtNum(r.us, 2)],
["Australia take-home pay", "A$" + fmtNum(r.au, 2)],
["Canada take-home pay", "C$" + fmtNum(r.ca, 2)],
["అత్యధిక take-home (మీ ఫలితం)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["sacrifice", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "త్యాగం చేసిన మొత్తం జీతం కంటే ఎక్కువ ఉండకూడదు." };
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
sentenceText: "త్యాగం చేయడం " + fmtMoney("AUD", r.sacrifice) + " ఆదా చేస్తుంది " + fmtMoney("AUD", r.saved) + " పన్నులో; take-home pay తగ్గుతుంది " + fmtMoney("AUD", r.takeAfter) + " మరియు " + fmtMoney("AUD", r.superIn) + " superలోకి వెళ్తుంది."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ఆదా చేసిన పన్ను: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "త్యాగం చేసింది: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "త్యాగం చేసిన మొత్తంలో ఆదా చేసిన పన్నును చూపే బార్");
renderTable(ctx.breakBody, [
["పూర్తి జీతంపై పన్ను", fmtMoney("AUD", r.taxBefore)],
["త్యాగం తర్వాత పన్ను", fmtMoney("AUD", r.taxAfter)],
["ఆదా చేసిన పన్ను (మీ ఫలితం)", fmtMoney("AUD", r.saved)],
["ముందు take-home pay", fmtMoney("AUD", r.takeBefore)],
["తర్వాత take-home pay", fmtMoney("AUD", r.takeAfter)],
["superలోకి మొత్తం (15% fund పన్ను తర్వాత)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["sacrifice", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "త్యాగం చేసిన మొత్తం జీతం కంటే ఎక్కువ ఉండకూడదు." };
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
sentenceText: "త్యాగం చేయడం " + fmtMoney("GBP", r.sacrifice) + " ఆదా చేస్తుంది " + fmtMoney("GBP", r.saved) + " పన్ను, National Insuranceలో; take-home pay తగ్గుతుంది " + fmtMoney("GBP", r.takeAfter) + " మరియు " + fmtMoney("GBP", r.sacrifice) + " మీ pensionలోకి వెళ్తుంది."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "ఆదా చేసిన పన్ను, National Insurance: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "త్యాగం చేసింది: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "త్యాగం చేసిన మొత్తంలో పొదుపును చూపే బార్");
renderTable(ctx.breakBody, [
["ముందు ఆదాయ పన్ను", fmtMoney("GBP", r.taxBefore)],
["ముందు National Insurance", fmtMoney("GBP", r.niBefore)],
["తర్వాత ఆదాయ పన్ను", fmtMoney("GBP", r.taxAfter)],
["తర్వాత National Insurance", fmtMoney("GBP", r.niAfter)],
["ఆదా చేసిన మొత్తం (మీ ఫలితం)", fmtMoney("GBP", r.saved)],
["తర్వాత take-home pay", fmtMoney("GBP", r.takeAfter)],
["pensionలోకి మొత్తం", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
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
sentenceText: "పై ఒక " + fmtMoney("USD", r.price) + " కొనుగోలు " + r.name + " base sales tax " + fmtMoney("USD", r.tax) + ", కాబట్టి మొత్తం " + fmtMoney("USD", r.price + r.tax) + ". County, city పన్ను మరింత జోడించవచ్చు."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Base sales tax: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "పన్నుకు ముందు ధర: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "చెల్లించాల్సిన మొత్తంలో base sales taxను చూపే బార్");
renderTable(ctx.breakBody, [
["పన్నుకు ముందు ధర", fmtMoney("USD", r.price)],
["Base రేటు " + r.name, fmtNum(r.rate, 3) + "%"],
["Base sales tax (మీ ఫలితం)", fmtMoney("USD", r.tax)],
["చెల్లించాల్సిన మొత్తం", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "రేట్లు 0% నుంచి 100% మధ్య ఉండాలి." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "రేట్లు 0% నుంచి 100% మధ్య ఉండాలి." }],
["months", { min: 1, max: 600, rangeMsg: "నెలలు 1 నుంచి 600 మధ్య ఉండాలి." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "రెండు ఎంపికలు సమానం: $" + fmtNum(r.loanSaved, 2) + " ఏ విధంగానైనా పొందారు.";
if (r.loanSaved > r.savInt) return "రుణం చెల్లించడం $" + fmtNum(r.loanSaved - r.savInt, 2) + "తో గెలుస్తుంది";
return "పొదుపు $" + fmtNum(r.savInt - r.loanSaved, 2) + "తో గెలుస్తుంది";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "పైన " + r.months + " నెలలు, రుణం చెల్లించడం ఆదా చేస్తుంది " + fmtMoney("USD", r.loanSaved) + " వడ్డీలో, పొదుపు సంపాదిస్తుంది " + fmtMoney("USD", r.savInt) + " వడ్డీలో."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "ఆదా చేసిన లోన్ వడ్డీ: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "సంపాదించిన పొదుపు వడ్డీ: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "రెండు లాభాలలో గెలిచిన ఎంపికను చూపే బార్");
renderTable(ctx.breakBody, [
["నెలవారీ మొత్తం", fmtMoney("USD", r.amount)],
["పోల్చిన నెలలు", "" + r.months],
["ఆదా చేసిన లోన్ వడ్డీ", fmtMoney("USD", r.loanSaved)],
["సంపాదించిన పొదుపు వడ్డీ", fmtMoney("USD", r.savInt)],
["విజేత (మీ ఫలితం)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "గంటలు negative కాకూడదు." }],
["day_rate", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["night_hours", { min: 0, rangeMsg: "గంటలు negative కాకూడదు." }],
["night_rate", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["weekend_hours", { min: 0, rangeMsg: "గంటలు negative కాకూడదు." }],
["weekend_rate", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }]]);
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
sentenceText: "రోజు జీతం " + fmtMoney("USD", r.day) + " + రాత్రి జీతం " + fmtMoney("USD", r.night) + " + వారాంతపు జీతం " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " షిఫ్ట్‌కు."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "రోజు జీతం: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "రాత్రి + వారాంతపు జీతం: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "మొత్తం షిఫ్ట్ జీతంలో రోజు జీతాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["రోజు జీతం (" + fmtNum(r.v.day_hours, 2) + " గంటలు)", fmtMoney("USD", r.day)],
["రాత్రి జీతం (" + fmtNum(r.v.night_hours, 2) + " గంటలు)", fmtMoney("USD", r.night)],
["వారాంతపు జీతం (" + fmtNum(r.v.weekend_hours, 2) + " గంటలు)", fmtMoney("USD", r.weekend)],
["మొత్తం జీతం (మీ ఫలితం)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "ఆ మేల్కొనే సమయం చెల్లదు. గంటలు, నిమిషాలను ఉపయోగించండి." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "నిద్రపోవడానికి నిమిషాలు 0 నుంచి 120 మధ్య ఉండాలి." }]]);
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
sentenceText: "మేల్కోవడానికి" + r.wake + " 90 నిమిషాల 5 నిద్ర చక్రాల తర్వాత, నిద్రపోండి " + r.bed[5] + ". 6 చక్రాలకు నిద్రపోండి " + r.bed[6] + ", 4 చక్రాలకు వద్ద " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "ఉత్తమ నిద్రవేళ (5 చక్రాలు, 7.5 గంటలు): " + r.bed[5];
ctx.legendB.textContent = "6 చక్రాలు (9 గంటలు): " + r.bed[6] + "  |  4 చక్రాలు (6 గంటలు): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9 గంటలలో 7.5 గంటల నిద్రను చూపే బార్");
renderTable(ctx.breakBody, [
["మేల్కొనే సమయం", r.wake],
["నిద్రపోవడానికి నిమిషాలు", "" + Math.round(r.fall)],
["6 చక్రాలకు నిద్రవేళ (9 గంటలు)", r.bed[6]],
["5 చక్రాలకు నిద్రవేళ (7.5 గంటలు, మీ ఫలితం)", r.bed[5]],
["4 చక్రాలకు నిద్రవేళ (6 గంటలు)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "అడుగులు రోజుకు 0 నుంచి 100,000 మధ్య ఉండాలి." }],
["weight", { min: 20, max: 300, rangeMsg: "బరువు 20 నుంచి 300 kg మధ్య ఉండాలి." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " కేలరీలు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " అడుగులు వద్ద " + fmtNum(r.weight, 2) + " kg సుమారు ఖర్చు చేస్తాయి " + r.kcal + " కేలరీలు. ఇది సాధారణ మార్గదర్శకం మాత్రమే, వైద్య సలహా కాదు."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "ఖర్చు చేసిన కేలరీలు: " + r.kcal;
ctx.legendB.textContent = "అడుగులు: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000 అడుగులలో అడుగులను చూపే బార్");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["శరీర బరువు", fmtNum(r.weight, 2) + " kg"],
["5,000 అడుగులకు కేలరీలు", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 అడుగులకు కేలరీలు", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 అడుగులకు కేలరీలు", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["ఖర్చు చేసిన కేలరీలు (మీ ఫలితం)", r.kcal + " కేలరీలు"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "అది చెల్లుబాటు అయ్యే IPv4 చిరునామా కాదు. చుక్కలతో వేరు చేసి 0 నుంచి 255 వరకు నాలుగు సంఖ్యలను ఉపయోగించండి." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "అది చెల్లుబాటు అయ్యే IPv4 చిరునామా కాదు. చుక్కలతో వేరు చేసి 0 నుంచి 255 వరకు నాలుగు సంఖ్యలను ఉపయోగించండి." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "అది చెల్లుబాటు అయ్యే IPv4 చిరునామా కాదు. చుక్కలతో వేరు చేసి 0 నుంచి 255 వరకు నాలుగు సంఖ్యలను ఉపయోగించండి." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "prefix పొడవు 0 నుంచి 32 మధ్య ఉండాలి." }]]);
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
sentenceText: "Network " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " ఉపయోగించదగిన hosts."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Network: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32 bitsలో prefix పొడవును చూపే బార్");
renderTable(ctx.breakBody, [
["ఇచ్చిన చిరునామా", r.ip],
["Subnet mask", ipText(r.mask)],
["Network చిరునామా (మీ ఫలితం)", ipText(r.network) + "/" + r.prefix],
["Broadcast చిరునామా", ipText(r.broadcast)],
["మొదటి ఉపయోగించదగిన host", ipText(r.first)],
["చివరి ఉపయోగించదగిన host", ipText(r.last)],
["ఉపయోగించదగిన hosts", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "మొత్తాలు negative కాకూడదు." }],
["tile_length", { min: 0, rangeMsg: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." }],
["tile_width", { min: 0, rangeMsg: "పొడవులు సున్నా కంటే ఎక్కువ ఉండాలి." }],
["waste", { min: 0, max: 100, rangeMsg: "వృథా 0% నుంచి 100% మధ్య ఉండాలి." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " టైల్స్"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "కోసం " + fmtNum(r.area, 2) + " m² మీకు అవసరం " + r.tiles + " టైల్స్, అది " + r.boxes + " 10 పెట్టెలు."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "అవసరమైన టైల్స్: " + r.tiles;
ctx.legendB.textContent = "10 పెట్టెలు: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500 టైల్స్‌లో అవసరమైన టైల్స్‌ను చూపే బార్");
renderTable(ctx.breakBody, [
["నేల వైశాల్యం", fmtNum(r.area, 2) + " m²"],
["ఒక టైల్ వైశాల్యం", fmtNum(r.tileArea, 4) + " m²"],
["వృథా లేకుండా టైల్స్", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["అవసరమైన టైల్స్ (మీ ఫలితం)", "" + r.tiles],
["అవసరమైన 10 పెట్టెలు", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "బరువు 20 నుంచి 300 kg మధ్య ఉండాలి." }],
["activity", { min: 0, max: 5, rangeMsg: "Activity రోజుకు 0 నుంచి 5 గంటల మధ్య ఉండాలి." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " లీటర్లు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "వద్ద " + fmtNum(r.weight, 2) + " kg తో " + fmtNum(r.activity, 2) + " చురుకైన గంటలు, లక్ష్యం " + fmtNum(r.litres, 1) + " రోజుకు లీటర్ల నీరు. ఇది సాధారణ మార్గదర్శకం మాత్రమే, వైద్య సలహా కాదు."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "రోజువారీ తీసుకోవడం: " + fmtNum(r.litres, 1) + " లీటర్లు";
ctx.legendB.textContent = "మార్గదర్శకం: రోజుకు గరిష్ఠంగా సుమారు 4 లీటర్లు";
ctx.bar.setAttribute("aria-label", "4 లీటర్లలో రోజువారీ తీసుకోవడాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["Base మొత్తం (kgకు 35 ml)", fmtNum(r.base, 2) + " లీటర్లు"],
["activityకు అదనపు (గంటకు 400 ml)", fmtNum(r.extra, 2) + " లీటర్లు"],
["రోజువారీ నీటి తీసుకోవడం (మీ ఫలితం)", fmtNum(r.litres, 1) + " లీటర్లు"],
["మిల్లీలీటర్లలో", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "సెలవులు negative కాకూడదు." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "ప్రారంభ తేదీ ముగింపు తేదీ తర్వాత ఉంది." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "సెలవులు పరిధిలోని వ్యాపార రోజుల కంటే ఎక్కువ ఉండకూడదు." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " పని దినం" : " పని దినాలు"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "నుంచి " + fmtDate(r.start) + " కు " + fmtDate(r.end) + " ఉన్నాయి " + r.business + " " + pluralWord(r.business, "వ్యాపార రోజు", "వ్యాపార రోజులు") + ", మరియు తో " + r.holidays + " " + pluralWord(r.holidays, "ప్రజా సెలవు", "ప్రజా సెలవులు") + " తీసివేయబడిన తర్వాత ఉన్నాయి " + r.working + " " + pluralWord(r.working, "పని దినం", "పని దినాలు") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "పని దినాలు: " + r.working;
ctx.legendB.textContent = "సెలవుల ముందు వ్యాపార రోజులు: " + r.business;
ctx.bar.setAttribute("aria-label", "వ్యాపార రోజులలో పని దినాలను చూపే బార్");
renderTable(ctx.breakBody, [
["ప్రారంభ తేదీ", fmtDate(r.start)],
["ముగింపు తేదీ", fmtDate(r.end)],
["మొత్తం రోజులు (రెండు చివరలు లెక్కించబడ్డాయి)", "" + r.total],
["వారాంతపు రోజులు", "" + r.weekend],
["వ్యాపార రోజులు", "" + r.business],
["ప్రజా సెలవులు", "" + r.holidays],
["పని దినాలు (మీ ఫలితం)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "కుక్క వయస్సు (సంవత్సరాలు)", min: 0, allowZero: false, max: 30 }
        ], "మీ కుక్క వయస్సును సంవత్సరాలలో టైప్ చేయండి, మానవ-సంవత్సరాల సమానం ఇక్కడ కనిపిస్తుంది — బటన్ నొక్కాల్సిన అవసరం లేదు.");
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
          ? "లాగరిథమిక్ ఫార్ములా ద్వారా ఒక " + fmtSci(r.age) + "-సంవత్సరాల కుక్క సుమారు " + fmtNum(r.log, 0) + " మానవ సంవత్సరాలలో. పరిమాణ పట్టిక ఇస్తుంది " + fmtNum(r.table, 0) + " కోసం " + r.size + " కుక్క. పాత “7తో గుణించు” నియమం చెబుతుంది " + fmtNum(r.myth, 0) + " — ఇది అపోహ, ఎందుకంటే కుక్కలు వాటి మొదటి రెండు సంవత్సరాలను వేగంగా దాటి ఆపై చాలా నెమ్మదిగా వయస్సు పెరుగుతాయి."
          : "కుక్కపిల్ల " + fmtSci(r.age) + " సంవత్సరాలు సుమారు " + fmtNum(r.table, 0) + " పరిమాణ పట్టికపై మానవ సంవత్సరాలలో (కుక్క జీవితంలో మొదటి సంవత్సరం సుమారు 15 మానవ సంవత్సరాలు). లాగరిథమిక్ ఫార్ములా 1 సంవత్సరం నుండి మాత్రమే వర్తిస్తుంది. పాత “7తో గుణించు” నియమం చెబుతుంది " + fmtNum(r.myth, 0) + " — ఇది అపోహ, ఎందుకంటే కుక్కలు ప్రారంభంలో దానికంటే చాలా వేగంగా పరిపక్వం చెందుతాయి.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " మానవ సంవత్సరాలు",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "మానవ సంవత్సరాలు: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "కుక్క సంవత్సరాలు: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "బార్ చూపుతుంది " + fmtNum(r.value, 0) + " 100 స్కేల్‌పై మానవ సంవత్సరాలు");
        var rows = [
          ["కుక్క వయస్సు", fmtSci(r.age) + pluralWord(r.age, " సంవత్సరం", " సంవత్సరాలు")],
          ["మానవ సంవత్సరాలు, లాగరిథమిక్ ఫార్ములా (మీ ఫలితం)", r.log !== null ? fmtNum(r.log, 0) : "1 సంవత్సరం నుండి వర్తిస్తుంది"],
          ["మానవ సంవత్సరాలు, పరిమాణ పట్టిక — చిన్న కుక్క", fmtNum(r.small, 0)],
          ["మానవ సంవత్సరాలు, పరిమాణ పట్టిక — మధ్యస్థ కుక్క", fmtNum(r.medium, 0)],
          ["మానవ సంవత్సరాలు, పరిమాణ పట్టిక — పెద్ద కుక్క", fmtNum(r.large, 0)],
          ["పాత 7-సంవత్సరాల నియమం (అపోహ)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "పైన తేదీని ఎంచుకోండి, ఆ రాత్రికి చంద్ర దశ ఇక్కడ కనిపిస్తుంది — బటన్ నొక్కాల్సిన అవసరం లేదు." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "ఆ తేదీని చదవలేకపోయారు. దయచేసి తేదీని మళ్లీ ఎంచుకోండి." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["అమావాస్య", "పెరుగుతున్న చంద్రవంక", "మొదటి పావు", "పెరుగుతున్న గిబ్బస్", "పౌర్ణమి", "తగ్గుతున్న గిబ్బస్", "చివరి పావు", "తగ్గుతున్న చంద్రవంక"];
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
          sentenceText: "" + fmtDateLong(r.date) + " చంద్రుడు ఒక " + r.name + ", " + fmtNum(r.age, 1) + " రోజులు దాని 29.53-రోజుల చక్రంలో మరియు " + fmtNum(r.illum, 0) + "% వెలిగింది. తదుపరి అమావాస్య " + fmtDateLong(r.nextNew) + " మరియు తదుపరి పౌర్ణమి " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "సూర్యుడిచే వెలిగించబడింది: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "చంద్రుడి వయస్సు: " + fmtNum(r.age, 1) + " రోజులు";
        ctx.bar.setAttribute("aria-label", "బార్ చూపుతుంది " + fmtNum(r.illum, 0) + " శాతం చంద్రుడు వెలిగించబడింది");
        renderTable(ctx.breakBody, [
          ["చంద్ర దశ (మీ ఫలితం)", r.name],
          ["ప్రకాశం", fmtNum(r.illum, 1) + "%"],
          ["చంద్రుడి వయస్సు", fmtNum(r.age, 1) + " రోజులు"],
          ["తదుపరి అమావాస్య", fmtDateLong(r.nextNew)],
          ["తదుపరి పౌర్ణమి", fmtDateLong(r.nextFull)],
          ["తనిఖీ చేసిన తేదీ", fmtDateLong(r.date)]
        ]);
      }
    };

})();
