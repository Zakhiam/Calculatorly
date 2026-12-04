ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ημερομηνία έναρξης είναι μετά από ημερομηνία λήξης." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " εργάσιμη ημέρα" : " εργάσιμες ημέρες"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Από " + fmtDate(r.start) + " σε " + fmtDate(r.end) + " υπάρχουν " + r.total + " ημέρες συνολικά, " + r.weekend + " από αυτά Σαββατοκύριακο ημέρες, αφήνοντας " + r.business + " εργάσιμες ημέρες."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Εργάσιμες ημέρες: " + r.business;
ctx.legendB.textContent = "Σαββατοκύριακο ημέρες: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εργάσιμες ημέρες από το σύνολο ημέρες");
renderTable(ctx.breakBody, [
["Ημερομηνία έναρξης", fmtDate(r.start)],
["Ημερομηνία λήξης", fmtDate(r.end)],
["Σύνολο ημέρες (και τα δύο τελειώνει μετρήθηκε)", "" + r.total],
["Σαββατοκύριακο ημέρες", "" + r.weekend],
["Εργάσιμες ημέρες (το αποτέλεσμά σας)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Lengths πρέπει να είναι περισσότερο από μηδέν." }],
["width", { min: 0, rangeMsg: "Lengths πρέπει να είναι περισσότερο από μηδέν." }],
["depth", { min: 0, rangeMsg: "Lengths πρέπει να είναι περισσότερο από μηδέν." }],
["waste", { min: 0, max: 100, rangeMsg: "Σπατάλη πρέπει να είναι μεταξύ 0% και 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Lengths πρέπει να είναι περισσότερο από μηδέν." };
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
sentenceText: "Πλάκα ανάγκες " + fmtNum(r.withWaste, 2) + " m³ του σκυρόδεμα με σπατάλη περιλαμβάνεται, που είναι " + r.bags + " σακούλες του 25 kg και weighs " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Όγκος σε σειρά: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Όγκος χωρίς σπατάλη: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει όγκος σε σειρά από 5 κυβικά μέτρα");
renderTable(ctx.breakBody, [
["Όγκος χωρίς σπατάλη", fmtNum(r.vol, 2) + " m³"],
["Όγκος με σπατάλη (το αποτέλεσμά σας)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg σακούλες απαιτείται", "" + r.bags],
["Βάρος του σκυρόδεμα", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Που ημερομηνία δεν είναι valid. Χρησιμοποιήστε η ημερομηνία picker." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Στόχος ημερομηνία είναι στο παρελθόν." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " ημέρες, " + r.hours + " ώρες, " + r.minutes + " λεπτά, " + r.seconds + " δευτερόλεπτα";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Μέχρι " + fmtDate(r.target) + " υπάρχουν " + r.days + " ημέρες, " + r.hours + " ώρες, " + r.minutes + " λεπτά και " + r.seconds + " δευτερόλεπτα απομένει. Refresh η σελίδα σε update μετρήστε."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Ημέρες απομένει: " + r.days;
ctx.legendB.textContent = "Στόχος ημερομηνία: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ημέρες απομένει από τον χρόνο");
renderTable(ctx.breakBody, [
["Στόχος ημερομηνία", fmtDate(r.target)],
["Ημέρες απομένει", "" + r.days],
["Εβδομάδες απομένει", fmtNum(r.days / 7, 2)],
["Ώρες απομένει συνολικά", fmtNum(r.days * 24 + r.hours, 0)],
["Ώρα απομένει (το αποτέλεσμά σας)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Επιτόκια πρέπει να είναι μεταξύ 0% και 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Επιτόκια πρέπει να είναι μεταξύ 0% και 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Διάρκεια πρέπει να είναι μεταξύ 1 και 50 χρόνια." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Και τα δύο δάνεια κόστος το ίδιο: $" + fmtNum(r.fixedTotal, 2) + " συνολικά.";
if (r.fixedTotal < r.varTotal) return "Σταθερό είναι φθηνότερο από $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Κυμαινόμενο είναι φθηνότερο από $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σταθερό κόστη " + fmtMoney("USD", r.fixedTotal) + " συνολικά και κυμαινόμενο κόστη " + fmtMoney("USD", r.varTotal) + " συνολικά για " + r.months + " μήνες, αν κυμαινόμενο επιτόκιο ποτέ κινείται."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Σταθερό σύνολο: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Κυμαινόμενο σύνολο: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φθηνότερο σύνολο από το dearer σύνολο");
renderTable(ctx.breakBody, [
["Σταθερό μηνιαία δόση", fmtMoney("USD", r.fixedPay)],
["Κυμαινόμενο μηνιαία δόση", fmtMoney("USD", r.varPay)],
["Σταθερό συνολικό κόστος", fmtMoney("USD", r.fixedTotal)],
["Κυμαινόμενο συνολικό κόστος", fmtMoney("USD", r.varTotal)],
["Διαφορά (το αποτέλεσμά σας)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["costs", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["hours", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " ανά ώρα"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σε καλύπτει " + fmtMoney("USD", r.total) + " για " + fmtNum(r.hours, 2) + " χρεώσιμος ώρες, χρέωση " + fmtMoney("USD", r.rate) + " την ώρα."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Στόχος εισόδημα: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Επιχείρηση κόστη: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει στόχος εισόδημα από το ετησίως σύνολο σε καλύπτει");
renderTable(ctx.breakBody, [
["Στόχος ετήσιο εισόδημα", fmtMoney("USD", r.salary)],
["Ετησίως επιχείρηση κόστη", fmtMoney("USD", r.costs)],
["Ετησίως σύνολο σε καλύπτει", fmtMoney("USD", r.total)],
["Χρεώσιμος ώρες", fmtNum(r.hours, 2)],
["Ωριαία αμοιβή (το αποτέλεσμά σας)", fmtMoney("USD", r.rate) + " ανά ώρα"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["rate", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Η δόση ημερομηνία είναι πριν από πιθανή ημερομηνία τοκετού, έτσι όχι καθυστερημένα τόκος είναι οφειλόμενο." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " τιμολόγιο σε " + fmtNum(r.rate, 2) + "% τον χρόνο, πληρωμένος " + r.days + " ημέρες καθυστερημένα, owes " + fmtMoney("USD", r.interest) + " σε τόκος."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Ημέρες καθυστερημένα: " + r.days;
ctx.legendB.textContent = "Τόκος: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ημέρες καθυστερημένα από τον χρόνο");
renderTable(ctx.breakBody, [
["Τιμολόγιο ποσό", fmtMoney("USD", r.amount)],
["Ετησίως επιτόκιο", fmtNum(r.rate, 2) + "%"],
["Ημέρες καθυστερημένα", "" + r.days],
["Τόκος οφειλόμενο (το αποτέλεσμά σας)", fmtMoney("USD", r.interest)],
["Σύνολο σε αμοιβή (τιμολόγιο + τόκος)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["a_bonus", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["a_benefits", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["b_salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["b_bonus", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["b_benefits", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Και τα δύο προσφορές είναι ίσος: $" + fmtNum(r.aTotal, 2) + " κάθε.";
if (r.aTotal > r.bTotal) return "Προσφορά είναι καλύτερα από $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Προσφορά B είναι καλύτερα από $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Προσφορά είναι αξίζει $" + fmtNum(r.aTotal, 2) + " τον χρόνο και προσφορά B είναι αξίζει $" + fmtNum(r.bTotal, 2) + " τον χρόνο."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Προσφορά σύνολο: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Προσφορά B σύνολο: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καλύτερα προσφορά από το δύο σύνολα");
renderTable(ctx.breakBody, [
["Προσφορά : μισθός", fmtMoney("USD", r.a.a_salary)],
["Προσφορά : μπόνους + παροχές", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Προσφορά σύνολο (το αποτέλεσμά σας)", fmtMoney("USD", r.aTotal)],
["Προσφορά B: μισθός", fmtMoney("USD", r.b.b_salary)],
["Προσφορά B: μπόνους + παροχές", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Προσφορά B σύνολο", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["rate", { min: 0, max: 100, rangeMsg: "Επιτόκια πρέπει να είναι μεταξύ 0% και 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Διάρκεια πρέπει να είναι μεταξύ 1 και 50 χρόνια." }],
["extra", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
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
sentenceText: "Πληρώνοντας " + fmtMoney("USD", r.extra) + " επιπλέον τον μήνα εξοικονομεί " + fmtMoney("USD", r.saved) + " σε τόκος και τελειώνει το δάνειο " + r.monthsSaved + " μήνες νωρίς."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Τόκος εξοικονομήθηκε: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Τόκος χωρίς επιπλέον δόσεις: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ο τόκος εξοικονομήθηκε από το τόκος χωρίς επιπλέον δόσεις");
renderTable(ctx.breakBody, [
["Φυσιολογικός μηνιαία δόση", fmtMoney("USD", r.basePay)],
["Μήνες χωρίς επιπλέον δόσεις", "" + r.baseMonths],
["Τόκος χωρίς επιπλέον δόσεις", fmtMoney("USD", r.baseInterest)],
["Μήνες με επιπλέον δόσεις", "" + r.newMonths],
["Τόκος με επιπλέον δόσεις", fmtMoney("USD", r.newInterest)],
["Τόκος εξοικονομήθηκε (το αποτέλεσμά σας)", fmtMoney("USD", r.saved)],
["Μήνες εξοικονομήθηκε", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["hours", { min: 0, max: 168, rangeMsg: "Ώρες σε μία εβδομάδα πρέπει να είναι μεταξύ 0 και 168." }]]);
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
sent = "Στην Αυστραλία, " + fmtNum(r.otHours, 2) + " ώρες υπερωρίας αμοιβή " + fmtMoney("USD", r.pay) + ": το πρώτο " + fmtNum(first2, 2) + " ώρες σε " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") και το άλλο " + fmtNum(rest, 2) + " ώρες σε " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Στην Αυστραλία, " + fmtNum(r.otHours, 2) + " ώρες υπερωρίας σε " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") αμοιβή " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Στις ΗΠΑ, " + fmtNum(r.otHours, 2) + " ώρες υπερωρίας σε " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") αμοιβή " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Ώρες υπερωρίας: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Συνηθισμένος ώρες: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ώρες υπερωρίας από το ώρες υπολογίστηκε");
renderTable(ctx.breakBody, [
["Ωριαία αμοιβή", fmtMoney("USD", r.rate)],
["Υπερωρία επιτόκιο", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Σύνολο ώρες υπολογίστηκε", fmtNum(r.hours, 2)],
["Συνηθισμένος ώρες", fmtNum(r.ordinary, 2)],
["Ώρες υπερωρίας", fmtNum(r.otHours, 2)],
["Αμοιβή υπερωριών (το αποτέλεσμά σας)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["coats", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["coverage", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["waste", { min: 0, max: 100, rangeMsg: "Σπατάλη πρέπει να είναι μεταξύ 0% και 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " λίτρα"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Για " + fmtNum(r.area, 2) + " m² με " + fmtNum(r.coats, 2) + " στρώσεις χρειάζεστε " + fmtNum(r.litres, 2) + " λίτρα του μπογιά, που είναι " + r.tins + " κουτιά του 5 λίτρα."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Μπογιά απαιτείται: " + fmtNum(r.litres, 2) + " λίτρα";
ctx.legendB.textContent = "Κουτιά του 5 λίτρα: " + r.tins;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει λίτρα απαιτείται από 20 λίτρα");
renderTable(ctx.breakBody, [
["Τοίχος εμβαδόν", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Μπογιά για ένα στρώση", fmtNum(r.perCoat, 2) + " λίτρα"],
["Μπογιά απαιτείται (το αποτέλεσμά σας)", fmtNum(r.litres, 2) + " λίτρα"],
["5-λίτρο κουτιά απαιτείται", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["weeks", { min: 0, max: 52, rangeMsg: "Εβδομάδες του άδεια πρέπει να είναι μεταξύ 0 και 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Αμοιβή επιτόκιο δεν μπορεί να είναι περισσότερο από 100%." }]]);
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
sentenceText: "Εβδομαδιαία αμοιβή " + fmtMoney("USD", r.weekly) + " για " + fmtNum(r.weeks, 2) + " εβδομάδες σε " + fmtNum(r.payRate, 2) + "% δίνει " + fmtMoney("USD", r.total) + " για το άδεια."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Άδεια αμοιβή: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Ετησίως μισθός: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει άδεια αμοιβή από το ετησίως μισθός");
renderTable(ctx.breakBody, [
["Ετησίως μισθός", fmtMoney("USD", r.salary)],
["Εβδομαδιαία αμοιβή", fmtMoney("USD", r.weekly)],
["Εβδομάδες του άδεια", fmtNum(r.weeks, 2)],
["Αμοιβή επιτόκιο", fmtNum(r.payRate, 2) + "%"],
["Σύνολο άδεια αμοιβή (το αποτέλεσμά σας)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Που κωδικός είναι για 128 χαρακτήρες, που δεν μπορεί να είναι ελέγχθηκε εδώ." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Πολύ αδύναμος" : (entropy < 36 ? "Αδύναμος" : (entropy < 60 ? "Δίκαιος" : (entropy < 80 ? "Ισχυρός" : "Πολύ ισχυρός")));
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
sentenceText: "Αυτό κωδικός είναι " + r.band + " με " + r.bits + " bit του εντροπία. Αυτό ήταν ελέγχθηκε μόνο σε σας πρόγραμμα περιήγησης και ήταν ποτέ στάλθηκε οπουδήποτε."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Ισχύς: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Μήκος: " + r.length + " χαρακτήρες";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εντροπία από 128 bit");
renderTable(ctx.breakBody, [
["Κωδικός μήκος", "" + r.length + " χαρακτήρες"],
["Lowercase γράμματα (-z)", r.hasLower ? "Ναι (+26)" : "No"],
["Uppercase γράμματα (-Z)", r.hasUpper ? "Ναι (+26)" : "No"],
["Ψηφία (0-9)", r.hasDigit ? "Ναι (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ναι (+33)" : "No"],
["Χαρακτήρας ορίστε μέγεθος", "" + r.pool],
["Εντροπία (το αποτέλεσμά σας)", r.bits + " bit"],
["Εκτιμώμενο ώρα σε ρωγμή", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Το πρώτο ημέρα του τελευταία περίοδος δεν μπορεί να είναι στο μέλλον." };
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
sentenceText: "Εκτιμώμενο πιθανή ημερομηνία τοκετού είναι " + fmtDate(r.due) + ", 280 ημέρες μετά από το πρώτο ημέρα του τελευταία περίοδος. Αυτό είναι μόνο μια εκτίμηση, όχι ιατρική συμβουλή."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Πιθανή ημερομηνία τοκετού: " + fmtDate(r.due);
ctx.legendB.textContent = "Πρώτος ημέρα του τελευταία περίοδος: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εβδομάδες passed από 40 εβδομάδες");
renderTable(ctx.breakBody, [
["Πρώτος ημέρα του τελευταία περίοδος", fmtDate(r.lmp)],
["12 εβδομάδων σάρωση (σχετικά με)", fmtDate(r.scan12)],
["20 εβδομάδων σάρωση (σχετικά με)", fmtDate(r.scan20)],
["Πρώτος τρίμηνο τελειώνει (13 εβδομάδες, 6 ημέρες)", fmtDate(r.t1end)],
["Δευτερόλεπτο τρίμηνο τελειώνει (27 εβδομάδες, 6 ημέρες)", fmtDate(r.t2end)],
["Πλήρης διάρκεια (37 εβδομάδες)", fmtDate(r.fullTerm)],
["Εκτιμώμενο πιθανή ημερομηνία τοκετού (το αποτέλεσμά σας)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["worked", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["year_days", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Ημέρες υπολογίστηκε δεν μπορεί να είναι περισσότερο από εργάσιμες ημέρες στο χρόνος." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " ημέρες"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Με " + fmtNum(r.worked, 2) + " του " + fmtNum(r.yearDays, 2) + " εργάσιμες ημέρες έγινε, εσείς έχετε κερδήθηκε " + fmtNum(r.earned, 2) + " ημέρες του σας " + fmtNum(r.allowance, 2) + "-ημέρα επίδομα."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Ημέρες κερδήθηκε: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Ημέρες ακόμα σε κερδίστε: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ημέρες κερδήθηκε από το ετησίως επίδομα");
renderTable(ctx.breakBody, [
["Ετησίως επίδομα", fmtNum(r.allowance, 2) + " ημέρες"],
["Εργάσιμες ημέρες έγινε", fmtNum(r.worked, 2)],
["Εργάσιμες ημέρες στο χρόνος", fmtNum(r.yearDays, 2)],
["Ημέρες κερδήθηκε (το αποτέλεσμά σας)", fmtNum(r.earned, 2) + " ημέρες"],
["Ημέρες ακόμα σε κερδίστε", fmtNum(r.allowance - r.earned, 2) + " ημέρες"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Ηλικία πρέπει να είναι μεταξύ 16 και 100." }],
["years", { min: 0, max: 60, rangeMsg: "Χρόνια του υπηρεσία πρέπει να είναι μεταξύ 0 και 60." }],
["weekly_pay", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Νόμιμη αποζημίωση απόλυσης ανάγκες τουλάχιστον 2 πλήρης χρόνια του υπηρεσία." };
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
sentenceText: fmtNum(r.weeks, 2) + " εβδομάδες του αμοιβή σε " + fmtMoney("GBP", r.capped) + " την εβδομάδα δίνει νόμιμη αποζημίωση απόλυσης του " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Εβδομάδες του αμοιβή: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Τα περισσότερα anyone μπορεί πάρτε: 30 εβδομάδες";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εβδομάδες του αμοιβή από το 30 εβδομάδων μέγιστο");
renderTable(ctx.breakBody, [
["Χρόνια κάτω από 22 (0.5 εβδομάδα κάθε)", "" + r.under22],
["Χρόνια ηλικίας 22 σε 40 (1 εβδομάδα κάθε)", "" + r.mid],
["Χρόνια ηλικίας 41 ή για (1.5 εβδομάδες κάθε)", "" + r.over41],
["Σύνολο εβδομάδες του αμοιβή", fmtNum(r.weeks, 2)],
["Εβδομαδιαία αμοιβή χρησιμοποιείται (με ανώτατο όριο σε £751.00)", fmtMoney("GBP", r.capped)],
["Νόμιμη αποζημίωση απόλυσης (το αποτέλεσμά σας)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["ΗΠΑ", "$", us], ["Αυστραλία", "A$", au], ["Καναδάς", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σε " + fmtNum(r.salary, 2) + " σε κάθε νόμισμα, το Ηνωμένο Βασίλειο αφήνει £" + fmtNum(r.uk, 2) + ", οι ΗΠΑ αφήνει $" + fmtNum(r.us, 2) + ", Αυστραλία αφήνει A$" + fmtNum(r.au, 2) + " και Καναδάς αφήνει C$" + fmtNum(r.ca, 2) + ". Αυτό είναι μόνο μια εκτίμηση, όχι επαγγελματική συμβουλή."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Καλύτερος καθαρός: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Μικτός μισθός: " + fmtNum(r.salary, 2) + " σε κάθε νόμισμα";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καλύτερος καθαρός μισθός από το μικτός μισθός");
renderTable(ctx.breakBody, [
["Ηνωμένο Βασίλειο καθαρός μισθός", "£" + fmtNum(r.uk, 2)],
["ΗΠΑ καθαρός μισθός", "$" + fmtNum(r.us, 2)],
["Αυστραλία καθαρός μισθός", "A$" + fmtNum(r.au, 2)],
["Καναδάς καθαρός μισθός", "C$" + fmtNum(r.ca, 2)],
["Υψηλότερος καθαρός (το αποτέλεσμά σας)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["sacrifice", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Θυσιασμένος ποσό δεν μπορεί να είναι περισσότερο από ο μισθός." };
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
sentenceText: "Sacrificing " + fmtMoney("AUD", r.sacrifice) + " εξοικονομεί " + fmtMoney("AUD", r.saved) + " σε φόρος; ο καθαρός μισθός πέφτει σε " + fmtMoney("AUD", r.takeAfter) + " και " + fmtMoney("AUD", r.superIn) + " πηγαίνει σε συνταξιοδοτικό."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Φόρος που εξοικονομήθηκε: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Θυσιασμένος: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ο φόρος εξοικονομήθηκε από το ποσό θυσιασμένος");
renderTable(ctx.breakBody, [
["Φόρος στο πλήρης μισθός", fmtMoney("AUD", r.taxBefore)],
["Φόρος μετά από θυσία", fmtMoney("AUD", r.taxAfter)],
["Φόρος που εξοικονομήθηκε (το αποτέλεσμά σας)", fmtMoney("AUD", r.saved)],
["Καθαρός μισθός πριν από", fmtMoney("AUD", r.takeBefore)],
["Καθαρός μισθός μετά από", fmtMoney("AUD", r.takeAfter)],
["Ποσό σε συνταξιοδοτικό (μετά από 15% ταμείο φόρος)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["sacrifice", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Θυσιασμένος ποσό δεν μπορεί να είναι περισσότερο από ο μισθός." };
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
sentenceText: "Sacrificing " + fmtMoney("GBP", r.sacrifice) + " εξοικονομεί " + fmtMoney("GBP", r.saved) + " σε φόρος και εθνική ασφάλιση; ο καθαρός μισθός πέφτει σε " + fmtMoney("GBP", r.takeAfter) + " και " + fmtMoney("GBP", r.sacrifice) + " πηγαίνει σε σας σύνταξη."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Φόρος και εθνική ασφάλιση εξοικονομήθηκε: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Θυσιασμένος: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει αποταμίευση από το ποσό θυσιασμένος");
renderTable(ctx.breakBody, [
["Φόρος εισοδήματος πριν από", fmtMoney("GBP", r.taxBefore)],
["Εθνική ασφάλιση πριν από", fmtMoney("GBP", r.niBefore)],
["Φόρος εισοδήματος μετά από", fmtMoney("GBP", r.taxAfter)],
["Εθνική ασφάλιση μετά από", fmtMoney("GBP", r.niAfter)],
["Σύνολο εξοικονομήθηκε (το αποτέλεσμά σας)", fmtMoney("GBP", r.saved)],
["Καθαρός μισθός μετά από", fmtMoney("GBP", r.takeAfter)],
["Ποσό στη σύνταξη", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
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
sentenceText: "Σε " + fmtMoney("USD", r.price) + " purchase σε " + r.name + " βάση φόρος πωλήσεων είναι " + fmtMoney("USD", r.tax) + ", ώστε το σύνολο είναι " + fmtMoney("USD", r.price + r.tax) + ". Κομητεία και πόλη φόρος μπορεί προσθέστε περισσότερο."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Βάση φόρος πωλήσεων: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Τιμή πριν από φόρος: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει βάση φόρος πωλήσεων από το σύνολο σε αμοιβή");
renderTable(ctx.breakBody, [
["Τιμή πριν από φόρος", fmtMoney("USD", r.price)],
["Βάση επιτόκιο σε " + r.name, fmtNum(r.rate, 3) + "%"],
["Βάση φόρος πωλήσεων (το αποτέλεσμά σας)", fmtMoney("USD", r.tax)],
["Σύνολο σε αμοιβή", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Επιτόκια πρέπει να είναι μεταξύ 0% και 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Επιτόκια πρέπει να είναι μεταξύ 0% και 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Μήνες πρέπει να είναι μεταξύ 1 και 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Και τα δύο choices είναι ίσος: $" + fmtNum(r.loanSaved, 2) + " gained είτε τρόπος.";
if (r.loanSaved > r.savInt) return "Πληρώνοντας το δάνειο κερδίζει από $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Αποταμίευση κερδίζει από $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Για " + r.months + " μήνες, πληρώνοντας το δάνειο εξοικονομεί " + fmtMoney("USD", r.loanSaved) + " σε τόκος και αποταμίευση κερδίζει " + fmtMoney("USD", r.savInt) + " σε τόκος."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Δάνειο τόκος εξοικονομήθηκε: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Αποταμίευση τόκος κερδήθηκε: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει winning επιλογή από το δύο gains");
renderTable(ctx.breakBody, [
["Μηνιαίως ποσό", fmtMoney("USD", r.amount)],
["Μήνες σε σύγκριση", "" + r.months],
["Δάνειο τόκος εξοικονομήθηκε", fmtMoney("USD", r.loanSaved)],
["Αποταμίευση τόκος κερδήθηκε", fmtMoney("USD", r.savInt)],
["Winner (το αποτέλεσμά σας)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Ώρες δεν μπορεί να είναι αρνητικό." }],
["day_rate", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["night_hours", { min: 0, rangeMsg: "Ώρες δεν μπορεί να είναι αρνητικό." }],
["night_rate", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["weekend_hours", { min: 0, rangeMsg: "Ώρες δεν μπορεί να είναι αρνητικό." }],
["weekend_rate", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }]]);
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
sentenceText: "Ημέρα αμοιβή " + fmtMoney("USD", r.day) + " + νυχτερινή αμοιβή " + fmtMoney("USD", r.night) + " + αμοιβή Σαββατοκύριακου " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " για το βάρδια."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Ημέρα αμοιβή: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Νύχτα + αμοιβή Σαββατοκύριακου: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει η ημέρα αμοιβή από το σύνολο βάρδια αμοιβή");
renderTable(ctx.breakBody, [
["Ημέρα αμοιβή (" + fmtNum(r.v.day_hours, 2) + " ώρες)", fmtMoney("USD", r.day)],
["Νυχτερινή αμοιβή (" + fmtNum(r.v.night_hours, 2) + " ώρες)", fmtMoney("USD", r.night)],
["Αμοιβή Σαββατοκύριακου (" + fmtNum(r.v.weekend_hours, 2) + " ώρες)", fmtMoney("USD", r.weekend)],
["Σύνολο αμοιβή (το αποτέλεσμά σας)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Που ώρα αφύπνισης δεν είναι valid. Χρησιμοποιήστε ώρες και λεπτά." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Λεπτά σε πτώση κοιμισμένος πρέπει να είναι μεταξύ 0 και 120." }]]);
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
sentenceText: "Σε ξύπνημα σε " + r.wake + " μετά από 5 κύκλοι ύπνου του 90 λεπτά, πηγαίνετε σε ύπνος σε " + r.bed[5] + ". Για 6 κύκλοι πηγαίνετε σε ύπνος σε " + r.bed[6] + ", και για 4 κύκλοι σε " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Καλύτερος ώρα ύπνου (5 κύκλοι, 7.5 ώρες): " + r.bed[5];
ctx.legendB.textContent = "6 κύκλοι (9 ώρες): " + r.bed[6] + "  | 4 κύκλοι (6 ώρες): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει 7.5 ώρες του ύπνος από 9 ώρες");
renderTable(ctx.breakBody, [
["Ώρα αφύπνισης", r.wake],
["Λεπτά σε πτώση κοιμισμένος", "" + Math.round(r.fall)],
["Ώρα ύπνου για 6 κύκλοι (9 ώρες)", r.bed[6]],
["Ώρα ύπνου για 5 κύκλοι (7.5 ώρες, το αποτέλεσμά σας)", r.bed[5]],
["Ώρα ύπνου για 4 κύκλοι (6 ώρες)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Βήματα πρέπει να είναι μεταξύ 0 και 100,000 την ημέρα." }],
["weight", { min: 20, max: 300, rangeMsg: "Βάρος πρέπει να είναι μεταξύ 20 και 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " θερμίδες"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " βήματα σε " + fmtNum(r.weight, 2) + " kg κάψιμο σχετικά με " + r.kcal + " θερμίδες. Αυτό είναι γενικός οδηγός μόνο, όχι ιατρική συμβουλή."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Θερμίδες καμμένος: " + r.kcal;
ctx.legendB.textContent = "Βήματα: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει βήματα από 10,000 βήματα");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Σώμα βάρος", fmtNum(r.weight, 2) + " kg"],
["Θερμίδες για 5,000 βήματα", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Θερμίδες για 10,000 βήματα", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Θερμίδες για 15,000 βήματα", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Θερμίδες καμμένος (το αποτέλεσμά σας)", r.kcal + " θερμίδες"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Αυτό είναι δεν valid IPv4 διεύθυνση. Χρησιμοποιήστε τέσσερα αριθμοί από 0 σε 255, separated από dots." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Αυτό είναι δεν valid IPv4 διεύθυνση. Χρησιμοποιήστε τέσσερα αριθμοί από 0 σε 255, separated από dots." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Αυτό είναι δεν valid IPv4 διεύθυνση. Χρησιμοποιήστε τέσσερα αριθμοί από 0 σε 255, separated από dots." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Πρόθεμα μήκος πρέπει να είναι από 0 σε 32." }]]);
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
sentenceText: "Δίκτυο " + ipText(r.network) + ", εκπομπή " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " χρησιμοποιήσιμο κεντρικοί υπολογιστές."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Δίκτυο: " + ipText(r.network);
ctx.legendB.textContent = "Εκπομπή: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει πρόθεμα μήκος από 32 bit");
renderTable(ctx.breakBody, [
["Διεύθυνση given", r.ip],
["Υποδίκτυο μάσκα", ipText(r.mask)],
["Δίκτυο διεύθυνση (το αποτέλεσμά σας)", ipText(r.network) + "/" + r.prefix],
["Εκπομπή διεύθυνση", ipText(r.broadcast)],
["Πρώτος χρησιμοποιήσιμο κεντρικός υπολογιστής", ipText(r.first)],
["Τελευταίος χρησιμοποιήσιμο κεντρικός υπολογιστής", ipText(r.last)],
["Χρησιμοποιήσιμο κεντρικοί υπολογιστές", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Ποσά δεν μπορεί να είναι αρνητικό." }],
["tile_length", { min: 0, rangeMsg: "Lengths πρέπει να είναι περισσότερο από μηδέν." }],
["tile_width", { min: 0, rangeMsg: "Lengths πρέπει να είναι περισσότερο από μηδέν." }],
["waste", { min: 0, max: 100, rangeMsg: "Σπατάλη πρέπει να είναι μεταξύ 0% και 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " πλακάκια"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Για " + fmtNum(r.area, 2) + " m² χρειάζεστε " + r.tiles + " πλακάκια, που είναι " + r.boxes + " κουτιά του 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Πλακάκια απαιτείται: " + r.tiles;
ctx.legendB.textContent = "Κουτιά του 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει πλακάκια απαιτείται από 500 πλακάκια");
renderTable(ctx.breakBody, [
["Δάπεδο εμβαδόν", fmtNum(r.area, 2) + " m²"],
["Εμβαδόν του ένα πλακάκι", fmtNum(r.tileArea, 4) + " m²"],
["Πλακάκια χωρίς σπατάλη", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Πλακάκια απαιτείται (το αποτέλεσμά σας)", "" + r.tiles],
["Κουτιά του 10 απαιτείται", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Βάρος πρέπει να είναι μεταξύ 20 και 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Δραστηριότητα πρέπει να είναι μεταξύ 0 και 5 ώρες την ημέρα." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " λίτρα"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σε " + fmtNum(r.weight, 2) + " kg με " + fmtNum(r.activity, 2) + " ενεργός ώρες, aim για " + fmtNum(r.litres, 1) + " λίτρα του νερό την ημέρα. Αυτό είναι γενικός οδηγός μόνο, όχι ιατρική συμβουλή."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Ημερησίως intake: " + fmtNum(r.litres, 1) + " λίτρα";
ctx.legendB.textContent = "Οδηγός: σχετικά με 4 λίτρα την ημέρα το πολύ";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ημερησίως intake από 4 λίτρα");
renderTable(ctx.breakBody, [
["Βάση ποσό (35 ml ανά kg)", fmtNum(r.base, 2) + " λίτρα"],
["Επιπλέον για δραστηριότητα (400 ml ανά ώρα)", fmtNum(r.extra, 2) + " λίτρα"],
["Ημερησίως πρόσληψη νερού (το αποτέλεσμά σας)", fmtNum(r.litres, 1) + " λίτρα"],
["Σε χιλιοστόλιτρα", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Αργίες δεν μπορεί να είναι αρνητικό." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ημερομηνία έναρξης είναι μετά από ημερομηνία λήξης." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Αργίες δεν μπορεί να είναι περισσότερο από εργάσιμες ημέρες στο εύρος." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " εργάσιμη ημέρα" : " εργάσιμες ημέρες"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Από " + fmtDate(r.start) + " σε " + fmtDate(r.end) + " υπάρχουν " + r.business + " " + pluralWord(r.business, "εργάσιμη ημέρα", "εργάσιμες ημέρες") + ", και με " + r.holidays + " " + pluralWord(r.holidays, "δημόσιος αργία", "δημόσιες αργίες") + " αφαιρείται υπάρχουν " + r.working + " " + pluralWord(r.working, "εργάσιμη ημέρα", "εργάσιμες ημέρες") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Εργάσιμες ημέρες: " + r.working;
ctx.legendB.textContent = "Εργάσιμες ημέρες πριν από αργίες: " + r.business;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εργάσιμες ημέρες από το εργάσιμες ημέρες");
renderTable(ctx.breakBody, [
["Ημερομηνία έναρξης", fmtDate(r.start)],
["Ημερομηνία λήξης", fmtDate(r.end)],
["Σύνολο ημέρες (και τα δύο τελειώνει μετρήθηκε)", "" + r.total],
["Σαββατοκύριακο ημέρες", "" + r.weekend],
["Εργάσιμες ημέρες", "" + r.business],
["Δημόσιες αργίες", "" + r.holidays],
["Εργάσιμες ημέρες (το αποτέλεσμά σας)", "" + r.working]
]);
}
};

var EL_MONTHS_GEN_S3 = ["Ιανουαρίου", "Φεβρουαρίου", "Μαρτίου", "Απριλίου", "Μαΐου", "Ιουνίου",
      "Ιουλίου", "Αυγούστου", "Σεπτεμβρίου", "Οκτωβρίου", "Νοεμβρίου", "Δεκεμβρίου"];
    function fmtDateEl(d) {
      return d.getUTCDate() + " " + EL_MONTHS_GEN_S3[d.getUTCMonth()] + " " + d.getUTCFullYear();
    }


    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Ηλικία σκύλου (έτη)", min: 0, allowZero: false, max: 30 }
        ], "Πληκτρολογήστε την ηλικία του σκύλου σας σε έτη και το αντίστοιχο σε ανθρώπινα έτη εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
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
          ? "Σύμφωνα με τον λογαριθμικό τύπο, ένας σκύλος " + fmtSci(r.age) + " ετών είναι περίπου " + fmtNum(r.log, 0) + " σε ανθρώπινα έτη. Ο πίνακας μεγέθους δίνει " + fmtNum(r.table, 0) + " για έναν " + (r.size === "small" ? "μικρό" : r.size === "large" ? "μεγάλο" : "μεσαίο") + " σκύλο. Ο παλιός κανόνας «πολλαπλασιασμός επί 7» θα έλεγε " + fmtNum(r.myth, 0) + " — είναι μύθος, επειδή οι σκύλοι περνούν γρήγορα τα δύο πρώτα τους χρόνια και μετά γερνούν πολύ πιο αργά."
          : "Ένα κουτάβι " + fmtSci(r.age) + " ετών είναι περίπου " + fmtNum(r.table, 0) + " σε ανθρώπινα έτη σύμφωνα με τον πίνακα μεγέθους (το πρώτο έτος της ζωής ενός σκύλου είναι περίπου 15 ανθρώπινα έτη). Ο λογαριθμικός τύπος ισχύει μόνο από το 1 έτος και πάνω. Ο παλιός κανόνας «πολλαπλασιασμός επί 7» θα έλεγε " + fmtNum(r.myth, 0) + " — είναι μύθος, επειδή οι σκύλοι ωριμάζουν πολύ γρηγορότερα στην αρχή.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " ανθρώπινα έτη",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Ανθρώπινα έτη: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Έτη σκύλου: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει " + fmtNum(r.value, 0) + " ανθρώπινα έτη σε κλίμακα έως 100");
        var rows = [
          ["Ηλικία σκύλου", fmtSci(r.age) + pluralWord(r.age, " έτος", " έτη")],
          ["Ανθρώπινα έτη, λογαριθμικός τύπος (το αποτέλεσμά σας)", r.log !== null ? fmtNum(r.log, 0) : "Ισχύει από το 1 έτος και πάνω"],
          ["Ανθρώπινα έτη, πίνακας μεγέθους — μικρός σκύλος", fmtNum(r.small, 0)],
          ["Ανθρώπινα έτη, πίνακας μεγέθους — μεσαίος σκύλος", fmtNum(r.medium, 0)],
          ["Ανθρώπινα έτη, πίνακας μεγέθους — μεγάλος σκύλος", fmtNum(r.large, 0)],
          ["Ο παλιός κανόνας των 7 ετών (μύθος)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Επιλέξτε μια ημερομηνία παραπάνω και η φάση της σελήνης για εκείνη τη νύχτα εμφανίζεται εδώ — χωρίς κουμπί για πάτημα." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Αυτή η ημερομηνία δεν ήταν δυνατό να διαβαστεί. Επιλέξτε ξανά την ημερομηνία." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Νέα Σελήνη", "Αύξουσα Ημισέληνος", "Πρώτο Τέταρτο", "Αύξων Αμφίκυρτος", "Πανσέληνος", "Φθίνων Αμφίκυρτος", "Τελευταίο Τέταρτο", "Φθίνουσα Ημισέληνος"];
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
          sentenceText: "Στις " + fmtDateEl(r.date) + " η φάση της σελήνης είναι " + r.name + ", " + fmtNum(r.age, 1) + " ημέρες μέσα στον κύκλο της των 29,53 ημερών και φωτισμένη κατά " + fmtNum(r.illum, 0) + "%. Η επόμενη νέα σελήνη είναι στις " + fmtDateEl(r.nextNew) + " και η επόμενη πανσέληνος στις " + fmtDateEl(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Φωτισμένη από τον ήλιο: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Ηλικία σελήνης: " + fmtNum(r.age, 1) + " ημέρες";
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει το " + fmtNum(r.illum, 0) + " τοις εκατό της σελήνης φωτισμένο");
        renderTable(ctx.breakBody, [
          ["Φάση σελήνης (το αποτέλεσμά σας)", r.name],
          ["Φωτισμός", fmtNum(r.illum, 1) + "%"],
          ["Ηλικία σελήνης", fmtNum(r.age, 1) + " ημέρες"],
          ["Επόμενη νέα σελήνη", fmtDateEl(r.nextNew)],
          ["Επόμενη πανσέληνος", fmtDateEl(r.nextFull)],
          ["Ημερομηνία ελέγχου", fmtDateEl(r.date)]
        ]);
      }
    };

