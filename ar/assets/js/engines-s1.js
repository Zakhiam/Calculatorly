ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "أحد التاريخين ليس تاريخًا تقويميًا حقيقيًا. اختر التاريخين من مربعي التقويم." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "يجب أن يكون تاريخ الميلاد في 1900 أو بعده. من فضلك اختر تاريخًا لاحقًا." };
if (asof < dob) return { state: "invalid", message: "تاريخ الميلاد بعد التاريخ الذي تقيس إليه. اختر تاريخ ميلاد في ذلك التاريخ أو قبله." };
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
return r.years + " " + arQtyWord(r.years, "سنة", "سنوات", "سنة") + "، " + r.months + " " + arQtyWord(r.months, "شهر", "أشهر", "شهرًا") + "، " + r.days + " " + arQtyWord(r.days, "يوم", "أيام", "يومًا");
},
render: function (ctx, r) {
var text = r.years + " " + arQtyWord(r.years, "سنة", "سنوات", "سنة") + "، " + r.months + " " + arQtyWord(r.months, "شهر", "أشهر", "شهرًا") + "، " + r.days + " " + arQtyWord(r.days, "يوم", "أيام", "يومًا");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "عمرك " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " أيام إجمالًا."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "العمر: " + text;
ctx.legendB.textContent = "إجمالي الأيام المعيشة: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "شريط يعرض العمر بالسنوات " + r.years + " على مقياس حتى 100");
renderTable(ctx.breakBody, [
["العمر (نتيجتك)", text],
["إجمالي الأشهر", fmtNum(r.totalMonths, 0)],
["إجمالي الأسابيع", fmtNum(r.totalWeeks, 0)],
["إجمالي الأيام", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "سعر السيارة", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "معدل الفائدة", min: 0, max: 100 }, { id: "years", label: "المدة بالسنوات", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "لا يمكن أن تكون الوديعة أكثر من سعر السيارة. من فضلك اخفض الوديعة أو ارفع السعر." };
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
sentenceText: "دفعتك الشهرية هي " + fmtNum(r.value, 2) + " لاقتراض " + fmtNum(r.borrowed, 2) +
" (سيارة سعرها " + fmtNum(r.price, 2) + " ناقص وديعة قدرها " + fmtNum(r.deposit, 2) + ") على مدى " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " في " + fmtNum(r.rate, 2) + "% سنويًا، بعملتك الخاصة."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "الفائدة الإجمالية: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "المبلغ المقترض: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة الإجمالية " + fmtNum(r.interest, 2) + " من الإجمالي المدفوع " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["سعر السيارة", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["المبلغ المقترض", fmtNum(r.borrowed, 2)],
["الدفعة الشهرية (نتيجتك)", fmtNum(r.value, 2)],
["الفائدة الإجمالية", fmtNum(r.interest, 2)],
["الإجمالي المدفوع على مدى " + fmtNum(r.years, 0) + " سنوات", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "يجب أن يكون الطول بالسنتيمترات بين 50 و250. من فضلك أدخل طولًا في ذلك النطاق." };
if (w < 10 || w > 400) return { state: "invalid", message: "يجب أن يكون الوزن بالكيلوغرامات بين 10 و400. من فضلك أدخل وزنًا في ذلك النطاق." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "يجب أن يكون الطول بالبوصات بين 20 و100. من فضلك أدخل طولًا في ذلك النطاق." };
if (w < 22 || w > 880) return { state: "invalid", message: "يجب أن يكون الوزن بالأرطال بين 22 و880. من فضلك أدخل وزنًا في ذلك النطاق." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "وزن صحي" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " كغ" : " رطل";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "مؤشر كتلة جسمك هو " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "مؤشر كتلة جسمك: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "الوزن الصحي لطولك: " + fmtNum(r.low, 1) + " إلى " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "شريط يعرض مؤشر كتلة جسمك " + fmtNum(r.value, 1) + " على مقياس حتى 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " سم" : " في")],
["مؤشر كتلة الجسم (نتيجتك)", fmtNum(r.value, 1)],
["Category", r.cat],
["نطاق الوزن الصحي لطولك", fmtNum(r.low, 1) + " إلى " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "الوزن بالكيلوغرامات", min: 30, max: 300 }, { id: "height", label: "الطول بالسنتيمترات", min: 100, max: 250 }, { id: "age", label: "العمر بالسنوات", min: 10, max: 100 }],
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
sentenceText: "معدل الأيض الأساسي (BMR) لديك حوالي " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " سعرة حرارية يوميًا";
ctx.legendB.textContent = "الحاجة اليومية مع نشاط خفيف: " + fmtNum(Math.round(r.value * 1.375), 0) + " سعرة حرارية";
ctx.bar.setAttribute("aria-label", "شريط يعرض BMR " + fmtNum(r.value, 0) + " على مقياس حتى 3,000");
renderTable(ctx.breakBody, [
["BMR في الراحة (نتيجتك)", fmtNum(r.value, 0) + " سعرة حرارية يوميًا"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " سعرة حرارية يوميًا"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " سعرة حرارية يوميًا"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " سعرة حرارية يوميًا"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "الوزن بالكيلوغرامات", min: 30, max: 300 }, { id: "height", label: "الطول بالسنتيمترات", min: 100, max: 250 }, { id: "age", label: "العمر بالسنوات", min: 10, max: 100 }],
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
sentenceText: "حاجتك اليومية من السعرات الحرارية (TDEE) حوالي " + fmtNum(r.value, 0) + " سعرة حرارية يوميًا. وهي حرقك أثناء الراحة البالغ " +
fmtNum(r.bmr, 0) + " سعرة حرارية مضروبة في عامل نشاط " + r.act + ". وهو دليل فقط، وليس خطة نظام غذائي."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "السعرات الحرارية اليومية (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "الحرق أثناء الراحة (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "شريط يعرض السعرات الحرارية اليومية " + fmtNum(r.value, 0) + " على مقياس حتى 4,000");
renderTable(ctx.breakBody, [
["الحرق أثناء الراحة (BMR)", fmtNum(r.bmr, 0) + " سعرة حرارية يوميًا"],
["عامل النشاط", String(r.act)],
["السعرات الحرارية اليومية، TDEE (نتيجتك)", fmtNum(r.value, 0) + " سعرة حرارية يوميًا"],
["لخسارة حوالي نصف كيلوغرام أسبوعيًا", fmtNum(r.value - 500, 0) + " سعرة حرارية يوميًا"],
["لزيادة الوزن ببطء", fmtNum(r.value + 500, 0) + " سعرة حرارية يوميًا"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0 }, { id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " تنمو إلى " + fmtNum(r.value, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" في " + fmtNum(r.rate, 2) + "% سنويًا، مركبة " + (r.n === 1 ? "مرة سنويًا" : r.n + " مرات سنويًا") + "، بعملتك الخاصة."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "الفائدة المكتسبة: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "المبلغ الأولي: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة المكتسبة " + fmtNum(r.interest, 2) + " من القيمة المستقبلية " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["المبلغ الأولي", fmtNum(r.principal, 2)],
["الفائدة المكتسبة", fmtNum(r.interest, 2)],
["القيمة المستقبلية (نتيجتك)", fmtNum(r.value, 2)],
["المعدل السنوي الفعلي", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "أحد التاريخين ليس تاريخًا تقويميًا حقيقيًا. اختر التاريخين من مربعي التقويم." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "يجب أن يكون التاريخان بين 1900 و2100. من فضلك اختر تاريخين داخل ذلك النطاق." };
}
var g = readNums(v, [{ id: "days", label: "عدد الأيام", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value === 2 ? "يومان" : r.value + " " + arQtyWord(r.value, "يوم", "أيام", "يومًا"); },
render: function (ctx, r) {
var betweenText = r.value === 2 ? "يومان" : r.value + " " + arQtyWord(r.value, "يوم", "أيام", "يومًا");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " أيام قبل " : fmtNum(r.days, 0) + " أيام بعد ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "هناك " + betweenText + " بين " + fmtDateLong(r.start) + " و " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " هو " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "الأيام بين التاريخين: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "شريط يعرض " + betweenText + " على مقياس حتى سنة واحدة");
renderTable(ctx.breakBody, [
["الأيام بين التاريخين (نتيجتك)", betweenText],
[fmtNum(r.days, 0) + " أيام بعد " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " أيام قبل " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "سعر البيع هو " + fmtNum(r.value, 2) + " بعد ادخار " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% خصمًا من سعر " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "سعر البيع: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "توفّر: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض سعر البيع " + fmtNum(r.value, 2) + " من السعر الكامل " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["السعر الكامل", fmtNum(r.price, 2)],
["الخصم (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["توفّر", fmtNum(r.saved, 2)],
["سعر البيع (نتيجتك)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "الرقم العلوي الأول", min: -LIMIT, max: LIMIT }, { id: "d1", label: "الرقم السفلي الأول", min: -LIMIT, max: LIMIT }, { id: "n2", label: "الرقم العلوي الثاني", min: -LIMIT, max: LIMIT }, { id: "d2", label: "الرقم السفلي الثاني", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "لا يمكن أن يكون لكسر صفر في الأسفل. غيّر أي رقم سفلي صفري إلى رقم آخر." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "تحتاج الكسور أعدادًا صحيحة في الأعلى والأسفل. اكتب أعدادًا صحيحة، على سبيل المثال 1 على 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "لا يمكنك القسمة على كسر يساوي صفرًا. غيّر الكسر الثاني إلى كسر لا يساوي صفرًا." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (حوالي " + fmtNum(r.value, 2) + " كعشري)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "الإجابة: " + frac;
ctx.legendB.textContent = "كعشري: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجابة " + frac + " كحصة من 1");
renderTable(ctx.breakBody, [
["الكسر الأول", r.n1 + "/" + r.d1],
["الكسر الثاني", r.n2 + "/" + r.d2],
["الإجابة ككسر (نتيجتك)", frac],
["الإجابة كعشري", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("AUD", r.value) + " سنويًا على راتب " + fmtMoney("AUD", r.salary) +
"، محسوبة دون أي خصومات أو تعويضات مُطالب بها. ورسم الرعاية الطبية غير مشمول."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "الحد المعفي من الضريبة: A$18,200";
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("AUD", r.value) + " من الراتب " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("AUD", r.salary)],
["الحد المعفي من الضريبة", "A$18,200"],
["ضريبة الدخل (نتيجتك)", fmtMoney("AUD", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("AUD", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك الفيدرالية هي " + fmtMoney("CAD", r.value) + " سنويًا على راتب " + fmtMoney("CAD", r.salary) +
"، بعد ائتمان المبلغ الشخصي الأساسي البالغ " + fmtMoney("CAD", r.credit) + ". وضريبة المقاطعة غير مشمولة."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل الفيدرالية: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "المبلغ الشخصي الأساسي: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل الفيدرالية " + fmtMoney("CAD", r.value) + " من الراتب " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("CAD", r.salary)],
["الضريبة على الشرائح، قبل الائتمانات", fmtMoney("CAD", r.gross)],
["المبلغ الشخصي الأساسي", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["ضريبة الدخل الفيدرالية (نتيجتك)", fmtMoney("CAD", r.value)],
["الضريبة الفيدرالية شهريًا", fmtMoney("CAD", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }, { id: "code", label: "رقم رمز الضريبة", min: 0, max: 9999 }],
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
sentenceText: "ضريبة دخلك هي " + fmtMoney("GBP", r.value) + " سنويًا على راتب " + fmtMoney("GBP", r.salary) +
"، بعد مخصص شخصي قدره " + fmtMoney("GBP", r.pa) + " على رمز الضريبة " + fmtNum(r.code, 0) + "L. والتأمين الوطني غير مشمول."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "الدخل الخاضع للضريبة: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل " + fmtMoney("GBP", r.value) + " من الراتب " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("GBP", r.salary)],
["المخصص الشخصي", "\u2212" + fmtMoney("GBP", r.pa)],
["الدخل الخاضع للضريبة", fmtMoney("GBP", r.taxable)],
["ضريبة الدخل (نتيجتك)", fmtMoney("GBP", r.value)],
["ضريبة الدخل شهريًا", fmtMoney("GBP", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "ضريبة دخلك الفيدرالية هي " + fmtMoney("USD", r.value) + " سنويًا على راتب " + fmtMoney("USD", r.salary) +
"، بعد " + fmtMoney("USD", r.ded) + " خصم قياسي. وضريبة الولاية وFICA غير مشمولتين."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ضريبة الدخل الفيدرالية: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "الدخل الخاضع للضريبة: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة الدخل الفيدرالية " + fmtMoney("USD", r.value) + " من الراتب " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("USD", r.salary)],
["الخصم القياسي", "\u2212" + fmtMoney("USD", r.ded)],
["الدخل الخاضع للضريبة", fmtMoney("USD", r.taxable)],
["ضريبة الدخل الفيدرالية (نتيجتك)", fmtMoney("USD", r.value)],
["الضريبة الفيدرالية شهريًا", fmtMoney("USD", r.monthly)],
["معدل الضريبة الفعلي", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "المعدل السنوي الاسمي", min: 0, max: 100 }],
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
sentenceText: "العائد السنوي (APY) هو " + fmtPct(r.value) + " لمعدل اسمي " + fmtNum(r.rate, 2) +
"% سنويًا مركبة " + (r.n === 1 ? "مرة سنويًا" : r.n + " مرات سنويًا") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "المعدل الاسمي: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "شريط يعرض العائد السنوي " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["المعدل السنوي الاسمي", fmtPct(r.rate)],
["مرات التركيب سنويًا", String(r.n)],
["العائد السنوي، APY (نتيجتك)", fmtPct(r.value)],
["ما ينمو إليه 100 في سنة واحدة", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "مبلغ القرض", min: 0 }, { id: "rate", label: "معدل الفائدة", min: 0, max: 100 }, { id: "years", label: "المدة بالسنوات", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "دفعتك الشهرية هي " + fmtNum(r.value, 2) + " لقرض " + fmtNum(r.loan, 2) +
" على مدى " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " في " + fmtNum(r.rate, 2) + "% سنويًا، بعملتك الخاصة."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "الفائدة الإجمالية: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "المبلغ المقترض: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة الإجمالية " + fmtNum(r.interest, 2) + " من الإجمالي المدفوع " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["المبلغ المقترض", fmtNum(r.loan, 2)],
["الدفعة الشهرية (نتيجتك)", fmtNum(r.value, 2)],
["الفائدة الإجمالية", fmtNum(r.interest, 2)],
["الإجمالي المدفوع على مدى " + fmtNum(r.years, 0) + " سنوات", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "مبلغ القرض", min: 0 }, { id: "rate", label: "معدل الفائدة", min: 0, max: 100 }, { id: "years", label: "المدة بالسنوات", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "دفعتك الشهرية هي " + fmtMoney(cur, r.value) + " لقرض " + fmtMoney(cur, r.loan) +
" على مدى " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " في " + fmtNum(r.rate, 2) + "% سنويًا."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "الفائدة الإجمالية: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة الإجمالية " + fmtMoney(cur, r.interest) + " من الإجمالي المدفوع " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["مبلغ القرض", fmtMoney(cur, r.loan)],
["الدفعة الشهرية (نتيجتك)", fmtMoney(cur, r.value)],
["الفائدة الإجمالية", fmtMoney(cur, r.interest)],
["الإجمالي المدفوع على مدى " + fmtNum(r.years, 0) + " سنوات", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " زيادة" : (r.value < 0 ? " نقصان" : " بدون تغيير");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "زيادة" : (r.value < 0 ? "نقصان" : "لا تغيير");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "من " + fmtNum(r.a, 2) + " إلى " + fmtNum(r.b, 2) + " هو " + word + " من " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "القيمة الجديدة: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "مقاس مقابل أكبر القيمتين";
ctx.bar.setAttribute("aria-label", "شريط يعرض القيمة الجديدة " + fmtNum(r.b, 2) + " مقابل القيمة القديمة " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["القيمة القديمة", fmtNum(r.a, 2)],
["القيمة الجديدة", fmtNum(r.b, 2)],
["الفرق (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["التغير (نتيجتك)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% من " + fmtNum(r.b, 2) + " هو " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "نتيجتك: " + fmtNum(part, 2);
ctx.legendB.textContent = "الباقي: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض " + fmtNum(part, 2) + " من " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% من " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% من " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% من " + fmtNum(r.b, 2) + " (نتيجتك)", fmtNum(part, 2)],
["ما تبقى (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["عدد صحيح", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "المدخرات الحالية", min: 0 }, { id: "monthly", label: "التوفير الشهري", min: 0 }, { id: "rate", label: "معدل النمو السنوي الذي تتوقعه", min: 0, max: 100 }, { id: "years", label: "سنوات حتى التقاعد", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "قد تساوي مدخراتك " + fmtNum(r.value, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" إذا نمت بمعدل " + fmtNum(r.rate, 2) + "% سنويًا وتوفر " + fmtNum(r.monthly, 2) +
" شهريًا، بعملتك الخاصة. ومعدل النمو افتراضك أنت، وليس وعدًا."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "النمو: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "ما تدفعه: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض النمو " + fmtNum(r.growth, 2) + " من الصندوق المتوقع " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["المدخرات الحالية", fmtNum(r.current, 2)],
["التوفير الشهري", fmtNum(r.monthly, 2)],
["الإجمالي الذي تدفعه", fmtNum(r.paid, 2)],
["النمو بمعدل " + fmtNum(r.rate, 2) + "% سنويًا", fmtNum(r.growth, 2)],
["الصندوق المتوقع (نتيجتك)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }, { id: "hours", label: "ساعات أسبوعيًا", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "أسابيع العمل سنويًا", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "معدل ساعتك هو " + fmtNum(r.value, 2) + " لراتب سنوي " + fmtNum(r.salary, 2) +
" في " + fmtNum(r.hours, 0) + " ساعات أسبوعيًا لـ " + fmtNum(r.weeks, 0) + " أسابيع سنويًا، بعملتك الخاصة."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "معدل الساعة: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "ساعات سنويًا: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "شريط يعرض معدل الساعة " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["الراتب السنوي", fmtNum(r.salary, 2)],
["ساعات أسبوعيًا", fmtNum(r.hours, 0)],
["أسابيع سنويًا", fmtNum(r.weeks, 0)],
["ساعات سنويًا", fmtNum(r.hoursYear, 0)],
["معدل الساعة (نتيجتك)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "السعر قبل الضريبة", min: 0 }, { id: "rate", label: "معدل ضريبة المبيعات", min: 0, max: 100 }],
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
sentenceText: "الإجمالي الواجب دفعه هو " + fmtNum(r.value, 2) + ": سعر " + fmtNum(r.price, 2) + " زائد ضريبة مبيعات قدرها " +
fmtNum(r.tax, 2) + " في " + fmtNum(r.rate, 2) + "%، بعملتك الخاصة."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "ضريبة المبيعات: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "السعر قبل الضريبة: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة المبيعات " + fmtNum(r.tax, 2) + " من الإجمالي " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["السعر قبل الضريبة", fmtNum(r.price, 2)],
["معدل ضريبة المبيعات", fmtNum(r.rate, 2) + "%"],
["ضريبة المبيعات", fmtNum(r.tax, 2)],
["الإجمالي الواجب دفعه (نتيجتك)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "المبلغ المستهدف", min: 0, allowZero: false }, { id: "years", label: "سنوات للادخار", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }],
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
sentenceText: "وفّر " + fmtNum(r.value, 2) + " شهريًا لـ " + fmtNum(r.months, 0) + " أشهر للوصول إلى " +
fmtNum(r.target, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " في " + fmtNum(r.rate, 2) + "% سنويًا، بعملتك الخاصة."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "تدفع: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "الفائدة تضيف: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض ما تدفعه " + fmtNum(r.paid, 2) + " من الهدف " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["المبلغ المستهدف", fmtNum(r.target, 2)],
["التوفير الشهري (نتيجتك)", fmtNum(r.value, 2)],
["أشهر الادخار", fmtNum(r.months, 0)],
["الإجمالي الذي تدفعه", fmtNum(r.paid, 2)],
["الفائدة المكتسبة في الطريق", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "ذلك المجموع طويل جدًا. أبقه دون 200 حرف." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "لا يمكن حساب ذلك المجموع: " + (e && e.message ? e.message : "تحقق من الأقواس والرموز.") + " الزوايا بالدرجات، و% تعني النسبة المئوية (50% هي 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "ذلك المجموع أكبر من أن يُعرض كرقم. جرّب أرقامًا أصغر." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". والزوايا بالدرجات، والإجابة مقربة نصف لأعلى إلى 10 منازل عشرية."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "الإجابة: " + fmtSci(r.value);
ctx.legendB.textContent = "المجموع: " + r.expr;
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجابة " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["الإجابة (نتيجتك)", fmtSci(r.value)],
["الإجابة إلى منزلتين عشريتين", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0 }, { id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "الإجمالي هو " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " زائد " + fmtNum(r.interest, 2) +
" من فائدة بسيطة بمعدل " + fmtNum(r.rate, 2) + "% سنويًا لـ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + "، بعملتك الخاصة."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "الفائدة المكتسبة: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "المبلغ الأولي: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة " + fmtNum(r.interest, 2) + " من الإجمالي " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["المبلغ الأولي", fmtNum(r.principal, 2)],
["فائدة بسيطة", fmtNum(r.interest, 2)],
["المبلغ الإجمالي (نتيجتك)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "يحتاج الانحراف المعياري رقمين على الأقل. اكتب رقمين أو أكثر، مفصولة بفواصل." };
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
sentenceText: "الانحراف المعياري لـ " + r.nums.length + " أرقام هي " + fmtNum(r.value, 4) +
" (الانحراف المعياري للمجتمع، محسوب من متوسط " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "الانحراف المعياري: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "المتوسط: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "شريط يعرض الانحراف المعياري " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["كم عدد الأرقام", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["الانحراف المعياري (نتيجتك)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("AUD", r.value) + " سنويًا (" + fmtMoney("AUD", r.monthly) +
" شهريًا) من راتب " + fmtMoney("AUD", r.salary) + " بعد ضريبة الدخل ورسم الرعاية الطبية. ويدفع صاحب عملك أيضًا " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "الضريبة والرسم مخصومة: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("AUD", r.value) + " من الراتب " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("AUD", r.salary)],
["ضريبة الدخل", "\u2212" + fmtMoney("AUD", r.tax)],
["رسم الرعاية الطبية (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("AUD", r.value)],
["الأجر الصافي شهريًا", fmtMoney("AUD", r.monthly)],
["التقاعد الذي يدفعه صاحب عملك (12%، فوق الراتب)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("CAD", r.value) + " سنويًا (" + fmtMoney("CAD", r.monthly) +
" شهريًا) من راتب " + fmtMoney("CAD", r.salary) + " بعد ضريبة الدخل الفيدرالية وCPP وEI. وضريبة المقاطعة غير مشمولة، وكيبيك غير مغطاة."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "الضريبة الفيدرالية وCPP وEI مخصومة: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("CAD", r.value) + " من الراتب " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("CAD", r.salary)],
["ضريبة الدخل الفيدرالية", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (المساهمة الإضافية الثانية)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["تأمين التوظيف (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("CAD", r.value)],
["الأجر الصافي شهريًا", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }, { id: "code", label: "رقم رمز الضريبة", min: 0, max: 9999 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("GBP", r.value) + " سنويًا (" + fmtMoney("GBP", r.monthly) +
" شهريًا) من راتب " + fmtMoney("GBP", r.salary) + " بعد ضريبة الدخل والتأمين الوطني، على رمز الضريبة " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "الضريبة والتأمين الوطني مخصومة: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("GBP", r.value) + " من الراتب " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("GBP", r.salary)],
["ضريبة الدخل", "\u2212" + fmtMoney("GBP", r.tax)],
["التأمين الوطني (الفئة 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("GBP", r.value)],
["الأجر الصافي شهريًا", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "الراتب السنوي", min: 0 }],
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
sentenceText: "أجرك الصافي هو " + fmtMoney("USD", r.value) + " سنويًا (" + fmtMoney("USD", r.monthly) +
" شهريًا) من راتب " + fmtMoney("USD", r.salary) + " بعد ضريبة الدخل الفيدرالية وFICA. وضريبة الولاية غير مشمولة."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "الأجر الصافي: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "الضريبة وFICA مخصومة: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض الأجر الصافي " + fmtMoney("USD", r.value) + " من الراتب " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["الراتب الإجمالي", fmtMoney("USD", r.salary)],
["ضريبة الدخل الفيدرالية", "\u2212" + fmtMoney("USD", r.fed)],
["الضمان الاجتماعي (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["الرعاية الطبية (1.45% زائد 0.9% إضافية إذا انطبقت)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["الأجر الصافي سنويًا (نتيجتك)", fmtMoney("USD", r.value)],
["الأجر الصافي شهريًا", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "أحد الوقتين غير صالح. الساعات من 0 إلى 23 والدقائق من 0 إلى 59." };
var g = readNums(v, [{ id: "hours", label: "ساعات للإضافة أو الطرح", min: 0, max: 23 }, { id: "minutes", label: "دقائق للإضافة أو الطرح", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "ناقص " : "زائد ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "الوقت بين " + fmtClock(r.start) + " و " + fmtClock(r.end) + " هو " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " هو " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "الوقت بين الوقتين: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "شريط يعرض " + durText + " من يوم كامل");
renderTable(ctx.breakBody, [
["الوقت بين الوقتين (نتيجتك)", durText],
[fmtClock(r.start) + " زائد " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " ناقص " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "إجمالي الفاتورة", min: 0 }, { id: "tip", label: "نسبة البقشيش", min: 0, max: 100 }, { id: "people", label: "عدد الأشخاص", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "كل من " + fmtNum(r.people, 0) + " أشخاص يدفع " + fmtNum(r.value, 2) + ": فاتورة " + fmtNum(r.bill, 2) +
" زائد بقشيش قدره " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) هي " + fmtNum(r.total, 2) + " إجمالًا، بعملتك الخاصة."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "ما يدفعه كل شخص: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "البقشيش: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض البقشيش " + fmtNum(r.tipAmt, 2) + " من الإجمالي " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["البقشيش (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["الإجمالي الواجب دفعه", fmtNum(r.total, 2)],
["عدد الأشخاص", fmtNum(r.people, 0)],
["ما يدفعه كل شخص (نتيجتك)", fmtNum(r.value, 2)],
["البقشيش لكل شخص", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "معدل ضريبة القيمة المضافة", min: 0, max: 100 }],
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
? "السعر دون ضريبة القيمة المضافة هو " + fmtNum(r.net, 2) + ": ضريبة القيمة المضافة داخل " + fmtNum(r.gross, 2) + " في " + fmtNum(r.rate, 2) + "% هي " + fmtNum(r.vat, 2) + "."
: "السعر مع ضريبة القيمة المضافة هو " + fmtNum(r.gross, 2) + ": ضريبة قيمة مضافة قدرها " + fmtNum(r.vat, 2) + " في " + fmtNum(r.rate, 2) + "% على " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "ضريبة القيمة المضافة: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "السعر الصافي: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة القيمة المضافة " + fmtNum(r.vat, 2) + " من السعر الإجمالي " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["السعر الصافي (دون ضريبة القيمة المضافة)", fmtNum(r.net, 2)],
["ضريبة القيمة المضافة بمعدل " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["السعر الإجمالي (مع ضريبة القيمة المضافة)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " هو " + fmtPct(r.value) + " من " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "الجزء: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "باقي الكل: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "شريط يعرض " + fmtNum(r.a, 2) + " كـ " + fmtPct(r.value) + " من " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["عدد صحيح", fmtNum(r.b, 2)],
["الحصة (نتيجتك)", fmtPct(r.value)],
["باقي الكل (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "عدد الأسهم", min: 0, allowZero: false }, { id: "price", label: "سعر السهم", min: 0, allowZero: false }, { id: "div", label: "الأرباح السنوية للسهم", min: 0 }, { id: "divgrowth", label: "نمو الأرباح في السنة", min: -90, max: 100 }, { id: "pricegrowth", label: "نمو سعر السهم في السنة", min: -90, max: 100 }, { id: "years", label: "السنوات", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "معدل ضريبة الأرباح", min: 0, max: 100 }],
          "اكتب الأسهم والسعر والأرباح والسنوات وسيظهر الإسقاط هنا — بلا زر للضغط.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "«السنوات» يجب أن تكون عددًا صحيحًا من السنوات، لأن الأرباح هنا تُدفع مرة واحدة في السنة. أدخل رقمًا صحيحًا." };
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
          sentenceText: fmtNum(r.startShares, 2) + " سهم اشتُريت مقابل " + fmtNum(r.startValue, 2) + " يمكن أن تساوي " + fmtNum(r.value, 2) +
            " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "سنة", "سنوات") + "، وتدفع " + fmtNum(r.totalDiv, 2) +
            " أرباحًا بعد الضريبة على طول الطريق، بعملتك الخاصة. الأرباح والأسعار افتراضاتك الخاصة، وليست وعدًا."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "نمو القيمة: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "القيمة الأولية: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "شريط يعرض نمو القيمة " + fmtNum(growth, 2) + " من القيمة النهائية " + fmtNum(r.value, 2));
        var rows = [
          ["القيمة الأولية (" + fmtNum(r.startShares, 2) + " سهم بسعر " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["إجمالي الأرباح المستلمة (بعد الضريبة)", fmtNum(r.totalDiv, 2)],
          ["الأسهم في النهاية", fmtNum(r.endShares, 2)],
          ["سعر السهم في النهاية", fmtNum(r.endPrice, 2)],
          ["قيمة المحفظة النهائية (نتيجتك)", fmtNum(r.value, 2)],
          ["دخل الأرباح في السنة الأخيرة (قبل الضريبة)", fmtNum(r.finalYearDiv, 2)],
          ["العائد على التكلفة (أرباح السنة الأخيرة ÷ القيمة الأولية)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["السنة " + row.year + " أرباح (بعد الضريبة)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "الأرباح السنوية للسهم", min: 0 }, { id: "price", label: "سعر السهم", min: 0, allowZero: false }],
          "اكتب الأرباح السنوية للسهم وسعر السهم وسيظهر العائد هنا — بلا زر للضغط.");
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
          sentenceText: "ربح قدره " + fmtNum(r.div, 2) + " في السنة على سهم سعره " + fmtNum(r.price, 2) +
            " هو عائد أرباح قدره " + fmtPct(r.value) + ". مائة سهم ستدفع " + fmtNum(r.yearly100, 2) +
            " في السنة، حوالي " + fmtNum(r.monthly100, 2) + " في الشهر، بعملتك الخاصة."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "عائد الأرباح: " + fmtPct(r.value);
        ctx.legendB.textContent = "سعر السهم: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "شريط يعرض عائد أرباح قدره " + fmtPct(r.value) + " على مقياس حتى 10%");
        var rows = [
          ["الأرباح السنوية للسهم", fmtNum(r.div, 2)],
          ["سعر السهم", fmtNum(r.price, 2)],
          ["عائد الأرباح (نتيجتك)", fmtPct(r.value)],
          ["الأرباح السنوية من 100 سهم", fmtNum(r.yearly100, 2)],
          ["متوسط الدخل الشهري من 100 سهم", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["الأرباح للسهم اللازمة لعائد " + target + "% عند هذا السعر", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "مبلغ الأرباح", min: 0, allowZero: false }],
          "اكتب مبلغ الأرباح واختر البلد والمعدلات، وستظهر الضريبة هنا — بلا زر للضغط.");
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
            sentenceText: "الضريبة الفيدرالية الأمريكية على " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "غير مؤهل") +
              " ربح بمعدل " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? "، زائد ضريبة صافي دخل الاستثمار 3.8%،" : "") +
              " هي " + fmtNum(r.tax, 2) + "، تاركة " + fmtNum(r.after, 2) + " بعد الضريبة، بالدولار الأمريكي. ضريبة الولاية غير مشمولة."
          });
          rows = [
            ["مبلغ الأرباح", fmtNum(r.amount, 2)],
            ["نوع الربح", r.qualified ? "مؤهل" : "غير مؤهل"],
            ["المعدل الفيدرالي الذي اخترته", fmtPct(r.rate)],
            ["الضريبة الفيدرالية عند ذلك المعدل", fmtNum(r.amount * r.rate / 100, 2)],
            ["ضريبة صافي دخل الاستثمار (3.8%)", fmtNum(r.niit, 2)],
            ["إجمالي الضريبة الفيدرالية (نتيجتك)", fmtNum(r.tax, 2)],
            ["الربح المتبقي بعد الضريبة", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "الضريبة الفيدرالية الكندية على " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "غير مؤهل") +
              " ربح بمعدل هامشي فيدرالي " + fmtNum(r.crate, 2) + "% هي " + fmtNum(r.tax, 2) +
              " بعد ائتمان ضريبة الأرباح الفيدرالي، تاركة " + fmtNum(r.after, 2) + " بعد الضريبة الفيدرالية، بالدولار الكندي. ضريبة المقاطعة وائتمان المقاطعة غير مشمولين."
          });
          rows = [
            ["مبلغ الأرباح", fmtNum(r.amount, 2)],
            ["نوع الربح", r.eligible ? "مؤهل" : "غير مؤهل"],
            ["المبلغ المضخّم (الخاضع للضريبة)", fmtNum(r.taxable, 2)],
            ["الضريبة الفيدرالية قبل الائتمان", fmtNum(r.fed, 2)],
            ["ائتمان ضريبة الأرباح الفيدرالي", "\u2212" + fmtNum(r.credit, 2)],
            ["الضريبة الفيدرالية الصافية (نتيجتك)", fmtNum(r.tax, 2)],
            ["الربح المتبقي بعد الضريبة الفيدرالية", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "الضريبة: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "يبقى لك: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "شريط يعرض ضريبة قدرها " + fmtNum(r.tax, 2) + " من الربح البالغ " + fmtNum(r.amount, 2));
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
          { id: "price", label: "سعر القارب", min: 0, allowZero: false },
          { id: "down", label: "الدفعة الأولى", min: 0 },
          { id: "years", label: "مدة القرض (سنوات)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "سعر الفائدة (APR)", min: 0, max: 40 }
        ], "اكتب سعر القارب والدفعة الأولى والمدة والسعر، وستظهر الدفعة الشهرية هنا — بدون زر للضغط عليه.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "يجب أن تكون «مدة القرض (بالسنوات)» عدداً كاملاً من السنوات، مثل 5 أو 10. يرجى إدخال عدد كامل." };
        if (down >= price) return { state: "invalid", message: "يجب أن تكون الدفعة الأولى أقل من سعر القارب، وإلا فلن يتبقى شيء للاقتراض. يرجى إدخال دفعة أولى أصغر." };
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
          sentenceText: "الاقتراض " + fmtNum(r.loan, 2) + " على مدى " + r.years + pluralWord(r.years, " عام", " years") + " عند " + fmtNum(r.apr, 2) + "% تبلغ تكلفتها " + fmtNum(r.value, 2) + " شهرياً. تبلغ الفائدة وحدها " + fmtNum(r.totalInterest, 2) + "، وبذلك تبلغ تكلفة القارب " + fmtNum(r.totalCost, 2) + " إجمالاً شاملاً دفعتك الأولى."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "الفائدة: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "تم سداد القرض: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "شريط يوضح أن الفائدة هي " + fmtNum(ipct, 1) + " بالمئة من كل ما تدفعه للمقرض");
        var rows = [
          ["سعر القارب", fmtNum(r.price, 2)],
          ["الدفعة الأولى", fmtNum(r.down, 2)],
          ["المبلغ المقترض", fmtNum(r.loan, 2)],
          ["الدفعة الشهرية (نتيجتك)", fmtNum(r.value, 2)],
          ["إجمالي الفائدة على مدى القرض", fmtNum(r.totalInterest, 2)],
          ["إجمالي جميع الدفعات", fmtNum(r.totalPayments, 2)],
          ["التكلفة الإجمالية شاملة الدفعة الأولى", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["الرصيد المتبقي بعد العام " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "مبلغ الشراء", min: 0, allowZero: false },
          { id: "rate", label: "سعر الفائدة", min: 0, max: 20 },
          { id: "years", label: "سنوات الاحتفاظ", min: 0, allowZero: false, max: 30 }
        ], "اختر سلسلة، واكتب المبلغ والسعر ومدة الاحتفاظ بالسند، وستظهر القيمة هنا — بدون زر للضغط عليه.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "يجب أن تكون «سنوات الاحتفاظ» بأنصاف سنوات كاملة (0.5، 1، 1.5، 2 …) لأن فائدة سندات الادخار تُضاف كل ستة أشهر. يرجى تعديلها." };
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
        var name = r.series === "ee" ? "السلسلة EE" : "السلسلة I";
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " سند يدرّ " + fmtNum(r.rate, 2) + "% ستكون قيمته " + fmtNum(r.value, 2) + " after " + fmtSci(r.years) + pluralWord(r.years, " عام", " years") + " \u2014 " + fmtNum(r.interest, 2) + " من ذلك هي فائدة.";
        if (r.guaranteed) sentence += " يستخدم الرقم ضمان الخزانة بأن سند السلسلة EE ستكون قيمته على الأقل ضعف سعر شرائه عند 20 عاماً، لأن السعر وحده لا يصل إلى ذلك.";
        if (r.penalty > 0) sentence += " صرفه قبل مرور 5 سنوات يعني خسارة فائدة آخر 3 أشهر، فتحصل على " + fmtNum(r.redeem, 2) + " بدلاً من ذلك.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "الفائدة المكتسبة: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "لقد أدخلت: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "شريط يوضح أن الفائدة هي " + fmtNum(ipct, 1) + " بالمئة من قيمة السند");
        var rows = [
          ["سلسلة السند", name],
          ["مبلغ الشراء", fmtNum(r.amount, 2)],
          ["سعر الفائدة المستخدم", fmtNum(r.rate, 2) + "%"],
          ["سنوات الاحتفاظ", fmtSci(r.years)],
          ["الفائدة المكتسبة", fmtNum(r.interest, 2)],
          ["القيمة الحالية (نتيجتك)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["تم تطبيق ضمان المضاعفة بعد 20 عاماً", "نعم — رُفعت القيمة إلى " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["القيمة عند الصرف اليوم (خسارة فائدة 3 أشهر)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "سعر المنزل", min: 0, allowZero: false },
          { id: "down", label: "الدفعة الأولى", min: 0 },
          { id: "income", label: "دخل العمل الحر (متوسط عامين)", min: 0, allowZero: false },
          { id: "debts", label: "الديون الشهرية", min: 0 },
          { id: "rate", label: "سعر الفائدة", min: 0, max: 30 },
          { id: "years", label: "مدة القرض (سنوات)", min: 0, allowZero: false, max: 40 }
        ], "اكتب سعر المنزل والدفعة الأولى ومتوسط دخل عملك الحر والديون والسعر والمدة، وستظهر الدفعة والنسب هنا — بدون زر للضغط عليه.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "يجب أن تكون «مدة القرض (بالسنوات)» عدداً كاملاً من السنوات، مثل 15 أو 30. يرجى إدخال عدد كامل." };
        if (down >= price) return { state: "invalid", message: "يجب أن تكون الدفعة الأولى أقل من سعر المنزل، وإلا فلن يتبقى شيء للاقتراض. يرجى إدخال دفعة أولى أصغر." };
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
          ? "تلك الدفعة تقع ضمن إرشادات 28/43 التي يستخدمها المقرضون عادة."
          : "تلك الدفعة أعلى من إرشادات 28/43 التي يستخدمها المقرضون عادة — وبناءً على هذه الأرقام فإن أكبر دفعة ضمن الإرشادات هي " + fmtNum(r.maxPmt, 2) + "، وهو ما يدعم منزلاً بقيمة تقارب " + fmtNum(r.maxPrice, 2) + " مع دفعتك الأولى.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "الدفعة على " + fmtNum(r.loan, 2) + " عند " + fmtNum(r.rate, 2) + "% أكثر " + r.years + " years is " + fmtNum(r.value, 2) + " شهرياً. مقابل متوسط دخل شهري قدره " + fmtNum(r.mi, 2) + " أي نسبة أمامية قدرها " + fmtNum(r.front, 2) + "% ونسبة خلفية قدرها " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "النسبة الخلفية: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "حد الإرشادات الشائع: 43%";
        ctx.bar.setAttribute("aria-label", "شريط يوضح النسبة الخلفية " + fmtNum(r.back, 2) + " بالمئة مقابل حد الإرشادات البالغ 43 بالمئة");
        renderTable(ctx.breakBody, [
          ["سعر المنزل", fmtNum(r.price, 2)],
          ["الدفعة الأولى", fmtNum(r.down, 2)],
          ["المبلغ المقترض", fmtNum(r.loan, 2)],
          ["الدفعة الشهرية (نتيجتك)", fmtNum(r.value, 2)],
          ["متوسط الدخل الشهري (متوسط عامين ÷ 12)", fmtNum(r.mi, 2)],
          ["النسبة الأمامية (الدفعة فقط)", fmtNum(r.front, 2) + "%"],
          ["النسبة الخلفية (الدفعة + الديون)", fmtNum(r.back, 2) + "%"],
          ["أكبر دفعة ضمن إرشادات 28/43", fmtNum(r.maxPmt, 2)],
          ["أغلى منزل ضمن الإرشادات (مع دفعتك الأولى)", fmtNum(r.maxPrice, 2)],
          ["ضمن إرشادات 28/43؟", r.within ? "نعم" : "لا"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "اكتب تعبيراً أعلاه — على سبيل المثال 36/48 أو 7/4 أو 12:18 أو 2x+3x — وستظهر الصورة المبسطة هنا. اختر نوع التعبير أولاً." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” ليست كسراً تستطيع هذه الأداة قراءته. استخدم صيغة البسط/المقام بأعداد كاملة، مثل 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "مقام الكسر لا يمكن أن يكون 0 — القسمة على صفر ليس لها إجابة. يرجى تغيير رقم المقام." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("القاسم المشترك الأكبر لـ " + Math.abs(num) + " و " + den + " هي " + d + ".");
          if (d > 1) steps.push("اقسم البسط والمقام على " + d + ": " + num + " \u00F7 " + d + " = " + rn + " و " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("البسط والمقام لا يشتركان في عامل مشترك أكبر من 1، لذا الكسر في أبسط صورة أصلاً.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "كسر";
          } else {
            kindLabel = "عدد كسري مختلط";
            if (rd === 1) { result = String(rn); steps.push("المقام يقسم البسط بالضبط، لذا الإجابة هي العدد الكامل " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("البسط أصغر من المقام، لذا يبقى كسراً فعلياً: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("اقسم " + rn + " بواسطة " + rd + ": أي " + whole + " كامل مع " + rem + " متبقٍ، فيعطي العدد الكسري المختلط " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” ليست نسبة تستطيع هذه الأداة قراءتها. استخدم صيغة a:b، مثل 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” ليست نسبة تستطيع هذه الأداة قراءتها. يجب أن يكون طرفا a:b عددين، مثل 12:18." };
          if (b === 0) return { state: "invalid", message: "العدد الثاني في نسبة لا يمكن أن يكون 0. يرجى تغييره." };
          if (a < 0 || b < 0) return { state: "invalid", message: "أداة النسبة هذه تعمل بأعداد موجبة. يرجى إزالة إشارة الطرح." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("اضرب الطرفين في " + scale + " لإزالة الأعداد العشرية: " + ai + ":" + bi + ".");
          steps.push("القاسم المشترك الأكبر لـ " + ai + " و " + bi + " هي " + g2 + ".");
          if (g2 > 1) steps.push("اقسم الطرفين على " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " و " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "نسبة";
        } else {
          kindLabel = "الجبر";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” ليست كسراً جبرياً تستطيع هذه الأداة قراءته. استخدم صيغة 6x/9 — حد على عدد كامل." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "مقام الكسر لا يمكن أن يكون 0. يرجى تغييره." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "تبسّط هذه الأداة معاملات أعداد كاملة. يرجى استخدام عدد كامل أمام المتغير." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("القاسم المشترك الأكبر لـ " + ci + " و " + dn + " هي " + gg + ".");
            if (gg > 1) steps.push("اقسم المعامل والمقام على " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " و " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” ليست تعبيراً تستطيع هذه الأداة قراءتها. استخدم حدوداً مثل 2x+3x أو 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” ليست تعبيراً تستطيع هذه الأداة قراءتها. استخدم حدوداً بسيطة مثل 2x+3x أو 10x-4x أو 3x+2y — متغير واحد لكل حد، بدون أقواس أو قوى." };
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
            steps.push("جمّع الحدود المتشابهة — حدود لها الجزء المتغير نفسه تماماً.");
            steps.push("اجمع المعاملات داخل كل مجموعة واحتفظ بالجزء المتغير دون تغيير.");
            if (keys.length < combined) steps.push("المجموعات التي مجموعها صفر تختفي تماماً.");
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
          sentenceText: r.typed + " تُبسَّط إلى " + r.result + ". الخطوات أدناه توضح بالضبط كيف تصل إلى هناك — لا شيء يُقرَّب أو يُخفى."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "المبسطة: " + r.result;
        ctx.legendB.textContent = "لقد كتبت: " + r.typed;
        ctx.bar.setAttribute("aria-label", "شريط للنتيجة المبسطة " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["خطوة " + (ix + 1), s]; });
        rows.push([r.kindLabel + " في أبسط صورة (نتيجتك)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };




ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0 }, { id: "contribution", label: "المساهمة السنوية", min: 0 }, { id: "years", label: "السنوات", min: 0, allowZero: false, max: 100 }, { id: "index", label: "عائد المؤشر السنوي المفترض", min: -100, max: 100 }, { id: "cap", label: "الحد الأقصى", min: 0, max: 100 }, { id: "floor", label: "الحد الأدنى", min: 0, max: 100 }, { id: "participation", label: "معدل المشاركة", min: 0, max: 1000 }],
          "اكتب المبلغ الأولي والمساهمة السنوية والسنوات وقواعد الإضافة وتظهر القيمة التوضيحية هنا — دون زر للضغط.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "لا يمكن أن يكون الحد الأدنى أعلى من الحد الأقصى. اخفض الحد الأدنى أو ارفع الحد الأقصى وتظهر التوضيحية هنا." };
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
          sentenceText: "بمعدل إيداع قدره " + fmtPct(r.credited) + " سنويًا، " + fmtNum(r.principal, 2) + " بالإضافة إلى " + fmtNum(r.contrib, 2) +
            " سنويًا ينمو إلى " + fmtNum(r.value, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". هذا توضيح لكيفية عمل الإضافة المرتبطة بالمؤشر — وليس عرض سعر لبوليصة وليس نصيحة تأمينية."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "النمو المضاف: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "الأموال التي وضعتها: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "شريط يعرض النمو المضاف " + fmtNum(r.growth, 2) + " من القيمة النهائية " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["المبلغ الأولي", fmtNum(r.principal, 2)],
          ["المساهمات المضافة", fmtNum(r.paidIn - r.principal, 2)],
          ["إجمالي ما وضعته", fmtNum(r.paidIn, 2)],
          ["النمو المضاف", fmtNum(r.growth, 2)],
          ["المعدل المضاف كل سنة", fmtPct(r.credited)],
          ["القيمة النهائية (نتيجتك)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "اكتب المبلغ المستهدف والأرقام التي تعرفها، واختر ما تريد حله، ويظهر الرقم الناقص هنا — دون زر للضغط.";
        var gF = readNums(v, [{ id: "futureValue", label: "القيمة المستقبلية المستهدفة", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }, { id: "years", label: "السنوات", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0, allowZero: false }, { id: "years", label: "السنوات", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0, allowZero: false }, { id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "بمعدل صفر لا تنمو الأموال أبدًا، فلا يمكن حساب الوقت. أدخل معدلًا فوق الصفر." };
        if (fv <= p) return { state: "invalid", message: "المستهدف ليس أعلى من المبلغ الأولي، فلا يوجد وقت نمو لحسابه. أدخل مستهدفًا أعلى من المبلغ الأولي." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "مرة في السنة" : r.n + " مرات في السنة";
        var sentence;
        if (r.mode === "principal") {
          sentence = "للوصول إلى " + fmtNum(r.fv, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " بمعدل " + fmtPct(r.rate) +
            " سنويًا، مركبًا " + nText + "، عليك أن تبدأ بـ " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " ينمو إلى " + fmtNum(r.fv, 2) + " في " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " فقط إذا كان المعدل السنوي " + fmtPct(r.rate) + "، مركبًا " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " يحتاج إلى " + fmtNum(r.years, 2) + " سنة لينمو إلى " + fmtNum(r.fv, 2) + " بمعدل " + fmtPct(r.rate) +
            " سنويًا، مركبًا " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "المبلغ الأولي (نتيجتك): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "القيمة المستقبلية المستهدفة: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ الأولي " + fmtNum(r.principal, 2) + " من القيمة المستقبلية المستهدفة " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "النمو المطلوب: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "المبلغ الأولي: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "شريط يعرض النمو المطلوب " + fmtNum(r.fv - r.principal, 2) + " من القيمة المستقبلية المستهدفة " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["القيمة المستقبلية المستهدفة", fmtNum(r.fv, 2)],
          ["المبلغ الأولي" + (r.mode === "principal" ? " (نتيجتك)" : ""), fmtNum(r.principal, 2)],
          ["المعدل السنوي" + (r.mode === "rate" ? " (نتيجتك)" : ""), fmtPct(r.rate)],
          ["السنوات" + (r.mode === "years" ? " (نتيجتك)" : ""), fmtNum(r.years, 2)],
          ["التركيب", r.n === 1 ? "مرة في السنة" : r.n + " مرات في السنة"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "المبلغ الأولي", min: 0 }, { id: "rate", label: "معدل الفائدة السنوي", min: 0, max: 100 }, { id: "years", label: "السنوات", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "المبلغ المسحوب كل فترة", min: 0 }],
          "اكتب المبلغ الأولي والمعدل السنوي والسنوات والمبلغ الذي تسحبه ويظهر الرصيد المتبقي هنا — دون زر للضغط.");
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
        var freq = r.n === 1 ? "كل سنة" : r.n === 2 ? "كل نصف سنة" : r.n === 4 ? "كل ربع سنة" : r.n === 12 ? "كل شهر" : "كل فترة";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " بمعدل " + fmtPct(r.rate) + " سنويًا، مع سحب " + fmtNum(r.withdrawal, 2) + " " + freq +
            "، ينفد في السنة " + Math.ceil(r.depPeriod / r.n) + " — وبعدها لا يتبقى شيء للسحب. في المجمل سحبت " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " بمعدل " + fmtPct(r.rate) + " سنويًا، مع سحب " + fmtNum(r.withdrawal, 2) + " " + freq +
            "، يتبقى " + fmtNum(r.value, 2) + " بعد " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". سحبت " + fmtNum(r.totW, 2) + " في الطريق.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "الفائدة المكتسبة: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "المبلغ الأولي: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "شريط يعرض الفائدة المكتسبة " + fmtNum(r.totI, 2) + " مقابل مبلغ أولي قدره " + fmtNum(r.principal, 2));
        var rows = [
          ["المبلغ الأولي", fmtNum(r.principal, 2)],
          ["الفائدة المكتسبة", fmtNum(r.totI, 2)],
          ["إجمالي المسحوب", fmtNum(r.totW, 2)],
          ["الرصيد النهائي (نتيجتك)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["ينفد المال", "السنة " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "العمر بالسنوات", min: 10, max: 100 }, { id: "weight", label: "الوزن بالكيلوغرامات", min: 30, max: 300 }, { id: "height", label: "الطول بالسنتيمترات", min: 100, max: 250 }],
          "اكتب عمرك ووزنك وطولك ويظهر عمرك الأيضي هنا — دون زر للضغط.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "“دهون الجسم” يجب أن تكون نسبة بين 1 و70، أو يُترك المربع فارغًا. تحقق من الرقم وحاول مجددًا." };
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
        var diffText = diff === 0 ? "مثل عمرك الحقيقي تمامًا" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " سنة " : " سنوات ") + (diff > 0 ? "أكبر من عمرك الحقيقي" : "أصغر من عمرك الحقيقي");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "حرقك أثناء الراحة (BMR) يبلغ نحو " + fmtNum(r.bmr, 0) + " سعرة في اليوم. على منحنى عمر ميفلين-سانت جيور هذا هو حرق شخص عمره " +
            fmtNum(r.value, 0) + " سنة وبنيته كبنيتك، لذا عمرك الأيضي نحو " + fmtNum(r.value, 0) + " — " + diffText +
            ". إنه تقدير فقط، وليس قياسًا طبيًا."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "العمر الأيضي: " + fmtNum(r.value, 0) + " سنة";
        ctx.legendB.textContent = "عمرك الحقيقي: " + fmtNum(r.age, 0) + " سنة";
        ctx.bar.setAttribute("aria-label", "شريط يعرض العمر الأيضي " + fmtNum(r.value, 0) + " على مقياس حتى 90 سنة");
        renderTable(ctx.breakBody, [
          ["عمرك الحقيقي", fmtNum(r.age, 0) + " سنة"],
          ["الحرق أثناء الراحة (BMR)", fmtNum(r.bmr, 0) + " سعرة في اليوم"],
          ["طريقة BMR", r.method === "katch" ? "كاتش-مكاردل (يستخدم دهون جسمك)" : "معادلة ميفلين-سانت جيور"],
          ["العمر الأيضي (نتيجتك)", fmtNum(r.value, 0) + " سنة"],
          ["مقارنة بعمرك الحقيقي", diff === 0 ? "المثل تمامًا" : Math.abs(diff) + (Math.abs(diff) === 1 ? " سنة " : " سنوات ") + (diff > 0 ? "أكبر" : "أصغر")]
        ]);
      }
    };

