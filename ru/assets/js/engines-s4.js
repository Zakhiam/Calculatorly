ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Единовременная сумма не может быть ниже нуля." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Лет платежей должно быть от 1 до 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Годовая процентная ставка должна быть от 0% до 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Единовременная сумма " + fmtMoney("USD", r.p) + " по " + fmtNum(r.r, 2) + " % в год, выплачиваемых за " + r.y + " " + pluralWord(r.y, "year", "years") + " даёт " + fmtMoney("USD", r.value) + " в месяц."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Единовременная сумма: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Часть процентов: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Полоса показывает единовременную сумму как долю от всего дохода");
renderTable(ctx.breakBody, [
["Месячный доход", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Единовременная сумма", fmtMoney("USD", r.p)],
["Весь доход", fmtMoney("USD", r.total)],
["Часть процентов", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Выберите основание из списка: двоичное, восьмеричное, десятичное или шестнадцатеричное." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "только 0 и 1", 8: "только от 0 до 7", 10: "только от 0 до 9", 16: "только 0–9 и A–F" }[frm];
if (!re.test(val)) return { state: "error", message: "Это не " + name + " число: " + name + " цифр — " + digits + "." };
if (val.length > 64) return { state: "error", message: "В этом числе больше 64 цифр. Введите число, содержащее не более 64 цифр." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " в десятичной системе = " + r.value.toString(2) + " в двоичной, " + r.value.toString(8) + " в восьмеричной, " + r.value.toString(16).toUpperCase() + " в шестнадцатеричной";
},
render: function (ctx, r) {
var b = r.value.toString(2), o = r.value.toString(8),
dd = r.value.toString(10), h = r.value.toString(16).toUpperCase();
var names = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };
var shown = (r.frm === 10) ? dd : { 2: b, 8: o, 16: h }[r.frm];
var ones = 0;
for (var i = 0; i < b.length; i++) if (b[i] === "1") ones++;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: dd + " в десятичной системе = " + b + " в двоичной, " + o + " в восьмеричной, " + h + " в шестнадцатеричной",
sentenceText: shown + " в " + names[r.frm] + " — " + b + " в двоичной, " + o + " в восьмеричной системе и " + h + " в шестнадцатеричной."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Единицы в двоичной форме: " + ones + " из " + b.length + " бит";
ctx.legendB.textContent = "Доля единиц в двоичной форме";
ctx.bar.setAttribute("aria-label", "Полоса показывает долю единиц в двоичной форме");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Число единиц", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Расходы и помощь не могут быть ниже нуля." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Лет учёбы должно быть от 1 до 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Финансовая помощь больше годовой оплаты обучения плюс расходов на жизнь, поэтому итог был бы ниже нуля. Проверьте цифру помощи." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Оплата обучения " + fmtMoney("USD", r.t) + " в год и расходы на жизнь в размере " + fmtMoney("USD", r.l) + " в год за " + r.y + " " + pluralWord(r.y, "year", "years") + " , минус " + fmtMoney("USD", r.a) + " в год помощи, составляют " + fmtMoney("USD", r.value) + " в итоге."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Итог оплаты обучения: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Итог жизни: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Полоса показывает оплату обучения как долю от обучения плюс расходы на жизнь");
renderTable(ctx.breakBody, [
["Итог оплаты обучения", fmtMoney("USD", r.tt)],
["Итог расходов на жизнь", fmtMoney("USD", r.lt)],
["Итог помощи", fmtMoney("USD", r.at)],
["Итоговая стоимость", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Всего продаж не может быть ниже нуля." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ставка комиссии должна быть от 0% до 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Продажи " + fmtMoney("USD", r.s) + " при ставке комиссии " + fmtNum(r.r, 2) + " % зарабатывают " + fmtMoney("USD", r.value) + " комиссии."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Комиссия: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Продажи: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Полоса показывает комиссию как долю от продаж");
renderTable(ctx.breakBody, [
["Всего продаж", fmtMoney("USD", r.s)],
["Ставка комиссии", fmtNum(r.r, 2) + "%"],
["Заработанная комиссия", fmtMoney("USD", r.value)],
["Комиссия за $1,000 продаж", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Выберите уровень доверия из списка." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Размер выборки должен быть не менее 2. Выборка из одного не может дать доверительный интервал." };
if (v.n > 1000000) return { state: "error", message: "Размер выборки должен быть не более 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Стандартное отклонение должно быть больше нуля." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + "\u2013" + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " до " + fmtNum(r.hi, 4),
sentenceText: "С " + r.conf + " % доверия, истинное среднее лежит между " + fmtNum(r.lo, 4) + " и " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Погрешность: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Маржа как доля от среднего";
ctx.bar.setAttribute("aria-label", "Полоса показывает погрешность как долю от среднего");
renderTable(ctx.breakBody, [
["Среднее выборки", fmtNum(r.m, 4)],
["Стандартная ошибка", fmtNum(r.se, 4)],
["Погрешность", fmtNum(r.margin, 4)],
["Нижний предел", fmtNum(r.lo, 4)],
["Верхний предел", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Число кубиков должно быть от 1 до 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Граней на кубик должно быть от 2 до 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Безопасные случайные числа недоступны в этом браузере, поэтому кубики бросить нельзя." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Итог " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Итог " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " выпало " + r.rolls.join(" и ") + " , в итоге " + r.total + " из возможных " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Итог: " + r.total;
ctx.legendB.textContent = "Самый высокий возможный: " + mx;
ctx.bar.setAttribute("aria-label", "Полоса показывает итог против самого высокого возможного итога");
var rows = r.rolls.map(function (roll, i) { return ["Кубик " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Самый низкий возможный", String(r.d)]);
rows.push(["Самый высокий возможный", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 в нулевой или отрицательной степени не определён." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Отрицательное основание с десятичным показателем — не вещественное число." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Результат слишком велик, чтобы показать его. Попробуйте меньшее основание или показатель." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " в степени " + fmtNum(r.b, 2) + " — " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Результат: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Показано с ограничением 100";
ctx.bar.setAttribute("aria-label", "Полоса показывает результат, ограниченный 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Квадрат основания", fmtNum(r.a * r.a, 4)],
["Квадратный корень основания", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Не вещественное число"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Сегодняшняя сумма не может быть ниже нуля." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ставка роста должна быть от 0% до 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Лет должно быть от 0 до 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Результат слишком велик, чтобы показать его. Попробуйте меньшую сумму, ставку или число лет." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " по " + fmtNum(r.r, 2) + " % в год за " + r.y + " " + pluralWord(r.y, "year", "years") + " вырастает до " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Начальная сумма: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Рост: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Полоса показывает начальную сумму как долю от будущей стоимости");
renderTable(ctx.breakBody, [
["Начальная сумма", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Будущая стоимость", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["irr"] = {
computeInputs: function (inputs) {
var raw = (inputs.flows === null || inputs.flows === undefined) ? "" : String(inputs.flows).trim();
if (raw === "") return { state: "empty" };
var parts = raw.split(",");
var flows = [];
for (var i = 0; i < parts.length; i++) {
var t = parts[i].trim();
if (t === "") continue;
var v = Number(t);
if (!isFinite(v)) return { state: "error", message: "Каждый денежный поток должен быть числом. Проверьте поток, который гласит “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Введите как минимум 2 денежных потока: сначала вложенные деньги, затем возвращающиеся деньги." };
if (flows[0] >= 0) return { state: "error", message: "Первый денежный поток — это вложенные деньги, поэтому введите его как отрицательное число." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Денежные потоки никогда не меняются с отрицательных на положительные, поэтому внутренней нормы доходности не существует." };
function npv(rate) {
var s = 0;
for (var t = 0; t < flows.length; t++) s += flows[t] / Math.pow(1 + rate, t);
return s;
}
var grid = [-0.9, -0.5, -0.25, 0, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
var vals = grid.map(npv);
for (var g = 0; g < grid.length - 1; g++) {
if (vals[g] === 0) return { state: "ok", value: grid[g] * 100, flows: flows };
if (vals[g] * vals[g + 1] < 0) {
var lo = grid[g], hi = grid[g + 1], flo = vals[g];
for (var k = 0; k < 200; k++) {
var mid = (lo + hi) / 2, fm = npv(mid);
if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
}
return { state: "ok", value: (lo + hi) / 2 * 100, flows: flows };
}
}
return { state: "error", message: "Для этих денежных потоков не удалось найти внутреннюю норму доходности." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Денежные потоки " + joined + " дают внутреннюю норму доходности " + fmtNum(r.value, 4) + " % в год."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Внутренняя норма доходности: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Чистая прибыль: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Полоса показывает норму доходности, из 100%");
renderTable(ctx.breakBody, [
["Денежные потоки", joined],
["Деньги в", fmtMoney("USD", totalIn)],
["Деньги из", fmtMoney("USD", totalOut)],
["Чистая прибыль", fmtMoney("USD", totalIn - totalOut)],
["Внутренняя норма доходности", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Число должно быть больше нуля: никакая степень положительного основания не может дать ноль или отрицательное число." };
if (v.b <= 0) return { state: "error", message: "Основание должно быть больше нуля." };
if (v.b === 1) return { state: "error", message: "Основание не должно быть равно 1: 1 в любой степени всегда равно 1, поэтому оно никогда не может дать другое число." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Логарифм " + fmtNum(r.x, 2) + " до базы " + fmtNum(r.b, 2) + " — " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Результат логарифма: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Показано против 10";
ctx.bar.setAttribute("aria-label", "Полоса показывает результат логарифма против 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Натуральный логарифм числа", fmtNum(Math.log(r.x), 10)],
["Натуральный логарифм основания", fmtNum(Math.log(r.b), 10)],
["Результат логарифма", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Себестоимость и цена продажи не могут быть ниже нуля." };
if (v.p === 0) return { state: "zero", message: "Цена продажи равна нулю, поэтому маржу нельзя посчитать: сумма делится на цену продажи, а деление на ноль не имеет ответа." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "Маржа " + fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
var sent = "Стоимость " + fmtMoney("USD", r.c) + " и цена " + fmtMoney("USD", r.p) + " дают прибыль " + fmtMoney("USD", r.profit) + ": маржа " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " и наценка " + fmtNum(r.markup, 2) + "%."
: ". Наценка не определена, когда себестоимость равна нулю.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Маржа " + fmtNum(r.value, 2) + "%",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Стоимость: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Прибыль: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Полоса показывает стоимость как долю от цены продажи");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Цена продажи", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Не определено (себестоимость равна нулю)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Вложение должно быть больше нуля." };
if (v.c <= 0) return { state: "error", message: "Годовой денежный поток должен быть больше нуля, иначе вложение никогда не окупится." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + ruPlural(whole, "год", "года", "лет") + ", " + months + " " + ruPlural(months, "месяц", "месяца", "месяцев");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Вложение " + fmtMoney("USD", r.i) + " с " + fmtMoney("USD", r.c) + " возврат каждый год окупается за " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Время окупаемости: " + r.text;
ctx.legendB.textContent = "Показано против 10 лет";
ctx.bar.setAttribute("aria-label", "Полоса показывает время окупаемости против 10 лет");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Годовой денежный поток", fmtMoney("USD", r.c)],
["Окупаемость в годах", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Выберите страну из списка." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Ежемесячный платёж и текущие сбережения не могут быть ниже нуля." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Лет до выхода на пенсию должно быть от 1 до 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Годовой рост должен быть от 0% до 30%." };
var r = v.g / 100 / 12, n = v.y * 12;
var fvPay = (r === 0) ? v.m * n : v.m * ((Math.pow(1 + r, n) - 1) / r);
var fvBal = v.b * Math.pow(1 + r, n);
var total = fvPay + fvBal;
var paidIn = v.m * n + v.b;
return { state: "ok", value: total, country: country, m: v.m, g: v.g, y: v.y,
b: v.b, n: n, paidIn: paidIn, growth: total - paidIn };
},
format: function (r) { return fmtMoney(PENSION_COUNTRIES[r.country].code, r.value); },
render: function (ctx, r) {
var info = PENSION_COUNTRIES[r.country];
var sym = info.code;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(sym, r.value),
sentenceText: "С " + info.name + " , выплачивая " + fmtMoney(sym, r.m) + " в месяц за " + r.y + " " + pluralWord(r.y, "year", "years") + " по " + fmtNum(r.g, 2) + " % годового роста даёт " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Внесено: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Рост: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Полоса показывает внесённые деньги как долю прогнозируемой стоимости");
renderTable(ctx.breakBody, [
["Ежемесячный платёж", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Всего внесено", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Прогнозируемая стоимость", fmtMoney(sym, r.value)],
["Примечание для " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Будущая сумма не может быть ниже нуля." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ставка скидки должна быть от 0% до 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Лет должно быть от 0 до 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " в " + r.y + " " + pluralWord(r.y, "year", "years") + " при ставке скидки " + fmtNum(r.r, 2) + " % в год стоит " + fmtMoney("USD", r.value) + " сегодня."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Приведённая стоимость: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Скидка: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Полоса показывает приведённую стоимость как долю от будущей суммы");
renderTable(ctx.breakBody, [
["Будущая сумма", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Приведённая стоимость", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Первое число (a) равно нулю, поэтому это не квадратное уравнение. Введите значение a, не равное нулю." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Нет вещественных корней: дискриминант равен " + fmtNum(disc, 4) + " , что ниже нуля, поэтому его квадратный корень — не вещественное число, и кривая никогда не пересекает ось x." };
if (disc === 0) {
var root = -v.b / (2 * v.a);
return { state: "ok", value: root, a: v.a, b: v.b, c: v.c, disc: disc,
repeated: true, r1: root, r2: root };
}
var sq = Math.sqrt(disc);
return { state: "ok", value: (-v.b + sq) / (2 * v.a), a: v.a, b: v.b, c: v.c,
disc: disc, repeated: false,
r1: (-v.b + sq) / (2 * v.a), r2: (-v.b - sq) / (2 * v.a) };
},
format: function (r) {
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (повторный корень)";
return "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
},
render: function (ctx, r) {
var sent, resultText;

function term(v, label, first) {
if (v === 0) return first ? "0.00" + label : "";
var s = fmtNum(Math.abs(v), 2) + label;
return first ? (v < 0 ? "\u2212" + s : s) : (v < 0 ? " \u2212 " + s : " + " + s);
}
var eq = term(r.a, "x\u00b2", true) + term(r.b, "x", false) + term(r.c, "", false) + " = 0";
if (r.repeated) {
resultText = "x = " + fmtNum(r.r1, 4) + " (повторный корень)";
sent = "За " + eq + " , дискриминант равен 0, поэтому есть один кратный корень: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + " , x = " + fmtNum(r.r2, 4);
sent = "За " + eq + " , корни — x = " + fmtNum(r.r1, 4) + " и x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Дискриминант: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Показано с ограничением 100";
ctx.bar.setAttribute("aria-label", "Полоса показывает дискриминант, ограниченный 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Корень 1", fmtNum(r.r1, 4)],
["Корень 2", r.repeated ? "Тот же корень (кратный)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Суммы не могут быть ниже нуля." };
if (v.c === 0) return { state: "zero", message: "Вложенная сумма равна нулю, поэтому доходность нельзя посчитать: сумма делится на вложенную сумму, а деление на ноль не имеет ответа." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Вложение " + fmtMoney("USD", r.c) + " и получение " + fmtMoney("USD", r.v) + " — это " + (r.gain >= 0 ? "gain" : "loss") + " из " + fmtMoney("USD", Math.abs(r.gain)) + " , доход " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Получено: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Вложено: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Полоса показывает полученную сумму против большей из двух сумм");
renderTable(ctx.breakBody, [
["Вложенная сумма", fmtMoney("USD", r.c)],
["Полученная сумма", fmtMoney("USD", r.v)],
["Прибыль или убыток", fmtMoney("USD", r.gain)],
["Доходность инвестиций", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Римские цифры охватывают только от 1 до 3,999. Введите число в этом диапазоне." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Это не верная римская цифра, написанная стандартным способом. Используйте буквы I, V, X, L, C, D и M, с правилом вычитания — например, IV для 4, а не IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Введите число от 1 до 3,999 или римскую цифру, используя буквы I, V, X, L, C, D и M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " в виде числа равно " + fmtNum(r.value, 0) + ".";
rows = [["Римская цифра", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " римскими цифрами — " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Римская цифра", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Число: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Показано против 3,999, самого большого римского числа здесь";
ctx.bar.setAttribute("aria-label", "Полоса показывает число против 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Выберите уровень доверия из списка." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Население должно быть не менее 10." };
if (v.pop > 1000000000) return { state: "error", message: "Население должно быть не более 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Погрешность должна быть от 1% до 50%." };
var z = Z_VALUES[conf];
var er = v.e / 100;
var n0 = z * z * 0.25 / (er * er);
var n = n0 / (1 + (n0 - 1) / v.pop);
return { state: "ok", value: Math.ceil(n), pop: v.pop, conf: conf, e: v.e, n0: n0 };
},
format: function (r) { return String(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: String(r.value),
sentenceText: "Опрос " + r.value + " " + pluralWord(r.value, "person", "people") + " из населения " + fmtNum(r.pop, 0) + " чтобы получить " + r.conf + " % уровень доверия при " + fmtNum(r.e, 2) + " % погрешность."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Нужно выборки: " + r.value + " человек";
ctx.legendB.textContent = "Выборка как доля от генеральной совокупности";
ctx.bar.setAttribute("aria-label", "Полоса показывает выборку как долю от генеральной совокупности");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Уровень доверия", r.conf + "%"],
["Погрешность", fmtNum(r.e, 2) + "%"],
["Нескорректированный размер", String(Math.ceil(r.n0))],
["Нужный размер выборки", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "У двух точек одинаковое значение x, поэтому прямая вертикальна, и наклон не определён." };
var m = dy / dx;
return { state: "ok", value: m, x1: v.x1, y1: v.y1, x2: v.x2, y2: v.y2,
dx: dx, dy: dy, b: v.y1 - m * v.x1 };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
var eq = "y = " + fmtNum(r.value, 4) + "x " + (r.b >= 0 ? "+" : "\u2212") + " " + fmtNum(Math.abs(r.b), 4);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Прямая через (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + " ) и (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + " ) имеет наклон " + fmtNum(r.value, 4) + " и уравнение " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Наклон: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Показано против наклона 10";
ctx.bar.setAttribute("aria-label", "Полоса показывает наклон против 10");
renderTable(ctx.breakBody, [
["Точка 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Точка 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
["Rise", fmtNum(r.dy, 2)],
["Run", fmtNum(r.dx, 2)],
["Slope", fmtNum(r.value, 4)],
["Y-intercept", fmtNum(r.b, 4)]
]);
}
};
ENGINES["student-loan"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") {
if (c.state === "empty") return c;
return { state: "limit" };
}
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Сумма кредита не может быть ниже нуля." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Срок кредита должен быть от 1 до 50 лет." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Годовая процентная ставка должна быть от 0% до 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Заём " + fmtMoney("USD", r.p) + " по " + fmtNum(r.r, 2) + " % в год за " + r.y + " " + pluralWord(r.y, "year", "years") + " стоит " + fmtMoney("USD", r.value) + " в месяц."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Сумма кредита: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Проценты: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Полоса показывает сумму кредита как долю от всего уплаченного");
renderTable(ctx.breakBody, [
["Ежемесячный платёж", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Сумма кредита", fmtMoney("USD", r.p)],
["Всего уплачено", fmtMoney("USD", r.total)],
["Все проценты", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["time-card"] = {
computeInputs: function (inputs) {
var days = [["Monday", "mon_in", "mon_out"], ["Tuesday", "tue_in", "tue_out"],
["Wednesday", "wed_in", "wed_out"], ["Thursday", "thu_in", "thu_out"],
["Friday", "fri_in", "fri_out"]];
var parsed = [];
for (var i = 0; i < days.length; i++) {
var label = days[i][0];
var inn = (inputs[days[i][1]] || "").trim();
var out = (inputs[days[i][2]] || "").trim();
if (inn === "" || out === "") return { state: "empty" };
var pin = parseHHMM(inn), pout = parseHHMM(out);
if (!pin) return { state: "error", message: "Введите время прихода " + label + " в виде ЧЧ:ММ, часы от 00 до 23, минуты от 00 до 59." };
if (!pout) return { state: "error", message: "Введите время ухода " + label + " в виде ЧЧ:ММ, часы от 00 до 23, минуты от 00 до 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Неоплачиваемый перерыв должен быть от 0 до 480 минут в день." };
if (rate < 0) return { state: "error", message: "Почасовая ставка оплаты не может быть ниже нуля." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Время ухода должно быть после времени прихода " + day.label + " . Смены, переходящие через полночь, здесь не охвачены." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Перерыв длиннее смены " + day.label + " . Сократите перерыв или проверьте время." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " часов"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " часов",
sentenceText: "На этой неделе: " + fmtNum(r.totalH, 2) + " часов в итоге, включая " + fmtNum(r.overtime, 2) + " часов сверхурочных, по " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Всего часов: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Часы против 40-часовой недели";
ctx.bar.setAttribute("aria-label", "Полоса показывает все часы против 40-часовой недели");
renderTable(ctx.breakBody, r.rows.concat([
["Всего часов", fmtNum(r.totalH, 2)],
["Сверхурочные часы", fmtNum(r.overtime, 2)],
["Почасовая ставка", fmtMoney("USD", r.rate)],
["Вся оплата", fmtMoney("USD", r.pay)]
]));
}
};
ENGINES["time-zone"] = {
computeInputs: function (inputs) {
var dateRaw = (inputs.date || "").trim();
var timeRaw = (inputs.time || "").trim();
var fromTz = (inputs.frm || "").trim();
var toTz = (inputs.to || "").trim();
if (dateRaw === "" || timeRaw === "" || fromTz === "" || toTz === "") return { state: "empty" };
var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateRaw);
if (!dm) return { state: "error", message: "Выберите верную дату." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Такой даты не существует. Выберите настоящую дату." };
if (y < 1900 || y > 2100) return { state: "error", message: "Даты должны быть между 1900 и 2100 годами." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Введите время в виде ЧЧ:ММ, часы от 00 до 23, минуты от 00 до 59 — например, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Этот часовой пояс неизвестен этому браузеру." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Этот часовой пояс неизвестен этому браузеру." };
}
var offFrom = tzOffsetMinutes(fromTz, utc);
var offTo = tzOffsetMinutes(toTz, utc);
var result = ("0" + ((+dstParts.hour) % 24)).slice(-2) + ":" + dstParts.minute;
return { state: "ok", value: result, dateRaw: dateRaw, timeRaw: timeRaw,
fromTz: fromTz, toTz: toTz, srcDate: fmtDayFromParts(srcParts),
dstDate: fmtDayFromParts(dstParts), diff: offTo - offFrom,
hour: (+dstParts.hour) % 24, minute: +dstParts.minute };
},
format: function (r) { return r.value; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.value,
sentenceText: r.timeRaw + " на " + r.srcDate + " в " + r.fromTz + " — " + r.value + " на " + r.dstDate + " в " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Время в " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Время суток в новом поясе";
ctx.bar.setAttribute("aria-label", "Полоса показывает время суток в новом поясе");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Время в " + r.fromTz, r.timeRaw],
["Время в " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Стандартное отклонение не может быть ниже нуля." };
if (v.s === 0) return { state: "zero", message: "Стандартное отклонение равно нулю, поэтому z-показатель нельзя посчитать: сумма делится на стандартное отклонение, а деление на ноль не имеет ответа." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Значение " + fmtNum(r.v, 2) + " со средним " + fmtNum(r.m, 2) + " и стандартное отклонение " + fmtNum(r.s, 2) + " имеет z-показатель " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-показатель: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Показано по шкале от -3 до +3";
ctx.bar.setAttribute("aria-label", "Полоса показывает z-показатель по шкале от -3 до +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Стандартное отклонение", fmtNum(r.s, 2)],
["Отклонение от среднего", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Угловой коэффициент (m)", min: -50, max: 50 },
          { id: "b", label: "Свободный член (b)", min: -50, max: 50 }
        ], "Введите угловой коэффициент и свободный член, выберите знак неравенства — и график появится здесь, без нажатия кнопки.");
        if (!g.ok) return g;
        var m = g.values.m, b = g.values.b;
        var strict = op === "gt" || op === "lt";
        var above = op === "gt" || op === "ge";
        var symbol = op === "gt" ? ">" : op === "ge" ? "\u2265" : op === "lt" ? "<" : "\u2264";
        var slopePart = "";
        if (m === 1) slopePart = "x";
        else if (m === -1) slopePart = "-x";
        else if (m !== 0) slopePart = fmtSci(m) + "x";
        var rhs;
        if (m === 0) rhs = fmtSci(b);
        else if (b === 0) rhs = slopePart;
        else rhs = slopePart + (b > 0 ? " + " + fmtSci(b) : " - " + fmtSci(-b));
        var ineq = "y " + symbol + " " + rhs;
        function side(x, y) { return (y - (m * x + b)) * (above ? 1 : -1); }
        /* Boundary segment clipped to the [-10, 10] box. */
        var cand = [];
        function addCand(x, y) {
          if (x < -10.000001 || x > 10.000001 || y < -10.000001 || y > 10.000001) return;
          x = Math.max(-10, Math.min(10, x)); y = Math.max(-10, Math.min(10, y));
          for (var i = 0; i < cand.length; i++) if (Math.abs(cand[i][0] - x) < 1e-9 && Math.abs(cand[i][1] - y) < 1e-9) return;
          cand.push([x, y]);
        }
        addCand(-10, m * -10 + b); addCand(10, m * 10 + b);
        if (m !== 0) { addCand((-10 - b) / m, -10); addCand((10 - b) / m, 10); }
        var seg = cand.length >= 2 ? [cand[0], cand[1]] : null;
        /* Shade polygon: Sutherland\u2013Hodgman clip of the box against the half-plane. */
        var box = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
        var poly = [];
        for (var i2 = 0; i2 < box.length; i2++) {
          var cur = box[i2], nxt = box[(i2 + 1) % box.length];
          var sc = side(cur[0], cur[1]), sn = side(nxt[0], nxt[1]);
          if (sc >= 0) poly.push(cur);
          if ((sc >= 0 && sn < 0) || (sc < 0 && sn >= 0)) {
            var t = sc / (sc - sn);
            poly.push([cur[0] + (nxt[0] - cur[0]) * t, cur[1] + (nxt[1] - cur[1]) * t]);
          }
        }
        /* Test point: first candidate that is not on the line. */
        var cands = [[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0], [1, 1]];
        var tp = null;
        for (var i3 = 0; i3 < cands.length; i3++) {
          var cx = cands[i3][0], cy = cands[i3][1];
          if (Math.abs(cy - (m * cx + b)) > 1e-9) {
            var lhs = cy, rv = m * cx + b;
            var sat = op === "gt" ? lhs > rv : op === "ge" ? lhs >= rv : op === "lt" ? lhs < rv : lhs <= rv;
            tp = { x: cx, y: cy, rhs: rv, sat: sat };
            break;
          }
        }
        return { state: "ok", value: ineq, ineq: ineq, m: m, b: b, op: op, symbol: symbol, strict: strict,
                 above: above, seg: seg, poly: poly, tp: tp };
      },
      format: function (r) { return r.ineq; },
      render: function (ctx, r) {
        var sideWord = r.above ? "выше" : "ниже";
        var tpText = r.tp
          ? "Проверьте точку (" + r.tp.x + ", " + r.tp.y + "): она даёт " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", что составляет " + (r.tp.sat ? "истинно — значит, заштриховывается сторона, содержащая (" + r.tp.x + ", " + r.tp.y + ") заштрихована." : "ложно — значит, заштриховывается сторона без (" + r.tp.x + ", " + r.tp.y + ") заштрихована.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Заштриховать " + sideWord + " " + (r.strict ? "пунктирная" : "сплошная") + " граничная прямая y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Заштрихованная сторона: " + sideWord + " прямая";
        if (ctx.legendB) ctx.legendB.textContent = "Граница: " + (r.strict ? "пунктирная (точки на прямой не засчитываются)" : "сплошная (точки на прямой засчитываются)");
        renderTable(ctx.breakBody, [
          ["Неравенство (ваш результат)", r.ineq],
          ["Граничная прямая", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "пунктирная, потому что знак строгий" : "сплошная, потому что знак включает равенство")],
          ["Заштрихованная сторона", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " прямая"],
          ["Контрольная точка", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "истинно, поэтому заштрихована её сторона" : "ложно, поэтому заштрихована другая сторона") : "\u2014"],
          ["Угловой коэффициент (m)", fmtSci(r.m)],
          ["Свободный член (b)", fmtSci(r.b)]
        ]);
        var cv = document.getElementById("plot");
        if (cv && cv.getContext) {
          var g2 = cv.getContext("2d");
          var W = cv.width, H = cv.height;
          function px(x) { return (x + 10) / 20 * W; }
          function py(y) { return (1 - (y + 10) / 20) * H; }
          g2.clearRect(0, 0, W, H);
          g2.strokeStyle = "#e3ddcb"; g2.lineWidth = 1;
          for (var gx = -10; gx <= 10; gx += 2) { g2.beginPath(); g2.moveTo(px(gx), 0); g2.lineTo(px(gx), H); g2.stroke(); }
          for (var gy = -10; gy <= 10; gy += 2) { g2.beginPath(); g2.moveTo(0, py(gy)); g2.lineTo(W, py(gy)); g2.stroke(); }
          if (r.poly.length) {
            g2.beginPath();
            r.poly.forEach(function (p, ix) { if (ix === 0) g2.moveTo(px(p[0]), py(p[1])); else g2.lineTo(px(p[0]), py(p[1])); });
            g2.closePath();
            g2.fillStyle = "rgba(26, 110, 84, 0.28)";
            g2.fill();
          }
          g2.strokeStyle = "#8a8266"; g2.lineWidth = 1.5;
          g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke();
          g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke();
          if (r.seg) {
            g2.strokeStyle = "#0D352A"; g2.lineWidth = 2.5;
            g2.setLineDash(r.strict ? [7, 5] : []);
            g2.beginPath(); g2.moveTo(px(r.seg[0][0]), py(r.seg[0][1])); g2.lineTo(px(r.seg[1][0]), py(r.seg[1][1])); g2.stroke();
            g2.setLineDash([]);
          }
          if (r.tp) {
            g2.fillStyle = "#B8860B";
            g2.beginPath(); g2.arc(px(r.tp.x), py(r.tp.y), 5, 0, 2 * Math.PI); g2.fill();
          }
          g2.fillStyle = "#0D352A";
          g2.font = "12px sans-serif";
          g2.fillText("x", W - 14, py(0) - 6);
          g2.fillText("y", px(0) + 6, 14);
        }
      }
    };

    ENGINES["x-axis-reflection"] = {
      compute: function (v) {
        var mode = v.mode || "x";
        if (mode !== "x" && mode !== "y" && mode !== "origin") mode = "x";
        var raw = v.points == null ? "" : String(v.points).trim();
        if (raw === "") return { state: "empty", message: "Введите выше одну или несколько точек — например 3,-2 или несколько, разделённых точками с запятой, например 3,-2; 5,4 — и отражение появится здесь. Кнопку нажимать не нужно." };
        var parts = raw.split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(function (s) { return s !== ""; });
        var orig = [], bad = null;
        for (var i = 0; i < parts.length; i++) {
          var xy = parts[i].split(",");
          if (xy.length !== 2) { bad = parts[i]; break; }
          var x = parseFloat(xy[0]), y = parseFloat(xy[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(xy[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(xy[1]).trim()) || !isFinite(x) || !isFinite(y)) { bad = parts[i]; break; }
          if (Math.abs(x) > 1e6 || Math.abs(y) > 1e6) { bad = parts[i]; break; }
          orig.push([x, y]);
        }
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "» — это не точка, которую может прочитать этот инструмент. Записывайте каждую точку как x,y с числами и разделяйте несколько точек точками с запятой." };
        if (!orig.length) return { state: "empty", message: "Введите выше одну или несколько точек — например 3,-2 — и отражение появится здесь." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "ось x" : mode === "y" ? "ось y" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): координата x остаётся, знак координаты y меняется на противоположный."
          : mode === "y" ? "(x, y) → (−x, y): координата y остаётся, знак координаты x меняется на противоположный."
          : "(x, y) → (−x, −y): знаки обеих координат меняются на противоположные.";
        var extent = 5;
        orig.concat(reflPts).forEach(function (p) { extent = Math.max(extent, Math.ceil(Math.max(Math.abs(p[0]), Math.abs(p[1]))) + 1); });
        return { state: "ok", value: reflPts.map(function (p) { return "(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ")"; }).join("; "),
                 orig: orig, refl: reflPts, mode: mode, modeLabel: modeLabel, rule: rule, extent: extent };
      },
      format: function (r) { return r.value; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.value,
          sentenceText: "Отражено относительно " + r.modeLabel + ": " + r.value + ". Правило таково: " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Зеркальная прямая: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Точки: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") отражённая относительно " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Правило", r.rule]);
        renderTable(ctx.breakBody, rows);
        var cv = document.getElementById("plot");
        if (cv && cv.getContext) {
          var g2 = cv.getContext("2d");
          var W = cv.width, H = cv.height, E = r.extent;
          function px(x) { return (x + E) / (2 * E) * W; }
          function py(y) { return (1 - (y + E) / (2 * E)) * H; }
          g2.clearRect(0, 0, W, H);
          g2.strokeStyle = "#e3ddcb"; g2.lineWidth = 1;
          for (var gx = -E; gx <= E; gx++) { g2.beginPath(); g2.moveTo(px(gx), 0); g2.lineTo(px(gx), H); g2.stroke(); }
          for (var gy = -E; gy <= E; gy++) { g2.beginPath(); g2.moveTo(0, py(gy)); g2.lineTo(W, py(gy)); g2.stroke(); }
          g2.strokeStyle = "#8a8266"; g2.lineWidth = 1.5;
          g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke();
          g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke();
          g2.strokeStyle = "#B8860B"; g2.lineWidth = 2;
          if (r.mode === "x") { g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke(); }
          if (r.mode === "y") { g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke(); }
          g2.setLineDash([4, 4]); g2.strokeStyle = "#8a8266"; g2.lineWidth = 1;
          r.orig.forEach(function (p, ix) {
            g2.beginPath(); g2.moveTo(px(p[0]), py(p[1])); g2.lineTo(px(r.refl[ix][0]), py(r.refl[ix][1])); g2.stroke();
          });
          g2.setLineDash([]);
          r.orig.forEach(function (p) { g2.fillStyle = "#8a8266"; g2.beginPath(); g2.arc(px(p[0]), py(p[1]), 5, 0, 2 * Math.PI); g2.fill(); });
          r.refl.forEach(function (p) { g2.fillStyle = "#1A6E54"; g2.beginPath(); g2.arc(px(p[0]), py(p[1]), 5, 0, 2 * Math.PI); g2.fill(); });
          g2.fillStyle = "#0D352A"; g2.font = "12px sans-serif";
          g2.fillText("серый = оригинал, зелёный = отражение", 8, 16);
        }
      }
    };


