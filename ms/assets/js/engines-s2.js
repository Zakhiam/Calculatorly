ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amaun pinjaman" }, { id: "rate", label: "Kadar faedah tahunan" }, { id: "years", label: "Tempoh pinjaman" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Tempoh pinjaman tidak boleh sifar tahun." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Ansuran bulanan anda ialah " + money(r.payment) + ". Selama " + r.years + " " + pluralWord(r.years, "year", "years") + " anda membayar " + money(total) + " secara keseluruhan, yang mana " + money(r.totalInterest) + " ialah faedah."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Amaun pinjaman: " + money(r.amount);
ctx.legendB.textContent = "Jumlah faedah: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan amaun pinjaman " + money(r.amount) + " daripada jumlah yang dibayar " + money(total));
var rows = [["Ansuran bulanan", money(r.payment)], ["Jumlah yang dibayar selama " + r.years + " tahun", money(total)], ["Jumlah faedah", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Tahun " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Tahun " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Tahun " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Bulan " + m.month + " bayaran", money(r.payment) + " (faedah " + money(m.interest) + ", prinsipal " + money(m.principal) + ", baki " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pilih lelaki atau perempuan." };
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
cat = v < 6 ? "Lemak penting" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Lemak penting" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Lemak badan kira-kira " + fmtNum(r.value, 1) + "% (kaedah Tentera Laut AS). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Lemak badan anda: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan lemak badan " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Peratus lemak badan (keputusan anda)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Jisim lemak", fmtNum(r.fatMass, 1) + " kg"],
["Jisim tanpa lemak", fmtNum(r.leanMass, 1) + " kg"],
["Pinggang tolak leher", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Pendapatan bulanan" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Keperluan " + money(r.needs) + ", Kehendak " + money(r.wants) + ", Simpanan " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% untuk keperluan, 30% untuk kehendak dan 20% untuk simpanan, daripada " + money(r.income) + " sebulan selepas cukai."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Keperluan (50%): " + money(r.needs);
ctx.legendB.textContent = "Kehendak (30%) dan simpanan (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan keperluan pada 50% daripada pendapatan");
renderTable(ctx.breakBody, [
["Pendapatan bulanan selepas cukai", money(r.income)],
["Keperluan (50%)", money(r.needs)],
["Kehendak (30%)", money(r.wants)],
["Simpanan (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Baki kad" }, { id: "rate", label: "Kadar faedah tahunan" }, { id: "payment", label: "Ansuran bulanan" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ansuran bulanan mestilah melebihi $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Bayaran anda sebanyak " + money(r.values.payment) + " tidak meliputi faedah bulanan sebanyak " + money(firstInterest) + ", jadi baki tidak pernah jatuh." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " bulan, " + money(r.interest) + " faedah"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Jumlah yang dibayar " + money(r.totalPaid) + " selama " + r.months + " bulan. Faedah bulan pertama " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Baki kad: " + money(r.balance);
ctx.legendB.textContent = "Jumlah faedah: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan baki kad " + money(r.balance) + " daripada jumlah yang dibayar " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Bulan untuk menjelaskan kad", r.months + " bulan"],
["Jumlah yang dibayar", money(r.totalPaid)],
["Jumlah faedah (keputusan anda)", money(r.interest)],
["Faedah bulan pertama", money(r.firstInterest)],
["Bayaran terakhir", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Kadar pertukaran" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " pada kadar " + fmtNum(r.rate, 2) + " ditukar kepada " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Amaun: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Amaun yang ditukar: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan amaun " + fmtNum(r.amount, 2) + " berbanding amaun yang ditukar " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Amaun untuk ditukar", fmtNum(r.amount, 2)],
["Kadar pertukaran (ditaip oleh anda)", fmtNum(r.rate, 2)],
["Amaun yang ditukar (keputusan anda)", fmtNum(r.converted, 2)],
["Kadar songsang", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Amaun yang sama pada kadar 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Jumlah ansuran bulanan" }, { id: "balance1", label: "Baki Hutang 1" }, { id: "rate1", label: "Kadar tahunan Hutang 1" }, { id: "balance2", label: "Baki Hutang 2" }, { id: "rate2", label: "Kadar tahunan Hutang 2" }, { id: "balance3", label: "Baki Hutang 3" }, { id: "rate3", label: "Kadar tahunan Hutang 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Ansuran bulanan mestilah melebihi $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Hutang " + i });
});
if (!debts.length) return { state: "invalid", message: "Tambah sekurang-kurangnya satu hutang dengan baki melebihi $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Bayaran anda sebanyak " + money(r.values.payment) + " tidak meliputi faedah bulanan sebanyak " + money(firstInterest) + ", jadi hutang tidak pernah jatuh." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Bayaran ini tidak pernah menjelaskan hutang." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " bulan, " + money(r.snow.interest) + " faedah. Avalanche: " + r.aval.months + " bulan, " + money(r.aval.interest) + " faedah.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Jumlah hutang " + money(r.total) + ". Susunan snowball: " + r.snowOrder + ". Susunan avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Jumlah hutang: " + money(r.total);
ctx.legendB.textContent = "Faedah avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah hutang " + money(r.total) + " bebas hutang ditambah faedah avalanche");
renderTable(ctx.breakBody, [
["Jumlah hutang", money(r.total)],
["Ansuran bulanan", money(r.payment)],
["Bulan snowball", r.snow.months + " bulan"],
["Faedah snowball", money(r.snow.interest)],
["Bulan avalanche", r.aval.months + " bulan"],
["Faedah avalanche", money(r.aval.interest)],
["Susunan snowball", r.snowOrder],
["Susunan avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Harga rumah" }, { id: "percent", label: "Peratus bayaran pendahuluan", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Bayaran pendahuluan " + money(r.deposit) + " pada " + money(r.price) + " rumah meninggalkan pinjaman sebanyak " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Bayaran pendahuluan: " + money(r.deposit);
ctx.legendB.textContent = "Pinjaman yang tinggal untuk dipinjam: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan bayaran pendahuluan " + money(r.deposit) + " daripada harga rumah " + money(r.price));
renderTable(ctx.breakBody, [
["Harga rumah", money(r.price)],
["Peratus bayaran pendahuluan", fmtNum(r.percent, 2) + "%"],
["Bayaran pendahuluan (keputusan anda)", money(r.deposit)],
["Pinjaman yang tinggal untuk dipinjam", money(r.loan)],
["Bayaran pendahuluan pada 5%", money(r.price * 0.05)],
["Bayaran pendahuluan pada 10%", money(r.price * 0.10)],
["Bayaran pendahuluan pada 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Batu dipandu dalam setahun" }, { id: "mpg", label: "Batu segelen" }, { id: "fuel_price", label: "Harga petrol segelen" }, { id: "kwh_per_mile", label: "kWh digunakan sebatu" }, { id: "elec_price", label: "Harga elektrik sekWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Petrol: " + money(r.petrol) + " setahun, Elektrik: " + money(r.ev) + " setahun"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Dengan 0 batu setahun, kedua-duanya menelan belanja $0.00 setahun.";
else if (r.petrol < r.ev) sentence = "Kos petrol " + money(diff) + " kurang setahun. Petrol ialah " + money(r.petrol / r.miles) + " sebatu; elektrik ialah " + money(r.ev / r.miles) + " sebatu.";
else if (r.ev < r.petrol) sentence = "Kos elektrik " + money(diff) + " kurang setahun. Petrol ialah " + money(r.petrol / r.miles) + " sebatu; elektrik ialah " + money(r.ev / r.miles) + " sebatu.";
else sentence = "Kedua-duanya menelan belanja sama setahun.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Petrol: " + money(r.petrol) + " setahun";
ctx.legendB.textContent = "Elektrik: " + money(r.ev) + " setahun";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan kos tahunan yang lebih murah berbanding yang paling mahal");
renderTable(ctx.breakBody, [
["Kos petrol setahun", money(r.petrol)],
["Kos elektrik setahun", money(r.ev)],
["Perbezaan setahun", money(diff)],
["Kos petrol sebatu", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Kos elektrik sebatu", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Kursus " + i + " jam kredit", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Kursus " + i + " gred mestilah A, B, C, D atau F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Kursus " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Kursus " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Tambah sekurang-kurangnya satu kursus dengan gred dan kredit." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Jumlah mata gred " + fmtNum(r.totalPoints, 2) + " selama " + r.totalCredits + " kredit."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA anda: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Atas skala: 4.00";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan GPA " + fmtNum(r.gpa, 2) + " daripada 4.00");
var rows = [["Jumlah kredit", "" + r.totalCredits], ["Jumlah mata gred", fmtNum(r.totalPoints, 2)], ["GPA (keputusan anda)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Kursus " + (i + 1) + " (" + c.grade + ", " + c.credits + " kredit)", fmtNum(c.points, 2) + " mata"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Pendapatan tahunan" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Bayaran hutang bulanan lain" }, { id: "rate", label: "Kadar pinjaman perumahan" }, { id: "years", label: "Tempoh pinjaman perumahan" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Tempoh pinjaman perumahan tidak boleh sifar tahun." };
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
sentenceText: "Ansuran bulanan terbesar " + money(r.payment) + " menyokong pinjaman sebanyak " + money(r.loan) + "; dengan " + money(r.deposit) + " bayaran pendahuluan harga tertinggi ialah " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Pinjaman terbesar: " + money(r.loan);
ctx.legendB.textContent = "Bayaran pendahuluan: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan pinjaman terbesar " + money(r.loan) + " daripada harga tertinggi " + money(r.price));
renderTable(ctx.breakBody, [
["Pendapatan bulanan", money(r.income / 12)],
["28% daripada pendapatan bulanan", money(r.income / 12 * 0.28)],
["Ansuran bulanan terbesar (selepas hutang)", money(r.payment)],
["Pinjaman terbesar", money(r.loan)],
["Deposit", money(r.deposit)],
["Harga rumah tertinggi", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Pilih lelaki atau perempuan." };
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
sentenceText: "Julat sihat " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Ideal Devine: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Julat sihat: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Ideal Devine: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan berat ideal Devine dalam julat sihat");
renderTable(ctx.breakBody, [
["Berat sihat terendah", fmtNum(r.low, 1) + " kg"],
["Berat sihat tertinggi", fmtNum(r.high, 1) + " kg"],
["Berat sihat terendah", fmtNum(r.low * 2.20462, 1) + " lb"],
["Berat sihat tertinggi", fmtNum(r.high * 2.20462, 1) + " lb"],
["Berat ideal Devine", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Kadar inflasi tahunan" }]);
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
sentenceText: r.amount === 0 ? "Amaun $0.00 kekal $0.00, walau apa pun kadarnya." :
money(r.amount) + " dari " + r.years + " tahun lalu pada " + fmtNum(r.rate, 2) + "% setahun ialah " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Amaun lalu: " + money(r.amount);
ctx.legendB.textContent = "Amaun hari ini: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan amaun lalu " + money(r.amount) + " daripada amaun hari ini " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Amaun pada tahun lalu", money(r.amount)],
["Amaun dalam wang hari ini (keputusan anda)", money(r.adjusted)],
["Kenaikan dalam dolar", money(rise)],
["Kenaikan dalam peratus", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Amaun yang sama pada 2% setahun", money(r.amount * Math.pow(1.02, r.years))],
["Amaun yang sama pada 5% setahun", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Amaun Pinjaman A" }, { id: "rate_a", label: "Kadar Pinjaman A" }, { id: "years_a", label: "Tempoh Pinjaman A" }, { id: "amount_b", label: "Amaun Pinjaman B" }, { id: "rate_b", label: "Kadar Pinjaman B" }, { id: "years_b", label: "Tempoh Pinjaman B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Tempoh pinjaman tidak boleh sifar tahun." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Pinjaman A menelan belanja " + money(r.ib - r.ia) + " kurang dalam jumlah faedah";
if (r.ib < r.ia) return "Pinjaman A menelan belanja " + money(r.ia - r.ib) + " lebih dalam jumlah faedah";
return "Kedua-dua pinjaman menelan belanja sama dalam jumlah faedah";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pinjaman A: " + money(r.pa) + " sebulan, " + money(r.ia) + " faedah. Pinjaman B: " + money(r.pb) + " sebulan, " + money(r.ib) + " faedah."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Faedah pinjaman yang lebih murah: " + money(cheaper);
ctx.legendB.textContent = "Faedah pinjaman yang paling mahal: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah faedah yang lebih murah " + money(cheaper) + " berbanding yang paling mahal " + money(dearer));
renderTable(ctx.breakBody, [
["Ansuran bulanan Pinjaman A", money(r.pa)],
["Jumlah faedah Pinjaman A", money(r.ia)],
["Jumlah yang dibayar Pinjaman A", money(r.ta)],
["Ansuran bulanan Pinjaman B", money(r.pb)],
["Jumlah faedah Pinjaman B", money(r.ib)],
["Jumlah yang dibayar Pinjaman B", money(r.tb)],
["Perbezaan dalam jumlah faedah", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Kalori harian" },
{ id: "protein", label: "Peratus protein", max: 100 },
{ id: "carbs", label: "Peratus karbohidrat", max: 100 },
{ id: "fat", label: "Peratus lemak", max: 100 }]);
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
sentenceText: "Protein memberikan " + kcalP + " kalori, karbohidrat " + kcalC + " dan lemak " + kcalF + ", daripada gram yang dibundarkan."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Kalori protein: " + kcalP;
ctx.legendB.textContent = "Kalori karbohidrat dan lemak: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan kalori protein daripada jumlah");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalori)"],
["Carbs", r.carbs + " g (" + kcalC + " kalori)"],
["Fat", r.fat + " g (" + kcalF + " kalori)"],
["Jumlah daripada gram yang dibundarkan", total + " kalori"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/batu"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kelajuan " + fmtNum(kmh, 2) + " km/j (" + fmtNum(mph, 2) + " bsj) selama " + fmtNum(r.distance, 2) + " km dalam " + fmtNum(r.time, 2) + " minit."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Rentak sekm: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Rentak sebatu: " + fmtPace(r.perMile) + " min/batu";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan kelajuan " + fmtNum(kmh, 2) + " km/j daripada 20 km/j");
renderTable(ctx.breakBody, [
["Rentak sekilometer", fmtPace(r.perKm) + " min/km"],
["Rentak sebatu", fmtPace(r.perMile) + " min/batu"],
["Speed", fmtNum(kmh, 2) + " km/j"],
["Speed", fmtNum(mph, 2) + " bsj"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " minit"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Pilih tarikh yang sah bagi hari pertama haid terakhir anda." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Haid terakhir tidak boleh bermula pada masa depan." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Melepasi tarikh jangka" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Itu ialah 40 minggu dari hari pertama haid terakhir. Anda kira-kira " + r.weeks + " minggu hamil hari ini."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Minggu hamil: " + r.weeks;
ctx.legendB.textContent = "Kehamilan penuh: 40 minggu";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + r.weeks + " minggu daripada 40");
renderTable(ctx.breakBody, [
["Anggaran tarikh jangka (keputusan anda)", fmtDate(r.due)],
["Minggu kehamilan", r.weeks + " minggu"],
["Trimester", r.trimester],
["Hari pertama haid terakhir", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Baki pinjaman" }, { id: "current_rate", label: "Kadar semasa" }, { id: "new_rate", label: "Kadar baharu" }, { id: "years", label: "Tempoh pinjaman baharu" }, { id: "costs", label: "Yuran pembiayaan semula" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Tempoh pinjaman baharu tidak boleh sifar tahun." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Simpan " + money(r.saving) + " sebulan";
if (r.saving < 0) return "Kos " + money(-r.saving) + " lebih sebulan";
return "Tiada perubahan dalam ansuran bulanan";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bayaran lama " + money(r.oldPayment) + ", bayaran baharu " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " yuran membayar balik dirinya dalam " + r.breakEven + " bulan." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Bayaran adalah sama.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Simpanan bulanan: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Ansuran bulanan lama: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan simpanan bulanan " + money(Math.max(0, r.saving)) + " berbanding bayaran lama " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Ansuran bulanan lama", money(r.oldPayment)],
["Ansuran bulanan baharu", money(r.newPayment)],
["Simpanan bulanan (keputusan anda)", money(r.saving)],
["Yuran pembiayaan semula", money(r.costs)],
["Bulan pulang modal", r.breakEven !== null ? r.breakEven + " bulan" : "Tiada bulan pulang modal"],
["Penjimatan sepanjang tempoh penuh (selepas yuran)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Sewa bulanan" }, { id: "price", label: "Harga rumah" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Kadar pinjaman perumahan" }, { id: "years", label: "Tahun untuk dibandingkan" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Bilangan tahun tidak boleh sifar." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Bayaran pendahuluan tidak boleh melebihi harga rumah." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Membeli lebih murah sebanyak " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Menyewa lebih murah sebanyak " + money(r.buying - r.renting);
return "Kedua-duanya menelan belanja sama";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Kos membeli " + money(r.buying) + " selama " + r.years + " tahun; menyewa menelan belanja " + money(r.renting) + ". " +
(r.breakEven !== null ? "Kedua-dua jumlah bertemu selepas kira-kira " + fmtNum(r.breakEven, 2) + " tahun." : "Sewa lebih rendah daripada ansuran pinjaman perumahan bulanan, jadi kedua-dua jumlah tidak pernah bertemu.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Jumlah pilihan yang lebih murah: " + money(cheaper);
ctx.legendB.textContent = "Jumlah pilihan yang paling mahal: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah yang lebih murah " + money(cheaper) + " berbanding jumlah yang paling mahal " + money(dearer));
renderTable(ctx.breakBody, [
["Ansuran pinjaman perumahan bulanan (tempoh 30 tahun)", money(r.payment)],
["Jumlah kos membeli selama " + r.years + " tahun", money(r.buying)],
["Jumlah kos menyewa selama " + r.years + " tahun", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Tahun pulang modal", r.breakEven !== null ? "Kira-kira " + fmtNum(r.breakEven, 2) + " tahun" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Peratus diskaun", max: 100 },
{ id: "tax", label: "Peratus cukai", max: 100 },
{ id: "tip", label: "Peratus tip", max: 100 }]);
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
sentenceText: "Selepas " + money(r.discountAmount) + " diskaun, " + money(r.taxAmount) + " cukai dan " + money(r.tipAmount) + " tip, jumlahnya ialah " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Jumlah akhir: " + money(r.total);
ctx.legendB.textContent = "Harga sebelum diskaun: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah akhir " + money(r.total) + " berbanding harga permulaan " + money(r.price));
renderTable(ctx.breakBody, [
["Harga sebelum diskaun", money(r.price)],
["Diskaun (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Harga selepas diskaun", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Jumlah akhir (keputusan anda)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Pilih apa yang anda tukar: panjang, berat, isi padu, suhu, luas atau kelajuan." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Pilih unit suhu: Celsius, Fahrenheit atau Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Pilih unit dari dan unit ke bagi " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " ialah " + fmtNum(r.converted, 4) + " " + r.to + ". Songsangnya ialah 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Ditukar: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Asal: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan nilai yang ditukar " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Nilai yang ditukar (keputusan anda)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Faktor penukaran", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Penukaran songsang", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Harga Pek A" }, { id: "size_a", label: "Saiz Pek A" }, { id: "price_b", label: "Harga Pek B" }, { id: "size_b", label: "Saiz Pek B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Pek A lebih berbaloi";
if (r.ub < r.ua) return "Pek B lebih berbaloi";
return "Kedua-dua pek menelan belanja sama";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Pek A menjimatkan $" + fmtNum(r.ub - r.ua, 4) + " seunit." :
r.ub < r.ua ? "Pek B menjimatkan $" + fmtNum(r.ua - r.ub, 4) + " seunit." : "Kedua-dua pek menelan belanja sama seunit.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Pek A: $" + fmtNum(r.ua, 4) + " seunit. Pek B: $" + fmtNum(r.ub, 4) + " seunit. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Pek yang lebih murah: $" + fmtNum(cheaper, 4) + " seunit";
ctx.legendB.textContent = "Pek yang paling mahal: $" + fmtNum(dearer, 4) + " seunit";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan harga seunit yang lebih murah berbanding yang paling mahal");
renderTable(ctx.breakBody, [
["Harga seunit Pek A", "$" + fmtNum(r.ua, 4) + " seunit"],
["Harga seunit Pek B", "$" + fmtNum(r.ub, 4) + " seunit"],
["Perbezaan seunit", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Nilai yang lebih baik (keputusan anda)", verdict]
]);
}
};
