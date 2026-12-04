ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Ένα του ημερομηνίες δεν είναι πραγματικό ημερολόγιο ημερομηνία. Επιλέξτε και τα δύο ημερομηνίες από το ημερολόγιο κουτιά." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Η ημερομηνία του γέννηση πρέπει να είναι σε 1900 ή αργότερα. Παρακαλώ επιλέξτε αργότερα ημερομηνία." };
if (asof < dob) return { state: "invalid", message: "Η ημερομηνία του γέννηση είναι μετά από η ημερομηνία εσείς είναι μέτρηση σε. Επιλέξτε γέννηση ημερομηνία σε ή πριν από που ημερομηνία." };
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
return r.years + (r.years === 1 ? " χρόνος, " : " χρόνια, ") + r.months + (r.months === 1 ? " μήνας, " : " μήνες, ") + r.days + (r.days === 1 ? " ημέρα" : " ημέρες");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " χρόνος, " : " χρόνια, ") + r.months + (r.months === 1 ? " μήνας, " : " μήνες, ") + r.days + (r.days === 1 ? " ημέρα" : " ημέρες");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Σας ηλικία είναι " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " ημέρες συνολικά."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Ηλικία: " + text;
ctx.legendB.textContent = "Σύνολο ημέρες lived: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ηλικία σε χρόνια " + r.years + " σε κλίμακα σε 100");
renderTable(ctx.breakBody, [
["Ηλικία (το αποτέλεσμά σας)", text],
["Σύνολο μήνες", fmtNum(r.totalMonths, 0)],
["Σύνολο εβδομάδες", fmtNum(r.totalWeeks, 0)],
["Σύνολο ημέρες", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Τιμή αυτοκινήτου", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Διάρκεια σε χρόνια", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Προκαταβολή δεν μπορεί να είναι περισσότερο από τιμή αυτοκινήτου. Παρακαλώ χαμηλότερο προκαταβολή ή αύξηση η τιμή." };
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
sentenceText: "Σας μηνιαία δόση είναι " + fmtNum(r.value, 2) + " για δανεισμός " + fmtNum(r.borrowed, 2) +
" ( αυτοκίνητο priced σε " + fmtNum(r.price, 2) + " λιγότερο προκαταβολή του " + fmtNum(r.deposit, 2) + ") για " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + " σε " + fmtNum(r.rate, 2) + "% τον χρόνο, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Συνολικοί τόκοι: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Ποσό που δανειστήκατε: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει συνολικοί τόκοι " + fmtNum(r.interest, 2) + " από το σύνολο πληρωμένος " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Τιμή αυτοκινήτου", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Ποσό που δανειστήκατε", fmtNum(r.borrowed, 2)],
["Μηνιαία δόση (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
["Συνολικοί τόκοι", fmtNum(r.interest, 2)],
["Σύνολο πληρωμένος για " + fmtNum(r.years, 0) + " χρόνια", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Ύψος σε εκατοστά πρέπει να είναι μεταξύ 50 και 250. Παρακαλώ εισαγάγετε ύψος σε που εύρος." };
if (w < 10 || w > 400) return { state: "invalid", message: "Βάρος σε κιλά πρέπει να είναι μεταξύ 10 και 400. Παρακαλώ εισαγάγετε βάρος σε που εύρος." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Ύψος σε ίντσες πρέπει να είναι μεταξύ 20 και 100. Παρακαλώ εισαγάγετε ύψος σε που εύρος." };
if (w < 22 || w > 880) return { state: "invalid", message: "Βάρος σε λίβρες πρέπει να είναι μεταξύ 22 και 880. Παρακαλώ εισαγάγετε βάρος σε που εύρος." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "υγιές βάρος" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "Σας ΔΜΣ είναι " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Σας ΔΜΣ: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Υγιές βάρος για σας ύψος: " + fmtNum(r.low, 1) + " σε " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει σας ΔΜΣ " + fmtNum(r.value, 1) + " σε κλίμακα σε 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " σε")],
["ΔΜΣ (το αποτέλεσμά σας)", fmtNum(r.value, 1)],
["Category", r.cat],
["Υγιές βάρος εύρος για σας ύψος", fmtNum(r.low, 1) + " σε " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Βάρος σε κιλά", min: 30, max: 300 }, { id: "height", label: "Ύψος σε εκατοστά", min: 100, max: 250 }, { id: "age", label: "Ηλικία σε χρόνια", min: 10, max: 100 }],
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
sentenceText: "Σας βασικός μεταβολικός ρυθμός (BMR) είναι σχετικά με " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " θερμίδες την ημέρα";
ctx.legendB.textContent = "Ημερησίως χρειάζεται με light δραστηριότητα: " + fmtNum(Math.round(r.value * 1.375), 0) + " θερμίδες";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει BMR " + fmtNum(r.value, 0) + " σε κλίμακα σε 3,000");
renderTable(ctx.breakBody, [
["BMR σε υπόλοιπο (το αποτέλεσμά σας)", fmtNum(r.value, 0) + " θερμίδες την ημέρα"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " θερμίδες την ημέρα"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " θερμίδες την ημέρα"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " θερμίδες την ημέρα"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Βάρος σε κιλά", min: 30, max: 300 }, { id: "height", label: "Ύψος σε εκατοστά", min: 100, max: 250 }, { id: "age", label: "Ηλικία σε χρόνια", min: 10, max: 100 }],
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
sentenceText: "Σας ημερήσια ανάγκη σε θερμίδες (TDEE) είναι σχετικά με " + fmtNum(r.value, 0) + " θερμίδες την ημέρα. Αυτό είναι σας καύση σε ηρεμία του " +
fmtNum(r.bmr, 0) + " θερμίδες ώρες συντελεστής δραστηριότητας του " + r.act + ". Είναι οδηγός μόνο, δεν diet πλάνο."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Ημερήσιες θερμίδες (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Καύση σε ηρεμία (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ημερήσιες θερμίδες " + fmtNum(r.value, 0) + " σε κλίμακα σε 4,000");
renderTable(ctx.breakBody, [
["Καύση σε ηρεμία (BMR)", fmtNum(r.bmr, 0) + " θερμίδες την ημέρα"],
["Συντελεστής δραστηριότητας", String(r.act)],
["Ημερήσιες θερμίδες, TDEE (το αποτέλεσμά σας)", fmtNum(r.value, 0) + " θερμίδες την ημέρα"],
["Σε lose σχετικά με μισό κιλό την εβδομάδα", fmtNum(r.value - 500, 0) + " θερμίδες την ημέρα"],
["Σε κέρδος βάρος αργά", fmtNum(r.value + 500, 0) + " θερμίδες την ημέρα"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0 }, { id: "rate", label: "Ετησίως επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " αυξάνεται σε " + fmtNum(r.value, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") +
" σε " + fmtNum(r.rate, 2) + "% τον χρόνο, ανατοκιζόμενο " + (r.n === 1 ? "μία φορά τον χρόνο" : r.n + " ώρες τον χρόνο") + ", στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Τόκος κερδήθηκε: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Αρχικό ποσό: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τόκος κερδήθηκε " + fmtNum(r.interest, 2) + " από το μελλοντική αξία " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Αρχικό ποσό", fmtNum(r.principal, 2)],
["Τόκος κερδήθηκε", fmtNum(r.interest, 2)],
["Μελλοντική αξία (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
["Effective ετήσιο επιτόκιο", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Ένα του ημερομηνίες δεν είναι πραγματικό ημερολόγιο ημερομηνία. Επιλέξτε και τα δύο ημερομηνίες από το ημερολόγιο κουτιά." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Και τα δύο ημερομηνίες πρέπει να είναι μεταξύ 1900 και 2100. Παρακαλώ επιλέξτε ημερομηνίες μέσα που εύρος." };
}
var g = readNums(v, [{ id: "days", label: "Αριθμός ημερών", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " ημέρα" : " ημέρες"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " ημέρα" : " ημέρες");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " ημέρες πριν από " : fmtNum(r.days, 0) + " ημέρες μετά από ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Υπάρχουν " + betweenText + " μεταξύ " + fmtDateLong(r.start) + " και " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " είναι " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Ημέρες μεταξύ ημερομηνίες: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει " + betweenText + " σε κλίμακα σε ένα χρόνος");
renderTable(ctx.breakBody, [
["Ημέρες μεταξύ δύο ημερομηνίες (το αποτέλεσμά σας)", betweenText],
[fmtNum(r.days, 0) + " ημέρες μετά από " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " ημέρες πριν από " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Τιμή πώλησης είναι " + fmtNum(r.value, 2) + " μετά από αποταμίευση " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% από η τιμή του " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Τιμή πώλησης: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Εξοικονομείτε: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τιμή πώλησης " + fmtNum(r.value, 2) + " από το πλήρης τιμή " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Πλήρης τιμή", fmtNum(r.price, 2)],
["Έκπτωση (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Εξοικονομείτε", fmtNum(r.saved, 2)],
["Τιμή πώλησης (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Πρώτος πάνω αριθμός", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Πρώτος κάτω αριθμός", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Δευτερόλεπτο πάνω αριθμός", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Δευτερόλεπτο κάτω αριθμός", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Κλάσμα δεν μπορεί έχετε μηδέν στο κάτω. Αλλαγή οποιοδήποτε μηδέν κάτω αριθμός σε άλλο αριθμός." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Κλάσματα χρειάζεται σύνολο αριθμοί στο κορυφαίος και κάτω. Πληκτρολογήστε σύνολο αριθμοί, για παράδειγμα 1 για 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Εσείς δεν μπορεί διαιρέστε από κλάσμα αξίζει μηδέν. Αλλαγή δευτερόλεπτο κλάσμα σε ένα αυτό είναι δεν μηδέν." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (σχετικά με " + fmtNum(r.value, 2) + " ως δεκαδικός)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Απάντηση: " + frac;
ctx.legendB.textContent = "Ως δεκαδικός: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει η απάντηση " + frac + " ως μερίδιο του 1");
renderTable(ctx.breakBody, [
["Πρώτος κλάσμα", r.n1 + "/" + r.d1],
["Δευτερόλεπτο κλάσμα", r.n2 + "/" + r.d2],
["Απάντηση ως κλάσμα (το αποτέλεσμά σας)", frac],
["Απάντηση ως δεκαδικός", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("AUD", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("AUD", r.salary) +
", υπολογίστηκε έξω με όχι εκπτώσεις ή συμψηφισμοί διεκδικήθηκε. Την εισφορά Medicare δεν περιλαμβάνεται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Αφορολόγητο όριο: A$18,200";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("AUD", r.value) + " από το μισθός " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("AUD", r.salary)],
["Αφορολόγητο όριο", "A$18,200"],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("AUD", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("AUD", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Σας ομοσπονδιακός φόρος εισοδήματος είναι " + fmtMoney("CAD", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("CAD", r.salary) +
", μετά από βασικό προσωπικό ποσό πίστωση του " + fmtMoney("CAD", r.credit) + ". Επαρχιακός φόρος δεν περιλαμβάνεται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ομοσπονδιακός φόρος εισοδήματος: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Βασικό προσωπικό ποσό: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ομοσπονδιακός φόρος εισοδήματος " + fmtMoney("CAD", r.value) + " από το μισθός " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("CAD", r.salary)],
["Φόρος στο παρενθέσεις, πριν από πιστωτικές μονάδες", fmtMoney("CAD", r.gross)],
["Βασικό προσωπικό ποσό", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Ομοσπονδιακός φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("CAD", r.value)],
["Ομοσπονδιακός φόρος τον μήνα", fmtMoney("CAD", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }, { id: "code", label: "Φορολογικός κωδικός αριθμός", min: 0, max: 9999 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("GBP", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("GBP", r.salary) +
", μετά από προσωπικό αφορολόγητο του " + fmtMoney("GBP", r.pa) + " σε φορολογικός κωδικός " + fmtNum(r.code, 0) + "L. Εθνική ασφάλιση δεν περιλαμβάνεται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Φορολογητέο εισόδημα: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("GBP", r.value) + " από το μισθός " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("GBP", r.salary)],
["Προσωπικό αφορολόγητο", "\u2212" + fmtMoney("GBP", r.pa)],
["Φορολογητέο εισόδημα", fmtMoney("GBP", r.taxable)],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("GBP", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("GBP", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Σας ομοσπονδιακός φόρος εισοδήματος είναι " + fmtMoney("USD", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("USD", r.salary) +
", μετά από " + fmtMoney("USD", r.ded) + " τυπικός έκπτωση. Πολιτειακός φόρος και FICA δεν περιλαμβάνονται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Ομοσπονδιακός φόρος εισοδήματος: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Φορολογητέο εισόδημα: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ομοσπονδιακός φόρος εισοδήματος " + fmtMoney("USD", r.value) + " από το μισθός " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("USD", r.salary)],
["Τυπικός έκπτωση", "\u2212" + fmtMoney("USD", r.ded)],
["Φορολογητέο εισόδημα", fmtMoney("USD", r.taxable)],
["Ομοσπονδιακός φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("USD", r.value)],
["Ομοσπονδιακός φόρος τον μήνα", fmtMoney("USD", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Ονομαστικός ετήσιο επιτόκιο", min: 0, max: 100 }],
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
sentenceText: "Ετησίως απόδοση (APY) είναι " + fmtPct(r.value) + " για ονομαστικός επιτόκιο του " + fmtNum(r.rate, 2) +
"% τον χρόνο ανατοκιζόμενο " + (r.n === 1 ? "μία φορά τον χρόνο" : r.n + " ώρες τον χρόνο") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Ονομαστικός επιτόκιο: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ετησίως απόδοση " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Ονομαστικός ετήσιο επιτόκιο", fmtPct(r.rate)],
["Ώρες ανατοκιζόμενο τον χρόνο", String(r.n)],
["Ετησίως απόδοση, APY (το αποτέλεσμά σας)", fmtPct(r.value)],
["Τι 100 αυξάνεται σε σε ένα χρόνος", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Ποσό δανείου", min: 0 }, { id: "rate", label: "Επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Διάρκεια σε χρόνια", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Σας μηνιαία δόση είναι " + fmtNum(r.value, 2) + " για δάνειο του " + fmtNum(r.loan, 2) +
" για " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + " σε " + fmtNum(r.rate, 2) + "% τον χρόνο, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Συνολικοί τόκοι: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Ποσό που δανειστήκατε: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει συνολικοί τόκοι " + fmtNum(r.interest, 2) + " από το σύνολο πληρωμένος " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Ποσό που δανειστήκατε", fmtNum(r.loan, 2)],
["Μηνιαία δόση (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
["Συνολικοί τόκοι", fmtNum(r.interest, 2)],
["Σύνολο πληρωμένος για " + fmtNum(r.years, 0) + " χρόνια", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Ποσό δανείου", min: 0 }, { id: "rate", label: "Επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Διάρκεια σε χρόνια", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Σας μηνιαία δόση είναι " + fmtMoney(cur, r.value) + " για δάνειο του " + fmtMoney(cur, r.loan) +
" για " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + " σε " + fmtNum(r.rate, 2) + "% τον χρόνο."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Συνολικοί τόκοι: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει συνολικοί τόκοι " + fmtMoney(cur, r.interest) + " από το σύνολο πληρωμένος " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Ποσό δανείου", fmtMoney(cur, r.loan)],
["Μηνιαία δόση (το αποτέλεσμά σας)", fmtMoney(cur, r.value)],
["Συνολικοί τόκοι", fmtMoney(cur, r.interest)],
["Σύνολο πληρωμένος για " + fmtNum(r.years, 0) + " χρόνια", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " αύξηση" : (r.value < 0 ? " μείωση" : " όχι αλλαγή");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "αύξηση" : (r.value < 0 ? "μείωση" : "όχι αλλαγή");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Από " + fmtNum(r.a, 2) + " σε " + fmtNum(r.b, 2) + " είναι " + word + " του " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Νέος τιμή: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Μετρημένο έναντι μεγαλύτερο του δύο τιμές";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει νέος τιμή " + fmtNum(r.b, 2) + " έναντι παλιός τιμή " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Παλιός τιμή", fmtNum(r.a, 2)],
["Νέος τιμή", fmtNum(r.b, 2)],
["Διαφορά (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Αλλαγή (το αποτέλεσμά σας)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% του " + fmtNum(r.b, 2) + " είναι " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Το αποτέλεσμά σας: " + fmtNum(part, 2);
ctx.legendB.textContent = "Υπόλοιπο: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει " + fmtNum(part, 2) + " από " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% του " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% του " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% του " + fmtNum(r.b, 2) + " (το αποτέλεσμά σας)", fmtNum(part, 2)],
["Τι απομένει (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Σύνολο αριθμός", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Τρέχων αποταμίευση", min: 0 }, { id: "monthly", label: "Μηνιαία αποταμίευση", min: 0 }, { id: "rate", label: "Ετήσια ανάπτυξη επιτόκιο εσείς expect", min: 0, max: 100 }, { id: "years", label: "Χρόνια μέχρι συνταξιοδότηση", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Σας αποταμίευση θα μπορούσε είναι αξίζει " + fmtNum(r.value, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") +
" αν αυτοί αυξάνονται σε " + fmtNum(r.rate, 2) + "% τον χρόνο και εξοικονομείτε " + fmtNum(r.monthly, 2) +
" τον μήνα, στο δικό σας νόμισμα. Ρυθμός ανάπτυξης είναι δική σας υπόθεση, δεν υπόσχεση."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Ανάπτυξη: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Τι πληρώνετε σε: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ανάπτυξη " + fmtNum(r.growth, 2) + " από το προβλεπόμενο αποθεματικό " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Τρέχων αποταμίευση", fmtNum(r.current, 2)],
["Μηνιαία αποταμίευση", fmtNum(r.monthly, 2)],
["Σύνολο πληρώνετε σε", fmtNum(r.paid, 2)],
["Ανάπτυξη σε " + fmtNum(r.rate, 2) + "% τον χρόνο", fmtNum(r.growth, 2)],
["Προβλεπόμενο αποθεματικό (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }, { id: "hours", label: "Ώρες ανά εβδομάδα", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Εβδομάδες υπολογίστηκε τον χρόνο", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Σας ωριαία αμοιβή είναι " + fmtNum(r.value, 2) + " για ετησίως μισθός του " + fmtNum(r.salary, 2) +
" σε " + fmtNum(r.hours, 0) + " ώρες την εβδομάδα για " + fmtNum(r.weeks, 0) + " εβδομάδες τον χρόνο, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Ωριαία αμοιβή: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Ώρες τον χρόνο: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ωριαία αμοιβή " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Ετησίως μισθός", fmtNum(r.salary, 2)],
["Ώρες ανά εβδομάδα", fmtNum(r.hours, 0)],
["Εβδομάδες τον χρόνο", fmtNum(r.weeks, 0)],
["Ώρες τον χρόνο", fmtNum(r.hoursYear, 0)],
["Ωριαία αμοιβή (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Τιμή πριν από φόρος", min: 0 }, { id: "rate", label: "Φόρος πωλήσεων επιτόκιο", min: 0, max: 100 }],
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
sentenceText: "Το σύνολο σε αμοιβή είναι " + fmtNum(r.value, 2) + ": η τιμή του " + fmtNum(r.price, 2) + " συν φόρος πωλήσεων του " +
fmtNum(r.tax, 2) + " σε " + fmtNum(r.rate, 2) + "%, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Φόρος πωλήσεων: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Τιμή πριν από φόρος: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος πωλήσεων " + fmtNum(r.tax, 2) + " από το σύνολο " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Τιμή πριν από φόρος", fmtNum(r.price, 2)],
["Φόρος πωλήσεων επιτόκιο", fmtNum(r.rate, 2) + "%"],
["Φόρος πωλήσεων", fmtNum(r.tax, 2)],
["Σύνολο σε αμοιβή (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Στόχος ποσό", min: 0, allowZero: false }, { id: "years", label: "Χρόνια σε αποταμιεύστε", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Ετησίως επιτόκιο", min: 0, max: 100 }],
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
sentenceText: "Αποταμιεύστε " + fmtNum(r.value, 2) + " τον μήνα για " + fmtNum(r.months, 0) + " μήνες σε φτάνουν " +
fmtNum(r.target, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + " σε " + fmtNum(r.rate, 2) + "% τον χρόνο, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Πληρώνετε σε: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Τόκος προσθέτει: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τι πληρώνετε σε " + fmtNum(r.paid, 2) + " από το στόχος " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Στόχος ποσό", fmtNum(r.target, 2)],
["Μηνιαία αποταμίευση (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
["Μήνες του αποταμίευση", fmtNum(r.months, 0)],
["Σύνολο πληρώνετε σε", fmtNum(r.paid, 2)],
["Τόκος κερδήθηκε στο τρόπος", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Που άθροισμα είναι επίσης μακρύς. Κρατήστε αυτό κάτω από 200 χαρακτήρες." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Που άθροισμα δεν μπορεί να είναι υπολογίστηκε έξω: " + (e && e.message ? e.message : "ελέγξτε παρενθέσεις και σύμβολα.") + " Γωνίες είναι σε μοίρες, και % σημαίνει τοις εκατό (50% είναι 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Που άθροισμα είναι επίσης μεγάλο σε δείξτε ως αριθμός. Δοκιμάστε μικρότερο αριθμοί." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Γωνίες είναι σε μοίρες, και το απάντηση είναι στρογγυλοποιημένο προς τα πάνω (half-up) σε 10 δεκαδικά ψηφία."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Απάντηση: " + fmtSci(r.value);
ctx.legendB.textContent = "Άθροισμα: " + r.expr;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει η απάντηση " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Απάντηση (το αποτέλεσμά σας)", fmtSci(r.value)],
["Απάντηση σε 2 δεκαδικά ψηφία", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0 }, { id: "rate", label: "Ετησίως επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Το σύνολο είναι " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " συν " + fmtNum(r.interest, 2) +
" του απλός τόκος σε " + fmtNum(r.rate, 2) + "% τον χρόνο για " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + ", στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Τόκος κερδήθηκε: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Αρχικό ποσό: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τόκος " + fmtNum(r.interest, 2) + " από το σύνολο " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Αρχικό ποσό", fmtNum(r.principal, 2)],
["Απλός τόκος", fmtNum(r.interest, 2)],
["Σύνολο ποσό (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Τυπική απόκλιση ανάγκες τουλάχιστον δύο αριθμοί. Πληκτρολογήστε δύο ή περισσότερο αριθμοί, separated από commas." };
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
sentenceText: "Η τυπική απόκλιση του σας " + r.nums.length + " αριθμοί είναι " + fmtNum(r.value, 4) +
" (πληθυσμός τυπική απόκλιση, υπολογίζεται από η μέση τιμή του " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Τυπική απόκλιση: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Μέση τιμή: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει η τυπική απόκλιση " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Πόσα αριθμοί", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Τυπική απόκλιση (το αποτέλεσμά σας)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("AUD", r.value) + " τον χρόνο (" + fmtMoney("AUD", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("AUD", r.salary) + " μετά από φόρος εισοδήματος και το εισφορά Medicare. Σας εργοδότης επίσης πληρώνει " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Φόρος και εισφορά αφαιρείται: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("AUD", r.value) + " από το μισθός " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("AUD", r.salary)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("AUD", r.tax)],
["Εισφορά Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("AUD", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("AUD", r.monthly)],
["Συνταξιοδοτικό πληρωμένος από σας εργοδότης (12%, σε κορυφαίος)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("CAD", r.value) + " τον χρόνο (" + fmtMoney("CAD", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("CAD", r.salary) + " μετά από ομοσπονδιακός φόρος εισοδήματος, CPP και EI. Επαρχιακός φόρος δεν περιλαμβάνεται, και Κεμπέκ δεν είναι καλυμμένο."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Ομοσπονδιακός φόρος, CPP και EI αφαιρείται: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("CAD", r.value) + " από το μισθός " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("CAD", r.salary)],
["Ομοσπονδιακός φόρος εισοδήματος", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (δευτερόλεπτο additional contribution)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Απασχόληση ασφάλιση (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("CAD", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }, { id: "code", label: "Φορολογικός κωδικός αριθμός", min: 0, max: 9999 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("GBP", r.value) + " τον χρόνο (" + fmtMoney("GBP", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("GBP", r.salary) + " μετά από φόρος εισοδήματος και εθνική ασφάλιση, σε φορολογικός κωδικός " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Φόρος και εθνική ασφάλιση αφαιρείται: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("GBP", r.value) + " από το μισθός " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("GBP", r.salary)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("GBP", r.tax)],
["Εθνική ασφάλιση (τάξη 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("GBP", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("USD", r.value) + " τον χρόνο (" + fmtMoney("USD", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("USD", r.salary) + " μετά από ομοσπονδιακός φόρος εισοδήματος και FICA. Πολιτειακός φόρος δεν περιλαμβάνεται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Φόρος και FICA αφαιρείται: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("USD", r.value) + " από το μισθός " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("USD", r.salary)],
["Ομοσπονδιακός φόρος εισοδήματος", "\u2212" + fmtMoney("USD", r.fed)],
["Κοινωνικός ασφάλεια (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% συν επιπλέον 0.9% αν αυτό ισχύει)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("USD", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Ένα του ώρες δεν είναι valid. Ώρες εκτέλεση 0 σε 23 και λεπτά εκτέλεση 0 σε 59." };
var g = readNums(v, [{ id: "hours", label: "Ώρες σε προσθέστε ή αφαιρέστε", min: 0, max: 23 }, { id: "minutes", label: "Λεπτά σε προσθέστε ή αφαιρέστε", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "μείον " : "συν ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Η ώρα μεταξύ " + fmtClock(r.start) + " και " + fmtClock(r.end) + " είναι " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " είναι " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Ώρα μεταξύ δύο ώρες: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει " + durText + " από πλήρης ημέρα");
renderTable(ctx.breakBody, [
["Ώρα μεταξύ δύο ώρες (το αποτέλεσμά σας)", durText],
[fmtClock(r.start) + " συν " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " μείον " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Σύνολο λογαριασμού", min: 0 }, { id: "tip", label: "Φιλοδώρημα τοις εκατό", min: 0, max: 100 }, { id: "people", label: "Αριθμός του άνθρωποι", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Κάθε του " + fmtNum(r.people, 0) + " άνθρωποι πληρώνει " + fmtNum(r.value, 2) + ": ο λογαριασμός του " + fmtNum(r.bill, 2) +
" συν φιλοδώρημα του " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) είναι " + fmtNum(r.total, 2) + " συνολικά, στο δικό σας νόμισμα."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Κάθε άτομο πληρώνει: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Φιλοδώρημα: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φιλοδώρημα " + fmtNum(r.tipAmt, 2) + " από το σύνολο " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Φιλοδώρημα (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Σύνολο σε αμοιβή", fmtNum(r.total, 2)],
["Αριθμός του άνθρωποι", fmtNum(r.people, 0)],
["Κάθε άτομο πληρώνει (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
["Φιλοδώρημα ανά άτομο", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "ΦΠΑ επιτόκιο", min: 0, max: 100 }],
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
? "Η τιμή χωρίς ΦΠΑ είναι " + fmtNum(r.net, 2) + ": ΦΠΑ μέσα " + fmtNum(r.gross, 2) + " σε " + fmtNum(r.rate, 2) + "% είναι " + fmtNum(r.vat, 2) + "."
: "Η τιμή με ΦΠΑ είναι " + fmtNum(r.gross, 2) + ": ΦΠΑ του " + fmtNum(r.vat, 2) + " σε " + fmtNum(r.rate, 2) + "% σε " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "ΦΠΑ: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Καθαρός τιμή: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ΦΠΑ " + fmtNum(r.vat, 2) + " από το μικτός τιμή " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Καθαρός τιμή (χωρίς ΦΠΑ)", fmtNum(r.net, 2)],
["ΦΠΑ σε " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Μικτός τιμή (με ΦΠΑ)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " είναι " + fmtPct(r.value) + " του " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Μέρος: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Υπόλοιπο του σύνολο: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει " + fmtNum(r.a, 2) + " ως " + fmtPct(r.value) + " του " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Σύνολο αριθμός", fmtNum(r.b, 2)],
["Μερίδιο (το αποτέλεσμά σας)", fmtPct(r.value)],
["Υπόλοιπο του σύνολο (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Αριθμός μετοχών", min: 0, allowZero: false }, { id: "price", label: "Τιμή μετοχής", min: 0, allowZero: false }, { id: "div", label: "Ετήσιο μέρισμα ανά μετοχή", min: 0 }, { id: "divgrowth", label: "Αύξηση μερίσματος τον χρόνο", min: -90, max: 100 }, { id: "pricegrowth", label: "Αύξηση τιμής μετοχής τον χρόνο", min: -90, max: 100 }, { id: "years", label: "Έτη", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Συντελεστής φόρου μερίσματος", min: 0, max: 100 }],
          "Πληκτρολογήστε τις μετοχές, την τιμή, το μέρισμα και τα έτη και η προβολή εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "Τα «Έτη» πρέπει να είναι ακέραιος αριθμός ετών, επειδή τα μερίσματα εδώ πληρώνονται μία φορά τον χρόνο. Εισαγάγετε ακέραιο αριθμό." };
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
          sentenceText: fmtNum(r.startShares, 2) + " μετοχές που αγοράστηκαν για " + fmtNum(r.startValue, 2) + " θα μπορούσαν να αξίζουν " + fmtNum(r.value, 2) +
            " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνο", "χρόνια") + ", πληρώνοντας " + fmtNum(r.totalDiv, 2) +
            " σε μερίσματα μετά τον φόρο στην πορεία, στο δικό σας νόμισμα. Τα μερίσματα και οι τιμές είναι δικές σας υποθέσεις, όχι υπόσχεση."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Αύξηση αξίας: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Αρχική αξία: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει αύξηση αξίας " + fmtNum(growth, 2) + " από την τελική αξία " + fmtNum(r.value, 2));
        var rows = [
          ["Αρχική αξία (" + fmtNum(r.startShares, 2) + " μετοχές στα " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Συνολικά μερίσματα που ελήφθησαν (μετά τον φόρο)", fmtNum(r.totalDiv, 2)],
          ["Μετοχές στο τέλος", fmtNum(r.endShares, 2)],
          ["Τιμή μετοχής στο τέλος", fmtNum(r.endPrice, 2)],
          ["Τελική αξία χαρτοφυλακίου (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
          ["Εισόδημα από μερίσματα στο τελευταίο έτος (πριν τον φόρο)", fmtNum(r.finalYearDiv, 2)],
          ["Απόδοση επί του κόστους (μέρισμα τελευταίου έτους ÷ αρχική αξία)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Μέρισμα έτους " + row.year + " (μετά τον φόρο)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Ετήσιο μέρισμα ανά μετοχή", min: 0 }, { id: "price", label: "Τιμή μετοχής", min: 0, allowZero: false }],
          "Πληκτρολογήστε το ετήσιο μέρισμα ανά μετοχή και την τιμή της μετοχής και η απόδοση εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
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
          sentenceText: "Ένα μέρισμα " + fmtNum(r.div, 2) + " τον χρόνο σε μια μετοχή με τιμή " + fmtNum(r.price, 2) +
            " είναι απόδοση μερίσματος " + fmtPct(r.value) + ". Εκατό μετοχές θα πλήρωναν " + fmtNum(r.yearly100, 2) +
            " τον χρόνο, περίπου " + fmtNum(r.monthly100, 2) + " τον μήνα, στο δικό σας νόμισμα."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Απόδοση μερίσματος: " + fmtPct(r.value);
        ctx.legendB.textContent = "Τιμή μετοχής: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει απόδοση μερίσματος " + fmtPct(r.value) + " σε κλίμακα έως 10%");
        var rows = [
          ["Ετήσιο μέρισμα ανά μετοχή", fmtNum(r.div, 2)],
          ["Τιμή μετοχής", fmtNum(r.price, 2)],
          ["Απόδοση μερίσματος (το αποτέλεσμά σας)", fmtPct(r.value)],
          ["Ετήσιο μέρισμα από 100 μετοχές", fmtNum(r.yearly100, 2)],
          ["Μέσο μηνιαίο εισόδημα από 100 μετοχές", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Μέρισμα ανά μετοχή που χρειάζεται για απόδοση " + target + "% σε αυτή την τιμή", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Ποσό μερίσματος", min: 0, allowZero: false }],
          "Πληκτρολογήστε το ποσό του μερίσματος και επιλέξτε τη χώρα και τους συντελεστές, και ο φόρος εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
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
            sentenceText: "Ο ομοσπονδιακός φόρος των ΗΠΑ σε μέρισμα " + fmtNum(r.amount, 2) + " " + (r.qualified ? "επιλέξιμο" : "μη επιλέξιμο") +
              " με συντελεστή " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", συν τον φόρο εισοδήματος από επενδύσεις (NIIT) 3,8%," : "") +
              " είναι " + fmtNum(r.tax, 2) + ", αφήνοντας " + fmtNum(r.after, 2) + " μετά τον φόρο, σε δολάρια ΗΠΑ. Ο φόρος πολιτείας δεν περιλαμβάνεται."
          });
          rows = [
            ["Ποσό μερίσματος", fmtNum(r.amount, 2)],
            ["Τύπος μερίσματος", r.qualified ? "Επιλέξιμο" : "Μη επιλέξιμο"],
            ["Ομοσπονδιακός συντελεστής που επιλέξατε", fmtPct(r.rate)],
            ["Ομοσπονδιακός φόρος με αυτόν τον συντελεστή", fmtNum(r.amount * r.rate / 100, 2)],
            ["Φόρος εισοδήματος από επενδύσεις (NIIT) (3,8%)", fmtNum(r.niit, 2)],
            ["Συνολικός ομοσπονδιακός φόρος (το αποτέλεσμά σας)", fmtNum(r.tax, 2)],
            ["Μέρισμα που απομένει μετά τον φόρο", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Ο καναδικός ομοσπονδιακός φόρος σε μέρισμα " + fmtNum(r.amount, 2) + " " + (r.eligible ? "επιλέξιμο" : "μη επιλέξιμο") +
              " με ομοσπονδιακό οριακό συντελεστή " + fmtNum(r.crate, 2) + "% είναι " + fmtNum(r.tax, 2) +
              " μετά την ομοσπονδιακή έκπτωση φόρου μερισμάτων, αφήνοντας " + fmtNum(r.after, 2) + " μετά τον ομοσπονδιακό φόρο, σε καναδικά δολάρια. Ο επαρχιακός φόρος και η επαρχιακή έκπτωση δεν περιλαμβάνονται."
          });
          rows = [
            ["Ποσό μερίσματος", fmtNum(r.amount, 2)],
            ["Τύπος μερίσματος", r.eligible ? "Επιλέξιμο" : "Μη επιλέξιμο"],
            ["Ποσό μετά την προσαύξηση (φορολογητέο)", fmtNum(r.taxable, 2)],
            ["Ομοσπονδιακός φόρος πριν την έκπτωση", fmtNum(r.fed, 2)],
            ["Ομοσπονδιακή έκπτωση φόρου μερισμάτων", "−" + fmtNum(r.credit, 2)],
            ["Καθαρός ομοσπονδιακός φόρος (το αποτέλεσμά σας)", fmtNum(r.tax, 2)],
            ["Μέρισμα που απομένει μετά τον ομοσπονδιακό φόρο", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Φόρος: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Σας απομένουν: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει φόρο " + fmtNum(r.tax, 2) + " από το μέρισμα " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Τιμή σκάφους", min: 0, allowZero: false },
          { id: "down", label: "Προκαταβολή", min: 0 },
          { id: "years", label: "Διάρκεια δανείου (έτη)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Επιτόκιο (APR)", min: 0, max: 40 }
        ], "Πληκτρολογήστε την τιμή του σκάφους, την προκαταβολή, τη διάρκεια και το επιτόκιο και η μηνιαία δόση εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "Η «Διάρκεια δανείου (έτη)» πρέπει να είναι ακέραιος αριθμός ετών, όπως 5 ή 10. Εισαγάγετε ακέραιο αριθμό." };
        if (down >= price) return { state: "invalid", message: "Η προκαταβολή πρέπει να είναι μικρότερη από την τιμή του σκάφους, αλλιώς δεν μένει τίποτα για δανεισμό. Εισαγάγετε μικρότερη προκαταβολή." };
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
          sentenceText: "Ο δανεισμός " + fmtNum(r.loan, 2) + " για " + r.years + pluralWord(r.years, " έτος", " έτη") + " με " + fmtNum(r.apr, 2) + "% κοστίζει " + fmtNum(r.value, 2) + " τον μήνα. Μόνο ο τόκος φτάνει τα " + fmtNum(r.totalInterest, 2) + ", οπότε το σκάφος κοστίζει " + fmtNum(r.totalCost, 2) + " συνολικά, συμπεριλαμβανομένης της προκαταβολής σας."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Τόκος: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Δάνειο που αποπληρώνεται: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει ότι ο τόκος είναι το " + fmtNum(ipct, 1) + " τοις εκατό όσων πληρώνετε στον δανειστή");
        var rows = [
          ["Τιμή σκάφους", fmtNum(r.price, 2)],
          ["Προκαταβολή", fmtNum(r.down, 2)],
          ["Ποσό δανεισμού", fmtNum(r.loan, 2)],
          ["Μηνιαία δόση (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
          ["Συνολικός τόκος στο δάνειο", fmtNum(r.totalInterest, 2)],
          ["Σύνολο όλων των δόσεων", fmtNum(r.totalPayments, 2)],
          ["Συνολικό κόστος με την προκαταβολή", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Υπόλοιπο μετά το έτος " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Ποσό αγοράς", min: 0, allowZero: false },
          { id: "rate", label: "Επιτόκιο", min: 0, max: 20 },
          { id: "years", label: "Έτη διακράτησης", min: 0, allowZero: false, max: 30 }
        ], "Διαλέξτε σειρά, πληκτρολογήστε το ποσό, το επιτόκιο και πόσο διακρατείται το ομόλογο και η αξία εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "Τα «Έτη διακράτησης» πρέπει να είναι σε ακέραια εξάμηνα (0,5, 1, 1,5, 2 …) επειδή ο τόκος των αποταμιευτικών ομολόγων προστίθεται κάθε έξι μήνες. Προσαρμόστε τα." };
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
        var sentence = "Ένα ομόλογο " + name + " αξίας " + fmtNum(r.amount, 2) + " με απόδοση " + fmtNum(r.rate, 2) + "% θα άξιζε " + fmtNum(r.value, 2) + " μετά από " + fmtSci(r.years) + pluralWord(r.years, " έτος", " έτη") + " — " + fmtNum(r.interest, 2) + " από αυτό είναι τόκος.";
        if (r.guaranteed) sentence += " Το ποσό χρησιμοποιεί την εγγύηση του Υπουργείου Οικονομικών ότι ένα ομόλογο Series EE αξίζει τουλάχιστον το διπλάσιο της τιμής αγοράς του στα 20 έτη, επειδή το επιτόκιο από μόνο του δεν φτάνει εκεί.";
        if (r.penalty > 0) sentence += " Η εξαργύρωση πριν τα 5 έτη θα έχανε τον τόκο των τελευταίων 3 μηνών, δίνοντας " + fmtNum(r.redeem, 2) + " αντί γι' αυτό.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Τόκος που κερδήθηκε: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Βάλατε: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει ότι ο τόκος είναι το " + fmtNum(ipct, 1) + " τοις εκατό της αξίας του ομολόγου");
        var rows = [
          ["Σειρά ομολόγου", name],
          ["Ποσό αγοράς", fmtNum(r.amount, 2)],
          ["Επιτόκιο που χρησιμοποιήθηκε", fmtNum(r.rate, 2) + "%"],
          ["Έτη διακράτησης", fmtSci(r.years)],
          ["Τόκος που κερδήθηκε", fmtNum(r.interest, 2)],
          ["Τρέχουσα αξία (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Εφαρμόστηκε η εγγύηση διπλασιασμού στα 20 έτη", "Ναι — η αξία ανυψώθηκε σε " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Αξία αν εξαργυρωθεί σήμερα (χάνεται τόκος 3 μηνών)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Τιμή κατοικίας", min: 0, allowZero: false },
          { id: "down", label: "Προκαταβολή", min: 0 },
          { id: "income", label: "Εισόδημα αυτοαπασχόλησης (μέσος όρος 2 ετών)", min: 0, allowZero: false },
          { id: "debts", label: "Μηνιαία χρέη", min: 0 },
          { id: "rate", label: "Επιτόκιο", min: 0, max: 30 },
          { id: "years", label: "Διάρκεια δανείου (έτη)", min: 0, allowZero: false, max: 40 }
        ], "Πληκτρολογήστε την τιμή κατοικίας, την προκαταβολή, το μέσο εισόδημα αυτοαπασχόλησής σας, τα χρέη, το επιτόκιο και τη διάρκεια και η δόση και οι αναλογίες εμφανίζονται εδώ — χωρίς κουμπί για πάτημα.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "Η «Διάρκεια δανείου (έτη)» πρέπει να είναι ακέραιος αριθμός ετών, όπως 15 ή 30. Εισαγάγετε ακέραιο αριθμό." };
        if (down >= price) return { state: "invalid", message: "Η προκαταβολή πρέπει να είναι μικρότερη από την τιμή κατοικίας, αλλιώς δεν μένει τίποτα για δανεισμό. Εισαγάγετε μικρότερη προκαταβολή." };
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
          ? "Αυτή η δόση βρίσκεται εντός της καθοδήγησης 28/43 που χρησιμοποιούν συνήθως οι δανειστές."
          : "Αυτή η δόση είναι πάνω από την καθοδήγηση 28/43 που χρησιμοποιούν συνήθως οι δανειστές — με αυτά τα νούμερα η μεγαλύτερη δόση εντός της καθοδήγησης είναι " + fmtNum(r.maxPmt, 2) + ", που στηρίζει κατοικία γύρω στα " + fmtNum(r.maxPrice, 2) + " με την προκαταβολή σας.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Η δόση για " + fmtNum(r.loan, 2) + " με " + fmtNum(r.rate, 2) + "% για " + r.years + " έτη είναι " + fmtNum(r.value, 2) + " τον μήνα. Έναντι μέσου μηνιαίου εισοδήματος " + fmtNum(r.mi, 2) + " αυτό είναι μπροστινή αναλογία " + fmtNum(r.front, 2) + "% και πίσω αναλογία " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Πίσω αναλογία: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Συνήθες όριο καθοδήγησης: 43%";
        ctx.bar.setAttribute("aria-label", "Μπάρα που δείχνει την πίσω αναλογία " + fmtNum(r.back, 2) + " τοις εκατό έναντι του ορίου καθοδήγησης 43 τοις εκατό");
        renderTable(ctx.breakBody, [
          ["Τιμή κατοικίας", fmtNum(r.price, 2)],
          ["Προκαταβολή", fmtNum(r.down, 2)],
          ["Ποσό δανεισμού", fmtNum(r.loan, 2)],
          ["Μηνιαία δόση (το αποτέλεσμά σας)", fmtNum(r.value, 2)],
          ["Μέσο μηνιαίο εισόδημα (μέσος όρος 2 ετών \u00F7 12)", fmtNum(r.mi, 2)],
          ["Μπροστινή αναλογία (μόνο η δόση)", fmtNum(r.front, 2) + "%"],
          ["Πίσω αναλογία (δόση + χρέη)", fmtNum(r.back, 2) + "%"],
          ["Μεγαλύτερη δόση εντός της καθοδήγησης 28/43", fmtNum(r.maxPmt, 2)],
          ["Ακριβότερη κατοικία εντός της καθοδήγησης (με την προκαταβολή σας)", fmtNum(r.maxPrice, 2)],
          ["Εντός της καθοδήγησης 28/43;", r.within ? "Ναι" : "Όχι"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Πληκτρολογήστε μια παράσταση παραπάνω — για παράδειγμα 36/48, 7/4, 12:18 ή 2x+3x — και η απλοποιημένη μορφή εμφανίζεται εδώ. Διαλέξτε πρώτα τι είδους παράσταση είναι." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι κλάσμα που μπορεί να διαβάσει αυτό το εργαλείο. Χρησιμοποιήστε τη μορφή πάνω/κάτω με ακέραιους αριθμούς, όπως 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Το κάτω μέρος ενός κλάσματος δεν μπορεί να είναι 0 — η διαίρεση με το μηδέν δεν έχει απάντηση. Αλλάξτε τον κάτω αριθμό." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Ο μέγιστος κοινός διαιρέτης του " + Math.abs(num) + " και του " + den + " είναι " + d + ".");
          if (d > 1) steps.push("Διαιρέστε πάνω και κάτω με " + d + ": " + num + " \u00F7 " + d + " = " + rn + " και " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Πάνω και κάτω δεν μοιράζονται κοινό παράγοντα μεγαλύτερο του 1, οπότε το κλάσμα είναι ήδη στους χαμηλότερους όρους.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Κλάσμα";
          } else {
            kindLabel = "Μικτός αριθμός";
            if (rd === 1) { result = String(rn); steps.push("Το κάτω μέρος διαιρεί το πάνω ακριβώς, οπότε η απάντηση είναι ο ακέραιος αριθμός " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Το πάνω μέρος είναι μικρότερο από το κάτω, οπότε μένει γνήσιο κλάσμα: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Διαιρέστε το " + rn + " με το " + rd + ": αυτό είναι " + whole + " ακέραιο με υπόλοιπο " + rem + ", δίνοντας τον μικτό αριθμό " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι αναλογία που μπορεί να διαβάσει αυτό το εργαλείο. Χρησιμοποιήστε τη μορφή a:b, όπως 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι αναλογία που μπορεί να διαβάσει αυτό το εργαλείο. Και οι δύο πλευρές του a:b πρέπει να είναι αριθμοί, όπως 12:18." };
          if (b === 0) return { state: "invalid", message: "Ο δεύτερος αριθμός μιας αναλογίας δεν μπορεί να είναι 0. Αλλάξτε τον." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Αυτό το εργαλείο αναλογίας δουλεύει με θετικούς αριθμούς. Αφαιρέστε το πρόσημο πλην." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Πολλαπλασιάστε και τις δύο πλευρές με " + scale + " για να φύγουν τα δεκαδικά: " + ai + ":" + bi + ".");
          steps.push("Ο μέγιστος κοινός διαιρέτης του " + ai + " και του " + bi + " είναι " + g2 + ".");
          if (g2 > 1) steps.push("Διαιρέστε και τις δύο πλευρές με " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " και " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Αναλογία";
        } else {
          kindLabel = "Άλγεβρα";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι αλγεβρικό κλάσμα που μπορεί να διαβάσει αυτό το εργαλείο. Χρησιμοποιήστε τη μορφή 6x/9 — ένας όρος πάνω από ακέραιο αριθμό." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Το κάτω μέρος ενός κλάσματος δεν μπορεί να είναι 0. Αλλάξτε το." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Αυτό το εργαλείο απλοποιεί συντελεστές ακέραιων αριθμών. Χρησιμοποιήστε ακέραιο αριθμό μπροστά από τη μεταβλητή." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Ο μέγιστος κοινός διαιρέτης του " + ci + " και του " + dn + " είναι " + gg + ".");
            if (gg > 1) steps.push("Διαιρέστε τον συντελεστή και το κάτω μέρος με " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " και " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι παράσταση που μπορεί να διαβάσει αυτό το εργαλείο. Χρησιμοποιήστε όρους όπως 2x+3x ή 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201D δεν είναι παράσταση που μπορεί να διαβάσει αυτό το εργαλείο. Χρησιμοποιήστε απλούς όρους όπως 2x+3x, 10x-4x ή 3x+2y — μία μεταβλητή ανά όρο, χωρίς παρενθέσεις ή δυνάμεις." };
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
            steps.push("Ομαδοποιήστε τους όμοιους όρους — όρους με ακριβώς το ίδιο μεταβλητό μέρος.");
            steps.push("Προσθέστε τους συντελεστές μέσα σε κάθε ομάδα και κρατήστε το μεταβλητό μέρος αμετάβλητο.");
            if (keys.length < combined) steps.push("Οι ομάδες που αθροίζονται στο μηδέν εξαφανίζονται εντελώς.");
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
          sentenceText: "Το " + r.typed + " απλοποιείται σε " + r.result + ". Τα βήματα παρακάτω δείχνουν ακριβώς πώς φτάνει εκεί — τίποτα δεν στρογγυλοποιείται ή κρύβεται."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Απλοποιημένο: " + r.result;
        ctx.legendB.textContent = "Πληκτρολογήσατε: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Μπάρα για το απλοποιημένο αποτέλεσμα " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Βήμα " + (ix + 1), s]; });
        rows.push([r.kindLabel + " στους χαμηλότερους όρους (το αποτέλεσμά σας)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0 }, { id: "contribution", label: "Ετήσια εισφορά", min: 0 }, { id: "years", label: "Χρόνια", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Υποτιθέμενη ετήσια απόδοση δείκτη", min: -100, max: 100 }, { id: "cap", label: "Ανώτατο όριο", min: 0, max: 100 }, { id: "floor", label: "Κατώτατο όριο", min: 0, max: 100 }, { id: "participation", label: "Ποσοστό συμμετοχής", min: 0, max: 1000 }],
          "Πληκτρολογήστε το αρχικό ποσό, την ετήσια εισφορά, τα χρόνια και τους κανόνες πίστωσης και η ενδεικτική αξία εμφανίζεται εδώ \u2014 χωρίς κουμπί.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Το κατώτατο όριο δεν μπορεί να είναι πάνω από το ανώτατο όριο. Χαμηλώστε το κατώτατο όριο ή αυξήστε το ανώτατο όριο και η απεικόνιση εμφανίζεται εδώ." };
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
          sentenceText: "Με πιστωμένο επιτόκιο " + fmtPct(r.credited) + " τον χρόνο, " + fmtNum(r.principal, 2) + " συν " + fmtNum(r.contrib, 2) +
            " τον χρόνο αυξάνεται σε " + fmtNum(r.value, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνος", "χρόνια") +
            ". Αυτή είναι μια απεικόνιση του πώς λειτουργεί η πίστωση δείκτη \u2014 όχι προσφορά συμβολαίου και όχι ασφαλιστική συμβουλή."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Πιστωμένη ανάπτυξη: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Χρήματα που βάλατε: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει πιστωμένη ανάπτυξη " + fmtNum(r.growth, 2) + " από την τελική αξία " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Αρχικό ποσό", fmtNum(r.principal, 2)],
          ["Εισφορές που προστέθηκαν", fmtNum(r.paidIn - r.principal, 2)],
          ["Σύνολο που βάλατε", fmtNum(r.paidIn, 2)],
          ["Πιστωμένη ανάπτυξη", fmtNum(r.growth, 2)],
          ["Πιστωμένο επιτόκιο κάθε χρόνο", fmtPct(r.credited)],
          ["Τελική αξία (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Πληκτρολογήστε το ποσό-στόχο και τα στοιχεία που γνωρίζετε, επιλέξτε τι θα λυθεί και το στοιχείο που λείπει εμφανίζεται εδώ \u2014 χωρίς κουμπί.";
        var gF = readNums(v, [{ id: "futureValue", label: "Μελλοντική αξία-στόχος", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Ετήσιο επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Χρόνια", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0, allowZero: false }, { id: "years", label: "Χρόνια", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0, allowZero: false }, { id: "rate", label: "Ετήσιο επιτόκιο", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Με μηδενικό επιτόκιο τα χρήματα δεν αυξάνονται ποτέ, οπότε ο χρόνος δεν μπορεί να υπολογιστεί. Εισαγάγετε επιτόκιο πάνω από το μηδέν." };
        if (fv <= p) return { state: "invalid", message: "Ο στόχος δεν είναι πάνω από το αρχικό ποσό, οπότε δεν υπάρχει χρόνος ανάπτυξης για υπολογισμό. Εισαγάγετε στόχο πάνω από το αρχικό ποσό." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "μία φορά τον χρόνο" : r.n + " φορές τον χρόνο";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Για να φτάσετε " + fmtNum(r.fv, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνος", "χρόνια") + " με " + fmtPct(r.rate) +
            " a year,, ανατοκιζόμενο " + nText + ", πρέπει να ξεκινήσετε με " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " αυξάνεται σε " + fmtNum(r.fv, 2) + " σε " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνος", "χρόνια") +
            " μόνο αν το ετήσιο επιτόκιο είναι " + fmtPct(r.rate) + ",, ανατοκιζόμενο " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " χρειάζεται " + fmtNum(r.years, 2) + " χρόνια για να αυξηθεί σε " + fmtNum(r.fv, 2) + " με " + fmtPct(r.rate) +
            " a year,, ανατοκιζόμενο " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Αρχικό ποσό (το αποτέλεσμά σας): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Μελλοντική αξία-στόχος: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το αρχικό ποσό " + fmtNum(r.principal, 2) + " από τη μελλοντική αξία-στόχο " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Απαιτούμενη ανάπτυξη: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Αρχικό ποσό: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει την απαιτούμενη ανάπτυξη " + fmtNum(r.fv - r.principal, 2) + " από τη μελλοντική αξία-στόχο " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Μελλοντική αξία-στόχος", fmtNum(r.fv, 2)],
          ["Αρχικό ποσό" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Ετήσιο επιτόκιο" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Χρόνια" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Ανατοκισμός", r.n === 1 ? "Μία φορά τον χρόνο" : r.n + " φορές τον χρόνο"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Αρχικό ποσό", min: 0 }, { id: "rate", label: "Ετήσιο επιτόκιο", min: 0, max: 100 }, { id: "years", label: "Χρόνια", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Ποσό που βγαίνει κάθε περίοδο", min: 0 }],
          "Πληκτρολογήστε το αρχικό ποσό, το ετήσιο επιτόκιο, τα χρόνια και το ποσό που βγάζετε και το υπόλοιπο που απομένει εμφανίζεται εδώ \u2014 χωρίς κουμπί.");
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
        var freq = r.n === 1 ? "κάθε χρόνο" : r.n === 2 ? "κάθε εξάμηνο" : r.n === 4 ? "κάθε τρίμηνο" : r.n === 12 ? "κάθε μήνα" : "κάθε περίοδο";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " με " + fmtPct(r.rate) + " τον χρόνο, βγάζοντας " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", εξαντλείται το έτος " + Math.ceil(r.depPeriod / r.n) + " \u2014 μετά από αυτό δεν μένει τίποτα για ανάληψη. Συνολικά βγάλατε " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " με " + fmtPct(r.rate) + " τον χρόνο, βγάζοντας " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", απομένουν " + fmtNum(r.value, 2) + " μετά από " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "χρόνος", "χρόνια") +
            ". Βγάλατε " + fmtNum(r.totW, 2) + " στην πορεία.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Τόκος που κερδήθηκε: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Αρχικό ποσό: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τον τόκο που κερδήθηκε " + fmtNum(r.totI, 2) + " έναντι αρχικού ποσού " + fmtNum(r.principal, 2));
        var rows = [
          ["Αρχικό ποσό", fmtNum(r.principal, 2)],
          ["Τόκος που κερδήθηκε", fmtNum(r.totI, 2)],
          ["Σύνολο που βγήκε", fmtNum(r.totW, 2)],
          ["Τελικό υπόλοιπο (το αποτέλεσμά σας)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Τα χρήματα εξαντλούνται", "Έτος " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Ηλικία σε χρόνια", min: 10, max: 100 }, { id: "weight", label: "Βάρος σε κιλά", min: 30, max: 300 }, { id: "height", label: "Ύψος σε εκατοστά", min: 100, max: 250 }],
          "Πληκτρολογήστε την ηλικία, το βάρος και το ύψος σας και η μεταβολική σας ηλικία εμφανίζεται εδώ \u2014 χωρίς κουμπί.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "Το \u201Cσωματικό λίπος\u201D πρέπει να είναι ποσοστό μεταξύ 1 και 70, ή το πλαίσιο να μείνει κενό. Ελέγξτε το στοιχείο και δοκιμάστε ξανά." };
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
        var diffText = diff === 0 ? "ίδια με την πραγματική σας ηλικία" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " χρόνο " : " χρόνια ") + (diff > 0 ? "μεγαλύτερη από την πραγματική σας ηλικία" : "μικρότερη από την πραγματική σας ηλικία");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Η καύση ηρεμίας σας (BMR) είναι περίπου " + fmtNum(r.bmr, 0) + " θερμίδες την ημέρα. Στην καμπύλη ηλικίας Mifflin-St Jeor αυτή είναι η καύση ενός ατόμου " +
            fmtNum(r.value, 0) + " ετών με τη δική σας σωματική διάπλαση, οπότε η μεταβολική σας ηλικία είναι περίπου " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Είναι μόνο εκτίμηση, όχι ιατρική μέτρηση."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Μεταβολική ηλικία: " + fmtNum(r.value, 0) + " χρόνια";
        ctx.legendB.textContent = "Η πραγματική σας ηλικία: " + fmtNum(r.age, 0) + " χρόνια";
        ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει μεταβολική ηλικία " + fmtNum(r.value, 0) + " σε κλίμακα έως 90 χρόνια");
        renderTable(ctx.breakBody, [
          ["Η πραγματική σας ηλικία", fmtNum(r.age, 0) + " χρόνια"],
          ["Καύση ηρεμίας (BMR)", fmtNum(r.bmr, 0) + " θερμίδες την ημέρα"],
          ["Μέθοδος BMR", r.method === "katch" ? "Katch-McArdle (χρησιμοποιεί το σωματικό σας λίπος)" : "Εξίσωση Mifflin-St Jeor"],
          ["Μεταβολική ηλικία (το αποτέλεσμά σας)", fmtNum(r.value, 0) + " χρόνια"],
          ["Σε σύγκριση με την πραγματική σας ηλικία", diff === 0 ? "Ίδια" : Math.abs(diff) + (Math.abs(diff) === 1 ? " χρόνο " : " χρόνια ") + (diff > 0 ? "older" : "younger")]
        ]);
      }
    };

