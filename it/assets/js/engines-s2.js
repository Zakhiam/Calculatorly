ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Importo del prestito" }, { id: "rate", label: "Tasso di interesse annuale" }, { id: "years", label: "Durata del prestito" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "La durata del prestito non può essere zero anni." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "La tua rata mensile è " + money(r.payment) + "  . In " + r.years + " " + pluralWord(r.years, "year", "years") + "  paghi " + money(total) + "  in totale, di cui " + money(r.totalInterest) + "  sono interessi."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Importo del prestito: " + money(r.amount);
ctx.legendB.textContent = "Interessi totali: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo del prestito " + money(r.amount) + "  sul totale pagato " + money(total));
var rows = [["Rata mensile", money(r.payment)], ["Totale pagato in " + r.years + "  anni", money(total)], ["Interessi totali", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Anno " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Anno " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Anno " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Mese " + m.month + "  rata", money(r.payment) + "  (interessi " + money(m.interest) + "  , capitale " + money(m.principal) + "  , saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Scegli maschio o femmina." };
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
cat = v < 6 ? "Grasso essenziale" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Grasso essenziale" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Grasso corporeo circa " + fmtNum(r.value, 1) + "  % (metodo US Navy). Categoria: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Il tuo grasso corporeo: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Categoria: " + r.category;
ctx.bar.setAttribute("aria-label", "Barra che mostra il grasso corporeo " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Percentuale di grasso corporeo (il tuo risultato)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + "  kg"],
["Massa grassa", fmtNum(r.fatMass, 1) + "  kg"],
["Massa magra", fmtNum(r.leanMass, 1) + "  kg"],
["Vita meno collo", fmtNum(r.waist - r.neck, 2) + "  cm"],
["Height", fmtNum(r.height, 2) + "  cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Reddito mensile" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Necessità " + money(r.needs) + "  , Desideri " + money(r.wants) + "  , Risparmi " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% per le necessità, 30% per i desideri e 20% per i risparmi, da " + money(r.income) + "  al mese dopo le imposte."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Necessità (50%): " + money(r.needs);
ctx.legendB.textContent = "Desideri (30%) e risparmi (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Barra che mostra le necessità al 50% del reddito");
renderTable(ctx.breakBody, [
["Reddito mensile dopo le imposte", money(r.income)],
["Necessità (50%)", money(r.needs)],
["Desideri (30%)", money(r.wants)],
["Risparmi (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo della carta" }, { id: "rate", label: "Tasso di interesse annuale" }, { id: "payment", label: "Rata mensile" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "La rata mensile deve essere più di $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "La tua rata di " + money(r.values.payment) + "  non copre gli interessi mensili di " + money(firstInterest) + "  , quindi il saldo non cala mai." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + "  mesi, " + money(r.interest) + "  interessi"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Totale pagato " + money(r.totalPaid) + "  in " + r.months + "  mesi. Interessi del primo mese " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Saldo della carta: " + money(r.balance);
ctx.legendB.textContent = "Interessi totali: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Barra che mostra il saldo della carta " + money(r.balance) + "  sul totale pagato " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Mesi per estinguere la carta", r.months + "  mesi"],
["Totale pagato", money(r.totalPaid)],
["Interessi totali (il tuo risultato)", money(r.interest)],
["Interessi del primo mese", money(r.firstInterest)],
["Ultima rata", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Tasso di cambio" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + "  a un tasso di " + fmtNum(r.rate, 2) + "  si converte in " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Importo: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Importo convertito: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo " + fmtNum(r.amount, 2) + "  contro l'importo convertito " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Importo da convertire", fmtNum(r.amount, 2)],
["Tasso di cambio (digitato da te)", fmtNum(r.rate, 2)],
["Importo convertito (il tuo risultato)", fmtNum(r.converted, 2)],
["Tasso inverso", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Stesso importo a un tasso di 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Rata mensile totale" }, { id: "balance1", label: "Saldo del debito 1" }, { id: "rate1", label: "Tasso annuale del debito 1" }, { id: "balance2", label: "Saldo del debito 2" }, { id: "rate2", label: "Tasso annuale del debito 2" }, { id: "balance3", label: "Saldo del debito 3" }, { id: "rate3", label: "Tasso annuale del debito 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "La rata mensile deve essere più di $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Debito " + i });
});
if (!debts.length) return { state: "invalid", message: "Aggiungi almeno un debito con un saldo sopra $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "La tua rata di " + money(r.values.payment) + "  non copre gli interessi mensili di " + money(firstInterest) + "  , quindi i debiti non calano mai." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Questo pagamento non estingue mai i debiti." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + "  mesi, " + money(r.snow.interest) + "  interessi. Avalanche: " + r.aval.months + "  mesi, " + money(r.aval.interest) + "  interessi.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Debito totale " + money(r.total) + ". Ordine snowball: " + r.snowOrder + "  . Ordine avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Debito totale: " + money(r.total);
ctx.legendB.textContent = "Interessi avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Barra che mostra il debito totale " + money(r.total) + "  su debiti più interessi avalanche");
renderTable(ctx.breakBody, [
["Debito totale", money(r.total)],
["Rata mensile", money(r.payment)],
["Mesi snowball", r.snow.months + "  mesi"],
["Interessi snowball", money(r.snow.interest)],
["Mesi avalanche", r.aval.months + "  mesi"],
["Interessi avalanche", money(r.aval.interest)],
["Ordine snowball", r.snowOrder],
["Ordine avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Prezzo della casa" }, { id: "percent", label: "Percentuale di anticipo", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Anticipo " + money(r.deposit) + "  su un " + money(r.price) + "  casa lascia un prestito di " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Anticipo: " + money(r.deposit);
ctx.legendB.textContent = "Prestito rimasto da prendere: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'anticipo " + money(r.deposit) + "  sul prezzo della casa " + money(r.price));
renderTable(ctx.breakBody, [
["Prezzo della casa", money(r.price)],
["Percentuale di anticipo", fmtNum(r.percent, 2) + "%"],
["Anticipo (il tuo risultato)", money(r.deposit)],
["Prestito rimasto da prendere", money(r.loan)],
["Anticipo al 5%", money(r.price * 0.05)],
["Anticipo al 10%", money(r.price * 0.10)],
["Anticipo al 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Miglia guidate in un anno" }, { id: "mpg", label: "Miglia per gallone" }, { id: "fuel_price", label: "Prezzo della benzina per gallone" }, { id: "kwh_per_mile", label: "kWh usati per miglio" }, { id: "elec_price", label: "Prezzo dell'elettricità per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzina: " + money(r.petrol) + "  all'anno, Elettrico: " + money(r.ev) + "  all'anno"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Con 0 miglia all'anno, entrambe costano $0.00 all'anno.";
else if (r.petrol < r.ev) sentence = "Costi benzina " + money(diff) + "  meno all'anno. Benzina è " + money(r.petrol / r.miles) + "  al miglio; elettrico è " + money(r.ev / r.miles) + "  al miglio.";
else if (r.ev < r.petrol) sentence = "Costi elettrici " + money(diff) + "  meno all'anno. Benzina è " + money(r.petrol / r.miles) + "  al miglio; elettrico è " + money(r.ev / r.miles) + "  al miglio.";
else sentence = "Entrambe costano uguali all'anno.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzina: " + money(r.petrol) + "  all'anno";
ctx.legendB.textContent = "Elettrico: " + money(r.ev) + "  all'anno";
ctx.bar.setAttribute("aria-label", "Barra che mostra il costo annuale più economico contro il più caro");
renderTable(ctx.breakBody, [
["Costo benzina all'anno", money(r.petrol)],
["Costo elettrico all'anno", money(r.ev)],
["Differenza all'anno", money(diff)],
["Costo benzina per miglio", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Costo elettrico per miglio", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Corso " + i + "  ore di credito", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Corso " + i + "  il voto deve essere A, B, C, D o F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Corso " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Corso " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Aggiungi almeno un corso con un voto e crediti." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Punti di voto totali " + fmtNum(r.totalPoints, 2) + "  in " + r.totalCredits + "  crediti."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Il tuo GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Cima della scala: 4.00";
ctx.bar.setAttribute("aria-label", "Barra che mostra il GPA " + fmtNum(r.gpa, 2) + "  su 4.00");
var rows = [["Crediti totali", "" + r.totalCredits], ["Punti di voto totali", fmtNum(r.totalPoints, 2)], ["GPA (il tuo risultato)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Corso " + (i + 1) + " (" + c.grade + ", " + c.credits + "  crediti)", fmtNum(c.points, 2) + "  punti"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Reddito annuale" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Altri pagamenti mensili di debiti" }, { id: "rate", label: "Tasso del mutuo" }, { id: "years", label: "Durata del mutuo" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "La durata del mutuo non può essere zero anni." };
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
sentenceText: "Rata mensile più grande " + money(r.payment) + "  sostiene un prestito di " + money(r.loan) + "; con il tuo " + money(r.deposit) + "  anticipo il prezzo più alto è " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Prestito più grande: " + money(r.loan);
ctx.legendB.textContent = "Anticipo: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Barra che mostra il prestito più grande " + money(r.loan) + "  sul prezzo più alto " + money(r.price));
renderTable(ctx.breakBody, [
["Reddito mensile", money(r.income / 12)],
["28% del reddito mensile", money(r.income / 12 * 0.28)],
["Rata mensile più grande (dopo i debiti)", money(r.payment)],
["Prestito più grande", money(r.loan)],
["Deposit", money(r.deposit)],
["Prezzo della casa più alto", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Scegli maschio o femmina." };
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
sentenceText: "Intervallo sano " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + "  lb). Devine ideale: " + fmtNum(r.devine, 1) + "  kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Intervallo sano: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  kg";
ctx.legendB.textContent = "Devine ideale: " + fmtNum(r.devine, 1) + "  kg";
ctx.bar.setAttribute("aria-label", "Barra che mostra il peso ideale Devine dentro l'intervallo sano");
renderTable(ctx.breakBody, [
["Peso sano più basso", fmtNum(r.low, 1) + "  kg"],
["Peso sano più alto", fmtNum(r.high, 1) + "  kg"],
["Peso sano più basso", fmtNum(r.low * 2.20462, 1) + "  lb"],
["Peso sano più alto", fmtNum(r.high * 2.20462, 1) + "  lb"],
["Peso ideale Devine", fmtNum(r.devine, 1) + "  kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Tasso di inflazione annuale" }]);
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
sentenceText: r.amount === 0 ? "Un importo di $0.00 resta $0.00, qualunque sia il tasso." :
money(r.amount) + "  da " + r.years + "  anni fa a " + fmtNum(r.rate, 2) + "  % all'anno è " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Importo passato: " + money(r.amount);
ctx.legendB.textContent = "Importo di oggi: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo passato " + money(r.amount) + "  sull'importo di oggi " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Importo nell'anno passato", money(r.amount)],
["Importo nel denaro di oggi (il tuo risultato)", money(r.adjusted)],
["Aumento in dollari", money(rise)],
["Aumento in percentuale", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Stesso importo al 2% all'anno", money(r.amount * Math.pow(1.02, r.years))],
["Stesso importo al 5% all'anno", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Importo del prestito A" }, { id: "rate_a", label: "Tasso del prestito A" }, { id: "years_a", label: "Durata del prestito A" }, { id: "amount_b", label: "Importo del prestito B" }, { id: "rate_b", label: "Tasso del prestito B" }, { id: "years_b", label: "Durata del prestito B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "La durata di un prestito non può essere zero anni." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Il prestito A costa " + money(r.ib - r.ia) + "  meno in interessi totali";
if (r.ib < r.ia) return "Il prestito A costa " + money(r.ia - r.ib) + "  in più in interessi totali";
return "Entrambi i prestiti costano uguali in interessi totali";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Prestito A: " + money(r.pa) + "  al mese, " + money(r.ia) + "  interessi. Prestito B: " + money(r.pb) + "  al mese, " + money(r.ib) + "  interessi."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Interessi del prestito più economico: " + money(cheaper);
ctx.legendB.textContent = "Interessi del prestito più caro: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra che mostra gli interessi totali più economici " + money(cheaper) + "  contro il più caro " + money(dearer));
renderTable(ctx.breakBody, [
["Rata mensile del prestito A", money(r.pa)],
["Interessi totali del prestito A", money(r.ia)],
["Totale pagato del prestito A", money(r.ta)],
["Rata mensile del prestito B", money(r.pb)],
["Interessi totali del prestito B", money(r.ib)],
["Totale pagato del prestito B", money(r.tb)],
["Differenza in interessi totali", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Calorie giornaliere" },
{ id: "protein", label: "Percentuale di proteine", max: 100 },
{ id: "carbs", label: "Percentuale di carboidrati", max: 100 },
{ id: "fat", label: "Percentuale di grasso", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Proteine " + r.protein + "  g, Carboidrati " + r.carbs + "  g, Grassi " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Le proteine danno " + kcalP + "  calorie, carboidrati " + kcalC + "  e grassi " + kcalF + "  , dai grammi arrotondati."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Calorie delle proteine: " + kcalP;
ctx.legendB.textContent = "Calorie di carboidrati e grassi: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Barra che mostra le calorie delle proteine sul totale");
renderTable(ctx.breakBody, [
["Protein", r.protein + "  g (" + kcalP + "  calorie)"],
["Carbs", r.carbs + "  g (" + kcalC + "  calorie)"],
["Fat", r.fat + "  g (" + kcalF + "  calorie)"],
["Totale dai grammi arrotondati", total + "  calorie"]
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
format: function (r) { return fmtPace(r.perKm) + "  min/km, " + fmtPace(r.perMile) + "  min/miglio"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Velocità " + fmtNum(kmh, 2) + "  km/h (" + fmtNum(mph, 2) + "  mph) in " + fmtNum(r.distance, 2) + "  km in " + fmtNum(r.time, 2) + "  minuti."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Ritmo per km: " + fmtPace(r.perKm) + "  min/km";
ctx.legendB.textContent = "Ritmo per miglio: " + fmtPace(r.perMile) + "  min/miglio";
ctx.bar.setAttribute("aria-label", "Barra che mostra la velocità " + fmtNum(kmh, 2) + "  km/h su 20 km/h");
renderTable(ctx.breakBody, [
["Ritmo per chilometro", fmtPace(r.perKm) + "  min/km"],
["Ritmo per miglio", fmtPace(r.perMile) + "  min/miglio"],
["Speed", fmtNum(kmh, 2) + "  km/h"],
["Speed", fmtNum(mph, 2) + "  mph"],
["Distance", fmtNum(r.distance, 2) + "  km"],
["Time", fmtNum(r.time, 2) + "  minuti"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Scegli una data valida per il primo giorno del tuo ultimo ciclo." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "L'ultimo ciclo non può iniziare nel futuro." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Oltre la data di scadenza" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Sono 40 settimane dal primo giorno dell'ultimo ciclo. Sei circa " + r.weeks + "  settimane di gravidanza oggi."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Settimane di gravidanza: " + r.weeks;
ctx.legendB.textContent = "Gravidanza intera: 40 settimane";
ctx.bar.setAttribute("aria-label", "Barra che mostra " + r.weeks + "  settimane su 40");
renderTable(ctx.breakBody, [
["Data di scadenza stimata (il tuo risultato)", fmtDate(r.due)],
["Settimana di gravidanza", r.weeks + "  settimane"],
["Trimester", r.trimester],
["Primo giorno dell'ultimo ciclo", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo del prestito" }, { id: "current_rate", label: "Tasso attuale" }, { id: "new_rate", label: "Nuovo tasso" }, { id: "years", label: "Nuova durata del prestito" }, { id: "costs", label: "Spese di rifinanziamento" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "La nuova durata del prestito non può essere zero anni." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Risparmia " + money(r.saving) + "  al mese";
if (r.saving < 0) return "Costi " + money(-r.saving) + "  in più al mese";
return "Nessuna variazione nella rata mensile";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Vecchia rata " + money(r.oldPayment) + "  , nuova rata " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Il " + money(r.costs) + "  commissioni si ripagano in " + r.breakEven + "  mesi." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "I pagamenti sono uguali.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Risparmio mensile: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Vecchia rata mensile: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Barra che mostra il risparmio mensile " + money(Math.max(0, r.saving)) + "  contro la vecchia rata " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Vecchia rata mensile", money(r.oldPayment)],
["Nuova rata mensile", money(r.newPayment)],
["Risparmio mensile (il tuo risultato)", money(r.saving)],
["Spese di rifinanziamento", money(r.costs)],
["Mese di pareggio", r.breakEven !== null ? r.breakEven + "  mesi" : "Nessun mese di pareggio"],
["Risparmio sull'intero periodo (dopo le commissioni)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Affitto mensile" }, { id: "price", label: "Prezzo della casa" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Tasso del mutuo" }, { id: "years", label: "Anni da confrontare" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Il numero di anni non può essere zero." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "L'anticipo non può essere più del prezzo della casa." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Comprare è più economico di " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Affittare è più economico di " + money(r.buying - r.renting);
return "Entrambe costano uguali";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Costi di acquisto " + money(r.buying) + "  in " + r.years + "  anni; affittare costa " + money(r.renting) + ". " +
(r.breakEven !== null ? "I due totali si incontrano dopo circa " + fmtNum(r.breakEven, 2) + "  anni." : "L'affitto è sotto la rata mensile del mutuo, quindi i due totali non si incontrano mai.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Totale della scelta più economica: " + money(cheaper);
ctx.legendB.textContent = "Totale della scelta più cara: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra che mostra il totale più economico " + money(cheaper) + "  contro il totale più caro " + money(dearer));
renderTable(ctx.breakBody, [
["Rata mensile del mutuo (durata 30 anni)", money(r.payment)],
["Costo totale di acquisto in " + r.years + "  anni", money(r.buying)],
["Costo totale di affitto in " + r.years + "  anni", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Anno di pareggio", r.breakEven !== null ? "Circa " + fmtNum(r.breakEven, 2) + "  anni" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Percentuale di sconto", max: 100 },
{ id: "tax", label: "Percentuale di imposta", max: 100 },
{ id: "tip", label: "Percentuale di mancia", max: 100 }]);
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
sentenceText: "Dopo un " + money(r.discountAmount) + "  sconto, " + money(r.taxAmount) + "  imposta e un " + money(r.tipAmount) + "  mancia, il totale è " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Totale finale: " + money(r.total);
ctx.legendB.textContent = "Prezzo prima dello sconto: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Barra che mostra il totale finale " + money(r.total) + "  contro il prezzo iniziale " + money(r.price));
renderTable(ctx.breakBody, [
["Prezzo prima dello sconto", money(r.price)],
["Sconto (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Prezzo dopo lo sconto", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Totale finale (il tuo risultato)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Scegli cosa stai convertendo: lunghezza, peso, volume, temperatura, area o velocità." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Scegli un'unità di temperatura: Celsius, Fahrenheit o Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Scegli un'unità di partenza e un'unità di arrivo per " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + "  è " + fmtNum(r.converted, 4) + " " + r.to + ". L'inverso è 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Convertito: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Originale: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Barra che mostra il valore convertito " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Valore convertito (il tuo risultato)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Fattore di conversione", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Conversione inversa", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Prezzo della confezione A" }, { id: "size_a", label: "Misura della confezione A" }, { id: "price_b", label: "Prezzo della confezione B" }, { id: "size_b", label: "Misura della confezione B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "La confezione A è il miglior rapporto qualità-prezzo";
if (r.ub < r.ua) return "La confezione B è il miglior rapporto qualità-prezzo";
return "Entrambe le confezioni costano uguali";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "La confezione A fa risparmiare $" + fmtNum(r.ub - r.ua, 4) + "  per unità." :
r.ub < r.ua ? "La confezione B fa risparmiare $" + fmtNum(r.ua - r.ub, 4) + "  per unità." : "Entrambe le confezioni costano uguali per unità.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Confezione A: $" + fmtNum(r.ua, 4) + "  per unità. Confezione B: $" + fmtNum(r.ub, 4) + "  per unità. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Confezione più economica: $" + fmtNum(cheaper, 4) + "  per unità";
ctx.legendB.textContent = "Confezione più cara: $" + fmtNum(dearer, 4) + "  per unità";
ctx.bar.setAttribute("aria-label", "Barra che mostra il prezzo unitario più economico contro il più caro");
renderTable(ctx.breakBody, [
["Prezzo unitario della confezione A", "$" + fmtNum(r.ua, 4) + "  per unità"],
["Prezzo unitario della confezione B", "$" + fmtNum(r.ub, 4) + "  per unità"],
["Differenza per unità", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Miglior rapporto qualità-prezzo (il tuo risultato)", verdict]
]);
}
};
