ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "तिथियों में से एक वास्तविक कैलेंडर तिथि नहीं है। कैलेंडर बॉक्स से दोनों तिथियाँ चुनें।" };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "जन्म तिथि 1900 या बाद में होनी चाहिए। कृपया बाद की तिथि चुनें।" };
if (asof < dob) return { state: "invalid", message: "जन्म तिथि उस तिथि के बाद है जिसकी ओर आप माप रहे हैं। उस तिथि के दिन या उससे पहले की जन्म तिथि चुनें।" };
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
return r.years + (r.years === 1 ? " वर्ष, " : " वर्ष, ") + r.months + (r.months === 1 ? " माह, " : " महीने, ") + r.days + (r.days === 1 ? " दिन" : " दिन");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " वर्ष, " : " वर्ष, ") + r.months + (r.months === 1 ? " माह, " : " महीने, ") + r.days + (r.days === 1 ? " दिन" : " दिन");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "आपकी उम्र है " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " कुल दिन।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "उम्र: " + text;
ctx.legendB.textContent = "कुल जिए गए दिन: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "वर्षों में उम्र दिखाता बार " + r.years + " 100 के पैमाने पर");
renderTable(ctx.breakBody, [
["उम्र (आपका परिणाम)", text],
["कुल महीने", fmtNum(r.totalMonths, 0)],
["कुल सप्ताह", fmtNum(r.totalWeeks, 0)],
["कुल दिन", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "कार कीमत", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "ब्याज दर", min: 0, max: 100 }, { id: "years", label: "वर्षों में अवधि", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "जमा राशि कार कीमत से अधिक नहीं हो सकती। कृपया जमा राशि घटाएँ या कीमत बढ़ाएँ।" };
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
sentenceText: "आपका मासिक भुगतान है " + fmtNum(r.value, 2) + " उधार लेने के लिए " + fmtNum(r.borrowed, 2) +
" (एक कार जिसकी कीमत " + fmtNum(r.price, 2) + " घटा जमा राशि " + fmtNum(r.deposit, 2) + ") से अधिक " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "कुल ब्याज: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "उधार ली गई राशि: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "कुल ब्याज दिखाता बार " + fmtNum(r.interest, 2) + " कुल भुगतान में से " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["कार कीमत", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["उधार ली गई राशि", fmtNum(r.borrowed, 2)],
["मासिक भुगतान (आपका परिणाम)", fmtNum(r.value, 2)],
["कुल ब्याज", fmtNum(r.interest, 2)],
["से अधिक कुल भुगतान " + fmtNum(r.years, 0) + " वर्ष", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "सेंटीमीटर में ऊँचाई 50 से 250 के बीच होनी चाहिए। कृपया उस सीमा में ऊँचाई दर्ज करें।" };
if (w < 10 || w > 400) return { state: "invalid", message: "किलोग्राम में वज़न 10 से 400 के बीच होना चाहिए। कृपया उस सीमा में वज़न दर्ज करें।" };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "इंच में ऊँचाई 20 से 100 के बीच होनी चाहिए। कृपया उस सीमा में ऊँचाई दर्ज करें।" };
if (w < 22 || w > 880) return { state: "invalid", message: "पाउंड में वज़न 22 से 880 के बीच होना चाहिए। कृपया उस सीमा में वज़न दर्ज करें।" };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "स्वस्थ वज़न" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "आपका BMI है " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "आपका BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "आपकी ऊँचाई के लिए स्वस्थ वज़न: " + fmtNum(r.low, 1) + " तक " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "आपका BMI दिखाता बार " + fmtNum(r.value, 1) + " 40 के पैमाने पर");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " में")],
["BMI (आपका परिणाम)", fmtNum(r.value, 1)],
["Category", r.cat],
["आपकी ऊँचाई के लिए स्वस्थ वज़न सीमा", fmtNum(r.low, 1) + " तक " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "किलोग्राम में वज़न", min: 30, max: 300 }, { id: "height", label: "सेंटीमीटर में ऊँचाई", min: 100, max: 250 }, { id: "age", label: "वर्षों में उम्र", min: 10, max: 100 }],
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
sentenceText: "आपकी आधार चयापचय दर (BMR) लगभग है " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " प्रतिदिन कैलोरी";
ctx.legendB.textContent = "हल्की गतिविधि के साथ दैनिक ज़रूरत: " + fmtNum(Math.round(r.value * 1.375), 0) + " कैलोरी";
ctx.bar.setAttribute("aria-label", "BMR दिखाता बार " + fmtNum(r.value, 0) + " 3,000 के पैमाने पर");
renderTable(ctx.breakBody, [
["आराम पर BMR (आपका परिणाम)", fmtNum(r.value, 0) + " प्रतिदिन कैलोरी"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " प्रतिदिन कैलोरी"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " प्रतिदिन कैलोरी"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " प्रतिदिन कैलोरी"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "किलोग्राम में वज़न", min: 30, max: 300 }, { id: "height", label: "सेंटीमीटर में ऊँचाई", min: 100, max: 250 }, { id: "age", label: "वर्षों में उम्र", min: 10, max: 100 }],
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
sentenceText: "आपकी दैनिक कैलोरी ज़रूरत (TDEE) लगभग है " + fmtNum(r.value, 0) + " प्रतिदिन कैलोरी। यह आपकी आराम वाली जलन है " +
fmtNum(r.bmr, 0) + " कैलोरी गुणा गतिविधि गुणांक " + r.act + "। यह केवल मार्गदर्शन है, आहार योजना नहीं।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "दैनिक कैलोरी (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "आराम वाली जलन (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "दैनिक कैलोरी दिखाता बार " + fmtNum(r.value, 0) + " 4,000 के पैमाने पर");
renderTable(ctx.breakBody, [
["आराम वाली जलन (BMR)", fmtNum(r.bmr, 0) + " प्रतिदिन कैलोरी"],
["गतिविधि गुणांक", String(r.act)],
["दैनिक कैलोरी, TDEE (आपका परिणाम)", fmtNum(r.value, 0) + " प्रतिदिन कैलोरी"],
["प्रति सप्ताह लगभग आधा किलोग्राम घटाने के लिए", fmtNum(r.value - 500, 0) + " प्रतिदिन कैलोरी"],
["धीरे-धीरे वज़न बढ़ाने के लिए", fmtNum(r.value + 500, 0) + " प्रतिदिन कैलोरी"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0 }, { id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " बढ़कर हो जाता है " + fmtNum(r.value, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष, चक्रवृद्धि " + (r.n === 1 ? "वर्ष में एक बार" : r.n + " बार प्रति वर्ष") + ", आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "अर्जित ब्याज: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "आरंभिक राशि: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "अर्जित ब्याज दिखाता बार " + fmtNum(r.interest, 2) + " भविष्य मूल्य में से " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["आरंभिक राशि", fmtNum(r.principal, 2)],
["अर्जित ब्याज", fmtNum(r.interest, 2)],
["भविष्य मूल्य (आपका परिणाम)", fmtNum(r.value, 2)],
["प्रभावी वार्षिक दर", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "तिथियों में से एक वास्तविक कैलेंडर तिथि नहीं है। कैलेंडर बॉक्स से दोनों तिथियाँ चुनें।" };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "दोनों तिथियाँ 1900 और 2100 के बीच होनी चाहिए। कृपया उस सीमा के भीतर तिथियाँ चुनें।" };
}
var g = readNums(v, [{ id: "days", label: "दिनों की संख्या", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " दिन" : " दिन"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " दिन" : " दिन");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " दिन पहले " : fmtNum(r.days, 0) + " दिन बाद ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "हैं " + betweenText + " के बीच " + fmtDateLong(r.start) + " और " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " है " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "तिथियों के बीच के दिन: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "बार दिखा रहा है " + betweenText + " एक वर्ष के पैमाने पर");
renderTable(ctx.breakBody, [
["दो तिथियों के बीच के दिन (आपका परिणाम)", betweenText],
[fmtNum(r.days, 0) + " दिन बाद " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " दिन पहले " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "बिक्री मूल्य है " + fmtNum(r.value, 2) + " बचत के बाद " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% छूट की कीमत पर " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "बिक्री मूल्य: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "आप बचाते हैं: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "बिक्री मूल्य दिखाता बार " + fmtNum(r.value, 2) + " पूरी कीमत में से " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["पूरी कीमत", fmtNum(r.price, 2)],
["छूट (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["आप बचाते हैं", fmtNum(r.saved, 2)],
["बिक्री मूल्य (आपका परिणाम)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "पहली ऊपर वाली संख्या", min: -LIMIT, max: LIMIT }, { id: "d1", label: "पहली नीचे वाली संख्या", min: -LIMIT, max: LIMIT }, { id: "n2", label: "दूसरी ऊपर वाली संख्या", min: -LIMIT, max: LIMIT }, { id: "d2", label: "दूसरी नीचे वाली संख्या", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "भिन्न के नीचे शून्य नहीं हो सकता। किसी भी शून्य नीचे वाली संख्या को दूसरी संख्या में बदलें।" };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "भिन्नों के ऊपर और नीचे पूर्ण संख्याएँ चाहिए। पूर्ण संख्याएँ टाइप करें, उदाहरण के लिए 2 पर 1।" };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "आप शून्य मूल्य वाली भिन्न से भाग नहीं दे सकते। दूसरी भिन्न को ऐसी भिन्न में बदलें जो शून्य न हो।" };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (लगभग " + fmtNum(r.value, 2) + " दशमलव के रूप में)।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "उत्तर: " + frac;
ctx.legendB.textContent = "दशमलव के रूप में: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "उत्तर दिखाता बार " + frac + " 1 के हिस्से के रूप में");
renderTable(ctx.breakBody, [
["पहली भिन्न", r.n1 + "/" + r.d1],
["दूसरी भिन्न", r.n2 + "/" + r.d2],
["भिन्न के रूप में उत्तर (आपका परिणाम)", frac],
["दशमलव के रूप में उत्तर", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("AUD", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("AUD", r.salary) +
", बिना किसी कटौती या ऑफसेट के दावे के निकाला गया। Medicare levy शामिल नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "कर-मुक्त सीमा: A$18,200";
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("AUD", r.value) + " वेतन में से " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("AUD", r.salary)],
["कर-मुक्त सीमा", "A$18,200"],
["आयकर (आपका परिणाम)", fmtMoney("AUD", r.value)],
["प्रति माह आयकर", fmtMoney("AUD", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका संघीय आयकर है " + fmtMoney("CAD", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("CAD", r.salary) +
", मूल व्यक्तिगत राशि क्रेडिट के बाद " + fmtMoney("CAD", r.credit) + "। प्रांतीय कर शामिल नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "संघीय आयकर: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "मूल व्यक्तिगत राशि: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "संघीय आयकर दिखाता बार " + fmtMoney("CAD", r.value) + " वेतन में से " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("CAD", r.salary)],
["क्रेडिट से पहले बैंडों पर कर", fmtMoney("CAD", r.gross)],
["मूल व्यक्तिगत राशि", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["संघीय आयकर (आपका परिणाम)", fmtMoney("CAD", r.value)],
["प्रति माह संघीय कर", fmtMoney("CAD", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }, { id: "code", label: "कर कोड संख्या", min: 0, max: 9999 }],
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
sentenceText: "आपका आयकर है " + fmtMoney("GBP", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("GBP", r.salary) +
", व्यक्तिगत भत्ते के बाद " + fmtMoney("GBP", r.pa) + " कर कोड पर " + fmtNum(r.code, 0) + "L. राष्ट्रीय बीमा शामिल नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "आयकर: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "कर योग्य आय: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "आयकर दिखाता बार " + fmtMoney("GBP", r.value) + " वेतन में से " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("GBP", r.salary)],
["व्यक्तिगत भत्ता", "\u2212" + fmtMoney("GBP", r.pa)],
["कर योग्य आय", fmtMoney("GBP", r.taxable)],
["आयकर (आपका परिणाम)", fmtMoney("GBP", r.value)],
["प्रति माह आयकर", fmtMoney("GBP", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका संघीय आयकर है " + fmtMoney("USD", r.value) + " प्रति वर्ष, वेतन पर " + fmtMoney("USD", r.salary) +
", के बाद " + fmtMoney("USD", r.ded) + " मानक कटौती। राज्य कर और FICA शामिल नहीं हैं।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "संघीय आयकर: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "कर योग्य आय: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "संघीय आयकर दिखाता बार " + fmtMoney("USD", r.value) + " वेतन में से " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("USD", r.salary)],
["मानक कटौती", "\u2212" + fmtMoney("USD", r.ded)],
["कर योग्य आय", fmtMoney("USD", r.taxable)],
["संघीय आयकर (आपका परिणाम)", fmtMoney("USD", r.value)],
["प्रति माह संघीय कर", fmtMoney("USD", r.monthly)],
["प्रभावी कर दर", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "नाममात्र वार्षिक दर", min: 0, max: 100 }],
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
sentenceText: "वार्षिक प्रतिफल (APY) है " + fmtPct(r.value) + " नाममात्र दर के लिए " + fmtNum(r.rate, 2) +
"% प्रति वर्ष चक्रवृद्धि " + (r.n === 1 ? "वर्ष में एक बार" : r.n + " बार प्रति वर्ष") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "नाममात्र दर: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "वार्षिक प्रतिफल दिखाता बार " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["नाममात्र वार्षिक दर", fmtPct(r.rate)],
["प्रति वर्ष चक्रवृद्धि बार", String(r.n)],
["वार्षिक प्रतिफल, APY (आपका परिणाम)", fmtPct(r.value)],
["एक वर्ष में 100 कितना हो जाता है", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ऋण राशि", min: 0 }, { id: "rate", label: "ब्याज दर", min: 0, max: 100 }, { id: "years", label: "वर्षों में अवधि", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "आपका मासिक भुगतान है " + fmtNum(r.value, 2) + " के ऋण के लिए " + fmtNum(r.loan, 2) +
" से अधिक " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "कुल ब्याज: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "उधार ली गई राशि: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "कुल ब्याज दिखाता बार " + fmtNum(r.interest, 2) + " कुल भुगतान में से " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["उधार ली गई राशि", fmtNum(r.loan, 2)],
["मासिक भुगतान (आपका परिणाम)", fmtNum(r.value, 2)],
["कुल ब्याज", fmtNum(r.interest, 2)],
["से अधिक कुल भुगतान " + fmtNum(r.years, 0) + " वर्ष", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "ऋण राशि", min: 0 }, { id: "rate", label: "ब्याज दर", min: 0, max: 100 }, { id: "years", label: "वर्षों में अवधि", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "आपका मासिक भुगतान है " + fmtMoney(cur, r.value) + " के ऋण के लिए " + fmtMoney(cur, r.loan) +
" से अधिक " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष।"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "कुल ब्याज: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "कुल ब्याज दिखाता बार " + fmtMoney(cur, r.interest) + " कुल भुगतान में से " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["ऋण राशि", fmtMoney(cur, r.loan)],
["मासिक भुगतान (आपका परिणाम)", fmtMoney(cur, r.value)],
["कुल ब्याज", fmtMoney(cur, r.interest)],
["से अधिक कुल भुगतान " + fmtNum(r.years, 0) + " वर्ष", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " वृद्धि" : (r.value < 0 ? " कमी" : " कोई बदलाव नहीं");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "वृद्धि" : (r.value < 0 ? "कमी" : "कोई बदलाव नहीं");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "से " + fmtNum(r.a, 2) + " तक " + fmtNum(r.b, 2) + " है " + word + " का " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "नया मान: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "दो मानों में से बड़े के मुकाबले मापा गया";
ctx.bar.setAttribute("aria-label", "नया मान दिखाता बार " + fmtNum(r.b, 2) + " पुराने मान के मुकाबले " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["पुराना मान", fmtNum(r.a, 2)],
["नया मान", fmtNum(r.b, 2)],
["अंतर (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["बदलाव (आपका परिणाम)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% का " + fmtNum(r.b, 2) + " है " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "आपका परिणाम: " + fmtNum(part, 2);
ctx.legendB.textContent = "शेष: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "बार दिखा रहा है " + fmtNum(part, 2) + " में से " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% का " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% का " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% का " + fmtNum(r.b, 2) + " (आपका परिणाम)", fmtNum(part, 2)],
["शेष क्या है (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["पूर्ण संख्या", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "वर्तमान बचत", min: 0 }, { id: "monthly", label: "मासिक बचत", min: 0 }, { id: "rate", label: "आप जिस वार्षिक वृद्धि दर की अपेक्षा करते हैं", min: 0, max: 100 }, { id: "years", label: "सेवानिवृत्ति तक के वर्ष", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "आपकी बचत की कीमत हो सकती है " + fmtNum(r.value, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" यदि वे बढ़ें " + fmtNum(r.rate, 2) + "% प्रति वर्ष और आप बचाते हैं " + fmtNum(r.monthly, 2) +
" प्रति माह, आपकी अपनी मुद्रा में। वृद्धि दर आपकी अपनी धारणा है, वादा नहीं।"
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "वृद्धि: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "आप जो देते हैं: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "वृद्धि दिखाता बार " + fmtNum(r.growth, 2) + " अनुमानित राशि में से " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["वर्तमान बचत", fmtNum(r.current, 2)],
["मासिक बचत", fmtNum(r.monthly, 2)],
["आप कुल कितना देते हैं", fmtNum(r.paid, 2)],
["वृद्धि " + fmtNum(r.rate, 2) + "% प्रति वर्ष", fmtNum(r.growth, 2)],
["अनुमानित राशि (आपका परिणाम)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }, { id: "hours", label: "प्रति सप्ताह घंटे", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "प्रति वर्ष काम किए गए सप्ताह", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "आपकी प्रति घंटा दर है " + fmtNum(r.value, 2) + " वार्षिक वेतन के लिए " + fmtNum(r.salary, 2) +
" पर " + fmtNum(r.hours, 0) + " घंटे प्रति सप्ताह, " + fmtNum(r.weeks, 0) + " सप्ताह प्रति वर्ष, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "प्रति घंटा दर: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "प्रति वर्ष घंटे: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "प्रति घंटा दर दिखाता बार " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["वार्षिक वेतन", fmtNum(r.salary, 2)],
["प्रति सप्ताह घंटे", fmtNum(r.hours, 0)],
["प्रति वर्ष सप्ताह", fmtNum(r.weeks, 0)],
["प्रति वर्ष घंटे", fmtNum(r.hoursYear, 0)],
["प्रति घंटा दर (आपका परिणाम)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "कर से पहले कीमत", min: 0 }, { id: "rate", label: "बिक्री कर दर", min: 0, max: 100 }],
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
sentenceText: "भुगतान योग्य कुल है " + fmtNum(r.value, 2) + ": की कीमत " + fmtNum(r.price, 2) + " जमा बिक्री कर " +
fmtNum(r.tax, 2) + " पर " + fmtNum(r.rate, 2) + "%, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "बिक्री कर: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "कर से पहले कीमत: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "बिक्री कर दिखाता बार " + fmtNum(r.tax, 2) + " कुल में से " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["कर से पहले कीमत", fmtNum(r.price, 2)],
["बिक्री कर दर", fmtNum(r.rate, 2) + "%"],
["बिक्री कर", fmtNum(r.tax, 2)],
["भुगतान योग्य कुल (आपका परिणाम)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "लक्ष्य राशि", min: 0, allowZero: false }, { id: "years", label: "बचत के वर्ष", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }],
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
sentenceText: "बचाएँ " + fmtNum(r.value, 2) + " प्रति माह, " + fmtNum(r.months, 0) + " महीने तक पहुँचने के लिए " +
fmtNum(r.target, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " पर " + fmtNum(r.rate, 2) + "% प्रति वर्ष, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "आप जमा करते हैं: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "ब्याज जोड़ता है: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "आप जो देते हैं, वह दिखाता बार " + fmtNum(r.paid, 2) + " लक्ष्य में से " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["लक्ष्य राशि", fmtNum(r.target, 2)],
["मासिक बचत (आपका परिणाम)", fmtNum(r.value, 2)],
["बचत के महीने", fmtNum(r.months, 0)],
["आप कुल कितना देते हैं", fmtNum(r.paid, 2)],
["रास्ते में अर्जित ब्याज", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "वह योग बहुत लंबा है। इसे 200 अक्षरों से कम रखें।" };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "वह योग नहीं निकाला जा सकता: " + (e && e.message ? e.message : "कोष्ठक और प्रतीक जाँचें।") + " कोण डिग्री में हैं, और % का अर्थ प्रतिशत है (50% = 0.5)।" };
}
if (!isFinite(value)) return { state: "invalid", message: "वह योग संख्या के रूप में दिखाने के लिए बहुत बड़ा है। छोटी संख्याएँ आज़माएँ।" };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + "। कोण डिग्री में हैं, और उत्तर आधा ऊपर पूर्णांकित करके 10 दशमलव स्थानों तक दिया जाता है।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "उत्तर: " + fmtSci(r.value);
ctx.legendB.textContent = "योग: " + r.expr;
ctx.bar.setAttribute("aria-label", "उत्तर दिखाता बार " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["उत्तर (आपका परिणाम)", fmtSci(r.value)],
["2 दशमलव स्थानों तक उत्तर", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0 }, { id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "कुल है " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " जमा " + fmtNum(r.interest, 2) +
" साधारण ब्याज का " + fmtNum(r.rate, 2) + "% प्रति वर्ष के लिए " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "अर्जित ब्याज: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "आरंभिक राशि: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "ब्याज दिखाता बार " + fmtNum(r.interest, 2) + " कुल में से " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["आरंभिक राशि", fmtNum(r.principal, 2)],
["साधारण ब्याज", fmtNum(r.interest, 2)],
["कुल राशि (आपका परिणाम)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "मानक विचलन के लिए कम से कम दो संख्याएँ चाहिए। दो या अधिक संख्याएँ टाइप करें, अल्पविराम से अलग।" };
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
sentenceText: "आपके का मानक विचलन " + r.nums.length + " संख्याएँ हैं " + fmtNum(r.value, 4) +
" (जनसंख्या मानक विचलन, माध्य से निकाला गया " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "मानक विचलन: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "माध्य: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "मानक विचलन दिखाता बार " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["कितनी संख्याएँ", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["मानक विचलन (आपका परिणाम)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("AUD", r.value) + " प्रति वर्ष (" + fmtMoney("AUD", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("AUD", r.salary) + " आयकर और Medicare levy के बाद। आपका नियोक्ता भी देता है " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "कर और levy घटाए गए: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("AUD", r.value) + " वेतन में से " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("AUD", r.salary)],
["आयकर", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare levy (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("AUD", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("AUD", r.monthly)],
["आपके नियोक्ता द्वारा दिया गया super (12%, ऊपर)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("CAD", r.value) + " प्रति वर्ष (" + fmtMoney("CAD", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("CAD", r.salary) + " संघीय आयकर, CPP और EI के बाद। प्रांतीय कर शामिल नहीं है, और Quebec कवर नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "संघीय कर, CPP और EI घटाए गए: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("CAD", r.value) + " वेतन में से " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("CAD", r.salary)],
["संघीय आयकर", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (दूसरा अतिरिक्त योगदान)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["रोज़गार बीमा (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("CAD", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }, { id: "code", label: "कर कोड संख्या", min: 0, max: 9999 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("GBP", r.value) + " प्रति वर्ष (" + fmtMoney("GBP", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("GBP", r.salary) + " आयकर और राष्ट्रीय बीमा के बाद, कर कोड पर " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "कर और राष्ट्रीय बीमा घटाए गए: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("GBP", r.value) + " वेतन में से " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("GBP", r.salary)],
["आयकर", "\u2212" + fmtMoney("GBP", r.tax)],
["राष्ट्रीय बीमा (वर्ग 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("GBP", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "वार्षिक वेतन", min: 0 }],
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
sentenceText: "आपका घर ले जाने वाला वेतन है " + fmtMoney("USD", r.value) + " प्रति वर्ष (" + fmtMoney("USD", r.monthly) +
" प्रति माह) वेतन से " + fmtMoney("USD", r.salary) + " संघीय आयकर और FICA के बाद। राज्य कर शामिल नहीं है।"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "घर ले जाने वाला वेतन: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "कर और FICA घटाए गए: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "घर ले जाने वाला वेतन दिखाता बार " + fmtMoney("USD", r.value) + " वेतन में से " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["सकल वेतन", fmtMoney("USD", r.salary)],
["संघीय आयकर", "\u2212" + fmtMoney("USD", r.fed)],
["सामाजिक सुरक्षा (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% और यदि लागू हो तो अतिरिक्त 0.9%)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["प्रति वर्ष घर ले जाने वाला वेतन (आपका परिणाम)", fmtMoney("USD", r.value)],
["प्रति माह घर ले जाने वाला वेतन", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "समयों में से एक मान्य नहीं है। घंटे 0 से 23 और मिनट 0 से 59 चलते हैं।" };
var g = readNums(v, [{ id: "hours", label: "जोड़ने या घटाने वाले घंटे", min: 0, max: 23 }, { id: "minutes", label: "जोड़ने या घटाने वाले मिनट", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "घटा " : "जमा ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "के बीच का समय " + fmtClock(r.start) + " और " + fmtClock(r.end) + " है " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " है " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "दो समयों के बीच का समय: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "बार दिखा रहा है " + durText + " पूरे दिन में से");
renderTable(ctx.breakBody, [
["दो समयों के बीच का समय (आपका परिणाम)", durText],
[fmtClock(r.start) + " जमा " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " घटा " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "बिल कुल", min: 0 }, { id: "tip", label: "टिप प्रतिशत", min: 0, max: 100 }, { id: "people", label: "लोगों की संख्या", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "प्रत्येक " + fmtNum(r.people, 0) + " लोग देते हैं " + fmtNum(r.value, 2) + ": का बिल " + fmtNum(r.bill, 2) +
" जमा टिप " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) है " + fmtNum(r.total, 2) + " कुल में, आपकी अपनी मुद्रा में।"
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "प्रत्येक व्यक्ति देता है: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "टिप: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "टिप दिखाता बार " + fmtNum(r.tipAmt, 2) + " कुल में से " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["टिप (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["भुगतान योग्य कुल", fmtNum(r.total, 2)],
["लोगों की संख्या", fmtNum(r.people, 0)],
["प्रत्येक व्यक्ति देता है (आपका परिणाम)", fmtNum(r.value, 2)],
["प्रति व्यक्ति टिप", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT दर", min: 0, max: 100 }],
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
? "VAT के बिना कीमत है " + fmtNum(r.net, 2) + ": के भीतर VAT " + fmtNum(r.gross, 2) + " पर " + fmtNum(r.rate, 2) + "% है " + fmtNum(r.vat, 2) + "."
: "VAT सहित कीमत है " + fmtNum(r.gross, 2) + ": का VAT " + fmtNum(r.vat, 2) + " पर " + fmtNum(r.rate, 2) + "% पर " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "शुद्ध मूल्य: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "VAT दिखाता बार " + fmtNum(r.vat, 2) + " सकल मूल्य में से " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["शुद्ध मूल्य (VAT के बिना)", fmtNum(r.net, 2)],
["पर VAT " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["सकल मूल्य (VAT सहित)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " है " + fmtPct(r.value) + " का " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "भाग: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "पूरे का शेष: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "बार दिखा रहा है " + fmtNum(r.a, 2) + " के रूप में " + fmtPct(r.value) + " का " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["पूर्ण संख्या", fmtNum(r.b, 2)],
["हिस्सा (आपका परिणाम)", fmtPct(r.value)],
["पूरे का शेष (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
