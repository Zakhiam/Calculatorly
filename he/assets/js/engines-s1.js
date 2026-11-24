ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "אחד התאריכים אינו תאריך לוח שנה אמיתי. בחרו את שני התאריכים מתיבות הלוח." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "תאריך הלידה חייב להיות ב-1900 או מאוחר יותר. נא לבחור תאריך מאוחר יותר." };
if (asof < dob) return { state: "invalid", message: "תאריך הלידה הוא אחרי התאריך שאליו אתם מודדים. בחרו תאריך לידה ביום זה או לפניו." };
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
return r.years + (r.years === 1 ? " שנה, " : " שנים, ") + r.months + (r.months === 1 ? " חודש, " : " חודשים, ") + r.days + (r.days === 1 ? " יום" : " ימים");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " שנה, " : " שנים, ") + r.months + (r.months === 1 ? " חודש, " : " חודשים, ") + r.days + (r.days === 1 ? " יום" : " ימים");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "הגיל שלכם הוא " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " ימים בסך הכול."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "גיל: " + text;
ctx.legendB.textContent = "סך ימים שחייתם: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "תרשים המציג גיל בשנים " + r.years + " בסולם עד 100");
renderTable(ctx.breakBody, [
["גיל (התוצאה שלכם)", text],
["סך חודשים", fmtNum(r.totalMonths, 0)],
["סך שבועות", fmtNum(r.totalWeeks, 0)],
["סך ימים", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "מחיר רכב", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "שיעור ריבית", min: 0, max: 100 }, { id: "years", label: "תקופה בשנים", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "המקדמה לא יכולה להיות יותר ממחיר הרכב. נא להוריד את המקדמה או להעלות את המחיר." };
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
sentenceText: "התשלום החודשי שלכם הוא " + fmtNum(r.value, 2) + " עבור הלוואה של " + fmtNum(r.borrowed, 2) +
" (רכב במחיר " + fmtNum(r.price, 2) + " פחות מקדמה של " + fmtNum(r.deposit, 2) + ") על פני " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ב-" + fmtNum(r.rate, 2) + "% בשנה, במטבע שלכם."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ריבית כוללת: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "סכום ההלוואה: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הריבית הכוללת " + fmtNum(r.interest, 2) + " מתוך הסכום ששולם " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["מחיר רכב", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["סכום ההלוואה", fmtNum(r.borrowed, 2)],
["תשלום חודשי (התוצאה שלכם)", fmtNum(r.value, 2)],
["ריבית כוללת", fmtNum(r.interest, 2)],
["סכום ששולם על פני " + fmtNum(r.years, 0) + " שנים", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "הגובה בסנטימטרים חייב להיות בין 50 ל-250. נא להקליד גובה בטווח זה." };
if (w < 10 || w > 400) return { state: "invalid", message: "המשקל בקילוגרמים חייב להיות בין 10 ל-400. נא להקליד משקל בטווח זה." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "הגובה באינצ׳ים חייב להיות בין 20 ל-100. נא להקליד גובה בטווח זה." };
if (w < 22 || w > 880) return { state: "invalid", message: "המשקל בפאונד חייב להיות בין 22 ל-880. נא להקליד משקל בטווח זה." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "משקל בריא" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " ק״ג" : " פאונד";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "ה-BMI שלכם הוא " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "ה-BMI שלכם: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "משקל בריא לגובה שלכם: " + fmtNum(r.low, 1) + " ל-" + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "תרשים המציג את ה-BMI שלכם " + fmtNum(r.value, 1) + " בסולם עד 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " ס״מ" : " ב")],
["BMI (התוצאה שלכם)", fmtNum(r.value, 1)],
["Category", r.cat],
["טווח משקל בריא לגובה שלכם", fmtNum(r.low, 1) + " ל-" + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "משקל בקילוגרמים", min: 30, max: 300 }, { id: "height", label: "גובה בסנטימטרים", min: 100, max: 250 }, { id: "age", label: "גיל בשנים", min: 10, max: 100 }],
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
sentenceText: "שיעור חילוף החומרים הבסיסי שלכם (BMR) הוא כ-" + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " קלוריות ביום";
ctx.legendB.textContent = "צורך יומי בפעילות קלה: " + fmtNum(Math.round(r.value * 1.375), 0) + " קלוריות";
ctx.bar.setAttribute("aria-label", "תרשים המציג BMR " + fmtNum(r.value, 0) + " בסולם עד 3,000");
renderTable(ctx.breakBody, [
["BMR במנוחה (התוצאה שלכם)", fmtNum(r.value, 0) + " קלוריות ביום"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " קלוריות ביום"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " קלוריות ביום"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " קלוריות ביום"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "משקל בקילוגרמים", min: 30, max: 300 }, { id: "height", label: "גובה בסנטימטרים", min: 100, max: 250 }, { id: "age", label: "גיל בשנים", min: 10, max: 100 }],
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
sentenceText: "צורך הקלוריות היומי שלכם (TDEE) הוא כ-" + fmtNum(r.value, 0) + " קלוריות ביום. זהו שריפת המנוחה שלכם של " +
fmtNum(r.bmr, 0) + " קלוריות כפול מקדם פעילות של " + r.act + ". זו רק הנחיה, לא תוכנית דיאטה."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "קלוריות יומיות (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "שריפת מנוחה (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "תרשים המציג קלוריות יומיות " + fmtNum(r.value, 0) + " בסולם עד 4,000");
renderTable(ctx.breakBody, [
["שריפת מנוחה (BMR)", fmtNum(r.bmr, 0) + " קלוריות ביום"],
["מקדם פעילות", String(r.act)],
["קלוריות יומיות, TDEE (התוצאה שלכם)", fmtNum(r.value, 0) + " קלוריות ביום"],
["כדי לרדת כחצי קילוגרם בשבוע", fmtNum(r.value - 500, 0) + " קלוריות ביום"],
["כדי לעלות במשקל לאט", fmtNum(r.value + 500, 0) + " קלוריות ביום"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0 }, { id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " גדל ל-" + fmtNum(r.value, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" ב-" + fmtNum(r.rate, 2) + "% בשנה, מרוכב " + (r.n === 1 ? "פעם בשנה" : r.n + " פעמים בשנה") + ", במטבע שלכם."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "ריבית שנצברה: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "סכום התחלתי: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג ריבית שנצברה " + fmtNum(r.interest, 2) + " מתוך הערך העתידי " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["סכום התחלתי", fmtNum(r.principal, 2)],
["ריבית שנצברה", fmtNum(r.interest, 2)],
["ערך עתידי (התוצאה שלכם)", fmtNum(r.value, 2)],
["שיעור שנתי אפקטיבי", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "אחד התאריכים אינו תאריך לוח שנה אמיתי. בחרו את שני התאריכים מתיבות הלוח." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "שני התאריכים חייבים להיות בין 1900 ל-2100. נא לבחור תאריכים בתוך הטווח הזה." };
}
var g = readNums(v, [{ id: "days", label: "מספר ימים", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " יום" : " ימים"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " יום" : " ימים");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " ימים לפני " : fmtNum(r.days, 0) + " ימים אחרי ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "יש " + betweenText + " בין " + fmtDateLong(r.start) + " ו-" + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " הוא " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "ימים בין התאריכים: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "תרשים המציג " + betweenText + " בסולם עד שנה אחת");
renderTable(ctx.breakBody, [
["ימים בין שני התאריכים (התוצאה שלכם)", betweenText],
[fmtNum(r.days, 0) + " ימים אחרי " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " ימים לפני " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "מחיר המכירה הוא " + fmtNum(r.value, 2) + " אחרי חיסכון של " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% הנחה על מחיר " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "מחיר מכירה: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "אתם חוסכים: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את מחיר המכירה " + fmtNum(r.value, 2) + " מתוך המחיר המלא " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["מחיר מלא", fmtNum(r.price, 2)],
["הנחה (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["אתם חוסכים", fmtNum(r.saved, 2)],
["מחיר מכירה (התוצאה שלכם)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "מספר עליון ראשון", min: -LIMIT, max: LIMIT }, { id: "d1", label: "מספר תחתון ראשון", min: -LIMIT, max: LIMIT }, { id: "n2", label: "מספר עליון שני", min: -LIMIT, max: LIMIT }, { id: "d2", label: "מספר תחתון שני", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "לשבר אסור שיהיה אפס במכנה. שנו כל מספר מכנה אפס למספר אחר." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "שברים צריכים מספרים שלמים למעלה ולמטה. הקלידו מספרים שלמים, למשל 1 חלקי 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "לא ניתן לחלק בשבר ששווה אפס. שנו את השבר השני לשבר שאינו אפס." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (בערך " + fmtNum(r.value, 2) + " כעשרוני)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "תשובה: " + frac;
ctx.legendB.textContent = "כעשרוני: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את התשובה " + frac + " כחלק מ-1");
renderTable(ctx.breakBody, [
["שבר ראשון", r.n1 + "/" + r.d1],
["שבר שני", r.n2 + "/" + r.d2],
["תשובה כשבר (התוצאה שלכם)", frac],
["תשובה כעשרוני", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("AUD", r.value) + " בשנה על שכר של " + fmtMoney("AUD", r.salary) +
", שחושב ללא ניכויים או קיזוזים. היטל Medicare לא כלול."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "סף פטור ממס: A$18,200";
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("AUD", r.value) + " מתוך השכר " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("AUD", r.salary)],
["סף פטור ממס", "A$18,200"],
["מס הכנסה (התוצאה שלכם)", fmtMoney("AUD", r.value)],
["מס הכנסה בחודש", fmtMoney("AUD", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה הפדרלי שלכם הוא " + fmtMoney("CAD", r.value) + " בשנה על שכר של " + fmtMoney("CAD", r.salary) +
", אחרי זיכוי הסכום האישי הבסיסי של " + fmtMoney("CAD", r.credit) + ". מס מחוזי לא כלול."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה פדרלי: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "סכום אישי בסיסי: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה פדרלי " + fmtMoney("CAD", r.value) + " מתוך השכר " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("CAD", r.salary)],
["מס על המדרגות, לפני זיכויים", fmtMoney("CAD", r.gross)],
["סכום אישי בסיסי", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["מס הכנסה פדרלי (התוצאה שלכם)", fmtMoney("CAD", r.value)],
["מס פדרלי בחודש", fmtMoney("CAD", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }, { id: "code", label: "מספר קוד מס", min: 0, max: 9999 }],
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
sentenceText: "מס ההכנסה שלכם הוא " + fmtMoney("GBP", r.value) + " בשנה על שכר של " + fmtMoney("GBP", r.salary) +
", אחרי קצבה אישית של " + fmtMoney("GBP", r.pa) + " בקוד מס " + fmtNum(r.code, 0) + "L. ביטוח לאומי לא כלול."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "הכנסה חייבת במס: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה " + fmtMoney("GBP", r.value) + " מתוך השכר " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("GBP", r.salary)],
["קצבה אישית", "\u2212" + fmtMoney("GBP", r.pa)],
["הכנסה חייבת במס", fmtMoney("GBP", r.taxable)],
["מס הכנסה (התוצאה שלכם)", fmtMoney("GBP", r.value)],
["מס הכנסה בחודש", fmtMoney("GBP", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "מס ההכנסה הפדרלי שלכם הוא " + fmtMoney("USD", r.value) + " בשנה על שכר של " + fmtMoney("USD", r.salary) +
", אחרי ה-" + fmtMoney("USD", r.ded) + " ניכוי סטנדרטי. מס מדינה ו-FICA לא כלולים."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "מס הכנסה פדרלי: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "הכנסה חייבת במס: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "תרשים המציג מס הכנסה פדרלי " + fmtMoney("USD", r.value) + " מתוך השכר " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("USD", r.salary)],
["ניכוי סטנדרטי", "\u2212" + fmtMoney("USD", r.ded)],
["הכנסה חייבת במס", fmtMoney("USD", r.taxable)],
["מס הכנסה פדרלי (התוצאה שלכם)", fmtMoney("USD", r.value)],
["מס פדרלי בחודש", fmtMoney("USD", r.monthly)],
["שיעור מס אפקטיבי", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "שיעור שנתי נומינלי", min: 0, max: 100 }],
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
sentenceText: "התשואה השנתית (APY) היא " + fmtPct(r.value) + " עבור שיעור נומינלי של " + fmtNum(r.rate, 2) +
"% בשנה מרוכב " + (r.n === 1 ? "פעם בשנה" : r.n + " פעמים בשנה") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "שיעור נומינלי: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "תרשים המציג את התשואה השנתית " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["שיעור שנתי נומינלי", fmtPct(r.rate)],
["פעמים מרוכב בשנה", String(r.n)],
["תשואה שנתית, APY (התוצאה שלכם)", fmtPct(r.value)],
["למה 100 גדלים בשנה אחת", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "סכום הלוואה", min: 0 }, { id: "rate", label: "שיעור ריבית", min: 0, max: 100 }, { id: "years", label: "תקופה בשנים", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "התשלום החודשי שלכם הוא " + fmtNum(r.value, 2) + " עבור הלוואה של " + fmtNum(r.loan, 2) +
" על פני " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ב-" + fmtNum(r.rate, 2) + "% בשנה, במטבע שלכם."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ריבית כוללת: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "סכום ההלוואה: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הריבית הכוללת " + fmtNum(r.interest, 2) + " מתוך הסכום ששולם " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["סכום ההלוואה", fmtNum(r.loan, 2)],
["תשלום חודשי (התוצאה שלכם)", fmtNum(r.value, 2)],
["ריבית כוללת", fmtNum(r.interest, 2)],
["סכום ששולם על פני " + fmtNum(r.years, 0) + " שנים", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "סכום הלוואה", min: 0 }, { id: "rate", label: "שיעור ריבית", min: 0, max: 100 }, { id: "years", label: "תקופה בשנים", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "התשלום החודשי שלכם הוא " + fmtMoney(cur, r.value) + " עבור הלוואה של " + fmtMoney(cur, r.loan) +
" על פני " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ב-" + fmtNum(r.rate, 2) + "% בשנה."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ריבית כוללת: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "תרשים המציג את הריבית הכוללת " + fmtMoney(cur, r.interest) + " מתוך הסכום ששולם " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["סכום הלוואה", fmtMoney(cur, r.loan)],
["תשלום חודשי (התוצאה שלכם)", fmtMoney(cur, r.value)],
["ריבית כוללת", fmtMoney(cur, r.interest)],
["סכום ששולם על פני " + fmtNum(r.years, 0) + " שנים", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " increase" : (r.value < 0 ? " decrease" : " no change");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "an increase" : (r.value < 0 ? "a decrease" : "no change");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "מ-" + fmtNum(r.a, 2) + " ל-" + fmtNum(r.b, 2) + " הוא " + word + " מתוך " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "ערך חדש: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "נמדד מול הגדול מבין שני הערכים";
ctx.bar.setAttribute("aria-label", "תרשים המציג את הערך החדש " + fmtNum(r.b, 2) + " מול הערך הישן " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["ערך ישן", fmtNum(r.a, 2)],
["ערך חדש", fmtNum(r.b, 2)],
["הפרש (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["עודף (התוצאה שלכם)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% מתוך " + fmtNum(r.b, 2) + " הוא " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "התוצאה שלכם: " + fmtNum(part, 2);
ctx.legendB.textContent = "השאר: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג " + fmtNum(part, 2) + " מתוך " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% מתוך " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% מתוך " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% מתוך " + fmtNum(r.b, 2) + " (התוצאה שלכם)", fmtNum(part, 2)],
["מה שנשאר (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["מספר שלם", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "חסכונות נוכחיים", min: 0 }, { id: "monthly", label: "חיסכון חודשי", min: 0 }, { id: "rate", label: "שיעור צמיחה שנתי שאתם מצפים לו", min: 0, max: 100 }, { id: "years", label: "שנים עד הפרישה", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "החסכונות שלכם יכולים להיות שווים " + fmtNum(r.value, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" אם הם גדלים ב-" + fmtNum(r.rate, 2) + "% בשנה ואתם חוסכים " + fmtNum(r.monthly, 2) +
" בחודש, במטבע שלכם. שיעור הצמיחה הוא ההנחה שלכם, לא הבטחה."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "צמיחה: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "מה שאתם משלמים: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג צמיחה " + fmtNum(r.growth, 2) + " מתוך הקופה החזויה " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["חסכונות נוכחיים", fmtNum(r.current, 2)],
["חיסכון חודשי", fmtNum(r.monthly, 2)],
["סכום כולל שאתם משלמים", fmtNum(r.paid, 2)],
["צמיחה ב-" + fmtNum(r.rate, 2) + "% בשנה", fmtNum(r.growth, 2)],
["קופה חזויה (התוצאה שלכם)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }, { id: "hours", label: "שעות בשבוע", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "שבועות עבודה בשנה", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "השיעור השעתי שלכם הוא " + fmtNum(r.value, 2) + " עבור שכר שנתי של " + fmtNum(r.salary, 2) +
" ב-" + fmtNum(r.hours, 0) + " שעות בשבוע עבור " + fmtNum(r.weeks, 0) + " שבועות בשנה, במטבע שלכם."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "שיעור שעתי: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "שעות בשנה: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "תרשים המציג את השיעור השעתי " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["שכר שנתי", fmtNum(r.salary, 2)],
["שעות בשבוע", fmtNum(r.hours, 0)],
["שבועות בשנה", fmtNum(r.weeks, 0)],
["שעות בשנה", fmtNum(r.hoursYear, 0)],
["שיעור שעתי (התוצאה שלכם)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "מחיר לפני מס", min: 0 }, { id: "rate", label: "שיעור מס מכירה", min: 0, max: 100 }],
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
sentenceText: "הסכום הכולל לתשלום הוא " + fmtNum(r.value, 2) + ": המחיר של " + fmtNum(r.price, 2) + " ועוד מס מכירה של " +
fmtNum(r.tax, 2) + " ב-" + fmtNum(r.rate, 2) + "%, במטבע שלכם."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "מס מכירה: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "מחיר לפני מס: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג מס מכירה " + fmtNum(r.tax, 2) + " מתוך הסכום הכולל " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["מחיר לפני מס", fmtNum(r.price, 2)],
["שיעור מס מכירה", fmtNum(r.rate, 2) + "%"],
["מס מכירה", fmtNum(r.tax, 2)],
["סכום כולל לתשלום (התוצאה שלכם)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "סכום יעד", min: 0, allowZero: false }, { id: "years", label: "שנים לחיסכון", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }],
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
sentenceText: "חסכו " + fmtNum(r.value, 2) + " בחודש עבור " + fmtNum(r.months, 0) + " חודשים כדי להגיע ל-" +
fmtNum(r.target, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ב-" + fmtNum(r.rate, 2) + "% בשנה, במטבע שלכם."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "אתם משלמים: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "ריבית מוסיפה: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג מה אתם משלמים " + fmtNum(r.paid, 2) + " מתוך היעד " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["סכום יעד", fmtNum(r.target, 2)],
["חיסכון חודשי (התוצאה שלכם)", fmtNum(r.value, 2)],
["חודשי חיסכון", fmtNum(r.months, 0)],
["סכום כולל שאתם משלמים", fmtNum(r.paid, 2)],
["ריבית שנצברה בדרך", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "סכום זה ארוך מדי. שמרו אותו מתחת ל-200 תווים." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "סכום זה לא ניתן לחישוב: " + (e && e.message ? e.message : "בדקו את הסוגריים והסמלים.") + "זוויות הן במעלות, ו-% פירושו אחוז (50% הם 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "סכום זה גדול מדי להצגה כמספר. נסו מספרים קטנים יותר." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". זוויות הן במעלות, והתשובה מעוגלת חצי למעלה ל-10 מקומות עשרוניים."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "תשובה: " + fmtSci(r.value);
ctx.legendB.textContent = "סכום: " + r.expr;
ctx.bar.setAttribute("aria-label", "תרשים המציג את התשובה " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["תשובה (התוצאה שלכם)", fmtSci(r.value)],
["תשובה ל-2 מקומות עשרוניים", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0 }, { id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "הסכום הכולל הוא " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " ועוד " + fmtNum(r.interest, 2) +
" של ריבית פשוטה ב-" + fmtNum(r.rate, 2) + "% בשנה עבור " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", במטבע שלכם."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "ריבית שנצברה: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "סכום התחלתי: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג ריבית " + fmtNum(r.interest, 2) + " מתוך הסכום הכולל " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["סכום התחלתי", fmtNum(r.principal, 2)],
["ריבית פשוטה", fmtNum(r.interest, 2)],
["סכום כולל (התוצאה שלכם)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "סטיית תקן צריכה לפחות שני מספרים. הקלידו שני מספרים או יותר, מופרדים בפסיקים." };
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
sentenceText: "סטיית התקן של ה-" + r.nums.length + " מספרים הוא " + fmtNum(r.value, 4) +
" (סטיית תקן של האוכלוסייה, שחושבה מהממוצע של " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "סטיית תקן: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "ממוצע: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "תרשים המציג את סטיית התקן " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["כמה מספרים", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["סטיית תקן (התוצאה שלכם)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("AUD", r.value) + " בשנה (" + fmtMoney("AUD", r.monthly) +
" בחודש) משכר של " + fmtMoney("AUD", r.salary) + " אחרי מס הכנסה והיטל Medicare. המעסיק שלכם משלם גם " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "מס והיטל שהורדו: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("AUD", r.value) + " מתוך השכר " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("AUD", r.salary)],
["מס הכנסה", "\u2212" + fmtMoney("AUD", r.tax)],
["היטל Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("AUD", r.value)],
["שכר נטו בחודש", fmtMoney("AUD", r.monthly)],
["סופר שמשולם על ידי המעסיק שלכם (12%, בנוסף)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("CAD", r.value) + " בשנה (" + fmtMoney("CAD", r.monthly) +
" בחודש) משכר של " + fmtMoney("CAD", r.salary) + " אחרי מס הכנסה פדרלי, CPP ו-EI. מס מחוזי לא כלול, וקוויבק לא מכוסה."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "מס פדרלי, CPP ו-EI שהורדו: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("CAD", r.value) + " מתוך השכר " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("CAD", r.salary)],
["מס הכנסה פדרלי", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (תרומה נוספת שנייה)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["ביטוח תעסוקה (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("CAD", r.value)],
["שכר נטו בחודש", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }, { id: "code", label: "מספר קוד מס", min: 0, max: 9999 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("GBP", r.value) + " בשנה (" + fmtMoney("GBP", r.monthly) +
" בחודש) משכר של " + fmtMoney("GBP", r.salary) + " אחרי מס הכנסה וביטוח לאומי, בקוד מס " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "מס וביטוח לאומי שהורדו: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("GBP", r.value) + " מתוך השכר " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("GBP", r.salary)],
["מס הכנסה", "\u2212" + fmtMoney("GBP", r.tax)],
["ביטוח לאומי (מדרגה 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("GBP", r.value)],
["שכר נטו בחודש", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "שכר שנתי", min: 0 }],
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
sentenceText: "שכר הנטו שלכם הוא " + fmtMoney("USD", r.value) + " בשנה (" + fmtMoney("USD", r.monthly) +
" בחודש) משכר של " + fmtMoney("USD", r.salary) + " אחרי מס הכנסה פדרלי ו-FICA. מס מדינה לא כלול."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "שכר נטו: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "מס ו-FICA שהורדו: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג שכר נטו " + fmtMoney("USD", r.value) + " מתוך השכר " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["שכר ברוטו", fmtMoney("USD", r.salary)],
["מס הכנסה פדרלי", "\u2212" + fmtMoney("USD", r.fed)],
["ביטוח לאומי (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% ועוד 0.9% נוספים אם חל)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["שכר נטו בשנה (התוצאה שלכם)", fmtMoney("USD", r.value)],
["שכר נטו בחודש", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "אחת השעות אינה תקינה. שעות הן 0 עד 23 ודקות הן 0 עד 59." };
var g = readNums(v, [{ id: "hours", label: "שעות להוספה או חיסור", min: 0, max: 23 }, { id: "minutes", label: "דקות להוספה או חיסור", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "פחות " : "ועוד ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "הזמן בין " + fmtClock(r.start) + " ו-" + fmtClock(r.end) + " הוא " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " הוא " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "זמן בין שתי השעות: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "תרשים המציג " + durText + " מתוך יום מלא");
renderTable(ctx.breakBody, [
["זמן בין שתי השעות (התוצאה שלכם)", durText],
[fmtClock(r.start) + " ועוד " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " פחות " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "סכום החשבון", min: 0 }, { id: "tip", label: "אחוז טיפ", min: 0, max: 100 }, { id: "people", label: "מספר אנשים", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "כל אחד מה-" + fmtNum(r.people, 0) + " אנשים משלמים " + fmtNum(r.value, 2) + ": החשבון של " + fmtNum(r.bill, 2) +
" ועוד טיפ של " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) הוא " + fmtNum(r.total, 2) + " בסך הכול, במטבע שלכם."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "כל אדם משלם: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "טיפ: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הטיפ " + fmtNum(r.tipAmt, 2) + " מתוך הסכום הכולל " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["טיפ (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["סכום כולל לתשלום", fmtNum(r.total, 2)],
["מספר אנשים", fmtNum(r.people, 0)],
["כל אדם משלם (התוצאה שלכם)", fmtNum(r.value, 2)],
["טיפ לאדם", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "שיעור מע״מ", min: 0, max: 100 }],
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
? "המחיר ללא מע״מ הוא " + fmtNum(r.net, 2) + ": המע״מ בתוך " + fmtNum(r.gross, 2) + " ב-" + fmtNum(r.rate, 2) + "% הוא " + fmtNum(r.vat, 2) + "."
: "המחיר עם מע״מ הוא " + fmtNum(r.gross, 2) + ": מע״מ של " + fmtNum(r.vat, 2) + " ב-" + fmtNum(r.rate, 2) + "% על " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "מע״מ: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "מחיר נטו: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג מע״מ " + fmtNum(r.vat, 2) + " מתוך המחיר ברוטו " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["מחיר נטו (ללא מע״מ)", fmtNum(r.net, 2)],
["מע״מ ב-" + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["מחיר ברוטו (עם מע״מ)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " הוא " + fmtPct(r.value) + " מתוך " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "החלק: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "שאר השלם: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג " + fmtNum(r.a, 2) + " כ-" + fmtPct(r.value) + " מתוך " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["מספר שלם", fmtNum(r.b, 2)],
["חלק (התוצאה שלכם)", fmtPct(r.value)],
["שאר השלם (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
