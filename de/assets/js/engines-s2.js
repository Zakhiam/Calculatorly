ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Darlehensbetrag" }, { id: "rate", label: "Jährlicher Zinssatz" }, { id: "years", label: "Darlehenslaufzeit" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Die Darlehenslaufzeit darf nicht null Jahre betragen." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Ihre Monatsrate beträgt " + money(r.payment) + ". Über " + r.years + " " + pluralWord(r.years, "year", "years") + " Sie zahlen " + money(total) + " insgesamt, davon " + money(r.totalInterest) + " sind Zinsen."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Darlehensbetrag: " + money(r.amount);
ctx.legendB.textContent = "Gesamtzinsen: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Darlehensbetrag " + money(r.amount) + " von der gezahlten Summe " + money(total));
var rows = [["Monatsrate", money(r.payment)], ["Gezahlt gesamt über " + r.years + " Jahre", money(total)], ["Gesamtzinsen", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Jahr " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Jahr " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Jahr " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Monat " + m.month + " Zahlung", money(r.payment) + " (Zinsen " + money(m.interest) + ", Tilgung " + money(m.principal) + ", Saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Wählen Sie männlich oder weiblich." };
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
cat = v < 6 ? "Essentielles Fett" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essentielles Fett" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Körperfett etwa " + fmtNum(r.value, 1) + "% (US-Navy-Methode). Kategorie: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Ihr Körperfett: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategorie: " + r.category;
ctx.bar.setAttribute("aria-label", "Balken zeigt Körperfett " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Körperfettanteil (Ihr Ergebnis)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Fettmasse", fmtNum(r.fatMass, 1) + " kg"],
["Magergewicht", fmtNum(r.leanMass, 1) + " kg"],
["Taille minus Hals", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Monatseinkommen" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Bedürfnisse " + money(r.needs) + ", Wünsche " + money(r.wants) + ", Ersparnisse " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% für Bedürfnisse, 30% für Wünsche und 20% für Ersparnisse, von " + money(r.income) + " pro Monat nach Steuern."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Bedürfnisse (50%): " + money(r.needs);
ctx.legendB.textContent = "Wünsche (30%) und Ersparnisse (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Balken zeigt Bedürfnisse bei 50% des Einkommens");
renderTable(ctx.breakBody, [
["Monatseinkommen nach Steuern", money(r.income)],
["Bedürfnisse (50%)", money(r.needs)],
["Wünsche (30%)", money(r.wants)],
["Ersparnisse (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kartensaldo" }, { id: "rate", label: "Jährlicher Zinssatz" }, { id: "payment", label: "Monatsrate" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Die Monatsrate muss mehr als $0.00 betragen." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Ihre Zahlung von " + money(r.values.payment) + " deckt die Monatszinsen von " + money(firstInterest) + ", sodass der Saldo nie sinkt." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " Monate, " + money(r.interest) + " Zinsen"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Gezahlter Gesamtbetrag " + money(r.totalPaid) + " über " + r.months + " Monate. Zinsen im ersten Monat " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kartensaldo: " + money(r.balance);
ctx.legendB.textContent = "Gesamtzinsen: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Kartensaldo " + money(r.balance) + " von der gezahlten Summe " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Monate bis zur Kartenbegleichung", r.months + " Monate"],
["Gezahlter Gesamtbetrag", money(r.totalPaid)],
["Gesamtzinsen (Ihr Ergebnis)", money(r.interest)],
["Zinsen im ersten Monat", money(r.firstInterest)],
["Letzte Zahlung", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Wechselkurs" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " bei einem Satz von " + fmtNum(r.rate, 2) + " werden zu " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Betrag: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Umrechneter Betrag: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Betrag " + fmtNum(r.amount, 2) + " gegenüber dem umgerechneten Betrag " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Umzurechnender Betrag", fmtNum(r.amount, 2)],
["Wechselkurs (von Ihnen eingegeben)", fmtNum(r.rate, 2)],
["Umrechneter Betrag (Ihr Ergebnis)", fmtNum(r.converted, 2)],
["Umgekehrter Kurs", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Gleicher Betrag zu einem Satz von 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Gesamte Monatsrate" }, { id: "balance1", label: "Schuld 1 Saldo" }, { id: "rate1", label: "Schuld 1 Jahressatz" }, { id: "balance2", label: "Schuld 2 Saldo" }, { id: "rate2", label: "Schuld 2 Jahressatz" }, { id: "balance3", label: "Schuld 3 Saldo" }, { id: "rate3", label: "Schuld 3 Jahressatz" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Die Monatsrate muss mehr als $0.00 betragen." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Schulden " + i });
});
if (!debts.length) return { state: "invalid", message: "Fügen Sie mindestens eine Schuld mit einem Saldo über $0.00 hinzu." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Ihre Zahlung von " + money(r.values.payment) + " deckt die Monatszinsen von " + money(firstInterest) + ", sodass die Schulden nie sinken." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Diese Zahlung tilgt die Schulden nie." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Schneeball: " + r.snow.months + " Monate, " + money(r.snow.interest) + " Zinsen. Lawine: " + r.aval.months + " Monate, " + money(r.aval.interest) + " Zinsen.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Gesamtschulden " + money(r.total) + ". Schneeball-Reihenfolge: " + r.snowOrder + ". Lawinen-Reihenfolge: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Gesamtschulden: " + money(r.total);
ctx.legendB.textContent = "Lawinenzinsen: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Gesamtschulden " + money(r.total) + " aus den Schulden plus Lawinenzinsen");
renderTable(ctx.breakBody, [
["Gesamtschulden", money(r.total)],
["Monatsrate", money(r.payment)],
["Schneeballmonate", r.snow.months + " Monate"],
["Schneeballzinsen", money(r.snow.interest)],
["Lawinenmonate", r.aval.months + " Monate"],
["Lawinenzinsen", money(r.aval.interest)],
["Schneeball-Reihenfolge", r.snowOrder],
["Lawinen-Reihenfolge", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Hauspreis" }, { id: "percent", label: "Anzahlungsanteil", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Anzahlung " + money(r.deposit) + " auf einem " + money(r.price) + " Haus lässt ein Darlehen von " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Anzahlung: " + money(r.deposit);
ctx.legendB.textContent = "Verbleibendes aufzunehmendes Darlehen: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Anzahlung " + money(r.deposit) + " vom Hauspreis " + money(r.price));
renderTable(ctx.breakBody, [
["Hauspreis", money(r.price)],
["Anzahlungsanteil", fmtNum(r.percent, 2) + "%"],
["Anzahlung (Ihr Ergebnis)", money(r.deposit)],
["Verbleibendes aufzunehmendes Darlehen", money(r.loan)],
["Anzahlung bei 5%", money(r.price * 0.05)],
["Anzahlung bei 10%", money(r.price * 0.10)],
["Anzahlung bei 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Gefahrene Meilen pro Jahr" }, { id: "mpg", label: "Meilen pro Gallone" }, { id: "fuel_price", label: "Benzinpreis pro Gallone" }, { id: "kwh_per_mile", label: "kWh pro Meile" }, { id: "elec_price", label: "Strompreis pro kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzin: " + money(r.petrol) + " pro Jahr, Strom: " + money(r.ev) + " pro Jahr"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Bei 0 Meilen pro Jahr kosten beide $0.00 pro Jahr.";
else if (r.petrol < r.ev) sentence = "Benzinkosten " + money(diff) + " weniger pro Jahr. Benzin ist " + money(r.petrol / r.miles) + " pro Meile; Strom ist " + money(r.ev / r.miles) + " pro Meile.";
else if (r.ev < r.petrol) sentence = "Stromkosten " + money(diff) + " weniger pro Jahr. Benzin ist " + money(r.petrol / r.miles) + " pro Meile; Strom ist " + money(r.ev / r.miles) + " pro Meile.";
else sentence = "Beide kosten pro Jahr gleich viel.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzin: " + money(r.petrol) + " pro Jahr";
ctx.legendB.textContent = "Strom: " + money(r.ev) + " pro Jahr";
ctx.bar.setAttribute("aria-label", "Balken zeigt die günstigeren Jahreskosten gegenüber den teuersten");
renderTable(ctx.breakBody, [
["Benzinkosten pro Jahr", money(r.petrol)],
["Stromkosten pro Jahr", money(r.ev)],
["Differenz pro Jahr", money(diff)],
["Benzinkosten pro Meile", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Stromkosten pro Meile", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurs " + i + " Credit-Stunden", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurs " + i + " Note muss A, B, C, D oder F sein." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurs " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurs " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Fügen Sie mindestens einen Kurs mit Note und Credits hinzu." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Notenpunkte gesamt " + fmtNum(r.totalPoints, 2) + " über " + r.totalCredits + " Credits."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Ihr GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Oberes Ende der Skala: 4.00";
ctx.bar.setAttribute("aria-label", "Balken zeigt Notendurchschnitt " + fmtNum(r.gpa, 2) + " von 4.00");
var rows = [["Credits gesamt", "" + r.totalCredits], ["Notenpunkte gesamt", fmtNum(r.totalPoints, 2)], ["GPA (Ihr Ergebnis)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurs " + (i + 1) + " (" + c.grade + ", " + c.credits + " Credits)", fmtNum(c.points, 2) + " Punkte"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Jahreseinkommen" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Andere monatliche Schuldenzahlungen" }, { id: "rate", label: "Hypothekenzins" }, { id: "years", label: "Hypothekenlaufzeit" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Die Hypothekenlaufzeit darf nicht null Jahre betragen." };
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
sentenceText: "Größte Monatsrate " + money(r.payment) + " trägt ein Darlehen von " + money(r.loan) + "; mit Ihrem " + money(r.deposit) + " Anzahlung ist der höchste Preis " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Größtes Darlehen: " + money(r.loan);
ctx.legendB.textContent = "Anzahlung: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Balken zeigt das größte Darlehen " + money(r.loan) + " vom höchsten Preis " + money(r.price));
renderTable(ctx.breakBody, [
["Monatseinkommen", money(r.income / 12)],
["28% des Monatseinkommens", money(r.income / 12 * 0.28)],
["Größte Monatsrate (nach Schulden)", money(r.payment)],
["Größtes Darlehen", money(r.loan)],
["Deposit", money(r.deposit)],
["Höchster Hauspreis", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Wählen Sie männlich oder weiblich." };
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
sentenceText: "Gesunder Bereich " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine-Ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Gesunder Bereich: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine-Ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Balken zeigt das Devine-Idealgewicht innerhalb des gesunden Bereichs");
renderTable(ctx.breakBody, [
["Niedrigstes gesundes Gewicht", fmtNum(r.low, 1) + " kg"],
["Höchstes gesundes Gewicht", fmtNum(r.high, 1) + " kg"],
["Niedrigstes gesundes Gewicht", fmtNum(r.low * 2.20462, 1) + " lb"],
["Höchstes gesundes Gewicht", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine-Idealgewicht", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Jährliche Inflationsrate" }]);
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
sentenceText: r.amount === 0 ? "Ein Betrag von $0.00 bleibt $0.00, egal welcher Satz." :
money(r.amount) + " von " + r.years + " Jahre her zu " + fmtNum(r.rate, 2) + "% pro Jahr sind " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Früherer Betrag: " + money(r.amount);
ctx.legendB.textContent = "Heutiger Betrag: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Balken zeigt den früheren Betrag " + money(r.amount) + " vom heutigen Betrag " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Betrag im vergangenen Jahr", money(r.amount)],
["Betrag in heutigem Geld (Ihr Ergebnis)", money(r.adjusted)],
["Anstieg in Dollar", money(rise)],
["Anstieg in Prozent", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Gleicher Betrag zu 2% pro Jahr", money(r.amount * Math.pow(1.02, r.years))],
["Gleicher Betrag zu 5% pro Jahr", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Darlehen A Betrag" }, { id: "rate_a", label: "Darlehen A Satz" }, { id: "years_a", label: "Darlehen A Laufzeit" }, { id: "amount_b", label: "Darlehen B Betrag" }, { id: "rate_b", label: "Darlehen B Satz" }, { id: "years_b", label: "Darlehen B Laufzeit" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Eine Darlehenslaufzeit kann nicht null Jahre betragen." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Darlehen A kostet " + money(r.ib - r.ia) + " weniger an Gesamtzinsen";
if (r.ib < r.ia) return "Darlehen A kostet " + money(r.ia - r.ib) + " mehr an Gesamtzinsen";
return "Beide Darlehen kosten insgesamt gleich viele Zinsen";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Darlehen A: " + money(r.pa) + " pro Monat, " + money(r.ia) + " Zinsen. Darlehen B: " + money(r.pb) + " pro Monat, " + money(r.ib) + " Zinsen."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Günstigere Darlehenszinsen: " + money(cheaper);
ctx.legendB.textContent = "Teuerste Darlehenszinsen: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Balken zeigt die günstigeren Gesamtzinsen " + money(cheaper) + " gegenüber dem teuersten " + money(dearer));
renderTable(ctx.breakBody, [
["Darlehen A Monatsrate", money(r.pa)],
["Darlehen A Gesamtzinsen", money(r.ia)],
["Darlehen A gezahlter Gesamtbetrag", money(r.ta)],
["Darlehen B Monatsrate", money(r.pb)],
["Darlehen B Gesamtzinsen", money(r.ib)],
["Darlehen B gezahlter Gesamtbetrag", money(r.tb)],
["Differenz bei den Gesamtzinsen", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Tägliche Kalorien" },
{ id: "protein", label: "Proteinanteil", max: 100 },
{ id: "carbs", label: "Kohlenhydratanteil", max: 100 },
{ id: "fat", label: "Fettanteil", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Kohlenhydrate " + r.carbs + " g, Fett " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein ergibt " + kcalP + " Kalorien, Kohlenhydrate " + kcalC + " und Fett " + kcalF + ", aus den gerundeten Gramm."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Proteinkalorien: " + kcalP;
ctx.legendB.textContent = "Kalorien aus Kohlenhydraten und Fett: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Balken zeigt Proteinkalorien von der Summe");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " Kalorien)"],
["Carbs", r.carbs + " g (" + kcalC + " Kalorien)"],
["Fat", r.fat + " g (" + kcalF + " Kalorien)"],
["Summe aus den gerundeten Gramm", total + " Kalorien"]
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
sentenceText: "Geschwindigkeit " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) über " + fmtNum(r.distance, 2) + " km in " + fmtNum(r.time, 2) + " Minuten."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo pro km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo pro Meile: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "Balken zeigt Geschwindigkeit " + fmtNum(kmh, 2) + " km/h von 20 km/h");
renderTable(ctx.breakBody, [
["Tempo pro Kilometer", fmtPace(r.perKm) + " min/km"],
["Tempo pro Meile", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " Minuten"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Wählen Sie ein gültiges Datum für den ersten Tag Ihrer letzten Periode." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Die letzte Periode darf nicht in der Zukunft beginnen." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Nach dem Fälligkeitsdatum" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Das sind 40 Wochen ab dem ersten Tag der letzten Periode. Sie sind etwa " + r.weeks + " Wochen schwanger heute."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Schwangerschaftswochen: " + r.weeks;
ctx.legendB.textContent = "Volle Schwangerschaft: 40 Wochen";
ctx.bar.setAttribute("aria-label", "Balken zeigt " + r.weeks + " Wochen von 40");
renderTable(ctx.breakBody, [
["Voraussichtlicher Entbindungstermin (Ihr Ergebnis)", fmtDate(r.due)],
["Schwangerschaftswoche", r.weeks + " Wochen"],
["Trimester", r.trimester],
["Erster Tag der letzten Periode", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Darlehenssaldo" }, { id: "current_rate", label: "Aktueller Satz" }, { id: "new_rate", label: "Neuer Satz" }, { id: "years", label: "Neue Darlehenslaufzeit" }, { id: "costs", label: "Umschuldungsgebühren" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Die neue Darlehenslaufzeit darf nicht null Jahre betragen." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Sparen " + money(r.saving) + " pro Monat";
if (r.saving < 0) return "Kosten " + money(-r.saving) + " mehr pro Monat";
return "Keine Änderung bei der Monatsrate";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Alte Zahlung " + money(r.oldPayment) + ", neue Rate " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Die " + money(r.costs) + " Gebühren amortisieren sich in " + r.breakEven + " Monate." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Die Zahlungen sind gleich.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Monatliche Ersparnis: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Alte Monatsrate: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Balken zeigt die monatliche Einsparung " + money(Math.max(0, r.saving)) + " gegenüber der alten Rate " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Alte Monatsrate", money(r.oldPayment)],
["Neue Monatsrate", money(r.newPayment)],
["Monatliche Ersparnis (Ihr Ergebnis)", money(r.saving)],
["Umschuldungsgebühren", money(r.costs)],
["Break-even-Monat", r.breakEven !== null ? r.breakEven + " Monate" : "Kein Break-even-Monat"],
["Ersparnis über die volle Laufzeit (nach Gebühren)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Monatsmiete" }, { id: "price", label: "Hauspreis" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Hypothekenzins" }, { id: "years", label: "Zu vergleichende Jahre" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Die Anzahl der Jahre darf nicht null sein." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Die Anzahlung darf nicht mehr sein als der Hauspreis." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Kaufen ist günstiger um " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Mieten ist günstiger um " + money(r.buying - r.renting);
return "Beide kosten gleich viel";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Kaufkosten " + money(r.buying) + " über " + r.years + " Jahre; Mieten kostet " + money(r.renting) + ". " +
(r.breakEven !== null ? "Die beiden Summen treffen sich nach etwa " + fmtNum(r.breakEven, 2) + " Jahre." : "Die Miete liegt unter der monatlichen Hypothekenrate, sodass sich die beiden Summen nie treffen.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Günstigere Wahl gesamt: " + money(cheaper);
ctx.legendB.textContent = "Teuerste Wahl gesamt: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Balken zeigt die günstigere Summe " + money(cheaper) + " gegenüber der teuersten Summe " + money(dearer));
renderTable(ctx.breakBody, [
["Monatliche Hypothekenrate (30 Jahre Laufzeit)", money(r.payment)],
["Gesamtkosten des Kaufs über " + r.years + " Jahre", money(r.buying)],
["Gesamtkosten der Miete über " + r.years + " Jahre", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even-Jahr", r.breakEven !== null ? "Etwa " + fmtNum(r.breakEven, 2) + " Jahre" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Rabattanteil", max: 100 },
{ id: "tax", label: "Steueranteil", max: 100 },
{ id: "tip", label: "Trinkgeldanteil", max: 100 }]);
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
sentenceText: "Nach einem " + money(r.discountAmount) + " Rabatt, " + money(r.taxAmount) + " Steuer und ein " + money(r.tipAmount) + " Trinkgeld, die Summe ist " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Endsumme: " + money(r.total);
ctx.legendB.textContent = "Preis vor Rabatt: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Endsumme " + money(r.total) + " gegenüber dem Startpreis " + money(r.price));
renderTable(ctx.breakBody, [
["Preis vor Rabatt", money(r.price)],
["Rabatt (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Preis nach Rabatt", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Endsumme (Ihr Ergebnis)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Wählen Sie, was Sie umrechnen: Länge, Gewicht, Volumen, Temperatur, Fläche oder Geschwindigkeit." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Wählen Sie eine Temperatureinheit: Celsius, Fahrenheit oder Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Wählen Sie eine Von-Einheit und eine Zu-Einheit für " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " ist " + fmtNum(r.converted, 4) + " " + r.to + ". Der Kehrwert ist 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Umrechnet: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Balken zeigt den umgerechneten Wert " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Umrechneter Wert (Ihr Ergebnis)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Umrechnungsfaktor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Umgekehrte Umrechnung", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Packung A Preis" }, { id: "size_a", label: "Packung A Größe" }, { id: "price_b", label: "Packung B Preis" }, { id: "size_b", label: "Packung B Größe" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Packung A ist der bessere Wert";
if (r.ub < r.ua) return "Packung B ist der bessere Wert";
return "Beide Packungen kosten gleich viel";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Packung A spart $" + fmtNum(r.ub - r.ua, 4) + " pro Einheit." :
r.ub < r.ua ? "Packung B spart $" + fmtNum(r.ua - r.ub, 4) + " pro Einheit." : "Beide Packungen kosten pro Einheit gleich viel.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Packung A: $" + fmtNum(r.ua, 4) + " pro Einheit. Packung B: $" + fmtNum(r.ub, 4) + " pro Einheit. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Günstigere Packung: $" + fmtNum(cheaper, 4) + " pro Einheit";
ctx.legendB.textContent = "Teuerste Packung: $" + fmtNum(dearer, 4) + " pro Einheit";
ctx.bar.setAttribute("aria-label", "Balken zeigt den günstigeren Stückpreis gegenüber dem teuersten");
renderTable(ctx.breakBody, [
["Packung A Stückpreis", "$" + fmtNum(r.ua, 4) + " pro Einheit"],
["Packung B Stückpreis", "$" + fmtNum(r.ub, 4) + " pro Einheit"],
["Differenz pro Einheit", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Besserer Wert (Ihr Ergebnis)", verdict]
]);
}
};
