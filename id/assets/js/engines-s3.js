ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Tanggal mulai setelah tanggal akhir." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " hari kerja" : " hari kerja"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dari " + fmtDate(r.start) + " ke " + fmtDate(r.end) + " ada " + r.total + " hari total, " + r.weekend + " di antaranya hari akhir pekan, menyisakan " + r.business + " hari kerja."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Hari kerja: " + r.business;
ctx.legendB.textContent = "Hari akhir pekan: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hari kerja dari total hari");
renderTable(ctx.breakBody, [
["Tanggal mulai", fmtDate(r.start)],
["Tanggal akhir", fmtDate(r.end)],
["Total hari (kedua ujung dihitung)", "" + r.total],
["Hari akhir pekan", "" + r.weekend],
["Hari kerja (hasil Anda)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Panjang harus lebih dari nol." }],
["width", { min: 0, rangeMsg: "Panjang harus lebih dari nol." }],
["depth", { min: 0, rangeMsg: "Panjang harus lebih dari nol." }],
["waste", { min: 0, max: 100, rangeMsg: "Sisa harus antara 0% dan 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Panjang harus lebih dari nol." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " m³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pelat membutuhkan " + fmtNum(r.withWaste, 2) + " m³ beton dengan sisa termasuk, yaitu " + r.bags + " karung 25 kg dan beratnya " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volume yang harus dipesan: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume tanpa sisa: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan volume yang harus dipesan dari 5 meter kubik");
renderTable(ctx.breakBody, [
["Volume tanpa sisa", fmtNum(r.vol, 2) + " m³"],
["Volume dengan sisa (hasil Anda)", fmtNum(r.withWaste, 2) + " m³"],
["Karung 25 kg dibutuhkan", "" + r.bags],
["Berat beton", fmtNum(r.weight, 2) + " kg"]
]);
}
};
ENGINES["countdown"] = {
compute: function (vals) {
var t = dateField(vals, "target");
if (!t.ok) return t;
var target = t.value;
var fromRaw = vals.from == null ? "" : String(vals.from).trim();
var from, fromMidnight;
if (fromRaw === "") {
var now = new Date();
from = now;
fromMidnight = false;
} else {
var f = parseDate(fromRaw);
if (!f) return { ok: false, state: "invalid", message: "Tanggal itu tidak valid. Pakai pemilih tanggal." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Tanggal target sudah lewat." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " hari, " + r.hours + " jam, " + r.minutes + " menit, " + r.seconds + " detik";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Hingga " + fmtDate(r.target) + " ada " + r.days + " hari, " + r.hours + " jam, " + r.minutes + " menit dan " + r.seconds + " detik tersisa. Muat ulang halaman untuk memperbarui hitungan."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Hari tersisa: " + r.days;
ctx.legendB.textContent = "Tanggal target: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hari tersisa dari setahun");
renderTable(ctx.breakBody, [
["Tanggal target", fmtDate(r.target)],
["Hari tersisa", "" + r.days],
["Minggu tersisa", fmtNum(r.days / 7, 2)],
["Jam tersisa total", fmtNum(r.days * 24 + r.hours, 0)],
["Waktu tersisa (hasil Anda)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Tarif harus antara 0% dan 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Tarif harus antara 0% dan 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Jangka waktu harus antara 1 dan 50 tahun." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var fPay = loanPayment(v.loan, v.fixed_rate / 100, months);
var vPay = loanPayment(v.loan, v.variable_rate / 100, months);
return { state: "ok", loan: v.loan, months: months,
fixedPay: fPay, varPay: vPay,
fixedTotal: fPay * months, varTotal: vPay * months };
},
format: function (r) {
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Kedua pinjaman menghabiskan biaya yang sama: $" + fmtNum(r.fixedTotal, 2) + " total.";
if (r.fixedTotal < r.varTotal) return "Tetap lebih murah sebesar $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Variabel lebih murah sebesar $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Biaya tetap " + fmtMoney("USD", r.fixedTotal) + " total dan biaya variabel " + fmtMoney("USD", r.varTotal) + " total selama " + r.months + " bulan, jika tarif variabel tidak pernah bergerak."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total tetap: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Total variabel: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total yang lebih murah dari total yang lebih mahal");
renderTable(ctx.breakBody, [
["Cicilan bulanan tetap", fmtMoney("USD", r.fixedPay)],
["Cicilan bulanan variabel", fmtMoney("USD", r.varPay)],
["Total biaya tetap", fmtMoney("USD", r.fixedTotal)],
["Total biaya variabel", fmtMoney("USD", r.varTotal)],
["Selisih (hasil Anda)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["costs", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["hours", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " per jam"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Untuk menutupi " + fmtMoney("USD", r.total) + " selama " + fmtNum(r.hours, 2) + " jam yang dapat ditagih, kenakan " + fmtMoney("USD", r.rate) + " per jam."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Penghasilan target: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Biaya usaha: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan penghasilan target dari total tahunan yang harus ditutup");
renderTable(ctx.breakBody, [
["Penghasilan tahunan target", fmtMoney("USD", r.salary)],
["Biaya usaha tahunan", fmtMoney("USD", r.costs)],
["Total tahunan yang harus ditutup", fmtMoney("USD", r.total)],
["Jam yang dapat ditagih", fmtNum(r.hours, 2)],
["Tarif per jam (hasil Anda)", fmtMoney("USD", r.rate) + " per jam"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["rate", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Tanggal pembayaran sebelum tanggal jatuh tempo, jadi tidak ada bunga keterlambatan yang terutang." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " faktur pada " + fmtNum(r.rate, 2) + "% setahun, dibayar " + r.days + " hari terlambat, berutang " + fmtMoney("USD", r.interest) + " bunga."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Hari keterlambatan: " + r.days;
ctx.legendB.textContent = "Bunga: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hari keterlambatan dari setahun");
renderTable(ctx.breakBody, [
["Jumlah faktur", fmtMoney("USD", r.amount)],
["Suku bunga tahunan", fmtNum(r.rate, 2) + "%"],
["Hari keterlambatan", "" + r.days],
["Bunga yang terutang (hasil Anda)", fmtMoney("USD", r.interest)],
["Total yang harus dibayar (faktur + bunga)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["a_bonus", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["a_benefits", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["b_salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["b_bonus", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["b_benefits", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Kedua penawaran sama: $" + fmtNum(r.aTotal, 2) + " masing-masing.";
if (r.aTotal > r.bTotal) return "Penawaran A lebih baik sebesar $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Penawaran B lebih baik sebesar $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Penawaran A bernilai $" + fmtNum(r.aTotal, 2) + " setahun dan Penawaran B bernilai $" + fmtNum(r.bTotal, 2) + " setahun."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Total Penawaran A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Total Penawaran B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan penawaran yang lebih baik dari kedua total");
renderTable(ctx.breakBody, [
["Penawaran A: gaji", fmtMoney("USD", r.a.a_salary)],
["Penawaran A: bonus + tunjangan", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Total Penawaran A (hasil Anda)", fmtMoney("USD", r.aTotal)],
["Penawaran B: gaji", fmtMoney("USD", r.b.b_salary)],
["Penawaran B: bonus + tunjangan", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Total Penawaran B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["rate", { min: 0, max: 100, rangeMsg: "Tarif harus antara 0% dan 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Jangka waktu harus antara 1 dan 50 tahun." }],
["extra", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var basePay = loanPayment(v.loan, v.rate / 100, months);
var base = simLoan(v.loan, v.rate / 100, basePay);
var over = simLoan(v.loan, v.rate / 100, basePay + v.extra);
return { state: "ok", loan: v.loan, rate: v.rate, term: v.term, extra: v.extra,
basePay: basePay, baseMonths: base.months, baseInterest: base.interest,
newMonths: over.months, newInterest: over.interest,
saved: base.interest - over.interest, monthsSaved: base.months - over.months };
},
format: function (r) { return fmtMoney("USD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Membayar " + fmtMoney("USD", r.extra) + " tambahan sebulan menghemat " + fmtMoney("USD", r.saved) + " bunga dan mengakhiri pinjaman " + r.monthsSaved + " bulan lebih awal."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Bunga yang dihemat: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Bunga tanpa pembayaran tambahan: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bunga yang dihemat dari bunga tanpa pembayaran tambahan");
renderTable(ctx.breakBody, [
["North Dakota", fmtMoney("USD", r.basePay)],
["Bulan tanpa pembayaran tambahan", "" + r.baseMonths],
["Bunga tanpa pembayaran tambahan", fmtMoney("USD", r.baseInterest)],
["Bulan dengan pembayaran tambahan", "" + r.newMonths],
["Bunga dengan pembayaran tambahan", fmtMoney("USD", r.newInterest)],
["Bunga yang dihemat (hasil Anda)", fmtMoney("USD", r.saved)],
["Bulan yang dihemat", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["hours", { min: 0, max: 168, rangeMsg: "Jam dalam seminggu harus antara 0 dan 168." }]]);
if (!n.ok) return n;
var v = n.values;
var country = vals.country || "us";
var otHours, pay;
if (country === "au") {
otHours = Math.max(0, v.hours - 38);
pay = Math.min(otHours, 2) * 1.5 * v.rate + Math.max(0, otHours - 2) * 2 * v.rate;
} else {
otHours = Math.max(0, v.hours - 40);
pay = otHours * 1.5 * v.rate;
}
return { state: "ok", country: country, rate: v.rate, hours: v.hours,
otHours: otHours, pay: pay, ordinary: Math.min(v.hours, country === "au" ? 38 : 40) };
},
format: function (r) { return fmtMoney("USD", r.pay); },
render: function (ctx, r) {
var otRate = 1.5 * r.rate;
var sent;
if (r.country === "au") {
var first2 = Math.min(r.otHours, 2), rest = Math.max(0, r.otHours - 2);
if (rest > 0) {
sent = "Di Australia, " + fmtNum(r.otHours, 2) + " jam lembur dibayar " + fmtMoney("USD", r.pay) + ": yang pertama " + fmtNum(first2, 2) + " jam pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") dan yang lainnya " + fmtNum(rest, 2) + " jam pada " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Di Australia, " + fmtNum(r.otHours, 2) + " jam lembur pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") membayar " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Di AS, " + fmtNum(r.otHours, 2) + " jam lembur pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") membayar " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Jam lembur: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Jam biasa: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jam lembur dari jam kerja");
renderTable(ctx.breakBody, [
["Tarif per jam", fmtMoney("USD", r.rate)],
["Tarif lembur", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Total jam kerja", fmtNum(r.hours, 2)],
["Jam biasa", fmtNum(r.ordinary, 2)],
["Jam lembur", fmtNum(r.otHours, 2)],
["Bayaran lembur (hasil Anda)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["coats", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["coverage", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["waste", { min: 0, max: 100, rangeMsg: "Sisa harus antara 0% dan 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Untuk " + fmtNum(r.area, 2) + " m² dengan " + fmtNum(r.coats, 2) + " lapis yang Anda butuhkan " + fmtNum(r.litres, 2) + " liter cat, yaitu " + r.tins + " kaleng 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Cat yang dibutuhkan: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Kaleng 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan liter yang dibutuhkan dari 20 liter");
renderTable(ctx.breakBody, [
["Luas dinding", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Cat untuk satu lapis", fmtNum(r.perCoat, 2) + " liter"],
["Cat yang dibutuhkan (hasil Anda)", fmtNum(r.litres, 2) + " liter"],
["Kaleng 5 liter dibutuhkan", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["weeks", { min: 0, max: 52, rangeMsg: "Minggu cuti harus antara 0 dan 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Tarif bayaran tidak boleh lebih dari 100%." }]]);
if (!n.ok) return n;
var v = n.values;
var weekly = v.salary / 52;
var total = weekly * v.weeks * v.pay_rate / 100;
return { state: "ok", salary: v.salary, weeks: v.weeks, payRate: v.pay_rate,
weekly: weekly, total: total };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bayaran mingguan " + fmtMoney("USD", r.weekly) + " untuk " + fmtNum(r.weeks, 2) + " minggu pada " + fmtNum(r.payRate, 2) + "% memberi " + fmtMoney("USD", r.total) + " untuk cuti."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Bayaran cuti: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Gaji tahunan: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bayaran cuti dari gaji tahunan");
renderTable(ctx.breakBody, [
["Gaji tahunan", fmtMoney("USD", r.salary)],
["Bayaran mingguan", fmtMoney("USD", r.weekly)],
["Minggu cuti", fmtNum(r.weeks, 2)],
["Tarif bayaran", fmtNum(r.payRate, 2) + "%"],
["Total bayaran cuti (hasil Anda)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Kata sandi itu lebih dari 128 karakter, yang tidak dapat diperiksa di sini." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Sangat lemah" : (entropy < 36 ? "Lemah" : (entropy < 60 ? "Cukup" : (entropy < 80 ? "Kuat" : "Sangat kuat")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bit)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kata sandi ini " + r.band + " dengan " + r.bits + " bit entropi. Ini hanya diperiksa di browser Anda dan tidak pernah dikirim ke mana pun."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Kekuatan: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Panjang: " + r.length + " karakter";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan entropi dari 128 bit");
renderTable(ctx.breakBody, [
["Panjang kata sandi", "" + r.length + " karakter"],
["Huruf kecil (a-z)", r.hasLower ? "Ya (+26)" : "No"],
["Huruf besar (A-Z)", r.hasUpper ? "Ya (+26)" : "No"],
["Digit (0-9)", r.hasDigit ? "Ya (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ya (+33)" : "No"],
["Ukuran set karakter", "" + r.pool],
["Entropi (hasil Anda)", r.bits + " bit"],
["Perkiraan waktu untuk meretas", crackTimeText(r.crackSec)]
]);
}
};
ENGINES["pregnancy-planner"] = {
compute: function (vals) {
var d = needDates(vals, ["lmp"]);
if (!d.ok) return d;
var lmp = d.values.lmp;
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Hari pertama haid terakhir tidak boleh di masa depan." };
var due = addDays(lmp, 280);
return { state: "ok", lmp: lmp, due: due,
t1end: addDays(lmp, 97), t2end: addDays(lmp, 195),
scan12: addDays(lmp, 84), scan20: addDays(lmp, 140),
fullTerm: addDays(lmp, 259),
progress: Math.max(0, Math.min(100, daysBetween(lmp, today) / 280 * 100)) };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Perkiraan tanggal jatuh tempo adalah " + fmtDate(r.due) + ", 280 hari setelah hari pertama haid terakhir. Ini hanyalah perkiraan, bukan nasihat medis."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Tanggal jatuh tempo: " + fmtDate(r.due);
ctx.legendB.textContent = "Hari pertama haid terakhir: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan minggu yang berlalu dari 40 minggu");
renderTable(ctx.breakBody, [
["Hari pertama haid terakhir", fmtDate(r.lmp)],
["USG 12 minggu (sekitar)", fmtDate(r.scan12)],
["USG 20 minggu (sekitar)", fmtDate(r.scan20)],
["Trimester pertama berakhir (13 minggu, 6 hari)", fmtDate(r.t1end)],
["Trimester kedua berakhir (27 minggu, 6 hari)", fmtDate(r.t2end)],
["Cukup bulan (37 minggu)", fmtDate(r.fullTerm)],
["Perkiraan tanggal jatuh tempo (hasil Anda)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["worked", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["year_days", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Hari kerja tidak boleh lebih dari hari kerja dalam setahun." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " hari"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dengan " + fmtNum(r.worked, 2) + " dari " + fmtNum(r.yearDays, 2) + " hari kerja selesai, Anda telah memperoleh " + fmtNum(r.earned, 2) + " hari dari " + fmtNum(r.allowance, 2) + "-hari tunjangan."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Hari yang diperoleh: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Hari yang masih harus diperoleh: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hari yang diperoleh dari tunjangan tahunan");
renderTable(ctx.breakBody, [
["Tunjangan tahunan", fmtNum(r.allowance, 2) + " hari"],
["Hari kerja selesai", fmtNum(r.worked, 2)],
["Hari kerja dalam setahun", fmtNum(r.yearDays, 2)],
["Hari yang diperoleh (hasil Anda)", fmtNum(r.earned, 2) + " hari"],
["Hari yang masih harus diperoleh", fmtNum(r.allowance - r.earned, 2) + " hari"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Usia harus antara 16 dan 100." }],
["years", { min: 0, max: 60, rangeMsg: "Tahun kerja harus antara 0 dan 60." }],
["weekly_pay", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Pesangon resmi membutuhkan setidaknya 2 tahun penuh masa kerja." };
var yrs = Math.min(Math.floor(v.years), 20);
var weeks = 0, under22 = 0, mid = 0, over41 = 0;
for (var k = 0; k < yrs; k++) {
var a = Math.floor(v.age) - k;
if (a <= 22) { weeks += 0.5; under22++; }
else if (a <= 41) { weeks += 1; mid++; }
else { weeks += 1.5; over41++; }
}
var capped = Math.min(v.weekly_pay, 751);
return { state: "ok", age: v.age, years: v.years, weeklyPay: v.weekly_pay,
capped: capped, weeks: weeks, under22: under22, mid: mid, over41: over41,
total: weeks * capped };
},
format: function (r) { return fmtMoney("GBP", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.weeks, 2) + " minggu gaji pada " + fmtMoney("GBP", r.capped) + " seminggu memberi pesangon resmi sebesar " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Minggu gaji: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Paling banyak yang dapat diperoleh siapa pun: 30 minggu";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan minggu gaji dari maksimum 30 minggu");
renderTable(ctx.breakBody, [
["Tahun di bawah 22 (masing-masing 0.5 minggu)", "" + r.under22],
["Tahun usia 22 sampai 40 (masing-masing 1 minggu)", "" + r.mid],
["Tahun usia 41 atau lebih (masing-masing 1.5 minggu)", "" + r.over41],
["Total minggu gaji", fmtNum(r.weeks, 2)],
["Bayaran mingguan yang dipakai (dibatasi hingga £751.00)", fmtMoney("GBP", r.capped)],
["Pesangon resmi (hasil Anda)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["UK", "£", uk], ["AS", "$", us], ["Australia", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pada " + fmtNum(r.salary, 2) + " dalam setiap mata uang, Inggris menyisakan £" + fmtNum(r.uk, 2) + ", AS menyisakan $" + fmtNum(r.us, 2) + ", Australia menyisakan A$" + fmtNum(r.au, 2) + " dan Kanada menyisakan C$" + fmtNum(r.ca, 2) + ". Ini hanyalah perkiraan, bukan nasihat profesional."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Gaji bersih terbaik: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Gaji kotor: " + fmtNum(r.salary, 2) + " dalam setiap mata uang";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan gaji bersih terbaik dari gaji kotor");
renderTable(ctx.breakBody, [
["Gaji bersih Inggris", "£" + fmtNum(r.uk, 2)],
["Gaji bersih AS", "$" + fmtNum(r.us, 2)],
["Gaji bersih Australia", "A$" + fmtNum(r.au, 2)],
["Gaji bersih Kanada", "C$" + fmtNum(r.ca, 2)],
["Gaji bersih tertinggi (hasil Anda)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["sacrifice", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Jumlah yang dikorbankan tidak boleh lebih dari gaji." };
var before = auTax(v.salary) + auLevy(v.salary);
var after = auTax(v.salary - v.sacrifice) + auLevy(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: before, taxAfter: after,
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after,
superIn: v.sacrifice * 0.85 };
},
format: function (r) { return fmtMoney("AUD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mengorbankan " + fmtMoney("AUD", r.sacrifice) + " menghemat " + fmtMoney("AUD", r.saved) + " pajak; gaji bersih turun menjadi " + fmtMoney("AUD", r.takeAfter) + " dan " + fmtMoney("AUD", r.superIn) + " masuk ke super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Pajak yang dihemat: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Dikorbankan: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak yang dihemat dari jumlah yang dikorbankan");
renderTable(ctx.breakBody, [
["Pajak atas gaji penuh", fmtMoney("AUD", r.taxBefore)],
["Pajak setelah pengorbanan", fmtMoney("AUD", r.taxAfter)],
["Pajak yang dihemat (hasil Anda)", fmtMoney("AUD", r.saved)],
["Gaji bersih sebelum", fmtMoney("AUD", r.takeBefore)],
["Gaji bersih sesudah", fmtMoney("AUD", r.takeAfter)],
["Jumlah ke super (setelah pajak dana 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["sacrifice", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Jumlah yang dikorbankan tidak boleh lebih dari gaji." };
var before = ukTax(v.salary) + ukNI(v.salary);
var after = ukTax(v.salary - v.sacrifice) + ukNI(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: ukTax(v.salary), taxAfter: ukTax(v.salary - v.sacrifice),
niBefore: ukNI(v.salary), niAfter: ukNI(v.salary - v.sacrifice),
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after };
},
format: function (r) { return fmtMoney("GBP", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Mengorbankan " + fmtMoney("GBP", r.sacrifice) + " menghemat " + fmtMoney("GBP", r.saved) + " pajak dan National Insurance; gaji bersih turun menjadi " + fmtMoney("GBP", r.takeAfter) + " dan " + fmtMoney("GBP", r.sacrifice) + " masuk ke pensiun Anda."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Pajak dan National Insurance yang dihemat: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Dikorbankan: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan penghematan dari jumlah yang dikorbankan");
renderTable(ctx.breakBody, [
["Pajak penghasilan sebelum", fmtMoney("GBP", r.taxBefore)],
["National Insurance sebelum", fmtMoney("GBP", r.niBefore)],
["Pajak penghasilan sesudah", fmtMoney("GBP", r.taxAfter)],
["National Insurance sesudah", fmtMoney("GBP", r.niAfter)],
["Total yang ditabung (hasil Anda)", fmtMoney("GBP", r.saved)],
["Gaji bersih sesudah", fmtMoney("GBP", r.takeAfter)],
["Jumlah ke pensiun", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var entry = SALES_RATES[vals.state] || ["Unknown", 0];
var tax = n.values.price * entry[1] / 100;
return { state: "ok", price: n.values.price, name: entry[0], rate: entry[1], tax: tax };
},
format: function (r) { return fmtMoney("USD", r.tax); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pada " + fmtMoney("USD", r.price) + " pembelian dalam " + r.name + " pajak penjualan dasar adalah " + fmtMoney("USD", r.tax) + ", jadi totalnya adalah " + fmtMoney("USD", r.price + r.tax) + ". Pajak kabupaten dan kota dapat menambah lagi."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Pajak penjualan dasar: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Harga sebelum pajak: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pajak penjualan dasar dari total yang harus dibayar");
renderTable(ctx.breakBody, [
["Harga sebelum pajak", fmtMoney("USD", r.price)],
["Tarif dasar dalam " + r.name, fmtNum(r.rate, 3) + "%"],
["Pajak penjualan dasar (hasil Anda)", fmtMoney("USD", r.tax)],
["Total yang harus dibayar", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Tarif harus antara 0% dan 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Tarif harus antara 0% dan 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Bulan harus antara 1 dan 600." }]]);
if (!n.ok) return n;
var v = n.values;
var m = Math.round(v.months);
var loanSaved = v.amount * (v.loan_rate / 100 / 12) * m * (m - 1) / 2;
var iSav = v.savings_rate / 100 / 12;
var savInt = iSav === 0 ? 0 : v.amount * (Math.pow(1 + iSav, m) - 1) / iSav - v.amount * m;
return { state: "ok", amount: v.amount, months: m,
loanSaved: loanSaved, savInt: savInt };
},
format: function (r) {
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Kedua pilihan sama: $" + fmtNum(r.loanSaved, 2) + " diperoleh dengan cara apa pun.";
if (r.loanSaved > r.savInt) return "Membayar pinjaman menang sebesar $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Menabung menang sebesar $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Selama " + r.months + " bulan, membayar pinjaman menghemat " + fmtMoney("USD", r.loanSaved) + " bunga dan tabungan menghasilkan " + fmtMoney("USD", r.savInt) + " bunga."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Bunga pinjaman yang dihemat: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Bunga tabungan yang diperoleh: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan pilihan pemenang dari kedua keuntungan");
renderTable(ctx.breakBody, [
["Jumlah bulanan", fmtMoney("USD", r.amount)],
["Bulan yang dibandingkan", "" + r.months],
["Bunga pinjaman yang dihemat", fmtMoney("USD", r.loanSaved)],
["Bunga tabungan yang diperoleh", fmtMoney("USD", r.savInt)],
["Pemenang (hasil Anda)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["day_rate", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["night_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["night_rate", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["weekend_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["weekend_rate", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
var day = v.day_hours * v.day_rate;
var night = v.night_hours * v.night_rate;
var wk = v.weekend_hours * v.weekend_rate;
return { state: "ok", day: day, night: night, weekend: wk,
total: day + night + wk, v: v };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bayaran hari " + fmtMoney("USD", r.day) + " + bayaran malam " + fmtMoney("USD", r.night) + " + bayaran akhir pekan " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " untuk shift."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Bayaran hari: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Bayaran malam (" + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bayaran hari dari total bayaran shift");
renderTable(ctx.breakBody, [
["Bayaran hari (" + fmtNum(r.v.day_hours, 2) + " jam)", fmtMoney("USD", r.day)],
["Tidak ada bulan impas" + fmtNum(r.v.night_hours, 2) + " jam)", fmtMoney("USD", r.night)],
["Bayaran akhir pekan (" + fmtNum(r.v.weekend_hours, 2) + " jam)", fmtMoney("USD", r.weekend)],
["Total bayaran (hasil Anda)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Waktu bangun itu tidak valid. Pakai jam dan menit." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Menit untuk tertidur harus antara 0 dan 120." }]]);
if (!n.ok) return n;
var fall = n.values.fall_asleep;
var bed = {};
[4, 5, 6].forEach(function (c) { bed[c] = fmtTime(wake - fall - c * 90); });
return { state: "ok", wake: raw, fall: fall, bed: bed };
},
format: function (r) { return r.bed[5]; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Untuk bangun pukul " + r.wake + " setelah 5 siklus tidur 90 menit, tidurlah pukul " + r.bed[5] + ". Untuk 6 siklus tidurlah pukul " + r.bed[6] + ", dan untuk 4 siklus pada " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Waktu tidur terbaik (5 siklus, 7.5 jam): " + r.bed[5];
ctx.legendB.textContent = "6 siklus (9 jam): " + r.bed[6] + "  |  4 siklus (6 jam): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan 7.5 jam tidur dari 9 jam");
renderTable(ctx.breakBody, [
["Waktu bangun", r.wake],
["Menit untuk tertidur", "" + Math.round(r.fall)],
["Waktu tidur untuk 6 siklus (9 jam)", r.bed[6]],
["Waktu tidur untuk 5 siklus (7.5 jam, hasil Anda)", r.bed[5]],
["Waktu tidur untuk 4 siklus (6 jam)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Langkah harus antara 0 dan 100,000 sehari." }],
["weight", { min: 20, max: 300, rangeMsg: "Berat harus antara 20 dan 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " kalori"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " langkah pada " + fmtNum(r.weight, 2) + " kg membakar sekitar " + r.kcal + " kalori. Ini hanyalah panduan umum, bukan nasihat medis."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Kalori yang dibakar: " + r.kcal;
ctx.legendB.textContent = "Langkah: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan langkah dari 10,000 langkah");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Berat badan", fmtNum(r.weight, 2) + " kg"],
["Kalori untuk 5,000 langkah", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalori untuk 10,000 langkah", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalori untuk 15,000 langkah", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Kalori yang dibakar (hasil Anda)", r.kcal + " kalori"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Itu bukan alamat IPv4 yang valid. Pakai empat bilangan dari 0 sampai 255, dipisahkan dengan titik." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Itu bukan alamat IPv4 yang valid. Pakai empat bilangan dari 0 sampai 255, dipisahkan dengan titik." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Itu bukan alamat IPv4 yang valid. Pakai empat bilangan dari 0 sampai 255, dipisahkan dengan titik." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Panjang awalan harus dari 0 sampai 32." }]]);
if (!n.ok) return n;
var prefix = Math.floor(n.values.prefix);
var addr = ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
var network = (addr & mask) >>> 0;
var broadcast = (network | (~mask >>> 0)) >>> 0;
var hosts;
if (prefix === 32) hosts = 1;
else if (prefix === 31) hosts = 0;
else hosts = Math.pow(2, 32 - prefix) - 2;
return { state: "ok", ip: raw, prefix: prefix, addr: addr,
network: network, broadcast: broadcast, mask: mask, hosts: hosts,
first: hosts > 0 ? (network + 1) >>> 0 : network,
last: hosts > 0 ? (broadcast - 1) >>> 0 : broadcast };
},
format: function (r) { return ipText(r.network) + "/" + r.prefix; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Jaringan " + ipText(r.network) + ", broadcast " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " host yang dapat dipakai."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Jaringan: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan panjang awalan dari 32 bit");
renderTable(ctx.breakBody, [
["Alamat diberikan", r.ip],
["Subnet mask", ipText(r.mask)],
["Alamat jaringan (hasil Anda)", ipText(r.network) + "/" + r.prefix],
["Alamat broadcast", ipText(r.broadcast)],
["Host pertama yang dapat dipakai", ipText(r.first)],
["Host terakhir yang dapat dipakai", ipText(r.last)],
["Host yang dapat dipakai", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Jumlah tidak boleh negatif." }],
["tile_length", { min: 0, rangeMsg: "Panjang harus lebih dari nol." }],
["tile_width", { min: 0, rangeMsg: "Panjang harus lebih dari nol." }],
["waste", { min: 0, max: 100, rangeMsg: "Sisa harus antara 0% dan 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " ubin"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Untuk " + fmtNum(r.area, 2) + " m² yang Anda butuhkan " + r.tiles + " ubin, yaitu " + r.boxes + " kotak berisi 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Ubin yang dibutuhkan: " + r.tiles;
ctx.legendB.textContent = "Kotak berisi 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan ubin yang dibutuhkan dari 500 ubin");
renderTable(ctx.breakBody, [
["Luas lantai", fmtNum(r.area, 2) + " m²"],
["Luas satu ubin", fmtNum(r.tileArea, 4) + " m²"],
["Ubin tanpa sisa", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Ubin yang dibutuhkan (hasil Anda)", "" + r.tiles],
["Kotak berisi 10 dibutuhkan", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Berat harus antara 20 dan 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktivitas harus antara 0 dan 5 jam sehari." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " liter"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pada " + fmtNum(r.weight, 2) + " kg dengan " + fmtNum(r.activity, 2) + " jam aktif, targetkan " + fmtNum(r.litres, 1) + " liter air sehari. Ini hanyalah panduan umum, bukan nasihat medis."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Asupan harian: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Panduan: sekitar 4 liter sehari paling banyak";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan asupan harian dari 4 liter");
renderTable(ctx.breakBody, [
["Jumlah dasar (35 ml per kg)", fmtNum(r.base, 2) + " liter"],
["Tambahan untuk aktivitas (400 ml per jam)", fmtNum(r.extra, 2) + " liter"],
["Asupan air harian (hasil Anda)", fmtNum(r.litres, 1) + " liter"],
["Dalam mililiter", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Hari libur tidak boleh negatif." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Tanggal mulai setelah tanggal akhir." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Hari libur tidak boleh lebih dari hari kerja dalam rentang." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " hari kerja" : " hari kerja"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dari " + fmtDate(r.start) + " ke " + fmtDate(r.end) + " ada " + r.business + " " + pluralWord(r.business, "hari kerja", "hari kerja") + ", dan dengan " + r.holidays + " " + pluralWord(r.holidays, "hari libur nasional", "hari libur nasional") + " dikurangi ada " + r.working + " " + pluralWord(r.working, "hari kerja", "hari kerja") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Hari kerja: " + r.working;
ctx.legendB.textContent = "Hari kerja sebelum hari libur: " + r.business;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hari kerja dari hari kerja");
renderTable(ctx.breakBody, [
["Tanggal mulai", fmtDate(r.start)],
["Tanggal akhir", fmtDate(r.end)],
["Total hari (kedua ujung dihitung)", "" + r.total],
["Hari akhir pekan", "" + r.weekend],
["Hari kerja", "" + r.business],
["Hari libur nasional", "" + r.holidays],
["Hari kerja (hasil Anda)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Usia anjing (tahun)", min: 0, allowZero: false, max: 30 }
        ], "Ketik usia anjing Anda dalam tahun dan setara tahun manusia muncul di sini — tidak ada tombol yang ditekan.");
        if (!g.ok) return g;
        var age = g.values.age;
        function tableFor(sz) {
          if (age <= 1) return 15 * age;
          if (age <= 2) return 15 + 9 * (age - 1);
          var rate = sz === "small" ? 4 : sz === "large" ? 6 : 5;
          return 24 + rate * (age - 2);
        }
        var log = age >= 1 ? 16 * Math.log(age) + 31 : null;
        var table = tableFor(size);
        return { state: "ok", value: age >= 1 ? log : table, age: age, size: size, log: log, table: table,
                 small: tableFor("small"), medium: tableFor("medium"), large: tableFor("large"), myth: age * 7 };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var sentence = r.log !== null
          ? "Dengan rumus logaritmik, seekor " + fmtSci(r.age) + " tahun anjing berusia sekitar " + fmtNum(r.log, 0) + " dalam tahun manusia. Tabel ukuran memberikan " + fmtNum(r.table, 0) + " untuk " + r.size + " anjing. Aturan lama “kali 7” akan mengatakan " + fmtNum(r.myth, 0) + " — itu mitos, karena anjing melaju melalui dua tahun pertama mereka lalu menua jauh lebih lambat."
          : "Anak anjing berusia " + fmtSci(r.age) + " tahun adalah sekitar " + fmtNum(r.table, 0) + " dalam tahun manusia pada tabel ukuran (tahun pertama kehidupan anjing kira-kira 15 tahun manusia). Rumus logaritmik hanya berlaku dari usia 1 ke atas. Aturan lama “kali 7” akan mengatakan " + fmtNum(r.myth, 0) + " — itu mitos, karena anjing matang jauh lebih cepat dari itu di awal.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " tahun manusia",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Tahun manusia: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Tahun anjing: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Bilah menunjukkan " + fmtNum(r.value, 0) + " tahun manusia pada skala hingga 100");
        var rows = [
          ["Usia anjing", fmtSci(r.age) + pluralWord(r.age, " tahun", " tahun")],
          ["Tahun manusia, rumus logaritmik (hasil Anda)", r.log !== null ? fmtNum(r.log, 0) : "Berlaku dari usia 1 ke atas"],
          ["Tahun manusia, tabel ukuran — anjing kecil", fmtNum(r.small, 0)],
          ["Tahun manusia, tabel ukuran — anjing sedang", fmtNum(r.medium, 0)],
          ["Tahun manusia, tabel ukuran — anjing besar", fmtNum(r.large, 0)],
          ["Aturan 7 tahun lama (mitos)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Pilih tanggal di atas dan fase bulan untuk malam itu muncul di sini — tidak ada tombol yang ditekan." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Tanggal itu tidak dapat dibaca. Silakan pilih tanggal lagi." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Bulan Baru", "Bulan Sabit Awal", "Kuartal Pertama", "Bulan Cembung Awal", "Bulan Purnama", "Bulan Cembung Akhir", "Kuartal Terakhir", "Bulan Sabit Akhir"];
        var idx = Math.floor(((age + SYN / 16) % SYN) / (SYN / 8));
        var toNew = SYN - age;
        var toFull = ((SYN / 2 - age) % SYN + SYN) % SYN;
        return { state: "ok", value: names[idx], name: names[idx], age: age, illum: illum, date: date,
                 nextNew: addDays(date, Math.round(toNew)), nextFull: addDays(date, Math.round(toFull)),
                 toNew: toNew, toFull: toFull };
      },
      format: function (r) { return r.name; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.name,
          sentenceText: "Pada " + fmtDateLong(r.date) + " bulan adalah " + r.name + ", " + fmtNum(r.age, 1) + " hari ke dalam siklus 29,53 harinya dan " + fmtNum(r.illum, 0) + "% terang. Bulan baru berikutnya adalah " + fmtDateLong(r.nextNew) + " dan bulan purnama berikutnya adalah " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Diterangi matahari: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Usia bulan: " + fmtNum(r.age, 1) + " hari";
        ctx.bar.setAttribute("aria-label", "Bilah menunjukkan " + fmtNum(r.illum, 0) + " persen bulan yang terang");
        renderTable(ctx.breakBody, [
          ["Fase bulan (hasil Anda)", r.name],
          ["Iluminasi", fmtNum(r.illum, 1) + "%"],
          ["Usia bulan", fmtNum(r.age, 1) + " hari"],
          ["Bulan baru berikutnya", fmtDateLong(r.nextNew)],
          ["Bulan purnama berikutnya", fmtDateLong(r.nextFull)],
          ["Tanggal yang diperiksa", fmtDateLong(r.date)]
        ]);
      }
    };

})();
