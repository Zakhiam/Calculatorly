ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Lånebeløp" }, { id: "rate", label: "Årlig rente" }, { id: "years", label: "Lånetid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Lånetiden kan ikke være null år." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Din månedlige betaling er " + money(r.payment) + ". Over " + r.years + " " + pluralWord(r.years, "year", "years") + " du betaler " + money(total) + " totalt, hvorav " + money(r.totalInterest) + " er renter."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Lånebeløp: " + money(r.amount);
ctx.legendB.textContent = "Totale renter: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Søyle som viser lånebeløpet " + money(r.amount) + " av totalt betalt " + money(total));
var rows = [["Månedlig betaling", money(r.payment)], ["Totalt betalt over " + r.years + " år", money(total)], ["Total rente", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["år " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["år " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["år " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Måned " + m.month + " betaling", money(r.payment) + " (renter " + money(m.interest) + ", rektor " + money(m.principal) + ", balanse " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Velg mann eller kvinne." };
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
cat = v < 6 ? "Essensielt fett" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essensielt fett" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Kroppsfett ca " + fmtNum(r.value, 1) + "% (US Navy-metoden). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Kroppsfettet ditt: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Søyle som viser kroppsfett " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Kroppsfettprosent (resultatet ditt)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Fettmasse", fmtNum(r.fatMass, 1) + " kg"],
["Mager masse", fmtNum(r.leanMass, 1) + " kg"],
["Midje minus hals", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Månedlig inntekt" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Behov " + money(r.needs) + ", ønsker " + money(r.wants) + ", Sparing " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% for behov, 30% for ønsker og 20% for sparing, fra " + money(r.income) + " en måned etter skatt."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Behov (50%): " + money(r.needs);
ctx.legendB.textContent = "Ønsker (30%) og sparing (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Søyle som viser behov på 50 % av inntekten");
renderTable(ctx.breakBody, [
["Månedlig inntekt etter skatt", money(r.income)],
["Behov (50 %)", money(r.needs)],
["ønsker (30 %)", money(r.wants)],
["Besparelser (20 %)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kortsaldo" }, { id: "rate", label: "Årlig rente" }, { id: "payment", label: "Månedlig betaling" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Den månedlige betalingen må være mer enn $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Din betaling av " + money(r.values.payment) + " dekker ikke den månedlige renten på " + money(firstInterest) + ", så balansen faller aldri." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " måneder, " + money(r.interest) + " renter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Totalt betalt " + money(r.totalPaid) + " over " + r.months + " måneder. Første måneds rente " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kortsaldo: " + money(r.balance);
ctx.legendB.textContent = "Totale renter: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Søyle som viser kortsaldoen " + money(r.balance) + " av totalt betalt " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Måneder å fjerne kortet", r.months + " måneder"],
["Totalt betalt", money(r.totalPaid)],
["Totale renter (resultatet ditt)", money(r.interest)],
["Første måneds rente", money(r.firstInterest)],
["Siste betaling", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Valutakurs" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " med en hastighet på " + fmtNum(r.rate, 2) + " konverterer til " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Beløp: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Konvertert beløp: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Søyle som viser beløpet " + fmtNum(r.amount, 2) + " mot det konverterte beløpet " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Beløp som skal konverteres", fmtNum(r.amount, 2)],
["Valutakurs (skrives inn av deg)", fmtNum(r.rate, 2)],
["Konvertert beløp (resultatet ditt)", fmtNum(r.converted, 2)],
["Omvendt rate", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Samme beløp med en hastighet på 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Total månedlig betaling" }, { id: "balance1", label: "Gjeld 1 saldo" }, { id: "rate1", label: "Gjeld 1 årsrente" }, { id: "balance2", label: "Gjeld 2 saldo" }, { id: "rate2", label: "Gjeld 2 årsrente" }, { id: "balance3", label: "Gjeld 3 saldo" }, { id: "rate3", label: "Gjeld 3 årsrente" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Den månedlige betalingen må være mer enn $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Gjeld " + i });
});
if (!debts.length) return { state: "invalid", message: "Legg til minst én gjeld med en saldo over $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Din betaling av " + money(r.values.payment) + " dekker ikke den månedlige renten på " + money(firstInterest) + ", så gjelden faller aldri." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Denne betalingen sletter aldri gjelden." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snøball: " + r.snow.months + " måneder, " + money(r.snow.interest) + " renter. Avalanche: " + r.aval.months + " måneder, " + money(r.aval.interest) + " renter.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total gjeld " + money(r.total) + ". Snøballrekkefølge: " + r.snowOrder + ". Avalanche-rekkefølge: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Total gjeld: " + money(r.total);
ctx.legendB.textContent = "Avalanche-renter: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Søyle som viser total gjeld " + money(r.total) + " ute av gjeld pluss skredrenter");
renderTable(ctx.breakBody, [
["Total gjeld", money(r.total)],
["Månedlig betaling", money(r.payment)],
["Snøball måneder", r.snow.months + " måneder"],
["Snøballrenter", money(r.snow.interest)],
["Avalanche-måneder", r.aval.months + " måneder"],
["Avalanche-renter", money(r.aval.interest)],
["Snøballordre", r.snowOrder],
["Avalanche-rekkefølge", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Boligpris" }, { id: "percent", label: "Egenkapitalprosent", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Egenkapital " + money(r.deposit) + " på en " + money(r.price) + " hjem etterlater et lån på " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Egenkapital: " + money(r.deposit);
ctx.legendB.textContent = "Lån igjen å låne: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Søyle som viser egenkapitalen " + money(r.deposit) + " ut av boligprisen " + money(r.price));
renderTable(ctx.breakBody, [
["Boligpris", money(r.price)],
["Egenkapitalprosent", fmtNum(r.percent, 2) + "%"],
["Egenkapital (resultatet ditt)", money(r.deposit)],
["Lån igjen å låne", money(r.loan)],
["Egenkapital på 5 %", money(r.price * 0.05)],
["Egenkapital på 10 %", money(r.price * 0.10)],
["Egenkapital på 20 %", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Kjørt mil på ett år" }, { id: "mpg", label: "Miles per gallon" }, { id: "fuel_price", label: "Bensinpris per gallon" }, { id: "kwh_per_mile", label: "kWh brukt per mil" }, { id: "elec_price", label: "Strømpris per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Bensin: " + money(r.petrol) + " et år, elektrisk: " + money(r.ev) + " et år"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Med 0 miles i året koster begge $0.00 i året.";
else if (r.petrol < r.ev) sentence = "Bensinkostnader " + money(diff) + " mindre i året. Bensin er " + money(r.petrol / r.miles) + " per mil; elektrisk er " + money(r.ev / r.miles) + " per mil.";
else if (r.ev < r.petrol) sentence = "Elektriske kostnader " + money(diff) + " mindre i året. Bensin er " + money(r.petrol / r.miles) + " per mil; elektrisk er " + money(r.ev / r.miles) + " per mil.";
else sentence = "Begge koster det samme i året.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Bensin: " + money(r.petrol) + " et år";
ctx.legendB.textContent = "Elektrisk: " + money(r.ev) + " et år";
ctx.bar.setAttribute("aria-label", "Søyle som viser den billigere årlige kostnaden mot de dyreste");
renderTable(ctx.breakBody, [
["Bensinkostnad per år", money(r.petrol)],
["Elektrisk kostnad per år", money(r.ev)],
["Forskjell per år", money(diff)],
["Bensinkostnad per mil", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Elektrisk kostnad per mil", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurs " + i + " kreditttimer", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurs " + i + " karakter må være A, B, C, D eller F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurs " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurs " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Legg til minst ett emne med karakter og studiepoeng." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Totalt karakterpoeng " + fmtNum(r.totalPoints, 2) + " over " + r.totalCredits + " studiepoeng."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Din GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Toppen av skalaen: 4.00";
ctx.bar.setAttribute("aria-label", "Søyle som viser GPA " + fmtNum(r.gpa, 2) + " ut av 4.00");
var rows = [["Totale studiepoeng", "" + r.totalCredits], ["Totalt karakterpoeng", fmtNum(r.totalPoints, 2)], ["GPA (resultatet ditt)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurs " + (i + 1) + " (" + c.grade + ", " + c.credits + " studiepoeng)", fmtNum(c.points, 2) + " poeng"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Årlig inntekt" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Andre månedlige gjeldsbetalinger" }, { id: "rate", label: "Boliglånsrente" }, { id: "years", label: "Pantelånets løpetid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Lånets løpetid kan ikke være null år." };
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
sentenceText: "Største månedlige betaling " + money(r.payment) + " støtter et lån på " + money(r.loan) + "; med din " + money(r.deposit) + " egenkapitalen den høyeste prisen er " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Største lån: " + money(r.loan);
ctx.legendB.textContent = "Egenkapital: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Søyle som viser det største lånet " + money(r.loan) + " ut av den høyeste prisen " + money(r.price));
renderTable(ctx.breakBody, [
["Månedlig inntekt", money(r.income / 12)],
["28 % av månedlig inntekt", money(r.income / 12 * 0.28)],
["Største månedlige betaling (etter gjeld)", money(r.payment)],
["Største lån", money(r.loan)],
["Deposit", money(r.deposit)],
["Høyeste boligpris", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Velg mann eller kvinne." };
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
sentenceText: "Sunn rekkevidde " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Sunn rekkevidde: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Søyle som viser Devines idealvekt innenfor det sunne området");
renderTable(ctx.breakBody, [
["Laveste sunn vekt", fmtNum(r.low, 1) + " kg"],
["Høyeste sunne vekt", fmtNum(r.high, 1) + " kg"],
["Laveste sunn vekt", fmtNum(r.low * 2.20462, 1) + " lb"],
["Høyeste sunne vekt", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine idealvekt", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Årlig inflasjonsrate" }]);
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
sentenceText: r.amount === 0 ? "Et beløp på $0.00 forblir $0.00, uansett kurs." :
money(r.amount) + " fra " + r.years + " år siden kl " + fmtNum(r.rate, 2) + "% i året er " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Tidligere beløp: " + money(r.amount);
ctx.legendB.textContent = "Dagens beløp: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Søyle som viser tidligere beløp " + money(r.amount) + " av dagens beløp " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Beløp det siste året", money(r.amount)],
["Beløp i dagens penger (resultatet ditt)", money(r.adjusted)],
["Økning i dollar", money(rise)],
["Økning i prosent", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Samme beløp på 2 % i året", money(r.amount * Math.pow(1.02, r.years))],
["Samme beløp på 5 % i året", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Lån A beløp" }, { id: "rate_a", label: "Lån A-rente" }, { id: "years_a", label: "Lån A termin" }, { id: "amount_b", label: "Låne B-beløp" }, { id: "rate_b", label: "Lån B-rente" }, { id: "years_b", label: "Lån B løpetid" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "En låneperiode kan ikke være null år." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Lån A koster " + money(r.ib - r.ia) + " mindre i samlet rente";
if (r.ib < r.ia) return "Lån A koster " + money(r.ia - r.ib) + " mer i totale renter";
return "Begge lånene koster det samme i samlet rente";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lån A: " + money(r.pa) + " en måned, " + money(r.ia) + " renter. Lån B: " + money(r.pb) + " en måned, " + money(r.ib) + " renter."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigere lånerenter: " + money(cheaper);
ctx.legendB.textContent = "Kjæreste lånerenter: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Søyle som viser den billigere totale rentene " + money(cheaper) + " mot de kjære " + money(dearer));
renderTable(ctx.breakBody, [
["Lån En månedlig betaling", money(r.pa)],
["Lån En samlet rente", money(r.ia)],
["Lån Totalt betalt", money(r.ta)],
["Lån B månedlig betaling", money(r.pb)],
["Lån B samlet rente", money(r.ib)],
["Lån B totalt betalt", money(r.tb)],
["Forskjell i totale renter", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Daglige kalorier" },
{ id: "protein", label: "Proteinprosent", max: 100 },
{ id: "carbs", label: "Karboprosent", max: 100 },
{ id: "fat", label: "Fettprosent", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, karbohydrater " + r.carbs + " g, fett " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein gir " + kcalP + " kalorier, karbohydrater " + kcalC + " og fett " + kcalF + ", fra de avrundede gram."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Proteinkalorier: " + kcalP;
ctx.legendB.textContent = "Karbohydrater og fettkalorier: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Søyle som viser proteinkalorier av totalen");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalorier)"],
["Carbs", r.carbs + " g (" + kcalC + " kalorier)"],
["Fat", r.fat + " g (" + kcalF + " kalorier)"],
["Totalt fra de avrundede gram", total + " kalorier"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/mil"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Hastighet " + fmtNum(kmh, 2) + " km/t (" + fmtNum(mph, 2) + " mph) over " + fmtNum(r.distance, 2) + " km inn " + fmtNum(r.time, 2) + " minutter."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo per km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo per mil: " + fmtPace(r.perMile) + " min/mil";
ctx.bar.setAttribute("aria-label", "Søyle som viser hastighet " + fmtNum(kmh, 2) + " km/t av 20 km/t");
renderTable(ctx.breakBody, [
["Tempo per kilometer", fmtPace(r.perKm) + " min/km"],
["Tempo per mil", fmtPace(r.perMile) + " min/mil"],
["Speed", fmtNum(kmh, 2) + " km/t"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minutter"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Velg en gyldig dato for den første dagen av siste menstruasjon." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Den siste perioden kan ikke starte i fremtiden." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Etter forfallsdatoen" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Det vil si 40 uker fra første dag i siste menstruasjon. Du er ca " + r.weeks + " gravid uke i dag."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Uker gravid: " + r.weeks;
ctx.legendB.textContent = "Full graviditet: 40 uker";
ctx.bar.setAttribute("aria-label", "Søyle viser " + r.weeks + " uker av 40");
renderTable(ctx.breakBody, [
["Estimert forfallsdato (resultatet ditt)", fmtDate(r.due)],
["Svangerskapsuke", r.weeks + " uker"],
["Trimester", r.trimester],
["Første dag i siste menstruasjon", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Lånebalanse" }, { id: "current_rate", label: "Gjeldende kurs" }, { id: "new_rate", label: "Ny takst" }, { id: "years", label: "Ny låneperiode" }, { id: "costs", label: "Refinansieringsgebyrer" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Den nye lånetiden kan ikke være null år." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Lagre " + money(r.saving) + " en måned";
if (r.saving < 0) return "Kostnader " + money(-r.saving) + " mer i måneden";
return "Ingen endring i månedlig betaling";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Gammel betaling " + money(r.oldPayment) + ", ny betaling " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Den " + money(r.costs) + " avgifter betaler seg inn " + r.breakEven + " måneder." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Betalingene er de samme.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Månedlig sparing: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Gammel månedlig betaling: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Søyle som viser den månedlige sparingen " + money(Math.max(0, r.saving)) + " mot den gamle betalingen " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Gammel månedlig betaling", money(r.oldPayment)],
["Ny månedlig betaling", money(r.newPayment)],
["Månedlig sparing (resultatet ditt)", money(r.saving)],
["Refinansieringsgebyrer", money(r.costs)],
["Break-even måned", r.breakEven !== null ? r.breakEven + " måneder" : "Ingen break-even måned"],
["Sparing over hele perioden (etter gebyrer)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Månedlig leie" }, { id: "price", label: "Boligpris" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Boliglånsrente" }, { id: "years", label: "År å sammenligne" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Antall år kan ikke være null." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Egenkapitalen kan ikke være mer enn boligprisen." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Kjøp er billigere ved " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Leie er billigere ved " + money(r.buying - r.renting);
return "Begge koster det samme";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Kjøpskostnader " + money(r.buying) + " over " + r.years + " år; leiekostnader " + money(r.renting) + ". " +
(r.breakEven !== null ? "De to totalene møtes etter ca " + fmtNum(r.breakEven, 2) + " år." : "Leien er under den månedlige boliglånsbetalingen, så de to summene møtes aldri.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigere valg totalt: " + money(cheaper);
ctx.legendB.textContent = "Kjæreste valg totalt: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Søyle som viser den billigere totalen " + money(cheaper) + " mot den dyreste summen " + money(dearer));
renderTable(ctx.breakBody, [
["Månedlig boliglånsbetaling (30 års løpetid)", money(r.payment)],
["Totale kostnader ved å kjøpe over " + r.years + " år", money(r.buying)],
["Totale kostnader ved å leie over " + r.years + " år", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even år", r.breakEven !== null ? "Om " + fmtNum(r.breakEven, 2) + " år" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Rabattprosent", max: 100 },
{ id: "tax", label: "Skatteprosent", max: 100 },
{ id: "tip", label: "Tipsprosent", max: 100 }]);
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
sentenceText: "Etter en " + money(r.discountAmount) + " rabatt, " + money(r.taxAmount) + " skatt og a " + money(r.tipAmount) + " tips, totalen er " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Endelig totalsum: " + money(r.total);
ctx.legendB.textContent = "Pris før rabatt: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Søyle som viser den endelige totalen " + money(r.total) + " mot startprisen " + money(r.price));
renderTable(ctx.breakBody, [
["Pris før rabatt", money(r.price)],
["rabatt (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Pris etter rabatt", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Endelig totalsum (ditt resultat)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Velg hva du konverterer: lengde, vekt, volum, temperatur, areal eller hastighet." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Velg en temperaturenhet: Celsius, Fahrenheit eller Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Velg en fra enhet og en til enhet for " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " er " + fmtNum(r.converted, 4) + " " + r.to + ". Det motsatte er 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Konvertert: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Søyle som viser den konverterte verdien " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Konvertert verdi (resultatet ditt)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Konverteringsfaktor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Omvendt konvertering", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Pakke A-pris" }, { id: "size_a", label: "Pakke A størrelse" }, { id: "price_b", label: "Pakke B pris" }, { id: "size_b", label: "Pakke B størrelse" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Pakke A er bedre for pengene";
if (r.ub < r.ua) return "Pakke B er bedre for pengene";
return "Begge pakkene koster det samme";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Pakke A sparer $" + fmtNum(r.ub - r.ua, 4) + " per enhet." :
r.ub < r.ua ? "Pakke B sparer $" + fmtNum(r.ua - r.ub, 4) + " per enhet." : "Begge pakkene koster det samme per enhet.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pakke A: $" + fmtNum(r.ua, 4) + " per enhet. Pakke B: $" + fmtNum(r.ub, 4) + " per enhet. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigere pakke: $" + fmtNum(cheaper, 4) + " per enhet";
ctx.legendB.textContent = "Kjæreste pakke: $" + fmtNum(dearer, 4) + " per enhet";
ctx.bar.setAttribute("aria-label", "Søyle som viser den billigere enhetsprisen mot den dyreste");
renderTable(ctx.breakBody, [
["Pakke A enhetspris", "$" + fmtNum(r.ua, 4) + " per enhet"],
["Pakke B enhetspris", "$" + fmtNum(r.ub, 4) + " per enhet"],
["Forskjellen per enhet", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Bedre verdi (resultatet ditt)", verdict]
]);
}
};
