ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "ऋण राशि" }, { id: "rate", label: "वार्षिक ब्याज दर" }, { id: "years", label: "ऋण अवधि" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ऋण अवधि शून्य वर्ष नहीं हो सकती।" };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "आपका मासिक भुगतान है " + money(r.payment) + "। से अधिक " + r.years + " " + pluralWord(r.years, "year", "years") + " आप देते हैं " + money(total) + " कुल में, जिसमें से " + money(r.totalInterest) + " ब्याज है।"
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "ऋण राशि: " + money(r.amount);
ctx.legendB.textContent = "कुल ब्याज: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "ऋण राशि दिखाता बार " + money(r.amount) + " कुल भुगतान में से " + money(total));
var rows = [["मासिक भुगतान", money(r.payment)], ["से अधिक कुल भुगतान " + r.years + " वर्ष", money(total)], ["कुल ब्याज", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["वर्ष " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["वर्ष " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["वर्ष " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["महीना " + m.month + " भुगतान", money(r.payment) + " (ब्याज " + money(m.interest) + ", मूलधन " + money(m.principal) + ", शेष " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "पुरुष या महिला चुनें।" };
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
cat = v < 6 ? "आवश्यक वसा" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "आवश्यक वसा" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "शरीर की वसा लगभग " + fmtNum(r.value, 1) + "% (US Navy विधि)। श्रेणी: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "आपके शरीर की वसा: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "श्रेणी: " + r.category;
ctx.bar.setAttribute("aria-label", "शरीर की वसा दिखाता बार " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["शरीर की वसा प्रतिशत (आपका परिणाम)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["वसा द्रव्यमान", fmtNum(r.fatMass, 1) + " kg"],
["दुबला द्रव्यमान", fmtNum(r.leanMass, 1) + " kg"],
["कमर घटा गर्दन", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "मासिक आय" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "ज़रूरतें " + money(r.needs) + ", चाहत " + money(r.wants) + ", बचत " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% ज़रूरतों के लिए, 30% चाहतों के लिए और 20% बचत के लिए, " + money(r.income) + " कर के बाद प्रति माह।"
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "ज़रूरतें (50%): " + money(r.needs);
ctx.legendB.textContent = "चाहतें (30%) और बचत (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "आय के 50% पर ज़रूरतें दिखाता बार");
renderTable(ctx.breakBody, [
["कर के बाद मासिक आय", money(r.income)],
["ज़रूरतें (50%)", money(r.needs)],
["चाहतें (30%)", money(r.wants)],
["बचत (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "कार्ड शेष" }, { id: "rate", label: "वार्षिक ब्याज दर" }, { id: "payment", label: "मासिक भुगतान" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "मासिक भुगतान $0.00 से अधिक होना चाहिए।" };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "आपका भुगतान " + money(r.values.payment) + " मासिक ब्याज को कवर नहीं करता " + money(firstInterest) + ", इसलिए शेष कभी नहीं घटता।" };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " महीने, " + money(r.interest) + " ब्याज"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "कुल भुगतान " + money(r.totalPaid) + " से अधिक " + r.months + " महीने। पहले महीने का ब्याज " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "कार्ड शेष: " + money(r.balance);
ctx.legendB.textContent = "कुल ब्याज: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "कार्ड शेष दिखाता बार " + money(r.balance) + " कुल भुगतान में से " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["कार्ड साफ करने के महीने", r.months + " महीने"],
["कुल भुगतान", money(r.totalPaid)],
["कुल ब्याज (आपका परिणाम)", money(r.interest)],
["पहले महीने का ब्याज", money(r.firstInterest)],
["अंतिम भुगतान", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "विनिमय दर" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " की दर पर " + fmtNum(r.rate, 2) + " में बदलता है " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "राशि: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "रूपांतरित राशि: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "राशि दिखाता बार " + fmtNum(r.amount, 2) + " रूपांतरित राशि के मुकाबले " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["रूपांतरित करने वाली राशि", fmtNum(r.amount, 2)],
["विनिमय दर (आपके द्वारा टाइप की गई)", fmtNum(r.rate, 2)],
["रूपांतरित राशि (आपका परिणाम)", fmtNum(r.converted, 2)],
["उल्टी दर", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00 की दर पर समान राशि", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "कुल मासिक भुगतान" }, { id: "balance1", label: "ऋण 1 शेष" }, { id: "rate1", label: "ऋण 1 वार्षिक दर" }, { id: "balance2", label: "ऋण 2 शेष" }, { id: "rate2", label: "ऋण 2 वार्षिक दर" }, { id: "balance3", label: "ऋण 3 शेष" }, { id: "rate3", label: "ऋण 3 वार्षिक दर" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "मासिक भुगतान $0.00 से अधिक होना चाहिए।" };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "ऋण " + i });
});
if (!debts.length) return { state: "invalid", message: "$0.00 से ऊपर शेष वाला कम से कम एक ऋण जोड़ें।" };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "आपका भुगतान " + money(r.values.payment) + " मासिक ब्याज को कवर नहीं करता " + money(firstInterest) + ", इसलिए ऋण कभी नहीं घटते।" };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "यह भुगतान ऋणों को कभी साफ नहीं करता।" };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " महीने, " + money(r.snow.interest) + " ब्याज। Avalanche: " + r.aval.months + " महीने, " + money(r.aval.interest) + " ब्याज।";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "कुल ऋण " + money(r.total) + "। Snowball क्रम: " + r.snowOrder + "। Avalanche क्रम: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "कुल ऋण: " + money(r.total);
ctx.legendB.textContent = "Avalanche ब्याज: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "कुल ऋण दिखाता बार " + money(r.total) + " ऋण से बाहर और avalanche ब्याज");
renderTable(ctx.breakBody, [
["कुल ऋण", money(r.total)],
["मासिक भुगतान", money(r.payment)],
["Snowball महीने", r.snow.months + " महीने"],
["Snowball ब्याज", money(r.snow.interest)],
["Avalanche महीने", r.aval.months + " महीने"],
["Avalanche ब्याज", money(r.aval.interest)],
["Snowball क्रम", r.snowOrder],
["Avalanche क्रम", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "घर की कीमत" }, { id: "percent", label: "जमा प्रतिशत", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "जमा " + money(r.deposit) + " पर एक " + money(r.price) + " घर से ऋण बचता है " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "जमा: " + money(r.deposit);
ctx.legendB.textContent = "उधार लेने के लिए शेष ऋण: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "जमा दिखाता बार " + money(r.deposit) + " घर की कीमत में से " + money(r.price));
renderTable(ctx.breakBody, [
["घर की कीमत", money(r.price)],
["जमा प्रतिशत", fmtNum(r.percent, 2) + "%"],
["जमा (आपका परिणाम)", money(r.deposit)],
["उधार लेने के लिए शेष ऋण", money(r.loan)],
["5% पर जमा", money(r.price * 0.05)],
["10% पर जमा", money(r.price * 0.10)],
["20% पर जमा", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "एक वर्ष में चलाए गए मील" }, { id: "mpg", label: "मील प्रति गैलन" }, { id: "fuel_price", label: "प्रति गैलन पेट्रोल मूल्य" }, { id: "kwh_per_mile", label: "प्रति मील उपयोग किए गए kWh" }, { id: "elec_price", label: "प्रति kWh बिजली मूल्य" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "पेट्रोल: " + money(r.petrol) + " प्रति वर्ष, बिजली: " + money(r.ev) + " प्रति वर्ष"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "प्रति वर्ष 0 मील के साथ, दोनों की लागत प्रति वर्ष $0.00 है।";
else if (r.petrol < r.ev) sentence = "पेट्रोल लागत " + money(diff) + " प्रति वर्ष कम। पेट्रोल है " + money(r.petrol / r.miles) + " प्रति मील; बिजली है " + money(r.ev / r.miles) + " प्रति मील।";
else if (r.ev < r.petrol) sentence = "बिजली लागत " + money(diff) + " प्रति वर्ष कम। पेट्रोल है " + money(r.petrol / r.miles) + " प्रति मील; बिजली है " + money(r.ev / r.miles) + " प्रति मील।";
else sentence = "दोनों की वार्षिक लागत समान है।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "पेट्रोल: " + money(r.petrol) + " प्रति वर्ष";
ctx.legendB.textContent = "बिजली: " + money(r.ev) + " प्रति वर्ष";
ctx.bar.setAttribute("aria-label", "सबसे महँगे के मुकाबले सस्ती वार्षिक लागत दिखाता बार");
renderTable(ctx.breakBody, [
["प्रति वर्ष पेट्रोल लागत", money(r.petrol)],
["प्रति वर्ष बिजली लागत", money(r.ev)],
["प्रति वर्ष अंतर", money(diff)],
["प्रति मील पेट्रोल लागत", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["प्रति मील बिजली लागत", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "पाठ्यक्रम " + i + " क्रेडिट घंटे", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "पाठ्यक्रम " + i + " ग्रेड A, B, C, D या F होना चाहिए।" };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "पाठ्यक्रम " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "पाठ्यक्रम " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "ग्रेड और क्रेडिट वाला कम से कम एक पाठ्यक्रम जोड़ें।" };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "कुल ग्रेड अंक " + fmtNum(r.totalPoints, 2) + " से अधिक " + r.totalCredits + " क्रेडिट।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "आपका GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "पैमाने का शीर्ष: 4.00";
ctx.bar.setAttribute("aria-label", "GPA दिखाता बार " + fmtNum(r.gpa, 2) + " 4.00 में से");
var rows = [["कुल क्रेडिट", "" + r.totalCredits], ["कुल ग्रेड अंक", fmtNum(r.totalPoints, 2)], ["GPA (आपका परिणाम)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["पाठ्यक्रम " + (i + 1) + " (" + c.grade + ", " + c.credits + " क्रेडिट)", fmtNum(c.points, 2) + " अंक"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "वार्षिक आय" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "अन्य मासिक ऋण भुगतान" }, { id: "rate", label: "बंधक दर" }, { id: "years", label: "बंधक अवधि" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "बंधक अवधि शून्य वर्ष नहीं हो सकती।" };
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
sentenceText: "सबसे बड़ा मासिक भुगतान " + money(r.payment) + " के ऋण को सहारा देता है " + money(r.loan) + "; आपके " + money(r.deposit) + " जमा, सबसे ऊँची कीमत है " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "सबसे बड़ा ऋण: " + money(r.loan);
ctx.legendB.textContent = "जमा: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "सबसे बड़ा ऋण दिखाता बार " + money(r.loan) + " सबसे ऊँची कीमत में से " + money(r.price));
renderTable(ctx.breakBody, [
["मासिक आय", money(r.income / 12)],
["मासिक आय का 28%", money(r.income / 12 * 0.28)],
["सबसे बड़ा मासिक भुगतान (ऋणों के बाद)", money(r.payment)],
["सबसे बड़ा ऋण", money(r.loan)],
["Deposit", money(r.deposit)],
["सबसे ऊँची घर कीमत", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "पुरुष या महिला चुनें।" };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "स्वस्थ सीमा " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb)। Devine आदर्श: " + fmtNum(r.devine, 1) + " kg।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "स्वस्थ सीमा: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine आदर्श: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "स्वस्थ सीमा के भीतर Devine आदर्श वज़न दिखाता बार");
renderTable(ctx.breakBody, [
["सबसे कम स्वस्थ वज़न", fmtNum(r.low, 1) + " kg"],
["सबसे ऊँचा स्वस्थ वज़न", fmtNum(r.high, 1) + " kg"],
["सबसे कम स्वस्थ वज़न", fmtNum(r.low * 2.20462, 1) + " lb"],
["सबसे ऊँचा स्वस्थ वज़न", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine आदर्श वज़न", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "वार्षिक मुद्रास्फीति दर" }]);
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
sentenceText: r.amount === 0 ? "$0.00 की राशि दर कुछ भी हो, $0.00 ही रहती है।" :
money(r.amount) + " से " + r.years + " वर्ष पहले " + fmtNum(r.rate, 2) + "% प्रति वर्ष है " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "पिछली राशि: " + money(r.amount);
ctx.legendB.textContent = "आज की राशि: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "पिछली राशि दिखाता बार " + money(r.amount) + " आज की राशि में से " + money(r.adjusted));
renderTable(ctx.breakBody, [
["पिछले वर्ष की राशि", money(r.amount)],
["आज के पैसे में राशि (आपका परिणाम)", money(r.adjusted)],
["डॉलर में वृद्धि", money(rise)],
["प्रतिशत में वृद्धि", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["प्रति वर्ष 2% पर समान राशि", money(r.amount * Math.pow(1.02, r.years))],
["प्रति वर्ष 5% पर समान राशि", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "ऋण A राशि" }, { id: "rate_a", label: "ऋण A दर" }, { id: "years_a", label: "ऋण A अवधि" }, { id: "amount_b", label: "ऋण B राशि" }, { id: "rate_b", label: "ऋण B दर" }, { id: "years_b", label: "ऋण B अवधि" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "ऋण अवधि शून्य वर्ष नहीं हो सकती।" };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "ऋण A की लागत " + money(r.ib - r.ia) + " कुल ब्याज में कम";
if (r.ib < r.ia) return "ऋण A की लागत " + money(r.ia - r.ib) + " कुल ब्याज में अधिक";
return "दोनों ऋणों की कुल ब्याज लागत समान है";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ऋण A: " + money(r.pa) + " प्रति माह, " + money(r.ia) + " ब्याज। Loan B: " + money(r.pb) + " प्रति माह, " + money(r.ib) + " ब्याज।"
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "सस्ता ऋण ब्याज: " + money(cheaper);
ctx.legendB.textContent = "सबसे महँगा ऋण ब्याज: " + money(dearer);
ctx.bar.setAttribute("aria-label", "सस्ता कुल ब्याज दिखाता बार " + money(cheaper) + " सबसे महँगे के मुकाबले " + money(dearer));
renderTable(ctx.breakBody, [
["ऋण A मासिक भुगतान", money(r.pa)],
["ऋण A कुल ब्याज", money(r.ia)],
["ऋण A कुल भुगतान", money(r.ta)],
["ऋण B मासिक भुगतान", money(r.pb)],
["ऋण B कुल ब्याज", money(r.ib)],
["ऋण B कुल भुगतान", money(r.tb)],
["कुल ब्याज में अंतर", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "दैनिक कैलोरी" },
{ id: "protein", label: "प्रोटीन प्रतिशत", max: 100 },
{ id: "carbs", label: "कार्ब्स प्रतिशत", max: 100 },
{ id: "fat", label: "वसा प्रतिशत", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "प्रोटीन " + r.protein + " g, कार्ब्स " + r.carbs + " g, वसा " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "प्रोटीन देता है " + kcalP + " कैलोरी, कार्ब्स " + kcalC + " और वसा " + kcalF + ", पूर्णांकित ग्रामों से।"
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "प्रोटीन कैलोरी: " + kcalP;
ctx.legendB.textContent = "कार्ब्स और वसा कैलोरी: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "कुल में से प्रोटीन कैलोरी दिखाता बार");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " कैलोरी)"],
["Carbs", r.carbs + " g (" + kcalC + " कैलोरी)"],
["Fat", r.fat + " g (" + kcalF + " कैलोरी)"],
["पूर्णांकित ग्रामों से कुल", total + " कैलोरी"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/mile"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "गति " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) से अधिक " + fmtNum(r.distance, 2) + " km में " + fmtNum(r.time, 2) + " मिनट।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "प्रति km गति: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "प्रति मील गति: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "गति दिखाता बार " + fmtNum(kmh, 2) + " 20 km/h में से km/h");
renderTable(ctx.breakBody, [
["प्रति किलोमीटर गति", fmtPace(r.perKm) + " min/km"],
["प्रति मील गति", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " मिनट"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "अपने अंतिम मासिक धर्म के पहले दिन के लिए मान्य तिथि चुनें।" };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "अंतिम मासिक धर्म भविष्य में शुरू नहीं हो सकता।" };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "नियत तिथि बीत चुकी" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "यह अंतिम मासिक धर्म के पहले दिन से 40 सप्ताह है। आप लगभग " + r.weeks + " सप्ताह गर्भवती आज।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "गर्भवती सप्ताह: " + r.weeks;
ctx.legendB.textContent = "पूरी गर्भावस्था: 40 सप्ताह";
ctx.bar.setAttribute("aria-label", "बार दिखा रहा है " + r.weeks + " 40 में से सप्ताह");
renderTable(ctx.breakBody, [
["अनुमानित नियत तिथि (आपका परिणाम)", fmtDate(r.due)],
["गर्भावस्था का सप्ताह", r.weeks + " सप्ताह"],
["Trimester", r.trimester],
["अंतिम मासिक धर्म का पहला दिन", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "ऋण शेष" }, { id: "current_rate", label: "वर्तमान दर" }, { id: "new_rate", label: "नई दर" }, { id: "years", label: "नई ऋण अवधि" }, { id: "costs", label: "पुनर्वित्त शुल्क" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "नई ऋण अवधि शून्य वर्ष नहीं हो सकती।" };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "बचाएँ " + money(r.saving) + " प्रति माह";
if (r.saving < 0) return "लागत " + money(-r.saving) + " प्रति माह अधिक";
return "मासिक भुगतान में कोई बदलाव नहीं";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "पुराना भुगतान " + money(r.oldPayment) + ", नया भुगतान " + money(r.newPayment) + ". " +
(r.saving > 0 ? "वह " + money(r.costs) + " शुल्क अपने आप में भुगतान करते हैं " + r.breakEven + " महीने।" :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "भुगतान समान हैं।")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "मासिक बचत: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "पुराना मासिक भुगतान: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "मासिक बचत दिखाता बार " + money(Math.max(0, r.saving)) + " पुराने भुगतान के मुकाबले " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["पुराना मासिक भुगतान", money(r.oldPayment)],
["नया मासिक भुगतान", money(r.newPayment)],
["मासिक बचत (आपका परिणाम)", money(r.saving)],
["पुनर्वित्त शुल्क", money(r.costs)],
["लाभ में आने वाला महीना", r.breakEven !== null ? r.breakEven + " महीने" : "कोई लाभ में आने वाला महीना नहीं"],
["पूरी अवधि में बचत (शुल्क के बाद)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "मासिक किराया" }, { id: "price", label: "घर की कीमत" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "बंधक दर" }, { id: "years", label: "तुलना के वर्ष" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "वर्षों की संख्या शून्य नहीं हो सकती।" };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "जमा राशि घर की कीमत से अधिक नहीं हो सकती।" };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "खरीदना सस्ता है " + money(r.renting - r.buying);
if (r.renting < r.buying) return "किराया सस्ता है " + money(r.buying - r.renting);
return "दोनों की लागत समान है";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "खरीद लागत " + money(r.buying) + " से अधिक " + r.years + " वर्ष; किराए की लागत " + money(r.renting) + ". " +
(r.breakEven !== null ? "दोनों कुल लगभग बाद मिलते हैं " + fmtNum(r.breakEven, 2) + " वर्ष।" : "किराया मासिक बंधक भुगतान से कम है, इसलिए दोनों कुल कभी नहीं मिलते।")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "सस्ती पसंद कुल: " + money(cheaper);
ctx.legendB.textContent = "सबसे महँगी पसंद कुल: " + money(dearer);
ctx.bar.setAttribute("aria-label", "सस्ता कुल दिखाता बार " + money(cheaper) + " सबसे महँगे कुल के मुकाबले " + money(dearer));
renderTable(ctx.breakBody, [
["मासिक बंधक भुगतान (30-वर्ष अवधि)", money(r.payment)],
["से अधिक खरीदने की कुल लागत " + r.years + " वर्ष", money(r.buying)],
["से अधिक किराए पर लेने की कुल लागत " + r.years + " वर्ष", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["लाभ में आने वाला वर्ष", r.breakEven !== null ? "लगभग " + fmtNum(r.breakEven, 2) + " वर्ष" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "छूट प्रतिशत", max: 100 },
{ id: "tax", label: "कर प्रतिशत", max: 100 },
{ id: "tip", label: "टिप प्रतिशत", max: 100 }]);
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
sentenceText: " के बाद" + money(r.discountAmount) + " छूट, " + money(r.taxAmount) + " कर और एक " + money(r.tipAmount) + " टिप, कुल है " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "अंतिम कुल: " + money(r.total);
ctx.legendB.textContent = "छूट से पहले कीमत: " + money(r.price);
ctx.bar.setAttribute("aria-label", "अंतिम कुल दिखाता बार " + money(r.total) + " आरंभिक मूल्य के मुकाबले " + money(r.price));
renderTable(ctx.breakBody, [
["छूट से पहले कीमत", money(r.price)],
["छूट (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["छूट के बाद कीमत", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["अंतिम कुल (आपका परिणाम)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "चुनें कि आप क्या बदल रहे हैं: लंबाई, वज़न, आयतन, तापमान, क्षेत्रफल या गति।" };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "तापमान इकाई चुनें: सेल्सियस, फ़ारेनहाइट या केल्विन।" };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "के लिए from इकाई और to इकाई चुनें " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " है " + fmtNum(r.converted, 4) + " " + r.to + "। उल्टा है 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "रूपांतरित: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "मूल: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "रूपांतरित मान दिखाता बार " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["रूपांतरित मान (आपका परिणाम)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["रूपांतरण गुणांक", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["उल्टा रूपांतरण", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Pack A कीमत" }, { id: "size_a", label: "Pack A आकार" }, { id: "price_b", label: "Pack B कीमत" }, { id: "size_b", label: "Pack B आकार" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Pack A बेहतर मूल्य है";
if (r.ub < r.ua) return "Pack B बेहतर मूल्य है";
return "दोनों पैक की लागत समान है";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Pack A $ बचाता है" + fmtNum(r.ub - r.ua, 4) + " प्रति इकाई।" :
r.ub < r.ua ? "Pack B $ बचाता है" + fmtNum(r.ua - r.ub, 4) + " प्रति इकाई।" : "दोनों पैक की प्रति इकाई लागत समान है।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pack A: $" + fmtNum(r.ua, 4) + " प्रति इकाई। Pack B: $" + fmtNum(r.ub, 4) + " प्रति इकाई। " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "सस्ता पैक: $" + fmtNum(cheaper, 4) + " प्रति इकाई";
ctx.legendB.textContent = "सबसे महँगा पैक: $" + fmtNum(dearer, 4) + " प्रति इकाई";
ctx.bar.setAttribute("aria-label", "सबसे महँगे के मुकाबले सस्ती इकाई कीमत दिखाता बार");
renderTable(ctx.breakBody, [
["Pack A इकाई मूल्य", "$" + fmtNum(r.ua, 4) + " प्रति इकाई"],
["Pack B इकाई मूल्य", "$" + fmtNum(r.ub, 4) + " प्रति इकाई"],
["प्रति इकाई अंतर", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["बेहतर मूल्य (आपका परिणाम)", verdict]
]);
}
};
