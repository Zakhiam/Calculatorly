ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Salah satu tarikh bukan tarikh kalendar sebenar. Pilih kedua-dua tarikh daripada kotak kalendar." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Tarikh lahir mestilah pada tahun 1900 atau kemudian. Sila pilih tarikh yang lebih lewat." };
if (asof < dob) return { state: "invalid", message: "Tarikh lahir adalah selepas tarikh yang anda ukur. Pilih tarikh lahir pada atau sebelum tarikh itu." };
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
return r.years + (r.years === 1 ? " tahun, " : " tahun, ") + r.months + (r.months === 1 ? " bulan, " : " bulan, ") + r.days + (r.days === 1 ? " hari" : " hari");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " tahun, " : " tahun, ") + r.months + (r.months === 1 ? " bulan, " : " bulan, ") + r.days + (r.days === 1 ? " hari" : " hari");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Umur anda ialah " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " hari secara keseluruhan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Umur: " + text;
ctx.legendB.textContent = "Jumlah hari hidup: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan umur dalam tahun " + r.years + " pada skala hingga 100");
renderTable(ctx.breakBody, [
["Umur (keputusan anda)", text],
["Jumlah bulan", fmtNum(r.totalMonths, 0)],
["Jumlah minggu", fmtNum(r.totalWeeks, 0)],
["Jumlah hari", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Harga kereta", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Kadar faedah", min: 0, max: 100 }, { id: "years", label: "Tempoh dalam tahun", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Bayaran pendahuluan tidak boleh melebihi harga kereta. Sila kurangkan bayaran pendahuluan atau naikkan harga." };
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
sentenceText: "Ansuran bulanan anda ialah " + fmtNum(r.value, 2) + " bagi pinjaman " + fmtNum(r.borrowed, 2) +
" (kereta berharga " + fmtNum(r.price, 2) + " tolak bayaran pendahuluan sebanyak " + fmtNum(r.deposit, 2) + ") selama " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Jumlah faedah: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Amaun yang dipinjam: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah faedah " + fmtNum(r.interest, 2) + " daripada jumlah yang dibayar " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Harga kereta", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Amaun yang dipinjam", fmtNum(r.borrowed, 2)],
["Ansuran bulanan (keputusan anda)", fmtNum(r.value, 2)],
["Jumlah faedah", fmtNum(r.interest, 2)],
["Jumlah yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Tinggi dalam sentimeter mestilah antara 50 dan 250. Sila masukkan tinggi dalam julat itu." };
if (w < 10 || w > 400) return { state: "invalid", message: "Berat dalam kilogram mestilah antara 10 dan 400. Sila masukkan berat dalam julat itu." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Tinggi dalam inci mestilah antara 20 dan 100. Sila masukkan tinggi dalam julat itu." };
if (w < 22 || w > 880) return { state: "invalid", message: "Berat dalam paun mestilah antara 22 dan 880. Sila masukkan berat dalam julat itu." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "berat badan sihat" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "BMI anda ialah " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI anda: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Berat sihat bagi tinggi anda: " + fmtNum(r.low, 1) + " kepada " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan BMI anda " + fmtNum(r.value, 1) + " pada skala hingga 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " dalam")],
["BMI (keputusan anda)", fmtNum(r.value, 1)],
["Category", r.cat],
["Julat berat sihat bagi tinggi anda", fmtNum(r.low, 1) + " kepada " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Tinggi dalam sentimeter", min: 100, max: 250 }, { id: "age", label: "Umur dalam tahun", min: 10, max: 100 }],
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
sentenceText: "Kadar metabolik basal (BMR) anda ialah kira-kira " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalori sehari";
ctx.legendB.textContent = "Keperluan harian dengan aktiviti ringan: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalori";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan BMR " + fmtNum(r.value, 0) + " pada skala hingga 3,000");
renderTable(ctx.breakBody, [
["BMR semasa rehat (keputusan anda)", fmtNum(r.value, 0) + " kalori sehari"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalori sehari"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalori sehari"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalori sehari"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Tinggi dalam sentimeter", min: 100, max: 250 }, { id: "age", label: "Umur dalam tahun", min: 10, max: 100 }],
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
sentenceText: "Keperluan kalori harian (TDEE) anda ialah kira-kira " + fmtNum(r.value, 0) + " kalori sehari. Itu pembakaran rehat anda sebanyak " +
fmtNum(r.bmr, 0) + " kalori didarab faktor aktiviti sebanyak " + r.act + ". Ia hanya panduan, bukan pelan diet."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Kalori harian (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Pembakaran rehat (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan kalori harian " + fmtNum(r.value, 0) + " pada skala hingga 4,000");
renderTable(ctx.breakBody, [
["Pembakaran rehat (BMR)", fmtNum(r.bmr, 0) + " kalori sehari"],
["Faktor aktiviti", String(r.act)],
["Kalori harian, TDEE (keputusan anda)", fmtNum(r.value, 0) + " kalori sehari"],
["Untuk mengurangkan kira-kira setengah kilogram seminggu", fmtNum(r.value - 500, 0) + " kalori sehari"],
["Untuk menambah berat perlahan-lahan", fmtNum(r.value + 500, 0) + " kalori sehari"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0 }, { id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " berkembang kepada " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" pada " + fmtNum(r.rate, 2) + "% setahun, dikompaun " + (r.n === 1 ? "sekali setahun" : r.n + " kali setahun") + ", dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Faedah diperoleh: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Amaun permulaan: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah diperoleh " + fmtNum(r.interest, 2) + " daripada nilai masa depan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Amaun permulaan", fmtNum(r.principal, 2)],
["Faedah diperoleh", fmtNum(r.interest, 2)],
["Nilai masa depan (keputusan anda)", fmtNum(r.value, 2)],
["Kadar tahunan berkesan", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Salah satu tarikh bukan tarikh kalendar sebenar. Pilih kedua-dua tarikh daripada kotak kalendar." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Kedua-dua tarikh mestilah antara 1900 dan 2100. Sila pilih tarikh dalam julat itu." };
}
var g = readNums(v, [{ id: "days", label: "Bilangan hari", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " hari" : " hari"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " hari" : " hari");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " hari sebelum " : fmtNum(r.days, 0) + " hari selepas ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Terdapat " + betweenText + " antara " + fmtDateLong(r.start) + " dan " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " ialah " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Hari antara tarikh: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + betweenText + " pada skala hingga satu tahun");
renderTable(ctx.breakBody, [
["Hari antara dua tarikh (keputusan anda)", betweenText],
[fmtNum(r.days, 0) + " hari selepas " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " hari sebelum " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Harga jualan ialah " + fmtNum(r.value, 2) + " selepas menyimpan " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% daripada harga " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Harga jualan: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Anda menjimatkan: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan harga jualan " + fmtNum(r.value, 2) + " daripada harga penuh " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Harga penuh", fmtNum(r.price, 2)],
["Diskaun (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Anda menjimatkan", fmtNum(r.saved, 2)],
["Harga jualan (keputusan anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Nombor atas pertama", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Nombor bawah pertama", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Nombor atas kedua", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Nombor bawah kedua", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Pecahan tidak boleh mempunyai sifar di bawah. Tukar mana-mana nombor bawah sifar kepada nombor lain." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Pecahan memerlukan nombor bulat di atas dan di bawah. Taipkan nombor bulat, contohnya 1 atas 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Anda tidak boleh membahagi dengan pecahan bernilai sifar. Tukar pecahan kedua kepada pecahan yang bukan sifar." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (kira-kira " + fmtNum(r.value, 2) + " sebagai perpuluhan)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Jawapan: " + frac;
ctx.legendB.textContent = "Sebagai perpuluhan: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jawapan " + frac + " sebagai bahagian daripada 1");
renderTable(ctx.breakBody, [
["Pecahan pertama", r.n1 + "/" + r.d1],
["Pecahan kedua", r.n2 + "/" + r.d2],
["Jawapan sebagai pecahan (keputusan anda)", frac],
["Jawapan sebagai perpuluhan", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("AUD", r.value) + " setahun ke atas gaji " + fmtMoney("AUD", r.salary) +
", dikira tanpa potongan atau offset yang dituntut. Levi Medicare tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Ambang bebas cukai: A$18,200";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("AUD", r.value) + " daripada gaji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("AUD", r.salary)],
["Ambang bebas cukai", "A$18,200"],
["Cukai pendapatan (keputusan anda)", fmtMoney("AUD", r.value)],
["Cukai pendapatan sebulan", fmtMoney("AUD", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan persekutuan anda ialah " + fmtMoney("CAD", r.value) + " setahun ke atas gaji " + fmtMoney("CAD", r.salary) +
", selepas kredit jumlah peribadi asas sebanyak " + fmtMoney("CAD", r.credit) + ". Cukai wilayah tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan persekutuan: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Jumlah peribadi asas: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan persekutuan " + fmtMoney("CAD", r.value) + " daripada gaji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("CAD", r.salary)],
["Cukai ke atas kurungan, sebelum kredit", fmtMoney("CAD", r.gross)],
["Jumlah peribadi asas", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Cukai pendapatan persekutuan (keputusan anda)", fmtMoney("CAD", r.value)],
["Cukai persekutuan sebulan", fmtMoney("CAD", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "code", label: "Nombor kod cukai", min: 0, max: 9999 }],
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
sentenceText: "Cukai pendapatan anda ialah " + fmtMoney("GBP", r.value) + " setahun ke atas gaji " + fmtMoney("GBP", r.salary) +
", selepas elaun peribadi sebanyak " + fmtMoney("GBP", r.pa) + " pada kod cukai " + fmtNum(r.code, 0) + "L. Insurans Nasional tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Pendapatan bercukai: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan " + fmtMoney("GBP", r.value) + " daripada gaji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("GBP", r.salary)],
["Elaun peribadi", "\u2212" + fmtMoney("GBP", r.pa)],
["Pendapatan bercukai", fmtMoney("GBP", r.taxable)],
["Cukai pendapatan (keputusan anda)", fmtMoney("GBP", r.value)],
["Cukai pendapatan sebulan", fmtMoney("GBP", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Cukai pendapatan persekutuan anda ialah " + fmtMoney("USD", r.value) + " setahun ke atas gaji " + fmtMoney("USD", r.salary) +
", selepas " + fmtMoney("USD", r.ded) + " potongan piawai. Cukai negeri dan FICA tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Cukai pendapatan persekutuan: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Pendapatan bercukai: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai pendapatan persekutuan " + fmtMoney("USD", r.value) + " daripada gaji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("USD", r.salary)],
["Potongan piawai", "\u2212" + fmtMoney("USD", r.ded)],
["Pendapatan bercukai", fmtMoney("USD", r.taxable)],
["Cukai pendapatan persekutuan (keputusan anda)", fmtMoney("USD", r.value)],
["Cukai persekutuan sebulan", fmtMoney("USD", r.monthly)],
["Kadar cukai berkesan", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Kadar nominal tahunan", min: 0, max: 100 }],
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
sentenceText: "Hasil tahunan (APY) ialah " + fmtPct(r.value) + " bagi kadar nominal sebanyak " + fmtNum(r.rate, 2) +
"% setahun dikompaun " + (r.n === 1 ? "sekali setahun" : r.n + " kali setahun") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Kadar nominal: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hasil tahunan " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Kadar nominal tahunan", fmtPct(r.rate)],
["Kali dikompaun setahun", String(r.n)],
["Hasil tahunan, APY (keputusan anda)", fmtPct(r.value)],
["Apa yang 100 berkembang menjadi dalam masa setahun", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Amaun pinjaman", min: 0 }, { id: "rate", label: "Kadar faedah", min: 0, max: 100 }, { id: "years", label: "Tempoh dalam tahun", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ansuran bulanan anda ialah " + fmtNum(r.value, 2) + " bagi pinjaman sebanyak " + fmtNum(r.loan, 2) +
" selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Jumlah faedah: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Amaun yang dipinjam: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah faedah " + fmtNum(r.interest, 2) + " daripada jumlah yang dibayar " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Amaun yang dipinjam", fmtNum(r.loan, 2)],
["Ansuran bulanan (keputusan anda)", fmtNum(r.value, 2)],
["Jumlah faedah", fmtNum(r.interest, 2)],
["Jumlah yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Amaun pinjaman", min: 0 }, { id: "rate", label: "Kadar faedah", min: 0, max: 100 }, { id: "years", label: "Tempoh dalam tahun", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Ansuran bulanan anda ialah " + fmtMoney(cur, r.value) + " bagi pinjaman sebanyak " + fmtMoney(cur, r.loan) +
" selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Jumlah faedah: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah faedah " + fmtMoney(cur, r.interest) + " daripada jumlah yang dibayar " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Amaun pinjaman", fmtMoney(cur, r.loan)],
["Ansuran bulanan (keputusan anda)", fmtMoney(cur, r.value)],
["Jumlah faedah", fmtMoney(cur, r.interest)],
["Jumlah yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " peningkatan" : (r.value < 0 ? " pengurangan" : " tiada perubahan");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "peningkatan" : (r.value < 0 ? "pengurangan" : "tiada perubahan");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Dari " + fmtNum(r.a, 2) + " kepada " + fmtNum(r.b, 2) + " ialah " + word + " daripada " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nilai baharu: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Diukur berbanding yang lebih besar daripada kedua-dua nilai";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan nilai baharu " + fmtNum(r.b, 2) + " berbanding nilai lama " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Nilai lama", fmtNum(r.a, 2)],
["Nilai baharu", fmtNum(r.b, 2)],
["Perbezaan (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Perubahan (keputusan anda)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% daripada " + fmtNum(r.b, 2) + " ialah " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Keputusan anda: " + fmtNum(part, 2);
ctx.legendB.textContent = "Baki: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + fmtNum(part, 2) + " daripada " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% daripada " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% daripada " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% daripada " + fmtNum(r.b, 2) + " (keputusan anda)", fmtNum(part, 2)],
["Apa yang tinggal (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Nombor bulat", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Simpanan semasa", min: 0 }, { id: "monthly", label: "Simpanan bulanan", min: 0 }, { id: "rate", label: "Kadar pertumbuhan tahunan yang anda jangka", min: 0, max: 100 }, { id: "years", label: "Tahun sehingga persaraan", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Simpanan anda boleh bernilai " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" jika ia berkembang pada " + fmtNum(r.rate, 2) + "% setahun dan anda menjimatkan " + fmtNum(r.monthly, 2) +
" sebulan, dalam mata wang anda sendiri. Kadar pertumbuhan ialah andaian anda sendiri, bukan janji."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Pertumbuhan: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Apa yang anda bayar masuk: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan pertumbuhan " + fmtNum(r.growth, 2) + " daripada jumlah yang diunjurkan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Simpanan semasa", fmtNum(r.current, 2)],
["Simpanan bulanan", fmtNum(r.monthly, 2)],
["Jumlah yang anda bayar masuk", fmtNum(r.paid, 2)],
["Pertumbuhan pada " + fmtNum(r.rate, 2) + "% setahun", fmtNum(r.growth, 2)],
["Jumlah yang diunjurkan (keputusan anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "hours", label: "Jam seminggu", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Minggu dikerjakan setahun", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Kadar sejam anda ialah " + fmtNum(r.value, 2) + " bagi gaji tahunan sebanyak " + fmtNum(r.salary, 2) +
" pada " + fmtNum(r.hours, 0) + " jam seminggu selama " + fmtNum(r.weeks, 0) + " minggu setahun, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Kadar sejam: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Jam setahun: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan kadar sejam " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Gaji tahunan", fmtNum(r.salary, 2)],
["Jam seminggu", fmtNum(r.hours, 0)],
["Minggu setahun", fmtNum(r.weeks, 0)],
["Jam setahun", fmtNum(r.hoursYear, 0)],
["Kadar sejam (keputusan anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Harga sebelum cukai", min: 0 }, { id: "rate", label: "Kadar cukai jualan", min: 0, max: 100 }],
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
sentenceText: "Jumlah yang perlu dibayar ialah " + fmtNum(r.value, 2) + ": harga sebanyak " + fmtNum(r.price, 2) + " ditambah cukai jualan sebanyak " +
fmtNum(r.tax, 2) + " pada " + fmtNum(r.rate, 2) + "%, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Cukai jualan: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Harga sebelum cukai: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai jualan " + fmtNum(r.tax, 2) + " daripada jumlah " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Harga sebelum cukai", fmtNum(r.price, 2)],
["Kadar cukai jualan", fmtNum(r.rate, 2) + "%"],
["Cukai jualan", fmtNum(r.tax, 2)],
["Jumlah yang perlu dibayar (keputusan anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Amaun sasaran", min: 0, allowZero: false }, { id: "years", label: "Tahun untuk menyimpan", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }],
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
sentenceText: "Simpan " + fmtNum(r.value, 2) + " sebulan bagi " + fmtNum(r.months, 0) + " bulan untuk mencapai " +
fmtNum(r.target, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Anda membayar masuk: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Faedah menambah: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan apa yang anda bayar masuk " + fmtNum(r.paid, 2) + " daripada sasaran " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Amaun sasaran", fmtNum(r.target, 2)],
["Simpanan bulanan (keputusan anda)", fmtNum(r.value, 2)],
["Bulan simpanan", fmtNum(r.months, 0)],
["Jumlah yang anda bayar masuk", fmtNum(r.paid, 2)],
["Faedah diperoleh sepanjang jalan", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Jumlah itu terlalu panjang. Kekalkannya di bawah 200 aksara." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Jumlah itu tidak boleh dikira: " + (e && e.message ? e.message : "semak kurungan dan simbol.") + " Sudut dalam darjah, dan % bermakna peratus (50% ialah 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Jumlah itu terlalu besar untuk ditunjukkan sebagai nombor. Cuba nombor yang lebih kecil." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Sudut dalam darjah, dan jawapan dibundarkan separuh ke atas kepada 10 tempat perpuluhan."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Jawapan: " + fmtSci(r.value);
ctx.legendB.textContent = "Jumlah: " + r.expr;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jawapan " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Jawapan (keputusan anda)", fmtSci(r.value)],
["Jawapan kepada 2 tempat perpuluhan", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0 }, { id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Jumlahnya ialah " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " ditambah " + fmtNum(r.interest, 2) +
" faedah mudah pada " + fmtNum(r.rate, 2) + "% setahun selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Faedah diperoleh: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Amaun permulaan: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah " + fmtNum(r.interest, 2) + " daripada jumlah " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Amaun permulaan", fmtNum(r.principal, 2)],
["Faedah mudah", fmtNum(r.interest, 2)],
["Jumlah amaun (keputusan anda)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Sisihan piawai memerlukan sekurang-kurangnya dua nombor. Taipkan dua atau lebih nombor, dipisahkan dengan koma." };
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
sentenceText: "Sisihan piawai bagi " + r.nums.length + " nombor ialah " + fmtNum(r.value, 4) +
" (sisihan piawai populasi, dikira daripada min " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Sisihan piawai: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Min: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan sisihan piawai " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Berapa banyak nombor", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Sisihan piawai (keputusan anda)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("AUD", r.value) + " setahun (" + fmtMoney("AUD", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("AUD", r.salary) + " selepas cukai pendapatan dan levi Medicare. Majikan anda juga membayar " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Cukai dan levi ditolak: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("AUD", r.value) + " daripada gaji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("AUD", r.salary)],
["Cukai pendapatan", "\u2212" + fmtMoney("AUD", r.tax)],
["Levi Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("AUD", r.value)],
["Gaji bersih sebulan", fmtMoney("AUD", r.monthly)],
["Super dibayar oleh majikan anda (12%, di atas)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("CAD", r.value) + " setahun (" + fmtMoney("CAD", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("CAD", r.salary) + " selepas cukai pendapatan persekutuan, CPP dan EI. Cukai wilayah tidak termasuk, dan Quebec tidak diliputi."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Cukai persekutuan, CPP dan EI ditolak: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("CAD", r.value) + " daripada gaji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("CAD", r.salary)],
["Cukai pendapatan persekutuan", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (caruman tambahan kedua)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Insurans Pekerjaan (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("CAD", r.value)],
["Gaji bersih sebulan", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "code", label: "Nombor kod cukai", min: 0, max: 9999 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("GBP", r.value) + " setahun (" + fmtMoney("GBP", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("GBP", r.salary) + " selepas cukai pendapatan dan Insurans Nasional, pada kod cukai " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Cukai dan Insurans Nasional ditolak: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("GBP", r.value) + " daripada gaji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("GBP", r.salary)],
["Cukai pendapatan", "\u2212" + fmtMoney("GBP", r.tax)],
["Insurans Nasional (Kelas 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Gaji bersih setahun (keputusan anda)", fmtMoney("GBP", r.value)],
["Gaji bersih sebulan", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }],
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
sentenceText: "Gaji bersih anda ialah " + fmtMoney("USD", r.value) + " setahun (" + fmtMoney("USD", r.monthly) +
" sebulan) daripada gaji " + fmtMoney("USD", r.salary) + " selepas cukai pendapatan persekutuan dan FICA. Cukai negeri tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Cukai dan FICA ditolak: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih " + fmtMoney("USD", r.value) + " daripada gaji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kasar", fmtMoney("USD", r.salary)],
["Cukai pendapatan persekutuan", "\u2212" + fmtMoney("USD", r.fed)],
["Keselamatan Sosial (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% ditambah 0.9% tambahan jika terpakai)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Gaji bersih setahun (keputusan anda)", fmtMoney("USD", r.value)],
["Gaji bersih sebulan", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Salah satu masa tidak sah. Jam berjalan 0 hingga 23 dan minit berjalan 0 hingga 59." };
var g = readNums(v, [{ id: "hours", label: "Jam untuk ditambah atau ditolak", min: 0, max: 23 }, { id: "minutes", label: "Minit untuk ditambah atau ditolak", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "tolak " : "ditambah ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Masa antara " + fmtClock(r.start) + " dan " + fmtClock(r.end) + " ialah " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " ialah " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Masa antara dua masa: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + durText + " daripada sehari penuh");
renderTable(ctx.breakBody, [
["Masa antara dua masa (keputusan anda)", durText],
[fmtClock(r.start) + " ditambah " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " tolak " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Jumlah bil", min: 0 }, { id: "tip", label: "Peratus tip", min: 0, max: 100 }, { id: "people", label: "Bilangan orang", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Setiap daripada " + fmtNum(r.people, 0) + " orang membayar " + fmtNum(r.value, 2) + ": bil sebanyak " + fmtNum(r.bill, 2) +
" ditambah tip sebanyak " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) ialah " + fmtNum(r.total, 2) + " secara keseluruhan, dalam mata wang anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Setiap orang membayar: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tip: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan tip " + fmtNum(r.tipAmt, 2) + " daripada jumlah " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tip (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Jumlah yang perlu dibayar", fmtNum(r.total, 2)],
["Bilangan orang", fmtNum(r.people, 0)],
["Setiap orang membayar (keputusan anda)", fmtNum(r.value, 2)],
["Tip bagi setiap orang", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Kadar VAT", min: 0, max: 100 }],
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
? "Harga tanpa VAT ialah " + fmtNum(r.net, 2) + ": VAT dalam " + fmtNum(r.gross, 2) + " pada " + fmtNum(r.rate, 2) + "% ialah " + fmtNum(r.vat, 2) + "."
: "Harga dengan VAT ialah " + fmtNum(r.gross, 2) + ": VAT sebanyak " + fmtNum(r.vat, 2) + " pada " + fmtNum(r.rate, 2) + "% ke atas " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Harga bersih: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan VAT " + fmtNum(r.vat, 2) + " daripada harga kasar " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Harga bersih (tanpa VAT)", fmtNum(r.net, 2)],
["VAT pada " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Harga kasar (dengan VAT)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " ialah " + fmtPct(r.value) + " daripada " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Bahagian: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Baki keseluruhan: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + fmtNum(r.a, 2) + " sebagai " + fmtPct(r.value) + " daripada " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Nombor bulat", fmtNum(r.b, 2)],
["Bahagian (keputusan anda)", fmtPct(r.value)],
["Baki keseluruhan (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Bilangan saham", min: 0, allowZero: false }, { id: "price", label: "Harga saham", min: 0, allowZero: false }, { id: "div", label: "Dividen tahunan sesaham", min: 0 }, { id: "divgrowth", label: "Pertumbuhan dividen setahun", min: -90, max: 100 }, { id: "pricegrowth", label: "Pertumbuhan harga saham setahun", min: -90, max: 100 }, { id: "years", label: "Tahun", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Kadar cukai dividen", min: 0, max: 100 }],
          "Taip saham, harga, dividen dan tahun dan unjuran muncul di sini — tiada butang untuk ditekan.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“Tahun” mestilah nombor bulat tahun, kerana dividen di sini dibayar sekali setahun. Sila masukkan nombor bulat." };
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
          sentenceText: fmtNum(r.startShares, 2) + " saham yang dibeli dengan harga " + fmtNum(r.startValue, 2) + " boleh bernilai " + fmtNum(r.value, 2) +
            " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "tahun", "tahun") + ", membayar " + fmtNum(r.totalDiv, 2) +
            " dalam dividen selepas cukai sepanjang perjalanan, dalam mata wang anda sendiri. Dividen dan harga adalah andaian anda sendiri, bukan janji."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Pertumbuhan nilai: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Nilai permulaan: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan pertumbuhan nilai " + fmtNum(growth, 2) + " daripada nilai akhir " + fmtNum(r.value, 2));
        var rows = [
          ["Nilai permulaan (" + fmtNum(r.startShares, 2) + " saham pada " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Jumlah dividen yang diterima (selepas cukai)", fmtNum(r.totalDiv, 2)],
          ["Saham pada akhir", fmtNum(r.endShares, 2)],
          ["Harga saham pada akhir", fmtNum(r.endPrice, 2)],
          ["Nilai portfolio akhir (hasil anda)", fmtNum(r.value, 2)],
          ["Pendapatan dividen pada tahun akhir (sebelum cukai)", fmtNum(r.finalYearDiv, 2)],
          ["Hasil atas kos (dividen tahun akhir ÷ nilai permulaan)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Tahun " + row.year + " dividen (selepas cukai)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividen tahunan sesaham", min: 0 }, { id: "price", label: "Harga saham", min: 0, allowZero: false }],
          "Taip dividen tahunan sesaham dan harga saham dan hasil muncul di sini — tiada butang untuk ditekan.");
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
          sentenceText: "Dividen sebanyak " + fmtNum(r.div, 2) + " setahun pada saham berharga " + fmtNum(r.price, 2) +
            " ialah hasil dividen " + fmtPct(r.value) + ". Seratus saham akan membayar " + fmtNum(r.yearly100, 2) +
            " setahun, kira-kira " + fmtNum(r.monthly100, 2) + " sebulan, dalam mata wang anda sendiri."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Hasil dividen: " + fmtPct(r.value);
        ctx.legendB.textContent = "Harga saham: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan hasil dividen " + fmtPct(r.value) + " pada skala hingga 10%");
        var rows = [
          ["Dividen tahunan sesaham", fmtNum(r.div, 2)],
          ["Harga saham", fmtNum(r.price, 2)],
          ["Hasil dividen (hasil anda)", fmtPct(r.value)],
          ["Dividen tahunan daripada 100 saham", fmtNum(r.yearly100, 2)],
          ["Purata pendapatan bulanan daripada 100 saham", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividen sesaham yang diperlukan untuk hasil " + target + "% pada harga ini", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Jumlah dividen", min: 0, allowZero: false }],
          "Taip jumlah dividen dan pilih negara dan kadar, dan cukai muncul di sini — tiada butang untuk ditekan.");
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
            sentenceText: "Cukai persekutuan AS ke atas " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " dividen pada " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", tambah cukai pendapatan pelaburan bersih 3.8%," : "") +
              " ialah " + fmtNum(r.tax, 2) + ", meninggalkan " + fmtNum(r.after, 2) + " selepas cukai, dalam dolar AS. Cukai negeri tidak termasuk."
          });
          rows = [
            ["Jumlah dividen", fmtNum(r.amount, 2)],
            ["Jenis dividen", r.qualified ? "Layak" : "Tidak layak"],
            ["Kadar persekutuan yang anda pilih", fmtPct(r.rate)],
            ["Cukai persekutuan pada kadar itu", fmtNum(r.amount * r.rate / 100, 2)],
            ["Cukai pendapatan pelaburan bersih (3.8%)", fmtNum(r.niit, 2)],
            ["Jumlah cukai persekutuan (hasil anda)", fmtNum(r.tax, 2)],
            ["Dividen yang tinggal selepas cukai", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Cukai persekutuan Kanada ke atas " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " dividen pada kadar marginal persekutuan " + fmtNum(r.crate, 2) + "% ialah " + fmtNum(r.tax, 2) +
              " selepas kredit cukai dividen persekutuan, meninggalkan " + fmtNum(r.after, 2) + " selepas cukai persekutuan, dalam dolar Kanada. Cukai wilayah dan kredit wilayah tidak termasuk."
          });
          rows = [
            ["Jumlah dividen", fmtNum(r.amount, 2)],
            ["Jenis dividen", r.eligible ? "Layak" : "Tidak layak"],
            ["Jumlah di-gross-up (boleh cukai)", fmtNum(r.taxable, 2)],
            ["Cukai persekutuan sebelum kredit", fmtNum(r.fed, 2)],
            ["Kredit cukai dividen persekutuan", "\u2212" + fmtNum(r.credit, 2)],
            ["Cukai persekutuan bersih (hasil anda)", fmtNum(r.tax, 2)],
            ["Dividen yang tinggal selepas cukai persekutuan", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Cukai: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Anda simpan: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai " + fmtNum(r.tax, 2) + " daripada dividen " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Harga bot", min: 0, allowZero: false },
          { id: "down", label: "Bayaran pendahuluan", min: 0 },
          { id: "years", label: "Tempoh pinjaman (tahun)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Kadar faedah (APR)", min: 0, max: 40 }
        ], "Taip harga bot, bayaran pendahuluan, tempoh dan kadar dan bayaran bulanan muncul di sini — tiada butang untuk ditekan.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Tempoh pinjaman (tahun)” mestilah nombor bulat tahun, seperti 5 atau 10. Sila masukkan nombor bulat." };
        if (down >= price) return { state: "invalid", message: "Bayaran pendahuluan mestilah kurang daripada harga bot, atau tiada apa yang tinggal untuk dipinjam. Sila masukkan bayaran pendahuluan yang lebih kecil." };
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
          sentenceText: "Meminjam " + fmtNum(r.loan, 2) + " selama " + r.years + pluralWord(r.years, " tahun", " tahun") + " pada " + fmtNum(r.apr, 2) + "% berharga " + fmtNum(r.value, 2) + " sebulan. Faedah sahaja berjumlah " + fmtNum(r.totalInterest, 2) + ", jadi bot berharga " + fmtNum(r.totalCost, 2) + " kesemuanya termasuk bayaran pendahuluan anda."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Faedah: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Pinjaman dibayar: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah ialah " + fmtNum(ipct, 1) + " peratus daripada semua yang anda bayar kepada pemberi pinjaman");
        var rows = [
          ["Harga bot", fmtNum(r.price, 2)],
          ["Bayaran pendahuluan", fmtNum(r.down, 2)],
          ["Jumlah dipinjam", fmtNum(r.loan, 2)],
          ["Bayaran bulanan (hasil anda)", fmtNum(r.value, 2)],
          ["Jumlah faedah sepanjang pinjaman", fmtNum(r.totalInterest, 2)],
          ["Jumlah semua bayaran", fmtNum(r.totalPayments, 2)],
          ["Jumlah kos termasuk bayaran pendahuluan", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Baki berbaki selepas tahun " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Jumlah belian", min: 0, allowZero: false },
          { id: "rate", label: "Kadar faedah", min: 0, max: 20 },
          { id: "years", label: "Tahun dipegang", min: 0, allowZero: false, max: 30 }
        ], "Pilih siri, taip jumlah, kadar dan berapa lama bon dipegang dan nilainya muncul di sini — tiada butang untuk ditekan.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“Tahun dipegang” mestilah dalam setengah tahun bulat (0.5, 1, 1.5, 2 …) kerana faedah bon simpanan ditambah setiap enam bulan. Sila laraskannya." };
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
        var sentence = "Sebuah " + fmtNum(r.amount, 2) + " " + name + " bon yang memperoleh " + fmtNum(r.rate, 2) + "% akan bernilai " + fmtNum(r.value, 2) + " selepas " + fmtSci(r.years) + pluralWord(r.years, " tahun", " tahun") + " \u2014 " + fmtNum(r.interest, 2) + " daripadanya ialah faedah.";
        if (r.guaranteed) sentence += " Angka ini menggunakan jaminan Perbendaharaan bahawa bon Series EE bernilai sekurang-kurangnya dua kali ganda harga belian pada 20 tahun, kerana kadar sahaja tidak mencapainya.";
        if (r.penalty > 0) sentence += " Menebus sebelum 5 tahun akan melucutkan faedah 3 bulan terakhir, memberikan " + fmtNum(r.redeem, 2) + " sebaliknya.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Faedah diperoleh: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Anda masukkan: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah ialah " + fmtNum(ipct, 1) + " peratus daripada nilai bon");
        var rows = [
          ["Siri bon", name],
          ["Jumlah belian", fmtNum(r.amount, 2)],
          ["Kadar faedah digunakan", fmtNum(r.rate, 2) + "%"],
          ["Tahun dipegang", fmtSci(r.years)],
          ["Interest earned", fmtNum(r.interest, 2)],
          ["Nilai semasa (hasil anda)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Jaminan penggandaan 20 tahun digunakan", "Ya — nilai dinaikkan kepada " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Nilai jika ditebus hari ini (faedah 3 bulan dilucutkan)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Harga rumah", min: 0, allowZero: false },
          { id: "down", label: "Bayaran pendahuluan", min: 0 },
          { id: "income", label: "Pendapatan bekerja sendiri (purata 2 tahun)", min: 0, allowZero: false },
          { id: "debts", label: "Hutang bulanan", min: 0 },
          { id: "rate", label: "Kadar faedah", min: 0, max: 30 },
          { id: "years", label: "Tempoh pinjaman (tahun)", min: 0, allowZero: false, max: 40 }
        ], "Taip harga rumah, bayaran pendahuluan, pendapatan bekerja sendiri purata anda, hutang, kadar dan tempoh dan bayaran serta nisbah muncul di sini — tiada butang untuk ditekan.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Tempoh pinjaman (tahun)” mestilah nombor bulat tahun, seperti 15 atau 30. Sila masukkan nombor bulat." };
        if (down >= price) return { state: "invalid", message: "Bayaran pendahuluan mestilah kurang daripada harga rumah, atau tiada apa yang tinggal untuk dipinjam. Sila masukkan bayaran pendahuluan yang lebih kecil." };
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
          ? "Bayaran itu berada dalam panduan 28/43 yang biasa digunakan pemberi pinjaman."
          : "Bayaran itu melebihi panduan 28/43 yang biasa digunakan pemberi pinjaman — pada angka ini bayaran terbesar dalam panduan ialah " + fmtNum(r.maxPmt, 2) + ", yang menyokong rumah sekitar " + fmtNum(r.maxPrice, 2) + " dengan bayaran pendahuluan anda.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Bayaran ke atas " + fmtNum(r.loan, 2) + " pada " + fmtNum(r.rate, 2) + "% selama " + r.years + " tahun ialah " + fmtNum(r.value, 2) + " sebulan. Berbanding pendapatan bulanan purata sebanyak " + fmtNum(r.mi, 2) + " iaitu nisbah hadapan sebanyak " + fmtNum(r.front, 2) + "% dan nisbah belakang sebanyak " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Nisbah belakang: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Had panduan biasa: 43%";
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan nisbah belakang " + fmtNum(r.back, 2) + " peratus berbanding had panduan 43 peratus");
        renderTable(ctx.breakBody, [
          ["Harga rumah", fmtNum(r.price, 2)],
          ["Bayaran pendahuluan", fmtNum(r.down, 2)],
          ["Jumlah dipinjam", fmtNum(r.loan, 2)],
          ["Bayaran bulanan (hasil anda)", fmtNum(r.value, 2)],
          ["Pendapatan bulanan purata (purata 2 tahun ÷ 12)", fmtNum(r.mi, 2)],
          ["Nisbah hadapan (bayaran sahaja)", fmtNum(r.front, 2) + "%"],
          ["Nisbah belakang (bayaran + hutang)", fmtNum(r.back, 2) + "%"],
          ["Bayaran terbesar dalam panduan 28/43", fmtNum(r.maxPmt, 2)],
          ["Rumah paling mahal dalam panduan (dengan bayaran pendahuluan anda)", fmtNum(r.maxPrice, 2)],
          ["Dalam panduan 28/43?", r.within ? "Ya" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Taip ungkapan di atas — contohnya 36/48, 7/4, 12:18 atau 2x+3x — dan bentuk dipermudahkan muncul di sini. Pilih jenis ungkapannya dahulu." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” bukan pecahan yang boleh dibaca alat ini. Gunakan bentuk atas/bawah dengan nombor bulat, seperti 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Bahagian bawah pecahan tidak boleh 0 — pembahagian dengan sifar tiada jawapan. Sila tukar nombor bawah." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Pembahagi sepunya terbesar bagi " + Math.abs(num) + " dan " + den + " ialah " + d + ".");
          if (d > 1) steps.push("Bahagi atas dan bawah dengan " + d + ": " + num + " \u00F7 " + d + " = " + rn + " dan " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Atas dan bawah tidak berkongsi faktor sepunya lebih besar daripada 1, jadi pecahan sudah dalam sebutan terendah.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Pecahan";
          } else {
            kindLabel = "Nombor bercampur";
            if (rd === 1) { result = String(rn); steps.push("Bahagian bawah membahagi bahagian atas dengan tepat, jadi jawapannya ialah nombor bulat " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Bahagian atas lebih kecil daripada bahagian bawah, jadi ia kekal pecahan wajar: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Bahagi " + rn + " dengan " + rd + ": iaitu " + whole + " bulat dengan " + rem + " berbaki, memberikan nombor bercampur " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” bukan nisbah yang boleh dibaca alat ini. Gunakan bentuk a:b, seperti 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” bukan nisbah yang boleh dibaca alat ini. Kedua-dua belah a:b mestilah nombor, seperti 12:18." };
          if (b === 0) return { state: "invalid", message: "Nombor kedua nisbah tidak boleh 0. Sila tukarkannya." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Alat nisbah ini berfungsi dengan nombor positif. Sila buang tanda tolak." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Darab kedua-dua belah dengan " + scale + " untuk membersihkan perpuluhan: " + ai + ":" + bi + ".");
          steps.push("Pembahagi sepunya terbesar bagi " + ai + " dan " + bi + " ialah " + g2 + ".");
          if (g2 > 1) steps.push("Bahagi kedua-dua belah dengan " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " dan " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Nisbah";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” bukan pecahan algebra yang boleh dibaca alat ini. Gunakan bentuk 6x/9 — sebutan di atas nombor bulat." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Bahagian bawah pecahan tidak boleh 0. Sila tukarkannya." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Alat ini mempermudahkan pekali nombor bulat. Sila gunakan nombor bulat di hadapan pemboleh ubah." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Pembahagi sepunya terbesar bagi " + ci + " dan " + dn + " ialah " + gg + ".");
            if (gg > 1) steps.push("Bahagi pekali dan bahagian bawah dengan " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " dan " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” bukan ungkapan yang boleh dibaca alat ini. Gunakan sebutan seperti 2x+3x atau 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” bukan ungkapan yang boleh dibaca alat ini. Gunakan sebutan mudah seperti 2x+3x, 10x-4x atau 3x+2y — satu pemboleh ubah setiap sebutan, tanpa kurungan atau kuasa." };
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
            steps.push("Kumpulkan sebutan serupa — sebutan dengan bahagian pemboleh ubah yang sama tepat.");
            steps.push("Tambah pekali dalam setiap kumpulan dan kekalkan bahagian pemboleh ubah tidak berubah.");
            if (keys.length < combined) steps.push("Kumpulan yang berjumlah sifar hilang sepenuhnya.");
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
          sentenceText: r.typed + " dipermudahkan kepada " + r.result + ". Langkah di bawah menunjukkan dengan tepat bagaimana ia sampai ke situ — tiada yang dibundarkan atau disembunyikan."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Dipermudahkan: " + r.result;
        ctx.legendB.textContent = "Anda taip: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Bar untuk hasil dipermudahkan " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Langkah " + (ix + 1), s]; });
        rows.push([r.kindLabel + " dalam sebutan terendah (hasil anda)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0 }, { id: "contribution", label: "Caruman tahunan", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Andaian pulangan indeks tahunan", min: -100, max: 100 }, { id: "cap", label: "Had atas (cap)", min: 0, max: 100 }, { id: "floor", label: "Had bawah (floor)", min: 0, max: 100 }, { id: "participation", label: "Kadar penyertaan", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, years and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Had bawah tidak boleh melebihi had atas. Turunkan had bawah atau naikkan had atas dan ilustrasi akan muncul di sini." };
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
          sentenceText: "Dengan kadar yang dikreditkan sebanyak " + fmtPct(r.credited) + " setahun, " + fmtNum(r.principal, 2) + " ditambah " + fmtNum(r.contrib, 2) +
            " setahun berkembang kepada " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Ini adalah ilustrasi cara pengkreditan indeks berfungsi \u2014 bukan sebut harga polisi dan bukan nasihat insurans."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Pertumbuhan yang dikreditkan: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Wang yang anda masukkan: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan pertumbuhan yang dikreditkan " + fmtNum(r.growth, 2) + " daripada nilai akhir " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Amaun permulaan", fmtNum(r.principal, 2)],
          ["Caruman yang ditambah", fmtNum(r.paidIn - r.principal, 2)],
          ["Jumlah yang anda masukkan", fmtNum(r.paidIn, 2)],
          ["Pertumbuhan yang dikreditkan", fmtNum(r.growth, 2)],
          ["Kadar yang dikreditkan setiap tahun", fmtPct(r.credited)],
          ["Nilai akhir (keputusan anda)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "Sasaran nilai masa depan", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0, allowZero: false }, { id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Dengan kadar sifar, wang tidak akan berkembang, jadi masa tidak dapat dikira. Masukkan kadar melebihi sifar." };
        if (fv <= p) return { state: "invalid", message: "Sasaran tidak melebihi amaun permulaan, jadi tiada masa pertumbuhan untuk dikira. Masukkan sasaran melebihi amaun permulaan." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "sekali setahun" : r.n + " kali setahun";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Untuk mencapai " + fmtNum(r.fv, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtPct(r.rate) +
            " setahun, dikompaun " + nText + ", anda perlu bermula dengan " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " berkembang kepada " + fmtNum(r.fv, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " hanya jika kadar tahunannya ialah " + fmtPct(r.rate) + ", dikompaun " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " memerlukan " + fmtNum(r.years, 2) + " tahun untuk berkembang kepada " + fmtNum(r.fv, 2) + " pada " + fmtPct(r.rate) +
            " setahun, dikompaun " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Amaun permulaan (keputusan anda): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Sasaran nilai masa depan: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Bar menunjukkan amaun permulaan " + fmtNum(r.principal, 2) + " daripada sasaran nilai masa depan " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Pertumbuhan yang diperlukan: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Amaun permulaan: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Bar menunjukkan pertumbuhan yang diperlukan " + fmtNum(r.fv - r.principal, 2) + " daripada sasaran nilai masa depan " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Sasaran nilai masa depan", fmtNum(r.fv, 2)],
          ["Amaun permulaan" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Kadar tahunan" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Tahun" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Pengkompaunan", r.n === 1 ? "Sekali setahun" : r.n + " kali setahun"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Amaun permulaan", min: 0 }, { id: "rate", label: "Kadar faedah tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Amaun yang dikeluarkan setiap tempoh", min: 0 }],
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
        var freq = r.n === 1 ? "setiap tahun" : r.n === 2 ? "setiap setengah tahun" : r.n === 4 ? "setiap suku tahun" : r.n === 12 ? "setiap bulan" : "setiap tempoh";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " pada " + fmtPct(r.rate) + " setahun, dengan mengeluarkan " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", habis pada tahun " + Math.ceil(r.depPeriod / r.n) + " \u2014 selepas itu tiada apa lagi untuk dikeluarkan. Jumlah yang anda keluarkan ialah " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " pada " + fmtPct(r.rate) + " setahun, dengan mengeluarkan " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", meninggalkan " + fmtNum(r.value, 2) + " selepas " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Anda mengeluarkan " + fmtNum(r.totW, 2) + " sepanjang perjalanan.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Faedah diperoleh: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Amaun permulaan: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah diperoleh " + fmtNum(r.totI, 2) + " berbanding amaun permulaan sebanyak " + fmtNum(r.principal, 2));
        var rows = [
          ["Amaun permulaan", fmtNum(r.principal, 2)],
          ["Faedah diperoleh", fmtNum(r.totI, 2)],
          ["Jumlah dikeluarkan", fmtNum(r.totW, 2)],
          ["Baki akhir (keputusan anda)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Wang habis", "Tahun " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Umur dalam tahun", min: 10, max: 100 }, { id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Ketinggian dalam sentimeter", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CLemak badan\u201D mestilah peratusan antara 1 dan 70, atau kotak dibiarkan kosong. Semak angka tersebut dan cuba lagi." };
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
        var diffText = diff === 0 ? "sama dengan umur sebenar anda" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " tahun " : " tahun ") + (diff > 0 ? "lebih tua daripada umur sebenar anda" : "lebih muda daripada umur sebenar anda");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Pembakaran rehat anda (BMR) adalah kira-kira " + fmtNum(r.bmr, 0) + " kalori sehari. Pada lengkung umur Mifflin-St Jeor, itu ialah pembakaran seseorang yang berumur " +
            fmtNum(r.value, 0) + " tahun dengan binaan badan anda, jadi umur metabolik anda adalah kira-kira " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Ini hanya anggaran, bukan ukuran perubatan."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Umur metabolik: " + fmtNum(r.value, 0) + " tahun";
        ctx.legendB.textContent = "Umur sebenar anda: " + fmtNum(r.age, 0) + " tahun";
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan umur metabolik " + fmtNum(r.value, 0) + " pada skala hingga 90 tahun");
        renderTable(ctx.breakBody, [
          ["Umur sebenar anda", fmtNum(r.age, 0) + " tahun"],
          ["Pembakaran rehat (BMR)", fmtNum(r.bmr, 0) + " kalori sehari"],
          ["Kaedah BMR", r.method === "katch" ? "Katch-McArdle (menggunakan lemak badan anda)" : "Persamaan Mifflin-St Jeor"],
          ["Umur metabolik (keputusan anda)", fmtNum(r.value, 0) + " tahun"],
          ["Berbanding umur sebenar anda", diff === 0 ? "Sama" : Math.abs(diff) + (Math.abs(diff) === 1 ? " tahun " : " tahun ") + (diff > 0 ? "lebih tua" : "lebih muda")]
        ]);
      }
    };
