ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Tarikh mula adalah selepas tarikh akhir." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " hari perniagaan" : " hari perniagaan"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dari " + fmtDate(r.start) + " kepada " + fmtDate(r.end) + " terdapat " + r.total + " hari secara keseluruhan, " + r.weekend + " daripadanya hari hujung minggu, meninggalkan " + r.business + " hari perniagaan."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Hari perniagaan: " + r.business;
ctx.legendB.textContent = "Hari hujung minggu: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hari perniagaan daripada jumlah hari");
renderTable(ctx.breakBody, [
["Tarikh mula", fmtDate(r.start)],
["Tarikh akhir", fmtDate(r.end)],
["Jumlah hari (kedua-dua hujung dikira)", "" + r.total],
["Hari hujung minggu", "" + r.weekend],
["Hari perniagaan (keputusan anda)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Panjang mestilah melebihi sifar." }],
["width", { min: 0, rangeMsg: "Panjang mestilah melebihi sifar." }],
["depth", { min: 0, rangeMsg: "Panjang mestilah melebihi sifar." }],
["waste", { min: 0, max: 100, rangeMsg: "Lebihan mestilah antara 0% dan 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Panjang mestilah melebihi sifar." };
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
sentenceText: "Pap memerlukan " + fmtNum(r.withWaste, 2) + " m³ konkrit termasuk lebihan, iaitu " + r.bags + " beg 25 kg dan beratnya " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Isi padu untuk dipesan: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Isi padu tanpa lebihan: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan isi padu untuk dipesan daripada 5 meter padu");
renderTable(ctx.breakBody, [
["Isi padu tanpa lebihan", fmtNum(r.vol, 2) + " m³"],
["Isi padu dengan lebihan (keputusan anda)", fmtNum(r.withWaste, 2) + " m³"],
["Beg 25 kg diperlukan", "" + r.bags],
["Berat konkrit", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Tarikh itu tidak sah. Gunakan pemilih tarikh." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Tarikh sasaran sudah berlalu." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " hari, " + r.hours + " jam, " + r.minutes + " minit, " + r.seconds + " saat";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sehingga " + fmtDate(r.target) + " terdapat " + r.days + " hari, " + r.hours + " jam, " + r.minutes + " minit dan " + r.seconds + " saat lagi. Muat semula halaman untuk mengemas kini kiraan."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Hari yang tinggal: " + r.days;
ctx.legendB.textContent = "Tarikh sasaran: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hari yang tinggal daripada setahun");
renderTable(ctx.breakBody, [
["Tarikh sasaran", fmtDate(r.target)],
["Hari yang tinggal", "" + r.days],
["Minggu yang tinggal", fmtNum(r.days / 7, 2)],
["Jam yang tinggal secara keseluruhan", fmtNum(r.days * 24 + r.hours, 0)],
["Masa yang tinggal (keputusan anda)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Kadar mestilah antara 0% dan 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Kadar mestilah antara 0% dan 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Tempoh mestilah antara 1 dan 50 tahun." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Kedua-dua pinjaman menelan belanja sama: $" + fmtNum(r.fixedTotal, 2) + " secara keseluruhan.";
if (r.fixedTotal < r.varTotal) return "Tetap lebih murah sebanyak $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Berubah lebih murah sebanyak $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kos tetap " + fmtMoney("USD", r.fixedTotal) + " secara keseluruhan dan kos berubah " + fmtMoney("USD", r.varTotal) + " secara keseluruhan selama " + r.months + " bulan, jika kadar berubah tidak pernah bergerak."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Jumlah tetap: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Jumlah berubah: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jumlah yang lebih murah daripada jumlah yang lebih mahal");
renderTable(ctx.breakBody, [
["Ansuran bulanan tetap", fmtMoney("USD", r.fixedPay)],
["Ansuran bulanan berubah", fmtMoney("USD", r.varPay)],
["Jumlah kos tetap", fmtMoney("USD", r.fixedTotal)],
["Jumlah kos berubah", fmtMoney("USD", r.varTotal)],
["Perbezaan (keputusan anda)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["costs", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["hours", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " sejam"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Untuk menampung " + fmtMoney("USD", r.total) + " selama " + fmtNum(r.hours, 2) + " jam boleh dibil, kenakan " + fmtMoney("USD", r.rate) + " sejam."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Pendapatan sasaran: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Kos perniagaan: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan pendapatan sasaran daripada jumlah tahunan untuk ditampung");
renderTable(ctx.breakBody, [
["Pendapatan tahunan sasaran", fmtMoney("USD", r.salary)],
["Kos perniagaan tahunan", fmtMoney("USD", r.costs)],
["Jumlah tahunan untuk ditampung", fmtMoney("USD", r.total)],
["Jam boleh dibil", fmtNum(r.hours, 2)],
["Kadar sejam (keputusan anda)", fmtMoney("USD", r.rate) + " sejam"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["rate", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Tarikh bayaran adalah sebelum tarikh jangka, jadi tiada faedah lewat terhutang." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " invois pada " + fmtNum(r.rate, 2) + "% setahun, dibayar " + r.days + " hari lewat, berhutang " + fmtMoney("USD", r.interest) + " dalam faedah."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Hari lewat: " + r.days;
ctx.legendB.textContent = "Faedah: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hari lewat daripada setahun");
renderTable(ctx.breakBody, [
["Amaun invois", fmtMoney("USD", r.amount)],
["Kadar faedah tahunan", fmtNum(r.rate, 2) + "%"],
["Hari lewat", "" + r.days],
["Faedah terhutang (keputusan anda)", fmtMoney("USD", r.interest)],
["Jumlah yang perlu dibayar (invois + faedah)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["a_bonus", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["a_benefits", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["b_salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["b_bonus", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["b_benefits", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Kedua-dua tawaran sama: $" + fmtNum(r.aTotal, 2) + " setiap satu.";
if (r.aTotal > r.bTotal) return "Tawaran A lebih baik sebanyak $" + fmtNum(r.aTotal - r.bTotal, 2);
return "Tawaran B lebih baik sebanyak $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Tawaran A bernilai $" + fmtNum(r.aTotal, 2) + " setahun dan Tawaran B bernilai $" + fmtNum(r.bTotal, 2) + " setahun."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Jumlah Tawaran A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Jumlah Tawaran B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan tawaran yang lebih baik daripada kedua-dua jumlah");
renderTable(ctx.breakBody, [
["Tawaran A: gaji", fmtMoney("USD", r.a.a_salary)],
["Tawaran A: bonus + faedah", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Jumlah Tawaran A (keputusan anda)", fmtMoney("USD", r.aTotal)],
["Tawaran B: gaji", fmtMoney("USD", r.b.b_salary)],
["Tawaran B: bonus + faedah", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Jumlah Tawaran B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["rate", { min: 0, max: 100, rangeMsg: "Kadar mestilah antara 0% dan 100%." }],
["term", { min: 1, max: 50, rangeMsg: "Tempoh mestilah antara 1 dan 50 tahun." }],
["extra", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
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
sentenceText: "Membayar " + fmtMoney("USD", r.extra) + " tambahan sebulan menjimatkan " + fmtMoney("USD", r.saved) + " dalam faedah dan menamatkan pinjaman " + r.monthsSaved + " bulan lebih awal."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Faedah dijimatkan: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Faedah tanpa bayaran tambahan: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan faedah yang dijimatkan daripada faedah tanpa bayaran tambahan");
renderTable(ctx.breakBody, [
["Ansuran bulanan biasa", fmtMoney("USD", r.basePay)],
["Bulan tanpa bayaran tambahan", "" + r.baseMonths],
["Faedah tanpa bayaran tambahan", fmtMoney("USD", r.baseInterest)],
["Bulan dengan bayaran tambahan", "" + r.newMonths],
["Faedah dengan bayaran tambahan", fmtMoney("USD", r.newInterest)],
["Faedah dijimatkan (keputusan anda)", fmtMoney("USD", r.saved)],
["Bulan yang dijimatkan", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["hours", { min: 0, max: 168, rangeMsg: "Jam dalam seminggu mestilah antara 0 dan 168." }]]);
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
sent = "Di Australia, " + fmtNum(r.otHours, 2) + " jam kerja lebih masa membayar " + fmtMoney("USD", r.pay) + ": yang pertama " + fmtNum(first2, 2) + " jam pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") dan yang lain " + fmtNum(rest, 2) + " jam pada " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Di Australia, " + fmtNum(r.otHours, 2) + " jam kerja lebih masa pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") membayar " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Di AS, " + fmtNum(r.otHours, 2) + " jam kerja lebih masa pada " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") membayar " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Jam kerja lebih masa: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Jam biasa: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jam kerja lebih masa daripada jam yang dikerjakan");
renderTable(ctx.breakBody, [
["Kadar sejam", fmtMoney("USD", r.rate)],
["Kadar kerja lebih masa", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Jumlah jam dikerjakan", fmtNum(r.hours, 2)],
["Jam biasa", fmtNum(r.ordinary, 2)],
["Jam kerja lebih masa", fmtNum(r.otHours, 2)],
["Gaji kerja lebih masa (keputusan anda)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["coats", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["coverage", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["waste", { min: 0, max: 100, rangeMsg: "Lebihan mestilah antara 0% dan 100%." }]]);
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
sentenceText: "Bagi " + fmtNum(r.area, 2) + " m² dengan " + fmtNum(r.coats, 2) + " lapisan yang anda perlukan " + fmtNum(r.litres, 2) + " liter cat, iaitu " + r.tins + " tin 5 liter."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Cat diperlukan: " + fmtNum(r.litres, 2) + " liter";
ctx.legendB.textContent = "Tin 5 liter: " + r.tins;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan liter yang diperlukan daripada 20 liter");
renderTable(ctx.breakBody, [
["Luas dinding", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Cat bagi satu lapisan", fmtNum(r.perCoat, 2) + " liter"],
["Cat diperlukan (keputusan anda)", fmtNum(r.litres, 2) + " liter"],
["Tin 5 liter diperlukan", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["weeks", { min: 0, max: 52, rangeMsg: "Minggu cuti mestilah antara 0 dan 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Kadar gaji tidak boleh melebihi 100%." }]]);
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
sentenceText: "Gaji mingguan " + fmtMoney("USD", r.weekly) + " bagi " + fmtNum(r.weeks, 2) + " minggu pada " + fmtNum(r.payRate, 2) + "% memberikan " + fmtMoney("USD", r.total) + " bagi cuti."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Gaji cuti: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Gaji tahunan: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji cuti daripada gaji tahunan");
renderTable(ctx.breakBody, [
["Gaji tahunan", fmtMoney("USD", r.salary)],
["Gaji mingguan", fmtMoney("USD", r.weekly)],
["Minggu cuti", fmtNum(r.weeks, 2)],
["Kadar gaji", fmtNum(r.payRate, 2) + "%"],
["Jumlah gaji cuti (keputusan anda)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Kata laluan itu melebihi 128 aksara, yang tidak boleh disemak di sini." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Sangat lemah" : (entropy < 36 ? "Lemah" : (entropy < 60 ? "Sederhana" : (entropy < 80 ? "Kuat" : "Sangat kuat")));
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
sentenceText: "Kata laluan ini ialah " + r.band + " dengan " + r.bits + " bit entropi. Ia hanya disemak dalam pelayar anda dan tidak pernah dihantar ke mana-mana."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Kekuatan: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Panjang: " + r.length + " aksara";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan entropi daripada 128 bit");
renderTable(ctx.breakBody, [
["Panjang kata laluan", "" + r.length + " aksara"],
["Huruf kecil (a-z)", r.hasLower ? "Ya (+26)" : "No"],
["Huruf besar (A-Z)", r.hasUpper ? "Ya (+26)" : "No"],
["Digit (0-9)", r.hasDigit ? "Ya (+10)" : "No"],
["Symbols", r.hasSymbol ? "Ya (+33)" : "No"],
["Saiz set aksara", "" + r.pool],
["Entropi (keputusan anda)", r.bits + " bit"],
["Anggaran masa untuk memecahkan", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Hari pertama haid terakhir tidak boleh pada masa depan." };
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
sentenceText: "Anggaran tarikh jangka ialah " + fmtDate(r.due) + ", 280 hari selepas hari pertama haid terakhir. Ini hanyalah anggaran, bukan nasihat perubatan."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Tarikh jangka: " + fmtDate(r.due);
ctx.legendB.textContent = "Hari pertama haid terakhir: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan minggu yang berlalu daripada 40 minggu");
renderTable(ctx.breakBody, [
["Hari pertama haid terakhir", fmtDate(r.lmp)],
["Imbasan 12 minggu (kira-kira)", fmtDate(r.scan12)],
["Imbasan 20 minggu (kira-kira)", fmtDate(r.scan20)],
["Trimester pertama berakhir (13 minggu, 6 hari)", fmtDate(r.t1end)],
["Trimester kedua berakhir (27 minggu, 6 hari)", fmtDate(r.t2end)],
["Tempoh penuh (37 minggu)", fmtDate(r.fullTerm)],
["Anggaran tarikh jangka (keputusan anda)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["worked", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["year_days", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Hari yang dikerjakan tidak boleh melebihi hari bekerja dalam setahun." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " hari"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dengan " + fmtNum(r.worked, 2) + " daripada " + fmtNum(r.yearDays, 2) + " hari bekerja selesai, anda telah memperoleh " + fmtNum(r.earned, 2) + " hari daripada " + fmtNum(r.allowance, 2) + "-hari elaun."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Hari yang diperoleh: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Hari yang masih perlu diperoleh: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hari yang diperoleh daripada elaun tahunan");
renderTable(ctx.breakBody, [
["Elaun tahunan", fmtNum(r.allowance, 2) + " hari"],
["Hari bekerja selesai", fmtNum(r.worked, 2)],
["Hari bekerja dalam setahun", fmtNum(r.yearDays, 2)],
["Hari yang diperoleh (keputusan anda)", fmtNum(r.earned, 2) + " hari"],
["Hari yang masih perlu diperoleh", fmtNum(r.allowance - r.earned, 2) + " hari"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Umur mestilah antara 16 dan 100." }],
["years", { min: 0, max: 60, rangeMsg: "Tahun perkhidmatan mestilah antara 0 dan 60." }],
["weekly_pay", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Bayaran pemberhentian berkanun memerlukan sekurang-kurangnya 2 tahun penuh perkhidmatan." };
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
sentenceText: fmtNum(r.weeks, 2) + " minggu gaji pada " + fmtMoney("GBP", r.capped) + " seminggu memberikan bayaran pemberhentian berkanun sebanyak " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Minggu gaji: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Paling banyak sesiapa boleh dapat: 30 minggu";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan minggu gaji daripada maksimum 30 minggu");
renderTable(ctx.breakBody, [
["Tahun bawah 22 (0.5 minggu setiap satu)", "" + r.under22],
["Tahun berumur 22 hingga 40 (1 minggu setiap satu)", "" + r.mid],
["Tahun berumur 41 atau lebih (1.5 minggu setiap satu)", "" + r.over41],
["Jumlah minggu gaji", fmtNum(r.weeks, 2)],
["Gaji mingguan digunakan (dihadkan pada £751.00)", fmtMoney("GBP", r.capped)],
["Bayaran pemberhentian berkanun (keputusan anda)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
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
sentenceText: "Pada " + fmtNum(r.salary, 2) + " dalam setiap mata wang, UK meninggalkan £" + fmtNum(r.uk, 2) + ", AS meninggalkan $" + fmtNum(r.us, 2) + ", Australia meninggalkan A$" + fmtNum(r.au, 2) + " dan Kanada meninggalkan C$" + fmtNum(r.ca, 2) + ". Ini hanyalah anggaran, bukan nasihat profesional."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Gaji bersih terbaik: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Gaji kasar: " + fmtNum(r.salary, 2) + " dalam setiap mata wang";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji bersih terbaik daripada gaji kasar");
renderTable(ctx.breakBody, [
["Gaji bersih UK", "£" + fmtNum(r.uk, 2)],
["Gaji bersih AS", "$" + fmtNum(r.us, 2)],
["Gaji bersih Australia", "A$" + fmtNum(r.au, 2)],
["Gaji bersih Kanada", "C$" + fmtNum(r.ca, 2)],
["Gaji bersih tertinggi (keputusan anda)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["sacrifice", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Amaun yang dikorbankan tidak boleh melebihi gaji." };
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
sentenceText: "Mengorbankan " + fmtMoney("AUD", r.sacrifice) + " menjimatkan " + fmtMoney("AUD", r.saved) + " dalam cukai; gaji bersih jatuh kepada " + fmtMoney("AUD", r.takeAfter) + " dan " + fmtMoney("AUD", r.superIn) + " masuk ke super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Cukai dijimatkan: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Dikorbankan: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai yang dijimatkan daripada amaun yang dikorbankan");
renderTable(ctx.breakBody, [
["Cukai ke atas gaji penuh", fmtMoney("AUD", r.taxBefore)],
["Cukai selepas pengorbanan", fmtMoney("AUD", r.taxAfter)],
["Cukai dijimatkan (keputusan anda)", fmtMoney("AUD", r.saved)],
["Gaji bersih sebelum", fmtMoney("AUD", r.takeBefore)],
["Gaji bersih selepas", fmtMoney("AUD", r.takeAfter)],
["Amaun ke dalam super (selepas cukai dana 15%)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["sacrifice", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Amaun yang dikorbankan tidak boleh melebihi gaji." };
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
sentenceText: "Mengorbankan " + fmtMoney("GBP", r.sacrifice) + " menjimatkan " + fmtMoney("GBP", r.saved) + " dalam cukai dan Insurans Nasional; gaji bersih jatuh kepada " + fmtMoney("GBP", r.takeAfter) + " dan " + fmtMoney("GBP", r.sacrifice) + " masuk ke pencen anda."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Cukai dan Insurans Nasional dijimatkan: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Dikorbankan: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan simpanan daripada amaun yang dikorbankan");
renderTable(ctx.breakBody, [
["Cukai pendapatan sebelum", fmtMoney("GBP", r.taxBefore)],
["Insurans Nasional sebelum", fmtMoney("GBP", r.niBefore)],
["Cukai pendapatan selepas", fmtMoney("GBP", r.taxAfter)],
["Insurans Nasional selepas", fmtMoney("GBP", r.niAfter)],
["Jumlah yang dijimatkan (keputusan anda)", fmtMoney("GBP", r.saved)],
["Gaji bersih selepas", fmtMoney("GBP", r.takeAfter)],
["Amaun ke dalam pencen", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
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
sentenceText: "Pada " + fmtMoney("USD", r.price) + " pembelian dalam " + r.name + " cukai jualan asas ialah " + fmtMoney("USD", r.tax) + ", jadi jumlahnya ialah " + fmtMoney("USD", r.price + r.tax) + ". Cukai daerah dan bandar mungkin menambah lagi."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Cukai jualan asas: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Harga sebelum cukai: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan cukai jualan asas daripada jumlah yang perlu dibayar");
renderTable(ctx.breakBody, [
["Harga sebelum cukai", fmtMoney("USD", r.price)],
["Kadar asas dalam " + r.name, fmtNum(r.rate, 3) + "%"],
["Cukai jualan asas (keputusan anda)", fmtMoney("USD", r.tax)],
["Jumlah yang perlu dibayar", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Kadar mestilah antara 0% dan 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Kadar mestilah antara 0% dan 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Bulan mestilah antara 1 dan 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Kedua-dua pilihan sama: $" + fmtNum(r.loanSaved, 2) + " diperoleh walau apa pun.";
if (r.loanSaved > r.savInt) return "Membayar pinjaman menang sebanyak $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Simpanan menang sebanyak $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Selama " + r.months + " bulan, membayar pinjaman menjimatkan " + fmtMoney("USD", r.loanSaved) + " dalam faedah dan simpanan memperoleh " + fmtMoney("USD", r.savInt) + " dalam faedah."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Faedah pinjaman yang dijimatkan: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Faedah simpanan diperoleh: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan pilihan yang menang daripada kedua-dua keuntungan");
renderTable(ctx.breakBody, [
["Amaun bulanan", fmtMoney("USD", r.amount)],
["Bulan yang dibandingkan", "" + r.months],
["Faedah pinjaman yang dijimatkan", fmtMoney("USD", r.loanSaved)],
["Faedah simpanan diperoleh", fmtMoney("USD", r.savInt)],
["Pemenang (keputusan anda)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["day_rate", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["night_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["night_rate", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["weekend_hours", { min: 0, rangeMsg: "Jam tidak boleh negatif." }],
["weekend_rate", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }]]);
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
sentenceText: "Gaji siang " + fmtMoney("USD", r.day) + " + gaji malam " + fmtMoney("USD", r.night) + " + gaji hujung minggu " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " bagi syif."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Gaji siang: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Gaji malam + hujung minggu: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan gaji siang daripada jumlah gaji syif");
renderTable(ctx.breakBody, [
["Gaji siang (" + fmtNum(r.v.day_hours, 2) + " jam)", fmtMoney("USD", r.day)],
["Gaji malam (" + fmtNum(r.v.night_hours, 2) + " jam)", fmtMoney("USD", r.night)],
["Gaji hujung minggu (" + fmtNum(r.v.weekend_hours, 2) + " jam)", fmtMoney("USD", r.weekend)],
["Jumlah gaji (keputusan anda)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Masa bangun itu tidak sah. Gunakan jam dan minit." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Minit untuk tertidur mestilah antara 0 dan 120." }]]);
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
sentenceText: "Untuk bangun pada " + r.wake + " selepas 5 kitaran tidur selama 90 minit, tidur pada " + r.bed[5] + ". Bagi 6 kitaran tidur pada " + r.bed[6] + ", dan bagi 4 kitaran pada " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Waktu tidur terbaik (5 kitaran, 7.5 jam): " + r.bed[5];
ctx.legendB.textContent = "6 kitaran (9 jam): " + r.bed[6] + "  |  4 kitaran (6 jam): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Bar menunjukkan 7.5 jam tidur daripada 9 jam");
renderTable(ctx.breakBody, [
["Waktu bangun", r.wake],
["Minit untuk tertidur", "" + Math.round(r.fall)],
["Waktu tidur bagi 6 kitaran (9 jam)", r.bed[6]],
["Waktu tidur bagi 5 kitaran (7.5 jam, keputusan anda)", r.bed[5]],
["Waktu tidur bagi 4 kitaran (6 jam)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Langkah mestilah antara 0 dan 100,000 sehari." }],
["weight", { min: 20, max: 300, rangeMsg: "Berat mestilah antara 20 dan 300 kg." }]]);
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
sentenceText: fmtNum(r.steps, 0) + " langkah pada " + fmtNum(r.weight, 2) + " kg membakar kira-kira " + r.kcal + " kalori. Ini hanya panduan am, bukan nasihat perubatan."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Kalori yang dibakar: " + r.kcal;
ctx.legendB.textContent = "Langkah: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan langkah daripada 10,000 langkah");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Berat badan", fmtNum(r.weight, 2) + " kg"],
["Kalori bagi 5,000 langkah", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Kalori bagi 10,000 langkah", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Kalori bagi 15,000 langkah", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Kalori yang dibakar (keputusan anda)", r.kcal + " kalori"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Itu bukan alamat IPv4 yang sah. Gunakan empat nombor dari 0 hingga 255, dipisahkan dengan titik." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Itu bukan alamat IPv4 yang sah. Gunakan empat nombor dari 0 hingga 255, dipisahkan dengan titik." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Itu bukan alamat IPv4 yang sah. Gunakan empat nombor dari 0 hingga 255, dipisahkan dengan titik." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Panjang awalan mestilah dari 0 hingga 32." }]]);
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
sentenceText: "Rangkaian " + ipText(r.network) + ", siaran " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " hos yang boleh digunakan."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Rangkaian: " + ipText(r.network);
ctx.legendB.textContent = "Siaran: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Bar menunjukkan panjang awalan daripada 32 bit");
renderTable(ctx.breakBody, [
["Alamat diberikan", r.ip],
["Topeng subnet", ipText(r.mask)],
["Alamat rangkaian (keputusan anda)", ipText(r.network) + "/" + r.prefix],
["Alamat siaran", ipText(r.broadcast)],
["Hos pertama yang boleh digunakan", ipText(r.first)],
["Hos terakhir yang boleh digunakan", ipText(r.last)],
["Hos yang boleh digunakan", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Amaun tidak boleh negatif." }],
["tile_length", { min: 0, rangeMsg: "Panjang mestilah melebihi sifar." }],
["tile_width", { min: 0, rangeMsg: "Panjang mestilah melebihi sifar." }],
["waste", { min: 0, max: 100, rangeMsg: "Lebihan mestilah antara 0% dan 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " jubin"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Bagi " + fmtNum(r.area, 2) + " m² yang anda perlukan " + r.tiles + " jubin, iaitu " + r.boxes + " kotak berisi 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Jubin diperlukan: " + r.tiles;
ctx.legendB.textContent = "Kotak berisi 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan jubin yang diperlukan daripada 500 jubin");
renderTable(ctx.breakBody, [
["Luas lantai", fmtNum(r.area, 2) + " m²"],
["Luas satu jubin", fmtNum(r.tileArea, 4) + " m²"],
["Jubin tanpa lebihan", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Jubin diperlukan (keputusan anda)", "" + r.tiles],
["Kotak berisi 10 diperlukan", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Berat mestilah antara 20 dan 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktiviti mestilah antara 0 dan 5 jam sehari." }]]);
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
sentenceText: "Pada " + fmtNum(r.weight, 2) + " kg dengan " + fmtNum(r.activity, 2) + " jam aktif, sasarkan " + fmtNum(r.litres, 1) + " liter air sehari. Ini hanya panduan am, bukan nasihat perubatan."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Pengambilan harian: " + fmtNum(r.litres, 1) + " liter";
ctx.legendB.textContent = "Panduan: kira-kira 4 liter sehari paling banyak";
ctx.bar.setAttribute("aria-label", "Bar menunjukkan pengambilan harian daripada 4 liter");
renderTable(ctx.breakBody, [
["Amaun asas (35 ml sekilogram)", fmtNum(r.base, 2) + " liter"],
["Tambahan bagi aktiviti (400 ml sejam)", fmtNum(r.extra, 2) + " liter"],
["Pengambilan air harian (keputusan anda)", fmtNum(r.litres, 1) + " liter"],
["Dalam mililiter", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Cuti tidak boleh negatif." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Tarikh mula adalah selepas tarikh akhir." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Cuti tidak boleh melebihi hari perniagaan dalam julat." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " hari bekerja" : " hari bekerja"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Dari " + fmtDate(r.start) + " kepada " + fmtDate(r.end) + " terdapat " + r.business + " " + pluralWord(r.business, "hari perniagaan", "hari perniagaan") + ", dan dengan " + r.holidays + " " + pluralWord(r.holidays, "cuti umum", "cuti umum") + " ditolak terdapat " + r.working + " " + pluralWord(r.working, "hari bekerja", "hari bekerja") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Hari bekerja: " + r.working;
ctx.legendB.textContent = "Hari perniagaan sebelum cuti: " + r.business;
ctx.bar.setAttribute("aria-label", "Bar menunjukkan hari bekerja daripada hari perniagaan");
renderTable(ctx.breakBody, [
["Tarikh mula", fmtDate(r.start)],
["Tarikh akhir", fmtDate(r.end)],
["Jumlah hari (kedua-dua hujung dikira)", "" + r.total],
["Hari hujung minggu", "" + r.weekend],
["Hari perniagaan", "" + r.business],
["Cuti umum", "" + r.holidays],
["Hari bekerja (keputusan anda)", "" + r.working]
]);
}
};


/* Localised date names for the v3 engines in this file: the shared
   fmtDate()/fmtDateLong() use English month names, while this language writes
   dates with its own month names (same convention as the v2 conception block).
   The engines below keep their logic unchanged and resolve fmtDate/fmtDateLong
   to these localised versions inside this block only. */
(function () {
  var MONTH_NAMES_L = ["Januari", "Februari", "Mac", "April", "Mei", "Jun", "Julai", "Ogos", "September", "Oktober", "November", "Disember"];
  function fmtDate(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }
  function fmtDateLong(d) { return d.getUTCDate() + " " + MONTH_NAMES_L[d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Umur anjing (tahun)", min: 0, allowZero: false, max: 30 }
        ], "Taip umur anjing anda dalam tahun dan setara tahun manusianya muncul di sini — tiada butang untuk ditekan.");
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
          ? "Mengikut formula logaritma, " + fmtSci(r.age) + " tahun adalah kira-kira " + fmtNum(r.log, 0) + " dalam tahun manusia. Jadual saiz memberikan " + fmtNum(r.table, 0) + " untuk " + r.size + " anjing. Peraturan lama “darab 7” akan mengatakan " + fmtNum(r.myth, 0) + " — ia mitos, kerana anjing melalui dua tahun pertama dengan pantas kemudian menua jauh lebih perlahan."
          : "Anak anjing berumur " + fmtSci(r.age) + " tahun adalah kira-kira " + fmtNum(r.table, 0) + " dalam tahun manusia pada jadual saiz (tahun pertama hayat anjing adalah kira-kira 15 tahun manusia). Formula logaritma hanya terpakai dari umur 1 tahun ke atas. Peraturan lama “darab 7” akan mengatakan " + fmtNum(r.myth, 0) + " — ia mitos, kerana anjing matang jauh lebih cepat pada peringkat awal.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " tahun manusia",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Tahun manusia: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Tahun anjing: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + fmtNum(r.value, 0) + " tahun manusia pada skala kepada 100");
        var rows = [
          ["Umur anjing", fmtSci(r.age) + pluralWord(r.age, " tahun", " tahun")],
          ["Tahun manusia, formula logaritma (hasil anda)", r.log !== null ? fmtNum(r.log, 0) : "Terpakai dari umur 1 tahun ke atas"],
          ["Tahun manusia, jadual saiz — anjing kecil", fmtNum(r.small, 0)],
          ["Tahun manusia, jadual saiz — anjing sederhana", fmtNum(r.medium, 0)],
          ["Tahun manusia, jadual saiz — anjing besar", fmtNum(r.large, 0)],
          ["Peraturan 7 tahun lama (mitos)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Pilih tarikh di atas dan fasa bulan untuk malam itu muncul di sini — tiada butang untuk ditekan." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Tarikh itu tidak dapat dibaca. Sila pilih tarikh semula." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Bulan Baru", "Sabit Membesar", "Suku Pertama", "Cembung Membesar", "Bulan Penuh", "Cembung Mengecil", "Suku Terakhir", "Sabit Mengecil"];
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
          sentenceText: "Pada " + fmtDateLong(r.date) + " bulan ialah " + r.name + ", " + fmtNum(r.age, 1) + " hari dalam kitaran 29.53 harinya dan " + fmtNum(r.illum, 0) + "% diterangi. Bulan baru seterusnya ialah " + fmtDateLong(r.nextNew) + " dan bulan penuh seterusnya ialah " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Diterangi matahari: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Umur bulan: " + fmtNum(r.age, 1) + " hari";
        ctx.bar.setAttribute("aria-label", "Bar menunjukkan " + fmtNum(r.illum, 0) + " peratus bulan yang diterangi");
        renderTable(ctx.breakBody, [
          ["Fasa bulan (hasil anda)", r.name],
          ["Pencahayaan", fmtNum(r.illum, 1) + "%"],
          ["Umur bulan", fmtNum(r.age, 1) + " hari"],
          ["Bulan baru seterusnya", fmtDateLong(r.nextNew)],
          ["Bulan penuh seterusnya", fmtDateLong(r.nextFull)],
          ["Tarikh disemak", fmtDateLong(r.date)]
        ]);
      }
    };

})();
