ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "どちらかの日付が実際のカレンダーの日付ではありません。カレンダーの欄から両方の日付を選んでください。" };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "誕生日は1900年以降でなければなりません。もっと後の日付を選んでください。" };
if (asof < dob) return { state: "invalid", message: "誕生日が、測定する日付より後です。誕生日はその日付以前にしてください。" };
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
return r.years + (r.years === 1 ? "年" : "年") + r.months + (r.months === 1 ? "か月" : "か月") + r.days + (r.days === 1 ? "日" : "日");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? "年" : "年") + r.months + (r.months === 1 ? "か月" : "か月") + r.days + (r.days === 1 ? "日" : "日");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "年齢は " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " 日の合計。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "年齢： " + text;
ctx.legendB.textContent = "生きた合計日数： " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "棒グラフ：年齢（年） " + r.years + " 100段階の目盛りで");
renderTable(ctx.breakBody, [
["年齢（あなたの結果）", text],
["合計月数", fmtNum(r.totalMonths, 0)],
["合計週数", fmtNum(r.totalWeeks, 0)],
["合計日数", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "車の価格", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "金利", min: 0, max: 100 }, { id: "years", label: "年単位の期間", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "頭金は車の価格を超えることはできません。頭金を下げるか、価格を上げてください。" };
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
sentenceText: "月々の支払いは " + fmtNum(r.value, 2) + " 借りる場合 " + fmtNum(r.borrowed, 2) +
" （価格が " + fmtNum(r.price, 2) + " 頭金を引いた " + fmtNum(r.deposit, 2) + ") を超えて " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " で " + fmtNum(r.rate, 2) + "% 年間、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "利息の合計： " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "借りた金額： " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：利息の合計 " + fmtNum(r.interest, 2) + " 支払い合計から " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["車の価格", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["借りた金額", fmtNum(r.borrowed, 2)],
["月々の支払い（あなたの結果）", fmtNum(r.value, 2)],
["利息の合計", fmtNum(r.interest, 2)],
["支払い合計（ " + fmtNum(r.years, 0) + " 年", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "身長（センチメートル）は50〜250の間でなければなりません。その範囲の身長を入力してください。" };
if (w < 10 || w > 400) return { state: "invalid", message: "体重（キログラム）は10〜400の間でなければなりません。その範囲の体重を入力してください。" };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "身長（インチ）は20〜100の間でなければなりません。その範囲の身長を入力してください。" };
if (w < 22 || w > 880) return { state: "invalid", message: "体重（ポンド）は22〜880の間でなければなりません。その範囲の体重を入力してください。" };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "健康的な体重" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "BMIは " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI： " + fmtNum(r.value, 1);
ctx.legendB.textContent = "身長に対する健康的な体重： " + fmtNum(r.low, 1) + " へ " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "棒グラフ：BMI " + fmtNum(r.value, 1) + " 40段階の目盛りで");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " において")],
["BMI（あなたの結果）", fmtNum(r.value, 1)],
["Category", r.cat],
["身長に対する健康的な体重の範囲", fmtNum(r.low, 1) + " へ " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "体重（キログラム）", min: 30, max: 300 }, { id: "height", label: "身長（センチメートル）", min: 100, max: 250 }, { id: "age", label: "年齢（年）", min: 10, max: 100 }],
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
sentenceText: "基礎代謝率（BMR）は約 " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR： " + fmtNum(r.value, 0) + " 1日のカロリー";
ctx.legendB.textContent = "軽い活動での1日の必要量： " + fmtNum(Math.round(r.value * 1.375), 0) + " カロリー";
ctx.bar.setAttribute("aria-label", "棒グラフ：BMR " + fmtNum(r.value, 0) + " 3,000段階の目盛りで");
renderTable(ctx.breakBody, [
["安静時のBMR（あなたの結果）", fmtNum(r.value, 0) + " 1日のカロリー"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " 1日のカロリー"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " 1日のカロリー"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " 1日のカロリー"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "体重（キログラム）", min: 30, max: 300 }, { id: "height", label: "身長（センチメートル）", min: 100, max: 250 }, { id: "age", label: "年齢（年）", min: 10, max: 100 }],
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
sentenceText: "1日の必要カロリー（TDEE）は約 " + fmtNum(r.value, 0) + " 1日のカロリー。それは安静時の消費 " +
fmtNum(r.bmr, 0) + " カロリーに活動係数 " + r.act + "。目安にすぎず、食事プランではありません。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "1日のカロリー（TDEE）： " + fmtNum(r.value, 0);
ctx.legendB.textContent = "安静時の消費（BMR）： " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "棒グラフ：1日のカロリー " + fmtNum(r.value, 0) + " 4,000段階の目盛りで");
renderTable(ctx.breakBody, [
["安静時の消費（BMR）", fmtNum(r.bmr, 0) + " 1日のカロリー"],
["活動係数", String(r.act)],
["1日のカロリー、TDEE（あなたの結果）", fmtNum(r.value, 0) + " 1日のカロリー"],
["週に約0.5キログラム痩せるには", fmtNum(r.value - 500, 0) + " 1日のカロリー"],
["ゆっくり体重を増やすには", fmtNum(r.value + 500, 0) + " 1日のカロリー"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "開始金額", min: 0 }, { id: "rate", label: "年利", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " に増えます " + fmtNum(r.value, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" で " + fmtNum(r.rate, 2) + "% 年間、複利は " + (r.n === 1 ? "年1回" : r.n + " 年に ") + "、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "得られる利息： " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "開始金額： " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：得られる利息 " + fmtNum(r.interest, 2) + " 将来価値から " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["開始金額", fmtNum(r.principal, 2)],
["得られる利息", fmtNum(r.interest, 2)],
["将来価値（あなたの結果）", fmtNum(r.value, 2)],
["実効年利", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "どちらかの日付が実際のカレンダーの日付ではありません。カレンダーの欄から両方の日付を選んでください。" };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "両方の日付は1900年から2100年の間でなければなりません。その範囲内の日付を選んでください。" };
}
var g = readNums(v, [{ id: "days", label: "日数", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + "日"; },
render: function (ctx, r) {
var betweenText = r.value + "日";
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " 日前 " : fmtNum(r.days, 0) + " 日後 ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "あります " + betweenText + " の間 " + fmtDateLong(r.start) + " と " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " は " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "日付の間の日数： " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "棒グラフ： " + betweenText + " 1年間の目盛りで");
renderTable(ctx.breakBody, [
["2つの日付の間の日数（あなたの結果）", betweenText],
[fmtNum(r.days, 0) + " 日後 " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " 日前 " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "セール価格は " + fmtNum(r.value, 2) + " 貯蓄した後 " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% 引き（価格 " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "セール価格： " + fmtNum(r.value, 2);
ctx.legendB.textContent = "節約額： " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：セール価格 " + fmtNum(r.value, 2) + " 定価から " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["定価", fmtNum(r.price, 2)],
["割引（" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["節約額", fmtNum(r.saved, 2)],
["セール価格（あなたの結果）", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "最初の分子", min: -LIMIT, max: LIMIT }, { id: "d1", label: "最初の分母", min: -LIMIT, max: LIMIT }, { id: "n2", label: "2番目の分子", min: -LIMIT, max: LIMIT }, { id: "d2", label: "2番目の分母", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "分数の分母は0にできません。0の分母を別の数字に変えてください。" };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "分数は、分子と分母が整数でなければなりません。整数を入力してください。たとえば、2分の1です。" };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "0に相当する分数で割ることはできません。2番目の分数を0でないものに変えてください。" };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " （約 " + fmtNum(r.value, 2) + " 小数で）。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "答え： " + frac;
ctx.legendB.textContent = "小数で： " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：答え " + frac + " 1に対する割合として");
renderTable(ctx.breakBody, [
["最初の分数", r.n1 + "/" + r.d1],
["2番目の分数", r.n2 + "/" + r.d2],
["分数での答え（あなたの結果）", frac],
["小数での答え", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "所得税は " + fmtMoney("AUD", r.value) + " 年間の給与 " + fmtMoney("AUD", r.salary) +
"、控除や相殺は申告されていません。メディケア負担金は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "非課税基準額：A$18,200";
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("AUD", r.value) + " 給与から " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("AUD", r.salary)],
["非課税基準額", "A$18,200"],
["所得税（あなたの結果）", fmtMoney("AUD", r.value)],
["月あたりの所得税", fmtMoney("AUD", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "連邦所得税は " + fmtMoney("CAD", r.value) + " 年間の給与 " + fmtMoney("CAD", r.salary) +
"、基本個人控除額の控除 " + fmtMoney("CAD", r.credit) + "。州税は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "連邦所得税： " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "基本個人控除額： " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "棒グラフ：連邦所得税 " + fmtMoney("CAD", r.value) + " 給与から " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("CAD", r.salary)],
["控除前の税率帯の税金", fmtMoney("CAD", r.gross)],
["基本個人控除額", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["連邦所得税（あなたの結果）", fmtMoney("CAD", r.value)],
["月あたりの連邦税", fmtMoney("CAD", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }, { id: "code", label: "税コード番号", min: 0, max: 9999 }],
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
sentenceText: "所得税は " + fmtMoney("GBP", r.value) + " 年間の給与 " + fmtMoney("GBP", r.salary) +
"、個人控除額 " + fmtMoney("GBP", r.pa) + " 税コード " + fmtNum(r.code, 0) + "L。国民保険は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "所得税： " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "課税所得： " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "棒グラフ：所得税 " + fmtMoney("GBP", r.value) + " 給与から " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("GBP", r.salary)],
["個人控除額", "\u2212" + fmtMoney("GBP", r.pa)],
["課税所得", fmtMoney("GBP", r.taxable)],
["所得税（あなたの結果）", fmtMoney("GBP", r.value)],
["月あたりの所得税", fmtMoney("GBP", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "連邦所得税は " + fmtMoney("USD", r.value) + " 年間の給与 " + fmtMoney("USD", r.salary) +
"、後で " + fmtMoney("USD", r.ded) + " 標準控除。州税とFICAは含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "連邦所得税： " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "課税所得： " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "棒グラフ：連邦所得税 " + fmtMoney("USD", r.value) + " 給与から " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("USD", r.salary)],
["標準控除", "\u2212" + fmtMoney("USD", r.ded)],
["課税所得", fmtMoney("USD", r.taxable)],
["連邦所得税（あなたの結果）", fmtMoney("USD", r.value)],
["月あたりの連邦税", fmtMoney("USD", r.monthly)],
["実効税率", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "名目の年利", min: 0, max: 100 }],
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
sentenceText: "年間の利回り（APY）は " + fmtPct(r.value) + " 名目金利の場合 " + fmtNum(r.rate, 2) +
"% 年間、複利は " + (r.n === 1 ? "年1回" : r.n + " 年に ") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY： " + fmtPct(r.value);
ctx.legendB.textContent = "名目金利： " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "棒グラフ：年間の利回り " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["名目の年利", fmtPct(r.rate)],
["年間の複利回数", String(r.n)],
["年間の利回り、APY（あなたの結果）", fmtPct(r.value)],
["100が1年間でどれだけ増えるか", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ローン金額", min: 0 }, { id: "rate", label: "金利", min: 0, max: 100 }, { id: "years", label: "年単位の期間", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "月々の支払いは " + fmtNum(r.value, 2) + " ローンの場合 " + fmtNum(r.loan, 2) +
" を超えて " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " で " + fmtNum(r.rate, 2) + "% 年間、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "利息の合計： " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "借りた金額： " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：利息の合計 " + fmtNum(r.interest, 2) + " 支払い合計から " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["借りた金額", fmtNum(r.loan, 2)],
["月々の支払い（あなたの結果）", fmtNum(r.value, 2)],
["利息の合計", fmtNum(r.interest, 2)],
["支払い合計（ " + fmtNum(r.years, 0) + " 年", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ローン金額", min: 0 }, { id: "rate", label: "金利", min: 0, max: 100 }, { id: "years", label: "年単位の期間", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "月々の支払いは " + fmtMoney(cur, r.value) + " ローンの場合 " + fmtMoney(cur, r.loan) +
" を超えて " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " で " + fmtNum(r.rate, 2) + "% 年間。"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "利息の合計： " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "棒グラフ：利息の合計 " + fmtMoney(cur, r.interest) + " 支払い合計から " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["ローン金額", fmtMoney(cur, r.loan)],
["月々の支払い（あなたの結果）", fmtMoney(cur, r.value)],
["利息の合計", fmtMoney(cur, r.interest)],
["支払い合計（ " + fmtNum(r.years, 0) + " 年", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " 増加" : (r.value < 0 ? " 減少" : " 変化なし");
return (r.value >= 0 ? "＋" + fmtPct(r.value) : fmtPct(r.value).replace("-", "−")) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "増加" : (r.value < 0 ? "減少" : "変化なし");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "から " + fmtNum(r.a, 2) + " へ " + fmtNum(r.b, 2) + " は " + word + " の " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "新しい値： " + fmtNum(r.b, 2);
ctx.legendB.textContent = "2つの値のうち大きい方に対して測ります";
ctx.bar.setAttribute("aria-label", "棒グラフ：新しい値 " + fmtNum(r.b, 2) + " 古い値に対して " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["古い値", fmtNum(r.a, 2)],
["新しい値", fmtNum(r.b, 2)],
["差額（" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["変化（あなたの結果）", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% の " + fmtNum(r.b, 2) + " は " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "結果： " + fmtNum(part, 2);
ctx.legendB.textContent = "残り： " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ： " + fmtNum(part, 2) + " のうち " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1%の " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10%の " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% の " + fmtNum(r.b, 2) + " （あなたの結果）", fmtNum(part, 2)],
["残り（" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["整数", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "現在の貯蓄", min: 0 }, { id: "monthly", label: "月々の節約額", min: 0 }, { id: "rate", label: "期待する年間の成長率", min: 0, max: 100 }, { id: "years", label: "定年までの年数", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "貯蓄は " + fmtNum(r.value, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" 年利の場合 " + fmtNum(r.rate, 2) + "% 年間で、節約額は " + fmtNum(r.monthly, 2) +
" か月、自分の通貨で計算します。成長率は自分の想定であり、約束ではありません。"
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "成長： " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "支払う金額： " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：成長 " + fmtNum(r.growth, 2) + " 予測される資金から " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["現在の貯蓄", fmtNum(r.current, 2)],
["月々の節約額", fmtNum(r.monthly, 2)],
["支払う合計", fmtNum(r.paid, 2)],
["成長率 " + fmtNum(r.rate, 2) + "% 年間", fmtNum(r.growth, 2)],
["予測される資金（あなたの結果）", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }, { id: "hours", label: "週あたりの時間", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "1年間に働いた週数", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "時給は " + fmtNum(r.value, 2) + " 年収の場合 " + fmtNum(r.salary, 2) +
" で " + fmtNum(r.hours, 0) + " 週あたりの時間 " + fmtNum(r.weeks, 0) + " 週あたりの年間、自分の通貨で計算します。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "時給： " + fmtNum(r.value, 2);
ctx.legendB.textContent = "1年間の時間： " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "棒グラフ：時給 " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["年収", fmtNum(r.salary, 2)],
["週あたりの時間", fmtNum(r.hours, 0)],
["年間の週数", fmtNum(r.weeks, 0)],
["1年間の時間", fmtNum(r.hoursYear, 0)],
["時給（あなたの結果）", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "税金前の価格", min: 0 }, { id: "rate", label: "消費税率", min: 0, max: 100 }],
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
sentenceText: "支払う合計は " + fmtNum(r.value, 2) + "：価格は " + fmtNum(r.price, 2) + " プラス、消費税 " +
fmtNum(r.tax, 2) + " で " + fmtNum(r.rate, 2) + "%、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "消費税： " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "税金前の価格： " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：消費税 " + fmtNum(r.tax, 2) + " 合計から " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["税金前の価格", fmtNum(r.price, 2)],
["消費税率", fmtNum(r.rate, 2) + "%"],
["消費税", fmtNum(r.tax, 2)],
["支払う合計（あなたの結果）", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "目標金額", min: 0, allowZero: false }, { id: "years", label: "貯蓄する年数", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "年利", min: 0, max: 100 }],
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
sentenceText: "貯める " + fmtNum(r.value, 2) + " か月あたり、 " + fmtNum(r.months, 0) + " か月で達成する " +
fmtNum(r.target, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " で " + fmtNum(r.rate, 2) + "% 年間、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "支払う金額： " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "利息の追加： " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：支払う金額 " + fmtNum(r.paid, 2) + " 目標から " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["目標金額", fmtNum(r.target, 2)],
["月々の節約額（あなたの結果）", fmtNum(r.value, 2)],
["貯蓄の月数", fmtNum(r.months, 0)],
["支払う合計", fmtNum(r.paid, 2)],
["途中で得られる利息", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "その計算は長すぎます。200文字未満にしてください。" };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "その計算はできません。" + (e && e.message ? e.message : "かっこと記号を確認してください。") + "角度は度数法で、%はパーセントを意味します（50%は0.5です）。" };
}
if (!isFinite(value)) return { state: "invalid", message: "その計算は大きすぎて数字として表示できません。もっと小さな数字を試してください。" };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + "。角度は度数法で、答えは小数第10位で四捨五入します。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "答え： " + fmtSci(r.value);
ctx.legendB.textContent = "合計： " + r.expr;
ctx.bar.setAttribute("aria-label", "棒グラフ：答え " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["答え（あなたの結果）", fmtSci(r.value)],
["小数第2位までの答え", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "開始金額", min: 0 }, { id: "rate", label: "年利", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "合計は " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " プラス " + fmtNum(r.interest, 2) +
" の単利は " + fmtNum(r.rate, 2) + "% 年間で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "得られる利息： " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "開始金額： " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：利息 " + fmtNum(r.interest, 2) + " 合計から " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["開始金額", fmtNum(r.principal, 2)],
["単利", fmtNum(r.interest, 2)],
["合計金額（あなたの結果）", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "標準偏差には少なくとも2つの数値が必要です。2つ以上の数値をカンマで区切って入力してください。" };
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
sentenceText: "あなたの標準偏差 " + r.nums.length + " 数値は " + fmtNum(r.value, 4) +
" （母集団の標準偏差、平均 " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "標準偏差： " + fmtNum(r.value, 4);
ctx.legendB.textContent = "平均： " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "棒グラフ：標準偏差 " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["数値の数", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["標準偏差（あなたの結果）", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("AUD", r.value) + " 年間（" + fmtMoney("AUD", r.monthly) +
" か月） 給与 " + fmtMoney("AUD", r.salary) + " 所得税とメディケア負担金の後。雇用主はさらに " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "税金と負担金の差し引き： " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("AUD", r.value) + " 給与から " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("AUD", r.salary)],
["所得税", "\u2212" + fmtMoney("AUD", r.tax)],
["メディケア負担金（2%）", "\u2212" + fmtMoney("AUD", r.levy)],
["年あたりの手取り（あなたの結果）", fmtMoney("AUD", r.value)],
["月あたりの手取り", fmtMoney("AUD", r.monthly)],
["雇用主が支払うスーパー（12%、上乗せ）", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("CAD", r.value) + " 年間（" + fmtMoney("CAD", r.monthly) +
" か月） 給与 " + fmtMoney("CAD", r.salary) + " 連邦所得税、CPP、EIの後。州税は含まれていません。ケベック州は対象外です。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "連邦税、CPP、EIの差し引き： " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("CAD", r.value) + " 給与から " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("CAD", r.salary)],
["連邦所得税", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2（2番目の追加拠出）", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["雇用保険 (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["年あたりの手取り（あなたの結果）", fmtMoney("CAD", r.value)],
["月あたりの手取り", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }, { id: "code", label: "税コード番号", min: 0, max: 9999 }],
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
sentenceText: "手取りは " + fmtMoney("GBP", r.value) + " 年間（" + fmtMoney("GBP", r.monthly) +
" か月） 給与 " + fmtMoney("GBP", r.salary) + " 所得税と国民保険の後、税コード " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "税金と国民保険の差し引き： " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("GBP", r.value) + " 給与から " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("GBP", r.salary)],
["所得税", "\u2212" + fmtMoney("GBP", r.tax)],
["国民保険（第1種）", "\u2212" + fmtMoney("GBP", r.ni)],
["年あたりの手取り（あなたの結果）", fmtMoney("GBP", r.value)],
["月あたりの手取り", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "年収", min: 0 }],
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
sentenceText: "手取りは " + fmtMoney("USD", r.value) + " 年間（" + fmtMoney("USD", r.monthly) +
" か月） 給与 " + fmtMoney("USD", r.salary) + " 連邦所得税とFICAの後。州税は含まれていません。"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "手取り： " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "税金とFICAの差し引き： " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：手取り " + fmtMoney("USD", r.value) + " 給与から " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["総給与", fmtMoney("USD", r.salary)],
["連邦所得税", "\u2212" + fmtMoney("USD", r.fed)],
["社会保障税（6.2%）", "\u2212" + fmtMoney("USD", r.fica.ss)],
["メディケア（1.45%に、該当する場合は追加の0.9%）", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["年あたりの手取り（あなたの結果）", fmtMoney("USD", r.value)],
["月あたりの手取り", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "どちらかの時刻が有効ではありません。時間は0〜23、分は0〜59です。" };
var g = readNums(v, [{ id: "hours", label: "加えるか引く時間", min: 0, max: 23 }, { id: "minutes", label: "加えるか引く分数", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "マイナス " : "プラス ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "の間の時間 " + fmtClock(r.start) + " と " + fmtClock(r.end) + " は " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " は " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "2つの時刻の間の時間： " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "棒グラフ： " + durText + " 1日全体のうち");
renderTable(ctx.breakBody, [
["2つの時刻の間の時間（あなたの結果）", durText],
[fmtClock(r.start) + " プラス " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " マイナス " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "請求書の合計", min: 0 }, { id: "tip", label: "チップの割合", min: 0, max: 100 }, { id: "people", label: "人数", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "各 " + fmtNum(r.people, 0) + " 人が支払う " + fmtNum(r.value, 2) + "：請求書は " + fmtNum(r.bill, 2) +
" プラス、チップ " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%）は " + fmtNum(r.total, 2) + " の合計、自分の通貨で計算します。"
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "各人が支払う額： " + fmtNum(r.value, 2);
ctx.legendB.textContent = "チップ： " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：チップ " + fmtNum(r.tipAmt, 2) + " 合計から " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["チップ（" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["支払う合計", fmtNum(r.total, 2)],
["人数", fmtNum(r.people, 0)],
["各人が支払う額（あなたの結果）", fmtNum(r.value, 2)],
["1人あたりのチップ", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT率", min: 0, max: 100 }],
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
? "VATなしの価格は " + fmtNum(r.net, 2) + "：中のVATは " + fmtNum(r.gross, 2) + " で " + fmtNum(r.rate, 2) + "% は " + fmtNum(r.vat, 2) + "."
: "VAT込みの価格は " + fmtNum(r.gross, 2) + "：VATは " + fmtNum(r.vat, 2) + " で " + fmtNum(r.rate, 2) + "% に対して " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT： " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "税抜き価格： " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：VAT " + fmtNum(r.vat, 2) + " 税込み価格から " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["税抜き価格（VATなし）", fmtNum(r.net, 2)],
["VATは " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["税込み価格（VAT込み）", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " は " + fmtPct(r.value) + " の " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "部分： " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "全体の残り： " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ： " + fmtNum(r.a, 2) + " として " + fmtPct(r.value) + " の " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["整数", fmtNum(r.b, 2)],
["割合（あなたの結果）", fmtPct(r.value)],
["全体の残り（" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "株式数", min: 0, allowZero: false }, { id: "price", label: "株価", min: 0, allowZero: false }, { id: "div", label: "1株あたりの年間配当", min: 0 }, { id: "divgrowth", label: "年間配当成長率", min: -90, max: 100 }, { id: "pricegrowth", label: "年間株価成長率", min: -90, max: 100 }, { id: "years", label: "年数", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "配当税率", min: 0, max: 100 }],
          "株式数、価格、配当、年数を入力すると、予測がここに表示されます \u2014 ボタンを押す必要はありません。");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "「年数」は整数の年でなければなりません。ここの配当は年に一度支払われるためです。整数を入力してください。" };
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
          sentenceText: fmtNum(r.startShares, 2) + " 株を " + fmtNum(r.startValue, 2) + " で買うと、価値は " + fmtNum(r.value, 2) +
            "（期間 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "年", "年") + " 年）、その過程で " + fmtNum(r.totalDiv, 2) +
            " の税引後配当を、あなたの通貨で支払います。配当と価格はあなた自身の想定であり、約束ではありません。"
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "価値の増加：" + fmtNum(growth, 2);
        ctx.legendB.textContent = "開始価値：" + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "価値の増加 " + fmtNum(growth, 2) + " を最終価値 " + fmtNum(r.value, 2));
        var rows = [
          ["開始価値（" + fmtNum(r.startShares, 2) + " 株、" + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["受け取った配当の合計（税引後）", fmtNum(r.totalDiv, 2)],
          ["終了時の株式数", fmtNum(r.endShares, 2)],
          ["終了時の株価", fmtNum(r.endPrice, 2)],
          ["最終ポートフォリオ価値（あなたの結果）", fmtNum(r.value, 2)],
          ["最終年の配当収入（税引前）", fmtNum(r.finalYearDiv, 2)],
          ["取得原価利回り（最終年の配当 \u00F7 開始価値）", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["" + row.year + "年目の配当（税引後）", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "1株あたりの年間配当", min: 0 }, { id: "price", label: "株価", min: 0, allowZero: false }],
          "1株あたりの年間配当と株価を入力すると、利回りがここに表示されます \u2014 ボタンを押す必要はありません。");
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
          sentenceText: "配当 " + fmtNum(r.div, 2) + "、株価 " + fmtNum(r.price, 2) +
            " の株式の配当利回りは " + fmtPct(r.value) + " です。100株なら年間 " + fmtNum(r.yearly100, 2) +
            "、月あたり約 " + fmtNum(r.monthly100, 2) + " を、あなたの通貨で支払います。"
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "配当利回り：" + fmtPct(r.value);
        ctx.legendB.textContent = "株価：" + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "配当利回り " + fmtPct(r.value) + " を10%までのスケールで示すバー");
        var rows = [
          ["1株あたりの年間配当", fmtNum(r.div, 2)],
          ["株価", fmtNum(r.price, 2)],
          ["配当利回り（あなたの結果）", fmtPct(r.value)],
          ["100株からの年間配当", fmtNum(r.yearly100, 2)],
          ["100株からの平均月収", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["利回り " + target + "%に必要な1株あたり配当（この価格）", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "配当額", min: 0, allowZero: false }],
          "配当額を入力し、国と税率を選ぶと、税がここに表示されます \u2014 ボタンを押す必要はありません。");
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
            sentenceText: "米国の連邦税：配当 " + fmtNum(r.amount, 2) + " " + (r.qualified ? "適格" : "非適格") +
              "、税率 " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? "、さらに3.8%の純投資所得税" : "") +
              " で、税は " + fmtNum(r.tax, 2) + "、税引後の残りは " + fmtNum(r.after, 2) + "、米ドル建てです。州税は含まれていません。"
          });
          rows = [
            ["配当額", fmtNum(r.amount, 2)],
            ["配当の種類", r.qualified ? "適格" : "非適格"],
            ["あなたが選んだ連邦税率", fmtPct(r.rate)],
            ["その税率での連邦税", fmtNum(r.amount * r.rate / 100, 2)],
            ["純投資所得税（3.8%）", fmtNum(r.niit, 2)],
            ["連邦税の合計（あなたの結果）", fmtNum(r.tax, 2)],
            ["税引後の配当", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "カナダの連邦税：配当 " + fmtNum(r.amount, 2) + " " + (r.eligible ? "適格" : "非適格") +
              "、連邦限界税率 " + fmtNum(r.crate, 2) + "%で、税は " + fmtNum(r.tax, 2) +
              "（連邦配当税額控除の後）、税引後の残りは " + fmtNum(r.after, 2) + "、カナダドル建てです。州税と州の控除は含まれていません。"
          });
          rows = [
            ["配当額", fmtNum(r.amount, 2)],
            ["配当の種類", r.eligible ? "適格" : "非適格"],
            ["グロスアップ額（課税対象）", fmtNum(r.taxable, 2)],
            ["控除前の連邦税", fmtNum(r.fed, 2)],
            ["連邦配当税額控除", "\u2212" + fmtNum(r.credit, 2)],
            ["純連邦税（あなたの結果）", fmtNum(r.tax, 2)],
            ["連邦税引後の配当", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "税：" + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "あなたの手元に残る額：" + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "税 " + fmtNum(r.tax, 2) + " を配当 " + fmtNum(r.amount, 2));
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
          { id: "price", label: "ボート価格", min: 0, allowZero: false },
          { id: "down", label: "頭金", min: 0 },
          { id: "years", label: "借入期間（年）", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "金利（APR）", min: 0, max: 40 }
        ], "ボート価格、頭金、期間、金利を入力すると、毎月の支払額がここに表示されます — ボタンを押す必要はありません。");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "「借入期間（年）」は5や10のような整数の年数で入力してください。整数を入力してください。" };
        if (down >= price) return { state: "invalid", message: "頭金はボート価格より少なくなければ、借りるものが残りません。もう少し少ない頭金を入力してください。" };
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
          sentenceText: "" + fmtNum(r.loan, 2) + "を" + r.years + pluralWord(r.years, "年で借りると、金利", "年で借りると、金利") + "" + fmtNum(r.apr, 2) + "%で、毎月の支払額は" + fmtNum(r.value, 2) + "です。利息だけでも" + fmtNum(r.totalInterest, 2) + "になり、頭金を含む総額は" + fmtNum(r.totalCost, 2) + "です。"
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "利息：" + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "返済済み：" + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "利息が貸し手への支払総額の" + fmtNum(ipct, 1) + "パーセントであることを示すバー");
        var rows = [
          ["ボート価格", fmtNum(r.price, 2)],
          ["頭金", fmtNum(r.down, 2)],
          ["借入額", fmtNum(r.loan, 2)],
          ["毎月の支払額（あなたの結果）", fmtNum(r.value, 2)],
          ["ローン期間中の利息総額", fmtNum(r.totalInterest, 2)],
          ["支払総額", fmtNum(r.totalPayments, 2)],
          ["頭金を含む総コスト", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["年次残高 " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "購入金額", min: 0, allowZero: false },
          { id: "rate", label: "金利", min: 0, max: 20 },
          { id: "years", label: "保有年数", min: 0, allowZero: false, max: 30 }
        ], "シリーズを選び、金額、金利、保有期間を入力すると、価値がここに表示されます — ボタンを押す必要はありません。");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "「保有年数」は0.5年単位（0.5、1、1.5、2 …）で入力してください。貯蓄債券の利息は6か月ごとに加算されるためです。調整してください。" };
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
        var name = r.series === "ee" ? " Series EE" : " Series I";
        var sentence = "" + fmtNum(r.amount, 2) + "" + name + "債券は、金利" + fmtNum(r.rate, 2) + "%で、" + fmtNum(r.value, 2) + "（" + fmtSci(r.years) + pluralWord(r.years, "年後）になり、", "年後）になり、") + "そのうち" + fmtNum(r.interest, 2) + "が利息です。";
        if (r.guaranteed) sentence += " この金額には、シリーズEE債券が20年後に購入価格の少なくとも2倍の価値になるという財務省の保証が適用されています。金利だけではそこまで届かないためです。";
        if (r.penalty > 0) sentence += " 5年未満で換金すると、最後の3か月分の利息が差し引かれ、" + fmtNum(r.redeem, 2) + "になります。";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "得られる利息：" + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "あなたの投資額：" + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "利息が債券価値の" + fmtNum(ipct, 1) + "パーセントであることを示すバー");
        var rows = [
          ["債券シリーズ", name],
          ["購入金額", fmtNum(r.amount, 2)],
          ["使用した金利", fmtNum(r.rate, 2) + "%"],
          ["保有年数", fmtSci(r.years)],
          ["得た利息", fmtNum(r.interest, 2)],
          ["現在の価値（あなたの結果）", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20年で2倍保証の適用", "はい — 価値は次に引き上げられました：" + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["今日換金した場合の価値（3か月分の利息は没収）", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "住宅価格", min: 0, allowZero: false },
          { id: "down", label: "頭金", min: 0 },
          { id: "income", label: "自営業収入（2年平均）", min: 0, allowZero: false },
          { id: "debts", label: "毎月の負債", min: 0 },
          { id: "rate", label: "金利", min: 0, max: 30 },
          { id: "years", label: "借入期間（年）", min: 0, allowZero: false, max: 40 }
        ], "住宅価格、頭金、平均自営業収入、負債、金利、期間を入力すると、支払額と比率がここに表示されます — ボタンを押す必要はありません。");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "「借入期間（年）」は15や30のような整数の年数で入力してください。整数を入力してください。" };
        if (down >= price) return { state: "invalid", message: "頭金は住宅価格より少なくなければ、借りるものが残りません。もう少し少ない頭金を入力してください。" };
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
          ? "この支払額は、貸し手が一般的に使う28/43ガイドラインの範囲内です。"
          : "この支払額は、貸し手が一般的に使う28/43ガイドラインを上回っています — これらの数値では、ガイドライン内の最大の支払額は" + fmtNum(r.maxPmt, 2) + "で、これにより頭金と合わせておよそ" + fmtNum(r.maxPrice, 2) + "の住宅が対象になります。";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "" + fmtNum(r.loan, 2) + "に対する支払額は、金利" + fmtNum(r.rate, 2) + "%、" + r.years + "年で、毎月の支払額は" + fmtNum(r.value, 2) + "です。平均月収" + fmtNum(r.mi, 2) + "に対して、フロントエンド比率は" + fmtNum(r.front, 2) + "%、バックエンド比率は" + fmtNum(r.back, 2) + "%。 " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "バックエンド比率：" + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "一般的なガイドライン上限：43%";
        ctx.bar.setAttribute("aria-label", "バックエンド比率" + fmtNum(r.back, 2) + "パーセント（ガイドライン上限43パーセントとの比較）を示すバー");
        renderTable(ctx.breakBody, [
          ["住宅価格", fmtNum(r.price, 2)],
          ["頭金", fmtNum(r.down, 2)],
          ["借入額", fmtNum(r.loan, 2)],
          ["毎月の支払額（あなたの結果）", fmtNum(r.value, 2)],
          ["平均月収（2年平均 ÷ 12）", fmtNum(r.mi, 2)],
          ["フロントエンド比率（支払額のみ）", fmtNum(r.front, 2) + "%"],
          ["バックエンド比率（支払額＋負債）", fmtNum(r.back, 2) + "%"],
          ["28/43ガイドライン内の最大の支払額", fmtNum(r.maxPmt, 2)],
          ["ガイドライン内で最も高額な住宅（あなたの頭金を含む）", fmtNum(r.maxPrice, 2)],
          ["28/43ガイドラインの範囲内ですか？", r.within ? "はい" : "いいえ"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "上に式を入力してください — 例：36/48、7/4、12:18、2x+3x — すると、最も簡単な形がここに表示されます。まず式の種類を選んでください。" };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる分数ではありません。36/48のように、整数を使った分子/分母の形で入力してください。" };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "分数の分母を0にすることはできません — 0で割る計算には答えがありません。分母の数を変更してください。" };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("" + Math.abs(num) + "と" + den + "の最大公約数は" + d + "です。");
          if (d > 1) steps.push("分子と分母を" + d + "で割ります：" + num + " \u00F7 " + d + " = " + rn + "、" + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("分子と分母には1より大きい公約数がありません。そのため、この分数はすでに最も簡単な形です。");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "分数";
          } else {
            kindLabel = "帯分数";
            if (rd === 1) { result = String(rn); steps.push("分母は分子を割り切れるため、答えは整数の" + rn + "です。"); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("分子は分母より小さいため、そのまま真分数になります：" + result + "です。"); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("" + rn + "を" + rd + "で割ると、商は" + whole + "で、余りは" + rem + "となり、帯分数は" + result + "です。");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる比率ではありません。12:18のように、a:bの形で入力してください。" };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる比率ではありません。a:bの両側は12:18のような数でなければなりません。" };
          if (b === 0) return { state: "invalid", message: "比率の2番目の数を0にすることはできません。変更してください。" };
          if (a < 0 || b < 0) return { state: "invalid", message: "この比率ツールは正の数で動作します。マイナス記号を削除してください。" };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("小数点を消すために、両側に" + scale + "を掛けます：" + ai + ":" + bi + ".");
          steps.push("" + ai + "と" + bi + "の最大公約数は" + g2 + "です。");
          if (g2 > 1) steps.push("両側を" + g2 + "で割ります：" + ai + " \u00F7 " + g2 + " = " + (ai / g2) + "、" + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "比率";
        } else {
          kindLabel = "代数";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる代数分数ではありません。6x/9のように、整数の上に項がある形で入力してください。" };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "分数の分母を0にすることはできません。変更してください。" };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "このツールは整数の係数を簡単にします。変数の前に整数を使ってください。" };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("" + ci + "と" + dn + "の最大公約数は" + gg + "です。");
            if (gg > 1) steps.push("係数と分母を" + gg + "で割ります：" + ci + " \u00F7 " + gg + " = " + (ci / gg) + "、" + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる式ではありません。2x+3xや10x-4xのような項を使ってください。" };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "”はこのツールで読み取れる式ではありません。2x+3x、10x-4x、3x+2yのような簡単な項を使ってください — 項ごとに変数は1つ、括弧や累乗はなしです。" };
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
            steps.push("同類項をまとめます — 変数部分がまったく同じ項です。");
            steps.push("各グループ内の係数を足し、変数部分はそのままにします。");
            if (keys.length < combined) steps.push("合計がゼロになるグループは完全になくなります。");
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
          sentenceText: r.typed + "を簡単にすると" + r.result + "になります。以下の手順で、どのようにしてその形になるかが正確に示されます — 丸めたり隠したりしている部分はありません。"
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "簡単にすると：" + r.result;
        ctx.legendB.textContent = "入力した式：" + r.typed;
        ctx.bar.setAttribute("aria-label", "最も簡単な結果" + r.result);
        var rows = r.steps.map(function (s, ix) { return ["手順" + (ix + 1), s]; });
        rows.push([r.kindLabel + "（最も簡単な形、あなたの結果）", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };



ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "開始金額", min: 0 }, { id: "contribution", label: "年間の積立", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "想定年間指数リターン", min: -100, max: 100 }, { id: "cap", label: "Cap", min: 0, max: 100 }, { id: "floor", label: "Floor", min: 0, max: 100 }, { id: "participation", label: "参加率", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, 年 and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "フロアはキャップより上にできません。フロアを下げるかキャップを上げると、試算がここに表示されます。" };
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
          sentenceText: "付与率 " + fmtPct(r.credited) + " 年間、" + fmtNum(r.principal, 2) + " に加えて " + fmtNum(r.contrib, 2) +
            " 年間が増えます " + fmtNum(r.value, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". これはインデックス付与の仕組みの試算です — 保険の見積もりでも保険のアドバイスでもありません。"
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "付与された成長分： " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "投入したお金： " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "棒グラフ：付与された成長分 " + fmtNum(r.growth, 2) + " 最終価値から " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["開始金額", fmtNum(r.principal, 2)],
          ["追加された積立", fmtNum(r.paidIn - r.principal, 2)],
          ["投入した合計", fmtNum(r.paidIn, 2)],
          ["付与された成長分", fmtNum(r.growth, 2)],
          ["毎年の付与率", fmtPct(r.credited)],
          ["最終価値（あなたの結果）", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "目標の将来価値", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "年利", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "開始金額", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "開始金額", min: 0, allowZero: false }, { id: "rate", label: "年利", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "金利がゼロではお金は決して増えないため、時間は計算できません。ゼロより大きい金利を入力してください。" };
        if (fv <= p) return { state: "invalid", message: "目標が開始金額を上回っていないため、成長する時間は計算できません。開始金額より大きい目標を入力してください。" };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "年1回" : r.n + " 年に回";
        var sentence;
        if (r.mode === "principal") {
          sentence = "到達するために " + fmtNum(r.fv, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " で " + fmtPct(r.rate) +
            " a year、複利は " + nText + "、開始に必要なのは " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " に増えます " + fmtNum(r.fv, 2) + " で " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " 年率が次の場合のみ " + fmtPct(r.rate) + "、複利は " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " が必要です " + fmtNum(r.years, 2) + " 年で増えるために " + fmtNum(r.fv, 2) + " で " + fmtPct(r.rate) +
            " a year、複利は " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "開始金額（あなたの結果）： " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "目標の将来価値： " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "棒グラフ：開始金額 " + fmtNum(r.principal, 2) + " 目標の将来価値から " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "必要な成長： " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "開始金額: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "棒グラフ：必要な成長 " + fmtNum(r.fv - r.principal, 2) + " 目標の将来価値から " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["目標の将来価値", fmtNum(r.fv, 2)],
          ["開始金額" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["年率" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Years" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["複利計算", r.n === 1 ? "年1回" : r.n + " 年に回"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "開始金額", min: 0 }, { id: "rate", label: "年利", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "期間ごとに引き出す金額", min: 0 }],
          "Type the starting amount, yearly rate, 年 and the amount you take out and the balance left appears here \u2014 no button to press.");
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
        var freq = r.n === 1 ? "毎年" : r.n === 2 ? "半年ごと" : r.n === 4 ? "四半期ごと" : r.n === 12 ? "毎月" : "各期間";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " で " + fmtPct(r.rate) + " 年間、引き出しは " + fmtNum(r.withdrawal, 2) + " " + freq +
            "、なくなるのは年目 " + Math.ceil(r.depPeriod / r.n) + " \u2014 その後引き出すものは何も残りません。合計で引き出したのは " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " で " + fmtPct(r.rate) + " 年間、引き出しは " + fmtNum(r.withdrawal, 2) + " " + freq +
            "、残ります " + fmtNum(r.value, 2) + " 後 " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            "。引き出したのは " + fmtNum(r.totW, 2) + " 途中で。";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "得られる利息： " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "開始金額: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "棒グラフ：得られる利息 " + fmtNum(r.totI, 2) + " 開始金額に対して " + fmtNum(r.principal, 2));
        var rows = [
          ["開始金額", fmtNum(r.principal, 2)],
          ["得られる利息", fmtNum(r.totI, 2)],
          ["引き出した合計", fmtNum(r.totW, 2)],
          ["最終残高（あなたの結果）", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["お金がなくなる", "年目 " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "年齢（年）", min: 10, max: 100 }, { id: "weight", label: "体重（キログラム）", min: 30, max: 300 }, { id: "height", label: "身長（センチメートル）", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201C体脂肪\u201Dは1から70の間のパーセンテージか、欄を空欄にする必要があります。数値を確認して再試行してください。" };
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
        var diffText = diff === 0 ? "実年齢と同じ" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " 年 " : " 年 ") + (diff > 0 ? "実年齢より上" : "実年齢より若い");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "あなたの安静時消費量（BMR）は約 " + fmtNum(r.bmr, 0) + " カロリー/日です。Mifflin-St Jeor年齢曲線では、それは次の年齢の消費量です " +
            fmtNum(r.value, 0) + "歳、あなたの体格で、したがって代謝年齢は約 " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            "。これは推定のみで、医学的測定ではありません。"
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "代謝年齢： " + fmtNum(r.value, 0) + " 年";
        ctx.legendB.textContent = "あなたの実年齢： " + fmtNum(r.age, 0) + " 年";
        ctx.bar.setAttribute("aria-label", "棒グラフ：代謝年齢 " + fmtNum(r.value, 0) + " 90年までの尺度で");
        renderTable(ctx.breakBody, [
          ["あなたの実年齢", fmtNum(r.age, 0) + " 年"],
          ["安静時消費量（BMR）", fmtNum(r.bmr, 0) + " カロリー/日"],
          ["BMRの方法", r.method === "katch" ? "Katch-McArdle（体脂肪を使用）" : "Mifflin-St Jeor式"],
          ["代謝年齢（あなたの結果）", fmtNum(r.value, 0) + " 年"],
          ["実年齢との比較", diff === 0 ? "同じ" : Math.abs(diff) + (Math.abs(diff) === 1 ? " 年 " : " 年 ") + (diff > 0 ? "上" : "若い")]
        ]);
      }
    };
