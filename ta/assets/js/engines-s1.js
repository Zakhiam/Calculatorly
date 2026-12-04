ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "தேதிகளில் ஒன்று உண்மையான நாட்காட்டி தேதி அல்ல. இரு தேதிகளையும் நாட்காட்டி பெட்டிகளிலிருந்து தேர்ந்தெடுங்கள்." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "பிறந்த தேதி 1900 அல்லது அதற்குப் பிறகு இருக்க வேண்டும். பிற்கால தேதியைத் தேர்ந்தெடுங்கள்." };
if (asof < dob) return { state: "invalid", message: "பிறந்த தேதி நீங்கள் அளவிடும் தேதிக்குப் பிறகு உள்ளது. அந்த தேதியில் அல்லது அதற்கு முன் பிறந்த தேதியைத் தேர்ந்தெடுங்கள்." };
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
return r.years + (r.years === 1 ? " ஆண்டு, " : " ஆண்டுகள், ") + r.months + (r.months === 1 ? " மாதம், " : " மாதங்கள், ") + r.days + (r.days === 1 ? " நாள்" : " நாட்கள்");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " ஆண்டு, " : " ஆண்டுகள், ") + r.months + (r.months === 1 ? " மாதம், " : " மாதங்கள், ") + r.days + (r.days === 1 ? " நாள்" : " நாட்கள்");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "உங்கள் வயது " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " மொத்த நாட்கள்."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "வயது: " + text;
ctx.legendB.textContent = "வாழ்ந்த மொத்த நாட்கள்: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "ஆண்டுகளில் வயதைக் காட்டும் பட்டை " + r.years + " 100 வரையிலான அளவுகோலில்");
renderTable(ctx.breakBody, [
["வயது (உங்கள் முடிவு)", text],
["மொத்த மாதங்கள்", fmtNum(r.totalMonths, 0)],
["மொத்த வாரங்கள்", fmtNum(r.totalWeeks, 0)],
["மொத்த நாட்கள்", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "கார் விலை", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "ஆண்டுகளில் காலம்", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "முன்பணம் கார் விலையை விட அதிகமாக இருக்க முடியாது. முன்பணத்தைக் குறைக்கவும் அல்லது விலையை உயர்த்தவும்." };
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
sentenceText: "உங்கள் மாதத் தவணை " + fmtNum(r.value, 2) + " கடன் வாங்குவதற்கு " + fmtNum(r.borrowed, 2) +
" (விலை " + fmtNum(r.price, 2) + " முன்பணத்தை கழித்தல் " + fmtNum(r.deposit, 2) + ") மேல் " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " இல் " + fmtNum(r.rate, 2) + "% ஆண்டு, உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "மொத்த வட்டி: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "கடன் வாங்கப்பட்ட தொகை: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "மொத்த வட்டியைக் காட்டும் பட்டை " + fmtNum(r.interest, 2) + " செலுத்தப்பட்ட மொத்தத்திலிருந்து " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["கார் விலை", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["கடன் வாங்கப்பட்ட தொகை", fmtNum(r.borrowed, 2)],
["மாதத் தவணை (உங்கள் முடிவு)", fmtNum(r.value, 2)],
["மொத்த வட்டி", fmtNum(r.interest, 2)],
["மேல் மொத்தம் செலுத்தப்பட்டது " + fmtNum(r.years, 0) + " ஆண்டுகள்", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "சென்டிமீட்டர்களில் உயரம் 50 மற்றும் 250 இடையே இருக்க வேண்டும். அந்த வரம்பில் உயரத்தை உள்ளிடுங்கள்." };
if (w < 10 || w > 400) return { state: "invalid", message: "கிலோகிராம்களில் எடை 10 மற்றும் 400 இடையே இருக்க வேண்டும். அந்த வரம்பில் எடையை உள்ளிடுங்கள்." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "அங்குலங்களில் உயரம் 20 மற்றும் 100 இடையே இருக்க வேண்டும். அந்த வரம்பில் உயரத்தை உள்ளிடுங்கள்." };
if (w < 22 || w > 880) return { state: "invalid", message: "பவுண்டுகளில் எடை 22 மற்றும் 880 இடையே இருக்க வேண்டும். அந்த வரம்பில் எடையை உள்ளிடுங்கள்." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "ஆரோக்கியமான எடை" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " கிலோ" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "உங்கள் BMI " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "உங்கள் BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "உங்கள் உயரத்திற்கு ஆரோக்கியமான எடை: " + fmtNum(r.low, 1) + " க்கு " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "உங்கள் BMI-ஐக் காட்டும் பட்டை " + fmtNum(r.value, 1) + " 40 வரையிலான அளவுகோலில்");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " செமீ" : " இல்")],
["BMI (உங்கள் முடிவு)", fmtNum(r.value, 1)],
["Category", r.cat],
["உங்கள் உயரத்திற்கு ஆரோக்கியமான எடை வரம்பு", fmtNum(r.low, 1) + " க்கு " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "கிலோகிராம்களில் எடை", min: 30, max: 300 }, { id: "height", label: "சென்டிமீட்டர்களில் உயரம்", min: 100, max: 250 }, { id: "age", label: "ஆண்டுகளில் வயது", min: 10, max: 100 }],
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
sentenceText: "உங்கள் அடிப்படை வளர்சிதை விகிதம் (BMR) சுமார் " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " ஒரு நாளைக்கு கலோரிகள்";
ctx.legendB.textContent = "லேசான செயல்பாட்டுடன் தினசரி தேவை: " + fmtNum(Math.round(r.value * 1.375), 0) + " கலோரிகள்";
ctx.bar.setAttribute("aria-label", "BMR-ஐக் காட்டும் பட்டை " + fmtNum(r.value, 0) + " 3,000 வரையிலான அளவுகோலில்");
renderTable(ctx.breakBody, [
["ஓய்வில் BMR (உங்கள் முடிவு)", fmtNum(r.value, 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " ஒரு நாளைக்கு கலோரிகள்"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "கிலோகிராம்களில் எடை", min: 30, max: 300 }, { id: "height", label: "சென்டிமீட்டர்களில் உயரம்", min: 100, max: 250 }, { id: "age", label: "ஆண்டுகளில் வயது", min: 10, max: 100 }],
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
sentenceText: "உங்கள் தினசரி கலோரி தேவை (TDEE) சுமார் " + fmtNum(r.value, 0) + " ஒரு நாளைக்கு கலோரிகள். அது உங்கள் ஓய்வு எரிப்பு " +
fmtNum(r.bmr, 0) + " கலோரிகள் பெருக்கல் செயல்பாட்டு காரணி " + r.act + ". இது வழிகாட்டி மட்டுமே, உணவுத் திட்டம் அல்ல."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "தினசரி கலோரிகள் (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "ஓய்வு எரிப்பு (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "தினசரி கலோரிகளைக் காட்டும் பட்டை " + fmtNum(r.value, 0) + " 4,000 வரையிலான அளவுகோலில்");
renderTable(ctx.breakBody, [
["ஓய்வு எரிப்பு (BMR)", fmtNum(r.bmr, 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["செயல்பாட்டு காரணி", String(r.act)],
["தினசரி கலோரிகள், TDEE (உங்கள் முடிவு)", fmtNum(r.value, 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["வாரத்திற்கு சுமார் அரை கிலோகிராம் இழக்க", fmtNum(r.value - 500, 0) + " ஒரு நாளைக்கு கலோரிகள்"],
["மெதுவாக எடை அதிகரிக்க", fmtNum(r.value + 500, 0) + " ஒரு நாளைக்கு கலோரிகள்"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0 }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " வளர்ந்து " + fmtNum(r.value, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" இல் " + fmtNum(r.rate, 2) + "% ஆண்டு, கூட்டு " + (r.n === 1 ? "ஆண்டுக்கு ஒருமுறை" : r.n + " ஆண்டுக்கு முறை") + ", உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "சம்பாதித்த வட்டி: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "தொடக்க தொகை: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "சம்பாதித்த வட்டியைக் காட்டும் பட்டை " + fmtNum(r.interest, 2) + " எதிர்கால மதிப்பிலிருந்து " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["தொடக்க தொகை", fmtNum(r.principal, 2)],
["சம்பாதித்த வட்டி", fmtNum(r.interest, 2)],
["எதிர்கால மதிப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)],
["பயனுள்ள ஆண்டு விகிதம்", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "தேதிகளில் ஒன்று உண்மையான நாட்காட்டி தேதி அல்ல. இரு தேதிகளையும் நாட்காட்டி பெட்டிகளிலிருந்து தேர்ந்தெடுங்கள்." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "இரு தேதிகளும் 1900 மற்றும் 2100 இடையே இருக்க வேண்டும். அந்த வரம்பிற்குள் தேதிகளைத் தேர்ந்தெடுங்கள்." };
}
var g = readNums(v, [{ id: "days", label: "நாட்களின் எண்ணிக்கை", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " நாள்" : " நாட்கள்"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " நாள்" : " நாட்கள்");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " நாட்களுக்கு முன் " : fmtNum(r.days, 0) + " நாட்களுக்குப் பிறகு ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "உள்ளன " + betweenText + " இடையே " + fmtDateLong(r.start) + " மற்றும் " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "தேதிகளுக்கு இடையிலான நாட்கள்: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது: " + betweenText + " ஒரு ஆண்டு வரையிலான அளவுகோலில்");
renderTable(ctx.breakBody, [
["இரு தேதிகளுக்கு இடையிலான நாட்கள் (உங்கள் முடிவு)", betweenText],
[fmtNum(r.days, 0) + " நாட்களுக்குப் பிறகு " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " நாட்களுக்கு முன் " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "விற்பனை விலை " + fmtNum(r.value, 2) + " சேமித்த பிறகு " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% விலையிலிருந்து தள்ளுபடி " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "விற்பனை விலை: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "நீங்கள் மிச்சமாக்குகிறீர்கள்: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "விற்பனை விலையைக் காட்டும் பட்டை " + fmtNum(r.value, 2) + " முழு விலையிலிருந்து " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["முழு விலை", fmtNum(r.price, 2)],
["தள்ளுபடி (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["நீங்கள் மிச்சமாக்குகிறீர்கள்", fmtNum(r.saved, 2)],
["விற்பனை விலை (உங்கள் முடிவு)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "முதல் மேல் எண்", min: -LIMIT, max: LIMIT }, { id: "d1", label: "முதல் கீழ் எண்", min: -LIMIT, max: LIMIT }, { id: "n2", label: "இரண்டாவது மேல் எண்", min: -LIMIT, max: LIMIT }, { id: "d2", label: "இரண்டாவது கீழ் எண்", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "ஒரு பின்னத்தின் கீழே பூஜ்ஜியம் இருக்க முடியாது. பூஜ்ஜியமாக உள்ள எந்த கீழ் எண்ணையும் மற்றொரு எண்ணாக மாற்றுங்கள்." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "பின்னங்களுக்கு மேல் மற்றும் கீழ் முழு எண்கள் தேவை. முழு எண்களைத் தட்டச்சு செய்யுங்கள், உதாரணமாக 2-இல் 1." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "பூஜ்ஜிய மதிப்புள்ள பின்னத்தால் வகுக்க முடியாது. இரண்டாவது பின்னத்தை பூஜ்ஜியம் அல்லாத ஒன்றாக மாற்றுங்கள்." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (சுமார் " + fmtNum(r.value, 2) + " பதின்மமாக)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "பதில்: " + frac;
ctx.legendB.textContent = "பதின்மமாக: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "பதிலைக் காட்டும் பட்டை " + frac + " 1-இன் பங்காக");
renderTable(ctx.breakBody, [
["முதல் பின்னம்", r.n1 + "/" + r.d1],
["இரண்டாவது பின்னம்", r.n2 + "/" + r.d2],
["பின்னமாக பதில் (உங்கள் முடிவு)", frac],
["பதின்மமாக பதில்", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("AUD", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("AUD", r.salary) +
", எந்த கழிவுகளும் அல்லது ஈடுகளும் கோரப்படாமல் கணக்கிடப்பட்டது. Medicare வரி சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "வரி இல்லாத வரம்பு: A$18,200";
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("AUD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("AUD", r.salary)],
["வரி இல்லாத வரம்பு", "A$18,200"],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("AUD", r.value)],
["மாதம் வருமான வரி", fmtMoney("AUD", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் கூட்டாட்சி வருமான வரி " + fmtMoney("CAD", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("CAD", r.salary) +
", அடிப்படை தனிநபர் தொகை கிரெடிட்டிற்குப் பிறகு " + fmtMoney("CAD", r.credit) + ". மாகாண வரி சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கூட்டாட்சி வருமான வரி: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "அடிப்படை தனிநபர் தொகை: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "கூட்டாட்சி வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("CAD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("CAD", r.salary)],
["கிரெடிட்டுகளுக்கு முன் அடுக்குகள் மீதான வரி", fmtMoney("CAD", r.gross)],
["அடிப்படை தனிநபர் தொகை", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["கூட்டாட்சி வருமான வரி (உங்கள் முடிவு)", fmtMoney("CAD", r.value)],
["மாதம் கூட்டாட்சி வரி", fmtMoney("CAD", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }, { id: "code", label: "வரி குறியீடு எண்", min: 0, max: 9999 }],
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
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("GBP", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("GBP", r.salary) +
", தனிநபர் ஒதுக்கீட்டிற்குப் பிறகு " + fmtMoney("GBP", r.pa) + " வரி குறியீட்டில் " + fmtNum(r.code, 0) + "L. தேசிய காப்பீடு சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "வரி விதிக்கக்கூடிய வருமானம்: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("GBP", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("GBP", r.salary)],
["தனிநபர் ஒதுக்கீடு", "\u2212" + fmtMoney("GBP", r.pa)],
["வரி விதிக்கக்கூடிய வருமானம்", fmtMoney("GBP", r.taxable)],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("GBP", r.value)],
["மாதம் வருமான வரி", fmtMoney("GBP", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் கூட்டாட்சி வருமான வரி " + fmtMoney("USD", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("USD", r.salary) +
", பிறகு " + fmtMoney("USD", r.ded) + " நிலையான கழிவு. மாநில வரி மற்றும் FICA சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கூட்டாட்சி வருமான வரி: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "வரி விதிக்கக்கூடிய வருமானம்: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "கூட்டாட்சி வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("USD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("USD", r.salary)],
["நிலையான கழிவு", "\u2212" + fmtMoney("USD", r.ded)],
["வரி விதிக்கக்கூடிய வருமானம்", fmtMoney("USD", r.taxable)],
["கூட்டாட்சி வருமான வரி (உங்கள் முடிவு)", fmtMoney("USD", r.value)],
["மாதம் கூட்டாட்சி வரி", fmtMoney("USD", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "பெயரளவு ஆண்டு விகிதம்", min: 0, max: 100 }],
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
sentenceText: "ஆண்டு விளைச்சல் (APY) " + fmtPct(r.value) + " பெயரளவு விகிதத்திற்கு " + fmtNum(r.rate, 2) +
"% ஆண்டு கூட்டு " + (r.n === 1 ? "ஆண்டுக்கு ஒருமுறை" : r.n + " ஆண்டுக்கு முறை") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "பெயரளவு விகிதம்: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "ஆண்டு விளைச்சலைக் காட்டும் பட்டை " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["பெயரளவு ஆண்டு விகிதம்", fmtPct(r.rate)],
["ஆண்டுக்கு கூட்டு முறைகள்", String(r.n)],
["ஆண்டு விளைச்சல், APY (உங்கள் முடிவு)", fmtPct(r.value)],
["ஒரு ஆண்டில் 100 வளர்வது என்ன", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "கடன் தொகை", min: 0 }, { id: "rate", label: "வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "ஆண்டுகளில் காலம்", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "உங்கள் மாதத் தவணை " + fmtNum(r.value, 2) + " கடனுக்கு " + fmtNum(r.loan, 2) +
" மேல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " இல் " + fmtNum(r.rate, 2) + "% ஆண்டு, உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "மொத்த வட்டி: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "கடன் வாங்கப்பட்ட தொகை: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "மொத்த வட்டியைக் காட்டும் பட்டை " + fmtNum(r.interest, 2) + " செலுத்தப்பட்ட மொத்தத்திலிருந்து " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["கடன் வாங்கப்பட்ட தொகை", fmtNum(r.loan, 2)],
["மாதத் தவணை (உங்கள் முடிவு)", fmtNum(r.value, 2)],
["மொத்த வட்டி", fmtNum(r.interest, 2)],
["மேல் மொத்தம் செலுத்தப்பட்டது " + fmtNum(r.years, 0) + " ஆண்டுகள்", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "கடன் தொகை", min: 0 }, { id: "rate", label: "வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "ஆண்டுகளில் காலம்", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "உங்கள் மாதத் தவணை " + fmtMoney(cur, r.value) + " கடனுக்கு " + fmtMoney(cur, r.loan) +
" மேல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " இல் " + fmtNum(r.rate, 2) + "% ஆண்டு."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "மொத்த வட்டி: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "மொத்த வட்டியைக் காட்டும் பட்டை " + fmtMoney(cur, r.interest) + " செலுத்தப்பட்ட மொத்தத்திலிருந்து " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["கடன் தொகை", fmtMoney(cur, r.loan)],
["மாதத் தவணை (உங்கள் முடிவு)", fmtMoney(cur, r.value)],
["மொத்த வட்டி", fmtMoney(cur, r.interest)],
["மேல் மொத்தம் செலுத்தப்பட்டது " + fmtNum(r.years, 0) + " ஆண்டுகள்", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " அதிகரிப்பு" : (r.value < 0 ? " குறைவு" : " மாற்றம் இல்லை");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "அதிகரிப்பு" : (r.value < 0 ? "குறைவு" : "மாற்றம் இல்லை");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "இலிருந்து " + fmtNum(r.a, 2) + " க்கு " + fmtNum(r.b, 2) + " " + word + " இன் " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "புதிய மதிப்பு: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "இரு மதிப்புகளில் பெரியதற்கு எதிராக அளவிடப்பட்டது";
ctx.bar.setAttribute("aria-label", "புதிய மதிப்பைக் காட்டும் பட்டை " + fmtNum(r.b, 2) + " பழைய மதிப்பிற்கு எதிராக " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["பழைய மதிப்பு", fmtNum(r.a, 2)],
["புதிய மதிப்பு", fmtNum(r.b, 2)],
["வித்தியாசம் (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["மாற்றம் (உங்கள் முடிவு)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% இன் " + fmtNum(r.b, 2) + " " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "உங்கள் முடிவு: " + fmtNum(part, 2);
ctx.legendB.textContent = "மீதி: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது: " + fmtNum(part, 2) + " இலிருந்து " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% இன் " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% இன் " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% இன் " + fmtNum(r.b, 2) + " (உங்கள் முடிவு)", fmtNum(part, 2)],
["மீதமுள்ளது (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["முழு எண்", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "தற்போதைய சேமிப்பு", min: 0 }, { id: "monthly", label: "மாதாந்திர சேமிப்பு", min: 0 }, { id: "rate", label: "நீங்கள் எதிர்பார்க்கும் ஆண்டு வளர்ச்சி விகிதம்", min: 0, max: 100 }, { id: "years", label: "ஓய்வு வரையிலான ஆண்டுகள்", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "உங்கள் சேமிப்பு மதிப்பு " + fmtNum(r.value, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" அவை வளர்ந்தால் " + fmtNum(r.rate, 2) + "% ஆண்டு மற்றும் நீங்கள் மிச்சமாக்குகிறீர்கள் " + fmtNum(r.monthly, 2) +
" மாதம், உங்கள் சொந்த நாணயத்தில். வளர்ச்சி விகிதம் உங்கள் சொந்த அனுமானம், உறுதிமொழி அல்ல."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "வளர்ச்சி: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "நீங்கள் செலுத்துவது: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "வளர்ச்சியைக் காட்டும் பட்டை " + fmtNum(r.growth, 2) + " திட்டமிடப்பட்ட பானையிலிருந்து " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["தற்போதைய சேமிப்பு", fmtNum(r.current, 2)],
["மாதாந்திர சேமிப்பு", fmtNum(r.monthly, 2)],
["நீங்கள் செலுத்தும் மொத்தம்", fmtNum(r.paid, 2)],
["வளர்ச்சி " + fmtNum(r.rate, 2) + "% ஆண்டு", fmtNum(r.growth, 2)],
["திட்டமிடப்பட்ட பானை (உங்கள் முடிவு)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }, { id: "hours", label: "வாரத்திற்கு மணி நேரங்கள்", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "ஆண்டுக்கு வேலை செய்த வாரங்கள்", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "உங்கள் மணி நேர விகிதம் " + fmtNum(r.value, 2) + " ஆண்டு சம்பளத்திற்கு " + fmtNum(r.salary, 2) +
" இல் " + fmtNum(r.hours, 0) + " வாரத்திற்கு மணி நேரங்கள் " + fmtNum(r.weeks, 0) + " ஆண்டுக்கு வாரங்கள், உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "மணி நேர விகிதம்: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "ஆண்டுக்கு மணி நேரங்கள்: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "மணி நேர விகிதத்தைக் காட்டும் பட்டை " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ஆண்டு சம்பளம்", fmtNum(r.salary, 2)],
["வாரத்திற்கு மணி நேரங்கள்", fmtNum(r.hours, 0)],
["ஆண்டுக்கு வாரங்கள்", fmtNum(r.weeks, 0)],
["ஆண்டுக்கு மணி நேரங்கள்", fmtNum(r.hoursYear, 0)],
["மணி நேர விகிதம் (உங்கள் முடிவு)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "வரிக்கு முன் விலை", min: 0 }, { id: "rate", label: "விற்பனை வரி விகிதம்", min: 0, max: 100 }],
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
sentenceText: "செலுத்த வேண்டிய மொத்தம் " + fmtNum(r.value, 2) + ": விலை " + fmtNum(r.price, 2) + " கூட்டல் விற்பனை வரி " +
fmtNum(r.tax, 2) + " இல் " + fmtNum(r.rate, 2) + "%, உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "விற்பனை வரி: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "வரிக்கு முன் விலை: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "விற்பனை வரியைக் காட்டும் பட்டை " + fmtNum(r.tax, 2) + " மொத்தத்திலிருந்து " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["வரிக்கு முன் விலை", fmtNum(r.price, 2)],
["விற்பனை வரி விகிதம்", fmtNum(r.rate, 2) + "%"],
["விற்பனை வரி", fmtNum(r.tax, 2)],
["செலுத்த வேண்டிய மொத்தம் (உங்கள் முடிவு)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "இலக்கு தொகை", min: 0, allowZero: false }, { id: "years", label: "சேமிக்க வேண்டிய ஆண்டுகள்", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }],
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
sentenceText: "சேமிக்கவும் " + fmtNum(r.value, 2) + " மாதம் " + fmtNum(r.months, 0) + " மாதங்கள் அடைய " +
fmtNum(r.target, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " இல் " + fmtNum(r.rate, 2) + "% ஆண்டு, உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "நீங்கள் செலுத்துகிறீர்கள்: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "வட்டி சேர்க்கிறது: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "நீங்கள் செலுத்துவதைக் காட்டும் பட்டை " + fmtNum(r.paid, 2) + " இலக்கிலிருந்து " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["இலக்கு தொகை", fmtNum(r.target, 2)],
["மாதாந்திர சேமிப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)],
["சேமிப்பு மாதங்கள்", fmtNum(r.months, 0)],
["நீங்கள் செலுத்தும் மொத்தம்", fmtNum(r.paid, 2)],
["வழியில் சம்பாதித்த வட்டி", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "அந்த கூட்டல் மிக நீண்டது. 200 எழுத்துகளுக்குக் கீழே வைத்திருங்கள்." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "அந்த கூட்டலை கணக்கிட முடியாது: " + (e && e.message ? e.message : "அடைப்புக்குறிகள் மற்றும் குறியீடுகளைச் சரிபாருங்கள்.") + "கோணங்கள் டிகிரிகளில், மற்றும் % என்பது சதவீதம் (50% என்பது 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "அந்த கூட்டல் எண்ணாக காட்ட மிகப் பெரியது. சிறிய எண்களை முயற்சிக்கவும்." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". கோணங்கள் டிகிரிகளில், மற்றும் பதில் 10 பதின்ம இடங்களுக்கு அரை-மேல் முறையில் வட்டமிடப்பட்டது."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "பதில்: " + fmtSci(r.value);
ctx.legendB.textContent = "கூட்டுத்தொகை: " + r.expr;
ctx.bar.setAttribute("aria-label", "பதிலைக் காட்டும் பட்டை " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["பதில் (உங்கள் முடிவு)", fmtSci(r.value)],
["2 பதின்ம இடங்களுக்கு பதில்", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0 }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "மொத்தம் " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " கூட்டல் " + fmtNum(r.interest, 2) +
" எளிய வட்டி " + fmtNum(r.rate, 2) + "% ஆண்டு " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "சம்பாதித்த வட்டி: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "தொடக்க தொகை: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "வட்டியைக் காட்டும் பட்டை " + fmtNum(r.interest, 2) + " மொத்தத்திலிருந்து " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["தொடக்க தொகை", fmtNum(r.principal, 2)],
["எளிய வட்டி", fmtNum(r.interest, 2)],
["மொத்த தொகை (உங்கள் முடிவு)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "திட்ட விலகலுக்கு குறைந்தது இரண்டு எண்கள் தேவை. காற்புள்ளிகளால் பிரிக்கப்பட்ட இரண்டு அல்லது அதற்கு மேற்பட்ட எண்களைத் தட்டச்சு செய்யுங்கள்." };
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
sentenceText: "உங்கள் திட்ட விலகல் " + r.nums.length + " எண்கள் " + fmtNum(r.value, 4) +
" (மக்கள் தொகை திட்ட விலகல், சராசரியிலிருந்து கணக்கிடப்பட்டது " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "திட்ட விலகல்: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "சராசரி: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "திட்ட விலகலைக் காட்டும் பட்டை " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["எத்தனை எண்கள்", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["திட்ட விலகல் (உங்கள் முடிவு)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("AUD", r.value) + " ஆண்டு (" + fmtMoney("AUD", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("AUD", r.salary) + " வருமான வரி மற்றும் Medicare வரிக்குப் பிறகு. உங்கள் முதலாளியும் செலுத்துகிறார் " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "வரி மற்றும் லெவி எடுக்கப்பட்டது: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("AUD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("AUD", r.salary)],
["வருமான வரி", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare வரி (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("AUD", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("AUD", r.monthly)],
["உங்கள் முதலாளியால் செலுத்தப்பட்ட சூப்பர் (12%, மேலே)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("CAD", r.value) + " ஆண்டு (" + fmtMoney("CAD", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("CAD", r.salary) + " கூட்டாட்சி வருமான வரி, CPP மற்றும் EI-க்குப் பிறகு. மாகாண வரி சேர்க்கப்படவில்லை, மற்றும் கியூபெக் உள்ளடக்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "கூட்டாட்சி வரி, CPP மற்றும் EI எடுக்கப்பட்டது: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("CAD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("CAD", r.salary)],
["கூட்டாட்சி வருமான வரி", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (இரண்டாவது கூடுதல் பங்களிப்பு)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["வேலைவாய்ப்பு காப்பீடு (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("CAD", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }, { id: "code", label: "வரி குறியீடு எண்", min: 0, max: 9999 }],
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
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("GBP", r.value) + " ஆண்டு (" + fmtMoney("GBP", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("GBP", r.salary) + " வருமான வரி மற்றும் தேசிய காப்பீட்டிற்குப் பிறகு, வரி குறியீட்டில் " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "வரி மற்றும் தேசிய காப்பீடு எடுக்கப்பட்டது: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("GBP", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("GBP", r.salary)],
["வருமான வரி", "\u2212" + fmtMoney("GBP", r.tax)],
["தேசிய காப்பீடு (வகுப்பு 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("GBP", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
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
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("USD", r.value) + " ஆண்டு (" + fmtMoney("USD", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("USD", r.salary) + " கூட்டாட்சி வருமான வரி மற்றும் FICA-க்குப் பிறகு. மாநில வரி சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "வரி மற்றும் FICA எடுக்கப்பட்டது: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("USD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("USD", r.salary)],
["கூட்டாட்சி வருமான வரி", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% கூட்டல் பொருந்தினால் கூடுதல் 0.9%)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("USD", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "நேரங்களில் ஒன்று செல்லுபடியாகாது. மணி நேரங்கள் 0 முதல் 23 வரை மற்றும் நிமிடங்கள் 0 முதல் 59 வரை." };
var g = readNums(v, [{ id: "hours", label: "கூட்ட அல்லது கழிக்க வேண்டிய மணி நேரங்கள்", min: 0, max: 23 }, { id: "minutes", label: "கூட்ட அல்லது கழிக்க வேண்டிய நிமிடங்கள்", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "கழித்தல் " : "கூட்டல் ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "இடையிலான நேரம் " + fmtClock(r.start) + " மற்றும் " + fmtClock(r.end) + " " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "இரு நேரங்களுக்கு இடையிலான நேரம்: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது: " + durText + " முழு நாளிலிருந்து");
renderTable(ctx.breakBody, [
["இரு நேரங்களுக்கு இடையிலான நேரம் (உங்கள் முடிவு)", durText],
[fmtClock(r.start) + " கூட்டல் " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " கழித்தல் " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "பில் மொத்தம்", min: 0 }, { id: "tip", label: "டிப் சதவீதம்", min: 0, max: 100 }, { id: "people", label: "நபர்களின் எண்ணிக்கை", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "ஒவ்வொன்றும் " + fmtNum(r.people, 0) + " நபர்கள் செலுத்துகிறார்கள் " + fmtNum(r.value, 2) + ": பில் " + fmtNum(r.bill, 2) +
" கூட்டல் டிப் " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) " + fmtNum(r.total, 2) + " மொத்தம், உங்கள் சொந்த நாணயத்தில்."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "ஒவ்வொரு நபரும் செலுத்துகிறார்கள்: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "டிப்: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "டிப்பைக் காட்டும் பட்டை " + fmtNum(r.tipAmt, 2) + " மொத்தத்திலிருந்து " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["டிப் (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["செலுத்த வேண்டிய மொத்தம்", fmtNum(r.total, 2)],
["நபர்களின் எண்ணிக்கை", fmtNum(r.people, 0)],
["ஒவ்வொரு நபரும் செலுத்துகிறார்கள் (உங்கள் முடிவு)", fmtNum(r.value, 2)],
["ஒரு நபருக்கு டிப்", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT விகிதம்", min: 0, max: 100 }],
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
? "VAT இல்லாமல் விலை " + fmtNum(r.net, 2) + ": உள்ளே உள்ள VAT " + fmtNum(r.gross, 2) + " இல் " + fmtNum(r.rate, 2) + "% " + fmtNum(r.vat, 2) + "."
: "VAT உடன் விலை " + fmtNum(r.gross, 2) + ": VAT " + fmtNum(r.vat, 2) + " இல் " + fmtNum(r.rate, 2) + "% இல் " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "நிகர விலை: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "VAT-ஐக் காட்டும் பட்டை " + fmtNum(r.vat, 2) + " மொத்த விலையிலிருந்து " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["நிகர விலை (VAT இல்லாமல்)", fmtNum(r.net, 2)],
["VAT " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["மொத்த விலை (VAT உடன்)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " " + fmtPct(r.value) + " இன் " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "பகுதி: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "முழுமையின் மீதி: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "பட்டை காட்டுகிறது: " + fmtNum(r.a, 2) + " ஆக " + fmtPct(r.value) + " இன் " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["முழு எண்", fmtNum(r.b, 2)],
["பங்கு (உங்கள் முடிவு)", fmtPct(r.value)],
["முழுமையின் மீதி (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "பங்குகளின் எண்ணிக்கை", min: 0, allowZero: false }, { id: "price", label: "பங்கு விலை", min: 0, allowZero: false }, { id: "div", label: "ஒரு பங்குக்கான ஆண்டு ஈவுத்தொகை", min: 0 }, { id: "divgrowth", label: "ஆண்டுக்கு ஈவுத்தொகை வளர்ச்சி", min: -90, max: 100 }, { id: "pricegrowth", label: "ஆண்டுக்கு பங்கு விலை வளர்ச்சி", min: -90, max: 100 }, { id: "years", label: "ஆண்டுகள்", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "ஈவுத்தொகை வரி விகிதம்", min: 0, max: 100 }],
          "பங்குகள், விலை, ஈவுத்தொகை மற்றும் ஆண்டுகளைத் தட்டச்சு செய்யவும், மதிப்பீடு இங்கே தோன்றும் — பொத்தானை அழுத்த வேண்டியதில்லை.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“ஆண்டுகள்” முழு எண் ஆண்டுகளாக இருக்க வேண்டும், ஏனெனில் இங்கே ஈவுத்தொகைகள் ஆண்டுக்கு ஒருமுறை செலுத்தப்படுகின்றன. முழு எண்ணை உள்ளிடவும்." };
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
          sentenceText: fmtNum(r.startShares, 2) + " க்கு வாங்கப்பட்ட பங்குகள் " + fmtNum(r.startValue, 2) + " மதிப்புடையதாக இருக்கலாம் " + fmtNum(r.value, 2) +
            " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "ஆண்டு", "ஆண்டுகள்") + ", செலுத்தி " + fmtNum(r.totalDiv, 2) +
            " வழியில் வரிக்குப் பிறகு ஈவுத்தொகைகளாக, உங்கள் சொந்த நாணயத்தில். ஈவுத்தொகைகளும் விலைகளும் உங்கள் சொந்த அனுமானங்கள், வாக்குறுதி அல்ல."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "மதிப்பு வளர்ச்சி: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "தொடக்க மதிப்பு: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "பட்டை மதிப்பு வளர்ச்சியைக் காட்டுகிறது " + fmtNum(growth, 2) + " இறுதி மதிப்பில் " + fmtNum(r.value, 2));
        var rows = [
          ["தொடக்க மதிப்பு (" + fmtNum(r.startShares, 2) + " விலையில் பங்குகள் " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["பெறப்பட்ட மொத்த ஈவுத்தொகைகள் (வரிக்குப் பிறகு)", fmtNum(r.totalDiv, 2)],
          ["இறுதியில் உள்ள பங்குகள்", fmtNum(r.endShares, 2)],
          ["இறுதியில் உள்ள பங்கு விலை", fmtNum(r.endPrice, 2)],
          ["இறுதி போர்ட்ஃபோலியோ மதிப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)],
          ["இறுதி ஆண்டில் ஈவுத்தொகை வருமானம் (வரிக்கு முன்)", fmtNum(r.finalYearDiv, 2)],
          ["செலவின் மீதான வருவாய் (இறுதி ஆண்டு ஈவுத்தொகை ÷ தொடக்க மதிப்பு)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["ஆண்டு " + row.year + " ஈவுத்தொகை (வரிக்குப் பிறகு)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "ஒரு பங்குக்கான ஆண்டு ஈவுத்தொகை", min: 0 }, { id: "price", label: "பங்கு விலை", min: 0, allowZero: false }],
          "ஒரு பங்குக்கான ஆண்டு ஈவுத்தொகை மற்றும் பங்கு விலையைத் தட்டச்சு செய்யவும், வருவாய் இங்கே தோன்றும் — பொத்தானை அழுத்த வேண்டியதில்லை.");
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
          sentenceText: "இன் ஈவுத்தொகை " + fmtNum(r.div, 2) + " விலையுள்ள பங்கில் ஆண்டுக்கு " + fmtNum(r.price, 2) +
            " என்பது ஈவுத்தொகை வருவாய் " + fmtPct(r.value) + ". நூறு பங்குகள் செலுத்தும் " + fmtNum(r.yearly100, 2) +
            " ஆண்டுக்கு, சுமார் " + fmtNum(r.monthly100, 2) + " மாதத்திற்கு, உங்கள் சொந்த நாணயத்தில்."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "ஈவுத்தொகை வருவாய்: " + fmtPct(r.value);
        ctx.legendB.textContent = "பங்கு விலை: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "பட்டை ஈவுத்தொகை வருவாயைக் காட்டுகிறது " + fmtPct(r.value) + " 10% அளவில்");
        var rows = [
          ["ஒரு பங்குக்கான ஆண்டு ஈவுத்தொகை", fmtNum(r.div, 2)],
          ["பங்கு விலை", fmtNum(r.price, 2)],
          ["ஈவுத்தொகை வருவாய் (உங்கள் முடிவு)", fmtPct(r.value)],
          ["100 பங்குகளிலிருந்து ஆண்டு ஈவுத்தொகை", fmtNum(r.yearly100, 2)],
          ["100 பங்குகளிலிருந்து சராசரி மாத வருமானம்", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["இந்த விலையில் " + target + "% வருவாய்க்குத் தேவையான ஒரு பங்குக்கான ஈவுத்தொகை", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "ஈவுத்தொகை தொகை", min: 0, allowZero: false }],
          "ஈவுத்தொகை தொகையைத் தட்டச்சு செய்து நாடு மற்றும் விகிதங்களைத் தேர்ந்தெடுக்கவும், வரி இங்கே தோன்றும் — பொத்தானை அழுத்த வேண்டியதில்லை.");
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
            sentenceText: "இல் அமெரிக்க கூட்டாட்சி வரி " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " ஈவுத்தொகையில் " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", கூட்டல் 3.8% நிகர முதலீட்டு வருமான வரி," : "") +
              " என்பது " + fmtNum(r.tax, 2) + ", விடுகிறது " + fmtNum(r.after, 2) + " வரிக்குப் பிறகு, அமெரிக்க டாலர்களில். மாநில வரி சேர்க்கப்படவில்லை."
          });
          rows = [
            ["ஈவுத்தொகை தொகை", fmtNum(r.amount, 2)],
            ["ஈவுத்தொகை வகை", r.qualified ? "தகுதியானது" : "தகுதியற்றது"],
            ["நீங்கள் தேர்ந்தெடுத்த கூட்டாட்சி விகிதம்", fmtPct(r.rate)],
            ["அந்த விகிதத்தில் கூட்டாட்சி வரி", fmtNum(r.amount * r.rate / 100, 2)],
            ["நிகர முதலீட்டு வருமான வரி (3.8%)", fmtNum(r.niit, 2)],
            ["மொத்த கூட்டாட்சி வரி (உங்கள் முடிவு)", fmtNum(r.tax, 2)],
            ["வரிக்குப் பிறகு மீதமுள்ள ஈவுத்தொகை", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "இல் கனடிய கூட்டாட்சி வரி " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " ஈவுத்தொகையில் " + fmtNum(r.crate, 2) + "% கூட்டாட்சி விளிம்பு விகிதத்தில் என்பது " + fmtNum(r.tax, 2) +
              " கூட்டாட்சி ஈவுத்தொகை வரிக் கடனுக்குப் பிறகு, விடுகிறது " + fmtNum(r.after, 2) + " கூட்டாட்சி வரிக்குப் பிறகு, கனடிய டாலர்களில். மாகாண வரி மற்றும் மாகாண கடன் சேர்க்கப்படவில்லை."
          });
          rows = [
            ["ஈவுத்தொகை தொகை", fmtNum(r.amount, 2)],
            ["ஈவுத்தொகை வகை", r.eligible ? "தகுதியானது" : "தகுதியற்றது"],
            ["மொத்தமாக உயர்த்தப்பட்ட (வரி விதிக்கக்கூடிய) தொகை", fmtNum(r.taxable, 2)],
            ["கடனுக்கு முன் கூட்டாட்சி வரி", fmtNum(r.fed, 2)],
            ["கூட்டாட்சி ஈவுத்தொகை வரிக் கடன்", "\u2212" + fmtNum(r.credit, 2)],
            ["நிகர கூட்டாட்சி வரி (உங்கள் முடிவு)", fmtNum(r.tax, 2)],
            ["கூட்டாட்சி வரிக்குப் பிறகு மீதமுள்ள ஈவுத்தொகை", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "வரி: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "நீங்கள் வைத்திருப்பது: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "பட்டை வரியைக் காட்டுகிறது " + fmtNum(r.tax, 2) + " ஈவுத்தொகையில் " + fmtNum(r.amount, 2));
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
          { id: "price", label: "படகு விலை", min: 0, allowZero: false },
          { id: "down", label: "முன்பணம்", min: 0 },
          { id: "years", label: "கடன் காலம் (ஆண்டுகள்)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "வட்டி விகிதம் (APR)", min: 0, max: 40 }
        ], "படகு விலை, முன்பணம், காலம் மற்றும் விகிதத்தைத் தட்டச்சு செய்யவும், மாதாந்திரக் கட்டணம் இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“கடன் காலம் (ஆண்டுகள்)” முழு எண் ஆண்டுகளாக இருக்க வேண்டும், 5 அல்லது 10 போல. முழு எண்ணை உள்ளிடவும்." };
        if (down >= price) return { state: "invalid", message: "முன்பணம் படகு விலையை விடக் குறைவாக இருக்க வேண்டும், இல்லையெனில் கடன் வாங்க எதுவும் மீதமில்லை. சிறிய முன்பணத்தை உள்ளிடவும்." };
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
          sentenceText: "கடன் வாங்குதல் " + fmtNum(r.loan, 2) + " மீது " + r.years + pluralWord(r.years, " ஆண்டு", " ஆண்டுகள்") + " இல் " + fmtNum(r.apr, 2) + "% செலவு " + fmtNum(r.value, 2) + " மாதத்திற்கு. வட்டி மட்டும் " + fmtNum(r.totalInterest, 2) + ", எனவே படகு செலவாகும் " + fmtNum(r.totalCost, 2) + " உங்கள் முன்பணம் உட்பட மொத்தம்."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "வட்டி: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "கடன் திருப்பிச் செலுத்தப்பட்டது: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "வட்டியைக் காட்டும் பட்டை " + fmtNum(ipct, 1) + " சதவீதம் நீங்கள் கடன் வழங்குபவருக்குச் செலுத்தும் அனைத்திலும்");
        var rows = [
          ["படகு விலை", fmtNum(r.price, 2)],
          ["முன்பணம்", fmtNum(r.down, 2)],
          ["கடன் வாங்கிய தொகை", fmtNum(r.loan, 2)],
          ["மாதாந்திரக் கட்டணம் (உங்கள் முடிவு)", fmtNum(r.value, 2)],
          ["கடனில் மொத்த வட்டி", fmtNum(r.totalInterest, 2)],
          ["அனைத்துக் கட்டணங்களின் மொத்தம்", fmtNum(r.totalPayments, 2)],
          ["முன்பணம் உட்பட மொத்த செலவு", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["ஆண்டுக்குப் பிறகு மீதமுள்ள இருப்பு " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "வாங்கிய தொகை", min: 0, allowZero: false },
          { id: "rate", label: "வட்டி விகிதம்", min: 0, max: 20 },
          { id: "years", label: "வைத்திருக்கும் ஆண்டுகள்", min: 0, allowZero: false, max: 30 }
        ], "தொடரைத் தேர்ந்தெடுத்து, தொகை, விகிதம் மற்றும் பத்திரம் எவ்வளவு காலம் வைக்கப்படுகிறது என்பதைத் தட்டச்சு செய்யவும், மதிப்பு இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“வைத்திருக்கும் ஆண்டுகள்” முழு அரை ஆண்டுகளில் இருக்க வேண்டும் (0.5, 1, 1.5, 2 …) ஏனெனில் சேமிப்புப் பத்திர வட்டி ஒவ்வொரு ஆறு மாதங்களுக்கும் சேர்க்கப்படுகிறது. அதைச் சரிசெய்யவும்." };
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
        var sentence = "ஒரு " + fmtNum(r.amount, 2) + " " + name + " பத்திரம், ஈட்டும் " + fmtNum(r.rate, 2) + "% மதிப்புடையதாக இருக்கும் " + fmtNum(r.value, 2) + " க்குப் பிறகு " + fmtSci(r.years) + pluralWord(r.years, " ஆண்டு", " ஆண்டுகள்") + " \u2014 " + fmtNum(r.interest, 2) + " அதில் வட்டி.";
        if (r.guaranteed) sentence += " இந்த எண் கருவூலத்தின் உத்தரவாதத்தைப் பயன்படுத்துகிறது, Series EE பத்திரம் 20 ஆண்டுகளில் வாங்கிய விலையில் குறைந்தது இரட்டிப்பு மதிப்புடையதாக இருக்கும், ஏனெனில் விகிதம் மட்டும் அங்கே கொண்டு செல்லாது.";
        if (r.penalty > 0) sentence += " 5 ஆண்டுகளுக்கு முன் பணமாக்கினால் கடைசி 3 மாத வட்டியை இழப்பீர்கள், தருவது " + fmtNum(r.redeem, 2) + " அதற்குப் பதிலாக.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "ஈட்டிய வட்டி: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "நீங்கள் உள்ளிட்டது: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "வட்டியைக் காட்டும் பட்டை " + fmtNum(ipct, 1) + " சதவீதம் பத்திரத்தின் மதிப்பில்");
        var rows = [
          ["பத்திரத் தொடர்", name],
          ["வாங்கிய தொகை", fmtNum(r.amount, 2)],
          ["பயன்படுத்தப்பட்ட வட்டி விகிதம்", fmtNum(r.rate, 2) + "%"],
          ["வைத்திருக்கும் ஆண்டுகள்", fmtSci(r.years)],
          ["Interest earned", fmtNum(r.interest, 2)],
          ["தற்போதைய மதிப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-ஆண்டு இரட்டிப்பு உத்தரவாதம் பயன்படுத்தப்பட்டது", "ஆம் — மதிப்பு உயர்த்தப்பட்டது " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["இன்று பணமாக்கினால் மதிப்பு (3 மாத வட்டி இழக்கப்பட்டது)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "வீட்டு விலை", min: 0, allowZero: false },
          { id: "down", label: "முன்பணம்", min: 0 },
          { id: "income", label: "சுயதொழில் வருமானம் (2-ஆண்டு சராசரி)", min: 0, allowZero: false },
          { id: "debts", label: "மாதாந்திரக் கடன்கள்", min: 0 },
          { id: "rate", label: "வட்டி விகிதம்", min: 0, max: 30 },
          { id: "years", label: "கடன் காலம் (ஆண்டுகள்)", min: 0, allowZero: false, max: 40 }
        ], "வீட்டு விலை, முன்பணம், உங்கள் சராசரி சுயதொழில் வருமானம், கடன்கள், விகிதம் மற்றும் காலத்தைத் தட்டச்சு செய்யவும், கட்டணம் மற்றும் விகிதங்கள் இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“கடன் காலம் (ஆண்டுகள்)” முழு எண் ஆண்டுகளாக இருக்க வேண்டும், 15 அல்லது 30 போல. முழு எண்ணை உள்ளிடவும்." };
        if (down >= price) return { state: "invalid", message: "முன்பணம் வீட்டு விலையை விடக் குறைவாக இருக்க வேண்டும், இல்லையெனில் கடன் வாங்க எதுவும் மீதமில்லை. சிறிய முன்பணத்தை உள்ளிடவும்." };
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
          ? "அந்தக் கட்டணம் கடன் வழங்குபவர்கள் பொதுவாகப் பயன்படுத்தும் 28/43 வழிகாட்டுதலுக்குள் உள்ளது."
          : "அந்தக் கட்டணம் கடன் வழங்குபவர்கள் பொதுவாகப் பயன்படுத்தும் 28/43 வழிகாட்டுதலுக்கு மேலே உள்ளது — இந்த எண்களில் வழிகாட்டுதலுக்குள் மிகப்பெரிய கட்டணம் " + fmtNum(r.maxPmt, 2) + ", இது சுமார் இந்த விலையில் வீட்டை ஆதரிக்கிறது " + fmtNum(r.maxPrice, 2) + " உங்கள் முன்பணத்துடன்.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "கட்டணம் " + fmtNum(r.loan, 2) + " இல் " + fmtNum(r.rate, 2) + "% மீது " + r.years + " ஆண்டுகள் என்பது " + fmtNum(r.value, 2) + " மாதத்திற்கு. சராசரி மாதாந்திர வருமானம் " + fmtNum(r.mi, 2) + " அது முன்-முனை விகிதம் " + fmtNum(r.front, 2) + "% மற்றும் பின்-முனை விகிதம் " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "பின்-முனை விகிதம்: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "பொதுவான வழிகாட்டுதல் வரம்பு: 43%";
        ctx.bar.setAttribute("aria-label", "பின்-முனை விகிதத்தைக் காட்டும் பட்டை " + fmtNum(r.back, 2) + " சதவீதம், 43 சதவீத வழிகாட்டுதல் வரம்புக்கு எதிராக");
        renderTable(ctx.breakBody, [
          ["வீட்டு விலை", fmtNum(r.price, 2)],
          ["முன்பணம்", fmtNum(r.down, 2)],
          ["கடன் வாங்கிய தொகை", fmtNum(r.loan, 2)],
          ["மாதாந்திரக் கட்டணம் (உங்கள் முடிவு)", fmtNum(r.value, 2)],
          ["சராசரி மாதாந்திர வருமானம் (2-ஆண்டு சராசரி ÷ 12)", fmtNum(r.mi, 2)],
          ["முன்-முனை விகிதம் (கட்டணம் மட்டும்)", fmtNum(r.front, 2) + "%"],
          ["பின்-முனை விகிதம் (கட்டணம் + கடன்கள்)", fmtNum(r.back, 2) + "%"],
          ["28/43 வழிகாட்டுதலுக்குள் மிகப்பெரிய கட்டணம்", fmtNum(r.maxPmt, 2)],
          ["வழிகாட்டுதலுக்குள் மிகவும் விலை உயர்ந்த வீடு (உங்கள் முன்பணத்துடன்)", fmtNum(r.maxPrice, 2)],
          ["28/43 வழிகாட்டுதலுக்குள் உள்ளதா?", r.within ? "ஆம்" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "மேலே வெளிப்பாட்டைத் தட்டச்சு செய்யவும் — எடுத்துக்காட்டாக 36/48, 7/4, 12:18 அல்லது 2x+3x — எளிமையாக்கப்பட்ட வடிவம் இங்கே தோன்றும். அது என்ன வகையான வெளிப்பாடு என்பதை முதலில் தேர்ந்தெடுக்கவும்." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய பின்னம் அல்ல. முழு எண்களுடன் மேல்/கீழ் வடிவத்தைப் பயன்படுத்தவும், 36/48 போல." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "பின்னத்தின் கீழ் 0 ஆக இருக்க முடியாது — பூஜ்ஜியத்தால் வகுப்பதற்குப் பதில் இல்லை. கீழ் எண்ணை மாற்றவும்." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("மீப்பெரு பொது வகுத்தி " + Math.abs(num) + " மற்றும் " + den + " என்பது " + d + ".");
          if (d > 1) steps.push("மேல் மற்றும் கீழை வகுக்கவும் " + d + ": " + num + " \u00F7 " + d + " = " + rn + " மற்றும் " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("மேல் மற்றும் கீழ் 1 ஐ விடப் பெரிய பொதுக் காரணியைப் பகிர்ந்து கொள்ளாது, எனவே பின்னம் ஏற்கனவே மிகக் குறைந்த வடிவத்தில் உள்ளது.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "பின்னம்";
          } else {
            kindLabel = "கலப்பு எண்";
            if (rd === 1) { result = String(rn); steps.push("கீழ் மேலைச் சரியாக வகுக்கிறது, எனவே பதில் முழு எண் " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("மேல் கீழை விடச் சிறியது, எனவே அது முறையான பின்னமாகவே இருக்கும்: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("வகுக்கவும் " + rn + " ஆல் " + rd + ": அதாவது " + whole + " முழுமை, உடன் " + rem + " மீதமுள்ளது, கலப்பு எண்ணைத் தருகிறது " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய விகிதம் அல்ல. a:b வடிவத்தைப் பயன்படுத்தவும், 12:18 போல." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய விகிதம் அல்ல. a:b இன் இரண்டு பக்கங்களும் எண்களாக இருக்க வேண்டும், 12:18 போல." };
          if (b === 0) return { state: "invalid", message: "விகிதத்தின் இரண்டாவது எண் 0 ஆக இருக்க முடியாது. அதை மாற்றவும்." };
          if (a < 0 || b < 0) return { state: "invalid", message: "இந்த விகிதக் கருவி நேர்மறை எண்களுடன் செயல்படுகிறது. கழித்தல் குறியை நீக்கவும்." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("இரண்டு பக்கங்களையும் பெருக்கவும் " + scale + " தசமங்களை நீக்க: " + ai + ":" + bi + ".");
          steps.push("மீப்பெரு பொது வகுத்தி " + ai + " மற்றும் " + bi + " என்பது " + g2 + ".");
          if (g2 > 1) steps.push("இரண்டு பக்கங்களையும் வகுக்கவும் " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " மற்றும் " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "விகிதம்";
        } else {
          kindLabel = "இயற்கணிதம்";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய இயற்கணிதப் பின்னம் அல்ல. 6x/9 வடிவத்தைப் பயன்படுத்தவும் — முழு எண்ணின் மீது ஒரு உறுப்பு." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "பின்னத்தின் கீழ் 0 ஆக இருக்க முடியாது. அதை மாற்றவும்." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "இந்தக் கருவி முழு-எண் குணகங்களை எளிமையாக்குகிறது. மாறிக்கு முன் முழு எண்ணைப் பயன்படுத்தவும்." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("மீப்பெரு பொது வகுத்தி " + ci + " மற்றும் " + dn + " என்பது " + gg + ".");
            if (gg > 1) steps.push("குணகம் மற்றும் கீழை வகுக்கவும் " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " மற்றும் " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய வெளிப்பாடு அல்ல. 2x+3x அல்லது 10x-4x போன்ற உறுப்புகளைப் பயன்படுத்தவும்." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” இந்தக் கருவி படிக்கக்கூடிய வெளிப்பாடு அல்ல. 2x+3x, 10x-4x அல்லது 3x+2y போன்ற எளிய உறுப்புகளைப் பயன்படுத்தவும் — ஒரு உறுப்புக்கு ஒரு மாறி, அடைப்புக்குறிகள் அல்லது அடுக்குகள் இல்லை." };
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
            steps.push("ஒத்த உறுப்புகளைக் குழுவாக்கவும் — சரியாக அதே மாறிப் பகுதியைக் கொண்ட உறுப்புகள்.");
            steps.push("ஒவ்வொரு குழுவிற்குள்ளும் குணகங்களைக் கூட்டவும், மாறிப் பகுதியை மாற்றாமல் வைக்கவும்.");
            if (keys.length < combined) steps.push("பூஜ்ஜியமாகக் கூடும் குழுக்கள் முற்றிலும் நீங்குகின்றன.");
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
          sentenceText: r.typed + " எளிமையாகிறது " + r.result + ". கீழுள்ள படிகள் அது எப்படி அங்கே செல்கிறது என்பதைச் சரியாகக் காட்டுகின்றன — எதுவும் முழுமையாக்கப்படவோ மறைக்கப்படவோ இல்லை."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "எளிமையாக்கப்பட்டது: " + r.result;
        ctx.legendB.textContent = "நீங்கள் தட்டச்சு செய்தது: " + r.typed;
        ctx.bar.setAttribute("aria-label", "எளிமையாக்கப்பட்ட முடிவுக்கான பட்டை " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["படி " + (ix + 1), s]; });
        rows.push([r.kindLabel + " மிகக் குறைந்த வடிவத்தில் (உங்கள் முடிவு)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0 }, { id: "contribution", label: "ஆண்டு பங்களிப்பு", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "கருதப்படும் ஆண்டு குறியீட்டு வருவாய்", min: -100, max: 100 }, { id: "cap", label: "உச்சவரம்பு (cap)", min: 0, max: 100 }, { id: "floor", label: "கீழ்வரம்பு (floor)", min: 0, max: 100 }, { id: "participation", label: "பங்கேற்பு விகிதம்", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, years and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "கீழ்வரம்பு உச்சவரம்புக்கு மேல் இருக்க முடியாது. கீழ்வரம்பைக் குறைக்கவும் அல்லது உச்சவரம்பை உயர்த்தவும், விளக்கம் இங்கே தோன்றும்." };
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
          sentenceText: "வரவு வைக்கப்படும் விகிதம் " + fmtPct(r.credited) + " ஆண்டுக்கு எனில், " + fmtNum(r.principal, 2) + " மற்றும் கூடுதலாக " + fmtNum(r.contrib, 2) +
            " ஆண்டுக்கு வளர்ந்து " + fmtNum(r.value, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". இது குறியீட்டு வரவு எப்படி வேலை செய்கிறது என்பதற்கான விளக்கம் \u2014 பாலிசி மேற்கோள் அல்ல, காப்பீட்டு ஆலோசனையும் அல்ல."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "வரவு வைக்கப்பட்ட வளர்ச்சி: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "நீங்கள் போட்ட பணம்: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "வரவு வைக்கப்பட்ட வளர்ச்சியைக் காட்டும் பட்டை " + fmtNum(r.growth, 2) + " இறுதி மதிப்பிலிருந்து " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["தொடக்க தொகை", fmtNum(r.principal, 2)],
          ["சேர்க்கப்பட்ட பங்களிப்புகள்", fmtNum(r.paidIn - r.principal, 2)],
          ["நீங்கள் போட்ட மொத்தம்", fmtNum(r.paidIn, 2)],
          ["வரவு வைக்கப்பட்ட வளர்ச்சி", fmtNum(r.growth, 2)],
          ["ஒவ்வொரு ஆண்டும் வரவு விகிதம்", fmtPct(r.credited)],
          ["இறுதி மதிப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "இலக்கு எதிர்கால மதிப்பு", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0, allowZero: false }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "விகிதம் பூஜ்ஜியமாக இருந்தால் பணம் ஒருபோதும் வளராது, எனவே நேரத்தைக் கணக்கிட முடியாது. பூஜ்ஜியத்திற்கு மேல் விகிதத்தை உள்ளிடவும்." };
        if (fv <= p) return { state: "invalid", message: "இலக்கு தொடக்க தொகையை விட அதிகமாக இல்லை, எனவே கணக்கிட வளர்ச்சி நேரம் இல்லை. தொடக்க தொகையை விட அதிகமான இலக்கை உள்ளிடவும்." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "ஆண்டுக்கு ஒருமுறை" : r.n + " ஆண்டுக்கு முறை";
        var sentence;
        if (r.mode === "principal") {
          sentence = "அடைய " + fmtNum(r.fv, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " இல் " + fmtPct(r.rate) +
            " ஆண்டுக்கு, கூட்டு " + nText + ", நீங்கள் தொடங்க வேண்டும் " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " வளர்ந்து " + fmtNum(r.fv, 2) + " இல் " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " ஆண்டு விகிதம் இருந்தால் மட்டுமே " + fmtPct(r.rate) + ", கூட்டு " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " க்கு தேவை " + fmtNum(r.years, 2) + " ஆண்டுகள் வளர்ந்து அடைய " + fmtNum(r.fv, 2) + " இல் " + fmtPct(r.rate) +
            " ஆண்டுக்கு, கூட்டு " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "தொடக்க தொகை (உங்கள் முடிவு): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "இலக்கு எதிர்கால மதிப்பு: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "தொடக்க தொகையைக் காட்டும் பட்டை " + fmtNum(r.principal, 2) + " இலக்கு எதிர்கால மதிப்பிலிருந்து " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "தேவையான வளர்ச்சி: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "தொடக்க தொகை: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "தேவையான வளர்ச்சியைக் காட்டும் பட்டை " + fmtNum(r.fv - r.principal, 2) + " இலக்கு எதிர்கால மதிப்பிலிருந்து " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["இலக்கு எதிர்கால மதிப்பு", fmtNum(r.fv, 2)],
          ["தொடக்க தொகை" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["ஆண்டு விகிதம்" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["ஆண்டுகள்" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["கூட்டு", r.n === 1 ? "ஆண்டுக்கு ஒருமுறை" : r.n + " ஆண்டுக்கு முறை"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "தொடக்க தொகை", min: 0 }, { id: "rate", label: "ஆண்டு வட்டி விகிதம்", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "ஒவ்வொரு காலத்திலும் எடுக்கப்படும் தொகை", min: 0 }],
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
        var freq = r.n === 1 ? "ஒவ்வொரு ஆண்டும்" : r.n === 2 ? "ஒவ்வொரு அரை ஆண்டும்" : r.n === 4 ? "ஒவ்வொரு காலாண்டும்" : r.n === 12 ? "ஒவ்வொரு மாதமும்" : "ஒவ்வொரு காலமும்";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " இல் " + fmtPct(r.rate) + " ஆண்டுக்கு, எடுத்துக்கொண்டு " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", தீர்ந்துவிடும் ஆண்டில் " + Math.ceil(r.depPeriod / r.n) + " \u2014 அதன் பிறகு எடுக்க எதுவும் மீதமில்லை. மொத்தமாக நீங்கள் எடுத்தது " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " இல் " + fmtPct(r.rate) + " ஆண்டுக்கு, எடுத்துக்கொண்டு " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", மீதம் வைக்கிறது " + fmtNum(r.value, 2) + " க்குப் பிறகு " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". நீங்கள் எடுத்தது " + fmtNum(r.totW, 2) + " வழியில்.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "சம்பாதித்த வட்டி: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "தொடக்க தொகை: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "சம்பாதித்த வட்டியைக் காட்டும் பட்டை " + fmtNum(r.totI, 2) + " தொடக்க தொகைக்கு எதிராக " + fmtNum(r.principal, 2));
        var rows = [
          ["தொடக்க தொகை", fmtNum(r.principal, 2)],
          ["சம்பாதித்த வட்டி", fmtNum(r.totI, 2)],
          ["மொத்தம் எடுக்கப்பட்டது", fmtNum(r.totW, 2)],
          ["இறுதி இருப்பு (உங்கள் முடிவு)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["பணம் தீர்ந்துவிடும்", "ஆண்டு " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "ஆண்டுகளில் வயது", min: 10, max: 100 }, { id: "weight", label: "கிலோகிராமில் எடை", min: 30, max: 300 }, { id: "height", label: "சென்டிமீட்டரில் உயரம்", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201Cஉடல் கொழுப்பு\u201D 1 முதல் 70 வரையிலான சதவீதமாக இருக்க வேண்டும், அல்லது பெட்டியை காலியாக விட வேண்டும். எண்ணைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்." };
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
        var diffText = diff === 0 ? "உங்கள் உண்மையான வயதுக்கு சமம்" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " ஆண்டு " : " ஆண்டுகள் ") + (diff > 0 ? "உங்கள் உண்மையான வயதை விட அதிகம்" : "உங்கள் உண்மையான வயதை விட குறைவு");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "உங்கள் ஓய்வு எரிப்பு (BMR) சுமார் " + fmtNum(r.bmr, 0) + " கலோரிகள் ஒரு நாளைக்கு. Mifflin-St Jeor வயது வளைவில் அது ஒரு " +
            fmtNum(r.value, 0) + " வயதுடையவரின் எரிப்பு, உங்கள் உடலமைப்புக்கு, எனவே உங்கள் வளர்சிதை வயது சுமார் " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". இது ஒரு மதிப்பீடு மட்டுமே, மருத்துவ அளவீடு அல்ல."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "வளர்சிதை வயது: " + fmtNum(r.value, 0) + " ஆண்டுகள்";
        ctx.legendB.textContent = "உங்கள் உண்மையான வயது: " + fmtNum(r.age, 0) + " ஆண்டுகள்";
        ctx.bar.setAttribute("aria-label", "வளர்சிதை வயதைக் காட்டும் பட்டை " + fmtNum(r.value, 0) + " 90 ஆண்டுகள் வரையிலான அளவில்");
        renderTable(ctx.breakBody, [
          ["உங்கள் உண்மையான வயது", fmtNum(r.age, 0) + " ஆண்டுகள்"],
          ["ஓய்வு எரிப்பு (BMR)", fmtNum(r.bmr, 0) + " கலோரிகள் ஒரு நாளைக்கு"],
          ["BMR முறை", r.method === "katch" ? "Katch-McArdle (உங்கள் உடல் கொழுப்பைப் பயன்படுத்துகிறது)" : "Mifflin-St Jeor சமன்பாடு"],
          ["வளர்சிதை வயது (உங்கள் முடிவு)", fmtNum(r.value, 0) + " ஆண்டுகள்"],
          ["உங்கள் உண்மையான வயதுடன் ஒப்பிடும்போது", diff === 0 ? "அதே" : Math.abs(diff) + (Math.abs(diff) === 1 ? " ஆண்டு " : " ஆண்டுகள் ") + (diff > 0 ? "அதிகம்" : "குறைவு")]
        ]);
      }
    };
