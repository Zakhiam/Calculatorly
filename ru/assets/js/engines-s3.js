ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Дата начала позже даты окончания." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + " " + ruPlural(r.business, "рабочий день", "рабочих дня", "рабочих дней"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "От " + fmtDate(r.start) + " до " + fmtDate(r.end) + " есть " + r.total + " дней в итоге, " + r.weekend + " из них выходных дней, остаётся " + r.business + " рабочих дней."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Рабочие дни: " + r.business;
ctx.legendB.textContent = "Выходные дни: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Полоса показывает рабочие дни из всех дней");
renderTable(ctx.breakBody, [
["Дата начала", fmtDate(r.start)],
["Дата окончания", fmtDate(r.end)],
["Всего дней (оба конца посчитаны)", "" + r.total],
["Выходные дни", "" + r.weekend],
["Рабочие дни (ваш результат)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Длины должны быть больше нуля." }],
["width", { min: 0, rangeMsg: "Длины должны быть больше нуля." }],
["depth", { min: 0, rangeMsg: "Длины должны быть больше нуля." }],
["waste", { min: 0, max: 100, rangeMsg: "Отходы должны быть от 0% до 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Длины должны быть больше нуля." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " м³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Плите нужно " + fmtNum(r.withWaste, 2) + " м³ бетона с учётом отходов, что составляет " + r.bags + " мешков по 25 кг и весит " + fmtNum(r.weight, 2) + " кг."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Объём к заказу: " + fmtNum(r.withWaste, 2) + " м³";
ctx.legendB.textContent = "Объём без отходов: " + fmtNum(r.vol, 2) + " м³";
ctx.bar.setAttribute("aria-label", "Полоса показывает объём к заказу из 5 кубических метров");
renderTable(ctx.breakBody, [
["Объём без отходов", fmtNum(r.vol, 2) + " м³"],
["Объём с отходами (ваш результат)", fmtNum(r.withWaste, 2) + " м³"],
["мешков по 25 кг нужно", "" + r.bags],
["Вес бетона", fmtNum(r.weight, 2) + " кг"]
]);
}
};
ENGINES["countdown"] = {
compute: function (vals) {
var t = dateField(vals, "target");
if (!t.ok) return t;
var target = t.value;
var fromRaw = vals.from == null ? "" : String(vals.from).trim();
var from, fromMidnight;
if (fromRaw === "") {
var now = new Date();
from = now;
fromMidnight = false;
} else {
var f = parseDate(fromRaw);
if (!f) return { ok: false, state: "invalid", message: "Эта дата неверна. Используйте выбор даты." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Целевая дата в прошлом." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " " + ruPlural(r.days, "день", "дня", "дней") + ", " + r.hours + " " + ruPlural(r.hours, "час", "часа", "часов") + ", " + r.minutes + " " + ruPlural(r.minutes, "минута", "минуты", "минут") + ", " + r.seconds + " " + ruPlural(r.seconds, "секунда", "секунды", "секунд");
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "До " + fmtDate(r.target) + " есть " + r.days + " дней, " + r.hours + " часов, " + r.minutes + " минут и " + r.seconds + " секунд осталось. Обновите страницу, чтобы обновить счёт."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Оставшиеся дни: " + r.days;
ctx.legendB.textContent = "Целевая дата: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Полоса показывает оставшиеся дни из года");
renderTable(ctx.breakBody, [
["Целевая дата", fmtDate(r.target)],
["Оставшиеся дни", "" + r.days],
["Осталось недель", fmtNum(r.days / 7, 2)],
["Часов осталось в итоге", fmtNum(r.days * 24 + r.hours, 0)],
["Осталось времени (ваш результат)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Ставки должны быть от 0% до 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Ставки должны быть от 0% до 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Срок должен быть от 1 до 50 лет." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var fPay = loanPayment(v.loan, v.fixed_rate / 100, months);
var vPay = loanPayment(v.loan, v.variable_rate / 100, months);
return { state: "ok", loan: v.loan, months: months,
fixedPay: fPay, varPay: vPay,
fixedTotal: fPay * months, varTotal: vPay * months };
},
format: function (r) {
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Оба кредита стоят одинаково: $" + fmtNum(r.fixedTotal, 2) + " в целом.";
if (r.fixedTotal < r.varTotal) return "Фиксированный вариант дешевле на $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Переменная дешевле на $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Постоянные расходы " + fmtMoney("USD", r.fixedTotal) + " в итоге, а переменные расходы " + fmtMoney("USD", r.varTotal) + " в итоге за " + r.months + " месяцев, если переменная ставка никогда не меняется."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Фиксированный итог: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Переменный итог: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Полоса показывает более дешёвый итог из более дорогого итога");
renderTable(ctx.breakBody, [
["Фиксированный ежемесячный платёж", fmtMoney("USD", r.fixedPay)],
["Переменный ежемесячный платёж", fmtMoney("USD", r.varPay)],
["Итоговая фиксированная стоимость", fmtMoney("USD", r.fixedTotal)],
["Итоговая переменная стоимость", fmtMoney("USD", r.varTotal)],
["Разница (ваш результат)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["costs", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["hours", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " в час"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Чтобы покрыть " + fmtMoney("USD", r.total) + " за " + fmtNum(r.hours, 2) + " оплачиваемых часов, берите " + fmtMoney("USD", r.rate) + " в час."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Целевой доход: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Деловые расходы: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Полоса показывает целевой доход из годового итога к покрытию");
renderTable(ctx.breakBody, [
["Целевой годовой доход", fmtMoney("USD", r.salary)],
["Годовые деловые расходы", fmtMoney("USD", r.costs)],
["Годовой итог к покрытию", fmtMoney("USD", r.total)],
["Оплачиваемые часы", fmtNum(r.hours, 2)],
["Почасовая ставка (ваш результат)", fmtMoney("USD", r.rate) + " в час"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["rate", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Дата платежа раньше срока, поэтому проценты за просрочку не начисляются." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " счёт при " + fmtNum(r.rate, 2) + " % в год, выплачиваемых " + r.days + " дней просрочки, должен " + fmtMoney("USD", r.interest) + " процентов."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Дни просрочки: " + r.days;
ctx.legendB.textContent = "Проценты: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Полоса показывает дни просрочки из года");
renderTable(ctx.breakBody, [
["Сумма счёта", fmtMoney("USD", r.amount)],
["Годовая процентная ставка", fmtNum(r.rate, 2) + "%"],
["Дни просрочки", "" + r.days],
["Проценты к уплате (ваш результат)", fmtMoney("USD", r.interest)],
["Итог к оплате (счёт + проценты)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["a_bonus", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["a_benefits", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["b_salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["b_bonus", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["b_benefits", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Оба предложения равны: $" + fmtNum(r.aTotal, 2) + " каждое.";
if (r.aTotal > r.bTotal) return "Предложение А лучше на $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Предложение Б лучше на $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Предложение А стоит $" + fmtNum(r.aTotal, 2) + " в год, а предложение Б стоит $" + fmtNum(r.bTotal, 2) + " в год."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Итог предложения А: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Итог предложения Б: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает лучшее предложение из двух итогов");
renderTable(ctx.breakBody, [
["Предложение А: зарплата", fmtMoney("USD", r.a.a_salary)],
["Предложение А: бонус + льготы", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Итог предложения А (ваш результат)", fmtMoney("USD", r.aTotal)],
["Предложение Б: зарплата", fmtMoney("USD", r.b.b_salary)],
["Предложение Б: бонус + льготы", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Итог предложения Б", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["rate", { min: 0, max: 100, rangeMsg: "Ставки должны быть от 0% до 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Срок должен быть от 1 до 50 лет." }],
["extra", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var basePay = loanPayment(v.loan, v.rate / 100, months);
var base = simLoan(v.loan, v.rate / 100, basePay);
var over = simLoan(v.loan, v.rate / 100, basePay + v.extra);
return { state: "ok", loan: v.loan, rate: v.rate, term: v.term, extra: v.extra,
basePay: basePay, baseMonths: base.months, baseInterest: base.interest,
newMonths: over.months, newInterest: over.interest,
saved: base.interest - over.interest, monthsSaved: base.months - over.months };
},
format: function (r) { return fmtMoney("USD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Выплата " + fmtMoney("USD", r.extra) + " дополнительно в месяц экономит " + fmtMoney("USD", r.saved) + " процентов и заканчивает кредит " + r.monthsSaved + " месяцев раньше."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Сэкономленные проценты: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Проценты без дополнительных платежей: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Полоса показывает сэкономленные проценты из процентов без дополнительных платежей");
renderTable(ctx.breakBody, [
["Обычный ежемесячный платёж", fmtMoney("USD", r.basePay)],
["Месяцев без дополнительных платежей", "" + r.baseMonths],
["Проценты без дополнительных платежей", fmtMoney("USD", r.baseInterest)],
["Месяцев с дополнительными платежами", "" + r.newMonths],
["Проценты с дополнительными платежами", fmtMoney("USD", r.newInterest)],
["Сэкономленные проценты (ваш результат)", fmtMoney("USD", r.saved)],
["Месяцев сэкономлено", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["hours", { min: 0, max: 168, rangeMsg: "Часов в неделю должно быть от 0 до 168." }]]);
if (!n.ok) return n;
var v = n.values;
var country = vals.country || "us";
var otHours, pay;
if (country === "au") {
otHours = Math.max(0, v.hours - 38);
pay = Math.min(otHours, 2) * 1.5 * v.rate + Math.max(0, otHours - 2) * 2 * v.rate;
} else {
otHours = Math.max(0, v.hours - 40);
pay = otHours * 1.5 * v.rate;
}
return { state: "ok", country: country, rate: v.rate, hours: v.hours,
otHours: otHours, pay: pay, ordinary: Math.min(v.hours, country === "au" ? 38 : 40) };
},
format: function (r) { return fmtMoney("USD", r.pay); },
render: function (ctx, r) {
var otRate = 1.5 * r.rate;
var sent;
if (r.country === "au") {
var first2 = Math.min(r.otHours, 2), rest = Math.max(0, r.otHours - 2);
if (rest > 0) {
sent = "В Австралии, " + fmtNum(r.otHours, 2) + " часов сверхурочных оплачиваются " + fmtMoney("USD", r.pay) + ": первый " + fmtNum(first2, 2) + " часов по " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + " ) и другой " + fmtNum(rest, 2) + " часов по " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "В Австралии, " + fmtNum(r.otHours, 2) + " часов сверхурочных по " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + " ) платят " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "В США, " + fmtNum(r.otHours, 2) + " часов сверхурочных по " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + " ) платят " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Сверхурочные часы: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Обычные часы: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает сверхурочные часы из отработанных часов");
renderTable(ctx.breakBody, [
["Почасовая ставка", fmtMoney("USD", r.rate)],
["Ставка сверхурочных", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Всего отработанных часов", fmtNum(r.hours, 2)],
["Обычные часы", fmtNum(r.ordinary, 2)],
["Сверхурочные часы", fmtNum(r.otHours, 2)],
["Оплата сверхурочных (ваш результат)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["coats", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["coverage", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["waste", { min: 0, max: 100, rangeMsg: "Отходы должны быть от 0% до 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " " + ruPlural(r.litres, "литр", "литра", "литров"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "За " + fmtNum(r.area, 2) + " м² при " + fmtNum(r.coats, 2) + " слоёв вам нужно " + fmtNum(r.litres, 2) + " литров краски, что составляет " + r.tins + " банок по 5 литров."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Нужно краски: " + fmtNum(r.litres, 2) + " литров";
ctx.legendB.textContent = "Банок по 5 литров: " + r.tins;
ctx.bar.setAttribute("aria-label", "Полоса показывает нужные литры из 20 литров");
renderTable(ctx.breakBody, [
["Площадь стены", fmtNum(r.area, 2) + " м²"],
["Coats", fmtNum(r.coats, 2)],
["Краска на один слой", fmtNum(r.perCoat, 2) + " литров"],
["Нужно краски (ваш результат)", fmtNum(r.litres, 2) + " литров"],
["банок по 5 литров нужно", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["weeks", { min: 0, max: 52, rangeMsg: "Недель отпуска должно быть от 0 до 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Ставка оплаты не может быть больше 100%." }]]);
if (!n.ok) return n;
var v = n.values;
var weekly = v.salary / 52;
var total = weekly * v.weeks * v.pay_rate / 100;
return { state: "ok", salary: v.salary, weeks: v.weeks, payRate: v.pay_rate,
weekly: weekly, total: total };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Недельная оплата " + fmtMoney("USD", r.weekly) + " за " + fmtNum(r.weeks, 2) + " недель по " + fmtNum(r.payRate, 2) + " % даёт " + fmtMoney("USD", r.total) + " за отпуск."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Отпускные: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Годовая зарплата: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Полоса показывает отпускные из годовой зарплаты");
renderTable(ctx.breakBody, [
["Годовая зарплата", fmtMoney("USD", r.salary)],
["Недельная оплата", fmtMoney("USD", r.weekly)],
["Недель отпуска", fmtNum(r.weeks, 2)],
["Ставка оплаты", fmtNum(r.payRate, 2) + "%"],
["Все отпускные (ваш результат)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Этот пароль длиннее 128 символов, что нельзя проверить здесь." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Очень слабый" : (entropy < 36 ? "Слабый" : (entropy < 60 ? "Средне" : (entropy < 80 ? "Сильный" : "Очень сильный")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " " + ruPlural(r.bits, "бит", "бита", "бит") + ")"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Этот пароль — " + r.band + " с " + r.bits + " бит энтропии. Это проверено только в вашем браузере и никуда не отправлялось."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Надёжность: " + r.band + " (" + r.bits + " бит)";
ctx.legendB.textContent = "Длина: " + r.length + " символов";
ctx.bar.setAttribute("aria-label", "Полоса показывает энтропию из 128 бит");
renderTable(ctx.breakBody, [
["Длина пароля", "" + r.length + " символов"],
["Строчные буквы (a–z)", r.hasLower ? "Да (+26)" : "No"],
["Заглавные буквы (A–Z)", r.hasUpper ? "Да (+26)" : "No"],
["Цифры (0–9)", r.hasDigit ? "Да (+10)" : "No"],
["Symbols", r.hasSymbol ? "Да (+33)" : "No"],
["Размер набора символов", "" + r.pool],
["Энтропия (ваш результат)", r.bits + " бит"],
["Оценочное время взлома", crackTimeText(r.crackSec)]
]);
}
};
ENGINES["pregnancy-planner"] = {
compute: function (vals) {
var d = needDates(vals, ["lmp"]);
if (!d.ok) return d;
var lmp = d.values.lmp;
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Первый день последней менструации не может быть в будущем." };
var due = addDays(lmp, 280);
return { state: "ok", lmp: lmp, due: due,
t1end: addDays(lmp, 97), t2end: addDays(lmp, 195),
scan12: addDays(lmp, 84), scan20: addDays(lmp, 140),
fullTerm: addDays(lmp, 259),
progress: Math.max(0, Math.min(100, daysBetween(lmp, today) / 280 * 100)) };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Предполагаемый срок — " + fmtDate(r.due) + " , через 280 дней после первого дня последней менструации. Это только оценка, а не медицинский совет."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Срок: " + fmtDate(r.due);
ctx.legendB.textContent = "Первый день последней менструации: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Полоса показывает прошедшие недели из 40 недель");
renderTable(ctx.breakBody, [
["Первый день последней менструации", fmtDate(r.lmp)],
["УЗИ на 12-й неделе (около)", fmtDate(r.scan12)],
["УЗИ на 20-й неделе (около)", fmtDate(r.scan20)],
["Первый триместр заканчивается (13 недель, 6 дней)", fmtDate(r.t1end)],
["Второй триместр заканчивается (27 недель, 6 дней)", fmtDate(r.t2end)],
["Полный срок (37 недель)", fmtDate(r.fullTerm)],
["Предполагаемый срок (ваш результат)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["worked", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["year_days", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Отработанные дни не могут быть больше рабочих дней в году." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " дней"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "С " + fmtNum(r.worked, 2) + " из " + fmtNum(r.yearDays, 2) + " рабочих дней отработано, вы заработали " + fmtNum(r.earned, 2) + " дней вашего " + fmtNum(r.allowance, 2) + " -дневный минимум."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Заработанные дни: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Дней ещё заработать: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает заработанные дни из годового лимита");
renderTable(ctx.breakBody, [
["Годовой лимит", fmtNum(r.allowance, 2) + " дней"],
["Отработанные рабочие дни", fmtNum(r.worked, 2)],
["Рабочих дней в году", fmtNum(r.yearDays, 2)],
["Заработанные дни (ваш результат)", fmtNum(r.earned, 2) + " дней"],
["Дней ещё заработать", fmtNum(r.allowance - r.earned, 2) + " дней"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Возраст должен быть от 16 до 100." }],
["years", { min: 0, max: 60, rangeMsg: "Лет службы должно быть от 0 до 60." }],
["weekly_pay", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Законному выходному пособию при сокращении нужно как минимум 2 полных года службы." };
var yrs = Math.min(Math.floor(v.years), 20);
var weeks = 0, under22 = 0, mid = 0, over41 = 0;
for (var k = 0; k < yrs; k++) {
var a = Math.floor(v.age) - k;
if (a <= 22) { weeks += 0.5; under22++; }
else if (a <= 41) { weeks += 1; mid++; }
else { weeks += 1.5; over41++; }
}
var capped = Math.min(v.weekly_pay, 751);
return { state: "ok", age: v.age, years: v.years, weeklyPay: v.weekly_pay,
capped: capped, weeks: weeks, under22: under22, mid: mid, over41: over41,
total: weeks * capped };
},
format: function (r) { return fmtMoney("GBP", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.weeks, 2) + " недель оплаты по " + fmtMoney("GBP", r.capped) + " в неделю даёт законное выходное пособие при сокращении в размере " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Недель оплаты: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Максимум, который можно получить: 30 недель";
ctx.bar.setAttribute("aria-label", "Полоса показывает недели оплаты из максимума в 30 недель");
renderTable(ctx.breakBody, [
["Лет младше 22 (по 0.5 недели)", "" + r.under22],
["Лет в возрасте от 22 до 40 (по 1 неделе)", "" + r.mid],
["Лет в возрасте 41 и старше (по 1.5 недели)", "" + r.over41],
["Всего недель оплаты", fmtNum(r.weeks, 2)],
["Использованная недельная оплата (ограничена £751.00)", fmtMoney("GBP", r.capped)],
["Законное выходное пособие при сокращении (ваш результат)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Великобритания", "£", uk], ["США", "$", us], ["Австралия", "A$", au], ["Канада", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "В " + fmtNum(r.salary, 2) + " в каждой валюте, Великобритания оставляет £" + fmtNum(r.uk, 2) + " , США оставляют $" + fmtNum(r.us, 2) + " , Австралия оставляет A$" + fmtNum(r.au, 2) + " а Канада оставляет C$" + fmtNum(r.ca, 2) + ". Это только оценка, а не профессиональный совет."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Лучшая зарплата на руки: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Зарплата брутто: " + fmtNum(r.salary, 2) + " в каждой валюте";
ctx.bar.setAttribute("aria-label", "Полоса показывает лучшую зарплату на руки из зарплаты брутто");
renderTable(ctx.breakBody, [
["Зарплата на руки в Великобритании", "£" + fmtNum(r.uk, 2)],
["Зарплата на руки в США", "$" + fmtNum(r.us, 2)],
["Зарплата на руки в Австралии", "A$" + fmtNum(r.au, 2)],
["Зарплата на руки в Канаде", "C$" + fmtNum(r.ca, 2)],
["Самая высокая зарплата на руки (ваш результат)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["sacrifice", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Отказанная сумма не может быть больше зарплаты." };
var before = auTax(v.salary) + auLevy(v.salary);
var after = auTax(v.salary - v.sacrifice) + auLevy(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: before, taxAfter: after,
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after,
superIn: v.sacrifice * 0.85 };
},
format: function (r) { return fmtMoney("AUD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Отказ " + fmtMoney("AUD", r.sacrifice) + " экономит " + fmtMoney("AUD", r.saved) + " налога; зарплата на руки падает до " + fmtMoney("AUD", r.takeAfter) + " и " + fmtMoney("AUD", r.superIn) + " идёт в суперфонд."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Сэкономленный налог: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Отказано: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Полоса показывает сэкономленный налог из отказанной суммы");
renderTable(ctx.breakBody, [
["Налог на всю зарплату", fmtMoney("AUD", r.taxBefore)],
["Налог после отказа", fmtMoney("AUD", r.taxAfter)],
["Сэкономленный налог (ваш результат)", fmtMoney("AUD", r.saved)],
["Зарплата на руки до", fmtMoney("AUD", r.takeBefore)],
["Зарплата на руки после", fmtMoney("AUD", r.takeAfter)],
["Сумма в суперфонд (после налога фонда 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["sacrifice", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Отказанная сумма не может быть больше зарплаты." };
var before = ukTax(v.salary) + ukNI(v.salary);
var after = ukTax(v.salary - v.sacrifice) + ukNI(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: ukTax(v.salary), taxAfter: ukTax(v.salary - v.sacrifice),
niBefore: ukNI(v.salary), niAfter: ukNI(v.salary - v.sacrifice),
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after };
},
format: function (r) { return fmtMoney("GBP", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Отказ " + fmtMoney("GBP", r.sacrifice) + " экономит " + fmtMoney("GBP", r.saved) + " налога и национального страхования; зарплата на руки падает до " + fmtMoney("GBP", r.takeAfter) + " и " + fmtMoney("GBP", r.sacrifice) + " идёт в вашу пенсию."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Налог и национальное страхование сэкономлены: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Отказано: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Полоса показывает сбережение из отказанной суммы");
renderTable(ctx.breakBody, [
["Подоходный налог до", fmtMoney("GBP", r.taxBefore)],
["Национальное страхование до", fmtMoney("GBP", r.niBefore)],
["Подоходный налог после", fmtMoney("GBP", r.taxAfter)],
["Национальное страхование после", fmtMoney("GBP", r.niAfter)],
["Всего сэкономлено (ваш результат)", fmtMoney("GBP", r.saved)],
["Зарплата на руки после", fmtMoney("GBP", r.takeAfter)],
["Сумма в пенсию", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var entry = SALES_RATES[vals.state] || ["Unknown", 0];
var tax = n.values.price * entry[1] / 100;
return { state: "ok", price: n.values.price, name: entry[0], rate: entry[1], tax: tax };
},
format: function (r) { return fmtMoney("USD", r.tax); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "На " + fmtMoney("USD", r.price) + " покупка за " + r.name + " базовый налог с продаж равен " + fmtMoney("USD", r.tax) + " , поэтому итог — " + fmtMoney("USD", r.price + r.tax) + " . Налог округа и города может добавить ещё."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Базовый налог с продаж: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Цена до налога: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Полоса показывает базовый налог с продаж из итога к оплате");
renderTable(ctx.breakBody, [
["Цена до налога", fmtMoney("USD", r.price)],
["Базовая ставка в " + r.name, fmtNum(r.rate, 3) + "%"],
["Базовый налог с продаж (ваш результат)", fmtMoney("USD", r.tax)],
["Итог к оплате", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Ставки должны быть от 0% до 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Ставки должны быть от 0% до 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Месяцев должно быть от 1 до 600." }]]);
if (!n.ok) return n;
var v = n.values;
var m = Math.round(v.months);
var loanSaved = v.amount * (v.loan_rate / 100 / 12) * m * (m - 1) / 2;
var iSav = v.savings_rate / 100 / 12;
var savInt = iSav === 0 ? 0 : v.amount * (Math.pow(1 + iSav, m) - 1) / iSav - v.amount * m;
return { state: "ok", amount: v.amount, months: m,
loanSaved: loanSaved, savInt: savInt };
},
format: function (r) {
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Оба выбора равны: $" + fmtNum(r.loanSaved, 2) + " получено в любом случае.";
if (r.loanSaved > r.savInt) return "Погашение кредита выигрывает на $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Сбережение выигрывает на $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Более " + r.months + " месяцев, погашение кредита экономит " + fmtMoney("USD", r.loanSaved) + " процентов, а сбережение приносит " + fmtMoney("USD", r.savInt) + " процентов."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Сэкономленные проценты по кредиту: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Заработанные проценты по сбережениям: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Полоса показывает выигрышный выбор из двух выгод");
renderTable(ctx.breakBody, [
["Ежемесячная сумма", fmtMoney("USD", r.amount)],
["Месяцев сравнено", "" + r.months],
["Сэкономленные проценты по кредиту", fmtMoney("USD", r.loanSaved)],
["Заработанные проценты по сбережениям", fmtMoney("USD", r.savInt)],
["Победитель (ваш результат)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Часы не могут быть отрицательными." }],
["day_rate", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["night_hours", { min: 0, rangeMsg: "Часы не могут быть отрицательными." }],
["night_rate", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["weekend_hours", { min: 0, rangeMsg: "Часы не могут быть отрицательными." }],
["weekend_rate", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }]]);
if (!n.ok) return n;
var v = n.values;
var day = v.day_hours * v.day_rate;
var night = v.night_hours * v.night_rate;
var wk = v.weekend_hours * v.weekend_rate;
return { state: "ok", day: day, night: night, weekend: wk,
total: day + night + wk, v: v };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Дневная оплата " + fmtMoney("USD", r.day) + " + ночная оплата " + fmtMoney("USD", r.night) + " + оплата за выходные " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " за смену."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Дневная оплата: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Ночная оплата + оплата за выходные: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Полоса показывает дневную оплату из всей оплаты за смену");
renderTable(ctx.breakBody, [
["Дневная оплата (" + fmtNum(r.v.day_hours, 2) + " часов)", fmtMoney("USD", r.day)],
["Ночная оплата (" + fmtNum(r.v.night_hours, 2) + " часов)", fmtMoney("USD", r.night)],
["Оплата за выходные (" + fmtNum(r.v.weekend_hours, 2) + " часов)", fmtMoney("USD", r.weekend)],
["Вся оплата (ваш результат)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Это время пробуждения неверно. Используйте часы и минуты." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Минут на засыпание должно быть от 0 до 120." }]]);
if (!n.ok) return n;
var fall = n.values.fall_asleep;
var bed = {};
[4, 5, 6].forEach(function (c) { bed[c] = fmtTime(wake - fall - c * 90); });
return { state: "ok", wake: raw, fall: fall, bed: bed };
},
format: function (r) { return r.bed[5]; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Чтобы проснуться в " + r.wake + " после 5 циклов сна по 90 минут ложитесь спать в " + r.bed[5] + " . При 6 циклах ложитесь спать в " + r.bed[6] + " , а при 4 циклах в " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Лучшее время сна (5 циклов, 7.5 часов): " + r.bed[5];
ctx.legendB.textContent = "6 циклов (9 часов): " + r.bed[6] + " | 4 цикла (6 часов): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Полоса показывает 7.5 часов сна из 9 часов");
renderTable(ctx.breakBody, [
["Время пробуждения", r.wake],
["Минут на засыпание", "" + Math.round(r.fall)],
["Время сна для 6 циклов (9 часов)", r.bed[6]],
["Время сна для 5 циклов (7.5 часов, ваш результат)", r.bed[5]],
["Время сна для 4 циклов (6 часов)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Шагов должно быть от 0 до 100,000 в день." }],
["weight", { min: 20, max: 300, rangeMsg: "Вес должен быть от 20 до 300 кг." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " калорий"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " шагов при " + fmtNum(r.weight, 2) + " кг сжигают около " + r.kcal + " калорий. Это только общее руководство, а не медицинский совет."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Сожжённые калории: " + r.kcal;
ctx.legendB.textContent = "Шаги: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Полоса показывает шаги из 10,000 шагов");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Вес тела", fmtNum(r.weight, 2) + " кг"],
["Калории за 5,000 шагов", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Калории за 10,000 шагов", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Калории за 15,000 шагов", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Сожжённые калории (ваш результат)", r.kcal + " калорий"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Это не верный IPv4-адрес. Используйте четыре числа от 0 до 255, разделённые точками." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Это не верный IPv4-адрес. Используйте четыре числа от 0 до 255, разделённые точками." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Это не верный IPv4-адрес. Используйте четыре числа от 0 до 255, разделённые точками." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Длина префикса должна быть от 0 до 32." }]]);
if (!n.ok) return n;
var prefix = Math.floor(n.values.prefix);
var addr = ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
var network = (addr & mask) >>> 0;
var broadcast = (network | (~mask >>> 0)) >>> 0;
var hosts;
if (prefix === 32) hosts = 1;
else if (prefix === 31) hosts = 0;
else hosts = Math.pow(2, 32 - prefix) - 2;
return { state: "ok", ip: raw, prefix: prefix, addr: addr,
network: network, broadcast: broadcast, mask: mask, hosts: hosts,
first: hosts > 0 ? (network + 1) >>> 0 : network,
last: hosts > 0 ? (broadcast - 1) >>> 0 : broadcast };
},
format: function (r) { return ipText(r.network) + "/" + r.prefix; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Сеть " + ipText(r.network) + " , трансляция " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " пригодных хозяев."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Сеть: " + ipText(r.network);
ctx.legendB.textContent = "Широковещательный адрес: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Полоса показывает длину префикса из 32 бит");
renderTable(ctx.breakBody, [
["Адрес дан", r.ip],
["Маска подсети", ipText(r.mask)],
["Адрес сети (ваш результат)", ipText(r.network) + "/" + r.prefix],
["Широковещательный адрес", ipText(r.broadcast)],
["Первый пригодный хост", ipText(r.first)],
["Последний пригодный хост", ipText(r.last)],
["Пригодные хосты", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Суммы не могут быть отрицательными." }],
["tile_length", { min: 0, rangeMsg: "Длины должны быть больше нуля." }],
["tile_width", { min: 0, rangeMsg: "Длины должны быть больше нуля." }],
["waste", { min: 0, max: 100, rangeMsg: "Отходы должны быть от 0% до 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " плиток"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "За " + fmtNum(r.area, 2) + " м² вам нужно " + r.tiles + " плиток, что составляет " + r.boxes + " коробок по 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Нужно плиток: " + r.tiles;
ctx.legendB.textContent = "Коробок по 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Полоса показывает нужные плитки из 500 плиток");
renderTable(ctx.breakBody, [
["Площадь пола", fmtNum(r.area, 2) + " м²"],
["Площадь одной плитки", fmtNum(r.tileArea, 4) + " м²"],
["Плиток без отходов", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Нужно плиток (ваш результат)", "" + r.tiles],
["Коробок по 10 нужно", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Вес должен быть от 20 до 300 кг." }],
["activity", { min: 0, max: 5, rangeMsg: "Активность должна быть от 0 до 5 часов в день." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " " + ruPlural(r.litres, "литр", "литра", "литров"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "В " + fmtNum(r.weight, 2) + " кг при " + fmtNum(r.activity, 2) + " активных часов, стремитесь к " + fmtNum(r.litres, 1) + " литров воды в день. Это только общее руководство, а не медицинский совет."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Дневное потребление: " + fmtNum(r.litres, 1) + " литров";
ctx.legendB.textContent = "Ориентир: не более примерно 4 литров в день";
ctx.bar.setAttribute("aria-label", "Полоса показывает дневное потребление из 4 литров");
renderTable(ctx.breakBody, [
["Базовое количество (35 мл на кг)", fmtNum(r.base, 2) + " литров"],
["Дополнительно за активность (400 мл в час)", fmtNum(r.extra, 2) + " литров"],
["Дневное потребление воды (ваш результат)", fmtNum(r.litres, 1) + " литров"],
["В миллилитрах", fmtNum(r.litres * 1000, 0) + " мл"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Праздники не могут быть отрицательными." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Дата начала позже даты окончания." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Праздники не могут быть больше рабочих дней в диапазоне." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + " " + ruPlural(r.working, "рабочий день", "рабочих дня", "рабочих дней"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "От " + fmtDate(r.start) + " до " + fmtDate(r.end) + " есть " + r.business + " " + pluralWord(r.business, "рабочий день", "рабочих дней") + " , и при " + r.holidays + " " + pluralWord(r.holidays, "государственный праздник", "государственные праздники") + " снято, остаётся " + r.working + " " + pluralWord(r.working, "рабочий день", "рабочих дней") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Рабочие дни: " + r.working;
ctx.legendB.textContent = "Рабочие дни до праздников: " + r.business;
ctx.bar.setAttribute("aria-label", "Полоса показывает рабочие дни из деловых дней");
renderTable(ctx.breakBody, [
["Дата начала", fmtDate(r.start)],
["Дата окончания", fmtDate(r.end)],
["Всего дней (оба конца посчитаны)", "" + r.total],
["Выходные дни", "" + r.weekend],
["Рабочие дни", "" + r.business],
["Государственные праздники", "" + r.holidays],
["Рабочие дни (ваш результат)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Возраст собаки (лет)", min: 0, allowZero: false, max: 30 }
        ], "Введите возраст вашей собаки в годах — и эквивалент в человеческих годах появится здесь, без нажатия кнопки.");
        if (!g.ok) return g;
        var age = g.values.age;
        function tableFor(sz) {
          if (age <= 1) return 15 * age;
          if (age <= 2) return 15 + 9 * (age - 1);
          var rate = sz === "small" ? 4 : sz === "large" ? 6 : 5;
          return 24 + rate * (age - 2);
        }
        var log = age >= 1 ? 16 * Math.log(age) + 31 : null;
        var table = tableFor(size);
        return { state: "ok", value: age >= 1 ? log : table, age: age, size: size, log: log, table: table,
                 small: tableFor("small"), medium: tableFor("medium"), large: tableFor("large"), myth: age * 7 };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var sentence = r.log !== null
          ? "По логарифмической формуле " + fmtSci(r.age) + "-летней собаке примерно " + fmtNum(r.log, 0) + " человеческих лет. Размерная таблица даёт " + fmtNum(r.table, 0) + " для " + r.size + " собаки. Старое правило «умножить на 7» дало бы " + fmtNum(r.myth, 0) + " — это миф, потому что собаки стремительно проходят свои первые два года, а затем стареют гораздо медленнее."
          : "Щенку возрастом " + fmtSci(r.age) + " лет — это примерно " + fmtNum(r.table, 0) + " человеческих лет по размерной таблице (первый год жизни собаки — это примерно 15 человеческих лет). Логарифмическая формула применяется только с возраста 1 года. Старое правило «умножить на 7» дало бы " + fmtNum(r.myth, 0) + " — это миф, потому что собаки в начале взрослеют гораздо быстрее.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " человеческих лет",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Человеческие годы: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Собачьи годы: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Полоса, показывающая " + fmtNum(r.value, 0) + " человеческих лет по шкале до 100");
        var rows = [
          ["Возраст собаки", fmtSci(r.age) + pluralWord(r.age, " год", " years")],
          ["Человеческие годы, логарифмическая формула (ваш результат)", r.log !== null ? fmtNum(r.log, 0) : "Применяется с возраста 1 год"],
          ["Человеческие годы, размерная таблица — мелкая собака", fmtNum(r.small, 0)],
          ["Человеческие годы, размерная таблица — средняя собака", fmtNum(r.medium, 0)],
          ["Человеческие годы, размерная таблица — крупная собака", fmtNum(r.large, 0)],
          ["Старое правило 7 лет (миф)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Выберите дату выше — и фаза луны на эту ночь появится здесь, без нажатия кнопки." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Эту дату не удалось прочитать. Выберите дату заново." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Новолуние", "Растущий серп", "Первая четверть", "Растущая выпуклая луна", "Полнолуние", "Убывающая выпуклая луна", "Последняя четверть", "Убывающий серп"];
        var idx = Math.floor(((age + SYN / 16) % SYN) / (SYN / 8));
        var toNew = SYN - age;
        var toFull = ((SYN / 2 - age) % SYN + SYN) % SYN;
        return { state: "ok", value: names[idx], name: names[idx], age: age, illum: illum, date: date,
                 nextNew: addDays(date, Math.round(toNew)), nextFull: addDays(date, Math.round(toFull)),
                 toNew: toNew, toFull: toFull };
      },
      format: function (r) { return r.name; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.name,
          sentenceText: "На дату " + fmtDateLong(r.date) + " луна находится в фазе " + r.name + ", " + fmtNum(r.age, 1) + " дней в её 29.53-дневном цикле и " + fmtNum(r.illum, 0) + "% освещено. Следующее новолуние — " + fmtDateLong(r.nextNew) + " а следующее полнолуние — " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Освещено солнцем: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Возраст луны: " + fmtNum(r.age, 1) + " дней";
        ctx.bar.setAttribute("aria-label", "Полоса, показывающая " + fmtNum(r.illum, 0) + " процентов освещённой луны");
        renderTable(ctx.breakBody, [
          ["Фаза луны (ваш результат)", r.name],
          ["Освещённость", fmtNum(r.illum, 1) + "%"],
          ["Возраст луны", fmtNum(r.age, 1) + " дней"],
          ["Следующее новолуние", fmtDateLong(r.nextNew)],
          ["Следующее полнолуние", fmtDateLong(r.nextFull)],
          ["Проверенная дата", fmtDateLong(r.date)]
        ]);
      }
    };


