ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Сумма кредита" }, { id: "rate", label: "Годовая процентная ставка" }, { id: "years", label: "Срок кредита" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Срок кредита не может быть равен нулю лет." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Ваш ежемесячный платёж — " + money(r.payment) + "  . Более " + r.years + " " + pluralWord(r.years, "year", "years") + "  вы платите " + money(total) + "  в итоге, из которых " + money(r.totalInterest) + "  — это проценты."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Сумма кредита: " + money(r.amount);
ctx.legendB.textContent = "Все проценты: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Полоса показывает сумму кредита " + money(r.amount) + "  из всего уплаченного " + money(total));
var rows = [["Ежемесячный платёж", money(r.payment)], ["Всего уплачено за " + r.years + "  лет", money(total)], ["Все проценты", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Год " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Год " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Год " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Месяц " + m.month + "  платёж", money(r.payment) + "  (проценты " + money(m.interest) + "  , основная сумма " + money(m.principal) + "  , остаток " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Выберите мужчину или женщину." };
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
cat = v < 6 ? "Необходимый жир" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Необходимый жир" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Жир тела около " + fmtNum(r.value, 1) + "  % (метод ВМС США). Категория: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Ваш жир тела: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Категория: " + r.category;
ctx.bar.setAttribute("aria-label", "Полоса показывает жир тела " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Процент жира тела (ваш результат)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + "  кг"],
["Масса жира", fmtNum(r.fatMass, 1) + "  кг"],
["Сухая масса", fmtNum(r.leanMass, 1) + "  кг"],
["Талия минус шея", fmtNum(r.waist - r.neck, 2) + "  см"],
["Height", fmtNum(r.height, 2) + "  см"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Месячный доход" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Нужды " + money(r.needs) + "  , хочет " + money(r.wants) + "  , сбережения " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% на нужды, 30% на желания и 20% на сбережения, от " + money(r.income) + "  в месяц после налога."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Нужды (50%): " + money(r.needs);
ctx.legendB.textContent = "Желания (30%) и сбережения (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Полоса показывает нужды — 50% от дохода");
renderTable(ctx.breakBody, [
["Месячный доход после налога", money(r.income)],
["Нужды (50%)", money(r.needs)],
["Желания (30%)", money(r.wants)],
["Сбережения (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Остаток по карте" }, { id: "rate", label: "Годовая процентная ставка" }, { id: "payment", label: "Ежемесячный платёж" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ежемесячный платёж должен быть больше $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Ваш платёж " + money(r.values.payment) + "  не покрывает ежемесячные проценты в размере " + money(firstInterest) + "  , поэтому остаток никогда не падает." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + "  месяцев, " + money(r.interest) + "  процентов"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Всего уплачено " + money(r.totalPaid) + "  за " + r.months + "  месяцев. Проценты за первый месяц " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Остаток по карте: " + money(r.balance);
ctx.legendB.textContent = "Все проценты: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Полоса показывает остаток по карте " + money(r.balance) + "  из всего уплаченного " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Месяцев до погашения карты", r.months + "  месяцев"],
["Всего уплачено", money(r.totalPaid)],
["Все проценты (ваш результат)", money(r.interest)],
["Проценты за первый месяц", money(r.firstInterest)],
["Последний платёж", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Курс обмена" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + "  по ставке " + fmtNum(r.rate, 2) + "  переводится в " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Сумма: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Конвертированная сумма: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает сумму " + fmtNum(r.amount, 2) + "  против конвертированной суммы " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Сумма к конвертации", fmtNum(r.amount, 2)],
["Курс обмена (введён вами)", fmtNum(r.rate, 2)],
["Конвертированная сумма (ваш результат)", fmtNum(r.converted, 2)],
["Обратный курс", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Та же сумма при ставке 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Весь ежемесячный платёж" }, { id: "balance1", label: "Остаток долга 1" }, { id: "rate1", label: "Годовая ставка долга 1" }, { id: "balance2", label: "Остаток долга 2" }, { id: "rate2", label: "Годовая ставка долга 2" }, { id: "balance3", label: "Остаток долга 3" }, { id: "rate3", label: "Годовая ставка долга 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ежемесячный платёж должен быть больше $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Долг " + i });
});
if (!debts.length) return { state: "invalid", message: "Добавьте хотя бы один долг с остатком больше $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Ваш платёж " + money(r.values.payment) + "  не покрывает ежемесячные проценты в размере " + money(firstInterest) + "  , поэтому долги никогда не уменьшаются." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Этот платёж никогда не погашает долги." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Снежный ком: " + r.snow.months + "  месяцев, " + money(r.snow.interest) + "  процентов. Лавина: " + r.aval.months + "  месяцев, " + money(r.aval.interest) + "  процентов.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Весь долг " + money(r.total) + ". Порядок снежного кома: " + r.snowOrder + "  . Порядок лавины: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Весь долг: " + money(r.total);
ctx.legendB.textContent = "Проценты по лавине: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Полоса показывает весь долг " + money(r.total) + "  из долга плюс проценты по лавине");
renderTable(ctx.breakBody, [
["Весь долг", money(r.total)],
["Ежемесячный платёж", money(r.payment)],
["Месяцы по снежному кому", r.snow.months + "  месяцев"],
["Проценты по снежному кому", money(r.snow.interest)],
["Месяцы по лавине", r.aval.months + "  месяцев"],
["Проценты по лавине", money(r.aval.interest)],
["Порядок снежного кома", r.snowOrder],
["Порядок лавины", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Цена дома" }, { id: "percent", label: "Процент депозита", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Депозит " + money(r.deposit) + "  на " + money(r.price) + "  дом оставляет кредит в размере " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Депозит: " + money(r.deposit);
ctx.legendB.textContent = "Кредит, который осталось взять: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Полоса показывает депозит " + money(r.deposit) + "  из цены дома " + money(r.price));
renderTable(ctx.breakBody, [
["Цена дома", money(r.price)],
["Процент депозита", fmtNum(r.percent, 2) + "%"],
["Депозит (ваш результат)", money(r.deposit)],
["Кредит, который осталось взять", money(r.loan)],
["Депозит 5%", money(r.price * 0.05)],
["Депозит 10%", money(r.price * 0.10)],
["Депозит 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Миль проехано за год" }, { id: "mpg", label: "Миль на галлон" }, { id: "fuel_price", label: "Цена бензина за галлон" }, { id: "kwh_per_mile", label: "кВт·ч на милю" }, { id: "elec_price", label: "Цена электричества за кВт·ч" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Бензин: " + money(r.petrol) + "  в год, электричество: " + money(r.ev) + "  в год"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "При 0 миль в год оба стоят $0.00 в год.";
else if (r.petrol < r.ev) sentence = "Расходы на бензин " + money(diff) + "  меньше в год. Бензин — " + money(r.petrol / r.miles) + "  за милю; электричество — " + money(r.ev / r.miles) + "  за милю.";
else if (r.ev < r.petrol) sentence = "Расходы на электричество " + money(diff) + "  меньше в год. Бензин — " + money(r.petrol / r.miles) + "  за милю; электричество — " + money(r.ev / r.miles) + "  за милю.";
else sentence = "Оба стоят одинаково в год.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Бензин: " + money(r.petrol) + "  в год";
ctx.legendB.textContent = "Электричество: " + money(r.ev) + "  в год";
ctx.bar.setAttribute("aria-label", "Полоса показывает более дешёвую годовую стоимость против самой дорогой");
renderTable(ctx.breakBody, [
["Расход на бензин в год", money(r.petrol)],
["Расход на электричество в год", money(r.ev)],
["Разница в год", money(diff)],
["Расход на бензин за милю", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Расход на электричество за милю", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Курс " + i + "  кредитных часов", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Курс " + i + "  оценка должна быть А, Б, В, Г или Д." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Курс " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Курс " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Добавьте хотя бы один курс с оценкой и кредитами." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Всего баллов за оценки " + fmtNum(r.totalPoints, 2) + "  за " + r.totalCredits + "  кредитов."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Ваш средний балл: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Верх шкалы: 4.00";
ctx.bar.setAttribute("aria-label", "Полоса показывает средний балл " + fmtNum(r.gpa, 2) + "  из 4.00");
var rows = [["Всего кредитов", "" + r.totalCredits], ["Всего баллов за оценки", fmtNum(r.totalPoints, 2)], ["Средний балл (ваш результат)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Курс " + (i + 1) + " (" + c.grade + ", " + c.credits + "  кредитов)", fmtNum(c.points, 2) + "  баллов"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Годовой доход" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Другие ежемесячные платежи по долгам" }, { id: "rate", label: "Ставка ипотеки" }, { id: "years", label: "Срок ипотеки" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Срок ипотеки не может быть равен нулю лет." };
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
sentenceText: "Самый большой ежемесячный платёж " + money(r.payment) + "  поддерживает кредит в размере " + money(r.loan) + "; с вашим " + money(r.deposit) + "  депозит, самая высокая цена — " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Самый большой кредит: " + money(r.loan);
ctx.legendB.textContent = "Депозит: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Полоса показывает самый большой кредит " + money(r.loan) + "  из самой высокой цены " + money(r.price));
renderTable(ctx.breakBody, [
["Месячный доход", money(r.income / 12)],
["28% от месячного дохода", money(r.income / 12 * 0.28)],
["Самый большой ежемесячный платёж (после долгов)", money(r.payment)],
["Самый большой кредит", money(r.loan)],
["Deposit", money(r.deposit)],
["Самая высокая цена дома", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Выберите мужчину или женщину." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  кг"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Здоровый диапазон " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  кг (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + "  фунтов). Идеал по Девайну: " + fmtNum(r.devine, 1) + "  кг."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Здоровый диапазон: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + "  кг";
ctx.legendB.textContent = "Идеал по Девайну: " + fmtNum(r.devine, 1) + "  кг";
ctx.bar.setAttribute("aria-label", "Полоса показывает идеальный вес по Девайну внутри здорового диапазона");
renderTable(ctx.breakBody, [
["Самый низкий здоровый вес", fmtNum(r.low, 1) + "  кг"],
["Самый высокий здоровый вес", fmtNum(r.high, 1) + "  кг"],
["Самый низкий здоровый вес", fmtNum(r.low * 2.20462, 1) + "  фунтов"],
["Самый высокий здоровый вес", fmtNum(r.high * 2.20462, 1) + "  фунтов"],
["Идеальный вес по Девайну", fmtNum(r.devine, 1) + "  кг"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Годовая ставка инфляции" }]);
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
sentenceText: r.amount === 0 ? "Сумма $0.00 остаётся $0.00 при любом курсе." :
money(r.amount) + "  от " + r.years + "  лет назад по " + fmtNum(r.rate, 2) + "  % в год — это " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Прошлая сумма: " + money(r.amount);
ctx.legendB.textContent = "Сегодняшняя сумма: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Полоса показывает прошлую сумму " + money(r.amount) + "  из сегодняшней суммы " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Сумма за прошлый год", money(r.amount)],
["Сумма в сегодняшних деньгах (ваш результат)", money(r.adjusted)],
["Рост в долларах", money(rise)],
["Рост в процентах", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Та же сумма при 2% в год", money(r.amount * Math.pow(1.02, r.years))],
["Та же сумма при 5% в год", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Сумма кредита А" }, { id: "rate_a", label: "Ставка кредита А" }, { id: "years_a", label: "Срок кредита А" }, { id: "amount_b", label: "Сумма кредита Б" }, { id: "rate_b", label: "Ставка кредита Б" }, { id: "years_b", label: "Срок кредита Б" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Срок кредита не может быть равен нулю лет." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Кредит А стоит " + money(r.ib - r.ia) + "  меньше всего процентов";
if (r.ib < r.ia) return "Кредит А стоит " + money(r.ia - r.ib) + "  больше всего процентов";
return "Оба кредита стоят одинаково по всем процентам";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Кредит А: " + money(r.pa) + "  в месяц, " + money(r.ia) + "  процентов. Кредит Б: " + money(r.pb) + "  в месяц, " + money(r.ib) + "  процентов."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Проценты более дешёвого кредита: " + money(cheaper);
ctx.legendB.textContent = "Проценты самого дорогого кредита: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Полоса показывает более дешёвые всего проценты " + money(cheaper) + "  против самого дорогого " + money(dearer));
renderTable(ctx.breakBody, [
["Ежемесячный платёж кредита А", money(r.pa)],
["Все проценты кредита А", money(r.ia)],
["Всего уплачено по кредиту А", money(r.ta)],
["Ежемесячный платёж кредита Б", money(r.pb)],
["Все проценты кредита Б", money(r.ib)],
["Всего уплачено по кредиту Б", money(r.tb)],
["Разница во всех процентах", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Дневные калории" },
{ id: "protein", label: "Процент белка", max: 100 },
{ id: "carbs", label: "Процент углеводов", max: 100 },
{ id: "fat", label: "Процент жира", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Белок " + r.protein + "  г, углеводов " + r.carbs + "  г, жиров " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Белок даёт " + kcalP + "  калорий, углеводов " + kcalC + "  и жир " + kcalF + "  , из округлённых граммов."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Калории белка: " + kcalP;
ctx.legendB.textContent = "Калории углеводов и жиров: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Полоса показывает калории белка из итога");
renderTable(ctx.breakBody, [
["Protein", r.protein + "  г (" + kcalP + "  калорий)"],
["Carbs", r.carbs + "  г (" + kcalC + "  калорий)"],
["Fat", r.fat + "  г (" + kcalF + "  калорий)"],
["Итог из округлённых граммов", total + "  калорий"]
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
format: function (r) { return fmtPace(r.perKm) + "  мин/км, " + fmtPace(r.perMile) + "  мин/милю"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Скорость " + fmtNum(kmh, 2) + "  км/ч (" + fmtNum(mph, 2) + "  миль/ч) за " + fmtNum(r.distance, 2) + "  км за " + fmtNum(r.time, 2) + "  минут."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Темп на км: " + fmtPace(r.perKm) + "  мин/км";
ctx.legendB.textContent = "Темп на милю: " + fmtPace(r.perMile) + "  мин/милю";
ctx.bar.setAttribute("aria-label", "Полоса показывает скорость " + fmtNum(kmh, 2) + "  км/ч из 20 км/ч");
renderTable(ctx.breakBody, [
["Темп на километр", fmtPace(r.perKm) + "  мин/км"],
["Темп на милю", fmtPace(r.perMile) + "  мин/милю"],
["Speed", fmtNum(kmh, 2) + "  км/ч"],
["Speed", fmtNum(mph, 2) + "  миль/ч"],
["Distance", fmtNum(r.distance, 2) + "  км"],
["Time", fmtNum(r.time, 2) + "  минут"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Выберите верную дату первого дня вашей последней менструации." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Последняя менструация не может начинаться в будущем." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "После срока" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Это 40 недель от первого дня последней менструации. Вы примерно " + r.weeks + "  недель беременности сегодня."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Недель беременности: " + r.weeks;
ctx.legendB.textContent = "Полная беременность: 40 недель";
ctx.bar.setAttribute("aria-label", "Полоса показывает " + r.weeks + "  недель из 40");
renderTable(ctx.breakBody, [
["Предполагаемый срок (ваш результат)", fmtDate(r.due)],
["Неделя беременности", r.weeks + "  недель"],
["Trimester", r.trimester],
["Первый день последней менструации", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Остаток кредита" }, { id: "current_rate", label: "Текущий курс" }, { id: "new_rate", label: "Новая ставка" }, { id: "years", label: "Новый срок кредита" }, { id: "costs", label: "Сборы за рефинансирование" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Новый срок кредита не может быть равен нулю лет." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Сэкономить " + money(r.saving) + "  в месяц";
if (r.saving < 0) return "Расходы " + money(-r.saving) + "  больше в месяц";
return "Ежемесячный платёж не меняется";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Старый платёж " + money(r.oldPayment) + "  , новый платёж " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + "  сборы окупаются за " + r.breakEven + "  месяцев." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Платежи одинаковы.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Ежемесячное сбережение: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Старый ежемесячный платёж: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Полоса показывает ежемесячное сбережение " + money(Math.max(0, r.saving)) + "  против старого платежа " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Старый ежемесячный платёж", money(r.oldPayment)],
["Новый ежемесячный платёж", money(r.newPayment)],
["Ежемесячное сбережение (ваш результат)", money(r.saving)],
["Сборы за рефинансирование", money(r.costs)],
["Месяц безубыточности", r.breakEven !== null ? r.breakEven + "  месяцев" : "Нет месяца безубыточности"],
["Сбережение за весь срок (после сборов)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Ежемесячная аренда" }, { id: "price", label: "Цена дома" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Ставка ипотеки" }, { id: "years", label: "Лет для сравнения" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Число лет не может быть равно нулю." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Депозит не может быть больше цены дома." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Покупка дешевле на " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Аренда дешевле на " + money(r.buying - r.renting);
return "Оба стоят одинаково";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Расходы на покупку " + money(r.buying) + "  за " + r.years + "  лет; аренда стоит " + money(r.renting) + ". " +
(r.breakEven !== null ? "Два итога встретятся примерно через " + fmtNum(r.breakEven, 2) + "  лет." : "Аренда ниже ежемесячного платежа по ипотеке, поэтому два итога никогда не встретятся.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Итог более дешёвого выбора: " + money(cheaper);
ctx.legendB.textContent = "Итог самого дорогого выбора: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Полоса показывает более дешёвый итог " + money(cheaper) + "  против самого дорогого итога " + money(dearer));
renderTable(ctx.breakBody, [
["Ежемесячный платёж по ипотеке (срок 30 лет)", money(r.payment)],
["Итоговая стоимость покупки за " + r.years + "  лет", money(r.buying)],
["Итоговая стоимость аренды за " + r.years + "  лет", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Год безубыточности", r.breakEven !== null ? "Около " + fmtNum(r.breakEven, 2) + "  лет" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Процент скидки", max: 100 },
{ id: "tax", label: "Процент налога", max: 100 },
{ id: "tip", label: "Процент чаевых", max: 100 }]);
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
sentenceText: "После " + money(r.discountAmount) + "  скидка, " + money(r.taxAmount) + "  налог и " + money(r.tipAmount) + "  чаевых, итог — " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Итоговая сумма: " + money(r.total);
ctx.legendB.textContent = "Цена до скидки: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Полоса показывает итоговую сумму " + money(r.total) + "  против начальной цены " + money(r.price));
renderTable(ctx.breakBody, [
["Цена до скидки", money(r.price)],
["Скидка (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Цена после скидки", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Итоговая сумма (ваш результат)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Выберите, что вы конвертируете: длину, вес, объём, температуру, площадь или скорость." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Выберите единицу температуры: Цельсий, Фаренгейт или Кельвин." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Выберите исходную единицу и целевую единицу для " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + "  — " + fmtNum(r.converted, 4) + " " + r.to + ". Обратное — 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Конвертировано: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Оригинал: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Полоса показывает конвертированное значение " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Конвертированное значение (ваш результат)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Коэффициент конвертации", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Обратная конвертация", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Цена упаковки А" }, { id: "size_a", label: "Размер упаковки А" }, { id: "price_b", label: "Цена упаковки Б" }, { id: "size_b", label: "Размер упаковки Б" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Упаковка А выгоднее";
if (r.ub < r.ua) return "Упаковка Б выгоднее";
return "Обе упаковки стоят одинаково";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Упаковка А экономит $" + fmtNum(r.ub - r.ua, 4) + "  за единицу." :
r.ub < r.ua ? "Упаковка Б экономит $" + fmtNum(r.ua - r.ub, 4) + "  за единицу." : "Обе упаковки стоят одинаково за единицу.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Упаковка А: $" + fmtNum(r.ua, 4) + "  за единицу. Упаковка Б: $" + fmtNum(r.ub, 4) + "  за единицу. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Более дешёвая упаковка: $" + fmtNum(cheaper, 4) + "  за единицу";
ctx.legendB.textContent = "Самая дорогая упаковка: $" + fmtNum(dearer, 4) + "  за единицу";
ctx.bar.setAttribute("aria-label", "Полоса показывает более дешёвую цену за единицу против самой дорогой");
renderTable(ctx.breakBody, [
["Цена за единицу упаковки А", "$" + fmtNum(r.ua, 4) + "  за единицу"],
["Цена за единицу упаковки Б", "$" + fmtNum(r.ub, 4) + "  за единицу"],
["Разница за единицу", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Лучшее значение (ваш результат)", verdict]
]);
}
};
