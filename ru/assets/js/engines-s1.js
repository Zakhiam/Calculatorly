ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Одна из дат — не настоящая календарная дата. Выберите обе даты в полях календаря." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Дата рождения должна быть в 1900 году или позже. Выберите более позднюю дату." };
if (asof < dob) return { state: "invalid", message: "Дата рождения позже даты, до которой вы измеряете. Выберите дату рождения на эту дату или раньше неё." };
var y = asof.getUTCFullYear() - dob.getUTCFullYear();
var m = asof.getUTCMonth() - dob.getUTCMonth();
var d = asof.getUTCDate() - dob.getUTCDate();
if (d < 0) {
m--;
var prev = new Date(Date.UTC(asof.getUTCFullYear(), asof.getUTCMonth(), 0));
d += prev.getUTCDate();
}
if (m < 0) { y--; m += 12; }
var totalDays = Math.round((asof - dob) / 86400000);
return { state: "ok", value: y, years: y, months: m, days: d, totalDays: totalDays, totalMonths: y * 12 + m, totalWeeks: Math.floor(totalDays / 7) };
},
format: function (r) {
return r.years + " " + ruPlural(r.years, "год", "года", "лет") + ", " + r.months + " " + ruPlural(r.months, "месяц", "месяца", "месяцев") + ", " + r.days + " " + ruPlural(r.days, "день", "дня", "дней");
},
render: function (ctx, r) {
var text = r.years + " " + ruPlural(r.years, "год", "года", "лет") + ", " + r.months + " " + ruPlural(r.months, "месяц", "месяца", "месяцев") + ", " + r.days + " " + ruPlural(r.days, "день", "дня", "дней");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Ваш возраст — " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " дней в итоге."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Возраст: " + text;
ctx.legendB.textContent = "Всего прожитых дней: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Полоса показывает возраст в годах " + r.years + " по шкале до 100");
renderTable(ctx.breakBody, [
["Возраст (ваш результат)", text],
["Всего месяцев", fmtNum(r.totalMonths, 0)],
["Всего недель", fmtNum(r.totalWeeks, 0)],
["Всего дней", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Цена машины", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Процентная ставка", min: 0, max: 100 }, { id: "years", label: "Срок в годах", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Депозит не может быть больше цены машины. Уменьшите депозит или повысьте цену." };
}
var borrowed = price - deposit;
var pay = monthlyPayment(borrowed, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, price: price, deposit: deposit, borrowed: borrowed, rate: rate, years: years, total: total, interest: total - borrowed };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Ваш ежемесячный платёж — " + fmtNum(r.value, 2) + " за заём " + fmtNum(r.borrowed, 2) +
" (машина ценой " + fmtNum(r.price, 2) + " минус депозит в размере " + fmtNum(r.deposit, 2) + " ) за " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " по " + fmtNum(r.rate, 2) + " % в год, в вашей собственной валюте."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Все проценты: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Сумма займа: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает все проценты " + fmtNum(r.interest, 2) + " из всего уплаченного " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Цена машины", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Сумма займа", fmtNum(r.borrowed, 2)],
["Ежемесячный платёж (ваш результат)", fmtNum(r.value, 2)],
["Все проценты", fmtNum(r.interest, 2)],
["Всего уплачено за " + fmtNum(r.years, 0) + " лет", fmtNum(r.total, 2)]
]);
}
};
ENGINES["bmi"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Weight", min: 0 }, { id: "height", label: "Height", min: 0 }],
"Type your weight and height and your BMI appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height;
var units = v.units || "metric";
if (units === "metric") {
if (h < 50 || h > 250) return { state: "invalid", message: "Рост в сантиметрах должен быть от 50 до 250. Введите рост в этом диапазоне." };
if (w < 10 || w > 400) return { state: "invalid", message: "Вес в килограммах должен быть от 10 до 400. Введите вес в этом диапазоне." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Рост в дюймах должен быть от 20 до 100. Введите рост в этом диапазоне." };
if (w < 22 || w > 880) return { state: "invalid", message: "Вес в фунтах должен быть от 22 до 880. Введите вес в этом диапазоне." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "здоровый вес" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " кг" : " фунтов";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "Ваш ИМТ — " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Ваш ИМТ: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Здоровый вес для вашего роста: " + fmtNum(r.low, 1) + " до " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Полоса показывает ваш ИМТ " + fmtNum(r.value, 1) + " по шкале до 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " см" : " в")],
["ИМТ (ваш результат)", fmtNum(r.value, 1)],
["Category", r.cat],
["Диапазон здорового веса для вашего роста", fmtNum(r.low, 1) + " до " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Вес в килограммах", min: 30, max: 300 }, { id: "height", label: "Рост в сантиметрах", min: 100, max: 250 }, { id: "age", label: "Возраст в годах", min: 10, max: 100 }],
"Type your weight, height, age and sex and your resting burn appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
return { state: "ok", value: Math.round(bmr), weight: w, height: h, age: age, sex: sex, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "Ваш основной обмен (BMR) — около " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "Основной обмен: " + fmtNum(r.value, 0) + " калорий в день";
ctx.legendB.textContent = "Дневная потребность при лёгкой активности: " + fmtNum(Math.round(r.value * 1.375), 0) + " калорий";
ctx.bar.setAttribute("aria-label", "Полоса показывает основной обмен " + fmtNum(r.value, 0) + " по шкале до 3,000");
renderTable(ctx.breakBody, [
["Основной обмен в покое (ваш результат)", fmtNum(r.value, 0) + " калорий в день"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " калорий в день"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " калорий в день"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " калорий в день"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Вес в килограммах", min: 30, max: 300 }, { id: "height", label: "Рост в сантиметрах", min: 100, max: 250 }, { id: "age", label: "Возраст в годах", min: 10, max: 100 }],
"Type your weight, height, age and activity level and your daily calories appear here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var act = Number(v.activity) || 1.55;
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
var tdee = Math.round(bmr * act);
return { state: "ok", value: tdee, weight: w, height: h, age: age, sex: sex, act: act, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "Ваша дневная потребность в калориях (TDEE) — около " + fmtNum(r.value, 0) + " калорий в день. Это ваш расход в покое — " +
fmtNum(r.bmr, 0) + " калорий, умноженных на коэффициент активности " + r.act + " . Это только ориентир, а не план диеты."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Дневные калории (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Расход в покое (основной обмен): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Полоса показывает дневные калории " + fmtNum(r.value, 0) + " по шкале до 4,000");
renderTable(ctx.breakBody, [
["Расход в покое (основной обмен)", fmtNum(r.bmr, 0) + " калорий в день"],
["Коэффициент активности", String(r.act)],
["Дневные калории, TDEE (ваш результат)", fmtNum(r.value, 0) + " калорий в день"],
["Чтобы терять около половины килограмма в неделю", fmtNum(r.value - 500, 0) + " калорий в день"],
["Чтобы медленно набрать вес", fmtNum(r.value + 500, 0) + " калорий в день"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0 }, { id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the future value appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var n = Number(v.times) || 12;
var fv = p * Math.pow(1 + rate / 100 / n, n * years);
var eff = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: fv, principal: p, rate: rate, years: years, n: n, interest: fv - p, eff: eff };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: fmtNum(r.principal, 2) + " вырастает до " + fmtNum(r.value, 2) + " в " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" по " + fmtNum(r.rate, 2) + " % в год, с начислением сложных процентов " + (r.n === 1 ? "раз в год" : r.n + " раз в год") + " , в вашей собственной валюте."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Заработанные проценты: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Начальная сумма: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает заработанные проценты " + fmtNum(r.interest, 2) + " из будущей стоимости " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Начальная сумма", fmtNum(r.principal, 2)],
["Заработанные проценты", fmtNum(r.interest, 2)],
["Будущая стоимость (ваш результат)", fmtNum(r.value, 2)],
["Эффективная годовая ставка", fmtPct(r.eff)]
]);
}
};
ENGINES["date"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), secondRaw = (v.second || "").trim();
if (startRaw === "" || secondRaw === "") {
return { state: "empty", message: "Pick the two dates and type the number of days, and the answer appears here \u2014 no button to press." };
}
var start = parseDate(startRaw), second = parseDate(secondRaw);
if (!start || !second) return { state: "invalid", message: "Одна из дат — не настоящая календарная дата. Выберите обе даты в полях календаря." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Обе даты должны быть между 1900 и 2100 годами. Выберите даты внутри этого диапазона." };
}
var g = readNums(v, [{ id: "days", label: "Число дней", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + " " + ruPlural(r.value, "день", "дня", "дней"); },
render: function (ctx, r) {
var betweenText = r.value + " " + ruPlural(r.value, "день", "дня", "дней");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " дней до " : fmtNum(r.days, 0) + " дней после ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Есть " + betweenText + " между " + fmtDateLong(r.start) + " и " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " — " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Дней между датами: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Полоса показывает " + betweenText + " по шкале до одного года");
renderTable(ctx.breakBody, [
["Дней между двумя датами (ваш результат)", betweenText],
[fmtNum(r.days, 0) + " дней после " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " дней до " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
]);
}
};
ENGINES["discount"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "pct", label: "Discount", min: 0, max: 100 }],
"Type the price and the discount percent and the sale price appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, pct = g.values.pct;
var saved = price * pct / 100;
return { state: "ok", value: price - saved, price: price, pct: pct, saved: saved };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Цена продажи — " + fmtNum(r.value, 2) + " после сбережения " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + " % скидки от цены " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Цена продажи: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Вы экономите: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает цену продажи " + fmtNum(r.value, 2) + " из полной цены " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Полная цена", fmtNum(r.price, 2)],
["Скидка (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Вы экономите", fmtNum(r.saved, 2)],
["Цена продажи (ваш результат)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Первое верхнее число", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Первое нижнее число", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Второе верхнее число", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Второе нижнее число", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "У дроби не может быть ноль внизу. Замените любое нижнее число, равное нулю, на другое число." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Дробям нужны целые числа сверху и снизу. Вводите целые числа, например 1 на 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Нельзя делить на дробь, равную нулю. Замените вторую дробь на дробь, не равную нулю." };
num = n1 * d2; den = d1 * n2;
}
if (den < 0) { num = -num; den = -den; }
var a = Math.abs(num), b = Math.abs(den);
while (b !== 0) { var t = a % b; a = b; b = t; }
var gcd = a || 1;
num = num / gcd; den = den / gcd;
var dec = num / den;
return { state: "ok", value: dec, num: num, den: den, n1: n1, d1: d1, n2: n2, d2: d2, op: op };
},
format: function (r) { return (r.den === 1) ? String(r.num) : r.num + "/" + r.den; },
render: function (ctx, r) {
var opSym = { add: "+", subtract: "\u2212", multiply: "\u00d7", divide: "\u00f7" }[r.op] || "+";
var frac = (r.den === 1) ? String(r.num) : r.num + "/" + r.den;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: frac,
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (около " + fmtNum(r.value, 2) + " в виде десятичной дроби)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Ответ: " + frac;
ctx.legendB.textContent = "В виде десятичной дроби: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает ответ " + frac + " как доля от 1");
renderTable(ctx.breakBody, [
["Первая дробь", r.n1 + "/" + r.d1],
["Вторая дробь", r.n2 + "/" + r.d2],
["Ответ в виде дроби (ваш результат)", frac],
["Ответ в виде десятичной дроби", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
return { state: "ok", value: tax, salary: salary, taxable: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "Ваш подоходный налог — " + fmtMoney("AUD", r.value) + " в год при зарплате " + fmtMoney("AUD", r.salary) +
" , посчитанный без заявленных вычетов или зачётов. Сбор Medicare не включён."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Необлагаемый порог: A$18,200";
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("AUD", r.value) + " из зарплаты " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("AUD", r.salary)],
["Необлагаемый порог", "A$18,200"],
["Подоходный налог (ваш результат)", fmtMoney("AUD", r.value)],
["Подоходный налог в месяц", fmtMoney("AUD", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var gross = cents(marginalTax(salary, CA_BRACKETS));
var bpa = cents(caBpa(salary));
var credit = cents(bpa * 0.14);
var tax = caFederalTax(salary);
return { state: "ok", value: tax, salary: salary, gross: gross, bpa: bpa, credit: credit, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "Ваш федеральный подоходный налог — " + fmtMoney("CAD", r.value) + " в год при зарплате " + fmtMoney("CAD", r.salary) +
" , после кредита базовой личной суммы " + fmtMoney("CAD", r.credit) + " . Налог провинции не включён."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Федеральный подоходный налог: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Базовая личная сумма: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Полоса показывает федеральный подоходный налог " + fmtMoney("CAD", r.value) + " из зарплаты " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("CAD", r.salary)],
["Налог по ступеням, до кредитов", fmtMoney("CAD", r.gross)],
["Базовая личная сумма", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Федеральный подоходный налог (ваш результат)", fmtMoney("CAD", r.value)],
["Федеральный налог в месяц", fmtMoney("CAD", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }, { id: "code", label: "Номер налогового кода", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var pa = code * 10;
if (salary > 100000) pa = Math.max(0, pa - (salary - 100000) / 2);
var taxable = Math.max(0, salary - pa);
var tax = ukTax(salary, code);
return { state: "ok", value: tax, salary: salary, code: code, pa: cents(pa), taxable: cents(taxable), monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "Ваш подоходный налог — " + fmtMoney("GBP", r.value) + " в год при зарплате " + fmtMoney("GBP", r.salary) +
" , после личного необлагаемого минимума " + fmtMoney("GBP", r.pa) + " по налоговому коду " + fmtNum(r.code, 0) + "Л. Национальное страхование не включено."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Подоходный налог: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Налогооблагаемый доход: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Полоса показывает подоходный налог " + fmtMoney("GBP", r.value) + " из зарплаты " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("GBP", r.salary)],
["Личный необлагаемый минимум", "\u2212" + fmtMoney("GBP", r.pa)],
["Налогооблагаемый доход", fmtMoney("GBP", r.taxable)],
["Подоходный налог (ваш результат)", fmtMoney("GBP", r.value)],
["Подоходный налог в месяц", fmtMoney("GBP", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and pick a filing status and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var ded = US_STD_DED[status] || US_STD_DED.single;
var taxable = Math.max(0, salary - ded);
var tax = usFederalTax(salary, status);
return { state: "ok", value: tax, salary: salary, status: status, ded: ded, taxable: taxable, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Ваш федеральный подоходный налог — " + fmtMoney("USD", r.value) + " в год при зарплате " + fmtMoney("USD", r.salary) +
" , после " + fmtMoney("USD", r.ded) + " стандартный вычет. Налог штата и FICA не включены."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Федеральный подоходный налог: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Налогооблагаемый доход: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Полоса показывает федеральный подоходный налог " + fmtMoney("USD", r.value) + " из зарплаты " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("USD", r.salary)],
["Стандартный вычет", "\u2212" + fmtMoney("USD", r.ded)],
["Налогооблагаемый доход", fmtMoney("USD", r.taxable)],
["Федеральный подоходный налог (ваш результат)", fmtMoney("USD", r.value)],
["Федеральный налог в месяц", fmtMoney("USD", r.monthly)],
["Эффективная ставка налога", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Номинальная годовая ставка", min: 0, max: 100 }],
"Type the nominal yearly rate and the yearly yield appears here \u2014 no button to press.");
if (!g.ok) return g;
var rate = g.values.rate;
var n = Number(v.times) || 12;
var apy = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: apy, rate: rate, n: n, grown: 100 * (1 + apy / 100) };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: "Годовая доходность (APY) — " + fmtPct(r.value) + " при номинальной ставке " + fmtNum(r.rate, 2) +
" % в год с начислением сложных процентов " + (r.n === 1 ? "раз в год" : r.n + " раз в год") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Номинальная ставка: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Полоса показывает годовую доходность " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Номинальная годовая ставка", fmtPct(r.rate)],
["Раз начисляется в год", String(r.n)],
["Годовая доходность, APY (ваш результат)", fmtPct(r.value)],
["Во что 100 вырастут за один год", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Сумма кредита", min: 0 }, { id: "rate", label: "Процентная ставка", min: 0, max: 100 }, { id: "years", label: "Срок в годах", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Ваш ежемесячный платёж — " + fmtNum(r.value, 2) + " для кредита в размере " + fmtNum(r.loan, 2) +
" за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " по " + fmtNum(r.rate, 2) + " % в год, в вашей собственной валюте."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Все проценты: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Сумма займа: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает все проценты " + fmtNum(r.interest, 2) + " из всего уплаченного " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Сумма займа", fmtNum(r.loan, 2)],
["Ежемесячный платёж (ваш результат)", fmtNum(r.value, 2)],
["Все проценты", fmtNum(r.interest, 2)],
["Всего уплачено за " + fmtNum(r.years, 0) + " лет", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Сумма кредита", min: 0 }, { id: "rate", label: "Процентная ставка", min: 0, max: 100 }, { id: "years", label: "Срок в годах", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var n = years * 12;
var total = pay * n;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan, country: v.country || "uk" };
},
format: function (r) {
var sym = { uk: "\u00A3", us: "$", au: "A$", ca: "C$" }[r.country] || "\u00A3";
return sym + fmtNum(r.value, 2);
},
render: function (ctx, r) {
var cur = { uk: "GBP", us: "USD", au: "AUD", ca: "CAD" }[r.country] || "GBP";
var note = {
uk: "United Kingdom \u2014 payment in pounds (\u00A3). Lender fees and insurance are not included.",
us: "USA \u2014 payment in dollars ($). Taxes, insurance and lender fees are not included.",
au: "Australia \u2014 payment in Australian dollars (A$). Lender fees and insurance are not included.",
ca: "Canada \u2014 payment in Canadian dollars (C$). Taxes, insurance and lender fees are not included."
}[r.country] || "";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(cur, r.value),
sentenceText: "Ваш ежемесячный платёж — " + fmtMoney(cur, r.value) + " для кредита в размере " + fmtMoney(cur, r.loan) +
" за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " по " + fmtNum(r.rate, 2) + " % в год."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Все проценты: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Полоса показывает все проценты " + fmtMoney(cur, r.interest) + " из всего уплаченного " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Сумма кредита", fmtMoney(cur, r.loan)],
["Ежемесячный платёж (ваш результат)", fmtMoney(cur, r.value)],
["Все проценты", fmtMoney(cur, r.interest)],
["Всего уплачено за " + fmtNum(r.years, 0) + " лет", fmtMoney(cur, r.total)]
]);
}
};
ENGINES["percentage-increase-decrease"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.a === 0) return { state: "zero" };
return { state: "ok", value: ((s.b - s.a) / s.a) * 100, a: s.a, b: s.b };
},
format: function (r) {
var w = r.value > 0 ? " рост" : (r.value < 0 ? " снижение" : " без изменений");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "увеличение" : (r.value < 0 ? "уменьшение" : "без изменений");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "От " + fmtNum(r.a, 2) + " до " + fmtNum(r.b, 2) + " — " + word + " из " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Новое значение: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Измерено против большего из двух значений";
ctx.bar.setAttribute("aria-label", "Полоса показывает новое значение " + fmtNum(r.b, 2) + " против старого значения " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Старое значение", fmtNum(r.a, 2)],
["Новое значение", fmtNum(r.b, 2)],
["Разница (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Сдача (ваш результат)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
]);
}
};
ENGINES["percentage-of-a-number"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
return { state: "ok", value: (s.a / 100) * s.b, a: s.a, b: s.b };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var part = r.value, rest = r.b - part;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(part, 2),
sentenceText: fmtNum(r.a, 2) + " % от " + fmtNum(r.b, 2) + " — " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Ваш результат: " + fmtNum(part, 2);
ctx.legendB.textContent = "Остаток: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает " + fmtNum(part, 2) + " из " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% от " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% от " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + " % от " + fmtNum(r.b, 2) + " (ваш результат)", fmtNum(part, 2)],
["Что осталось (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Целое число", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Текущие сбережения", min: 0 }, { id: "monthly", label: "Ежемесячное сбережение", min: 0 }, { id: "rate", label: "Годовая ставка роста, которую вы ожидаете", min: 0, max: 100 }, { id: "years", label: "Лет до выхода на пенсию", min: 0, allowZero: false, max: 80 }],
"Type your current savings, monthly saving, expected yearly growth and years, and the projection appears here \u2014 no button to press.");
if (!g.ok) return g;
var cur = g.values.current, mon = g.values.monthly, rate = g.values.rate, years = g.values.years;
var r = rate / 100 / 12, n = years * 12;
var growth = Math.pow(1 + r, n);
var fv = (r === 0) ? cur + mon * n : cur * growth + mon * (growth - 1) / r;
var paid = cur + mon * n;
return { state: "ok", value: fv, current: cur, monthly: mon, rate: rate, years: years, paid: paid, growth: fv - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Ваши сбережения могут стоить " + fmtNum(r.value, 2) + " в " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" если они растут на " + fmtNum(r.rate, 2) + " % в год, и вы экономите " + fmtNum(r.monthly, 2) +
" в месяц, в вашей собственной валюте. Ставка роста — это ваше собственное предположение, а не обещание."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Рост: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Сколько вы платите: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает рост " + fmtNum(r.growth, 2) + " из прогнозируемой суммы " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Текущие сбережения", fmtNum(r.current, 2)],
["Ежемесячное сбережение", fmtNum(r.monthly, 2)],
["Всего, что вы вносите", fmtNum(r.paid, 2)],
["Рост на " + fmtNum(r.rate, 2) + " % в год", fmtNum(r.growth, 2)],
["Прогнозируемая сумма (ваш результат)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }, { id: "hours", label: "Часов в неделю", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Недель отработано в году", min: 0, allowZero: false, max: 52 }],
"Type the yearly salary, hours per week and weeks a year and the hourly rate appears here \u2014 no button to press.");
if (!g.ok) return g;
var s = g.values.salary, h = g.values.hours, w = g.values.weeks;
var hoursYear = h * w;
return { state: "ok", value: s / hoursYear, salary: s, hours: h, weeks: w, hoursYear: hoursYear };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Ваша почасовая ставка — " + fmtNum(r.value, 2) + " при годовой зарплате " + fmtNum(r.salary, 2) +
" по " + fmtNum(r.hours, 0) + " часов в неделю за " + fmtNum(r.weeks, 0) + " недель в году, в вашей собственной валюте."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Почасовая ставка: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Часов в год: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Полоса показывает почасовую ставку " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Годовая зарплата", fmtNum(r.salary, 2)],
["Часов в неделю", fmtNum(r.hours, 0)],
["Недель в году", fmtNum(r.weeks, 0)],
["Часов в год", fmtNum(r.hoursYear, 0)],
["Почасовая ставка (ваш результат)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Цена до налога", min: 0 }, { id: "rate", label: "Ставка налога с продаж", min: 0, max: 100 }],
"Type the price and the sales tax rate and the total to pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var tax = price * rate / 100;
return { state: "ok", value: price + tax, price: price, rate: rate, tax: tax };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Итог к оплате — " + fmtNum(r.value, 2) + ": цена " + fmtNum(r.price, 2) + " плюс налог с продаж " +
fmtNum(r.tax, 2) + " по " + fmtNum(r.rate, 2) + " %, в вашей собственной валюте."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Налог с продаж: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Цена до налога: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает налог с продаж " + fmtNum(r.tax, 2) + " из итога " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Цена до налога", fmtNum(r.price, 2)],
["Ставка налога с продаж", fmtNum(r.rate, 2) + "%"],
["Налог с продаж", fmtNum(r.tax, 2)],
["Итог к оплате (ваш результат)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Целевая сумма", min: 0, allowZero: false }, { id: "years", label: "Лет копить", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }],
"Type the target, the years and the yearly rate and the monthly amount appears here \u2014 no button to press.");
if (!g.ok) return g;
var target = g.values.target, years = g.values.years, rate = g.values.rate;
var r = rate / 100 / 12, n = years * 12;
var pmt = (r === 0) ? target / n : target * r / (Math.pow(1 + r, n) - 1);
var paid = pmt * n;
return { state: "ok", value: pmt, target: target, years: years, rate: rate, months: n, paid: paid, interest: target - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Сэкономить " + fmtNum(r.value, 2) + " в месяц за " + fmtNum(r.months, 0) + " месяцев, чтобы достичь " +
fmtNum(r.target, 2) + " в " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " по " + fmtNum(r.rate, 2) + " % в год, в вашей собственной валюте."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Вы платите: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Проценты добавляют: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает, сколько вы платите " + fmtNum(r.paid, 2) + " из цели " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Целевая сумма", fmtNum(r.target, 2)],
["Ежемесячное сбережение (ваш результат)", fmtNum(r.value, 2)],
["Месяцев сбережения", fmtNum(r.months, 0)],
["Всего, что вы вносите", fmtNum(r.paid, 2)],
["Проценты, заработанные по пути", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Эта сумма слишком длинна. Держите её короче 200 символов." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Эту сумму нельзя посчитать: " + (e && e.message ? e.message : "проверьте скобки и символы.") + " Углы указаны в градусах, а % означает процент (50% — это 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Эта сумма слишком велика, чтобы показать её числом. Попробуйте меньшие числа." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + " . Углы указаны в градусах, а ответ округляется по правилу «половина вверх» до 10 знаков после запятой."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Ответ: " + fmtSci(r.value);
ctx.legendB.textContent = "Сумма: " + r.expr;
ctx.bar.setAttribute("aria-label", "Полоса показывает ответ " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Ответ (ваш результат)", fmtSci(r.value)],
["Ответ с точностью до 2 знаков после запятой", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0 }, { id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the total appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var interest = p * rate / 100 * years;
return { state: "ok", value: p + interest, principal: p, rate: rate, years: years, interest: interest };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Итог — " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " плюс " + fmtNum(r.interest, 2) +
" простых процентов по ставке " + fmtNum(r.rate, 2) + " % в год за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " , в вашей собственной валюте."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Заработанные проценты: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Начальная сумма: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает проценты " + fmtNum(r.interest, 2) + " из итога " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Начальная сумма", fmtNum(r.principal, 2)],
["Простые проценты", fmtNum(r.interest, 2)],
["Итоговая сумма (ваш результат)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["standard-deviation"] = {
compute: function (v) {
var raw = (v.list || "").trim();
if (raw === "") {
return { state: "empty", message: "Type at least two numbers, separated by commas, and the standard deviation appears here \u2014 no button to press." };
}
var parts = raw.split(/[\s,;]+/).filter(function (s) { return s !== ""; });
if (parts.length < 2) return { state: "invalid", message: "Стандартному отклонению нужно как минимум два числа. Введите два или более числа, разделённых запятыми." };
var nums = [];
for (var i = 0; i < parts.length; i++) {
var x = Number(parts[i]);
if (!isFinite(x)) return { state: "invalid", message: "\u201C" + parts[i] + "\u201D is not a number. Type numbers only, separated by commas." };
if (Math.abs(x) > LIMIT) return { state: "limit" };
nums.push(x);
}
var sum = 0, j;
for (j = 0; j < nums.length; j++) sum += nums[j];
var mean = sum / nums.length;
var sq = 0;
for (j = 0; j < nums.length; j++) sq += Math.pow(nums[j] - mean, 2);
var variance = sq / nums.length;
var sd = Math.sqrt(variance);
return { state: "ok", value: sd, nums: nums, mean: mean, variance: variance };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Стандартное отклонение вашего " + r.nums.length + " чисел равно " + fmtNum(r.value, 4) +
" (стандартное отклонение генеральной совокупности, посчитанное по среднему из " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Стандартное отклонение: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Среднее: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Полоса показывает стандартное отклонение " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Сколько чисел", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Стандартное отклонение (ваш результат)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
var levy = auLevy(salary);
var sup = cents(0.12 * salary);
var take = cents(salary - tax - levy);
return { state: "ok", value: take, salary: salary, tax: tax, levy: levy, sup: sup, monthly: take / 12 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "Ваша зарплата на руки — " + fmtMoney("AUD", r.value) + " в год (" + fmtMoney("AUD", r.monthly) +
" в месяц) при зарплате " + fmtMoney("AUD", r.salary) + " после подоходного налога и сбора Medicare. Ваш работодатель также платит " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Налог и сбор сняты: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("AUD", r.value) + " из зарплаты " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("AUD", r.salary)],
["Подоходный налог", "\u2212" + fmtMoney("AUD", r.tax)],
["Сбор Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Зарплата на руки в год (ваш результат)", fmtMoney("AUD", r.value)],
["Зарплата на руки в месяц", fmtMoney("AUD", r.monthly)],
["Суперфонд, уплаченный вашим работодателем (12%, поверх)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var fed = caFederalTax(salary);
var cpp = caCpp(salary);
var ei = caEi(salary);
var take = cents(salary - fed - cpp.total - ei);
return { state: "ok", value: take, salary: salary, fed: fed, cpp: cpp, ei: ei, monthly: take / 12 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "Ваша зарплата на руки — " + fmtMoney("CAD", r.value) + " в год (" + fmtMoney("CAD", r.monthly) +
" в месяц) при зарплате " + fmtMoney("CAD", r.salary) + " после федерального подоходного налога, CPP и EI. Налог провинции не включён, а Квебек не охвачен."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Федеральный налог, CPP и EI сняты: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("CAD", r.value) + " из зарплаты " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("CAD", r.salary)],
["Федеральный подоходный налог", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (второй дополнительный взнос)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Страхование занятости (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Зарплата на руки в год (ваш результат)", fmtMoney("CAD", r.value)],
["Зарплата на руки в месяц", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }, { id: "code", label: "Номер налогового кода", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var tax = ukTax(salary, code);
var ni = ukNI(salary);
var take = cents(salary - tax - ni);
return { state: "ok", value: take, salary: salary, code: code, tax: tax, ni: ni, monthly: take / 12 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "Ваша зарплата на руки — " + fmtMoney("GBP", r.value) + " в год (" + fmtMoney("GBP", r.monthly) +
" в месяц) при зарплате " + fmtMoney("GBP", r.salary) + " после подоходного налога и национального страхования, по налоговому коду " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Налог и национальное страхование сняты: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("GBP", r.value) + " из зарплаты " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("GBP", r.salary)],
["Подоходный налог", "\u2212" + fmtMoney("GBP", r.tax)],
["Национальное страхование (класс 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Зарплата на руки в год (ваш результат)", fmtMoney("GBP", r.value)],
["Зарплата на руки в месяц", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Годовая зарплата", min: 0 }],
"Type the yearly salary and pick a filing status and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var fed = usFederalTax(salary, status);
var fica = usFica(salary, status);
var take = cents(salary - fed - fica.total);
return { state: "ok", value: take, salary: salary, status: status, fed: fed, fica: fica, monthly: take / 12 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Ваша зарплата на руки — " + fmtMoney("USD", r.value) + " в год (" + fmtMoney("USD", r.monthly) +
" в месяц) при зарплате " + fmtMoney("USD", r.salary) + " после федерального подоходного налога и FICA. Налог штата не включён."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Зарплата на руки: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Налог и FICA сняты: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает зарплату на руки " + fmtMoney("USD", r.value) + " из зарплаты " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Зарплата брутто", fmtMoney("USD", r.salary)],
["Федеральный подоходный налог", "\u2212" + fmtMoney("USD", r.fed)],
["Социальное страхование (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% плюс дополнительно 0.9%, если применяется)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Зарплата на руки в год (ваш результат)", fmtMoney("USD", r.value)],
["Зарплата на руки в месяц", fmtMoney("USD", r.monthly)]
]);
}
};
ENGINES["time"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), endRaw = (v.end || "").trim();
if (startRaw === "" || endRaw === "") {
return { state: "empty", message: "Pick the start and end times and the time between them appears here \u2014 no button to press." };
}
var start = parseTime(startRaw), end = parseTime(endRaw);
if (start === null || end === null) return { state: "invalid", message: "Одно из времён неверно. Часы идут от 0 до 23, минуты — от 0 до 59." };
var g = readNums(v, [{ id: "hours", label: "Часы, которые нужно добавить или вычесть", min: 0, max: 23 }, { id: "minutes", label: "Минуты, которые нужно добавить или вычесть", min: 0, max: 59 }],
"Type the hours and minutes to add or subtract as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var dur = end - start;
if (dur < 0) dur += 1440;
var addMin = g.values.hours * 60 + g.values.minutes;
var dir = v.direction || "add";
var shifted = (dir === "subtract") ? start - addMin : start + addMin;
return { state: "ok", value: dur, start: start, end: end, addMin: addMin, dir: dir, shifted: shifted };
},
format: function (r) { return fmtDuration(r.value); },
render: function (ctx, r) {
var durText = fmtDuration(r.value);
var shiftLabel = (r.dir === "subtract" ? "минус " : "плюс ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Время между " + fmtClock(r.start) + " и " + fmtClock(r.end) + " — " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " — " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Время между двумя моментами: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Полоса показывает " + durText + " из полного дня");
renderTable(ctx.breakBody, [
["Время между двумя моментами (ваш результат)", durText],
[fmtClock(r.start) + " плюс " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " минус " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Итог счёта", min: 0 }, { id: "tip", label: "Процент чаевых", min: 0, max: 100 }, { id: "people", label: "Число людей", min: 1, allowZero: false, max: 100 }],
"Type the bill, the tip percent and the number of people and each share appears here \u2014 no button to press.");
if (!g.ok) return g;
var bill = g.values.bill, tipPct = g.values.tip, people = g.values.people;
var tipAmt = bill * tipPct / 100;
var total = bill + tipAmt;
var each = total / people;
return { state: "ok", value: each, bill: bill, tipPct: tipPct, people: people, tipAmt: tipAmt, total: total, tipEach: tipAmt / people };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "Каждый из " + fmtNum(r.people, 0) + " человек платит " + fmtNum(r.value, 2) + ": счёт " + fmtNum(r.bill, 2) +
" плюс чаевые " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + " %) — это " + fmtNum(r.total, 2) + " в итоге, в вашей собственной валюте."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Каждый платит: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Чаевые: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает чаевые " + fmtNum(r.tipAmt, 2) + " из итога " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Чаевые (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Итог к оплате", fmtNum(r.total, 2)],
["Число людей", fmtNum(r.people, 0)],
["Каждый платит (ваш результат)", fmtNum(r.value, 2)],
["Чаевые с человека", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Ставка НДС", min: 0, max: 100 }],
"Type the price and the VAT rate and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var mode = v.mode || "add";
var net, vat, gross;
if (mode === "remove") {
gross = price; net = price / (1 + rate / 100); vat = gross - net;
return { state: "ok", value: net, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
}
net = price; vat = price * rate / 100; gross = net + vat;
return { state: "ok", value: gross, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var sentence = (r.mode === "remove")
? "Цена без НДС — " + fmtNum(r.net, 2) + ": НДС внутри " + fmtNum(r.gross, 2) + " по " + fmtNum(r.rate, 2) + " % — это " + fmtNum(r.vat, 2) + "."
: "Цена с НДС — " + fmtNum(r.gross, 2) + ": НДС " + fmtNum(r.vat, 2) + " по " + fmtNum(r.rate, 2) + " % на " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "НДС: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Чистая цена: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает НДС " + fmtNum(r.vat, 2) + " из цены брутто " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Чистая цена (без НДС)", fmtNum(r.net, 2)],
["НДС по ставке " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Цена брутто (с НДС)", fmtNum(r.gross, 2)]
]);
}
};
ENGINES["what-percent"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.b === 0) return { state: "zero" };
return { state: "ok", value: (s.a / s.b) * 100, a: s.a, b: s.b };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: fmtNum(r.a, 2) + " — " + fmtPct(r.value) + " из " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Часть: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Остаток целого: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Полоса показывает " + fmtNum(r.a, 2) + " как " + fmtPct(r.value) + " из " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Целое число", fmtNum(r.b, 2)],
["Доля (ваш результат)", fmtPct(r.value)],
["Остаток целого (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Количество акций", min: 0, allowZero: false }, { id: "price", label: "Цена акции", min: 0, allowZero: false }, { id: "div", label: "Годовой дивиденд на акцию", min: 0 }, { id: "divgrowth", label: "Рост дивиденда в год", min: -90, max: 100 }, { id: "pricegrowth", label: "Рост цены акции в год", min: -90, max: 100 }, { id: "years", label: "Годы", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Ставка налога на дивиденды", min: 0, max: 100 }],
          "Введите акции, цену, дивиденд и годы — и прогноз появится здесь, без кнопки.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "«Годы» должны быть целым числом лет, потому что дивиденды здесь выплачиваются раз в год. Введите целое число." };
        }
        var reinvest = (v.reinvest || "reinvest") !== "cash";
        var startShares = shares, startPrice = price, startValue = shares * price;
        var totalDiv = 0, finalYearDiv = 0, rows = [];
        for (var y = 1; y <= years; y++) {
          var gross = shares * div;
          var net = gross * (1 - tax / 100);
          totalDiv += net;
          finalYearDiv = gross;
          if (reinvest) shares += net / price;
          rows.push({ year: y, gross: gross, net: net, sharesEnd: shares });
          div *= (1 + dg / 100);
          price *= (1 + pg / 100);
        }
        var endValue = shares * price;
        var yoc = startValue > 0 ? finalYearDiv / startValue * 100 : 0;
        return { state: "ok", value: endValue, startShares: startShares, startPrice: startPrice, startValue: startValue,
                 endShares: shares, endPrice: price, totalDiv: totalDiv, finalYearDiv: finalYearDiv, yoc: yoc,
                 years: years, reinvest: reinvest, tax: tax, rows: rows };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: fmtNum(r.startShares, 2) + " акций, купленных за " + fmtNum(r.startValue, 2) + ", могут стоить " + fmtNum(r.value, 2) +
            " через " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "год", "лет") + ", выплатив " + fmtNum(r.totalDiv, 2) +
            " дивидендов после налога по пути, в вашей собственной валюте. Дивиденды и цены — ваши собственные предположения, а не обещание."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Рост стоимости: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Начальная стоимость: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Полоса показывает рост стоимости " + fmtNum(growth, 2) + " из конечной стоимости " + fmtNum(r.value, 2));
        var rows = [
          ["Начальная стоимость (" + fmtNum(r.startShares, 2) + " акций по " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Всего полученных дивидендов (после налога)", fmtNum(r.totalDiv, 2)],
          ["Акций в конце", fmtNum(r.endShares, 2)],
          ["Цена акции в конце", fmtNum(r.endPrice, 2)],
          ["Конечная стоимость портфеля (ваш результат)", fmtNum(r.value, 2)],
          ["Дивидендный доход в последний год (до налога)", fmtNum(r.finalYearDiv, 2)],
          ["Доходность на стоимость (дивиденд последнего года ÷ начальная стоимость)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Год " + row.year + " дивиденд (после налога)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Годовой дивиденд на акцию", min: 0 }, { id: "price", label: "Цена акции", min: 0, allowZero: false }],
          "Введите годовой дивиденд на акцию и цену акции — и доходность появится здесь, без кнопки.");
        if (!g.ok) return g;
        var div = g.values.div, price = g.values.price;
        var y = div / price * 100;
        return { state: "ok", value: y, div: div, price: price, yearly100: div * 100, monthly100: div * 100 / 12 };
      },
      format: function (r) { return fmtPct(r.value); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtPct(r.value),
          sentenceText: "Дивиденд " + fmtNum(r.div, 2) + " в год на акцию ценой " + fmtNum(r.price, 2) +
            " — это дивидендная доходность " + fmtPct(r.value) + ". Сто акций заплатили бы " + fmtNum(r.yearly100, 2) +
            " в год, около " + fmtNum(r.monthly100, 2) + " в месяц, в вашей собственной валюте."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Дивидендная доходность: " + fmtPct(r.value);
        ctx.legendB.textContent = "Цена акции: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Полоса показывает дивидендную доходность " + fmtPct(r.value) + " по шкале до 10%");
        var rows = [
          ["Годовой дивиденд на акцию", fmtNum(r.div, 2)],
          ["Цена акции", fmtNum(r.price, 2)],
          ["Дивидендная доходность (ваш результат)", fmtPct(r.value)],
          ["Годовой дивиденд от 100 акций", fmtNum(r.yearly100, 2)],
          ["Средний ежемесячный доход от 100 акций", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Дивиденд на акцию, нужный для доходности " + target + "% при этой цене", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Сумма дивиденда", min: 0, allowZero: false }],
          "Введите сумму дивиденда и выберите страну и ставки — и налог появится здесь, без кнопки.");
        if (!g.ok) return g;
        var amount = g.values.amount;
        var country = (v.country || "us") === "ca" ? "ca" : "us";
        if (country === "us") {
          var rate = Number(v.usrate) || 0;
          var qualified = (v.ustype || "qualified") !== "nonqualified";
          var base = amount * rate / 100;
          var niit = (v.niit || "no") === "yes" ? amount * 0.038 : 0;
          var tax = base + niit;
          return { state: "ok", value: tax, country: country, amount: amount, tax: tax, after: amount - tax,
                   rate: rate, qualified: qualified, niit: niit };
        }
        var eligible = String(v.catype || "eligible") !== "noneligible";
        var crate = Number(v.carate) || 0;
        var factor = eligible ? 1.38 : 1.15;
        var taxable = amount * factor;
        var fed = taxable * crate / 100;
        var credit = taxable * (eligible ? 0.150198 : 0.090301);
        var net = Math.max(0, fed - credit);
        return { state: "ok", value: net, country: country, amount: amount, tax: net, after: amount - net,
                 eligible: eligible, crate: crate, taxable: taxable, fed: fed, credit: credit };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var rows;
        if (r.country === "us") {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Федеральный налог США на " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "неквалифицированный") +
              " дивиденд по ставке " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", плюс налог на чистый инвестиционный доход 3.8%," : "") +
              " равен " + fmtNum(r.tax, 2) + ", остаётся " + fmtNum(r.after, 2) + " после налога, в долларах США. Налог штата не включён."
          });
          rows = [
            ["Сумма дивиденда", fmtNum(r.amount, 2)],
            ["Тип дивиденда", r.qualified ? "Квалифицированный" : "Неквалифицированный"],
            ["Выбранная вами федеральная ставка", fmtPct(r.rate)],
            ["Федеральный налог по этой ставке", fmtNum(r.amount * r.rate / 100, 2)],
            ["Налог на чистый инвестиционный доход (3.8%)", fmtNum(r.niit, 2)],
            ["Общий федеральный налог (ваш результат)", fmtNum(r.tax, 2)],
            ["Дивиденд, оставшийся после налога", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Канадский федеральный налог на " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "без права на зачёт") +
              " дивиденд по федеральной предельной ставке " + fmtNum(r.crate, 2) + "% равен " + fmtNum(r.tax, 2) +
              " после федерального кредита по налогу на дивиденды, остаётся " + fmtNum(r.after, 2) + " после федерального налога, в канадских долларах. Провинциальный налог и провинциальный кредит не включены."
          });
          rows = [
            ["Сумма дивиденда", fmtNum(r.amount, 2)],
            ["Тип дивиденда", r.eligible ? "С правом на зачёт" : "Без права на зачёт"],
            ["Сумма с надбавкой (налогооблагаемая)", fmtNum(r.taxable, 2)],
            ["Федеральный налог до кредита", fmtNum(r.fed, 2)],
            ["Федеральный кредит по налогу на дивиденды", "\u2212" + fmtNum(r.credit, 2)],
            ["Чистый федеральный налог (ваш результат)", fmtNum(r.tax, 2)],
            ["Дивиденд, оставшийся после федерального налога", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Налог: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Вы оставляете: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Полоса показывает налог " + fmtNum(r.tax, 2) + " из дивиденда " + fmtNum(r.amount, 2));
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var countryEl = ctx.inputs.country;
        if (!countryEl) return;
        var groups = { us: ["ustype", "usrate", "niit"], ca: ["catype", "carate"] };
        var sync = function () {
          var c = countryEl.value === "ca" ? "ca" : "us";
          ["us", "ca"].forEach(function (k) {
            groups[k].forEach(function (id) {
              var el = ctx.inputs[id];
              if (!el) return;
              var wrap = el.closest ? el.closest(".field") : null;
              if (wrap) wrap.style.display = (k === c) ? "" : "none";
            });
          });
        };
        countryEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };
    ENGINES["boat-loan"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Цена лодки", min: 0, allowZero: false },
          { id: "down", label: "Первоначальный взнос", min: 0 },
          { id: "years", label: "Срок кредита (лет)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Процентная ставка (APR)", min: 0, max: 40 }
        ], "Введите цену лодки, первоначальный взнос, срок и ставку — и ежемесячный платёж появится здесь, без нажатия кнопки.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«Срок кредита (лет)» должен быть целым числом лет, например 5 или 10. Введите целое число." };
        if (down >= price) return { state: "invalid", message: "Первоначальный взнос должен быть меньше цены лодки, иначе занимать будет нечего. Введите меньший первоначальный взнос." };
        if (price > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var s = amortSchedule(loan, apr, years);
        var totalPayments = s.payment * years * 12;
        return { state: "ok", value: s.payment, price: price, down: down, loan: loan, years: years, apr: apr,
                 totalInterest: s.totalInterest, totalPayments: totalPayments, totalCost: down + totalPayments, yearly: s.yearly };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Сумма займа " + fmtNum(r.loan, 2) + " на срок " + r.years + pluralWord(r.years, " год", " years") + " под " + fmtNum(r.apr, 2) + "% стоит " + fmtNum(r.value, 2) + " в месяц. Одни только проценты составят " + fmtNum(r.totalInterest, 2) + ", так что лодка стоит " + fmtNum(r.totalCost, 2) + " с учётом вашего первоначального взноса."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Проценты: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Погашено по кредиту: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Полоса, показывающая проценты, составляет " + fmtNum(ipct, 1) + " процентов от всего, что вы платите кредитору");
        var rows = [
          ["Цена лодки", fmtNum(r.price, 2)],
          ["Первоначальный взнос", fmtNum(r.down, 2)],
          ["Сумма займа", fmtNum(r.loan, 2)],
          ["Ежемесячный платёж (ваш результат)", fmtNum(r.value, 2)],
          ["Общие проценты по кредиту", fmtNum(r.totalInterest, 2)],
          ["Сумма всех платежей", fmtNum(r.totalPayments, 2)],
          ["Общая стоимость с учётом первоначального взноса", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Остаток после года " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Сумма покупки", min: 0, allowZero: false },
          { id: "rate", label: "Процентная ставка", min: 0, max: 20 },
          { id: "years", label: "Срок владения (лет)", min: 0, allowZero: false, max: 30 }
        ], "Выберите серию, введите сумму, ставку и срок владения облигацией — и стоимость появится здесь, без нажатия кнопки.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "«Срок владения» должен указываться целыми полугодиями (0.5, 1, 1.5, 2 …), потому что проценты по сберегательным облигациям начисляются каждые шесть месяцев. Скорректируйте значение." };
        if (amount > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var value = amount * Math.pow(1 + rate / 200, per);
        var guaranteed = false;
        if (series === "ee" && years >= 20 && value < amount * 2) { value = amount * 2; guaranteed = true; }
        var redeem = value, penalty = 0;
        if (years < 5) {
          redeem = amount * Math.pow(1 + rate / 200, Math.max(0, per - 0.5));
          if (series === "ee" && years >= 20) redeem = value;
          penalty = value - redeem;
        }
        return { state: "ok", value: value, amount: amount, rate: rate, years: years, series: series,
                 interest: value - amount, redeem: redeem, penalty: penalty, guaranteed: guaranteed };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var name = r.series === "ee" ? "Серия EE" : "Серия I";
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " облигация с доходностью " + fmtNum(r.rate, 2) + "% будет стоить " + fmtNum(r.value, 2) + " after " + fmtSci(r.years) + pluralWord(r.years, " год", " years") + " \u2014 " + fmtNum(r.interest, 2) + " из них составляют проценты.";
        if (r.guaranteed) sentence += " В этой сумме использована гарантия Казначейства о том, что облигация Series EE через 20 лет стоит как минимум вдвое дороже цены покупки, потому что одной ставки для этого недостаточно.";
        if (r.penalty > 0) sentence += " При погашении до 5 лет вы потеряете проценты за последние 3 месяца и получите " + fmtNum(r.redeem, 2) + " вместо этого.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Начисленные проценты: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Вы вложили: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Полоса, показывающая проценты, составляет " + fmtNum(ipct, 1) + " процентов от стоимости облигации");
        var rows = [
          ["Серия облигации", name],
          ["Сумма покупки", fmtNum(r.amount, 2)],
          ["Использованная процентная ставка", fmtNum(r.rate, 2) + "%"],
          ["Срок владения (лет)", fmtSci(r.years)],
          ["Заработанные проценты", fmtNum(r.interest, 2)],
          ["Текущая стоимость (ваш результат)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Применена 20-летняя гарантия удвоения", "Да — стоимость повышена до " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Стоимость при погашении сегодня (проценты за 3 месяца потеряны)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Цена дома", min: 0, allowZero: false },
          { id: "down", label: "Первоначальный взнос", min: 0 },
          { id: "income", label: "Доход от самозанятости (среднее за 2 года)", min: 0, allowZero: false },
          { id: "debts", label: "Ежемесячные долги", min: 0 },
          { id: "rate", label: "Процентная ставка", min: 0, max: 30 },
          { id: "years", label: "Срок кредита (лет)", min: 0, allowZero: false, max: 40 }
        ], "Введите цену дома, первоначальный взнос, ваш средний доход от самозанятости, долги, ставку и срок — и платёж и коэффициенты появятся здесь, без нажатия кнопки.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«Срок кредита (лет)» должен быть целым числом лет, например 15 или 30. Введите целое число." };
        if (down >= price) return { state: "invalid", message: "Первоначальный взнос должен быть меньше цены дома, иначе занимать будет нечего. Введите меньший первоначальный взнос." };
        if (price > LIMIT || income > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var pmt = monthlyPayment(loan, rate, years);
        var mi = income / 12;
        var front = pmt / mi * 100, back = (pmt + debts) / mi * 100;
        var maxPmt = Math.min(0.28 * mi, 0.43 * mi - debts);
        if (maxPmt < 0) maxPmt = 0;
        var maxLoan = 0;
        if (maxPmt > 0) {
          if (rate === 0) maxLoan = maxPmt * years * 12;
          else { var mr = rate / 100 / 12, n = years * 12; maxLoan = maxPmt * (1 - Math.pow(1 + mr, -n)) / mr; }
        }
        return { state: "ok", value: pmt, price: price, down: down, loan: loan, income: income, debts: debts,
                 rate: rate, years: years, mi: mi, front: front, back: back, maxPmt: maxPmt,
                 maxLoan: maxLoan, maxPrice: maxLoan + down, within: pmt <= maxPmt + 1e-9 };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var verdict = r.within
          ? "Этот платёж укладывается в ориентир 28/43, который обычно используют кредиторы."
          : "Этот платёж превышает ориентир 28/43, который обычно используют кредиторы, — при этих цифрах максимальный платёж в пределах ориентира составляет " + fmtNum(r.maxPmt, 2) + ", что позволяет купить жильё примерно за " + fmtNum(r.maxPrice, 2) + " с вашим первоначальным взносом.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Платёж по сумме " + fmtNum(r.loan, 2) + " под " + fmtNum(r.rate, 2) + "% на срок " + r.years + " лет составляет " + fmtNum(r.value, 2) + " в месяц. При среднемесячном доходе " + fmtNum(r.mi, 2) + " то есть коэффициент жилищной нагрузки равен " + fmtNum(r.front, 2) + "% и коэффициентом общей долговой нагрузки " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Коэффициент общей долговой нагрузки: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Общий ориентировочный предел: 43%";
        ctx.bar.setAttribute("aria-label", "Полоса, показывающая коэффициент общей долговой нагрузки " + fmtNum(r.back, 2) + " процентов при ориентировочном пределе в 43 процента");
        renderTable(ctx.breakBody, [
          ["Цена дома", fmtNum(r.price, 2)],
          ["Первоначальный взнос", fmtNum(r.down, 2)],
          ["Сумма займа", fmtNum(r.loan, 2)],
          ["Ежемесячный платёж (ваш результат)", fmtNum(r.value, 2)],
          ["Среднемесячный доход (среднее за 2 года ÷ 12)", fmtNum(r.mi, 2)],
          ["Коэффициент жилищной нагрузки (только платёж)", fmtNum(r.front, 2) + "%"],
          ["Коэффициент общей долговой нагрузки (платёж + долги)", fmtNum(r.back, 2) + "%"],
          ["Максимальный платёж в пределах ориентира 28/43", fmtNum(r.maxPmt, 2)],
          ["Самое дорогое жильё в пределах ориентира (с вашим первоначальным взносом)", fmtNum(r.maxPrice, 2)],
          ["В пределах ориентира 28/43?", r.within ? "Да" : "Нет"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Введите выражение выше — например 36/48, 7/4, 12:18 или 2x+3x — и упрощённая форма появится здесь. Сначала выберите, какого оно вида." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "» — это не дробь, которую может прочитать этот инструмент. Используйте форму числитель/знаменатель с целыми числами, например 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Знаменатель дроби не может быть равен 0 — деление на ноль не имеет ответа. Измените число в знаменателе." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Наибольший общий делитель чисел " + Math.abs(num) + " и " + den + " равно " + d + ".");
          if (d > 1) steps.push("Разделите числитель и знаменатель на " + d + ": " + num + " \u00F7 " + d + " = " + rn + " и " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("У числителя и знаменателя нет общего делителя больше 1, поэтому дробь уже в несократимом виде.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Дробь";
          } else {
            kindLabel = "Смешанное число";
            if (rd === 1) { result = String(rn); steps.push("Знаменатель делит числитель нацело, поэтому ответ — целое число " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Числитель меньше знаменателя, поэтому дробь остаётся правильной: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Разделить " + rn + " на " + rd + ": то есть " + whole + " целых, в остатке " + rem + " в остатке, что даёт смешанное число " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "» — это не отношение, которое может прочитать этот инструмент. Используйте форму a:b, например 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "» — это не отношение, которое может прочитать этот инструмент. Обе части a:b должны быть числами, например 12:18." };
          if (b === 0) return { state: "invalid", message: "Второе число отношения не может быть равно 0. Измените его." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Этот инструмент для отношений работает с положительными числами. Уберите знак минус." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Умножьте обе части на " + scale + " чтобы убрать десятичные дроби: " + ai + ":" + bi + ".");
          steps.push("Наибольший общий делитель чисел " + ai + " и " + bi + " равно " + g2 + ".");
          if (g2 > 1) steps.push("Разделите обе части на " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " и " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Отношение";
        } else {
          kindLabel = "Алгебра";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "» — это не алгебраическая дробь, которую может прочитать этот инструмент. Используйте форму 6x/9 — член, делённый на целое число." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Знаменатель дроби не может быть равен 0. Измените его." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Этот инструмент упрощает целочисленные коэффициенты. Используйте целое число перед переменной." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Наибольший общий делитель чисел " + ci + " и " + dn + " равно " + gg + ".");
            if (gg > 1) steps.push("Разделите коэффициент и знаменатель на " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " и " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "» — это не выражение, которое может прочитать этот инструмент. Используйте члены, например 2x+3x или 10x-4x." };
            var groups = {}, order = [], bad = null;
            for (i = 0; i < tokens.length; i++) {
              var tk = tokens[i], sign = 1;
              if (tk.charAt(0) === "+") tk = tk.slice(1);
              else if (tk.charAt(0) === "-") { sign = -1; tk = tk.slice(1); }
              var mm = tk.match(/^(\d+(?:\.\d+)?)?([a-zA-Z]*)$/);
              if (!mm || (mm[1] === undefined && mm[2] === "")) { bad = tokens[i]; break; }
              var cf = mm[1] === undefined || mm[1] === "" ? 1 : parseFloat(mm[1]);
              var key = mm[2] || "";
              if (!(key in groups)) { groups[key] = 0; order.push(key); }
              groups[key] += sign * cf;
            }
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "» — это не выражение, которое может прочитать этот инструмент. Используйте простые члены, например 2x+3x, 10x-4x или 3x+2y, — одна переменная на член, без скобок и степеней." };
            var keys = order.filter(function (k) { return Math.abs(groups[k]) > 1e-12; });
            keys.sort(function (x, y) { if (x === "") return 1; if (y === "") return -1; return x < y ? -1 : 1; });
            if (!keys.length) result = "0";
            else {
              result = keys.map(function (k, ix) {
                var c = groups[k], ac = Math.abs(c);
                var term = k === "" ? fmtSci(ac) : (ac === 1 ? k : fmtSci(ac) + k);
                if (ix === 0) return (c < 0 ? "-" : "") + term;
                return (c < 0 ? " - " : " + ") + term;
              }).join("");
            }
            var combined = order.filter(function (k) { return true; }).length;
            steps.push("Сгруппируйте подобные члены — члены с точно одинаковой переменной частью.");
            steps.push("Сложите коэффициенты внутри каждой группы и оставьте переменную часть без изменений.");
            if (keys.length < combined) steps.push("Группы, дающие в сумме ноль, полностью выпадают.");
          }
          barPct = 100;
        }
        return { state: "ok", value: result, result: result, steps: steps, barPct: barPct, kindLabel: kindLabel, typed: raw };
      },
      format: function (r) { return r.result; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.result,
          sentenceText: r.typed + " упрощается до " + r.result + ". Шаги ниже показывают в точности, как получается этот результат, — ничего не округляется и не скрывается."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Упрощено: " + r.result;
        ctx.legendB.textContent = "Вы ввели: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Полоса для упрощённого результата " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Шаг " + (ix + 1), s]; });
        rows.push([r.kindLabel + " в несократимом виде (ваш результат)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };




ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0 }, { id: "contribution", label: "Ежегодный взнос", min: 0 }, { id: "years", label: "Годы", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Предполагаемая годовая доходность индекса", min: -100, max: 100 }, { id: "cap", label: "Потолок", min: 0, max: 100 }, { id: "floor", label: "Пол", min: 0, max: 100 }, { id: "participation", label: "Ставка участия", min: 0, max: 1000 }],
          "Введите начальную сумму, ежегодный взнос, годы и правила начисления, и иллюстративная стоимость появится здесь — без кнопки.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Пол не может быть выше потолка. Опустите пол или поднимите потолок, и иллюстрация появится здесь." };
        var credited = Math.min(cap, Math.max(floor, idx * part / 100));
        var fullYears = Math.floor(years), frac = years - fullYears;
        var bal = p, paidIn = p, y;
        for (y = 0; y < fullYears; y++) { bal = bal * (1 + credited / 100) + contrib; paidIn += contrib; }
        if (frac > 0) { bal = bal * (1 + credited / 100 * frac) + contrib * frac; paidIn += contrib * frac; }
        return { state: "ok", value: bal, principal: p, contrib: contrib, years: years, credited: credited, paidIn: paidIn, growth: bal - paidIn };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "При начисляемой ставке " + fmtPct(r.credited) + " в год, " + fmtNum(r.principal, 2) + " плюс " + fmtNum(r.contrib, 2) +
            " в год вырастает до " + fmtNum(r.value, 2) + " за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Это иллюстрация того, как работает индексация — не расчёт полиса и не страховая консультация."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Начисленный рост: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Вложенные вами деньги: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Полоса показывает начисленный рост " + fmtNum(r.growth, 2) + " из итоговой стоимости " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Начальная сумма", fmtNum(r.principal, 2)],
          ["Добавленные взносы", fmtNum(r.paidIn - r.principal, 2)],
          ["Всего вы вложили", fmtNum(r.paidIn, 2)],
          ["Начисленный рост", fmtNum(r.growth, 2)],
          ["Начисляемая ставка каждый год", fmtPct(r.credited)],
          ["Итоговая стоимость (ваш результат)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Введите целевую сумму и известные вам цифры, выберите, что решить, и недостающая цифра появится здесь — без кнопки.";
        var gF = readNums(v, [{ id: "futureValue", label: "Целевая будущая стоимость", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }, { id: "years", label: "Годы", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0, allowZero: false }, { id: "years", label: "Годы", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0, allowZero: false }, { id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "При нулевой ставке деньги никогда не вырастут, поэтому время вычислить нельзя. Введите ставку выше нуля." };
        if (fv <= p) return { state: "invalid", message: "Цель не выше начальной суммы, поэтому времени роста для расчёта нет. Введите цель выше начальной суммы." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "раз в год" : r.n + " раз в год";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Чтобы достичь " + fmtNum(r.fv, 2) + " за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " при " + fmtPct(r.rate) +
            " в год, с начислением " + nText + ", нужно начать с " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " вырастает до " + fmtNum(r.fv, 2) + " за " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " только если годовая ставка равна " + fmtPct(r.rate) + ", с начислением " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " нужно " + fmtNum(r.years, 2) + " лет, чтобы вырасти до " + fmtNum(r.fv, 2) + " при " + fmtPct(r.rate) +
            " в год, с начислением " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Начальная сумма (ваш результат): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Целевая будущая стоимость: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Полоса показывает начальную сумму " + fmtNum(r.principal, 2) + " из целевой будущей стоимости " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Необходимый рост: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Начальная сумма: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Полоса показывает необходимый рост " + fmtNum(r.fv - r.principal, 2) + " из целевой будущей стоимости " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Целевая будущая стоимость", fmtNum(r.fv, 2)],
          ["Начальная сумма" + (r.mode === "principal" ? " (ваш результат)" : ""), fmtNum(r.principal, 2)],
          ["Годовая ставка" + (r.mode === "rate" ? " (ваш результат)" : ""), fmtPct(r.rate)],
          ["Годы" + (r.mode === "years" ? " (ваш результат)" : ""), fmtNum(r.years, 2)],
          ["Начисление", r.n === 1 ? "Раз в год" : r.n + " раз в год"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Начальная сумма", min: 0 }, { id: "rate", label: "Годовая процентная ставка", min: 0, max: 100 }, { id: "years", label: "Годы", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Сумма, снимаемая каждый период", min: 0 }],
          "Введите начальную сумму, годовую ставку, годы и сумму, которую вы снимаете, и оставшийся баланс появится здесь — без кнопки.");
        if (!g.ok) return g;
        var p = g.values.principal, rate = g.values.rate, years = g.values.years, w = g.values.withdrawal;
        var n = Number(v.times) || 12;
        var i = rate / 100 / n, periods = Math.round(n * years);
        var bal = p, totW = 0, totI = 0, depPeriod = 0, k, interest, taken;
        for (k = 1; k <= periods; k++) {
          interest = bal * i; bal += interest; totI += interest;
          taken = Math.min(w, bal); bal -= taken; totW += taken;
          if (bal <= 0) { bal = 0; depPeriod = k; break; }
        }
        return { state: "ok", value: bal, principal: p, rate: rate, years: years, n: n, withdrawal: w, totW: totW, totI: totI, depPeriod: depPeriod, periods: periods };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var freq = r.n === 1 ? "каждый год" : r.n === 2 ? "каждое полугодие" : r.n === 4 ? "каждый квартал" : r.n === 12 ? "каждый месяц" : "каждый период";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " при " + fmtPct(r.rate) + " в год, со снятием " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", закончится в году " + Math.ceil(r.depPeriod / r.n) + " — после этого снимать будет нечего. Всего вы сняли " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " при " + fmtPct(r.rate) + " в год, со снятием " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", оставляет " + fmtNum(r.value, 2) + " после " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". По пути вы сняли " + fmtNum(r.totW, 2) + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Заработанные проценты: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Начальная сумма: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Полоса показывает заработанные проценты " + fmtNum(r.totI, 2) + " при начальной сумме " + fmtNum(r.principal, 2));
        var rows = [
          ["Начальная сумма", fmtNum(r.principal, 2)],
          ["Заработанные проценты", fmtNum(r.totI, 2)],
          ["Всего снято", fmtNum(r.totW, 2)],
          ["Итоговый баланс (ваш результат)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Деньги заканчиваются", "Год " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Возраст в годах", min: 10, max: 100 }, { id: "weight", label: "Вес в килограммах", min: 30, max: 300 }, { id: "height", label: "Рост в сантиметрах", min: 100, max: 250 }],
          "Введите ваш возраст, вес и рост, и ваш метаболический возраст появится здесь — без кнопки.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "«Процент жира» должен быть процентом между 1 и 70, или поле оставлено пустым. Проверьте цифру и попробуйте снова." };
        }
        var c = 10 * w + 6.25 * h + (sex === "female" ? -161 : 5);
        var bmr, method;
        if (bf !== null) { bmr = 370 + 21.6 * (w * (1 - bf / 100)); method = "katch"; }
        else { bmr = c - 5 * age; method = "msj"; }
        var rawAge = (c - bmr) / 5;
        var met = roundHalfUp(Math.max(10, Math.min(90, rawAge)), 0);
        return { state: "ok", value: met, bmr: bmr, age: age, sex: sex, bf: bf, method: method, weight: w, height: h };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var diff = r.value - r.age;
        var diffText = diff === 0 ? "такой же, как ваш реальный возраст" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " год " : " лет ") + (diff > 0 ? "старше вашего реального возраста" : "моложе вашего реального возраста");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Ваш расход в покое (BMR) — около " + fmtNum(r.bmr, 0) + " калорий в день. На возрастной кривой Миффлина — Сан-Жеора это расход человека " +
            fmtNum(r.value, 0) + " лет с вашим телосложением, поэтому ваш метаболический возраст — около " + fmtNum(r.value, 0) + " — " + diffText +
            ". Это только оценка, а не медицинское измерение."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Метаболический возраст: " + fmtNum(r.value, 0) + " лет";
        ctx.legendB.textContent = "Ваш реальный возраст: " + fmtNum(r.age, 0) + " лет";
        ctx.bar.setAttribute("aria-label", "Полоса показывает метаболический возраст " + fmtNum(r.value, 0) + " по шкале до 90 лет");
        renderTable(ctx.breakBody, [
          ["Ваш реальный возраст", fmtNum(r.age, 0) + " лет"],
          ["Расход в покое (BMR)", fmtNum(r.bmr, 0) + " калорий в день"],
          ["Метод BMR", r.method === "katch" ? "Катч — МакАрдл (использует ваш процент жира)" : "Уравнение Миффлина — Сан-Жеора"],
          ["Метаболический возраст (ваш результат)", fmtNum(r.value, 0) + " лет"],
          ["По сравнению с вашим реальным возрастом", diff === 0 ? "Такой же" : Math.abs(diff) + (Math.abs(diff) === 1 ? " год " : " лет ") + (diff > 0 ? "старше" : "моложе")]
        ]);
      }
    };

