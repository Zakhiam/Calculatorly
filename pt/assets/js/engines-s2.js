ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Montante do empréstimo" }, { id: "rate", label: "Taxa de juro anual" }, { id: "years", label: "Prazo do empréstimo" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "O prazo do empréstimo não pode ser zero anos." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "A sua prestação mensal é " + money(r.payment) + ". Ao longo de " + r.years + " " + pluralWord(r.years, "year", "years") + " paga " + money(total) + " no total, dos quais " + money(r.totalInterest) + " é juros."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Montante do empréstimo: " + money(r.amount);
ctx.legendB.textContent = "Juros totais: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante do empréstimo " + money(r.amount) + " do total pago " + money(total));
var rows = [["Prestação mensal", money(r.payment)], ["Total pago ao longo de " + r.years + " anos", money(total)], ["Juros totais", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Ano " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Ano " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Ano " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Mês " + m.month + " pagamento", money(r.payment) + " (juros " + money(m.interest) + ", capital " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Escolha masculino ou feminino." };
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
cat = v < 6 ? "Gordura essencial" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Gordura essencial" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Gordura corporal cerca de " + fmtNum(r.value, 1) + "% (método da Marinha dos EUA). Categoria: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "A sua gordura corporal: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Categoria: " + r.category;
ctx.bar.setAttribute("aria-label", "Barra a mostrar a gordura corporal " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Percentagem de gordura corporal (o seu resultado)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Massa gorda", fmtNum(r.fatMass, 1) + " kg"],
["Massa magra", fmtNum(r.leanMass, 1) + " kg"],
["Cintura menos pescoço", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Rendimento mensal" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Necessidades " + money(r.needs) + ", Desejos " + money(r.wants) + ", Poupanças " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% para necessidades, 30% para desejos e 20% para poupanças, a partir de " + money(r.income) + " por mês após impostos."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Necessidades (50%): " + money(r.needs);
ctx.legendB.textContent = "Desejos (30%) e poupanças (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as necessidades a 50% do rendimento");
renderTable(ctx.breakBody, [
["Rendimento mensal após impostos", money(r.income)],
["Necessidades (50%)", money(r.needs)],
["Desejos (30%)", money(r.wants)],
["Poupanças (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo do cartão" }, { id: "rate", label: "Taxa de juro anual" }, { id: "payment", label: "Prestação mensal" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "A prestação mensal tem de ser superior a $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "O seu pagamento de " + money(r.values.payment) + " não cobre os juros mensais de " + money(firstInterest) + ", por isso o saldo nunca desce." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " meses, " + money(r.interest) + " juros"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total pago " + money(r.totalPaid) + " ao longo de " + r.months + " meses. Os juros do primeiro mês " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Saldo do cartão: " + money(r.balance);
ctx.legendB.textContent = "Juros totais: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o saldo do cartão " + money(r.balance) + " do total pago " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Meses para liquidar o cartão", r.months + " meses"],
["Total pago", money(r.totalPaid)],
["Juros totais (o seu resultado)", money(r.interest)],
["Juros do primeiro mês", money(r.firstInterest)],
["Último pagamento", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Taxa de câmbio" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " a uma taxa de " + fmtNum(r.rate, 2) + " converte-se em " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Montante: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Montante convertido: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante " + fmtNum(r.amount, 2) + " em relação ao montante convertido " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Montante a converter", fmtNum(r.amount, 2)],
["Taxa de câmbio (introduzida por si)", fmtNum(r.rate, 2)],
["Montante convertido (o seu resultado)", fmtNum(r.converted, 2)],
["Taxa inversa", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["O mesmo montante a uma taxa de 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Pagamento mensal total" }, { id: "balance1", label: "Saldo da dívida 1" }, { id: "rate1", label: "Taxa anual da dívida 1" }, { id: "balance2", label: "Saldo da dívida 2" }, { id: "rate2", label: "Taxa anual da dívida 2" }, { id: "balance3", label: "Saldo da dívida 3" }, { id: "rate3", label: "Taxa anual da dívida 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "A prestação mensal tem de ser superior a $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Dívida " + i });
});
if (!debts.length) return { state: "invalid", message: "Adicione pelo menos uma dívida com um saldo superior a $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "O seu pagamento de " + money(r.values.payment) + " não cobre os juros mensais de " + money(firstInterest) + ", por isso as dívidas nunca descem." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Este pagamento nunca liquida as dívidas." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " meses, " + money(r.snow.interest) + " juros. Avalanche: " + r.aval.months + " meses, " + money(r.aval.interest) + " juros.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dívida total " + money(r.total) + ". Ordem Snowball: " + r.snowOrder + ". Ordem Avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Dívida total: " + money(r.total);
ctx.legendB.textContent = "Juros Avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a dívida total " + money(r.total) + " da dívida mais juros avalanche");
renderTable(ctx.breakBody, [
["Dívida total", money(r.total)],
["Prestação mensal", money(r.payment)],
["Meses Snowball", r.snow.months + " meses"],
["Juros Snowball", money(r.snow.interest)],
["Meses Avalanche", r.aval.months + " meses"],
["Juros Avalanche", money(r.aval.interest)],
["Ordem Snowball", r.snowOrder],
["Ordem Avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Preço da casa" }, { id: "percent", label: "Percentagem do depósito", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Depósito " + money(r.deposit) + " num " + money(r.price) + " casa deixa um empréstimo de " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Depósito: " + money(r.deposit);
ctx.legendB.textContent = "Empréstimo restante por pedir: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o depósito " + money(r.deposit) + " do preço da casa " + money(r.price));
renderTable(ctx.breakBody, [
["Preço da casa", money(r.price)],
["Percentagem do depósito", fmtNum(r.percent, 2) + "%"],
["Depósito (o seu resultado)", money(r.deposit)],
["Empréstimo restante por pedir", money(r.loan)],
["Depósito a 5%", money(r.price * 0.05)],
["Depósito a 10%", money(r.price * 0.10)],
["Depósito a 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Milhas conduzidas num ano" }, { id: "mpg", label: "Milhas por galão" }, { id: "fuel_price", label: "Preço da gasolina por galão" }, { id: "kwh_per_mile", label: "kWh usados por milha" }, { id: "elec_price", label: "Preço da eletricidade por kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Gasolina: " + money(r.petrol) + " por ano, Eletricidade: " + money(r.ev) + " por ano"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Com 0 milhas por ano, ambos custam $0.00 por ano.";
else if (r.petrol < r.ev) sentence = "Custos da gasolina " + money(diff) + " menos por ano. A gasolina é " + money(r.petrol / r.miles) + " por milha; elétrico é " + money(r.ev / r.miles) + " por milha.";
else if (r.ev < r.petrol) sentence = "Custos elétricos " + money(diff) + " menos por ano. A gasolina é " + money(r.petrol / r.miles) + " por milha; elétrico é " + money(r.ev / r.miles) + " por milha.";
else sentence = "Ambas custam o mesmo por ano.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Gasolina: " + money(r.petrol) + " por ano";
ctx.legendB.textContent = "Elétrico: " + money(r.ev) + " por ano";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o custo anual mais barato em relação ao mais caro");
renderTable(ctx.breakBody, [
["Custo da gasolina por ano", money(r.petrol)],
["Custo elétrico por ano", money(r.ev)],
["Diferença por ano", money(diff)],
["Custo da gasolina por milha", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Custo elétrico por milha", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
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
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Curso " + i + " a nota tem de ser A, B, C, D ou F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Curso " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Curso " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Adicione pelo menos um curso com nota e créditos." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Total de pontos de nota " + fmtNum(r.totalPoints, 2) + " ao longo de " + r.totalCredits + " créditos."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "A sua média (GPA): " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Topo da escala: 4.00";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a média (GPA) " + fmtNum(r.gpa, 2) + " de 4.00");
var rows = [["Créditos totais", "" + r.totalCredits], ["Total de pontos de nota", fmtNum(r.totalPoints, 2)], ["Média (GPA) (o seu resultado)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Curso " + (i + 1) + " (" + c.grade + ", " + c.credits + " créditos)", fmtNum(c.points, 2) + " pontos"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Rendimento anual" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Outros pagamentos mensais de dívidas" }, { id: "rate", label: "Taxa do crédito habitação" }, { id: "years", label: "Prazo do crédito habitação" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "O prazo do crédito habitação não pode ser zero anos." };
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
sentenceText: "Maior pagamento mensal " + money(r.payment) + " suporta um empréstimo de " + money(r.loan) + "; com o seu " + money(r.deposit) + " depósito, o preço mais alto é " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Maior empréstimo: " + money(r.loan);
ctx.legendB.textContent = "Depósito: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o maior empréstimo " + money(r.loan) + " do preço mais alto " + money(r.price));
renderTable(ctx.breakBody, [
["Rendimento mensal", money(r.income / 12)],
["28% do rendimento mensal", money(r.income / 12 * 0.28)],
["Maior pagamento mensal (após dívidas)", money(r.payment)],
["Maior empréstimo", money(r.loan)],
["Deposit", money(r.deposit)],
["Preço mais alto da casa", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Escolha masculino ou feminino." };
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
sentenceText: "Intervalo saudável " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideal de Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Intervalo saudável: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideal de Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o peso ideal de Devine dentro do intervalo saudável");
renderTable(ctx.breakBody, [
["Peso saudável mais baixo", fmtNum(r.low, 1) + " kg"],
["Peso saudável mais alto", fmtNum(r.high, 1) + " kg"],
["Peso saudável mais baixo", fmtNum(r.low * 2.20462, 1) + " lb"],
["Peso saudável mais alto", fmtNum(r.high * 2.20462, 1) + " lb"],
["Peso ideal de Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Taxa de inflação anual" }]);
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
sentenceText: r.amount === 0 ? "Um montante de $0.00 continua $0.00, seja qual for a taxa." :
money(r.amount) + " de " + r.years + " anos atrás a " + fmtNum(r.rate, 2) + "% ao ano é " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Montante passado: " + money(r.amount);
ctx.legendB.textContent = "Montante de hoje: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante passado " + money(r.amount) + " do montante de hoje " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Montante no último ano", money(r.amount)],
["Montante no dinheiro de hoje (o seu resultado)", money(r.adjusted)],
["Aumento em dólares", money(rise)],
["Aumento em percentagem", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["O mesmo montante a 2% ao ano", money(r.amount * Math.pow(1.02, r.years))],
["O mesmo montante a 5% ao ano", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Montante do empréstimo A" }, { id: "rate_a", label: "Taxa do empréstimo A" }, { id: "years_a", label: "Prazo do empréstimo A" }, { id: "amount_b", label: "Montante do empréstimo B" }, { id: "rate_b", label: "Taxa do empréstimo B" }, { id: "years_b", label: "Prazo do empréstimo B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "O prazo de um empréstimo não pode ser zero anos." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "O empréstimo A custa " + money(r.ib - r.ia) + " menos em juros totais";
if (r.ib < r.ia) return "O empréstimo A custa " + money(r.ia - r.ib) + " mais em juros totais";
return "Ambos os empréstimos custam o mesmo em juros totais";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Empréstimo A: " + money(r.pa) + " por mês, " + money(r.ia) + " juros. Empréstimo B: " + money(r.pb) + " por mês, " + money(r.ib) + " juros."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Juros do empréstimo mais barato: " + money(cheaper);
ctx.legendB.textContent = "Juros do empréstimo mais caro: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros totais mais baratos " + money(cheaper) + " em relação ao mais caro " + money(dearer));
renderTable(ctx.breakBody, [
["Pagamento mensal do empréstimo A", money(r.pa)],
["Juros totais do empréstimo A", money(r.ia)],
["Total pago do empréstimo A", money(r.ta)],
["Pagamento mensal do empréstimo B", money(r.pb)],
["Juros totais do empréstimo B", money(r.ib)],
["Total pago do empréstimo B", money(r.tb)],
["Diferença nos juros totais", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Calorias diárias" },
{ id: "protein", label: "Percentagem de proteína", max: 100 },
{ id: "carbs", label: "Percentagem de hidratos de carbono", max: 100 },
{ id: "fat", label: "Percentagem de gordura", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Proteína " + r.protein + " g, Hidratos de carbono " + r.carbs + " g, Gordura " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A proteína dá " + kcalP + " calorias, hidratos de carbono " + kcalC + " e gordura " + kcalF + ", a partir dos gramas arredondados."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Calorias de proteína: " + kcalP;
ctx.legendB.textContent = "Calorias de hidratos de carbono e gordura: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as calorias de proteína do total");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " calorias)"],
["Carbs", r.carbs + " g (" + kcalC + " calorias)"],
["Fat", r.fat + " g (" + kcalF + " calorias)"],
["Total dos gramas arredondados", total + " calorias"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/milha"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Velocidade " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) ao longo de " + fmtNum(r.distance, 2) + " km em " + fmtNum(r.time, 2) + " minutos."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Ritmo por km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Ritmo por milha: " + fmtPace(r.perMile) + " min/milha";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a velocidade " + fmtNum(kmh, 2) + " km/h de 20 km/h");
renderTable(ctx.breakBody, [
["Ritmo por quilómetro", fmtPace(r.perKm) + " min/km"],
["Ritmo por milha", fmtPace(r.perMile) + " min/milha"],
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
if (!lmp) return { state: "invalid", message: "Escolha uma data válida para o primeiro dia do seu último período." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "O último período não pode começar no futuro." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Após a data prevista" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Isso são 40 semanas a partir do primeiro dia do último período. Está grávida de cerca de " + r.weeks + " semanas grávida hoje."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Semanas grávida: " + r.weeks;
ctx.legendB.textContent = "Gravidez completa: 40 semanas";
ctx.bar.setAttribute("aria-label", "Barra a mostrar " + r.weeks + " semanas de 40");
renderTable(ctx.breakBody, [
["Data prevista estimada (o seu resultado)", fmtDate(r.due)],
["Semana de gravidez", r.weeks + " semanas"],
["Trimester", r.trimester],
["Primeiro dia do último período", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo do empréstimo" }, { id: "current_rate", label: "Taxa atual" }, { id: "new_rate", label: "Nova taxa" }, { id: "years", label: "Novo prazo do empréstimo" }, { id: "costs", label: "Taxas de refinanciamento" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "O novo prazo do empréstimo não pode ser zero anos." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Poupe " + money(r.saving) + " por mês";
if (r.saving < 0) return "Custos " + money(-r.saving) + " mais por mês";
return "Sem alteração na prestação mensal";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pagamento antigo " + money(r.oldPayment) + ", novo pagamento " + money(r.newPayment) + ". " +
(r.saving > 0 ? "O " + money(r.costs) + " taxas pagam-se a si próprias em " + r.breakEven + " meses." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Os pagamentos são iguais.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Poupança mensal: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Prestação mensal antiga: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a poupança mensal " + money(Math.max(0, r.saving)) + " em relação ao pagamento anterior " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Prestação mensal antiga", money(r.oldPayment)],
["Nova prestação mensal", money(r.newPayment)],
["Poupança mensal (o seu resultado)", money(r.saving)],
["Taxas de refinanciamento", money(r.costs)],
["Mês de equilíbrio", r.breakEven !== null ? r.breakEven + " meses" : "Sem mês de equilíbrio"],
["Poupança ao longo de todo o prazo (após taxas)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Renda mensal" }, { id: "price", label: "Preço da casa" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Taxa do crédito habitação" }, { id: "years", label: "Anos a comparar" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "O número de anos não pode ser zero." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "O depósito não pode ser superior ao preço da casa." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Comprar é mais barato por " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Alugar é mais barato por " + money(r.buying - r.renting);
return "Ambas custam o mesmo";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Custos de compra " + money(r.buying) + " ao longo de " + r.years + " anos; alugar custa " + money(r.renting) + ". " +
(r.breakEven !== null ? "Os dois totais encontram-se após cerca de " + fmtNum(r.breakEven, 2) + " anos." : "A renda é inferior à prestação mensal do crédito habitação, por isso os dois totais nunca se encontram.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total da escolha mais barata: " + money(cheaper);
ctx.legendB.textContent = "Total da escolha mais cara: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o total mais barato " + money(cheaper) + " em relação ao total mais caro " + money(dearer));
renderTable(ctx.breakBody, [
["Prestação mensal do crédito habitação (prazo de 30 anos)", money(r.payment)],
["Custo total de comprar ao longo de " + r.years + " anos", money(r.buying)],
["Custo total de alugar ao longo de " + r.years + " anos", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Ano de equilíbrio", r.breakEven !== null ? "Cerca de " + fmtNum(r.breakEven, 2) + " anos" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Percentagem de desconto", max: 100 },
{ id: "tax", label: "Percentagem de imposto", max: 100 },
{ id: "tip", label: "Percentagem da gorjeta", max: 100 }]);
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
sentenceText: "Após um " + money(r.discountAmount) + " desconto, " + money(r.taxAmount) + " imposto e um " + money(r.tipAmount) + " gorjeta, o total é " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Total final: " + money(r.total);
ctx.legendB.textContent = "Preço antes do desconto: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o total final " + money(r.total) + " em relação ao preço inicial " + money(r.price));
renderTable(ctx.breakBody, [
["Preço antes do desconto", money(r.price)],
["Desconto (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Preço após desconto", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Total final (o seu resultado)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Escolha o que está a converter: comprimento, peso, volume, temperatura, área ou velocidade." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Escolha uma unidade de temperatura: Celsius, Fahrenheit ou Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Escolha uma unidade de origem e uma unidade de destino para " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " é " + fmtNum(r.converted, 4) + " " + r.to + ". O inverso é 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Convertido: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Barra a mostrar o valor convertido " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Valor convertido (o seu resultado)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Fator de conversão", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Conversão inversa", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Preço do Pacote A" }, { id: "size_a", label: "Tamanho do Pacote A" }, { id: "price_b", label: "Preço do Pacote B" }, { id: "size_b", label: "Tamanho do Pacote B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "O Pacote A tem melhor valor";
if (r.ub < r.ua) return "O Pacote B tem melhor valor";
return "Ambos os pacotes custam o mesmo";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "O Pacote A poupa $" + fmtNum(r.ub - r.ua, 4) + " por unidade." :
r.ub < r.ua ? "O Pacote B poupa $" + fmtNum(r.ua - r.ub, 4) + " por unidade." : "Ambos os pacotes custam o mesmo por unidade.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pacote A: $" + fmtNum(r.ua, 4) + " por unidade. Pacote B: $" + fmtNum(r.ub, 4) + " por unidade. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Pacote mais barato: $" + fmtNum(cheaper, 4) + " por unidade";
ctx.legendB.textContent = "Pacote mais caro: $" + fmtNum(dearer, 4) + " por unidade";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o preço unitário mais barato em relação ao mais caro");
renderTable(ctx.breakBody, [
["Preço unitário do Pacote A", "$" + fmtNum(r.ua, 4) + " por unidade"],
["Preço unitário do Pacote B", "$" + fmtNum(r.ub, 4) + " por unidade"],
["Diferença por unidade", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Melhor valor (o seu resultado)", verdict]
]);
}
};
