ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Lainan summa" }, { id: "rate", label: "Vuosittainen korko" }, { id: "years", label: "Lainan kausi" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Lainan kausi ei voi olla nolla vuotta." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Kuukausimaksusi on " + money(r.payment) + ". Yli " + r.years + " " + pluralWord(r.years, "vuosi", "vuotta") + " maksat " + money(total) + " yhteensä, josta " + money(r.totalInterest) + " on korkoa."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Lainan summa: " + money(r.amount);
ctx.legendB.textContent = "Kokonaiskorko: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää lainan summan " + money(r.amount) + " maksetusta kokonaissummasta " + money(total));
var rows = [["Kuukausimaksu", money(r.payment)], ["Maksettu yhteensä " + r.years + " vuotta", money(total)], ["Kokonaiskorko", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Vuosi " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Vuosi " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Vuosi " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Kuukausi " + m.month + " maksu", money(r.payment) + " (korko " + money(m.interest) + ", pääoma " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Valitse mies tai nainen." };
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
cat = v < 6 ? "Välttämätön rasva" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Välttämätön rasva" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Kehon rasva noin " + fmtNum(r.value, 1) + "% (Yhdysvaltain laivaston menetelmä). Luokka: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Kehon rasvasi: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Luokka: " + r.category;
ctx.bar.setAttribute("aria-label", "Palkki näyttää kehon rasvan " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Kehon rasvaprosentti (tuloksesi)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Rasvamassa", fmtNum(r.fatMass, 1) + " kg"],
["Rasvaton massa", fmtNum(r.leanMass, 1) + " kg"],
["Vyötärö miinus kaula", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Kuukausitulot" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Tarpeet " + money(r.needs) + ", Halut " + money(r.wants) + ", Säästöt " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% tarpeille, 30% haluille ja 20% säästöille, " + money(r.income) + " kuukaudessa verojen jälkeen."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Tarpeet (50%): " + money(r.needs);
ctx.legendB.textContent = "Halut (30%) ja säästöt (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tarpeet 50%:na tuloista");
renderTable(ctx.breakBody, [
["Kuukausitulot verojen jälkeen", money(r.income)],
["Tarpeet (50%)", money(r.needs)],
["Halut (30%)", money(r.wants)],
["Säästöt (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kortin saldo" }, { id: "rate", label: "Vuosittainen korko" }, { id: "payment", label: "Kuukausimaksu" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Kuukausimaksun on oltava yli $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Maksusi " + money(r.values.payment) + " ei kata kuukausikorkoa " + money(firstInterest) + ", joten saldo ei koskaan laske." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " kuukautta, " + money(r.interest) + " korkoa"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Maksettu yhteensä " + money(r.totalPaid) + " " + r.months + " kuukautta. Ensimmäisen kuukauden korko " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kortin saldo: " + money(r.balance);
ctx.legendB.textContent = "Kokonaiskorko: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kortin saldon " + money(r.balance) + " maksetusta kokonaissummasta " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Kuukautta kortin tyhjentämiseen", r.months + " kuukautta"],
["Maksettu yhteensä", money(r.totalPaid)],
["Kokonaiskorko (tuloksesi)", money(r.interest)],
["Ensimmäisen kuukauden korko", money(r.firstInterest)],
["Viimeinen maksu", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Vaihtokurssi" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " korolla " + fmtNum(r.rate, 2) + " muuntuu " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Summa: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Muunnettu summa: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää summan " + fmtNum(r.amount, 2) + " verrattuna muunnettuun summaan " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Muunnettava summa", fmtNum(r.amount, 2)],
["Vaihtokurssi (kirjoittamasi)", fmtNum(r.rate, 2)],
["Muunnettu summa (tuloksesi)", fmtNum(r.converted, 2)],
["Käänteinen korko", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Sama summa korolla 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Kuukausimaksu yhteensä" }, { id: "balance1", label: "Velka 1 saldo" }, { id: "rate1", label: "Velka 1 vuosikorko" }, { id: "balance2", label: "Velka 2 saldo" }, { id: "rate2", label: "Velka 2 vuosikorko" }, { id: "balance3", label: "Velka 3 saldo" }, { id: "rate3", label: "Velka 3 vuosikorko" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Kuukausimaksun on oltava yli $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Velka " + i });
});
if (!debts.length) return { state: "invalid", message: "Lisää vähintään yksi velka, jonka saldo on yli $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Maksusi " + money(r.values.payment) + " ei kata kuukausikorkoa " + money(firstInterest) + ", joten velat eivät koskaan laske." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Tämä maksu ei koskaan tyhjennä velkoja." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Lumipallo: " + r.snow.months + " kuukautta, " + money(r.snow.interest) + " korkoa. Lumivyöry: " + r.aval.months + " kuukautta, " + money(r.aval.interest) + " korkoa.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Velka yhteensä " + money(r.total) + ". Lumipallojärjestys: " + r.snowOrder + ". Lumivyöryjärjestys: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Velka yhteensä: " + money(r.total);
ctx.legendB.textContent = "Lumivyörykorko: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää velan kokonaissumman " + money(r.total) + " velasta plus lumivyörykorko");
renderTable(ctx.breakBody, [
["Velka yhteensä", money(r.total)],
["Kuukausimaksu", money(r.payment)],
["Lumipallokuukaudet", r.snow.months + " kuukautta"],
["Lumipallokorko", money(r.snow.interest)],
["Lumivyörykuukaudet", r.aval.months + " kuukautta"],
["Lumivyörykorko", money(r.aval.interest)],
["Lumipallojärjestys", r.snowOrder],
["Lumivyöryjärjestys", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Asunnon hinta" }, { id: "percent", label: "Käsirahaprosentti", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Käsiraha " + money(r.deposit) + " " + money(r.price) + " koti jättää lainan " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Käsiraha: " + money(r.deposit);
ctx.legendB.textContent = "Lainaa jäljellä lainattavaksi: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käsirahan " + money(r.deposit) + " asunnon hinnasta " + money(r.price));
renderTable(ctx.breakBody, [
["Asunnon hinta", money(r.price)],
["Käsirahaprosentti", fmtNum(r.percent, 2) + "%"],
["Käsiraha (tuloksesi)", money(r.deposit)],
["Lainaa jäljellä lainattavaksi", money(r.loan)],
["Käsiraha 5%:lla", money(r.price * 0.05)],
["Käsiraha 10%:lla", money(r.price * 0.10)],
["Käsiraha 20%:lla", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Mailit ajettu vuodessa" }, { id: "mpg", label: "Mailia gallonaa kohden" }, { id: "fuel_price", label: "Bensiinin hinta gallonaa kohden" }, { id: "kwh_per_mile", label: "kWh käytetty mailia kohden" }, { id: "elec_price", label: "Sähkön hinta per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Bensiini: " + money(r.petrol) + " vuodessa, Sähkö: " + money(r.ev) + " vuodessa"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "0 maililla vuodessa molemmat maksavat $0.00 vuodessa.";
else if (r.petrol < r.ev) sentence = "Bensiinikustannukset " + money(diff) + " vähemmän vuodessa. Bensiini on " + money(r.petrol / r.miles) + " mailia kohden; sähkö on " + money(r.ev / r.miles) + " mailia kohden.";
else if (r.ev < r.petrol) sentence = "Sähkökustannukset " + money(diff) + " vähemmän vuodessa. Bensiini on " + money(r.petrol / r.miles) + " mailia kohden; sähkö on " + money(r.ev / r.miles) + " mailia kohden.";
else sentence = "Molemmat maksavat saman vuodessa.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Bensiini: " + money(r.petrol) + " vuodessa";
ctx.legendB.textContent = "Sähkö: " + money(r.ev) + " vuodessa";
ctx.bar.setAttribute("aria-label", "Palkki näyttää halvemman vuosikustannuksen verrattuna kalleimpaan");
renderTable(ctx.breakBody, [
["Bensiinikustannus vuodessa", money(r.petrol)],
["Sähkökustannus vuodessa", money(r.ev)],
["Ero vuodessa", money(diff)],
["Bensiinikustannus mailia kohden", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Sähkökustannus mailia kohden", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurssi " + i + " opintopistettä", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurssi " + i + " arvosanan on oltava A, B, C, D tai F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurssi " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurssi " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Lisää vähintään yksi kurssi arvosanalla ja opintopisteillä." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Arvosanapisteet yhteensä " + fmtNum(r.totalPoints, 2) + " " + r.totalCredits + " opintopistettä."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA:si: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Asteikon huippu: 4.00";
ctx.bar.setAttribute("aria-label", "Palkki näyttää GPA:n " + fmtNum(r.gpa, 2) + " 4.00:sta");
var rows = [["Opintopisteet yhteensä", "" + r.totalCredits], ["Arvosanapisteet yhteensä", fmtNum(r.totalPoints, 2)], ["GPA (tuloksesi)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurssi " + (i + 1) + " (" + c.grade + ", " + c.credits + " opintopistettä)", fmtNum(c.points, 2) + " pistettä"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Vuositulo" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Muut kuukausittaiset velkamaksut" }, { id: "rate", label: "Asuntolainakorko" }, { id: "years", label: "Asuntolainan kausi" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Asuntolainan kausi ei voi olla nolla vuotta." };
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
sentenceText: "Suurin kuukausimaksu " + money(r.payment) + " tukee lainaa " + money(r.loan) + "; " + money(r.deposit) + " käsiraha korkein hinta on " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Suurin laina: " + money(r.loan);
ctx.legendB.textContent = "Käsiraha: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Palkki näyttää suurimman lainan " + money(r.loan) + " korkeimmasta hinnasta " + money(r.price));
renderTable(ctx.breakBody, [
["Kuukausitulot", money(r.income / 12)],
["28% kuukausituloista", money(r.income / 12 * 0.28)],
["Suurin kuukausimaksu (velkojen jälkeen)", money(r.payment)],
["Suurin laina", money(r.loan)],
["Deposit", money(r.deposit)],
["Korkein asunnon hinta", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Valitse mies tai nainen." };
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
sentenceText: "Terve alue " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devinen ihanne: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Terve alue: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devinen ihanne: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Palkki näyttää Devinen ihannepainon tervealueen sisällä");
renderTable(ctx.breakBody, [
["Alhaisin terve paino", fmtNum(r.low, 1) + " kg"],
["Korkein terve paino", fmtNum(r.high, 1) + " kg"],
["Alhaisin terve paino", fmtNum(r.low * 2.20462, 1) + " lb"],
["Korkein terve paino", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devinen ihannepaino", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Vuosittainen inflaatiokorko" }]);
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
sentenceText: r.amount === 0 ? "$0.00 summa pysyy $0.00:na, korosta riippumatta." :
money(r.amount) + " " + r.years + " vuotta sitten " + fmtNum(r.rate, 2) + "% vuodessa on " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Menneen summan: " + money(r.amount);
ctx.legendB.textContent = "Tämän päivän summa: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Palkki näyttää menneen summan " + money(r.amount) + " tämän päivän summasta " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Summa menneenä vuonna", money(r.amount)],
["Summa tämän päivän rahassa (tuloksesi)", money(r.adjusted)],
["Nousu dollareissa", money(rise)],
["Nousu prosentteina", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Sama summa 2%:lla vuodessa", money(r.amount * Math.pow(1.02, r.years))],
["Sama summa 5%:lla vuodessa", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Laina A summa" }, { id: "rate_a", label: "Laina A korko" }, { id: "years_a", label: "Laina A kausi" }, { id: "amount_b", label: "Laina B summa" }, { id: "rate_b", label: "Laina B korko" }, { id: "years_b", label: "Laina B kausi" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Lainan kausi ei voi olla nolla vuotta." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Laina A maksaa " + money(r.ib - r.ia) + " vähemmän kokonaiskorkoa";
if (r.ib < r.ia) return "Laina A maksaa " + money(r.ia - r.ib) + " enemmän kokonaiskorkoa";
return "Molemmat lainat maksavat saman kokonaiskorossa";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Laina A: " + money(r.pa) + " kuukaudessa, " + money(r.ia) + " korkoa. Laina B: " + money(r.pb) + " kuukaudessa, " + money(r.ib) + " korkoa."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Halvemman lainan korko: " + money(cheaper);
ctx.legendB.textContent = "Kalleimman lainan korko: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Palkki näyttää halvemman kokonaiskoron " + money(cheaper) + " verrattuna kalleimpaan " + money(dearer));
renderTable(ctx.breakBody, [
["Laina A kuukausimaksu", money(r.pa)],
["Laina A kokonaiskorko", money(r.ia)],
["Laina A maksettu yhteensä", money(r.ta)],
["Laina B kuukausimaksu", money(r.pb)],
["Laina B kokonaiskorko", money(r.ib)],
["Laina B maksettu yhteensä", money(r.tb)],
["Ero kokonaiskorossa", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Päivittäiset kalorit" },
{ id: "protein", label: "Proteiiniprosentti", max: 100 },
{ id: "carbs", label: "Hiilihydraattiprosentti", max: 100 },
{ id: "fat", label: "Rasvaprosentti", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Proteiini " + r.protein + " g, Hiilihydraatit " + r.carbs + " g, Rasva " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Proteiini antaa " + kcalP + " kaloria, hiilihydraatit " + kcalC + " ja rasva " + kcalF + ", pyöristetyistä grammoista."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Proteiinikalorit: " + kcalP;
ctx.legendB.textContent = "Hiilihydraatti- ja rasvakalorit: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Palkki näyttää proteiinikalorit kokonaissummasta");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kaloria)"],
["Carbs", r.carbs + " g (" + kcalC + " kaloria)"],
["Fat", r.fat + " g (" + kcalF + " kaloria)"],
["Yhteensä pyöristetyistä grammoista", total + " kaloria"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/maili"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Nopeus " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) " + fmtNum(r.distance, 2) + " km " + fmtNum(r.time, 2) + " minuuttia."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tahti per km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tahti per maili: " + fmtPace(r.perMile) + " min/maili";
ctx.bar.setAttribute("aria-label", "Palkki näyttää nopeuden " + fmtNum(kmh, 2) + " km/h 20 km/h:sta");
renderTable(ctx.breakBody, [
["Tahti kilometriä kohden", fmtPace(r.perKm) + " min/km"],
["Tahti mailia kohden", fmtPace(r.perMile) + " min/maili"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minuuttia"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Valitse kelvollinen päivämäärä viimeisten kuukautistesi ensimmäiselle päivälle." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Viimeiset kuukautiset eivät voi alkaa tulevaisuudessa." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Eräpäivän jälkeen" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Se on 40 viikkoa viimeisten kuukautistesi ensimmäisestä päivästä. Olet noin " + r.weeks + " raskausviikkoa tänään."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Raskausviikot: " + r.weeks;
ctx.legendB.textContent = "Koko raskaus: 40 viikkoa";
ctx.bar.setAttribute("aria-label", "Palkki näyttää " + r.weeks + " viikkoa 40:stä");
renderTable(ctx.breakBody, [
["Arvioitu eräpäivä (tuloksesi)", fmtDate(r.due)],
["Raskausviikko", r.weeks + " viikkoa"],
["Trimester", r.trimester],
["Viimeisten kuukautisten ensimmäinen päivä", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Lainan saldo" }, { id: "current_rate", label: "Nykyinen korko" }, { id: "new_rate", label: "Uusi korko" }, { id: "years", label: "Uusi lainakausi" }, { id: "costs", label: "Uudelleenrahoitusmaksut" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Uuden lainan kausi ei voi olla nolla vuotta." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Säästä " + money(r.saving) + " kuukaudessa";
if (r.saving < 0) return "Maksaa " + money(-r.saving) + " enemmän kuukaudessa";
return "Ei muutosta kuukausimaksussa";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Vanha maksu " + money(r.oldPayment) + ", uusi maksu " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " maksut maksavat itsensä takaisin " + r.breakEven + " kuukautta." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Maksut ovat samat.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Kuukausisäästö: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Vanha kuukausimaksu: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kuukausisäästön " + money(Math.max(0, r.saving)) + " verrattuna vanhaan maksuun " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Vanha kuukausimaksu", money(r.oldPayment)],
["Uusi kuukausimaksu", money(r.newPayment)],
["Kuukausisäästö (tuloksesi)", money(r.saving)],
["Uudelleenrahoitusmaksut", money(r.costs)],
["Kannattavuusrajan kuukausi", r.breakEven !== null ? r.breakEven + " kuukautta" : "Ei kannattavuusrajan kuukautta"],
["Säästö koko kauden aikana (maksujen jälkeen)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Kuukausivuokra" }, { id: "price", label: "Asunnon hinta" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Asuntolainakorko" }, { id: "years", label: "Verrattavat vuodet" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Vuosien määrän ei voi olla nolla." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Käsiraha ei voi olla suurempi kuin asunnon hinta." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Ostaminen on " + money(r.renting - r.buying) + " halvempaa";
if (r.renting < r.buying) return "Vuokraaminen on halvempaa " + money(r.buying - r.renting) + ":lla";
return "Molemmat maksavat saman";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Ostokustannukset " + money(r.buying) + " " + r.years + " vuotta; vuokraaminen maksaa " + money(r.renting) + ". " +
(r.breakEven !== null ? "Kaksi kokonaissummaa kohtaavat noin " + fmtNum(r.breakEven, 2) + " vuotta." : "Vuokra on alle kuukausittaisen asuntolainamaksun, joten kaksi kokonaissummaa eivät koskaan kohtaa.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Halvemman valinnan kokonaissumma: " + money(cheaper);
ctx.legendB.textContent = "Kalleimman valinnan kokonaissumma: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Palkki näyttää halvemman kokonaissumman " + money(cheaper) + " verrattuna kalleimpaan kokonaissummaan " + money(dearer));
renderTable(ctx.breakBody, [
["Kuukausittainen asuntolainamaksu (30 vuoden kausi)", money(r.payment)],
["Ostamisen kokonaiskustannus " + r.years + " vuotta", money(r.buying)],
["Vuokraamisen kokonaiskustannus " + r.years + " vuotta", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Kannattavuusrajan vuosi", r.breakEven !== null ? "Noin " + fmtNum(r.breakEven, 2) + " vuotta" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Alennusprosentti", max: 100 },
{ id: "tax", label: "Veroprosentti", max: 100 },
{ id: "tip", label: "Tipin prosentti", max: 100 }]);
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
sentenceText: "Jälkeen " + money(r.discountAmount) + " alennus, " + money(r.taxAmount) + " vero ja " + money(r.tipAmount) + " tippi, kokonaissumma on " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Lopullinen kokonaissumma: " + money(r.total);
ctx.legendB.textContent = "Hinta ennen alennusta: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Palkki näyttää lopullisen kokonaissumman " + money(r.total) + " verrattuna aloitushintaan " + money(r.price));
renderTable(ctx.breakBody, [
["Hinta ennen alennusta", money(r.price)],
["Alennus (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Hinta alennuksen jälkeen", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Lopullinen kokonaissumma (tuloksesi)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Valitse, mitä muunnat: pituus, paino, tilavuus, lämpötila, pinta-ala tai nopeus." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Valitse lämpötilayksikkö: Celsius, Fahrenheit tai Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Valitse lähtöyksikkö ja kohdeyksikkö " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " " + fmtNum(r.converted, 4) + " " + r.to + ". Käänteinen on 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Muunnettu: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Alkuperäinen: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Palkki näyttää muunnetun arvon " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Muunnettu arvo (tuloksesi)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Muunnoskerroin", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Käänteinen muunnos", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Pakkaus A hinta" }, { id: "size_a", label: "Pakkaus A koko" }, { id: "price_b", label: "Pakkaus B hinta" }, { id: "size_b", label: "Pakkaus B koko" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Pakkaus A on parempi arvo";
if (r.ub < r.ua) return "Pakkaus B on parempi arvo";
return "Molemmat pakkaukset maksavat saman";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Pakkaus A säästää $" + fmtNum(r.ub - r.ua, 4) + " yksikköä kohti." :
r.ub < r.ua ? "Pakkaus B säästää $" + fmtNum(r.ua - r.ub, 4) + " yksikköä kohti." : "Molemmat pakkaukset maksavat saman yksikköä kohti.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pakkaus A: $" + fmtNum(r.ua, 4) + " yksikköä kohti. Pakkaus B: $" + fmtNum(r.ub, 4) + " yksikköä kohti. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Halvempi pakkaus: $" + fmtNum(cheaper, 4) + " yksikköä kohti";
ctx.legendB.textContent = "Kallein pakkaus: $" + fmtNum(dearer, 4) + " yksikköä kohti";
ctx.bar.setAttribute("aria-label", "Palkki näyttää halvemman yksikköhinnan verrattuna kalleimpaan");
renderTable(ctx.breakBody, [
["Pakkaus A yksikköhinta", "$" + fmtNum(r.ua, 4) + " yksikköä kohti"],
["Pakkaus B yksikköhinta", "$" + fmtNum(r.ub, 4) + " yksikköä kohti"],
["Ero yksikköä kohti", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Parempi arvo (tuloksesi)", verdict]
]);
}
};
ENGINES["conception"] = {
      compute: function (inputs) {
        var method = String(inputs.method || "lmp");
        var raw = (inputs.date === null || inputs.date === undefined) ? "" : String(inputs.date).trim();
        if (raw === "") return { state: "empty", message: "Valitse valitsemasi menetelmän päivämäärä, ja hedelmöitysarvio näkyy tässä — painiketta ei tarvitse painaa." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Tuo päivämäärä ei ole oikea kalenteripäivä. Valitse päivämäärä kalenterivalitsimesta." };
        var conception, due, lmpImplied;
        if (method === "due") {
          due = date;
          conception = addDays(date, -266);
          lmpImplied = addDays(date, -280);
        } else if (method === "scan") {
          var w = numVal(inputs.scanweeks, { label: "Viikkoja raskaana ultraäänessä", min: 0, max: 45 });
          if (!w.ok) return w;
          var d = numVal(inputs.scandays, { label: "Ylimääräiset päivät ultraäänessä", min: 0, max: 6 });
          if (!d.ok) return d;
          var ga = w.value * 7 + d.value;
          conception = addDays(date, -ga + 14);
          due = addDays(conception, 266);
          lmpImplied = addDays(date, -ga);
        } else {
          var cyc = numVal(inputs.cycle, { label: "Kierron pituus", min: 20, max: 45 });
          if (!cyc.ok) return cyc;
          lmpImplied = date;
          conception = addDays(date, cyc.value - 14);
          due = addDays(date, 280 + (cyc.value - 28));
        }
        var now = new Date();
        var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        var gaDays = daysBetween(lmpImplied, today);
        return { state: "ok", method: method, conception: conception, due: due, lmpImplied: lmpImplied,
                 fertileStart: addDays(conception, -5), fertileEnd: addDays(conception, 1),
                 gaDays: gaDays, weeksToday: Math.floor(gaDays / 7), daysToday: gaDays % 7,
                 pregnantNow: gaDays >= 0 && gaDays <= 280, daysSinceConception: daysBetween(conception, today) };
      },
      format: function (r) { return fmtDate(r.conception); },
      render: function (ctx, r) {
        var sentence = "Hedelmöitys tapahtui todennäköisimmin " + fmtDate(r.conception) +
          ". Hedelmällisin ajanjakso oli " + fmtDate(r.fertileStart) + " – " + fmtDate(r.fertileEnd) +
          ", ja arvioitu laskettu aika on " + fmtDate(r.due) + ".";
        if (r.pregnantNow) {
          sentence += " Tänään olet siis noin " + r.weeksToday + " " + pluralWord(r.weeksToday, "viikko", "viikkoa") +
            " ja " + r.daysToday + " " + pluralWord(r.daysToday, "päivä", "päivää") + " raskaana.";
        }
        sentence += " Tämä on vain arvio, ei lääketieteellistä neuvontaa.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtDate(r.conception), sentenceText: sentence
        });
        renderBar(ctx.bar, r.gaDays > 280 ? 100 : Math.max(0, r.gaDays / 280 * 100));
        ctx.legendA.textContent = "Todennäköisin hedelmöityspäivä: " + fmtDate(r.conception);
        ctx.legendB.textContent = "Arvioitu laskettu aika: " + fmtDate(r.due);
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää raskauden etenemisen viimeisistä kuukautisista kohti laskettua aikaa");
        var rows = [
          ["Todennäköisin hedelmöityspäivä (tuloksesi)", fmtDate(r.conception)],
          ["Hedelmällisin ajanjakso", fmtDate(r.fertileStart) + " – " + fmtDate(r.fertileEnd)],
          ["Arvioitu laskettu aika", fmtDate(r.due)]
        ];
        if (r.pregnantNow) rows.push(["Raskausviikko tänään", r.weeksToday + " viikkoa, " + r.daysToday + " päivää"]);
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var methodEl = ctx.inputs.method;
        if (!methodEl) return;
        var groups = { lmp: ["cycle"], due: [], scan: ["scanweeks", "scandays"] };
        var all = ["cycle", "scanweeks", "scandays"];
        var sync = function () {
          var m = methodEl.value || "lmp";
          var show = groups[m] || [];
          all.forEach(function (id) {
            var el = ctx.inputs[id];
            if (!el) return;
            var wrap = el.closest ? el.closest(".field") : null;
            if (wrap) wrap.style.display = (show.indexOf(id) !== -1) ? "" : "none";
          });
          var dateLabel = document.querySelector("label[for='in-date']");
          if (dateLabel) {
            dateLabel.textContent = m === "due" ? "Laskettu aikasi" : m === "scan" ? "Ultraäänipäivä" : "Viimeisten kuukautisten ensimmäinen päivä";
          }
        };
        methodEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };
ENGINES["ovulation"] = {
      compute: function (inputs) {
        var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        if (raw === "") return { state: "empty", message: "Valitse viimeisten kuukautistesi ensimmäinen päivä ja syötä kierron pituutesi, ja ovulaatiopäiväsi näkyy tässä — painiketta ei tarvitse painaa." };
        var lmp = parseDate(raw);
        if (!lmp) return { state: "invalid", message: "Tuo päivämäärä ei ole oikea kalenteripäivä. Valitse päivämäärä kalenterivalitsimesta." };
        var cyc = numVal(inputs.cycle, { label: "Kierron pituus", min: 20, max: 45 });
        if (!cyc.ok) return cyc;
        var cycle = cyc.value;
        var ovulation = addDays(lmp, cycle - 14);
        return { state: "ok", lmp: lmp, cycle: cycle, ovulation: ovulation,
                 fertileStart: addDays(ovulation, -5), fertileEnd: addDays(ovulation, 1),
                 nextPeriod: addDays(lmp, cycle), cycleDay: cycle - 14 };
      },
      format: function (r) { return fmtDate(r.ovulation); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtDate(r.ovulation),
          sentenceText: "Kun kierto on " + r.cycle + " päivää ja alkoi " + fmtDate(r.lmp) + ", ovulaatio on todennäköisimmin " +
            fmtDate(r.ovulation) + " (kierron päivä " + r.cycleDay + "). Hedelmällisin ajanjakso on " +
            fmtDate(r.fertileStart) + " – " + fmtDate(r.fertileEnd) + ", ja seuraavien kuukautisten arvioidaan alkavan " +
            fmtDate(r.nextPeriod) + ". Tämä on vain arvio, ei lääketieteellistä neuvontaa."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.cycleDay / r.cycle * 100)));
        ctx.legendA.textContent = "Ovulaatiopäivä: " + fmtDate(r.ovulation);
        ctx.legendB.textContent = "Seuraavat kuukautiset: " + fmtDate(r.nextPeriod);
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää ovulaation päivänä " + r.cycleDay + " kierrossa, jonka pituus on " + r.cycle + " päivää");
        renderTable(ctx.breakBody, [
          ["Ovulaatiopäivä (tuloksesi)", fmtDate(r.ovulation)],
          ["Hedelmällisin ajanjakso", fmtDate(r.fertileStart) + " – " + fmtDate(r.fertileEnd)],
          ["Seuraavat kuukautiset arvioitu", fmtDate(r.nextPeriod)],
          ["Viimeisten kuukautisten ensimmäinen päivä", fmtDate(r.lmp)],
          ["Kierron pituus", r.cycle + " päivää"]
        ]);
      }
    };
ENGINES["pregnancy-week"] = {
      compute: function (inputs) {
        var lmpRaw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        var asofRaw = (inputs.asof === null || inputs.asof === undefined) ? "" : String(inputs.asof).trim();
        if (lmpRaw === "" || asofRaw === "") {
          return { state: "empty", message: "Valitse viimeisten kuukautistesi ensimmäinen päivä ja päivämäärä, johon haluat mitata, ja raskausviikko näkyy tässä — painiketta ei tarvitse painaa." };
        }
        var lmp = parseDate(lmpRaw), asof = parseDate(asofRaw);
        if (!lmp || !asof) return { state: "invalid", message: "Jompikumpi päivämääristä ei ole oikea kalenteripäivä. Valitse molemmat päivämäärät kalenterivalitsimista." };
        if (asof.getTime() < lmp.getTime()) return { state: "invalid", message: "Mittauspäivä on ennen viimeisten kuukautisten ensimmäistä päivää. Valitse mittauspäivä tuona päivänä tai sen jälkeen." };
        var diff = daysBetween(lmp, asof);
        var weeks = Math.floor(diff / 7), days = diff % 7;
        var trimester = diff <= 97 ? "Ensimmäinen kolmannes (viikot 1–13)" : diff <= 195 ? "Toinen kolmannes (viikot 14–27)" : "Kolmas kolmannes (viikot 28–40)";
        return { state: "ok", lmp: lmp, asof: asof, diff: diff, weeks: weeks, days: days,
                 trimester: trimester, due: addDays(lmp, 280), daysToDue: 280 - diff };
      },
      format: function (r) {
        return r.weeks + " " + pluralWord(r.weeks, "viikko", "viikkoa") + ", " + r.days + " " + pluralWord(r.days, "päivä", "päivää");
      },
      render: function (ctx, r) {
        var text = this.format(r);
        var dueText = r.daysToDue > 0 ? " Arvioitu laskettu aika on " + fmtDate(r.due) + ", " + r.daysToDue + " " + pluralWord(r.daysToDue, "päivä", "päivää") + " päässä."
          : r.daysToDue === 0 ? " Mittauspäivä on itse arvioitu laskettu aika."
          : " Arvioitu laskettu aika oli " + fmtDate(r.due) + ", " + (-r.daysToDue) + " " + pluralWord(-r.daysToDue, "päivä", "päivää") + " ennen mittauspäivää.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: text,
          sentenceText: "" + fmtDate(r.asof) + " olet " + r.weeks + " " + pluralWord(r.weeks, "viikko", "viikkoa") +
            " ja " + r.days + " " + pluralWord(r.days, "päivä", "päivää") + " raskaana — " +
            (r.trimester.indexOf("Ensimmäisellä") === 0 ? "ensimmäisellä" : r.trimester.indexOf("Toisella") === 0 ? "toisella" : "kolmannella") +
            " kolmanneksella." + dueText + " Tämä on vain arvio, ei lääketieteellistä neuvontaa."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.diff / 280 * 100)));
        ctx.legendA.textContent = "Raskausviikko: " + text;
        ctx.legendB.textContent = "Täysi raskaus: 40 viikkoa";
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää " + text + " 40 viikosta");
        renderTable(ctx.breakBody, [
          ["Raskausviikko (tuloksesi)", text],
          ["Kolmannes", r.trimester],
          ["Päiviä raskaana yhteensä", fmtNum(r.diff, 0)],
          ["Arvioitu laskettu aika", fmtDate(r.due)],
          ["Päiviä laskettuun aikaan", r.daysToDue >= 0 ? fmtNum(r.daysToDue, 0) : "Edennyt " + fmtNum(-r.daysToDue, 0)]
        ]);
      }
    };
    /* CDC BMI-for-age LMS parameters (2000 CDC Growth Charts, public data file bmiagerev.csv).
   One row per month of age: ages 24, 24.5, 25.5 ... 239.5, 240, 240.5 months.
   Each row is [L, M, S]. Row index for a child of N completed months is found
   through CDC_BMI_AGES (the row for N + 0.5 months, the CDC mid-month convention). */
var CDC_BMI_BOYS = [
[-2.01118,16.57503,0.080592],[-1.98237,16.54777,0.080127],[-1.92410,16.49443,0.079234],[-1.86550,16.44260,0.078389],
[-1.80726,16.39224,0.077594],[-1.75012,16.34334,0.076846],[-1.69482,16.29584,0.076148],[-1.64211,16.24972,0.075499],
[-1.59274,16.20495,0.074899],[-1.54744,16.16150,0.074348],[-1.50690,16.11933,0.073846],[-1.47177,16.07843,0.073393],
[-1.44263,16.03876,0.072990],[-1.41999,16.00030,0.072634],[-1.40428,15.96304,0.072328],[-1.39586,15.92695,0.072069],
[-1.39494,15.89203,0.071857],[-1.40167,15.85824,0.071691],[-1.41610,15.82559,0.071571],[-1.43816,15.79406,0.071495],
[-1.46767,15.76364,0.071462],[-1.50438,15.73434,0.071471],[-1.54794,15.70614,0.071519],[-1.59790,15.67904,0.071606],
[-1.65373,15.65305,0.071730],[-1.71487,15.62817,0.071889],[-1.78067,15.60441,0.072082],[-1.85047,15.58176,0.072306],
[-1.92355,15.56025,0.072561],[-1.99922,15.53987,0.072844],[-2.07671,15.52065,0.073154],[-2.15535,15.50258,0.073491],
[-2.23444,15.48569,0.073852],[-2.31332,15.46998,0.074236],[-2.39138,15.45546,0.074643],[-2.46803,15.44214,0.075072],
[-2.54278,15.43003,0.075522],[-2.61517,15.41914,0.075992],[-2.68479,15.40947,0.076482],[-2.75132,15.40103,0.076991],
[-2.81446,15.39382,0.077519],[-2.87402,15.38783,0.078065],[-2.92984,15.38307,0.078630],[-2.98180,15.37953,0.079211],
[-3.02983,15.37721,0.079810],[-3.07392,15.37609,0.080426],[-3.11409,15.37618,0.081058],[-3.15039,15.37745,0.081706],
[-3.18289,15.37991,0.082370],[-3.21171,15.38353,0.083048],[-3.23695,15.38831,0.083741],[-3.25876,15.39423,0.084448],
[-3.27728,15.40127,0.085168],[-3.29268,15.40943,0.085900],[-3.30512,15.41869,0.086645],[-3.31477,15.42902,0.087400],
[-3.32179,15.44042,0.088167],[-3.32635,15.45288,0.088943],[-3.32860,15.46636,0.089728],[-3.32873,15.48087,0.090522],
[-3.32687,15.49637,0.091323],[-3.32319,15.51287,0.092131],[-3.31783,15.53034,0.092946],[-3.31092,15.54876,0.093765],
[-3.30261,15.56812,0.094589],[-3.29302,15.58841,0.095417],[-3.28226,15.60961,0.096248],[-3.27045,15.63171,0.097082],
[-3.25770,15.65469,0.097917],[-3.24411,15.67853,0.098753],[-3.22976,15.70323,0.099589],[-3.21475,15.72877,0.100424],
[-3.19916,15.75513,0.101259],[-3.18306,15.78231,0.102091],[-3.16652,15.81029,0.102921],[-3.14961,15.83905,0.103748],
[-3.13239,15.86858,0.104571],[-3.11491,15.89888,0.105390],[-3.09723,15.92992,0.106204],[-3.07938,15.96169,0.107013],
[-3.06142,15.99419,0.107815],[-3.04339,16.02741,0.108611],[-3.02531,16.06132,0.109400],[-3.00723,16.09591,0.110182],
[-2.98916,16.13119,0.110955],[-2.97115,16.16712,0.111721],[-2.95321,16.20371,0.112477],[-2.93536,16.24094,0.113224],
[-2.91764,16.27880,0.113962],[-2.90004,16.31728,0.114689],[-2.88259,16.35637,0.115407],[-2.86531,16.39606,0.116113],
[-2.84820,16.43633,0.116809],[-2.83129,16.47718,0.117493],[-2.81456,16.51860,0.118166],[-2.79804,16.56057,0.118827],
[-2.78174,16.60309,0.119476],[-2.76565,16.64614,0.120112],[-2.74978,16.68972,0.120737],[-2.73414,16.73381,0.121348],
[-2.71873,16.77840,0.121947],[-2.70356,16.82350,0.122533],[-2.68861,16.86907,0.123105],[-2.67390,16.91512,0.123664],
[-2.65943,16.96164,0.124210],[-2.64519,17.00862,0.124742],[-2.63119,17.05604,0.125261],[-2.61741,17.10390,0.125766],
[-2.60387,17.15218,0.126257],[-2.59056,17.20089,0.126735],[-2.57747,17.25000,0.127198],[-2.56461,17.29951,0.127648],
[-2.55197,17.34942,0.128084],[-2.53954,17.39970,0.128506],[-2.52733,17.45036,0.128914],[-2.51532,17.50138,0.129309],
[-2.50352,17.55276,0.129690],[-2.49192,17.60448,0.130057],[-2.48051,17.65653,0.130410],[-2.46930,17.70892,0.130750],
[-2.45827,17.76162,0.131076],[-2.44743,17.81463,0.131389],[-2.43676,17.86795,0.131689],[-2.42626,17.92155,0.131975],
[-2.41592,17.97544,0.132248],[-2.40575,18.02961,0.132508],[-2.39573,18.08404,0.132756],[-2.38586,18.13873,0.132991],
[-2.37613,18.19367,0.133213],[-2.36654,18.24884,0.133423],[-2.35709,18.30426,0.133620],[-2.34776,18.35989,0.133806],
[-2.33855,18.41574,0.133979],[-2.32946,18.47180,0.134141],[-2.32047,18.52805,0.134292],[-2.31160,18.58450,0.134431],
[-2.30282,18.64113,0.134559],[-2.29413,18.69793,0.134677],[-2.28553,18.75489,0.134783],[-2.27702,18.81202,0.134880],
[-2.26858,18.86929,0.134966],[-2.26021,18.92670,0.135042],[-2.25191,18.98424,0.135108],[-2.24367,19.04191,0.135165],
[-2.23549,19.09970,0.135212],[-2.22736,19.15759,0.135251],[-2.21928,19.21558,0.135281],[-2.21124,19.27366,0.135302],
[-2.20324,19.33182,0.135316],[-2.19527,19.39006,0.135321],[-2.18734,19.44837,0.135318],[-2.17943,19.50673,0.135309],
[-2.17154,19.56514,0.135292],[-2.16367,19.62360,0.135268],[-2.15582,19.68208,0.135238],[-2.14799,19.74060,0.135201],
[-2.14016,19.79912,0.135158],[-2.13234,19.85766,0.135110],[-2.12454,19.91620,0.135057],[-2.11674,19.97473,0.134998],
[-2.10894,20.03324,0.134934],[-2.10115,20.09172,0.134866],[-2.09336,20.15017,0.134794],[-2.08557,20.20858,0.134718],
[-2.07779,20.26694,0.134638],[-2.07002,20.32524,0.134556],[-2.06225,20.38346,0.134470],[-2.05450,20.44162,0.134382],
[-2.04675,20.49968,0.134291],[-2.03902,20.55765,0.134198],[-2.03130,20.61551,0.134104],[-2.02361,20.67326,0.134009],
[-2.01594,20.73089,0.133912],[-2.00831,20.78839,0.133815],[-2.00071,20.84574,0.133718],[-1.99315,20.90294,0.133620],
[-1.98564,20.95999,0.133523],[-1.97819,21.01686,0.133427],[-1.97081,21.07356,0.133332],[-1.96350,21.13007,0.133238],
[-1.95627,21.18638,0.133146],[-1.94913,21.24248,0.133057],[-1.94210,21.29836,0.132970],[-1.93518,21.35402,0.132885],
[-1.92838,21.40944,0.132804],[-1.92171,21.46461,0.132727],[-1.91519,21.51952,0.132654],[-1.90883,21.57417,0.132585],
[-1.90264,21.62854,0.132521],[-1.89663,21.68262,0.132462],[-1.89082,21.73640,0.132409],[-1.88521,21.78988,0.132361],
[-1.87982,21.84304,0.132320],[-1.87467,21.89587,0.132286],[-1.86976,21.94836,0.132260],[-1.86511,22.00051,0.132240],
[-1.86073,22.05229,0.132229],[-1.85663,22.10371,0.132227],[-1.85283,22.15476,0.132233],[-1.84932,22.20541,0.132249],
[-1.84613,22.25567,0.132275],[-1.84326,22.30553,0.132311],[-1.84072,22.35497,0.132357],[-1.83852,22.40399,0.132415],
[-1.83666,22.45257,0.132485],[-1.83514,22.50072,0.132566],[-1.83397,22.54841,0.132661],[-1.83316,22.59565,0.132768],
[-1.83270,22.64243,0.132889],[-1.83258,22.68873,0.133024],[-1.83282,22.73456,0.133174],[-1.83340,22.77990,0.133339],
[-1.83432,22.82474,0.133519],[-1.83556,22.86909,0.133716],[-1.83712,22.91293,0.133930],[-1.83899,22.95626,0.134160],
[-1.84115,22.99908,0.134408],[-1.84233,23.02029,0.134539],[-1.84358,23.04138,0.134675],
];
var CDC_BMI_GIRLS = [
[-0.98661,16.42340,0.085452],[-1.02450,16.38804,0.085026],[-1.10270,16.31897,0.084214],[-1.18397,16.25208,0.083455],
[-1.26807,16.18735,0.082748],[-1.35475,16.12475,0.082093],[-1.44369,16.06429,0.081488],[-1.53454,16.00593,0.080932],
[-1.62693,15.94967,0.080426],[-1.72043,15.89548,0.079968],[-1.81464,15.84336,0.079558],[-1.90908,15.79329,0.079194],
[-2.00330,15.74526,0.078877],[-2.09683,15.69924,0.078605],[-2.18921,15.65523,0.078379],[-2.27999,15.61321,0.078197],
[-2.36873,15.57317,0.078059],[-2.45502,15.53508,0.077964],[-2.53847,15.49893,0.077913],[-2.61873,15.46470,0.077904],
[-2.69549,15.43238,0.077937],[-2.76846,15.40193,0.078011],[-2.83743,15.37335,0.078127],[-2.90218,15.34661,0.078283],
[-2.96258,15.32168,0.078478],[-3.01852,15.29855,0.078713],[-3.06994,15.27719,0.078987],[-3.11680,15.25757,0.079298],
[-3.15911,15.23967,0.079646],[-3.19691,15.22347,0.080030],[-3.23028,15.20894,0.080450],[-3.25930,15.19606,0.080904],
[-3.28410,15.18480,0.081392],[-3.30481,15.17513,0.081913],[-3.32160,15.16703,0.082465],[-3.33462,15.16047,0.083047],
[-3.34405,15.15543,0.083659],[-3.35008,15.15188,0.084300],[-3.35289,15.14980,0.084968],[-3.35269,15.14917,0.085663],
[-3.34966,15.14995,0.086382],[-3.34400,15.15213,0.087126],[-3.33589,15.15567,0.087892],[-3.32552,15.16056,0.088680],
[-3.31308,15.16678,0.089489],[-3.29873,15.17429,0.090317],[-3.28265,15.18309,0.091164],[-3.26500,15.19313,0.092028],
[-3.24594,15.20441,0.092908],[-3.22561,15.21690,0.093803],[-3.20415,15.23058,0.094712],[-3.18169,15.24543,0.095634],
[-3.15836,15.26142,0.096567],[-3.13428,15.27854,0.097511],[-3.10956,15.29676,0.098465],[-3.08429,15.31607,0.099427],
[-3.05858,15.33644,0.100397],[-3.03251,15.35785,0.101373],[-3.00616,15.38029,0.102355],[-2.97961,15.40374,0.103342],
[-2.95293,15.42817,0.104332],[-2.92619,15.45357,0.105325],[-2.89944,15.47991,0.106320],[-2.87273,15.50718,0.107316],
[-2.84612,15.53537,0.108313],[-2.81966,15.56444,0.109308],[-2.79337,15.59439,0.110303],[-2.76731,15.62520,0.111295],
[-2.74150,15.65684,0.112284],[-2.71597,15.68930,0.113269],[-2.69075,15.72257,0.114250],[-2.66587,15.75662,0.115225],
[-2.64134,15.79143,0.116195],[-2.61719,15.82700,0.117159],[-2.59343,15.86329,0.118115],[-2.57008,15.90030,0.119064],
[-2.54714,15.93802,0.120004],[-2.52464,15.97641,0.120936],[-2.50257,16.01546,0.121858],[-2.48095,16.05517,0.122771],
[-2.45979,16.09551,0.123673],[-2.43908,16.13646,0.124564],[-2.41884,16.17801,0.125445],[-2.39906,16.22014,0.126313],
[-2.37976,16.26284,0.127170],[-2.36092,16.30609,0.128014],[-2.34256,16.34988,0.128845],[-2.32466,16.39418,0.129663],
[-2.30724,16.43899,0.130467],[-2.29029,16.48428,0.131258],[-2.27380,16.53005,0.132034],[-2.25778,16.57627,0.132797],
[-2.24223,16.62293,0.133545],[-2.22713,16.67002,0.134277],[-2.21250,16.71751,0.134995],[-2.19831,16.76540,0.135698],
[-2.18458,16.81368,0.136385],[-2.17130,16.86231,0.137057],[-2.15845,16.91130,0.137713],[-2.14605,16.96062,0.138353],
[-2.13408,17.01026,0.138978],[-2.12255,17.06021,0.139586],[-2.11144,17.11045,0.140178],[-2.10075,17.16097,0.140754],
[-2.09048,17.21174,0.141314],[-2.08062,17.26277,0.141857],[-2.07117,17.31403,0.142384],[-2.06213,17.36551,0.142895],
[-2.05348,17.41719,0.143390],[-2.04524,17.46907,0.143868],[-2.03738,17.52112,0.144330],[-2.02991,17.57333,0.144776],
[-2.02282,17.62570,0.145206],[-2.01611,17.67820,0.145620],[-2.00977,17.73082,0.146017],[-2.00380,17.78356,0.146399],
[-1.99820,17.83638,0.146765],[-1.99296,17.88929,0.147115],[-1.98807,17.94227,0.147450],[-1.98354,17.99531,0.147769],
[-1.97936,18.04838,0.148073],[-1.97552,18.10149,0.148361],[-1.97202,18.15461,0.148635],[-1.96886,18.20774,0.148894],
[-1.96604,18.26085,0.149138],[-1.96354,18.31395,0.149367],[-1.96137,18.36701,0.149582],[-1.95952,18.42002,0.149783],
[-1.95799,18.47298,0.149971],[-1.95677,18.52586,0.150144],[-1.95587,18.57866,0.150304],[-1.95527,18.63136,0.150451],
[-1.95497,18.68396,0.150584],[-1.95498,18.73643,0.150705],[-1.95528,18.78878,0.150813],[-1.95587,18.84098,0.150910],
[-1.95676,18.89302,0.150994],[-1.95792,18.94490,0.151066],[-1.95937,18.99660,0.151127],[-1.96110,19.04811,0.151176],
[-1.96310,19.09942,0.151215],[-1.96537,19.15052,0.151243],[-1.96791,19.20139,0.151261],[-1.97071,19.25204,0.151269],
[-1.97376,19.30243,0.151267],[-1.97707,19.35257,0.151256],[-1.98063,19.40245,0.151235],[-1.98444,19.45204,0.151206],
[-1.98848,19.50136,0.151169],[-1.99276,19.55037,0.151123],[-1.99728,19.59907,0.151070],[-2.00201,19.64746,0.151010],
[-2.00697,19.69552,0.150942],[-2.01215,19.74325,0.150868],[-2.01753,19.79062,0.150787],[-2.02312,19.83764,0.150701],
[-2.02891,19.88429,0.150609],[-2.03489,19.93057,0.150512],[-2.04106,19.97646,0.150410],[-2.04741,20.02195,0.150303],
[-2.05393,20.06704,0.150193],[-2.06062,20.11172,0.150079],[-2.06746,20.15598,0.149962],[-2.07446,20.19981,0.149843],
[-2.08160,20.24320,0.149720],[-2.08888,20.28614,0.149596],[-2.09628,20.32862,0.149471],[-2.10380,20.37064,0.149344],
[-2.11143,20.41219,0.149217],[-2.11916,20.45326,0.149090],[-2.12698,20.49383,0.148963],[-2.13487,20.53392,0.148837],
[-2.14284,20.57349,0.148712],[-2.15087,20.61256,0.148589],[-2.15894,20.65111,0.148468],[-2.16704,20.68912,0.148349],
[-2.17518,20.72661,0.148234],[-2.18332,20.76355,0.148123],[-2.19146,20.79994,0.148015],[-2.19958,20.83578,0.147913],
[-2.20768,20.87105,0.147815],[-2.21574,20.90576,0.147723],[-2.22374,20.93988,0.147638],[-2.23167,20.97343,0.147559],
[-2.23951,21.00638,0.147488],[-2.24726,21.03874,0.147424],[-2.25489,21.07049,0.147369],[-2.26238,21.10163,0.147323],
[-2.26973,21.13216,0.147287],[-2.27692,21.16206,0.147260],[-2.28393,21.19134,0.147245],[-2.29073,21.21997,0.147241],
[-2.29732,21.24797,0.147248],[-2.30369,21.27532,0.147269],[-2.30980,21.30202,0.147302],[-2.31565,21.32805,0.147350],
[-2.32122,21.35343,0.147411],[-2.32648,21.37812,0.147488],[-2.33143,21.40215,0.147580],[-2.33604,21.42548,0.147689],
[-2.34030,21.44813,0.147815],[-2.34418,21.47008,0.147959],[-2.34768,21.49134,0.148121],[-2.35077,21.51188,0.148302],
[-2.35344,21.53171,0.148502],[-2.35568,21.55082,0.148724],[-2.35746,21.56921,0.148966],[-2.35876,21.58686,0.149230],
[-2.35959,21.60378,0.149517],[-2.35991,21.61996,0.149827],[-2.35971,21.63539,0.150161],[-2.35898,21.65006,0.150521],
[-2.35771,21.66397,0.150905],[-2.35589,21.67712,0.151317],[-2.35350,21.68949,0.151755],[-2.35053,21.70108,0.152221],
[-2.34696,21.71189,0.152716],[-2.34496,21.71700,0.152975],[-2.34280,21.72191,0.153241],
];
var CDC_BMI_AGES = [24, 24.5];
for (var _ci = 25; _ci <= 239; _ci++) CDC_BMI_AGES.push(_ci + 0.5);
CDC_BMI_AGES.push(240, 240.5);
ENGINES["baby-age"] = {
      compute: function (v) {
        var dobRaw = v.dob == null ? "" : String(v.dob).trim();
        var asofRaw = v.asof == null ? "" : String(v.asof).trim();
        if (dobRaw === "" || asofRaw === "") {
          var missing = [];
          if (dobRaw === "") missing.push("syntym\u00e4p\u00e4iv\u00e4");
          if (asofRaw === "") missing.push("\u201dik\u00e4 t\u00e4ll\u00e4 p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4ll\u00e4\u201d -p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4");
          return { state: "empty", message: "Kirjoita " + missing.join(" ja ") + " yll\u00e4, niin vauvasi t\u00e4sm\u00e4llinen ik\u00e4 ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta." };
        }
        var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
        if (!dob || !asof) return { state: "invalid", message: "Yht\u00e4 noista p\u00e4iv\u00e4m\u00e4\u00e4rist\u00e4 ei voitu lukea. Valitse molemmat p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4t uudelleen." };
        if (dob.getFullYear() < 1900) return { state: "invalid", message: "Syntym\u00e4p\u00e4iv\u00e4 ennen vuotta 1900 ei voi olla oikea vauvalle. Tarkista vuosi." };
        if (asof < dob) return { state: "invalid", message: "\u201dIk\u00e4 t\u00e4ll\u00e4 p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4ll\u00e4\u201d -p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4 on ennen syntym\u00e4p\u00e4iv\u00e4\u00e4. Valitse p\u00e4iv\u00e4m\u00e4\u00e4r\u00e4 syntym\u00e4p\u00e4iv\u00e4n\u00e4 tai sen j\u00e4lkeen." };
        var y = asof.getFullYear() - dob.getFullYear();
        var mo = asof.getMonth() - dob.getMonth();
        var d = asof.getDate() - dob.getDate();
        if (d < 0) { mo -= 1; var pm = new Date(asof.getFullYear(), asof.getMonth(), 0); d += pm.getDate(); }
        if (mo < 0) { y -= 1; mo += 12; }
        var totalDays = daysBetween(dob, asof);
        var totalMonths = y * 12 + mo;
        var weeks = Math.floor(totalDays / 7), wdays = totalDays % 7;
        function addMonths(dt, n) {
          var t = new Date(dt.getFullYear(), dt.getMonth() + n, 1);
          var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
          t.setDate(Math.min(dt.getDate(), last));
          return t;
        }
        function msLabel(n) {
          if (n % 12 === 0) return (n / 12) + pluralWord(n / 12, " vuosi", " vuotta");
          if (n > 12) return Math.floor(n / 12) + pluralWord(Math.floor(n / 12), " vuosi", " vuotta") + " " + (n % 12) + pluralWord(n % 12, " kuukausi", " kuukautta");
          return n + pluralWord(n, " kuukausi", " kuukautta");
        }
        var msList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 21, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204, 216, 228, 240];
        function fmtParts(yy, mm, dd) {
          var parts = [];
          if (yy) parts.push(yy + pluralWord(yy, " vuosi", " vuotta"));
          if (mm) parts.push(mm + pluralWord(mm, " kuukausi", " kuukautta"));
          if (dd || !parts.length) parts.push(dd + pluralWord(dd, " p\u00e4iv\u00e4", " p\u00e4iv\u00e4\u00e4"));
          return parts.join(", ");
        }
        var nextMs = null, prevDate = dob;
        for (var i = 0; i < msList.length; i++) {
          var md = addMonths(dob, msList[i]);
          if (md > asof) { nextMs = { n: msList[i], date: md, label: msLabel(msList[i]) }; break; }
          if (md.getTime() === asof.getTime()) { nextMs = { n: msList[i], date: md, label: msLabel(msList[i]), today: true }; break; }
          prevDate = md;
        }
        var pct = 100;
        if (nextMs && !nextMs.today) {
          var span = daysBetween(prevDate, nextMs.date);
          pct = span > 0 ? daysBetween(prevDate, asof) / span * 100 : 100;
        }
        return { state: "ok", value: fmtParts(y, mo, d), years: y, months: mo, days: d, totalDays: totalDays,
                 totalMonths: totalMonths, weeks: weeks, wdays: wdays, dob: dob, asof: asof, nextMs: nextMs, pct: pct };
      },
      format: function (r) { return r.value; },
      render: function (ctx, r) {
        var msText = r.nextMs
          ? (r.nextMs.today
              ? " T\u00e4n\u00e4\u00e4n on t\u00e4sm\u00e4lleen " + r.nextMs.label + " virstanpylv\u00e4s."
              : " Seuraava virstanpylv\u00e4s on " + r.nextMs.label + ", p\u00e4iv\u00e4n\u00e4 " + fmtDateLong(r.nextMs.date) + ".")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.value,
          sentenceText: "Vauvasi on " + r.value + " vanha \u2014 " + fmtNum(r.totalDays, 0) + " p\u00e4iv\u00e4\u00e4 yhteens\u00e4." + msText
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "Ik\u00e4: " + r.value;
        ctx.legendB.textContent = r.nextMs ? "Seuraava virstanpylv\u00e4s: " + r.nextMs.label + " (" + fmtDate(r.nextMs.date) + ")" : "Seuraava virstanpylv\u00e4s: \u2014";
        ctx.bar.setAttribute("aria-label", "Pylv\u00e4s, joka n\u00e4ytt\u00e4\u00e4 edistymisen viimeisest\u00e4 virstanpylv\u00e4\u00e4st\u00e4 seuraavaan");
        renderTable(ctx.breakBody, [
          ["Ik\u00e4 (tuloksesi)", r.value],
          ["Kokonaisp\u00e4iv\u00e4t vanha", fmtNum(r.totalDays, 0)],
          ["Ik\u00e4 viikkoina", fmtNum(r.weeks, 0) + pluralWord(r.weeks, " week", " viikkoa") + (r.wdays ? " ja " + r.wdays + pluralWord(r.wdays, " p\u00e4iv\u00e4", " p\u00e4iv\u00e4\u00e4") : "")],
          ["T\u00e4ydet kuukaudet", fmtNum(r.totalMonths, 0) + (r.days ? " ja " + r.days + pluralWord(r.days, " ylim\u00e4\u00e4r\u00e4inen p\u00e4iv\u00e4", " ylim\u00e4\u00e4r\u00e4ist\u00e4 p\u00e4iv\u00e4\u00e4") : "")],
          ["Syntym\u00e4p\u00e4iv\u00e4", fmtDateLong(r.dob)],
          ["Ik\u00e4 mitattuna", fmtDateLong(r.asof)],
          ["Seuraava virstanpylv\u00e4s", r.nextMs ? r.nextMs.label + " \u2014 " + fmtDateLong(r.nextMs.date) + (r.nextMs.today ? " (t\u00e4n\u00e4\u00e4n)" : "") : "\u2014"]
        ]);
      }
    };

    ENGINES["child-bmi"] = {
      compute: function (v) {
        var sex = (v.sex || "boy") === "girl" ? "girl" : "boy";
        var units = v.units || "metric";
        var g = readNums(v, [
          { id: "ageyears", label: "Ik\u00e4 (vuotta)", min: 0, max: 20 },
          { id: "agemonths", label: "Ik\u00e4 (lis\u00e4kuukaudet)", min: 0, max: 11 },
          { id: "height", label: "Pituus", min: 0, allowZero: false },
          { id: "weight", label: "Paino", min: 0, allowZero: false }
        ], "Kirjoita lapsen ik\u00e4, pituus ja paino, niin BMI-persentiili ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var ay = g.values.ageyears, am = g.values.agemonths, h = g.values.height, w = g.values.weight;
        if (ay !== Math.floor(ay) || am !== Math.floor(am)) return { state: "invalid", message: "I\u00e4n on oltava kokonaisia vuosia plus kokonaisia ylim\u00e4\u00e4r\u00e4isi\u00e4 kuukausia, kuten 10 vuotta ja 6 kuukautta. S\u00e4\u00e4d\u00e4 ik\u00e4\u00e4." };
        var totalMonths = ay * 12 + am;
        if (totalMonths < 24 || totalMonths > 240) return { state: "invalid", message: "CDC:n BMI-i\u00e4nmukaiset k\u00e4yr\u00e4t kattavat 2\u201320 vuoden i\u00e4t. Sen alueen ulkopuoliselle lapselle k\u00e4yt\u00e4 aikuisten BMI-laskuria tai kliinikon k\u00e4yr\u00e4\u00e4." };
        if (units === "metric") {
          if (h < 50 || h > 250) return { state: "invalid", message: "Pituuden senttimetrein\u00e4 on oltava 50\u2013250 v\u00e4lill\u00e4. Sy\u00f6t\u00e4 pituus sill\u00e4 alueella." };
          if (w < 5 || w > 400) return { state: "invalid", message: "Painon kilogrammoina on oltava 5\u2013400 v\u00e4lill\u00e4. Sy\u00f6t\u00e4 paino sill\u00e4 alueella." };
        } else {
          if (h < 20 || h > 100) return { state: "invalid", message: "Pituuden tuumina on oltava 20\u2013100 v\u00e4lill\u00e4. Sy\u00f6t\u00e4 pituus sill\u00e4 alueella." };
          if (w < 11 || w > 880) return { state: "invalid", message: "Painon paunoina on oltava 11\u2013880 v\u00e4lill\u00e4. Sy\u00f6t\u00e4 paino sill\u00e4 alueella." };
        }
        var bmi = units === "metric" ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
        var idx = CDC_BMI_AGES.indexOf(totalMonths + 0.5);
        if (idx < 0) return { state: "invalid", message: "Se ik\u00e4 on CDC-taulukon ulkopuolella. Tarkista ik\u00e4." };
        var row = (sex === "boy" ? CDC_BMI_BOYS : CDC_BMI_GIRLS)[idx];
        var L = row[0], M = row[1], S = row[2];
        var z = (Math.pow(bmi / M, L) - 1) / (L * S);
        function normCdf(x) {
          var t = 1 / (1 + 0.2316419 * Math.abs(x));
          var d = 0.3989422804014327 * Math.exp(-x * x / 2);
          var p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
          return x > 0 ? 1 - p : p;
        }
        var pct = normCdf(z) * 100;
        var cat = pct < 5 ? "Alipaino" : pct < 85 ? "Terveellinen paino" : pct < 95 ? "Ylipaino" : "Lihavuus";
        function bmiAt(zz) { return M * Math.pow(1 + L * S * zz, 1 / L); }
        return { state: "ok", value: pct, bmi: bmi, z: z, pct: pct, cat: cat, sex: sex, units: units,
                 ageyears: ay, agemonths: am, totalMonths: totalMonths, height: h, weight: w,
                 lowBmi: bmiAt(-1.644854), highBmi: bmiAt(1.036433) };
      },
      format: function (r) {
        var whole = Math.max(1, Math.min(99, roundHalfUp(r.pct, 0)));
        var sfx = ".";
        var mod10 = whole % 10, mod100 = whole % 100;
        if (mod10 === 1 && mod100 !== 11) sfx = ".";
        else if (mod10 === 2 && mod100 !== 12) sfx = ".";
        else if (mod10 === 3 && mod100 !== 13) sfx = ".";
        return whole + sfx + " persentiili (" + r.cat + ")";
      },
      render: function (ctx, r) {
        var ageText = r.ageyears + pluralWord(r.ageyears, " vuosi", " vuotta") + (r.agemonths ? " " + r.agemonths + pluralWord(r.agemonths, " kuukausi", " kuukautta") : "");
        var rangeText = r.cat === "Terveellinen paino" ? "terveellinen painoalue (5.:st\u00e4 alle 85. persentiilin)"
          : r.cat === "Alipaino" ? "alipainoalue (alle 5. persentiilin)"
          : r.cat === "Ylipaino" ? "ylipainoalue (85.:st\u00e4 alle 95. persentiilin)"
          : "lihavuusalue (95. persentiili ja sen yl\u00e4puolella)";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: this.format(r),
          sentenceText: "BMI " + fmtNum(r.bmi, 2) + " asettaa t\u00e4m\u00e4n " + (r.sex === "boy" ? "boy" : "girl") + ", i\u00e4lt\u00e4\u00e4n " + ageText + ", sijalle " + fmtNum(r.pct, 1) + " persentiili \u2014 " + rangeText + " CDC:n kasvuk\u00e4yrill\u00e4. T\u00e4m\u00e4 on seulontaopas, ei diagnoosi; lapset kasvavat hyvin eri tahtiin."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "Persentiili: " + fmtNum(r.pct, 1);
        ctx.legendB.textContent = "Terveellinen alue: 5.:sta 85. persentiiliin";
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4 BMI-persentiilin " + fmtNum(r.pct, 1) + " asteikolla 0\u2013100");
        renderTable(ctx.breakBody, [
          ["BMI (painoindeksi)", fmtNum(r.bmi, 2)],
          ["Persentiili (tuloksesi)", fmtNum(r.pct, 1)],
          ["Luokka", r.cat],
          ["Z-arvo (CDC LMS)", fmtNum(r.z, 2)],
          ["Terveellinen BMI-alue t\u00e4ss\u00e4 i\u00e4ss\u00e4 (5.\u201385. persentiili)", fmtNum(r.lowBmi, 1) + " \u2013 " + fmtNum(r.highBmi, 1)],
          ["Ik\u00e4", ageText],
          ["Pituus", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
          ["Paino", fmtNum(r.weight, 1) + (r.units === "metric" ? " kg" : " lb")]
        ]);
      }
    };

    ENGINES["body-type"] = {
      compute: function (v) {
        var sex = (v.sex || "female") === "male" ? "male" : "female";
        var units = v.units || "in";
        var bustRaw = v.bust == null ? "" : String(v.bust).trim();
        var waistRaw = v.waist == null ? "" : String(v.waist).trim();
        var hipRaw = v.hip == null ? "" : String(v.hip).trim();
        if (bustRaw === "" || waistRaw === "" || (sex === "female" && hipRaw === "")) {
          return { state: "empty", message: "Kirjoita " + (sex === "male" ? "chest and waist" : "bust, waist and hip") + " mitat yll\u00e4, niin kehosi muoto ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta." };
        }
        var specs = [
          { id: "bust", label: sex === "male" ? "Rinta" : "Rinta", min: 0, allowZero: false },
          { id: "waist", label: "Vy\u00f6t\u00e4r\u00f6", min: 0, allowZero: false }
        ];
        if (sex === "female") specs.push({ id: "hip", label: "Lantio", min: 0, allowZero: false });
        var g = readNums(v, specs, "Kirjoita mittasi yll\u00e4, niin kehosi muoto ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var conv = units === "cm" ? 1 / 2.54 : 1;
        var bust = g.values.bust * conv, waist = g.values.waist * conv, hip = sex === "female" ? g.values.hip * conv : 0;
        if (bust < 10 || bust > 100 || waist < 10 || waist > 100 || (sex === "female" && (hip < 10 || hip > 100))) {
          return { state: "invalid", message: "Nuo mitat n\u00e4ytt\u00e4v\u00e4t alueen ulkopuolisilta \u2014 muuntamisen j\u00e4lkeen jokaisen pit\u00e4isi olla 10\u2013100 tuuman v\u00e4lill\u00e4. Tarkista ne ja valitsemasi yksikk\u00f6." };
        }
        var cat, detail;
        if (sex === "female") {
          var bw = bust - waist, hw = hip - waist, hb = hip - bust, bh = bust - hip;
          if (bw >= 9 && hw >= 10 && hb < 3.6 && bh <= 1) { cat = "Tiimalasi"; detail = "Rinta ja lantio ovat l\u00e4hell\u00e4 kokoa ja molemmat selv\u00e4sti vy\u00f6t\u00e4r\u00f6\u00e4 leve\u00e4mpi\u00e4 (v\u00e4hint\u00e4\u00e4n 9 in / 25 cm kapeampi), klassinen tiimalasikaava."; }
          else if (hb >= 3.6) { cat = "P\u00e4\u00e4ryn\u00e4"; detail = "Lantio on v\u00e4hint\u00e4\u00e4n 3.6 in (noin 9 cm) rintaa leve\u00e4mpi, joten levein kohta istuu lantiolla \u2014 p\u00e4\u00e4ryn\u00e4kaava (kolmio)."; }
          else if (bh >= 3.6) { cat = "K\u00e4\u00e4nteinen kolmio"; detail = "Rinta on v\u00e4hint\u00e4\u00e4n 3.6 in (noin 9 cm) lantiota leve\u00e4mpi, joten levein kohta istuu hartioilla ja rinnalla \u2014 k\u00e4\u00e4nteinen kolmiokaava."; }
          else if (bw < 9 && hw < 10 && waist >= 0.9 * bust) { cat = "Omena"; detail = "Vy\u00f6t\u00e4r\u00f6 on l\u00e4hell\u00e4 rinnan mittaa (noin 10% sis\u00e4ll\u00e4) ilman vahvaa eroa rinnan ja lantion v\u00e4lill\u00e4 \u2014 omenakaava (ovaali)."; }
          else { cat = "Suorakulmio"; detail = "Rinta, vy\u00f6t\u00e4r\u00f6 ja lantio ovat melko l\u00e4hell\u00e4 toisiaan ilman vahvaa kapenemista vy\u00f6t\u00e4r\u00f6ll\u00e4 \u2014 suorakulmiokaava (suora)."; }
          return { state: "ok", value: cat, cat: cat, detail: detail, sex: sex, units: units, bust: bust, waist: waist, hip: hip,
                   bw: bw, hw: hw, barPct: Math.max(0, Math.min(100, waist / Math.max(bust, hip) * 100)) };
        }
        var drop = bust - waist;
        if (drop >= 6) { cat = "K\u00e4\u00e4nteinen kolmio"; detail = "Rinta on 6 in (noin 15 cm) tai enemm\u00e4n vy\u00f6t\u00e4r\u00f6\u00e4 leve\u00e4mpi \u2014 urheilullinen k\u00e4\u00e4nteinen kolmio (V-muoto) -kaava."; }
        else if (drop >= 2) { cat = "Puolisuunnikas"; detail = "Rinta on hieman vy\u00f6t\u00e4r\u00f6\u00e4 leve\u00e4mpi (2\u20136 in) \u2014 puolisuunnikaskaava, l\u00e4hell\u00e4 keskim\u00e4\u00e4r\u00e4ist\u00e4 miehen rakennetta."; }
        else if (drop > -2) { cat = "Suorakulmio"; detail = "Rinta ja vy\u00f6t\u00e4r\u00f6 ovat noin 2 in sis\u00e4ll\u00e4 toisistaan \u2014 suorakulmiokaava (suora)."; }
        else if (drop > -6) { cat = "Kolmio"; detail = "Vy\u00f6t\u00e4r\u00f6 on 2\u20136 in rintaa leve\u00e4mpi \u2014 kolmiokaava (p\u00e4\u00e4ryn\u00e4)."; }
        else { cat = "Ovaali"; detail = "Vy\u00f6t\u00e4r\u00f6 on 6 in (noin 15 cm) tai enemm\u00e4n rintaa leve\u00e4mpi \u2014 ovaalikaava (omena)."; }
        return { state: "ok", value: cat, cat: cat, detail: detail, sex: sex, units: units, bust: bust, waist: waist, hip: 0,
                 drop: drop, barPct: Math.max(0, Math.min(100, waist / bust * 100)) };
      },
      format: function (r) { return r.cat; },
      render: function (ctx, r) {
        var unitName = r.units === "cm" ? " cm" : " in";
        var typed = function (inches) { return fmtNum(r.units === "cm" ? inches * 2.54 : inches, 1) + unitName; };
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.cat,
          sentenceText: "Mittasi noudattavat " + r.cat.toLowerCase() + " -kaava. " + r.detail + " Kehon muoto -tarrat ovat karkea vaatteiden istuvuusopas, eiv\u00e4t terveysmitta."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Muotosi: " + r.cat;
        ctx.legendB.textContent = r.sex === "male" ? "Rinta miinus vy\u00f6t\u00e4r\u00f6: " + fmtNum(r.drop, 1) + " in" : "Vy\u00f6t\u00e4r\u00f6n kapeneminen: " + fmtNum(Math.min(r.bw, r.hw), 1) + " in";
        ctx.bar.setAttribute("aria-label", "Pylv\u00e4s, joka n\u00e4ytt\u00e4\u00e4 vy\u00f6t\u00e4r\u00f6n verrattuna leveimp\u00e4\u00e4n mittaan");
        var rows = [
          [r.sex === "male" ? "Rinta" : "Rinta", typed(r.bust)],
          ["Vy\u00f6t\u00e4r\u00f6", typed(r.waist)]
        ];
        if (r.sex === "female") {
          rows.push(["Lantio", typed(r.hip)]);
          rows.push(["Rinta miinus vy\u00f6t\u00e4r\u00f6", fmtNum(r.bw, 1) + " in"]);
          rows.push(["Lantio miinus vy\u00f6t\u00e4r\u00f6", fmtNum(r.hw, 1) + " in"]);
        } else {
          rows.push(["Rinta miinus vy\u00f6t\u00e4r\u00f6 (\u201dpudotus\u201d)", fmtNum(r.drop, 1) + " in"]);
        }
        rows.push(["Kehon muoto (tuloksesi)", r.cat]);
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var sexEl = ctx.inputs.sex;
        if (!sexEl) return;
        var hipEl = ctx.inputs.hip;
        var bustLabel = document.querySelector('label[for="in-bust"]');
        var sync = function () {
          var male = sexEl.value === "male";
          if (hipEl && hipEl.closest) { var wrap = hipEl.closest(".field"); if (wrap) wrap.style.display = male ? "none" : ""; }
          if (bustLabel) bustLabel.textContent = male ? "Rinta" : "Rinta";
        };
        sexEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };

