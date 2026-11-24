ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Kwota kredytu" }, { id: "rate", label: "Roczna stopa procentowa" }, { id: "years", label: "Termin kredytu" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Termin kredytu nie może wynosić zero lat." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Twoja miesięczna rata to " + money(r.payment) + ". Przez " + r.years + " " + pluralWord(r.years, "year", "years") + " płacisz " + money(total) + " łącznie, z czego " + money(r.totalInterest) + " to odsetki."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Kwota kredytu: " + money(r.amount);
ctx.legendB.textContent = "Całkowite odsetki: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę kredytu " + money(r.amount) + " z całkowitej zapłaty " + money(total));
var rows = [["Miesięczna rata", money(r.payment)], ["Całkowita zapłata przez " + r.years + " lat", money(total)], ["Całkowite odsetki", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Rok " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Rok " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Rok " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Miesiąc " + m.month + " rata", money(r.payment) + "  (odsetki " + money(m.interest) + ", kapitał " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Wybierz mężczyznę lub kobietę." };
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
cat = v < 6 ? "Tłuszcz niezbędny" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Tłuszcz niezbędny" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Tkanka tłuszczowa około " + fmtNum(r.value, 1) + "% (metoda US Navy). Kategoria: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Twoja tkanka tłuszczowa: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategoria: " + r.category;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tkankę tłuszczową " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Procent tkanki tłuszczowej (Twój wynik)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Masa tłuszczu", fmtNum(r.fatMass, 1) + " kg"],
["Masa beztłuszczowa", fmtNum(r.leanMass, 1) + " kg"],
["Talia minus szyja", fmtNum(r.waist - r.neck, 2) + "  cm"],
["Height", fmtNum(r.height, 2) + "  cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Miesięczny dochód" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Potrzeby " + money(r.needs) + ", Zachcianki " + money(r.wants) + ", Oszczędności " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% na potrzeby, 30% na zachcianki i 20% na oszczędności, z " + money(r.income) + "  miesięcznie po opodatkowaniu."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Potrzeby (50%): " + money(r.needs);
ctx.legendB.textContent = "Zachcianki (30%) i oszczędności (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący potrzeby na poziomie 50% dochodu");
renderTable(ctx.breakBody, [
["Miesięczny dochód po opodatkowaniu", money(r.income)],
["Potrzeby (50%)", money(r.needs)],
["Zachcianki (30%)", money(r.wants)],
["Oszczędności (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo karty" }, { id: "rate", label: "Roczna stopa procentowa" }, { id: "payment", label: "Miesięczna rata" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Miesięczna rata musi być większa niż $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Twoja rata " + money(r.values.payment) + " nie pokrywa miesięcznych odsetek w wysokości " + money(firstInterest) + ", więc saldo nigdy nie spada." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " miesięcy, " + money(r.interest) + " odsetki"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Całkowita zapłata " + money(r.totalPaid) + " przez " + r.months + " miesięcy. Odsetki w pierwszym miesiącu " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Saldo karty: " + money(r.balance);
ctx.legendB.textContent = "Całkowite odsetki: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący saldo karty " + money(r.balance) + " z całkowitej zapłaty " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Miesiące do spłaty karty", r.months + " miesięcy"],
["Całkowita zapłata", money(r.totalPaid)],
["Całkowite odsetki (Twój wynik)", money(r.interest)],
["Odsetki w pierwszym miesiącu", money(r.firstInterest)],
["Ostatnia rata", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Kurs wymiany" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + "  przy kursie " + fmtNum(r.rate, 2) + "  przelicza się na " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Kwota: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Przeliczona kwota: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę " + fmtNum(r.amount, 2) + "  wobec przeliczonej kwoty " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Kwota do przeliczenia", fmtNum(r.amount, 2)],
["Kurs wymiany (wpisany przez Ciebie)", fmtNum(r.rate, 2)],
["Przeliczona kwota (Twój wynik)", fmtNum(r.converted, 2)],
["Kurs odwrotny", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Ta sama kwota przy kursie 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Całkowita miesięczna rata" }, { id: "balance1", label: "Saldo Długu 1" }, { id: "rate1", label: "Roczna stopa Długu 1" }, { id: "balance2", label: "Saldo Długu 2" }, { id: "rate2", label: "Roczna stopa Długu 2" }, { id: "balance3", label: "Saldo Długu 3" }, { id: "rate3", label: "Roczna stopa Długu 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Miesięczna rata musi być większa niż $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Dług " + i });
});
if (!debts.length) return { state: "invalid", message: "Dodaj co najmniej jeden dług o saldzie powyżej $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Twoja rata " + money(r.values.payment) + " nie pokrywa miesięcznych odsetek w wysokości " + money(firstInterest) + ", więc długi nigdy nie spadają." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Ta rata nigdy nie spłaca długów." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Kula śnieżna: " + r.snow.months + " miesięcy, " + money(r.snow.interest) + " odsetki. Lawina: " + r.aval.months + " miesięcy, " + money(r.aval.interest) + " odsetki.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Całkowity dług " + money(r.total) + ". Kolejność kuli śnieżnej: " + r.snowOrder + ". Kolejność lawiny: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Całkowity dług: " + money(r.total);
ctx.legendB.textContent = "Odsetki lawiny: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący całkowity dług " + money(r.total) + " poza długiem plus odsetki lawiny");
renderTable(ctx.breakBody, [
["Całkowity dług", money(r.total)],
["Miesięczna rata", money(r.payment)],
["Miesiące kuli śnieżnej", r.snow.months + " miesięcy"],
["Odsetki kuli śnieżnej", money(r.snow.interest)],
["Miesiące lawiny", r.aval.months + " miesięcy"],
["Odsetki lawiny", money(r.aval.interest)],
["Kolejność kuli śnieżnej", r.snowOrder],
["Kolejność lawiny", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Cena domu" }, { id: "percent", label: "Procent depozytu", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Depozyt " + money(r.deposit) + " na " + money(r.price) + " dom zostawia kredyt w wysokości " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Depozyt: " + money(r.deposit);
ctx.legendB.textContent = "Pozostały kredyt do pożyczenia: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący depozyt " + money(r.deposit) + " z ceny domu " + money(r.price));
renderTable(ctx.breakBody, [
["Cena domu", money(r.price)],
["Procent depozytu", fmtNum(r.percent, 2) + "%"],
["Depozyt (Twój wynik)", money(r.deposit)],
["Pozostały kredyt do pożyczenia", money(r.loan)],
["Depozyt przy 5%", money(r.price * 0.05)],
["Depozyt przy 10%", money(r.price * 0.10)],
["Depozyt przy 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Mile przejechane w roku" }, { id: "mpg", label: "Mile na galon" }, { id: "fuel_price", label: "Cena benzyny za galon" }, { id: "kwh_per_mile", label: "kWh zużyte na milę" }, { id: "elec_price", label: "Cena prądu za kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzyna: " + money(r.petrol) + "  rocznie, Elektryczność: " + money(r.ev) + "  rocznie"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Przy 0 milach rocznie, oba kosztują $0.00 rocznie.";
else if (r.petrol < r.ev) sentence = "Koszty benzyny " + money(diff) + " mniej rocznie. Benzyna to " + money(r.petrol / r.miles) + " za milę; elektryczność to " + money(r.ev / r.miles) + " za milę.";
else if (r.ev < r.petrol) sentence = "Koszty elektryczności " + money(diff) + " mniej rocznie. Benzyna to " + money(r.petrol / r.miles) + " za milę; elektryczność to " + money(r.ev / r.miles) + " za milę.";
else sentence = "Oba kosztują tyle samo rocznie.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzyna: " + money(r.petrol) + "  rocznie";
ctx.legendB.textContent = "Elektryczność: " + money(r.ev) + "  rocznie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tańszy roczny koszt wobec najdroższego");
renderTable(ctx.breakBody, [
["Koszt benzyny rocznie", money(r.petrol)],
["Koszt elektryczności rocznie", money(r.ev)],
["Różnica rocznie", money(diff)],
["Koszt benzyny na milę", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Koszt elektryczności na milę", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurs " + i + "  godzin kredytowych", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurs " + i + " ocena musi być A, B, C, D lub F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurs " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurs " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Dodaj co najmniej jeden kurs z oceną i kredytami." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Suma punktów ocen " + fmtNum(r.totalPoints, 2) + " przez " + r.totalCredits + "  kredytów."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Twoja średnia ocen: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Góra skali: 4.00";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący średnią ocen " + fmtNum(r.gpa, 2) + " z 4.00");
var rows = [["Suma kredytów", "" + r.totalCredits], ["Suma punktów ocen", fmtNum(r.totalPoints, 2)], ["Średnia ocen (Twój wynik)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurs " + (i + 1) + " (" + c.grade + ", " + c.credits + "  kredytów)", fmtNum(c.points, 2) + " punktów"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Roczny dochód" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Inne miesięczne spłaty długów" }, { id: "rate", label: "Stopa kredytu hipotecznego" }, { id: "years", label: "Termin kredytu hipotecznego" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Termin kredytu hipotecznego nie może wynosić zero lat." };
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
sentenceText: "Największa miesięczna rata " + money(r.payment) + " wspiera kredyt w wysokości " + money(r.loan) + "; z Twoim " + money(r.deposit) + " depozytu najwyższa cena to " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Największy kredyt: " + money(r.loan);
ctx.legendB.textContent = "Depozyt: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący największy kredyt " + money(r.loan) + " z najwyższej ceny " + money(r.price));
renderTable(ctx.breakBody, [
["Miesięczny dochód", money(r.income / 12)],
["28% miesięcznego dochodu", money(r.income / 12 * 0.28)],
["Największa miesięczna rata (po długach)", money(r.payment)],
["Największy kredyt", money(r.loan)],
["Deposit", money(r.deposit)],
["Najwyższa cena domu", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Wybierz mężczyznę lub kobietę." };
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
sentenceText: "Zdrowy zakres " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Idealna waga Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Zdrowy zakres: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Idealna waga Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący idealną wagę Devine w zdrowym zakresie");
renderTable(ctx.breakBody, [
["Najniższa zdrowa waga", fmtNum(r.low, 1) + " kg"],
["Najwyższa zdrowa waga", fmtNum(r.high, 1) + " kg"],
["Najniższa zdrowa waga", fmtNum(r.low * 2.20462, 1) + " lb"],
["Najwyższa zdrowa waga", fmtNum(r.high * 2.20462, 1) + " lb"],
["Idealna waga Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Roczna stopa inflacji" }]);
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
sentenceText: r.amount === 0 ? "Kwota $0.00 pozostaje $0.00, niezależnie od stopy." :
money(r.amount) + " z " + r.years + " lat temu przy " + fmtNum(r.rate, 2) + "% rocznie to " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Przeszła kwota: " + money(r.amount);
ctx.legendB.textContent = "Dzisiejsza kwota: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący przeszłą kwotę " + money(r.amount) + " z dzisiejszej kwoty " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Kwota w przeszłym roku", money(r.amount)],
["Kwota w dzisiejszych pieniądzach (Twój wynik)", money(r.adjusted)],
["Wzrost w dolarach", money(rise)],
["Wzrost w procentach", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Ta sama kwota przy 2% rocznie", money(r.amount * Math.pow(1.02, r.years))],
["Ta sama kwota przy 5% rocznie", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Kwota Kredytu A" }, { id: "rate_a", label: "Stopa Kredytu A" }, { id: "years_a", label: "Termin Kredytu A" }, { id: "amount_b", label: "Kwota Kredytu B" }, { id: "rate_b", label: "Stopa Kredytu B" }, { id: "years_b", label: "Termin Kredytu B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Termin kredytu nie może wynosić zero lat." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Kredyt A kosztuje " + money(r.ib - r.ia) + " mniej całkowitych odsetek";
if (r.ib < r.ia) return "Kredyt A kosztuje " + money(r.ia - r.ib) + " więcej całkowitych odsetek";
return "Oba kredyty kosztują tyle samo całkowitych odsetek";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kredyt A: " + money(r.pa) + "  miesięcznie, " + money(r.ia) + " odsetki. Kredyt B: " + money(r.pb) + "  miesięcznie, " + money(r.ib) + " odsetki."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Odsetki tańszego kredytu: " + money(cheaper);
ctx.legendB.textContent = "Odsetki najdroższego kredytu: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tańsze całkowite odsetki " + money(cheaper) + "  wobec najdroższego " + money(dearer));
renderTable(ctx.breakBody, [
["Miesięczna rata Kredytu A", money(r.pa)],
["Całkowite odsetki Kredytu A", money(r.ia)],
["Całkowita zapłata Kredytu A", money(r.ta)],
["Miesięczna rata Kredytu B", money(r.pb)],
["Całkowite odsetki Kredytu B", money(r.ib)],
["Całkowita zapłata Kredytu B", money(r.tb)],
["Różnica całkowitych odsetek", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Dzienne kalorie" },
{ id: "protein", label: "Procent białka", max: 100 },
{ id: "carbs", label: "Procent węglowodanów", max: 100 },
{ id: "fat", label: "Procent tłuszczu", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Białko " + r.protein + " g, Węglowodany " + r.carbs + " g, Tłuszcz " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Białko daje " + kcalP + "  kalorii, węglowodany " + kcalC + "  i tłuszcz " + kcalF + ", z zaokrąglonych gramów."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Kalorie z białka: " + kcalP;
ctx.legendB.textContent = "Kalorie z węglowodanów i tłuszczu: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kalorie z białka z całości");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + "  kalorii)"],
["Carbs", r.carbs + " g (" + kcalC + "  kalorii)"],
["Fat", r.fat + " g (" + kcalF + "  kalorii)"],
["Suma z zaokrąglonych gramów", total + "  kalorie"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/milę"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Prędkość " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) przez " + fmtNum(r.distance, 2) + " km w " + fmtNum(r.time, 2) + " minut."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo na km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo na milę: " + fmtPace(r.perMile) + " min/milę";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący prędkość " + fmtNum(kmh, 2) + " km/h z 20 km/h");
renderTable(ctx.breakBody, [
["Tempo na kilometr", fmtPace(r.perKm) + " min/km"],
["Tempo na milę", fmtPace(r.perMile) + " min/milę"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minut"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Wybierz prawidłową datę pierwszego dnia ostatniej miesiączki." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Ostatnia miesiączka nie może rozpocząć się w przyszłości." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Po terminie" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "To jest 40 tygodni od pierwszego dnia ostatniej miesiączki. Jesteś około " + r.weeks + " tygodni ciąży dziś."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Tygodnie ciąży: " + r.weeks;
ctx.legendB.textContent = "Pełna ciąża: 40 tygodni";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący " + r.weeks + " tygodni z 40");
renderTable(ctx.breakBody, [
["Szacowany termin porodu (Twój wynik)", fmtDate(r.due)],
["Tydzień ciąży", r.weeks + " tygodni"],
["Trimester", r.trimester],
["Pierwszy dzień ostatniej miesiączki", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo kredytu" }, { id: "current_rate", label: "Bieżąca stopa" }, { id: "new_rate", label: "Nowa stopa" }, { id: "years", label: "Nowy termin kredytu" }, { id: "costs", label: "Opłaty za refinansowanie" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Nowy termin kredytu nie może wynosić zero lat." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Zaoszczędź " + money(r.saving) + "  miesięcznie";
if (r.saving < 0) return "Koszty " + money(-r.saving) + " więcej miesięcznie";
return "Brak zmiany miesięcznej raty";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Stara rata " + money(r.oldPayment) + ", nowa rata " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " opłaty zwracają się w " + r.breakEven + " miesięcy." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Raty są takie same.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Miesięczna oszczędność: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Stara miesięczna rata: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący miesięczną oszczędność " + money(Math.max(0, r.saving)) + "  wobec starej raty " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Stara miesięczna rata", money(r.oldPayment)],
["Nowa miesięczna rata", money(r.newPayment)],
["Miesięczna oszczędność (Twój wynik)", money(r.saving)],
["Opłaty za refinansowanie", money(r.costs)],
["Miesiąc opłacalności", r.breakEven !== null ? r.breakEven + " miesięcy" : "Brak miesiąca opłacalności"],
["Oszczędność przez cały termin (po opłatach)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Miesięczny czynsz" }, { id: "price", label: "Cena domu" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Stopa kredytu hipotecznego" }, { id: "years", label: "Lata do porównania" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Liczba lat nie może wynosić zero." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Depozyt nie może być większy niż cena domu." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Zakup jest tańszy o " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Wynajem jest tańszy o " + money(r.buying - r.renting);
return "Oba kosztują tyle samo";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Koszty zakupu " + money(r.buying) + " przez " + r.years + " lat; wynajem kosztuje " + money(r.renting) + ". " +
(r.breakEven !== null ? "Dwie sumy spotykają się po około " + fmtNum(r.breakEven, 2) + " lat." : "Czynsz jest poniżej miesięcznej raty kredytu hipotecznego, więc obie sumy nigdy się nie spotykają.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Suma tańszego wyboru: " + money(cheaper);
ctx.legendB.textContent = "Suma najdroższego wyboru: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tańszą sumę " + money(cheaper) + "  wobec najdroższej sumy " + money(dearer));
renderTable(ctx.breakBody, [
["Miesięczna rata kredytu hipotecznego (30-letni termin)", money(r.payment)],
["Całkowity koszt zakupu przez " + r.years + " lat", money(r.buying)],
["Całkowity koszt wynajmu przez " + r.years + " lat", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Rok opłacalności", r.breakEven !== null ? "Około " + fmtNum(r.breakEven, 2) + " lat" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Procent rabatu", max: 100 },
{ id: "tax", label: "Procent podatkowy", max: 100 },
{ id: "tip", label: "Procent napiwku", max: 100 }]);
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
sentenceText: "Po " + money(r.discountAmount) + " rabatu, " + money(r.taxAmount) + " podatek i " + money(r.tipAmount) + " napiwek, suma to " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Końcowa suma: " + money(r.total);
ctx.legendB.textContent = "Cena przed rabatem: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący końcową sumę " + money(r.total) + "  wobec ceny początkowej " + money(r.price));
renderTable(ctx.breakBody, [
["Cena przed rabatem", money(r.price)],
["Rabat (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Cena po rabacie", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Końcowa suma (Twój wynik)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Wybierz, co przeliczasz: długość, wagę, objętość, temperaturę, powierzchnię lub prędkość." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Wybierz jednostkę temperatury: Celsjusz, Fahrenheit lub Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Wybierz jednostkę początkową i jednostkę docelową dla " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " do " + fmtNum(r.converted, 4) + " " + r.to + ". Odwrotność to 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Przeliczone: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Oryginał: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący przeliczoną wartość " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Przeliczona wartość (Twój wynik)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Współczynnik konwersji", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Przeliczenie odwrotne", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Cena Opakowania A" }, { id: "size_a", label: "Rozmiar Opakowania A" }, { id: "price_b", label: "Cena Opakowania B" }, { id: "size_b", label: "Rozmiar Opakowania B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Opakowanie A to lepsza wartość";
if (r.ub < r.ua) return "Opakowanie B to lepsza wartość";
return "Oba opakowania kosztują tyle samo";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Opakowanie A oszczędza $" + fmtNum(r.ub - r.ua, 4) + " za jednostkę." :
r.ub < r.ua ? "Opakowanie B oszczędza $" + fmtNum(r.ua - r.ub, 4) + " za jednostkę." : "Oba opakowania kosztują tyle samo za jednostkę.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Opakowanie A: $" + fmtNum(r.ua, 4) + " za jednostkę. Opakowanie B: $" + fmtNum(r.ub, 4) + " za jednostkę. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Tańsze opakowanie: $" + fmtNum(cheaper, 4) + " za jednostkę";
ctx.legendB.textContent = "Najdroższe opakowanie: $" + fmtNum(dearer, 4) + " za jednostkę";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący tańszą cenę jednostkową wobec najdroższej");
renderTable(ctx.breakBody, [
["Cena jednostkowa Opakowania A", "$" + fmtNum(r.ua, 4) + " za jednostkę"],
["Cena jednostkowa Opakowania B", "$" + fmtNum(r.ub, 4) + " za jednostkę"],
["Różnica za jednostkę", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Lepsza wartość (Twój wynik)", verdict]
]);
}
};
