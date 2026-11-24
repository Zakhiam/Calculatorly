ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Lånebelopp" }, { id: "rate", label: "Årlig ränta" }, { id: "years", label: "Lånelöptid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Lånelöptiden kan inte vara noll år." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Din månadsbetalning är " + money(r.payment) + ". Över " + r.years + " " + pluralWord(r.years, "year", "years") + " du betalar " + money(total) + " totalt, varav " + money(r.totalInterest) + " är ränta."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Lånebelopp: " + money(r.amount);
ctx.legendB.textContent = "Total ränta: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Stapel som visar lånebeloppet " + money(r.amount) + " av totalen som betalats " + money(total));
var rows = [["Månadsbetalning", money(r.payment)], ["Totalt betalat över " + r.years + " år", money(total)], ["Total ränta", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["År " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["År " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["År " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Månad " + m.month + " betalning", money(r.payment) + " (ränta " + money(m.interest) + ", amortering " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Välj man eller kvinna." };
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
cat = v < 6 ? "Nödvändigt fett" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Nödvändigt fett" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Kroppsfett cirka " + fmtNum(r.value, 1) + " % (US Navy-metoden). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Ditt kroppsfett: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Stapel som visar kroppsfett " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Kroppsfettsprocent (ditt resultat)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Fettmassa", fmtNum(r.fatMass, 1) + " kg"],
["Mager massa", fmtNum(r.leanMass, 1) + " kg"],
["Midja minus hals", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Månadsinkomst" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Behov " + money(r.needs) + ", Önskemål " + money(r.wants) + ", Besparingar " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50 % för behov, 30 % för önskemål och 20 % för sparande, från " + money(r.income) + " i månaden efter skatt."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Behov (50 %): " + money(r.needs);
ctx.legendB.textContent = "Önskemål (30 %) och besparingar (20 %): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Stapel som visar behov vid 50 % av inkomsten");
renderTable(ctx.breakBody, [
["Månadsinkomst efter skatt", money(r.income)],
["Behov (50 %)", money(r.needs)],
["Önskemål (30 %)", money(r.wants)],
["Besparingar (20 %)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kortsaldo" }, { id: "rate", label: "Årlig ränta" }, { id: "payment", label: "Månadsbetalning" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Månadsbetalningen måste vara mer än $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Din betalning på " + money(r.values.payment) + " täcker inte månadsräntan på " + money(firstInterest) + ", så saldot sjunker aldrig." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " månader, " + money(r.interest) + " ränta"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Totalt betalat " + money(r.totalPaid) + " över " + r.months + " månader. Första månadens ränta " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kortsaldo: " + money(r.balance);
ctx.legendB.textContent = "Total ränta: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Stapel som visar kortsaldot " + money(r.balance) + " av totalen som betalats " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Månader för att tömma kortet", r.months + " månader"],
["Totalt betalat", money(r.totalPaid)],
["Total ränta (ditt resultat)", money(r.interest)],
["Första månadens ränta", money(r.firstInterest)],
["Sista betalning", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Växelkurs" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " till en sats på " + fmtNum(r.rate, 2) + " omvandlas till " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Belopp: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Omvandlat belopp: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Stapel som visar beloppet " + fmtNum(r.amount, 2) + " mot det omvandlade beloppet " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Belopp att omvandla", fmtNum(r.amount, 2)],
["Växelkurs (inskriven av dig)", fmtNum(r.rate, 2)],
["Omvandlat belopp (ditt resultat)", fmtNum(r.converted, 2)],
["Omvänd sats", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Samma belopp till en sats på 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Total månadsbetalning" }, { id: "balance1", label: "Skuld 1 saldo" }, { id: "rate1", label: "Skuld 1 årlig sats" }, { id: "balance2", label: "Skuld 2 saldo" }, { id: "rate2", label: "Skuld 2 årlig sats" }, { id: "balance3", label: "Skuld 3 saldo" }, { id: "rate3", label: "Skuld 3 årlig sats" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Månadsbetalningen måste vara mer än $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Skuld " + i });
});
if (!debts.length) return { state: "invalid", message: "Lägg till minst en skuld med ett saldo över $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Din betalning på " + money(r.values.payment) + " täcker inte månadsräntan på " + money(firstInterest) + ", så skulderna sjunker aldrig." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Den här betalningen tömmer aldrig skulderna." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snöboll: " + r.snow.months + " månader, " + money(r.snow.interest) + " ränta. Lavin: " + r.aval.months + " månader, " + money(r.aval.interest) + " ränta.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total skuld " + money(r.total) + ". Snöbollordning: " + r.snowOrder + ". Lavinordning: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Total skuld: " + money(r.total);
ctx.legendB.textContent = "Lavinränta: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Stapel som visar den totala skulden " + money(r.total) + " ur skuld plus lavinränta");
renderTable(ctx.breakBody, [
["Total skuld", money(r.total)],
["Månadsbetalning", money(r.payment)],
["Snöbollsmetodens månader", r.snow.months + " månader"],
["Snöbollsmetodens ränta", money(r.snow.interest)],
["Lavinmånader", r.aval.months + " månader"],
["Lavinränta", money(r.aval.interest)],
["Snöbollsordning", r.snowOrder],
["Lavinordning", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Bostadspris" }, { id: "percent", label: "Kontantinsatsprocent", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Kontantinsats " + money(r.deposit) + " på en " + money(r.price) + " hem lämnar ett lån på " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Kontantinsats: " + money(r.deposit);
ctx.legendB.textContent = "Lån kvar att låna: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Stapel som visar kontantinsatsen " + money(r.deposit) + " av bostadspriset " + money(r.price));
renderTable(ctx.breakBody, [
["Bostadspris", money(r.price)],
["Kontantinsatsprocent", fmtNum(r.percent, 2) + "%"],
["Kontantinsats (ditt resultat)", money(r.deposit)],
["Lån kvar att låna", money(r.loan)],
["Kontantinsats till 5 %", money(r.price * 0.05)],
["Kontantinsats till 10 %", money(r.price * 0.10)],
["Kontantinsats till 20 %", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Miles körda om året" }, { id: "mpg", label: "Miles per gallon" }, { id: "fuel_price", label: "Bensinpris per gallon" }, { id: "kwh_per_mile", label: "kWh använt per mile" }, { id: "elec_price", label: "Elpris per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Bensin: " + money(r.petrol) + " om året, El: " + money(r.ev) + " om året"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Med 0 miles om året kostar båda $0.00 om året.";
else if (r.petrol < r.ev) sentence = "Bensinkostnader " + money(diff) + " mindre om året. Bensin är " + money(r.petrol / r.miles) + " per mile; el är " + money(r.ev / r.miles) + " per mile.";
else if (r.ev < r.petrol) sentence = "Elkostnader " + money(diff) + " mindre om året. Bensin är " + money(r.petrol / r.miles) + " per mile; el är " + money(r.ev / r.miles) + " per mile.";
else sentence = "Båda kostar lika mycket om året.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Bensin: " + money(r.petrol) + " om året";
ctx.legendB.textContent = "El: " + money(r.ev) + " om året";
ctx.bar.setAttribute("aria-label", "Stapel som visar den billigare årskostnaden mot den dyraste");
renderTable(ctx.breakBody, [
["Bensinkostnad per år", money(r.petrol)],
["Elkostnad per år", money(r.ev)],
["Skillnad per år", money(diff)],
["Bensinkostnad per mile", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Elkostnad per mile", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurs " + i + " poäng", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurs " + i + " betyget måste vara A, B, C, D eller F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurs " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurs " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Lägg till minst en kurs med betyg och poäng." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Totala betygspoäng " + fmtNum(r.totalPoints, 2) + " över " + r.totalCredits + " poäng."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Ditt GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Toppen av skalan: 4.00";
ctx.bar.setAttribute("aria-label", "Stapel som visar GPA " + fmtNum(r.gpa, 2) + " av 4.00");
var rows = [["Totala poäng", "" + r.totalCredits], ["Totala betygspoäng", fmtNum(r.totalPoints, 2)], ["GPA (ditt resultat)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurs " + (i + 1) + " (" + c.grade + ", " + c.credits + " poäng)", fmtNum(c.points, 2) + " poäng"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Årlig inkomst" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Andra månatliga skuldbetalningar" }, { id: "rate", label: "Bolåneränta" }, { id: "years", label: "Bolånelöptid" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Bolånelöptiden kan inte vara noll år." };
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
sentenceText: "Största månadsbetalning " + money(r.payment) + " räcker till ett lån på " + money(r.loan) + "; med din " + money(r.deposit) + " kontantinsats är det högsta priset " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Största lånet: " + money(r.loan);
ctx.legendB.textContent = "Kontantinsats: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Stapel som visar det största lånet " + money(r.loan) + " av det högsta priset " + money(r.price));
renderTable(ctx.breakBody, [
["Månadsinkomst", money(r.income / 12)],
["28 % av månadsinkomsten", money(r.income / 12 * 0.28)],
["Största månadsbetalning (efter skulder)", money(r.payment)],
["Största lånet", money(r.loan)],
["Deposit", money(r.deposit)],
["Högsta bostadspris", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Välj man eller kvinna." };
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
sentenceText: "Hälsosamt intervall " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine-idealet: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Hälsosamt intervall: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine-idealet: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Stapel som visar Devine-idealvikten inom det hälsosamma intervallet");
renderTable(ctx.breakBody, [
["Lägsta hälsosamma vikt", fmtNum(r.low, 1) + " kg"],
["Högsta hälsosamma vikt", fmtNum(r.high, 1) + " kg"],
["Lägsta hälsosamma vikt", fmtNum(r.low * 2.20462, 1) + " lb"],
["Högsta hälsosamma vikt", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine-idealvikt", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Årlig inflationstakt" }]);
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
sentenceText: r.amount === 0 ? "Ett belopp på $0.00 förblir $0.00, oavsett kurs." :
money(r.amount) + " från " + r.years + " år sedan till " + fmtNum(r.rate, 2) + " % om året är " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Tidigare belopp: " + money(r.amount);
ctx.legendB.textContent = "Dagens belopp: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Stapel som visar det tidigare beloppet " + money(r.amount) + " av dagens belopp " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Belopp under det gångna året", money(r.amount)],
["Belopp i dagens pengar (ditt resultat)", money(r.adjusted)],
["Ökning i dollar", money(rise)],
["Ökning i procent", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Samma belopp till 2 % om året", money(r.amount * Math.pow(1.02, r.years))],
["Samma belopp till 5 % om året", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Lån A belopp" }, { id: "rate_a", label: "Lån A sats" }, { id: "years_a", label: "Lån A löptid" }, { id: "amount_b", label: "Lån B belopp" }, { id: "rate_b", label: "Lån B sats" }, { id: "years_b", label: "Lån B löptid" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "En lånelöptid kan inte vara noll år." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Lån A kostar " + money(r.ib - r.ia) + " mindre i total ränta";
if (r.ib < r.ia) return "Lån A kostar " + money(r.ia - r.ib) + " mer i total ränta";
return "Båda lånen kostar lika mycket i total ränta";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Lån A: " + money(r.pa) + " i månaden, " + money(r.ia) + " ränta. Lån B: " + money(r.pb) + " i månaden, " + money(r.ib) + " ränta."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigare låneränta: " + money(cheaper);
ctx.legendB.textContent = "Dyraste låneränta: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Stapel som visar den billigare totala räntan " + money(cheaper) + " mot den dyraste " + money(dearer));
renderTable(ctx.breakBody, [
["Lån A månadsbetalning", money(r.pa)],
["Lån A total ränta", money(r.ia)],
["Lån A totalt betalat", money(r.ta)],
["Lån B månadsbetalning", money(r.pb)],
["Lån B total ränta", money(r.ib)],
["Lån B totalt betalat", money(r.tb)],
["Skillnad i total ränta", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Dagliga kalorier" },
{ id: "protein", label: "Proteinprocent", max: 100 },
{ id: "carbs", label: "Kolhydratprocent", max: 100 },
{ id: "fat", label: "Fettprocent", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Kolhydrater " + r.carbs + " g, Fett " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein ger " + kcalP + " kalorier, kolhydrater " + kcalC + " och fett " + kcalF + ", från de avrundade grammen."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Proteinkalorier: " + kcalP;
ctx.legendB.textContent = "Kolhydrat- och fettkalorier: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Stapel som visar proteinkalorier av totalen");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalorier)"],
["Carbs", r.carbs + " g (" + kcalC + " kalorier)"],
["Fat", r.fat + " g (" + kcalF + " kalorier)"],
["Total från de avrundade grammen", total + " kalorier"]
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
sentenceText: "Hastighet " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) över " + fmtNum(r.distance, 2) + " km på " + fmtNum(r.time, 2) + " minuter."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo per km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo per mile: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "Stapel som visar hastighet " + fmtNum(kmh, 2) + " km/h av 20 km/h");
renderTable(ctx.breakBody, [
["Tempo per kilometer", fmtPace(r.perKm) + " min/km"],
["Tempo per mile", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minuter"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Välj ett giltigt datum för den första dagen av din sista mens." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Den sista mensen kan inte börja i framtiden." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Efter förfallodatumet" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Det är 40 veckor från den första dagen av den sista mensen. Du är cirka " + r.weeks + " veckor gravid idag."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Veckor gravid: " + r.weeks;
ctx.legendB.textContent = "Full graviditet: 40 veckor";
ctx.bar.setAttribute("aria-label", "Stapel som visar " + r.weeks + " veckor av 40");
renderTable(ctx.breakBody, [
["Beräknat förlossningsdatum (ditt resultat)", fmtDate(r.due)],
["Graviditetsvecka", r.weeks + " veckor"],
["Trimester", r.trimester],
["Första dagen av sista mensen", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Lånesaldo" }, { id: "current_rate", label: "Aktuell sats" }, { id: "new_rate", label: "Ny sats" }, { id: "years", label: "Ny lånelöptid" }, { id: "costs", label: "Omfinansieringsavgifter" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Den nya lånelöptiden kan inte vara noll år." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Spara " + money(r.saving) + " i månaden";
if (r.saving < 0) return "Kostnader " + money(-r.saving) + " mer i månaden";
return "Ingen förändring i månadsbetalningen";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Gammal betalning " + money(r.oldPayment) + ", ny betalning " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Den " + money(r.costs) + " avgifter betalar sig på " + r.breakEven + " månader." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Betalningarna är desamma.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Månatligt sparande: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Gammal månadsbetalning: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Stapel som visar den månatliga besparingen " + money(Math.max(0, r.saving)) + " mot den gamla betalningen " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Gammal månadsbetalning", money(r.oldPayment)],
["Ny månadsbetalning", money(r.newPayment)],
["Månatligt sparande (ditt resultat)", money(r.saving)],
["Omfinansieringsavgifter", money(r.costs)],
["Break-even-månad", r.breakEven !== null ? r.breakEven + " månader" : "Ingen break-even-månad"],
["Besparing över hela löptiden (efter avgifter)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Månadshyra" }, { id: "price", label: "Bostadspris" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Bolåneränta" }, { id: "years", label: "År att jämföra" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Antalet år kan inte vara noll." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Kontantinsatsen kan inte vara mer än bostadspriset." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Att köpa är billigare med " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Att hyra är billigare med " + money(r.buying - r.renting);
return "Båda kostar lika mycket";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Köpkostnader " + money(r.buying) + " över " + r.years + " år; att hyra kostar " + money(r.renting) + ". " +
(r.breakEven !== null ? "De två totalerna möts efter cirka " + fmtNum(r.breakEven, 2) + " år." : "Hyran är under den månatliga bolånebetalningen, så de två totalerna möts aldrig.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigare val totalt: " + money(cheaper);
ctx.legendB.textContent = "Dyraste val totalt: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Stapel som visar den billigare totalen " + money(cheaper) + " mot den dyraste totalen " + money(dearer));
renderTable(ctx.breakBody, [
["Månatlig bolånebetalning (30 års löptid)", money(r.payment)],
["Total kostnad för att köpa över " + r.years + " år", money(r.buying)],
["Total kostnad för att hyra över " + r.years + " år", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Break-even-år", r.breakEven !== null ? "Cirka " + fmtNum(r.breakEven, 2) + " år" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Rabattprocent", max: 100 },
{ id: "tax", label: "Skatteprocent", max: 100 },
{ id: "tip", label: "Dricksprocent", max: 100 }]);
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
sentenceText: "Efter en " + money(r.discountAmount) + " rabatt, " + money(r.taxAmount) + " skatt och en " + money(r.tipAmount) + " dricks, totalen är " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Sluttotal: " + money(r.total);
ctx.legendB.textContent = "Pris före rabatt: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Stapel som visar sluttotalen " + money(r.total) + " mot utgångspriset " + money(r.price));
renderTable(ctx.breakBody, [
["Pris före rabatt", money(r.price)],
["Rabatt (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Pris efter rabatt", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Sluttotal (ditt resultat)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Välj vad du omvandlar: längd, vikt, volym, temperatur, area eller hastighet." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Välj en temperaturenhet: Celsius, Fahrenheit eller Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Välj en från-enhet och en till-enhet för " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " är " + fmtNum(r.converted, 4) + " " + r.to + ". Det omvända är 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Omvandlat: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Stapel som visar det omvandlade värdet " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Omvandlat värde (ditt resultat)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Omvandlingsfaktor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Omvänd omvandling", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Förpackning A pris" }, { id: "size_a", label: "Förpackning A storlek" }, { id: "price_b", label: "Förpackning B pris" }, { id: "size_b", label: "Förpackning B storlek" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Förpackning A är bättre värde";
if (r.ub < r.ua) return "Förpackning B är bättre värde";
return "Båda förpackningarna kostar lika mycket";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Förpackning A sparar $" + fmtNum(r.ub - r.ua, 4) + " per styck." :
r.ub < r.ua ? "Förpackning B sparar $" + fmtNum(r.ua - r.ub, 4) + " per styck." : "Båda förpackningarna kostar lika mycket per styck.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Förpackning A: $" + fmtNum(r.ua, 4) + " per styck. Förpackning B: $" + fmtNum(r.ub, 4) + " per styck. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Billigare förpackning: $" + fmtNum(cheaper, 4) + " per styck";
ctx.legendB.textContent = "Dyraste förpackning: $" + fmtNum(dearer, 4) + " per styck";
ctx.bar.setAttribute("aria-label", "Stapel som visar det billigare styckpriset mot det dyraste");
renderTable(ctx.breakBody, [
["Förpackning A styckpris", "$" + fmtNum(r.ua, 4) + " per styck"],
["Förpackning B styckpris", "$" + fmtNum(r.ub, 4) + " per styck"],
["Skillnad per styck", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Bättre värde (ditt resultat)", verdict]
]);
}
};
