ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Tarihlerden biri gerçek bir takvim tarihi değil. Her iki tarihi de takvim kutularından seçin." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Doğum tarihi 1900 ya da sonrasında olmalıdır. Lütfen daha geç bir tarih seçin." };
if (asof < dob) return { state: "invalid", message: "Doğum tarihi, ölçtüğünüz tarihten sonradır. O tarihte ya da öncesinde bir doğum tarihi seçin." };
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
return r.years + (r.years === 1 ? " yıl, " : " yıl, ") + r.months + (r.months === 1 ? " ay, " : " ay, ") + r.days + (r.days === 1 ? " gün" : " gün");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " yıl, " : " yıl, ") + r.months + (r.months === 1 ? " ay, " : " ay, ") + r.days + (r.days === 1 ? " gün" : " gün");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Yaşınız " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " toplam gün."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Yaş: " + text;
ctx.legendB.textContent = "Yaşanan toplam gün: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Yıl olarak yaş gösteren çubuk " + r.years + " 100 üzerinden");
renderTable(ctx.breakBody, [
["Yaş (sonucunuz)", text],
["Toplam aylar", fmtNum(r.totalMonths, 0)],
["Toplam haftalar", fmtNum(r.totalWeeks, 0)],
["Toplam günler", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Araba fiyatı", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Faiz oranı", min: 0, max: 100 }, { id: "years", label: "Yıllık vade", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Peşinat araba fiyatından fazla olamaz. Lütfen peşinatı düşürün ya da fiyatı artırın." };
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
sentenceText: "Aylık ödemeniz " + fmtNum(r.value, 2) + " borç almak için " + fmtNum(r.borrowed, 2) +
" (fiyatı " + fmtNum(r.price, 2) + " peşinat düşüldükten sonra " + fmtNum(r.deposit, 2) + ") " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% yılda; kendi para biriminizde."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Toplam faiz: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Alınan borç tutarı: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Toplam faizi gösteren çubuk " + fmtNum(r.interest, 2) + " ödenen toplamdan " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Araba fiyatı", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Alınan borç tutarı", fmtNum(r.borrowed, 2)],
["Aylık ödeme (sonucunuz)", fmtNum(r.value, 2)],
["Toplam faiz", fmtNum(r.interest, 2)],
["Toplam ödenen: " + fmtNum(r.years, 0) + " yıl", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Santimetre olarak boy 50 ile 250 arasında olmalıdır. Lütfen bu aralıkta bir boy girin." };
if (w < 10 || w > 400) return { state: "invalid", message: "Kilogram olarak ağırlık 10 ile 400 arasında olmalıdır. Lütfen bu aralıkta bir ağırlık girin." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "İnç olarak boy 20 ile 100 arasında olmalıdır. Lütfen bu aralıkta bir boy girin." };
if (w < 22 || w > 880) return { state: "invalid", message: "Pound olarak ağırlık 22 ile 880 arasında olmalıdır. Lütfen bu aralıkta bir ağırlık girin." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "sağlıklı bir kilo" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "VKİ'niz " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "VKİ'niz: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Boyunuza göre sağlıklı kilo: " + fmtNum(r.low, 1) + " " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "VKİ'nizi gösteren çubuk " + fmtNum(r.value, 1) + " 40 üzerinden");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " ")],
["VKİ (sonucunuz)", fmtNum(r.value, 1)],
["Category", r.cat],
["Boyunuza göre sağlıklı kilo aralığı", fmtNum(r.low, 1) + " " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Kilogram olarak ağırlık", min: 30, max: 300 }, { id: "height", label: "Santimetre olarak boy", min: 100, max: 250 }, { id: "age", label: "Yıl olarak yaş", min: 10, max: 100 }],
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
sentenceText: "Bazal metabolizma hızınız (BMR) yaklaşık " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " günde kalori";
ctx.legendB.textContent = "Hafif aktiviteyle günlük ihtiyaç: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalori";
ctx.bar.setAttribute("aria-label", "BMR gösteren çubuk " + fmtNum(r.value, 0) + " 3,000 üzerinden");
renderTable(ctx.breakBody, [
["Dinlenmede BMR (sonucunuz)", fmtNum(r.value, 0) + " günde kalori"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " günde kalori"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " günde kalori"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " günde kalori"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Kilogram olarak ağırlık", min: 30, max: 300 }, { id: "height", label: "Santimetre olarak boy", min: 100, max: 250 }, { id: "age", label: "Yıl olarak yaş", min: 10, max: 100 }],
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
sentenceText: "Günlük kalori ihtiyacınız (TDEE) yaklaşık " + fmtNum(r.value, 0) + " günde kalori. Bu, dinlenme yakımınız olan " +
fmtNum(r.bmr, 0) + " kalori çarpı aktivite faktörü " + r.act + ". Yalnızca bir rehberdir, diyet planı değildir."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Günlük kalori (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Dinlenme yakımı (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Günlük kalori gösteren çubuk " + fmtNum(r.value, 0) + " 4,000 üzerinden");
renderTable(ctx.breakBody, [
["Dinlenme yakımı (BMR)", fmtNum(r.bmr, 0) + " günde kalori"],
["Aktivite faktörü", String(r.act)],
["Günlük kalori, TDEE (sonucunuz)", fmtNum(r.value, 0) + " günde kalori"],
["Haftada yaklaşık yarım kilo vermek için", fmtNum(r.value - 500, 0) + " günde kalori"],
["Yavaş kilo almak için", fmtNum(r.value + 500, 0) + " günde kalori"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0 }, { id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " büyür: " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" " + fmtNum(r.rate, 2) + "% yılda, bileşik " + (r.n === 1 ? "yılda bir kez" : r.n + " yılda kez") + ", kendi para biriminizde."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Kazanılan faiz: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Başlangıç tutarı: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Kazanılan faiz gösteren çubuk " + fmtNum(r.interest, 2) + " gelecekteki değerden " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Başlangıç tutarı", fmtNum(r.principal, 2)],
["Kazanılan faiz", fmtNum(r.interest, 2)],
["Gelecekteki değer (sonucunuz)", fmtNum(r.value, 2)],
["Etkin yıllık oran", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Tarihlerden biri gerçek bir takvim tarihi değil. Her iki tarihi de takvim kutularından seçin." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Her iki tarih de 1900 ile 2100 arasında olmalıdır. Lütfen bu aralıkta tarihler seçin." };
}
var g = readNums(v, [{ id: "days", label: "Gün sayısı", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " gün" : " gün"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " gün" : " gün");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " gün önce " : fmtNum(r.days, 0) + " gün sonra ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Var: " + betweenText + " arasında " + fmtDateLong(r.start) + " ve " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Tarihler arası günler: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Gösteren çubuk: " + betweenText + " bir yıla göre");
renderTable(ctx.breakBody, [
["İki tarih arası günler (sonucunuz)", betweenText],
[fmtNum(r.days, 0) + " gün sonra " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " gün önce " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Satış fiyatı " + fmtNum(r.value, 2) + " biriktirdikten sonra " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% indirim, fiyatı: " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Satış fiyatı: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tasarruf edersiniz: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Satış fiyatını gösteren çubuk " + fmtNum(r.value, 2) + " tam fiyattan " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Tam fiyat", fmtNum(r.price, 2)],
["İndirim (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Tasarruf edersiniz", fmtNum(r.saved, 2)],
["Satış fiyatı (sonucunuz)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "İlk pay sayısı", min: -LIMIT, max: LIMIT }, { id: "d1", label: "İlk payda sayısı", min: -LIMIT, max: LIMIT }, { id: "n2", label: "İkinci pay sayısı", min: -LIMIT, max: LIMIT }, { id: "d2", label: "İkinci payda sayısı", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Bir kesrin paydası sıfır olamaz. Sıfır olan payda sayısını başka bir sayıyla değiştirin." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Kesirler pay ve paydada tam sayı gerektirir. Tam sayılar yazın, örneğin 2'de 1." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Sıfır değerindeki bir kesre bölemezsiniz. İkinci kesri sıfır olmayan bir kesirle değiştirin." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (yaklaşık " + fmtNum(r.value, 2) + " ondalık olarak)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Cevap: " + frac;
ctx.legendB.textContent = "Ondalık olarak: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Cevabı gösteren çubuk " + frac + " 1'in payı olarak");
renderTable(ctx.breakBody, [
["İlk kesir", r.n1 + "/" + r.d1],
["İkinci kesir", r.n2 + "/" + r.d2],
["Kesir olarak cevap (sonucunuz)", frac],
["Ondalık olarak cevap", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("AUD", r.value) + " yılda, maaşı " + fmtMoney("AUD", r.salary) +
", hiçbir indirim ya da mahsup talep edilmeden hesaplanmıştır. Medicare vergisi dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Vergiden muaf eşik: A$18,200";
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("AUD", r.value) + " maaştan " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("AUD", r.salary)],
["Vergiden muaf eşik", "A$18,200"],
["Gelir vergisi (sonucunuz)", fmtMoney("AUD", r.value)],
["Aylık gelir vergisi", fmtMoney("AUD", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Federal gelir verginiz " + fmtMoney("CAD", r.value) + " yılda, maaşı " + fmtMoney("CAD", r.salary) +
", temel kişisel tutar kredisi sonrası: " + fmtMoney("CAD", r.credit) + ". Eyalet vergisi dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal gelir vergisi: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Temel kişisel tutar: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Federal gelir vergisi gösteren çubuk " + fmtMoney("CAD", r.value) + " maaştan " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("CAD", r.salary)],
["Kredilerden önce dilimlere göre vergi", fmtMoney("CAD", r.gross)],
["Temel kişisel tutar", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federal gelir vergisi (sonucunuz)", fmtMoney("CAD", r.value)],
["Aylık federal vergi", fmtMoney("CAD", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }, { id: "code", label: "Vergi kodu numarası", min: 0, max: 9999 }],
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
sentenceText: "Gelir verginiz " + fmtMoney("GBP", r.value) + " yılda, maaşı " + fmtMoney("GBP", r.salary) +
", kişisel ödenek sonrası: " + fmtMoney("GBP", r.pa) + " vergi kodunda " + fmtNum(r.code, 0) + "L. Ulusal Sigorta dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gelir vergisi: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Vergiye tabi gelir: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Gelir vergisi gösteren çubuk " + fmtMoney("GBP", r.value) + " maaştan " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("GBP", r.salary)],
["Kişisel ödenek", "\u2212" + fmtMoney("GBP", r.pa)],
["Vergiye tabi gelir", fmtMoney("GBP", r.taxable)],
["Gelir vergisi (sonucunuz)", fmtMoney("GBP", r.value)],
["Aylık gelir vergisi", fmtMoney("GBP", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Federal gelir verginiz " + fmtMoney("USD", r.value) + " yılda, maaşı " + fmtMoney("USD", r.salary) +
", " + fmtMoney("USD", r.ded) + " standart indirim. Eyalet vergisi ve FICA dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal gelir vergisi: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vergiye tabi gelir: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Federal gelir vergisi gösteren çubuk " + fmtMoney("USD", r.value) + " maaştan " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("USD", r.salary)],
["Standart indirim", "\u2212" + fmtMoney("USD", r.ded)],
["Vergiye tabi gelir", fmtMoney("USD", r.taxable)],
["Federal gelir vergisi (sonucunuz)", fmtMoney("USD", r.value)],
["Aylık federal vergi", fmtMoney("USD", r.monthly)],
["Etkin vergi oranı", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominal yıllık oran", min: 0, max: 100 }],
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
sentenceText: "Yıllık getiri (APY) " + fmtPct(r.value) + " nominal oran için " + fmtNum(r.rate, 2) +
"% yılda bileşik " + (r.n === 1 ? "yılda bir kez" : r.n + " yılda kez") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominal oran: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Yıllık getiriyi gösteren çubuk " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominal yıllık oran", fmtPct(r.rate)],
["Yılda bileşik kez", String(r.n)],
["Yıllık getiri, APY (sonucunuz)", fmtPct(r.value)],
["100'ün bir yılda büyüdüğü tutar", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Kredi tutarı", min: 0 }, { id: "rate", label: "Faiz oranı", min: 0, max: 100 }, { id: "years", label: "Yıllık vade", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Aylık ödemeniz " + fmtNum(r.value, 2) + " kredisi için " + fmtNum(r.loan, 2) +
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% yılda; kendi para biriminizde."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Toplam faiz: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Alınan borç tutarı: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Toplam faizi gösteren çubuk " + fmtNum(r.interest, 2) + " ödenen toplamdan " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Alınan borç tutarı", fmtNum(r.loan, 2)],
["Aylık ödeme (sonucunuz)", fmtNum(r.value, 2)],
["Toplam faiz", fmtNum(r.interest, 2)],
["Toplam ödenen: " + fmtNum(r.years, 0) + " yıl", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Kredi tutarı", min: 0 }, { id: "rate", label: "Faiz oranı", min: 0, max: 100 }, { id: "years", label: "Yıllık vade", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Aylık ödemeniz " + fmtMoney(cur, r.value) + " kredisi için " + fmtMoney(cur, r.loan) +
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% yılda."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Toplam faiz: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Toplam faizi gösteren çubuk " + fmtMoney(cur, r.interest) + " ödenen toplamdan " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Kredi tutarı", fmtMoney(cur, r.loan)],
["Aylık ödeme (sonucunuz)", fmtMoney(cur, r.value)],
["Toplam faiz", fmtMoney(cur, r.interest)],
["Toplam ödenen: " + fmtNum(r.years, 0) + " yıl", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " artış" : (r.value < 0 ? " azalış" : " değişim yok");
return (r.value >= 0 ? "+" : "-") + "%" + fmtNum(Math.abs(r.value), 2) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "bir artış" : (r.value < 0 ? "bir azalma" : "değişiklik yok");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Başlangıç: " + fmtNum(r.a, 2) + " " + fmtNum(r.b, 2) + " " + word + " " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Yeni değer: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "İki değerin büyüğüne göre ölçüldü";
ctx.bar.setAttribute("aria-label", "Yeni değeri gösteren çubuk " + fmtNum(r.b, 2) + " eski değere karşı " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Eski değer", fmtNum(r.a, 2)],
["Yeni değer", fmtNum(r.b, 2)],
["Fark (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Değişim (sonucunuz)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Sonucunuz: " + fmtNum(part, 2);
ctx.legendB.textContent = "Kalan: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Gösteren çubuk: " + fmtNum(part, 2) + " " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["%1 " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["%10 " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " (sonucunuz)", fmtNum(part, 2)],
["Kalan (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Tam sayı", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Mevcut birikim", min: 0 }, { id: "monthly", label: "Aylık birikim", min: 0 }, { id: "rate", label: "Beklediğiniz yıllık büyüme oranı", min: 0, max: 100 }, { id: "years", label: "Emekliliğe kalan yıllar", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Birikiminiz şu değerde olabilir: " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" büyürlerse " + fmtNum(r.rate, 2) + "% yılda ve tasarruf edersiniz: " + fmtNum(r.monthly, 2) +
" ayda; kendi para biriminizde. Büyüme oranı kendi varsayımınızdır, vaat değildir."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Büyüme: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Ödediğiniz tutar: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Büyüme gösteren çubuk " + fmtNum(r.growth, 2) + " öngörülen fondan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Mevcut birikim", fmtNum(r.current, 2)],
["Aylık birikim", fmtNum(r.monthly, 2)],
["Ödediğiniz toplam", fmtNum(r.paid, 2)],
["Büyüme: " + fmtNum(r.rate, 2) + "% yılda", fmtNum(r.growth, 2)],
["Öngörülen fon (sonucunuz)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }, { id: "hours", label: "Haftada saat", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Yılda çalışılan haftalar", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Saatlik ücretiniz " + fmtNum(r.value, 2) + " yıllık maaş için " + fmtNum(r.salary, 2) +
" " + fmtNum(r.hours, 0) + " haftada saat, " + fmtNum(r.weeks, 0) + " hafta yılda; kendi para biriminizde."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Saatlik ücret: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Yılda saat: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Saatlik ücreti gösteren çubuk " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Yıllık maaş", fmtNum(r.salary, 2)],
["Haftada saat", fmtNum(r.hours, 0)],
["Yılda haftalar", fmtNum(r.weeks, 0)],
["Yılda saat", fmtNum(r.hoursYear, 0)],
["Saatlik ücret (sonucunuz)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Vergi öncesi fiyat", min: 0 }, { id: "rate", label: "Satış vergisi oranı", min: 0, max: 100 }],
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
sentenceText: "Ödenecek toplam " + fmtNum(r.value, 2) + ": fiyatı " + fmtNum(r.price, 2) + " artı satış vergisi: " +
fmtNum(r.tax, 2) + " " + fmtNum(r.rate, 2) + "%; kendi para biriminizde."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Satış vergisi: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Vergi öncesi fiyat: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Satış vergisi gösteren çubuk " + fmtNum(r.tax, 2) + " toplamdan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Vergi öncesi fiyat", fmtNum(r.price, 2)],
["Satış vergisi oranı", fmtNum(r.rate, 2) + "%"],
["Satış vergisi", fmtNum(r.tax, 2)],
["Ödenecek toplam (sonucunuz)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Hedef tutar", min: 0, allowZero: false }, { id: "years", label: "Biriktirilecek yıllar", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }],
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
sentenceText: "Biriktir: " + fmtNum(r.value, 2) + " ayda " + fmtNum(r.months, 0) + " ay, ulaşmak için: " +
fmtNum(r.target, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% yılda; kendi para biriminizde."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Ödersiniz: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Faiz ekler: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Ödediğiniz tutarı gösteren çubuk " + fmtNum(r.paid, 2) + " hedeften " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Hedef tutar", fmtNum(r.target, 2)],
["Aylık birikim (sonucunuz)", fmtNum(r.value, 2)],
["Birikim ayları", fmtNum(r.months, 0)],
["Ödediğiniz toplam", fmtNum(r.paid, 2)],
["Yolda kazanılan faiz", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Bu toplam çok uzun. 200 karakterin altında tutun." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Bu toplam hesaplanamaz: " + (e && e.message ? e.message : "parantezleri ve sembolleri kontrol edin.") + "Açılar derecedir ve % yüzde demektir (%50, 0.5'tir)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Bu toplam sayı olarak gösterilemeyecek kadar büyük. Daha küçük sayılar deneyin." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Açılar derecedir ve cevap 10 ondalık basamağa yarım yukarı yuvarlanır."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Cevap: " + fmtSci(r.value);
ctx.legendB.textContent = "Toplam: " + r.expr;
ctx.bar.setAttribute("aria-label", "Cevabı gösteren çubuk " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Cevap (sonucunuz)", fmtSci(r.value)],
["2 ondalık basamağa cevap", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0 }, { id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Toplam " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " artı " + fmtNum(r.interest, 2) +
" basit faiz, " + fmtNum(r.rate, 2) + "% yılda " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", kendi para biriminizde."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Kazanılan faiz: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Başlangıç tutarı: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Faiz gösteren çubuk " + fmtNum(r.interest, 2) + " toplamdan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Başlangıç tutarı", fmtNum(r.principal, 2)],
["Basit faiz", fmtNum(r.interest, 2)],
["Toplam tutar (sonucunuz)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standart sapma en az iki sayı gerektirir. Virgüllerle ayrılmış iki ya da daha fazla sayı yazın." };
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
sentenceText: "Standart sapmanız: " + r.nums.length + " sayı " + fmtNum(r.value, 4) +
" (nüfus standart sapması, ortalaması " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standart sapma: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ortalama: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Standart sapmayı gösteren çubuk " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Kaç sayı", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standart sapma (sonucunuz)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("AUD", r.value) + " yılda (" + fmtMoney("AUD", r.monthly) +
" ay) maaşından " + fmtMoney("AUD", r.salary) + " gelir vergisi ve Medicare vergisi sonrası. İşvereniniz ayrıca öder " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Vergi ve harç düşüldü: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("AUD", r.value) + " maaştan " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("AUD", r.salary)],
["Gelir vergisi", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare vergisi (%2)", "\u2212" + fmtMoney("AUD", r.levy)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("AUD", r.value)],
["Aylık eve götürülen ücret", fmtMoney("AUD", r.monthly)],
["İşvereninizce ödenen emeklilik (%12, üstüne)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("CAD", r.value) + " yılda (" + fmtMoney("CAD", r.monthly) +
" ay) maaşından " + fmtMoney("CAD", r.salary) + " federal gelir vergisi, CPP ve EI sonrası. Eyalet vergisi dahil değildir ve Quebec kapsanmaz."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Federal vergi, CPP ve EI düşüldü: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("CAD", r.value) + " maaştan " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("CAD", r.salary)],
["Federal gelir vergisi", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (ikinci ek katkı)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["İşsizlik Sigortası (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("CAD", r.value)],
["Aylık eve götürülen ücret", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }, { id: "code", label: "Vergi kodu numarası", min: 0, max: 9999 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("GBP", r.value) + " yılda (" + fmtMoney("GBP", r.monthly) +
" ay) maaşından " + fmtMoney("GBP", r.salary) + " gelir vergisi ve Ulusal Sigorta sonrası, vergi kodu " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Vergi ve Ulusal Sigorta düşüldü: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("GBP", r.value) + " maaştan " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("GBP", r.salary)],
["Gelir vergisi", "\u2212" + fmtMoney("GBP", r.tax)],
["Ulusal Sigorta (Sınıf 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("GBP", r.value)],
["Aylık eve götürülen ücret", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Yıllık maaş", min: 0 }],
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
sentenceText: "Eve götürülen ücretiniz " + fmtMoney("USD", r.value) + " yılda (" + fmtMoney("USD", r.monthly) +
" ay) maaşından " + fmtMoney("USD", r.salary) + " federal gelir vergisi ve FICA sonrası. Eyalet vergisi dahil değildir."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Eve götürülen ücret: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vergi ve FICA düşüldü: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Eve götürülen ücreti gösteren çubuk " + fmtMoney("USD", r.value) + " maaştan " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Brüt maaş", fmtMoney("USD", r.salary)],
["Federal gelir vergisi", "\u2212" + fmtMoney("USD", r.fed)],
["Sosyal Güvenlik (%6.2)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (%1.45 artı geçerliyse ek %0.9)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Yıllık eve götürülen ücret (sonucunuz)", fmtMoney("USD", r.value)],
["Aylık eve götürülen ücret", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Saatlerden biri geçerli değil. Saatler 0 ile 23, dakikalar 0 ile 59 arasındadır." };
var g = readNums(v, [{ id: "hours", label: "Eklenecek ya da çıkarılacak saatler", min: 0, max: 23 }, { id: "minutes", label: "Eklenecek ya da çıkarılacak dakikalar", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "eksi " : "artı ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Aradaki süre: " + fmtClock(r.start) + " ve " + fmtClock(r.end) + " " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "İki saat arası süre: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Gösteren çubuk: " + durText + " tam bir günden");
renderTable(ctx.breakBody, [
["İki saat arası süre (sonucunuz)", durText],
[fmtClock(r.start) + " artı " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " eksi " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Hesap toplamı", min: 0 }, { id: "tip", label: "Bahşiş yüzdesi", min: 0, max: 100 }, { id: "people", label: "Kişi sayısı", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Her biri " + fmtNum(r.people, 0) + " kişi öder " + fmtNum(r.value, 2) + ": hesabı " + fmtNum(r.bill, 2) +
" artı bahşiş: " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) " + fmtNum(r.total, 2) + " toplam, kendi para biriminizde."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Kişi başına ödeme: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Bahşiş: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Bahşişi gösteren çubuk " + fmtNum(r.tipAmt, 2) + " toplamdan " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Bahşiş (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Ödenecek toplam", fmtNum(r.total, 2)],
["Kişi sayısı", fmtNum(r.people, 0)],
["Kişi başına ödeme (sonucunuz)", fmtNum(r.value, 2)],
["Kişi başına bahşiş", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "KDV oranı", min: 0, max: 100 }],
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
? "KDV'siz fiyat " + fmtNum(r.net, 2) + ": içindeki KDV " + fmtNum(r.gross, 2) + " " + fmtNum(r.rate, 2) + "% " + fmtNum(r.vat, 2) + "."
: "KDV'li fiyat " + fmtNum(r.gross, 2) + ": KDV " + fmtNum(r.vat, 2) + " " + fmtNum(r.rate, 2) + "% " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "KDV: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Net fiyat: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "KDV gösteren çubuk " + fmtNum(r.vat, 2) + " brüt fiyattan " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Net fiyat (KDV hariç)", fmtNum(r.net, 2)],
["KDV: " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Brüt fiyat (KDV dahil)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " " + fmtPct(r.value) + " " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Kısım: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Bütünün kalanı: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Gösteren çubuk: " + fmtNum(r.a, 2) + " olarak " + fmtPct(r.value) + " " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Tam sayı", fmtNum(r.b, 2)],
["Pay (sonucunuz)", fmtPct(r.value)],
["Bütünün kalanı (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Hisse sayısı", min: 0, allowZero: false }, { id: "price", label: "Hisse fiyatı", min: 0, allowZero: false }, { id: "div", label: "Hisse başına yıllık temettü", min: 0 }, { id: "divgrowth", label: "Yıllık temettü büyümesi", min: -90, max: 100 }, { id: "pricegrowth", label: "Yıllık hisse fiyatı büyümesi", min: -90, max: 100 }, { id: "years", label: "Yıl", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Temettü vergi oranı", min: 0, max: 100 }],
          "Hisseleri, fiyatı, temettüyü ve yılları yazın; projeksiyon burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“Yıl” tam bir yıl sayısı olmalıdır, çünkü buradaki temettüler yılda bir kez ödenir. Lütfen tam bir sayı girin." };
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
          sentenceText: fmtNum(r.startShares, 2) + " hisse, şu fiyata alındı: " + fmtNum(r.startValue, 2) + ", değeri olabilir: " + fmtNum(r.value, 2) +
            " içinde, süre: " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "yıl", "yıl") + ", ödeyerek: " + fmtNum(r.totalDiv, 2) +
            " vergi sonrası temettü olarak, kendi para biriminizde. Temettüler ve fiyatlar kendi varsayımlarınızdır, bir söz değildir."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Değerdeki büyüme: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Başlangıç değeri: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Değerdeki büyümeyi gösteren çubuk: " + fmtNum(growth, 2) + ", bitiş değeri: " + fmtNum(r.value, 2));
        var rows = [
          ["Başlangıç değeri (" + fmtNum(r.startShares, 2) + " hisse, fiyattan: " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Alınan toplam temettü (vergi sonrası)", fmtNum(r.totalDiv, 2)],
          ["Sondaki hisseler", fmtNum(r.endShares, 2)],
          ["Sondaki hisse fiyatı", fmtNum(r.endPrice, 2)],
          ["Bitiş portföy değeri (sonucunuz)", fmtNum(r.value, 2)],
          ["Son yıldaki temettü geliri (vergi öncesi)", fmtNum(r.finalYearDiv, 2)],
          ["Maliyet getirisi (son yıl temettüsü ÷ başlangıç değeri)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Yıl " + row.year + " temettü (vergi sonrası)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Hisse başına yıllık temettü", min: 0 }, { id: "price", label: "Hisse fiyatı", min: 0, allowZero: false }],
          "Hisse başına yıllık temettüyü ve hisse fiyatını yazın; getiri burada görünür — basılacak düğme yok.");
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
          sentenceText: "Temettü: " + fmtNum(r.div, 2) + ", yılda, fiyatı şu olan bir hissede: " + fmtNum(r.price, 2) +
            ", temettü getirisi: " + fmtPct(r.value) + ". Yüz hisse öder: " + fmtNum(r.yearly100, 2) +
            ", yılda, yaklaşık: " + fmtNum(r.monthly100, 2) + ", ayda, kendi para biriminizde."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Temettü getirisi: " + fmtPct(r.value);
        ctx.legendB.textContent = "Hisse fiyatı: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Temettü getirisini gösteren çubuk: " + fmtPct(r.value) + ", 10%'a kadar bir ölçekte");
        var rows = [
          ["Hisse başına yıllık temettü", fmtNum(r.div, 2)],
          ["Hisse fiyatı", fmtNum(r.price, 2)],
          ["Temettü getirisi (sonucunuz)", fmtPct(r.value)],
          ["100 hisseden yıllık temettü", fmtNum(r.yearly100, 2)],
          ["100 hisseden ortalama aylık gelir", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Şu getiri için gereken hisse başına temettü: " + target + "%, bu fiyatta", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Temettü tutarı", min: 0, allowZero: false }],
          "Temettü tutarını yazın ve ülkeyi ve oranları seçin; vergi burada görünür — basılacak düğme yok.");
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
            sentenceText: "ABD federal vergisi: " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "niteliksiz") +
              " temettü, oranda: " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", artı %3,8 net yatırım geliri vergisi," : "") +
              ", tutar: " + fmtNum(r.tax, 2) + ", kalan: " + fmtNum(r.after, 2) + ", vergi sonrası, ABD doları cinsinden. Eyalet vergisi dahil değildir."
          });
          rows = [
            ["Temettü tutarı", fmtNum(r.amount, 2)],
            ["Temettü türü", r.qualified ? "Nitelikli" : "Niteliksiz"],
            ["Seçtiğiniz federal oran", fmtPct(r.rate)],
            ["O oranda federal vergi", fmtNum(r.amount * r.rate / 100, 2)],
            ["Net yatırım geliri vergisi (%3,8)", fmtNum(r.niit, 2)],
            ["Toplam federal vergi (sonucunuz)", fmtNum(r.tax, 2)],
            ["Vergi sonrası kalan temettü", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Kanada federal vergisi: " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "uygun olmayan") +
              " temettü, federal marjinal oranda: " + fmtNum(r.crate, 2) + "%, tutar: " + fmtNum(r.tax, 2) +
              ", federal temettü vergi kredisinden sonra, kalan: " + fmtNum(r.after, 2) + ", federal vergi sonrası, Kanada doları cinsinden. İl vergisi ve il kredisi dahil değildir."
          });
          rows = [
            ["Temettü tutarı", fmtNum(r.amount, 2)],
            ["Temettü türü", r.eligible ? "Uygun" : "Uygun değil"],
            ["Artırılmış (vergilendirilebilir) tutar", fmtNum(r.taxable, 2)],
            ["Krediden önce federal vergi", fmtNum(r.fed, 2)],
            ["Federal temettü vergi kredisi", "\u2212" + fmtNum(r.credit, 2)],
            ["Net federal vergi (sonucunuz)", fmtNum(r.tax, 2)],
            ["Federal vergi sonrası kalan temettü", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Vergi: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Sizde kalan: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Vergiyi gösteren çubuk: " + fmtNum(r.tax, 2) + ", temettüden: " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Tekne fiyatı", min: 0, allowZero: false },
          { id: "down", label: "Peşinat", min: 0 },
          { id: "years", label: "Kredi vadesi (yıl)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Faiz oranı (APR)", min: 0, max: 40 }
        ], "Tekne fiyatını, peşinatı, vadeyi ve oranı yazın; aylık ödeme burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Kredi vadesi (yıllar)” tam bir yıl sayısı olmalıdır, 5 veya 10 gibi. Lütfen tam bir sayı girin." };
        if (down >= price) return { state: "invalid", message: "Peşinat tekne fiyatından küçük olmalıdır, yoksa borçlanacak bir şey kalmaz. Lütfen daha küçük bir peşinat girin." };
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
          sentenceText: "Borçlanılan " + fmtNum(r.loan, 2) + " over " + r.years + pluralWord(r.years, " yıl", " years") + " de " + fmtNum(r.apr, 2) + "% tutarındadır " + fmtNum(r.value, 2) + " ayda. Faiz tek başına şuna gelir " + fmtNum(r.totalInterest, 2) + ", yani teknenin maliyeti " + fmtNum(r.totalCost, 2) + " peşinatınız dahil toplam."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Faiz: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Geri ödenen kredi: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Faizi gösteren çubuk: " + fmtNum(ipct, 1) + " kredi verene ödediğiniz her şeyin yüzdesi");
        var rows = [
          ["Tekne fiyatı", fmtNum(r.price, 2)],
          ["Peşinat", fmtNum(r.down, 2)],
          ["Ödünç alınan tutar", fmtNum(r.loan, 2)],
          ["Aylık taksit (sonucunuz)", fmtNum(r.value, 2)],
          ["Kredi boyunca toplam faiz", fmtNum(r.totalInterest, 2)],
          ["Tüm ödemelerin toplamı", fmtNum(r.totalPayments, 2)],
          ["Peşinat dahil toplam maliyet", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Yıldan sonra kalan bakiye " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Satın alma tutarı", min: 0, allowZero: false },
          { id: "rate", label: "Faiz oranı", min: 0, max: 20 },
          { id: "years", label: "Elde tutulan yıllar", min: 0, allowZero: false, max: 30 }
        ], "Bir seri seçin, tutarı, oranı ve tahvilin ne kadar süre tutulacağını yazın; değer burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“Elde tutulan yıllar” tam yarım yıllar halinde olmalıdır (0.5, 1, 1.5, 2 …) çünkü tasarruf tahvili faizi her altı ayda bir eklenir. Lütfen ayarlayın." };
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
        var name = r.series === "ee" ? "Series EE" : "Series I";
        var sentence = "Bir " + fmtNum(r.amount, 2) + " " + name + " bond earning " + fmtNum(r.rate, 2) + "% değeri " + fmtNum(r.value, 2) + " sonra " + fmtSci(r.years) + pluralWord(r.years, " yıl", " years") + " \u2014 " + fmtNum(r.interest, 2) + " bunun faizi şudur.";
        if (r.guaranteed) sentence += " Rakam, Hazine'nin bir Series EE tahvilinin 20 yılda satın alma fiyatının en az iki katı değerinde olacağı garantisini kullanır, çünkü oran tek başına oraya ulaştırmaz.";
        if (r.penalty > 0) sentence += " 5 yıldan önce bozdurmak, son 3 aylık faizi kaybettirir ve şunu verir " + fmtNum(r.redeem, 2) + " bunun yerine.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Kazanılan faiz: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Girdiğiniz: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Faizi gösteren çubuk: " + fmtNum(ipct, 1) + " tahvilin değerinin yüzdesi");
        var rows = [
          ["Tahvil serisi", name],
          ["Satın alma tutarı", fmtNum(r.amount, 2)],
          ["Kullanılan faiz oranı", fmtNum(r.rate, 2) + "%"],
          ["Elde tutulan yıllar", fmtSci(r.years)],
          ["Kazanılan faiz", fmtNum(r.interest, 2)],
          ["Güncel değer (sonucunuz)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20 yıllık ikiye katlama garantisi uygulandı", "Evet — değer şuna yükseltildi " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Bugün bozdurulursa değer (3 aylık faiz kaybedilir)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Ev fiyatı", min: 0, allowZero: false },
          { id: "down", label: "Peşinat", min: 0 },
          { id: "income", label: "Serbest çalışma geliri (2 yıllık ortalama)", min: 0, allowZero: false },
          { id: "debts", label: "Aylık borçlar", min: 0 },
          { id: "rate", label: "Faiz oranı", min: 0, max: 30 },
          { id: "years", label: "Kredi vadesi (yıl)", min: 0, allowZero: false, max: 40 }
        ], "Ev fiyatını, peşinatı, ortalama serbest çalışma gelirinizi, borçlarınızı, oranı ve vadeyi yazın; ödeme ve oranlar burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Kredi vadesi (yıllar)” tam bir yıl sayısı olmalıdır, 15 veya 30 gibi. Lütfen tam bir sayı girin." };
        if (down >= price) return { state: "invalid", message: "Peşinat ev fiyatından küçük olmalıdır, yoksa borçlanacak bir şey kalmaz. Lütfen daha küçük bir peşinat girin." };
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
          ? "Bu ödeme, kredi verenlerin yaygın olarak kullandığı 28/43 kılavuzunun içinde kalır."
          : "Bu ödeme, kredi verenlerin yaygın olarak kullandığı 28/43 kılavuzunun üzerindedir — bu rakamlarla kılavuz içindeki en büyük ödeme şudur " + fmtNum(r.maxPmt, 2) + ", bu da yaklaşık şu fiyatta bir evi destekler " + fmtNum(r.maxPrice, 2) + " peşinatınızla birlikte.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Şunun ödemesi " + fmtNum(r.loan, 2) + " de " + fmtNum(r.rate, 2) + "% üzerinde " + r.years + " yıldır " + fmtNum(r.value, 2) + " ayda. Ortalama aylık gelire karşı " + fmtNum(r.mi, 2) + " bu, ön uç oranıdır: " + fmtNum(r.front, 2) + "% ve arka uç oranı " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Arka uç oranı: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Yaygın kılavuz sınırı: %43";
        ctx.bar.setAttribute("aria-label", "Arka uç oranını gösteren çubuk " + fmtNum(r.back, 2) + " yüzde 43 kılavuz sınırına karşı yüzde");
        renderTable(ctx.breakBody, [
          ["Ev fiyatı", fmtNum(r.price, 2)],
          ["Peşinat", fmtNum(r.down, 2)],
          ["Ödünç alınan tutar", fmtNum(r.loan, 2)],
          ["Aylık taksit (sonucunuz)", fmtNum(r.value, 2)],
          ["Ortalama aylık gelir (2 yıllık ortalama ÷ 12)", fmtNum(r.mi, 2)],
          ["Ön uç oranı (yalnızca ödeme)", fmtNum(r.front, 2) + "%"],
          ["Arka uç oranı (ödeme + borçlar)", fmtNum(r.back, 2) + "%"],
          ["28/43 kılavuzu içindeki en büyük ödeme", fmtNum(r.maxPmt, 2)],
          ["Kılavuz içindeki en pahalı ev (peşinatınızla birlikte)", fmtNum(r.maxPrice, 2)],
          ["28/43 kılavuzu içinde mi?", r.within ? "Evet" : "Hayır"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Yukarıya bir ifade yazın — örneğin 36/48, 7/4, 12:18 veya 2x+3x — ve sadeleştirilmiş biçim burada görünür. Önce ne tür bir ifade olduğunu seçin." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir kesir değildir. Üst/alt biçimini tam sayılarla kullanın, 36/48 gibi." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Bir kesrin altı 0 olamaz — sıfıra bölmenin cevabı yoktur. Lütfen alt sayıyı değiştirin." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Şunun en büyük ortak böleni " + Math.abs(num) + " ve " + den + " dir " + d + ".");
          if (d > 1) steps.push("Üstü ve altı şuna bölün " + d + ": " + num + " \u00F7 " + d + " = " + rn + " ve " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Üst ve alt, 1'den büyük ortak bir çarpanı paylaşmaz, yani kesir zaten en sade halindedir.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Kesir";
          } else {
            kindLabel = "Tam sayılı kesir";
            if (rd === 1) { result = String(rn); steps.push("Alt, üstü tam olarak böler, yani cevap tam sayıdır " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Üst, alttan küçüktür, yani bileşik olmayan kesir olarak kalır: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Böl " + rn + " ile " + rd + ": yani " + whole + " tam, şununla " + rem + " kalan, tam sayılı kesri verir " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir oran değildir. a:b biçimini kullanın, 12:18 gibi." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir oran değildir. a:b'nin her iki tarafı da sayı olmalıdır, 12:18 gibi." };
          if (b === 0) return { state: "invalid", message: "Bir oranın ikinci sayısı 0 olamaz. Lütfen değiştirin." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Bu oran aracı pozitif sayılarla çalışır. Lütfen eksi işaretini kaldırın." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Her iki tarafı şununla çarpın " + scale + " ondalıkları temizlemek için: " + ai + ":" + bi + ".");
          steps.push("Şunun en büyük ortak böleni " + ai + " ve " + bi + " dir " + g2 + ".");
          if (g2 > 1) steps.push("Her iki tarafı şuna bölün " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " ve " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Oran";
        } else {
          kindLabel = "Cebir";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir cebirsel kesir değildir. 6x/9 biçimini kullanın — tam sayı üzerinde bir terim." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Bir kesrin altı 0 olamaz. Lütfen değiştirin." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Bu araç tam sayı katsayılarını sadeleştirir. Lütfen değişkenin önünde bir tam sayı kullanın." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Şunun en büyük ortak böleni " + ci + " ve " + dn + " dir " + gg + ".");
            if (gg > 1) steps.push("Katsayıyı ve alt kısmı şuna bölün " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " ve " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir ifade değildir. 2x+3x veya 10x-4x gibi terimler kullanın." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” bu aracın okuyabileceği bir ifade değildir. 2x+3x, 10x-4x veya 3x+2y gibi basit terimler kullanın — terim başına bir değişken, parantez veya üs yok." };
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
            steps.push("Benzer terimleri gruplandırın — tam olarak aynı değişken kısmına sahip terimler.");
            steps.push("Her grubun içindeki katsayıları toplayın ve değişken kısmı değiştirmeden bırakın.");
            if (keys.length < combined) steps.push("Toplamı sıfır olan gruplar tamamen düşer.");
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
          sentenceText: r.typed + " şuna sadeleşir " + r.result + ". Aşağıdaki adımlar oraya tam olarak nasıl ulaştığını gösterir — hiçbir şey yuvarlanmaz veya gizlenmez."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Sadeleştirildi: " + r.result;
        ctx.legendB.textContent = "Yazdığınız: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Sadeleştirilmiş sonuç için çubuk " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Adım " + (ix + 1), s]; });
        rows.push([r.kindLabel + " en sade halinde (sonucunuz)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };




ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0 }, { id: "contribution", label: "Yıllık katkı", min: 0 }, { id: "years", label: "Yıllar", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Varsayılan yıllık endeks getirisi", min: -100, max: 100 }, { id: "cap", label: "Tavan", min: 0, max: 100 }, { id: "floor", label: "Taban", min: 0, max: 100 }, { id: "participation", label: "Katılım oranı", min: 0, max: 1000 }],
          "Başlangıç tutarını, yıllık katkıyı, yılları ve kredilendirme kurallarını yazın; gösterilen değer burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Taban, tavanın üzerinde olamaz. Tabanı düşürün veya tavanı yükseltin; gösterim burada görünür." };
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
          sentenceText: "Yılda kredilendirilen oran " + fmtPct(r.credited) + " ile, " + fmtNum(r.principal, 2) + " artı yılda " + fmtNum(r.contrib, 2) +
            ", " + fmtNum(r.value, 2) + " içinde " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " olur. Bu, endeks kredilendirmenin nasıl çalıştığının bir gösterimidir — poliçe teklifi değildir ve sigorta tavsiyesi değildir."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Kredilendirilen büyüme: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Koyduğunuz para: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Kredilendirilen büyümeyi gösteren çubuk " + fmtNum(r.growth, 2) + " son değerden " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Başlangıç tutarı", fmtNum(r.principal, 2)],
          ["Eklenen katkılar", fmtNum(r.paidIn - r.principal, 2)],
          ["Toplam koyduğunuz", fmtNum(r.paidIn, 2)],
          ["Kredilendirilen büyüme", fmtNum(r.growth, 2)],
          ["Her yıl kredilendirilen oran", fmtPct(r.credited)],
          ["Son değer (sonucunuz)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Hedef tutarı ve bildiğiniz rakamları yazın, neyin çözüleceğini seçin; eksik rakam burada görünür — basılacak düğme yok.";
        var gF = readNums(v, [{ id: "futureValue", label: "Hedef gelecek değer", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }, { id: "years", label: "Yıllar", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0, allowZero: false }, { id: "years", label: "Yıllar", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0, allowZero: false }, { id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Sıfır oranla para asla büyümez, bu yüzden süre hesaplanamaz. Sıfırın üzerinde bir oran girin." };
        if (fv <= p) return { state: "invalid", message: "Hedef, başlangıç tutarının üzerinde değil, bu yüzden hesaplanacak bir büyüme süresi yok. Başlangıç tutarının üzerinde bir hedef girin." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "yılda bir kez" : r.n + " yılda kez";
        var sentence;
        if (r.mode === "principal") {
          sentence = "" + fmtNum(r.fv, 2) + " içinde " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", yılda " + fmtPct(r.rate) +
            " ile, " + nText + " bileşiklenerek ulaşmak için başlangıç tutarı: " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " büyüyerek " + fmtNum(r.fv, 2) + " içinde " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " içinde ulaşır, ancak yıllık oran " + fmtPct(r.rate) + " ise, " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + ", " + fmtNum(r.years, 2) + " yılda " + fmtNum(r.fv, 2) + ", yılda " + fmtPct(r.rate) +
            " ile, " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Başlangıç tutarı (sonucunuz): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Hedef gelecek değer: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Başlangıç tutarını gösteren çubuk " + fmtNum(r.principal, 2) + " hedef gelecek değerden " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Gereken büyüme: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Başlangıç tutarı: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Gereken büyümeyi gösteren çubuk " + fmtNum(r.fv - r.principal, 2) + " hedef gelecek değerden " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Hedef gelecek değer", fmtNum(r.fv, 2)],
          ["Başlangıç tutarı" + (r.mode === "principal" ? " (sonucunuz)" : ""), fmtNum(r.principal, 2)],
          ["Yıllık oran" + (r.mode === "rate" ? " (sonucunuz)" : ""), fmtPct(r.rate)],
          ["Yıllar" + (r.mode === "years" ? " (sonucunuz)" : ""), fmtNum(r.years, 2)],
          ["Bileşikleme", r.n === 1 ? "Yılda bir kez" : r.n + " yılda kez"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Başlangıç tutarı", min: 0 }, { id: "rate", label: "Yıllık faiz oranı", min: 0, max: 100 }, { id: "years", label: "Yıllar", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Her dönemde çekilen tutar", min: 0 }],
          "Başlangıç tutarını, yıllık oranı, yılları ve çektiğiniz tutarı yazın; kalan bakiye burada görünür — basılacak düğme yok.");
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
        var freq = r.n === 1 ? "her yıl" : r.n === 2 ? "her yarım yıl" : r.n === 4 ? "her çeyrek" : r.n === 12 ? "her ay" : "her dönem";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + ", yılda " + fmtPct(r.rate) + " ile, " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", bittiği yıl: " + Math.ceil(r.depPeriod / r.n) + " — ondan sonra çekilecek bir şey kalmaz. Toplamda " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + ", yılda " + fmtPct(r.rate) + " ile, " + fmtNum(r.withdrawal, 2) + " " + freq +
            " çekilerek, " + fmtNum(r.value, 2) + " bırakır; süre " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Yol boyunca " + fmtNum(r.totW, 2) + " çektiniz.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Kazanılan faiz: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Başlangıç tutarı: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Kazanılan faizi gösteren çubuk " + fmtNum(r.totI, 2) + " başlangıç tutarına karşı " + fmtNum(r.principal, 2));
        var rows = [
          ["Başlangıç tutarı", fmtNum(r.principal, 2)],
          ["Kazanılan faiz", fmtNum(r.totI, 2)],
          ["Toplam çekilen", fmtNum(r.totW, 2)],
          ["Son bakiye (sonucunuz)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Para biter", "Yıl " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Yıl olarak yaş", min: 10, max: 100 }, { id: "weight", label: "Kilogram olarak ağırlık", min: 30, max: 300 }, { id: "height", label: "Santimetre olarak boy", min: 100, max: 250 }],
          "Yaşınızı, kilonuzu ve boyunuzu yazın; metabolik yaşınız burada görünür — basılacak düğme yok.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "“Vücut yağı” 1 ile 70 arasında bir yüzde olmalı veya kutu boş bırakılmalıdır. Rakamı kontrol edip tekrar deneyin." };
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
        var diffText = diff === 0 ? "gerçek yaşınızla aynı" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " yıl " : " yıl ") + (diff > 0 ? "gerçek yaşınızdan büyük" : "gerçek yaşınızdan küçük");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Dinlenme yakmanız (BMR) günde yaklaşık " + fmtNum(r.bmr, 0) + " kaloridir. Mifflin-St Jeor yaş eğrisinde bu, sizin yapınıza sahip " +
            fmtNum(r.value, 0) + " yaşındaki birinin yakmasıdır, yani metabolik yaşınız yaklaşık " + fmtNum(r.value, 0) + " — " + diffText +
            ". Bu yalnızca bir tahmindir, tıbbi bir ölçüm değildir."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Metabolik yaş: " + fmtNum(r.value, 0) + " yıl";
        ctx.legendB.textContent = "Gerçek yaşınız: " + fmtNum(r.age, 0) + " yıl";
        ctx.bar.setAttribute("aria-label", "Metabolik yaşı gösteren çubuk " + fmtNum(r.value, 0) + " 90 yıllık bir ölçekte");
        renderTable(ctx.breakBody, [
          ["Gerçek yaşınız", fmtNum(r.age, 0) + " yıl"],
          ["Dinlenme yakması (BMR)", fmtNum(r.bmr, 0) + " kalori/gün"],
          ["BMR yöntemi", r.method === "katch" ? "Katch-McArdle (vücut yağınızı kullanır)" : "Mifflin-St Jeor denklemi"],
          ["Metabolik yaş (sonucunuz)", fmtNum(r.value, 0) + " yıl"],
          ["Gerçek yaşınızla karşılaştırıldığında", diff === 0 ? "Aynı" : Math.abs(diff) + (Math.abs(diff) === 1 ? " yıl " : " yıl ") + (diff > 0 ? "büyük" : "küçük")]
        ]);
      }
    };

