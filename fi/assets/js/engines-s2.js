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
sentenceText: "Kuukausimaksusi on " + money(r.payment) + ". Yli " + r.years + " " + pluralWord(r.years, "year", "years") + " maksat " + money(total) + " yhteensä, josta " + money(r.totalInterest) + " on korkoa."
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
format: function (r) { return r.months + " kuukautta, " + money(r.interest) + " korko"; },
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
if (r.ia < r.ib) return "Laina A maksaa " + money(r.ib - r.ia) + " vähemmän kokonaiskorossa";
if (r.ib < r.ia) return "Laina A maksaa " + money(r.ia - r.ib) + " enemmän kokonaiskorossa";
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
if (r.saving < 0) return "Kustannukset " + money(-r.saving) + " enemmän kuukaudessa";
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
if (r.buying < r.renting) return "Ostaminen on halvempaa " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Vuokraaminen on halvempaa " + money(r.buying - r.renting);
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
