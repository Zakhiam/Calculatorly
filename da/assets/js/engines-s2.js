ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Lånebeløb" }, { id: "rate", label: "Årlig rentesats" }, { id: "years", label: "Låneløbetid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Låneløbetiden kan ikke være nul år." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Din månedlige ydelse er " + money(r.payment) + ". Over " + r.years + " " + pluralWord(r.years, "year", "years") + " du betaler " + money(total) + " i alt, hvoraf " + money(r.totalInterest) + " er renter."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Lånebeløb: " + money(r.amount);
ctx.legendB.textContent = "Samlede renter: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser lånebeløbet " + money(r.amount) + " ud af det samlede betalte beløb " + money(total));
var rows = [["Månedlig ydelse", money(r.payment)], ["Samlet betalt over " + r.years + " år", money(total)], ["Samlede renter", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["År " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["År " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["År " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Måned " + m.month + " ydelse", money(r.payment) + " (renter " + money(m.interest) + ", hovedstol " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Vælg mand eller kvinde." };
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
cat = v < 6 ? "Essentielt fedt" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essentielt fedt" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Kropsfedt omkring " + fmtNum(r.value, 1) + "% (US Navy-metoden). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Dit kropsfedt: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Søjle, der viser kropsfedt " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Kropsfedtprocent (dit resultat)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Fedtmasse", fmtNum(r.fatMass, 1) + " kg"],
["Fedtfri masse", fmtNum(r.leanMass, 1) + " kg"],
["Talje minus hals", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Månedlig indkomst" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Behov " + money(r.needs) + ", Ønsker " + money(r.wants) + ", Opsparing " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% til behov, 30% til ønsker og 20% til opsparing, fra " + money(r.income) + " om måneden efter skat."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Behov (50%): " + money(r.needs);
ctx.legendB.textContent = "Ønsker (30%) og opsparing (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Søjle, der viser behov på 50% af indkomsten");
renderTable(ctx.breakBody, [
["Månedlig indkomst efter skat", money(r.income)],
["Behov (50%)", money(r.needs)],
["Ønsker (30%)", money(r.wants)],
["Opsparing (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kortsaldo" }, { id: "rate", label: "Årlig rentesats" }, { id: "payment", label: "Månedlig ydelse" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Den månedlige ydelse skal være mere end $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Din betaling på " + money(r.values.payment) + " dækker ikke den månedlige rente på " + money(firstInterest) + ", så saldoen aldrig falder." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " måneder, " + money(r.interest) + " renter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Samlet betalt " + money(r.totalPaid) + " over " + r.months + " måneder. Første måneds rente " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kortsaldo: " + money(r.balance);
ctx.legendB.textContent = "Samlede renter: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser kortets saldo " + money(r.balance) + " ud af det samlede betalte beløb " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Måneder til at rydde kortet", r.months + " måneder"],
["Samlet betalt", money(r.totalPaid)],
["Samlede renter (dit resultat)", money(r.interest)],
["Første måneds rente", money(r.firstInterest)],
["Sidste betaling", money(r.lastPayment)]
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
sentenceText: fmtNum(r.amount, 2) + " til en kurs på " + fmtNum(r.rate, 2) + " omregnes til " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Beløb: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Omregnet beløb: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Søjle, der viser beløbet " + fmtNum(r.amount, 2) + " mod det omregnede beløb " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Beløb, der skal omregnes", fmtNum(r.amount, 2)],
["Valutakurs (skrevet af dig)", fmtNum(r.rate, 2)],
["Omregnet beløb (dit resultat)", fmtNum(r.converted, 2)],
["Omvendt kurs", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Samme beløb ved en kurs på 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Samlet månedlig ydelse" }, { id: "balance1", label: "Gæld 1 saldo" }, { id: "rate1", label: "Gæld 1 årlig sats" }, { id: "balance2", label: "Gæld 2 saldo" }, { id: "rate2", label: "Gæld 2 årlig sats" }, { id: "balance3", label: "Gæld 3 saldo" }, { id: "rate3", label: "Gæld 3 årlig sats" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Den månedlige ydelse skal være mere end $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Gæld " + i });
});
if (!debts.length) return { state: "invalid", message: "Tilføj mindst én gældspost med en saldo over $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Din betaling på " + money(r.values.payment) + " dækker ikke den månedlige rente på " + money(firstInterest) + ", så gældsposterne aldrig falder." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Denne betaling rydder aldrig gælden." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snebold: " + r.snow.months + " måneder, " + money(r.snow.interest) + " renter. Lavine: " + r.aval.months + " måneder, " + money(r.aval.interest) + " renter.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Samlet gæld " + money(r.total) + ". Sneboldrækkefølge: " + r.snowOrder + ". Lavinerækkefølge: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Samlet gæld: " + money(r.total);
ctx.legendB.textContent = "Lavinerenter: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den samlede gæld " + money(r.total) + " ude af gæld plus lavinerenter");
renderTable(ctx.breakBody, [
["Samlet gæld", money(r.total)],
["Månedlig ydelse", money(r.payment)],
["Sneboldmåneder", r.snow.months + " måneder"],
["Sneboldrenter", money(r.snow.interest)],
["Lavinemåneder", r.aval.months + " måneder"],
["Lavinerenter", money(r.aval.interest)],
["Sneboldrækkefølge", r.snowOrder],
["Lavinerækkefølge", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Boligpris" }, { id: "percent", label: "Udbetalingsprocent", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Udbetaling " + money(r.deposit) + " på en " + money(r.price) + " hjem giver et lån på " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Udbetaling: " + money(r.deposit);
ctx.legendB.textContent = "Lån tilbage at låne: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Søjle, der viser udbetalingen " + money(r.deposit) + " ud af boligprisen " + money(r.price));
renderTable(ctx.breakBody, [
["Boligpris", money(r.price)],
["Udbetalingsprocent", fmtNum(r.percent, 2) + "%"],
["Udbetaling (dit resultat)", money(r.deposit)],
["Lån tilbage at låne", money(r.loan)],
["Udbetaling ved 5%", money(r.price * 0.05)],
["Udbetaling ved 10%", money(r.price * 0.10)],
["Udbetaling ved 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Miles kørt om året" }, { id: "mpg", label: "Miles pr. gallon" }, { id: "fuel_price", label: "Benzinpris pr. gallon" }, { id: "kwh_per_mile", label: "kWh brugt pr. mile" }, { id: "elec_price", label: "Elpris pr. kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzin: " + money(r.petrol) + " om året, El: " + money(r.ev) + " om året"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Med 0 miles om året koster begge $0.00 om året.";
else if (r.petrol < r.ev) sentence = "Benzin koster " + money(diff) + " mindre om året. Benzin er " + money(r.petrol / r.miles) + " pr. mile; el er " + money(r.ev / r.miles) + " pr. mile.";
else if (r.ev < r.petrol) sentence = "El koster " + money(diff) + " mindre om året. Benzin er " + money(r.petrol / r.miles) + " pr. mile; el er " + money(r.ev / r.miles) + " pr. mile.";
else sentence = "Begge koster det samme om året.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzin: " + money(r.petrol) + " om året";
ctx.legendB.textContent = "El: " + money(r.ev) + " om året";
ctx.bar.setAttribute("aria-label", "Søjle, der viser den billigste årlige omkostning mod den dyreste");
renderTable(ctx.breakBody, [
["Benzinomkostning pr. år", money(r.petrol)],
["Elomkostning pr. år", money(r.ev)],
["Forskel pr. år", money(diff)],
["Benzinomkostning pr. mile", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Elomkostning pr. mile", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kursus " + i + " kurspoint", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kursus " + i + " karakteren skal være A, B, C, D eller F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kursus " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kursus " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Tilføj mindst ét kursus med en karakter og point." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Samlede karakterpoint " + fmtNum(r.totalPoints, 2) + " over " + r.totalCredits + " point."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Din GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Toppen af skalaen: 4.00";
ctx.bar.setAttribute("aria-label", "Søjle, der viser GPA " + fmtNum(r.gpa, 2) + " ud af 4.00");
var rows = [["Samlede point", "" + r.totalCredits], ["Samlede karakterpoint", fmtNum(r.totalPoints, 2)], ["GPA (dit resultat)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kursus " + (i + 1) + " (" + c.grade + ", " + c.credits + " point)", fmtNum(c.points, 2) + " point"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Årlig indkomst" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Andre månedlige gældsbetalinger" }, { id: "rate", label: "Realkreditrente" }, { id: "years", label: "Realkreditløbetid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Realkreditløbetiden kan ikke være nul år." };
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
sentenceText: "Største månedlige ydelse " + money(r.payment) + " kan bære et lån på " + money(r.loan) + "; med din " + money(r.deposit) + " udbetaling er den højeste pris " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Største lån: " + money(r.loan);
ctx.legendB.textContent = "Udbetaling: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det største lån " + money(r.loan) + " ud af den højeste pris " + money(r.price));
renderTable(ctx.breakBody, [
["Månedlig indkomst", money(r.income / 12)],
["28% af månedlig indkomst", money(r.income / 12 * 0.28)],
["Største månedlige ydelse (efter gæld)", money(r.payment)],
["Største lån", money(r.loan)],
["Deposit", money(r.deposit)],
["Højeste boligpris", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Vælg mand eller kvinde." };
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
sentenceText: "Sundt interval " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devines ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Sundt interval: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devines ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Søjle, der viser Devines idealvægt inden for det sunde interval");
renderTable(ctx.breakBody, [
["Laveste sunde vægt", fmtNum(r.low, 1) + " kg"],
["Højeste sunde vægt", fmtNum(r.high, 1) + " kg"],
["Laveste sunde vægt", fmtNum(r.low * 2.20462, 1) + " lb"],
["Højeste sunde vægt", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devines idealvægt", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Årlig inflationsrate" }]);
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
sentenceText: r.amount === 0 ? "Et beløb på $0.00 forbliver $0.00, uanset satsen." :
money(r.amount) + " fra " + r.years + " år siden til " + fmtNum(r.rate, 2) + "% om året er " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Tidligere beløb: " + money(r.amount);
ctx.legendB.textContent = "Dagens beløb: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det tidligere beløb " + money(r.amount) + " ud af nutidens beløb " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Beløb i det tidligere år", money(r.amount)],
["Beløb i nutidens penge (dit resultat)", money(r.adjusted)],
["Stigning i dollar", money(rise)],
["Stigning i procent", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Samme beløb ved 2% om året", money(r.amount * Math.pow(1.02, r.years))],
["Samme beløb ved 5% om året", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Lån A beløb" }, { id: "rate_a", label: "Lån A sats" }, { id: "years_a", label: "Lån A løbetid" }, { id: "amount_b", label: "Lån B beløb" }, { id: "rate_b", label: "Lån B sats" }, { id: "years_b", label: "Lån B løbetid" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "En låneløbetid kan ikke være nul år." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Lån A koster " + money(r.ib - r.ia) + " mindre i samlede renter";
if (r.ib < r.ia) return "Lån A koster " + money(r.ia - r.ib) + " mere i samlede renter";
return "Begge lån koster det samme i samlede renter";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lån A: " + money(r.pa) + " om måneden, " + money(r.ia) + " renter. Lån B: " + money(r.pb) + " om måneden, " + money(r.ib) + " renter."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigste lånerente: " + money(cheaper);
ctx.legendB.textContent = "Dyreste lånerente: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den billigste samlede rente " + money(cheaper) + " mod det dyreste " + money(dearer));
renderTable(ctx.breakBody, [
["Lån A månedlig ydelse", money(r.pa)],
["Lån A samlede renter", money(r.ia)],
["Lån A samlet betalt", money(r.ta)],
["Lån B månedlig ydelse", money(r.pb)],
["Lån B samlede renter", money(r.ib)],
["Lån B samlet betalt", money(r.tb)],
["Forskel i samlede renter", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Daglige kalorier" },
{ id: "protein", label: "Proteinprocent", max: 100 },
{ id: "carbs", label: "Kulhydratprocent", max: 100 },
{ id: "fat", label: "Fedtprocent", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Kulhydrater " + r.carbs + " g, Fedt " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein giver " + kcalP + " kalorier, kulhydrater " + kcalC + " og fedt " + kcalF + ", fra de afrundede gram."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Proteinkalorier: " + kcalP;
ctx.legendB.textContent = "Kulhydrat- og fedtkalorier: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Søjle, der viser proteinkalorier ud af totalen");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalorier)"],
["Carbs", r.carbs + " g (" + kcalC + " kalorier)"],
["Fat", r.fat + " g (" + kcalF + " kalorier)"],
["Total fra de afrundede gram", total + " kalorier"]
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
sentenceText: "Hastighed " + fmtNum(kmh, 2) + " km/t (" + fmtNum(mph, 2) + " mph) over " + fmtNum(r.distance, 2) + " km på " + fmtNum(r.time, 2) + " minutter."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo pr. km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo pr. mile: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "Søjle, der viser hastighed " + fmtNum(kmh, 2) + " km/t ud af 20 km/t");
renderTable(ctx.breakBody, [
["Tempo pr. kilometer", fmtPace(r.perKm) + " min/km"],
["Tempo pr. mile", fmtPace(r.perMile) + " min/mile"],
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
if (!lmp) return { state: "invalid", message: "Vælg en gyldig dato for den første dag i din sidste menstruation." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Den sidste menstruation kan ikke starte i fremtiden." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Forbi forfaldsdatoen" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Det er 40 uger fra den første dag i den sidste menstruation. Du er omkring " + r.weeks + " uger gravid i dag."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Uger gravid: " + r.weeks;
ctx.legendB.textContent = "Fuld graviditet: 40 uger";
ctx.bar.setAttribute("aria-label", "Søjle, der viser " + r.weeks + " uger ud af 40");
renderTable(ctx.breakBody, [
["Estimeret terminsdato (dit resultat)", fmtDate(r.due)],
["Graviditetsuge", r.weeks + " uger"],
["Trimester", r.trimester],
["Første dag i sidste menstruation", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Lånesaldo" }, { id: "current_rate", label: "Nuværende sats" }, { id: "new_rate", label: "Ny sats" }, { id: "years", label: "Ny låneløbetid" }, { id: "costs", label: "Refinansieringsgebyrer" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Den nye låneløbetid kan ikke være nul år." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Spar " + money(r.saving) + " om måneden";
if (r.saving < 0) return "Omkostninger " + money(-r.saving) + " mere om måneden";
return "Ingen ændring i den månedlige ydelse";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Gammel ydelse " + money(r.oldPayment) + ", ny ydelse " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Den " + money(r.costs) + " gebyrer betaler sig selv på " + r.breakEven + " måneder." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Betalingerne er de samme.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Månedlig besparelse: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Gammel månedlig ydelse: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den månedlige besparelse " + money(Math.max(0, r.saving)) + " mod den gamle ydelse " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Gammel månedlig ydelse", money(r.oldPayment)],
["Ny månedlig ydelse", money(r.newPayment)],
["Månedlig besparelse (dit resultat)", money(r.saving)],
["Refinansieringsgebyrer", money(r.costs)],
["Break-even-måned", r.breakEven !== null ? r.breakEven + " måneder" : "Ingen break-even-måned"],
["Besparelse over hele løbetiden (efter gebyrer)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Månedlig leje" }, { id: "price", label: "Boligpris" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Realkreditrente" }, { id: "years", label: "År at sammenligne" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Antallet af år kan ikke være nul." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Udbetalingen kan ikke være større end boligprisen." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Køb er billigere med " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Leje er billigere med " + money(r.buying - r.renting);
return "Begge koster det samme";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Køb koster " + money(r.buying) + " over " + r.years + " år; leje koster " + money(r.renting) + ". " +
(r.breakEven !== null ? "De to totaler mødes efter omkring " + fmtNum(r.breakEven, 2) + " år." : "Lejen er under den månedlige realkreditbetaling, så de to totaler mødes aldrig.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigste valgs total: " + money(cheaper);
ctx.legendB.textContent = "Dyreste valgs total: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den billigste total " + money(cheaper) + " mod den dyreste total " + money(dearer));
renderTable(ctx.breakBody, [
["Månedlig realkreditbetaling (30-årig løbetid)", money(r.payment)],
["Samlet omkostning ved køb over " + r.years + " år", money(r.buying)],
["Samlet omkostning ved leje over " + r.years + " år", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even-år", r.breakEven !== null ? "Omkring " + fmtNum(r.breakEven, 2) + " år" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Rabatprocent", max: 100 },
{ id: "tax", label: "Skatteprocent", max: 100 },
{ id: "tip", label: "Drikkepengeprocent", max: 100 }]);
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
sentenceText: "Efter en " + money(r.discountAmount) + " rabat, " + money(r.taxAmount) + " skat og en " + money(r.tipAmount) + " drikkepenge, totalen er " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Endelig total: " + money(r.total);
ctx.legendB.textContent = "Pris før rabat: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Søjle, der viser den endelige total " + money(r.total) + " mod startprisen " + money(r.price));
renderTable(ctx.breakBody, [
["Pris før rabat", money(r.price)],
["Rabat (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Pris efter rabat", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Endelig total (dit resultat)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Vælg, hvad du omregner: længde, vægt, volumen, temperatur, areal eller hastighed." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Vælg en temperaturenhed: Celsius, Fahrenheit eller Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Vælg en fra-enhed og en til-enhed for " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " er " + fmtNum(r.converted, 4) + " " + r.to + ". Det omvendte er 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Omregnet: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Oprindelig: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Søjle, der viser den omregnede værdi " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Omregnet værdi (dit resultat)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Omregningsfaktor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Omvendt omregning", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Pakke A pris" }, { id: "size_a", label: "Pakke A størrelse" }, { id: "price_b", label: "Pakke B pris" }, { id: "size_b", label: "Pakke B størrelse" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Pakke A er bedre værdi";
if (r.ub < r.ua) return "Pakke B er bedre værdi";
return "Begge pakker koster det samme";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Pakke A sparer $" + fmtNum(r.ub - r.ua, 4) + " pr. enhed." :
r.ub < r.ua ? "Pakke B sparer $" + fmtNum(r.ua - r.ub, 4) + " pr. enhed." : "Begge pakker koster det samme pr. enhed.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pakke A: $" + fmtNum(r.ua, 4) + " pr. enhed. Pakke B: $" + fmtNum(r.ub, 4) + " pr. enhed. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigste pakke: $" + fmtNum(cheaper, 4) + " pr. enhed";
ctx.legendB.textContent = "Dyreste pakke: $" + fmtNum(dearer, 4) + " pr. enhed";
ctx.bar.setAttribute("aria-label", "Søjle, der viser den billigste stykpris mod den dyreste");
renderTable(ctx.breakBody, [
["Pakke A stykpris", "$" + fmtNum(r.ua, 4) + " pr. enhed"],
["Pakke B stykpris", "$" + fmtNum(r.ub, 4) + " pr. enhed"],
["Forskel pr. enhed", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Bedre værdi (dit resultat)", verdict]
]);
}
};
