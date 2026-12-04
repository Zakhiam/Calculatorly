ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ang petsa ng pagsisimula ay pagkatapos ng petsa ng pagtatapos." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " araw ng negosyo" : " mga araw ng negosyo"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mula sa " + fmtDate(r.start) + " sa " + fmtDate(r.end) + " mayroong " + r.total + " araw sa kabuuan, " + r.weekend + " sa mga ito ay mga araw ng weekend, na nag-iiwan ng " + r.business + " mga araw ng negosyo."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Mga araw ng negosyo: " + r.business;
ctx.legendB.textContent = "Mga araw ng weekend: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga araw ng negosyo mula sa kabuuang araw");
renderTable(ctx.breakBody, [
["Petsa ng pagsisimula", fmtDate(r.start)],
["Petsa ng pagtatapos", fmtDate(r.end)],
["Kabuuang araw (binilang ang magkabilang dulo)", "" + r.total],
["Mga araw ng weekend", "" + r.weekend],
["Mga araw ng negosyo (ang iyong resulta)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Ang mga haba ay dapat higit sa zero." }],
["width", { min: 0, rangeMsg: "Ang mga haba ay dapat higit sa zero." }],
["depth", { min: 0, rangeMsg: "Ang mga haba ay dapat higit sa zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Ang waste ay dapat nasa pagitan ng 0% at 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Ang mga haba ay dapat higit sa zero." };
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
sentenceText: "Kailangan ng slab ng " + fmtNum(r.withWaste, 2) + " m³ ng kongkreto kasama ang waste, na " + r.bags + " bag na 25 kg at tumitimbang ng " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volume na o-orderin: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume nang walang waste: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng volume na o-orderin mula sa 5 cubic metres");
renderTable(ctx.breakBody, [
["Volume nang walang waste", fmtNum(r.vol, 2) + " m³"],
["Volume na may waste (ang iyong resulta)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg na bag ang kailangan", "" + r.bags],
["Timbang ng kongkreto", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Hindi wasto ang petsang iyon. Gamitin ang date picker." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Ang target date ay nasa nakaraan." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " araw, " + r.hours + " oras, " + r.minutes + " minuto, " + r.seconds + " segundo";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Hanggang " + fmtDate(r.target) + " mayroong " + r.days + " araw, " + r.hours + " oras, " + r.minutes + " minuto at " + r.seconds + " segundo ang natitira. I-refresh ang page para i-update ang bilang."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Mga araw na natitira: " + r.days;
ctx.legendB.textContent = "Target date: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga araw na natitira mula sa isang taon");
renderTable(ctx.breakBody, [
["Target date", fmtDate(r.target)],
["Mga araw na natitira", "" + r.days],
["Mga linggong natitira", fmtNum(r.days / 7, 2)],
["Kabuuang oras na natitira", fmtNum(r.days * 24 + r.hours, 0)],
["Oras na natitira (ang iyong resulta)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Ang mga rate ay dapat nasa pagitan ng 0% at 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Ang mga rate ay dapat nasa pagitan ng 0% at 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Ang term ay dapat nasa pagitan ng 1 at 50 taon." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Pareho ang gastos ng parehong pautang: $" + fmtNum(r.fixedTotal, 2) + " sa kabuuan.";
if (r.fixedTotal < r.varTotal) return "Mas mura ang Fixed ng $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Mas mura ang Variable ng $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mga fixed costs " + fmtMoney("USD", r.fixedTotal) + " sa kabuuan at variable costs " + fmtMoney("USD", r.varTotal) + " sa kabuuan sa loob ng " + r.months + " buwan, kung hindi kailanman gumalaw ang variable rate."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Fixed total: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Variable total: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas murang kabuuan mula sa mas mahal na kabuuan");
renderTable(ctx.breakBody, [
["Fixed monthly payment", fmtMoney("USD", r.fixedPay)],
["Variable monthly payment", fmtMoney("USD", r.varPay)],
["Fixed total cost", fmtMoney("USD", r.fixedTotal)],
["Variable total cost", fmtMoney("USD", r.varTotal)],
["Pagkakaiba (ang iyong resulta)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["costs", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["hours", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " kada oras"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para masakop ang " + fmtMoney("USD", r.total) + " sa loob ng " + fmtNum(r.hours, 2) + " billable hours, singilin ng " + fmtMoney("USD", r.rate) + " kada oras."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Target income: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Mga gastos sa negosyo: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng target income mula sa taunang kabuuang sasakupin");
renderTable(ctx.breakBody, [
["Target yearly income", fmtMoney("USD", r.salary)],
["Taunang business costs", fmtMoney("USD", r.costs)],
["Taunang kabuuang sasakupin", fmtMoney("USD", r.total)],
["Billable hours", fmtNum(r.hours, 2)],
["Hourly rate (ang iyong resulta)", fmtMoney("USD", r.rate) + " kada oras"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["rate", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Ang petsa ng bayad ay bago ang due date, kaya walang late interest na dapat bayaran." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " invoice sa " + fmtNum(r.rate, 2) + "% sa isang taon, binayaran " + r.days + " araw na huli, may utang na " + fmtMoney("USD", r.interest) + " sa interes."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Mga araw na huli: " + r.days;
ctx.legendB.textContent = "Interes: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga araw na huli mula sa isang taon");
renderTable(ctx.breakBody, [
["Halaga ng invoice", fmtMoney("USD", r.amount)],
["Taunang interest rate", fmtNum(r.rate, 2) + "%"],
["Mga araw na huli", "" + r.days],
["Interes na utang (ang iyong resulta)", fmtMoney("USD", r.interest)],
["Kabuuang babayaran (invoice + interes)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["a_bonus", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["a_benefits", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["b_salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["b_bonus", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["b_benefits", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Pareho ang parehong alok: $" + fmtNum(r.aTotal, 2) + " bawat isa.";
if (r.aTotal > r.bTotal) return "Mas mainam ang Alok A ng $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Mas mainam ang Alok B ng $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ang Offer A ay nagkakahalaga ng $" + fmtNum(r.aTotal, 2) + " sa isang taon at ang Offer B ay nagkakahalaga ng $" + fmtNum(r.bTotal, 2) + " sa isang taon."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Kabuuang Offer A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Kabuuang Offer B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas mahusay na offer mula sa dalawang kabuuan");
renderTable(ctx.breakBody, [
["Offer A: sahod", fmtMoney("USD", r.a.a_salary)],
["Offer A: bonus + benefits", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Kabuuang Offer A (ang iyong resulta)", fmtMoney("USD", r.aTotal)],
["Offer B: sahod", fmtMoney("USD", r.b.b_salary)],
["Offer B: bonus + benefits", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Kabuuang Offer B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["rate", { min: 0, max: 100, rangeMsg: "Ang mga rate ay dapat nasa pagitan ng 0% at 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Ang term ay dapat nasa pagitan ng 1 at 50 taon." }],
["extra", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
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
sentenceText: "Pagbabayad ng " + fmtMoney("USD", r.extra) + " sobra sa isang buwan ay nakakatipid ng " + fmtMoney("USD", r.saved) + " sa interes at tinatapos ang loan " + r.monthsSaved + " buwan nang mas maaga."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Interes na natipid: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Interes nang walang extra payments: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng interes na natipid mula sa interes nang walang extra payments");
renderTable(ctx.breakBody, [
["Karaniwang buwanang bayad", fmtMoney("USD", r.basePay)],
["Mga buwan nang walang extra payments", "" + r.baseMonths],
["Interes nang walang extra payments", fmtMoney("USD", r.baseInterest)],
["Mga buwan na may extra payments", "" + r.newMonths],
["Interes na may extra payments", fmtMoney("USD", r.newInterest)],
["Interes na natipid (ang iyong resulta)", fmtMoney("USD", r.saved)],
["Mga buwang natipid", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["hours", { min: 0, max: 168, rangeMsg: "Ang mga oras sa isang linggo ay dapat nasa pagitan ng 0 at 168." }]]);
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
sent = "Sa Australia, " + fmtNum(r.otHours, 2) + " ang overtime hours ay nagbabayad ng " + fmtMoney("USD", r.pay) + ": ang unang " + fmtNum(first2, 2) + " oras sa " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") at ang isa pa " + fmtNum(rest, 2) + " oras sa " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Sa Australia, " + fmtNum(r.otHours, 2) + " overtime hours sa " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") magbayad ng " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Sa USA, " + fmtNum(r.otHours, 2) + " overtime hours sa " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") magbayad ng " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Overtime hours: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Ordinary hours: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng overtime hours mula sa mga oras na nagtrabaho");
renderTable(ctx.breakBody, [
["Hourly rate", fmtMoney("USD", r.rate)],
["Overtime rate", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Kabuuang oras na nagtrabaho", fmtNum(r.hours, 2)],
["Ordinary hours", fmtNum(r.ordinary, 2)],
["Overtime hours", fmtNum(r.otHours, 2)],
["Overtime pay (ang iyong resulta)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["coats", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["coverage", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["waste", { min: 0, max: 100, rangeMsg: "Ang waste ay dapat nasa pagitan ng 0% at 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litro"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para sa " + fmtNum(r.area, 2) + " m² na may " + fmtNum(r.coats, 2) + " coat na kailangan mo " + fmtNum(r.litres, 2) + " litro ng pintura, na " + r.tins + " lata na 5 litro."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Pinturang kailangan: " + fmtNum(r.litres, 2) + " litro";
ctx.legendB.textContent = "Mga lata na 5 litro: " + r.tins;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga litrong kailangan mula sa 20 litro");
renderTable(ctx.breakBody, [
["Wall area", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Pintura para sa isang coat", fmtNum(r.perCoat, 2) + " litro"],
["Pinturang kailangan (ang iyong resulta)", fmtNum(r.litres, 2) + " litro"],
["5-litre na lata ang kailangan", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["weeks", { min: 0, max: 52, rangeMsg: "Ang mga linggo ng leave ay dapat nasa pagitan ng 0 at 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Hindi maaaring higit sa 100% ang pay rate." }]]);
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
sentenceText: "Lingguhang sahod " + fmtMoney("USD", r.weekly) + " para sa " + fmtNum(r.weeks, 2) + " linggo sa " + fmtNum(r.payRate, 2) + "% ay nagbibigay ng " + fmtMoney("USD", r.total) + " para sa leave."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Leave pay: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Taunang sahod: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng leave pay mula sa taunang sahod");
renderTable(ctx.breakBody, [
["Taunang sahod", fmtMoney("USD", r.salary)],
["Lingguhang sahod", fmtMoney("USD", r.weekly)],
["Mga linggo ng leave", fmtNum(r.weeks, 2)],
["Pay rate", fmtNum(r.payRate, 2) + "%"],
["Kabuuang leave pay (ang iyong resulta)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Ang password na iyan ay mahigit sa 128 character, na hindi masusuri dito." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Napakahina" : (entropy < 36 ? "Weak" : (entropy < 60 ? "Fair" : (entropy < 80 ? "Strong" : "Napakalakas")));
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
sentenceText: "Ang password na ito ay " + r.band + " na may " + r.bits + " bits ng entropy. Sinuri lamang ito sa iyong browser at hindi ito ipinadala kahit saan."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Lakas: " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "Haba: " + r.length + " character";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng entropy mula sa 128 bits");
renderTable(ctx.breakBody, [
["Haba ng password", "" + r.length + " character"],
["Mga lowercase na letra (a-z)", r.hasLower ? "Oo (+26)" : "No"],
["Mga uppercase na letra (A-Z)", r.hasUpper ? "Oo (+26)" : "No"],
["Mga digit (0-9)", r.hasDigit ? "Oo (+10)" : "No"],
["Symbols", r.hasSymbol ? "Oo (+33)" : "No"],
["Laki ng character set", "" + r.pool],
["Entropy (ang iyong resulta)", r.bits + " bits"],
["Tinatayang oras para ma-crack", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Hindi maaaring nasa hinaharap ang unang araw ng huling regla." };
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
sentenceText: "Ang tinatayang due date ay " + fmtDate(r.due) + ", 280 araw pagkatapos ng unang araw ng huling regla. Ito ay tantiya lamang, hindi medikal na payo."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Due date: " + fmtDate(r.due);
ctx.legendB.textContent = "Unang araw ng huling regla: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga linggong lumipas mula sa 40 linggo");
renderTable(ctx.breakBody, [
["Unang araw ng huling regla", fmtDate(r.lmp)],
["12-week scan (mga)", fmtDate(r.scan12)],
["20-week scan (mga)", fmtDate(r.scan20)],
["Nagtatapos ang unang trimester (13 linggo, 6 araw)", fmtDate(r.t1end)],
["Nagtatapos ang pangalawang trimester (27 linggo, 6 araw)", fmtDate(r.t2end)],
["Full term (37 linggo)", fmtDate(r.fullTerm)],
["Tinatayang due date (ang iyong resulta)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["worked", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["year_days", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Hindi maaaring mas marami ang mga araw na nagtrabaho kaysa sa mga araw ng trabaho sa taon." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " araw"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Na may " + fmtNum(r.worked, 2) + " ng " + fmtNum(r.yearDays, 2) + " araw ng trabaho na natapos, kumita ka na ng " + fmtNum(r.earned, 2) + " araw ng iyong " + fmtNum(r.allowance, 2) + "-araw na allowance."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Mga araw na kinita: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Mga araw na kailangan pang kitain: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga araw na kinita mula sa taunang allowance");
renderTable(ctx.breakBody, [
["Taunang allowance", fmtNum(r.allowance, 2) + " araw"],
["Mga araw ng trabaho na natapos", fmtNum(r.worked, 2)],
["Mga araw ng trabaho sa taon", fmtNum(r.yearDays, 2)],
["Mga araw na kinita (ang iyong resulta)", fmtNum(r.earned, 2) + " araw"],
["Mga araw na kailangan pang kitain", fmtNum(r.allowance - r.earned, 2) + " araw"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Ang edad ay dapat nasa pagitan ng 16 at 100." }],
["years", { min: 0, max: 60, rangeMsg: "Ang mga taon ng serbisyo ay dapat nasa pagitan ng 0 at 60." }],
["weekly_pay", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Ang statutory redundancy pay ay nangangailangan ng hindi bababa sa 2 buong taon ng serbisyo." };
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
sentenceText: fmtNum(r.weeks, 2) + " linggo ng sahod sa " + fmtMoney("GBP", r.capped) + " sa isang linggo ay nagbibigay ng statutory redundancy pay na " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Mga linggo ng sahod: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Pinakamarami na makukuha ng sinuman: 30 linggo";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga linggo ng sahod mula sa 30-week maximum");
renderTable(ctx.breakBody, [
["Mga taong wala pang 22 (0.5 linggo bawat isa)", "" + r.under22],
["Mga taong may edad 22 hanggang 40 (1 linggo bawat isa)", "" + r.mid],
["Mga taong may edad 41 o higit pa (1.5 linggo bawat isa)", "" + r.over41],
["Kabuuang linggo ng sahod", fmtNum(r.weeks, 2)],
["Lingguhang sahod na ginamit (nililimitahan sa £751.00)", fmtMoney("GBP", r.capped)],
["Statutory redundancy pay (ang iyong resulta)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["USA", "$", us], ["Australia", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sa " + fmtNum(r.salary, 2) + " sa bawat currency, ang UK ay nag-iiwan ng £" + fmtNum(r.uk, 2) + ", ang USA ay nag-iiwan ng $" + fmtNum(r.us, 2) + ", ang Australia ay nag-iiwan ng A$" + fmtNum(r.au, 2) + " at ang Canada ay nag-iiwan ng C$" + fmtNum(r.ca, 2) + ". Ito ay tantiya lamang, hindi propesyonal na payo."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Pinakamahusay na take-home: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Gross salary: " + fmtNum(r.salary, 2) + " sa bawat currency";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng pinakamahusay na take-home pay mula sa gross salary");
renderTable(ctx.breakBody, [
["Take-home pay sa UK", "£" + fmtNum(r.uk, 2)],
["Take-home pay sa USA", "$" + fmtNum(r.us, 2)],
["Take-home pay sa Australia", "A$" + fmtNum(r.au, 2)],
["Take-home pay sa Canada", "C$" + fmtNum(r.ca, 2)],
["Pinakamataas na take-home (ang iyong resulta)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["sacrifice", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Hindi maaaring mas mataas ang halagang isinakripisyo kaysa sa sahod." };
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
sentenceText: "Pagsasakripisyo ng " + fmtMoney("AUD", r.sacrifice) + " ay nakakatipid ng " + fmtMoney("AUD", r.saved) + " sa buwis; ang take-home pay ay bumababa sa " + fmtMoney("AUD", r.takeAfter) + " sa " + fmtMoney("AUD", r.superIn) + " ay napupunta sa super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Buwis na natipid: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Isinakripisyo: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng buwis na natipid mula sa halagang isinakripisyo");
renderTable(ctx.breakBody, [
["Buwis sa buong sahod", fmtMoney("AUD", r.taxBefore)],
["Buwis pagkatapos ng sacrifice", fmtMoney("AUD", r.taxAfter)],
["Buwis na natipid (ang iyong resulta)", fmtMoney("AUD", r.saved)],
["Take-home pay bago", fmtMoney("AUD", r.takeBefore)],
["Take-home pay pagkatapos", fmtMoney("AUD", r.takeAfter)],
["Halagang inilagay sa super (pagkatapos ng 15% fund tax)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["sacrifice", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Hindi maaaring mas mataas ang halagang isinakripisyo kaysa sa sahod." };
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
sentenceText: "Pagsasakripisyo ng " + fmtMoney("GBP", r.sacrifice) + " ay nakakatipid ng " + fmtMoney("GBP", r.saved) + " sa buwis at National Insurance; ang take-home pay ay bumababa sa " + fmtMoney("GBP", r.takeAfter) + " sa " + fmtMoney("GBP", r.sacrifice) + " ay napupunta sa iyong pensyon."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Buwis at National Insurance na natipid: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Isinakripisyo: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng ipon mula sa halagang isinakripisyo");
renderTable(ctx.breakBody, [
["Income tax bago", fmtMoney("GBP", r.taxBefore)],
["National Insurance bago", fmtMoney("GBP", r.niBefore)],
["Income tax pagkatapos", fmtMoney("GBP", r.taxAfter)],
["National Insurance pagkatapos", fmtMoney("GBP", r.niAfter)],
["Kabuuang natipid (ang iyong resulta)", fmtMoney("GBP", r.saved)],
["Take-home pay pagkatapos", fmtMoney("GBP", r.takeAfter)],
["Halagang inilagay sa pensyon", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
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
sentenceText: "Sa isang " + fmtMoney("USD", r.price) + " pagbili sa " + r.name + " ang base sales tax ay " + fmtMoney("USD", r.tax) + ", kaya ang kabuuan ay " + fmtMoney("USD", r.price + r.tax) + ". Maaaring magdagdag pa ang county at city tax."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Base sales tax: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Presyo bago ang buwis: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng base sales tax mula sa kabuuang babayaran");
renderTable(ctx.breakBody, [
["Presyo bago ang buwis", fmtMoney("USD", r.price)],
["Base rate sa " + r.name, fmtNum(r.rate, 3) + "%"],
["Base sales tax (ang iyong resulta)", fmtMoney("USD", r.tax)],
["Kabuuang babayaran", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Ang mga rate ay dapat nasa pagitan ng 0% at 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Ang mga rate ay dapat nasa pagitan ng 0% at 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Ang mga buwan ay dapat nasa pagitan ng 1 at 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Parehong pantay ang dalawang pagpipilian: $" + fmtNum(r.loanSaved, 2) + " nakuha sa alinmang paraan.";
if (r.loanSaved > r.savInt) return "Ang pagbabayad ng pautang ang nanalo ng $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Ang pag-iipon ang nanalo ng $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mahigit " + r.months + " buwan, ang pagbabayad ng loan ay nakakatipid ng " + fmtMoney("USD", r.loanSaved) + " sa interes at ang pag-iipon ay kumikita ng " + fmtMoney("USD", r.savInt) + " sa interes."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Interes ng loan na natipid: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Interes ng savings na kinita: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng nanalong pagpipilian mula sa dalawang gains");
renderTable(ctx.breakBody, [
["Buwanang halaga", fmtMoney("USD", r.amount)],
["Mga buwang ikinumpara", "" + r.months],
["Interes ng loan na natipid", fmtMoney("USD", r.loanSaved)],
["Interes ng savings na kinita", fmtMoney("USD", r.savInt)],
["Nanalo (ang iyong resulta)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga oras." }],
["day_rate", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["night_hours", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga oras." }],
["night_rate", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["weekend_hours", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga oras." }],
["weekend_rate", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }]]);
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
sentenceText: "Day pay " + fmtMoney("USD", r.day) + " + sahod sa gabi " + fmtMoney("USD", r.night) + " + sahod sa weekend " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " para sa shift."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Day pay: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Sahod sa gabi + weekend: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng day pay mula sa kabuuang shift pay");
renderTable(ctx.breakBody, [
["Day pay (" + fmtNum(r.v.day_hours, 2) + " oras)", fmtMoney("USD", r.day)],
["Sahod sa gabi (" + fmtNum(r.v.night_hours, 2) + " oras)", fmtMoney("USD", r.night)],
["Sahod sa weekend (" + fmtNum(r.v.weekend_hours, 2) + " oras)", fmtMoney("USD", r.weekend)],
["Kabuuang sahod (ang iyong resulta)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Hindi wasto ang wake time na iyan. Gumamit ng oras at minuto." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Ang mga minuto para makatulog ay dapat nasa pagitan ng 0 at 120." }]]);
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
sentenceText: "Para gumising nang " + r.wake + " pagkatapos ng 5 sleep cycle na 90 minuto, matulog nang " + r.bed[5] + ". Para sa 6 na siklo, matulog nang " + r.bed[6] + ", at para sa 4 na siklo sa " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Pinakamahusay na oras ng pagtulog (5 siklo, 7.5 oras): " + r.bed[5];
ctx.legendB.textContent = "6 na siklo (9 na oras): " + r.bed[6] + "  |  4 na siklo (6 na oras): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng 7.5 oras ng tulog mula sa 9 na oras");
renderTable(ctx.breakBody, [
["Wake time", r.wake],
["Mga minuto para makatulog", "" + Math.round(r.fall)],
["Oras ng pagtulog para sa 6 na siklo (9 na oras)", r.bed[6]],
["Oras ng pagtulog para sa 5 siklo (7.5 oras, ang iyong resulta)", r.bed[5]],
["Oras ng pagtulog para sa 4 na siklo (6 na oras)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Ang mga hakbang ay dapat nasa pagitan ng 0 at 100,000 sa isang araw." }],
["weight", { min: 20, max: 300, rangeMsg: "Ang timbang ay dapat nasa pagitan ng 20 at 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calories"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " hakbang sa " + fmtNum(r.weight, 2) + " kg ay nagsusunog ng mga " + r.kcal + " calories. Ito ay pangkalahatang gabay lamang, hindi medikal na payo."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calories na nasunog: " + r.kcal;
ctx.legendB.textContent = "Mga hakbang: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga hakbang mula sa 10,000 hakbang");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Timbang ng katawan", fmtNum(r.weight, 2) + " kg"],
["Calories para sa 5,000 hakbang", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calories para sa 10,000 hakbang", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calories para sa 15,000 hakbang", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calories na nasunog (ang iyong resulta)", r.kcal + " calories"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Hindi iyan wastong IPv4 address. Gumamit ng apat na numero mula 0 hanggang 255, na pinaghihiwalay ng mga tuldok." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Hindi iyan wastong IPv4 address. Gumamit ng apat na numero mula 0 hanggang 255, na pinaghihiwalay ng mga tuldok." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Hindi iyan wastong IPv4 address. Gumamit ng apat na numero mula 0 hanggang 255, na pinaghihiwalay ng mga tuldok." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Ang haba ng prefix ay dapat mula 0 hanggang 32." }]]);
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
sentenceText: "Network " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " magagamit na hosts."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Network: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng haba ng prefix mula sa 32 bits");
renderTable(ctx.breakBody, [
["Ibinigay na address", r.ip],
["Subnet mask", ipText(r.mask)],
["Network address (ang iyong resulta)", ipText(r.network) + "/" + r.prefix],
["Broadcast address", ipText(r.broadcast)],
["Unang magagamit na host", ipText(r.first)],
["Huling magagamit na host", ipText(r.last)],
["Magagamit na hosts", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Hindi maaaring negatibo ang mga halaga." }],
["tile_length", { min: 0, rangeMsg: "Ang mga haba ay dapat higit sa zero." }],
["tile_width", { min: 0, rangeMsg: "Ang mga haba ay dapat higit sa zero." }],
["waste", { min: 0, max: 100, rangeMsg: "Ang waste ay dapat nasa pagitan ng 0% at 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " tiles"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para sa " + fmtNum(r.area, 2) + " m² na kailangan mo " + r.tiles + " tiles, na " + r.boxes + " kahon na tig-10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Mga tile na kailangan: " + r.tiles;
ctx.legendB.textContent = "Mga kahon na tig-10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga tile na kailangan mula sa 500 tile");
renderTable(ctx.breakBody, [
["Floor area", fmtNum(r.area, 2) + " m²"],
["Area ng isang tile", fmtNum(r.tileArea, 4) + " m²"],
["Mga tile nang walang waste", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Mga tile na kailangan (ang iyong resulta)", "" + r.tiles],
["Mga kahon na tig-10 ang kailangan", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Ang timbang ay dapat nasa pagitan ng 20 at 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Ang activity ay dapat nasa pagitan ng 0 at 5 oras sa isang araw." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litro"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sa " + fmtNum(r.weight, 2) + " kg na may " + fmtNum(r.activity, 2) + " aktibong oras, maghangad ng " + fmtNum(r.litres, 1) + " litro ng tubig sa isang araw. Ito ay pangkalahatang gabay lamang, hindi medikal na payo."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Araw-araw na intake: " + fmtNum(r.litres, 1) + " litro";
ctx.legendB.textContent = "Gabay: mga 4 na litro sa isang araw, sa pinakamarami";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng araw-araw na intake mula sa 4 na litro");
renderTable(ctx.breakBody, [
["Base amount (35 ml kada kg)", fmtNum(r.base, 2) + " litro"],
["Dagdag para sa activity (400 ml kada oras)", fmtNum(r.extra, 2) + " litro"],
["Araw-araw na pag-inom ng tubig (ang iyong resulta)", fmtNum(r.litres, 1) + " litro"],
["Sa millilitres", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Hindi maaaring negatibo ang holidays." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Ang petsa ng pagsisimula ay pagkatapos ng petsa ng pagtatapos." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Hindi maaaring mas marami ang holidays kaysa sa mga araw ng negosyo sa saklaw." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + " araw ng trabaho"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mula sa " + fmtDate(r.start) + " sa " + fmtDate(r.end) + " mayroong " + r.business + " " + pluralWord(r.business, "araw ng negosyo", "mga araw ng negosyo") + ", at na may " + r.holidays + " " + pluralWord(r.holidays, "public holiday", "mga public holiday") + " na ibinawas ay mayroong " + r.working + " " + pluralWord(r.working, "araw ng trabaho", "mga araw ng trabaho") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Mga araw ng trabaho: " + r.working;
ctx.legendB.textContent = "Mga araw ng negosyo bago ang holidays: " + r.business;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mga araw ng trabaho mula sa mga araw ng negosyo");
renderTable(ctx.breakBody, [
["Petsa ng pagsisimula", fmtDate(r.start)],
["Petsa ng pagtatapos", fmtDate(r.end)],
["Kabuuang araw (binilang ang magkabilang dulo)", "" + r.total],
["Mga araw ng weekend", "" + r.weekend],
["Mga araw ng negosyo", "" + r.business],
["Mga public holiday", "" + r.holidays],
["Mga araw ng trabaho (ang iyong resulta)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Edad ng aso (taon)", min: 0, allowZero: false, max: 30 }
        ], "Ilagay ang edad ng iyong aso sa taon at lilitaw dito ang katumbas sa human years — walang button na pipindutin.");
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
          ? "Ayon sa logarithmic formula, ang isang " + fmtSci(r.age) + " taong aso ay humigit-kumulang " + fmtNum(r.log, 0) + " sa human years. Ang size table ay nagbibigay ng " + fmtNum(r.table, 0) + " para sa isang " + r.size + " na aso. Ang lumang panuntunang “multiply by 7” ay magsasabing " + fmtNum(r.myth, 0) + " — isang mito iyon, dahil mabilis na lumalampas ang mga aso sa kanilang unang dalawang taon at pagkatapos ay mas mabagal nang tumatanda."
          : "Ang isang tuta na " + fmtSci(r.age) + " taon ay humigit-kumulang " + fmtNum(r.table, 0) + " sa human years ayon sa size table (ang unang taon ng buhay ng aso ay humigit-kumulang 15 human years). Ang logarithmic formula ay para lang sa edad 1 pataas. Ang lumang panuntunang “multiply by 7” ay magsasabing " + fmtNum(r.myth, 0) + " — isang mito iyon, dahil mas mabilis tumanda ang mga aso sa simula.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " human years",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Human years: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Dog years: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + fmtNum(r.value, 0) + " human years sa sukat na hanggang 100");
        var rows = [
          ["Edad ng aso", fmtSci(r.age) + pluralWord(r.age, " taon", " taon")],
          ["Human years, logarithmic formula (iyong resulta)", r.log !== null ? fmtNum(r.log, 0) : "Para sa edad 1 pataas"],
          ["Human years, size table — maliit na aso", fmtNum(r.small, 0)],
          ["Human years, size table — katamtamang aso", fmtNum(r.medium, 0)],
          ["Human years, size table — malaking aso", fmtNum(r.large, 0)],
          ["Ang lumang 7-year rule (isang mito)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Pumili ng petsa sa itaas at lilitaw dito ang moon phase para sa gabing iyon — walang button na pipindutin." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Hindi mabasa ang petsang iyon. Pakipili ulit ang petsa." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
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
          sentenceText: "Sa " + fmtDateLong(r.date) + " ang buwan ay isang " + r.name + ", " + fmtNum(r.age, 1) + " araw na sa 29.53-araw na cycle nito at " + fmtNum(r.illum, 0) + "% ang liwanag. Ang susunod na bagong buwan ay sa " + fmtDateLong(r.nextNew) + " at ang susunod na kabilugan ay sa " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Naliliwanagan ng araw: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Edad ng buwan: " + fmtNum(r.age, 1) + " araw";
        ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + fmtNum(r.illum, 0) + " porsyento ng buwan na naliliwanagan");
        renderTable(ctx.breakBody, [
          ["Moon phase (iyong resulta)", r.name],
          ["Liwanag", fmtNum(r.illum, 1) + "%"],
          ["Edad ng buwan", fmtNum(r.age, 1) + " araw"],
          ["Susunod na bagong buwan", fmtDateLong(r.nextNew)],
          ["Susunod na kabilugan", fmtDateLong(r.nextFull)],
          ["Petsang sinuri", fmtDateLong(r.date)]
        ]);
      }
    };

