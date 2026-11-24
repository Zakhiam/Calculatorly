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
return r.years + (r.years === 1 ? " سنة، " : " سنوات، ") + r.months + (r.months === 1 ? " شهر، " : " أشهر، ") + r.days + (r.days === 1 ? " يوم" : " أيام");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " سنة، " : " سنوات، ") + r.months + (r.months === 1 ? " شهر، " : " أشهر، ") + r.days + (r.days === 1 ? " يوم" : " أيام");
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
format: function (r) { return r.value + (r.value === 1 ? " يوم" : " أيام"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " يوم" : " أيام");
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
var w = r.value > 0 ? " زيادة" : (r.value < 0 ? " نقصان" : " لا تغيير");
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
