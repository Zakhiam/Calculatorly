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
