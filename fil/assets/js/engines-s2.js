ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Halaga ng loan" }, { id: "rate", label: "Taunang interest rate" }, { id: "years", label: "Loan term" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Hindi maaaring zero years ang loan term." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Ang iyong buwanang bayad ay " + money(r.payment) + ". Mahigit " + r.years + " " + pluralWord(r.years, "year", "years") + " magbabayad ka ng " + money(total) + " sa kabuuan, kung saan " + money(r.totalInterest) + " ay interes."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Halaga ng loan: " + money(r.amount);
ctx.legendB.textContent = "Kabuuang interes: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng halaga ng loan " + money(r.amount) + " mula sa kabuuang binayaran " + money(total));
var rows = [["Buwanang bayad", money(r.payment)], ["Kabuuang binayaran sa loob ng " + r.years + " taon", money(total)], ["Kabuuang interes", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Taon " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Taon " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Taon " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Buwan " + m.month + " bayad", money(r.payment) + " (interes " + money(m.interest) + ", principal " + money(m.principal) + ", balanse " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pumili ng lalaki o babae." };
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
cat = v < 6 ? "Essential fat" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essential fat" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Body fat mga " + fmtNum(r.value, 1) + "% (US Navy method). Kategorya: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Ang iyong body fat: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategorya: " + r.category;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng body fat " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Porsyento ng body fat (ang iyong resulta)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Fat mass", fmtNum(r.fatMass, 1) + " kg"],
["Lean mass", fmtNum(r.leanMass, 1) + " kg"],
["Baywang bawas leeg", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Buwanang kita" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Needs " + money(r.needs) + ", Wants " + money(r.wants) + ", Ipon " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% para sa needs, 30% para sa wants at 20% para sa savings, mula sa " + money(r.income) + " sa isang buwan pagkatapos ng buwis."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Needs (50%): " + money(r.needs);
ctx.legendB.textContent = "Wants (30%) at savings (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng needs sa 50% ng kita");
renderTable(ctx.breakBody, [
["Buwanang kita pagkatapos ng buwis", money(r.income)],
["Needs (50%)", money(r.needs)],
["Wants (30%)", money(r.wants)],
["Savings (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Balanse ng card" }, { id: "rate", label: "Taunang interest rate" }, { id: "payment", label: "Buwanang bayad" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ang buwanang bayad ay dapat higit sa $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Ang iyong bayad na " + money(r.values.payment) + " ay hindi sumasakop sa buwanang interes na " + money(firstInterest) + ", kaya hindi kailanman bumababa ang balanse." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " buwan, " + money(r.interest) + " interes"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kabuuang binayaran " + money(r.totalPaid) + " sa loob ng " + r.months + " buwan. Ang interes sa unang buwan " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Balanse ng card: " + money(r.balance);
ctx.legendB.textContent = "Kabuuang interes: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng balanse ng card " + money(r.balance) + " mula sa kabuuang binayaran " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Mga buwan para mabayaran ang card", r.months + " buwan"],
["Kabuuang binayaran", money(r.totalPaid)],
["Kabuuang interes (ang iyong resulta)", money(r.interest)],
["Interes sa unang buwan", money(r.firstInterest)],
["Huling bayad", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Exchange rate" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " sa rate na " + fmtNum(r.rate, 2) + " ay nagko-convert sa " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Halaga: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Na-convert na halaga: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng halaga " + fmtNum(r.amount, 2) + " laban sa na-convert na halaga " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Halagang iko-convert", fmtNum(r.amount, 2)],
["Exchange rate (in-type mo)", fmtNum(r.rate, 2)],
["Na-convert na halaga (ang iyong resulta)", fmtNum(r.converted, 2)],
["Baligtad na rate", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Parehong halaga sa rate na 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Kabuuang buwanang bayad" }, { id: "balance1", label: "Balanse ng Utang 1" }, { id: "rate1", label: "Taunang rate ng Utang 1" }, { id: "balance2", label: "Balanse ng Utang 2" }, { id: "rate2", label: "Taunang rate ng Utang 2" }, { id: "balance3", label: "Balanse ng Utang 3" }, { id: "rate3", label: "Taunang rate ng Utang 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ang buwanang bayad ay dapat higit sa $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Utang " + i });
});
if (!debts.length) return { state: "invalid", message: "Magdagdag ng kahit isang utang na may balanseng higit sa $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Ang iyong bayad na " + money(r.values.payment) + " ay hindi sumasakop sa buwanang interes na " + money(firstInterest) + ", kaya hindi kailanman bumababa ang mga utang." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Hindi kailanman mababayaran ng bayad na ito ang mga utang." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " buwan, " + money(r.snow.interest) + " interes. Avalanche: " + r.aval.months + " buwan, " + money(r.aval.interest) + " interes.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kabuuang utang " + money(r.total) + ". Snowball order: " + r.snowOrder + ". Avalanche order: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Kabuuang utang: " + money(r.total);
ctx.legendB.textContent = "Avalanche interest: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuang utang " + money(r.total) + " mula sa utang kasama ang avalanche interest");
renderTable(ctx.breakBody, [
["Kabuuang utang", money(r.total)],
["Buwanang bayad", money(r.payment)],
["Snowball months", r.snow.months + " buwan"],
["Snowball interest", money(r.snow.interest)],
["Avalanche months", r.aval.months + " buwan"],
["Avalanche interest", money(r.aval.interest)],
["Snowball order", r.snowOrder],
["Avalanche order", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Presyo ng bahay" }, { id: "percent", label: "Porsyento ng deposito", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Deposito " + money(r.deposit) + " sa isang " + money(r.price) + " bahay ay nag-iiwan ng loan na " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Deposito: " + money(r.deposit);
ctx.legendB.textContent = "Loan na natitira pang hiramin: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng deposito " + money(r.deposit) + " mula sa presyo ng bahay " + money(r.price));
renderTable(ctx.breakBody, [
["Presyo ng bahay", money(r.price)],
["Porsyento ng deposito", fmtNum(r.percent, 2) + "%"],
["Deposito (ang iyong resulta)", money(r.deposit)],
["Loan na natitira pang hiramin", money(r.loan)],
["Deposito sa 5%", money(r.price * 0.05)],
["Deposito sa 10%", money(r.price * 0.10)],
["Deposito sa 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Mga milyang minaneho sa isang taon" }, { id: "mpg", label: "Miles kada gallon" }, { id: "fuel_price", label: "Presyo ng petrol kada gallon" }, { id: "kwh_per_mile", label: "kWh na ginamit kada milya" }, { id: "elec_price", label: "Presyo ng kuryente kada kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Petrol: " + money(r.petrol) + " sa isang taon, Kuryente: " + money(r.ev) + " sa isang taon"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Sa 0 miles sa isang taon, parehong nagkakahalaga ng $0.00 sa isang taon.";
else if (r.petrol < r.ev) sentence = "Mga gastos sa petrol " + money(diff) + " mas mababa sa isang taon. Ang petrol ay " + money(r.petrol / r.miles) + " kada milya; ang electric ay " + money(r.ev / r.miles) + " kada milya.";
else if (r.ev < r.petrol) sentence = "Mga gastos sa kuryente " + money(diff) + " mas mababa sa isang taon. Ang petrol ay " + money(r.petrol / r.miles) + " kada milya; ang electric ay " + money(r.ev / r.miles) + " kada milya.";
else sentence = "Parehong pareho ang gastos sa isang taon.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Petrol: " + money(r.petrol) + " sa isang taon";
ctx.legendB.textContent = "Kuryente: " + money(r.ev) + " sa isang taon";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas murang taunang gastos laban sa pinakamahal");
renderTable(ctx.breakBody, [
["Gastos sa petrol kada taon", money(r.petrol)],
["Gastos sa kuryente kada taon", money(r.ev)],
["Pagkakaiba kada taon", money(diff)],
["Gastos sa petrol kada milya", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Gastos sa kuryente kada milya", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Course " + i + " credit hours", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Course " + i + " ang grade ay dapat A, B, C, D o F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Course " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Course " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Magdagdag ng kahit isang course na may grade at credits." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Kabuuang grade points " + fmtNum(r.totalPoints, 2) + " sa loob ng " + r.totalCredits + " credits."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Ang iyong GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Tuktok ng scale: 4.00";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng GPA " + fmtNum(r.gpa, 2) + " mula sa 4.00");
var rows = [["Kabuuang credits", "" + r.totalCredits], ["Kabuuang grade points", fmtNum(r.totalPoints, 2)], ["GPA (ang iyong resulta)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Course " + (i + 1) + " (" + c.grade + ", " + c.credits + " credits)", fmtNum(c.points, 2) + " puntos"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Taunang kita" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Iba pang buwanang bayad sa utang" }, { id: "rate", label: "Mortgage rate" }, { id: "years", label: "Mortgage term" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Hindi maaaring zero years ang mortgage term." };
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
sentenceText: "Pinakamalaking buwanang bayad " + money(r.payment) + " ay sumusuporta sa loan na " + money(r.loan) + "; kasama ang iyong " + money(r.deposit) + " deposito ang pinakamataas na presyo ay " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Pinakamalaking loan: " + money(r.loan);
ctx.legendB.textContent = "Deposito: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng pinakamalaking loan " + money(r.loan) + " mula sa pinakamataas na presyo " + money(r.price));
renderTable(ctx.breakBody, [
["Buwanang kita", money(r.income / 12)],
["28% ng buwanang kita", money(r.income / 12 * 0.28)],
["Pinakamalaking buwanang bayad (pagkatapos ng mga utang)", money(r.payment)],
["Pinakamalaking loan", money(r.loan)],
["Deposit", money(r.deposit)],
["Pinakamataas na presyo ng bahay", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pumili ng lalaki o babae." };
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
sentenceText: "Healthy range " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Healthy range: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng Devine ideal weight sa loob ng healthy range");
renderTable(ctx.breakBody, [
["Pinakamababang malusog na timbang", fmtNum(r.low, 1) + " kg"],
["Pinakamataas na malusog na timbang", fmtNum(r.high, 1) + " kg"],
["Pinakamababang malusog na timbang", fmtNum(r.low * 2.20462, 1) + " lb"],
["Pinakamataas na malusog na timbang", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine ideal weight", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Taunang inflation rate" }]);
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
sentenceText: r.amount === 0 ? "Ang halagang $0.00 ay mananatiling $0.00, anuman ang rate." :
money(r.amount) + " mula sa " + r.years + " taon na ang nakalipas sa " + fmtNum(r.rate, 2) + "% sa isang taon ay " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Nakaraang halaga: " + money(r.amount);
ctx.legendB.textContent = "Halaga ngayon: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng nakaraang halaga " + money(r.amount) + " mula sa halaga ngayon " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Halaga sa nakaraang taon", money(r.amount)],
["Halaga sa pera ngayon (ang iyong resulta)", money(r.adjusted)],
["Pagtaas sa dolyar", money(rise)],
["Pagtaas sa porsyento", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Parehong halaga sa 2% kada taon", money(r.amount * Math.pow(1.02, r.years))],
["Parehong halaga sa 5% kada taon", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Halaga ng Loan A" }, { id: "rate_a", label: "Rate ng Loan A" }, { id: "years_a", label: "Term ng Loan A" }, { id: "amount_b", label: "Halaga ng Loan B" }, { id: "rate_b", label: "Rate ng Loan B" }, { id: "years_b", label: "Term ng Loan B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Hindi maaaring zero years ang loan term." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Ang Loan A ay nagkakahalaga ng " + money(r.ib - r.ia) + " mas mababa sa kabuuang interes";
if (r.ib < r.ia) return "Ang Loan A ay nagkakahalaga ng " + money(r.ia - r.ib) + " higit pa sa kabuuang interes";
return "Parehong pareho ang gastos ng dalawang loan sa kabuuang interes";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Loan A: " + money(r.pa) + " sa isang buwan, " + money(r.ia) + " interes. Loan B: " + money(r.pb) + " sa isang buwan, " + money(r.ib) + " interes."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Mas murang loan interest: " + money(cheaper);
ctx.legendB.textContent = "Pinakamahal na loan interest: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas murang kabuuang interes " + money(cheaper) + " laban sa pinakamahal na " + money(dearer));
renderTable(ctx.breakBody, [
["Buwanang bayad ng Loan A", money(r.pa)],
["Kabuuang interes ng Loan A", money(r.ia)],
["Kabuuang binayaran ng Loan A", money(r.ta)],
["Buwanang bayad ng Loan B", money(r.pb)],
["Kabuuang interes ng Loan B", money(r.ib)],
["Kabuuang binayaran ng Loan B", money(r.tb)],
["Pagkakaiba sa kabuuang interes", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Araw-araw na calories" },
{ id: "protein", label: "Porsyento ng protein", max: 100 },
{ id: "carbs", label: "Porsyento ng carbs", max: 100 },
{ id: "fat", label: "Porsyento ng taba", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Carbs " + r.carbs + " g, Taba " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ang protein ay nagbibigay ng " + kcalP + " calories, carbs " + kcalC + " at taba " + kcalF + ", mula sa rounded grams."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Calories ng protein: " + kcalP;
ctx.legendB.textContent = "Calories ng carbs at taba: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng protein calories mula sa kabuuan");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " calories)"],
["Carbs", r.carbs + " g (" + kcalC + " calories)"],
["Fat", r.fat + " g (" + kcalF + " calories)"],
["Kabuuan mula sa rounded grams", total + " calories"]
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
sentenceText: "Bilis " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) sa loob ng " + fmtNum(r.distance, 2) + " km sa " + fmtNum(r.time, 2) + " minuto."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Pace kada km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Pace kada milya: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng bilis " + fmtNum(kmh, 2) + " km/h mula sa 20 km/h");
renderTable(ctx.breakBody, [
["Pace kada kilometro", fmtPace(r.perKm) + " min/km"],
["Pace kada milya", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minuto"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Pumili ng wastong petsa para sa unang araw ng iyong huling regla." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Hindi maaaring magsimula sa hinaharap ang huling regla." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Lagpas na sa due date" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Iyan ay 40 linggo mula sa unang araw ng huling regla. Ikaw ay mga " + r.weeks + " linggo nang buntis ngayon."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Mga linggong buntis: " + r.weeks;
ctx.legendB.textContent = "Buong pagbubuntis: 40 linggo";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng " + r.weeks + " linggo mula sa 40");
renderTable(ctx.breakBody, [
["Tinatayang due date (ang iyong resulta)", fmtDate(r.due)],
["Linggo ng pagbubuntis", r.weeks + " linggo"],
["Trimester", r.trimester],
["Unang araw ng huling regla", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Balanse ng loan" }, { id: "current_rate", label: "Kasalukuyang rate" }, { id: "new_rate", label: "Bagong rate" }, { id: "years", label: "Bagong loan term" }, { id: "costs", label: "Mga refinancing fee" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Hindi maaaring zero years ang bagong loan term." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Mag-ipon ng " + money(r.saving) + " sa isang buwan";
if (r.saving < 0) return "Mga gastos " + money(-r.saving) + " higit pa sa isang buwan";
return "Walang pagbabago sa buwanang bayad";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lumang bayad " + money(r.oldPayment) + ", bagong bayad " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Ang " + money(r.costs) + " ang mga bayarin ay babayaran ang sarili nila sa loob ng " + r.breakEven + " buwan." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Pareho ang mga bayad.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Buwanang ipon: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Lumang buwanang bayad: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng buwanang ipon " + money(Math.max(0, r.saving)) + " laban sa lumang bayad " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Lumang buwanang bayad", money(r.oldPayment)],
["Bagong buwanang bayad", money(r.newPayment)],
["Buwanang ipon (ang iyong resulta)", money(r.saving)],
["Mga refinancing fee", money(r.costs)],
["Break-even month", r.breakEven !== null ? r.breakEven + " buwan" : "Walang break-even month"],
["Ipon sa buong term (pagkatapos ng fees)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Buwanang renta" }, { id: "price", label: "Presyo ng bahay" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Mortgage rate" }, { id: "years", label: "Mga taong ikukumpara" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Hindi maaaring zero ang bilang ng mga taon." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Hindi maaaring mas mataas ang deposito kaysa sa presyo ng bahay." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Mas mura ang pagbili ng " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Mas mura ang pagrenta ng " + money(r.buying - r.renting);
return "Parehong pareho ang gastos";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Mga gastos sa pagbili " + money(r.buying) + " sa loob ng " + r.years + " taon; ang pagrenta ay nagkakahalaga ng " + money(r.renting) + ". " +
(r.breakEven !== null ? "Magtatagpo ang dalawang kabuuan pagkatapos ng mga " + fmtNum(r.breakEven, 2) + " taon." : "Mas mababa ang renta kaysa sa buwanang mortgage payment, kaya hindi kailanman magtatagpo ang dalawang kabuuan.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Kabuuang mas murang pagpipilian: " + money(cheaper);
ctx.legendB.textContent = "Kabuuang pinakamahal na pagpipilian: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas murang kabuuan " + money(cheaper) + " laban sa pinakamahal na kabuuan " + money(dearer));
renderTable(ctx.breakBody, [
["Buwanang mortgage payment (30-year term)", money(r.payment)],
["Kabuuang gastos sa pagbili sa loob ng " + r.years + " taon", money(r.buying)],
["Kabuuang gastos sa pagrenta sa loob ng " + r.years + " taon", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even year", r.breakEven !== null ? "Mga " + fmtNum(r.breakEven, 2) + " taon" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Porsyento ng diskwento", max: 100 },
{ id: "tax", label: "Porsyento ng buwis", max: 100 },
{ id: "tip", label: "Porsyento ng tip", max: 100 }]);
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
sentenceText: "Pagkatapos ng isang " + money(r.discountAmount) + " diskwento, " + money(r.taxAmount) + " buwis at isang " + money(r.tipAmount) + " tip, ang kabuuan ay " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Huling kabuuan: " + money(r.total);
ctx.legendB.textContent = "Presyo bago ang diskwento: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng huling kabuuan " + money(r.total) + " laban sa panimulang presyo " + money(r.price));
renderTable(ctx.breakBody, [
["Presyo bago ang diskwento", money(r.price)],
["Diskwento (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Presyo pagkatapos ng diskwento", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Huling kabuuan (ang iyong resulta)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Piliin kung ano ang iko-convert mo: haba, timbang, volume, temperatura, area o bilis." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Pumili ng temperature unit: Celsius, Fahrenheit o Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Pumili ng from unit at to unit para sa " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " ay " + fmtNum(r.converted, 4) + " " + r.to + ". Ang kabaligtaran ay 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Na-convert: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Orihinal: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng na-convert na halaga " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Na-convert na halaga (ang iyong resulta)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Conversion factor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Baligtad na conversion", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Presyo ng Pack A" }, { id: "size_a", label: "Laki ng Pack A" }, { id: "price_b", label: "Presyo ng Pack B" }, { id: "size_b", label: "Laki ng Pack B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Mas mahusay na halaga ang Pack A";
if (r.ub < r.ua) return "Mas mahusay na halaga ang Pack B";
return "Parehong pareho ang gastos ng dalawang pack";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Nakakatipid ang Pack A ng $" + fmtNum(r.ub - r.ua, 4) + " kada unit." :
r.ub < r.ua ? "Nakakatipid ang Pack B ng $" + fmtNum(r.ua - r.ub, 4) + " kada unit." : "Parehong pareho ang gastos ng dalawang pack kada unit.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pack A: $" + fmtNum(r.ua, 4) + " kada unit. Pack B: $" + fmtNum(r.ub, 4) + " kada unit. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Mas murang pack: $" + fmtNum(cheaper, 4) + " kada unit";
ctx.legendB.textContent = "Pinakamahal na pack: $" + fmtNum(dearer, 4) + " kada unit";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng mas murang unit price laban sa pinakamahal");
renderTable(ctx.breakBody, [
["Unit price ng Pack A", "$" + fmtNum(r.ua, 4) + " kada unit"],
["Unit price ng Pack B", "$" + fmtNum(r.ub, 4) + " kada unit"],
["Pagkakaiba kada unit", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Mas mahusay na halaga (ang iyong resulta)", verdict]
]);
}
};
