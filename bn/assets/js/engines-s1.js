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


ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "শেয়ারের সংখ্যা", min: 0, allowZero: false }, { id: "price", label: "শেয়ারের দাম", min: 0, allowZero: false }, { id: "div", label: "শেয়ার প্রতি বার্ষিক লভ্যাংশ", min: 0 }, { id: "divgrowth", label: "বছরে লভ্যাংশ বৃদ্ধি", min: -90, max: 100 }, { id: "pricegrowth", label: "বছরে শেয়ারের দাম বৃদ্ধি", min: -90, max: 100 }, { id: "years", label: "বছর", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "লভ্যাংশ করের হার", min: 0, max: 100 }],
          "শেয়ার, দাম, লভ্যাংশ এবং বছর লিখুন এবং অনুমান এখানে দেখা যায় — কোনো বোতাম চাপতে হবে না।");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“বছর” পুরো সংখ্যার বছর হতে হবে, কারণ এখানে লভ্যাংশ বছরে একবার দেওয়া হয়। অনুগ্রহ করে একটি পুরো সংখ্যা লিখুন।" };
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
          sentenceText: fmtNum(r.startShares, 2) + " শেয়ার কেনা হয়েছে " + fmtNum(r.startValue, 2) + " মূল্যের হতে পারে " + fmtNum(r.value, 2) +
            " মধ্যে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "বছর", "বছর") + ", দিয়ে " + fmtNum(r.totalDiv, 2) +
            " পথে করের পরে লভ্যাংশ হিসাবে, আপনার নিজের মুদ্রায়। লভ্যাংশ এবং দাম আপনার নিজের অনুমান, কোনো প্রতিশ্রুতি নয়।"
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "মূল্য বৃদ্ধি: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "শুরুর মূল্য: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "বার মূল্য বৃদ্ধি দেখায় " + fmtNum(growth, 2) + " শেষ মূল্যের মধ্যে " + fmtNum(r.value, 2));
        var rows = [
          ["শুরুর মূল্য (" + fmtNum(r.startShares, 2) + " শেয়ার " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["মোট প্রাপ্ত লভ্যাংশ (করের পরে)", fmtNum(r.totalDiv, 2)],
          ["শেষে শেয়ার", fmtNum(r.endShares, 2)],
          ["শেষে শেয়ারের দাম", fmtNum(r.endPrice, 2)],
          ["শেষ পোর্টফোলিও মূল্য (আপনার ফলাফল)", fmtNum(r.value, 2)],
          ["শেষ বছরে লভ্যাংশ আয় (করের আগে)", fmtNum(r.finalYearDiv, 2)],
          ["খরচের উপর ফলন (শেষ বছরের লভ্যাংশ ÷ শুরুর মূল্য)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["বছর " + row.year + " লভ্যাংশ (করের পরে)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "শেয়ার প্রতি বার্ষিক লভ্যাংশ", min: 0 }, { id: "price", label: "শেয়ারের দাম", min: 0, allowZero: false }],
          "শেয়ার প্রতি বার্ষিক লভ্যাংশ এবং শেয়ারের দাম লিখুন এবং ফলন এখানে দেখা যায় — কোনো বোতাম চাপতে হবে না।");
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
          sentenceText: "এর লভ্যাংশ " + fmtNum(r.div, 2) + " বছরে একটি শেয়ারে যার দাম " + fmtNum(r.price, 2) +
            " হল একটি লভ্যাংশ ফলন " + fmtPct(r.value) + "। একশো শেয়ার দেবে " + fmtNum(r.yearly100, 2) +
            " বছরে, প্রায় " + fmtNum(r.monthly100, 2) + " মাসে, আপনার নিজের মুদ্রায়।"
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "লভ্যাংশ ফলন: " + fmtPct(r.value);
        ctx.legendB.textContent = "শেয়ারের দাম: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "বার লভ্যাংশ ফলন দেখায় " + fmtPct(r.value) + " 10% স্কেলে");
        var rows = [
          ["শেয়ার প্রতি বার্ষিক লভ্যাংশ", fmtNum(r.div, 2)],
          ["শেয়ারের দাম", fmtNum(r.price, 2)],
          ["লভ্যাংশ ফলন (আপনার ফলাফল)", fmtPct(r.value)],
          ["100 শেয়ার থেকে বার্ষিক লভ্যাংশ", fmtNum(r.yearly100, 2)],
          ["100 শেয়ার থেকে গড় মাসিক আয়", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["এর জন্য শেয়ার প্রতি প্রয়োজনীয় লভ্যাংশ " + target + "% এই দামে ফলন", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "লভ্যাংশের পরিমাণ", min: 0, allowZero: false }],
          "লভ্যাংশের পরিমাণ লিখুন এবং দেশ ও হার নির্বাচন করুন, এবং কর এখানে দেখা যায় — কোনো বোতাম চাপতে হবে না।");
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
            sentenceText: "এর উপর মার্কিন ফেডারেল কর " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " লভ্যাংশ " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", যোগ 3.8% নেট বিনিয়োগ আয় কর," : "") +
              " হল " + fmtNum(r.tax, 2) + ", থাকে " + fmtNum(r.after, 2) + " করের পরে, মার্কিন ডলারে। রাজ্য কর অন্তর্ভুক্ত নয়।"
          });
          rows = [
            ["লভ্যাংশের পরিমাণ", fmtNum(r.amount, 2)],
            ["লভ্যাংশের ধরন", r.qualified ? "যোগ্য" : "অযোগ্য"],
            ["আপনার নির্বাচিত ফেডারেল হার", fmtPct(r.rate)],
            ["সেই হারে ফেডারেল কর", fmtNum(r.amount * r.rate / 100, 2)],
            ["নেট বিনিয়োগ আয় কর (3.8%)", fmtNum(r.niit, 2)],
            ["মোট ফেডারেল কর (আপনার ফলাফল)", fmtNum(r.tax, 2)],
            ["করের পরে অবশিষ্ট লভ্যাংশ", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "এর উপর কানাডীয় ফেডারেল কর " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " লভ্যাংশ " + fmtNum(r.crate, 2) + "% ফেডারেল প্রান্তিক হারে হল " + fmtNum(r.tax, 2) +
              " ফেডারেল লভ্যাংশ কর ক্রেডিটের পরে, থাকে " + fmtNum(r.after, 2) + " ফেডারেল করের পরে, কানাডীয় ডলারে। প্রাদেশিক কর এবং প্রাদেশিক ক্রেডিট অন্তর্ভুক্ত নয়।"
          });
          rows = [
            ["লভ্যাংশের পরিমাণ", fmtNum(r.amount, 2)],
            ["লভ্যাংশের ধরন", r.eligible ? "যোগ্য" : "অযোগ্য"],
            ["গ্রস-আপ (করযোগ্য) পরিমাণ", fmtNum(r.taxable, 2)],
            ["ক্রেডিটের আগে ফেডারেল কর", fmtNum(r.fed, 2)],
            ["ফেডারেল লভ্যাংশ কর ক্রেডিট", "\u2212" + fmtNum(r.credit, 2)],
            ["নেট ফেডারেল কর (আপনার ফলাফল)", fmtNum(r.tax, 2)],
            ["ফেডারেল করের পরে অবশিষ্ট লভ্যাংশ", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "কর: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "আপনার কাছে থাকে: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "বার কর দেখায় " + fmtNum(r.tax, 2) + " লভ্যাংশের মধ্যে " + fmtNum(r.amount, 2));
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
          { id: "price", label: "নৌকার দাম", min: 0, allowZero: false },
          { id: "down", label: "ডাউন পেমেন্ট", min: 0 },
          { id: "years", label: "ঋণের মেয়াদ (বছর)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "সুদের হার (APR)", min: 0, max: 40 }
        ], "নৌকার দাম, ডাউন পেমেন্ট, মেয়াদ ও হার লিখুন, মাসিক কিস্তি এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“ঋণের মেয়াদ (বছর)” পূর্ণ সংখ্যার বছর হতে হবে, যেমন 5 বা 10। একটি পূর্ণ সংখ্যা লিখুন।" };
        if (down >= price) return { state: "invalid", message: "ডাউন পেমেন্ট নৌকার দামের চেয়ে কম হতে হবে, নইলে ধার নেওয়ার কিছু থাকে না। ছোট ডাউন পেমেন্ট লিখুন।" };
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
          sentenceText: "ধার " + fmtNum(r.loan, 2) + " জুড়ে " + r.years + pluralWord(r.years, " বছর", " বছর") + " হারে " + fmtNum(r.apr, 2) + "% খরচ " + fmtNum(r.value, 2) + " প্রতি মাসে। শুধু সুদই হয় " + fmtNum(r.totalInterest, 2) + ", তাই নৌকার মোট খরচ " + fmtNum(r.totalCost, 2) + " আপনার ডাউন পেমেন্টসহ সব মিলিয়ে।"
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "সুদ: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "ঋণ পরিশোধ: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "সুদ দেখানো বার " + fmtNum(ipct, 1) + " শতাংশ ঋণদাতাকে আপনার দেওয়া সবকিছুর");
        var rows = [
          ["নৌকার দাম", fmtNum(r.price, 2)],
          ["ডাউন পেমেন্ট", fmtNum(r.down, 2)],
          ["ধার নেওয়া পরিমাণ", fmtNum(r.loan, 2)],
          ["মাসিক কিস্তি (আপনার ফলাফল)", fmtNum(r.value, 2)],
          ["ঋণ জুড়ে মোট সুদ", fmtNum(r.totalInterest, 2)],
          ["সব কিস্তির মোট", fmtNum(r.totalPayments, 2)],
          ["ডাউন পেমেন্টসহ মোট খরচ", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["বছর শেষে অবশিষ্ট ব্যালেন্স " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "কেনার পরিমাণ", min: 0, allowZero: false },
          { id: "rate", label: "সুদের হার", min: 0, max: 20 },
          { id: "years", label: "যত বছর রাখা হয়েছে", min: 0, allowZero: false, max: 30 }
        ], "একটি সিরিজ বেছে নিন, পরিমাণ, হার ও বন্ড কতদিন রাখা হবে লিখুন, মূল্য এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“যত বছর রাখা হয়েছে” পূর্ণ অর্ধ বছরে হতে হবে (0.5, 1, 1.5, 2 …) কারণ সঞ্চয় বন্ডের সুদ প্রতি ছয় মাসে যোগ হয়। এটি ঠিক করুন।" };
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
        var sentence = "একটি " + fmtNum(r.amount, 2) + " " + name + " বন্ড, আয় " + fmtNum(r.rate, 2) + "% মূল্য হবে " + fmtNum(r.value, 2) + " পরে " + fmtSci(r.years) + pluralWord(r.years, " বছর", " বছর") + " — " + fmtNum(r.interest, 2) + " তার সুদ।";
        if (r.guaranteed) sentence += " এই অঙ্কে Treasury-এর সেই গ্যারান্টি ব্যবহার করা হয়েছে যে Series EE বন্ড 20 বছরে তার কেনা দামের অন্তত দ্বিগুণ মূল্যের হবে, কারণ শুধু হার দিয়ে তা হয় না।";
        if (r.penalty > 0) sentence += " 5 বছরের আগে ভাঙালে শেষ 3 মাসের সুদ হারাতে হবে, ফলে পাওয়া যাবে " + fmtNum(r.redeem, 2) + " তার বদলে।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "অর্জিত সুদ: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "আপনি দিয়েছেন: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "সুদ দেখানো বার " + fmtNum(ipct, 1) + " শতাংশ বন্ডের মূল্যের");
        var rows = [
          ["বন্ড সিরিজ", name],
          ["কেনার পরিমাণ", fmtNum(r.amount, 2)],
          ["ব্যবহৃত সুদের হার", fmtNum(r.rate, 2) + "%"],
          ["যত বছর রাখা হয়েছে", fmtSci(r.years)],
          ["Interest earned", fmtNum(r.interest, 2)],
          ["বর্তমান মূল্য (আপনার ফলাফল)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-বছরে দ্বিগুণ হওয়ার গ্যারান্টি প্রযোজ্য", "হ্যাঁ — মূল্য বাড়িয়ে " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["আজ ভাঙালে মূল্য (3 মাসের সুদ হারিয়ে)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "বাড়ির দাম", min: 0, allowZero: false },
          { id: "down", label: "ডাউন পেমেন্ট", min: 0 },
          { id: "income", label: "স্ব-কর্মসংস্থান আয় (2-বছরের গড়)", min: 0, allowZero: false },
          { id: "debts", label: "মাসিক ঋণ", min: 0 },
          { id: "rate", label: "সুদের হার", min: 0, max: 30 },
          { id: "years", label: "ঋণের মেয়াদ (বছর)", min: 0, allowZero: false, max: 40 }
        ], "বাড়ির দাম, ডাউন পেমেন্ট, আপনার গড় স্ব-কর্মসংস্থান আয়, ঋণ, হার ও মেয়াদ লিখুন, কিস্তি ও অনুপাত এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“ঋণের মেয়াদ (বছর)” পূর্ণ সংখ্যার বছর হতে হবে, যেমন 15 বা 30। একটি পূর্ণ সংখ্যা লিখুন।" };
        if (down >= price) return { state: "invalid", message: "ডাউন পেমেন্ট বাড়ির দামের চেয়ে কম হতে হবে, নইলে ধার নেওয়ার কিছু থাকে না। ছোট ডাউন পেমেন্ট লিখুন।" };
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
          ? "সেই কিস্তি ঋণদাতাদের সাধারণত ব্যবহৃত 28/43 নির্দেশিকার মধ্যে আছে।"
          : "সেই কিস্তি ঋণদাতাদের সাধারণত ব্যবহৃত 28/43 নির্দেশিকার উপরে — এই হিসাব অনুযায়ী নির্দেশিকার মধ্যে সবচেয়ে বড় কিস্তি হলো " + fmtNum(r.maxPmt, 2) + ", যা প্রায় এই দামের বাড়ি সমর্থন করে " + fmtNum(r.maxPrice, 2) + " আপনার ডাউন পেমেন্টসহ।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "কিস্তি " + fmtNum(r.loan, 2) + " হারে " + fmtNum(r.rate, 2) + "% জুড়ে " + r.years + " বছর হলো " + fmtNum(r.value, 2) + " প্রতি মাসে। গড় মাসিক আয়ের তুলনায় " + fmtNum(r.mi, 2) + " অর্থাৎ ফ্রন্ট-এন্ড অনুপাত " + fmtNum(r.front, 2) + "% এবং ব্যাক-এন্ড অনুপাত " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "ব্যাক-এন্ড অনুপাত: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "সাধারণ নির্দেশিকা সীমা: 43%";
        ctx.bar.setAttribute("aria-label", "ব্যাক-এন্ড অনুপাত দেখানো বার " + fmtNum(r.back, 2) + " শতাংশ, 43 শতাংশ নির্দেশিকা সীমার বিপরীতে");
        renderTable(ctx.breakBody, [
          ["বাড়ির দাম", fmtNum(r.price, 2)],
          ["ডাউন পেমেন্ট", fmtNum(r.down, 2)],
          ["ধার নেওয়া পরিমাণ", fmtNum(r.loan, 2)],
          ["মাসিক কিস্তি (আপনার ফলাফল)", fmtNum(r.value, 2)],
          ["গড় মাসিক আয় (2-বছরের গড় ÷ 12)", fmtNum(r.mi, 2)],
          ["ফ্রন্ট-এন্ড অনুপাত (শুধু কিস্তি)", fmtNum(r.front, 2) + "%"],
          ["ব্যাক-এন্ড অনুপাত (কিস্তি + ঋণ)", fmtNum(r.back, 2) + "%"],
          ["28/43 নির্দেশিকার মধ্যে সবচেয়ে বড় কিস্তি", fmtNum(r.maxPmt, 2)],
          ["নির্দেশিকার মধ্যে সবচেয়ে দামি বাড়ি (আপনার ডাউন পেমেন্টসহ)", fmtNum(r.maxPrice, 2)],
          ["28/43 নির্দেশিকার মধ্যে?", r.within ? "হ্যাঁ" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "উপরে একটি রাশি লিখুন — যেমন 36/48, 7/4, 12:18 বা 2x+3x — সরলীকৃত রূপ এখানে দেখা যাবে। প্রথমে এটি কোন ধরনের রাশি তা বেছে নিন।" };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন ভগ্নাংশ নয়। পূর্ণ সংখ্যা দিয়ে উপর/নিচ আকারে লিখুন, যেমন 36/48।" };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "ভগ্নাংশের নিচের সংখ্যা 0 হতে পারে না — শূন্য দিয়ে ভাগের কোনো উত্তর নেই। নিচের সংখ্যা বদলান।" };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("গসাগু " + Math.abs(num) + " এবং " + den + " হল " + d + ".");
          if (d > 1) steps.push("উপর ও নিচকে ভাগ করুন " + d + ": " + num + " \u00F7 " + d + " = " + rn + " এবং " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("উপর ও নিচের 1-এর চেয়ে বড় কোনো সাধারণ উৎপাদক নেই, তাই ভগ্নাংশটি ইতিমধ্যে লঘিষ্ঠ আকারে আছে।");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "ভগ্নাংশ";
          } else {
            kindLabel = "মিশ্র সংখ্যা";
            if (rd === 1) { result = String(rn); steps.push("নিচের সংখ্যা উপরেরটিকে ঠিকঠাক ভাগ করে, তাই উত্তর পূর্ণ সংখ্যা " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("উপরের সংখ্যা নিচের চেয়ে ছোট, তাই এটি প্রকৃত ভগ্নাংশই থাকে: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("ভাগ করুন " + rn + " দ্বারা " + rd + ": অর্থাৎ " + whole + " পূর্ণ, সঙ্গে " + rem + " অবশিষ্ট থাকে, ফলে মিশ্র সংখ্যা হয় " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন অনুপাত নয়। a:b আকারে লিখুন, যেমন 12:18।" };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন অনুপাত নয়। a:b-এর দুই পাশই সংখ্যা হতে হবে, যেমন 12:18।" };
          if (b === 0) return { state: "invalid", message: "অনুপাতের দ্বিতীয় সংখ্যা 0 হতে পারে না। এটি বদলান।" };
          if (a < 0 || b < 0) return { state: "invalid", message: "এই অনুপাত টুল ধনাত্মক সংখ্যা নিয়ে কাজ করে। বিয়োগ চিহ্ন সরান।" };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("উভয় পাশকে গুণ করুন " + scale + " দশমিক দূর করতে: " + ai + ":" + bi + ".");
          steps.push("গসাগু " + ai + " এবং " + bi + " হল " + g2 + ".");
          if (g2 > 1) steps.push("উভয় পাশকে ভাগ করুন " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " এবং " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "অনুপাত";
        } else {
          kindLabel = "বীজগণিত";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন বীজগাণিতিক ভগ্নাংশ নয়। 6x/9 আকারে লিখুন — একটি পদ একটি পূর্ণ সংখ্যার উপরে।" };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "ভগ্নাংশের নিচের সংখ্যা 0 হতে পারে না। এটি বদলান।" };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "এই টুল পূর্ণ-সংখ্যা সহগ সরল করে। চলকের সামনে একটি পূর্ণ সংখ্যা ব্যবহার করুন।" };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("গসাগু " + ci + " এবং " + dn + " হল " + gg + ".");
            if (gg > 1) steps.push("সহগ ও নিচের সংখ্যাকে ভাগ করুন " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " এবং " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন রাশি নয়। 2x+3x বা 10x-4x-এর মতো পদ ব্যবহার করুন।" };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” এই টুল পড়তে পারে এমন রাশি নয়। 2x+3x, 10x-4x বা 3x+2y-এর মতো সহজ পদ ব্যবহার করুন — প্রতি পদে একটি চলক, বন্ধনী বা ঘাত নয়।" };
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
            steps.push("একই ধরনের পদগুলো একত্র করুন — যেগুলোর চলক অংশ ঠিক একই।");
            steps.push("প্রতিটি দলের ভিতরের সহগ যোগ করুন এবং চলক অংশ অপরিবর্তিত রাখুন।");
            if (keys.length < combined) steps.push("যেসব দলের যোগফল শূন্য হয়, সেগুলো সম্পূর্ণ বাদ পড়ে।");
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
          sentenceText: r.typed + " সরলীকৃত হয় " + r.result + "। নিচের ধাপগুলো ঠিক কীভাবে এখানে পৌঁছানো হয় তা দেখায় — কিছুই পূর্ণসংখ্যা করা বা লুকানো হয়নি।"
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "সরলীকৃত: " + r.result;
        ctx.legendB.textContent = "আপনি লিখেছেন: " + r.typed;
        ctx.bar.setAttribute("aria-label", "সরলীকৃত ফলাফলের বার " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["ধাপ " + (ix + 1), s]; });
        rows.push([r.kindLabel + " লঘিষ্ঠ আকারে (আপনার ফলাফল)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0 }, { id: "contribution", label: "বার্ষিক অবদান", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "ধরে নেওয়া বার্ষিক সূচক রিটার্ন", min: -100, max: 100 }, { id: "cap", label: "ক্যাপ", min: 0, max: 100 }, { id: "floor", label: "ফ্লোর", min: 0, max: 100 }, { id: "participation", label: "অংশগ্রহণের হার", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, years and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "ফ্লোর ক্যাপের উপরে হতে পারে না। ফ্লোর কমান বা ক্যাপ বাড়ান, তাহলেই চিত্রটি এখানে দেখা যাবে।" };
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
          sentenceText: "বার্ষিক ক্রেডিট হার " + fmtPct(r.credited) + " হলে, " + fmtNum(r.principal, 2) + " এবং এর সঙ্গে " + fmtNum(r.contrib, 2) +
            " প্রতি বছর বেড়ে হয় " + fmtNum(r.value, 2) + " সময়ে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". এটি সূচক ক্রেডিটিং কীভাবে কাজ করে তার একটি চিত্র \u2014 কোনো পলিসি কোট নয় এবং বীমা পরামর্শ নয়।"
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "ক্রেডিট হওয়া বৃদ্ধি: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "আপনি যে টাকা রেখেছেন: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "ক্রেডিট হওয়া বৃদ্ধি দেখানো বার " + fmtNum(r.growth, 2) + " চূড়ান্ত মূল্যের মধ্যে " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["শুরুর পরিমাণ", fmtNum(r.principal, 2)],
          ["যোগ করা অবদান", fmtNum(r.paidIn - r.principal, 2)],
          ["মোট আপনি রেখেছেন", fmtNum(r.paidIn, 2)],
          ["ক্রেডিট হওয়া বৃদ্ধি", fmtNum(r.growth, 2)],
          ["প্রতি বছর ক্রেডিট হার", fmtPct(r.credited)],
          ["চূড়ান্ত মূল্য (আপনার ফলাফল)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "লক্ষ্য ভবিষ্যৎ মূল্য", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0, allowZero: false }, { id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "হার শূন্য হলে টাকা কখনো বাড়ে না, তাই সময় হিসাব করা যায় না। শূন্যের উপরে একটি হার লিখুন।" };
        if (fv <= p) return { state: "invalid", message: "লক্ষ্য শুরুর পরিমাণের উপরে নয়, তাই হিসাব করার মতো বৃদ্ধির সময় নেই। শুরুর পরিমাণের উপরে একটি লক্ষ্য লিখুন।" };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "বছরে একবার" : r.n + " বার প্রতি বছর";
        var sentence;
        if (r.mode === "principal") {
          sentence = "পৌঁছাতে " + fmtNum(r.fv, 2) + " সময়ে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " হারে " + fmtPct(r.rate) +
            " প্রতি বছর, চক্রবৃদ্ধি " + nText + ", আপনার শুরু করতে হবে " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " বেড়ে হয় " + fmtNum(r.fv, 2) + " সময়ে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " শুধুমাত্র যদি বার্ষিক হার হয় " + fmtPct(r.rate) + ", চক্রবৃদ্ধি " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + "-এর দরকার " + fmtNum(r.years, 2) + " বছর বেড়ে পৌঁছাতে " + fmtNum(r.fv, 2) + " হারে " + fmtPct(r.rate) +
            " প্রতি বছর, চক্রবৃদ্ধি " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "শুরুর পরিমাণ (আপনার ফলাফল): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "লক্ষ্য ভবিষ্যৎ মূল্য: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "শুরুর পরিমাণ দেখানো বার " + fmtNum(r.principal, 2) + " লক্ষ্য ভবিষ্যৎ মূল্যের মধ্যে " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "দরকারি বৃদ্ধি: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "শুরুর পরিমাণ: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "দরকারি বৃদ্ধি দেখানো বার " + fmtNum(r.fv - r.principal, 2) + " লক্ষ্য ভবিষ্যৎ মূল্যের মধ্যে " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["লক্ষ্য ভবিষ্যৎ মূল্য", fmtNum(r.fv, 2)],
          ["শুরুর পরিমাণ" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["বার্ষিক হার" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["বছর" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["চক্রবৃদ্ধি", r.n === 1 ? "বছরে একবার" : r.n + " বার প্রতি বছর"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "শুরুর পরিমাণ", min: 0 }, { id: "rate", label: "বার্ষিক সুদের হার", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "প্রতি পিরিয়ডে তোলা পরিমাণ", min: 0 }],
          "Type the starting amount, yearly rate, years and the amount you take out and the balance left appears here \u2014 no button to press.");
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
        var freq = r.n === 1 ? "প্রতি বছর" : r.n === 2 ? "প্রতি অর্ধ-বছর" : r.n === 4 ? "প্রতি ত্রৈমাসিক" : r.n === 12 ? "প্রতি মাস" : "প্রতি পিরিয়ড";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " হারে " + fmtPct(r.rate) + " প্রতি বছর, তুলে নেওয়া হচ্ছে " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", শেষ হয়ে যায় বছরে " + Math.ceil(r.depPeriod / r.n) + " \u2014 তারপর তোলার মতো কিছুই থাকে না। মোট আপনি তুলেছেন " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " হারে " + fmtPct(r.rate) + " প্রতি বছর, তুলে নেওয়া হচ্ছে " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", রেখে যায় " + fmtNum(r.value, 2) + " পরে " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            "। আপনি তুলেছেন " + fmtNum(r.totW, 2) + " পথে।";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "অর্জিত সুদ: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "শুরুর পরিমাণ: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "অর্জিত সুদ দেখানো বার " + fmtNum(r.totI, 2) + " শুরুর পরিমাণের বিপরীতে " + fmtNum(r.principal, 2));
        var rows = [
          ["শুরুর পরিমাণ", fmtNum(r.principal, 2)],
          ["অর্জিত সুদ", fmtNum(r.totI, 2)],
          ["মোট তোলা হয়েছে", fmtNum(r.totW, 2)],
          ["চূড়ান্ত ব্যালেন্স (আপনার ফলাফল)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["টাকা শেষ হয়ে যায়", "বছর " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "বছরে বয়স", min: 10, max: 100 }, { id: "weight", label: "কিলোগ্রামে ওজন", min: 30, max: 300 }, { id: "height", label: "সেন্টিমিটারে উচ্চতা", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201Cশরীরের চর্বি\u201D 1 থেকে 70-এর মধ্যে একটি শতাংশ হতে হবে, অথবা ঘরটি ফাঁকা রাখতে হবে। সংখ্যাটি যাচাই করে আবার চেষ্টা করুন।" };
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
        var diffText = diff === 0 ? "আপনার আসল বয়সের সমান" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " বছর " : " বছর ") + (diff > 0 ? "আপনার আসল বয়সের চেয়ে বেশি" : "আপনার আসল বয়সের চেয়ে কম");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "আপনার বিশ্রামের পোড়ানো (BMR) প্রায় " + fmtNum(r.bmr, 0) + " ক্যালোরি প্রতিদিন। Mifflin-St Jeor বয়স বক্ররেখায় এটি একজন " +
            fmtNum(r.value, 0) + " বছর বয়সীর পোড়ানো, আপনার গঠন অনুযায়ী, তাই আপনার বিপাকীয় বয়স প্রায় " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". এটি শুধু একটি অনুমান, চিকিৎসাগত পরিমাপ নয়।"
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "বিপাকীয় বয়স: " + fmtNum(r.value, 0) + " বছর";
        ctx.legendB.textContent = "আপনার আসল বয়স: " + fmtNum(r.age, 0) + " বছর";
        ctx.bar.setAttribute("aria-label", "বিপাকীয় বয়স দেখানো বার " + fmtNum(r.value, 0) + " 90 বছরের স্কেলে");
        renderTable(ctx.breakBody, [
          ["আপনার আসল বয়স", fmtNum(r.age, 0) + " বছর"],
          ["বিশ্রামের পোড়ানো (BMR)", fmtNum(r.bmr, 0) + " ক্যালোরি প্রতিদিন"],
          ["BMR পদ্ধতি", r.method === "katch" ? "Katch-McArdle (আপনার শরীরের চর্বি ব্যবহার করে)" : "Mifflin-St Jeor সমীকরণ"],
          ["বিপাকীয় বয়স (আপনার ফলাফল)", fmtNum(r.value, 0) + " বছর"],
          ["আপনার আসল বয়সের সাথে তুলনা", diff === 0 ? "একই" : Math.abs(diff) + (Math.abs(diff) === 1 ? " বছর " : " বছর ") + (diff > 0 ? "বেশি" : "কম")]
        ]);
      }
    };
