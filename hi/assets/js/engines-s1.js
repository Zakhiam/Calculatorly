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


ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "शेयरों की संख्या", min: 0, allowZero: false }, { id: "price", label: "शेयर की कीमत", min: 0, allowZero: false }, { id: "div", label: "प्रति शेयर वार्षिक लाभांश", min: 0 }, { id: "divgrowth", label: "प्रति वर्ष लाभांश वृद्धि", min: -90, max: 100 }, { id: "pricegrowth", label: "प्रति वर्ष शेयर कीमत वृद्धि", min: -90, max: 100 }, { id: "years", label: "वर्ष", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "लाभांश कर दर", min: 0, max: 100 }],
          "शेयर, कीमत, लाभांश और वर्ष डालें और अनुमान यहाँ दिखता है — कोई बटन दबाना नहीं है।");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“वर्ष” वर्षों की पूर्ण संख्या होनी चाहिए, क्योंकि यहाँ लाभांश साल में एक बार दिया जाता है। कृपया पूर्ण संख्या डालें।" };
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
          sentenceText: fmtNum(r.startShares, 2) + " शेयर खरीदे गए " + fmtNum(r.startValue, 2) + " के हो सकते हैं " + fmtNum(r.value, 2) +
            " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "वर्ष", "वर्ष") + ", देते हुए " + fmtNum(r.totalDiv, 2) +
            " रास्ते में कर के बाद लाभांश के रूप में, आपकी अपनी मुद्रा में। लाभांश और कीमतें आपकी अपनी धारणाएँ हैं, कोई वादा नहीं।"
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "मूल्य में वृद्धि: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "शुरुआती मूल्य: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "बार मूल्य में वृद्धि दिखाता है " + fmtNum(growth, 2) + " अंतिम मूल्य में से " + fmtNum(r.value, 2));
        var rows = [
          ["शुरुआती मूल्य (" + fmtNum(r.startShares, 2) + " शेयर " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["कुल प्राप्त लाभांश (कर के बाद)", fmtNum(r.totalDiv, 2)],
          ["अंत में शेयर", fmtNum(r.endShares, 2)],
          ["अंत में शेयर की कीमत", fmtNum(r.endPrice, 2)],
          ["अंतिम पोर्टफोलियो मूल्य (आपका परिणाम)", fmtNum(r.value, 2)],
          ["अंतिम वर्ष में लाभांश आय (कर से पहले)", fmtNum(r.finalYearDiv, 2)],
          ["लागत पर प्रतिफल (अंतिम वर्ष का लाभांश ÷ शुरुआती मूल्य)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["वर्ष " + row.year + " लाभांश (कर के बाद)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "प्रति शेयर वार्षिक लाभांश", min: 0 }, { id: "price", label: "शेयर की कीमत", min: 0, allowZero: false }],
          "प्रति शेयर वार्षिक लाभांश और शेयर की कीमत डालें और प्रतिफल यहाँ दिखता है — कोई बटन दबाना नहीं है।");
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
          sentenceText: "का लाभांश " + fmtNum(r.div, 2) + " साल में, जिस शेयर की कीमत है " + fmtNum(r.price, 2) +
            " का लाभांश प्रतिफल है " + fmtPct(r.value) + "। सौ शेयर देंगे " + fmtNum(r.yearly100, 2) +
            " साल में, लगभग " + fmtNum(r.monthly100, 2) + " प्रति माह, आपकी अपनी मुद्रा में।"
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "लाभांश प्रतिफल: " + fmtPct(r.value);
        ctx.legendB.textContent = "शेयर कीमत: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "बार लाभांश प्रतिफल दिखाता है " + fmtPct(r.value) + " 10% के पैमाने पर");
        var rows = [
          ["प्रति शेयर वार्षिक लाभांश", fmtNum(r.div, 2)],
          ["शेयर की कीमत", fmtNum(r.price, 2)],
          ["लाभांश प्रतिफल (आपका परिणाम)", fmtPct(r.value)],
          ["100 शेयरों से वार्षिक लाभांश", fmtNum(r.yearly100, 2)],
          ["100 शेयरों से औसत मासिक आय", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["प्रति शेयर ज़रूरी लाभांश " + target + "% प्रतिफल के लिए इस कीमत पर", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "लाभांश राशि", min: 0, allowZero: false }],
          "लाभांश राशि डालें और देश और दरें चुनें, और कर यहाँ दिखता है — कोई बटन दबाना नहीं है।");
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
            sentenceText: "अमेरिकी संघीय कर — " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " लाभांश पर " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", जमा 3.8% शुद्ध निवेश आय कर," : "") +
              " = " + fmtNum(r.tax, 2) + ", बचता है " + fmtNum(r.after, 2) + " कर के बाद, अमेरिकी डॉलर में। राज्य कर शामिल नहीं है।"
          });
          rows = [
            ["लाभांश राशि", fmtNum(r.amount, 2)],
            ["लाभांश प्रकार", r.qualified ? "योग्य" : "गैर-योग्य"],
            ["आपकी चुनी हुई संघीय दर", fmtPct(r.rate)],
            ["उस दर पर संघीय कर", fmtNum(r.amount * r.rate / 100, 2)],
            ["शुद्ध निवेश आय कर (3.8%)", fmtNum(r.niit, 2)],
            ["कुल संघीय कर (आपका परिणाम)", fmtNum(r.tax, 2)],
            ["कर के बाद बचा लाभांश", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "कनाडाई संघीय कर — " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " लाभांश पर " + fmtNum(r.crate, 2) + "% संघीय सीमांत दर पर = " + fmtNum(r.tax, 2) +
              " संघीय लाभांश कर क्रेडिट के बाद, बचता है " + fmtNum(r.after, 2) + " संघीय कर के बाद, कनाडाई डॉलर में। प्रांतीय कर और प्रांतीय क्रेडिट शामिल नहीं हैं।"
          });
          rows = [
            ["लाभांश राशि", fmtNum(r.amount, 2)],
            ["लाभांश प्रकार", r.eligible ? "पात्र" : "गैर-पात्र"],
            ["ग्रॉस-अप (करयोग्य) राशि", fmtNum(r.taxable, 2)],
            ["क्रेडिट से पहले संघीय कर", fmtNum(r.fed, 2)],
            ["संघीय लाभांश कर क्रेडिट", "\u2212" + fmtNum(r.credit, 2)],
            ["शुद्ध संघीय कर (आपका परिणाम)", fmtNum(r.tax, 2)],
            ["संघीय कर के बाद बचा लाभांश", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "कर: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "आपके पास बचता है: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "बार कर दिखाता है " + fmtNum(r.tax, 2) + " लाभांश में से " + fmtNum(r.amount, 2));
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
          { id: "price", label: "नाव की कीमत", min: 0, allowZero: false },
          { id: "down", label: "डाउन पेमेंट", min: 0 },
          { id: "years", label: "ऋण अवधि (वर्ष)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "ब्याज दर (APR)", min: 0, max: 40 }
        ], "नाव की कीमत, डाउन पेमेंट, अवधि और दर डालें और मासिक भुगतान यहाँ दिखेगा — कोई बटन दबाना नहीं है।");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“ऋण अवधि (वर्ष)” वर्षों की पूर्ण संख्या होनी चाहिए, जैसे 5 या 10। कृपया पूर्ण संख्या डालें।" };
        if (down >= price) return { state: "invalid", message: "डाउन पेमेंट नाव की कीमत से कम होना चाहिए, वरना उधार लेने के लिए कुछ नहीं बचेगा। कृपया छोटा डाउन पेमेंट डालें।" };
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
          sentenceText: "उधार " + fmtNum(r.loan, 2) + " के दौरान " + r.years + pluralWord(r.years, " वर्ष", " वर्ष") + " पर " + fmtNum(r.apr, 2) + "% की लागत " + fmtNum(r.value, 2) + " प्रति माह। अकेला ब्याज ही बनता है " + fmtNum(r.totalInterest, 2) + ", इसलिए नाव की कुल लागत " + fmtNum(r.totalCost, 2) + " आपके डाउन पेमेंट सहित कुल मिलाकर।"
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "ब्याज: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "ऋण चुकाया गया: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "बार दिखाता है कि ब्याज है " + fmtNum(ipct, 1) + " प्रतिशत, ऋणदाता को आप जो कुछ भी चुकाते हैं उसका");
        var rows = [
          ["नाव की कीमत", fmtNum(r.price, 2)],
          ["डाउन पेमेंट", fmtNum(r.down, 2)],
          ["उधार ली गई राशि", fmtNum(r.loan, 2)],
          ["मासिक भुगतान (आपका परिणाम)", fmtNum(r.value, 2)],
          ["ऋण पर कुल ब्याज", fmtNum(r.totalInterest, 2)],
          ["सभी भुगतानों का कुल", fmtNum(r.totalPayments, 2)],
          ["डाउन पेमेंट सहित कुल लागत", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["वर्ष के बाद शेष राशि " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "खरीद राशि", min: 0, allowZero: false },
          { id: "rate", label: "ब्याज दर", min: 0, max: 20 },
          { id: "years", label: "रखे गए वर्ष", min: 0, allowZero: false, max: 30 }
        ], "कोई शृंखला चुनें, राशि, दर और बॉन्ड कितने समय रखा जाएगा डालें और मूल्य यहाँ दिखेगा — कोई बटन दबाना नहीं है।");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“रखे गए वर्ष” पूरे आधे वर्षों में होने चाहिए (0.5, 1, 1.5, 2 …) क्योंकि बचत बॉन्ड का ब्याज हर छह महीनों में जुड़ता है। कृपया इसे ठीक करें।" };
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
        var sentence = "एक " + fmtNum(r.amount, 2) + " " + name + " बॉन्ड जो कमा रहा है " + fmtNum(r.rate, 2) + "% का मूल्य होगा " + fmtNum(r.value, 2) + " के बाद " + fmtSci(r.years) + pluralWord(r.years, " वर्ष", " वर्ष") + " \u2014 " + fmtNum(r.interest, 2) + " उसमें से ब्याज है।";
        if (r.guaranteed) sentence += " यह आँकड़ा Treasury की उस गारंटी का उपयोग करता है कि Series EE बॉन्ड 20 वर्षों में अपने खरीद मूल्य का कम से कम दोगुना होगा, क्योंकि अकेली दर से वहाँ तक नहीं पहुँचता।";
        if (r.penalty > 0) sentence += " 5 वर्ष से पहले भुनाने पर अंतिम 3 महीनों का ब्याज ज़ब्त हो जाएगा, जिससे मिलेगा " + fmtNum(r.redeem, 2) + " इसके बजाय।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "अर्जित ब्याज: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "आपने डाला: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "बार दिखाता है कि ब्याज है " + fmtNum(ipct, 1) + " प्रतिशत बॉन्ड के मूल्य का");
        var rows = [
          ["बॉन्ड शृंखला", name],
          ["खरीद राशि", fmtNum(r.amount, 2)],
          ["उपयोग की गई ब्याज दर", fmtNum(r.rate, 2) + "%"],
          ["रखे गए वर्ष", fmtSci(r.years)],
          ["Interest earned", fmtNum(r.interest, 2)],
          ["वर्तमान मूल्य (आपका परिणाम)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20-वर्ष में दोगुना होने की गारंटी लागू", "हाँ — मूल्य बढ़ाकर " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["आज भुनाने पर मूल्य (3 महीनों का ब्याज ज़ब्त)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "घर की कीमत", min: 0, allowZero: false },
          { id: "down", label: "डाउन पेमेंट", min: 0 },
          { id: "income", label: "स्व-रोज़गार आय (2-वर्ष का औसत)", min: 0, allowZero: false },
          { id: "debts", label: "मासिक ऋण", min: 0 },
          { id: "rate", label: "ब्याज दर", min: 0, max: 30 },
          { id: "years", label: "ऋण अवधि (वर्ष)", min: 0, allowZero: false, max: 40 }
        ], "घर की कीमत, डाउन पेमेंट, आपकी औसत स्व-रोज़गार आय, ऋण, दर और अवधि डालें और भुगतान तथा अनुपात यहाँ दिखेंगे — कोई बटन दबाना नहीं है।");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“ऋण अवधि (वर्ष)” वर्षों की पूर्ण संख्या होनी चाहिए, जैसे 15 या 30। कृपया पूर्ण संख्या डालें।" };
        if (down >= price) return { state: "invalid", message: "डाउन पेमेंट घर की कीमत से कम होना चाहिए, वरना उधार लेने के लिए कुछ नहीं बचेगा। कृपया छोटा डाउन पेमेंट डालें।" };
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
          ? "वह भुगतान ऋणदाताओं द्वारा आमतौर पर उपयोग किए जाने वाले 28/43 मार्गदर्शन के अंदर है।"
          : "वह भुगतान ऋणदाताओं द्वारा आमतौर पर उपयोग किए जाने वाले 28/43 मार्गदर्शन से ऊपर है — इन आँकड़ों पर मार्गदर्शन के अंदर सबसे बड़ा भुगतान है " + fmtNum(r.maxPmt, 2) + ", जो लगभग इतने मूल्य के घर का समर्थन करता है " + fmtNum(r.maxPrice, 2) + " आपके डाउन पेमेंट के साथ।";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "पर भुगतान " + fmtNum(r.loan, 2) + " पर " + fmtNum(r.rate, 2) + "% के दौरान " + r.years + " वर्ष है " + fmtNum(r.value, 2) + " प्रति माह। औसत मासिक आय के मुकाबले " + fmtNum(r.mi, 2) + " अर्थात फ़्रंट-एंड अनुपात " + fmtNum(r.front, 2) + "% और बैक-एंड अनुपात " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "बैक-एंड अनुपात: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "सामान्य मार्गदर्शन सीमा: 43%";
        ctx.bar.setAttribute("aria-label", "बार बैक-एंड अनुपात दिखाता है " + fmtNum(r.back, 2) + " प्रतिशत, 43 प्रतिशत मार्गदर्शन सीमा के मुकाबले");
        renderTable(ctx.breakBody, [
          ["घर की कीमत", fmtNum(r.price, 2)],
          ["डाउन पेमेंट", fmtNum(r.down, 2)],
          ["उधार ली गई राशि", fmtNum(r.loan, 2)],
          ["मासिक भुगतान (आपका परिणाम)", fmtNum(r.value, 2)],
          ["औसत मासिक आय (2-वर्ष का औसत ÷ 12)", fmtNum(r.mi, 2)],
          ["फ़्रंट-एंड अनुपात (केवल भुगतान)", fmtNum(r.front, 2) + "%"],
          ["बैक-एंड अनुपात (भुगतान + ऋण)", fmtNum(r.back, 2) + "%"],
          ["28/43 मार्गदर्शन के अंदर सबसे बड़ा भुगतान", fmtNum(r.maxPmt, 2)],
          ["मार्गदर्शन के अंदर सबसे महँगा घर (आपके डाउन पेमेंट के साथ)", fmtNum(r.maxPrice, 2)],
          ["28/43 मार्गदर्शन के अंदर?", r.within ? "हाँ" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "ऊपर कोई व्यंजक डालें — उदाहरण के लिए 36/48, 7/4, 12:18 या 2x+3x — और सरल रूप यहाँ दिखेगा। पहले चुनें कि यह किस प्रकार का व्यंजक है।" };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” ऐसा भिन्न नहीं है जिसे यह टूल पढ़ सके। पूर्ण संख्याओं के साथ ऊपर/नीचे रूप उपयोग करें, जैसे 36/48।" };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "भिन्न की नीचे वाली संख्या 0 नहीं हो सकती — शून्य से भाग का कोई उत्तर नहीं होता। कृपया नीचे वाली संख्या बदलें।" };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("का महत्तम समापवर्तक " + Math.abs(num) + " और " + den + " = " + d + ".");
          if (d > 1) steps.push("ऊपर और नीचे को भाग दें " + d + ": " + num + " \u00F7 " + d + " = " + rn + " और " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("ऊपर और नीचे का 1 से बड़ा कोई उभयनिष्ठ गुणनखंड नहीं है, इसलिए भिन्न पहले से ही सबसे छोटे रूप में है।");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "भिन्न";
          } else {
            kindLabel = "मिश्रित संख्या";
            if (rd === 1) { result = String(rn); steps.push("नीचे वाली संख्या ऊपर वाली को ठीक-ठीक विभाजित करती है, इसलिए उत्तर पूर्ण संख्या है " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("ऊपर वाली संख्या नीचे वाली से छोटी है, इसलिए यह उचित भिन्न ही रहती है: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("भाग दें " + rn + " द्वारा " + rd + ": अर्थात " + whole + " पूर्ण, साथ में " + rem + " शेष बचता है, जिससे मिश्रित संख्या बनती है " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” ऐसा अनुपात नहीं है जिसे यह टूल पढ़ सके। a:b रूप उपयोग करें, जैसे 12:18।" };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” ऐसा अनुपात नहीं है जिसे यह टूल पढ़ सके। a:b के दोनों पक्ष संख्याएँ होने चाहिए, जैसे 12:18।" };
          if (b === 0) return { state: "invalid", message: "अनुपात की दूसरी संख्या 0 नहीं हो सकती। कृपया इसे बदलें।" };
          if (a < 0 || b < 0) return { state: "invalid", message: "यह अनुपात टूल धनात्मक संख्याओं के साथ काम करता है। कृपया ऋण चिह्न हटाएँ।" };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("दोनों पक्षों को गुणा करें " + scale + " दशमलव हटाने के लिए: " + ai + ":" + bi + ".");
          steps.push("का महत्तम समापवर्तक " + ai + " और " + bi + " = " + g2 + ".");
          if (g2 > 1) steps.push("दोनों पक्षों को भाग दें " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " और " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "अनुपात";
        } else {
          kindLabel = "बीजगणित";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” ऐसा बीजगणितीय भिन्न नहीं है जिसे यह टूल पढ़ सके। 6x/9 रूप उपयोग करें — एक पद एक पूर्ण संख्या के ऊपर।" };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "भिन्न की नीचे वाली संख्या 0 नहीं हो सकती। कृपया इसे बदलें।" };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "यह टूल पूर्ण-संख्या गुणांकों को सरल करता है। कृपया चर के सामने पूर्ण संख्या उपयोग करें।" };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("का महत्तम समापवर्तक " + ci + " और " + dn + " = " + gg + ".");
            if (gg > 1) steps.push("गुणांक और नीचे वाली संख्या को भाग दें " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " और " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” ऐसा व्यंजक नहीं है जिसे यह टूल पढ़ सके। 2x+3x या 10x-4x जैसे पद उपयोग करें।" };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” ऐसा व्यंजक नहीं है जिसे यह टूल पढ़ सके। 2x+3x, 10x-4x या 3x+2y जैसे सरल पद उपयोग करें — प्रति पद एक चर, कोई कोष्ठक या घात नहीं।" };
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
            steps.push("समान पदों को समूहित करें — वे पद जिनका चर वाला भाग बिल्कुल एक जैसा है।");
            steps.push("प्रत्येक समूह के अंदर के गुणांक जोड़ें और चर वाला भाग अपरिवर्तित रखें।");
            if (keys.length < combined) steps.push("जिन समूहों का योग शून्य होता है, वे पूरी तरह हट जाते हैं।");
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
          sentenceText: r.typed + " सरल होकर बनता है " + r.result + "। नीचे के चरण ठीक दिखाते हैं कि यह वहाँ कैसे पहुँचता है — कुछ भी पूर्णांकित या छिपाया नहीं गया है।"
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "सरल किया गया: " + r.result;
        ctx.legendB.textContent = "आपने डाला: " + r.typed;
        ctx.bar.setAttribute("aria-label", "सरल किए गए परिणाम के लिए बार " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["चरण " + (ix + 1), s]; });
        rows.push([r.kindLabel + " सबसे छोटे रूप में (आपका परिणाम)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0 }, { id: "contribution", label: "वार्षिक योगदान", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "माना गया वार्षिक सूचकांक रिटर्न", min: -100, max: 100 }, { id: "cap", label: "कैप", min: 0, max: 100 }, { id: "floor", label: "फ़्लोर", min: 0, max: 100 }, { id: "participation", label: "भागीदारी दर", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, years and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "फ़्लोर कैप से ऊपर नहीं हो सकता। फ़्लोर घटाएँ या कैप बढ़ाएँ और चित्रण यहाँ दिखाई देगा।" };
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
          sentenceText: "क्रेडिट दर " + fmtPct(r.credited) + " प्रति वर्ष के साथ, " + fmtNum(r.principal, 2) + " और साथ में " + fmtNum(r.contrib, 2) +
            " प्रति वर्ष बढ़कर हो जाता है " + fmtNum(r.value, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". यह एक चित्रण है कि सूचकांक क्रेडिटिंग कैसे काम करती है \u2014 न कोई पॉलिसी कोट और न बीमा सलाह।"
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "क्रेडिट वृद्धि: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "आपके द्वारा लगाई गई राशि: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "क्रेडिट वृद्धि दिखाता बार " + fmtNum(r.growth, 2) + " अंतिम मूल्य में से " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["आरंभिक राशि", fmtNum(r.principal, 2)],
          ["जोड़ा गया योगदान", fmtNum(r.paidIn - r.principal, 2)],
          ["कुल आपने लगाया", fmtNum(r.paidIn, 2)],
          ["क्रेडिट वृद्धि", fmtNum(r.growth, 2)],
          ["हर वर्ष क्रेडिट दर", fmtPct(r.credited)],
          ["अंतिम मूल्य (आपका परिणाम)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "लक्ष्य भविष्य मूल्य", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0, allowZero: false }, { id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "शून्य दर पर पैसा कभी नहीं बढ़ता, इसलिए समय नहीं निकाला जा सकता। शून्य से ऊपर की दर डालें।" };
        if (fv <= p) return { state: "invalid", message: "लक्ष्य आरंभिक राशि से ऊपर नहीं है, इसलिए निकालने के लिए कोई वृद्धि समय नहीं है। आरंभिक राशि से ऊपर का लक्ष्य डालें।" };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "वर्ष में एक बार" : r.n + " बार प्रति वर्ष";
        var sentence;
        if (r.mode === "principal") {
          sentence = "तक पहुँचने के लिए " + fmtNum(r.fv, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " पर " + fmtPct(r.rate) +
            " प्रति वर्ष, चक्रवृद्धि " + nText + ", आपको शुरुआत करनी होगी " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " बढ़कर हो जाता है " + fmtNum(r.fv, 2) + " में " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " केवल तभी यदि वार्षिक दर हो " + fmtPct(r.rate) + ", चक्रवृद्धि " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " को चाहिए " + fmtNum(r.years, 2) + " वर्ष बढ़कर पहुँचने के लिए " + fmtNum(r.fv, 2) + " पर " + fmtPct(r.rate) +
            " प्रति वर्ष, चक्रवृद्धि " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "आरंभिक राशि (आपका परिणाम): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "लक्ष्य भविष्य मूल्य: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "आरंभिक राशि दिखाता बार " + fmtNum(r.principal, 2) + " लक्ष्य भविष्य मूल्य में से " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "आवश्यक वृद्धि: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "आरंभिक राशि: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "आवश्यक वृद्धि दिखाता बार " + fmtNum(r.fv - r.principal, 2) + " लक्ष्य भविष्य मूल्य में से " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["लक्ष्य भविष्य मूल्य", fmtNum(r.fv, 2)],
          ["आरंभिक राशि" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["वार्षिक दर" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["वर्ष" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["चक्रवृद्धि", r.n === 1 ? "वर्ष में एक बार" : r.n + " बार प्रति वर्ष"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "आरंभिक राशि", min: 0 }, { id: "rate", label: "वार्षिक ब्याज दर", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "हर अवधि में निकाली गई राशि", min: 0 }],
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
        var freq = r.n === 1 ? "हर वर्ष" : r.n === 2 ? "हर छमाही" : r.n === 4 ? "हर तिमाही" : r.n === 12 ? "हर महीने" : "हर अवधि";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " पर " + fmtPct(r.rate) + " प्रति वर्ष, निकालते हुए " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", वर्ष में ख़त्म हो जाता है " + Math.ceil(r.depPeriod / r.n) + " \u2014 उसके बाद निकालने के लिए कुछ नहीं बचता। कुल मिलाकर आपने निकाला " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " पर " + fmtPct(r.rate) + " प्रति वर्ष, निकालते हुए " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", छोड़ता है " + fmtNum(r.value, 2) + " के बाद " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            "। आपने निकाला " + fmtNum(r.totW, 2) + " रास्ते में।";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "अर्जित ब्याज: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "आरंभिक राशि: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "अर्जित ब्याज दिखाता बार " + fmtNum(r.totI, 2) + " आरंभिक राशि के मुकाबले " + fmtNum(r.principal, 2));
        var rows = [
          ["आरंभिक राशि", fmtNum(r.principal, 2)],
          ["अर्जित ब्याज", fmtNum(r.totI, 2)],
          ["कुल निकाला गया", fmtNum(r.totW, 2)],
          ["अंतिम शेष (आपका परिणाम)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["पैसा ख़त्म हो जाता है", "वर्ष " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "वर्षों में आयु", min: 10, max: 100 }, { id: "weight", label: "किलोग्राम में वजन", min: 30, max: 300 }, { id: "height", label: "सेंटीमीटर में ऊंचाई", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201Cशरीर की चर्बी\u201D 1 और 70 के बीच का प्रतिशत होना चाहिए, या बॉक्स खाली छोड़ दें। आंकड़ा जांचें और फिर कोशिश करें।" };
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
        var diffText = diff === 0 ? "आपकी असली आयु के बराबर" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " वर्ष " : " वर्ष ") + (diff > 0 ? "आपकी असली आयु से बड़ा" : "आपकी असली आयु से छोटा");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "आपकी विश्राम दहन (BMR) लगभग है " + fmtNum(r.bmr, 0) + " कैलोरी प्रति दिन। Mifflin-St Jeor आयु वक्र पर यह एक " +
            fmtNum(r.value, 0) + " वर्ष के व्यक्ति का दहन है, आपके शरीर के हिसाब से, इसलिए आपकी चयापचय आयु लगभग है " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". यह केवल एक अनुमान है, चिकित्सीय माप नहीं।"
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "चयापचय आयु: " + fmtNum(r.value, 0) + " वर्ष";
        ctx.legendB.textContent = "आपकी असली आयु: " + fmtNum(r.age, 0) + " वर्ष";
        ctx.bar.setAttribute("aria-label", "चयापचय आयु दिखाता बार " + fmtNum(r.value, 0) + " 90 वर्ष के पैमाने पर");
        renderTable(ctx.breakBody, [
          ["आपकी असली आयु", fmtNum(r.age, 0) + " वर्ष"],
          ["विश्राम दहन (BMR)", fmtNum(r.bmr, 0) + " कैलोरी प्रति दिन"],
          ["BMR विधि", r.method === "katch" ? "Katch-McArdle (आपकी शरीर की चर्बी का उपयोग करता है)" : "Mifflin-St Jeor समीकरण"],
          ["चयापचय आयु (आपका परिणाम)", fmtNum(r.value, 0) + " वर्ष"],
          ["आपकी असली आयु की तुलना में", diff === 0 ? "वही" : Math.abs(diff) + (Math.abs(diff) === 1 ? " वर्ष " : " वर्ष ") + (diff > 0 ? "बड़ा" : "छोटा")]
        ]);
      }
    };
