ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Hitelösszeg" }, { id: "rate", label: "Éves kamatláb" }, { id: "years", label: "Hitel futamideje" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "A hitel futamideje nem lehet nulla év." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Az Ön havi fizetése " + money(r.payment) + ". Több mint " + r.years + " " + pluralWord(r.years, "év", "év") + " fizet " + money(total) + " összesen, ebből " + money(r.totalInterest) + " kamat."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Hitelösszeg: " + money(r.amount);
ctx.legendB.textContent = "Összes kamat: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a hitelösszeget mutatja: " + money(r.amount) + " a befizetett összegből " + money(total));
var rows = [["Havi fizetés", money(r.payment)], ["Összes befizetés " + r.years + " év", money(total)], ["Összes kamat", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Év " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Év " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Év " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Hónap " + m.month + " fizetés", money(r.payment) + " (kamat " + money(m.interest) + ", tőke " + money(m.principal) + ", egyenleg " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Válasszon férfit vagy nőt." };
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
cat = v < 6 ? "Alapvető zsír" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Alapvető zsír" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Testzsír körülbelül " + fmtNum(r.value, 1) + "% (US Navy módszer). Kategória: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Az Ön testzsírja: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategória: " + r.category;
ctx.bar.setAttribute("aria-label", "Sáv, amely a testzsírt mutatja: " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Testzsír százalék (az Ön eredménye)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Zsírtömeg", fmtNum(r.fatMass, 1) + " kg"],
["Sovány testtömeg", fmtNum(r.leanMass, 1) + " kg"],
["Derék mínusz nyak", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Havi jövedelem" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Szükségletek " + money(r.needs) + ", Vágyak " + money(r.wants) + ", Megtakarítás " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% szükségletekre, 30% vágyakra és 20% megtakarításra, ebből: " + money(r.income) + " havonta adózás után."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Szükségletek (50%): " + money(r.needs);
ctx.legendB.textContent = "Vágyak (30%) és megtakarítás (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Sáv, amely a szükségleteket mutatja a jövedelem 50%-án");
renderTable(ctx.breakBody, [
["Havi jövedelem adózás után", money(r.income)],
["Szükségletek (50%)", money(r.needs)],
["Vágyak (30%)", money(r.wants)],
["Megtakarítás (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kártyaegyenleg" }, { id: "rate", label: "Éves kamatláb" }, { id: "payment", label: "Havi fizetés" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "A havi fizetésnek többnek kell lennie $0.00-nál." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Az Ön fizetése: " + money(r.values.payment) + " nem fedezi a havi kamatot, amely " + money(firstInterest) + ", így az egyenleg sosem csökken." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " hónap, " + money(r.interest) + " kamat"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Összes befizetés " + money(r.totalPaid) + " alatt " + r.months + " hónap. Az első hónap kamata " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kártyaegyenleg: " + money(r.balance);
ctx.legendB.textContent = "Összes kamat: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a kártyaegyenleget mutatja: " + money(r.balance) + " a befizetett összegből " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Hónapok a kártya kiegyenlítéséig", r.months + " hónap"],
["Összes befizetés", money(r.totalPaid)],
["Összes kamat (az Ön eredménye)", money(r.interest)],
["Az első hónap kamata", money(r.firstInterest)],
["Utolsó fizetés", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Árfolyam" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " ekkora kamatláb mellett: " + fmtNum(r.rate, 2) + " átváltva " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Összeg: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Átváltott összeg: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Sáv, amely az összeget mutatja: " + fmtNum(r.amount, 2) + " az átváltott összeghez képest " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Átváltandó összeg", fmtNum(r.amount, 2)],
["Árfolyam (Ön által beírt)", fmtNum(r.rate, 2)],
["Átváltott összeg (az Ön eredménye)", fmtNum(r.converted, 2)],
["Fordított árfolyam", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Ugyanaz az összeg 1.00 kamatlábbal", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Teljes havi fizetés" }, { id: "balance1", label: "1. adósság egyenlege" }, { id: "rate1", label: "1. adósság éves kamatlába" }, { id: "balance2", label: "2. adósság egyenlege" }, { id: "rate2", label: "2. adósság éves kamatlába" }, { id: "balance3", label: "3. adósság egyenlege" }, { id: "rate3", label: "3. adósság éves kamatlába" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "A havi fizetésnek többnek kell lennie $0.00-nál." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Adósság " + i });
});
if (!debts.length) return { state: "invalid", message: "Adjon hozzá legalább egy adósságot $0.00 feletti egyenleggel." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Az Ön fizetése: " + money(r.values.payment) + " nem fedezi a havi kamatot, amely " + money(firstInterest) + ", így az adósságok sosem csökkennek." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Ez a fizetés sosem egyenlíti ki az adósságokat." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Hógolyó: " + r.snow.months + " hónap, " + money(r.snow.interest) + " kamat. Lavina: " + r.aval.months + " hónap, " + money(r.aval.interest) + " kamat.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Teljes adósság " + money(r.total) + ". Hógolyó sorrend: " + r.snowOrder + ". Lavina sorrend: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Teljes adósság: " + money(r.total);
ctx.legendB.textContent = "Lavina-kamat: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a teljes adósságot mutatja: " + money(r.total) + " adósságból plusz lavina-kamat");
renderTable(ctx.breakBody, [
["Teljes adósság", money(r.total)],
["Havi fizetés", money(r.payment)],
["Hógolyó hónapok", r.snow.months + " hónap"],
["Hógolyó-kamat", money(r.snow.interest)],
["Lavina hónapok", r.aval.months + " hónap"],
["Lavina-kamat", money(r.aval.interest)],
["Hógolyó sorrend", r.snowOrder],
["Lavina sorrend", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Lakásár" }, { id: "percent", label: "Befizetés százalék", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Befizetés " + money(r.deposit) + " egy " + money(r.price) + " lakás mellett a hitel összege " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Befizetés: " + money(r.deposit);
ctx.legendB.textContent = "Még felvehető hitel: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Sáv, amely a befizetést mutatja: " + money(r.deposit) + " a lakás árából " + money(r.price));
renderTable(ctx.breakBody, [
["Lakásár", money(r.price)],
["Befizetés százalék", fmtNum(r.percent, 2) + "%"],
["Befizetés (az Ön eredménye)", money(r.deposit)],
["Még felvehető hitel", money(r.loan)],
["Befizetés 5%-kal", money(r.price * 0.05)],
["Befizetés 10%-kal", money(r.price * 0.10)],
["Befizetés 20%-kal", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Évente vezetett mérföldek" }, { id: "mpg", label: "Mérföld gallononként" }, { id: "fuel_price", label: "Benzin ára gallononként" }, { id: "kwh_per_mile", label: "kWh mérföldenként" }, { id: "elec_price", label: "Áram ára kWh-nként" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzin: " + money(r.petrol) + " évente, Villany: " + money(r.ev) + " évente"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "0 mérfölddel évente mindkettő évi $0.00-ba kerül.";
else if (r.petrol < r.ev) sentence = "Benzinköltségek " + money(diff) + " kevesebb évente. Benzin: " + money(r.petrol / r.miles) + " mérföldenként; az elektromos " + money(r.ev / r.miles) + " mérföldenként.";
else if (r.ev < r.petrol) sentence = "Elektromos költségek " + money(diff) + " kevesebb évente. Benzin: " + money(r.petrol / r.miles) + " mérföldenként; az elektromos " + money(r.ev / r.miles) + " mérföldenként.";
else sentence = "Mindkettő ugyanannyiba kerül évente.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzin: " + money(r.petrol) + " évente";
ctx.legendB.textContent = "Elektromos: " + money(r.ev) + " évente";
ctx.bar.setAttribute("aria-label", "Sáv, amely az olcsóbb éves költséget mutatja a legdrágábbhoz képest");
renderTable(ctx.breakBody, [
["Benzinköltség évente", money(r.petrol)],
["Elektromos költség évente", money(r.ev)],
["Különbség évente", money(diff)],
["Benzinköltség mérföldenként", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Elektromos költség mérföldenként", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kurzus " + i + " kreditóra", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kurzus " + i + " osztályzatnak A, B, C, D vagy F betűnek kell lennie." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kurzus " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kurzus " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Adjon hozzá legalább egy kurzust osztályzattal és kreditekkel." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Összes érdemjegy-pont " + fmtNum(r.totalPoints, 2) + " alatt " + r.totalCredits + " kredit."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Az Ön GPA-ja: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "A skála teteje: 4.00";
ctx.bar.setAttribute("aria-label", "Sáv, amely a GPA-t mutatja: " + fmtNum(r.gpa, 2) + " a 4.00-ból");
var rows = [["Összes kredit", "" + r.totalCredits], ["Összes érdemjegy-pont", fmtNum(r.totalPoints, 2)], ["GPA (az Ön eredménye)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kurzus " + (i + 1) + " (" + c.grade + ", " + c.credits + " kredit)", fmtNum(c.points, 2) + " pont"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Éves jövedelem" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Egyéb havi adósságtörlesztések" }, { id: "rate", label: "Jelzáloghitel-kamatláb" }, { id: "years", label: "Jelzáloghitel futamideje" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "A jelzáloghitel futamideje nem lehet nulla év." };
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
sentenceText: "Legnagyobb havi fizetés " + money(r.payment) + " ekkora hitelt tesz lehetővé: " + money(r.loan) + "; az Ön " + money(r.deposit) + " befizetés mellett a legmagasabb ár " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Legnagyobb hitel: " + money(r.loan);
ctx.legendB.textContent = "Befizetés: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Sáv, amely a legnagyobb hitelt mutatja: " + money(r.loan) + " a legmagasabb árból " + money(r.price));
renderTable(ctx.breakBody, [
["Havi jövedelem", money(r.income / 12)],
["A havi jövedelem 28%-a", money(r.income / 12 * 0.28)],
["Legnagyobb havi fizetés (adósságok után)", money(r.payment)],
["Legnagyobb hitel", money(r.loan)],
["Deposit", money(r.deposit)],
["Legmagasabb lakásár", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Válasszon férfit vagy nőt." };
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
sentenceText: "Egészséges tartomány " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " font). Devine-féle ideális: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Egészséges tartomány: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine-féle ideális: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Sáv, amely a Devine-féle ideális súlyt mutatja az egészséges tartományon belül");
renderTable(ctx.breakBody, [
["Legalacsonyabb egészséges súly", fmtNum(r.low, 1) + " kg"],
["Legmagasabb egészséges súly", fmtNum(r.high, 1) + " kg"],
["Legalacsonyabb egészséges súly", fmtNum(r.low * 2.20462, 1) + " font"],
["Legmagasabb egészséges súly", fmtNum(r.high * 2.20462, 1) + " font"],
["Devine-féle ideális súly", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Éves inflációs ráta" }]);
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
sentenceText: r.amount === 0 ? "Egy $0.00 összeg $0.00 marad, bármekkora is a kamatláb." :
money(r.amount) + " -tól " + r.years + " évvel ezelőtt, " + fmtNum(r.rate, 2) + "% évente " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Múltbeli összeg: " + money(r.amount);
ctx.legendB.textContent = "A mai összeg: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Sáv, amely a múltbeli összeget mutatja: " + money(r.amount) + " a mai összegből " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Összeg az elmúlt évben", money(r.amount)],
["Összeg mai pénzben (az Ön eredménye)", money(r.adjusted)],
["Emelkedés dollárban", money(rise)],
["Emelkedés százalékban", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Ugyanaz az összeg évi 2%-kal", money(r.amount * Math.pow(1.02, r.years))],
["Ugyanaz az összeg évi 5%-kal", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "A hitel összege" }, { id: "rate_a", label: "A hitel kamatlába" }, { id: "years_a", label: "A hitel futamideje" }, { id: "amount_b", label: "B hitel összege" }, { id: "rate_b", label: "B hitel kamatlába" }, { id: "years_b", label: "B hitel futamideje" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "A hitel futamideje nem lehet nulla év." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Az A hitel költsége " + money(r.ib - r.ia) + " kevesebb összes kamatban";
if (r.ib < r.ia) return "Az A hitel költsége " + money(r.ia - r.ib) + " több összes kamatban";
return "Mindkét hitel összes kamata ugyanannyi";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A hitel: " + money(r.pa) + " havonta, " + money(r.ia) + " kamat. B hitel: " + money(r.pb) + " havonta, " + money(r.ib) + " kamat."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Olcsóbb hitel kamata: " + money(cheaper);
ctx.legendB.textContent = "Legdrágább hitel kamata: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Sáv, amely az olcsóbb összes kamatot mutatja: " + money(cheaper) + " a legdrágábbhoz képest " + money(dearer));
renderTable(ctx.breakBody, [
["A hitel havi fizetése", money(r.pa)],
["A hitel összes kamata", money(r.ia)],
["A hitel összes befizetése", money(r.ta)],
["B hitel havi fizetése", money(r.pb)],
["B hitel összes kamata", money(r.ib)],
["B hitel összes befizetése", money(r.tb)],
["Különbség az összes kamatban", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Napi kalória" },
{ id: "protein", label: "Fehérje százalék", max: 100 },
{ id: "carbs", label: "Szénhidrát százalék", max: 100 },
{ id: "fat", label: "Zsír százalék", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Fehérje " + r.protein + " g, Szénhidrát " + r.carbs + " g, Zsír " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A fehérje ad " + kcalP + " kalória, szénhidrát " + kcalC + " és zsír " + kcalF + ", a kerekített grammokból."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Fehérjekalória: " + kcalP;
ctx.legendB.textContent = "Szénhidrát- és zsírkalória: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Sáv, amely a fehérjekalóriát mutatja az összeghez képest");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalória)"],
["Carbs", r.carbs + " g (" + kcalC + " kalória)"],
["Fat", r.fat + " g (" + kcalF + " kalória)"],
["Összesen a kerekített grammokból", total + " kalória"]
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
format: function (r) { return fmtPace(r.perKm) + " perc/km, " + fmtPace(r.perMile) + " perc/mérföld"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sebesség " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mérföld/óra) több mint " + fmtNum(r.distance, 2) + " km " + fmtNum(r.time, 2) + " perc."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Tempó km-enként: " + fmtPace(r.perKm) + " perc/km";
ctx.legendB.textContent = "Tempó mérföldenként: " + fmtPace(r.perMile) + " perc/mérföld";
ctx.bar.setAttribute("aria-label", "Sáv, amely a sebességet mutatja: " + fmtNum(kmh, 2) + " km/h a 20 km/h-ból");
renderTable(ctx.breakBody, [
["Tempó kilométerenként", fmtPace(r.perKm) + " perc/km"],
["Tempó mérföldenként", fmtPace(r.perMile) + " perc/mérföld"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mérföld/óra"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " perc"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Válasszon érvényes dátumot az utolsó menstruáció első napjára." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Az utolsó menstruáció nem kezdődhet a jövőben." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "A határidő után" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Ez 40 héttel az utolsó menstruáció első napja után van. Ön körülbelül " + r.weeks + " hetes terhes ma."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Terhességi hetek: " + r.weeks;
ctx.legendB.textContent = "Teljes terhesség: 40 hét";
ctx.bar.setAttribute("aria-label", "Sáv, amely mutatja: " + r.weeks + " hét a 40-ből");
renderTable(ctx.breakBody, [
["Becsült szülési dátum (az Ön eredménye)", fmtDate(r.due)],
["A terhesség hete", r.weeks + " hét"],
["Trimester", r.trimester],
["Az utolsó menstruáció első napja", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Hitelegyenleg" }, { id: "current_rate", label: "Aktuális kamatláb" }, { id: "new_rate", label: "Új kamatláb" }, { id: "years", label: "Új hitelfutamidő" }, { id: "costs", label: "Refinanszírozási díjak" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Az új hitel futamideje nem lehet nulla év." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Megtakarítás " + money(r.saving) + " havonta";
if (r.saving < 0) return "Költségek " + money(-r.saving) + " több havonta";
return "Nincs változás a havi fizetésben";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Régi fizetés " + money(r.oldPayment) + ", új fizetés " + money(r.newPayment) + ". " +
(r.saving > 0 ? "A(z) " + money(r.costs) + " díjak megtérülnek " + r.breakEven + " hónap." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "A fizetések megegyeznek.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Havi megtakarítás: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Régi havi fizetés: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Sáv, amely a havi megtakarítást mutatja: " + money(Math.max(0, r.saving)) + " a régi fizetéshez képest " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Régi havi fizetés", money(r.oldPayment)],
["Új havi fizetés", money(r.newPayment)],
["Havi megtakarítás (az Ön eredménye)", money(r.saving)],
["Refinanszírozási díjak", money(r.costs)],
["Megtérülési hónap", r.breakEven !== null ? r.breakEven + " hónap" : "Nincs megtérülési hónap"],
["Megtakarítás a teljes futamidő alatt (díjak után)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Havi bérleti díj" }, { id: "price", label: "Lakásár" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Jelzáloghitel-kamatláb" }, { id: "years", label: "Összehasonlítandó évek" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Az évek száma nem lehet nulla." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "A befizetés nem lehet több, mint a lakás ára." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "A vásárlás olcsóbb ennyivel: " + money(r.renting - r.buying);
if (r.renting < r.buying) return "A bérlés olcsóbb ennyivel: " + money(r.buying - r.renting);
return "Mindkettő ugyanannyiba kerül";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Vásárlási költségek " + money(r.buying) + " alatt " + r.years + " év; a bérlés költsége " + money(r.renting) + ". " +
(r.breakEven !== null ? "A két összeg körülbelül " + fmtNum(r.breakEven, 2) + " év." : "A bérleti díj alacsonyabb, mint a havi jelzáloghitel-törlesztés, ezért a két összeg sosem találkozik.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Olcsóbb választás végösszege: " + money(cheaper);
ctx.legendB.textContent = "Legdrágább választás végösszege: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Sáv, amely az olcsóbb végösszeget mutatja: " + money(cheaper) + " a legdrágább végösszeghez képest " + money(dearer));
renderTable(ctx.breakBody, [
["Havi jelzáloghitel-törlesztés (30 éves futamidő)", money(r.payment)],
["A vásárlás teljes költsége " + r.years + " év", money(r.buying)],
["A bérlés teljes költsége " + r.years + " év", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Megtérülési év", r.breakEven !== null ? "Körülbelül " + fmtNum(r.breakEven, 2) + " év" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Kedvezmény százalék", max: 100 },
{ id: "tax", label: "Adó százalék", max: 100 },
{ id: "tip", label: "Borravaló százalék", max: 100 }]);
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
sentenceText: "Egy " + money(r.discountAmount) + " kedvezmény, " + money(r.taxAmount) + " adó és egy " + money(r.tipAmount) + " borravaló, az összeg " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Végső összeg: " + money(r.total);
ctx.legendB.textContent = "Kedvezmény előtti ár: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Sáv, amely a végső összeget mutatja: " + money(r.total) + " a kiinduló árhoz képest " + money(r.price));
renderTable(ctx.breakBody, [
["Kedvezmény előtti ár", money(r.price)],
["Kedvezmény (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Kedvezmény utáni ár", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Végső összeg (az Ön eredménye)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Válassza ki, mit vált át: hossz, súly, térfogat, hőmérséklet, terület vagy sebesség." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Válasszon hőmérsékleti mértékegységet: Celsius, Fahrenheit vagy Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Válasszon kiinduló és cél mértékegységet ehhez: " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " " + fmtNum(r.converted, 4) + " " + r.to + ". A fordítottja 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Átváltva: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Eredeti: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Sáv, amely az átváltott értéket mutatja: " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Átváltott érték (az Ön eredménye)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Átváltási tényező", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Fordított átváltás", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Az A csomag ára" }, { id: "size_a", label: "Az A csomag mérete" }, { id: "price_b", label: "A B csomag ára" }, { id: "size_b", label: "A B csomag mérete" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Az A csomag a jobb érték";
if (r.ub < r.ua) return "A B csomag a jobb érték";
return "Mindkét csomag ugyanannyiba kerül";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Az A csomag megtakarít $" + fmtNum(r.ub - r.ua, 4) + " egységenként." :
r.ub < r.ua ? "A B csomag megtakarít $" + fmtNum(r.ua - r.ub, 4) + " egységenként." : "Mindkét csomag egységenként ugyanannyiba kerül.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "A csomag: $" + fmtNum(r.ua, 4) + " egységenként. B csomag: $" + fmtNum(r.ub, 4) + " egységenként. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Olcsóbb csomag: $" + fmtNum(cheaper, 4) + " egységenként";
ctx.legendB.textContent = "Legdrágább csomag: $" + fmtNum(dearer, 4) + " egységenként";
ctx.bar.setAttribute("aria-label", "Sáv, amely az olcsóbb egységárat mutatja a legdrágábbhoz képest");
renderTable(ctx.breakBody, [
["Az A csomag egységára", "$" + fmtNum(r.ua, 4) + " egységenként"],
["A B csomag egységára", "$" + fmtNum(r.ub, 4) + " egységenként"],
["Különbség egységenként", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Jobb érték (az Ön eredménye)", verdict]
]);
}
};
ENGINES["conception"] = {
      compute: function (inputs) {
        var method = String(inputs.method || "lmp");
        var raw = (inputs.date === null || inputs.date === undefined) ? "" : String(inputs.date).trim();
        if (raw === "") return { state: "empty", message: "Válassza ki a dátumot a választott módszerhez, és a fogantatási becslés itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Az a dátum nem valódi naptári dátum. Válassza ki a dátumot a naptármezőből." };
        var conception, due, lmpImplied;
        if (method === "due") {
          due = date;
          conception = addDays(date, -266);
          lmpImplied = addDays(date, -280);
        } else if (method === "scan") {
          var w = numVal(inputs.scanweeks, { label: "Terhességi hetek az ultrahangnál", min: 0, max: 45 });
          if (!w.ok) return w;
          var d = numVal(inputs.scandays, { label: "Plusz napok az ultrahangnál", min: 0, max: 6 });
          if (!d.ok) return d;
          var ga = w.value * 7 + d.value;
          conception = addDays(date, -ga + 14);
          due = addDays(conception, 266);
          lmpImplied = addDays(date, -ga);
        } else {
          var cyc = numVal(inputs.cycle, { label: "Ciklushossz", min: 20, max: 45 });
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
        var sentence = "A fogantatás legvalószínűbb dátuma " + fmtDate(r.conception) +
          ". A legtermékenyebb ablak: " + fmtDate(r.fertileStart) + " \u2013 " + fmtDate(r.fertileEnd) +
          ", a becsült esedékesség pedig " + fmtDate(r.due) + ".";
        if (r.pregnantNow) {
          sentence += " Így ma körülbelül " + r.weeksToday + " " + pluralWord(r.weeksToday, "hét", "hét") +
            " és " + r.daysToday + " " + pluralWord(r.daysToday, "nap", "nap") + " terhes.";
        }
        sentence += " Ez csak becslés, nem orvosi tanács.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtDate(r.conception), sentenceText: sentence
        });
        renderBar(ctx.bar, r.gaDays > 280 ? 100 : Math.max(0, r.gaDays / 280 * 100));
        ctx.legendA.textContent = "Legvalószínűbb fogantatási dátum: " + fmtDate(r.conception);
        ctx.legendB.textContent = "Becsült esedékesség: " + fmtDate(r.due);
        ctx.bar.setAttribute("aria-label", "Sáv: a terhesség előrehaladása az utolsó menstruációtól az esedékesség felé");
        var rows = [
          ["Legvalószínűbb fogantatási dátum (az Ön eredménye)", fmtDate(r.conception)],
          ["Legtermékenyebb ablak", fmtDate(r.fertileStart) + " \u2013 " + fmtDate(r.fertileEnd)],
          ["Becsült esedékesség", fmtDate(r.due)]
        ];
        if (r.pregnantNow) rows.push(["A terhesség hete ma", r.weeksToday + " hét, " + r.daysToday + " nap"]);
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
            dateLabel.textContent = m === "due" ? "Az Ön esedékessége" : m === "scan" ? "Az ultrahangvizsgálat dátuma" : "Az utolsó menstruációja első napja";
          }
        };
        methodEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };
ENGINES["ovulation"] = {
      compute: function (inputs) {
        var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        if (raw === "") return { state: "empty", message: "Válassza ki az utolsó menstruációja első napját, és írja be a ciklushosszát, és az ovulációs napja itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia." };
        var lmp = parseDate(raw);
        if (!lmp) return { state: "invalid", message: "Az a dátum nem valódi naptári dátum. Válassza ki a dátumot a naptármezőből." };
        var cyc = numVal(inputs.cycle, { label: "Ciklushossz", min: 20, max: 45 });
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
          sentenceText: "Egy " + r.cycle + " napos ciklussal, amely " + fmtDate(r.lmp) + "-án kezdődik, az ovuláció legvalószínűbben " +
            fmtDate(r.ovulation) + "-án van (a ciklus " + r.cycleDay + ". napja). A legtermékenyebb ablak " +
            fmtDate(r.fertileStart) + " és " + fmtDate(r.fertileEnd) + " között van, és a következő menstruáció " +
            fmtDate(r.nextPeriod) + "-án esedékes. Ez csak becslés, nem orvosi tanács."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.cycleDay / r.cycle * 100)));
        ctx.legendA.textContent = "Ovulációs nap: " + fmtDate(r.ovulation);
        ctx.legendB.textContent = "Következő menstruáció: " + fmtDate(r.nextPeriod);
        ctx.bar.setAttribute("aria-label", "Sáv: ovuláció egy " + r.cycle + " napos ciklus " + r.cycleDay + ". napján");
        renderTable(ctx.breakBody, [
          ["Ovulációs nap (az Ön eredménye)", fmtDate(r.ovulation)],
          ["Legtermékenyebb ablak", fmtDate(r.fertileStart) + " \u2013 " + fmtDate(r.fertileEnd)],
          ["Következő menstruáció esedékes", fmtDate(r.nextPeriod)],
          ["Az utolsó menstruáció első napja", fmtDate(r.lmp)],
          ["Ciklushossz", r.cycle + " nap"]
        ]);
      }
    };
ENGINES["pregnancy-week"] = {
      compute: function (inputs) {
        var lmpRaw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
        var asofRaw = (inputs.asof === null || inputs.asof === undefined) ? "" : String(inputs.asof).trim();
        if (lmpRaw === "" || asofRaw === "") {
          return { state: "empty", message: "Válassza ki az utolsó menstruációja első napját és azt a dátumot, ameddig mér, és a terhesség hete itt jelenik meg \u2014 nincs gomb, amit meg kellene nyomnia." };
        }
        var lmp = parseDate(lmpRaw), asof = parseDate(asofRaw);
        if (!lmp || !asof) return { state: "invalid", message: "Az egyik dátum nem valódi naptári dátum. Válassza ki mindkét dátumot a naptármezőkből." };
        if (asof.getTime() < lmp.getTime()) return { state: "invalid", message: "A mérés dátuma az utolsó menstruáció első napja előtt van. Válasszon olyan mérési dátumot, amely azon a napon vagy azután van." };
        var diff = daysBetween(lmp, asof);
        var weeks = Math.floor(diff / 7), days = diff % 7;
        var trimester = diff <= 97 ? "Első trimeszter (1\u201313. hét)" : diff <= 195 ? "Második trimeszter (14\u201327. hét)" : "Harmadik trimeszter (28\u201340. hét)";
        return { state: "ok", lmp: lmp, asof: asof, diff: diff, weeks: weeks, days: days,
                 trimester: trimester, due: addDays(lmp, 280), daysToDue: 280 - diff };
      },
      format: function (r) {
        return r.weeks + " " + pluralWord(r.weeks, "hét", "hét") + ", " + r.days + " " + pluralWord(r.days, "nap", "nap");
      },
      render: function (ctx, r) {
        var text = this.format(r);
        var dueText = r.daysToDue > 0 ? " A becsült esedékesség " + fmtDate(r.due) + ", " + r.daysToDue + " " + pluralWord(r.daysToDue, "nap", "nap") + " múlva."
          : r.daysToDue === 0 ? " A mérés dátuma maga a becsült esedékesség."
          : " A becsült esedékesség " + fmtDate(r.due) + " volt, " + (-r.daysToDue) + " " + pluralWord(-r.daysToDue, "nap", "nap") + " nappal a mérés dátuma előtt.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: text,
          sentenceText: fmtDate(r.asof) + "-án Ön " + r.weeks + " " + pluralWord(r.weeks, "hét", "hét") +
            " és " + r.days + " " + pluralWord(r.days, "nap", "nap") + " terhes \u2014 " +
            (r.trimester.indexOf("Első") === 0 ? "az első" : r.trimester.indexOf("Második") === 0 ? "a második" : "a harmadik") +
            " trimeszterben." + dueText + " Ez csak becslés, nem orvosi tanács."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.diff / 280 * 100)));
        ctx.legendA.textContent = "A terhesség hete: " + text;
        ctx.legendB.textContent = "Teljes terhesség: 40 hét";
        ctx.bar.setAttribute("aria-label", "Sáv: " + text + " a 40 hétből");
        renderTable(ctx.breakBody, [
          ["A terhesség hete (az Ön eredménye)", text],
          ["Trimeszter", r.trimester],
          ["Terhes napok összesen", fmtNum(r.diff, 0)],
          ["Becsült esedékesség", fmtDate(r.due)],
          ["Napok az esedékességig", r.daysToDue >= 0 ? fmtNum(r.daysToDue, 0) : "Elmúlt ennyivel: " + fmtNum(-r.daysToDue, 0)]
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
          if (dobRaw === "") missing.push("a születési dátumot");
          if (asofRaw === "") missing.push("az \u201Céletkor ezen a napon\u201D dátumot");
          return { state: "empty", message: "Írja be " + missing.join(" és ") + " fent, és a baba pontos életkora megjelenik itt \u2014 nem kell gombot megnyomni." };
        }
        var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
        if (!dob || !asof) return { state: "invalid", message: "Az egyik dátum nem volt olvasható. Kérjük, válassza ki mindkét dátumot újra." };
        if (dob.getFullYear() < 1900) return { state: "invalid", message: "Egy 1900 előtti születési dátum nem lehet helyes egy babánál. Kérjük, ellenőrizze az évet." };
        if (asof < dob) return { state: "invalid", message: "Az \u201Céletkor ezen a napon\u201D dátum a születési dátum előtt van. Kérjük, a születési dátummal egyező vagy annál későbbi dátumot válasszon." };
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
          if (n % 12 === 0) return (n / 12) + pluralWord(n / 12, " év", " év");
          if (n > 12) return Math.floor(n / 12) + pluralWord(Math.floor(n / 12), " év", " év") + " " + (n % 12) + pluralWord(n % 12, " hónap", " hónap");
          return n + pluralWord(n, " hónap", " hónap");
        }
        var msList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 21, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204, 216, 228, 240];
        function fmtParts(yy, mm, dd) {
          var parts = [];
          if (yy) parts.push(yy + pluralWord(yy, " év", " év"));
          if (mm) parts.push(mm + pluralWord(mm, " hónap", " hónap"));
          if (dd || !parts.length) parts.push(dd + pluralWord(dd, " nap", " nap"));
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
              ? " Ma van pontosan a " + r.nextMs.label + " mérföldkő."
              : " A következő mérföldkő: " + r.nextMs.label + ", ekkor: " + fmtDateLong(r.nextMs.date) + ".")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.value,
          sentenceText: "A baba életkora: " + r.value + " \u2014 összesen " + fmtNum(r.totalDays, 0) + " nap." + msText
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "Életkor: " + r.value;
        ctx.legendB.textContent = r.nextMs ? "Következő mérföldkő: " + r.nextMs.label + " (" + fmtDate(r.nextMs.date) + ")" : "Következő mérföldkő: \u2014";
        ctx.bar.setAttribute("aria-label", "Sáv: haladás az előző mérföldkőtől a következőig");
        renderTable(ctx.breakBody, [
          ["Életkor (az Ön eredménye)", r.value],
          ["Összes nap", fmtNum(r.totalDays, 0)],
          ["Életkor hetekben", fmtNum(r.weeks, 0) + pluralWord(r.weeks, " hét", " hét") + (r.wdays ? " és " + r.wdays + pluralWord(r.wdays, " nap", " nap") : "")],
          ["Betöltött hónapok", fmtNum(r.totalMonths, 0) + (r.days ? " és " + r.days + pluralWord(r.days, " plusz nap", " plusz nap") : "")],
          ["Születési dátum", fmtDateLong(r.dob)],
          ["Életkor mérve ekkor", fmtDateLong(r.asof)],
          ["Következő mérföldkő", r.nextMs ? r.nextMs.label + " \u2014 " + fmtDateLong(r.nextMs.date) + (r.nextMs.today ? " (ma)" : "") : "\u2014"]
        ]);
      }
    };

    ENGINES["child-bmi"] = {
      compute: function (v) {
        var sex = (v.sex || "boy") === "girl" ? "girl" : "boy";
        var units = v.units || "metric";
        var g = readNums(v, [
          { id: "ageyears", label: "Életkor (év)", min: 0, max: 20 },
          { id: "agemonths", label: "Életkor (plusz hónapok)", min: 0, max: 11 },
          { id: "height", label: "Magasság", min: 0, allowZero: false },
          { id: "weight", label: "Testsúly", min: 0, allowZero: false }
        ], "Írja be a gyermek életkorát, magasságát és testsúlyát, és a BMI percentilis megjelenik itt \u2014 nem kell gombot megnyomni.");
        if (!g.ok) return g;
        var ay = g.values.ageyears, am = g.values.agemonths, h = g.values.height, w = g.values.weight;
        if (ay !== Math.floor(ay) || am !== Math.floor(am)) return { state: "invalid", message: "Az életkornak egész évekből és egész plusz hónapokból kell állnia, például 10 év és 6 hónap. Kérjük, módosítsa az életkort." };
        var totalMonths = ay * 12 + am;
        if (totalMonths < 24 || totalMonths > 240) return { state: "invalid", message: "A CDC életkor szerinti BMI-táblázatai a 2 és 20 év közötti életkort fedik le. Az ezen kívül eső gyermek esetén használja a felnőtt BMI-kalkulátort vagy egy orvos táblázatát." };
        if (units === "metric") {
          if (h < 50 || h > 250) return { state: "invalid", message: "A centiméterben megadott magasságnak 50 és 250 között kell lennie. Kérjük, ebben a tartományban adjon meg magasságot." };
          if (w < 5 || w > 400) return { state: "invalid", message: "A kilogrammban megadott testsúlynak 5 és 400 között kell lennie. Kérjük, ebben a tartományban adjon meg testsúlyt." };
        } else {
          if (h < 20 || h > 100) return { state: "invalid", message: "A hüvelykben megadott magasságnak 20 és 100 között kell lennie. Kérjük, ebben a tartományban adjon meg magasságot." };
          if (w < 11 || w > 880) return { state: "invalid", message: "A fontban megadott testsúlynak 11 és 880 között kell lennie. Kérjük, ebben a tartományban adjon meg testsúlyt." };
        }
        var bmi = units === "metric" ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
        var idx = CDC_BMI_AGES.indexOf(totalMonths + 0.5);
        if (idx < 0) return { state: "invalid", message: "Ez az életkor kívül esik a CDC táblázaton. Kérjük, ellenőrizze az életkort." };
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
        var cat = pct < 5 ? "Alulsúlyos" : pct < 85 ? "Egészséges testsúly" : pct < 95 ? "Túlsúlyos" : "Elhízás";
        function bmiAt(zz) { return M * Math.pow(1 + L * S * zz, 1 / L); }
        return { state: "ok", value: pct, bmi: bmi, z: z, pct: pct, cat: cat, sex: sex, units: units,
                 ageyears: ay, agemonths: am, totalMonths: totalMonths, height: h, weight: w,
                 lowBmi: bmiAt(-1.644854), highBmi: bmiAt(1.036433) };
      },
      format: function (r) {
        var whole = Math.max(1, Math.min(99, roundHalfUp(r.pct, 0)));
        var sfx = "";
        var mod10 = whole % 10, mod100 = whole % 100;
        if (mod10 === 1 && mod100 !== 11) sfx = "";
        else if (mod10 === 2 && mod100 !== 12) sfx = "";
        else if (mod10 === 3 && mod100 !== 13) sfx = "";
        return whole + sfx + ". percentilis (" + r.cat + ")";
      },
      render: function (ctx, r) {
        var ageText = r.ageyears + pluralWord(r.ageyears, " év", " év") + (r.agemonths ? " " + r.agemonths + pluralWord(r.agemonths, " hónap", " hónap") : "");
        var rangeText = r.cat === "Egészséges testsúly" ? "az egészséges testsúlytartomány (5. percentilistől a 85. alatt)"
          : r.cat === "Alulsúlyos" ? "az alulsúlyos tartomány (az 5. percentilis alatt)"
          : r.cat === "Túlsúlyos" ? "a túlsúlyos tartomány (85. percentilistől a 95. alatt)"
          : "az elhízás tartománya (95. percentilis és felette)";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: this.format(r),
          sentenceText: "A BMI értéke " + fmtNum(r.bmi, 2) + " \u2014 ez a " + (r.sex === "boy" ? "fiú" : "lány") + " (" + ageText + ") a " + fmtNum(r.pct, 1) + ". percentilisben van \u2014 " + rangeText + " a CDC növekedési táblázatok szerint. Ez szűrő útmutató, nem diagnózis; a gyermekek nagyon eltérő ütemben nőnek."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.pct)));
        ctx.legendA.textContent = "Percentilis: " + fmtNum(r.pct, 1);
        ctx.legendB.textContent = "Egészséges tartomány: 5. és 85. percentilis között";
        ctx.bar.setAttribute("aria-label", "Sáv: a BMI percentilis " + fmtNum(r.pct, 1) + " 0 és 100 közötti skálán");
        renderTable(ctx.breakBody, [
          ["BMI (testtömegindex)", fmtNum(r.bmi, 2)],
          ["Percentilis (az Ön eredménye)", fmtNum(r.pct, 1)],
          ["Kategória", r.cat],
          ["Z-érték (CDC LMS)", fmtNum(r.z, 2)],
          ["Egészséges BMI-tartomány ebben az életkorban (5.\u201385. percentilis)", fmtNum(r.lowBmi, 1) + " és " + fmtNum(r.highBmi, 1)],
          ["Életkor", ageText],
          ["Magasság", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " in")],
          ["Testsúly", fmtNum(r.weight, 1) + (r.units === "metric" ? " kg" : " lb")]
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
          return { state: "empty", message: "Írja be a " + (sex === "male" ? "mellkas és derék" : "mell, derék és csípő") + " méreteit fent, és a testalkata megjelenik itt \u2014 nem kell gombot megnyomni." };
        }
        var specs = [
          { id: "bust", label: sex === "male" ? "Mellkas" : "Mell", min: 0, allowZero: false },
          { id: "waist", label: "Derék", min: 0, allowZero: false }
        ];
        if (sex === "female") specs.push({ id: "hip", label: "Csípő", min: 0, allowZero: false });
        var g = readNums(v, specs, "Írja be a méreteit fent, és a testalkata megjelenik itt \u2014 nem kell gombot megnyomni.");
        if (!g.ok) return g;
        var conv = units === "cm" ? 1 / 2.54 : 1;
        var bust = g.values.bust * conv, waist = g.values.waist * conv, hip = sex === "female" ? g.values.hip * conv : 0;
        if (bust < 10 || bust > 100 || waist < 10 || waist > 100 || (sex === "female" && (hip < 10 || hip > 100))) {
          return { state: "invalid", message: "Ezek a méretek kívül esnek a tartományon \u2014 átváltás után mindegyiknek 10 és 100 hüvelyk között kell lennie. Kérjük, ellenőrizze őket és a választott mértékegységet." };
        }
        var cat, detail;
        if (sex === "female") {
          var bw = bust - waist, hw = hip - waist, hb = hip - bust, bh = bust - hip;
          if (bw >= 9 && hw >= 10 && hb < 3.6 && bh <= 1) { cat = "Homokóra"; detail = "A mell és a csípő mérete közel van egymáshoz, és mindkettő egyértelműen szélesebb a deréknál (legalább 9 hüvelykkel / 25 cm-rel keskenyebb), a klasszikus homokóra minta."; }
          else if (hb >= 3.6) { cat = "Körte"; detail = "A csípő legalább 3,6 hüvelykkel (kb. 9 cm-rel) szélesebb a mellnél, így a legszélesebb pont a csípőnél van \u2014 a körte (háromszög) minta."; }
          else if (bh >= 3.6) { cat = "Fordított háromszög"; detail = "A mell legalább 3,6 hüvelykkel (kb. 9 cm-rel) szélesebb a csípőnél, így a legszélesebb pont a vállaknál és a mellnél van \u2014 a fordított háromszög minta."; }
          else if (bw < 9 && hw < 10 && waist >= 0.9 * bust) { cat = "Alma"; detail = "A derék közel van a mell méretéhez (kb. 10%-on belül), a mell és a csípő között nincs erős különbség \u2014 az alma (ovális) minta."; }
          else { cat = "Téglalap"; detail = "A mell, a derék és a csípő mérete meglehetősen közel van egymáshoz, a deréknál nincs erős szűkülés \u2014 a téglalap (egyenes) minta."; }
          return { state: "ok", value: cat, cat: cat, detail: detail, sex: sex, units: units, bust: bust, waist: waist, hip: hip,
                   bw: bw, hw: hw, barPct: Math.max(0, Math.min(100, waist / Math.max(bust, hip) * 100)) };
        }
        var drop = bust - waist;
        if (drop >= 6) { cat = "Fordított háromszög"; detail = "A mellkas 6 hüvelykkel (kb. 15 cm-rel) vagy többel szélesebb a deréknál \u2014 az atletikus fordított háromszög (V-alak) minta."; }
        else if (drop >= 2) { cat = "Trapéz"; detail = "A mellkas kicsit szélesebb a deréknál (2 és 6 hüvelyk között) \u2014 a trapéz minta, közel az átlagos férfi testalkathoz."; }
        else if (drop > -2) { cat = "Téglalap"; detail = "A mellkas és a derék kb. 2 hüvelykön belül van egymástól \u2014 a téglalap (egyenes) minta."; }
        else if (drop > -6) { cat = "Háromszög"; detail = "A derék 2 és 6 hüvelyk között szélesebb a mellkasnál \u2014 a háromszög (körte) minta."; }
        else { cat = "Ovális"; detail = "A derék 6 hüvelykkel (kb. 15 cm-rel) vagy többel szélesebb a mellkasnál \u2014 az ovális (alma) minta."; }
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
          sentenceText: "A méretei ezt a mintát követik: " + r.cat.toLowerCase() + ". " + r.detail + " A testalkat-címkék durva útmutatók a ruhák illeszkedéséhez, nem egészségügyi mérőszámok."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Az Ön alkata: " + r.cat;
        ctx.legendB.textContent = r.sex === "male" ? "Mellkas mínusz derék: " + fmtNum(r.drop, 1) + " in" : "Derék szűkülése: " + fmtNum(Math.min(r.bw, r.hw), 1) + " in";
        ctx.bar.setAttribute("aria-label", "Sáv: a derék a legszélesebb mérethez viszonyítva");
        var rows = [
          [r.sex === "male" ? "Mellkas" : "Mell", typed(r.bust)],
          ["Derék", typed(r.waist)]
        ];
        if (r.sex === "female") {
          rows.push(["Csípő", typed(r.hip)]);
          rows.push(["Mell mínusz derék", fmtNum(r.bw, 1) + " in"]);
          rows.push(["Csípő mínusz derék", fmtNum(r.hw, 1) + " in"]);
        } else {
          rows.push(["Mellkas mínusz derék (a \u201Cesés\u201D)", fmtNum(r.drop, 1) + " in"]);
        }
        rows.push(["Testalkat (az Ön eredménye)", r.cat]);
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
          if (bustLabel) bustLabel.textContent = male ? "Mellkas" : "Mell";
        };
        sexEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };

