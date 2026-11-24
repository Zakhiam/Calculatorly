ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Cantidad del préstamo" }, { id: "rate", label: "Tasa anual de interés" }, { id: "years", label: "Plazo del préstamo" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "El plazo del préstamo no puede ser cero años." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Tu pago mensual es " + money(r.payment) + ". Más de " + r.years + " " + pluralWord(r.years, "year", "years") + " pagas " + money(total) + " en total, de los cuales " + money(r.totalInterest) + " es interés."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Cantidad del préstamo: " + money(r.amount);
ctx.legendB.textContent = "Interés total: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad del préstamo " + money(r.amount) + " del total pagado " + money(total));
var rows = [["Pago mensual", money(r.payment)], ["Total pagado durante " + r.years + " años", money(total)], ["Interés total", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Año " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Año " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Año " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Mes " + m.month + " pago", money(r.payment) + " (interés " + money(m.interest) + ", capital " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Elige hombre o mujer." };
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
cat = v < 6 ? "Grasa esencial" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Grasa esencial" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Grasa corporal de unos " + fmtNum(r.value, 1) + "% (método de la Marina de EE. UU.). Categoría: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tu grasa corporal: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Categoría: " + r.category;
ctx.bar.setAttribute("aria-label", "Barra que muestra la grasa corporal " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Porcentaje de grasa corporal (tu resultado)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Masa grasa", fmtNum(r.fatMass, 1) + " kg"],
["Masa magra", fmtNum(r.leanMass, 1) + " kg"],
["Cintura menos cuello", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Ingresos mensuales" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Necesidades " + money(r.needs) + ", Deseos " + money(r.wants) + ", Ahorros " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% para necesidades, 30% para deseos y 20% para ahorros, de " + money(r.income) + " al mes después de impuestos."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Necesidades (50%): " + money(r.needs);
ctx.legendB.textContent = "Deseos (30%) y ahorros (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Barra que muestra las necesidades al 50% de los ingresos");
renderTable(ctx.breakBody, [
["Ingresos mensuales después de impuestos", money(r.income)],
["Necesidades (50%)", money(r.needs)],
["Deseos (30%)", money(r.wants)],
["Ahorros (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo de la tarjeta" }, { id: "rate", label: "Tasa anual de interés" }, { id: "payment", label: "Pago mensual" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "El pago mensual debe ser mayor que $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Tu pago de " + money(r.values.payment) + " no cubre el interés mensual de " + money(firstInterest) + ", así que el saldo nunca baja." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " meses, " + money(r.interest) + " interés"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total pagado " + money(r.totalPaid) + " durante " + r.months + " meses. El interés del primer mes " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Saldo de la tarjeta: " + money(r.balance);
ctx.legendB.textContent = "Interés total: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Barra que muestra el saldo de la tarjeta " + money(r.balance) + " del total pagado " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Meses para liquidar la tarjeta", r.months + " meses"],
["Total pagado", money(r.totalPaid)],
["Interés total (tu resultado)", money(r.interest)],
["Interés del primer mes", money(r.firstInterest)],
["Último pago", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Tipo de cambio" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " a una tasa de " + fmtNum(r.rate, 2) + " se convierte en " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Cantidad: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Cantidad convertida: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad " + fmtNum(r.amount, 2) + " sobre el importe convertido " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Cantidad a convertir", fmtNum(r.amount, 2)],
["Tipo de cambio (escrito por ti)", fmtNum(r.rate, 2)],
["Cantidad convertida (tu resultado)", fmtNum(r.converted, 2)],
["Tasa inversa", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["La misma cantidad a una tasa de 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Pago mensual total" }, { id: "balance1", label: "Saldo de la deuda 1" }, { id: "rate1", label: "Tasa anual de la deuda 1" }, { id: "balance2", label: "Saldo de la deuda 2" }, { id: "rate2", label: "Tasa anual de la deuda 2" }, { id: "balance3", label: "Saldo de la deuda 3" }, { id: "rate3", label: "Tasa anual de la deuda 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "El pago mensual debe ser mayor que $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Deuda " + i });
});
if (!debts.length) return { state: "invalid", message: "Añade al menos una deuda con un saldo superior a $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Tu pago de " + money(r.values.payment) + " no cubre el interés mensual de " + money(firstInterest) + ", así que las deudas nunca bajan." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Este pago nunca liquida las deudas." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Bola de nieve: " + r.snow.months + " meses, " + money(r.snow.interest) + " interés. Avalancha: " + r.aval.months + " meses, " + money(r.aval.interest) + " interés.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Deuda total " + money(r.total) + ". Orden de bola de nieve: " + r.snowOrder + ". Orden de avalancha: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Deuda total: " + money(r.total);
ctx.legendB.textContent = "Interés de avalancha: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Barra que muestra la deuda total " + money(r.total) + " de deuda más los intereses de avalancha");
renderTable(ctx.breakBody, [
["Deuda total", money(r.total)],
["Pago mensual", money(r.payment)],
["Meses de bola de nieve", r.snow.months + " meses"],
["Interés de bola de nieve", money(r.snow.interest)],
["Meses de avalancha", r.aval.months + " meses"],
["Interés de avalancha", money(r.aval.interest)],
["Orden de bola de nieve", r.snowOrder],
["Orden de avalancha", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Precio de la vivienda" }, { id: "percent", label: "Porcentaje de depósito", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Depósito " + money(r.deposit) + " en un " + money(r.price) + " vivienda deja un préstamo de " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Depósito: " + money(r.deposit);
ctx.legendB.textContent = "Préstamo que queda por pedir: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Barra que muestra el depósito " + money(r.deposit) + " del precio de la vivienda " + money(r.price));
renderTable(ctx.breakBody, [
["Precio de la vivienda", money(r.price)],
["Porcentaje de depósito", fmtNum(r.percent, 2) + "%"],
["Depósito (tu resultado)", money(r.deposit)],
["Préstamo que queda por pedir", money(r.loan)],
["Depósito al 5%", money(r.price * 0.05)],
["Depósito al 10%", money(r.price * 0.10)],
["Depósito al 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Millas recorridas en un año" }, { id: "mpg", label: "Millas por galón" }, { id: "fuel_price", label: "Precio de la gasolina por galón" }, { id: "kwh_per_mile", label: "kWh usados por milla" }, { id: "elec_price", label: "Precio de la electricidad por kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Gasolina: " + money(r.petrol) + " al año, Electricidad: " + money(r.ev) + " al año"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Con 0 millas al año, ambos cuestan $0.00 al año.";
else if (r.petrol < r.ev) sentence = "Costes de gasolina " + money(diff) + " menos al año. La gasolina es " + money(r.petrol / r.miles) + " por milla; la electricidad es " + money(r.ev / r.miles) + " por milla.";
else if (r.ev < r.petrol) sentence = "Costes eléctricos " + money(diff) + " menos al año. La gasolina es " + money(r.petrol / r.miles) + " por milla; la electricidad es " + money(r.ev / r.miles) + " por milla.";
else sentence = "Ambas cuestan lo mismo al año.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Gasolina: " + money(r.petrol) + " al año";
ctx.legendB.textContent = "Electricidad: " + money(r.ev) + " al año";
ctx.bar.setAttribute("aria-label", "Barra que muestra el coste anual más barato frente al más caro");
renderTable(ctx.breakBody, [
["Coste de gasolina por año", money(r.petrol)],
["Coste eléctrico por año", money(r.ev)],
["Diferencia por año", money(diff)],
["Coste de gasolina por milla", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Coste eléctrico por milla", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Curso " + i + " horas de crédito", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Curso " + i + " la nota debe ser A, B, C, D o F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Curso " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Curso " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Añade al menos un curso con nota y créditos." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Puntos de nota totales " + fmtNum(r.totalPoints, 2) + " durante " + r.totalCredits + " créditos."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Tu GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Parte superior de la escala: 4.00";
ctx.bar.setAttribute("aria-label", "Barra que muestra el GPA " + fmtNum(r.gpa, 2) + " de 4.00");
var rows = [["Créditos totales", "" + r.totalCredits], ["Puntos de nota totales", fmtNum(r.totalPoints, 2)], ["GPA (tu resultado)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Curso " + (i + 1) + " (" + c.grade + ", " + c.credits + " créditos)", fmtNum(c.points, 2) + " puntos"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Ingresos anuales" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Otros pagos mensuales de deudas" }, { id: "rate", label: "Tasa hipotecaria" }, { id: "years", label: "Plazo de la hipoteca" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "El plazo de la hipoteca no puede ser cero años." };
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
sentenceText: "Pago mensual mayor " + money(r.payment) + " permite un préstamo de " + money(r.loan) + "; con tu " + money(r.deposit) + " depósito, el precio más alto es " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Préstamo mayor: " + money(r.loan);
ctx.legendB.textContent = "Depósito: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Barra que muestra el préstamo mayor " + money(r.loan) + " del precio más alto " + money(r.price));
renderTable(ctx.breakBody, [
["Ingresos mensuales", money(r.income / 12)],
["28% de los ingresos mensuales", money(r.income / 12 * 0.28)],
["Pago mensual mayor (después de las deudas)", money(r.payment)],
["Préstamo mayor", money(r.loan)],
["Deposit", money(r.deposit)],
["Precio más alto de la vivienda", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Elige hombre o mujer." };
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
sentenceText: "Rango saludable " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideal de Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Rango saludable: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideal de Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Barra que muestra el peso ideal de Devine dentro del rango saludable");
renderTable(ctx.breakBody, [
["Peso saludable más bajo", fmtNum(r.low, 1) + " kg"],
["Peso saludable más alto", fmtNum(r.high, 1) + " kg"],
["Peso saludable más bajo", fmtNum(r.low * 2.20462, 1) + " lb"],
["Peso saludable más alto", fmtNum(r.high * 2.20462, 1) + " lb"],
["Peso ideal de Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Tasa anual de inflación" }]);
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
sentenceText: r.amount === 0 ? "Una cantidad de $0.00 sigue siendo $0.00, sea cual sea la tasa." :
money(r.amount) + " desde " + r.years + " años atrás a " + fmtNum(r.rate, 2) + "% al año es " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Cantidad pasada: " + money(r.amount);
ctx.legendB.textContent = "Cantidad de hoy: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad pasada " + money(r.amount) + " del importe de hoy " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Cantidad del año pasado", money(r.amount)],
["Cantidad en dinero de hoy (tu resultado)", money(r.adjusted)],
["Aumento en dólares", money(rise)],
["Aumento en porcentaje", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["La misma cantidad al 2% anual", money(r.amount * Math.pow(1.02, r.years))],
["La misma cantidad al 5% anual", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Cantidad del préstamo A" }, { id: "rate_a", label: "Tasa del préstamo A" }, { id: "years_a", label: "Plazo del préstamo A" }, { id: "amount_b", label: "Cantidad del préstamo B" }, { id: "rate_b", label: "Tasa del préstamo B" }, { id: "years_b", label: "Plazo del préstamo B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "El plazo de un préstamo no puede ser cero años." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "El préstamo A cuesta " + money(r.ib - r.ia) + " menos en intereses totales";
if (r.ib < r.ia) return "El préstamo A cuesta " + money(r.ia - r.ib) + " más en intereses totales";
return "Ambos préstamos cuestan lo mismo en intereses totales";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Préstamo A: " + money(r.pa) + " al mes, " + money(r.ia) + " interés. Préstamo B: " + money(r.pb) + " al mes, " + money(r.ib) + " interés."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Interés del préstamo más barato: " + money(cheaper);
ctx.legendB.textContent = "Interés del préstamo más caro: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés total más barato " + money(cheaper) + " frente al más caro " + money(dearer));
renderTable(ctx.breakBody, [
["Pago mensual del préstamo A", money(r.pa)],
["Interés total del préstamo A", money(r.ia)],
["Total pagado del préstamo A", money(r.ta)],
["Pago mensual del préstamo B", money(r.pb)],
["Interés total del préstamo B", money(r.ib)],
["Total pagado del préstamo B", money(r.tb)],
["Diferencia en intereses totales", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Calorías diarias" },
{ id: "protein", label: "Porcentaje de proteínas", max: 100 },
{ id: "carbs", label: "Porcentaje de carbohidratos", max: 100 },
{ id: "fat", label: "Porcentaje de grasa", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Proteínas " + r.protein + " g, carbohidratos " + r.carbs + " g, grasa " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Las proteínas dan " + kcalP + " calorías, carbohidratos " + kcalC + " y grasa " + kcalF + ", a partir de los gramos redondeados."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Calorías de proteínas: " + kcalP;
ctx.legendB.textContent = "Calorías de carbohidratos y grasas: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Barra que muestra las calorías de proteínas sobre el total");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " calorías)"],
["Carbs", r.carbs + " g (" + kcalC + " calorías)"],
["Fat", r.fat + " g (" + kcalF + " calorías)"],
["Total de los gramos redondeados", total + " calorías"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/milla"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Velocidad " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) durante " + fmtNum(r.distance, 2) + " km en " + fmtNum(r.time, 2) + " minutos."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Ritmo por km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Ritmo por milla: " + fmtPace(r.perMile) + " min/milla";
ctx.bar.setAttribute("aria-label", "Barra que muestra la velocidad " + fmtNum(kmh, 2) + " km/h de 20 km/h");
renderTable(ctx.breakBody, [
["Ritmo por kilómetro", fmtPace(r.perKm) + " min/km"],
["Ritmo por milla", fmtPace(r.perMile) + " min/milla"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minutos"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Elige una fecha válida para el primer día de tu último periodo." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "El último periodo no puede empezar en el futuro." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Después de la fecha de vencimiento" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Eso es 40 semanas desde el primer día del último periodo. Estás de unas " + r.weeks + " semanas de embarazo hoy."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Semanas de embarazo: " + r.weeks;
ctx.legendB.textContent = "Embarazo completo: 40 semanas";
ctx.bar.setAttribute("aria-label", "Barra que muestra " + r.weeks + " semanas de 40");
renderTable(ctx.breakBody, [
["Fecha estimada del parto (tu resultado)", fmtDate(r.due)],
["Semana de embarazo", r.weeks + " semanas"],
["Trimester", r.trimester],
["Primer día del último periodo", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo del préstamo" }, { id: "current_rate", label: "Tasa actual" }, { id: "new_rate", label: "Nueva tasa" }, { id: "years", label: "Nuevo plazo del préstamo" }, { id: "costs", label: "Comisiones de refinanciación" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "El nuevo plazo del préstamo no puede ser cero años." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Ahorra " + money(r.saving) + " al mes";
if (r.saving < 0) return "Costes " + money(-r.saving) + " más al mes";
return "Sin cambios en el pago mensual";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pago anterior " + money(r.oldPayment) + ", nuevo pago " + money(r.newPayment) + ". " +
(r.saving > 0 ? "El " + money(r.costs) + " las comisiones se amortizan en " + r.breakEven + " meses." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Los pagos son iguales.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Ahorro mensual: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Pago mensual anterior: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Barra que muestra el ahorro mensual " + money(Math.max(0, r.saving)) + " frente al pago anterior " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Pago mensual anterior", money(r.oldPayment)],
["Nuevo pago mensual", money(r.newPayment)],
["Ahorro mensual (tu resultado)", money(r.saving)],
["Comisiones de refinanciación", money(r.costs)],
["Mes de equilibrio", r.breakEven !== null ? r.breakEven + " meses" : "Sin mes de equilibrio"],
["Ahorro durante todo el plazo (después de comisiones)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Alquiler mensual" }, { id: "price", label: "Precio de la vivienda" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Tasa hipotecaria" }, { id: "years", label: "Años a comparar" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "El número de años no puede ser cero." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "El depósito no puede ser mayor que el precio de la vivienda." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Comprar es más barato por " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Alquilar es más barato por " + money(r.buying - r.renting);
return "Ambas cuestan lo mismo";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Costes de compra " + money(r.buying) + " durante " + r.years + " años; alquilar cuesta " + money(r.renting) + ". " +
(r.breakEven !== null ? "Los dos totales se encuentran después de unos " + fmtNum(r.breakEven, 2) + " años." : "El alquiler está por debajo del pago mensual de la hipoteca, así que los dos totales nunca se encuentran.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total de la opción más barata: " + money(cheaper);
ctx.legendB.textContent = "Total de la opción más cara: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra que muestra el total más barato " + money(cheaper) + " frente al total más alto " + money(dearer));
renderTable(ctx.breakBody, [
["Pago mensual de la hipoteca (plazo de 30 años)", money(r.payment)],
["Coste total de comprar durante " + r.years + " años", money(r.buying)],
["Coste total de alquilar durante " + r.years + " años", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Año de equilibrio", r.breakEven !== null ? "Unos " + fmtNum(r.breakEven, 2) + " años" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Porcentaje de descuento", max: 100 },
{ id: "tax", label: "Porcentaje de impuesto", max: 100 },
{ id: "tip", label: "Porcentaje de propina", max: 100 }]);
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
sentenceText: "Después de un " + money(r.discountAmount) + " descuento, " + money(r.taxAmount) + " impuesto y un " + money(r.tipAmount) + " propina, el total es " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Total final: " + money(r.total);
ctx.legendB.textContent = "Precio antes del descuento: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Barra que muestra el total final " + money(r.total) + " frente al precio inicial " + money(r.price));
renderTable(ctx.breakBody, [
["Precio antes del descuento", money(r.price)],
["Descuento (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Precio después del descuento", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Total final (tu resultado)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Elige qué vas a convertir: longitud, peso, volumen, temperatura, superficie o velocidad." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Elige una unidad de temperatura: Celsius, Fahrenheit o Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Elige una unidad de origen y una unidad de destino para " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " es " + fmtNum(r.converted, 4) + " " + r.to + ". Lo contrario es 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Convertido: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Barra que muestra el valor convertido " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Valor convertido (tu resultado)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Factor de conversión", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Conversión inversa", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Precio del paquete A" }, { id: "size_a", label: "Tamaño del paquete A" }, { id: "price_b", label: "Precio del paquete B" }, { id: "size_b", label: "Tamaño del paquete B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "El paquete A es mejor valor";
if (r.ub < r.ua) return "El paquete B es mejor valor";
return "Ambos paquetes cuestan lo mismo";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "El paquete A ahorra $" + fmtNum(r.ub - r.ua, 4) + " por unidad." :
r.ub < r.ua ? "El paquete B ahorra $" + fmtNum(r.ua - r.ub, 4) + " por unidad." : "Ambos paquetes cuestan lo mismo por unidad.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Paquete A: $" + fmtNum(r.ua, 4) + " por unidad. Paquete B: $" + fmtNum(r.ub, 4) + " por unidad. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Paquete más barato: $" + fmtNum(cheaper, 4) + " por unidad";
ctx.legendB.textContent = "Paquete más caro: $" + fmtNum(dearer, 4) + " por unidad";
ctx.bar.setAttribute("aria-label", "Barra que muestra el precio unitario más barato frente al más caro");
renderTable(ctx.breakBody, [
["Precio unitario del paquete A", "$" + fmtNum(r.ua, 4) + " por unidad"],
["Precio unitario del paquete B", "$" + fmtNum(r.ub, 4) + " por unidad"],
["Diferencia por unidad", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Mejor valor (tu resultado)", verdict]
]);
}
};
