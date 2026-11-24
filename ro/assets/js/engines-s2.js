ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: " Suma împrumutului" }, { id: "rate", label: " Rata anuală a dobânzii" }, { id: "years", label: " Durata împrumutului" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: " Durata împrumutului nu poate fi zero ani." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: " Rata ta lunară este " + money(r.payment) + "  . Peste " + r.years + " " + pluralWord(r.years, "year", "years") + "  plătești " + money(total) + "  în total, din care " + money(r.totalInterest) + "  este dobândă."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = " Suma împrumutului: " + money(r.amount);
ctx.legendB.textContent = " Dobânda totală: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", " Bară care arată suma împrumutului " + money(r.amount) + "  din totalul plătit " + money(total));
var rows = [[" Rata lunară", money(r.payment)], [" Totalul plătit pe " + r.years + "  ani", money(total)], [" Dobânda totală", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push([" Anul " + y.year + " \u2014 interest", money(y.interest)]);
rows.push([" Anul " + y.year + " \u2014 principal", money(y.principal)]);
rows.push([" Anul " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push([" Luna " + m.month + "  plată", money(r.payment) + "  (dobânda " + money(m.interest) + "  , principalul " + money(m.principal) + "  , soldul " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: " Alege bărbat sau femeie." };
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
cat = v < 6 ? " Grăsimea esențială" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? " Grăsimea esențială" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: " Grăsime corporală aproximativ " + fmtNum(r.value, 1) + "  % (Metoda Marinei SUA). Categoria: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = " Grăsimea ta corporală: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = " Categoria: " + r.category;
ctx.bar.setAttribute("aria-label", " Bară care arată grăsimea corporală " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
[" Procentul de grăsime corporală (rezultatul tău)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + "  kg"],
[" Masa de grăsime", fmtNum(r.fatMass, 1) + "  kg"],
[" Masa slabă", fmtNum(r.leanMass, 1) + "  kg"],
[" Talia minus gâtul", fmtNum(r.waist - r.neck, 2) + "  cm"],
["Height", fmtNum(r.height, 2) + "  cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: " Venitul lunar" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return " Nevoi " + money(r.needs) + "  , Dorințe " + money(r.wants) + "  , Economii " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " 50% pentru nevoi, 30% pentru dorințe și 20% pentru economii, din " + money(r.income) + "  pe lună după impozit."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = " Nevoi (50%): " + money(r.needs);
ctx.legendB.textContent = " Dorințe (30%) și economii (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", " Bară care arată nevoile la 50% din venit");
renderTable(ctx.breakBody, [
[" Venitul lunar după impozit", money(r.income)],
[" Nevoi (50%)", money(r.needs)],
[" Dorințe (30%)", money(r.wants)],
[" Economii (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: " Soldul cardului" }, { id: "rate", label: " Rata anuală a dobânzii" }, { id: "payment", label: " Rata lunară" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: " Rata lunară trebuie să fie mai mare de $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: " Plata ta de " + money(r.values.payment) + "  nu acoperă dobânda lunară de " + money(firstInterest) + "  , deci soldul nu scade niciodată." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + "  luni, " + money(r.interest) + "  dobândă"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Totalul plătit " + money(r.totalPaid) + "  peste " + r.months + "  luni. Dobânda din prima lună " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = " Soldul cardului: " + money(r.balance);
ctx.legendB.textContent = " Dobânda totală: " + money(r.interest);
ctx.bar.setAttribute("aria-label", " Bară care arată soldul cardului " + money(r.balance) + "  din totalul plătit " + money(r.totalPaid));
renderTable(ctx.breakBody, [
[" Luni până la achitarea cardului", r.months + "  luni"],
[" Totalul plătit", money(r.totalPaid)],
[" Dobânda totală (rezultatul tău)", money(r.interest)],
[" Dobânda din prima lună", money(r.firstInterest)],
[" Ultima plată", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: " Cursul de schimb" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + "  la o rată de " + fmtNum(r.rate, 2) + "  se convertește la " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = " Suma: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = " Suma convertită: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", " Bară care arată suma " + fmtNum(r.amount, 2) + "  față de suma convertită " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
[" Suma de convertit", fmtNum(r.amount, 2)],
[" Cursul de schimb (tastat de tine)", fmtNum(r.rate, 2)],
[" Suma convertită (rezultatul tău)", fmtNum(r.converted, 2)],
[" Cursul invers", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
[" Aceeași sumă la o rată de 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: " Plata lunară totală" }, { id: "balance1", label: " Soldul datoriei 1" }, { id: "rate1", label: " Rata anuală a datoriei 1" }, { id: "balance2", label: " Soldul datoriei 2" }, { id: "rate2", label: " Rata anuală a datoriei 2" }, { id: "balance3", label: " Soldul datoriei 3" }, { id: "rate3", label: " Rata anuală a datoriei 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: " Rata lunară trebuie să fie mai mare de $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: " Datoria " + i });
});
if (!debts.length) return { state: "invalid", message: " Adaugă cel puțin o datorie cu un sold peste $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: " Plata ta de " + money(r.values.payment) + "  nu acoperă dobânda lunară de " + money(firstInterest) + "  , deci datoriile nu scad niciodată." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: " Această plată nu achită niciodată datoriile." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return " Bulgărele de zăpadă: " + r.snow.months + "  luni, " + money(r.snow.interest) + "  dobândă. Avalanșa: " + r.aval.months + "  luni, " + money(r.aval.interest) + "  dobândă.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Datoria totală " + money(r.total) + "  . Ordinea bulgărelui de zăpadă: " + r.snowOrder + "  . Ordinea avalanșei: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = " Datoria totală: " + money(r.total);
ctx.legendB.textContent = " Dobânda avalanșei: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", " Bară care arată datoria totală " + money(r.total) + "  din datorie plus dobânda avalanșei");
renderTable(ctx.breakBody, [
[" Datoria totală", money(r.total)],
[" Rata lunară", money(r.payment)],
[" Lunile bulgărelui de zăpadă", r.snow.months + "  luni"],
[" Dobânda bulgărelui de zăpadă", money(r.snow.interest)],
[" Lunile avalanșei", r.aval.months + "  luni"],
[" Dobânda avalanșei", money(r.aval.interest)],
[" Ordinea bulgărelui de zăpadă", r.snowOrder],
[" Ordinea avalanșei", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: " Prețul locuinței" }, { id: "percent", label: " Procentul avansului", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: " Avans " + money(r.deposit) + "  pe o " + money(r.price) + "  locuința lasă un împrumut de " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = " Avans: " + money(r.deposit);
ctx.legendB.textContent = " Împrumutul rămas de împrumutat: " + money(r.loan);
ctx.bar.setAttribute("aria-label", " Bară care arată avansul " + money(r.deposit) + "  din prețul locuinței " + money(r.price));
renderTable(ctx.breakBody, [
[" Prețul locuinței", money(r.price)],
[" Procentul avansului", fmtNum(r.percent, 2) + "%"],
[" Avans (rezultatul tău)", money(r.deposit)],
[" Împrumutul rămas de împrumutat", money(r.loan)],
[" Avans la 5%", money(r.price * 0.05)],
[" Avans la 10%", money(r.price * 0.10)],
[" Avans la 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: " Mile conduse într-un an" }, { id: "mpg", label: " Mile pe galon" }, { id: "fuel_price", label: " Prețul benzinei pe galon" }, { id: "kwh_per_mile", label: " kWh folosiți pe milă" }, { id: "elec_price", label: " Prețul electricității pe kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return " Benzina: " + money(r.petrol) + "  pe an, Electric: " + money(r.ev) + "  pe an"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = " Cu 0 mile pe an, ambele costă $0.00 pe an.";
else if (r.petrol < r.ev) sentence = " Costurile benzinei " + money(diff) + "  mai puțin pe an. Benzina este " + money(r.petrol / r.miles) + "  pe milă; electricul este " + money(r.ev / r.miles) + "  pe milă.";
else if (r.ev < r.petrol) sentence = " Costurile electrice " + money(diff) + "  mai puțin pe an. Benzina este " + money(r.petrol / r.miles) + "  pe milă; electricul este " + money(r.ev / r.miles) + "  pe milă.";
else sentence = " Ambele costă la fel pe an.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = " Benzina: " + money(r.petrol) + "  pe an";
ctx.legendB.textContent = " Electric: " + money(r.ev) + "  pe an";
ctx.bar.setAttribute("aria-label", " Bară care arată costul anual mai ieftin față de cel mai scump");
renderTable(ctx.breakBody, [
[" Costul benzinei pe an", money(r.petrol)],
[" Costul electric pe an", money(r.ev)],
[" Diferența pe an", money(diff)],
[" Costul benzinei pe milă", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
[" Costul electric pe milă", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: " Curs " + i + "  ore de credit", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: " Curs " + i + "  nota trebuie să fie A, B, C, D sau F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: " Curs " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: " Curs " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: " Adaugă cel puțin un curs cu o notă și credite." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: " Punctele totale de notă " + fmtNum(r.totalPoints, 2) + "  peste " + r.totalCredits + "  credite."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = " GPA-ul tău: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = " Vârful scalei: 4.00";
ctx.bar.setAttribute("aria-label", " Bară care arată GPA " + fmtNum(r.gpa, 2) + "  din 4.00");
var rows = [[" Creditele totale", "" + r.totalCredits], [" Punctele totale de notă", fmtNum(r.totalPoints, 2)], [" GPA (rezultatul tău)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push([" Curs " + (i + 1) + " (" + c.grade + ", " + c.credits + "  credite)", fmtNum(c.points, 2) + "  puncte"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: " Venitul anual" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: " Alte plăți lunare ale datoriilor" }, { id: "rate", label: " Rata ipotecii" }, { id: "years", label: " Durata ipotecii" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: " Durata ipotecii nu poate fi zero ani." };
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
sentenceText: " Cea mai mare rată lunară " + money(r.payment) + "  susține un împrumut de " + money(r.loan) + " ; cu " + money(r.deposit) + "  avans, cel mai mare preț este " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = " Cel mai mare împrumut: " + money(r.loan);
ctx.legendB.textContent = " Avans: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", " Bară care arată cel mai mare împrumut " + money(r.loan) + "  din cel mai mare preț " + money(r.price));
renderTable(ctx.breakBody, [
[" Venitul lunar", money(r.income / 12)],
[" 28% din venitul lunar", money(r.income / 12 * 0.28)],
[" Cea mai mare rată lunară (după datorii)", money(r.payment)],
[" Cel mai mare împrumut", money(r.loan)],
["Deposit", money(r.deposit)],
[" Cel mai mare preț al locuinței", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: " Alege bărbat sau femeie." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  kg"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Intervalul sănătos " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + "  lb). Idealul Devine: " + fmtNum(r.devine, 1) + "  kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = " Intervalul sănătos: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  kg";
ctx.legendB.textContent = " Idealul Devine: " + fmtNum(r.devine, 1) + "  kg";
ctx.bar.setAttribute("aria-label", " Bară care arată greutatea ideală Devine în intervalul sănătos");
renderTable(ctx.breakBody, [
[" Cea mai mică greutate sănătoasă", fmtNum(r.low, 1) + "  kg"],
[" Cea mai mare greutate sănătoasă", fmtNum(r.high, 1) + "  kg"],
[" Cea mai mică greutate sănătoasă", fmtNum(r.low * 2.20462, 1) + "  lb"],
[" Cea mai mare greutate sănătoasă", fmtNum(r.high * 2.20462, 1) + "  lb"],
[" Greutatea ideală Devine", fmtNum(r.devine, 1) + "  kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: " Rata anuală a inflației" }]);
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
sentenceText: r.amount === 0 ? " O sumă de $0.00 rămâne $0.00, oricare ar fi rata." :
money(r.amount) + "  de la " + r.years + "  ani în urmă la " + fmtNum(r.rate, 2) + "  % pe an este " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = " Suma trecută: " + money(r.amount);
ctx.legendB.textContent = " Suma de astăzi: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", " Bară care arată suma trecută " + money(r.amount) + "  din suma de astăzi " + money(r.adjusted));
renderTable(ctx.breakBody, [
[" Suma din anul trecut", money(r.amount)],
[" Suma în banii de astăzi (rezultatul tău)", money(r.adjusted)],
[" Creșterea în dolari", money(rise)],
[" Creșterea în procente", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
[" Aceeași sumă la 2% pe an", money(r.amount * Math.pow(1.02, r.years))],
[" Aceeași sumă la 5% pe an", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: " Suma împrumutului A" }, { id: "rate_a", label: " Rata împrumutului A" }, { id: "years_a", label: " Durata împrumutului A" }, { id: "amount_b", label: " Suma împrumutului B" }, { id: "rate_b", label: " Rata împrumutului B" }, { id: "years_b", label: " Durata împrumutului B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: " Durata unui împrumut nu poate fi zero ani." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return " Împrumutul A costă " + money(r.ib - r.ia) + "  mai puțin în dobânda totală";
if (r.ib < r.ia) return " Împrumutul A costă " + money(r.ia - r.ib) + "  mai mult în dobânda totală";
return " Ambele împrumuturi costă la fel în dobânda totală";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Împrumutul A: " + money(r.pa) + "  pe lună, " + money(r.ia) + "  dobândă. Împrumutul B: " + money(r.pb) + "  pe lună, " + money(r.ib) + "  dobândă."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = " Dobânda împrumutului mai ieftin: " + money(cheaper);
ctx.legendB.textContent = " Dobânda împrumutului celui mai scump: " + money(dearer);
ctx.bar.setAttribute("aria-label", " Bară care arată dobânda totală mai ieftină " + money(cheaper) + "  față de cel mai scump " + money(dearer));
renderTable(ctx.breakBody, [
[" Rata lunară a împrumutului A", money(r.pa)],
[" Dobânda totală a împrumutului A", money(r.ia)],
[" Totalul plătit al împrumutului A", money(r.ta)],
[" Rata lunară a împrumutului B", money(r.pb)],
[" Dobânda totală a împrumutului B", money(r.ib)],
[" Totalul plătit al împrumutului B", money(r.tb)],
[" Diferența în dobânda totală", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: " Caloriile zilnice" },
{ id: "protein", label: " Procentul de proteine", max: 100 },
{ id: "carbs", label: " Procentul de carbohidrați", max: 100 },
{ id: "fat", label: " Procentul de grăsime", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return " Proteine " + r.protein + "  g, Carbohidrați " + r.carbs + "  g, Grăsimi " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Proteinele dau " + kcalP + "  calorii, carbohidrați " + kcalC + "  și grăsimi " + kcalF + "  , din gramele rotunjite."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = " Caloriile din proteine: " + kcalP;
ctx.legendB.textContent = " Caloriile din carbohidrați și grăsimi: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", " Bară care arată caloriile din proteine din total");
renderTable(ctx.breakBody, [
["Protein", r.protein + "  g (" + kcalP + "  calorii)"],
["Carbs", r.carbs + "  g (" + kcalC + "  calorii)"],
["Fat", r.fat + "  g (" + kcalF + "  calorii)"],
[" Totalul din gramele rotunjite", total + "  calorii"]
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
format: function (r) { return fmtPace(r.perKm) + "  min/km, " + fmtPace(r.perMile) + "  min/mile"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Viteza " + fmtNum(kmh, 2) + "  km/h (" + fmtNum(mph, 2) + "  mph) pe " + fmtNum(r.distance, 2) + "  km în " + fmtNum(r.time, 2) + "  minute."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = " Ritmul pe km: " + fmtPace(r.perKm) + "  min/km";
ctx.legendB.textContent = " Ritmul pe milă: " + fmtPace(r.perMile) + "  min/mile";
ctx.bar.setAttribute("aria-label", " Bară care arată viteza " + fmtNum(kmh, 2) + "  km/h din 20 km/h");
renderTable(ctx.breakBody, [
[" Ritmul pe kilometru", fmtPace(r.perKm) + "  min/km"],
[" Ritmul pe milă", fmtPace(r.perMile) + "  min/mile"],
["Speed", fmtNum(kmh, 2) + "  km/h"],
["Speed", fmtNum(mph, 2) + "  mph"],
["Distance", fmtNum(r.distance, 2) + "  km"],
["Time", fmtNum(r.time, 2) + "  minute"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: " Alege o dată validă pentru prima zi a ultimei tale menstruații." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: " Ultima menstruație nu poate începe în viitor." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? " După data scadentă" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: " Asta înseamnă 40 de săptămâni de la prima zi a ultimei menstruații. Ești aproximativ " + r.weeks + "  săptămâni însărcinată astăzi."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = " Săptămâni însărcinată: " + r.weeks;
ctx.legendB.textContent = " Sarcina completă: 40 de săptămâni";
ctx.bar.setAttribute("aria-label", " Bară care arată " + r.weeks + "  săptămâni din 40");
renderTable(ctx.breakBody, [
[" Data estimată a nașterii (rezultatul tău)", fmtDate(r.due)],
[" Săptămâna de sarcină", r.weeks + "  săptămâni"],
["Trimester", r.trimester],
[" Prima zi a ultimei menstruații", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: " Soldul împrumutului" }, { id: "current_rate", label: " Rata actuală" }, { id: "new_rate", label: " Noua rată" }, { id: "years", label: " Noua durată a împrumutului" }, { id: "costs", label: " Comisioanele de refinanțare" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: " Noua durată a împrumutului nu poate fi zero ani." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return " Economisește " + money(r.saving) + "  pe lună";
if (r.saving < 0) return " Costuri " + money(-r.saving) + "  mai mult pe lună";
return " Nicio schimbare în rata lunară";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " Vechea plată " + money(r.oldPayment) + "  , noua plată " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + "  comisioanele se plătesc singure în " + r.breakEven + "  luni." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : " Plățile sunt la fel.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = " Economia lunară: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = " Vechea rată lunară: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", " Bară care arată economia lunară " + money(Math.max(0, r.saving)) + "  față de vechea plată " + money(r.oldPayment));
renderTable(ctx.breakBody, [
[" Vechea rată lunară", money(r.oldPayment)],
[" Noua rată lunară", money(r.newPayment)],
[" Economia lunară (rezultatul tău)", money(r.saving)],
[" Comisioanele de refinanțare", money(r.costs)],
[" Luna de echilibru", r.breakEven !== null ? r.breakEven + "  luni" : " Nicio lună de echilibru"],
[" Economia pe toată durata (după comisioane)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: " Chiria lunară" }, { id: "price", label: " Prețul locuinței" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: " Rata ipotecii" }, { id: "years", label: " Ani de comparat" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: " Numărul de ani nu poate fi zero." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: " Avansul nu poate fi mai mare decât prețul locuinței." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return " Cumpărarea este mai ieftină cu " + money(r.renting - r.buying);
if (r.renting < r.buying) return " Chiria este mai ieftină cu " + money(r.buying - r.renting);
return " Ambele costă la fel";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: " Costurile de cumpărare " + money(r.buying) + "  peste " + r.years + "  ani; chiria costă " + money(r.renting) + ". " +
(r.breakEven !== null ? " Cele două totaluri se întâlnesc după aproximativ " + fmtNum(r.breakEven, 2) + "  ani." : " Chiria este sub rata lunară a ipotecii, deci cele două totaluri nu se întâlnesc niciodată.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = " Totalul alegerii mai ieftine: " + money(cheaper);
ctx.legendB.textContent = " Totalul alegerii celei mai scumpe: " + money(dearer);
ctx.bar.setAttribute("aria-label", " Bară care arată totalul mai ieftin " + money(cheaper) + "  față de cel mai scump total " + money(dearer));
renderTable(ctx.breakBody, [
[" Rata lunară a ipotecii (durată de 30 de ani)", money(r.payment)],
[" Costul total al cumpărării pe " + r.years + "  ani", money(r.buying)],
[" Costul total al chiriei pe " + r.years + "  ani", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
[" Anul de echilibru", r.breakEven !== null ? " Aproximativ " + fmtNum(r.breakEven, 2) + "  ani" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: " Procentul reducerii", max: 100 },
{ id: "tax", label: " Procentul impozitului", max: 100 },
{ id: "tip", label: " Procentul bacșișului", max: 100 }]);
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
sentenceText: " După un " + money(r.discountAmount) + "  reducere, " + money(r.taxAmount) + "  impozit și un " + money(r.tipAmount) + "  bacșiș, totalul este " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = " Totalul final: " + money(r.total);
ctx.legendB.textContent = " Prețul înainte de reducere: " + money(r.price);
ctx.bar.setAttribute("aria-label", " Bară care arată totalul final " + money(r.total) + "  față de prețul de pornire " + money(r.price));
renderTable(ctx.breakBody, [
[" Prețul înainte de reducere", money(r.price)],
[" Reducere (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
[" Prețul după reducere", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
[" Totalul final (rezultatul tău)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: " Alege ce convertești: lungime, greutate, volum, temperatură, suprafață sau viteză." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: " Alege o unitate de temperatură: Celsius, Fahrenheit sau Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: " Alege o unitate de pornire și o unitate de destinație pentru " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + "  este " + fmtNum(r.converted, 4) + " " + r.to + "  . Inversul este 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = " Convertit: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = " Originalul: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", " Bară care arată valoarea convertită " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [[" Valoarea convertită (rezultatul tău)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push([" Factorul de conversie", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push([" Conversia inversă", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: " Prețul pachetului A" }, { id: "size_a", label: " Mărimea pachetului A" }, { id: "price_b", label: " Prețul pachetului B" }, { id: "size_b", label: " Mărimea pachetului B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return " Pachetul A are o valoare mai bună";
if (r.ub < r.ua) return " Pachetul B are o valoare mai bună";
return " Ambele pachete costă la fel";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? " Pachetul A economisește $" + fmtNum(r.ub - r.ua, 4) + "  pe unitate." :
r.ub < r.ua ? " Pachetul B economisește $" + fmtNum(r.ua - r.ub, 4) + "  pe unitate." : " Ambele pachete costă la fel pe unitate.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: " Pachetul A: $" + fmtNum(r.ua, 4) + "  pe unitate. Pachetul B: $" + fmtNum(r.ub, 4) + "  pe unitate. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = " Pachetul mai ieftin: $" + fmtNum(cheaper, 4) + "  pe unitate";
ctx.legendB.textContent = " Pachetul cel mai scump: $" + fmtNum(dearer, 4) + "  pe unitate";
ctx.bar.setAttribute("aria-label", " Bară care arată prețul unitar mai ieftin față de cel mai scump");
renderTable(ctx.breakBody, [
[" Prețul unitar al pachetului A", "$" + fmtNum(r.ua, 4) + "  pe unitate"],
[" Prețul unitar al pachetului B", "$" + fmtNum(r.ub, 4) + "  pe unitate"],
[" Diferența pe unitate", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
[" Valoarea mai bună (rezultatul tău)", verdict]
]);
}
};
