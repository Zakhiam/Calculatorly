ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Leenbedrag" }, { id: "rate", label: "Jaarlijkse rente" }, { id: "years", label: "Looptijd" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "De looptijd kan geen nul jaar zijn." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Uw maandelijkse betaling is " + money(r.payment) + ". Over " + r.years + " " + pluralWord(r.years, "year", "years") + " u betaalt " + money(total) + " in totaal, waarvan " + money(r.totalInterest) + " is rente."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Leenbedrag: " + money(r.amount);
ctx.legendB.textContent = "Totale rente: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Balk met het leenbedrag " + money(r.amount) + " van het totaal betaalde " + money(total));
var rows = [["Maandelijkse betaling", money(r.payment)], ["Totaal betaald over " + r.years + " jaren", money(total)], ["Totale rente", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Jaar " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Jaar " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Jaar " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Maand " + m.month + " betaling", money(r.payment) + " (rente " + money(m.interest) + ", aflossing " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Kies man of vrouw." };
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
cat = v < 6 ? "Essentieel vet" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essentieel vet" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Lichaamsvet ongeveer " + fmtNum(r.value, 1) + "% (methode van de Amerikaanse marine). Categorie: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Uw lichaamsvet: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Categorie: " + r.category;
ctx.bar.setAttribute("aria-label", "Balk met lichaamsvet " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Lichaamsvetpercentage (uw resultaat)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Vetmassa", fmtNum(r.fatMass, 1) + " kg"],
["Vetvrije massa", fmtNum(r.leanMass, 1) + " kg"],
["Taille min nek", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Maandelijks inkomen" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Behoeften " + money(r.needs) + ", wensen " + money(r.wants) + ", spaargeld " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% voor behoeften, 30% voor wensen en 20% voor sparen, uit " + money(r.income) + " per maand na belasting."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Behoeften (50%): " + money(r.needs);
ctx.legendB.textContent = "Wensen (30%) en besparingen (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Balk met behoeften op 50% van het inkomen");
renderTable(ctx.breakBody, [
["Maandelijks inkomen na belasting", money(r.income)],
["Behoeften (50%)", money(r.needs)],
["Wensen (30%)", money(r.wants)],
["Besparingen (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kaartsaldo" }, { id: "rate", label: "Jaarlijkse rente" }, { id: "payment", label: "Maandelijkse betaling" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "De maandelijkse betaling moet meer zijn dan $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Uw betaling van " + money(r.values.payment) + " dekt de maandelijkse rente van niet " + money(firstInterest) + ", dus het saldo daalt nooit." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " maanden, " + money(r.interest) + " rente"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Totaal betaald " + money(r.totalPaid) + " over " + r.months + " maanden. Rente in de eerste maand " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kaartsaldo: " + money(r.balance);
ctx.legendB.textContent = "Totale rente: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Balk met het kaartsaldo " + money(r.balance) + " van het totaal betaalde " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Maanden om de kaart af te lossen", r.months + " maanden"],
["Totaal betaald", money(r.totalPaid)],
["Totale rente (uw resultaat)", money(r.interest)],
["Rente in de eerste maand", money(r.firstInterest)],
["Laatste betaling", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Wisselkoers" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " tegen een tarief van " + fmtNum(r.rate, 2) + " wordt omgerekend naar " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Bedrag: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Omgerekend bedrag: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Balk met het bedrag " + fmtNum(r.amount, 2) + " tegen het omgerekende bedrag " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Om te rekenen bedrag", fmtNum(r.amount, 2)],
["Wisselkoers (door u getypt)", fmtNum(r.rate, 2)],
["Omgerekend bedrag (uw resultaat)", fmtNum(r.converted, 2)],
["Omgekeerd tarief", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Zelfde bedrag tegen een tarief van 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Totale maandelijkse betaling" }, { id: "balance1", label: "Saldo schuld 1" }, { id: "rate1", label: "Jaartarief schuld 1" }, { id: "balance2", label: "Saldo schuld 2" }, { id: "rate2", label: "Jaartarief schuld 2" }, { id: "balance3", label: "Saldo schuld 3" }, { id: "rate3", label: "Jaartarief schuld 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "De maandelijkse betaling moet meer zijn dan $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Schuld " + i });
});
if (!debts.length) return { state: "invalid", message: "Voeg minstens één schuld toe met een saldo boven $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Uw betaling van " + money(r.values.payment) + " dekt de maandelijkse rente van niet " + money(firstInterest) + ", dus de schulden dalen nooit." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Deze betaling lost de schulden nooit af." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Sneeuwbal: " + r.snow.months + " maanden, " + money(r.snow.interest) + " rente. Lawine: " + r.aval.months + " maanden, " + money(r.aval.interest) + " rente.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Totale schuld " + money(r.total) + ". Sneeuwbalvolgorde: " + r.snowOrder + ". Lawinevolgorde: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Totale schuld: " + money(r.total);
ctx.legendB.textContent = "Lawinerente: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Balk met de totale schuld " + money(r.total) + " uit de schulden plus lawinerente");
renderTable(ctx.breakBody, [
["Totale schuld", money(r.total)],
["Maandelijkse betaling", money(r.payment)],
["Sneeuwbalmaanden", r.snow.months + " maanden"],
["Sneeuwbalrente", money(r.snow.interest)],
["Lawinemaanden", r.aval.months + " maanden"],
["Lawinerente", money(r.aval.interest)],
["Sneeuwbalvolgorde", r.snowOrder],
["Lawinevolgorde", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Woningprijs" }, { id: "percent", label: "Aanbetalingspercentage", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Aanbetaling " + money(r.deposit) + " op een " + money(r.price) + " woning laat een lening over van " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Aanbetaling: " + money(r.deposit);
ctx.legendB.textContent = "Lening die nog te lenen is: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Balk met de aanbetaling " + money(r.deposit) + " van de woningprijs " + money(r.price));
renderTable(ctx.breakBody, [
["Woningprijs", money(r.price)],
["Aanbetalingspercentage", fmtNum(r.percent, 2) + "%"],
["Aanbetaling (uw resultaat)", money(r.deposit)],
["Lening die nog te lenen is", money(r.loan)],
["Aanbetaling van 5%", money(r.price * 0.05)],
["Aanbetaling van 10%", money(r.price * 0.10)],
["Aanbetaling van 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Mijlen gereden in een jaar" }, { id: "mpg", label: "Mijlen per gallon" }, { id: "fuel_price", label: "Benzineprijs per gallon" }, { id: "kwh_per_mile", label: "kWh verbruikt per mijl" }, { id: "elec_price", label: "Elektriciteitsprijs per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzine: " + money(r.petrol) + " per jaar, Elektrisch: " + money(r.ev) + " per jaar"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Bij 0 mijl per jaar kosten beide $0.00 per jaar.";
else if (r.petrol < r.ev) sentence = "Benzinekosten " + money(diff) + " minder per jaar. Benzine is " + money(r.petrol / r.miles) + " per mijl; elektrisch is " + money(r.ev / r.miles) + " per mijl.";
else if (r.ev < r.petrol) sentence = "Elektriciteitskosten " + money(diff) + " minder per jaar. Benzine is " + money(r.petrol / r.miles) + " per mijl; elektrisch is " + money(r.ev / r.miles) + " per mijl.";
else sentence = "Beide kosten per jaar hetzelfde.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzine: " + money(r.petrol) + " per jaar";
ctx.legendB.textContent = "Elektrisch: " + money(r.ev) + " per jaar";
ctx.bar.setAttribute("aria-label", "Balk met de goedkopere jaarlijkse kosten tegen de duurste");
renderTable(ctx.breakBody, [
["Benzinekosten per jaar", money(r.petrol)],
["Elektriciteitskosten per jaar", money(r.ev)],
["Verschil per jaar", money(diff)],
["Benzinekosten per mijl", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Elektriciteitskosten per mijl", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Vak " + i + " studiepunten", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Vak " + i + " cijfer moet A, B, C, D of F zijn." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Vak " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Vak " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Voeg minstens één vak toe met een cijfer en credits." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Totaal aantal punten " + fmtNum(r.totalPoints, 2) + " over " + r.totalCredits + " credits."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Uw GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Bovenkant van de schaal: 4.00";
ctx.bar.setAttribute("aria-label", "Balk met GPA " + fmtNum(r.gpa, 2) + " van 4.00");
var rows = [["Totale kredieten", "" + r.totalCredits], ["Totaal aantal punten", fmtNum(r.totalPoints, 2)], ["GPA (uw resultaat)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Vak " + (i + 1) + " (" + c.grade + ", " + c.credits + " credits)", fmtNum(c.points, 2) + " punten"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Jaarlijks inkomen" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Overige maandelijkse schuldbetalingen" }, { id: "rate", label: "Hypotheektarief" }, { id: "years", label: "Hypotheeklooptijd" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "De hypotheeklooptijd kan geen nul jaar zijn." };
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
sentenceText: "Grootste maandelijkse betaling " + money(r.payment) + " ondersteunt een lening van " + money(r.loan) + "; met uw " + money(r.deposit) + " aanbetaling is de hoogste prijs " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Grootste lening: " + money(r.loan);
ctx.legendB.textContent = "Aanbetaling: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Balk met de grootste lening " + money(r.loan) + " van de hoogste prijs " + money(r.price));
renderTable(ctx.breakBody, [
["Maandelijks inkomen", money(r.income / 12)],
["28% van het maandelijkse inkomen", money(r.income / 12 * 0.28)],
["Grootste maandelijkse betaling (na schulden)", money(r.payment)],
["Grootste lening", money(r.loan)],
["Deposit", money(r.deposit)],
["Hoogste woningprijs", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Kies man of vrouw." };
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
sentenceText: "Gezond bereik " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideaal volgens Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Gezond bereik: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideaal volgens Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Balk met het ideale gewicht volgens Devine binnen het gezonde bereik");
renderTable(ctx.breakBody, [
["Laagste gezonde gewicht", fmtNum(r.low, 1) + " kg"],
["Hoogste gezonde gewicht", fmtNum(r.high, 1) + " kg"],
["Laagste gezonde gewicht", fmtNum(r.low * 2.20462, 1) + " lb"],
["Hoogste gezonde gewicht", fmtNum(r.high * 2.20462, 1) + " lb"],
["Ideaal gewicht volgens Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Jaarlijkse inflatie" }]);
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
sentenceText: r.amount === 0 ? "Een bedrag van $0.00 blijft $0.00, wat het tarief ook is." :
money(r.amount) + " van " + r.years + " jaar geleden tegen " + fmtNum(r.rate, 2) + "% per jaar is " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Bedrag uit het verleden: " + money(r.amount);
ctx.legendB.textContent = "Bedrag van vandaag: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Balk met het bedrag uit het verleden " + money(r.amount) + " van het bedrag van vandaag " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Bedrag in het afgelopen jaar", money(r.amount)],
["Bedrag in het geld van vandaag (uw resultaat)", money(r.adjusted)],
["Stijging in dollars", money(rise)],
["Stijging in procenten", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Zelfde bedrag tegen 2% per jaar", money(r.amount * Math.pow(1.02, r.years))],
["Zelfde bedrag tegen 5% per jaar", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Bedrag lening A" }, { id: "rate_a", label: "Tarief lening A" }, { id: "years_a", label: "Looptijd lening A" }, { id: "amount_b", label: "Bedrag lening B" }, { id: "rate_b", label: "Tarief lening B" }, { id: "years_b", label: "Looptijd lening B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Een looptijd kan geen nul jaar zijn." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Lening A kost " + money(r.ib - r.ia) + " minder aan totale rente";
if (r.ib < r.ia) return "Lening A kost " + money(r.ia - r.ib) + " meer aan totale rente";
return "Beide leningen kosten in totaal dezelfde rente";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lening A: " + money(r.pa) + " per maand, " + money(r.ia) + " rente. Lening B: " + money(r.pb) + " per maand, " + money(r.ib) + " rente."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Goedkopere leningrente: " + money(cheaper);
ctx.legendB.textContent = "Duurste leningrente: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Balk met de goedkopere totale rente " + money(cheaper) + " tegen de duurste " + money(dearer));
renderTable(ctx.breakBody, [
["Maandelijkse betaling lening A", money(r.pa)],
["Totale rente lening A", money(r.ia)],
["Totaal betaald lening A", money(r.ta)],
["Maandelijkse betaling lening B", money(r.pb)],
["Totale rente lening B", money(r.ib)],
["Totaal betaald lening B", money(r.tb)],
["Verschil in totale rente", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Dagelijkse calorieën" },
{ id: "protein", label: "Eiwitpercentage", max: 100 },
{ id: "carbs", label: "Koolhydraatpercentage", max: 100 },
{ id: "fat", label: "Vetpercentage", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Eiwit " + r.protein + " g, koolhydraten " + r.carbs + " g, vet " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Eiwit geeft " + kcalP + " calorieën, koolhydraten " + kcalC + " en vet " + kcalF + ", uit de afgeronde grammen."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Eiwitcalorieën: " + kcalP;
ctx.legendB.textContent = "Koolhydraat- en vetcalorieën: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Balk met eiwitcalorieën van het totaal");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " calorieën)"],
["Carbs", r.carbs + " g (" + kcalC + " calorieën)"],
["Fat", r.fat + " g (" + kcalF + " calorieën)"],
["Totaal van de afgeronde grammen", total + " calorieën"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/mijl"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Snelheid " + fmtNum(kmh, 2) + " km/u (" + fmtNum(mph, 2) + " mph) over " + fmtNum(r.distance, 2) + " km in " + fmtNum(r.time, 2) + " minuten."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo per km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo per mijl: " + fmtPace(r.perMile) + " min/mijl";
ctx.bar.setAttribute("aria-label", "Balk met snelheid " + fmtNum(kmh, 2) + " km/u van 20 km/u");
renderTable(ctx.breakBody, [
["Tempo per kilometer", fmtPace(r.perKm) + " min/km"],
["Tempo per mijl", fmtPace(r.perMile) + " min/mijl"],
["Speed", fmtNum(kmh, 2) + " km/u"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minuten"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Kies een geldige datum voor de eerste dag van uw laatste menstruatie." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "De laatste menstruatie kan niet in de toekomst beginnen." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Na de uitgerekende datum" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Dat is 40 weken na de eerste dag van de laatste menstruatie. U bent ongeveer " + r.weeks + " weken zwanger vandaag."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Weken zwanger: " + r.weeks;
ctx.legendB.textContent = "Volledige zwangerschap: 40 weken";
ctx.bar.setAttribute("aria-label", "Balk met " + r.weeks + " weken van 40");
renderTable(ctx.breakBody, [
["Geschatte uitgerekende datum (uw resultaat)", fmtDate(r.due)],
["Week van de zwangerschap", r.weeks + " weken"],
["Trimester", r.trimester],
["Eerste dag van de laatste menstruatie", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Leensaldo" }, { id: "current_rate", label: "Huidig tarief" }, { id: "new_rate", label: "Nieuw tarief" }, { id: "years", label: "Nieuwe looptijd" }, { id: "costs", label: "Herfinancieringskosten" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "De nieuwe looptijd kan geen nul jaar zijn." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Bespaar " + money(r.saving) + " per maand";
if (r.saving < 0) return "Kosten " + money(-r.saving) + " meer per maand";
return "Geen verandering in de maandelijkse betaling";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Oude betaling " + money(r.oldPayment) + ", nieuwe betaling " + money(r.newPayment) + ". " +
(r.saving > 0 ? "De " + money(r.costs) + " kosten verdienen zichzelf terug in " + r.breakEven + " maanden." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "De betalingen zijn hetzelfde.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Maandelijkse besparing: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Oude maandelijkse betaling: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Balk met de maandelijkse besparing " + money(Math.max(0, r.saving)) + " tegen de oude betaling " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Oude maandelijkse betaling", money(r.oldPayment)],
["Nieuwe maandelijkse betaling", money(r.newPayment)],
["Maandelijkse besparing (uw resultaat)", money(r.saving)],
["Herfinancieringskosten", money(r.costs)],
["Break-evenmaand", r.breakEven !== null ? r.breakEven + " maanden" : "Geen break-evenmaand"],
["Besparing over de volledige looptijd (na kosten)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Maandelijkse huur" }, { id: "price", label: "Woningprijs" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Hypotheektarief" }, { id: "years", label: "Te vergelijken jaren" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Het aantal jaren kan geen nul zijn." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "De aanbetaling kan niet meer zijn dan de woningprijs." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Kopen is goedkoper met " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Huren is goedkoper met " + money(r.buying - r.renting);
return "Beide kosten hetzelfde";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Aankoopkosten " + money(r.buying) + " over " + r.years + " jaren; huren kost " + money(r.renting) + ". " +
(r.breakEven !== null ? "De twee totalen ontmoeten elkaar na ongeveer " + fmtNum(r.breakEven, 2) + " jaren." : "De huur ligt onder de maandelijkse hypotheekbetaling, dus de twee totalen ontmoeten elkaar nooit.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Totaal van de goedkoopste keuze: " + money(cheaper);
ctx.legendB.textContent = "Totaal van de duurste keuze: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Balk met het goedkopere totaal " + money(cheaper) + " tegen het duurste totaal " + money(dearer));
renderTable(ctx.breakBody, [
["Maandelijkse hypotheekbetaling (looptijd van 30 jaar)", money(r.payment)],
["Totale kosten van kopen over " + r.years + " jaren", money(r.buying)],
["Totale kosten van huren over " + r.years + " jaren", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-evenjaar", r.breakEven !== null ? "Ongeveer " + fmtNum(r.breakEven, 2) + " jaren" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Kortingspercentage", max: 100 },
{ id: "tax", label: "Belastingpercentage", max: 100 },
{ id: "tip", label: "Fooiprocentage", max: 100 }]);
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
sentenceText: "Na een " + money(r.discountAmount) + " korting, " + money(r.taxAmount) + " belasting en een " + money(r.tipAmount) + " fooi, het totaal is " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Uiteindelijk totaal: " + money(r.total);
ctx.legendB.textContent = "Prijs vóór korting: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Balk met het uiteindelijke totaal " + money(r.total) + " tegen de startprijs " + money(r.price));
renderTable(ctx.breakBody, [
["Prijs vóór korting", money(r.price)],
["Korting (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Prijs na korting", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Uiteindelijk totaal (uw resultaat)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Kies wat u omrekent: lengte, gewicht, volume, temperatuur, oppervlakte of snelheid." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Kies een temperatuureenheid: Celsius, Fahrenheit of Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Kies een van-eenheid en een naar-eenheid voor " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " is " + fmtNum(r.converted, 4) + " " + r.to + ". Het omgekeerde is 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Omgerekend: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Origineel: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Balk met de omgerekende waarde " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Omgerekende waarde (uw resultaat)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Omrekeningsfactor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Omgekeerde omrekening", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Prijs verpakking A" }, { id: "size_a", label: "Grootte verpakking A" }, { id: "price_b", label: "Prijs verpakking B" }, { id: "size_b", label: "Grootte verpakking B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Verpakking A is een betere waarde";
if (r.ub < r.ua) return "Verpakking B is een betere waarde";
return "Beide verpakkingen kosten hetzelfde";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Verpakking A bespaart $" + fmtNum(r.ub - r.ua, 4) + " per eenheid." :
r.ub < r.ua ? "Verpakking B bespaart $" + fmtNum(r.ua - r.ub, 4) + " per eenheid." : "Beide verpakkingen kosten hetzelfde per eenheid.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Verpakking A: $" + fmtNum(r.ua, 4) + " per eenheid. Verpakking B: $" + fmtNum(r.ub, 4) + " per eenheid. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Goedkopere verpakking: $" + fmtNum(cheaper, 4) + " per eenheid";
ctx.legendB.textContent = "Duurste verpakking: $" + fmtNum(dearer, 4) + " per eenheid";
ctx.bar.setAttribute("aria-label", "Balk met de goedkopere eenheidsprijs tegen de duurste");
renderTable(ctx.breakBody, [
["Eenheidsprijs verpakking A", "$" + fmtNum(r.ua, 4) + " per eenheid"],
["Eenheidsprijs verpakking B", "$" + fmtNum(r.ub, 4) + " per eenheid"],
["Verschil per eenheid", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Beste waarde (uw resultaat)", verdict]
]);
}
};
