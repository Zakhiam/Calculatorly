ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "قرض کی رقم" }, { id: "rate", label: "سالانہ شرح سود" }, { id: "years", label: "قرض کی مدت" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "قرض کی مدت صفر سال نہیں ہو سکتی۔" };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "آپ کی ماہانہ ادائیگی ہے۔ " + money(r.payment) + ". ختم " + r.years + " " + pluralWord(r.years, "year", "years") + " آپ ادا کرتے ہیں " + money(total) + " مجموعی طور پر، جس میں سے " + money(r.totalInterest) + " سود ہے."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "قرض کی رقم: " + money(r.amount);
ctx.legendB.textContent = "کل سود: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "بار قرض کی رقم دکھا رہا ہے۔ " + money(r.amount) + " کل ادائیگی میں سے " + money(total));
var rows = [["ماہانہ ادائیگی", money(r.payment)], ["کل ادا کی گئی۔ " + r.years + " سال", money(total)], ["کل سود", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["سال " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["سال " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["سال " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["مہینہ " + m.month + " ادائیگی", money(r.payment) + " (سود " + money(m.interest) + "، پرنسپل " + money(m.principal) + "، توازن " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "مرد یا عورت کا انتخاب کریں۔" };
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
cat = v < 6 ? "ضروری چربی" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "ضروری چربی" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "جسم کی چربی کے بارے میں " + fmtNum(r.value, 1) + "% (امریکی بحریہ کا طریقہ)۔ زمرہ: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "آپ کے جسم کی چربی: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "زمرہ: " + r.category;
ctx.bar.setAttribute("aria-label", "بار جسم کی چربی دکھا رہا ہے۔ " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["جسمانی چربی کا فیصد (آپ کا نتیجہ)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " کلو"],
["چربی کا ماس", fmtNum(r.fatMass, 1) + " کلو"],
["دبلی پتلی ماس", fmtNum(r.leanMass, 1) + " کلو"],
["کمر مائنس گردن", fmtNum(r.waist - r.neck, 2) + " سینٹی میٹر"],
["Height", fmtNum(r.height, 2) + " سینٹی میٹر"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "ماہانہ آمدنی" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "ضروریات " + money(r.needs) + "، چاہتا ہے۔ " + money(r.wants) + "، بچت " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% ضروریات کے لیے، 30% خواہشات کے لیے اور 20% بچت کے لیے " + money(r.income) + " ٹیکس کے بعد ایک ماہ."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "ضروریات (50%): " + money(r.needs);
ctx.legendB.textContent = "مطلوبہ (30%) اور بچت (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "بار آمدنی کے 50% پر ضروریات دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["ٹیکس کے بعد ماہانہ آمدنی", money(r.income)],
["ضروریات (50%)", money(r.needs)],
["چاہتا ہے (30%)", money(r.wants)],
["بچت (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "کارڈ بیلنس" }, { id: "rate", label: "سالانہ شرح سود" }, { id: "payment", label: "ماہانہ ادائیگی" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "ماہانہ ادائیگی $0.00 سے زیادہ ہونی چاہیے۔" };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "کی آپ کی ادائیگی " + money(r.values.payment) + " کی ماہانہ سود کا احاطہ نہیں کرتا ہے۔ " + money(firstInterest) + "تو توازن کبھی نہیں گرتا۔" };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " مہینے، " + money(r.interest) + " سود"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "کل ادائیگی " + money(r.totalPaid) + " ختم " + r.months + " مہینے پہلے مہینے کی سود " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "کارڈ بیلنس: " + money(r.balance);
ctx.legendB.textContent = "کل سود: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "بار کارڈ بیلنس دکھا رہا ہے۔ " + money(r.balance) + " کل ادائیگی میں سے " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["کارڈ صاف کرنے میں مہینوں", r.months + " مہینے"],
["کل ادائیگی", money(r.totalPaid)],
["کل سود (آپ کا نتیجہ)", money(r.interest)],
["پہلے مہینے کی سود", money(r.firstInterest)],
["آخری ادائیگی", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "شرح تبادلہ" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " کی شرح سے " + fmtNum(r.rate, 2) + " میں تبدیل کرتا ہے۔ " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "رقم: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "تبدیل شدہ رقم: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "بار رقم دکھا رہا ہے۔ " + fmtNum(r.amount, 2) + " تبدیل شدہ رقم کے خلاف " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["تبدیل کرنے کی رقم", fmtNum(r.amount, 2)],
["شرح تبادلہ (آپ کے ذریعہ ٹائپ کیا گیا)", fmtNum(r.rate, 2)],
["تبدیل شدہ رقم (آپ کا نتیجہ)", fmtNum(r.converted, 2)],
["ریورس ریٹ", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00 کی شرح پر ایک ہی رقم", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "کل ماہانہ ادائیگی" }, { id: "balance1", label: "قرض 1 بیلنس" }, { id: "rate1", label: "قرض 1 سالانہ شرح" }, { id: "balance2", label: "قرض 2 بیلنس" }, { id: "rate2", label: "قرض 2 سالانہ شرح" }, { id: "balance3", label: "قرض 3 بیلنس" }, { id: "rate3", label: "قرض 3 سالانہ شرح" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "ماہانہ ادائیگی $0.00 سے زیادہ ہونی چاہیے۔" };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "قرضہ " + i });
});
if (!debts.length) return { state: "invalid", message: "$0.00 سے اوپر کے بیلنس کے ساتھ کم از کم ایک قرض شامل کریں۔" };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "کی آپ کی ادائیگی " + money(r.values.payment) + " کی ماہانہ سود کا احاطہ نہیں کرتا ہے۔ " + money(firstInterest) + "تو قرض کبھی نہیں گرتا۔" };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "یہ ادائیگی کبھی بھی قرضوں کو صاف نہیں کرتی ہے۔" };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "سنوبال: " + r.snow.months + " مہینے، " + money(r.snow.interest) + " سود برفانی تودہ: " + r.aval.months + " مہینے، " + money(r.aval.interest) + " سود";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "کل قرضہ " + money(r.total) + ". سنوبال آرڈر: " + r.snowOrder + ". برفانی تودے کا حکم: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "کل قرض: " + money(r.total);
ctx.legendB.textContent = "برفانی تودے کی سود: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "بار کل قرض دکھا رہا ہے۔ " + money(r.total) + " قرض سے باہر اور برفانی تودے کا سود");
renderTable(ctx.breakBody, [
["کل قرضہ", money(r.total)],
["ماہانہ ادائیگی", money(r.payment)],
["سنو بال کے مہینے", r.snow.months + " مہینے"],
["سنو بال کی سود", money(r.snow.interest)],
["برفانی تودے کے مہینے", r.aval.months + " مہینے"],
["برفانی تودے کی سود", money(r.aval.interest)],
["سنو بال آرڈر", r.snowOrder],
["برفانی تودے کا حکم", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "گھر کی قیمت" }, { id: "percent", label: "جمع فیصد", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "جمع " + money(r.deposit) + " ایک پر " + money(r.price) + " گھر کا قرض چھوڑتا ہے۔ " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "جمع: " + money(r.deposit);
ctx.legendB.textContent = "قرض لینے کے لیے رہ گیا قرض: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "بار جمع دکھا رہا ہے " + money(r.deposit) + " گھر کی قیمت سے باہر " + money(r.price));
renderTable(ctx.breakBody, [
["گھر کی قیمت", money(r.price)],
["جمع فیصد", fmtNum(r.percent, 2) + "%"],
["جمع (آپ کا نتیجہ)", money(r.deposit)],
["قرض ادھار لینا چھوڑ دیا ہے۔", money(r.loan)],
["5% پر جمع کروائیں", money(r.price * 0.05)],
["10% پر جمع کروائیں", money(r.price * 0.10)],
["20% پر جمع کروائیں", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "ایک سال میں چلنے والے میل" }, { id: "mpg", label: "میل فی گیلن" }, { id: "fuel_price", label: "پٹرول کی قیمت فی گیلن" }, { id: "kwh_per_mile", label: "kWh فی میل استعمال کیا جاتا ہے۔" }, { id: "elec_price", label: "بجلی کی قیمت فی کلو واٹ گھنٹہ" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "پٹرول: " + money(r.petrol) + " ایک سال، الیکٹرک: " + money(r.ev) + " ایک سال"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "0 میل ایک سال کے ساتھ، دونوں کی قیمت $0.00 ایک سال ہے۔";
else if (r.petrol < r.ev) sentence = "پیٹرول کے اخراجات " + money(diff) + " ایک سال سے کم. پیٹرول ہے۔ " + money(r.petrol / r.miles) + " فی میل؛ بجلی ہے " + money(r.ev / r.miles) + " فی میل";
else if (r.ev < r.petrol) sentence = "بجلی کے اخراجات " + money(diff) + " ایک سال سے کم. پیٹرول ہے۔ " + money(r.petrol / r.miles) + " فی میل؛ بجلی ہے " + money(r.ev / r.miles) + " فی میل";
else sentence = "دونوں کی لاگت ایک سال میں یکساں ہے۔";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "پٹرول: " + money(r.petrol) + " ایک سال";
ctx.legendB.textContent = "الیکٹرک: " + money(r.ev) + " ایک سال";
ctx.bar.setAttribute("aria-label", "بار عزیز ترین کے مقابلے میں سستی سالانہ قیمت دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["پٹرول کی قیمت فی سال", money(r.petrol)],
["فی سال بجلی کی قیمت", money(r.ev)],
["ہر سال فرق", money(diff)],
["پٹرول کی قیمت فی میل", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["فی میل بجلی کی قیمت", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "کورس " + i + " کریڈٹ گھنٹے", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "کورس " + i + " گریڈ A، B، C، D یا F ہونا ضروری ہے۔" };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "کورس " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "کورس " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "گریڈ اور کریڈٹ کے ساتھ کم از کم ایک کورس شامل کریں۔" };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "کل گریڈ پوائنٹس " + fmtNum(r.totalPoints, 2) + " ختم " + r.totalCredits + " کریڈٹ"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "آپ کا GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "پیمانے کا سب سے اوپر: 4.00";
ctx.bar.setAttribute("aria-label", "بار GPA دکھا رہا ہے۔ " + fmtNum(r.gpa, 2) + " 4.00 سے باہر");
var rows = [["کل کریڈٹس", "" + r.totalCredits], ["کل گریڈ پوائنٹس", fmtNum(r.totalPoints, 2)], ["GPA (آپ کا نتیجہ)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["کورس " + (i + 1) + " (" + c.grade + ", " + c.credits + " کریڈٹ)", fmtNum(c.points, 2) + " پوائنٹس"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "سالانہ آمدنی" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "دیگر ماہانہ قرض کی ادائیگی" }, { id: "rate", label: "رہن کی شرح" }, { id: "years", label: "رہن کی مدت" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "رہن کی مدت صفر سال نہیں ہو سکتی۔" };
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
sentenceText: "سب سے بڑی ماہانہ ادائیگی " + money(r.payment) + " کے قرض کی حمایت کرتا ہے۔ " + money(r.loan) + "; آپ کے ساتھ " + money(r.deposit) + " جمع سب سے زیادہ قیمت ہے " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "سب سے بڑا قرض: " + money(r.loan);
ctx.legendB.textContent = "جمع: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "بار سب سے بڑا قرض دکھا رہا ہے۔ " + money(r.loan) + " سب سے زیادہ قیمت سے باہر " + money(r.price));
renderTable(ctx.breakBody, [
["ماہانہ آمدنی", money(r.income / 12)],
["ماہانہ آمدنی کا 28%", money(r.income / 12 * 0.28)],
["سب سے بڑی ماہانہ ادائیگی (قرض کے بعد)", money(r.payment)],
["سب سے بڑا قرض", money(r.loan)],
["Deposit", money(r.deposit)],
["سب سے زیادہ گھر کی قیمت", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "مرد یا عورت کا انتخاب کریں۔" };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " کلو"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "صحت مند رینج " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " کلو (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb)۔ ڈیوائن آئیڈیل: " + fmtNum(r.devine, 1) + " کلو"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "صحت مند رینج: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " کلو";
ctx.legendB.textContent = "ڈیوائن آئیڈیل: " + fmtNum(r.devine, 1) + " کلو";
ctx.bar.setAttribute("aria-label", "بار جو صحت مند رینج کے اندر ڈیوائن کا مثالی وزن دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["سب سے کم صحت مند وزن", fmtNum(r.low, 1) + " کلو"],
["سب سے زیادہ صحت مند وزن", fmtNum(r.high, 1) + " کلو"],
["سب سے کم صحت مند وزن", fmtNum(r.low * 2.20462, 1) + " lb"],
["سب سے زیادہ صحت مند وزن", fmtNum(r.high * 2.20462, 1) + " lb"],
["ڈیوائن مثالی وزن", fmtNum(r.devine, 1) + " کلو"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "سالانہ افراط زر کی شرح" }]);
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
sentenceText: r.amount === 0 ? "$0.00 کی مقدار $0.00 رہتی ہے، چاہے ریٹ کچھ بھی ہو۔" :
money(r.amount) + " سے " + r.years + " سال پہلے پر " + fmtNum(r.rate, 2) + "% ایک سال ہے " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "گزشتہ رقم: " + money(r.amount);
ctx.legendB.textContent = "آج کی رقم: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "بار ماضی کی رقم دکھا رہا ہے۔ " + money(r.amount) + " آج کی رقم سے باہر " + money(r.adjusted));
renderTable(ctx.breakBody, [
["پچھلے سال کی رقم", money(r.amount)],
["آج کی رقم میں رقم (آپ کا نتیجہ)", money(r.adjusted)],
["ڈالر میں اضافہ", money(rise)],
["فیصد میں اضافہ", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["ایک سال میں 2% پر ایک ہی رقم", money(r.amount * Math.pow(1.02, r.years))],
["ایک سال میں 5% پر ایک ہی رقم", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "قرض ایک رقم" }, { id: "rate_a", label: "قرض A کی شرح" }, { id: "years_a", label: "قرض ایک اصطلاح" }, { id: "amount_b", label: "قرض بی کی رقم" }, { id: "rate_b", label: "قرض بی کی شرح" }, { id: "years_b", label: "قرض بی کی مدت" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "قرض کی مدت صفر سال نہیں ہو سکتی۔" };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "قرض A کی قیمت " + money(r.ib - r.ia) + " کل سود میں کم";
if (r.ib < r.ia) return "قرض A کی قیمت " + money(r.ia - r.ib) + " کل سود میں زیادہ";
return "دونوں قرضوں کی لاگت کل سود میں یکساں ہے۔";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "قرض A: " + money(r.pa) + " ایک مہینہ " + money(r.ia) + " سود قرض B: " + money(r.pb) + " ایک مہینہ " + money(r.ib) + " سود"
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "قرض کا سستا سود: " + money(cheaper);
ctx.legendB.textContent = "عزیز ترین قرض کا سود: " + money(dearer);
ctx.bar.setAttribute("aria-label", "بار سستی کل سود دکھا رہا ہے۔ " + money(cheaper) + " عزیز ترین کے خلاف " + money(dearer));
renderTable(ctx.breakBody, [
["قرض ایک ماہانہ ادائیگی", money(r.pa)],
["قرض کل سود", money(r.ia)],
["قرض کی کل ادائیگی", money(r.ta)],
["قرض B ماہانہ ادائیگی", money(r.pb)],
["قرض B کل سود", money(r.ib)],
["قرض B کل ادا کیا گیا۔", money(r.tb)],
["کل سود میں فرق", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "روزانہ کیلوری" },
{ id: "protein", label: "پروٹین فیصد", max: 100 },
{ id: "carbs", label: "کاربوہائیڈریٹ فیصد", max: 100 },
{ id: "fat", label: "چربی فیصد", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "پروٹین " + r.protein + " جی، کاربوہائیڈریٹ " + r.carbs + " جی، چربی " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "پروٹین دیتا ہے۔ " + kcalP + " کیلوری، کاربوہائیڈریٹ " + kcalC + " اور چربی " + kcalF + ", گول گرام سے."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "پروٹین کیلوریز: " + kcalP;
ctx.legendB.textContent = "کاربوہائیڈریٹ اور چربی کیلوری: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "بار جس میں کل پروٹین کیلوریز ظاہر ہوتی ہیں۔");
renderTable(ctx.breakBody, [
["Protein", r.protein + " جی (" + kcalP + " کیلوریز)"],
["Carbs", r.carbs + " جی (" + kcalC + " کیلوریز)"],
["Fat", r.fat + " جی (" + kcalF + " کیلوریز)"],
["گول گرام سے کل", total + " کیلوریز"]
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
format: function (r) { return fmtPace(r.perKm) + " منٹ/کلومیٹر، " + fmtPace(r.perMile) + " منٹ/میل"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "رفتار " + fmtNum(kmh, 2) + " کلومیٹر فی گھنٹہ (" + fmtNum(mph, 2) + " میل فی گھنٹہ) سے زیادہ " + fmtNum(r.distance, 2) + " کلومیٹر میں " + fmtNum(r.time, 2) + " منٹ"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "رفتار فی کلومیٹر: " + fmtPace(r.perKm) + " منٹ/کلومیٹر";
ctx.legendB.textContent = "رفتار فی میل: " + fmtPace(r.perMile) + " منٹ/میل";
ctx.bar.setAttribute("aria-label", "بار رفتار دکھا رہا ہے۔ " + fmtNum(kmh, 2) + " 20 کلومیٹر فی گھنٹہ میں سے کلومیٹر فی گھنٹہ");
renderTable(ctx.breakBody, [
["رفتار فی کلومیٹر", fmtPace(r.perKm) + " منٹ/کلومیٹر"],
["رفتار فی میل", fmtPace(r.perMile) + " منٹ/میل"],
["Speed", fmtNum(kmh, 2) + " کلومیٹر فی گھنٹہ"],
["Speed", fmtNum(mph, 2) + " میل فی گھنٹہ"],
["Distance", fmtNum(r.distance, 2) + " کلومیٹر"],
["Time", fmtNum(r.time, 2) + " منٹ"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "اپنی آخری مدت کے پہلے دن کے لیے ایک درست تاریخ منتخب کریں۔" };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "آخری پیریڈ مستقبل میں شروع نہیں ہو سکتا۔" };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "مقررہ تاریخ گزر گئی۔" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "یعنی آخری مدت کے پہلے دن سے 40 ہفتے۔ آپ کے بارے میں ہے " + r.weeks + " آج حاملہ ہفتوں."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "حمل کے ہفتے: " + r.weeks;
ctx.legendB.textContent = "مکمل حمل: 40 ہفتے";
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے۔ " + r.weeks + " 40 میں سے ہفتے");
renderTable(ctx.breakBody, [
["متوقع مقررہ تاریخ (آپ کا نتیجہ)", fmtDate(r.due)],
["حمل کا ہفتہ", r.weeks + " ہفتے"],
["Trimester", r.trimester],
["آخری پیریڈ کا پہلا دن", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "قرض کا بیلنس" }, { id: "current_rate", label: "موجودہ شرح" }, { id: "new_rate", label: "نیا ریٹ" }, { id: "years", label: "قرض کی نئی مدت" }, { id: "costs", label: "ری فنانسنگ فیس" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "قرض کی نئی مدت صفر سال نہیں ہو سکتی۔" };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "محفوظ کریں۔ " + money(r.saving) + " ایک مہینہ";
if (r.saving < 0) return "اخراجات " + money(-r.saving) + " ایک ماہ سے زیادہ";
return "ماہانہ ادائیگی میں کوئی تبدیلی نہیں۔";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "پرانی ادائیگی " + money(r.oldPayment) + "، نئی ادائیگی " + money(r.newPayment) + ". " +
(r.saving > 0 ? "دی " + money(r.costs) + " فیس خود ادا کرتے ہیں۔ " + r.breakEven + " مہینے" :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "ادائیگیاں وہی ہیں۔")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "ماہانہ بچت: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "پرانی ماہانہ ادائیگی: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "بار ماہانہ بچت دکھا رہا ہے۔ " + money(Math.max(0, r.saving)) + " پرانی ادائیگی کے خلاف " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["پرانی ماہانہ ادائیگی", money(r.oldPayment)],
["نئی ماہانہ ادائیگی", money(r.newPayment)],
["ماہانہ بچت (آپ کا نتیجہ)", money(r.saving)],
["ری فنانسنگ فیس", money(r.costs)],
["وقفے کا مہینہ", r.breakEven !== null ? r.breakEven + " مہینے" : "بریک ایون مہینہ نہیں۔"],
["پوری مدت میں بچت (فیس کے بعد)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "ماہانہ کرایہ" }, { id: "price", label: "گھر کی قیمت" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "رہن کی شرح" }, { id: "years", label: "موازنہ کرنے کے لئے سال" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "سالوں کی تعداد صفر نہیں ہو سکتی۔" };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "ڈپازٹ گھر کی قیمت سے زیادہ نہیں ہو سکتا۔" };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "خریدنا کی طرف سے سستا ہے " + money(r.renting - r.buying);
if (r.renting < r.buying) return "کرایہ کی طرف سے سستا ہے " + money(r.buying - r.renting);
return "دونوں کی قیمت ایک جیسی ہے۔";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "خریداری کے اخراجات " + money(r.buying) + " ختم " + r.years + " سال کرایہ کے اخراجات " + money(r.renting) + ". " +
(r.breakEven !== null ? "دونوں کل تقریباً بعد ملتے ہیں۔ " + fmtNum(r.breakEven, 2) + " سال" : "کرایہ ماہانہ رہن کی ادائیگی سے کم ہے، لہذا دونوں ٹوٹل کبھی نہیں ملتے ہیں۔")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "سستا انتخاب کل: " + money(cheaper);
ctx.legendB.textContent = "عزیز ترین انتخاب کل: " + money(dearer);
ctx.bar.setAttribute("aria-label", "بار جو سستا کل دکھا رہا ہے۔ " + money(cheaper) + " عزیز ترین کل کے خلاف " + money(dearer));
renderTable(ctx.breakBody, [
["ماہانہ رہن کی ادائیگی (30 سالہ مدت)", money(r.payment)],
["زیادہ خریدنے کی کل لاگت " + r.years + " سال", money(r.buying)],
["کرایہ پر لینے کی کل لاگت " + r.years + " سال", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["وقفے کا سال", r.breakEven !== null ? "کے بارے میں " + fmtNum(r.breakEven, 2) + " سال" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "رعایت فیصد", max: 100 },
{ id: "tax", label: "ٹیکس فیصد", max: 100 },
{ id: "tip", label: "ٹپ فیصد", max: 100 }]);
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
sentenceText: "ایک کے بعد " + money(r.discountAmount) + " رعایت، " + money(r.taxAmount) + " ٹیکس اور a " + money(r.tipAmount) + " ٹپ، کل ہے " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "حتمی کل: " + money(r.total);
ctx.legendB.textContent = "رعایت سے پہلے قیمت: " + money(r.price);
ctx.bar.setAttribute("aria-label", "بار آخری کل دکھا رہا ہے۔ " + money(r.total) + " ابتدائی قیمت کے خلاف " + money(r.price));
renderTable(ctx.breakBody, [
["رعایت سے پہلے قیمت", money(r.price)],
["رعایت (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["رعایت کے بعد قیمت", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["حتمی کل (آپ کا نتیجہ)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "منتخب کریں کہ آپ کیا تبدیل کر رہے ہیں: لمبائی، وزن، حجم، درجہ حرارت، علاقہ یا رفتار۔" };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "درجہ حرارت کی اکائی کا انتخاب کریں: سیلسیس، فارن ہائیٹ یا کیلون۔" };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "کے لیے ایک سے یونٹ اور ایک سے یونٹ کا انتخاب کریں۔ " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " ہے " + fmtNum(r.converted, 4) + " " + r.to + ". ریورس 1 ہے۔ " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "تبدیل شدہ: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "اصل: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "بار تبدیل شدہ قدر دکھا رہی ہے۔ " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["تبدیل شدہ قدر (آپ کا نتیجہ)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["تبادلوں کا عنصر", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["ریورس کنورژن", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "پیک اے قیمت" }, { id: "size_a", label: "پیک اے سائز" }, { id: "price_b", label: "پیک بی کی قیمت" }, { id: "size_b", label: "پیک بی سائز" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "پیک اے بہتر قیمت ہے۔";
if (r.ub < r.ua) return "پیک بی بہتر قیمت ہے۔";
return "دونوں پیک کی قیمت ایک جیسی ہے۔";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "پیک اے ڈالر بچاتا ہے۔" + fmtNum(r.ub - r.ua, 4) + " فی یونٹ" :
r.ub < r.ua ? "پیک بی ڈالر بچاتا ہے۔" + fmtNum(r.ua - r.ub, 4) + " فی یونٹ" : "دونوں پیک کی قیمت فی یونٹ ایک جیسی ہے۔";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "پیک A: $" + fmtNum(r.ua, 4) + " فی یونٹ پیک بی: $" + fmtNum(r.ub, 4) + " فی یونٹ " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "سستا پیک: $" + fmtNum(cheaper, 4) + " فی یونٹ";
ctx.legendB.textContent = "سب سے پیارا پیک: $" + fmtNum(dearer, 4) + " فی یونٹ";
ctx.bar.setAttribute("aria-label", "بار جو عزیز ترین کے مقابلے میں سستی یونٹ کی قیمت دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["پیک اے یونٹ کی قیمت", "$" + fmtNum(r.ua, 4) + " فی یونٹ"],
["پیک بی یونٹ کی قیمت", "$" + fmtNum(r.ub, 4) + " فی یونٹ"],
["فی یونٹ فرق", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["بہتر قدر (آپ کا نتیجہ)", verdict]
]);
}
};
