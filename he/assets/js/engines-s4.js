ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "הסכום החד-פעמי לא יכול להיות מתחת לאפס." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "שנות התשלומים חייבות להיות בין 1 ל-50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "שיעור הריבית השנתי חייב להיות בין 0% ל-100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "סכום חד-פעמי של " + fmtMoney("USD", r.p) + " ב-" + fmtNum(r.r, 2) + "% בשנה ששולם על פני " + r.y + " " + pluralWord(r.y, "year", "years") + " נותן " + fmtMoney("USD", r.value) + " בחודש."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "סכום חד-פעמי: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "חלק ריבית: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום החד-פעמי כחלק מההכנסה הכוללת");
renderTable(ctx.breakBody, [
["הכנסה חודשית", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["סכום חד-פעמי", fmtMoney("USD", r.p)],
["הכנסה כוללת", fmtMoney("USD", r.total)],
["חלק ריבית", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "בחרו בסיס מהרשימה: בינארי, אוקטלי, עשרוני או הקסדצימלי." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 ו-1 בלבד", 8: "0 עד 7 בלבד", 10: "0 עד 9 בלבד", 16: "0-9 ו-A-F בלבד" }[frm];
if (!re.test(val)) return { state: "error", message: "זה לא " + name + " מספר: " + name + " ספרות הן " + digits + "." };
if (val.length > 64) return { state: "error", message: "למספר זה יש יותר מ-64 ספרות. הקלידו מספר עם עד 64 ספרות." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " בעשרוני = " + r.value.toString(2) + " בבינארי, " + r.value.toString(8) + " באוקטלי, " + r.value.toString(16).toUpperCase() + " בהקסדצימלי";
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
valid: true, resultText: dd + " בעשרוני = " + b + " בבינארי, " + o + " באוקטלי, " + h + " בהקסדצימלי",
sentenceText: shown + " ב-" + names[r.frm] + " הוא " + b + " בבינארי, " + o + " באוקטלי ו-" + h + " בהקסדצימלי."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "אחדות בצורה הבינארית: " + ones + " מתוך " + b.length + " ביטים";
ctx.legendB.textContent = "חלק של ביטים של 1 בצורה הבינארית";
ctx.bar.setAttribute("aria-label", "תרשים המציג את חלק הביטים של 1 בצורה הבינארית");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["מספר ביטים של 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "העלויות והסיוע לא יכולים להיות מתחת לאפס." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "שנות הלימוד חייבות להיות בין 1 ל-10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "הסיוע הכספי הוא יותר משכר הלימוד השנתי ועוד עלויות המחיה, אז הסכום הכולל יהיה מתחת לאפס. בדקו את סכום הסיוע." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "שכר לימוד של " + fmtMoney("USD", r.t) + " בשנה ועלויות מחיה של " + fmtMoney("USD", r.l) + " בשנה עבור " + r.y + " " + pluralWord(r.y, "year", "years") + ", פחות " + fmtMoney("USD", r.a) + " בשנה של סיוע, מגיעים ל-" + fmtMoney("USD", r.value) + " בסך הכול."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "סכום שכר לימוד: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "סכום מחיה: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "תרשים המציג את שכר הלימוד כחלק משכר לימוד ועוד עלויות מחיה");
renderTable(ctx.breakBody, [
["סכום שכר לימוד", fmtMoney("USD", r.tt)],
["סכום עלויות מחיה", fmtMoney("USD", r.lt)],
["סכום סיוע כולל", fmtMoney("USD", r.at)],
["עלות כוללת", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "סך המכירות לא יכול להיות מתחת לאפס." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "שיעור העמלה חייב להיות בין 0% ל-100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "מכירות של " + fmtMoney("USD", r.s) + " בשיעור עמלה של " + fmtNum(r.r, 2) + "% מרוויחים " + fmtMoney("USD", r.value) + " בעמלה."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "עמלה: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "מכירות: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "תרשים המציג את העמלה כחלק מהמכירות");
renderTable(ctx.breakBody, [
["סך מכירות", fmtMoney("USD", r.s)],
["שיעור עמלה", fmtNum(r.r, 2) + "%"],
["עמלה שהרווחתם", fmtMoney("USD", r.value)],
["עמלה לכל $1,000 של מכירות", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "בחרו רמת ביטחון מהרשימה." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "גודל המדגם חייב להיות לפחות 2. מדגם של אחד לא יכול לתת רווח סמך." };
if (v.n > 1000000) return { state: "error", message: "גודל המדגם חייב להיות לא יותר מ-1,000,000." };
if (v.s <= 0) return { state: "error", message: "סטיית התקן חייבת להיות מעל אפס." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " ל-" + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " ל-" + fmtNum(r.hi, 4),
sentenceText: "עם " + r.conf + "% ביטחון, הממוצע האמיתי נמצא בין " + fmtNum(r.lo, 4) + " ו-" + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "מרווח טעות: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "מרווח כחלק מהממוצע";
ctx.bar.setAttribute("aria-label", "תרשים המציג את מרווח הטעות כחלק מהממוצע");
renderTable(ctx.breakBody, [
["ממוצע מדגם", fmtNum(r.m, 4)],
["טעות תקן", fmtNum(r.se, 4)],
["מרווח טעות", fmtNum(r.margin, 4)],
["גבול תחתון", fmtNum(r.lo, 4)],
["גבול עליון", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "מספר הקוביות חייב להיות בין 1 ל-100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "הצדדים לקובייה חייבים להיות בין 2 ל-100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "מספרים אקראיים מאובטחים לא זמינים בדפדפן זה, אז לא ניתן להטיל קוביות." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "סכום כולל " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "סכום כולל " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " הוטל " + r.rolls.join(" ו-") + ", בסך הכול " + r.total + " מתוך אפשרי " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "סכום כולל: " + r.total;
ctx.legendB.textContent = "הגבוה ביותר האפשרי: " + mx;
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום הכולל מול הסכום הכולל הגבוה ביותר האפשרי");
var rows = r.rolls.map(function (roll, i) { return ["קובייה " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["הנמוך ביותר האפשרי", String(r.d)]);
rows.push(["הגבוה ביותר האפשרי", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 בחזקת אפס או חזקה שלילית לא מוגדר." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "בסיס שלילי עם מעריך עשרוני אינו מספר ממשי." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "התוצאה גדולה מדי להצגה. נסו בסיס או מעריך קטנים יותר." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " בחזקת " + fmtNum(r.b, 2) + " הוא " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "תוצאה: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "מוצג מוגבל ל-100";
ctx.bar.setAttribute("aria-label", "תרשים המציג את התוצאה, מוגבל ל-100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["ריבוע הבסיס", fmtNum(r.a * r.a, 4)],
["שורש ריבועי של הבסיס", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "לא מספר ממשי"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "הסכום היום לא יכול להיות מתחת לאפס." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "שיעור הצמיחה חייב להיות בין 0% ל-100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "השנים חייבות להיות בין 0 ל-100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "התוצאה גדולה מדי להצגה. נסו סכום, שיעור או מספר שנים קטנים יותר." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " ב-" + fmtNum(r.r, 2) + "% בשנה עבור " + r.y + " " + pluralWord(r.y, "year", "years") + " גדל ל-" + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "סכום התחלתי: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "צמיחה: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום ההתחלתי כחלק מהערך העתידי");
renderTable(ctx.breakBody, [
["סכום התחלתי", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["ערך עתידי", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "כל תזרים מזומנים חייב להיות מספר. בדקו את התזרים שכתוב בו “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "הקלידו לפחות 2 תזרימי מזומנים: הכסף שהושקע קודם, ואז הכסף שחוזר." };
if (flows[0] >= 0) return { state: "error", message: "תזרים המזומנים הראשון הוא הכסף שהושקע, אז הכניסו אותו כמספר שלילי." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "תזרימי המזומנים לעולם לא משתנים משלילי לחיובי, אז אין שיעור תשואה פנימי." };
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
return { state: "error", message: "לא נמצא שיעור תשואה פנימי לתזרימי מזומנים אלה." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "תזרימי המזומנים " + joined + " נותנים שיעור תשואה פנימי של " + fmtNum(r.value, 4) + "% בשנה."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "שיעור תשואה פנימי: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "רווח נטו: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "תרשים המציג את שיעור התשואה, מתוך 100%");
renderTable(ctx.breakBody, [
["תזרימי מזומנים", joined],
["כסף נכנס", fmtMoney("USD", totalIn)],
["כסף יוצא", fmtMoney("USD", totalOut)],
["רווח נטו", fmtMoney("USD", totalIn - totalOut)],
["שיעור תשואה פנימי", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "המספר חייב להיות מעל אפס: שום חזקה של בסיס חיובי לא יכולה לתת אפס או מספר שלילי." };
if (v.b <= 0) return { state: "error", message: "הבסיס חייב להיות מעל אפס." };
if (v.b === 1) return { state: "error", message: "הבסיס אסור שיהיה 1: 1 בחזקת כל חזקה תמיד 1, אז הוא לעולם לא יכול לתת מספר אחר." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "הלוגריתם של " + fmtNum(r.x, 2) + " לבסיס " + fmtNum(r.b, 2) + " הוא " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "תוצאת לוג: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "מוצג מול 10";
ctx.bar.setAttribute("aria-label", "תרשים המציג את תוצאת הלוג מול 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["לוג טבעי של המספר", fmtNum(Math.log(r.x), 10)],
["לוג טבעי של הבסיס", fmtNum(Math.log(r.b), 10)],
["תוצאת לוג", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "העלות ומחיר המכירה לא יכולים להיות מתחת לאפס." };
if (v.p === 0) return { state: "zero", message: "מחיר המכירה הוא אפס, אז לא ניתן לחשב את המרווח: הסכום מתחלק במחיר המכירה, וחילוק באפס אין לו תשובה." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "מרווח של " + fmtNum(r.value, 2) + "%."; },
render: function (ctx, r) {
var sent = "עלות " + fmtMoney("USD", r.c) + " ומחיר " + fmtMoney("USD", r.p) + " נותנים רווח של " + fmtMoney("USD", r.profit) + ": מרווח של " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " ותוספת של " + fmtNum(r.markup, 2) + "%."
: ". התוספת לא מוגדרת כשהעלות היא אפס.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% מרווח",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "עלות: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "רווח: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "תרשים המציג את העלות כחלק ממחיר המכירה");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["מחיר מכירה", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "לא מוגדר (העלות היא אפס)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "ההשקעה חייבת להיות מעל אפס." };
if (v.c <= 0) return { state: "error", message: "תזרים המזומנים השנתי חייב להיות מעל אפס, או שההשקעה לעולם לא מחזירה את עצמה." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "שנה", "שנים") + ", " + months + " " + pluralWord(months, "חודש", "חודשים");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "השקעה של " + fmtMoney("USD", r.i) + " עם " + fmtMoney("USD", r.c) + " שחוזרים כל שנה מחזירים את עצמם בעוד " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "זמן החזר: " + r.text;
ctx.legendB.textContent = "מוצג מול 10 שנים";
ctx.bar.setAttribute("aria-label", "תרשים המציג את זמן ההחזר מול 10 שנים");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["תזרים מזומנים שנתי", fmtMoney("USD", r.c)],
["החזר בשנים", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "בחרו מדינה מהרשימה." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "התשלום החודשי והחסכונות הנוכחיים לא יכולים להיות מתחת לאפס." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "השנים עד הפרישה חייבות להיות בין 1 ל-60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "הצמיחה השנתית חייבת להיות בין 0% ל-30%." };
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
sentenceText: "עם " + info.name + ", משלמים " + fmtMoney(sym, r.m) + " בחודש עבור " + r.y + " " + pluralWord(r.y, "year", "years") + " ב-" + fmtNum(r.g, 2) + "% צמיחה שנתית נותן " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "שולם: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "צמיחה: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "תרשים המציג כסף ששולם כחלק מהערך החזוי");
renderTable(ctx.breakBody, [
["תשלום חודשי", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["סכום ששולם בפנים", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["ערך חזוי", fmtMoney(sym, r.value)],
["הערה עבור ה-" + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "הסכום העתידי לא יכול להיות מתחת לאפס." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "שיעור ההנחה חייב להיות בין 0% ל-100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "השנים חייבות להיות בין 0 ל-100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " ב-" + r.y + " " + pluralWord(r.y, "year", "years") + " בשיעור הנחה של " + fmtNum(r.r, 2) + "% בשנה שווה " + fmtMoney("USD", r.value) + " היום."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "ערך נוכחי: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "הנחה: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הערך הנוכחי כחלק מהסכום העתידי");
renderTable(ctx.breakBody, [
["סכום עתידי", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["ערך נוכחי", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "המספר הראשון (a) הוא אפס, אז זו לא משוואה ריבועית. הקלידו ערך של a שאינו אפס." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "אין שורשים ממשיים: הדיסקרימיננטה היא " + fmtNum(disc, 4) + ", שהוא מתחת לאפס, אז השורש הריבועי שלו אינו מספר ממשי והעקומה לעולם לא חוצה את ציר ה-x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (שורש חוזר)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (שורש חוזר)";
sent = "עבור " + eq + ", הדיסקרימיננטה היא 0, אז יש שורש חוזר אחד: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "עבור " + eq + ", השורשים הם x = " + fmtNum(r.r1, 4) + " ו-x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "דיסקרימיננטה: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "מוצג מוגבל ל-100";
ctx.bar.setAttribute("aria-label", "תרשים המציג את הדיסקרימיננטה, מוגבל ל-100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["שורש 1", fmtNum(r.r1, 4)],
["שורש 2", r.repeated ? "אותו שורש (חוזר)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "הסכומים לא יכולים להיות מתחת לאפס." };
if (v.c === 0) return { state: "zero", message: "הסכום שהושקע הוא אפס, אז לא ניתן לחשב את התשואה: הסכום מתחלק בסכום שהושקע, וחילוק באפס אין לו תשובה." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "השקעה של " + fmtMoney("USD", r.c) + " וקבלת " + fmtMoney("USD", r.v) + " הוא " + (r.gain >= 0 ? "gain" : "loss") + " מתוך " + fmtMoney("USD", Math.abs(r.gain)) + ", תשואה של " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "התקבל: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "הושקע: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום שהתקבל מול הגדול מבין שני הסכומים");
renderTable(ctx.breakBody, [
["סכום שהושקע", fmtMoney("USD", r.c)],
["סכום שהתקבל", fmtMoney("USD", r.v)],
["רווח או הפסד", fmtMoney("USD", r.gain)],
["תשואה על השקעה", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "ספרות רומיות מכסות 1 עד 3,999 בלבד. הקלידו מספר בטווח זה." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "זו לא ספרה רומית תקינה הכתובה בדרך הסטנדרטית. השתמשו באותיות I, V, X, L, C, D ו-M, עם כלל החיסור — למשל, IV עבור 4, לא IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "הקלידו מספר מ-1 עד 3,999, או ספרה רומית באמצעות האותיות I, V, X, L, C, D ו-M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " כמספר הוא " + fmtNum(r.value, 0) + ".";
rows = [["ספרה רומית", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " בספרות רומיות הוא " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["ספרה רומית", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "מספר: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "מוצג מול 3,999, הספרה הרומית הגדולה ביותר כאן";
ctx.bar.setAttribute("aria-label", "תרשים המציג את המספר מול 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "בחרו רמת ביטחון מהרשימה." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "האוכלוסייה חייבת להיות לפחות 10." };
if (v.pop > 1000000000) return { state: "error", message: "האוכלוסייה חייבת להיות לא יותר מ-1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "מרווח הטעות חייב להיות בין 1% ל-50%." };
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
sentenceText: "סקר " + r.value + " " + pluralWord(r.value, "person", "people") + " מתוך אוכלוסייה של " + fmtNum(r.pop, 0) + " כדי לקבל " + r.conf + "% רמת ביטחון עם " + fmtNum(r.e, 2) + "% מרווח טעות."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "מדגם נדרש: " + r.value + " אנשים";
ctx.legendB.textContent = "מדגם כחלק מהאוכלוסייה";
ctx.bar.setAttribute("aria-label", "תרשים המציג את המדגם כחלק מהאוכלוסייה");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["רמת ביטחון", r.conf + "%"],
["מרווח טעות", fmtNum(r.e, 2) + "%"],
["גודל לא מותאם", String(Math.ceil(r.n0))],
["גודל מדגם נדרש", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "לשתי הנקודות יש אותו ערך x, אז הקו אנכי והשיפוע לא מוגדר." };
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
sentenceText: "הקו דרך (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") ו-(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") יש שיפוע של " + fmtNum(r.value, 4) + " והמשוואה " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "שיפוע: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "מוצג מול שיפוע של 10";
ctx.bar.setAttribute("aria-label", "תרשים המציג את השיפוע מול 10");
renderTable(ctx.breakBody, [
["נקודה 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["נקודה 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "סכום ההלוואה לא יכול להיות מתחת לאפס." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "תקופת ההלוואה חייבת להיות בין 1 ל-50 שנים." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "שיעור הריבית השנתי חייב להיות בין 0% ל-100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "הלוואה של " + fmtMoney("USD", r.p) + " ב-" + fmtNum(r.r, 2) + "% בשנה עבור " + r.y + " " + pluralWord(r.y, "year", "years") + " עולה " + fmtMoney("USD", r.value) + " בחודש."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "סכום הלוואה: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "ריבית: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את סכום ההלוואה כחלק מהסכום הכולל ששולם");
renderTable(ctx.breakBody, [
["תשלום חודשי", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["סכום הלוואה", fmtMoney("USD", r.p)],
["סכום ששולם", fmtMoney("USD", r.total)],
["ריבית כוללת", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "הקלידו את שעת הכניסה ב-" + label + " כ-HH:MM, עם שעות 00 עד 23 ודקות 00 עד 59." };
if (!pout) return { state: "error", message: "הקלידו את שעת היציאה ב-" + label + " כ-HH:MM, עם שעות 00 עד 23 ודקות 00 עד 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "ההפסקה ללא תשלום חייבת להיות בין 0 ל-480 דקות ביום." };
if (rate < 0) return { state: "error", message: "שיעור השכר השעתי לא יכול להיות מתחת לאפס." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "שעת היציאה חייבת להיות אחרי שעת הכניסה ב-" + day.label + ". משמרות שעוברות את חצות לא מכוסות כאן." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "ההפסקה ארוכה מהמשמרת ב-" + day.label + ". קצרו את ההפסקה או בדקו את השעות." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " שעות"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " שעות",
sentenceText: "השבוע: " + fmtNum(r.totalH, 2) + " שעות בסך הכול, כולל " + fmtNum(r.overtime, 2) + " שעות נוספות, ב-" + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "סך שעות: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "שעות מול שבוע של 40 שעות";
ctx.bar.setAttribute("aria-label", "תרשים המציג את סך השעות מול שבוע של 40 שעות");
renderTable(ctx.breakBody, r.rows.concat([
["סך שעות", fmtNum(r.totalH, 2)],
["שעות נוספות", fmtNum(r.overtime, 2)],
["שיעור שעתי", fmtMoney("USD", r.rate)],
["שכר כולל", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "בחרו תאריך תקין." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "תאריך זה לא קיים. בחרו תאריך אמיתי." };
if (y < 1900 || y > 2100) return { state: "error", message: "תאריכים חייבים להיות בין 1900 ל-2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "הקלידו את השעה כ-HH:MM, עם שעות 00 עד 23 ודקות 00 עד 59 — למשל, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "אזור זמן זה אינו מוכר לדפדפן זה." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "אזור זמן זה אינו מוכר לדפדפן זה." };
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
sentenceText: r.timeRaw + " ב-" + r.srcDate + " ב-" + r.fromTz + " הוא " + r.value + " ב-" + r.dstDate + " ב-" + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "זמן ב-" + r.toTz + ": " + r.value;
ctx.legendB.textContent = "שעת היום באזור החדש";
ctx.bar.setAttribute("aria-label", "תרשים המציג את שעת היום באזור החדש");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["זמן ב-" + r.fromTz, r.timeRaw],
["זמן ב-" + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "סטיית התקן לא יכולה להיות מתחת לאפס." };
if (v.s === 0) return { state: "zero", message: "סטיית התקן היא אפס, אז לא ניתן לחשב את ציון ה-z: הסכום מתחלק בסטיית התקן, וחילוק באפס אין לו תשובה." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "ערך של " + fmtNum(r.v, 2) + " עם ממוצע של " + fmtNum(r.m, 2) + " וסטיית תקן של " + fmtNum(r.s, 2) + " יש ציון z של " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "ציון z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "מוצג בסולם מ-3- עד 3+";
ctx.bar.setAttribute("aria-label", "תרשים המציג את ציון ה-z בסולם מ-3- עד 3+");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["סטיית תקן", fmtNum(r.s, 2)],
["הפרש מהממוצע", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "שיפוע (m)", min: -50, max: 50 },
          { id: "b", label: "נקודת חיתוך עם ציר ה־y (b)", min: -50, max: 50 }
        ], "הקלידו את השיפוע ונקודת החיתוך, בחרו את סימן אי־השוויון, והגרף יופיע כאן — אין כפתור ללחוץ.");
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
        var sideWord = r.above ? "מעל" : "מתחת";
        var tpText = r.tp
          ? "בדקו את הנקודה (" + r.tp.x + ", " + r.tp.y + "): היא נותנת " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", שהוא " + (r.tp.sat ? "נכון — כך שהצד המכיל את (" + r.tp.x + ", " + r.tp.y + ") מוצלל." : "שקר — כך שהצד ללא (" + r.tp.x + ", " + r.tp.y + ") מוצלל.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "הצללה " + sideWord + " ה־ " + (r.strict ? "מקווקו" : "מלא") + " קו גבול y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "צד מוצלל: " + sideWord + " הקו";
        if (ctx.legendB) ctx.legendB.textContent = "גבול: " + (r.strict ? "מקווקו (נקודות על הקו אינן נחשבות)" : "מלא (נקודות על הקו נחשבות)");
        renderTable(ctx.breakBody, [
          ["אי־שוויון (התוצאה שלכם)", r.ineq],
          ["קו גבול", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "מקווקו, כי הסימן חמור" : "מלא, כי הסימן כולל שווה")],
          ["צד מוצלל", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " הקו"],
          ["נקודת מבחן", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "נכון, כך שהצד שלו מוצלל" : "שקר, כך שהצד השני מוצלל") : "\u2014"],
          ["שיפוע (m)", fmtSci(r.m)],
          ["נקודת חיתוך עם ציר ה־y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "הקלידו למעלה נקודה אחת או יותר — כמו 3,-2 או כמה מופרדות בנקודה־ופסיק, כמו 3,-2; 5,4 — והשיקוף יופיע כאן. אין כפתור ללחוץ." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "״ אינה נקודה שהכלי הזה יכול לקרוא. כתבו כל נקודה כ־x,y עם מספרים, והפרידו כמה נקודות בנקודה־ופסיק." };
        if (!orig.length) return { state: "empty", message: "הקלידו למעלה נקודה אחת או יותר — כמו 3,-2 — והשיקוף יופיע כאן." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "ציר ה־x" : mode === "y" ? "ציר ה־y" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): קואורדינטת ה־x נשארת, קואורדינטת ה־y הופכת סימן."
          : mode === "y" ? "(x, y) → (−x, y): קואורדינטת ה־y נשארת, קואורדינטת ה־x הופכת סימן."
          : "(x, y) → (−x, −y): שתי הקואורדינטות הופכות סימן.";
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
          sentenceText: "משוקף ב־ " + r.modeLabel + ": " + r.value + ". הכלל הוא " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "קו מראה: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "נקודות: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") משוקף ב־ " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["כלל", r.rule]);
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
          g2.fillText("אפור = מקורי, ירוק = משוקף", 8, 16);
        }
      }
    };


