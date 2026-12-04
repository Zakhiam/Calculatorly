ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "आरंभ तिथि अंत तिथि के बाद है।" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " व्यावसायिक दिन" : " व्यावसायिक दिन"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "से " + fmtDate(r.start) + " तक " + fmtDate(r.end) + " हैं " + r.total + " कुल दिन, " + r.weekend + " उनमें से सप्ताहांत के दिन, शेष " + r.business + " व्यावसायिक दिन।"
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "व्यावसायिक दिन: " + r.business;
ctx.legendB.textContent = "सप्ताहांत के दिन: " + r.weekend;
ctx.bar.setAttribute("aria-label", "कुल दिनों में से व्यावसायिक दिन दिखाता बार");
renderTable(ctx.breakBody, [
["आरंभ तिथि", fmtDate(r.start)],
["अंत तिथि", fmtDate(r.end)],
["कुल दिन (दोनों छोर गिने गए)", "" + r.total],
["सप्ताहांत के दिन", "" + r.weekend],
["व्यावसायिक दिन (आपका परिणाम)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" }],
["width", { min: 0, rangeMsg: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" }],
["depth", { min: 0, rangeMsg: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" }],
["waste", { min: 0, max: 100, rangeMsg: "बर्बादी 0% और 100% के बीच होनी चाहिए।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" };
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
sentenceText: "स्लैब को चाहिए " + fmtNum(r.withWaste, 2) + " m³ कंक्रीट बर्बादी सहित, जो है " + r.bags + " 25 kg के बैग और वज़न " + fmtNum(r.weight, 2) + " kg।"
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "ऑर्डर करने योग्य मात्रा: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "बर्बादी के बिना मात्रा: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "5 घन मीटर में से ऑर्डर करने योग्य मात्रा दिखाता बार");
renderTable(ctx.breakBody, [
["बर्बादी के बिना मात्रा", fmtNum(r.vol, 2) + " m³"],
["बर्बादी सहित मात्रा (आपका परिणाम)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg के बैग चाहिए", "" + r.bags],
["कंक्रीट का वज़न", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "वह तिथि मान्य नहीं है। तिथि चयनकर्ता उपयोग करें।" };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "लक्ष्य तिथि अतीत में है।" };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " दिन, " + r.hours + " घंटे, " + r.minutes + " मिनट, " + r.seconds + " सेकंड";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "तक " + fmtDate(r.target) + " हैं " + r.days + " दिन, " + r.hours + " घंटे, " + r.minutes + " मिनट और " + r.seconds + " सेकंड बचे हैं। गिनती अपडेट करने के लिए पेज रिफ्रेश करें।"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "शेष दिन: " + r.days;
ctx.legendB.textContent = "लक्ष्य तिथि: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "एक वर्ष में से शेष दिन दिखाता बार");
renderTable(ctx.breakBody, [
["लक्ष्य तिथि", fmtDate(r.target)],
["शेष दिन", "" + r.days],
["शेष सप्ताह", fmtNum(r.days / 7, 2)],
["कुल शेष घंटे", fmtNum(r.days * 24 + r.hours, 0)],
["शेष समय (आपका परिणाम)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "दरें 0% और 100% के बीच होनी चाहिए।" }],
["variable_rate", { min: 0, max: 100, rangeMsg: "दरें 0% और 100% के बीच होनी चाहिए।" }],
["term", { min: 1, max: 50, rangeMsg: "अवधि 1 से 50 वर्ष के बीच होनी चाहिए।" }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "दोनों ऋणों की लागत समान है: $" + fmtNum(r.fixedTotal, 2) + " कुल में।";
if (r.fixedTotal < r.varTotal) return "स्थिर $" + fmtNum(r.varTotal - r.fixedTotal, 2) + " सस्ता है";
return "परिवर्तनीय $" + fmtNum(r.fixedTotal - r.varTotal, 2) + " सस्ता है";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "निश्चित लागत " + fmtMoney("USD", r.fixedTotal) + " कुल में और परिवर्तनीय लागत " + fmtMoney("USD", r.varTotal) + " कुल में, " + r.months + " महीने, यदि परिवर्तनीय दर कभी न बदले।"
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "निश्चित कुल: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "परिवर्तनीय कुल: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "महँगे कुल में से सस्ता कुल दिखाता बार");
renderTable(ctx.breakBody, [
["निश्चित मासिक भुगतान", fmtMoney("USD", r.fixedPay)],
["परिवर्तनीय मासिक भुगतान", fmtMoney("USD", r.varPay)],
["निश्चित कुल लागत", fmtMoney("USD", r.fixedTotal)],
["परिवर्तनीय कुल लागत", fmtMoney("USD", r.varTotal)],
["अंतर (आपका परिणाम)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["costs", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["hours", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " प्रति घंटा"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "कवर करने के लिए " + fmtMoney("USD", r.total) + " से अधिक " + fmtNum(r.hours, 2) + " बिल योग्य घंटे, शुल्क " + fmtMoney("USD", r.rate) + " प्रति घंटा।"
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "लक्ष्य आय: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "व्यावसायिक लागत: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "कवर करने योग्य वार्षिक कुल में से लक्ष्य आय दिखाता बार");
renderTable(ctx.breakBody, [
["लक्ष्य वार्षिक आय", fmtMoney("USD", r.salary)],
["वार्षिक व्यावसायिक लागत", fmtMoney("USD", r.costs)],
["कवर करने योग्य वार्षिक कुल", fmtMoney("USD", r.total)],
["बिल योग्य घंटे", fmtNum(r.hours, 2)],
["प्रति घंटा दर (आपका परिणाम)", fmtMoney("USD", r.rate) + " प्रति घंटा"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["rate", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "भुगतान तिथि नियत तिथि से पहले है, इसलिए कोई देर ब्याज बकाया नहीं है।" };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " चालान पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष, भुगतान " + r.days + " दिन देर, बकाया " + fmtMoney("USD", r.interest) + " ब्याज में।"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "देर के दिन: " + r.days;
ctx.legendB.textContent = "ब्याज: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "एक वर्ष में से देर के दिन दिखाता बार");
renderTable(ctx.breakBody, [
["चालान राशि", fmtMoney("USD", r.amount)],
["वार्षिक ब्याज दर", fmtNum(r.rate, 2) + "%"],
["देर के दिन", "" + r.days],
["बकाया ब्याज (आपका परिणाम)", fmtMoney("USD", r.interest)],
["भुगतान योग्य कुल (चालान + ब्याज)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["a_bonus", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["a_benefits", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["b_salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["b_bonus", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["b_benefits", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "दोनों प्रस्ताव बराबर हैं: $" + fmtNum(r.aTotal, 2) + " प्रत्येक।";
if (r.aTotal > r.bTotal) return "प्रस्ताव A $" + fmtNum(r.aTotal - r.bTotal, 2) + " से बेहतर है";
return "प्रस्ताव B $" + fmtNum(r.bTotal - r.aTotal, 2) + " से बेहतर है";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Offer A का मूल्य $" + fmtNum(r.aTotal, 2) + " प्रति वर्ष और Offer B का मूल्य $" + fmtNum(r.bTotal, 2) + " प्रति वर्ष।"
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Offer A कुल: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Offer B कुल: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "दो कुलों में से बेहतर प्रस्ताव दिखाता बार");
renderTable(ctx.breakBody, [
["Offer A: वेतन", fmtMoney("USD", r.a.a_salary)],
["Offer A: बोनस + लाभ", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Offer A कुल (आपका परिणाम)", fmtMoney("USD", r.aTotal)],
["Offer B: वेतन", fmtMoney("USD", r.b.b_salary)],
["Offer B: बोनस + लाभ", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Offer B कुल", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["rate", { min: 0, max: 100, rangeMsg: "दरें 0% और 100% के बीच होनी चाहिए।" }],
["term", { min: 1, max: 50, rangeMsg: "अवधि 1 से 50 वर्ष के बीच होनी चाहिए।" }],
["extra", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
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
sentenceText: "भुगतान " + fmtMoney("USD", r.extra) + " प्रति माह अतिरिक्त बचाता है " + fmtMoney("USD", r.saved) + " ब्याज में और ऋण समाप्त करता है " + r.monthsSaved + " महीने पहले।"
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "बचाया गया ब्याज: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "अतिरिक्त भुगतान के बिना ब्याज: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "अतिरिक्त भुगतान के बिना ब्याज में से बचाया गया ब्याज दिखाता बार");
renderTable(ctx.breakBody, [
["सामान्य मासिक भुगतान", fmtMoney("USD", r.basePay)],
["अतिरिक्त भुगतान के बिना महीने", "" + r.baseMonths],
["अतिरिक्त भुगतान के बिना ब्याज", fmtMoney("USD", r.baseInterest)],
["अतिरिक्त भुगतान वाले महीने", "" + r.newMonths],
["अतिरिक्त भुगतान के साथ ब्याज", fmtMoney("USD", r.newInterest)],
["बचाया गया ब्याज (आपका परिणाम)", fmtMoney("USD", r.saved)],
["बचाए गए महीने", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["hours", { min: 0, max: 168, rangeMsg: "सप्ताह में घंटे 0 से 168 के बीच होने चाहिए।" }]]);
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
sent = "ऑस्ट्रेलिया में, " + fmtNum(r.otHours, 2) + " ओवरटाइम घंटे देते हैं " + fmtMoney("USD", r.pay) + ": पहला " + fmtNum(first2, 2) + " घंटे पर " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") और दूसरा " + fmtNum(rest, 2) + " घंटे पर " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "ऑस्ट्रेलिया में, " + fmtNum(r.otHours, 2) + " ओवरटाइम घंटे पर " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") देते हैं " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "यूएसए में, " + fmtNum(r.otHours, 2) + " ओवरटाइम घंटे पर " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") देते हैं " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "ओवरटाइम घंटे: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "साधारण घंटे: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "काम किए गए घंटों में से ओवरटाइम घंटे दिखाता बार");
renderTable(ctx.breakBody, [
["प्रति घंटा दर", fmtMoney("USD", r.rate)],
["ओवरटाइम दर", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["कुल काम किए गए घंटे", fmtNum(r.hours, 2)],
["साधारण घंटे", fmtNum(r.ordinary, 2)],
["ओवरटाइम घंटे", fmtNum(r.otHours, 2)],
["ओवरटाइम वेतन (आपका परिणाम)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["coats", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["coverage", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["waste", { min: 0, max: 100, rangeMsg: "बर्बादी 0% और 100% के बीच होनी चाहिए।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " लीटर"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "के लिए " + fmtNum(r.area, 2) + " m² के साथ " + fmtNum(r.coats, 2) + " कोट चाहिए " + fmtNum(r.litres, 2) + " लीटर पेंट, जो है " + r.tins + " 5 लीटर के डिब्बे।"
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "ज़रूरी पेंट: " + fmtNum(r.litres, 2) + " लीटर";
ctx.legendB.textContent = "5 लीटर के डिब्बे: " + r.tins;
ctx.bar.setAttribute("aria-label", "20 लीटर में से ज़रूरी लीटर दिखाता बार");
renderTable(ctx.breakBody, [
["दीवार क्षेत्रफल", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["एक कोट के लिए पेंट", fmtNum(r.perCoat, 2) + " लीटर"],
["ज़रूरी पेंट (आपका परिणाम)", fmtNum(r.litres, 2) + " लीटर"],
["5-लीटर के डिब्बे चाहिए", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["weeks", { min: 0, max: 52, rangeMsg: "छुट्टी के सप्ताह 0 से 52 के बीच होने चाहिए।" }],
["pay_rate", { min: 0, max: 100, rangeMsg: "वेतन दर 100% से अधिक नहीं हो सकती।" }]]);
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
sentenceText: "साप्ताहिक वेतन " + fmtMoney("USD", r.weekly) + " के लिए " + fmtNum(r.weeks, 2) + " सप्ताह पर " + fmtNum(r.payRate, 2) + "% देता है " + fmtMoney("USD", r.total) + " छुट्टी के लिए।"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "छुट्टी वेतन: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "वार्षिक वेतन: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "वार्षिक वेतन में से छुट्टी वेतन दिखाता बार");
renderTable(ctx.breakBody, [
["वार्षिक वेतन", fmtMoney("USD", r.salary)],
["साप्ताहिक वेतन", fmtMoney("USD", r.weekly)],
["छुट्टी के सप्ताह", fmtNum(r.weeks, 2)],
["वेतन दर", fmtNum(r.payRate, 2) + "%"],
["कुल छुट्टी वेतन (आपका परिणाम)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "वह पासवर्ड 128 अक्षरों से अधिक है, जिसे यहाँ जाँचा नहीं जा सकता।" };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "बहुत कमज़ोर" : (entropy < 36 ? "कमज़ोर" : (entropy < 60 ? "Fair" : (entropy < 80 ? "मज़बूत" : "बहुत मज़बूत")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " बिट्स)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "यह पासवर्ड है " + r.band + " के साथ " + r.bits + " बिट्स एंट्रॉपी। यह केवल आपके ब्राउज़र में जाँचा गया और कहीं नहीं भेजा गया।"
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "मज़बूती: " + r.band + " (" + r.bits + " बिट्स)";
ctx.legendB.textContent = "लंबाई: " + r.length + " अक्षर";
ctx.bar.setAttribute("aria-label", "128 बिट्स में से एंट्रॉपी दिखाता बार");
renderTable(ctx.breakBody, [
["पासवर्ड लंबाई", "" + r.length + " अक्षर"],
["छोटे अक्षर (a-z)", r.hasLower ? "हाँ (+26)" : "No"],
["बड़े अक्षर (A-Z)", r.hasUpper ? "हाँ (+26)" : "No"],
["अंक (0-9)", r.hasDigit ? "हाँ (+10)" : "No"],
["Symbols", r.hasSymbol ? "हाँ (+33)" : "No"],
["अक्षर समूह आकार", "" + r.pool],
["एंट्रॉपी (आपका परिणाम)", r.bits + " बिट्स"],
["तोड़ने का अनुमानित समय", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "अंतिम मासिक धर्म का पहला दिन भविष्य में नहीं हो सकता।" };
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
sentenceText: "अनुमानित नियत तिथि है " + fmtDate(r.due) + ", अंतिम मासिक धर्म के पहले दिन के 280 दिन बाद। यह केवल अनुमान है, चिकित्सा सलाह नहीं।"
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "नियत तिथि: " + fmtDate(r.due);
ctx.legendB.textContent = "अंतिम मासिक धर्म का पहला दिन: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40 सप्ताह में से बीते सप्ताह दिखाता बार");
renderTable(ctx.breakBody, [
["अंतिम मासिक धर्म का पहला दिन", fmtDate(r.lmp)],
["12-सप्ताह स्कैन (लगभग)", fmtDate(r.scan12)],
["20-सप्ताह स्कैन (लगभग)", fmtDate(r.scan20)],
["पहली तिमाही समाप्त (13 सप्ताह, 6 दिन)", fmtDate(r.t1end)],
["दूसरी तिमाही समाप्त (27 सप्ताह, 6 दिन)", fmtDate(r.t2end)],
["पूर्ण अवधि (37 सप्ताह)", fmtDate(r.fullTerm)],
["अनुमानित नियत तिथि (आपका परिणाम)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["worked", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["year_days", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "काम किए गए दिन वर्ष के कार्य दिवसों से अधिक नहीं हो सकते।" };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " दिन"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "के साथ " + fmtNum(r.worked, 2) + " का " + fmtNum(r.yearDays, 2) + " कार्य दिवस पूरे, आपने कमाए हैं " + fmtNum(r.earned, 2) + " दिन, आपके " + fmtNum(r.allowance, 2) + "-दिन का भत्ता।"
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "अर्जित दिन: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "अभी कमाने वाले दिन: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "वार्षिक भत्ते में से अर्जित दिन दिखाता बार");
renderTable(ctx.breakBody, [
["वार्षिक भत्ता", fmtNum(r.allowance, 2) + " दिन"],
["किए गए कार्य दिवस", fmtNum(r.worked, 2)],
["वर्ष में कार्य दिवस", fmtNum(r.yearDays, 2)],
["अर्जित दिन (आपका परिणाम)", fmtNum(r.earned, 2) + " दिन"],
["अभी कमाने वाले दिन", fmtNum(r.allowance - r.earned, 2) + " दिन"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "उम्र 16 से 100 के बीच होनी चाहिए।" }],
["years", { min: 0, max: 60, rangeMsg: "सेवा के वर्ष 0 से 60 के बीच होने चाहिए।" }],
["weekly_pay", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "वैधानिक छँटनी वेतन के लिए कम से कम 2 पूर्ण वर्षों की सेवा चाहिए।" };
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
sentenceText: fmtNum(r.weeks, 2) + " सप्ताह का वेतन " + fmtMoney("GBP", r.capped) + " प्रति सप्ताह वैधानिक छँटनी वेतन देता है " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "वेतन के सप्ताह: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "अधिकांश लोगों को मिल सकता है: 30 सप्ताह";
ctx.bar.setAttribute("aria-label", "30-सप्ताह अधिकतम में से वेतन के सप्ताह दिखाता बार");
renderTable(ctx.breakBody, [
["22 वर्ष से कम आयु (प्रत्येक के लिए 0.5 सप्ताह)", "" + r.under22],
["22 से 40 वर्ष की आयु (प्रत्येक के लिए 1 सप्ताह)", "" + r.mid],
["41 या उससे अधिक आयु (प्रत्येक के लिए 1.5 सप्ताह)", "" + r.over41],
["वेतन के कुल सप्ताह", fmtNum(r.weeks, 2)],
["उपयोग किया गया साप्ताहिक वेतन (£751.00 तक सीमित)", fmtMoney("GBP", r.capped)],
["वैधानिक छँटनी वेतन (आपका परिणाम)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["ऑस्ट्रेलिया", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "पर " + fmtNum(r.salary, 2) + " प्रत्येक मुद्रा में, यूके £ छोड़ता है" + fmtNum(r.uk, 2) + ", यूएसए $ छोड़ता है" + fmtNum(r.us, 2) + ", ऑस्ट्रेलिया A$ छोड़ता है" + fmtNum(r.au, 2) + " और कनाडा C$ छोड़ता है" + fmtNum(r.ca, 2) + "। यह केवल अनुमान है, पेशेवर सलाह नहीं।"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "सबसे अच्छा घर ले जाने वाला वेतन: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "सकल वेतन: " + fmtNum(r.salary, 2) + " प्रत्येक मुद्रा में";
ctx.bar.setAttribute("aria-label", "सकल वेतन में से सबसे अच्छा घर ले जाने वाला वेतन दिखाता बार");
renderTable(ctx.breakBody, [
["यूके घर ले जाने वाला वेतन", "£" + fmtNum(r.uk, 2)],
["यूएसए घर ले जाने वाला वेतन", "$" + fmtNum(r.us, 2)],
["ऑस्ट्रेलिया घर ले जाने वाला वेतन", "A$" + fmtNum(r.au, 2)],
["कनाडा घर ले जाने वाला वेतन", "C$" + fmtNum(r.ca, 2)],
["सबसे ऊँचा घर ले जाने वाला वेतन (आपका परिणाम)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["sacrifice", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "त्यागी गई राशि वेतन से अधिक नहीं हो सकती।" };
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
sentenceText: "त्याग " + fmtMoney("AUD", r.sacrifice) + " बचाता है " + fmtMoney("AUD", r.saved) + " कर में; घर ले जाने वाला वेतन घटकर हो जाता है " + fmtMoney("AUD", r.takeAfter) + " और " + fmtMoney("AUD", r.superIn) + " super में जाता है।"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "बचाया गया कर: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "त्यागा गया: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "त्यागी गई राशि में से बचाया गया कर दिखाता बार");
renderTable(ctx.breakBody, [
["पूरे वेतन पर कर", fmtMoney("AUD", r.taxBefore)],
["त्याग के बाद कर", fmtMoney("AUD", r.taxAfter)],
["बचाया गया कर (आपका परिणाम)", fmtMoney("AUD", r.saved)],
["से पहले घर ले जाने वाला वेतन", fmtMoney("AUD", r.takeBefore)],
["के बाद घर ले जाने वाला वेतन", fmtMoney("AUD", r.takeAfter)],
["super में राशि (15% फंड कर के बाद)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["sacrifice", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "त्यागी गई राशि वेतन से अधिक नहीं हो सकती।" };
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
sentenceText: "त्याग " + fmtMoney("GBP", r.sacrifice) + " बचाता है " + fmtMoney("GBP", r.saved) + " कर और राष्ट्रीय बीमा में; घर ले जाने वाला वेतन घटकर हो जाता है " + fmtMoney("GBP", r.takeAfter) + " और " + fmtMoney("GBP", r.sacrifice) + " आपकी पेंशन में जाता है।"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "बचाया गया कर और राष्ट्रीय बीमा: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "त्यागा गया: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "त्यागी गई राशि में से बचत दिखाता बार");
renderTable(ctx.breakBody, [
["से पहले आयकर", fmtMoney("GBP", r.taxBefore)],
["से पहले राष्ट्रीय बीमा", fmtMoney("GBP", r.niBefore)],
["के बाद आयकर", fmtMoney("GBP", r.taxAfter)],
["के बाद राष्ट्रीय बीमा", fmtMoney("GBP", r.niAfter)],
["कुल बचत (आपका परिणाम)", fmtMoney("GBP", r.saved)],
["के बाद घर ले जाने वाला वेतन", fmtMoney("GBP", r.takeAfter)],
["पेंशन में राशि", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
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
sentenceText: "पर एक " + fmtMoney("USD", r.price) + " खरीदारी में " + r.name + " आधार बिक्री कर है " + fmtMoney("USD", r.tax) + ", इसलिए कुल है " + fmtMoney("USD", r.price + r.tax) + "। काउंटी और शहर का कर और जोड़ सकता है।"
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "आधार बिक्री कर: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "कर से पहले कीमत: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "भुगतान योग्य कुल में से आधार बिक्री कर दिखाता बार");
renderTable(ctx.breakBody, [
["कर से पहले कीमत", fmtMoney("USD", r.price)],
["आधार दर " + r.name, fmtNum(r.rate, 3) + "%"],
["आधार बिक्री कर (आपका परिणाम)", fmtMoney("USD", r.tax)],
["भुगतान योग्य कुल", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["loan_rate", { min: 0, max: 100, rangeMsg: "दरें 0% और 100% के बीच होनी चाहिए।" }],
["savings_rate", { min: 0, max: 100, rangeMsg: "दरें 0% और 100% के बीच होनी चाहिए।" }],
["months", { min: 1, max: 600, rangeMsg: "महीने 1 से 600 के बीच होने चाहिए।" }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "दोनों विकल्प बराबर हैं: $" + fmtNum(r.loanSaved, 2) + " किसी भी तरह लाभ हुआ।";
if (r.loanSaved > r.savInt) return "ऋण चुकाना $" + fmtNum(r.loanSaved - r.savInt, 2) + " से जीतता है";
return "बचत $" + fmtNum(r.savInt - r.loanSaved, 2) + " से जीतती है";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "से अधिक " + r.months + " महीने, ऋण चुकाने से बचत होती है " + fmtMoney("USD", r.loanSaved) + " ब्याज में और बचत कमाती है " + fmtMoney("USD", r.savInt) + " ब्याज में।"
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "ऋण ब्याज बचत: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "बचत पर अर्जित ब्याज: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "दो लाभों में से जीतने वाली पसंद दिखाता बार");
renderTable(ctx.breakBody, [
["मासिक राशि", fmtMoney("USD", r.amount)],
["तुलना किए गए महीने", "" + r.months],
["ऋण ब्याज बचत", fmtMoney("USD", r.loanSaved)],
["बचत पर अर्जित ब्याज", fmtMoney("USD", r.savInt)],
["विजेता (आपका परिणाम)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "घंटे ऋणात्मक नहीं हो सकते।" }],
["day_rate", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["night_hours", { min: 0, rangeMsg: "घंटे ऋणात्मक नहीं हो सकते।" }],
["night_rate", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["weekend_hours", { min: 0, rangeMsg: "घंटे ऋणात्मक नहीं हो सकते।" }],
["weekend_rate", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }]]);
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
sentenceText: "दिन का वेतन " + fmtMoney("USD", r.day) + " + रात का वेतन " + fmtMoney("USD", r.night) + " + सप्ताहांत का वेतन " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " पाली के लिए।"
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "दिन का वेतन: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "रात + सप्ताहांत वेतन: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "कुल पाली वेतन में से दिन का वेतन दिखाता बार");
renderTable(ctx.breakBody, [
["दिन का वेतन (" + fmtNum(r.v.day_hours, 2) + " घंटे)", fmtMoney("USD", r.day)],
["रात का वेतन (" + fmtNum(r.v.night_hours, 2) + " घंटे)", fmtMoney("USD", r.night)],
["सप्ताहांत वेतन (" + fmtNum(r.v.weekend_hours, 2) + " घंटे)", fmtMoney("USD", r.weekend)],
["कुल वेतन (आपका परिणाम)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "वह जागने का समय मान्य नहीं है। घंटे और मिनट उपयोग करें।" };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "सोने में लगने वाले मिनट 0 से 120 के बीच होने चाहिए।" }]]);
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
sentenceText: "जागने के लिए " + r.wake + " 90 मिनट के 5 नींद चक्रों के बाद, सोने जाएँ " + r.bed[5] + "। 6 चक्रों के लिए सोने जाएँ " + r.bed[6] + ", और पर 4 चक्रों के लिए " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "सबसे अच्छा सोने का समय (5 चक्र, 7.5 घंटे): " + r.bed[5];
ctx.legendB.textContent = "6 चक्र (9 घंटे): " + r.bed[6] + "  |  4 चक्र (6 घंटे): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9 घंटे में से 7.5 घंटे की नींद दिखाता बार");
renderTable(ctx.breakBody, [
["जागने का समय", r.wake],
["सोने में लगने वाले मिनट", "" + Math.round(r.fall)],
["6 चक्रों के लिए सोने का समय (9 घंटे)", r.bed[6]],
["5 चक्रों के लिए सोने का समय (7.5 घंटे, आपका परिणाम)", r.bed[5]],
["4 चक्रों के लिए सोने का समय (6 घंटे)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "कदम प्रतिदिन 0 और 100,000 के बीच होने चाहिए।" }],
["weight", { min: 20, max: 300, rangeMsg: "वज़न 20 से 300 kg के बीच होना चाहिए।" }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " कैलोरी"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " कदम पर " + fmtNum(r.weight, 2) + " kg लगभग जलाते हैं " + r.kcal + " कैलोरी। यह केवल सामान्य मार्गदर्शन है, चिकित्सा सलाह नहीं।"
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "जली कैलोरी: " + r.kcal;
ctx.legendB.textContent = "कदम: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000 कदमों में से कदम दिखाता बार");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["शरीर का वज़न", fmtNum(r.weight, 2) + " kg"],
["5,000 कदमों के लिए कैलोरी", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 कदमों के लिए कैलोरी", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 कदमों के लिए कैलोरी", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["जली कैलोरी (आपका परिणाम)", r.kcal + " कैलोरी"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "वह मान्य IPv4 पता नहीं है। बिंदुओं से अलग 0 से 255 तक चार संख्याएँ उपयोग करें।" };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "वह मान्य IPv4 पता नहीं है। बिंदुओं से अलग 0 से 255 तक चार संख्याएँ उपयोग करें।" };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "वह मान्य IPv4 पता नहीं है। बिंदुओं से अलग 0 से 255 तक चार संख्याएँ उपयोग करें।" };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "उपसर्ग लंबाई 0 से 32 तक होनी चाहिए।" }]]);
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
sentenceText: "नेटवर्क " + ipText(r.network) + ", प्रसारण " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " उपयोग योग्य होस्ट।"
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "नेटवर्क: " + ipText(r.network);
ctx.legendB.textContent = "प्रसारण: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32 बिट्स में से उपसर्ग लंबाई दिखाता बार");
renderTable(ctx.breakBody, [
["दिया गया पता", r.ip],
["सबनेट मास्क", ipText(r.mask)],
["नेटवर्क पता (आपका परिणाम)", ipText(r.network) + "/" + r.prefix],
["प्रसारण पता", ipText(r.broadcast)],
["पहला उपयोग योग्य होस्ट", ipText(r.first)],
["अंतिम उपयोग योग्य होस्ट", ipText(r.last)],
["उपयोग योग्य होस्ट", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "राशियाँ ऋणात्मक नहीं हो सकतीं।" }],
["tile_length", { min: 0, rangeMsg: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" }],
["tile_width", { min: 0, rangeMsg: "लंबाइयाँ शून्य से अधिक होनी चाहिए।" }],
["waste", { min: 0, max: 100, rangeMsg: "बर्बादी 0% और 100% के बीच होनी चाहिए।" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " टाइलें"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "के लिए " + fmtNum(r.area, 2) + " m² चाहिए " + r.tiles + " टाइलें, जो है " + r.boxes + " 10 के बॉक्स।"
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "ज़रूरी टाइलें: " + r.tiles;
ctx.legendB.textContent = "10 के बॉक्स: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500 टाइलों में से ज़रूरी टाइलें दिखाता बार");
renderTable(ctx.breakBody, [
["फर्श क्षेत्रफल", fmtNum(r.area, 2) + " m²"],
["एक टाइल का क्षेत्रफल", fmtNum(r.tileArea, 4) + " m²"],
["बर्बादी के बिना टाइलें", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["ज़रूरी टाइलें (आपका परिणाम)", "" + r.tiles],
["10 के बॉक्स चाहिए", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "वज़न 20 से 300 kg के बीच होना चाहिए।" }],
["activity", { min: 0, max: 5, rangeMsg: "गतिविधि प्रतिदिन 0 से 5 घंटे के बीच होनी चाहिए।" }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " लीटर"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "पर " + fmtNum(r.weight, 2) + " kg के साथ " + fmtNum(r.activity, 2) + " सक्रिय घंटे, लक्ष्य रखें " + fmtNum(r.litres, 1) + " लीटर पानी प्रतिदिन। यह केवल सामान्य मार्गदर्शन है, चिकित्सा सलाह नहीं।"
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "दैनिक सेवन: " + fmtNum(r.litres, 1) + " लीटर";
ctx.legendB.textContent = "मार्गदर्शन: अधिकतम प्रतिदिन लगभग 4 लीटर";
ctx.bar.setAttribute("aria-label", "4 लीटर में से दैनिक सेवन दिखाता बार");
renderTable(ctx.breakBody, [
["आधार राशि (प्रति kg 35 ml)", fmtNum(r.base, 2) + " लीटर"],
["गतिविधि के लिए अतिरिक्त (प्रति घंटा 400 ml)", fmtNum(r.extra, 2) + " लीटर"],
["दैनिक पानी सेवन (आपका परिणाम)", fmtNum(r.litres, 1) + " लीटर"],
["मिलीलीटर में", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "अवकाश ऋणात्मक नहीं हो सकते।" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "आरंभ तिथि अंत तिथि के बाद है।" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "अवकाश सीमा में व्यावसायिक दिनों से अधिक नहीं हो सकते।" };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " कार्य दिवस" : " कार्य दिवस"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "से " + fmtDate(r.start) + " तक " + fmtDate(r.end) + " हैं " + r.business + " " + pluralWord(r.business, "व्यावसायिक दिन", "व्यावसायिक दिन") + ", और के साथ " + r.holidays + " " + pluralWord(r.holidays, "सार्वजनिक अवकाश", "सार्वजनिक अवकाश") + " घटाने पर हैं " + r.working + " " + pluralWord(r.working, "कार्य दिवस", "कार्य दिवस") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "कार्य दिवस: " + r.working;
ctx.legendB.textContent = "अवकाशों से पहले व्यावसायिक दिन: " + r.business;
ctx.bar.setAttribute("aria-label", "व्यावसायिक दिनों में से कार्य दिवस दिखाता बार");
renderTable(ctx.breakBody, [
["आरंभ तिथि", fmtDate(r.start)],
["अंत तिथि", fmtDate(r.end)],
["कुल दिन (दोनों छोर गिने गए)", "" + r.total],
["सप्ताहांत के दिन", "" + r.weekend],
["व्यावसायिक दिन", "" + r.business],
["सार्वजनिक अवकाश", "" + r.holidays],
["कार्य दिवस (आपका परिणाम)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "कुत्ते की आयु (वर्ष)", min: 0, allowZero: false, max: 30 }
        ], "अपने कुत्ते की आयु वर्षों में डालें और मानव-वर्षों के बराबर मान यहाँ दिखेगा — कोई बटन दबाना नहीं है।");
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
          ? "लॉगरिदमिक सूत्र के अनुसार एक " + fmtSci(r.age) + "-वर्ष के कुत्ते की आयु लगभग " + fmtNum(r.log, 0) + " मानव वर्षों में। आकार तालिका देती है " + fmtNum(r.table, 0) + " के लिए " + r.size + " कुत्ता। पुराना “7 से गुणा करें” नियम कहेगा " + fmtNum(r.myth, 0) + " — यह एक मिथक है, क्योंकि कुत्ते अपने पहले दो वर्ष तेज़ी से पार करते हैं और फिर बहुत धीरे बूढ़े होते हैं।"
          : "एक पिल्ला " + fmtSci(r.age) + " वर्ष लगभग " + fmtNum(r.table, 0) + " मानव वर्षों में आकार तालिका के अनुसार (कुत्ते के जीवन का पहला वर्ष लगभग 15 मानव वर्ष होता है)। लॉगरिदमिक सूत्र केवल 1 वर्ष की आयु से लागू होता है। पुराना “7 से गुणा करें” नियम कहेगा " + fmtNum(r.myth, 0) + " — यह एक मिथक है, क्योंकि कुत्ते शुरुआत में उससे कहीं तेज़ी से परिपक्व होते हैं।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " मानव वर्ष",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "मानव वर्ष: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "कुत्ते के वर्ष: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "बार दिखाता है " + fmtNum(r.value, 0) + " 100 के पैमाने पर मानव वर्ष");
        var rows = [
          ["कुत्ते की आयु", fmtSci(r.age) + pluralWord(r.age, " वर्ष", " वर्ष")],
          ["मानव वर्ष, लॉगरिदमिक सूत्र (आपका परिणाम)", r.log !== null ? fmtNum(r.log, 0) : "1 वर्ष की आयु से लागू"],
          ["मानव वर्ष, आकार तालिका — छोटा कुत्ता", fmtNum(r.small, 0)],
          ["मानव वर्ष, आकार तालिका — मध्यम कुत्ता", fmtNum(r.medium, 0)],
          ["मानव वर्ष, आकार तालिका — बड़ा कुत्ता", fmtNum(r.large, 0)],
          ["पुराना 7-वर्ष का नियम (एक मिथक)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "ऊपर कोई तारीख चुनें और उस रात की चंद्र कला यहाँ दिखेगी — कोई बटन दबाना नहीं है।" };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "वह तारीख पढ़ी नहीं जा सकी। कृपया तारीख फिर से चुनें।" };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["नया चंद्र", "बढ़ता अर्धचंद्र", "पहली तिमाही", "बढ़ता उभरा चंद्र", "पूर्ण चंद्र", "घटता उभरा चंद्र", "अंतिम तिमाही", "घटता अर्धचंद्र"];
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
          sentenceText: "" + fmtDateLong(r.date) + " चंद्रमा एक " + r.name + ", " + fmtNum(r.age, 1) + " दिन उसके 29.53-दिन के चक्र में, और " + fmtNum(r.illum, 0) + "% प्रकाशित। अगला नया चंद्र " + fmtDateLong(r.nextNew) + " और अगला पूर्ण चंद्र " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "सूर्य द्वारा प्रकाशित: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "चंद्रमा की आयु: " + fmtNum(r.age, 1) + " दिन";
        ctx.bar.setAttribute("aria-label", "बार दिखाता है " + fmtNum(r.illum, 0) + " प्रतिशत चंद्रमा का प्रकाशित भाग");
        renderTable(ctx.breakBody, [
          ["चंद्र कला (आपका परिणाम)", r.name],
          ["प्रकाशित भाग", fmtNum(r.illum, 1) + "%"],
          ["चंद्रमा की आयु", fmtNum(r.age, 1) + " दिन"],
          ["अगला नया चंद्र", fmtDateLong(r.nextNew)],
          ["अगला पूर्ण चंद्र", fmtDateLong(r.nextFull)],
          ["जाँच की तारीख", fmtDateLong(r.date)]
        ]);
      }
    };

})();
