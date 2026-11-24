ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "مبلغ القرض" }, { id: "rate", label: "معدل الفائدة السنوي" }, { id: "years", label: "مدة القرض" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "لا يمكن أن تكون مدة القرض صفر سنوات." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "دفعتك الشهرية هي " + money(r.payment) + ". على مدى " + r.years + " " + pluralWord(r.years, "year", "years") + " تدفع " + money(total) + " إجمالًا، منها " + money(r.totalInterest) + " هو فائدة."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "مبلغ القرض: " + money(r.amount);
ctx.legendB.textContent = "الفائدة الإجمالية: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "شريط يعرض مبلغ القرض " + money(r.amount) + " من الإجمالي المدفوع " + money(total));
var rows = [["الدفعة الشهرية", money(r.payment)], ["الإجمالي المدفوع على مدى " + r.years + " سنوات", money(total)], ["الفائدة الإجمالية", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["سنة " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["سنة " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["سنة " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["شهر " + m.month + " دفعة", money(r.payment) + " (فائدة " + money(m.interest) + "، الأصل " + money(m.principal) + "، الرصيد " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "اختر ذكرًا أو أنثى." };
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
cat = v < 6 ? "الدهون الأساسية" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "الدهون الأساسية" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "دهون الجسم حوالي " + fmtNum(r.value, 1) + "% (طريقة البحرية الأمريكية). الفئة: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "دهون جسمك: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "الفئة: " + r.category;
ctx.bar.setAttribute("aria-label", "شريط يعرض دهون الجسم " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["نسبة دهون الجسم (نتيجتك)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " كغ"],
["كتلة الدهون", fmtNum(r.fatMass, 1) + " كغ"],
["الكتلة الخالية من الدهون", fmtNum(r.leanMass, 1) + " كغ"],
["الخصر ناقص الرقبة", fmtNum(r.waist - r.neck, 2) + " سم"],
["Height", fmtNum(r.height, 2) + " سم"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "الدخل الشهري" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "الاحتياجات " + money(r.needs) + "، الاحتياجات " + money(r.wants) + "، المدخرات " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% للاحتياجات، و30% للرغبات، و20% للمدخرات، من " + money(r.income) + " شهريًا بعد الضريبة."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "الاحتياجات (50%): " + money(r.needs);
ctx.legendB.textContent = "الرغبات (30%) والمدخرات (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "شريط يعرض الاحتياجات عند 50% من الدخل");
renderTable(ctx.breakBody, [
["الدخل الشهري بعد الضريبة", money(r.income)],
["الاحتياجات (50%)", money(r.needs)],
["الرغبات (30%)", money(r.wants)],
["المدخرات (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "رصيد البطاقة" }, { id: "rate", label: "معدل الفائدة السنوي" }, { id: "payment", label: "الدفعة الشهرية" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "يجب أن تكون الدفعة الشهرية أكثر من $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "دفعتك البالغة " + money(r.values.payment) + " لا تغطي الفائدة الشهرية البالغة " + money(firstInterest) + "، فلا ينخفض الرصيد أبدًا." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " أشهر، " + money(r.interest) + " فائدة"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "الإجمالي المدفوع " + money(r.totalPaid) + " على مدى " + r.months + " أشهر. فائدة الشهر الأول " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "رصيد البطاقة: " + money(r.balance);
ctx.legendB.textContent = "الفائدة الإجمالية: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "شريط يعرض رصيد البطاقة " + money(r.balance) + " من الإجمالي المدفوع " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["الأشهر لتصفية البطاقة", r.months + " أشهر"],
["الإجمالي المدفوع", money(r.totalPaid)],
["الفائدة الإجمالية (نتيجتك)", money(r.interest)],
["فائدة الشهر الأول", money(r.firstInterest)],
["الدفعة الأخيرة", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "سعر الصرف" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " بمعدل " + fmtNum(r.rate, 2) + " تتحول إلى " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "المبلغ: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "المبلغ المحول: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ " + fmtNum(r.amount, 2) + " مقابل المبلغ المحول " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["المبلغ للتحويل", fmtNum(r.amount, 2)],
["سعر الصرف (كتبه أنت)", fmtNum(r.rate, 2)],
["المبلغ المحول (نتيجتك)", fmtNum(r.converted, 2)],
["المعدل العكسي", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["المبلغ نفسه بمعدل 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "إجمالي الدفعة الشهرية" }, { id: "balance1", label: "رصيد الدين 1" }, { id: "rate1", label: "معدل الدين 1 السنوي" }, { id: "balance2", label: "رصيد الدين 2" }, { id: "rate2", label: "معدل الدين 2 السنوي" }, { id: "balance3", label: "رصيد الدين 3" }, { id: "rate3", label: "معدل الدين 3 السنوي" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "يجب أن تكون الدفعة الشهرية أكثر من $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "الدين " + i });
});
if (!debts.length) return { state: "invalid", message: "أضف دينًا واحدًا على الأقل برصيد فوق $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "دفعتك البالغة " + money(r.values.payment) + " لا تغطي الفائدة الشهرية البالغة " + money(firstInterest) + "، فلا تنخفض الديون أبدًا." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "هذه الدفعة لا تُصفي الديون أبدًا." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "كرة الثلج: " + r.snow.months + " أشهر، " + money(r.snow.interest) + " فائدة. الانهيار الجليدي: " + r.aval.months + " أشهر، " + money(r.aval.interest) + " فائدة.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "إجمالي الدين " + money(r.total) + ". ترتيب كرة الثلج: " + r.snowOrder + ". ترتيب الانهيار الجليدي: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "إجمالي الدين: " + money(r.total);
ctx.legendB.textContent = "فائدة الانهيار الجليدي: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "شريط يعرض إجمالي الدين " + money(r.total) + " من الدين زائد فائدة الانهيار الجليدي");
renderTable(ctx.breakBody, [
["إجمالي الدين", money(r.total)],
["الدفعة الشهرية", money(r.payment)],
["أشهر كرة الثلج", r.snow.months + " أشهر"],
["فائدة كرة الثلج", money(r.snow.interest)],
["أشهر الانهيار الجليدي", r.aval.months + " أشهر"],
["فائدة الانهيار الجليدي", money(r.aval.interest)],
["ترتيب كرة الثلج", r.snowOrder],
["ترتيب الانهيار الجليدي", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "سعر المنزل" }, { id: "percent", label: "نسبة الوديعة", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "الوديعة " + money(r.deposit) + " في " + money(r.price) + " منزل يترك قرضًا قدره " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "الوديعة: " + money(r.deposit);
ctx.legendB.textContent = "القرض المتبقي للاقتراض: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "شريط يعرض الوديعة " + money(r.deposit) + " من سعر المنزل " + money(r.price));
renderTable(ctx.breakBody, [
["سعر المنزل", money(r.price)],
["نسبة الوديعة", fmtNum(r.percent, 2) + "%"],
["الوديعة (نتيجتك)", money(r.deposit)],
["القرض المتبقي للاقتراض", money(r.loan)],
["وديعة بمعدل 5%", money(r.price * 0.05)],
["وديعة بمعدل 10%", money(r.price * 0.10)],
["وديعة بمعدل 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "الأميال المقطوعة في سنة" }, { id: "mpg", label: "أميال لكل غالون" }, { id: "fuel_price", label: "سعر البنزين لكل غالون" }, { id: "kwh_per_mile", label: "كيلوواط-ساعة مستخدمة لكل ميل" }, { id: "elec_price", label: "سعر الكهرباء لكل كيلوواط-ساعة" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "البنزين: " + money(r.petrol) + " سنويًا، الكهرباء: " + money(r.ev) + " سنويًا"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "مع 0 ميل سنويًا، يكلف كلاهما $0.00 سنويًا.";
else if (r.petrol < r.ev) sentence = "تكاليف البنزين " + money(diff) + " ناقص سنة. البنزين هو " + money(r.petrol / r.miles) + " لكل ميل؛ والكهرباء هي " + money(r.ev / r.miles) + " لكل ميل.";
else if (r.ev < r.petrol) sentence = "تكاليف الكهرباء " + money(diff) + " ناقص سنة. البنزين هو " + money(r.petrol / r.miles) + " لكل ميل؛ والكهرباء هي " + money(r.ev / r.miles) + " لكل ميل.";
else sentence = "كلاهما يكلفان نفس الشيء سنويًا.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "البنزين: " + money(r.petrol) + " سنويًا";
ctx.legendB.textContent = "الكهرباء: " + money(r.ev) + " سنويًا";
ctx.bar.setAttribute("aria-label", "شريط يعرض التكلفة السنوية الأرخص مقابل الأغلى");
renderTable(ctx.breakBody, [
["تكلفة البنزين سنويًا", money(r.petrol)],
["تكلفة الكهرباء سنويًا", money(r.ev)],
["الفرق سنويًا", money(diff)],
["تكلفة البنزين لكل ميل", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["تكلفة الكهرباء لكل ميل", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "المقرر " + i + " ساعات معتمدة", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "المقرر " + i + " يجب أن تكون الدرجة A أو B أو C أو D أو F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "المقرر " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "المقرر " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "أضف مقررًا واحدًا على الأقل بدرجة وأرصدة." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "إجمالي نقاط الدرجات " + fmtNum(r.totalPoints, 2) + " على مدى " + r.totalCredits + " أرصدة."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "معدلك التراكمي: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "أعلى المقياس: 4.00";
ctx.bar.setAttribute("aria-label", "شريط يعرض المعدل التراكمي " + fmtNum(r.gpa, 2) + " من 4.00");
var rows = [["إجمالي الأرصدة", "" + r.totalCredits], ["إجمالي نقاط الدرجات", fmtNum(r.totalPoints, 2)], ["المعدل التراكمي (نتيجتك)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["المقرر " + (i + 1) + " (" + c.grade + ", " + c.credits + " أرصدة)", fmtNum(c.points, 2) + " نقاط"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "الدخل السنوي" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "دفعات الديون الشهرية الأخرى" }, { id: "rate", label: "معدل الرهن العقاري" }, { id: "years", label: "مدة الرهن العقاري" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "لا يمكن أن تكون مدة الرهن العقاري صفر سنوات." };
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
sentenceText: "أكبر دفعة شهرية " + money(r.payment) + " يدعم قرضًا قدره " + money(r.loan) + "؛ مع " + money(r.deposit) + " وديعة يكون أعلى سعر " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "أكبر قرض: " + money(r.loan);
ctx.legendB.textContent = "الوديعة: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "شريط يعرض أكبر قرض " + money(r.loan) + " من أعلى سعر " + money(r.price));
renderTable(ctx.breakBody, [
["الدخل الشهري", money(r.income / 12)],
["28% من الدخل الشهري", money(r.income / 12 * 0.28)],
["أكبر دفعة شهرية (بعد الديون)", money(r.payment)],
["أكبر قرض", money(r.loan)],
["Deposit", money(r.deposit)],
["أعلى سعر منزل", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "اختر ذكرًا أو أنثى." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " كغ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "النطاق الصحي " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " كغ (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " رطل). وزن ديفاين المثالي: " + fmtNum(r.devine, 1) + " كغ."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "النطاق الصحي: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " كغ";
ctx.legendB.textContent = "وزن ديفاين المثالي: " + fmtNum(r.devine, 1) + " كغ";
ctx.bar.setAttribute("aria-label", "شريط يعرض وزن ديفاين المثالي داخل النطاق الصحي");
renderTable(ctx.breakBody, [
["أدنى وزن صحي", fmtNum(r.low, 1) + " كغ"],
["أعلى وزن صحي", fmtNum(r.high, 1) + " كغ"],
["أدنى وزن صحي", fmtNum(r.low * 2.20462, 1) + " رطل"],
["أعلى وزن صحي", fmtNum(r.high * 2.20462, 1) + " رطل"],
["وزن ديفاين المثالي", fmtNum(r.devine, 1) + " كغ"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "معدل التضخم السنوي" }]);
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
sentenceText: r.amount === 0 ? "مبلغ $0.00 يبقى $0.00، مهما كان المعدل." :
money(r.amount) + " من " + r.years + " سنوات مضت بمعدل " + fmtNum(r.rate, 2) + "% سنويًا هي " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "المبلغ الماضي: " + money(r.amount);
ctx.legendB.textContent = "مبلغ اليوم: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ الماضي " + money(r.amount) + " من مبلغ اليوم " + money(r.adjusted));
renderTable(ctx.breakBody, [
["المبلغ في السنة الماضية", money(r.amount)],
["المبلغ بمال اليوم (نتيجتك)", money(r.adjusted)],
["الارتفاع بالدولارات", money(rise)],
["الارتفاع بالنسبة المئوية", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["المبلغ نفسه بمعدل 2% سنويًا", money(r.amount * Math.pow(1.02, r.years))],
["المبلغ نفسه بمعدل 5% سنويًا", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "مبلغ القرض أ" }, { id: "rate_a", label: "معدل القرض أ" }, { id: "years_a", label: "مدة القرض أ" }, { id: "amount_b", label: "مبلغ القرض ب" }, { id: "rate_b", label: "معدل القرض ب" }, { id: "years_b", label: "مدة القرض ب" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "لا يمكن أن تكون مدة القرض صفر سنوات." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "القرض أ يكلف " + money(r.ib - r.ia) + " أقل في الفائدة الإجمالية";
if (r.ib < r.ia) return "القرض أ يكلف " + money(r.ia - r.ib) + " أكثر في الفائدة الإجمالية";
return "كلا القرضين يكلفان نفس الشيء في الفائدة الإجمالية";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "القرض أ: " + money(r.pa) + " شهريًا، " + money(r.ia) + " فائدة. القرض ب: " + money(r.pb) + " شهريًا، " + money(r.ib) + " فائدة."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "فائدة القرض الأرخص: " + money(cheaper);
ctx.legendB.textContent = "فائدة القرض الأغلى: " + money(dearer);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة الإجمالية الأرخص " + money(cheaper) + " مقابل الأغلى " + money(dearer));
renderTable(ctx.breakBody, [
["الدفعة الشهرية للقرض أ", money(r.pa)],
["الفائدة الإجمالية للقرض أ", money(r.ia)],
["الإجمالي المدفوع للقرض أ", money(r.ta)],
["الدفعة الشهرية للقرض ب", money(r.pb)],
["الفائدة الإجمالية للقرض ب", money(r.ib)],
["الإجمالي المدفوع للقرض ب", money(r.tb)],
["الفرق في الفائدة الإجمالية", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "السعرات الحرارية اليومية" },
{ id: "protein", label: "نسبة البروتين", max: 100 },
{ id: "carbs", label: "نسبة الكربوهيدرات", max: 100 },
{ id: "fat", label: "نسبة الدهون", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "البروتين " + r.protein + " غ، كربوهيدرات " + r.carbs + " غ، دهون " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "البروتين يعطي " + kcalP + " سعرة حرارية، وكربوهيدرات " + kcalC + " ودهون " + kcalF + "، من الغرامات المقربة."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "سعرات البروتين الحرارية: " + kcalP;
ctx.legendB.textContent = "سعرات الكربوهيدرات والدهون الحرارية: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "شريط يعرض سعرات البروتين الحرارية من الإجمالي");
renderTable(ctx.breakBody, [
["Protein", r.protein + " غ (" + kcalP + " سعرة حرارية)"],
["Carbs", r.carbs + " غ (" + kcalC + " سعرة حرارية)"],
["Fat", r.fat + " غ (" + kcalF + " سعرة حرارية)"],
["الإجمالي من الغرامات المقربة", total + " سعرة حرارية"]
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
format: function (r) { return fmtPace(r.perKm) + " دقيقة/كم، " + fmtPace(r.perMile) + " دقيقة/ميل"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "السرعة " + fmtNum(kmh, 2) + " كم/ساعة (" + fmtNum(mph, 2) + " ميل/ساعة) على مدى " + fmtNum(r.distance, 2) + " كم في " + fmtNum(r.time, 2) + " دقائق."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "الوتيرة لكل كم: " + fmtPace(r.perKm) + " دقيقة/كم";
ctx.legendB.textContent = "الوتيرة لكل ميل: " + fmtPace(r.perMile) + " دقيقة/ميل";
ctx.bar.setAttribute("aria-label", "شريط يعرض السرعة " + fmtNum(kmh, 2) + " كم/ساعة من 20 كم/ساعة");
renderTable(ctx.breakBody, [
["الوتيرة لكل كيلومتر", fmtPace(r.perKm) + " دقيقة/كم"],
["الوتيرة لكل ميل", fmtPace(r.perMile) + " دقيقة/ميل"],
["Speed", fmtNum(kmh, 2) + " كم/ساعة"],
["Speed", fmtNum(mph, 2) + " ميل/ساعة"],
["Distance", fmtNum(r.distance, 2) + " كم"],
["Time", fmtNum(r.time, 2) + " دقائق"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "اختر تاريخًا صالحًا لأول يوم في آخر دورة." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "لا يمكن أن تبدأ آخر دورة في المستقبل." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "بعد تاريخ الاستحقاق" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "وهذا 40 أسبوعًا من أول يوم في آخر دورة. وأنتِ حوالي " + r.weeks + " أسابيع حامل اليوم."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "أسابيع الحمل: " + r.weeks;
ctx.legendB.textContent = "الحمل الكامل: 40 أسبوعًا";
ctx.bar.setAttribute("aria-label", "شريط يعرض " + r.weeks + " أسابيع من 40");
renderTable(ctx.breakBody, [
["موعد الولادة التقديري (نتيجتك)", fmtDate(r.due)],
["أسبوع الحمل", r.weeks + " أسابيع"],
["Trimester", r.trimester],
["أول يوم في آخر دورة", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "رصيد القرض" }, { id: "current_rate", label: "المعدل الحالي" }, { id: "new_rate", label: "المعدل الجديد" }, { id: "years", label: "مدة القرض الجديدة" }, { id: "costs", label: "رسوم إعادة التمويل" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "لا يمكن أن تكون مدة القرض الجديدة صفر سنوات." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "وفّر " + money(r.saving) + " شهريًا";
if (r.saving < 0) return "التكاليف " + money(-r.saving) + " أكثر شهريًا";
return "لا تغيير في الدفعة الشهرية";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "الدفعة القديمة " + money(r.oldPayment) + "، الدفعة الجديدة " + money(r.newPayment) + ". " +
(r.saving > 0 ? "ال " + money(r.costs) + " الرسوم تسترد نفسها في " + r.breakEven + " أشهر." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "الدفعات متساوية.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "التوفير الشهري: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "الدفعة الشهرية القديمة: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "شريط يعرض التوفير الشهري " + money(Math.max(0, r.saving)) + " مقابل الدفعة القديمة " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["الدفعة الشهرية القديمة", money(r.oldPayment)],
["الدفعة الشهرية الجديدة", money(r.newPayment)],
["التوفير الشهري (نتيجتك)", money(r.saving)],
["رسوم إعادة التمويل", money(r.costs)],
["شهر التعادل", r.breakEven !== null ? r.breakEven + " أشهر" : "لا شهر تعادل"],
["التوفير على المدة كاملة (بعد الرسوم)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "الإيجار الشهري" }, { id: "price", label: "سعر المنزل" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "معدل الرهن العقاري" }, { id: "years", label: "سنوات للمقارنة" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "لا يمكن أن يكون عدد السنوات صفرًا." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "لا يمكن أن تكون الوديعة أكثر من سعر المنزل." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "الشراء أرخص بـ " + money(r.renting - r.buying);
if (r.renting < r.buying) return "الإيجار أرخص بـ " + money(r.buying - r.renting);
return "كلاهما يكلفان نفس الشيء";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "تكاليف الشراء " + money(r.buying) + " على مدى " + r.years + " سنوات؛ والإيجار يكلف " + money(r.renting) + ". " +
(r.breakEven !== null ? "يلتقي الإجماليان بعد حوالي " + fmtNum(r.breakEven, 2) + " سنوات." : "الإيجار دون دفعة الرهن العقاري الشهرية، فلا يلتقي الإجماليان أبدًا.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "إجمالي الخيار الأرخص: " + money(cheaper);
ctx.legendB.textContent = "إجمالي الخيار الأغلى: " + money(dearer);
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجمالي الأرخص " + money(cheaper) + " مقابل الإجمالي الأغلى " + money(dearer));
renderTable(ctx.breakBody, [
["الدفعة الشهرية للرهن العقاري (مدة 30 سنة)", money(r.payment)],
["التكلفة الإجمالية للشراء على مدى " + r.years + " سنوات", money(r.buying)],
["التكلفة الإجمالية للإيجار على مدى " + r.years + " سنوات", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["سنة التعادل", r.breakEven !== null ? "حوالي " + fmtNum(r.breakEven, 2) + " سنوات" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "نسبة الخصم", max: 100 },
{ id: "tax", label: "نسبة الضريبة", max: 100 },
{ id: "tip", label: "نسبة البقشيش", max: 100 }]);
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
sentenceText: "بعد " + money(r.discountAmount) + " خصم، " + money(r.taxAmount) + " ضريبة و " + money(r.tipAmount) + " بقشيش، فالإجمالي هو " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "الإجمالي النهائي: " + money(r.total);
ctx.legendB.textContent = "السعر قبل الخصم: " + money(r.price);
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجمالي النهائي " + money(r.total) + " مقابل السعر الأولي " + money(r.price));
renderTable(ctx.breakBody, [
["السعر قبل الخصم", money(r.price)],
["الخصم (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["السعر بعد الخصم", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["الإجمالي النهائي (نتيجتك)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "اختر ما تحوله: الطول أو الوزن أو الحجم أو الحرارة أو المساحة أو السرعة." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "اختر وحدة حرارة: مئوية أو فهرنهايت أو كلفن." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "اختر وحدة من ووحدة إلى لـ " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " هو " + fmtNum(r.converted, 4) + " " + r.to + ". والعكس هو 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "محول: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "الأصلي: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "شريط يعرض القيمة المحولة " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["القيمة المحولة (نتيجتك)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["عامل التحويل", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["التحويل العكسي", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "سعر العبوة أ" }, { id: "size_a", label: "حجم العبوة أ" }, { id: "price_b", label: "سعر العبوة ب" }, { id: "size_b", label: "حجم العبوة ب" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "العبوة أ أفضل قيمة";
if (r.ub < r.ua) return "العبوة ب أفضل قيمة";
return "كلتا العبوتين تكلفان نفس الشيء";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "العبوة أ توفر $" + fmtNum(r.ub - r.ua, 4) + " لكل وحدة." :
r.ub < r.ua ? "العبوة ب توفر $" + fmtNum(r.ua - r.ub, 4) + " لكل وحدة." : "كلتا العبوتين تكلفان نفس الشيء لكل وحدة.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "العبوة أ: $" + fmtNum(r.ua, 4) + " لكل وحدة. العبوة ب: $" + fmtNum(r.ub, 4) + " لكل وحدة. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "العبوة الأرخص: $" + fmtNum(cheaper, 4) + " لكل وحدة";
ctx.legendB.textContent = "العبوة الأغلى: $" + fmtNum(dearer, 4) + " لكل وحدة";
ctx.bar.setAttribute("aria-label", "شريط يعرض سعر الوحدة الأرخص مقابل الأغلى");
renderTable(ctx.breakBody, [
["سعر وحدة العبوة أ", "$" + fmtNum(r.ua, 4) + " لكل وحدة"],
["سعر وحدة العبوة ب", "$" + fmtNum(r.ub, 4) + " لكل وحدة"],
["الفرق لكل وحدة", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["قيمة أفضل (نتيجتك)", verdict]
]);
}
};
