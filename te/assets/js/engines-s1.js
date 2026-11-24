ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "తేదీలలో ఒకటి నిజమైన క్యాలెండర్ తేదీ కాదు. రెండు తేదీలను క్యాలెండర్ పెట్టెల నుంచి ఎంచుకోండి." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "పుట్టిన తేదీ 1900 లేదా తర్వాత ఉండాలి. దయచేసి తర్వాత తేదీని ఎంచుకోండి." };
if (asof < dob) return { state: "invalid", message: "పుట్టిన తేదీ మీరు కొలిచే తేదీ తర్వాత ఉంది. ఆ తేదీన లేదా ముందు పుట్టిన తేదీని ఎంచుకోండి." };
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
return r.years + (r.years === 1 ? " సంవత్సరం, " : " సంవత్సరాలు, ") + r.months + (r.months === 1 ? " నెల, " : " నెలలు, ") + r.days + (r.days === 1 ? " రోజు" : " రోజులు");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " సంవత్సరం, " : " సంవత్సరాలు, ") + r.months + (r.months === 1 ? " నెల, " : " నెలలు, ") + r.days + (r.days === 1 ? " రోజు" : " రోజులు");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "మీ వయస్సు " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " మొత్తం రోజులు."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "వయస్సు: " + text;
ctx.legendB.textContent = "జీవించిన మొత్తం రోజులు: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "సంవత్సరాలలో వయస్సును చూపే బార్ " + r.years + " 100 స్కేల్‌పై");
renderTable(ctx.breakBody, [
["వయస్సు (మీ ఫలితం)", text],
["మొత్తం నెలలు", fmtNum(r.totalMonths, 0)],
["మొత్తం వారాలు", fmtNum(r.totalWeeks, 0)],
["మొత్తం రోజులు", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "కారు ధర", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "వడ్డీ రేటు", min: 0, max: 100 }, { id: "years", label: "సంవత్సరాలలో కాలం", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "డిపాజిట్ కారు ధర కంటే ఎక్కువ ఉండకూడదు. దయచేసి డిపాజిట్‌ను తగ్గించండి లేదా ధరను పెంచండి." };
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
sentenceText: "మీ నెలవారీ చెల్లింపు " + fmtNum(r.value, 2) + " అప్పు తీసుకోవడానికి " + fmtNum(r.borrowed, 2) +
" (ధర ఉన్న కారు " + fmtNum(r.price, 2) + " డిపాజిట్ మైనస్ " + fmtNum(r.deposit, 2) + ") పైన " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "మొత్తం వడ్డీ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "అప్పు తీసుకున్న మొత్తం: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "మొత్తం వడ్డీను చూపే బార్ " + fmtNum(r.interest, 2) + " చెల్లించిన మొత్తంలో " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["కారు ధర", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["అప్పు తీసుకున్న మొత్తం", fmtNum(r.borrowed, 2)],
["నెలవారీ చెల్లింపు (మీ ఫలితం)", fmtNum(r.value, 2)],
["మొత్తం వడ్డీ", fmtNum(r.interest, 2)],
[" పై చెల్లించిన మొత్తం" + fmtNum(r.years, 0) + " సంవత్సరాలు", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "సెంటీమీటర్లలో ఎత్తు 50 నుంచి 250 మధ్య ఉండాలి. ఆ పరిధిలో ఎత్తును నమోదు చేయండి." };
if (w < 10 || w > 400) return { state: "invalid", message: "కిలోగ్రాములలో బరువు 10 నుంచి 400 మధ్య ఉండాలి. ఆ పరిధిలో బరువును నమోదు చేయండి." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "అంగుళాలలో ఎత్తు 20 నుంచి 100 మధ్య ఉండాలి. ఆ పరిధిలో ఎత్తును నమోదు చేయండి." };
if (w < 22 || w > 880) return { state: "invalid", message: "పౌండ్లలో బరువు 22 నుంచి 880 మధ్య ఉండాలి. ఆ పరిధిలో బరువును నమోదు చేయండి." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "ఆరోగ్యకరమైన బరువు" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "మీ BMI " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "మీ BMI: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "మీ ఎత్తుకు ఆరోగ్యకరమైన బరువు: " + fmtNum(r.low, 1) + " కు " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "మీ BMIను చూపే బార్ " + fmtNum(r.value, 1) + " 40 స్కేల్‌పై");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " లో")],
["BMI (మీ ఫలితం)", fmtNum(r.value, 1)],
["Category", r.cat],
["మీ ఎత్తుకు ఆరోగ్యకరమైన బరువు పరిధి", fmtNum(r.low, 1) + " కు " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "కిలోగ్రాములలో బరువు", min: 30, max: 300 }, { id: "height", label: "సెంటీమీటర్లలో ఎత్తు", min: 100, max: 250 }, { id: "age", label: "సంవత్సరాలలో వయస్సు", min: 10, max: 100 }],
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
sentenceText: "మీ basal metabolic rate (BMR) సుమారు " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " రోజుకు కేలరీలు";
ctx.legendB.textContent = "తేలికపాటి activityతో రోజువారీ అవసరం: " + fmtNum(Math.round(r.value * 1.375), 0) + " కేలరీలు";
ctx.bar.setAttribute("aria-label", "BMRను చూపే బార్ " + fmtNum(r.value, 0) + " 3,000 స్కేల్‌పై");
renderTable(ctx.breakBody, [
["విశ్రాంతిలో BMR (మీ ఫలితం)", fmtNum(r.value, 0) + " రోజుకు కేలరీలు"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " రోజుకు కేలరీలు"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " రోజుకు కేలరీలు"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " రోజుకు కేలరీలు"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "కిలోగ్రాములలో బరువు", min: 30, max: 300 }, { id: "height", label: "సెంటీమీటర్లలో ఎత్తు", min: 100, max: 250 }, { id: "age", label: "సంవత్సరాలలో వయస్సు", min: 10, max: 100 }],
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
sentenceText: "మీ రోజువారీ కేలరీ అవసరం (TDEE) సుమారు " + fmtNum(r.value, 0) + " రోజుకు కేలరీలు. అది మీ resting burn " +
fmtNum(r.bmr, 0) + " కేలరీలు సార్లు activity factor " + r.act + ". ఇది మార్గదర్శకం మాత్రమే, diet plan కాదు."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "రోజువారీ కేలరీలు (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "విశ్రాంతి burn (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "రోజువారీ కేలరీలను చూపే బార్ " + fmtNum(r.value, 0) + " 4,000 స్కేల్‌పై");
renderTable(ctx.breakBody, [
["విశ్రాంతి burn (BMR)", fmtNum(r.bmr, 0) + " రోజుకు కేలరీలు"],
["Activity factor", String(r.act)],
["రోజువారీ కేలరీలు, TDEE (మీ ఫలితం)", fmtNum(r.value, 0) + " రోజుకు కేలరీలు"],
["వారానికి సుమారు అర కిలోగ్రాము తగ్గడానికి", fmtNum(r.value - 500, 0) + " రోజుకు కేలరీలు"],
["నెమ్మదిగా బరువు పెరగడానికి", fmtNum(r.value + 500, 0) + " రోజుకు కేలరీలు"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "ప్రారంభ మొత్తం", min: 0 }, { id: "rate", label: "వార్షిక వడ్డీ రేటు", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " కి పెరుగుతుంది " + fmtNum(r.value, 2) + " లో " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, compounded " + (r.n === 1 ? "సంవత్సరానికి ఒకసారి" : r.n + " సంవత్సరానికి సార్లు") + ", మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "సంపాదించిన వడ్డీ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ప్రారంభ మొత్తం: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "సంపాదించిన వడ్డీను చూపే బార్ " + fmtNum(r.interest, 2) + " భవిష్యత్తు విలువలో " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ప్రారంభ మొత్తం", fmtNum(r.principal, 2)],
["సంపాదించిన వడ్డీ", fmtNum(r.interest, 2)],
["భవిష్యత్తు విలువ (మీ ఫలితం)", fmtNum(r.value, 2)],
["Effective వార్షిక రేటు", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "తేదీలలో ఒకటి నిజమైన క్యాలెండర్ తేదీ కాదు. రెండు తేదీలను క్యాలెండర్ పెట్టెల నుంచి ఎంచుకోండి." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "రెండు తేదీలు 1900 నుంచి 2100 మధ్య ఉండాలి. ఆ పరిధి లోపల తేదీలను ఎంచుకోండి." };
}
var g = readNums(v, [{ id: "days", label: "రోజుల సంఖ్య", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " రోజు" : " రోజులు"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " రోజు" : " రోజులు");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " రోజుల ముందు " : fmtNum(r.days, 0) + " రోజుల తర్వాత ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "ఉన్నాయి " + betweenText + " మధ్య " + fmtDateLong(r.start) + " మరియు " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " అంటే " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "తేదీల మధ్య రోజులు: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "బార్ చూపుతోంది " + betweenText + " ఒక సంవత్సరం స్కేల్‌పై");
renderTable(ctx.breakBody, [
["రెండు తేదీల మధ్య రోజులు (మీ ఫలితం)", betweenText],
[fmtNum(r.days, 0) + " రోజుల తర్వాత " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " రోజుల ముందు " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "అమ్మకపు ధర " + fmtNum(r.value, 2) + " పొదుపు చేసిన తర్వాత " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% ధర నుంచి తగ్గింపు " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "అమ్మకపు ధర: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "మీరు ఆదా చేస్తారు: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "అమ్మకపు ధరను చూపే బార్ " + fmtNum(r.value, 2) + " పూర్తి ధరలో " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["పూర్తి ధర", fmtNum(r.price, 2)],
["తగ్గింపు (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["మీరు ఆదా చేస్తారు", fmtNum(r.saved, 2)],
["అమ్మకపు ధర (మీ ఫలితం)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "మొదటి పై సంఖ్య", min: -LIMIT, max: LIMIT }, { id: "d1", label: "మొదటి కింది సంఖ్య", min: -LIMIT, max: LIMIT }, { id: "n2", label: "రెండవ పై సంఖ్య", min: -LIMIT, max: LIMIT }, { id: "d2", label: "రెండవ కింది సంఖ్య", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "భిన్నం కింద సున్నా ఉండకూడదు. సున్నా కింద ఉన్న ఏ సంఖ్యనైనా మరొక సంఖ్యకు మార్చండి." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "భిన్నాలకు పైన, కింద పూర్ణ సంఖ్యలు అవసరం. పూర్ణ సంఖ్యలను టైప్ చేయండి, ఉదాహరణకు 2పై 1." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "మీరు సున్నా విలువ గల భిన్నంతో భాగించలేరు. రెండవ భిన్నాన్ని సున్నా కానిదానికి మార్చండి." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (సుమారు " + fmtNum(r.value, 2) + " దశాంశంగా)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "సమాధానం: " + frac;
ctx.legendB.textContent = "దశాంశంగా: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "సమాధానాన్ని చూపే బార్ " + frac + " 1లో వాటాగా");
renderTable(ctx.breakBody, [
["మొదటి భిన్నం", r.n1 + "/" + r.d1],
["రెండవ భిన్నం", r.n2 + "/" + r.d2],
["భిన్నంగా సమాధానం (మీ ఫలితం)", frac],
["దశాంశంగా సమాధానం", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("AUD", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("AUD", r.salary) +
", deductions లేదా offsets claim చేయకుండా లెక్కించబడింది. Medicare levy చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "పన్ను-రహిత threshold: A$18,200";
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("AUD", r.value) + " జీతంలో " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("AUD", r.salary)],
["పన్ను-రహిత threshold", "A$18,200"],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("AUD", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("AUD", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ federal income tax " + fmtMoney("CAD", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("CAD", r.salary) +
", basic personal amount credit తర్వాత " + fmtMoney("CAD", r.credit) + ". Provincial పన్ను చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal income tax: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Basic personal amount: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "federal income taxను చూపే బార్ " + fmtMoney("CAD", r.value) + " జీతంలో " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("CAD", r.salary)],
["credits ముందు bracketsపై పన్ను", fmtMoney("CAD", r.gross)],
["Basic personal amount", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Federal income tax (మీ ఫలితం)", fmtMoney("CAD", r.value)],
["నెలకు Federal పన్ను", fmtMoney("CAD", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }, { id: "code", label: "Tax code నంబర్", min: 0, max: 9999 }],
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
sentenceText: "మీ ఆదాయ పన్ను " + fmtMoney("GBP", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("GBP", r.salary) +
", personal allowance తర్వాత " + fmtMoney("GBP", r.pa) + " tax codeపై " + fmtNum(r.code, 0) + "L. National Insurance చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ఆదాయ పన్ను: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "పన్ను విధించదగిన ఆదాయం: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "ఆదాయ పన్నును చూపే బార్ " + fmtMoney("GBP", r.value) + " జీతంలో " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("GBP", r.salary)],
["Personal allowance", "\u2212" + fmtMoney("GBP", r.pa)],
["పన్ను విధించదగిన ఆదాయం", fmtMoney("GBP", r.taxable)],
["ఆదాయ పన్ను (మీ ఫలితం)", fmtMoney("GBP", r.value)],
["నెలకు ఆదాయ పన్ను", fmtMoney("GBP", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ federal income tax " + fmtMoney("USD", r.value) + " సంవత్సరానికి జీతంపై " + fmtMoney("USD", r.salary) +
", తర్వాత " + fmtMoney("USD", r.ded) + " standard deduction. రాష్ట్ర పన్ను, FICA చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Federal income tax: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "పన్ను విధించదగిన ఆదాయం: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "federal income taxను చూపే బార్ " + fmtMoney("USD", r.value) + " జీతంలో " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("USD", r.salary)],
["Standard deduction", "\u2212" + fmtMoney("USD", r.ded)],
["పన్ను విధించదగిన ఆదాయం", fmtMoney("USD", r.taxable)],
["Federal income tax (మీ ఫలితం)", fmtMoney("USD", r.value)],
["నెలకు Federal పన్ను", fmtMoney("USD", r.monthly)],
["Effective పన్ను రేటు", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nominal వార్షిక రేటు", min: 0, max: 100 }],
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
sentenceText: "వార్షిక yield (APY) " + fmtPct(r.value) + " nominal రేటుకు " + fmtNum(r.rate, 2) +
"% సంవత్సరానికి compounded " + (r.n === 1 ? "సంవత్సరానికి ఒకసారి" : r.n + " సంవత్సరానికి సార్లు") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nominal రేటు: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "వార్షిక yieldను చూపే బార్ " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nominal వార్షిక రేటు", fmtPct(r.rate)],
["సంవత్సరానికి compounded సార్లు", String(r.n)],
["వార్షిక yield, APY (మీ ఫలితం)", fmtPct(r.value)],
["ఒక సంవత్సరంలో 100 ఏమవుతుంది", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "లోన్ మొత్తం", min: 0 }, { id: "rate", label: "వడ్డీ రేటు", min: 0, max: 100 }, { id: "years", label: "సంవత్సరాలలో కాలం", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "మీ నెలవారీ చెల్లింపు " + fmtNum(r.value, 2) + " లోన్‌కు " + fmtNum(r.loan, 2) +
" పైన " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "మొత్తం వడ్డీ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "అప్పు తీసుకున్న మొత్తం: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "మొత్తం వడ్డీను చూపే బార్ " + fmtNum(r.interest, 2) + " చెల్లించిన మొత్తంలో " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["అప్పు తీసుకున్న మొత్తం", fmtNum(r.loan, 2)],
["నెలవారీ చెల్లింపు (మీ ఫలితం)", fmtNum(r.value, 2)],
["మొత్తం వడ్డీ", fmtNum(r.interest, 2)],
[" పై చెల్లించిన మొత్తం" + fmtNum(r.years, 0) + " సంవత్సరాలు", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "లోన్ మొత్తం", min: 0 }, { id: "rate", label: "వడ్డీ రేటు", min: 0, max: 100 }, { id: "years", label: "సంవత్సరాలలో కాలం", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "మీ నెలవారీ చెల్లింపు " + fmtMoney(cur, r.value) + " లోన్‌కు " + fmtMoney(cur, r.loan) +
" పైన " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "మొత్తం వడ్డీ: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "మొత్తం వడ్డీను చూపే బార్ " + fmtMoney(cur, r.interest) + " చెల్లించిన మొత్తంలో " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["లోన్ మొత్తం", fmtMoney(cur, r.loan)],
["నెలవారీ చెల్లింపు (మీ ఫలితం)", fmtMoney(cur, r.value)],
["మొత్తం వడ్డీ", fmtMoney(cur, r.interest)],
[" పై చెల్లించిన మొత్తం" + fmtNum(r.years, 0) + " సంవత్సరాలు", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " పెరుగుదల" : (r.value < 0 ? " తగ్గుదల" : " మార్పు లేదు");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "పెరుగుదల" : (r.value < 0 ? "తగ్గుదల" : "మార్పు లేదు");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "నుంచి " + fmtNum(r.a, 2) + " కు " + fmtNum(r.b, 2) + " అంటే " + word + " యొక్క " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "కొత్త విలువ: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "రెండు విలువలలో పెద్దదానికి వ్యతిరేకంగా కొలవబడింది";
ctx.bar.setAttribute("aria-label", "కొత్త విలువను చూపే బార్ " + fmtNum(r.b, 2) + " పాత విలువకు వ్యతిరేకంగా " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["పాత విలువ", fmtNum(r.a, 2)],
["కొత్త విలువ", fmtNum(r.b, 2)],
["తేడా (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["మార్పు (మీ ఫలితం)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% యొక్క " + fmtNum(r.b, 2) + " అంటే " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "మీ ఫలితం: " + fmtNum(part, 2);
ctx.legendB.textContent = "మిగిలినది: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "బార్ చూపుతోంది " + fmtNum(part, 2) + " లో " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% యొక్క " + fmtNum(r.b, 2) + " (మీ ఫలితం)", fmtNum(part, 2)],
["మిగిలినది (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["పూర్ణ సంఖ్య", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "ప్రస్తుత పొదుపులు", min: 0 }, { id: "monthly", label: "నెలవారీ పొదుపు", min: 0 }, { id: "rate", label: "మీరు ఆశించే వార్షిక వృద్ధి రేటు", min: 0, max: 100 }, { id: "years", label: "పదవీ విరమణ వరకు సంవత్సరాలు", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "మీ పొదుపులు విలువ ఉండవచ్చు " + fmtNum(r.value, 2) + " లో " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" పెరిగితే " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, మీరు ఆదా చేస్తారు " + fmtNum(r.monthly, 2) +
" నెలకు, మీ సొంత కరెన్సీలో. వృద్ధి రేటు మీ సొంత ఊహ, హామీ కాదు."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "వృద్ధి: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "మీరు చెల్లించేది: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "వృద్ధిని చూపే బార్ " + fmtNum(r.growth, 2) + " అంచనా potలో " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ప్రస్తుత పొదుపులు", fmtNum(r.current, 2)],
["నెలవారీ పొదుపు", fmtNum(r.monthly, 2)],
["మీరు చెల్లించే మొత్తం", fmtNum(r.paid, 2)],
["వద్ద వృద్ధి " + fmtNum(r.rate, 2) + "% సంవత్సరానికి", fmtNum(r.growth, 2)],
["అంచనా pot (మీ ఫలితం)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }, { id: "hours", label: "వారానికి గంటలు", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "సంవత్సరానికి పని చేసిన వారాలు", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "మీ గంట రేటు " + fmtNum(r.value, 2) + " వార్షిక జీతానికి " + fmtNum(r.salary, 2) +
" వద్ద " + fmtNum(r.hours, 0) + " గంటలు వారానికి " + fmtNum(r.weeks, 0) + " సంవత్సరానికి వారాలు, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "గంట రేటు: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "సంవత్సరానికి గంటలు: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "గంట రేటును చూపే బార్ " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["వార్షిక జీతం", fmtNum(r.salary, 2)],
["వారానికి గంటలు", fmtNum(r.hours, 0)],
["సంవత్సరానికి వారాలు", fmtNum(r.weeks, 0)],
["సంవత్సరానికి గంటలు", fmtNum(r.hoursYear, 0)],
["గంట రేటు (మీ ఫలితం)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "పన్నుకు ముందు ధర", min: 0 }, { id: "rate", label: "అమ్మకపు పన్ను రేటు", min: 0, max: 100 }],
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
sentenceText: "చెల్లించాల్సిన మొత్తం " + fmtNum(r.value, 2) + ": ధర " + fmtNum(r.price, 2) + " ప్లస్ sales tax " +
fmtNum(r.tax, 2) + " వద్ద " + fmtNum(r.rate, 2) + "%, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "అమ్మకపు పన్ను: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "పన్నుకు ముందు ధర: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "అమ్మకపు పన్నును చూపే బార్ " + fmtNum(r.tax, 2) + " మొత్తంలో " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["పన్నుకు ముందు ధర", fmtNum(r.price, 2)],
["అమ్మకపు పన్ను రేటు", fmtNum(r.rate, 2) + "%"],
["అమ్మకపు పన్ను", fmtNum(r.tax, 2)],
["చెల్లించాల్సిన మొత్తం (మీ ఫలితం)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "లక్ష్య మొత్తం", min: 0, allowZero: false }, { id: "years", label: "ఆదా చేయాల్సిన సంవత్సరాలు", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "వార్షిక వడ్డీ రేటు", min: 0, max: 100 }],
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
sentenceText: "ఆదా చేయండి " + fmtNum(r.value, 2) + " నెలకు " + fmtNum(r.months, 0) + " నెలలు చేరుకోవడానికి " +
fmtNum(r.target, 2) + " లో " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " వద్ద " + fmtNum(r.rate, 2) + "% సంవత్సరానికి, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "మీరు చెల్లిస్తారు: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "వడ్డీ జోడిస్తుంది: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "మీరు చెల్లించేదాన్ని చూపే బార్ " + fmtNum(r.paid, 2) + " లక్ష్యంలో " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["లక్ష్య మొత్తం", fmtNum(r.target, 2)],
["నెలవారీ పొదుపు (మీ ఫలితం)", fmtNum(r.value, 2)],
["పొదుపు నెలలు", fmtNum(r.months, 0)],
["మీరు చెల్లించే మొత్తం", fmtNum(r.paid, 2)],
["దారిలో సంపాదించిన వడ్డీ", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "ఆ మొత్తం చాలా పొడవుగా ఉంది. 200 అక్షరాల లోపు ఉంచండి." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "ఆ మొత్తాన్ని లెక్కించలేము: " + (e && e.message ? e.message : "brackets, చిహ్నాలను తనిఖీ చేయండి.") + "కోణాలు degreesలో ఉంటాయి, % అంటే శాతం (50% అంటే 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "ఆ మొత్తం సంఖ్యగా చూపించడానికి చాలా పెద్దది. చిన్న సంఖ్యలను ప్రయత్నించండి." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". కోణాలు degreesలో ఉంటాయి, సమాధానం 10 దశాంశ స్థానాలకు half-up పద్ధతిలో గుండ్రం చేయబడింది."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "సమాధానం: " + fmtSci(r.value);
ctx.legendB.textContent = "మొత్తం: " + r.expr;
ctx.bar.setAttribute("aria-label", "సమాధానాన్ని చూపే బార్ " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["సమాధానం (మీ ఫలితం)", fmtSci(r.value)],
["2 దశాంశ స్థానాలకు సమాధానం", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "ప్రారంభ మొత్తం", min: 0 }, { id: "rate", label: "వార్షిక వడ్డీ రేటు", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "మొత్తం " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " ప్లస్ " + fmtNum(r.interest, 2) +
" సాధారణ వడ్డీతో " + fmtNum(r.rate, 2) + "% సంవత్సరానికి " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "సంపాదించిన వడ్డీ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "ప్రారంభ మొత్తం: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "వడ్డీను చూపే బార్ " + fmtNum(r.interest, 2) + " మొత్తంలో " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ప్రారంభ మొత్తం", fmtNum(r.principal, 2)],
["సాధారణ వడ్డీ", fmtNum(r.interest, 2)],
["మొత్తం మొత్తం (మీ ఫలితం)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Standard deviationకు కనీసం రెండు సంఖ్యలు అవసరం. రెండు లేదా అంతకంటే ఎక్కువ సంఖ్యలను టైప్ చేయండి, కామాలతో వేరు చేయండి." };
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
sentenceText: "మీ యొక్క standard deviation " + r.nums.length + " సంఖ్యలు " + fmtNum(r.value, 4) +
" (population standard deviation, mean నుంచి లెక్కించబడింది " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Standard deviation: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mean: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "standard deviationను చూపే బార్ " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["ఎన్ని సంఖ్యలు", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Standard deviation (మీ ఫలితం)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("AUD", r.value) + " సంవత్సరానికి (" + fmtMoney("AUD", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("AUD", r.salary) + " ఆదాయ పన్ను, Medicare levy తర్వాత. మీ యజమాని కూడా చెల్లిస్తాడు " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "పన్ను, levy తీసివేయబడింది: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("AUD", r.value) + " జీతంలో " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("AUD", r.salary)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare levy (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("AUD", r.value)],
["నెలకు take-home pay", fmtMoney("AUD", r.monthly)],
["మీ యజమాని చెల్లించిన Super (12%, పైన)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("CAD", r.value) + " సంవత్సరానికి (" + fmtMoney("CAD", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("CAD", r.salary) + " federal income tax, CPP, EI తర్వాత. Provincial పన్ను చేర్చబడలేదు, Quebec కవర్ చేయబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Federal పన్ను, CPP, EI తీసివేయబడింది: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("CAD", r.value) + " జీతంలో " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("CAD", r.salary)],
["Federal income tax", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (రెండవ అదనపు contribution)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Employment Insurance (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("CAD", r.value)],
["నెలకు take-home pay", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }, { id: "code", label: "Tax code నంబర్", min: 0, max: 9999 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("GBP", r.value) + " సంవత్సరానికి (" + fmtMoney("GBP", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("GBP", r.salary) + " ఆదాయ పన్ను, National Insurance తర్వాత, tax codeపై " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "పన్ను, National Insurance తీసివేయబడింది: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("GBP", r.value) + " జీతంలో " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("GBP", r.salary)],
["ఆదాయ పన్ను", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Class 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("GBP", r.value)],
["నెలకు take-home pay", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "వార్షిక జీతం", min: 0 }],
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
sentenceText: "మీ take-home pay " + fmtMoney("USD", r.value) + " సంవత్సరానికి (" + fmtMoney("USD", r.monthly) +
" నెలకు) జీతం నుంచి " + fmtMoney("USD", r.salary) + " federal income tax, FICA తర్వాత. రాష్ట్ర పన్ను చేర్చబడలేదు."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Take-home pay: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "పన్ను, FICA తీసివేయబడింది: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "take-home payను చూపే బార్ " + fmtMoney("USD", r.value) + " జీతంలో " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["స్థూల జీతం", fmtMoney("USD", r.salary)],
["Federal income tax", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% ప్లస్ అదనపు 0.9% వర్తిస్తే)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["సంవత్సరానికి take-home pay (మీ ఫలితం)", fmtMoney("USD", r.value)],
["నెలకు take-home pay", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "సమయాలలో ఒకటి చెల్లదు. గంటలు 0 నుంచి 23, నిమిషాలు 0 నుంచి 59." };
var g = readNums(v, [{ id: "hours", label: "జోడించాల్సిన లేదా తీసివేయాల్సిన గంటలు", min: 0, max: 23 }, { id: "minutes", label: "జోడించాల్సిన లేదా తీసివేయాల్సిన నిమిషాలు", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "మైనస్ " : "ప్లస్ ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: " మధ్య సమయం" + fmtClock(r.start) + " మరియు " + fmtClock(r.end) + " అంటే " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " అంటే " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "రెండు సమయాల మధ్య సమయం: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "బార్ చూపుతోంది " + durText + " పూర్తి రోజులో ");
renderTable(ctx.breakBody, [
["రెండు సమయాల మధ్య సమయం (మీ ఫలితం)", durText],
[fmtClock(r.start) + " ప్లస్ " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " మైనస్ " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "బిల్లు మొత్తం", min: 0 }, { id: "tip", label: "Tip శాతం", min: 0, max: 100 }, { id: "people", label: "వ్యక్తుల సంఖ్య", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "ప్రతి " + fmtNum(r.people, 0) + " వ్యక్తులు చెల్లిస్తారు " + fmtNum(r.value, 2) + ": బిల్లు " + fmtNum(r.bill, 2) +
" ప్లస్ tip " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) అంటే " + fmtNum(r.total, 2) + " మొత్తం, మీ సొంత కరెన్సీలో."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "ప్రతి వ్యక్తి చెల్లిస్తాడు: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tip: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Tipను చూపే బార్ " + fmtNum(r.tipAmt, 2) + " మొత్తంలో " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tip (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["చెల్లించాల్సిన మొత్తం", fmtNum(r.total, 2)],
["వ్యక్తుల సంఖ్య", fmtNum(r.people, 0)],
["ప్రతి వ్యక్తి చెల్లిస్తాడు (మీ ఫలితం)", fmtNum(r.value, 2)],
["వ్యక్తికి Tip", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "VAT రేటు", min: 0, max: 100 }],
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
? "VAT లేకుండా ధర " + fmtNum(r.net, 2) + ": లోపల VAT " + fmtNum(r.gross, 2) + " వద్ద " + fmtNum(r.rate, 2) + "% అంటే " + fmtNum(r.vat, 2) + "."
: "VATతో ధర " + fmtNum(r.gross, 2) + ": VAT " + fmtNum(r.vat, 2) + " వద్ద " + fmtNum(r.rate, 2) + "% పై " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Net ధర: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "VATను చూపే బార్ " + fmtNum(r.vat, 2) + " స్థూల ధరలో " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Net ధర (VAT లేకుండా)", fmtNum(r.net, 2)],
["VAT వద్ద " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["స్థూల ధర (VATతో)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " అంటే " + fmtPct(r.value) + " యొక్క " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "భాగం: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "మొత్తంలో మిగిలినది: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "బార్ చూపుతోంది " + fmtNum(r.a, 2) + " గా " + fmtPct(r.value) + " యొక్క " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["పూర్ణ సంఖ్య", fmtNum(r.b, 2)],
["వాటా (మీ ఫలితం)", fmtPct(r.value)],
["మొత్తంలో మిగిలినది (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
