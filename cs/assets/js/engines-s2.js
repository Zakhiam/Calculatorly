ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Výše půjčky" }, { id: "rate", label: "Roční úroková sazba" }, { id: "years", label: "Doba půjčky" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Doba půjčky nemůže být nula let." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Vaše měsíční splátka je " + money(r.payment) + ". Více než " + r.years + " " + pluralWord(r.years, "year", "years") + " zaplatíte " + money(total) + " celkem, z toho " + money(r.totalInterest) + " je úrok."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Výše půjčky: " + money(r.amount);
ctx.legendB.textContent = "Celkové úroky: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující výši půjčky " + money(r.amount) + " z celkové zaplacené částky " + money(total));
var rows = [["Měsíční splátka", money(r.payment)], ["Celkem zaplaceno za " + r.years + " let", money(total)], ["Celkové úroky", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Rok " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Rok " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Rok " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Měsíc " + m.month + " platba", money(r.payment) + " (úrok " + money(m.interest) + ", jistina " + money(m.principal) + ", zůstatek " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Vyberte muž nebo žena." };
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
cat = v < 6 ? "Esenciální tuk" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Esenciální tuk" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Tělesný tuk asi " + fmtNum(r.value, 1) + "% (metoda amerického námořnictva). Kategorie: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Váš tělesný tuk: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategorie: " + r.category;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující tělesný tuk " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Procento tělesného tuku (váš výsledek)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Tuková hmota", fmtNum(r.fatMass, 1) + " kg"],
["Hmota bez tuku", fmtNum(r.leanMass, 1) + " kg"],
["Pas minus krk", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Měsíční příjem" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Potřeby " + money(r.needs) + ", chce " + money(r.wants) + ", úspory " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% na potřeby, 30% na přání a 20% na úspory, z " + money(r.income) + " měsíčně po zdanění."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Potřeby (50%): " + money(r.needs);
ctx.legendB.textContent = "Přání (30%) a úspory (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující potřeby ve výši 50% příjmu");
renderTable(ctx.breakBody, [
["Měsíční příjem po zdanění", money(r.income)],
["Potřeby (50%)", money(r.needs)],
["Přání (30%)", money(r.wants)],
["Úspory (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Zůstatek na kartě" }, { id: "rate", label: "Roční úroková sazba" }, { id: "payment", label: "Měsíční splátka" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Měsíční splátka musí být vyšší než $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Vaše platba ve výši " + money(r.values.payment) + " nepokryje měsíční úrok ve výši " + money(firstInterest) + ", takže zůstatek nikdy neklesne." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " měsíců, " + money(r.interest) + " úrok"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Celkem zaplaceno " + money(r.totalPaid) + " za " + r.months + " měsíců. Úrok za první měsíc " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Zůstatek na kartě: " + money(r.balance);
ctx.legendB.textContent = "Celkové úroky: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující zůstatek na kartě " + money(r.balance) + " z celkové zaplacené částky " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Měsíce do splacení karty", r.months + " měsíců"],
["Celkem zaplaceno", money(r.totalPaid)],
["Celkové úroky (váš výsledek)", money(r.interest)],
["Úrok za první měsíc", money(r.firstInterest)],
["Poslední splátka", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Směnný kurz" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " při sazbě ve výši " + fmtNum(r.rate, 2) + " se převede na " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Částka: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Převedená částka: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující částku " + fmtNum(r.amount, 2) + " vůči převedené částce " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Částka k převodu", fmtNum(r.amount, 2)],
["Směnný kurz (zadaný vámi)", fmtNum(r.rate, 2)],
["Převedená částka (váš výsledek)", fmtNum(r.converted, 2)],
["Opačný kurz", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Stejná částka při kurzu 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Celková měsíční splátka" }, { id: "balance1", label: "Zůstatek dluhu 1" }, { id: "rate1", label: "Roční sazba dluhu 1" }, { id: "balance2", label: "Zůstatek dluhu 2" }, { id: "rate2", label: "Roční sazba dluhu 2" }, { id: "balance3", label: "Zůstatek dluhu 3" }, { id: "rate3", label: "Roční sazba dluhu 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Měsíční splátka musí být vyšší než $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Dluh " + i });
});
if (!debts.length) return { state: "invalid", message: "Přidejte alespoň jeden dluh se zůstatkem nad $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Vaše platba ve výši " + money(r.values.payment) + " nepokryje měsíční úrok ve výši " + money(firstInterest) + ", takže dluhy nikdy neklesnou." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Tato platba nikdy nesplatí dluhy." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Sněhová koule: " + r.snow.months + " měsíců, " + money(r.snow.interest) + " úrok. Lavina: " + r.aval.months + " měsíců, " + money(r.aval.interest) + " úrok.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Celkový dluh " + money(r.total) + ". Pořadí podle sněhové koule: " + r.snowOrder + ". Pořadí podle laviny: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Celkový dluh: " + money(r.total);
ctx.legendB.textContent = "Úroky metodou laviny: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celkový dluh " + money(r.total) + " z dluhu plus úroky metodou laviny");
renderTable(ctx.breakBody, [
["Celkový dluh", money(r.total)],
["Měsíční splátka", money(r.payment)],
["Měsíce metodou sněhové koule", r.snow.months + " měsíců"],
["Úroky metodou sněhové koule", money(r.snow.interest)],
["Měsíce metodou laviny", r.aval.months + " měsíců"],
["Úroky metodou laviny", money(r.aval.interest)],
["Pořadí podle sněhové koule", r.snowOrder],
["Pořadí podle laviny", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Cena domu" }, { id: "percent", label: "Procento zálohy", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Záloha " + money(r.deposit) + " na " + money(r.price) + " dům zanechává půjčku ve výši " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Záloha: " + money(r.deposit);
ctx.legendB.textContent = "Zbývající půjčka k vypůjčení: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující zálohu " + money(r.deposit) + " z ceny domu " + money(r.price));
renderTable(ctx.breakBody, [
["Cena domu", money(r.price)],
["Procento zálohy", fmtNum(r.percent, 2) + "%"],
["Záloha (váš výsledek)", money(r.deposit)],
["Zbývající půjčka k vypůjčení", money(r.loan)],
["Záloha ve výši 5%", money(r.price * 0.05)],
["Záloha ve výši 10%", money(r.price * 0.10)],
["Záloha ve výši 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Najeté míle za rok" }, { id: "mpg", label: "Míle na galon" }, { id: "fuel_price", label: "Cena benzínu za galon" }, { id: "kwh_per_mile", label: "kWh spotřebovaných na míli" }, { id: "elec_price", label: "Cena elektřiny za kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzín: " + money(r.petrol) + " ročně, elektřina: " + money(r.ev) + " ročně"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Při 0 mílích ročně stojí obě $0.00 ročně.";
else if (r.petrol < r.ev) sentence = "Náklady na benzín " + money(diff) + " méně za rok. Benzín je " + money(r.petrol / r.miles) + " za míli; elektřina je " + money(r.ev / r.miles) + " za míli.";
else if (r.ev < r.petrol) sentence = "Náklady na elektřinu " + money(diff) + " méně za rok. Benzín je " + money(r.petrol / r.miles) + " za míli; elektřina je " + money(r.ev / r.miles) + " za míli.";
else sentence = "Obě stojí ročně stejně.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzín: " + money(r.petrol) + " ročně";
ctx.legendB.textContent = "Elektřina: " + money(r.ev) + " ročně";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující levnější roční náklady vůči nejdražším");
renderTable(ctx.breakBody, [
["Náklady na benzín za rok", money(r.petrol)],
["Náklady na elektřinu za rok", money(r.ev)],
["Rozdíl za rok", money(diff)],
["Náklady na benzín na míli", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Náklady na elektřinu na míli", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Předmět " + i + " kreditních hodin", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Předmět " + i + " Známka musí být A, B, C, D nebo F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Předmět " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Předmět " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Přidejte alespoň jeden předmět se známkou a kredity." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Celkové body za známky " + fmtNum(r.totalPoints, 2) + " za " + r.totalCredits + " kreditů."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Vaše GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Vrchol stupnice: 4.00";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující GPA " + fmtNum(r.gpa, 2) + " ze 4.00");
var rows = [["Celkové kredity", "" + r.totalCredits], ["Celkové body za známky", fmtNum(r.totalPoints, 2)], ["GPA (váš výsledek)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Předmět " + (i + 1) + " (" + c.grade + ", " + c.credits + " kreditů)", fmtNum(c.points, 2) + " bodů"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Roční příjem" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Ostatní měsíční splátky dluhů" }, { id: "rate", label: "Hypoteční sazba" }, { id: "years", label: "Doba hypotéky" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Doba hypotéky nemůže být nula let." };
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
sentenceText: "Největší měsíční splátka " + money(r.payment) + " umožňuje půjčku ve výši " + money(r.loan) + "; s vaším " + money(r.deposit) + " zálohu, nejvyšší cena je " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Největší půjčka: " + money(r.loan);
ctx.legendB.textContent = "Záloha: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující největší půjčku " + money(r.loan) + " z nejvyšší ceny " + money(r.price));
renderTable(ctx.breakBody, [
["Měsíční příjem", money(r.income / 12)],
["28% měsíčního příjmu", money(r.income / 12 * 0.28)],
["Největší měsíční splátka (po dluzích)", money(r.payment)],
["Největší půjčka", money(r.loan)],
["Deposit", money(r.deposit)],
["Nejvyšší cena domu", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Vyberte muž nebo žena." };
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
sentenceText: "Zdravé rozmezí " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideální podle Devina: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Zdravé rozmezí: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideální podle Devina: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující ideální hmotnost podle Devina v rámci zdravého rozmezí");
renderTable(ctx.breakBody, [
["Nejnižší zdravá hmotnost", fmtNum(r.low, 1) + " kg"],
["Nejvyšší zdravá hmotnost", fmtNum(r.high, 1) + " kg"],
["Nejnižší zdravá hmotnost", fmtNum(r.low * 2.20462, 1) + " lb"],
["Nejvyšší zdravá hmotnost", fmtNum(r.high * 2.20462, 1) + " lb"],
["Ideální hmotnost podle Devina", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Roční míra inflace" }]);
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
sentenceText: r.amount === 0 ? "Částka $0.00 zůstane $0.00, bez ohledu na kurz." :
money(r.amount) + " z " + r.years + " lety při " + fmtNum(r.rate, 2) + "% ročně je " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Minulá částka: " + money(r.amount);
ctx.legendB.textContent = "Dnešní částka: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující minulou částku " + money(r.amount) + " z dnešní částky " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Částka za minulý rok", money(r.amount)],
["Částka v dnešních penězích (váš výsledek)", money(r.adjusted)],
["Nárůst v dolarech", money(rise)],
["Nárůst v procentech", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Stejná částka při 2% ročně", money(r.amount * Math.pow(1.02, r.years))],
["Stejná částka při 5% ročně", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Částka půjčky A" }, { id: "rate_a", label: "Sazba půjčky A" }, { id: "years_a", label: "Doba půjčky A" }, { id: "amount_b", label: "Částka půjčky B" }, { id: "rate_b", label: "Sazba půjčky B" }, { id: "years_b", label: "Doba půjčky B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Doba půjčky nemůže být nula let." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Půjčka A stojí " + money(r.ib - r.ia) + " méně na celkových úrocích";
if (r.ib < r.ia) return "Půjčka A stojí " + money(r.ia - r.ib) + " více na celkových úrocích";
return "Obě půjčky stojí na celkových úrocích stejně";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Půjčka A: " + money(r.pa) + " měsíčně, " + money(r.ia) + " úrok. Půjčka B: " + money(r.pb) + " měsíčně, " + money(r.ib) + " úrok."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Levnější úrok z půjčky: " + money(cheaper);
ctx.legendB.textContent = "Nejdražší úrok z půjčky: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující levnější celkové úroky " + money(cheaper) + " vůči nejdražšímu " + money(dearer));
renderTable(ctx.breakBody, [
["Měsíční splátka půjčky A", money(r.pa)],
["Celkové úroky půjčky A", money(r.ia)],
["Celkem zaplaceno za půjčku A", money(r.ta)],
["Měsíční splátka půjčky B", money(r.pb)],
["Celkové úroky půjčky B", money(r.ib)],
["Celkem zaplaceno za půjčku B", money(r.tb)],
["Rozdíl v celkových úrocích", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Denní kalorie" },
{ id: "protein", label: "Procento bílkovin", max: 100 },
{ id: "carbs", label: "Procento sacharidů", max: 100 },
{ id: "fat", label: "Procento tuku", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Bílkoviny " + r.protein + " g, sacharidy " + r.carbs + " g, tuky " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bílkoviny dávají " + kcalP + " kalorií, sacharidy " + kcalC + " a tuk " + kcalF + ", ze zaokrouhlených gramů."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Kalorie z bílkovin: " + kcalP;
ctx.legendB.textContent = "Kalorie ze sacharidů a tuků: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující kalorie z bílkovin z celku");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalorií)"],
["Carbs", r.carbs + " g (" + kcalC + " kalorií)"],
["Fat", r.fat + " g (" + kcalF + " kalorií)"],
["Celkem ze zaokrouhlených gramů", total + " kalorií"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/míli"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Rychlost " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) za " + fmtNum(r.distance, 2) + " km za " + fmtNum(r.time, 2) + " minut."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempo na km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Tempo na míli: " + fmtPace(r.perMile) + " min/míli";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující rychlost " + fmtNum(kmh, 2) + " km/h z 20 km/h");
renderTable(ctx.breakBody, [
["Tempo na kilometr", fmtPace(r.perKm) + " min/km"],
["Tempo na míli", fmtPace(r.perMile) + " min/míli"],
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
if (!lmp) return { state: "invalid", message: "Vyberte platné datum prvního dne vaší poslední menstruace." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Poslední menstruace nemůže začít v budoucnosti." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Po termínu splatnosti" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "To je 40 týdnů od prvního dne poslední menstruace. Jste asi " + r.weeks + " týdnů těhotná dnes."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Týdny těhotenství: " + r.weeks;
ctx.legendB.textContent = "Celé těhotenství: 40 týdnů";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující " + r.weeks + " týdnů ze 40");
renderTable(ctx.breakBody, [
["Odhadovaný termín porodu (váš výsledek)", fmtDate(r.due)],
["Týden těhotenství", r.weeks + " týdnů"],
["Trimester", r.trimester],
["První den poslední menstruace", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Zůstatek půjčky" }, { id: "current_rate", label: "Aktuální kurz" }, { id: "new_rate", label: "Nová sazba" }, { id: "years", label: "Nová doba půjčky" }, { id: "costs", label: "Poplatky za refinancování" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Nová doba půjčky nemůže být nula let." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Ušetřit " + money(r.saving) + " měsíčně";
if (r.saving < 0) return "Náklady " + money(-r.saving) + " více měsíčně";
return "Žádná změna měsíční splátky";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Stará splátka " + money(r.oldPayment) + ", nová platba " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Ten " + money(r.costs) + " poplatky se vrátí za " + r.breakEven + " měsíců." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Splátky jsou stejné.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Měsíční úspory: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Stará měsíční splátka: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující měsíční úspory " + money(Math.max(0, r.saving)) + " vůči staré platbě " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Stará měsíční splátka", money(r.oldPayment)],
["Nová měsíční splátka", money(r.newPayment)],
["Měsíční úspory (váš výsledek)", money(r.saving)],
["Poplatky za refinancování", money(r.costs)],
["Měsíc rentability", r.breakEven !== null ? r.breakEven + " měsíců" : "Žádný měsíc rentability"],
["Úspora za celou dobu (po poplatcích)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Měsíční nájem" }, { id: "price", label: "Cena domu" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Hypoteční sazba" }, { id: "years", label: "Roky k porovnání" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Počet let nemůže být nula." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Záloha nemůže být vyšší než cena domu." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Koupě je levnější o " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Pronájem je levnější o " + money(r.buying - r.renting);
return "Obě stojí stejně";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Náklady na koupi " + money(r.buying) + " za " + r.years + " let; nájem stojí " + money(r.renting) + ". " +
(r.breakEven !== null ? "Dva celky se setkají asi po " + fmtNum(r.breakEven, 2) + " let." : "Nájem je nižší než měsíční splátka hypotéky, takže se dva celky nikdy nesetkají.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Celkem levnější volby: " + money(cheaper);
ctx.legendB.textContent = "Celkem nejdražší volby: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující levnější celek " + money(cheaper) + " vůči nejdražšímu celku " + money(dearer));
renderTable(ctx.breakBody, [
["Měsíční splátka hypotéky (doba 30 let)", money(r.payment)],
["Celkové náklady na koupi za " + r.years + " let", money(r.buying)],
["Celkové náklady na pronájem za " + r.years + " let", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Rok rentability", r.breakEven !== null ? "Asi " + fmtNum(r.breakEven, 2) + " let" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Procento slevy", max: 100 },
{ id: "tax", label: "Procento daně", max: 100 },
{ id: "tip", label: "Procento spropitného", max: 100 }]);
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
sentenceText: "Po " + money(r.discountAmount) + " sleva, " + money(r.taxAmount) + " daň a " + money(r.tipAmount) + " spropitné, celkem je " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Konečný celek: " + money(r.total);
ctx.legendB.textContent = "Cena před slevou: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující konečný celek " + money(r.total) + " vůči výchozí ceně " + money(r.price));
renderTable(ctx.breakBody, [
["Cena před slevou", money(r.price)],
["Sleva (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Cena po slevě", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Konečný celek (váš výsledek)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Vyberte, co převádíte: délku, hmotnost, objem, teplotu, plochu nebo rychlost." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Vyberte jednotku teploty: Celsia, Fahrenheita nebo Kelvina." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Vyberte výchozí jednotku a cílovou jednotku pro " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " je " + fmtNum(r.converted, 4) + " " + r.to + ". Opačný převod je 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Převedeno: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Původní: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující převedenou hodnotu " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Převedená hodnota (váš výsledek)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Převodní faktor", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Opačný převod", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Cena balení A" }, { id: "size_a", label: "Velikost balení A" }, { id: "price_b", label: "Cena balení B" }, { id: "size_b", label: "Velikost balení B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Balení A je výhodnější";
if (r.ub < r.ua) return "Balení B je výhodnější";
return "Obě balení stojí stejně";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Balení A ušetří $" + fmtNum(r.ub - r.ua, 4) + " za jednotku." :
r.ub < r.ua ? "Balení B ušetří $" + fmtNum(r.ua - r.ub, 4) + " za jednotku." : "Obě balení stojí za jednotku stejně.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Balení A: $" + fmtNum(r.ua, 4) + " za jednotku. Balení B: $" + fmtNum(r.ub, 4) + " za jednotku. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Levnější balení: $" + fmtNum(cheaper, 4) + " za jednotku";
ctx.legendB.textContent = "Nejdražší balení: $" + fmtNum(dearer, 4) + " za jednotku";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující levnější jednotkovou cenu vůči nejdražší");
renderTable(ctx.breakBody, [
["Jednotková cena balení A", "$" + fmtNum(r.ua, 4) + " za jednotku"],
["Jednotková cena balení B", "$" + fmtNum(r.ub, 4) + " za jednotku"],
["Rozdíl za jednotku", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Lepší hodnota (váš výsledek)", verdict]
]);
}
};
