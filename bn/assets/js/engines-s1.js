ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "একটি তারিখ বাস্তব ক্যালেন্ডার তারিখ নয়। ক্যালেন্ডার বাক্স থেকে দুটো তারিখই বেছে নিন।" };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "জন্মতারিখ 1900 বা তার পরে হতে হবে। দয়া করে পরের তারিখ বেছে নিন।" };
if (asof < dob) return { state: "invalid", message: "জন্মতারিখ আপনি যে তারিখ পর্যন্ত মাপছেন তার পরে। সেই তারিখের আগে বা সেই তারিখে জন্মতারিখ বেছে নিন।" };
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
return r.years + (r.years === 1 ? " বছর, " : " বছর, ") + r.months + (r.months === 1 ? " মাস, " : " মাস, ") + r.days + (r.days === 1 ? " দিন" : " দিন");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " বছর, " : " বছর, ") + r.months + (r.months === 1 ? " মাস, " : " মাস, ") + r.days + (r.days === 1 ? " দিন" : " দিন");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "আপনার বয়স " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " মোট দিন।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "বয়স: " + text;
ctx.legendB.textContent = "মোট বেঁচে থাকা দিন: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "বছরে বয়সের বার " + r.years + " 100-এর স্কেলে");
renderTable(ctx.breakBody, [
["বয়স (আপনার ফলাফল)", text],
["মোট মাস", fmtNum(r.totalMonths, 0)],
["মোট সপ্তাহ", fmtNum(r.totalWeeks, 0)],
["মোট দিন", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "গাড়ির দাম", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "সুদের হার", min: 0, max: 100 }, { id: "years", label: "বছরে মেয়াদ", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "জমা গাড়ির দামের চেয়ে বেশি হতে পারে না। দয়া করে জমা কমান বা দাম বাড়ান।" };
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
sentenceText: "আপনার মাসিক পেমেন্ট " + fmtNum(r.value, 2) + " ধার নেওয়ার জন্য " + fmtNum(r.borrowed, 2) +
" (একটি গাড়ির দাম " + fmtNum(r.price, 2) + " জমা বাদে " + fmtNum(r.deposit, 2) + ") " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " এ " + fmtNum(r.rate, 2) + "% প্রতি বছর, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "মোট সুদ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ধার নেওয়া পরিমাণ: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "মোট সুদের বার " + fmtNum(r.interest, 2) + " মোট প্রদত্ত অর্থের মধ্যে " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["গাড়ির দাম", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["ধার নেওয়া পরিমাণ", fmtNum(r.borrowed, 2)],
["মাসিক পেমেন্ট (আপনার ফলাফল)", fmtNum(r.value, 2)],
["মোট সুদ", fmtNum(r.interest, 2)],
["মোট প্রদত্ত " + fmtNum(r.years, 0) + " বছর", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "সেন্টিমিটারে উচ্চতা 50 থেকে 250-এর মধ্যে হতে হবে। দয়া করে সেই সীমার মধ্যে উচ্চতা লিখুন।" };
if (w < 10 || w > 400) return { state: "invalid", message: "কিলোগ্রামে ওজন 10 থেকে 400-এর মধ্যে হতে হবে। দয়া করে সেই সীমার মধ্যে ওজন লিখুন।" };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "ইঞ্চিতে উচ্চতা 20 থেকে 100-এর মধ্যে হতে হবে। দয়া করে সেই সীমার মধ্যে উচ্চতা লিখুন।" };
if (w < 22 || w > 880) return { state: "invalid", message: "পাউন্ডে ওজন 22 থেকে 880-এর মধ্যে হতে হবে। দয়া করে সেই সীমার মধ্যে ওজন লিখুন।" };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "একটি স্বাস্থ্যকর ওজন" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " কেজি" : " পাউন্ড";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "আপনার BMI " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "আপনার BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "আপনার উচ্চতার জন্য স্বাস্থ্যকর ওজন: " + fmtNum(r.low, 1) + " পর্যন্ত " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "আপনার BMI-এর বার " + fmtNum(r.value, 1) + " 40-এর স্কেলে");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " সেমি" : " এ")],
["BMI (আপনার ফলাফল)", fmtNum(r.value, 1)],
["Category", r.cat],
["আপনার উচ্চতার জন্য স্বাস্থ্যকর ওজনের সীমা", fmtNum(r.low, 1) + " পর্যন্ত " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "কিলোগ্রামে ওজন", min: 30, max: 300 }, { id: "height", label: "সেন্টিমিটারে উচ্চতা", min: 100, max: 250 }, { id: "age", label: "বছরে বয়স", min: 10, max: 100 }],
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
sentenceText: "আপনার বেসাল মেটাবলিক রেট (BMR) প্রায় " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " ক্যালোরি প্রতিদিন";
ctx.legendB.textContent = "হালকা কার্যকলাপে দৈনিক প্রয়োজন: " + fmtNum(Math.round(r.value * 1.375), 0) + " ক্যালোরি";
ctx.bar.setAttribute("aria-label", "BMR-এর বার " + fmtNum(r.value, 0) + " 3,000-এর স্কেলে");
renderTable(ctx.breakBody, [
["বিশ্রামে BMR (আপনার ফলাফল)", fmtNum(r.value, 0) + " ক্যালোরি প্রতিদিন"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " ক্যালোরি প্রতিদিন"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " ক্যালোরি প্রতিদিন"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " ক্যালোরি প্রতিদিন"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "কিলোগ্রামে ওজন", min: 30, max: 300 }, { id: "height", label: "সেন্টিমিটারে উচ্চতা", min: 100, max: 250 }, { id: "age", label: "বছরে বয়স", min: 10, max: 100 }],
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
sentenceText: "আপনার দৈনিক ক্যালোরির প্রয়োজন (TDEE) প্রায় " + fmtNum(r.value, 0) + " ক্যালোরি প্রতিদিন। এটি আপনার বিশ্রামের খরচ " +
fmtNum(r.bmr, 0) + " ক্যালোরি গুণ কার্যকলাপের গুণক " + r.act + "। এটি শুধুমাত্র একটি নির্দেশিকা, ডায়েট পরিকল্পনা নয়।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "দৈনিক ক্যালোরি (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "বিশ্রামের খরচ (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "দৈনিক ক্যালোরির বার " + fmtNum(r.value, 0) + " 4,000-এর স্কেলে");
renderTable(ctx.breakBody, [
["বিশ্রামের খরচ (BMR)", fmtNum(r.bmr, 0) + " ক্যালোরি প্রতিদিন"],
["কার্যকলাপের গুণক", String(r.act)],
["দৈনিক ক্যালোরি, TDEE (আপনার ফলাফল)", fmtNum(r.value, 0) + " ক্যালোরি প্রতিদিন"],
["সপ্তাহে প্রায় আধা কিলোগ্রাম ওজন কমাতে", fmtNum(r.value - 500, 0) + " ক্যালোরি প্রতিদিন"],
["ধীরে ওজন বাড়াতে", fmtNum(r.value + 500, 0) + " ক্যালোরি প্রতিদিন"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0 }, { id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " বেড়ে হয় " + fmtNum(r.value, 2) + " এ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" এ " + fmtNum(r.rate, 2) + "% প্রতি বছর, চক্রবৃদ্ধি " + (r.n === 1 ? "বছরে একবার" : r.n + " বার প্রতি বছর") + ", আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "অর্জিত সুদ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "শুরুর পরিমাণ: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "অর্জিত সুদের বার " + fmtNum(r.interest, 2) + " ভবিষ্যৎ মূল্যের মধ্যে " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["শুরুর পরিমাণ", fmtNum(r.principal, 2)],
["অর্জিত সুদ", fmtNum(r.interest, 2)],
["ভবিষ্যৎ মূল্য (আপনার ফলাফল)", fmtNum(r.value, 2)],
["কার্যকর বার্ষিক হার", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "একটি তারিখ বাস্তব ক্যালেন্ডার তারিখ নয়। ক্যালেন্ডার বাক্স থেকে দুটো তারিখই বেছে নিন।" };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "দুটো তারিখই 1900 থেকে 2100-এর মধ্যে হতে হবে। দয়া করে সেই সীমার মধ্যে তারিখ বেছে নিন।" };
}
var g = readNums(v, [{ id: "days", label: "দিনের সংখ্যা", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " দিন" : " দিন"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " দিন" : " দিন");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " দিন আগে " : fmtNum(r.days, 0) + " দিন পরে ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "আছে " + betweenText + " মধ্যে " + fmtDateLong(r.start) + " এবং " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " হল " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "তারিখগুলোর মধ্যে দিন: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "বার দেখাচ্ছে " + betweenText + " এক বছরের স্কেলে");
renderTable(ctx.breakBody, [
["দুটি তারিখের মধ্যে দিন (আপনার ফলাফল)", betweenText],
[fmtNum(r.days, 0) + " দিন পরে " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " দিন আগে " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "বিক্রয় মূল্য " + fmtNum(r.value, 2) + " সঞ্চয়ের পর " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% ছাড় " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "বিক্রয় মূল্য: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "আপনি সাশ্রয় করেন: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "বিক্রয় মূল্যের বার " + fmtNum(r.value, 2) + " পুরো দামের মধ্যে " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["পুরো দাম", fmtNum(r.price, 2)],
["ছাড় (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["আপনি সাশ্রয় করেন", fmtNum(r.saved, 2)],
["বিক্রয় মূল্য (আপনার ফলাফল)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "প্রথম উপরের সংখ্যা", min: -LIMIT, max: LIMIT }, { id: "d1", label: "প্রথম নিচের সংখ্যা", min: -LIMIT, max: LIMIT }, { id: "n2", label: "দ্বিতীয় উপরের সংখ্যা", min: -LIMIT, max: LIMIT }, { id: "d2", label: "দ্বিতীয় নিচের সংখ্যা", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "একটি ভগ্নাংশের নিচে শূন্য থাকতে পারে না। শূন্য নিচের সংখ্যাটি অন্য সংখ্যায় বদলান।" };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "ভগ্নাংশের উপরে ও নিচে পূর্ণ সংখ্যা দরকার। পূর্ণ সংখ্যা লিখুন, যেমন 1 over 2।" };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "আপনি শূন্য মূল্যের ভগ্নাংশ দিয়ে ভাগ করতে পারবেন না। দ্বিতীয় ভগ্নাংশটি এমন একটিতে বদলান যা শূন্য নয়।" };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (প্রায় " + fmtNum(r.value, 2) + " দশমিক হিসেবে)।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "উত্তর: " + frac;
ctx.legendB.textContent = "দশমিক হিসেবে: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "উত্তরের বার " + frac + " 1-এর অংশ হিসেবে");
renderTable(ctx.breakBody, [
["প্রথম ভগ্নাংশ", r.n1 + "/" + r.d1],
["দ্বিতীয় ভগ্নাংশ", r.n2 + "/" + r.d2],
["ভগ্নাংশ হিসেবে উত্তর (আপনার ফলাফল)", frac],
["দশমিক হিসেবে উত্তর", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("AUD", r.value) + " প্রতি বছর বেতন " + fmtMoney("AUD", r.salary) +
", কোনো ছাড় বা অফসেট দাবি না করে হিসাব করা। Medicare লেভি অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "করমুক্ত সীমা: A$18,200";
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("AUD", r.value) + " বেতনের মধ্যে " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("AUD", r.salary)],
["করমুক্ত সীমা", "A$18,200"],
["আয়কর (আপনার ফলাফল)", fmtMoney("AUD", r.value)],
["মাসিক আয়কর", fmtMoney("AUD", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার ফেডারেল আয়কর " + fmtMoney("CAD", r.value) + " প্রতি বছর বেতন " + fmtMoney("CAD", r.salary) +
", মৌলিক ব্যক্তিগত পরিমাণ ক্রেডিটের পর " + fmtMoney("CAD", r.credit) + "। প্রাদেশিক কর অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ফেডারেল আয়কর: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "মৌলিক ব্যক্তিগত পরিমাণ: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "ফেডারেল আয়করের বার " + fmtMoney("CAD", r.value) + " বেতনের মধ্যে " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("CAD", r.salary)],
["ক্রেডিটের আগে ব্র্যাকেটের উপর কর", fmtMoney("CAD", r.gross)],
["মৌলিক ব্যক্তিগত পরিমাণ", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["ফেডারেল আয়কর (আপনার ফলাফল)", fmtMoney("CAD", r.value)],
["মাসিক ফেডারেল কর", fmtMoney("CAD", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }, { id: "code", label: "ট্যাক্স কোড নম্বর", min: 0, max: 9999 }],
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
sentenceText: "আপনার আয়কর " + fmtMoney("GBP", r.value) + " প্রতি বছর বেতন " + fmtMoney("GBP", r.salary) +
", ব্যক্তিগত ভাতার পর " + fmtMoney("GBP", r.pa) + " ট্যাক্স কোডে " + fmtNum(r.code, 0) + "L। National Insurance অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "আয়কর: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "করযোগ্য আয়: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "আয়করের বার " + fmtMoney("GBP", r.value) + " বেতনের মধ্যে " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("GBP", r.salary)],
["ব্যক্তিগত ভাতা", "\u2212" + fmtMoney("GBP", r.pa)],
["করযোগ্য আয়", fmtMoney("GBP", r.taxable)],
["আয়কর (আপনার ফলাফল)", fmtMoney("GBP", r.value)],
["মাসিক আয়কর", fmtMoney("GBP", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার ফেডারেল আয়কর " + fmtMoney("USD", r.value) + " প্রতি বছর বেতন " + fmtMoney("USD", r.salary) +
", এর পর " + fmtMoney("USD", r.ded) + " স্ট্যান্ডার্ড ডিডাকশন। রাজ্য কর এবং FICA অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ফেডারেল আয়কর: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "করযোগ্য আয়: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "ফেডারেল আয়করের বার " + fmtMoney("USD", r.value) + " বেতনের মধ্যে " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("USD", r.salary)],
["স্ট্যান্ডার্ড ডিডাকশন", "\u2212" + fmtMoney("USD", r.ded)],
["করযোগ্য আয়", fmtMoney("USD", r.taxable)],
["ফেডারেল আয়কর (আপনার ফলাফল)", fmtMoney("USD", r.value)],
["মাসিক ফেডারেল কর", fmtMoney("USD", r.monthly)],
["কার্যকর করের হার", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "নামমাত্র বার্ষিক হার", min: 0, max: 100 }],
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
sentenceText: "বার্ষিক লাভ (APY) " + fmtPct(r.value) + " নামমাত্র হারের জন্য " + fmtNum(r.rate, 2) +
"% প্রতি বছর চক্রবৃদ্ধি " + (r.n === 1 ? "বছরে একবার" : r.n + " বার প্রতি বছর") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "নামমাত্র হার: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "বার্ষিক লাভের বার " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["নামমাত্র বার্ষিক হার", fmtPct(r.rate)],
["বছরে চক্রবৃদ্ধির বার", String(r.n)],
["বার্ষিক লাভ, APY (আপনার ফলাফল)", fmtPct(r.value)],
["এক বছরে 100 যা হয়", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ঋণের পরিমাণ", min: 0 }, { id: "rate", label: "সুদের হার", min: 0, max: 100 }, { id: "years", label: "বছরে মেয়াদ", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "আপনার মাসিক পেমেন্ট " + fmtNum(r.value, 2) + " ঋণের জন্য " + fmtNum(r.loan, 2) +
" ধরে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " এ " + fmtNum(r.rate, 2) + "% প্রতি বছর, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "মোট সুদ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ধার নেওয়া পরিমাণ: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "মোট সুদের বার " + fmtNum(r.interest, 2) + " মোট প্রদত্ত অর্থের মধ্যে " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["ধার নেওয়া পরিমাণ", fmtNum(r.loan, 2)],
["মাসিক পেমেন্ট (আপনার ফলাফল)", fmtNum(r.value, 2)],
["মোট সুদ", fmtNum(r.interest, 2)],
["মোট প্রদত্ত " + fmtNum(r.years, 0) + " বছর", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ঋণের পরিমাণ", min: 0 }, { id: "rate", label: "সুদের হার", min: 0, max: 100 }, { id: "years", label: "বছরে মেয়াদ", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "আপনার মাসিক পেমেন্ট " + fmtMoney(cur, r.value) + " ঋণের জন্য " + fmtMoney(cur, r.loan) +
" ধরে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " এ " + fmtNum(r.rate, 2) + "% প্রতি বছর।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "মোট সুদ: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "মোট সুদের বার " + fmtMoney(cur, r.interest) + " মোট প্রদত্ত অর্থের মধ্যে " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["ঋণের পরিমাণ", fmtMoney(cur, r.loan)],
["মাসিক পেমেন্ট (আপনার ফলাফল)", fmtMoney(cur, r.value)],
["মোট সুদ", fmtMoney(cur, r.interest)],
["মোট প্রদত্ত " + fmtNum(r.years, 0) + " বছর", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " বাড়ে" : (r.value < 0 ? " কমে" : " কোনো পরিবর্তন নেই");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "একটি বৃদ্ধি" : (r.value < 0 ? "একটি কমতি" : "কোনো পরিবর্তন নেই");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "থেকে " + fmtNum(r.a, 2) + " পর্যন্ত " + fmtNum(r.b, 2) + " হল " + word + " এর " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "নতুন মান: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "দুটি মানের মধ্যে বড়টির বিপরীতে মাপা";
ctx.bar.setAttribute("aria-label", "নতুন মানের বার " + fmtNum(r.b, 2) + " পুরনো মানের বিপরীতে " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["পুরনো মান", fmtNum(r.a, 2)],
["নতুন মান", fmtNum(r.b, 2)],
["পার্থক্য (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["ফেরত (আপনার ফলাফল)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% এর " + fmtNum(r.b, 2) + " হল " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "আপনার ফলাফল: " + fmtNum(part, 2);
ctx.legendB.textContent = "বাকি: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "বার দেখাচ্ছে " + fmtNum(part, 2) + " মধ্যে " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% এর " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% এর " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% এর " + fmtNum(r.b, 2) + " (আপনার ফলাফল)", fmtNum(part, 2)],
["যা বাকি আছে (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["পূর্ণ সংখ্যা", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "বর্তমান সঞ্চয়", min: 0 }, { id: "monthly", label: "মাসিক সঞ্চয়", min: 0 }, { id: "rate", label: "আপনি যে বার্ষিক বৃদ্ধির হার আশা করেন", min: 0, max: 100 }, { id: "years", label: "অবসর পর্যন্ত বছর", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "আপনার সঞ্চয়ের মূল্য হতে পারে " + fmtNum(r.value, 2) + " এ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" যদি সেগুলো বাড়ে " + fmtNum(r.rate, 2) + "% প্রতি বছর এবং আপনি সাশ্রয় করেন " + fmtNum(r.monthly, 2) +
" প্রতি মাসে, আপনার নিজের মুদ্রায়। বৃদ্ধির হার আপনার নিজের অনুমান, কোনো প্রতিশ্রুতি নয়।"
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "বৃদ্ধি: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "আপনি যা দেন: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "বৃদ্ধির বার " + fmtNum(r.growth, 2) + " অনুমিত তহবিলের মধ্যে " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["বর্তমান সঞ্চয়", fmtNum(r.current, 2)],
["মাসিক সঞ্চয়", fmtNum(r.monthly, 2)],
["আপনি মোট যা দেন", fmtNum(r.paid, 2)],
["বৃদ্ধি " + fmtNum(r.rate, 2) + "% প্রতি বছর", fmtNum(r.growth, 2)],
["অনুমিত তহবিল (আপনার ফলাফল)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }, { id: "hours", label: "সপ্তাহে ঘণ্টা", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "বছরে কাজের সপ্তাহ", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "আপনার ঘণ্টাপ্রতি হার " + fmtNum(r.value, 2) + " বার্ষিক বেতনের জন্য " + fmtNum(r.salary, 2) +
" এ " + fmtNum(r.hours, 0) + " ঘণ্টা প্রতি সপ্তাহে " + fmtNum(r.weeks, 0) + " সপ্তাহ প্রতি বছর, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "ঘণ্টাপ্রতি হার: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "বছরে ঘণ্টা: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "ঘণ্টাপ্রতি হারের বার " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["বার্ষিক বেতন", fmtNum(r.salary, 2)],
["সপ্তাহে ঘণ্টা", fmtNum(r.hours, 0)],
["বছরে সপ্তাহ", fmtNum(r.weeks, 0)],
["বছরে ঘণ্টা", fmtNum(r.hoursYear, 0)],
["ঘণ্টাপ্রতি হার (আপনার ফলাফল)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "করের আগে দাম", min: 0 }, { id: "rate", label: "বিক্রয় করের হার", min: 0, max: 100 }],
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
sentenceText: "মোট প্রদেয় " + fmtNum(r.value, 2) + ": দাম " + fmtNum(r.price, 2) + " প্লাস বিক্রয় কর " +
fmtNum(r.tax, 2) + " এ " + fmtNum(r.rate, 2) + "%, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "বিক্রয় কর: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "করের আগে দাম: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "বিক্রয় করের বার " + fmtNum(r.tax, 2) + " মোটের মধ্যে " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["করের আগে দাম", fmtNum(r.price, 2)],
["বিক্রয় করের হার", fmtNum(r.rate, 2) + "%"],
["বিক্রয় কর", fmtNum(r.tax, 2)],
["মোট প্রদেয় (আপনার ফলাফল)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "লক্ষ্য পরিমাণ", min: 0, allowZero: false }, { id: "years", label: "সঞ্চয়ের বছর", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }],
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
sentenceText: "সঞ্চয় করুন " + fmtNum(r.value, 2) + " প্রতি মাসে, " + fmtNum(r.months, 0) + " মাস পৌঁছাতে " +
fmtNum(r.target, 2) + " এ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " এ " + fmtNum(r.rate, 2) + "% প্রতি বছর, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "আপনি দেন: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "সুদ যোগ করে: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "আপনি যা দেন তার বার " + fmtNum(r.paid, 2) + " লক্ষ্যের মধ্যে " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["লক্ষ্য পরিমাণ", fmtNum(r.target, 2)],
["মাসিক সঞ্চয় (আপনার ফলাফল)", fmtNum(r.value, 2)],
["সঞ্চয়ের মাস", fmtNum(r.months, 0)],
["আপনি মোট যা দেন", fmtNum(r.paid, 2)],
["পথে অর্জিত সুদ", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "সেই যোগফল খুব লম্বা। 200 অক্ষরের নিচে রাখুন।" };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "সেই যোগফল হিসাব করা যায় না: " + (e && e.message ? e.message : "বন্ধনী ও চিহ্নগুলো যাচাই করুন।") + " কোণ ডিগ্রিতে, এবং % মানে শতাংশ (50% হল 0.5)।" };
}
if (!isFinite(value)) return { state: "invalid", message: "সেই যোগফল সংখ্যা হিসেবে দেখানোর জন্য খুব বড়। ছোট সংখ্যা চেষ্টা করুন।" };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + "। কোণ ডিগ্রিতে, এবং উত্তর 10 দশমিক স্থান পর্যন্ত অর্ধেক-উপরে গোল করা হয়।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "উত্তর: " + fmtSci(r.value);
ctx.legendB.textContent = "যোগফল: " + r.expr;
ctx.bar.setAttribute("aria-label", "উত্তরের বার " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["উত্তর (আপনার ফলাফল)", fmtSci(r.value)],
["2 দশমিক স্থান পর্যন্ত উত্তর", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0 }, { id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "মোট " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " প্লাস " + fmtNum(r.interest, 2) +
" সরল সুদের " + fmtNum(r.rate, 2) + "% প্রতি বছর " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "অর্জিত সুদ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "শুরুর পরিমাণ: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "সুদের বার " + fmtNum(r.interest, 2) + " মোটের মধ্যে " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["শুরুর পরিমাণ", fmtNum(r.principal, 2)],
["সরল সুদ", fmtNum(r.interest, 2)],
["মোট পরিমাণ (আপনার ফলাফল)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "আদর্শ বিচ্যুতির জন্য অন্তত দুটি সংখ্যা দরকার। কমা দিয়ে আলাদা করে দুটি বা তার বেশি সংখ্যা লিখুন।" };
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
sentenceText: "আপনার আদর্শ বিচ্যুতি " + r.nums.length + " সংখ্যা " + fmtNum(r.value, 4) +
" (জনসংখ্যার আদর্শ বিচ্যুতি, গড় থেকে হিসাব করা " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "আদর্শ বিচ্যুতি: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "গড়: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "আদর্শ বিচ্যুতির বার " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["কতটি সংখ্যা", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["আদর্শ বিচ্যুতি (আপনার ফলাফল)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("AUD", r.value) + " প্রতি বছর (" + fmtMoney("AUD", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("AUD", r.salary) + " আয়কর এবং Medicare লেভির পর। আপনার নিয়োগকর্তাও দেন " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "কর এবং লেভি কাটা হয়েছে: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("AUD", r.value) + " বেতনের মধ্যে " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("AUD", r.salary)],
["আয়কর", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare লেভি (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("AUD", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("AUD", r.monthly)],
["আপনার নিয়োগকর্তা প্রদত্ত সুপার (12%, উপরে)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("CAD", r.value) + " প্রতি বছর (" + fmtMoney("CAD", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("CAD", r.salary) + " ফেডারেল আয়কর, CPP এবং EI-এর পর। প্রাদেশিক কর অন্তর্ভুক্ত নয়, এবং Quebec এর আওতায় নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "ফেডারেল কর, CPP এবং EI কাটা হয়েছে: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("CAD", r.value) + " বেতনের মধ্যে " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("CAD", r.salary)],
["ফেডারেল আয়কর", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (দ্বিতীয় অতিরিক্ত অবদান)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Employment Insurance (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("CAD", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }, { id: "code", label: "ট্যাক্স কোড নম্বর", min: 0, max: 9999 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("GBP", r.value) + " প্রতি বছর (" + fmtMoney("GBP", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("GBP", r.salary) + " আয়কর এবং National Insurance-এর পর, ট্যাক্স কোড " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "কর এবং National Insurance কাটা হয়েছে: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("GBP", r.value) + " বেতনের মধ্যে " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("GBP", r.salary)],
["আয়কর", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Class 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("GBP", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "বার্ষিক বেতন", min: 0 }],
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
sentenceText: "আপনার হাতে পাওয়া বেতন " + fmtMoney("USD", r.value) + " প্রতি বছর (" + fmtMoney("USD", r.monthly) +
" প্রতি মাসে) বেতন " + fmtMoney("USD", r.salary) + " ফেডারেল আয়কর এবং FICA-এর পর। রাজ্য কর অন্তর্ভুক্ত নয়।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "হাতে পাওয়া বেতন: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "কর এবং FICA কাটা হয়েছে: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "হাতে পাওয়া বেতনের বার " + fmtMoney("USD", r.value) + " বেতনের মধ্যে " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["মোট বেতন", fmtMoney("USD", r.salary)],
["ফেডারেল আয়কর", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% প্লাস অতিরিক্ত 0.9% যদি প্রযোজ্য হয়)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["বার্ষিক হাতে পাওয়া বেতন (আপনার ফলাফল)", fmtMoney("USD", r.value)],
["মাসিক হাতে পাওয়া বেতন", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "একটি সময় বৈধ নয়। ঘণ্টা 0 থেকে 23 এবং মিনিট 0 থেকে 59 পর্যন্ত চলে।" };
var g = readNums(v, [{ id: "hours", label: "যোগ বা বিয়োগ করার ঘণ্টা", min: 0, max: 23 }, { id: "minutes", label: "যোগ বা বিয়োগ করার মিনিট", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "বিয়োগ " : "প্লাস ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "মধ্যবর্তী সময় " + fmtClock(r.start) + " এবং " + fmtClock(r.end) + " হল " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " হল " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "দুটি সময়ের মধ্যবর্তী সময়: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "বার দেখাচ্ছে " + durText + " পুরো দিনের মধ্যে");
renderTable(ctx.breakBody, [
["দুটি সময়ের মধ্যবর্তী সময় (আপনার ফলাফল)", durText],
[fmtClock(r.start) + " প্লাস " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " বিয়োগ " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "বিলের মোট", min: 0 }, { id: "tip", label: "টিপের শতাংশ", min: 0, max: 100 }, { id: "people", label: "লোকের সংখ্যা", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "প্রতিটি " + fmtNum(r.people, 0) + " জন দেয় " + fmtNum(r.value, 2) + ": বিল " + fmtNum(r.bill, 2) +
" প্লাস টিপ " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) হল " + fmtNum(r.total, 2) + " মোট, আপনার নিজের মুদ্রায়।"
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "প্রত্যেকে দেয়: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "টিপ: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "টিপের বার " + fmtNum(r.tipAmt, 2) + " মোটের মধ্যে " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["টিপ (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["মোট প্রদেয়", fmtNum(r.total, 2)],
["লোকের সংখ্যা", fmtNum(r.people, 0)],
["প্রত্যেকে দেয় (আপনার ফলাফল)", fmtNum(r.value, 2)],
["প্রতি জনের টিপ", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT হার", min: 0, max: 100 }],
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
? "VAT ছাড়া দাম " + fmtNum(r.net, 2) + ": ভিতরে VAT " + fmtNum(r.gross, 2) + " এ " + fmtNum(r.rate, 2) + "% হল " + fmtNum(r.vat, 2) + "."
: "VAT সহ দাম " + fmtNum(r.gross, 2) + ": VAT " + fmtNum(r.vat, 2) + " এ " + fmtNum(r.rate, 2) + "% " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "নিট দাম: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "VAT-এর বার " + fmtNum(r.vat, 2) + " মোট দামের মধ্যে " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["নিট দাম (VAT ছাড়া)", fmtNum(r.net, 2)],
["VAT " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["মোট দাম (VAT সহ)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " হল " + fmtPct(r.value) + " এর " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "অংশ: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "পুরোটার বাকি: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "বার দেখাচ্ছে " + fmtNum(r.a, 2) + " হিসেবে " + fmtPct(r.value) + " এর " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["পূর্ণ সংখ্যা", fmtNum(r.b, 2)],
["অংশ (আপনার ফলাফল)", fmtPct(r.value)],
["পুরোটার বাকি (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
