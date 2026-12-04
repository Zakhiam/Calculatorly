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
if (r.value > 0) return "עלייה של +" + fmtPct(r.value) + ".";
if (r.value < 0) return fmtPct(r.value) + " ירידה";
return "+" + fmtPct(r.value) + " ללא שינוי";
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
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "מספר מניות", min: 0, allowZero: false }, { id: "price", label: "מחיר מניה", min: 0, allowZero: false }, { id: "div", label: "דיבידנד שנתי למניה", min: 0 }, { id: "divgrowth", label: "גידול דיבידנד בשנה", min: -90, max: 100 }, { id: "pricegrowth", label: "גידול מחיר מניה בשנה", min: -90, max: 100 }, { id: "years", label: "שנים", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "שיעור מס דיבידנד", min: 0, max: 100 }],
          "הקלד את המניות, המחיר, הדיבידנד והשנים וההקרנה מופיעה כאן — ללא כפתור ללחוץ.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“שנים” חייב להיות מספר שלם של שנים, כי דיבידנדים כאן משולמים פעם בשנה. הזן מספר שלם." };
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
          sentenceText: fmtNum(r.startShares, 2) + " מניות שנקנו ב-" + fmtNum(r.startValue, 2) + " יכולות להיות שוות " + fmtNum(r.value, 2) +
            " בעוד " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "שנה", "שנים") + ", ומשלמות " + fmtNum(r.totalDiv, 2) +
            " בדיבידנדים אחרי מס לאורך הדרך, במטבע שלך. דיבידנדים ומחירים הם ההנחות שלך, לא הבטחה."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "גידול בערך: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "ערך התחלתי: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "סרגל המראה גידול בערך " + fmtNum(growth, 2) + " מתוך הערך הסופי " + fmtNum(r.value, 2));
        var rows = [
          ["ערך התחלתי (" + fmtNum(r.startShares, 2) + " מניות ב-" + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["סך הדיבידנדים שהתקבלו (אחרי מס)", fmtNum(r.totalDiv, 2)],
          ["מניות בסוף", fmtNum(r.endShares, 2)],
          ["מחיר מניה בסוף", fmtNum(r.endPrice, 2)],
          ["ערך תיק סופי (התוצאה שלך)", fmtNum(r.value, 2)],
          ["הכנסת דיבידנד בשנה האחרונה (לפני מס)", fmtNum(r.finalYearDiv, 2)],
          ["תשואה על עלות (דיבידנד שנה אחרונה ÷ ערך התחלתי)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["שנה " + row.year + " דיבידנד (אחרי מס)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "דיבידנד שנתי למניה", min: 0 }, { id: "price", label: "מחיר מניה", min: 0, allowZero: false }],
          "הקלד את הדיבידנד השנתי למניה ואת מחיר המניה והתשואה מופיעה כאן — ללא כפתור ללחוץ.");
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
          sentenceText: "דיבידנד של " + fmtNum(r.div, 2) + " בשנה על מניה במחיר " + fmtNum(r.price, 2) +
            " הוא תשואת דיבידנד של " + fmtPct(r.value) + ". מאה מניות ישלמו " + fmtNum(r.yearly100, 2) +
            " בשנה, בערך " + fmtNum(r.monthly100, 2) + " בחודש, במטבע שלך."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "תשואת דיבידנד: " + fmtPct(r.value);
        ctx.legendB.textContent = "מחיר מניה: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "סרגל המראה תשואת דיבידנד של " + fmtPct(r.value) + " בסולם עד 10%");
        var rows = [
          ["דיבידנד שנתי למניה", fmtNum(r.div, 2)],
          ["מחיר מניה", fmtNum(r.price, 2)],
          ["תשואת דיבידנד (התוצאה שלך)", fmtPct(r.value)],
          ["דיבידנד שנתי מ-100 מניות", fmtNum(r.yearly100, 2)],
          ["הכנסה חודשית ממוצעת מ-100 מניות", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["דיבידנד למניה הדרוש לתשואה של " + target + "% במחיר זה", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "סכום דיבידנד", min: 0, allowZero: false }],
          "הקלד את סכום הדיבידנד ובחר את המדינה והשיעורים, והמס מופיע כאן — ללא כפתור ללחוץ.");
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
            sentenceText: "המס הפדרלי האמריקאי על " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "לא מועדף") +
              " דיבידנד ב-" + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", בתוספת מס ההכנסה מהשקעות נטו של 3.8%," : "") +
              " הוא " + fmtNum(r.tax, 2) + ", ומשאיר " + fmtNum(r.after, 2) + " אחרי מס, בדולרים אמריקאיים. מס מדינה לא כלול."
          });
          rows = [
            ["סכום דיבידנד", fmtNum(r.amount, 2)],
            ["סוג דיבידנד", r.qualified ? "מועדף" : "לא מועדף"],
            ["השיעור הפדרלי שבחרת", fmtPct(r.rate)],
            ["מס פדרלי באותו שיעור", fmtNum(r.amount * r.rate / 100, 2)],
            ["מס הכנסה מהשקעות נטו (3.8%)", fmtNum(r.niit, 2)],
            ["סך מס פדרלי (התוצאה שלך)", fmtNum(r.tax, 2)],
            ["דיבידנד שנשאר אחרי מס", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "המס הפדרלי הקנדי על " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "לא זכאי") +
              " דיבידנד בשיעור שולי פדרלי של " + fmtNum(r.crate, 2) + "% הוא " + fmtNum(r.tax, 2) +
              " אחרי זיכוי מס הדיבידנד הפדרלי, ומשאיר " + fmtNum(r.after, 2) + " אחרי מס פדרלי, בדולרים קנדיים. מס מחוזי וזיכוי מחוזי לא כלולים."
          });
          rows = [
            ["סכום דיבידנד", fmtNum(r.amount, 2)],
            ["סוג דיבידנד", r.eligible ? "זכאי" : "לא זכאי"],
            ["סכום מוגדל (חייב במס)", fmtNum(r.taxable, 2)],
            ["מס פדרלי לפני הזיכוי", fmtNum(r.fed, 2)],
            ["זיכוי מס דיבידנד פדרלי", "\u2212" + fmtNum(r.credit, 2)],
            ["מס פדרלי נטו (התוצאה שלך)", fmtNum(r.tax, 2)],
            ["דיבידנד שנשאר אחרי מס פדרלי", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "מס: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "נשאר לך: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "סרגל המראה מס של " + fmtNum(r.tax, 2) + " מתוך הדיבידנד של " + fmtNum(r.amount, 2));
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
          { id: "price", label: "מחיר הסירה", min: 0, allowZero: false },
          { id: "down", label: "מקדמה", min: 0 },
          { id: "years", label: "תקופת ההלוואה (שנים)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "ריבית (APR)", min: 0, max: 40 }
        ], "הקלידו את מחיר הסירה, המקדמה, התקופה והריבית והתשלום החודשי יופיע כאן — אין כפתור ללחוץ.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "על ׳תקופת ההלוואה (שנים)׳ להיות מספר שלם של שנים, כמו 5 או 10. נא להזין מספר שלם." };
        if (down >= price) return { state: "invalid", message: "המקדמה חייבת להיות קטנה ממחיר הסירה, אחרת לא נשאר מה ללוות. נא להזין מקדמה קטנה יותר." };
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
          sentenceText: "סכום ההלוואה " + fmtNum(r.loan, 2) + " על פני " + r.years + pluralWord(r.years, " שנה", " years") + " ב־ " + fmtNum(r.apr, 2) + "% עולה " + fmtNum(r.value, 2) + " לחודש. הריבית לבדה מסתכמת ב־ " + fmtNum(r.totalInterest, 2) + ", כך שהסירה עולה " + fmtNum(r.totalCost, 2) + " בסך הכול כולל המקדמה שלכם."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "ריבית: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "הלוואה שהוחזרה: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "פס המראה שהריבית היא " + fmtNum(ipct, 1) + " אחוזים מכל מה שאתם משלמים למלווה");
        var rows = [
          ["מחיר הסירה", fmtNum(r.price, 2)],
          ["מקדמה", fmtNum(r.down, 2)],
          ["סכום ההלוואה", fmtNum(r.loan, 2)],
          ["תשלום חודשי (התוצאה שלך)", fmtNum(r.value, 2)],
          ["סך הריבית על ההלוואה", fmtNum(r.totalInterest, 2)],
          ["סך כל התשלומים", fmtNum(r.totalPayments, 2)],
          ["עלות כוללת כולל מקדמה", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["יתרה שנותרה לאחר שנה " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "סכום רכישה", min: 0, allowZero: false },
          { id: "rate", label: "ריבית", min: 0, max: 20 },
          { id: "years", label: "שנות החזקה", min: 0, allowZero: false, max: 30 }
        ], "בחרו סדרה, הקלידו את הסכום, את הריבית ואת משך החזקת האיגרת והערך יופיע כאן — אין כפתור ללחוץ.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "על ׳שנות החזקה׳ להיות בחצאי שנים שלמים (0.5, 1, 1.5, 2 …) כי ריבית איגרות חיסכון מתווספת כל שישה חודשים. נא להתאים זאת." };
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
        var name = r.series === "ee" ? "סדרה EE" : "סדרה I";
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " איגרת המרוויחה " + fmtNum(r.rate, 2) + "% יהיה שווה " + fmtNum(r.value, 2) + " לאחר " + fmtSci(r.years) + pluralWord(r.years, " שנה", " years") + " \u2014 " + fmtNum(r.interest, 2) + " מתוך זה הוא ריבית.";
        if (r.guaranteed) sentence += " הנתון משתמש בערבות האוצר שאיגרת מסדרה EE שווה לפחות כפול ממחיר הרכישה שלה לאחר 20 שנה, כי הריבית לבדה אינה מביאה אותה לשם.";
        if (r.penalty > 0) sentence += " פדיון לפני 5 שנים יגרום לאובדן ריבית 3 החודשים האחרונים, וייתן " + fmtNum(r.redeem, 2) + " במקום זאת.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "ריבית שהורווחה: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "השקעתם: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "פס המראה שהריבית היא " + fmtNum(ipct, 1) + " אחוזים מערך האיגרת");
        var rows = [
          ["סדרת האיגרת", name],
          ["סכום רכישה", fmtNum(r.amount, 2)],
          ["הריבית ששימשה", fmtNum(r.rate, 2) + "%"],
          ["שנות החזקה", fmtSci(r.years)],
          ["ריבית שהושגה", fmtNum(r.interest, 2)],
          ["ערך נוכחי (התוצאה שלכם)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["הוחלה ערבות ההכפלה ל־20 שנה", "כן — הערך הועלה ל־ " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["ערך בפדיון היום (ריבית של 3 חודשים אובדת)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "מחיר בית", min: 0, allowZero: false },
          { id: "down", label: "מקדמה", min: 0 },
          { id: "income", label: "הכנסה מעבודה עצמאית (ממוצע של שנתיים)", min: 0, allowZero: false },
          { id: "debts", label: "חובות חודשיים", min: 0 },
          { id: "rate", label: "ריבית", min: 0, max: 30 },
          { id: "years", label: "תקופת ההלוואה (שנים)", min: 0, allowZero: false, max: 40 }
        ], "הקלידו את מחיר הבית, המקדמה, הכנסת העבודה העצמאית הממוצעת שלכם, החובות, הריבית והתקופה והתשלום והיחסים יופיעו כאן — אין כפתור ללחוץ.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "על ׳תקופת ההלוואה (שנים)׳ להיות מספר שלם של שנים, כמו 15 או 30. נא להזין מספר שלם." };
        if (down >= price) return { state: "invalid", message: "המקדמה חייבת להיות קטנה ממחיר הבית, אחרת לא נשאר מה ללוות. נא להזין מקדמה קטנה יותר." };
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
          ? "התשלום הזה נמצא בתוך הנחיית 28/43 שמלווים משתמשים בה בדרך כלל."
          : "התשלום הזה מעל הנחיית 28/43 שמלווים משתמשים בה בדרך כלל — לפי נתונים אלה התשלום הגדול ביותר בתוך ההנחיה הוא " + fmtNum(r.maxPmt, 2) + ", התומך בבית בסביבות " + fmtNum(r.maxPrice, 2) + " עם המקדמה שלכם.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "התשלום על " + fmtNum(r.loan, 2) + " ב־ " + fmtNum(r.rate, 2) + "% על פני " + r.years + " שנים הוא " + fmtNum(r.value, 2) + " לחודש. מול הכנסה חודשית ממוצעת של " + fmtNum(r.mi, 2) + " כלומר יחס קדמי של " + fmtNum(r.front, 2) + "% ויחס אחורי של " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "יחס אחורי: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "מגבלת הנחיה נפוצה: 43%";
        ctx.bar.setAttribute("aria-label", "פס המראה את היחס האחורי " + fmtNum(r.back, 2) + " אחוזים מול מגבלת ההנחיה של 43 אחוזים");
        renderTable(ctx.breakBody, [
          ["מחיר בית", fmtNum(r.price, 2)],
          ["מקדמה", fmtNum(r.down, 2)],
          ["סכום ההלוואה", fmtNum(r.loan, 2)],
          ["תשלום חודשי (התוצאה שלך)", fmtNum(r.value, 2)],
          ["הכנסה חודשית ממוצעת (ממוצע של שנתיים ÷ 12)", fmtNum(r.mi, 2)],
          ["יחס קדמי (תשלום בלבד)", fmtNum(r.front, 2) + "%"],
          ["יחס אחורי (תשלום + חובות)", fmtNum(r.back, 2) + "%"],
          ["התשלום הגדול ביותר בתוך הנחיית 28/43", fmtNum(r.maxPmt, 2)],
          ["הבית היקר ביותר בתוך ההנחיה (עם המקדמה שלכם)", fmtNum(r.maxPrice, 2)],
          ["בתוך הנחיית 28/43?", r.within ? "כן" : "לא"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "הקלידו ביטוי למעלה — לדוגמה 36/48, 7/4, 12:18 או 2x+3x — והצורה המצומצמת תופיע כאן. בחרו תחילה איזה סוג ביטוי זה." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "״ אינו שבר שהכלי הזה יכול לקרוא. השתמשו בצורה מונה/מכנה עם מספרים שלמים, כמו 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "המכנה של שבר אינו יכול להיות 0 — לחלוקה באפס אין תשובה. נא לשנות את מספר המכנה." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("המחלק המשותף הגדול ביותר של " + Math.abs(num) + " ו־ " + den + " הוא " + d + ".");
          if (d > 1) steps.push("חלקו את המונה והמכנה ב־ " + d + ": " + num + " \u00F7 " + d + " = " + rn + " ו־ " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("למונה ולמכנה אין גורם משותף גדול מ־1, כך שהשבר כבר נמצא בצורתו המצומצמת ביותר.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "שבר";
          } else {
            kindLabel = "מספר מעורב";
            if (rd === 1) { result = String(rn); steps.push("המכנה מחלק את המונה בדיוק, כך שהתשובה היא המספר השלם " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("המונה קטן מהמכנה, כך שהוא נשאר שבר אמיתי: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("חלקו " + rn + " ב־ " + rd + ": that is " + whole + " שלם עם " + rem + " נשאר, ונותן את המספר המעורב " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "״ אינו יחס שהכלי הזה יכול לקרוא. השתמשו בצורה a:b, כמו 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "״ אינו יחס שהכלי הזה יכול לקרוא. שני הצדדים של a:b חייבים להיות מספרים, כמו 12:18." };
          if (b === 0) return { state: "invalid", message: "המספר השני של יחס אינו יכול להיות 0. נא לשנות אותו." };
          if (a < 0 || b < 0) return { state: "invalid", message: "כלי היחסים הזה עובד עם מספרים חיוביים. נא להסיר את סימן המינוס." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("כפלו את שני הצדדים ב־ " + scale + " כדי לנקות את המספרים העשרוניים: " + ai + ":" + bi + ".");
          steps.push("המחלק המשותף הגדול ביותר של " + ai + " ו־ " + bi + " הוא " + g2 + ".");
          if (g2 > 1) steps.push("חלקו את שני הצדדים ב־ " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " ו־ " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "יחס";
        } else {
          kindLabel = "אלגברה";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "״ אינו שבר אלגברי שהכלי הזה יכול לקרוא. השתמשו בצורה 6x/9 — איבר מעל מספר שלם." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "המכנה של שבר אינו יכול להיות 0. נא לשנות אותו." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "הכלי הזה מצמצם מקדמים של מספרים שלמים. נא להשתמש במספר שלם לפני המשתנה." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("המחלק המשותף הגדול ביותר של " + ci + " ו־ " + dn + " הוא " + gg + ".");
            if (gg > 1) steps.push("חלקו את המקדם ואת המכנה ב־ " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " ו־ " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "״ אינו ביטוי שהכלי הזה יכול לקרוא. השתמשו באיברים כמו 2x+3x או 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "״ אינו ביטוי שהכלי הזה יכול לקרוא. השתמשו באיברים פשוטים כמו 2x+3x, 10x-4x או 3x+2y — משתנה אחד לכל איבר, ללא סוגריים או חזקות." };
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
            steps.push("קבצו את האיברים הדומים — איברים עם בדיוק אותו חלק משתנה.");
            steps.push("חברו את המקדמים בתוך כל קבוצה והשאירו את חלק המשתנה ללא שינוי.");
            if (keys.length < combined) steps.push("קבוצות המסתכמות באפס נושרות לחלוטין.");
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
          sentenceText: r.typed + " מצטמצם ל־ " + r.result + ". השלבים שלהלן מראים בדיוק איך מגיעים לשם — שום דבר לא מעוגל או מוסתר."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "מצומצם: " + r.result;
        ctx.legendB.textContent = "הקלדתם: " + r.typed;
        ctx.bar.setAttribute("aria-label", "פס עבור התוצאה המצומצמת " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["שלב " + (ix + 1), s]; });
        rows.push([r.kindLabel + " בצורה המצומצמת ביותר (התוצאה שלכם)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };




ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0 }, { id: "contribution", label: "הפקדה שנתית", min: 0 }, { id: "years", label: "שנים", min: 0, allowZero: false, max: 100 }, { id: "index", label: "תשואת מדד שנתית משוערת", min: -100, max: 100 }, { id: "cap", label: "תקרה", min: 0, max: 100 }, { id: "floor", label: "רצפה", min: 0, max: 100 }, { id: "participation", label: "שיעור השתתפות", min: 0, max: 1000 }],
          "הקלידו את הסכום ההתחלתי, ההפקדה השנתית, השנים וכללי הזיכוי והערך המודגם יופיע כאן — בלי כפתור ללחוץ.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "הרצפה לא יכולה להיות מעל התקרה. הורידו את הרצפה או העלו את התקרה וההדגמה תופיע כאן." };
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
          sentenceText: "עם שיעור זיכוי של " + fmtPct(r.credited) + " בשנה, " + fmtNum(r.principal, 2) + " ועוד " + fmtNum(r.contrib, 2) +
            " בשנה גדל ל-" + fmtNum(r.value, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". זו הדגמה של אופן פעולת זיכוי צמוד מדד — לא הצעת מחיר לפוליסה ולא ייעוץ ביטוחי."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "צמיחת זיכוי: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "כסף שהכנסתם: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "תרשים המציג צמיחת זיכוי " + fmtNum(r.growth, 2) + " מתוך הערך הסופי " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["סכום התחלתי", fmtNum(r.principal, 2)],
          ["הפקדות שנוספו", fmtNum(r.paidIn - r.principal, 2)],
          ["סך הכסף שהכנסתם", fmtNum(r.paidIn, 2)],
          ["צמיחת זיכוי", fmtNum(r.growth, 2)],
          ["שיעור זיכוי בכל שנה", fmtPct(r.credited)],
          ["ערך סופי (התוצאה שלכם)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "הקלידו את סכום היעד ואת הנתונים שאתם יודעים, בחרו מה לפתור, והנתון החסר יופיע כאן — בלי כפתור ללחוץ.";
        var gF = readNums(v, [{ id: "futureValue", label: "ערך עתידי יעד", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }, { id: "years", label: "שנים", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0, allowZero: false }, { id: "years", label: "שנים", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0, allowZero: false }, { id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "עם שיעור של אפס הכסף לעולם לא גדל, ולכן אי אפשר לחשב את הזמן. הזינו שיעור מעל אפס." };
        if (fv <= p) return { state: "invalid", message: "היעד אינו מעל הסכום ההתחלתי, ולכן אין זמן צמיחה לחשב. הזינו יעד מעל הסכום ההתחלתי." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "פעם בשנה" : r.n + " פעמים בשנה";
        var sentence;
        if (r.mode === "principal") {
          sentence = "כדי להגיע ל-" + fmtNum(r.fv, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ב-" + fmtPct(r.rate) +
            " בשנה, מרוכב " + nText + ", עליכם להתחיל עם " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " גדל ל-" + fmtNum(r.fv, 2) + " ב-" + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " רק אם השיעור השנתי הוא " + fmtPct(r.rate) + ", מרוכב " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " צריך " + fmtNum(r.years, 2) + " שנים כדי לגדול ל-" + fmtNum(r.fv, 2) + " ב-" + fmtPct(r.rate) +
            " בשנה, מרוכב " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "סכום התחלתי (התוצאה שלכם): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "ערך עתידי יעד: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום ההתחלתי " + fmtNum(r.principal, 2) + " מתוך הערך העתידי היעד " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "צמיחה נדרשת: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "סכום התחלתי: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "תרשים המציג צמיחה נדרשת " + fmtNum(r.fv - r.principal, 2) + " מתוך הערך העתידי היעד " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["ערך עתידי יעד", fmtNum(r.fv, 2)],
          ["סכום התחלתי" + (r.mode === "principal" ? " (התוצאה שלכם)" : ""), fmtNum(r.principal, 2)],
          ["שיעור שנתי" + (r.mode === "rate" ? " (התוצאה שלכם)" : ""), fmtPct(r.rate)],
          ["שנים" + (r.mode === "years" ? " (התוצאה שלכם)" : ""), fmtNum(r.years, 2)],
          ["ריכוב", r.n === 1 ? "פעם בשנה" : r.n + " פעמים בשנה"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "סכום התחלתי", min: 0 }, { id: "rate", label: "שיעור ריבית שנתי", min: 0, max: 100 }, { id: "years", label: "שנים", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "סכום שנמשך בכל תקופה", min: 0 }],
          "הקלידו את הסכום ההתחלתי, השיעור השנתי, השנים והסכום שאתם מושכים והיתרה שתישאר תופיע כאן — בלי כפתור ללחוץ.");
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
        var freq = r.n === 1 ? "בכל שנה" : r.n === 2 ? "בכל חצי שנה" : r.n === 4 ? "בכל רבעון" : r.n === 12 ? "בכל חודש" : "בכל תקופה";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " ב-" + fmtPct(r.rate) + " בשנה, עם משיכה של " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", נגמר בשנה " + Math.ceil(r.depPeriod / r.n) + " — אחר כך לא נשאר מה למשוך. בסך הכל משכתם " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " ב-" + fmtPct(r.rate) + " בשנה, עם משיכה של " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", משאיר " + fmtNum(r.value, 2) + " אחרי " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". משכתם " + fmtNum(r.totW, 2) + " לאורך הדרך.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "ריבית שנצברה: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "סכום התחלתי: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "תרשים המציג ריבית שנצברה " + fmtNum(r.totI, 2) + " מול סכום התחלתי של " + fmtNum(r.principal, 2));
        var rows = [
          ["סכום התחלתי", fmtNum(r.principal, 2)],
          ["ריבית שנצברה", fmtNum(r.totI, 2)],
          ["סך שנמשך", fmtNum(r.totW, 2)],
          ["יתרה סופית (התוצאה שלכם)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["הכסף נגמר", "שנה " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "גיל בשנים", min: 10, max: 100 }, { id: "weight", label: "משקל בקילוגרמים", min: 30, max: 300 }, { id: "height", label: "גובה בסנטימטרים", min: 100, max: 250 }],
          "הקלידו את הגיל, המשקל והגובה והגיל המטבולי שלכם יופיע כאן — בלי כפתור ללחוץ.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "“אחוז שומן” חייב להיות אחוז בין 1 ל-70, או שהתיבה נשארת ריקה. בדקו את הנתון ונסו שוב." };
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
        var diffText = diff === 0 ? "זהה לגילכם האמיתי" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " שנה " : " שנים ") + (diff > 0 ? "מבוגר מגילכם האמיתי" : "צעיר מגילכם האמיתי");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "השריפה במנוחה שלכם (BMR) היא כ-" + fmtNum(r.bmr, 0) + " קלוריות ביום. בעקומת הגיל של מיפלין-סנט ג'אור זו השריפה של בן " +
            fmtNum(r.value, 0) + " עם המבנה שלכם, ולכן הגיל המטבולי שלכם הוא כ-" + fmtNum(r.value, 0) + " — " + diffText +
            ". זו הערכה בלבד, לא מדידה רפואית."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "גיל מטבולי: " + fmtNum(r.value, 0) + " שנים";
        ctx.legendB.textContent = "הגיל האמיתי שלכם: " + fmtNum(r.age, 0) + " שנים";
        ctx.bar.setAttribute("aria-label", "תרשים המציג גיל מטבולי " + fmtNum(r.value, 0) + " בסולם עד 90 שנים");
        renderTable(ctx.breakBody, [
          ["הגיל האמיתי שלכם", fmtNum(r.age, 0) + " שנים"],
          ["שריפה במנוחה (BMR)", fmtNum(r.bmr, 0) + " קלוריות ביום"],
          ["שיטת BMR", r.method === "katch" ? "קאץ'-מקארדל (משתמשת בשומן הגוף שלכם)" : "משוואת מיפלין-סנט ג'אור"],
          ["גיל מטבולי (התוצאה שלכם)", fmtNum(r.value, 0) + " שנים"],
          ["בהשוואה לגילכם האמיתי", diff === 0 ? "זהה" : Math.abs(diff) + (Math.abs(diff) === 1 ? " שנה " : " שנים ") + (diff > 0 ? "מבוגר" : "צעיר")]
        ]);
      }
    };

