ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "ঋণের পরিমাণ" }, { id: "rate", label: "বার্ষিক সুদের হার" }, { id: "years", label: "ঋণের মেয়াদ" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ঋণের মেয়াদ শূন্য বছর হতে পারে না।" };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "আপনার মাসিক পেমেন্ট " + money(r.payment) + "। " + r.years + " " + pluralWord(r.years, "year", "years") + " আপনি দেন " + money(total) + " মোট, যার মধ্যে " + money(r.totalInterest) + " হল সুদ।"
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "ঋণের পরিমাণ: " + money(r.amount);
ctx.legendB.textContent = "মোট সুদ: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "ঋণের পরিমাণের বার " + money(r.amount) + " মোট প্রদত্ত অর্থের মধ্যে " + money(total));
var rows = [["মাসিক পেমেন্ট", money(r.payment)], ["মোট প্রদত্ত " + r.years + " বছর", money(total)], ["মোট সুদ", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["বছর " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["বছর " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["বছর " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["মাস " + m.month + " পেমেন্ট", money(r.payment) + " (সুদ " + money(m.interest) + ", আসল " + money(m.principal) + ", ব্যালেন্স " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "পুরুষ বা মহিলা বেছে নিন।" };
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
cat = v < 6 ? "অপরিহার্য চর্বি" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "অপরিহার্য চর্বি" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "শরীরের চর্বি প্রায় " + fmtNum(r.value, 1) + "% (US Navy পদ্ধতি)। বিভাগ: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "আপনার শরীরের চর্বি: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "বিভাগ: " + r.category;
ctx.bar.setAttribute("aria-label", "শরীরের চর্বির বার " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["শরীরের চর্বির শতাংশ (আপনার ফলাফল)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " কেজি"],
["চর্বির ভর", fmtNum(r.fatMass, 1) + " কেজি"],
["চর্বিহীন ভর", fmtNum(r.leanMass, 1) + " কেজি"],
["কোমর বিয়োগ ঘাড়", fmtNum(r.waist - r.neck, 2) + " সেমি"],
["Height", fmtNum(r.height, 2) + " সেমি"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "মাসিক আয়" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "প্রয়োজন " + money(r.needs) + ", চাওয়া " + money(r.wants) + ", সঞ্চয় " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% প্রয়োজনে, 30% চাহিদায় এবং 20% সঞ্চয়ে, " + money(r.income) + " প্রতি মাসে করের পর।"
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "প্রয়োজন (50%): " + money(r.needs);
ctx.legendB.textContent = "চাহিদা (30%) এবং সঞ্চয় (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "আয়ের 50% প্রয়োজনের বার");
renderTable(ctx.breakBody, [
["করের পর মাসিক আয়", money(r.income)],
["প্রয়োজন (50%)", money(r.needs)],
["চাহিদা (30%)", money(r.wants)],
["সঞ্চয় (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "কার্ড ব্যালেন্স" }, { id: "rate", label: "বার্ষিক সুদের হার" }, { id: "payment", label: "মাসিক পেমেন্ট" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "মাসিক পেমেন্ট $0.00-এর বেশি হতে হবে।" };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "আপনার পেমেন্ট " + money(r.values.payment) + " মাসিক সুদ মেটায় না " + money(firstInterest) + ", তাই ব্যালেন্স কখনো কমে না।" };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " মাস, " + money(r.interest) + " সুদ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "মোট প্রদত্ত " + money(r.totalPaid) + " ধরে " + r.months + " মাস। প্রথম মাসের সুদ " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "কার্ড ব্যালেন্স: " + money(r.balance);
ctx.legendB.textContent = "মোট সুদ: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "কার্ড ব্যালেন্সের বার " + money(r.balance) + " মোট প্রদত্ত অর্থের মধ্যে " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["কার্ড শোধ করতে মাস", r.months + " মাস"],
["মোট প্রদত্ত", money(r.totalPaid)],
["মোট সুদ (আপনার ফলাফল)", money(r.interest)],
["প্রথম মাসের সুদ", money(r.firstInterest)],
["শেষ পেমেন্ট", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "বিনিময় হার" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " হারে " + fmtNum(r.rate, 2) + " রূপান্তরিত হয় " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "পরিমাণ: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "রূপান্তরিত পরিমাণ: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "পরিমাণের বার " + fmtNum(r.amount, 2) + " রূপান্তরিত পরিমাণের বিপরীতে " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["রূপান্তর করার পরিমাণ", fmtNum(r.amount, 2)],
["বিনিময় হার (আপনি লিখেছেন)", fmtNum(r.rate, 2)],
["রূপান্তরিত পরিমাণ (আপনার ফলাফল)", fmtNum(r.converted, 2)],
["বিপরীত হার", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00 হারে একই পরিমাণ", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "মোট মাসিক পেমেন্ট" }, { id: "balance1", label: "ঋণ 1 ব্যালেন্স" }, { id: "rate1", label: "ঋণ 1 বার্ষিক হার" }, { id: "balance2", label: "ঋণ 2 ব্যালেন্স" }, { id: "rate2", label: "ঋণ 2 বার্ষিক হার" }, { id: "balance3", label: "ঋণ 3 ব্যালেন্স" }, { id: "rate3", label: "ঋণ 3 বার্ষিক হার" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "মাসিক পেমেন্ট $0.00-এর বেশি হতে হবে।" };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "ঋণ " + i });
});
if (!debts.length) return { state: "invalid", message: "$0.00-এর বেশি ব্যালেন্সসহ অন্তত একটি ঋণ যোগ করুন।" };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "আপনার পেমেন্ট " + money(r.values.payment) + " মাসিক সুদ মেটায় না " + money(firstInterest) + ", তাই ঋণ কখনো কমে না।" };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "এই পেমেন্ট কখনো ঋণ শোধ করে না।" };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " মাস, " + money(r.snow.interest) + " সুদ। Avalanche: " + r.aval.months + " মাস, " + money(r.aval.interest) + " সুদ।";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "মোট ঋণ " + money(r.total) + "। Snowball ক্রম: " + r.snowOrder + "। Avalanche ক্রম: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "মোট ঋণ: " + money(r.total);
ctx.legendB.textContent = "Avalanche সুদ: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "মোট ঋণের বার " + money(r.total) + " ঋণমুক্তি প্লাস অ্যাভালাঞ্চ সুদ");
renderTable(ctx.breakBody, [
["মোট ঋণ", money(r.total)],
["মাসিক পেমেন্ট", money(r.payment)],
["Snowball মাস", r.snow.months + " মাস"],
["Snowball সুদ", money(r.snow.interest)],
["Avalanche মাস", r.aval.months + " মাস"],
["Avalanche সুদ", money(r.aval.interest)],
["Snowball ক্রম", r.snowOrder],
["Avalanche ক্রম", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "বাড়ির দাম" }, { id: "percent", label: "জমার শতাংশ", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "জমা " + money(r.deposit) + " একটি " + money(r.price) + " বাড়ি ঋণ রেখে যায় " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "জমা: " + money(r.deposit);
ctx.legendB.textContent = "ধার নেওয়ার বাকি ঋণ: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "জমার বার " + money(r.deposit) + " বাড়ির দামের মধ্যে " + money(r.price));
renderTable(ctx.breakBody, [
["বাড়ির দাম", money(r.price)],
["জমার শতাংশ", fmtNum(r.percent, 2) + "%"],
["জমা (আপনার ফলাফল)", money(r.deposit)],
["ধার নেওয়ার বাকি ঋণ", money(r.loan)],
["5% জমা", money(r.price * 0.05)],
["10% জমা", money(r.price * 0.10)],
["20% জমা", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "এক বছরে চালানো মাইল" }, { id: "mpg", label: "প্রতি গ্যালনে মাইল" }, { id: "fuel_price", label: "প্রতি গ্যালন পেট্রোলের দাম" }, { id: "kwh_per_mile", label: "প্রতি মাইলে ব্যবহৃত kWh" }, { id: "elec_price", label: "প্রতি kWh বিদ্যুতের দাম" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "পেট্রোল: " + money(r.petrol) + " প্রতি বছর, বিদ্যুৎ: " + money(r.ev) + " প্রতি বছর"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "বছরে 0 মাইল চললে, দুটোরই বার্ষিক খরচ $0.00।";
else if (r.petrol < r.ev) sentence = "পেট্রোল খরচ " + money(diff) + " এক বছর কম। পেট্রোল " + money(r.petrol / r.miles) + " প্রতি মাইল; বৈদ্যুতিক " + money(r.ev / r.miles) + " প্রতি মাইল।";
else if (r.ev < r.petrol) sentence = "বৈদ্যুতিক খরচ " + money(diff) + " এক বছর কম। পেট্রোল " + money(r.petrol / r.miles) + " প্রতি মাইল; বৈদ্যুতিক " + money(r.ev / r.miles) + " প্রতি মাইল।";
else sentence = "দুটোর বার্ষিক খরচ একই।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "পেট্রোল: " + money(r.petrol) + " প্রতি বছর";
ctx.legendB.textContent = "বৈদ্যুতিক: " + money(r.ev) + " প্রতি বছর";
ctx.bar.setAttribute("aria-label", "সবচেয়ে দামি বার্ষিক খরচের বিপরীতে সস্তা বার্ষিক খরচের বার");
renderTable(ctx.breakBody, [
["প্রতি বছর পেট্রোল খরচ", money(r.petrol)],
["প্রতি বছর বৈদ্যুতিক খরচ", money(r.ev)],
["প্রতি বছর পার্থক্য", money(diff)],
["প্রতি মাইল পেট্রোল খরচ", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["প্রতি মাইল বৈদ্যুতিক খরচ", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "কোর্স " + i + " ক্রেডিট ঘণ্টা", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "কোর্স " + i + " গ্রেড A, B, C, D বা F হতে হবে।" };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "কোর্স " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "কোর্স " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "গ্রেড ও ক্রেডিটসহ অন্তত একটি কোর্স যোগ করুন।" };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "মোট গ্রেড পয়েন্ট " + fmtNum(r.totalPoints, 2) + " ধরে " + r.totalCredits + " ক্রেডিট।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "আপনার GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "স্কেলের শীর্ষ: 4.00";
ctx.bar.setAttribute("aria-label", "GPA-এর বার " + fmtNum(r.gpa, 2) + " 4.00-এর মধ্যে");
var rows = [["মোট ক্রেডিট", "" + r.totalCredits], ["মোট গ্রেড পয়েন্ট", fmtNum(r.totalPoints, 2)], ["GPA (আপনার ফলাফল)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["কোর্স " + (i + 1) + " (" + c.grade + ", " + c.credits + " ক্রেডিট)", fmtNum(c.points, 2) + " পয়েন্ট"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "বার্ষিক আয়" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "অন্যান্য মাসিক ঋণের পেমেন্ট" }, { id: "rate", label: "মর্টগেজ হার" }, { id: "years", label: "মর্টগেজ মেয়াদ" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "মর্টগেজ মেয়াদ শূন্য বছর হতে পারে না।" };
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
sentenceText: "সবচেয়ে বড় মাসিক পেমেন্ট " + money(r.payment) + " ঋণ সমর্থন করে " + money(r.loan) + "; আপনার " + money(r.deposit) + " জমা সর্বোচ্চ দাম " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "সবচেয়ে বড় ঋণ: " + money(r.loan);
ctx.legendB.textContent = "জমা: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "সবচেয়ে বড় ঋণের বার " + money(r.loan) + " সর্বোচ্চ দামের মধ্যে " + money(r.price));
renderTable(ctx.breakBody, [
["মাসিক আয়", money(r.income / 12)],
["মাসিক আয়ের 28%", money(r.income / 12 * 0.28)],
["সবচেয়ে বড় মাসিক পেমেন্ট (ঋণের পর)", money(r.payment)],
["সবচেয়ে বড় ঋণ", money(r.loan)],
["Deposit", money(r.deposit)],
["সর্বোচ্চ বাড়ির দাম", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "পুরুষ বা মহিলা বেছে নিন।" };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " কেজি"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "স্বাস্থ্যকর সীমা " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " কেজি (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " পাউন্ড)। Devine আদর্শ: " + fmtNum(r.devine, 1) + " কেজি।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "স্বাস্থ্যকর সীমা: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " কেজি";
ctx.legendB.textContent = "Devine আদর্শ: " + fmtNum(r.devine, 1) + " কেজি";
ctx.bar.setAttribute("aria-label", "স্বাস্থ্যকর সীমার মধ্যে Devine আদর্শ ওজনের বার");
renderTable(ctx.breakBody, [
["সর্বনিম্ন স্বাস্থ্যকর ওজন", fmtNum(r.low, 1) + " কেজি"],
["সর্বোচ্চ স্বাস্থ্যকর ওজন", fmtNum(r.high, 1) + " কেজি"],
["সর্বনিম্ন স্বাস্থ্যকর ওজন", fmtNum(r.low * 2.20462, 1) + " পাউন্ড"],
["সর্বোচ্চ স্বাস্থ্যকর ওজন", fmtNum(r.high * 2.20462, 1) + " পাউন্ড"],
["Devine আদর্শ ওজন", fmtNum(r.devine, 1) + " কেজি"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "বার্ষিক মুদ্রাস্ফীতির হার" }]);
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
sentenceText: r.amount === 0 ? "$0.00-এর পরিমাণ হার যাই হোক $0.00-ই থাকে।" :
money(r.amount) + " থেকে " + r.years + " বছর আগে " + fmtNum(r.rate, 2) + "% প্রতি বছর হল " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "অতীত পরিমাণ: " + money(r.amount);
ctx.legendB.textContent = "আজকের পরিমাণ: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "অতীত পরিমাণের বার " + money(r.amount) + " আজকের পরিমাণের মধ্যে " + money(r.adjusted));
renderTable(ctx.breakBody, [
["গত বছরের পরিমাণ", money(r.amount)],
["আজকের টাকায় পরিমাণ (আপনার ফলাফল)", money(r.adjusted)],
["ডলারে বৃদ্ধি", money(rise)],
["শতাংশে বৃদ্ধি", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["2% বার্ষিক হারে একই পরিমাণ", money(r.amount * Math.pow(1.02, r.years))],
["5% বার্ষিক হারে একই পরিমাণ", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "ঋণ A পরিমাণ" }, { id: "rate_a", label: "ঋণ A হার" }, { id: "years_a", label: "ঋণ A মেয়াদ" }, { id: "amount_b", label: "ঋণ B পরিমাণ" }, { id: "rate_b", label: "ঋণ B হার" }, { id: "years_b", label: "ঋণ B মেয়াদ" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "ঋণের মেয়াদ শূন্য বছর হতে পারে না।" };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "ঋণ A খরচ " + money(r.ib - r.ia) + " মোট সুদে কম";
if (r.ib < r.ia) return "ঋণ A খরচ " + money(r.ia - r.ib) + " মোট সুদে আরও";
return "দুটো ঋণের মোট সুদ একই";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ঋণ A: " + money(r.pa) + " প্রতি মাসে, " + money(r.ia) + " সুদ। Loan B: " + money(r.pb) + " প্রতি মাসে, " + money(r.ib) + " সুদ।"
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "সস্তা ঋণের সুদ: " + money(cheaper);
ctx.legendB.textContent = "দামি ঋণের সুদ: " + money(dearer);
ctx.bar.setAttribute("aria-label", "সস্তা মোট সুদের বার " + money(cheaper) + " সবচেয়ে দামির বিপরীতে " + money(dearer));
renderTable(ctx.breakBody, [
["ঋণ A মাসিক পেমেন্ট", money(r.pa)],
["ঋণ A মোট সুদ", money(r.ia)],
["ঋণ A মোট প্রদত্ত", money(r.ta)],
["ঋণ B মাসিক পেমেন্ট", money(r.pb)],
["ঋণ B মোট সুদ", money(r.ib)],
["ঋণ B মোট প্রদত্ত", money(r.tb)],
["মোট সুদের পার্থক্য", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "দৈনিক ক্যালোরি" },
{ id: "protein", label: "প্রোটিনের শতাংশ", max: 100 },
{ id: "carbs", label: "কার্বোহাইড্রেটের শতাংশ", max: 100 },
{ id: "fat", label: "চর্বির শতাংশ", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "প্রোটিন " + r.protein + " গ্রাম, কার্বোহাইড্রেট " + r.carbs + " গ্রাম, ফ্যাট " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "প্রোটিন দেয় " + kcalP + " ক্যালোরি, কার্বোহাইড্রেট " + kcalC + " এবং ফ্যাট " + kcalF + ", গোল করা গ্রাম থেকে।"
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "প্রোটিন ক্যালোরি: " + kcalP;
ctx.legendB.textContent = "কার্বোহাইড্রেট ও ফ্যাট ক্যালোরি: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "মোটের মধ্যে প্রোটিন ক্যালোরির বার");
renderTable(ctx.breakBody, [
["Protein", r.protein + " গ্রাম (" + kcalP + " ক্যালোরি)"],
["Carbs", r.carbs + " গ্রাম (" + kcalC + " ক্যালোরি)"],
["Fat", r.fat + " গ্রাম (" + kcalF + " ক্যালোরি)"],
["গোল করা গ্রাম থেকে মোট", total + " ক্যালোরি"]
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
format: function (r) { return fmtPace(r.perKm) + " মিনিট/কিমি, " + fmtPace(r.perMile) + " মিনিট/মাইল"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "গতি " + fmtNum(kmh, 2) + " কিমি/ঘণ্টা (" + fmtNum(mph, 2) + " মাইল/ঘণ্টা) " + fmtNum(r.distance, 2) + " কিমি " + fmtNum(r.time, 2) + " মিনিট।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "প্রতি km গতি: " + fmtPace(r.perKm) + " মিনিট/কিমি";
ctx.legendB.textContent = "প্রতি মাইল গতি: " + fmtPace(r.perMile) + " মিনিট/মাইল";
ctx.bar.setAttribute("aria-label", "গতির বার " + fmtNum(kmh, 2) + " কিমি/ঘণ্টা 20 কিমি/ঘণ্টার মধ্যে");
renderTable(ctx.breakBody, [
["প্রতি কিলোমিটারে গতি", fmtPace(r.perKm) + " মিনিট/কিমি"],
["প্রতি মাইলে গতি", fmtPace(r.perMile) + " মিনিট/মাইল"],
["Speed", fmtNum(kmh, 2) + " কিমি/ঘণ্টা"],
["Speed", fmtNum(mph, 2) + " মাইল/ঘণ্টা"],
["Distance", fmtNum(r.distance, 2) + " কিমি"],
["Time", fmtNum(r.time, 2) + " মিনিট"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "আপনার শেষ মাসিকের প্রথম দিনের জন্য একটি বৈধ তারিখ বেছে নিন।" };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "শেষ মাসিক ভবিষ্যতে শুরু হতে পারে না।" };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "নির্ধারিত তারিখের পরে" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "এটি শেষ মাসিকের প্রথম দিন থেকে 40 সপ্তাহ। আপনি প্রায় " + r.weeks + " সপ্তাহ গর্ভবতী আজ।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "গর্ভবতী সপ্তাহ: " + r.weeks;
ctx.legendB.textContent = "পূর্ণ গর্ভাবস্থা: 40 সপ্তাহ";
ctx.bar.setAttribute("aria-label", "বার দেখাচ্ছে " + r.weeks + " 40 সপ্তাহের মধ্যে সপ্তাহ");
renderTable(ctx.breakBody, [
["আনুমানিক নির্ধারিত তারিখ (আপনার ফলাফল)", fmtDate(r.due)],
["গর্ভাবস্থার সপ্তাহ", r.weeks + " সপ্তাহ"],
["Trimester", r.trimester],
["শেষ মাসিকের প্রথম দিন", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "ঋণের ব্যালেন্স" }, { id: "current_rate", label: "বর্তমান হার" }, { id: "new_rate", label: "নতুন হার" }, { id: "years", label: "নতুন ঋণের মেয়াদ" }, { id: "costs", label: "পুনঃঅর্থায়ন ফি" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "নতুন ঋণের মেয়াদ শূন্য বছর হতে পারে না।" };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "সঞ্চয় করুন " + money(r.saving) + " প্রতি মাসে";
if (r.saving < 0) return "খরচ " + money(-r.saving) + " প্রতি মাসে আরও";
return "মাসিক পেমেন্টে কোনো পরিবর্তন নেই";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "পুরনো পেমেন্ট " + money(r.oldPayment) + ", নতুন পেমেন্ট " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " ফি নিজের খরচ উঠিয়ে দেয় " + r.breakEven + " মাস।" :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "পেমেন্টগুলো একই।")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "মাসিক সঞ্চয়: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "পুরনো মাসিক পেমেন্ট: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "মাসিক সঞ্চয়ের বার " + money(Math.max(0, r.saving)) + " পুরনো পেমেন্টের বিপরীতে " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["পুরনো মাসিক পেমেন্ট", money(r.oldPayment)],
["নতুন মাসিক পেমেন্ট", money(r.newPayment)],
["মাসিক সঞ্চয় (আপনার ফলাফল)", money(r.saving)],
["পুনঃঅর্থায়ন ফি", money(r.costs)],
["ব্রেক-ইভেন মাস", r.breakEven !== null ? r.breakEven + " মাস" : "কোনো ব্রেক-ইভেন মাস নেই"],
["পুরো মেয়াদে সঞ্চয় (ফির পর)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "মাসিক ভাড়া" }, { id: "price", label: "বাড়ির দাম" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "মর্টগেজ হার" }, { id: "years", label: "তুলনা করার বছর" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "বছরের সংখ্যা শূন্য হতে পারে না।" };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "জমা বাড়ির দামের চেয়ে বেশি হতে পারে না।" };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "কেনা সস্তা " + money(r.renting - r.buying);
if (r.renting < r.buying) return "ভাড়া সস্তা " + money(r.buying - r.renting);
return "দুটোর খরচ একই";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "কেনার খরচ " + money(r.buying) + " ধরে " + r.years + " বছর; ভাড়া খরচ " + money(r.renting) + ". " +
(r.breakEven !== null ? "দুটি মোট প্রায় পরে মিলবে " + fmtNum(r.breakEven, 2) + " বছর।" : "ভাড়া মাসিক মর্টগেজ পেমেন্টের চেয়ে কম, তাই দুটি মোট কখনো মিলবে না।")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "সস্তা পছন্দের মোট: " + money(cheaper);
ctx.legendB.textContent = "দামি পছন্দের মোট: " + money(dearer);
ctx.bar.setAttribute("aria-label", "সস্তা মোটের বার " + money(cheaper) + " সবচেয়ে দামি মোটের বিপরীতে " + money(dearer));
renderTable(ctx.breakBody, [
["মাসিক মর্টগেজ পেমেন্ট (30 বছরের মেয়াদ)", money(r.payment)],
["মোট কেনার খরচ " + r.years + " বছর", money(r.buying)],
["মোট ভাড়ার খরচ " + r.years + " বছর", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["ব্রেক-ইভেন বছর", r.breakEven !== null ? "প্রায় " + fmtNum(r.breakEven, 2) + " বছর" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "ছাড়ের শতাংশ", max: 100 },
{ id: "tax", label: "করের শতাংশ", max: 100 },
{ id: "tip", label: "টিপের শতাংশ", max: 100 }]);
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
sentenceText: "একটি " + money(r.discountAmount) + " ছাড়, " + money(r.taxAmount) + " কর এবং একটি " + money(r.tipAmount) + " টিপ, মোট " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "চূড়ান্ত মোট: " + money(r.total);
ctx.legendB.textContent = "ছাড়ের আগে দাম: " + money(r.price);
ctx.bar.setAttribute("aria-label", "চূড়ান্ত মোটের বার " + money(r.total) + " শুরুর দামের বিপরীতে " + money(r.price));
renderTable(ctx.breakBody, [
["ছাড়ের আগে দাম", money(r.price)],
["ছাড় (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["ছাড়ের পর দাম", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["চূড়ান্ত মোট (আপনার ফলাফল)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "আপনি কী রূপান্তর করছেন তা বেছে নিন: দৈর্ঘ্য, ওজন, আয়তন, তাপমাত্রা, ক্ষেত্রফল বা গতি।" };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "তাপমাত্রার একক বেছে নিন: সেলসিয়াস, ফারেনহাইট বা কেলভিন।" };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "এর জন্য from একক এবং to একক বেছে নিন " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " হল " + fmtNum(r.converted, 4) + " " + r.to + "। বিপরীতটি 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "রূপান্তরিত: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "আসল: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "রূপান্তরিত মানের বার " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["রূপান্তরিত মান (আপনার ফলাফল)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["রূপান্তর গুণক", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["বিপরীত রূপান্তর", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "প্যাক A দাম" }, { id: "size_a", label: "প্যাক A আকার" }, { id: "price_b", label: "প্যাক B দাম" }, { id: "size_b", label: "প্যাক B আকার" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "প্যাক A ভালো মান";
if (r.ub < r.ua) return "প্যাক B ভালো মান";
return "দুটো প্যাকের খরচ একই";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "প্যাক A সাশ্রয় করে $" + fmtNum(r.ub - r.ua, 4) + " প্রতি ইউনিট।" :
r.ub < r.ua ? "প্যাক B সাশ্রয় করে $" + fmtNum(r.ua - r.ub, 4) + " প্রতি ইউনিট।" : "দুটো প্যাকের প্রতি ইউনিট খরচ একই।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "প্যাক A: $" + fmtNum(r.ua, 4) + " প্রতি ইউনিট। প্যাক B: $" + fmtNum(r.ub, 4) + " প্রতি ইউনিট। " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "সস্তা প্যাক: $" + fmtNum(cheaper, 4) + " প্রতি ইউনিট";
ctx.legendB.textContent = "দামি প্যাক: $" + fmtNum(dearer, 4) + " প্রতি ইউনিট";
ctx.bar.setAttribute("aria-label", "সবচেয়ে দামির বিপরীতে সস্তা একক দামের বার");
renderTable(ctx.breakBody, [
["প্যাক A একক দাম", "$" + fmtNum(r.ua, 4) + " প্রতি ইউনিট"],
["প্যাক B একক দাম", "$" + fmtNum(r.ub, 4) + " প্রতি ইউনিট"],
["প্রতি ইউনিট পার্থক্য", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["ভালো মান (আপনার ফলাফল)", verdict]
]);
}
};
