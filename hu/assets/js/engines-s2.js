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
sentenceText: "Az Ön havi fizetése " + money(r.payment) + ". Több mint " + r.years + " " + pluralWord(r.years, "year", "years") + " fizet " + money(total) + " összesen, ebből " + money(r.totalInterest) + " kamat."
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
if (r.ua < r.ub) return "Az A csomag jobb érték";
if (r.ub < r.ua) return "A B csomag jobb érték";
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
