ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Salah satu tanggal bukan tanggal kalender yang nyata. Pilih kedua tanggal dari kotak kalender." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Tanggal lahir harus pada tahun 1900 atau setelahnya. Mohon pilih tanggal yang lebih baru." };
if (asof < dob) return { state: "invalid", message: "Tanggal lahir setelah tanggal yang Anda ukur. Pilih tanggal lahir pada atau sebelum tanggal itu." };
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
sentenceText: "Usia Anda adalah " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " hari total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Usia: " + text;
ctx.legendB.textContent = "Total hari hidup: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan usia dalam tahun " + r.years + " pada skala hingga 100");
renderTable(ctx.breakBody, [
["Usia (hasil Anda)", text],
["Total bulan", fmtNum(r.totalMonths, 0)],
["Total minggu", fmtNum(r.totalWeeks, 0)],
["Total hari", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Harga mobil", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Suku bunga", min: 0, max: 100 }, { id: "years", label: "Jangka waktu dalam tahun", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Uang muka tidak boleh lebih dari harga mobil. Mohon turunkan uang muka atau naikkan harganya." };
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
sentenceText: "Cicilan bulanan Anda adalah " + fmtNum(r.value, 2) + " untuk meminjam " + fmtNum(r.borrowed, 2) +
" (mobil seharga " + fmtNum(r.price, 2) + " dikurangi uang muka sebesar " + fmtNum(r.deposit, 2) + ") selama " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total bunga: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Jumlah yang dipinjam: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total bunga " + fmtNum(r.interest, 2) + " dari total yang dibayar " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Harga mobil", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Jumlah yang dipinjam", fmtNum(r.borrowed, 2)],
["Cicilan bulanan (hasil Anda)", fmtNum(r.value, 2)],
["Total bunga", fmtNum(r.interest, 2)],
["Total yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Tinggi dalam sentimeter harus antara 50 dan 250. Mohon masukkan tinggi dalam rentang itu." };
if (w < 10 || w > 400) return { state: "invalid", message: "Berat dalam kilogram harus antara 10 dan 400. Mohon masukkan berat dalam rentang itu." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Tinggi dalam inci harus antara 20 dan 100. Mohon masukkan tinggi dalam rentang itu." };
if (w < 22 || w > 880) return { state: "invalid", message: "Berat dalam pon harus antara 22 dan 880. Mohon masukkan berat dalam rentang itu." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "berat badan sehat" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "BMI Anda adalah " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI Anda: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Berat sehat untuk tinggi badan Anda: " + fmtNum(r.low, 1) + " ke " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan BMI Anda " + fmtNum(r.value, 1) + " pada skala hingga 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " dalam")],
["BMI (hasil Anda)", fmtNum(r.value, 1)],
["Category", r.cat],
["Rentang berat sehat untuk tinggi badan Anda", fmtNum(r.low, 1) + " ke " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Tinggi dalam sentimeter", min: 100, max: 250 }, { id: "age", label: "Usia dalam tahun", min: 10, max: 100 }],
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
sentenceText: "Basal metabolic rate (BMR) Anda adalah sekitar " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kalori sehari";
ctx.legendB.textContent = "Kebutuhan harian dengan aktivitas ringan: " + fmtNum(Math.round(r.value * 1.375), 0) + " kalori";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan BMR " + fmtNum(r.value, 0) + " pada skala hingga 3,000");
renderTable(ctx.breakBody, [
["BMR saat istirahat (hasil Anda)", fmtNum(r.value, 0) + " kalori sehari"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kalori sehari"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kalori sehari"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kalori sehari"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Tinggi dalam sentimeter", min: 100, max: 250 }, { id: "age", label: "Usia dalam tahun", min: 10, max: 100 }],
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
sentenceText: "Kebutuhan kalori harian Anda (TDEE) adalah sekitar " + fmtNum(r.value, 0) + " kalori sehari. Itu adalah pembakaran istirahat Anda sebesar " +
fmtNum(r.bmr, 0) + " kalori dikali faktor aktivitas sebesar " + r.act + ". Ini hanyalah panduan, bukan rencana diet."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Kalori harian (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Pembakaran istirahat (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan kalori harian " + fmtNum(r.value, 0) + " pada skala hingga 4,000");
renderTable(ctx.breakBody, [
["Pembakaran istirahat (BMR)", fmtNum(r.bmr, 0) + " kalori sehari"],
["Faktor aktivitas", String(r.act)],
["Kalori harian, TDEE (hasil Anda)", fmtNum(r.value, 0) + " kalori sehari"],
["Untuk menurunkan sekitar setengah kilogram seminggu", fmtNum(r.value - 500, 0) + " kalori sehari"],
["Untuk menambah berat badan perlahan", fmtNum(r.value + 500, 0) + " kalori sehari"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0 }, { id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " bertumbuh menjadi " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" pada " + fmtNum(r.rate, 2) + "% setahun, dimajemukkan " + (r.n === 1 ? "setahun sekali" : r.n + " kali setahun") + ", dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Bunga yang diperoleh: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Jumlah awal: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bunga yang diperoleh " + fmtNum(r.interest, 2) + " dari nilai masa depan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Jumlah awal", fmtNum(r.principal, 2)],
["Bunga yang diperoleh", fmtNum(r.interest, 2)],
["Nilai masa depan (hasil Anda)", fmtNum(r.value, 2)],
["Tarif tahunan efektif", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Salah satu tanggal bukan tanggal kalender yang nyata. Pilih kedua tanggal dari kotak kalender." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Kedua tanggal harus antara tahun 1900 dan 2100. Mohon pilih tanggal di dalam rentang itu." };
}
var g = readNums(v, [{ id: "days", label: "Jumlah hari", min: 0, max: 36500 }],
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
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " hari sebelum " : fmtNum(r.days, 0) + " hari setelah ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Ada " + betweenText + " antara " + fmtDateLong(r.start) + " dan " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " adalah " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Hari antara tanggal-tanggal: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan " + betweenText + " pada skala hingga satu tahun");
renderTable(ctx.breakBody, [
["Hari antara kedua tanggal (hasil Anda)", betweenText],
[fmtNum(r.days, 0) + " hari setelah " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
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
sentenceText: "Harga jual adalah " + fmtNum(r.value, 2) + " setelah menabung " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% dari harga " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Harga jual: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Anda menghemat: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan harga jual " + fmtNum(r.value, 2) + " dari harga penuh " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Harga penuh", fmtNum(r.price, 2)],
["Diskon (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Anda menghemat", fmtNum(r.saved, 2)],
["Harga jual (hasil Anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Bilangan atas pertama", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Bilangan bawah pertama", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Bilangan atas kedua", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Bilangan bawah kedua", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Pecahan tidak boleh memiliki nol di bawah. Ubah bilangan bawah nol apa pun menjadi bilangan lain." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Pecahan membutuhkan bilangan bulat di atas dan di bawah. Ketik bilangan bulat, misalnya 1 per 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Anda tidak dapat membagi dengan pecahan yang bernilai nol. Ubah pecahan kedua menjadi yang bukan nol." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (sekitar " + fmtNum(r.value, 2) + " sebagai desimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Jawaban: " + frac;
ctx.legendB.textContent = "Sebagai desimal: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jawaban " + frac + " sebagai bagian dari 1");
renderTable(ctx.breakBody, [
["Pecahan pertama", r.n1 + "/" + r.d1],
["Pecahan kedua", r.n2 + "/" + r.d2],
["Jawaban sebagai pecahan (hasil Anda)", frac],
["Jawaban sebagai desimal", fmtNum(r.value, 2)]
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("AUD", r.value) + " setahun atas gaji " + fmtMoney("AUD", r.salary) +
", dihitung tanpa potongan atau offset yang diklaim. Pungutan Medicare tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Ambang bebas pajak: A$18,200";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("AUD", r.value) + " dari gaji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("AUD", r.salary)],
["Ambang bebas pajak", "A$18,200"],
["Pajak penghasilan (hasil Anda)", fmtMoney("AUD", r.value)],
["Pajak penghasilan sebulan", fmtMoney("AUD", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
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
sentenceText: "Pajak penghasilan federal Anda adalah " + fmtMoney("CAD", r.value) + " setahun atas gaji " + fmtMoney("CAD", r.salary) +
", setelah kredit jumlah pribadi dasar sebesar " + fmtMoney("CAD", r.credit) + ". Pajak provinsi tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan federal: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Jumlah pribadi dasar: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan federal " + fmtMoney("CAD", r.value) + " dari gaji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("CAD", r.salary)],
["Pajak atas golongan, sebelum kredit", fmtMoney("CAD", r.gross)],
["Jumlah pribadi dasar", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Pajak penghasilan federal (hasil Anda)", fmtMoney("CAD", r.value)],
["Pajak federal sebulan", fmtMoney("CAD", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "code", label: "Nomor kode pajak", min: 0, max: 9999 }],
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
sentenceText: "Pajak penghasilan Anda adalah " + fmtMoney("GBP", r.value) + " setahun atas gaji " + fmtMoney("GBP", r.salary) +
", setelah tunjangan pribadi sebesar " + fmtMoney("GBP", r.pa) + " pada kode pajak " + fmtNum(r.code, 0) + "L. National Insurance tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Penghasilan kena pajak: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan " + fmtMoney("GBP", r.value) + " dari gaji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("GBP", r.salary)],
["Tunjangan pribadi", "\u2212" + fmtMoney("GBP", r.pa)],
["Penghasilan kena pajak", fmtMoney("GBP", r.taxable)],
["Pajak penghasilan (hasil Anda)", fmtMoney("GBP", r.value)],
["Pajak penghasilan sebulan", fmtMoney("GBP", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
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
sentenceText: "Pajak penghasilan federal Anda adalah " + fmtMoney("USD", r.value) + " setahun atas gaji " + fmtMoney("USD", r.salary) +
", setelah " + fmtMoney("USD", r.ded) + " potongan standar. Pajak negara bagian dan FICA tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Pajak penghasilan federal: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Penghasilan kena pajak: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penghasilan federal " + fmtMoney("USD", r.value) + " dari gaji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("USD", r.salary)],
["Potongan standar", "\u2212" + fmtMoney("USD", r.ded)],
["Penghasilan kena pajak", fmtMoney("USD", r.taxable)],
["Pajak penghasilan federal (hasil Anda)", fmtMoney("USD", r.value)],
["Pajak federal sebulan", fmtMoney("USD", r.monthly)],
["Tarif pajak efektif", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Cicilan bulanan normal", min: 0, max: 100 }],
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
sentenceText: "Hasil tahunan (APY) adalah " + fmtPct(r.value) + " untuk tarif nominal sebesar " + fmtNum(r.rate, 2) +
"% setahun dimajemukkan " + (r.n === 1 ? "setahun sekali" : r.n + " kali setahun") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Tarif tahunan nominal" + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hasil tahunan " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Cicilan bulanan normal", fmtPct(r.rate)],
["Kali dimajemukkan setahun", String(r.n)],
["Hasil tahunan, APY (hasil Anda)", fmtPct(r.value)],
["Menjadi berapa 100 bertumbuh dalam satu tahun", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Jumlah pinjaman", min: 0 }, { id: "rate", label: "Suku bunga", min: 0, max: 100 }, { id: "years", label: "Jangka waktu dalam tahun", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Cicilan bulanan Anda adalah " + fmtNum(r.value, 2) + " untuk pinjaman sebesar " + fmtNum(r.loan, 2) +
" selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total bunga: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Jumlah yang dipinjam: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total bunga " + fmtNum(r.interest, 2) + " dari total yang dibayar " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Jumlah yang dipinjam", fmtNum(r.loan, 2)],
["Cicilan bulanan (hasil Anda)", fmtNum(r.value, 2)],
["Total bunga", fmtNum(r.interest, 2)],
["Total yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Jumlah pinjaman", min: 0 }, { id: "rate", label: "Suku bunga", min: 0, max: 100 }, { id: "years", label: "Jangka waktu dalam tahun", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Cicilan bulanan Anda adalah " + fmtMoney(cur, r.value) + " untuk pinjaman sebesar " + fmtMoney(cur, r.loan) +
" selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Total bunga: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total bunga " + fmtMoney(cur, r.interest) + " dari total yang dibayar " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Jumlah pinjaman", fmtMoney(cur, r.loan)],
["Cicilan bulanan (hasil Anda)", fmtMoney(cur, r.value)],
["Total bunga", fmtMoney(cur, r.interest)],
["Total yang dibayar selama " + fmtNum(r.years, 0) + " tahun", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " kenaikan" : (r.value < 0 ? " penurunan" : " tidak ada perubahan");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "kenaikan" : (r.value < 0 ? "penurunan" : "Tidak ada perubahan pada cicilan bulanan");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "Dari " + fmtNum(r.a, 2) + " ke " + fmtNum(r.b, 2) + " adalah " + word + " dari " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Newfoundland dan Labrador, Kanada" + fmtNum(r.b, 2);
ctx.legendB.textContent = "Diukur terhadap yang lebih besar dari kedua nilai";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan nilai baru " + fmtNum(r.b, 2) + " terhadap nilai lama " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Nilai lama", fmtNum(r.a, 2)],
["Nilai baru: ", fmtNum(r.b, 2)],
["Selisih (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Perubahan (hasil Anda)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% dari " + fmtNum(r.b, 2) + " adalah " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Hasil Anda: " + fmtNum(part, 2);
ctx.legendB.textContent = "Sisanya: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan " + fmtNum(part, 2) + " dari " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% dari " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% dari " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% dari " + fmtNum(r.b, 2) + " (hasil Anda)", fmtNum(part, 2)],
["Yang tersisa (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Bilangan bulat", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Tabungan saat ini", min: 0 }, { id: "monthly", label: "Penghematan bulanan", min: 0 }, { id: "rate", label: "Tarif pertumbuhan tahunan yang Anda harapkan", min: 0, max: 100 }, { id: "years", label: "Tahun hingga pensiun", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Tabungan Anda bisa bernilai " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" jika tumbuh pada " + fmtNum(r.rate, 2) + "% setahun dan Anda menabung " + fmtNum(r.monthly, 2) +
" sebulan, dalam mata uang Anda sendiri. Tarif pertumbuhannya adalah asumsi Anda sendiri, bukan janji."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Pertumbuhan: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Yang Anda bayarkan: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pertumbuhan " + fmtNum(r.growth, 2) + " dari dana yang diproyeksikan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Tabungan saat ini", fmtNum(r.current, 2)],
["Penghematan bulanan", fmtNum(r.monthly, 2)],
["Total yang Anda bayarkan", fmtNum(r.paid, 2)],
["Pertumbuhan pada " + fmtNum(r.rate, 2) + "% setahun", fmtNum(r.growth, 2)],
["Dana yang diproyeksikan (hasil Anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "hours", label: "Jam per minggu", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Minggu kerja setahun", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Tarif per jam Anda adalah " + fmtNum(r.value, 2) + " untuk gaji tahunan sebesar " + fmtNum(r.salary, 2) +
" pada " + fmtNum(r.hours, 0) + " jam seminggu selama " + fmtNum(r.weeks, 0) + " minggu setahun, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tarif per jam: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Jam setahun: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan tarif per jam " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Gaji tahunan", fmtNum(r.salary, 2)],
["Jam per minggu", fmtNum(r.hours, 0)],
["Minggu setahun", fmtNum(r.weeks, 0)],
["Jam setahun", fmtNum(r.hoursYear, 0)],
["Tarif per jam (hasil Anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Harga sebelum pajak", min: 0 }, { id: "rate", label: "Tarif pajak penjualan", min: 0, max: 100 }],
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
sentenceText: "Total yang harus dibayar adalah " + fmtNum(r.value, 2) + ": harga " + fmtNum(r.price, 2) + " ditambah pajak penjualan sebesar " +
fmtNum(r.tax, 2) + " pada " + fmtNum(r.rate, 2) + "%, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Pajak penjualan: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Harga sebelum pajak: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penjualan " + fmtNum(r.tax, 2) + " dari total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Harga sebelum pajak", fmtNum(r.price, 2)],
["Tarif pajak penjualan", fmtNum(r.rate, 2) + "%"],
["Pajak penjualan", fmtNum(r.tax, 2)],
["Total yang harus dibayar (hasil Anda)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Jumlah target", min: 0, allowZero: false }, { id: "years", label: "Tahun untuk menabung", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }],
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
sentenceText: "Simpan " + fmtNum(r.value, 2) + " sebulan untuk " + fmtNum(r.months, 0) + " bulan untuk mencapai " +
fmtNum(r.target, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtNum(r.rate, 2) + "% setahun, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Anda membayar: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Bunga menambahkan: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan apa yang Anda bayarkan " + fmtNum(r.paid, 2) + " dari target " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Jumlah target", fmtNum(r.target, 2)],
["Penghematan bulanan (hasil Anda)", fmtNum(r.value, 2)],
["Bulan menabung", fmtNum(r.months, 0)],
["Total yang Anda bayarkan", fmtNum(r.paid, 2)],
["Bunga yang diperoleh di perjalanan", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Hitungan itu terlalu panjang. Jaga agar di bawah 200 karakter." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Hitungan itu tidak dapat dikerjakan: " + (e && e.message ? e.message : "periksa kurung dan simbol.") + " Sudut dalam derajat, dan % berarti persen (50% adalah 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Hitungan itu terlalu besar untuk ditampilkan sebagai bilangan. Coba bilangan yang lebih kecil." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Sudut dalam derajat, dan jawabannya dibulatkan setengah ke atas hingga 10 tempat desimal."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Jawaban: " + fmtSci(r.value);
ctx.legendB.textContent = "Jumlah: " + r.expr;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jawaban " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Jawaban (hasil Anda)", fmtSci(r.value)],
["Jawaban hingga 2 tempat desimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0 }, { id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Totalnya adalah " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " ditambah " + fmtNum(r.interest, 2) +
" bunga sederhana pada " + fmtNum(r.rate, 2) + "% setahun selama " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Bunga yang diperoleh: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Jumlah awal: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bunga " + fmtNum(r.interest, 2) + " dari total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Jumlah awal", fmtNum(r.principal, 2)],
["Bunga sederhana", fmtNum(r.interest, 2)],
["Jumlah total (hasil Anda)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Simpangan baku membutuhkan setidaknya dua bilangan. Ketik dua bilangan atau lebih, dipisahkan dengan koma." };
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
sentenceText: "Simpangan baku dari " + r.nums.length + " bilangan adalah " + fmtNum(r.value, 4) +
" (simpangan baku populasi, dihitung dari rata-rata " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Simpangan baku: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Rata-rata: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan simpangan baku " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Berapa bilangan", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Simpangan baku (hasil Anda)", fmtNum(r.value, 4)]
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("AUD", r.value) + " setahun (" + fmtMoney("AUD", r.monthly) +
" sebulan) dari gaji " + fmtMoney("AUD", r.salary) + " setelah pajak penghasilan dan pungutan Medicare. Pemberi kerja Anda juga membayar " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Pajak dan pungutan dikurangi: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("AUD", r.value) + " dari gaji " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("AUD", r.salary)],
["Pajak penghasilan", "\u2212" + fmtMoney("AUD", r.tax)],
["Pungutan Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("AUD", r.value)],
["Gaji bersih sebulan", fmtMoney("AUD", r.monthly)],
["Super dibayar pemberi kerja Anda (12%, di atas)", fmtMoney("AUD", r.sup)]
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("CAD", r.value) + " setahun (" + fmtMoney("CAD", r.monthly) +
" sebulan) dari gaji " + fmtMoney("CAD", r.salary) + " setelah pajak penghasilan federal, CPP, dan EI. Pajak provinsi tidak termasuk, dan Quebec tidak tercakup."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Pajak federal, CPP, dan EI dikurangi: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("CAD", r.value) + " dari gaji " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("CAD", r.salary)],
["Pajak penghasilan federal", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (iuran tambahan kedua)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Asuransi Ketenagakerjaan (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("CAD", r.value)],
["Gaji bersih sebulan", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Gaji tahunan", min: 0 }, { id: "code", label: "Nomor kode pajak", min: 0, max: 9999 }],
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("GBP", r.value) + " setahun (" + fmtMoney("GBP", r.monthly) +
" sebulan) dari gaji " + fmtMoney("GBP", r.salary) + " setelah pajak penghasilan dan National Insurance, pada kode pajak " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Pajak dan National Insurance dikurangi: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("GBP", r.value) + " dari gaji " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("GBP", r.salary)],
["Pajak penghasilan", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (Kelas 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Gaji bersih setahun (hasil Anda)", fmtMoney("GBP", r.value)],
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
sentenceText: "Gaji bersih Anda adalah " + fmtMoney("USD", r.value) + " setahun (" + fmtMoney("USD", r.monthly) +
" sebulan) dari gaji " + fmtMoney("USD", r.salary) + " setelah pajak penghasilan federal dan FICA. Pajak negara bagian tidak termasuk."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Gaji bersih: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Pajak dan FICA dikurangi: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih " + fmtMoney("USD", r.value) + " dari gaji " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Gaji kotor", fmtMoney("USD", r.salary)],
["Pajak penghasilan federal", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% ditambah ekstra 0.9% jika berlaku)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Gaji bersih setahun (hasil Anda)", fmtMoney("USD", r.value)],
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
if (start === null || end === null) return { state: "invalid", message: "Salah satu waktu tidak valid. Jam berjalan 0 sampai 23 dan menit berjalan 0 sampai 59." };
var g = readNums(v, [{ id: "hours", label: "Jam yang akan ditambah atau dikurangi", min: 0, max: 23 }, { id: "minutes", label: "Menit yang akan ditambah atau dikurangi", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "dikurangi " : "ditambah ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Waktu antara " + fmtClock(r.start) + " dan " + fmtClock(r.end) + " adalah " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " adalah " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Waktu antara kedua waktu: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan " + durText + " dari sehari penuh");
renderTable(ctx.breakBody, [
["Waktu antara kedua waktu (hasil Anda)", durText],
[fmtClock(r.start) + " ditambah " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " dikurangi " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Total tagihan", min: 0 }, { id: "tip", label: "Persen tip", min: 0, max: 100 }, { id: "people", label: "Jumlah orang", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Masing-masing " + fmtNum(r.people, 0) + " orang membayar " + fmtNum(r.value, 2) + ": tagihan sebesar " + fmtNum(r.bill, 2) +
" ditambah tip sebesar " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) adalah " + fmtNum(r.total, 2) + " total, dalam mata uang Anda sendiri."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Setiap orang membayar: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tip: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan tip " + fmtNum(r.tipAmt, 2) + " dari total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tip (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Total yang harus dibayar", fmtNum(r.total, 2)],
["Jumlah orang", fmtNum(r.people, 0)],
["Setiap orang membayar (hasil Anda)", fmtNum(r.value, 2)],
["Tip per orang", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Tarif PPN", min: 0, max: 100 }],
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
? "Harga tanpa PPN adalah " + fmtNum(r.net, 2) + ": PPN di dalam " + fmtNum(r.gross, 2) + " pada " + fmtNum(r.rate, 2) + "% adalah " + fmtNum(r.vat, 2) + "."
: "Harga dengan PPN adalah " + fmtNum(r.gross, 2) + ": PPN sebesar " + fmtNum(r.vat, 2) + " pada " + fmtNum(r.rate, 2) + "% pada " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "PPN: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Harga bersih: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan PPN " + fmtNum(r.vat, 2) + " dari harga kotor " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Harga bersih (tanpa PPN)", fmtNum(r.net, 2)],
["PPN pada " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Harga kotor (dengan PPN)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " adalah " + fmtPct(r.value) + " dari " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Bagiannya: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Sisa dari keseluruhan: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan " + fmtNum(r.a, 2) + " sebagai " + fmtPct(r.value) + " dari " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Bilangan bulat", fmtNum(r.b, 2)],
["Bagian (hasil Anda)", fmtPct(r.value)],
["Sisa dari keseluruhan (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Jumlah saham", min: 0, allowZero: false }, { id: "price", label: "Harga saham", min: 0, allowZero: false }, { id: "div", label: "Dividen tahunan per saham", min: 0 }, { id: "divgrowth", label: "Pertumbuhan dividen per tahun", min: -90, max: 100 }, { id: "pricegrowth", label: "Pertumbuhan harga saham per tahun", min: -90, max: 100 }, { id: "years", label: "Tahun", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Tarif pajak dividen", min: 0, max: 100 }],
          "Ketik saham, harga, dividen dan tahun dan proyeksi muncul di sini — tidak ada tombol untuk ditekan.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "“Tahun” harus berupa angka bulat tahun, karena dividen di sini dibayar sekali setahun. Silakan masukkan angka bulat." };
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
          sentenceText: fmtNum(r.startShares, 2) + " saham dibeli seharga " + fmtNum(r.startValue, 2) + " dapat bernilai " + fmtNum(r.value, 2) +
            " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "tahun", "tahun") + ", membayar " + fmtNum(r.totalDiv, 2) +
            " dalam dividen setelah pajak di sepanjang jalan, dalam mata uang Anda sendiri. Dividen dan harga adalah asumsi Anda sendiri, bukan janji."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Pertumbuhan nilai: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Nilai awal: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Bilah menunjukkan pertumbuhan nilai " + fmtNum(growth, 2) + " dari nilai akhir " + fmtNum(r.value, 2));
        var rows = [
          ["Nilai awal (" + fmtNum(r.startShares, 2) + " saham pada " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Total dividen yang diterima (setelah pajak)", fmtNum(r.totalDiv, 2)],
          ["Saham di akhir", fmtNum(r.endShares, 2)],
          ["Harga saham di akhir", fmtNum(r.endPrice, 2)],
          ["Nilai portofolio akhir (hasil Anda)", fmtNum(r.value, 2)],
          ["Pendapatan dividen di tahun terakhir (sebelum pajak)", fmtNum(r.finalYearDiv, 2)],
          ["Hasil atas biaya (dividen tahun terakhir ÷ nilai awal)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Tahun " + row.year + " dividen (setelah pajak)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividen tahunan per saham", min: 0 }, { id: "price", label: "Harga saham", min: 0, allowZero: false }],
          "Ketik dividen tahunan per saham dan harga saham dan hasil muncul di sini — tidak ada tombol untuk ditekan.");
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
          sentenceText: "Dividen sebesar " + fmtNum(r.div, 2) + " per tahun pada saham berharga " + fmtNum(r.price, 2) +
            " adalah hasil dividen " + fmtPct(r.value) + ". Seratus saham akan membayar " + fmtNum(r.yearly100, 2) +
            " per tahun, sekitar " + fmtNum(r.monthly100, 2) + " per bulan, dalam mata uang Anda sendiri."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Hasil dividen: " + fmtPct(r.value);
        ctx.legendB.textContent = "Harga saham: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Bilah menunjukkan hasil dividen " + fmtPct(r.value) + " pada skala hingga 10%");
        var rows = [
          ["Dividen tahunan per saham", fmtNum(r.div, 2)],
          ["Harga saham", fmtNum(r.price, 2)],
          ["Hasil dividen (hasil Anda)", fmtPct(r.value)],
          ["Dividen tahunan dari 100 saham", fmtNum(r.yearly100, 2)],
          ["Rata-rata pendapatan bulanan dari 100 saham", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividen per saham yang dibutuhkan untuk hasil " + target + "% pada harga ini", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Jumlah dividen", min: 0, allowZero: false }],
          "Ketik jumlah dividen dan pilih negara dan tarif, dan pajak muncul di sini — tidak ada tombol untuk ditekan.");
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
            sentenceText: "Pajak federal AS atas " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "non-qualified") +
              " dividen pada " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", ditambah pajak pendapatan investasi bersih 3,8%," : "") +
              " adalah " + fmtNum(r.tax, 2) + ", menyisakan " + fmtNum(r.after, 2) + " setelah pajak, dalam dolar AS. Pajak negara bagian tidak termasuk."
          });
          rows = [
            ["Jumlah dividen", fmtNum(r.amount, 2)],
            ["Jenis dividen", r.qualified ? "Berkualifikasi" : "Tidak berkualifikasi"],
            ["Tarif federal yang Anda pilih", fmtPct(r.rate)],
            ["Pajak federal pada tarif itu", fmtNum(r.amount * r.rate / 100, 2)],
            ["Pajak pendapatan investasi bersih (3,8%)", fmtNum(r.niit, 2)],
            ["Total pajak federal (hasil Anda)", fmtNum(r.tax, 2)],
            ["Dividen yang tersisa setelah pajak", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Pajak federal Kanada atas " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "non-eligible") +
              " dividen pada tarif marjinal federal " + fmtNum(r.crate, 2) + "% adalah " + fmtNum(r.tax, 2) +
              " setelah kredit pajak dividen federal, menyisakan " + fmtNum(r.after, 2) + " setelah pajak federal, dalam dolar Kanada. Pajak provinsi dan kredit provinsi tidak termasuk."
          });
          rows = [
            ["Jumlah dividen", fmtNum(r.amount, 2)],
            ["Jenis dividen", r.eligible ? "Memenuhi syarat" : "Tidak memenuhi syarat"],
            ["Jumlah yang di-gross-up (kena pajak)", fmtNum(r.taxable, 2)],
            ["Pajak federal sebelum kredit", fmtNum(r.fed, 2)],
            ["Kredit pajak dividen federal", "\u2212" + fmtNum(r.credit, 2)],
            ["Pajak federal bersih (hasil Anda)", fmtNum(r.tax, 2)],
            ["Dividen yang tersisa setelah pajak federal", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Pajak: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Anda menyimpan: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Bilah menunjukkan pajak " + fmtNum(r.tax, 2) + " dari dividen " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Harga kapal", min: 0, allowZero: false },
          { id: "down", label: "Uang muka", min: 0 },
          { id: "years", label: "Jangka waktu pinjaman (tahun)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Suku bunga (APR)", min: 0, max: 40 }
        ], "Ketik harga kapal, uang muka, jangka waktu, dan suku bunga dan pembayaran bulanan muncul di sini — tidak ada tombol yang ditekan.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Jangka waktu pinjaman (tahun)” harus bilangan bulat tahun, seperti 5 atau 10. Silakan masukkan bilangan bulat." };
        if (down >= price) return { state: "invalid", message: "Uang muka harus kurang dari harga kapal, atau tidak ada yang tersisa untuk dipinjam. Silakan masukkan uang muka yang lebih kecil." };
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
          sentenceText: "Meminjam " + fmtNum(r.loan, 2) + " selama " + r.years + pluralWord(r.years, " tahun", " tahun") + " pada " + fmtNum(r.apr, 2) + "% biayanya " + fmtNum(r.value, 2) + " per bulan. Bunganya saja mencapai " + fmtNum(r.totalInterest, 2) + ", jadi kapal berharga " + fmtNum(r.totalCost, 2) + " total termasuk uang muka Anda."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Bunga: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Pinjaman dilunasi: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Bilah yang menunjukkan bunga adalah " + fmtNum(ipct, 1) + " persen dari semua yang Anda bayar kepada pemberi pinjaman");
        var rows = [
          ["Harga kapal", fmtNum(r.price, 2)],
          ["Uang muka", fmtNum(r.down, 2)],
          ["Jumlah yang dipinjam", fmtNum(r.loan, 2)],
          ["Pembayaran bulanan (hasil Anda)", fmtNum(r.value, 2)],
          ["Total bunga selama pinjaman", fmtNum(r.totalInterest, 2)],
          ["Total semua pembayaran", fmtNum(r.totalPayments, 2)],
          ["Total biaya termasuk uang muka", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo tersisa setelah tahun " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Jumlah pembelian", min: 0, allowZero: false },
          { id: "rate", label: "Suku bunga", min: 0, max: 20 },
          { id: "years", label: "Tahun kepemilikan", min: 0, allowZero: false, max: 30 }
        ], "Pilih seri, ketik jumlah, suku bunga, dan berapa lama obligasi dipegang dan nilai muncul di sini — tidak ada tombol yang ditekan.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "“Tahun kepemilikan” harus dalam setengah tahun penuh (0,5, 1, 1,5, 2 …) karena bunga obligasi tabungan ditambahkan setiap enam bulan. Silakan sesuaikan." };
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
        var sentence = "Sebuah " + fmtNum(r.amount, 2) + " " + name + " obligasi yang menghasilkan " + fmtNum(r.rate, 2) + "% akan bernilai " + fmtNum(r.value, 2) + " setelah " + fmtSci(r.years) + pluralWord(r.years, " tahun", " tahun") + " \u2014 " + fmtNum(r.interest, 2) + " dari jumlah itu adalah bunga.";
        if (r.guaranteed) sentence += " Angka ini menggunakan jaminan Departemen Keuangan bahwa obligasi Seri EE bernilai setidaknya dua kali harga belinya pada 20 tahun, karena suku bunga saja tidak mencapainya.";
        if (r.penalty > 0) sentence += " Mencairkan sebelum 5 tahun akan menghilangkan bunga 3 bulan terakhir, menghasilkan " + fmtNum(r.redeem, 2) + " sebagai gantinya.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Bunga yang diperoleh: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Anda memasukkan: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Bilah yang menunjukkan bunga adalah " + fmtNum(ipct, 1) + " persen dari nilai obligasi");
        var rows = [
          ["Seri obligasi", name],
          ["Jumlah pembelian", fmtNum(r.amount, 2)],
          ["Suku bunga yang digunakan", fmtNum(r.rate, 2) + "%"],
          ["Tahun kepemilikan", fmtSci(r.years)],
          ["Interest earned", fmtNum(r.interest, 2)],
          ["Nilai saat ini (hasil Anda)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Jaminan pelipatgandaan 20 tahun diterapkan", "Ya — nilai dinaikkan menjadi " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Nilai jika dicairkan hari ini (bunga 3 bulan hilang)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Harga rumah", min: 0, allowZero: false },
          { id: "down", label: "Uang muka", min: 0 },
          { id: "income", label: "Pendapatan wiraswasta (rata-rata 2 tahun)", min: 0, allowZero: false },
          { id: "debts", label: "Utang bulanan", min: 0 },
          { id: "rate", label: "Suku bunga", min: 0, max: 30 },
          { id: "years", label: "Jangka waktu pinjaman (tahun)", min: 0, allowZero: false, max: 40 }
        ], "Ketik harga rumah, uang muka, pendapatan wiraswasta rata-rata Anda, utang, suku bunga, dan jangka waktu dan pembayaran serta rasio muncul di sini — tidak ada tombol yang ditekan.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "“Jangka waktu pinjaman (tahun)” harus bilangan bulat tahun, seperti 15 atau 30. Silakan masukkan bilangan bulat." };
        if (down >= price) return { state: "invalid", message: "Uang muka harus kurang dari harga rumah, atau tidak ada yang tersisa untuk dipinjam. Silakan masukkan uang muka yang lebih kecil." };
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
          ? "Pembayaran itu berada di dalam panduan 28/43 yang umum digunakan pemberi pinjaman."
          : "Pembayaran itu di atas panduan 28/43 yang umum digunakan pemberi pinjaman — pada angka ini pembayaran terbesar di dalam panduan adalah " + fmtNum(r.maxPmt, 2) + ", yang mendukung rumah sekitar " + fmtNum(r.maxPrice, 2) + " dengan uang muka Anda.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Pembayaran atas " + fmtNum(r.loan, 2) + " pada " + fmtNum(r.rate, 2) + "% selama " + r.years + " tahun adalah " + fmtNum(r.value, 2) + " per bulan. Terhadap pendapatan bulanan rata-rata sebesar " + fmtNum(r.mi, 2) + " yaitu rasio front-end sebesar " + fmtNum(r.front, 2) + "% dan rasio back-end sebesar " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Rasio back-end: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Batas panduan umum: 43%";
        ctx.bar.setAttribute("aria-label", "Bilah yang menunjukkan rasio back-end " + fmtNum(r.back, 2) + " persen terhadap batas panduan 43 persen");
        renderTable(ctx.breakBody, [
          ["Harga rumah", fmtNum(r.price, 2)],
          ["Uang muka", fmtNum(r.down, 2)],
          ["Jumlah yang dipinjam", fmtNum(r.loan, 2)],
          ["Pembayaran bulanan (hasil Anda)", fmtNum(r.value, 2)],
          ["Pendapatan bulanan rata-rata (rata-rata 2 tahun ÷ 12)", fmtNum(r.mi, 2)],
          ["Rasio front-end (pembayaran saja)", fmtNum(r.front, 2) + "%"],
          ["Rasio back-end (pembayaran + utang)", fmtNum(r.back, 2) + "%"],
          ["Pembayaran terbesar di dalam panduan 28/43", fmtNum(r.maxPmt, 2)],
          ["Rumah termahal di dalam panduan (dengan uang muka Anda)", fmtNum(r.maxPrice, 2)],
          ["Di dalam panduan 28/43?", r.within ? "Ya" : "No"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Ketik ekspresi di atas — misalnya 36/48, 7/4, 12:18 atau 2x+3x — dan bentuk yang disederhanakan muncul di sini. Pilih dulu jenis ekspresinya." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "” bukan pecahan yang dapat dibaca alat ini. Gunakan bentuk atas/bawah dengan bilangan bulat, seperti 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Bagian bawah pecahan tidak boleh 0 — pembagian dengan nol tidak memiliki jawaban. Silakan ubah bilangan bawah." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Faktor persekutuan terbesar dari " + Math.abs(num) + " dan " + den + " adalah " + d + ".");
          if (d > 1) steps.push("Bagi atas dan bawah dengan " + d + ": " + num + " \u00F7 " + d + " = " + rn + " dan " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Atas dan bawah tidak memiliki faktor bersama yang lebih besar dari 1, jadi pecahan sudah dalam bentuk paling sederhana.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Pecahan";
          } else {
            kindLabel = "Bilangan campuran";
            if (rd === 1) { result = String(rn); steps.push("Bagian bawah membagi bagian atas secara tepat, jadi jawabannya adalah bilangan bulat " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Bagian atas lebih kecil dari bagian bawah, jadi ia tetap pecahan wajar: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Bagi " + rn + " dengan " + rd + ": yaitu " + whole + " bulat dengan " + rem + " tersisa, menghasilkan bilangan campuran " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "” bukan rasio yang dapat dibaca alat ini. Gunakan bentuk a:b, seperti 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "” bukan rasio yang dapat dibaca alat ini. Kedua sisi a:b harus bilangan, seperti 12:18." };
          if (b === 0) return { state: "invalid", message: "Bilangan kedua dari rasio tidak boleh 0. Silakan ubah." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Alat rasio ini bekerja dengan bilangan positif. Silakan hapus tanda minus." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Kalikan kedua sisi dengan " + scale + " untuk menghilangkan desimal: " + ai + ":" + bi + ".");
          steps.push("Faktor persekutuan terbesar dari " + ai + " dan " + bi + " adalah " + g2 + ".");
          if (g2 > 1) steps.push("Bagi kedua sisi dengan " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " dan " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Rasio";
        } else {
          kindLabel = "Aljabar";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "” bukan pecahan aljabar yang dapat dibaca alat ini. Gunakan bentuk 6x/9 — suku atas bilangan bulat." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Bagian bawah pecahan tidak boleh 0. Silakan ubah." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Alat ini menyederhanakan koefisien bilangan bulat. Silakan gunakan bilangan bulat di depan variabel." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Faktor persekutuan terbesar dari " + ci + " dan " + dn + " adalah " + gg + ".");
            if (gg > 1) steps.push("Bagi koefisien dan bagian bawah dengan " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " dan " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "” bukan ekspresi yang dapat dibaca alat ini. Gunakan suku seperti 2x+3x atau 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "” bukan ekspresi yang dapat dibaca alat ini. Gunakan suku sederhana seperti 2x+3x, 10x-4x atau 3x+2y — satu variabel per suku, tanpa kurung atau pangkat." };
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
            steps.push("Kelompokkan suku sejenis — suku dengan bagian variabel yang persis sama.");
            steps.push("Tambahkan koefisien di dalam setiap kelompok dan pertahankan bagian variabel tidak berubah.");
            if (keys.length < combined) steps.push("Kelompok yang berjumlah nol hilang sepenuhnya.");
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
          sentenceText: r.typed + " menyederhanakan menjadi " + r.result + ". Langkah-langkah di bawah menunjukkan persis bagaimana hasilnya diperoleh — tidak ada yang dibulatkan atau disembunyikan."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Disederhanakan: " + r.result;
        ctx.legendB.textContent = "Anda mengetik: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Bilah untuk hasil yang disederhanakan " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Langkah " + (ix + 1), s]; });
        rows.push([r.kindLabel + " dalam bentuk paling sederhana (hasil Anda)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0 }, { id: "contribution", label: "Kontribusi tahunan", min: 0 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Asumsi imbal hasil indeks tahunan", min: -100, max: 100 }, { id: "cap", label: "Batas atas (cap)", min: 0, max: 100 }, { id: "floor", label: "Batas bawah (floor)", min: 0, max: 100 }, { id: "participation", label: "Tingkat partisipasi", min: 0, max: 1000 }],
          "Type the starting amount, yearly contribution, years and the crediting rules and the illustrated value appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Batas bawah tidak boleh di atas batas atas. Turunkan batas bawah atau naikkan batas atas dan ilustrasi akan muncul di sini." };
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
          sentenceText: "Dengan tingkat yang dikreditkan sebesar " + fmtPct(r.credited) + " setahun, " + fmtNum(r.principal, 2) + " ditambah " + fmtNum(r.contrib, 2) +
            " setahun bertumbuh menjadi " + fmtNum(r.value, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Ini adalah ilustrasi cara kerja pengkreditan indeks \u2014 bukan penawaran polis dan bukan nasihat asuransi."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Pertumbuhan yang dikreditkan: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Uang yang Anda masukkan: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pertumbuhan yang dikreditkan " + fmtNum(r.growth, 2) + " dari nilai akhir " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Jumlah awal", fmtNum(r.principal, 2)],
          ["Kontribusi yang ditambahkan", fmtNum(r.paidIn - r.principal, 2)],
          ["Total yang Anda masukkan", fmtNum(r.paidIn, 2)],
          ["Pertumbuhan yang dikreditkan", fmtNum(r.growth, 2)],
          ["Tingkat yang dikreditkan setiap tahun", fmtPct(r.credited)],
          ["Nilai akhir (hasil Anda)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Type the target amount and the figures you know, pick what to solve for, and the missing figure appears here \u2014 no button to press.";
        var gF = readNums(v, [{ id: "futureValue", label: "Target nilai masa depan", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0, allowZero: false }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0, allowZero: false }, { id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Dengan tingkat nol, uang tidak pernah bertumbuh, jadi waktunya tidak dapat dihitung. Masukkan tingkat di atas nol." };
        if (fv <= p) return { state: "invalid", message: "Target tidak berada di atas jumlah awal, jadi tidak ada waktu pertumbuhan untuk dihitung. Masukkan target di atas jumlah awal." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "setahun sekali" : r.n + " kali setahun";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Untuk mencapai " + fmtNum(r.fv, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " pada " + fmtPct(r.rate) +
            " setahun, dimajemukkan " + nText + ", Anda perlu memulai dengan " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " bertumbuh menjadi " + fmtNum(r.fv, 2) + " dalam " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            " hanya jika suku bunga tahunannya adalah " + fmtPct(r.rate) + ", dimajemukkan " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " membutuhkan " + fmtNum(r.years, 2) + " tahun untuk bertumbuh menjadi " + fmtNum(r.fv, 2) + " pada " + fmtPct(r.rate) +
            " setahun, dimajemukkan " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Jumlah awal (hasil Anda): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Target nilai masa depan: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah awal " + fmtNum(r.principal, 2) + " dari target nilai masa depan " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Pertumbuhan yang dibutuhkan: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Jumlah awal: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pertumbuhan yang dibutuhkan " + fmtNum(r.fv - r.principal, 2) + " dari target nilai masa depan " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Target nilai masa depan", fmtNum(r.fv, 2)],
          ["Jumlah awal" + (r.mode === "principal" ? " (your result)" : ""), fmtNum(r.principal, 2)],
          ["Suku bunga tahunan" + (r.mode === "rate" ? " (your result)" : ""), fmtPct(r.rate)],
          ["Tahun" + (r.mode === "years" ? " (your result)" : ""), fmtNum(r.years, 2)],
          ["Pemajemukan", r.n === 1 ? "Setahun sekali" : r.n + " kali setahun"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Jumlah awal", min: 0 }, { id: "rate", label: "Suku bunga tahunan", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Jumlah yang diambil setiap periode", min: 0 }],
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
        var freq = r.n === 1 ? "setiap tahun" : r.n === 2 ? "setiap setengah tahun" : r.n === 4 ? "setiap kuartal" : r.n === 12 ? "setiap bulan" : "setiap periode";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " pada " + fmtPct(r.rate) + " setahun, dengan mengambil " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", habis pada tahun " + Math.ceil(r.depPeriod / r.n) + " \u2014 setelah itu tidak ada lagi yang bisa diambil. Total yang Anda ambil adalah " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " pada " + fmtPct(r.rate) + " setahun, dengan mengambil " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", menyisakan " + fmtNum(r.value, 2) + " setelah " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
            ". Anda mengambil " + fmtNum(r.totW, 2) + " di sepanjang jalan.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Bunga yang diperoleh: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Jumlah awal: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bunga yang diperoleh " + fmtNum(r.totI, 2) + " terhadap jumlah awal sebesar " + fmtNum(r.principal, 2));
        var rows = [
          ["Jumlah awal", fmtNum(r.principal, 2)],
          ["Bunga yang diperoleh", fmtNum(r.totI, 2)],
          ["Total yang diambil", fmtNum(r.totW, 2)],
          ["Saldo akhir (hasil Anda)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Uang habis", "Tahun " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Usia dalam tahun", min: 10, max: 100 }, { id: "weight", label: "Berat dalam kilogram", min: 30, max: 300 }, { id: "height", label: "Tinggi dalam sentimeter", min: 100, max: 250 }],
          "Type your age, weight and height and your metabolic age appears here \u2014 no button to press.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CLemak tubuh\u201D harus berupa persentase antara 1 dan 70, atau kotaknya dibiarkan kosong. Periksa angkanya dan coba lagi." };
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
        var diffText = diff === 0 ? "sama dengan usia Anda yang sebenarnya" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " tahun " : " tahun ") + (diff > 0 ? "lebih tua dari usia Anda yang sebenarnya" : "lebih muda dari usia Anda yang sebenarnya");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Pembakaran istirahat Anda (BMR) adalah sekitar " + fmtNum(r.bmr, 0) + " kalori sehari. Pada kurva usia Mifflin-St Jeor, itu adalah pembakaran seseorang berusia " +
            fmtNum(r.value, 0) + " tahun dengan postur Anda, jadi usia metabolik Anda adalah sekitar " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Ini hanya perkiraan, bukan pengukuran medis."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Usia metabolik: " + fmtNum(r.value, 0) + " tahun";
        ctx.legendB.textContent = "Usia Anda yang sebenarnya: " + fmtNum(r.age, 0) + " tahun";
        ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan usia metabolik " + fmtNum(r.value, 0) + " pada skala hingga 90 tahun");
        renderTable(ctx.breakBody, [
          ["Usia Anda yang sebenarnya", fmtNum(r.age, 0) + " tahun"],
          ["Pembakaran istirahat (BMR)", fmtNum(r.bmr, 0) + " kalori sehari"],
          ["Metode BMR", r.method === "katch" ? "Katch-McArdle (menggunakan lemak tubuh Anda)" : "Persamaan Mifflin-St Jeor"],
          ["Usia metabolik (hasil Anda)", fmtNum(r.value, 0) + " tahun"],
          ["Dibandingkan dengan usia Anda yang sebenarnya", diff === 0 ? "Sama" : Math.abs(diff) + (Math.abs(diff) === 1 ? " tahun " : " tahun ") + (diff > 0 ? "lebih tua" : "lebih muda")]
        ]);
      }
    };
