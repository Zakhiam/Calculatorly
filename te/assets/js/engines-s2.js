ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "లోన్ మొత్తం" }, { id: "rate", label: "వార్షిక వడ్డీ రేటు" }, { id: "years", label: "లోన్ కాలం" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "లోన్ కాలం సున్నా సంవత్సరాలు కాకూడదు." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "మీ నెలవారీ చెల్లింపు " + money(r.payment) + ". పైన " + r.years + " " + pluralWord(r.years, "year", "years") + " మీరు చెల్లిస్తారు " + money(total) + " మొత్తం, అందులో " + money(r.totalInterest) + " వడ్డీ."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "లోన్ మొత్తం: " + money(r.amount);
ctx.legendB.textContent = "మొత్తం వడ్డీ: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "లోన్ మొత్తాన్ని చూపే బార్ " + money(r.amount) + " చెల్లించిన మొత్తంలో " + money(total));
var rows = [["నెలవారీ చెల్లింపు", money(r.payment)], [" పై చెల్లించిన మొత్తం" + r.years + " సంవత్సరాలు", money(total)], ["మొత్తం వడ్డీ", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["సంవత్సరం " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["సంవత్సరం " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["సంవత్సరం " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["నెల " + m.month + " చెల్లింపు", money(r.payment) + " (వడ్డీ " + money(m.interest) + ", అసలు " + money(m.principal) + ", బ్యాలెన్స్ " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "పురుషుడు లేదా మహిళను ఎంచుకోండి." };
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
cat = v < 6 ? "Essential కొవ్వు" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essential కొవ్వు" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "శరీర కొవ్వు సుమారు " + fmtNum(r.value, 1) + "% (US Navy method). వర్గం: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "మీ శరీర కొవ్వు: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "వర్గం: " + r.category;
ctx.bar.setAttribute("aria-label", "శరీర కొవ్వును చూపే బార్ " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["శరీర కొవ్వు శాతం (మీ ఫలితం)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["కొవ్వు ద్రవ్యరాశి", fmtNum(r.fatMass, 1) + " kg"],
["Lean ద్రవ్యరాశి", fmtNum(r.leanMass, 1) + " kg"],
["నడుము మైనస్ మెడ", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "నెలవారీ ఆదాయం" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "అవసరాలు " + money(r.needs) + ", కోరికలు " + money(r.wants) + ", పొదుపులు " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% అవసరాలకు, 30% కోరికలకు, 20% పొదుపులకు, నుంచి " + money(r.income) + " పన్ను తర్వాత నెలకు."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "అవసరాలు (50%): " + money(r.needs);
ctx.legendB.textContent = "కోరికలు (30%), పొదుపులు (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "ఆదాయంలో 50% వద్ద అవసరాలను చూపే బార్");
renderTable(ctx.breakBody, [
["పన్ను తర్వాత నెలవారీ ఆదాయం", money(r.income)],
["అవసరాలు (50%)", money(r.needs)],
["కోరికలు (30%)", money(r.wants)],
["పొదుపులు (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "కార్డ్ బ్యాలెన్స్" }, { id: "rate", label: "వార్షిక వడ్డీ రేటు" }, { id: "payment", label: "నెలవారీ చెల్లింపు" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "నెలవారీ చెల్లింపు $0.00 కంటే ఎక్కువ ఉండాలి." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "మీ చెల్లింపు " + money(r.values.payment) + " నెలవారీ వడ్డీని కవర్ చేయదు " + money(firstInterest) + ", కాబట్టి బ్యాలెన్స్ ఎప్పుడూ తగ్గదు." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " నెలలు, " + money(r.interest) + " వడ్డీ"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "చెల్లించిన మొత్తం " + money(r.totalPaid) + " పైన " + r.months + " నెలలు. మొదటి నెల వడ్డీ " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "కార్డ్ బ్యాలెన్స్: " + money(r.balance);
ctx.legendB.textContent = "మొత్తం వడ్డీ: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "కార్డ్ బ్యాలెన్స్‌ను చూపే బార్ " + money(r.balance) + " చెల్లించిన మొత్తంలో " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["కార్డ్‌ను తీర్చడానికి నెలలు", r.months + " నెలలు"],
["చెల్లించిన మొత్తం", money(r.totalPaid)],
["మొత్తం వడ్డీ (మీ ఫలితం)", money(r.interest)],
["మొదటి నెల వడ్డీ", money(r.firstInterest)],
["చివరి చెల్లింపు", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "మారకపు రేటు" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " రేటు వద్ద " + fmtNum(r.rate, 2) + " గా మారుతుంది " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "మొత్తం: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "మార్చిన మొత్తం: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "మొత్తాన్ని చూపే బార్ " + fmtNum(r.amount, 2) + " మార్చిన మొత్తానికి వ్యతిరేకంగా " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["మార్చాల్సిన మొత్తం", fmtNum(r.amount, 2)],
["మారకపు రేటు (మీరు టైప్ చేసింది)", fmtNum(r.rate, 2)],
["మార్చిన మొత్తం (మీ ఫలితం)", fmtNum(r.converted, 2)],
["వ్యతిరేక రేటు", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["1.00 రేటు వద్ద అదే మొత్తం", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "మొత్తం నెలవారీ చెల్లింపు" }, { id: "balance1", label: "అప్పు 1 బ్యాలెన్స్" }, { id: "rate1", label: "అప్పు 1 వార్షిక రేటు" }, { id: "balance2", label: "అప్పు 2 బ్యాలెన్స్" }, { id: "rate2", label: "అప్పు 2 వార్షిక రేటు" }, { id: "balance3", label: "అప్పు 3 బ్యాలెన్స్" }, { id: "rate3", label: "అప్పు 3 వార్షిక రేటు" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "నెలవారీ చెల్లింపు $0.00 కంటే ఎక్కువ ఉండాలి." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "అప్పు " + i });
});
if (!debts.length) return { state: "invalid", message: "బ్యాలెన్స్ $0.00 కంటే ఎక్కువ ఉన్న కనీసం ఒక అప్పును జోడించండి." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "మీ చెల్లింపు " + money(r.values.payment) + " నెలవారీ వడ్డీని కవర్ చేయదు " + money(firstInterest) + ", కాబట్టి అప్పులు ఎప్పుడూ తగ్గవు." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "ఈ చెల్లింపు అప్పులను ఎప్పుడూ తీర్చదు." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " నెలలు, " + money(r.snow.interest) + " వడ్డీ. Avalanche: " + r.aval.months + " నెలలు, " + money(r.aval.interest) + " వడ్డీ.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "మొత్తం అప్పు " + money(r.total) + ". Snowball క్రమం: " + r.snowOrder + ". Avalanche క్రమం: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "మొత్తం అప్పు: " + money(r.total);
ctx.legendB.textContent = "Avalanche వడ్డీ: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "మొత్తం అప్పును చూపే బార్ " + money(r.total) + " అప్పు నుంచి బయటకు ప్లస్ avalanche వడ్డీ");
renderTable(ctx.breakBody, [
["మొత్తం అప్పు", money(r.total)],
["నెలవారీ చెల్లింపు", money(r.payment)],
["Snowball నెలలు", r.snow.months + " నెలలు"],
["Snowball వడ్డీ", money(r.snow.interest)],
["Avalanche నెలలు", r.aval.months + " నెలలు"],
["Avalanche వడ్డీ", money(r.aval.interest)],
["Snowball క్రమం", r.snowOrder],
["Avalanche క్రమం", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "ఇంటి ధర" }, { id: "percent", label: "డిపాజిట్ శాతం", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "డిపాజిట్ " + money(r.deposit) + " పై ఒక " + money(r.price) + " ఇల్లు లోన్‌ను వదిలేస్తుంది " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "డిపాజిట్: " + money(r.deposit);
ctx.legendB.textContent = "అప్పు తీసుకోవాల్సిన లోన్: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "డిపాజిట్‌ను చూపే బార్ " + money(r.deposit) + " ఇంటి ధరలో " + money(r.price));
renderTable(ctx.breakBody, [
["ఇంటి ధర", money(r.price)],
["డిపాజిట్ శాతం", fmtNum(r.percent, 2) + "%"],
["డిపాజిట్ (మీ ఫలితం)", money(r.deposit)],
["అప్పు తీసుకోవాల్సిన లోన్", money(r.loan)],
["5% వద్ద డిపాజిట్", money(r.price * 0.05)],
["10% వద్ద డిపాజిట్", money(r.price * 0.10)],
["20% వద్ద డిపాజిట్", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "సంవత్సరంలో నడిచిన మైళ్లు" }, { id: "mpg", label: "గ్యాలన్‌కు మైళ్లు" }, { id: "fuel_price", label: "గ్యాలన్‌కు పెట్రోల్ ధర" }, { id: "kwh_per_mile", label: "మైలుకు ఉపయోగించిన kWh" }, { id: "elec_price", label: "kWhకు విద్యుత్ ధర" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "పెట్రోల్: " + money(r.petrol) + " సంవత్సరానికి, Electric: " + money(r.ev) + " సంవత్సరానికి"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "సంవత్సరానికి 0 మైళ్లతో, రెండూ సంవత్సరానికి $0.00 ఖర్చు చేస్తాయి.";
else if (r.petrol < r.ev) sentence = "పెట్రోల్ ఖర్చులు " + money(diff) + " సంవత్సరానికి తక్కువ. Petrol " + money(r.petrol / r.miles) + " మైలుకు; electric " + money(r.ev / r.miles) + " మైలుకు.";
else if (r.ev < r.petrol) sentence = "Electric ఖర్చులు " + money(diff) + " సంవత్సరానికి తక్కువ. Petrol " + money(r.petrol / r.miles) + " మైలుకు; electric " + money(r.ev / r.miles) + " మైలుకు.";
else sentence = "రెండూ సంవత్సరానికి ఒకే ఖర్చు.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "పెట్రోల్: " + money(r.petrol) + " సంవత్సరానికి";
ctx.legendB.textContent = "Electric: " + money(r.ev) + " సంవత్సరానికి";
ctx.bar.setAttribute("aria-label", "అత్యంత ఖరీదైన దానికి వ్యతిరేకంగా చౌకైన వార్షిక ఖర్చును చూపే బార్");
renderTable(ctx.breakBody, [
["సంవత్సరానికి పెట్రోల్ ఖర్చు", money(r.petrol)],
["సంవత్సరానికి Electric ఖర్చు", money(r.ev)],
["సంవత్సరానికి తేడా", money(diff)],
["మైలుకు పెట్రోల్ ఖర్చు", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["మైలుకు Electric ఖర్చు", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "కోర్సు " + i + " credit గంటలు", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "కోర్సు " + i + " గ్రేడ్ A, B, C, D లేదా F అయి ఉండాలి." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "కోర్సు " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "కోర్సు " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "గ్రేడ్, creditsతో కనీసం ఒక కోర్సును జోడించండి." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "మొత్తం గ్రేడ్ పాయింట్లు " + fmtNum(r.totalPoints, 2) + " పైన " + r.totalCredits + " credits."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "మీ GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "స్కేల్ పైభాగం: 4.00";
ctx.bar.setAttribute("aria-label", "GPAను చూపే బార్ " + fmtNum(r.gpa, 2) + " 4.00లో ");
var rows = [["మొత్తం credits", "" + r.totalCredits], ["మొత్తం గ్రేడ్ పాయింట్లు", fmtNum(r.totalPoints, 2)], ["GPA (మీ ఫలితం)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["కోర్సు " + (i + 1) + " (" + c.grade + ", " + c.credits + " credits)", fmtNum(c.points, 2) + " పాయింట్లు"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "వార్షిక ఆదాయం" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "ఇతర నెలవారీ అప్పు చెల్లింపులు" }, { id: "rate", label: "Mortgage రేటు" }, { id: "years", label: "Mortgage కాలం" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "mortgage కాలం సున్నా సంవత్సరాలు కాకూడదు." };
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
sentenceText: "అతిపెద్ద నెలవారీ చెల్లింపు " + money(r.payment) + " లోన్‌కు మద్దతు ఇస్తుంది " + money(r.loan) + "; మీ " + money(r.deposit) + " డిపాజిట్ అత్యధిక ధర " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "అతిపెద్ద లోన్: " + money(r.loan);
ctx.legendB.textContent = "డిపాజిట్: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "అతిపెద్ద లోన్‌ను చూపే బార్ " + money(r.loan) + " అత్యధిక ధరలో " + money(r.price));
renderTable(ctx.breakBody, [
["నెలవారీ ఆదాయం", money(r.income / 12)],
["నెలవారీ ఆదాయంలో 28%", money(r.income / 12 * 0.28)],
["అతిపెద్ద నెలవారీ చెల్లింపు (అప్పుల తర్వాత)", money(r.payment)],
["అతిపెద్ద లోన్", money(r.loan)],
["Deposit", money(r.deposit)],
["అత్యధిక ఇంటి ధర", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "పురుషుడు లేదా మహిళను ఎంచుకోండి." };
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
sentenceText: "ఆరోగ్యకరమైన పరిధి " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "ఆరోగ్యకరమైన పరిధి: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "ఆరోగ్యకరమైన పరిధి లోపల Devine ideal బరువును చూపే బార్");
renderTable(ctx.breakBody, [
["అత్యల్ప ఆరోగ్యకరమైన బరువు", fmtNum(r.low, 1) + " kg"],
["అత్యధిక ఆరోగ్యకరమైన బరువు", fmtNum(r.high, 1) + " kg"],
["అత్యల్ప ఆరోగ్యకరమైన బరువు", fmtNum(r.low * 2.20462, 1) + " lb"],
["అత్యధిక ఆరోగ్యకరమైన బరువు", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine ideal బరువు", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "వార్షిక ద్రవ్యోల్బణ రేటు" }]);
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
sentenceText: r.amount === 0 ? "$0.00 మొత్తం $0.00గానే ఉంటుంది, రేటు ఏదైనా." :
money(r.amount) + " నుంచి " + r.years + " సంవత్సరాల క్రితం వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "గత మొత్తం: " + money(r.amount);
ctx.legendB.textContent = "ఈరోజు మొత్తం: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "గత మొత్తాన్ని చూపే బార్ " + money(r.amount) + " ఈరోజు మొత్తంలో " + money(r.adjusted));
renderTable(ctx.breakBody, [
["గత సంవత్సరంలో మొత్తం", money(r.amount)],
["ఈరోజు డబ్బులో మొత్తం (మీ ఫలితం)", money(r.adjusted)],
["డాలర్లలో పెరుగుదల", money(rise)],
["శాతంలో పెరుగుదల", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["సంవత్సరానికి 2% వద్ద అదే మొత్తం", money(r.amount * Math.pow(1.02, r.years))],
["సంవత్సరానికి 5% వద్ద అదే మొత్తం", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "రుణం A మొత్తం" }, { id: "rate_a", label: "రుణం A రేటు" }, { id: "years_a", label: "రుణం A కాలం" }, { id: "amount_b", label: "రుణం B మొత్తం" }, { id: "rate_b", label: "రుణం B రేటు" }, { id: "years_b", label: "రుణం B కాలం" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "లోన్ కాలం సున్నా సంవత్సరాలు కాకూడదు." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "రుణం A ఖర్చు " + money(r.ib - r.ia) + " మొత్తం వడ్డీలో తక్కువ";
if (r.ib < r.ia) return "రుణం A ఖర్చు " + money(r.ia - r.ib) + " మొత్తం వడ్డీలో ఎక్కువ";
return "రెండు లోన్‌లకు మొత్తం వడ్డీ ఒకటే";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "రుణం A: " + money(r.pa) + " నెలకు, " + money(r.ia) + " వడ్డీ. Loan B: " + money(r.pb) + " నెలకు, " + money(r.ib) + " వడ్డీ."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "చౌకైన లోన్ వడ్డీ: " + money(cheaper);
ctx.legendB.textContent = "ఖరీదైన లోన్ వడ్డీ: " + money(dearer);
ctx.bar.setAttribute("aria-label", "చౌకైన మొత్తం వడ్డీను చూపే బార్ " + money(cheaper) + " అత్యంత ఖరీదైన దానికి వ్యతిరేకంగా " + money(dearer));
renderTable(ctx.breakBody, [
["రుణం A నెలవారీ చెల్లింపు", money(r.pa)],
["రుణం A మొత్తం వడ్డీ", money(r.ia)],
["రుణం A చెల్లించిన మొత్తం", money(r.ta)],
["రుణం B నెలవారీ చెల్లింపు", money(r.pb)],
["రుణం B మొత్తం వడ్డీ", money(r.ib)],
["రుణం B చెల్లించిన మొత్తం", money(r.tb)],
["మొత్తం వడ్డీలో తేడా", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "రోజువారీ కేలరీలు" },
{ id: "protein", label: "ప్రోటీన్ శాతం", max: 100 },
{ id: "carbs", label: "Carbs శాతం", max: 100 },
{ id: "fat", label: "కొవ్వు శాతం", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "ప్రోటీన్ " + r.protein + " g, Carbs " + r.carbs + " g, Fat " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ప్రోటీన్ ఇస్తుంది " + kcalP + " కేలరీలు, carbs " + kcalC + " మరియు కొవ్వు " + kcalF + ", గుండ్రం చేసిన గ్రాముల నుంచి."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "ప్రోటీన్ కేలరీలు: " + kcalP;
ctx.legendB.textContent = "Carbs, కొవ్వు కేలరీలు: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "మొత్తంలో ప్రోటీన్ కేలరీలను చూపే బార్");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " కేలరీలు)"],
["Carbs", r.carbs + " g (" + kcalC + " కేలరీలు)"],
["Fat", r.fat + " g (" + kcalF + " కేలరీలు)"],
["గుండ్రం చేసిన గ్రాముల నుంచి మొత్తం", total + " కేలరీలు"]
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
sentenceText: "వేగం " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) పైన " + fmtNum(r.distance, 2) + " km లో " + fmtNum(r.time, 2) + " నిమిషాలు."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "kmకు Pace: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "మైలుకు Pace: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "వేగాన్ని చూపే బార్ " + fmtNum(kmh, 2) + " 20 km/hలో km/h");
renderTable(ctx.breakBody, [
["కిలోమీటరుకు Pace", fmtPace(r.perKm) + " min/km"],
["మైలుకు Pace", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " నిమిషాలు"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "మీ చివరి period మొదటి రోజుకు చెల్లుబాటు అయ్యే తేదీని ఎంచుకోండి." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "చివరి period భవిష్యత్తులో ప్రారంభం కాకూడదు." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "గడువు తేదీ దాటింది" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "అది చివరి period మొదటి రోజు నుంచి 40 వారాలు. మీరు సుమారు " + r.weeks + " వారాలు గర్భవతి ఈరోజు."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "గర్భవతి వారాలు: " + r.weeks;
ctx.legendB.textContent = "పూర్తి గర్భం: 40 వారాలు";
ctx.bar.setAttribute("aria-label", "బార్ చూపుతోంది " + r.weeks + " 40లో వారాలు");
renderTable(ctx.breakBody, [
["అంచనా గడువు తేదీ (మీ ఫలితం)", fmtDate(r.due)],
["గర్భం వారం", r.weeks + " వారాలు"],
["Trimester", r.trimester],
["చివరి period మొదటి రోజు", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "లోన్ బ్యాలెన్స్" }, { id: "current_rate", label: "ప్రస్తుత రేటు" }, { id: "new_rate", label: "కొత్త రేటు" }, { id: "years", label: "కొత్త లోన్ కాలం" }, { id: "costs", label: "Refinancing ఫీజులు" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "కొత్త లోన్ కాలం సున్నా సంవత్సరాలు కాకూడదు." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "ఆదా చేయండి " + money(r.saving) + " నెలకు";
if (r.saving < 0) return "ఖర్చులు " + money(-r.saving) + " నెలకు ఎక్కువ";
return "నెలవారీ చెల్లింపులో మార్పు లేదు";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "పాత చెల్లింపు " + money(r.oldPayment) + ", కొత్త చెల్లింపు " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " ఫీజులు తమను తాము చెల్లిస్తాయి " + r.breakEven + " నెలలు." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "చెల్లింపులు ఒకటే.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "నెలవారీ పొదుపు: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "పాత నెలవారీ చెల్లింపు: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "నెలవారీ పొదుపును చూపే బార్ " + money(Math.max(0, r.saving)) + " పాత చెల్లింపుకు వ్యతిరేకంగా " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["పాత నెలవారీ చెల్లింపు", money(r.oldPayment)],
["కొత్త నెలవారీ చెల్లింపు", money(r.newPayment)],
["నెలవారీ పొదుపు (మీ ఫలితం)", money(r.saving)],
["Refinancing ఫీజులు", money(r.costs)],
["Break-even నెల", r.breakEven !== null ? r.breakEven + " నెలలు" : "Break-even నెల లేదు"],
["పూర్తి కాలంలో పొదుపు (ఫీజుల తర్వాత)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "నెలవారీ అద్దె" }, { id: "price", label: "ఇంటి ధర" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Mortgage రేటు" }, { id: "years", label: "పోల్చాల్సిన సంవత్సరాలు" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "సంవత్సరాల సంఖ్య సున్నా కాకూడదు." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "డిపాజిట్ ఇంటి ధర కంటే ఎక్కువ ఉండకూడదు." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "కొనడం చౌక " + money(r.renting - r.buying);
if (r.renting < r.buying) return "అద్దె చౌక " + money(r.buying - r.renting);
return "రెండూ ఒకే ఖర్చు";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "కొనుగోలు ఖర్చులు " + money(r.buying) + " పైన " + r.years + " సంవత్సరాలు; అద్దె ఖర్చు " + money(r.renting) + ". " +
(r.breakEven !== null ? "రెండు మొత్తాలు సుమారు తర్వాత కలుస్తాయి " + fmtNum(r.breakEven, 2) + " సంవత్సరాలు." : "అద్దె నెలవారీ mortgage చెల్లింపు కంటే తక్కువ, కాబట్టి రెండు మొత్తాలు ఎప్పుడూ కలవవు.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "చౌకైన ఎంపిక మొత్తం: " + money(cheaper);
ctx.legendB.textContent = "ఖరీదైన ఎంపిక మొత్తం: " + money(dearer);
ctx.bar.setAttribute("aria-label", "చౌకైన మొత్తాన్ని చూపే బార్ " + money(cheaper) + " అత్యంత ఖరీదైన మొత్తానికి వ్యతిరేకంగా " + money(dearer));
renderTable(ctx.breakBody, [
["నెలవారీ mortgage చెల్లింపు (30-సంవత్సరాల కాలం)", money(r.payment)],
[" పై కొనుగోలు మొత్తం ఖర్చు" + r.years + " సంవత్సరాలు", money(r.buying)],
[" పై అద్దె మొత్తం ఖర్చు" + r.years + " సంవత్సరాలు", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even సంవత్సరం", r.breakEven !== null ? "సుమారు " + fmtNum(r.breakEven, 2) + " సంవత్సరాలు" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "తగ్గింపు శాతం", max: 100 },
{ id: "tax", label: "పన్ను శాతం", max: 100 },
{ id: "tip", label: "Tip శాతం", max: 100 }]);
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
sentenceText: "తర్వాత ఒక " + money(r.discountAmount) + " తగ్గింపు, " + money(r.taxAmount) + " పన్ను, ఒక " + money(r.tipAmount) + " tip, మొత్తం " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "చివరి మొత్తం: " + money(r.total);
ctx.legendB.textContent = "తగ్గింపుకు ముందు ధర: " + money(r.price);
ctx.bar.setAttribute("aria-label", "చివరి మొత్తాన్ని చూపే బార్ " + money(r.total) + " ప్రారంభ ధరకు వ్యతిరేకంగా " + money(r.price));
renderTable(ctx.breakBody, [
["తగ్గింపుకు ముందు ధర", money(r.price)],
["తగ్గింపు (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["తగ్గింపు తర్వాత ధర", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["చివరి మొత్తం (మీ ఫలితం)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "మీరు మారుస్తున్నదాన్ని ఎంచుకోండి: పొడవు, బరువు, volume, ఉష్ణోగ్రత, వైశాల్యం లేదా వేగం." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "ఉష్ణోగ్రత యూనిట్‌ను ఎంచుకోండి: Celsius, Fahrenheit లేదా Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: " కోసం from యూనిట్, to యూనిట్‌ను ఎంచుకోండి" + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " అంటే " + fmtNum(r.converted, 4) + " " + r.to + ". వ్యతిరేకం 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "మార్చబడింది: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "అసలు: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "మార్చిన విలువను చూపే బార్ " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["మార్చిన విలువ (మీ ఫలితం)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["మార్పిడి factor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["వ్యతిరేక మార్పిడి", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "ప్యాక్ A ధర" }, { id: "size_a", label: "ప్యాక్ A పరిమాణం" }, { id: "price_b", label: "ప్యాక్ B ధర" }, { id: "size_b", label: "ప్యాక్ B పరిమాణం" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "ప్యాక్ A మంచి విలువ";
if (r.ub < r.ua) return "ప్యాక్ B మంచి విలువ";
return "రెండు ప్యాక్‌లకు ఒకే ఖర్చు";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "ప్యాక్ A $ ఆదా చేస్తుంది" + fmtNum(r.ub - r.ua, 4) + " యూనిట్‌కు." :
r.ub < r.ua ? "ప్యాక్ B $ ఆదా చేస్తుంది" + fmtNum(r.ua - r.ub, 4) + " యూనిట్‌కు." : "రెండు ప్యాక్‌లకు యూనిట్‌కు ఒకే ఖర్చు.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "ప్యాక్ A: $" + fmtNum(r.ua, 4) + " యూనిట్‌కు. Pack B: $" + fmtNum(r.ub, 4) + " యూనిట్‌కు. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "చౌకైన ప్యాక్: $" + fmtNum(cheaper, 4) + " యూనిట్‌కు";
ctx.legendB.textContent = "ఖరీదైన ప్యాక్: $" + fmtNum(dearer, 4) + " యూనిట్‌కు";
ctx.bar.setAttribute("aria-label", "అత్యంత ఖరీదైన దానికి వ్యతిరేకంగా చౌకైన యూనిట్ ధరను చూపే బార్");
renderTable(ctx.breakBody, [
["ప్యాక్ A యూనిట్ ధర", "$" + fmtNum(r.ua, 4) + " యూనిట్‌కు"],
["ప్యాక్ B యూనిట్ ధర", "$" + fmtNum(r.ub, 4) + " యూనిట్‌కు"],
["యూనిట్‌కు తేడా", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["మంచి విలువ (మీ ఫలితం)", verdict]
]);
}
};
