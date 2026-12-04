ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Başlangıç tarihi bitiş tarihinden sonra." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + " iş günü"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Başlangıç: " + fmtDate(r.start) + " " + fmtDate(r.end) + " var: " + r.total + " toplam gün, " + r.weekend + " hafta sonu günü; kalan " + r.business + " iş günleri."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "İş günleri: " + r.business;
ctx.legendB.textContent = "Hafta sonu günleri: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Toplam gün üzerinden iş günlerini gösteren çubuk");
renderTable(ctx.breakBody, [
["Başlangıç tarihi", fmtDate(r.start)],
["Bitiş tarihi", fmtDate(r.end)],
["Toplam günler (her iki uç dahil)", "" + r.total],
["Hafta sonu günleri", "" + r.weekend],
["İş günleri (sonucunuz)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Uzunluklar sıfırdan büyük olmalıdır." }],
["width", { min: 0, rangeMsg: "Uzunluklar sıfırdan büyük olmalıdır." }],
["depth", { min: 0, rangeMsg: "Uzunluklar sıfırdan büyük olmalıdır." }],
["waste", { min: 0, max: 100, rangeMsg: "Fire %0 ile %100 arasında olmalıdır." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Uzunluklar sıfırdan büyük olmalıdır." };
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
sentenceText: "Döşeme ihtiyacı: " + fmtNum(r.withWaste, 2) + " m³ beton (fire dahil), yani " + r.bags + " 25 kg'lik torba ve ağırlığı " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Sipariş edilecek hacim: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Firesiz hacim: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "5 metreküp üzerinden sipariş edilecek hacmi gösteren çubuk");
renderTable(ctx.breakBody, [
["Firesiz hacim", fmtNum(r.vol, 2) + " m³"],
["Fireli hacim (sonucunuz)", fmtNum(r.withWaste, 2) + " m³"],
["25 kg torba gerekli", "" + r.bags],
["Betonun ağırlığı", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Bu tarih geçerli değil. Tarih seçiciyi kullanın." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "Hedef tarih geçmişte." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " gün, " + r.hours + " saat, " + r.minutes + " dakika, " + r.seconds + " saniye";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Kadar: " + fmtDate(r.target) + " var: " + r.days + " gün, " + r.hours + " saat, " + r.minutes + " dakika ve " + r.seconds + " saniye kaldı. Sayıyı güncellemek için sayfayı yenileyin."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Kalan günler: " + r.days;
ctx.legendB.textContent = "Hedef tarih: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Bir yıl üzerinden kalan günleri gösteren çubuk");
renderTable(ctx.breakBody, [
["Hedef tarih", fmtDate(r.target)],
["Kalan günler", "" + r.days],
["Kalan haftalar", fmtNum(r.days / 7, 2)],
["Toplam kalan saatler", fmtNum(r.days * 24 + r.hours, 0)],
["Kalan süre (sonucunuz)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Oranlar %0 ile %100 arasında olmalıdır." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Oranlar %0 ile %100 arasında olmalıdır." }],
["term", { min: 1, max: 50, rangeMsg: "Vade 1 ile 50 yıl arasında olmalıdır." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "İki kredi de aynı maliyete sahip: $" + fmtNum(r.fixedTotal, 2) + " toplam.";
if (r.fixedTotal < r.varTotal) return "Sabit daha ucuz: $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Değişken daha ucuz: $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sabit maliyetler " + fmtMoney("USD", r.fixedTotal) + " toplam ve değişken maliyetler " + fmtMoney("USD", r.varTotal) + " toplam, " + r.months + " ay; değişken oran hiç değişmezse."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Sabit toplam: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Değişken toplam: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Daha pahalı toplam üzerinden daha ucuz toplamı gösteren çubuk");
renderTable(ctx.breakBody, [
["Sabit aylık ödeme", fmtMoney("USD", r.fixedPay)],
["Değişken aylık ödeme", fmtMoney("USD", r.varPay)],
["Sabit toplam maliyet", fmtMoney("USD", r.fixedTotal)],
["Değişken toplam maliyet", fmtMoney("USD", r.varTotal)],
["Fark (sonucunuz)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["costs", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["hours", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return "Saatte " + fmtMoney("USD", r.rate); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Karşılamak için: " + fmtMoney("USD", r.total) + " " + fmtNum(r.hours, 2) + " faturalandırılabilir saat, ücret " + fmtMoney("USD", r.rate) + " saatte."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Hedef gelir: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "İş maliyetleri: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Karşılanacak yıllık toplam üzerinden hedef geliri gösteren çubuk");
renderTable(ctx.breakBody, [
["Hedef yıllık gelir", fmtMoney("USD", r.salary)],
["Yıllık iş maliyetleri", fmtMoney("USD", r.costs)],
["Karşılanacak yıllık toplam", fmtMoney("USD", r.total)],
["Faturalandırılabilir saatler", fmtNum(r.hours, 2)],
["Saatlik ücret (sonucunuz)", fmtMoney("USD", r.rate) + " saatte"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["rate", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "Ödeme tarihi vade tarihinden önce; bu yüzden gecikme faizi borçlanılmaz." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " fatura " + fmtNum(r.rate, 2) + "% yılda, ödenen " + r.days + " gün geç, borçlu: " + fmtMoney("USD", r.interest) + " faiz."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Geciken günler: " + r.days;
ctx.legendB.textContent = "Faiz: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bir yıl üzerinden geciken günleri gösteren çubuk");
renderTable(ctx.breakBody, [
["Fatura tutarı", fmtMoney("USD", r.amount)],
["Yıllık faiz oranı", fmtNum(r.rate, 2) + "%"],
["Geciken günler", "" + r.days],
["Borçlanılan faiz (sonucunuz)", fmtMoney("USD", r.interest)],
["Ödenecek toplam (fatura + faiz)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["a_bonus", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["a_benefits", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["b_salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["b_bonus", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["b_benefits", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Her iki teklif de eşittir: her biri $" + fmtNum(r.aTotal, 2) + ".";
if (r.aTotal > r.bTotal) return "A Teklifi $" + fmtNum(r.aTotal - r.bTotal, 2) + " daha iyidir";
return "B Teklifi $" + fmtNum(r.bTotal - r.aTotal, 2) + " daha iyidir";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A teklifi değeri: $" + fmtNum(r.aTotal, 2) + " yılda ve B teklifi $ değerindedir" + fmtNum(r.bTotal, 2) + " yılda."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "A teklifi toplamı: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "B teklifi toplamı: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "İki toplam üzerinden daha iyi teklifi gösteren çubuk");
renderTable(ctx.breakBody, [
["A teklifi: maaş", fmtMoney("USD", r.a.a_salary)],
["A teklifi: prim + yan haklar", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["A teklifi toplamı (sonucunuz)", fmtMoney("USD", r.aTotal)],
["B teklifi: maaş", fmtMoney("USD", r.b.b_salary)],
["B teklifi: prim + yan haklar", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["B teklifi toplamı", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["rate", { min: 0, max: 100, rangeMsg: "Oranlar %0 ile %100 arasında olmalıdır." }],
["term", { min: 1, max: 50, rangeMsg: "Vade 1 ile 50 yıl arasında olmalıdır." }],
["extra", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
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
sentenceText: "Ödeme: " + fmtMoney("USD", r.extra) + " ayda fazladan, tasarruf sağlar: " + fmtMoney("USD", r.saved) + " faiz ve krediyi bitirir " + r.monthsSaved + " ay erken."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Tasarruf edilen faiz: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Ek ödeme olmadan faiz: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Ek ödeme olmadan faiz üzerinden tasarruf edilen faizi gösteren çubuk");
renderTable(ctx.breakBody, [
["Normal aylık ödeme", fmtMoney("USD", r.basePay)],
["Ek ödeme olmadan aylar", "" + r.baseMonths],
["Ek ödeme olmadan faiz", fmtMoney("USD", r.baseInterest)],
["Ek ödemelerle aylar", "" + r.newMonths],
["Ek ödemelerle faiz", fmtMoney("USD", r.newInterest)],
["Tasarruf edilen faiz (sonucunuz)", fmtMoney("USD", r.saved)],
["Tasarruf edilen aylar", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["hours", { min: 0, max: 168, rangeMsg: "Haftadaki saatler 0 ile 168 arasında olmalıdır." }]]);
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
sent = "Avustralya'da, " + fmtNum(r.otHours, 2) + " fazla mesai saati öder " + fmtMoney("USD", r.pay) + ": ilk " + fmtNum(first2, 2) + " saat, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") ve diğer " + fmtNum(rest, 2) + " saat, " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Avustralya'da, " + fmtNum(r.otHours, 2) + " fazla mesai saati, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") öder " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "ABD'de, " + fmtNum(r.otHours, 2) + " fazla mesai saati, " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") öder " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Fazla mesai saatleri: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Normal saatler: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Çalışılan saatler üzerinden fazla mesai saatlerini gösteren çubuk");
renderTable(ctx.breakBody, [
["Saatlik ücret", fmtMoney("USD", r.rate)],
["Fazla mesai oranı", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Çalışılan toplam saatler", fmtNum(r.hours, 2)],
["Normal saatler", fmtNum(r.ordinary, 2)],
["Fazla mesai saatleri", fmtNum(r.otHours, 2)],
["Fazla mesai ücreti (sonucunuz)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["coats", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["coverage", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["waste", { min: 0, max: 100, rangeMsg: "Fire %0 ile %100 arasında olmalıdır." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litre"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "İçin " + fmtNum(r.area, 2) + " m², " + fmtNum(r.coats, 2) + " ihtiyacınız olan kat " + fmtNum(r.litres, 2) + " litre boya, yani " + r.tins + " 5 litrelik kutular."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Gerekli boya: " + fmtNum(r.litres, 2) + " litre";
ctx.legendB.textContent = "5 litrelik kutular: " + r.tins;
ctx.bar.setAttribute("aria-label", "20 litre üzerinden gereken litreyi gösteren çubuk");
renderTable(ctx.breakBody, [
["Duvar alanı", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Bir kat için boya", fmtNum(r.perCoat, 2) + " litre"],
["Gerekli boya (sonucunuz)", fmtNum(r.litres, 2) + " litre"],
["5 litrelik kutu gerekli", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["weeks", { min: 0, max: 52, rangeMsg: "İzin haftaları 0 ile 52 arasında olmalıdır." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Ücret oranı %100'den fazla olamaz." }]]);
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
sentenceText: "Haftalık ücret " + fmtMoney("USD", r.weekly) + " " + fmtNum(r.weeks, 2) + " hafta, " + fmtNum(r.payRate, 2) + "% verir " + fmtMoney("USD", r.total) + " izin için."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "İzin ücreti: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Yıllık maaş: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Yıllık maaş üzerinden izin ücretini gösteren çubuk");
renderTable(ctx.breakBody, [
["Yıllık maaş", fmtMoney("USD", r.salary)],
["Haftalık ücret", fmtMoney("USD", r.weekly)],
["İzin haftaları", fmtNum(r.weeks, 2)],
["Ücret oranı", fmtNum(r.payRate, 2) + "%"],
["Toplam izin ücreti (sonucunuz)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Bu şifre 128 karakterden uzun; burada kontrol edilemez." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Çok zayıf" : (entropy < 36 ? "Zayıf" : (entropy < 60 ? "Orta" : (entropy < 80 ? "Güçlü" : "Çok güçlü")));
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
sentenceText: "Bu şifre " + r.band + " " + r.bits + " bit entropi. Yalnızca tarayıcınızda kontrol edildi ve hiçbir yere gönderilmedi."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Güç: " + r.band + " (" + r.bits + " bit)";
ctx.legendB.textContent = "Uzunluk: " + r.length + " karakter";
ctx.bar.setAttribute("aria-label", "128 bit üzerinden entropiyi gösteren çubuk");
renderTable(ctx.breakBody, [
["Şifre uzunluğu", "" + r.length + " karakter"],
["Küçük harfler (a-z)", r.hasLower ? "Evet (+26)" : "No"],
["Büyük harfler (A-Z)", r.hasUpper ? "Evet (+26)" : "No"],
["Rakamlar (0-9)", r.hasDigit ? "Evet (+10)" : "No"],
["Symbols", r.hasSymbol ? "Evet (+33)" : "No"],
["Karakter seti boyutu", "" + r.pool],
["Entropi (sonucunuz)", r.bits + " bit"],
["Tahmini kırma süresi", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Son adet döneminin ilk günü gelecekte olamaz." };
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
sentenceText: "Tahmini doğum tarihi " + fmtDate(r.due) + ", son adet döneminin ilk gününden 280 gün sonra. Bu yalnızca bir tahmindir, tıbbi tavsiye değildir."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Tahmini doğum tarihi: " + fmtDate(r.due);
ctx.legendB.textContent = "Son adet döneminin ilk günü: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "40 hafta üzerinden geçen haftaları gösteren çubuk");
renderTable(ctx.breakBody, [
["Son adet döneminin ilk günü", fmtDate(r.lmp)],
["12 haftalık tarama (yaklaşık)", fmtDate(r.scan12)],
["20 haftalık tarama (yaklaşık)", fmtDate(r.scan20)],
["İlk trimester biter (13 hafta, 6 gün)", fmtDate(r.t1end)],
["İkinci trimester biter (27 hafta, 6 gün)", fmtDate(r.t2end)],
["Tam süre (37 hafta)", fmtDate(r.fullTerm)],
["Tahmini doğum tarihi (sonucunuz)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["worked", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["year_days", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Çalışılan günler, yıldaki çalışma günlerinden fazla olamaz." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " gün"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.worked, 2) + " " + fmtNum(r.yearDays, 2) + " iş günü tamamlandı; kazandınız: " + fmtNum(r.earned, 2) + " gün " + fmtNum(r.allowance, 2) + "-günlük ödenek."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Kazanılan günler: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Kazanılacak günler: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Yıllık izin üzerinden kazanılan günleri gösteren çubuk");
renderTable(ctx.breakBody, [
["Yıllık ödenek", fmtNum(r.allowance, 2) + " gün"],
["Tamamlanan çalışma günleri", fmtNum(r.worked, 2)],
["Yıldaki çalışma günleri", fmtNum(r.yearDays, 2)],
["Kazanılan günler (sonucunuz)", fmtNum(r.earned, 2) + " gün"],
["Kazanılacak günler", fmtNum(r.allowance - r.earned, 2) + " gün"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "Yaş 16 ile 100 arasında olmalıdır." }],
["years", { min: 0, max: 60, rangeMsg: "Hizmet yılları 0 ile 60 arasında olmalıdır." }],
["weekly_pay", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "Yasal işten çıkarma tazminatı en az 2 tam yıl hizmet gerektirir." };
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
sentenceText: fmtNum(r.weeks, 2) + " haftalık ücret, " + fmtMoney("GBP", r.capped) + " hafta, yasal işten çıkarma tazminatı verir: " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Ücret haftaları: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Herkesin alabileceği en fazla: 30 hafta";
ctx.bar.setAttribute("aria-label", "30 haftalık azami süre üzerinden ücret haftalarını gösteren çubuk");
renderTable(ctx.breakBody, [
["22 yaş altı yıllar (her biri 0.5 hafta)", "" + r.under22],
["22 ile 40 yaş arası yıllar (her biri 1 hafta)", "" + r.mid],
["41 yaş ve üzeri yıllar (her biri 1.5 hafta)", "" + r.over41],
["Toplam ücret haftaları", fmtNum(r.weeks, 2)],
["Kullanılan haftalık ücret (£751.00 ile sınırlı)", fmtMoney("GBP", r.capped)],
["Yasal işten çıkarma tazminatı (sonucunuz)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Birleşik Krallık", "£", uk], ["ABD", "$", us], ["Avustralya", "A$", au], ["Kanada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.salary, 2) + " her para biriminde, BK £ bırakır" + fmtNum(r.uk, 2) + ", ABD $ bırakır" + fmtNum(r.us, 2) + ", Avustralya A$ bırakır" + fmtNum(r.au, 2) + " ve Kanada C$ bırakır" + fmtNum(r.ca, 2) + ". Bu yalnızca bir tahmindir, profesyonel tavsiye değildir."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "En iyi eve götürülen: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Brüt maaş: " + fmtNum(r.salary, 2) + " her para biriminde";
ctx.bar.setAttribute("aria-label", "Brüt maaş üzerinden en iyi eve götürülen ücreti gösteren çubuk");
renderTable(ctx.breakBody, [
["BK eve götürülen ücret", "£" + fmtNum(r.uk, 2)],
["ABD eve götürülen ücret", "$" + fmtNum(r.us, 2)],
["Avustralya eve götürülen ücret", "A$" + fmtNum(r.au, 2)],
["Kanada eve götürülen ücret", "C$" + fmtNum(r.ca, 2)],
["En yüksek eve götürülen (sonucunuz)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["sacrifice", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Fedakârlık yapılan tutar maaştan fazla olamaz." };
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
sentenceText: "Fedakârlık: " + fmtMoney("AUD", r.sacrifice) + " tasarruf sağlar: " + fmtMoney("AUD", r.saved) + " vergi; eve götürülen ücret düşer: " + fmtMoney("AUD", r.takeAfter) + " ve " + fmtMoney("AUD", r.superIn) + " emeklilik fonuna gider."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Tasarruf edilen vergi: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Fedakârlık yapılan: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Fedakârlık yapılan tutar üzerinden tasarruf edilen vergiyi gösteren çubuk");
renderTable(ctx.breakBody, [
["Tam maaş üzerinden vergi", fmtMoney("AUD", r.taxBefore)],
["Fedakârlık sonrası vergi", fmtMoney("AUD", r.taxAfter)],
["Tasarruf edilen vergi (sonucunuz)", fmtMoney("AUD", r.saved)],
["Önceki eve götürülen ücret", fmtMoney("AUD", r.takeBefore)],
["Sonraki eve götürülen ücret", fmtMoney("AUD", r.takeAfter)],
["Emeklilik fonuna yatırılan tutar (%15 fon vergisi sonrası)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["sacrifice", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Fedakârlık yapılan tutar maaştan fazla olamaz." };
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
sentenceText: "Fedakârlık: " + fmtMoney("GBP", r.sacrifice) + " tasarruf sağlar: " + fmtMoney("GBP", r.saved) + " vergi ve Ulusal Sigorta; eve götürülen ücret düşer: " + fmtMoney("GBP", r.takeAfter) + " ve " + fmtMoney("GBP", r.sacrifice) + " emeklilik fonunuza gider."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Tasarruf edilen vergi ve Ulusal Sigorta: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Fedakârlık yapılan: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Fedakârlık yapılan tutar üzerinden birikimi gösteren çubuk");
renderTable(ctx.breakBody, [
["Önceki gelir vergisi", fmtMoney("GBP", r.taxBefore)],
["Önceki Ulusal Sigorta", fmtMoney("GBP", r.niBefore)],
["Sonraki gelir vergisi", fmtMoney("GBP", r.taxAfter)],
["Sonraki Ulusal Sigorta", fmtMoney("GBP", r.niAfter)],
["Tasarruf edilen toplam (sonucunuz)", fmtMoney("GBP", r.saved)],
["Sonraki eve götürülen ücret", fmtMoney("GBP", r.takeAfter)],
["Emekliliğe yatırılan tutar", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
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
sentenceText: fmtMoney("USD", r.price) + " satın alma: " + r.name + " temel satış vergisi " + fmtMoney("USD", r.tax) + ", bu yüzden toplam " + fmtMoney("USD", r.price + r.tax) + ". İlçe ve şehir vergisi daha fazlasını ekleyebilir."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Temel satış vergisi: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Vergi öncesi fiyat: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Ödenecek toplam üzerinden temel satış vergisini gösteren çubuk");
renderTable(ctx.breakBody, [
["Vergi öncesi fiyat", fmtMoney("USD", r.price)],
["Temel oran: " + r.name, fmtNum(r.rate, 3) + "%"],
["Temel satış vergisi (sonucunuz)", fmtMoney("USD", r.tax)],
["Ödenecek toplam", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Oranlar %0 ile %100 arasında olmalıdır." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Oranlar %0 ile %100 arasında olmalıdır." }],
["months", { min: 1, max: 600, rangeMsg: "Aylar 1 ile 600 arasında olmalıdır." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "İki seçim de eşit: $" + fmtNum(r.loanSaved, 2) + " her halükarda kazanılır.";
if (r.loanSaved > r.savInt) return "Krediyi ödemek $" + fmtNum(r.loanSaved - r.savInt, 2) + " ile kazanır";
return "Tasarruf $" + fmtNum(r.savInt - r.loanSaved, 2) + " ile kazanır";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: r.months + " ay; krediyi ödemek tasarruf sağlar: " + fmtMoney("USD", r.loanSaved) + " faiz ve birikim kazandırır " + fmtMoney("USD", r.savInt) + " faiz."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Tasarruf edilen kredi faizi: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Kazanılan birikim faizi: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "İki kazanç üzerinden kazanan seçimi gösteren çubuk");
renderTable(ctx.breakBody, [
["Aylık tutar", fmtMoney("USD", r.amount)],
["Karşılaştırılan aylar", "" + r.months],
["Tasarruf edilen kredi faizi", fmtMoney("USD", r.loanSaved)],
["Kazanılan birikim faizi", fmtMoney("USD", r.savInt)],
["Kazanan (sonucunuz)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Saatler negatif olamaz." }],
["day_rate", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["night_hours", { min: 0, rangeMsg: "Saatler negatif olamaz." }],
["night_rate", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["weekend_hours", { min: 0, rangeMsg: "Saatler negatif olamaz." }],
["weekend_rate", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }]]);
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
sentenceText: "Gündüz ücreti " + fmtMoney("USD", r.day) + " + gece ücreti " + fmtMoney("USD", r.night) + " + hafta sonu ücreti " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " vardiya için."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Gündüz ücreti: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Gece + hafta sonu ücreti: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Toplam vardiya ücreti üzerinden gündüz ücretini gösteren çubuk");
renderTable(ctx.breakBody, [
["Gündüz ücreti (" + fmtNum(r.v.day_hours, 2) + " saat)", fmtMoney("USD", r.day)],
["Gece ücreti (" + fmtNum(r.v.night_hours, 2) + " saat)", fmtMoney("USD", r.night)],
["Hafta sonu ücreti (" + fmtNum(r.v.weekend_hours, 2) + " saat)", fmtMoney("USD", r.weekend)],
["Toplam ücret (sonucunuz)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Bu uyanma saati geçerli değil. Saat ve dakika kullanın." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Uykuya dalma dakikası 0 ile 120 arasında olmalıdır." }]]);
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
sentenceText: "Uyanmak için: " + r.wake + " 90 dakikalık 5 uyku döngüsü sonrası, uyuyun: " + r.bed[5] + ". 6 döngü için uyuyun: " + r.bed[6] + ", ve 4 döngü için " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "En iyi yatma saati (5 döngü, 7.5 saat): " + r.bed[5];
ctx.legendB.textContent = "6 döngü (9 saat): " + r.bed[6] + "  |  4 döngü (6 saat): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "9 saat üzerinden 7.5 saat uyku gösteren çubuk");
renderTable(ctx.breakBody, [
["Uyanma saati", r.wake],
["Uykuya dalma dakikası", "" + Math.round(r.fall)],
["6 döngü için yatma saati (9 saat)", r.bed[6]],
["5 döngü için yatma saati (7.5 saat, sonucunuz)", r.bed[5]],
["4 döngü için yatma saati (6 saat)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Adımlar günde 0 ile 100,000 arasında olmalıdır." }],
["weight", { min: 20, max: 300, rangeMsg: "Ağırlık 20 ile 300 kg arasında olmalıdır." }]]);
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
sentenceText: fmtNum(r.steps, 0) + " adım, " + fmtNum(r.weight, 2) + " kg yaklaşık yakar " + r.kcal + " kalori. Bu yalnızca genel bir rehberdir, tıbbi tavsiye değildir."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Yakılan kalori: " + r.kcal;
ctx.legendB.textContent = "Adımlar: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "10,000 adım üzerinden adımları gösteren çubuk");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Vücut ağırlığı", fmtNum(r.weight, 2) + " kg"],
["5,000 adım için kalori", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000 adım için kalori", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000 adım için kalori", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Yakılan kalori (sonucunuz)", r.kcal + " kalori"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Bu geçerli bir IPv4 adresi değil. Noktalarla ayrılmış, 0 ile 255 arasında dört sayı kullanın." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Bu geçerli bir IPv4 adresi değil. Noktalarla ayrılmış, 0 ile 255 arasında dört sayı kullanın." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Bu geçerli bir IPv4 adresi değil. Noktalarla ayrılmış, 0 ile 255 arasında dört sayı kullanın." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "Önek uzunluğu 0 ile 32 arasında olmalıdır." }]]);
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
sentenceText: "Ağ " + ipText(r.network) + ", yayın " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " kullanılabilir ana makine."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Ağ: " + ipText(r.network);
ctx.legendB.textContent = "Yayın: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "32 bit üzerinden önek uzunluğunu gösteren çubuk");
renderTable(ctx.breakBody, [
["Verilen adres", r.ip],
["Alt ağ maskesi", ipText(r.mask)],
["Ağ adresi (sonucunuz)", ipText(r.network) + "/" + r.prefix],
["Yayın adresi", ipText(r.broadcast)],
["İlk kullanılabilir ana makine", ipText(r.first)],
["Son kullanılabilir ana makine", ipText(r.last)],
["Kullanılabilir ana makineler", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Tutarlar negatif olamaz." }],
["tile_length", { min: 0, rangeMsg: "Uzunluklar sıfırdan büyük olmalıdır." }],
["tile_width", { min: 0, rangeMsg: "Uzunluklar sıfırdan büyük olmalıdır." }],
["waste", { min: 0, max: 100, rangeMsg: "Fire %0 ile %100 arasında olmalıdır." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " fayans"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "İçin " + fmtNum(r.area, 2) + " m²; ihtiyacınız: " + r.tiles + " fayans, yani " + r.boxes + " 10'luk kutular."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Gerekli fayans: " + r.tiles;
ctx.legendB.textContent = "10'luk kutular: " + r.boxes;
ctx.bar.setAttribute("aria-label", "500 fayans üzerinden gereken fayansı gösteren çubuk");
renderTable(ctx.breakBody, [
["Zemin alanı", fmtNum(r.area, 2) + " m²"],
["Bir fayansın alanı", fmtNum(r.tileArea, 4) + " m²"],
["Firesiz fayans", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Gerekli fayans (sonucunuz)", "" + r.tiles],
["10'luk kutu gerekli", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Ağırlık 20 ile 300 kg arasında olmalıdır." }],
["activity", { min: 0, max: 5, rangeMsg: "Aktivite günde 0 ile 5 saat arasında olmalıdır." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litre"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Saat " + fmtNum(r.weight, 2) + " kg, " + fmtNum(r.activity, 2) + " aktif saat, hedefleyin " + fmtNum(r.litres, 1) + " litre su. Bu yalnızca genel bir rehberdir, tıbbi tavsiye değildir."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Günlük alım: " + fmtNum(r.litres, 1) + " litre";
ctx.legendB.textContent = "Rehber: günde en fazla yaklaşık 4 litre";
ctx.bar.setAttribute("aria-label", "4 litre üzerinden günlük alımı gösteren çubuk");
renderTable(ctx.breakBody, [
["Temel tutar (kg başına 35 ml)", fmtNum(r.base, 2) + " litre"],
["Aktivite için ek (saatte 400 ml)", fmtNum(r.extra, 2) + " litre"],
["Günlük su alımı (sonucunuz)", fmtNum(r.litres, 1) + " litre"],
["Mililitre olarak", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Tatiller negatif olamaz." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "Başlangıç tarihi bitiş tarihinden sonra." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Tatiller, aralıktaki iş günlerinden fazla olamaz." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + " çalışma günü"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Başlangıç: " + fmtDate(r.start) + " " + fmtDate(r.end) + " var: " + r.business + " " + pluralWord(r.business, "iş günü", "iş günleri") + ", ve " + r.holidays + " " + pluralWord(r.holidays, "resmi tatil", "resmi tatiller") + " çıkarıldıktan sonra kalan " + r.working + " " + pluralWord(r.working, "iş günü", "iş günleri") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Çalışma günleri: " + r.working;
ctx.legendB.textContent = "Tatillerden önceki iş günleri: " + r.business;
ctx.bar.setAttribute("aria-label", "İş günleri üzerinden çalışma günlerini gösteren çubuk");
renderTable(ctx.breakBody, [
["Başlangıç tarihi", fmtDate(r.start)],
["Bitiş tarihi", fmtDate(r.end)],
["Toplam günler (her iki uç dahil)", "" + r.total],
["Hafta sonu günleri", "" + r.weekend],
["İş günleri", "" + r.business],
["Resmi tatiller", "" + r.holidays],
["Çalışma günleri (sonucunuz)", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Köpeğin yaşı (yıllar)", min: 0, allowZero: false, max: 30 }
        ], "Köpeğinizin yaşını yıllar halinde yazın; insan yılları eşdeğeri burada görünür — basılacak düğme yok.");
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
          ? "Logaritmik formüle göre bir " + fmtSci(r.age) + "-yaşındaki köpek yaklaşık " + fmtNum(r.log, 0) + " insan yıllarında. Boyut tablosu şunu verir " + fmtNum(r.table, 0) + " için bir " + r.size + " köpek. Eski “7 ile çarp” kuralı şunu derdi " + fmtNum(r.myth, 0) + " — bu bir efsanedir, çünkü köpekler ilk iki yıllarını hızla geçer ve sonra çok daha yavaş yaşlanır."
          : "Şu yaşta bir yavru " + fmtSci(r.age) + " yıl yaklaşık şudur " + fmtNum(r.table, 0) + " boyut tablosunda insan yıllarında (bir köpeğin hayatının ilk yılı kabaca 15 insan yılıdır). Logaritmik formül yalnızca 1 yaşından itibaren uygulanır. Eski “7 ile çarp” kuralı şunu derdi " + fmtNum(r.myth, 0) + " — bu bir efsanedir, çünkü köpekler erken dönemde ondan çok daha hızlı olgunlaşır.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " insan yılları",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "İnsan yılları: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Köpek yılları: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Şunu gösteren çubuk " + fmtNum(r.value, 0) + " 100 ölçeğinde insan yılları");
        var rows = [
          ["Köpeğin yaşı", fmtSci(r.age) + pluralWord(r.age, " yıl", " years")],
          ["İnsan yılları, logaritmik formül (sonucunuz)", r.log !== null ? fmtNum(r.log, 0) : "1 yaşından itibaren uygulanır"],
          ["İnsan yılları, boyut tablosu — küçük köpek", fmtNum(r.small, 0)],
          ["İnsan yılları, boyut tablosu — orta köpek", fmtNum(r.medium, 0)],
          ["İnsan yılları, boyut tablosu — büyük köpek", fmtNum(r.large, 0)],
          ["Eski 7 yıllık kural (bir efsane)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Yukarıda bir tarih seçin; o gece için ay evresi burada görünür — basılacak düğme yok." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "O tarih okunamadı. Lütfen tarihi yeniden seçin." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Yeni Ay", "Büyüyen Hilal", "İlk Dördün", "Büyüyen Şişkin Ay", "Dolunay", "Küçülen Şişkin Ay", "Son Dördün", "Küçülen Hilal"];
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
          sentenceText: "Tarihinde " + fmtDateLong(r.date) + " ay bir " + r.name + ", " + fmtNum(r.age, 1) + " 29,53 günlük döngüsünün gününde ve " + fmtNum(r.illum, 0) + "% aydınlık. Sonraki yeni ay şudur " + fmtDateLong(r.nextNew) + " ve sonraki dolunay şudur " + fmtDateLong(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Güneş tarafından aydınlatılan: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Ay yaşı: " + fmtNum(r.age, 1) + " gün";
        ctx.bar.setAttribute("aria-label", "Şunu gösteren çubuk " + fmtNum(r.illum, 0) + " ayın aydınlık yüzdesi");
        renderTable(ctx.breakBody, [
          ["Ay evresi (sonucunuz)", r.name],
          ["Aydınlanma", fmtNum(r.illum, 1) + "%"],
          ["Ay yaşı", fmtNum(r.age, 1) + " gün"],
          ["Sonraki yeni ay", fmtDateLong(r.nextNew)],
          ["Sonraki dolunay", fmtDateLong(r.nextFull)],
          ["Kontrol edilen tarih", fmtDateLong(r.date)]
        ]);
      }
    };


