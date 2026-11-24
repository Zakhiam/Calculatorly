ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Jumlah pinjaman" }, { id: "rate", label: "Suku bunga tahunan" }, { id: "years", label: "Jangka waktu pinjaman" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Jangka waktu pinjaman tidak boleh nol tahun." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Cicilan bulanan Anda adalah " + money(r.payment) + ". Selama " + r.years + " " + pluralWord(r.years, "year", "years") + " Anda membayar " + money(total) + " total, yang di antaranya " + money(r.totalInterest) + " adalah bunga."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Jumlah pinjaman: " + money(r.amount);
ctx.legendB.textContent = "Total bunga: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah pinjaman " + money(r.amount) + " dari total yang dibayar " + money(total));
var rows = [["Cicilan bulanan", money(r.payment)], ["Total yang dibayar selama " + r.years + " tahun", money(total)], ["Total bunga", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Tahun " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Tahun " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Tahun " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Bulan " + m.month + " pembayaran", money(r.payment) + " (bunga " + money(m.interest) + ", pokok " + money(m.principal) + ", saldo " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pilih pria atau wanita." };
var r = readAll(inputs, [
{ id: "age", label: "Age", min: 10, max: 100 },
{ id: "height", label: "Height", min: 100, max: 250 },
{ id: "waist", label: "Waist", min: 40, max: 200 },
{ id: "neck", label: "Neck", min: 10, max: 100 },
{ id: "hip", label: "Hip", min: 0, max: 200 },
{ id: "weight", label: "Weight", min: 30, max: 300 }]);
if (!r.ok) return r;
if (r.values.waist <= r.values.neck) return { state: "invalid", message: "Waist must be larger than the neck for this formula \u2014 check your measurements." };
var v, cat;
if (sex === "male") {
v = 495 / (1.0324 - 0.19077 * Math.log10(r.values.waist - r.values.neck) + 0.15456 * Math.log10(r.values.height)) - 450;
cat = v < 6 ? "Lemak esensial" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Lemak esensial" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
}
if (sex === "female" && r.values.waist + r.values.hip - r.values.neck <= 0) return { state: "invalid", message: "Waist plus hip must be larger than the neck for this formula \u2014 check your measurements." };
var fatMass = r.values.weight * v / 100;
return { state: "ok", sex: sex, height: r.values.height, waist: r.values.waist, neck: r.values.neck, hip: r.values.hip, weight: r.values.weight, value: v, category: cat, fatMass: fatMass, leanMass: r.values.weight - fatMass };
},
format: function (r) { return fmtNum(r.value, 1) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1) + "%",
sentenceText: "Lemak tubuh sekitar " + fmtNum(r.value, 1) + "% (metode US Navy). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Lemak tubuh Anda: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan lemak tubuh " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Persen lemak tubuh (hasil Anda)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Massa lemak", fmtNum(r.fatMass, 1) + " kg"],
["Massa tanpa lemak", fmtNum(r.leanMass, 1) + " kg"],
["Pinggang dikurangi leher", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Penghasilan bulanan" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Kebutuhan " + money(r.needs) + ", Keinginan " + money(r.wants) + ", Tabungan " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% untuk kebutuhan, 30% untuk keinginan, dan 20% untuk tabungan, dari " + money(r.income) + " sebulan setelah pajak."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Kebutuhan (50%): " + money(r.needs);
ctx.legendB.textContent = "Keinginan (30%) dan tabungan (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan kebutuhan pada 50% penghasilan");
renderTable(ctx.breakBody, [
["Penghasilan bulanan setelah pajak", money(r.income)],
["Kebutuhan (50%)", money(r.needs)],
["Keinginan (30%)", money(r.wants)],
["Tabungan (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo kartu" }, { id: "rate", label: "Suku bunga tahunan" }, { id: "payment", label: "Cicilan bulanan" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Cicilan bulanan harus lebih dari $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Pembayaran Anda sebesar " + money(r.values.payment) + " tidak menutupi bunga bulanan sebesar " + money(firstInterest) + ", jadi saldo tidak pernah turun." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " bulan, " + money(r.interest) + " bunga"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total yang dibayar " + money(r.totalPaid) + " selama " + r.months + " bulan. Bunga bulan pertama " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Saldo kartu: " + money(r.balance);
ctx.legendB.textContent = "Total bunga: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan saldo kartu " + money(r.balance) + " dari total yang dibayar " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Bulan untuk melunasi kartu", r.months + " bulan"],
["Total yang dibayar", money(r.totalPaid)],
["Total bunga (hasil Anda)", money(r.interest)],
["Bunga bulan pertama", money(r.firstInterest)],
["Pembayaran terakhir", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Kurs" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " pada kurs " + fmtNum(r.rate, 2) + " diubah menjadi " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Jumlah: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Jumlah yang dikonversi: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah " + fmtNum(r.amount, 2) + " terhadap jumlah yang dikonversi " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Jumlah yang akan dikonversi", fmtNum(r.amount, 2)],
["Kurs (diketik oleh Anda)", fmtNum(r.rate, 2)],
["Jumlah yang dikonversi (hasil Anda)", fmtNum(r.converted, 2)],
["Kurs balik", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Jumlah yang sama pada kurs 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Total cicilan bulanan" }, { id: "balance1", label: "Saldo Utang 1" }, { id: "rate1", label: "Tarif tahunan Utang 1" }, { id: "balance2", label: "Saldo Utang 2" }, { id: "rate2", label: "Tarif tahunan Utang 2" }, { id: "balance3", label: "Saldo Utang 3" }, { id: "rate3", label: "Tarif tahunan Utang 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Cicilan bulanan harus lebih dari $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Utang " + i });
});
if (!debts.length) return { state: "invalid", message: "Tambahkan setidaknya satu utang dengan saldo di atas $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Pembayaran Anda sebesar " + money(r.values.payment) + " tidak menutupi bunga bulanan sebesar " + money(firstInterest) + ", jadi utang tidak pernah turun." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Pembayaran ini tidak pernah melunasi utang." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " bulan, " + money(r.snow.interest) + " bunga. Avalanche: " + r.aval.months + " bulan, " + money(r.aval.interest) + " bunga.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Total utang " + money(r.total) + ". Urutan snowball: " + r.snowOrder + ". Urutan avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Total utang: " + money(r.total);
ctx.legendB.textContent = "Bunga avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total utang " + money(r.total) + " dari utang ditambah bunga avalanche");
renderTable(ctx.breakBody, [
["Total utang", money(r.total)],
["Cicilan bulanan", money(r.payment)],
["Bulan snowball", r.snow.months + " bulan"],
["Bunga snowball", money(r.snow.interest)],
["Bulan avalanche", r.aval.months + " bulan"],
["Bunga avalanche", money(r.aval.interest)],
["Urutan snowball", r.snowOrder],
["Urutan avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Harga rumah" }, { id: "percent", label: "Persen uang muka", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Uang muka " + money(r.deposit) + " pada " + money(r.price) + " rumah menyisakan pinjaman sebesar " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Uang muka: " + money(r.deposit);
ctx.legendB.textContent = "Pinjaman yang tersisa untuk dipinjam: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan uang muka " + money(r.deposit) + " dari harga rumah " + money(r.price));
renderTable(ctx.breakBody, [
["Harga rumah", money(r.price)],
["Persen uang muka", fmtNum(r.percent, 2) + "%"],
["Uang muka (hasil Anda)", money(r.deposit)],
["Pinjaman yang tersisa untuk dipinjam", money(r.loan)],
["Uang muka 5%", money(r.price * 0.05)],
["Uang muka 10%", money(r.price * 0.10)],
["Uang muka 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Mil yang dikendarai dalam setahun" }, { id: "mpg", label: "Mil per galon" }, { id: "fuel_price", label: "Harga bensin per galon" }, { id: "kwh_per_mile", label: "kWh yang dipakai per mil" }, { id: "elec_price", label: "Harga listrik per kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Bensin: " + money(r.petrol) + " setahun, Listrik: " + money(r.ev) + " setahun"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Dengan 0 mil setahun, keduanya menghabiskan $0.00 setahun.";
else if (r.petrol < r.ev) sentence = "Biaya bensin " + money(diff) + " lebih sedikit setahun. Bensin adalah " + money(r.petrol / r.miles) + " per mil; listrik adalah " + money(r.ev / r.miles) + " per mil.";
else if (r.ev < r.petrol) sentence = "Biaya listrik " + money(diff) + " lebih sedikit setahun. Bensin adalah " + money(r.petrol / r.miles) + " per mil; listrik adalah " + money(r.ev / r.miles) + " per mil.";
else sentence = "Keduanya menghabiskan biaya yang sama setahun.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Bensin: " + money(r.petrol) + " setahun";
ctx.legendB.textContent = "Listrik: " + money(r.ev) + " setahun";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan biaya tahunan yang lebih murah terhadap yang termahal");
renderTable(ctx.breakBody, [
["Biaya bensin per tahun", money(r.petrol)],
["Biaya listrik per tahun", money(r.ev)],
["Selisih per tahun", money(diff)],
["Biaya bensin per mil", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Biaya listrik per mil", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Mata kuliah " + i + " jam SKS", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Mata kuliah " + i + " nilai harus A, B, C, D, atau F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Mata kuliah " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Mata kuliah " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Tambahkan setidaknya satu mata kuliah dengan nilai dan SKS." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Total poin nilai " + fmtNum(r.totalPoints, 2) + " selama " + r.totalCredits + " SKS."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "IPK Anda: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Puncak skala: 4.00";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan IPK " + fmtNum(r.gpa, 2) + " dari 4.00");
var rows = [["Total SKS", "" + r.totalCredits], ["Total poin nilai", fmtNum(r.totalPoints, 2)], ["IPK (hasil Anda)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Mata kuliah " + (i + 1) + " (" + c.grade + ", " + c.credits + " SKS)", fmtNum(c.points, 2) + " poin"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Penghasilan tahunan" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Pembayaran utang bulanan lainnya" }, { id: "rate", label: "Tarif KPR" }, { id: "years", label: "Jangka waktu KPR" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Jangka waktu KPR tidak boleh nol tahun." };
var mp = r.values.income / 12 * 0.28 - r.values.debts;
if (mp <= 0) return { state: "invalid", message: "With these debts, no monthly payment fits the 28% rule \u2014 the largest payment is $0.00 or less. Lower your debts or raise your income." };
var rr = r.values.rate / 100 / 12, n = r.values.years * 12;
var loan = rr === 0 ? mp * n : mp * (1 - Math.pow(1 + rr, -n)) / rr;
return { state: "ok", income: r.values.income, deposit: r.values.deposit, debts: r.values.debts, rate: r.values.rate, years: r.values.years, payment: mp, loan: loan, price: loan + r.values.deposit };
},
format: function (r) { return money(r.price); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.price),
sentenceText: "Cicilan bulanan terbesar " + money(r.payment) + " mendukung pinjaman sebesar " + money(r.loan) + "; dengan " + money(r.deposit) + " uang muka harga tertingginya adalah " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Pinjaman terbesar: " + money(r.loan);
ctx.legendB.textContent = "Uang muka: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pinjaman terbesar " + money(r.loan) + " dari harga tertinggi " + money(r.price));
renderTable(ctx.breakBody, [
["Penghasilan bulanan", money(r.income / 12)],
["28% dari penghasilan bulanan", money(r.income / 12 * 0.28)],
["Cicilan bulanan terbesar (setelah utang)", money(r.payment)],
["Pinjaman terbesar", money(r.loan)],
["Deposit", money(r.deposit)],
["Harga rumah tertinggi", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pilih pria atau wanita." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Rentang sehat " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideal Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Rentang sehat: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideal Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan berat ideal Devine di dalam rentang sehat");
renderTable(ctx.breakBody, [
["Berat sehat terendah", fmtNum(r.low, 1) + " kg"],
["Berat sehat tertinggi", fmtNum(r.high, 1) + " kg"],
["Berat sehat terendah", fmtNum(r.low * 2.20462, 1) + " lb"],
["Berat sehat tertinggi", fmtNum(r.high * 2.20462, 1) + " lb"],
["Berat ideal Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Tarif inflasi tahunan" }]);
if (!r.ok) return r;
var adj = r.values.amount * Math.pow(1 + r.values.rate / 100, r.values.years);
return { state: "ok", amount: r.values.amount, years: r.values.years, rate: r.values.rate, adjusted: adj };
},
format: function (r) { return money(r.adjusted); },
render: function (ctx, r) {
var rise = r.adjusted - r.amount;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.adjusted),
sentenceText: r.amount === 0 ? "Jumlah $0.00 tetap $0.00, berapa pun kursnya." :
money(r.amount) + " dari " + r.years + " tahun lalu pada " + fmtNum(r.rate, 2) + "% setahun adalah " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Jumlah di masa lalu: " + money(r.amount);
ctx.legendB.textContent = "Jumlah hari ini: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah di masa lalu " + money(r.amount) + " dari jumlah hari ini " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Jumlah pada tahun lalu", money(r.amount)],
["Jumlah dalam uang hari ini (hasil Anda)", money(r.adjusted)],
["Kenaikan dalam dolar", money(rise)],
["Kenaikan dalam persen", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Jumlah yang sama pada 2% setahun", money(r.amount * Math.pow(1.02, r.years))],
["Jumlah yang sama pada 5% setahun", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Jumlah Pinjaman A" }, { id: "rate_a", label: "Tarif Pinjaman A" }, { id: "years_a", label: "Jangka waktu Pinjaman A" }, { id: "amount_b", label: "Jumlah Pinjaman B" }, { id: "rate_b", label: "Tarif Pinjaman B" }, { id: "years_b", label: "Jangka waktu Pinjaman B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Jangka waktu pinjaman tidak boleh nol tahun." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Pinjaman A menghabiskan " + money(r.ib - r.ia) + " lebih sedikit dalam total bunga";
if (r.ib < r.ia) return "Pinjaman A menghabiskan " + money(r.ia - r.ib) + " lebih banyak dalam total bunga";
return "Kedua pinjaman menghabiskan bunga total yang sama";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pinjaman A: " + money(r.pa) + " sebulan, " + money(r.ia) + " bunga. Pinjaman B: " + money(r.pb) + " sebulan, " + money(r.ib) + " bunga."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Bunga pinjaman yang lebih murah: " + money(cheaper);
ctx.legendB.textContent = "Bunga pinjaman termahal: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total bunga yang lebih murah " + money(cheaper) + " terhadap yang termahal " + money(dearer));
renderTable(ctx.breakBody, [
["Cicilan bulanan Pinjaman A", money(r.pa)],
["Total bunga Pinjaman A", money(r.ia)],
["Total yang dibayar Pinjaman A", money(r.ta)],
["Cicilan bulanan Pinjaman B", money(r.pb)],
["Total bunga Pinjaman B", money(r.ib)],
["Total yang dibayar Pinjaman B", money(r.tb)],
["Selisih total bunga", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Kalori harian" },
{ id: "protein", label: "Persen protein", max: 100 },
{ id: "carbs", label: "Persen karbohidrat", max: 100 },
{ id: "fat", label: "Persen lemak", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Karbohidrat " + r.carbs + " g, Lemak " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein memberi " + kcalP + " kalori, karbohidrat " + kcalC + " dan lemak " + kcalF + ", dari gram yang dibulatkan."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Kalori protein: " + kcalP;
ctx.legendB.textContent = "Kalori karbohidrat dan lemak: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan kalori protein dari total");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalori)"],
["Carbs", r.carbs + " g (" + kcalC + " kalori)"],
["Fat", r.fat + " g (" + kcalF + " kalori)"],
["Total dari gram yang dibulatkan", total + " kalori"]
]);
}
};
ENGINES["pace"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "distance", label: "Distance" }, { id: "time", label: "Time" }]);
if (!r.ok) return r;
if (r.values.distance === 0) return { state: "zero", message: "The distance cannot be zero \u2014 a pace over zero distance has no answer." };
var perKm = r.values.time / r.values.distance;
return { state: "ok", distance: r.values.distance, time: r.values.time, perKm: perKm, perMile: perKm * 1.60934 };
},
format: function (r) { return fmtPace(r.perKm) + " mnt/km, " + fmtPace(r.perMile) + " mnt/mil"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kecepatan " + fmtNum(kmh, 2) + " km/jam (" + fmtNum(mph, 2) + " mph) selama " + fmtNum(r.distance, 2) + " km dalam " + fmtNum(r.time, 2) + " menit."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Pace per km: " + fmtPace(r.perKm) + " mnt/km";
ctx.legendB.textContent = "Pace per mil: " + fmtPace(r.perMile) + " mnt/mil";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan kecepatan " + fmtNum(kmh, 2) + " km/jam dari 20 km/jam");
renderTable(ctx.breakBody, [
["Pace per kilometer", fmtPace(r.perKm) + " mnt/km"],
["Pace per mil", fmtPace(r.perMile) + " mnt/mil"],
["Speed", fmtNum(kmh, 2) + " km/jam"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " menit"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Pilih tanggal yang valid untuk hari pertama haid terakhir Anda." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Haid terakhir tidak boleh dimulai di masa depan." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Melewati tanggal jatuh tempo" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Itu adalah 40 minggu dari hari pertama haid terakhir. Anda sekitar " + r.weeks + " minggu hamil hari ini."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Minggu hamil: " + r.weeks;
ctx.legendB.textContent = "Kehamilan penuh: 40 minggu";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan " + r.weeks + " minggu dari 40");
renderTable(ctx.breakBody, [
["Perkiraan tanggal jatuh tempo (hasil Anda)", fmtDate(r.due)],
["Minggu kehamilan", r.weeks + " minggu"],
["Trimester", r.trimester],
["Hari pertama haid terakhir", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Saldo pinjaman" }, { id: "current_rate", label: "Kurs saat ini" }, { id: "new_rate", label: "Nilai baru" }, { id: "years", label: "Cicilan bulanan baru" }, { id: "costs", label: "Biaya refinancing" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Jangka waktu pinjaman baru tidak boleh nol tahun." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Simpan " + money(r.saving) + " sebulan";
if (r.saving < 0) return "Biaya " + money(-r.saving) + " lebih banyak sebulan";
return "Tidak ada tingkat pengembalian internal yang dapat ditemukan untuk arus kas ini.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pembayaran lama " + money(r.oldPayment) + ", pembayaran baru " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " biaya terbayar sendiri dalam " + r.breakEven + " bulan." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Pembayarannya sama.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Penghematan bulanan: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Cicilan bulanan lama: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan penghematan bulanan " + money(Math.max(0, r.saving)) + " terhadap pembayaran lama " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Cicilan bulanan lama", money(r.oldPayment)],
["Tarif baru", money(r.newPayment)],
["Penghematan bulanan (hasil Anda)", money(r.saving)],
["Biaya refinancing", money(r.costs)],
["Bulan impas", r.breakEven !== null ? r.breakEven + " bulan" : "Tidak ada tahun impas — sewanya di bawah cicilan KPR"],
["Penghematan selama jangka waktu penuh (setelah biaya)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Sewa bulanan" }, { id: "price", label: "Harga rumah" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Tarif KPR" }, { id: "years", label: "Tahun untuk dibandingkan" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Jumlah tahun tidak boleh nol." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Uang muka tidak boleh lebih dari harga rumah." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Membeli lebih murah sebesar " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Menyewa lebih murah sebesar " + money(r.buying - r.renting);
return "Keduanya menghabiskan biaya yang sama";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Biaya membeli " + money(r.buying) + " selama " + r.years + " tahun; menyewa menghabiskan " + money(r.renting) + ". " +
(r.breakEven !== null ? "Kedua total bertemu setelah sekitar " + fmtNum(r.breakEven, 2) + " tahun." : "Sewanya di bawah cicilan bulanan KPR, jadi kedua total tidak pernah bertemu.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total pilihan yang lebih murah: " + money(cheaper);
ctx.legendB.textContent = "Total pilihan termahal: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total yang lebih murah " + money(cheaper) + " terhadap total termahal " + money(dearer));
renderTable(ctx.breakBody, [
["Cicilan bulanan KPR (jangka waktu 30 tahun)", money(r.payment)],
["Total biaya membeli selama " + r.years + " tahun", money(r.buying)],
["Total biaya menyewa selama " + r.years + " tahun", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Tahun impas", r.breakEven !== null ? "Sekitar " + fmtNum(r.breakEven, 2) + " tahun" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Persen diskon", max: 100 },
{ id: "tax", label: "Persen pajak", max: 100 },
{ id: "tip", label: "Persen tip", max: 100 }]);
if (!r.ok) return r;
var discd = r.values.price * (1 - r.values.discount / 100);
var taxAmt = discd * r.values.tax / 100;
var sub = discd + taxAmt;
var tipAmt = sub * r.values.tip / 100;
return { state: "ok", price: r.values.price, discount: r.values.discount, discountAmount: r.values.price - discd, discounted: discd, taxAmount: taxAmt, tipAmount: tipAmt, total: sub + tipAmt };
},
format: function (r) { return money(r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.total),
sentenceText: "Setelah " + money(r.discountAmount) + " diskon, " + money(r.taxAmount) + " pajak dan " + money(r.tipAmount) + " tip, totalnya adalah " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Total akhir: " + money(r.total);
ctx.legendB.textContent = "Harga sebelum diskon: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total akhir " + money(r.total) + " terhadap harga awal " + money(r.price));
renderTable(ctx.breakBody, [
["Harga sebelum diskon", money(r.price)],
["Diskon (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Harga setelah diskon", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Total akhir (hasil Anda)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Pilih apa yang Anda konversi: panjang, berat, volume, suhu, luas, atau kecepatan." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Pilih satuan suhu: Celsius, Fahrenheit, atau Kelvin." };
var c;
if (from === "\u00B0C") c = r.values.value;
else if (from === "\u00B0F") c = (r.values.value - 32) * 5 / 9;
else c = r.values.value - 273.15;
var out;
if (to === "\u00B0C") out = c;
else if (to === "\u00B0F") out = c * 9 / 5 + 32;
else out = c + 273.15;
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: out, factor: null };
}
var factors = UNIT_FACTORS[cat];
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Pilih satuan asal dan satuan tujuan untuk " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " adalah " + fmtNum(r.converted, 4) + " " + r.to + ". Kebalikannya adalah 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Dikonversi: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Asli: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan nilai yang dikonversi " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Nilai yang dikonversi (hasil Anda)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Faktor konversi", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Konversi balik", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
renderTable(ctx.breakBody, rows);
},
init: function (ctx) {
var catEl = ctx.inputs.category, fromEl = ctx.inputs.from, toEl = ctx.inputs.to;
if (!catEl || !fromEl || !toEl) return;
var fill = function (sel, units, keep) {
while (sel.firstChild) sel.removeChild(sel.firstChild);
units.forEach(function (u) {
var o = document.createElement("option");
o.value = u[0]; o.textContent = u[1];
sel.appendChild(o);
});
var ok = false;
units.forEach(function (u) { if (u[0] === keep) ok = true; });
sel.value = ok ? keep : units[0][0];
};
var sync = function () {
var units = UNIT_OPTIONS[catEl.value] || UNIT_OPTIONS.length;
fill(fromEl, units, fromEl.value);
fill(toEl, units, toEl.value);
};
catEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
sync();
}
};
ENGINES["unit-price"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price_a", label: "Harga Paket A" }, { id: "size_a", label: "Ukuran Paket A" }, { id: "price_b", label: "Harga Paket B" }, { id: "size_b", label: "Ukuran Paket B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Paket A lebih bernilai";
if (r.ub < r.ua) return "Paket B lebih bernilai";
return "Kedua paket menghabiskan biaya yang sama";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Paket A menghemat $" + fmtNum(r.ub - r.ua, 4) + " per unit." :
r.ub < r.ua ? "Paket B menghemat $" + fmtNum(r.ua - r.ub, 4) + " per unit." : "Kedua paket menghabiskan biaya yang sama per unit.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Paket A: $" + fmtNum(r.ua, 4) + " per unit. Paket B: $" + fmtNum(r.ub, 4) + " per unit. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Paket yang lebih murah: $" + fmtNum(cheaper, 4) + " per unit";
ctx.legendB.textContent = "Paket termahal: $" + fmtNum(dearer, 4) + " per unit";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan harga satuan yang lebih murah terhadap yang termahal");
renderTable(ctx.breakBody, [
["Harga satuan Paket A", "$" + fmtNum(r.ua, 4) + " per unit"],
["Harga satuan Paket B", "$" + fmtNum(r.ub, 4) + " per unit"],
["Selisih per unit", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Nilai yang lebih baik (hasil Anda)", verdict]
]);
}
};
