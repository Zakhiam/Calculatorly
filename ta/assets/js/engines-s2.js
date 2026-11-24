ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "கடன் தொகை" }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்" }, { id: "years", label: "கடன் காலம்" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "கடன் காலம் பூஜ்ஜிய ஆண்டுகளாக இருக்க முடியாது." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "உங்கள் மாதத் தவணை " + money(r.payment) + ". மேல் " + r.years + " " + pluralWord(r.years, "year", "years") + " நீங்கள் செலுத்துகிறீர்கள் " + money(total) + " மொத்தம், அதில் " + money(r.totalInterest) + " வட்டி."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "கடன் தொகை: " + money(r.amount);
ctx.legendB.textContent = "மொத்த வட்டி: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "கடன் தொகையைக் காட்டும் பட்டை " + money(r.amount) + " செலுத்தப்பட்ட மொத்தத்திலிருந்து " + money(total));
var rows = [["மாதத் தவணை", money(r.payment)], ["மேல் மொத்தம் செலுத்தப்பட்டது " + r.years + " ஆண்டுகள்", money(total)], ["மொத்த வட்டி", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["ஆண்டு " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["ஆண்டு " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["ஆண்டு " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["மாதம் " + m.month + " கட்டணம்", money(r.payment) + " (வட்டி " + money(m.interest) + ", அசல் " + money(m.principal) + ", இருப்பு " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "ஆண் அல்லது பெண்ணைத் தேர்ந்தெடுங்கள்." };
var r = readAll(inputs, [
{ id: "age", label: "Age", min: 10, max: 100 },
{ id: "height", label: "Height", min: 100, max: 250 },
{ id: "waist", label: "Waist", min: 40, max: 200 },
{ id: "neck", label: "Neck", min: 10, max: 100 },
{ id: "hip", label: "Hip", min: 0, max: 200 },
{ id: "weight", label: "Weight", min: 30, max: 300 }]);
if (!r.ok) return r;
if (r.values.waist <= r.values.neck) return { state: "invalid", message: "Waist must be larger than the neck for this formula \u2014 check your measurements." };
var v, cat;
if (sex === "male") {
v = 495 / (1.0324 - 0.19077 * Math.log10(r.values.waist - r.values.neck) + 0.15456 * Math.log10(r.values.height)) - 450;
cat = v < 6 ? "அத்தியாவசிய கொழுப்பு" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "அத்தியாவசிய கொழுப்பு" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
}
if (sex === "female" && r.values.waist + r.values.hip - r.values.neck <= 0) return { state: "invalid", message: "Waist plus hip must be larger than the neck for this formula \u2014 check your measurements." };
var fatMass = r.values.weight * v / 100;
return { state: "ok", sex: sex, height: r.values.height, waist: r.values.waist, neck: r.values.neck, hip: r.values.hip, weight: r.values.weight, value: v, category: cat, fatMass: fatMass, leanMass: r.values.weight - fatMass };
},
format: function (r) { return fmtNum(r.value, 1) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1) + "%",
sentenceText: "உடல் கொழுப்பு சுமார் " + fmtNum(r.value, 1) + "% (US கடற்படை முறை). வகை: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "உங்கள் உடல் கொழுப்பு: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "வகை: " + r.category;
ctx.bar.setAttribute("aria-label", "உடல் கொழுப்பைக் காட்டும் பட்டை " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["உடல் கொழுப்பு சதவீதம் (உங்கள் முடிவு)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " கிலோ"],
["கொழுப்பு நிறை", fmtNum(r.fatMass, 1) + " கிலோ"],
["மெலிந்த நிறை", fmtNum(r.leanMass, 1) + " கிலோ"],
["இடுப்பு கழித்தல் கழுத்து", fmtNum(r.waist - r.neck, 2) + " செமீ"],
["Height", fmtNum(r.height, 2) + " செமீ"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "மாதாந்திர வருமானம்" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "தேவைகள் " + money(r.needs) + ", விருப்பங்கள் " + money(r.wants) + ", சேமிப்பு " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "தேவைகளுக்கு 50%, விருப்பங்களுக்கு 30% மற்றும் சேமிப்புக்கு 20%, " + money(r.income) + " வரிக்குப் பிறகு மாதம்."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "தேவைகள் (50%): " + money(r.needs);
ctx.legendB.textContent = "விருப்பங்கள் (30%) மற்றும் சேமிப்பு (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "வருமானத்தில் 50% தேவைகளைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["வரிக்குப் பிறகு மாதாந்திர வருமானம்", money(r.income)],
["தேவைகள் (50%)", money(r.needs)],
["விருப்பங்கள் (30%)", money(r.wants)],
["சேமிப்பு (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "அட்டை இருப்பு" }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்" }, { id: "payment", label: "மாதத் தவணை" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "மாதத் தவணை $0.00-க்கு மேல் இருக்க வேண்டும்." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "உங்கள் கட்டணம் " + money(r.values.payment) + " மாத வட்டியை ஈடு செய்யவில்லை " + money(firstInterest) + ", எனவே இருப்பு ஒருபோதும் குறையாது." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " மாதங்கள், " + money(r.interest) + " வட்டி"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "மொத்தம் செலுத்தப்பட்டது " + money(r.totalPaid) + " மேல் " + r.months + " மாதங்கள். முதல் மாத வட்டி " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "அட்டை இருப்பு: " + money(r.balance);
ctx.legendB.textContent = "மொத்த வட்டி: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "அட்டை இருப்பைக் காட்டும் பட்டை " + money(r.balance) + " செலுத்தப்பட்ட மொத்தத்திலிருந்து " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["அட்டையை முடிக்க மாதங்கள்", r.months + " மாதங்கள்"],
["மொத்தம் செலுத்தப்பட்டது", money(r.totalPaid)],
["மொத்த வட்டி (உங்கள் முடிவு)", money(r.interest)],
["முதல் மாத வட்டி", money(r.firstInterest)],
["கடைசி கட்டணம்", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "மாற்று விகிதம்" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " விகிதத்தில் " + fmtNum(r.rate, 2) + " மாறுகிறது " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "தொகை: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "மாற்றப்பட்ட தொகை: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "தொகையைக் காட்டும் பட்டை " + fmtNum(r.amount, 2) + " மாற்றப்பட்ட தொகைக்கு எதிராக " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["மாற்ற வேண்டிய தொகை", fmtNum(r.amount, 2)],
["மாற்று விகிதம் (நீங்கள் தட்டச்சு செய்தது)", fmtNum(r.rate, 2)],
["மாற்றப்பட்ட தொகை (உங்கள் முடிவு)", fmtNum(r.converted, 2)],
["தலைகீழ் விகிதம்", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00 விகிதத்தில் அதே தொகை", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "மொத்த மாதத் தவணை" }, { id: "balance1", label: "கடன் 1 இருப்பு" }, { id: "rate1", label: "கடன் 1 ஆண்டு விகிதம்" }, { id: "balance2", label: "கடன் 2 இருப்பு" }, { id: "rate2", label: "கடன் 2 ஆண்டு விகிதம்" }, { id: "balance3", label: "கடன் 3 இருப்பு" }, { id: "rate3", label: "கடன் 3 ஆண்டு விகிதம்" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "மாதத் தவணை $0.00-க்கு மேல் இருக்க வேண்டும்." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "கடன் " + i });
});
if (!debts.length) return { state: "invalid", message: "$0.00-க்கு மேல் இருப்புடன் குறைந்தது ஒரு கடனையாவது சேருங்கள்." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "உங்கள் கட்டணம் " + money(r.values.payment) + " மாத வட்டியை ஈடு செய்யவில்லை " + money(firstInterest) + ", எனவே கடன்கள் ஒருபோதும் குறையாது." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "இந்த கட்டணம் கடன்களை ஒருபோதும் முடிக்காது." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " மாதங்கள், " + money(r.snow.interest) + " வட்டி. Avalanche: " + r.aval.months + " மாதங்கள், " + money(r.aval.interest) + " வட்டி.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "மொத்த கடன் " + money(r.total) + ". Snowball வரிசை: " + r.snowOrder + ". Avalanche வரிசை: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "மொத்த கடன்: " + money(r.total);
ctx.legendB.textContent = "Avalanche வட்டி: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "மொத்த கடனைக் காட்டும் பட்டை " + money(r.total) + " கடனிலிருந்து வெளியே கூட்டல் avalanche வட்டி");
renderTable(ctx.breakBody, [
["மொத்த கடன்", money(r.total)],
["மாதத் தவணை", money(r.payment)],
["Snowball மாதங்கள்", r.snow.months + " மாதங்கள்"],
["Snowball வட்டி", money(r.snow.interest)],
["Avalanche மாதங்கள்", r.aval.months + " மாதங்கள்"],
["Avalanche வட்டி", money(r.aval.interest)],
["Snowball வரிசை", r.snowOrder],
["Avalanche வரிசை", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "வீட்டு விலை" }, { id: "percent", label: "முன்பண சதவீதம்", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "முன்பணம் " + money(r.deposit) + " ஒரு " + money(r.price) + " வீடு கடனை விட்டுச் செல்கிறது " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "முன்பணம்: " + money(r.deposit);
ctx.legendB.textContent = "கடன் வாங்க மீதமுள்ளது: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "முன்பணத்தைக் காட்டும் பட்டை " + money(r.deposit) + " வீட்டு விலையிலிருந்து " + money(r.price));
renderTable(ctx.breakBody, [
["வீட்டு விலை", money(r.price)],
["முன்பண சதவீதம்", fmtNum(r.percent, 2) + "%"],
["முன்பணம் (உங்கள் முடிவு)", money(r.deposit)],
["கடன் வாங்க மீதமுள்ளது", money(r.loan)],
["5%-இல் முன்பணம்", money(r.price * 0.05)],
["10%-இல் முன்பணம்", money(r.price * 0.10)],
["20%-இல் முன்பணம்", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "ஒரு ஆண்டில் ஓட்டப்பட்ட மைல்கள்" }, { id: "mpg", label: "கேலனுக்கு மைல்கள்" }, { id: "fuel_price", label: "கேலனுக்கு பெட்ரோல் விலை" }, { id: "kwh_per_mile", label: "மைலுக்கு பயன்படுத்தப்பட்ட kWh" }, { id: "elec_price", label: "kWh-க்கு மின்சார விலை" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "பெட்ரோல்: " + money(r.petrol) + " ஆண்டு, மின்சாரம்: " + money(r.ev) + " ஆண்டு"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "ஆண்டுக்கு 0 மைல்கள் என்றால், இரண்டும் ஆண்டுக்கு $0.00 செலவு.";
else if (r.petrol < r.ev) sentence = "பெட்ரோல் செலவுகள் " + money(diff) + " ஆண்டுக்கு குறைவு. பெட்ரோல் " + money(r.petrol / r.miles) + " மைலுக்கு; மின்சாரம் " + money(r.ev / r.miles) + " மைலுக்கு.";
else if (r.ev < r.petrol) sentence = "மின்சார செலவுகள் " + money(diff) + " ஆண்டுக்கு குறைவு. பெட்ரோல் " + money(r.petrol / r.miles) + " மைலுக்கு; மின்சாரம் " + money(r.ev / r.miles) + " மைலுக்கு.";
else sentence = "ஆண்டுக்கு இரண்டும் ஒரே செலவு.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "பெட்ரோல்: " + money(r.petrol) + " ஆண்டு";
ctx.legendB.textContent = "மின்சாரம்: " + money(r.ev) + " ஆண்டு";
ctx.bar.setAttribute("aria-label", "மிக விலையுயர்ந்ததற்கு எதிராக மலிவான ஆண்டு செலவைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["ஆண்டுக்கு பெட்ரோல் செலவு", money(r.petrol)],
["ஆண்டுக்கு மின்சார செலவு", money(r.ev)],
["ஆண்டுக்கு வித்தியாசம்", money(diff)],
["மைலுக்கு பெட்ரோல் செலவு", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["மைலுக்கு மின்சார செலவு", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "பாடம் " + i + " கிரெடிட் மணி நேரங்கள்", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "பாடம் " + i + " தரம் A, B, C, D அல்லது F ஆக இருக்க வேண்டும்." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "பாடம் " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "பாடம் " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "தரம் மற்றும் கிரெடிட்டுகளுடன் குறைந்தது ஒரு பாடத்தையாவது சேருங்கள்." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "மொத்த தர புள்ளிகள் " + fmtNum(r.totalPoints, 2) + " மேல் " + r.totalCredits + " கிரெடிட்டுகள்."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "உங்கள் GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "அளவுகோலின் உச்சம்: 4.00";
ctx.bar.setAttribute("aria-label", "GPA-ஐக் காட்டும் பட்டை " + fmtNum(r.gpa, 2) + " 4.00-இல்");
var rows = [["மொத்த கிரெடிட்டுகள்", "" + r.totalCredits], ["மொத்த தர புள்ளிகள்", fmtNum(r.totalPoints, 2)], ["GPA (உங்கள் முடிவு)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["பாடம் " + (i + 1) + " (" + c.grade + ", " + c.credits + " கிரெடிட்டுகள்)", fmtNum(c.points, 2) + " புள்ளிகள்"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "ஆண்டு வருமானம்" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "மற்ற மாதாந்திர கடன் கட்டணங்கள்" }, { id: "rate", label: "அடமான விகிதம்" }, { id: "years", label: "அடமான காலம்" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "அடமான காலம் பூஜ்ஜிய ஆண்டுகளாக இருக்க முடியாது." };
var mp = r.values.income / 12 * 0.28 - r.values.debts;
if (mp <= 0) return { state: "invalid", message: "With these debts, no monthly payment fits the 28% rule \u2014 the largest payment is $0.00 or less. Lower your debts or raise your income." };
var rr = r.values.rate / 100 / 12, n = r.values.years * 12;
var loan = rr === 0 ? mp * n : mp * (1 - Math.pow(1 + rr, -n)) / rr;
return { state: "ok", income: r.values.income, deposit: r.values.deposit, debts: r.values.debts, rate: r.values.rate, years: r.values.years, payment: mp, loan: loan, price: loan + r.values.deposit };
},
format: function (r) { return money(r.price); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.price),
sentenceText: "மிகப்பெரிய மாதத் தவணை " + money(r.payment) + " கடனை ஆதரிக்கிறது " + money(r.loan) + "; உங்கள் உடன் " + money(r.deposit) + " முன்பணம் அதிகபட்ச விலை " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "மிகப்பெரிய கடன்: " + money(r.loan);
ctx.legendB.textContent = "முன்பணம்: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "மிகப்பெரிய கடனைக் காட்டும் பட்டை " + money(r.loan) + " அதிகபட்ச விலையிலிருந்து " + money(r.price));
renderTable(ctx.breakBody, [
["மாதாந்திர வருமானம்", money(r.income / 12)],
["மாத வருமானத்தில் 28%", money(r.income / 12 * 0.28)],
["மிகப்பெரிய மாதத் தவணை (கடன்களுக்குப் பிறகு)", money(r.payment)],
["மிகப்பெரிய கடன்", money(r.loan)],
["Deposit", money(r.deposit)],
["அதிகபட்ச வீட்டு விலை", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "ஆண் அல்லது பெண்ணைத் தேர்ந்தெடுங்கள்." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " கிலோ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ஆரோக்கியமான வரம்பு " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " கிலோ (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine சிறந்தது: " + fmtNum(r.devine, 1) + " கிலோ."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "ஆரோக்கியமான வரம்பு: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " கிலோ";
ctx.legendB.textContent = "Devine சிறந்தது: " + fmtNum(r.devine, 1) + " கிலோ";
ctx.bar.setAttribute("aria-label", "ஆரோக்கியமான வரம்பிற்குள் Devine சிறந்த எடையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["குறைந்தபட்ச ஆரோக்கியமான எடை", fmtNum(r.low, 1) + " கிலோ"],
["அதிகபட்ச ஆரோக்கியமான எடை", fmtNum(r.high, 1) + " கிலோ"],
["குறைந்தபட்ச ஆரோக்கியமான எடை", fmtNum(r.low * 2.20462, 1) + " lb"],
["அதிகபட்ச ஆரோக்கியமான எடை", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine சிறந்த எடை", fmtNum(r.devine, 1) + " கிலோ"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "ஆண்டு பணவீக்க விகிதம்" }]);
if (!r.ok) return r;
var adj = r.values.amount * Math.pow(1 + r.values.rate / 100, r.values.years);
return { state: "ok", amount: r.values.amount, years: r.values.years, rate: r.values.rate, adjusted: adj };
},
format: function (r) { return money(r.adjusted); },
render: function (ctx, r) {
var rise = r.adjusted - r.amount;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.adjusted),
sentenceText: r.amount === 0 ? "$0.00 தொகை விகிதம் எதுவாக இருந்தாலும் $0.00-ஆகவே இருக்கும்." :
money(r.amount) + " இலிருந்து " + r.years + " ஆண்டுகளுக்கு முன் " + fmtNum(r.rate, 2) + "% ஆண்டு " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "கடந்த தொகை: " + money(r.amount);
ctx.legendB.textContent = "இன்றைய தொகை: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "கடந்த தொகையைக் காட்டும் பட்டை " + money(r.amount) + " இன்றைய தொகையிலிருந்து " + money(r.adjusted));
renderTable(ctx.breakBody, [
["கடந்த ஆண்டில் தொகை", money(r.amount)],
["இன்றைய பணத்தில் தொகை (உங்கள் முடிவு)", money(r.adjusted)],
["டாலர்களில் உயர்வு", money(rise)],
["சதவீதத்தில் உயர்வு", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["ஆண்டுக்கு 2%-இல் அதே தொகை", money(r.amount * Math.pow(1.02, r.years))],
["ஆண்டுக்கு 5%-இல் அதே தொகை", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "கடன் A தொகை" }, { id: "rate_a", label: "கடன் A விகிதம்" }, { id: "years_a", label: "கடன் A காலம்" }, { id: "amount_b", label: "கடன் B தொகை" }, { id: "rate_b", label: "கடன் B விகிதம்" }, { id: "years_b", label: "கடன் B காலம்" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "கடன் காலம் பூஜ்ஜிய ஆண்டுகளாக இருக்க முடியாது." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "கடன் A செலவு " + money(r.ib - r.ia) + " மொத்த வட்டியில் குறைவு";
if (r.ib < r.ia) return "கடன் A செலவு " + money(r.ia - r.ib) + " மொத்த வட்டியில் அதிகம்";
return "மொத்த வட்டியில் இரு கடன்களும் ஒரே செலவு";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "கடன் A: " + money(r.pa) + " மாதம், " + money(r.ia) + " வட்டி. கடன் B: " + money(r.pb) + " மாதம், " + money(r.ib) + " வட்டி."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "மலிவான கடன் வட்டி: " + money(cheaper);
ctx.legendB.textContent = "விலையுயர்ந்த கடன் வட்டி: " + money(dearer);
ctx.bar.setAttribute("aria-label", "மலிவான மொத்த வட்டியைக் காட்டும் பட்டை " + money(cheaper) + " மிக விலையுயர்ந்ததற்கு எதிராக " + money(dearer));
renderTable(ctx.breakBody, [
["கடன் A மாதத் தவணை", money(r.pa)],
["கடன் A மொத்த வட்டி", money(r.ia)],
["கடன் A மொத்தம் செலுத்தப்பட்டது", money(r.ta)],
["கடன் B மாதத் தவணை", money(r.pb)],
["கடன் B மொத்த வட்டி", money(r.ib)],
["கடன் B மொத்தம் செலுத்தப்பட்டது", money(r.tb)],
["மொத்த வட்டியில் வித்தியாசம்", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "தினசரி கலோரிகள்" },
{ id: "protein", label: "புரத சதவீதம்", max: 100 },
{ id: "carbs", label: "கார்ப் சதவீதம்", max: 100 },
{ id: "fat", label: "கொழுப்பு சதவீதம்", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "புரதம் " + r.protein + " கி, கார்ப்ஸ் " + r.carbs + " கி, கொழுப்பு " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "புரதம் அளிக்கிறது " + kcalP + " கலோரிகள், கார்ப்ஸ் " + kcalC + " மற்றும் கொழுப்பு " + kcalF + ", வட்டமிடப்பட்ட கிராம்களிலிருந்து."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "புரத கலோரிகள்: " + kcalP;
ctx.legendB.textContent = "கார்ப் மற்றும் கொழுப்பு கலோரிகள்: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "மொத்தத்தில் புரத கலோரிகளைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Protein", r.protein + " கி (" + kcalP + " கலோரிகள்)"],
["Carbs", r.carbs + " கி (" + kcalC + " கலோரிகள்)"],
["Fat", r.fat + " கி (" + kcalF + " கலோரிகள்)"],
["வட்டமிடப்பட்ட கிராம்களிலிருந்து மொத்தம்", total + " கலோரிகள்"]
]);
}
};
ENGINES["pace"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "distance", label: "Distance" }, { id: "time", label: "Time" }]);
if (!r.ok) return r;
if (r.values.distance === 0) return { state: "zero", message: "The distance cannot be zero \u2014 a pace over zero distance has no answer." };
var perKm = r.values.time / r.values.distance;
return { state: "ok", distance: r.values.distance, time: r.values.time, perKm: perKm, perMile: perKm * 1.60934 };
},
format: function (r) { return fmtPace(r.perKm) + " நிமி/கிமீ, " + fmtPace(r.perMile) + " நிமி/மைல்"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "வேகம் " + fmtNum(kmh, 2) + " கிமீ/மணி (" + fmtNum(mph, 2) + " மைல்/மணி) மேல் " + fmtNum(r.distance, 2) + " கிமீ இல் " + fmtNum(r.time, 2) + " நிமிடங்கள்."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "கிமீக்கு வேகம்: " + fmtPace(r.perKm) + " நிமி/கிமீ";
ctx.legendB.textContent = "மைலுக்கு வேகம்: " + fmtPace(r.perMile) + " நிமி/மைல்";
ctx.bar.setAttribute("aria-label", "வேகத்தைக் காட்டும் பட்டை " + fmtNum(kmh, 2) + " கிமீ/மணி 20 கிமீ/மணியில்");
renderTable(ctx.breakBody, [
["கிலோமீட்டருக்கு வேகம்", fmtPace(r.perKm) + " நிமி/கிமீ"],
["மைலுக்கு வேகம்", fmtPace(r.perMile) + " நிமி/மைல்"],
["Speed", fmtNum(kmh, 2) + " கிமீ/மணி"],
["Speed", fmtNum(mph, 2) + " மைல்/மணி"],
["Distance", fmtNum(r.distance, 2) + " கிமீ"],
["Time", fmtNum(r.time, 2) + " நிமிடங்கள்"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "உங்கள் கடைசி மாதவிடாயின் முதல் நாளுக்கு செல்லுபடியாகும் தேதியைத் தேர்ந்தெடுங்கள்." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "கடைசி மாதவிடாய் எதிர்காலத்தில் தொடங்க முடியாது." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "எதிர்பார்க்கும் தேதியைக் கடந்து" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "அது கடைசி மாதவிடாயின் முதல் நாளிலிருந்து 40 வாரங்கள். நீங்கள் சுமார் " + r.weeks + " வாரங்கள் இன்று கர்ப்பம்."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "கர்ப்ப வாரங்கள்: " + r.weeks;
ctx.legendB.textContent = "முழு கர்ப்பம்: 40 வாரங்கள்";
ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது: " + r.weeks + " 40-இல் வாரங்கள்");
renderTable(ctx.breakBody, [
["மதிப்பிடப்பட்ட எதிர்பார்க்கும் தேதி (உங்கள் முடிவு)", fmtDate(r.due)],
["கர்ப்ப வாரம்", r.weeks + " வாரங்கள்"],
["Trimester", r.trimester],
["கடைசி மாதவிடாயின் முதல் நாள்", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "கடன் இருப்பு" }, { id: "current_rate", label: "தற்போதைய விகிதம்" }, { id: "new_rate", label: "புதிய விகிதம்" }, { id: "years", label: "புதிய கடன் காலம்" }, { id: "costs", label: "மறுநிதி கட்டணங்கள்" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "புதிய கடன் காலம் பூஜ்ஜிய ஆண்டுகளாக இருக்க முடியாது." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "சேமிக்கவும் " + money(r.saving) + " மாதம்";
if (r.saving < 0) return "செலவுகள் " + money(-r.saving) + " மாதம் அதிகம்";
return "மாதத் தவணையில் மாற்றம் இல்லை";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "பழைய கட்டணம் " + money(r.oldPayment) + ", புதிய கட்டணம் " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " கட்டணங்கள் தங்களைத் தாங்களே ஈடு செய்கின்றன " + r.breakEven + " மாதங்கள்." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "கட்டணங்கள் ஒன்றே.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "மாதாந்திர சேமிப்பு: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "பழைய மாதத் தவணை: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "மாதாந்திர சேமிப்பைக் காட்டும் பட்டை " + money(Math.max(0, r.saving)) + " பழைய கட்டணத்திற்கு எதிராக " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["பழைய மாதத் தவணை", money(r.oldPayment)],
["புதிய மாதத் தவணை", money(r.newPayment)],
["மாதாந்திர சேமிப்பு (உங்கள் முடிவு)", money(r.saving)],
["மறுநிதி கட்டணங்கள்", money(r.costs)],
["லாப நிலை மாதம்", r.breakEven !== null ? r.breakEven + " மாதங்கள்" : "லாப நிலை மாதம் இல்லை"],
["முழு காலத்திலும் சேமிப்பு (கட்டணங்களுக்குப் பிறகு)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "மாதாந்திர வாடகை" }, { id: "price", label: "வீட்டு விலை" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "அடமான விகிதம்" }, { id: "years", label: "ஒப்பிட வேண்டிய ஆண்டுகள்" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ஆண்டுகளின் எண்ணிக்கை பூஜ்ஜியமாக இருக்க முடியாது." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "முன்பணம் வீட்டு விலையை விட அதிகமாக இருக்க முடியாது." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "வாங்குவது மலிவானது " + money(r.renting - r.buying);
if (r.renting < r.buying) return "வாடகை மலிவானது " + money(r.buying - r.renting);
return "இரண்டும் ஒரே செலவு";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "வாங்கும் செலவுகள் " + money(r.buying) + " மேல் " + r.years + " ஆண்டுகள்; வாடகை செலவு " + money(r.renting) + ". " +
(r.breakEven !== null ? "இரு மொத்தங்களும் சுமார் பிறகு சந்திக்கின்றன " + fmtNum(r.breakEven, 2) + " ஆண்டுகள்." : "வாடகை மாதாந்திர அடமான கட்டணத்திற்குக் கீழே உள்ளது, எனவே இரு மொத்தங்களும் ஒருபோதும் சந்திப்பதில்லை.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "மலிவான தேர்வு மொத்தம்: " + money(cheaper);
ctx.legendB.textContent = "விலையுயர்ந்த தேர்வு மொத்தம்: " + money(dearer);
ctx.bar.setAttribute("aria-label", "மலிவான மொத்தத்தைக் காட்டும் பட்டை " + money(cheaper) + " மிக விலையுயர்ந்த மொத்தத்திற்கு எதிராக " + money(dearer));
renderTable(ctx.breakBody, [
["மாதாந்திர அடமான கட்டணம் (30-ஆண்டு காலம்)", money(r.payment)],
["மேல் வாங்கும் மொத்த செலவு " + r.years + " ஆண்டுகள்", money(r.buying)],
["மேல் வாடகைக்கு எடுக்கும் மொத்த செலவு " + r.years + " ஆண்டுகள்", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["லாப நிலை ஆண்டு", r.breakEven !== null ? "சுமார் " + fmtNum(r.breakEven, 2) + " ஆண்டுகள்" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "தள்ளுபடி சதவீதம்", max: 100 },
{ id: "tax", label: "வரி சதவீதம்", max: 100 },
{ id: "tip", label: "டிப் சதவீதம்", max: 100 }]);
if (!r.ok) return r;
var discd = r.values.price * (1 - r.values.discount / 100);
var taxAmt = discd * r.values.tax / 100;
var sub = discd + taxAmt;
var tipAmt = sub * r.values.tip / 100;
return { state: "ok", price: r.values.price, discount: r.values.discount, discountAmount: r.values.price - discd, discounted: discd, taxAmount: taxAmt, tipAmount: tipAmt, total: sub + tipAmt };
},
format: function (r) { return money(r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.total),
sentenceText: "பிறகு " + money(r.discountAmount) + " தள்ளுபடி, " + money(r.taxAmount) + " வரி மற்றும் ஒரு " + money(r.tipAmount) + " டிப், மொத்தம் " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "இறுதி மொத்தம்: " + money(r.total);
ctx.legendB.textContent = "தள்ளுபடிக்கு முன் விலை: " + money(r.price);
ctx.bar.setAttribute("aria-label", "இறுதி மொத்தத்தைக் காட்டும் பட்டை " + money(r.total) + " தொடக்க விலைக்கு எதிராக " + money(r.price));
renderTable(ctx.breakBody, [
["தள்ளுபடிக்கு முன் விலை", money(r.price)],
["தள்ளுபடி (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["தள்ளுபடிக்குப் பிறகு விலை", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["இறுதி மொத்தம் (உங்கள் முடிவு)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "நீங்கள் எதை மாற்றுகிறீர்கள் என்பதைத் தேர்ந்தெடுங்கள்: நீளம், எடை, தொகுதி, வெப்பநிலை, பரப்பளவு அல்லது வேகம்." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "வெப்பநிலை அலகைத் தேர்ந்தெடுங்கள்: செல்சியஸ், ஃபாரன்ஹீட் அல்லது கெல்வின்." };
var c;
if (from === "\u00B0C") c = r.values.value;
else if (from === "\u00B0F") c = (r.values.value - 32) * 5 / 9;
else c = r.values.value - 273.15;
var out;
if (to === "\u00B0C") out = c;
else if (to === "\u00B0F") out = c * 9 / 5 + 32;
else out = c + 273.15;
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: out, factor: null };
}
var factors = UNIT_FACTORS[cat];
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "க்கு தொடக்க அலகு மற்றும் முடிவு அலகு தேர்ந்தெடுங்கள் " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " " + fmtNum(r.converted, 4) + " " + r.to + ". தலைகீழ் 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "மாற்றப்பட்டது: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "அசல்: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "மாற்றப்பட்ட மதிப்பைக் காட்டும் பட்டை " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["மாற்றப்பட்ட மதிப்பு (உங்கள் முடிவு)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["மாற்று காரணி", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["தலைகீழ் மாற்றம்", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
renderTable(ctx.breakBody, rows);
},
init: function (ctx) {
var catEl = ctx.inputs.category, fromEl = ctx.inputs.from, toEl = ctx.inputs.to;
if (!catEl || !fromEl || !toEl) return;
var fill = function (sel, units, keep) {
while (sel.firstChild) sel.removeChild(sel.firstChild);
units.forEach(function (u) {
var o = document.createElement("option");
o.value = u[0]; o.textContent = u[1];
sel.appendChild(o);
});
var ok = false;
units.forEach(function (u) { if (u[0] === keep) ok = true; });
sel.value = ok ? keep : units[0][0];
};
var sync = function () {
var units = UNIT_OPTIONS[catEl.value] || UNIT_OPTIONS.length;
fill(fromEl, units, fromEl.value);
fill(toEl, units, toEl.value);
};
catEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
sync();
}
};
ENGINES["unit-price"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price_a", label: "பேக் A விலை" }, { id: "size_a", label: "பேக் A அளவு" }, { id: "price_b", label: "பேக் B விலை" }, { id: "size_b", label: "பேக் B அளவு" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "பேக் A சிறந்த மதிப்பு";
if (r.ub < r.ua) return "பேக் B சிறந்த மதிப்பு";
return "இரு பேக்குகளும் ஒரே செலவு";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "பேக் A மிச்சமாக்குகிறது $" + fmtNum(r.ub - r.ua, 4) + " அலகுக்கு." :
r.ub < r.ua ? "பேக் B மிச்சமாக்குகிறது $" + fmtNum(r.ua - r.ub, 4) + " அலகுக்கு." : "அலகுக்கு இரு பேக்குகளும் ஒரே செலவு.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "பேக் A: $" + fmtNum(r.ua, 4) + " அலகுக்கு. பேக் B: $" + fmtNum(r.ub, 4) + " அலகுக்கு. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "மலிவான பேக்: $" + fmtNum(cheaper, 4) + " அலகுக்கு";
ctx.legendB.textContent = "விலையுயர்ந்த பேக்: $" + fmtNum(dearer, 4) + " அலகுக்கு";
ctx.bar.setAttribute("aria-label", "மிக விலையுயர்ந்ததற்கு எதிராக மலிவான அலகு விலையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["பேக் A அலகு விலை", "$" + fmtNum(r.ua, 4) + " அலகுக்கு"],
["பேக் B அலகு விலை", "$" + fmtNum(r.ub, 4) + " அலகுக்கு"],
["அலகுக்கு வித்தியாசம்", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["சிறந்த மதிப்பு (உங்கள் முடிவு)", verdict]
]);
}
};
