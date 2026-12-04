ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "تاریخوں میں سے ایک حقیقی کیلنڈر کی تاریخ نہیں ہے۔ کیلنڈر خانوں سے دونوں تاریخیں چنیں۔" };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "تاریخ پیدائش 1900 یا اس کے بعد کی ہونی چاہیے۔ براہ کرم بعد کی تاریخ منتخب کریں۔" };
if (asof < dob) return { state: "invalid", message: "تاریخ پیدائش اس تاریخ کے بعد ہے جس کی آپ پیمائش کر رہے ہیں۔ اس تاریخ کو یا اس سے پہلے کی تاریخ پیدائش کا انتخاب کریں۔" };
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
return r.years + (r.years === 1 ? " سال، " : " سال، ") + r.months + (r.months === 1 ? " مہینہ " : " مہینے، ") + r.days + (r.days === 1 ? " دن" : " دن");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " سال، " : " سال، ") + r.months + (r.months === 1 ? " مہینہ " : " مہینے، ") + r.days + (r.days === 1 ? " دن" : " دن");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "تمہاری عمر ہے۔ " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " کل دن"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "عمر: " + text;
ctx.legendB.textContent = "زندگی کے کل دن: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "بار سالوں میں عمر دکھا رہا ہے۔ " + r.years + " 100 کے پیمانے پر");
renderTable(ctx.breakBody, [
["عمر (آپ کا نتیجہ)", text],
["کل مہینے", fmtNum(r.totalMonths, 0)],
["کل ہفتے", fmtNum(r.totalWeeks, 0)],
["کل دن", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "کار کی قیمت", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "شرح سود", min: 0, max: 100 }, { id: "years", label: "سالوں میں مدت", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "ڈپازٹ گاڑی کی قیمت سے زیادہ نہیں ہو سکتا۔ براہ کرم ڈپازٹ کم کریں یا قیمت بڑھائیں۔" };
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
sentenceText: "آپ کی ماہانہ ادائیگی ہے۔ " + fmtNum(r.value, 2) + " قرض لینے کے لیے " + fmtNum(r.borrowed, 2) +
" (ایک کار جس کی قیمت ہے۔ " + fmtNum(r.price, 2) + " کی کم جمع " + fmtNum(r.deposit, 2) + ") ختم " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " پر " + fmtNum(r.rate, 2) + "% ایک سال، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "کل سود: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ادھار کی رقم: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "بار کل سود دکھا رہا ہے۔ " + fmtNum(r.interest, 2) + " کل ادائیگی میں سے " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["کار کی قیمت", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["ادھار کی رقم", fmtNum(r.borrowed, 2)],
["ماہانہ ادائیگی (آپ کا نتیجہ)", fmtNum(r.value, 2)],
["کل سود", fmtNum(r.interest, 2)],
["کل ادا کی گئی۔ " + fmtNum(r.years, 0) + " سال", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "سینٹی میٹر میں اونچائی 50 اور 250 کے درمیان ہونی چاہیے۔ براہ کرم اس حد میں اونچائی درج کریں۔" };
if (w < 10 || w > 400) return { state: "invalid", message: "کلوگرام میں وزن 10 اور 400 کے درمیان ہونا چاہیے۔ براہ کرم اس حد میں وزن درج کریں۔" };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "انچ کی اونچائی 20 اور 100 کے درمیان ہونی چاہیے۔ براہ کرم اس حد میں اونچائی درج کریں۔" };
if (w < 22 || w > 880) return { state: "invalid", message: "پاؤنڈز میں وزن 22 اور 880 کے درمیان ہونا چاہیے۔ براہ کرم اس حد میں وزن درج کریں۔" };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "ایک صحت مند وزن" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " کلو" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "آپ کا BMI ہے۔ " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "آپ کا BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "آپ کے قد کے لیے صحت مند وزن: " + fmtNum(r.low, 1) + " کو " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "بار آپ کا BMI دکھا رہا ہے۔ " + fmtNum(r.value, 1) + " 40 کے پیمانے پر");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " سینٹی میٹر" : " میں")],
["BMI (آپ کا نتیجہ)", fmtNum(r.value, 1)],
["Category", r.cat],
["آپ کے قد کے لیے صحت مند وزن کی حد", fmtNum(r.low, 1) + " کو " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "کلوگرام میں وزن", min: 30, max: 300 }, { id: "height", label: "سینٹی میٹر میں اونچائی", min: 100, max: 250 }, { id: "age", label: "سال میں عمر", min: 10, max: 100 }],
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
sentenceText: "آپ کا بیسل میٹابولک ریٹ (BMR) تقریباً ہے۔ " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " کیلوری ایک دن";
ctx.legendB.textContent = "ہلکی سرگرمی کے ساتھ روزانہ کی ضرورت: " + fmtNum(Math.round(r.value * 1.375), 0) + " کیلوریز";
ctx.bar.setAttribute("aria-label", "بار BMR دکھا رہا ہے۔ " + fmtNum(r.value, 0) + " 3,000 کے پیمانے پر");
renderTable(ctx.breakBody, [
["آرام پر BMR (آپ کا نتیجہ)", fmtNum(r.value, 0) + " کیلوری ایک دن"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " کیلوری ایک دن"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " کیلوری ایک دن"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " کیلوری ایک دن"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "کلوگرام میں وزن", min: 30, max: 300 }, { id: "height", label: "سینٹی میٹر میں اونچائی", min: 100, max: 250 }, { id: "age", label: "سال میں عمر", min: 10, max: 100 }],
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
sentenceText: "آپ کی روزانہ کیلوری کی ضرورت (TDEE) کے بارے میں ہے۔ " + fmtNum(r.value, 0) + " کیلوری ایک دن. یہ آپ کا آرام کا جلن ہے۔ " +
fmtNum(r.bmr, 0) + " کیلوری اوقات ایک سرگرمی کا عنصر " + r.act + ". یہ صرف ایک گائیڈ ہے، ڈائیٹ پلان نہیں۔"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "روزانہ کیلوریز (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "ریسٹنگ برن (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "بار روزانہ کیلوری دکھا رہا ہے۔ " + fmtNum(r.value, 0) + " 4,000 کے پیمانے پر");
renderTable(ctx.breakBody, [
["ریسٹنگ برن (BMR)", fmtNum(r.bmr, 0) + " کیلوری ایک دن"],
["سرگرمی کا عنصر", String(r.act)],
["روزانہ کیلوریز، TDEE (آپ کا نتیجہ)", fmtNum(r.value, 0) + " کیلوری ایک دن"],
["ایک ہفتے میں تقریباً آدھا کلو وزن کم کرنا", fmtNum(r.value - 500, 0) + " کیلوری ایک دن"],
["آہستہ آہستہ وزن بڑھانے کے لیے", fmtNum(r.value + 500, 0) + " کیلوری ایک دن"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0 }, { id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " تک بڑھتا ہے " + fmtNum(r.value, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" پر " + fmtNum(r.rate, 2) + "% ایک سال، مرکب " + (r.n === 1 ? "سال میں ایک بار" : r.n + " ایک سال میں بار") + "، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "حاصل کردہ سود: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ابتدائی رقم: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "بار کمائی گئی سود دکھا رہی ہے۔ " + fmtNum(r.interest, 2) + " مستقبل کی قیمت سے باہر " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ابتدائی رقم", fmtNum(r.principal, 2)],
["سود کمایا", fmtNum(r.interest, 2)],
["مستقبل کی قیمت (آپ کا نتیجہ)", fmtNum(r.value, 2)],
["مؤثر سالانہ شرح", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "تاریخوں میں سے ایک حقیقی کیلنڈر کی تاریخ نہیں ہے۔ کیلنڈر خانوں سے دونوں تاریخیں چنیں۔" };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "دونوں تاریخیں 1900 اور 2100 کے درمیان ہونی چاہئیں۔ براہ کرم اس حد کے اندر کی تاریخیں چنیں۔" };
}
var g = readNums(v, [{ id: "days", label: "دنوں کی تعداد", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " دن" : " دن"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " دن" : " دن");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " دن پہلے " : fmtNum(r.days, 0) + " دنوں کے بعد ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "ہیں " + betweenText + " کے درمیان " + fmtDateLong(r.start) + " اور " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " ہے " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "تاریخوں کے درمیان دن: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے۔ " + betweenText + " ایک سال کے پیمانے پر");
renderTable(ctx.breakBody, [
["دو تاریخوں کے درمیان کے دن (آپ کا نتیجہ)", betweenText],
[fmtNum(r.days, 0) + " دنوں کے بعد " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " دن پہلے " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "فروخت کی قیمت ہے۔ " + fmtNum(r.value, 2) + " بچانے کے بعد " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "کی قیمت سے چھوٹ " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "فروخت کی قیمت: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "آپ محفوظ کریں: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "بار فروخت کی قیمت دکھا رہا ہے۔ " + fmtNum(r.value, 2) + " پوری قیمت سے باہر " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["پوری قیمت", fmtNum(r.price, 2)],
["رعایت (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["آپ بچائیں۔", fmtNum(r.saved, 2)],
["فروخت کی قیمت (آپ کا نتیجہ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "پہلا ٹاپ نمبر", min: -LIMIT, max: LIMIT }, { id: "d1", label: "پہلا نیچے نمبر", min: -LIMIT, max: LIMIT }, { id: "n2", label: "دوسرا ٹاپ نمبر", min: -LIMIT, max: LIMIT }, { id: "d2", label: "دوسرا نیچے نمبر", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "کسی کسر کے نیچے صفر نہیں ہو سکتا۔ کسی بھی زیرو نچلے نمبر کو دوسرے نمبر میں تبدیل کریں۔" };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "کسر کو اوپر اور نیچے پورے نمبر کی ضرورت ہے۔ پورے نمبر ٹائپ کریں، مثال کے طور پر 1 سے زیادہ 2۔" };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "آپ صفر کی مالیت کے کسی حصے سے تقسیم نہیں کر سکتے۔ دوسرے حصے کو اس میں تبدیل کریں جو صفر نہ ہو۔" };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (کے بارے میں " + fmtNum(r.value, 2) + " اعشاریہ کے طور پر)۔"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "جواب: " + frac;
ctx.legendB.textContent = "اعشاریہ کے طور پر: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "بار جواب دکھا رہا ہے۔ " + frac + " 1 کے حصہ کے طور پر");
renderTable(ctx.breakBody, [
["پہلا حصہ", r.n1 + "/" + r.d1],
["دوسرا حصہ", r.n2 + "/" + r.d2],
["ایک حصہ کے طور پر جواب دیں (آپ کا نتیجہ)", frac],
["اعشاریہ کے طور پر جواب دیں۔", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("AUD", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("AUD", r.salary) +
"، بغیر کسی کٹوتیوں یا آفسیٹ کے دعوی کے کام کیا۔ میڈیکیئر لیوی شامل نہیں ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "ٹیکس فری حد: A$18,200";
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("AUD", r.value) + " تنخواہ سے باہر " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("AUD", r.salary)],
["ٹیکس فری حد", "A$18,200"],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("AUD", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("AUD", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا وفاقی انکم ٹیکس ہے۔ " + fmtMoney("CAD", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("CAD", r.salary) +
", کی بنیادی ذاتی رقم کریڈٹ کے بعد " + fmtMoney("CAD", r.credit) + ". صوبائی ٹیکس شامل نہیں ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "وفاقی انکم ٹیکس: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "بنیادی ذاتی رقم: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "بار وفاقی انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("CAD", r.value) + " تنخواہ سے باہر " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("CAD", r.salary)],
["کریڈٹ سے پہلے بریکٹ پر ٹیکس", fmtMoney("CAD", r.gross)],
["بنیادی ذاتی رقم", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["وفاقی انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("CAD", r.value)],
["وفاقی ٹیکس ایک ماہ", fmtMoney("CAD", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }, { id: "code", label: "ٹیکس کوڈ نمبر", min: 0, max: 9999 }],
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
sentenceText: "آپ کا انکم ٹیکس ہے۔ " + fmtMoney("GBP", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("GBP", r.salary) +
"کے ذاتی الاؤنس کے بعد " + fmtMoney("GBP", r.pa) + " ٹیکس کوڈ پر " + fmtNum(r.code, 0) + "L. نیشنل انشورنس شامل نہیں ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "انکم ٹیکس: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "قابل ٹیکس آمدنی: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "بار انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("GBP", r.value) + " تنخواہ سے باہر " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("GBP", r.salary)],
["ذاتی الاؤنس", "\u2212" + fmtMoney("GBP", r.pa)],
["قابل ٹیکس آمدنی", fmtMoney("GBP", r.taxable)],
["انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("GBP", r.value)],
["انکم ٹیکس ایک ماہ", fmtMoney("GBP", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کا وفاقی انکم ٹیکس ہے۔ " + fmtMoney("USD", r.value) + " کی تنخواہ پر ایک سال " + fmtMoney("USD", r.salary) +
"، کے بعد " + fmtMoney("USD", r.ded) + " معیاری کٹوتی. ریاستی ٹیکس اور FICA شامل نہیں ہیں۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "وفاقی انکم ٹیکس: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "قابل ٹیکس آمدنی: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "بار وفاقی انکم ٹیکس دکھا رہا ہے۔ " + fmtMoney("USD", r.value) + " تنخواہ سے باہر " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("USD", r.salary)],
["معیاری کٹوتی", "\u2212" + fmtMoney("USD", r.ded)],
["قابل ٹیکس آمدنی", fmtMoney("USD", r.taxable)],
["وفاقی انکم ٹیکس (آپ کا نتیجہ)", fmtMoney("USD", r.value)],
["وفاقی ٹیکس ایک ماہ", fmtMoney("USD", r.monthly)],
["ٹیکس کی موثر شرح", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "برائے نام سالانہ شرح", min: 0, max: 100 }],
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
sentenceText: "سالانہ پیداوار (APY) ہے۔ " + fmtPct(r.value) + " کی معمولی شرح کے لیے " + fmtNum(r.rate, 2) +
"% ایک سال مرکب " + (r.n === 1 ? "سال میں ایک بار" : r.n + " ایک سال میں بار") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "اے پی وائی: " + fmtPct(r.value);
ctx.legendB.textContent = "برائے نام شرح: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "بار جو سالانہ پیداوار دکھا رہی ہے۔ " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["برائے نام سالانہ شرح", fmtPct(r.rate)],
["ٹائمز ایک سال میں بڑھ گئے۔", String(r.n)],
["سالانہ پیداوار، APY (آپ کا نتیجہ)", fmtPct(r.value)],
["جو 100 ایک سال میں بڑھتا ہے۔", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "قرض کی رقم", min: 0 }, { id: "rate", label: "شرح سود", min: 0, max: 100 }, { id: "years", label: "سالوں میں مدت", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "آپ کی ماہانہ ادائیگی ہے۔ " + fmtNum(r.value, 2) + " کے قرض کے لیے " + fmtNum(r.loan, 2) +
" ختم " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " پر " + fmtNum(r.rate, 2) + "% ایک سال، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "کل سود: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ادھار کی رقم: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "بار کل سود دکھا رہا ہے۔ " + fmtNum(r.interest, 2) + " کل ادائیگی میں سے " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["ادھار کی رقم", fmtNum(r.loan, 2)],
["ماہانہ ادائیگی (آپ کا نتیجہ)", fmtNum(r.value, 2)],
["کل سود", fmtNum(r.interest, 2)],
["کل ادا کی گئی۔ " + fmtNum(r.years, 0) + " سال", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "قرض کی رقم", min: 0 }, { id: "rate", label: "شرح سود", min: 0, max: 100 }, { id: "years", label: "سالوں میں مدت", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "آپ کی ماہانہ ادائیگی ہے۔ " + fmtMoney(cur, r.value) + " کے قرض کے لیے " + fmtMoney(cur, r.loan) +
" ختم " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " پر " + fmtNum(r.rate, 2) + "% ایک سال."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "کل سود: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "بار کل سود دکھا رہا ہے۔ " + fmtMoney(cur, r.interest) + " کل ادائیگی میں سے " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["قرض کی رقم", fmtMoney(cur, r.loan)],
["ماہانہ ادائیگی (آپ کا نتیجہ)", fmtMoney(cur, r.value)],
["کل سود", fmtMoney(cur, r.interest)],
["کل ادا کی گئی۔ " + fmtNum(r.years, 0) + " سال", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " اضافہ" : (r.value < 0 ? " کمی" : " کوئی تبدیلی نہیں");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "ایک اضافہ" : (r.value < 0 ? "کمی" : "کوئی تبدیلی نہیں");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "سے " + fmtNum(r.a, 2) + " کو " + fmtNum(r.b, 2) + " ہے " + word + " کی " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "نئی قدر: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "دو قدروں میں سے بڑی کے خلاف ماپا گیا۔";
ctx.bar.setAttribute("aria-label", "بار نئی قدر دکھا رہا ہے۔ " + fmtNum(r.b, 2) + " پرانی قدر کے خلاف " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["پرانی قدر", fmtNum(r.a, 2)],
["نئی قدر", fmtNum(r.b, 2)],
["فرق (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["تبدیل کریں (آپ کا نتیجہ)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "کا % " + fmtNum(r.b, 2) + " ہے " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "آپ کا نتیجہ: " + fmtNum(part, 2);
ctx.legendB.textContent = "باقی: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے۔ " + fmtNum(part, 2) + " سے باہر " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["کا 1% " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["کا 10% " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "کا % " + fmtNum(r.b, 2) + " (آپ کا نتیجہ)", fmtNum(part, 2)],
["کیا بچا ہے (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["پورا نمبر", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "موجودہ بچت", min: 0 }, { id: "monthly", label: "ماہانہ بچت", min: 0 }, { id: "rate", label: "سالانہ ترقی کی شرح جس کی آپ توقع کرتے ہیں۔", min: 0, max: 100 }, { id: "years", label: "ریٹائرمنٹ تک سال", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "آپ کی بچت قابل قدر ہوسکتی ہے۔ " + fmtNum(r.value, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" اگر وہ بڑھتے ہیں " + fmtNum(r.rate, 2) + "% ایک سال اور آپ کو بچانے کے " + fmtNum(r.monthly, 2) +
" ایک مہینہ، آپ کی اپنی کرنسی میں۔ شرح نمو آپ کا اپنا مفروضہ ہے، وعدہ نہیں۔"
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "نمو: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "آپ جس میں ادائیگی کرتے ہیں: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "بار نمو دکھا رہا ہے۔ " + fmtNum(r.growth, 2) + " متوقع برتن سے باہر " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["موجودہ بچت", fmtNum(r.current, 2)],
["ماہانہ بچت", fmtNum(r.monthly, 2)],
["کل جو آپ ادا کرتے ہیں۔", fmtNum(r.paid, 2)],
["پر ترقی " + fmtNum(r.rate, 2) + "% ایک سال", fmtNum(r.growth, 2)],
["متوقع برتن (آپ کا نتیجہ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }, { id: "hours", label: "گھنٹے فی ہفتہ", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "ہفتے ایک سال کام کرتے تھے۔", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "آپ کی فی گھنٹہ کی شرح ہے۔ " + fmtNum(r.value, 2) + " کی سالانہ تنخواہ کے لیے " + fmtNum(r.salary, 2) +
" پر " + fmtNum(r.hours, 0) + " ہفتے میں گھنٹے " + fmtNum(r.weeks, 0) + " ہفتے میں ایک سال، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "فی گھنٹہ کی شرح: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "گھنٹے ایک سال: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "بار فی گھنٹہ کی شرح دکھا رہا ہے۔ " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["سالانہ تنخواہ", fmtNum(r.salary, 2)],
["گھنٹے فی ہفتہ", fmtNum(r.hours, 0)],
["سال میں ہفتے", fmtNum(r.weeks, 0)],
["گھنٹے ایک سال", fmtNum(r.hoursYear, 0)],
["گھنٹہ کی شرح (آپ کا نتیجہ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "ٹیکس سے پہلے کی قیمت", min: 0 }, { id: "rate", label: "سیلز ٹیکس کی شرح", min: 0, max: 100 }],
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
sentenceText: "ادا کرنے کی کل رقم ہے۔ " + fmtNum(r.value, 2) + ": کی قیمت " + fmtNum(r.price, 2) + " کے علاوہ سیلز ٹیکس " +
fmtNum(r.tax, 2) + " پر " + fmtNum(r.rate, 2) + "%، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "سیلز ٹیکس: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "ٹیکس سے پہلے قیمت: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "بار سیلز ٹیکس دکھا رہا ہے۔ " + fmtNum(r.tax, 2) + " کل میں سے " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ٹیکس سے پہلے کی قیمت", fmtNum(r.price, 2)],
["سیلز ٹیکس کی شرح", fmtNum(r.rate, 2) + "%"],
["سیلز ٹیکس", fmtNum(r.tax, 2)],
["ادائیگی کے لیے کل (آپ کا نتیجہ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "ہدف کی رقم", min: 0, allowZero: false }, { id: "years", label: "سال بچانے کے لیے", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }],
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
sentenceText: "محفوظ کریں۔ " + fmtNum(r.value, 2) + " کے لئے ایک ماہ " + fmtNum(r.months, 0) + " مہینے تک پہنچنے کے لئے " +
fmtNum(r.target, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " پر " + fmtNum(r.rate, 2) + "% ایک سال، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "آپ اس میں ادائیگی کریں: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "سود کا اضافہ: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے کہ آپ کیا ادائیگی کرتے ہیں۔ " + fmtNum(r.paid, 2) + " ہدف سے باہر " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["ہدف کی رقم", fmtNum(r.target, 2)],
["ماہانہ بچت (آپ کا نتیجہ)", fmtNum(r.value, 2)],
["بچت کے مہینے", fmtNum(r.months, 0)],
["کل جو آپ ادا کرتے ہیں۔", fmtNum(r.paid, 2)],
["راستے میں سود کمایا", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "یہ رقم بہت لمبی ہے۔ اسے 200 حروف سے کم رکھیں۔" };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "اس رقم پر کام نہیں کیا جا سکتا: " + (e && e.message ? e.message : "بریکٹ اور علامتوں کو چیک کریں۔") + " زاویہ ڈگری میں ہیں، اور % کا مطلب ہے فیصد (50% 0.5 ہے)۔" };
}
if (!isFinite(value)) return { state: "invalid", message: "یہ رقم ایک عدد کے طور پر دکھانے کے لیے بہت بڑی ہے۔ چھوٹے نمبر آزمائیں۔" };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". زاویے ڈگری میں ہیں، اور جواب نصف سے 10 اعشاریہ تک گول کیا گیا ہے۔"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "جواب: " + fmtSci(r.value);
ctx.legendB.textContent = "رقم: " + r.expr;
ctx.bar.setAttribute("aria-label", "بار جواب دکھا رہا ہے۔ " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["جواب (آپ کا نتیجہ)", fmtSci(r.value)],
["2 اعشاریہ دو جگہوں کا جواب دیں۔", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0 }, { id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "کل ہے۔ " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " پلس " + fmtNum(r.interest, 2) +
" پر سادہ سود " + fmtNum(r.rate, 2) + "% ایک سال کے لئے " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "حاصل کردہ سود: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ابتدائی رقم: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "بار سود دکھا رہا ہے۔ " + fmtNum(r.interest, 2) + " کل میں سے " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ابتدائی رقم", fmtNum(r.principal, 2)],
["سادہ سود", fmtNum(r.interest, 2)],
["کل رقم (آپ کا نتیجہ)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "معیاری انحراف کے لیے کم از کم دو نمبر درکار ہیں۔ دو یا زیادہ نمبرز کو کوما سے الگ کرکے ٹائپ کریں۔" };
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
sentenceText: "آپ کا معیاری انحراف " + r.nums.length + " نمبرز ہے " + fmtNum(r.value, 4) +
" (آبادی کے معیاری انحراف، کے وسط سے کام کیا گیا۔ " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "معیاری انحراف: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "مطلب: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "بار معیاری انحراف دکھا رہا ہے۔ " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["کتنے نمبر؟", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["معیاری انحراف (آپ کا نتیجہ)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("AUD", r.value) + " ایک سال (" + fmtMoney("AUD", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("AUD", r.salary) + " انکم ٹیکس اور میڈیکیئر لیوی کے بعد۔ آپ کا آجر بھی ادائیگی کرتا ہے۔ " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "ٹیکس اور لیوی ختم: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("AUD", r.value) + " تنخواہ سے باہر " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("AUD", r.salary)],
["انکم ٹیکس", "\u2212" + fmtMoney("AUD", r.tax)],
["میڈیکیئر لیوی (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("AUD", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("AUD", r.monthly)],
["آپ کے آجر کی طرف سے سپر ادائیگی (12%، سب سے اوپر)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("CAD", r.value) + " ایک سال (" + fmtMoney("CAD", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("CAD", r.salary) + " وفاقی انکم ٹیکس، CPP اور EI کے بعد۔ صوبائی ٹیکس شامل نہیں ہے، اور کیوبیک کا احاطہ نہیں کیا گیا ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "وفاقی ٹیکس، سی پی پی اور ای آئی ختم: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("CAD", r.value) + " تنخواہ سے باہر " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("CAD", r.salary)],
["وفاقی انکم ٹیکس", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (دوسری اضافی شراکت)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["ایمپلائمنٹ انشورنس (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("CAD", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }, { id: "code", label: "ٹیکس کوڈ نمبر", min: 0, max: 9999 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("GBP", r.value) + " ایک سال (" + fmtMoney("GBP", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("GBP", r.salary) + " انکم ٹیکس اور نیشنل انشورنس کے بعد، ٹیکس کوڈ پر " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "ٹیکس اور قومی بیمہ لیا گیا: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("GBP", r.value) + " تنخواہ سے باہر " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("GBP", r.salary)],
["انکم ٹیکس", "\u2212" + fmtMoney("GBP", r.tax)],
["نیشنل انشورنس (کلاس 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("GBP", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "سالانہ تنخواہ", min: 0 }],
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
sentenceText: "آپ کی خالص تنخواہ ہے " + fmtMoney("USD", r.value) + " ایک سال (" + fmtMoney("USD", r.monthly) +
" ایک ماہ) کی تنخواہ سے " + fmtMoney("USD", r.salary) + " وفاقی انکم ٹیکس اور FICA کے بعد۔ ریاستی ٹیکس شامل نہیں ہے۔"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "خالص تنخواہ: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "ٹیکس اور FICA لیا گیا: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "بار خالص تنخواہ دکھا رہا ہے۔ " + fmtMoney("USD", r.value) + " تنخواہ سے باہر " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["مجموعی تنخواہ", fmtMoney("USD", r.salary)],
["وفاقی انکم ٹیکس", "\u2212" + fmtMoney("USD", r.fed)],
["سماجی تحفظ (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["میڈیکیئر (1.45% پلس اضافی 0.9% اگر یہ لاگو ہوتا ہے)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["ٹیک ہوم تنخواہ ایک سال (آپ کا نتیجہ)", fmtMoney("USD", r.value)],
["ٹیک ہوم تنخواہ ایک ماہ", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "اوقات میں سے ایک درست نہیں ہے۔ گھنٹے 0 سے 23 اور منٹ 0 سے 59 تک چلتے ہیں۔" };
var g = readNums(v, [{ id: "hours", label: "شامل کرنے یا گھٹانے کے لیے گھنٹے", min: 0, max: 23 }, { id: "minutes", label: "جوڑنے یا گھٹانے کے لیے منٹ", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "مائنس " : "پلس ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "درمیان کا وقت " + fmtClock(r.start) + " اور " + fmtClock(r.end) + " ہے " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " ہے " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "دونوں اوقات کے درمیان کا وقت: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے۔ " + durText + " پورے دن سے باہر");
renderTable(ctx.breakBody, [
["دو اوقات کے درمیان کا وقت (آپ کا نتیجہ)", durText],
[fmtClock(r.start) + " پلس " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " مائنس " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "کل بل", min: 0 }, { id: "tip", label: "ٹپ فیصد", min: 0, max: 100 }, { id: "people", label: "لوگوں کی تعداد", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "میں سے ہر ایک " + fmtNum(r.people, 0) + " لوگ ادا کرتے ہیں " + fmtNum(r.value, 2) + ": کا بل " + fmtNum(r.bill, 2) +
" کے علاوہ ایک ٹپ " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) ہے۔ " + fmtNum(r.total, 2) + " مجموعی طور پر، آپ کی اپنی کرنسی میں۔"
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "ہر شخص ادا کرتا ہے: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "ٹپ: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "ٹپ دکھاتے ہوئے بار " + fmtNum(r.tipAmt, 2) + " کل میں سے " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["ٹپ (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["ادا کرنے کے لیے کل", fmtNum(r.total, 2)],
["لوگوں کی تعداد", fmtNum(r.people, 0)],
["ہر شخص ادائیگی کرتا ہے (آپ کا نتیجہ)", fmtNum(r.value, 2)],
["ٹپ فی شخص", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT کی شرح", min: 0, max: 100 }],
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
? "VAT کے بغیر قیمت ہے۔ " + fmtNum(r.net, 2) + ": اندر VAT " + fmtNum(r.gross, 2) + " پر " + fmtNum(r.rate, 2) + "% ہے " + fmtNum(r.vat, 2) + "."
: "VAT کے ساتھ قیمت ہے۔ " + fmtNum(r.gross, 2) + ": VAT کا " + fmtNum(r.vat, 2) + " پر " + fmtNum(r.rate, 2) + "% پر " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "خالص قیمت: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "بار VAT دکھا رہا ہے۔ " + fmtNum(r.vat, 2) + " مجموعی قیمت سے باہر " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["خالص قیمت (بغیر VAT)", fmtNum(r.net, 2)],
["VAT پر " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["مجموعی قیمت (VAT کے ساتھ)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " ہے " + fmtPct(r.value) + " کی " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "حصہ: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "باقی تمام: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "بار دکھا رہا ہے۔ " + fmtNum(r.a, 2) + " کے طور پر " + fmtPct(r.value) + " کی " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["پورا نمبر", fmtNum(r.b, 2)],
["شیئر کریں (آپ کا نتیجہ)", fmtPct(r.value)],
["باقی سارا (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Number of shares", min: 0, allowZero: false }, { id: "price", label: "Share price", min: 0, allowZero: false }, { id: "div", label: "Yearly dividend per share", min: 0 }, { id: "divgrowth", label: "Dividend growth a year", min: -90, max: 100 }, { id: "pricegrowth", label: "Share price growth a year", min: -90, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Dividend tax rate", min: 0, max: 100 }],
          "Type the shares, price, dividend and years and the projection appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\u201CYears\u201D must be a whole number of years, because dividends here are paid once a year. Please enter a whole number." };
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
          sentenceText: fmtNum(r.startShares, 2) + " شیئرز " + fmtNum(r.startValue, 2) + " میں خریدے گئے " + fmtNum(r.value, 2) +
            " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "سال", "سال") + " کے ہو سکتے ہیں، ادا کرتے ہوئے " + fmtNum(r.totalDiv, 2) +
            " in dividends after tax along the way, in your own currency. Dividends and prices are your own assumptions, not a promise."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "قدر میں نمو: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "ابتدائی قدر: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Bar showing growth in value " + fmtNum(growth, 2) + " out of the end value " + fmtNum(r.value, 2));
        var rows = [
          ["Starting value (" + fmtNum(r.startShares, 2) + " shares at " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["موصول کل ڈیویڈنڈز (ٹیکس کے بعد)", fmtNum(r.totalDiv, 2)],
          ["آخر میں شیئرز", fmtNum(r.endShares, 2)],
          ["Share price at the end", fmtNum(r.endPrice, 2)],
          ["End portfolio value (your result)", fmtNum(r.value, 2)],
          ["آخری سال میں ڈیویڈنڈ آمدنی (ٹیکس سے پہلے)", fmtNum(r.finalYearDiv, 2)],
          ["Yield on cost (final-year dividend \u00F7 starting value)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Year " + row.year + " dividend (after tax)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Yearly dividend per share", min: 0 }, { id: "price", label: "Share price", min: 0, allowZero: false }],
          "Type the yearly dividend per share and the share price and the yield appears here \u2014 no button to press.");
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
          sentenceText: "ڈیویڈنڈ " + fmtNum(r.div, 2) + " سال میں شیئر پر جس کی قیمت " + fmtNum(r.price, 2) +
            " ہے ڈیویڈنڈ پیداوار " + fmtPct(r.value) + "۔ سو شیئرز ادا کریں گے " + fmtNum(r.yearly100, 2) +
            " a year, about " + fmtNum(r.monthly100, 2) + " a month, in your own currency."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "ڈیویڈنڈ پیداوار: " + fmtPct(r.value);
        ctx.legendB.textContent = "شیئر قیمت: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "بار جو ڈیویڈنڈ پیداوار دکھاتا ہے " + fmtPct(r.value) + " 10% تک کے پیمانے پر");
        var rows = [
          ["Yearly dividend per share", fmtNum(r.div, 2)],
          ["Share price", fmtNum(r.price, 2)],
          ["Dividend yield (your result)", fmtPct(r.value)],
          ["100 شیئرز سے سالانہ ڈیویڈنڈ", fmtNum(r.yearly100, 2)],
          ["100 شیئرز سے اوسط ماہانہ آمدنی", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividend per share needed for a " + target + "% yield at this price", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "ڈیویڈنڈ رقم", min: 0, allowZero: false }],
          "Type the dividend amount and pick the country and rates, and the tax appears here \u2014 no button to press.");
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
            sentenceText: "امریکی وفاقی ٹیکس " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " dividend at " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", plus the 3.8% net investment income tax," : "") +
              " ہے " + fmtNum(r.tax, 2) + "، بچتا ہے " + fmtNum(r.after, 2) + " after tax, in US dollars. State tax is not included."
          });
          rows = [
            ["ڈیویڈنڈ رقم", fmtNum(r.amount, 2)],
            ["ڈیویڈنڈ قسم", r.qualified ? "Qualified" : "Non-qualified"],
            ["آپ کی منتخب وفاقی شرح", fmtPct(r.rate)],
            ["اس شرح پر وفاقی ٹیکس", fmtNum(r.amount * r.rate / 100, 2)],
            ["خالص سرمایہ کاری آمدنی ٹیکس (3.8%)", fmtNum(r.niit, 2)],
            ["Total federal tax (your result)", fmtNum(r.tax, 2)],
            ["ٹیکس کے بعد بچا ڈیویڈنڈ", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "کینیڈین وفاقی ٹیکس " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " dividend at a " + fmtNum(r.crate, 2) + "% federal marginal rate is " + fmtNum(r.tax, 2) +
              " after the federal dividend tax credit, leaving " + fmtNum(r.after, 2) + " after federal tax, in Canadian dollars. Provincial tax and the provincial credit are not included."
          });
          rows = [
            ["ڈیویڈنڈ رقم", fmtNum(r.amount, 2)],
            ["ڈیویڈنڈ قسم", r.eligible ? "Eligible" : "Non-eligible"],
            ["گراس اپ شدہ (قابل ٹیکس) رقم", fmtNum(r.taxable, 2)],
            ["Federal tax before the credit", fmtNum(r.fed, 2)],
            ["وفاقی ڈیویڈنڈ ٹیکس کریڈٹ", "\u2212" + fmtNum(r.credit, 2)],
            ["Net federal tax (your result)", fmtNum(r.tax, 2)],
            ["Dividend left after federal tax", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "ٹیکس: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "آپ رکھتے ہیں: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "بار جو ٹیکس دکھاتا ہے " + fmtNum(r.tax, 2) + " ڈیویڈنڈ میں سے " + fmtNum(r.amount, 2));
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
          { id: "price", label: "کشتی کی قیمت", min: 0, allowZero: false },
          { id: "down", label: "پیشگی ادائیگی", min: 0 },
          { id: "years", label: "قرض کی مدت (سال)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "شرح سود (APR)", min: 0, max: 40 }
        ], "کشتی کی قیمت، پیشگی ادائیگی، مدت اور شرح لکھیں اور ماہانہ ادائیگی یہاں ظاہر ہوتی ہے — کوئی بٹن دبانا نہیں۔");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«قرض کی مدت (سال)» پورے سالوں کی تعداد ہونی چاہیے، جیسے 5 یا 10۔ براہ کرم پورا عدد درج کریں۔" };
        if (down >= price) return { state: "invalid", message: "پیشگی ادائیگی کشتی کی قیمت سے کم ہونی چاہیے، ورنہ ادھار لینے کے لیے کچھ نہیں بچتا۔ براہ کرم کم پیشگی ادائیگی درج کریں۔" };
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
          sentenceText: "قرض لینا " + fmtNum(r.loan, 2) + " سے زیادہ " + r.years + pluralWord(r.years, " سال", " years") + " پر " + fmtNum(r.apr, 2) + "% کی لاگت آتی ہے " + fmtNum(r.value, 2) + " ماہانہ۔ صرف سود بنتا ہے " + fmtNum(r.totalInterest, 2) + "، لہٰذا کشتی کی لاگت ہے " + fmtNum(r.totalCost, 2) + " آپ کی پیشگی ادائیگی سمیت کل ملا کر۔"
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "سود: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "ادا کیا گیا قرض: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "سود دکھانے والا بار ہے " + fmtNum(ipct, 1) + " فیصد، اس سب کا جو آپ قرض دہندہ کو ادا کرتے ہیں");
        var rows = [
          ["کشتی کی قیمت", fmtNum(r.price, 2)],
          ["پیشگی ادائیگی", fmtNum(r.down, 2)],
          ["ادھار کی رقم", fmtNum(r.loan, 2)],
          ["ماہانہ ادائیگی (آپ کا نتیجہ)", fmtNum(r.value, 2)],
          ["قرض پر کل سود", fmtNum(r.totalInterest, 2)],
          ["تمام ادائیگیوں کا مجموعہ", fmtNum(r.totalPayments, 2)],
          ["پیشگی ادائیگی سمیت کل لاگت", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["سال کے بعد باقی بیلنس " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "خریداری کی رقم", min: 0, allowZero: false },
          { id: "rate", label: "شرح سود", min: 0, max: 20 },
          { id: "years", label: "رکھے گئے سال", min: 0, allowZero: false, max: 30 }
        ], "ایک سیریز منتخب کریں، رقم، شرح اور بانڈ کتنی دیر رکھا جائے لکھیں اور مالیت یہاں ظاہر ہوتی ہے — کوئی بٹن دبانا نہیں۔");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "«رکھے گئے سال» پورے نصف سالوں میں ہونے چاہئیں (0.5, 1, 1.5, 2 …) کیونکہ بچت بانڈ کا سود ہر چھ ماہ میں شامل ہوتا ہے۔ براہ کرم اسے درست کریں۔" };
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
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " بانڈ جو کما رہا ہے " + fmtNum(r.rate, 2) + "% کی مالیت ہوگی " + fmtNum(r.value, 2) + " کے بعد " + fmtSci(r.years) + pluralWord(r.years, " سال", " years") + " \u2014 " + fmtNum(r.interest, 2) + " اس میں سے سود ہے۔";
        if (r.guaranteed) sentence += " یہ اعداد خزانے کی اس ضمانت کا استعمال کرتے ہیں کہ Series EE بانڈ 20 سال میں کم از کم اس کی خریداری قیمت سے دوگنا ہوگا، کیونکہ شرح اکیلی اسے وہاں نہیں پہنچاتی۔";
        if (r.penalty > 0) sentence += " 5 سال سے پہلے کیش کرانے پر آخری 3 ماہ کا سود ضبط ہو جائے گا، اور ملے گا " + fmtNum(r.redeem, 2) + " اس کے بجائے۔";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "کمایا گیا سود: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "آپ نے درج کیا: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "سود دکھانے والا بار ہے " + fmtNum(ipct, 1) + " فیصد، بانڈ کی مالیت کا");
        var rows = [
          ["بانڈ سیریز", name],
          ["خریداری کی رقم", fmtNum(r.amount, 2)],
          ["استعمال شدہ شرح سود", fmtNum(r.rate, 2) + "%"],
          ["رکھے گئے سال", fmtSci(r.years)],
          ["سود کمایا", fmtNum(r.interest, 2)],
          ["موجودہ مالیت (آپ کا نتیجہ)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20 سالہ دوگنا ہونے کی ضمانت لاگو کی گئی", "ہاں — مالیت بڑھا کر " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["اگر آج کیش کرایا جائے تو مالیت (3 ماہ کا سود ضبط)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "گھر کی قیمت", min: 0, allowZero: false },
          { id: "down", label: "پیشگی ادائیگی", min: 0 },
          { id: "income", label: "خود روزگار آمدنی (2 سالہ اوسط)", min: 0, allowZero: false },
          { id: "debts", label: "ماہانہ قرضے", min: 0 },
          { id: "rate", label: "شرح سود", min: 0, max: 30 },
          { id: "years", label: "قرض کی مدت (سال)", min: 0, allowZero: false, max: 40 }
        ], "گھر کی قیمت، پیشگی ادائیگی، آپ کی اوسط خود روزگار آمدنی، قرضے، شرح اور مدت لکھیں اور ادائیگی اور تناسب یہاں ظاہر ہوتے ہیں — کوئی بٹن دبانا نہیں۔");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "«قرض کی مدت (سال)» پورے سالوں کی تعداد ہونی چاہیے، جیسے 15 یا 30۔ براہ کرم پورا عدد درج کریں۔" };
        if (down >= price) return { state: "invalid", message: "پیشگی ادائیگی گھر کی قیمت سے کم ہونی چاہیے، ورنہ ادھار لینے کے لیے کچھ نہیں بچتا۔ براہ کرم کم پیشگی ادائیگی درج کریں۔" };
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
          ? "یہ ادائیگی اس 28/43 رہنمائی کے اندر ہے جو قرض دہندگان عام طور پر استعمال کرتے ہیں۔"
          : "یہ ادائیگی اس 28/43 رہنمائی سے زیادہ ہے جو قرض دہندگان عام طور پر استعمال کرتے ہیں — ان اعداد پر رہنمائی کے اندر سب سے بڑی ادائیگی ہے " + fmtNum(r.maxPmt, 2) + "، جس سے تقریباً اتنی مالیت کا گھر ممکن ہے " + fmtNum(r.maxPrice, 2) + " آپ کی پیشگی ادائیگی کے ساتھ۔";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "ادائیگی برائے " + fmtNum(r.loan, 2) + " پر " + fmtNum(r.rate, 2) + "% سے زیادہ " + r.years + " سال ہے " + fmtNum(r.value, 2) + " ماہانہ۔ اوسط ماہانہ آمدنی کے مقابلے میں " + fmtNum(r.mi, 2) + " یعنی فرنٹ اینڈ تناسب ہے " + fmtNum(r.front, 2) + "% اور بیک اینڈ تناسب " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "بیک اینڈ تناسب: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "عام رہنمائی حد: 43%";
        ctx.bar.setAttribute("aria-label", "بیک اینڈ تناسب دکھانے والا بار " + fmtNum(r.back, 2) + " فیصد، 43 فیصد رہنمائی حد کے مقابلے میں");
        renderTable(ctx.breakBody, [
          ["گھر کی قیمت", fmtNum(r.price, 2)],
          ["پیشگی ادائیگی", fmtNum(r.down, 2)],
          ["ادھار کی رقم", fmtNum(r.loan, 2)],
          ["ماہانہ ادائیگی (آپ کا نتیجہ)", fmtNum(r.value, 2)],
          ["اوسط ماہانہ آمدنی (2 سالہ اوسط ÷ 12)", fmtNum(r.mi, 2)],
          ["فرنٹ اینڈ تناسب (صرف ادائیگی)", fmtNum(r.front, 2) + "%"],
          ["بیک اینڈ تناسب (ادائیگی + قرضے)", fmtNum(r.back, 2) + "%"],
          ["28/43 رہنمائی کے اندر سب سے بڑی ادائیگی", fmtNum(r.maxPmt, 2)],
          ["رہنمائی کے اندر سب سے مہنگا گھر (آپ کی پیشگی ادائیگی کے ساتھ)", fmtNum(r.maxPrice, 2)],
          ["28/43 رہنمائی کے اندر؟", r.within ? "ہاں" : "نہیں"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "اوپر ایک اظہار لکھیں — مثال کے طور پر 36/48، 7/4، 12:18 یا 2x+3x — اور آسان کردہ شکل یہاں ظاہر ہوتی ہے۔ پہلے منتخب کریں کہ یہ کس قسم کا اظہار ہے۔" };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "» کوئی کسر نہیں ہے جسے یہ ٹول پڑھ سکے۔ اوپر/نیچے کی شکل پورے اعداد کے ساتھ استعمال کریں، جیسے 36/48۔" };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "کسر کا نیچے والا حصہ 0 نہیں ہو سکتا — صفر سے تقسیم کا کوئی جواب نہیں۔ براہ کرم نیچے والا عدد بدلیں۔" };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("سب سے بڑا مشترک مقسوم علیہ برائے " + Math.abs(num) + " اور " + den + " ہے " + d + ".");
          if (d > 1) steps.push("اوپر اور نیچے کو تقسیم کریں " + d + ": " + num + " \u00F7 " + d + " = " + rn + " اور " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("اوپر اور نیچے کا 1 سے بڑا کوئی مشترک عامل نہیں، لہٰذا کسر پہلے ہی کم ترین اصطلاحات میں ہے۔");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "کسر";
          } else {
            kindLabel = "مخلوط عدد";
            if (rd === 1) { result = String(rn); steps.push("نیچے والا اوپر کو بالکل تقسیم کرتا ہے، لہٰذا جواب پورا عدد ہے " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("اوپر والا نیچے والے سے چھوٹا ہے، لہٰذا یہ مناسب کسر ہی رہتی ہے: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("تقسیم کریں " + rn + " سے " + rd + ": یعنی " + whole + " مکمل کے ساتھ " + rem + " باقی بچتا ہے، جس سے مخلوط عدد بنتا ہے " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "» کوئی تناسب نہیں ہے جسے یہ ٹول پڑھ سکے۔ a:b کی شکل استعمال کریں، جیسے 12:18۔" };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "» کوئی تناسب نہیں ہے جسے یہ ٹول پڑھ سکے۔ a:b کے دونوں طرف اعداد ہونے چاہئیں، جیسے 12:18۔" };
          if (b === 0) return { state: "invalid", message: "تناسب کا دوسرا عدد 0 نہیں ہو سکتا۔ براہ کرم اسے بدلیں۔" };
          if (a < 0 || b < 0) return { state: "invalid", message: "یہ تناسب ٹول مثبت اعداد کے ساتھ کام کرتا ہے۔ براہ کرم منفی علامت ہٹا دیں۔" };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("دونوں طرف کو ضرب دیں " + scale + " اعشاریے ختم کرنے کے لیے: " + ai + ":" + bi + ".");
          steps.push("سب سے بڑا مشترک مقسوم علیہ برائے " + ai + " اور " + bi + " ہے " + g2 + ".");
          if (g2 > 1) steps.push("دونوں طرف کو تقسیم کریں " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " اور " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "تناسب";
        } else {
          kindLabel = "الجبرا";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "» کوئی الجبری کسر نہیں ہے جسے یہ ٹول پڑھ سکے۔ 6x/9 کی شکل استعمال کریں — پورے عدد پر ایک اصطلاح۔" };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "کسر کا نیچے والا حصہ 0 نہیں ہو سکتا۔ براہ کرم اسے بدلیں۔" };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "یہ ٹول پورے عدد کے سر آسان بناتا ہے۔ براہ کرم متغیر کے سامنے پورا عدد استعمال کریں۔" };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("سب سے بڑا مشترک مقسوم علیہ برائے " + ci + " اور " + dn + " ہے " + gg + ".");
            if (gg > 1) steps.push("ضریب اور نیچے والے حصے کو تقسیم کریں " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " اور " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "» کوئی اظہار نہیں ہے جسے یہ ٹول پڑھ سکے۔ اصطلاحات جیسے 2x+3x یا 10x-4x استعمال کریں۔" };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "» کوئی اظہار نہیں ہے جسے یہ ٹول پڑھ سکے۔ سادہ اصطلاحات جیسے 2x+3x، 10x-4x یا 3x+2y استعمال کریں — فی اصطلاح ایک متغیر، کوئی قوسین یا طاقتیں نہیں۔" };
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
            steps.push("مشابہ اصطلاحات کو گروہ بنائیں — وہ اصطلاحات جن کا متغیر حصہ بالکل ایک جیسا ہو۔");
            steps.push("ہر گروہ کے اندر سر (coefficients) جمع کریں اور متغیر والا حصہ ویسا ہی رکھیں۔");
            if (keys.length < combined) steps.push("وہ گروہ جن کا مجموعہ صفر ہو مکمل طور پر ختم ہو جاتے ہیں۔");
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
          sentenceText: r.typed + " آسان ہو کر بنتا ہے " + r.result + "۔ نیچے کے مراحل بالکل دکھاتے ہیں کہ یہ وہاں کیسے پہنچتا ہے — کچھ بھی گول یا چھپایا نہیں گیا۔"
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "آسان کردہ: " + r.result;
        ctx.legendB.textContent = "آپ نے لکھا: " + r.typed;
        ctx.bar.setAttribute("aria-label", "آسان کردہ نتیجے کے لیے بار " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["مرحلہ " + (ix + 1), s]; });
        rows.push([r.kindLabel + " کم ترین اصطلاحات میں (آپ کا نتیجہ)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };




ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0 }, { id: "contribution", label: "سالانہ شراکت", min: 0 }, { id: "years", label: "سال", min: 0, allowZero: false, max: 100 }, { id: "index", label: "فرض شدہ سالانہ انڈیکس ریٹرن", min: -100, max: 100 }, { id: "cap", label: "زیادہ سے زیادہ حد", min: 0, max: 100 }, { id: "floor", label: "کم سے کم حد", min: 0, max: 100 }, { id: "participation", label: "شرکت کی شرح", min: 0, max: 1000 }],
          "ابتدائی رقم، سالانہ شراکت، سال اور کریڈٹنگ کے قواعد لکھیں اور مثالی قیمت یہاں ظاہر ہوگی — دبانے کے لیے کوئی بٹن نہیں۔");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "کم سے کم حد زیادہ سے زیادہ حد سے اوپر نہیں ہو سکتی۔ کم سے کم حد گھٹائیں یا زیادہ سے زیادہ حد بڑھائیں اور مثال یہاں ظاہر ہوگی۔" };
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
          sentenceText: "سالانہ کریڈٹ شدہ شرح " + fmtPct(r.credited) + " کے ساتھ، " + fmtNum(r.principal, 2) + " جمع سالانہ " + fmtNum(r.contrib, 2) +
            ", " + fmtNum(r.value, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " تک بڑھتا ہے۔ یہ اس بات کی مثال ہے کہ انڈیکس کریڈٹنگ کیسے کام کرتی ہے — یہ پالیسی کوٹ نہیں اور انشورنس مشورہ نہیں۔"
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "کریڈٹ شدہ اضافہ: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "آپ کی لگائی رقم: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "بار کریڈٹ شدہ اضافہ دکھا رہی ہے " + fmtNum(r.growth, 2) + " حتمی قیمت میں سے " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["ابتدائی رقم", fmtNum(r.principal, 2)],
          ["شامل کردہ شراکتیں", fmtNum(r.paidIn - r.principal, 2)],
          ["آپ کی کل لگائی رقم", fmtNum(r.paidIn, 2)],
          ["کریڈٹ شدہ اضافہ", fmtNum(r.growth, 2)],
          ["ہر سال کریڈٹ شدہ شرح", fmtPct(r.credited)],
          ["حتمی قیمت (آپ کا نتیجہ)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "ہدف رقم اور جو اعداد آپ جانتے ہیں لکھیں، منتخب کریں کہ کیا حل کرنا ہے، اور گمشدہ عدد یہاں ظاہر ہوگا — دبانے کے لیے کوئی بٹن نہیں۔";
        var gF = readNums(v, [{ id: "futureValue", label: "ہدف مستقبل قیمت", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }, { id: "years", label: "سال", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0, allowZero: false }, { id: "years", label: "سال", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0, allowZero: false }, { id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "صفر شرح کے ساتھ رقم کبھی نہیں بڑھتی، اس لیے وقت نہیں نکالا جا سکتا۔ صفر سے اوپر شرح درج کریں۔" };
        if (fv <= p) return { state: "invalid", message: "ہدف ابتدائی رقم سے اوپر نہیں، اس لیے نکالنے کے لیے کوئی بڑھوتری کا وقت نہیں۔ ابتدائی رقم سے اوپر ہدف درج کریں۔" };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "سال میں ایک بار" : r.n + " سال میں بار";
        var sentence;
        if (r.mode === "principal") {
          sentence = "" + fmtNum(r.fv, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " پر، " + fmtPct(r.rate) +
            " سالانہ، " + nText + " مرکب ہو کر پہنچنے کے لیے ابتدائی رقم: " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " بڑھ کر " + fmtNum(r.fv, 2) + " میں " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " میں صرف اس صورت میں جب سالانہ شرح " + fmtPct(r.rate) + " ہو، " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " کو " + fmtNum(r.years, 2) + " سال درکار ہیں: ہدف " + fmtNum(r.fv, 2) + " پر، " + fmtPct(r.rate) +
            " سالانہ، " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "ابتدائی رقم (آپ کا نتیجہ): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "ہدف مستقبل قیمت: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "بار ابتدائی رقم دکھا رہی ہے " + fmtNum(r.principal, 2) + " ہدف مستقبل قیمت میں سے " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "درکار اضافہ: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "ابتدائی رقم: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "بار درکار اضافہ دکھا رہی ہے " + fmtNum(r.fv - r.principal, 2) + " ہدف مستقبل قیمت میں سے " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["ہدف مستقبل قیمت", fmtNum(r.fv, 2)],
          ["ابتدائی رقم" + (r.mode === "principal" ? " (آپ کا نتیجہ)" : ""), fmtNum(r.principal, 2)],
          ["سالانہ شرح" + (r.mode === "rate" ? " (آپ کا نتیجہ)" : ""), fmtPct(r.rate)],
          ["سال" + (r.mode === "years" ? " (آپ کا نتیجہ)" : ""), fmtNum(r.years, 2)],
          ["مرکب کاری", r.n === 1 ? "سال میں ایک بار" : r.n + " سال میں بار"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "ابتدائی رقم", min: 0 }, { id: "rate", label: "سالانہ شرح سود", min: 0, max: 100 }, { id: "years", label: "سال", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "ہر مدت میں نکالی گئی رقم", min: 0 }],
          "ابتدائی رقم، سالانہ شرح، سال اور جو رقم آپ نکالتے ہیں لکھیں اور بقیہ بیلنس یہاں ظاہر ہوگا — دبانے کے لیے کوئی بٹن نہیں۔");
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
        var freq = r.n === 1 ? "ہر سال" : r.n === 2 ? "ہر نصف سال" : r.n === 4 ? "ہر سہ ماہی" : r.n === 12 ? "ہر ماہ" : "ہر مدت";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " پر، " + fmtPct(r.rate) + " سالانہ، " + fmtNum(r.withdrawal, 2) + " " + freq +
            "، ختم ہونے کا سال: " + Math.ceil(r.depPeriod / r.n) + " — اس کے بعد نکالنے کے لیے کچھ نہیں بچتا۔ مجموعی طور پر آپ نے " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " پر، " + fmtPct(r.rate) + " سالانہ، " + fmtNum(r.withdrawal, 2) + " " + freq +
            "، بقیہ بیلنس " + fmtNum(r.value, 2) + "، مدت " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            "۔ اس دوران آپ نے کل " + fmtNum(r.totW, 2) + " نکالے۔";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "حاصل کردہ سود: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "ابتدائی رقم: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "بار حاصل کردہ سود دکھا رہی ہے " + fmtNum(r.totI, 2) + " ابتدائی رقم کے مقابلے میں " + fmtNum(r.principal, 2));
        var rows = [
          ["ابتدائی رقم", fmtNum(r.principal, 2)],
          ["حاصل کردہ سود", fmtNum(r.totI, 2)],
          ["کل نکالا گیا", fmtNum(r.totW, 2)],
          ["حتمی بیلنس (آپ کا نتیجہ)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["رقم ختم ہو جاتی ہے", "سال " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "عمر سالوں میں", min: 10, max: 100 }, { id: "weight", label: "وزن کلوگرام میں", min: 30, max: 300 }, { id: "height", label: "قد سینٹی میٹر میں", min: 100, max: 250 }],
          "اپنی عمر، وزن اور قد لکھیں اور آپ کی میٹابولک عمر یہاں ظاہر ہوگی — دبانے کے لیے کوئی بٹن نہیں۔");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "“جسم کی چربی” 1 اور 70 کے درمیان فیصد ہونی چاہیے، یا خانہ خالی چھوڑا جائے۔ عدد چیک کر کے دوبارہ کوشش کریں۔" };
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
        var diffText = diff === 0 ? "آپ کی اصل عمر جیسی ہی" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " سال " : " سال ") + (diff > 0 ? "آپ کی اصل عمر سے بڑی" : "آپ کی اصل عمر سے چھوٹی");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "آپ کا آرام کی حالت میں خرچ (BMR) تقریباً " + fmtNum(r.bmr, 0) + " کیلوریز روزانہ ہے۔ Mifflin-St Jeor عمر کے منحنی پر یہ آپ جیسی بناوٹ والے " +
            fmtNum(r.value, 0) + " سالہ شخص کا خرچ ہے، اس لیے آپ کی میٹابولک عمر تقریباً " + fmtNum(r.value, 0) + " — " + diffText +
            " ہے۔ یہ صرف ایک اندازہ ہے، طبی پیمائش نہیں۔"
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "میٹابولک عمر: " + fmtNum(r.value, 0) + " سال";
        ctx.legendB.textContent = "آپ کی اصل عمر: " + fmtNum(r.age, 0) + " سال";
        ctx.bar.setAttribute("aria-label", "بار میٹابولک عمر دکھا رہی ہے " + fmtNum(r.value, 0) + " 90 سال کے پیمانے پر");
        renderTable(ctx.breakBody, [
          ["آپ کی اصل عمر", fmtNum(r.age, 0) + " سال"],
          ["آرام کا خرچ (BMR)", fmtNum(r.bmr, 0) + " کیلوریز روزانہ"],
          ["BMR کا طریقہ", r.method === "katch" ? "Katch-McArdle (آپ کی جسمانی چربی استعمال کرتا ہے)" : "Mifflin-St Jeor مساوات"],
          ["میٹابولک عمر (آپ کا نتیجہ)", fmtNum(r.value, 0) + " سال"],
          ["آپ کی اصل عمر کے مقابلے میں", diff === 0 ? "ویسی ہی" : Math.abs(diff) + (Math.abs(diff) === 1 ? " سال " : " سال ") + (diff > 0 ? "بڑی" : "چھوٹی")]
        ]);
      }
    };

