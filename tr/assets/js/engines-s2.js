ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Kredi tutarı" }, { id: "rate", label: "Yıllık faiz oranı" }, { id: "years", label: "Kredi vadesi" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Kredi vadesi sıfır yıl olamaz." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Aylık ödemeniz " + money(r.payment) + ". " + r.years + " " + pluralWord(r.years, "year", "years") + " ödersiniz " + money(total) + " toplam, bunların " + money(r.totalInterest) + " faizdir."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Kredi tutarı: " + money(r.amount);
ctx.legendB.textContent = "Toplam faiz: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Kredi tutarını gösteren çubuk " + money(r.amount) + " ödenen toplamdan " + money(total));
var rows = [["Aylık ödeme", money(r.payment)], ["Toplam ödenen: " + r.years + " yıl", money(total)], ["Toplam faiz", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Yıl " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Yıl " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Yıl " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Ay " + m.month + " ödeme", money(r.payment) + " (faiz " + money(m.interest) + ", anapara " + money(m.principal) + ", bakiye " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Erkek ya da kadın seçin." };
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
cat = v < 6 ? "Temel yağ" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Temel yağ" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Vücut yağı yaklaşık " + fmtNum(r.value, 1) + "% (ABD Donanması yöntemi). Kategori: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Vücut yağınız: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Kategori: " + r.category;
ctx.bar.setAttribute("aria-label", "Vücut yağı gösteren çubuk " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Vücut yağ yüzdesi (sonucunuz)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Yağ kütlesi", fmtNum(r.fatMass, 1) + " kg"],
["Yağsız kütle", fmtNum(r.leanMass, 1) + " kg"],
["Bel eksi boyun", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Aylık gelir" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "İhtiyaçlar " + money(r.needs) + ", İstekler " + money(r.wants) + ", Birikim " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ihtiyaçlar için %50, istekler için %30 ve birikim için %20, " + money(r.income) + " vergi sonrası ayda."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "İhtiyaçlar (%50): " + money(r.needs);
ctx.legendB.textContent = "İstekler (%30) ve birikim (%20): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Gelirin %50'sinde ihtiyaçları gösteren çubuk");
renderTable(ctx.breakBody, [
["Vergi sonrası aylık gelir", money(r.income)],
["İhtiyaçlar (%50)", money(r.needs)],
["İstekler (%30)", money(r.wants)],
["Birikim (%20)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kart bakiyesi" }, { id: "rate", label: "Yıllık faiz oranı" }, { id: "payment", label: "Aylık ödeme" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Aylık ödeme $0.00'dan fazla olmalıdır." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Ödemeniz: " + money(r.values.payment) + " aylık faizi karşılamaz: " + money(firstInterest) + ", bu yüzden bakiye asla düşmez." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " ay, " + money(r.interest) + " faiz"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Toplam ödenen " + money(r.totalPaid) + " " + r.months + " ay. İlk ayın faizi " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Kart bakiyesi: " + money(r.balance);
ctx.legendB.textContent = "Toplam faiz: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Kart bakiyesini gösteren çubuk " + money(r.balance) + " ödenen toplamdan " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Kartı kapatmak için aylar", r.months + " ay"],
["Toplam ödenen", money(r.totalPaid)],
["Toplam faiz (sonucunuz)", money(r.interest)],
["İlk ayın faizi", money(r.firstInterest)],
["Son ödeme", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Döviz kuru" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " oranında " + fmtNum(r.rate, 2) + " çevrilir: " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Tutar: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Çevrilen tutar: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Tutarı gösteren çubuk " + fmtNum(r.amount, 2) + " çevrilen tutara karşı " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Çevrilecek tutar", fmtNum(r.amount, 2)],
["Döviz kuru (sizin yazdığınız)", fmtNum(r.rate, 2)],
["Çevrilen tutar (sonucunuz)", fmtNum(r.converted, 2)],
["Ters oran", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Aynı tutar, 1.00 oranında", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Toplam aylık ödeme" }, { id: "balance1", label: "Borç 1 bakiyesi" }, { id: "rate1", label: "Borç 1 yıllık oranı" }, { id: "balance2", label: "Borç 2 bakiyesi" }, { id: "rate2", label: "Borç 2 yıllık oranı" }, { id: "balance3", label: "Borç 3 bakiyesi" }, { id: "rate3", label: "Borç 3 yıllık oranı" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Aylık ödeme $0.00'dan fazla olmalıdır." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Borç " + i });
});
if (!debts.length) return { state: "invalid", message: "$0.00 üzerinde bakiyesi olan en az bir borç ekleyin." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Ödemeniz: " + money(r.values.payment) + " aylık faizi karşılamaz: " + money(firstInterest) + ", bu yüzden borçlar asla azalmaz." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Bu ödeme borçları asla kapatmaz." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Kartopu: " + r.snow.months + " ay, " + money(r.snow.interest) + " faiz. Çığ: " + r.aval.months + " ay, " + money(r.aval.interest) + " faiz.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Toplam borç " + money(r.total) + ". Kartopu sırası: " + r.snowOrder + ". Çığ sırası: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Toplam borç: " + money(r.total);
ctx.legendB.textContent = "Çığ faizi: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Toplam borcu gösteren çubuk " + money(r.total) + " borçtan artı çığ faizi");
renderTable(ctx.breakBody, [
["Toplam borç", money(r.total)],
["Aylık ödeme", money(r.payment)],
["Kartopu ayları", r.snow.months + " ay"],
["Kartopu faizi", money(r.snow.interest)],
["Çığ ayları", r.aval.months + " ay"],
["Çığ faizi", money(r.aval.interest)],
["Kartopu sırası", r.snowOrder],
["Çığ sırası", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Ev fiyatı" }, { id: "percent", label: "Peşinat yüzdesi", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Peşinat " + money(r.deposit) + " " + money(r.price) + " ev, kredi bırakır: " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Peşinat: " + money(r.deposit);
ctx.legendB.textContent = "Alınacak kalan kredi: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Peşinatı gösteren çubuk " + money(r.deposit) + " ev fiyatından " + money(r.price));
renderTable(ctx.breakBody, [
["Ev fiyatı", money(r.price)],
["Peşinat yüzdesi", fmtNum(r.percent, 2) + "%"],
["Peşinat (sonucunuz)", money(r.deposit)],
["Alınacak kalan kredi", money(r.loan)],
["%5 peşinat", money(r.price * 0.05)],
["%10 peşinat", money(r.price * 0.10)],
["%20 peşinat", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Yılda sürülen mil" }, { id: "mpg", label: "Galon başına mil" }, { id: "fuel_price", label: "Galon başına benzin fiyatı" }, { id: "kwh_per_mile", label: "mil başına kullanılan kWh" }, { id: "elec_price", label: "kWh başına elektrik fiyatı" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Benzin: " + money(r.petrol) + " yılda, Elektrikli: " + money(r.ev) + " yılda"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Yılda 0 mil ile ikisi de yılda $0.00 tutar.";
else if (r.petrol < r.ev) sentence = "Benzin maliyetleri " + money(diff) + " yıl daha az. Benzin " + money(r.petrol / r.miles) + " mil başına; elektrikli " + money(r.ev / r.miles) + " mil başına.";
else if (r.ev < r.petrol) sentence = "Elektrik maliyetleri " + money(diff) + " yıl daha az. Benzin " + money(r.petrol / r.miles) + " mil başına; elektrikli " + money(r.ev / r.miles) + " mil başına.";
else sentence = "İkisi de yılda aynı maliyete sahip.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Benzin: " + money(r.petrol) + " yılda";
ctx.legendB.textContent = "Elektrikli: " + money(r.ev) + " yılda";
ctx.bar.setAttribute("aria-label", "En pahalıya karşı daha ucuz yıllık maliyeti gösteren çubuk");
renderTable(ctx.breakBody, [
["Yıllık benzin maliyeti", money(r.petrol)],
["Yıllık elektrik maliyeti", money(r.ev)],
["Yıllık fark", money(diff)],
["Mil başına benzin maliyeti", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Mil başına elektrik maliyeti", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Ders " + i + " kredi saati", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Ders " + i + " not A, B, C, D ya da F olmalıdır." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Ders " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Ders " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Notu ve kredisi olan en az bir ders ekleyin." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Toplam not puanları " + fmtNum(r.totalPoints, 2) + " " + r.totalCredits + " kredi."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA'nız: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Ölçeğin üstü: 4.00";
ctx.bar.setAttribute("aria-label", "GPA gösteren çubuk " + fmtNum(r.gpa, 2) + " 4.00 üzerinden");
var rows = [["Toplam kredi", "" + r.totalCredits], ["Toplam not puanları", fmtNum(r.totalPoints, 2)], ["GPA (sonucunuz)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Ders " + (i + 1) + " (" + c.grade + ", " + c.credits + " kredi)", fmtNum(c.points, 2) + " puan"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Yıllık gelir" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Diğer aylık borç ödemeleri" }, { id: "rate", label: "Konut kredisi oranı" }, { id: "years", label: "Konut kredisi vadesi" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Konut kredisi vadesi sıfır yıl olamaz." };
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
sentenceText: "En büyük aylık ödeme " + money(r.payment) + " kredi destekler: " + money(r.loan) + "; sizin " + money(r.deposit) + " peşinatla en yüksek fiyat " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "En büyük kredi: " + money(r.loan);
ctx.legendB.textContent = "Peşinat: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "En büyük krediyi gösteren çubuk " + money(r.loan) + " en yüksek fiyattan " + money(r.price));
renderTable(ctx.breakBody, [
["Aylık gelir", money(r.income / 12)],
["aylık gelirin %28'i", money(r.income / 12 * 0.28)],
["En büyük aylık ödeme (borçlardan sonra)", money(r.payment)],
["En büyük kredi", money(r.loan)],
["Deposit", money(r.deposit)],
["En yüksek ev fiyatı", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Erkek ya da kadın seçin." };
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
sentenceText: "Sağlıklı aralık " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine ideali: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Sağlıklı aralık: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine ideali: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Sağlıklı aralık içindeki Devine ideal kilosunu gösteren çubuk");
renderTable(ctx.breakBody, [
["En düşük sağlıklı kilo", fmtNum(r.low, 1) + " kg"],
["En yüksek sağlıklı kilo", fmtNum(r.high, 1) + " kg"],
["En düşük sağlıklı kilo", fmtNum(r.low * 2.20462, 1) + " lb"],
["En yüksek sağlıklı kilo", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine ideal kilosu", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Yıllık enflasyon oranı" }]);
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
sentenceText: r.amount === 0 ? "$0.00 tutarı, oran ne olursa olsun $0.00 olarak kalır." :
money(r.amount) + " " + r.years + " yıl önce, " + fmtNum(r.rate, 2) + "% yılda " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Geçmiş tutar: " + money(r.amount);
ctx.legendB.textContent = "Bugünkü tutar: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Geçmiş tutarı gösteren çubuk " + money(r.amount) + " bugünkü tutardan " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Geçen yıldaki tutar", money(r.amount)],
["Bugünkü parayla tutar (sonucunuz)", money(r.adjusted)],
["Dolar olarak artış", money(rise)],
["Yüzde olarak artış", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Aynı tutar, yılda %2", money(r.amount * Math.pow(1.02, r.years))],
["Aynı tutar, yılda %5", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "A kredisi tutarı" }, { id: "rate_a", label: "A kredisi oranı" }, { id: "years_a", label: "A kredisi vadesi" }, { id: "amount_b", label: "B kredisi tutarı" }, { id: "rate_b", label: "B kredisi oranı" }, { id: "years_b", label: "B kredisi vadesi" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Kredi vadesi sıfır yıl olamaz." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "A kredisi maliyeti " + money(r.ib - r.ia) + " toplam faizde daha az";
if (r.ib < r.ia) return "A kredisi maliyeti " + money(r.ia - r.ib) + " toplam faizde daha fazla";
return "İki kredi de toplam faizde aynı maliyete sahip";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A kredisi: " + money(r.pa) + " ayda, " + money(r.ia) + " faiz. B kredisi: " + money(r.pb) + " ayda, " + money(r.ib) + " faiz."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Daha ucuz kredi faizi: " + money(cheaper);
ctx.legendB.textContent = "En pahalı kredi faizi: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Daha ucuz toplam faizi gösteren çubuk " + money(cheaper) + " en pahalıya karşı " + money(dearer));
renderTable(ctx.breakBody, [
["A kredisi aylık ödeme", money(r.pa)],
["A kredisi toplam faiz", money(r.ia)],
["A kredisi toplam ödeme", money(r.ta)],
["B kredisi aylık ödeme", money(r.pb)],
["B kredisi toplam faiz", money(r.ib)],
["B kredisi toplam ödeme", money(r.tb)],
["Toplam faizdeki fark", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Günlük kalori" },
{ id: "protein", label: "Protein yüzdesi", max: 100 },
{ id: "carbs", label: "Karbonhidrat yüzdesi", max: 100 },
{ id: "fat", label: "Yağ yüzdesi", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Protein " + r.protein + " g, Karbonhidrat " + r.carbs + " g, Yağ " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Protein verir: " + kcalP + " kalori, karbonhidrat " + kcalC + " ve yağ " + kcalF + ", yuvarlanmış gramlardan."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Protein kalorisi: " + kcalP;
ctx.legendB.textContent = "Karbonhidrat ve yağ kalorisi: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Toplam üzerinden protein kalorisini gösteren çubuk");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " kalori)"],
["Carbs", r.carbs + " g (" + kcalC + " kalori)"],
["Fat", r.fat + " g (" + kcalF + " kalori)"],
["Yuvarlanmış gramlardan toplam", total + " kalori"]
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
format: function (r) { return fmtPace(r.perKm) + " dk/km, " + fmtPace(r.perMile) + " dk/mil"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Hız " + fmtNum(kmh, 2) + " km/sa (" + fmtNum(mph, 2) + " mph) " + fmtNum(r.distance, 2) + " km, " + fmtNum(r.time, 2) + " dakika."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Km başına tempo: " + fmtPace(r.perKm) + " dk/km";
ctx.legendB.textContent = "Mil başına tempo: " + fmtPace(r.perMile) + " dk/mil";
ctx.bar.setAttribute("aria-label", "Hız gösteren çubuk " + fmtNum(kmh, 2) + " km/sa, 20 km/sa üzerinden");
renderTable(ctx.breakBody, [
["Kilometre başına tempo", fmtPace(r.perKm) + " dk/km"],
["Mil başına tempo", fmtPace(r.perMile) + " dk/mil"],
["Speed", fmtNum(kmh, 2) + " km/sa"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " dakika"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Son adet döneminizin ilk günü için geçerli bir tarih seçin." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Son adet dönemi gelecekte başlayamaz." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Doğum tarihini geçti" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Bu, son adet döneminin ilk gününden 40 hafta sonrasıdır. Yaklaşık " + r.weeks + " haftalık hamile bugün."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Hamilelik haftaları: " + r.weeks;
ctx.legendB.textContent = "Tam gebelik: 40 hafta";
ctx.bar.setAttribute("aria-label", "Gösteren çubuk: " + r.weeks + " hafta, 40 üzerinden");
renderTable(ctx.breakBody, [
["Tahmini doğum tarihi (sonucunuz)", fmtDate(r.due)],
["Gebelik haftası", r.weeks + " hafta"],
["Trimester", r.trimester],
["Son adet döneminin ilk günü", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Kredi bakiyesi" }, { id: "current_rate", label: "Güncel oran" }, { id: "new_rate", label: "Yeni oran" }, { id: "years", label: "Yeni kredi vadesi" }, { id: "costs", label: "Yeniden finansman ücretleri" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Yeni kredi vadesi sıfır yıl olamaz." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Biriktir: " + money(r.saving) + " ayda";
if (r.saving < 0) return "Maliyetler " + money(-r.saving) + " ayda daha fazla";
return "Aylık ödemede değişiklik yok";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Eski ödeme " + money(r.oldPayment) + ", yeni ödeme " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " ücretler kendini öder: " + r.breakEven + " ay." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Ödemeler aynı.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Aylık birikim: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Eski aylık ödeme: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Aylık birikimi gösteren çubuk " + money(Math.max(0, r.saving)) + " eski ödemeye karşı " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Eski aylık ödeme", money(r.oldPayment)],
["Yeni aylık ödeme", money(r.newPayment)],
["Aylık birikim (sonucunuz)", money(r.saving)],
["Yeniden finansman ücretleri", money(r.costs)],
["Başabaş ayı", r.breakEven !== null ? r.breakEven + " ay" : "Başabaş ayı yok"],
["Tam vade boyunca birikim (ücretler sonrası)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Aylık kira" }, { id: "price", label: "Ev fiyatı" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Konut kredisi oranı" }, { id: "years", label: "Karşılaştırılacak yıllar" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Yıl sayısı sıfır olamaz." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Peşinat ev fiyatından fazla olamaz." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Satın almak daha ucuz: " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Kiralamak daha ucuz: " + money(r.buying - r.renting);
return "İkisi de aynı maliyet";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Satın alma maliyetleri " + money(r.buying) + " " + r.years + " yıl; kiralama maliyeti " + money(r.renting) + ". " +
(r.breakEven !== null ? "İki toplam yaklaşık sonra buluşur: " + fmtNum(r.breakEven, 2) + " yıl." : "Kira, aylık konut kredisi ödemesinden düşük; bu yüzden iki toplam asla buluşmaz.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Daha ucuz seçim toplamı: " + money(cheaper);
ctx.legendB.textContent = "En pahalı seçim toplamı: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Daha ucuz toplamı gösteren çubuk " + money(cheaper) + " en pahalı toplama karşı " + money(dearer));
renderTable(ctx.breakBody, [
["Aylık konut kredisi ödemesi (30 yıllık vade)", money(r.payment)],
["Satın almanın toplam maliyeti: " + r.years + " yıl", money(r.buying)],
["Kiralamanın toplam maliyeti: " + r.years + " yıl", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Başabaş yılı", r.breakEven !== null ? "Yaklaşık " + fmtNum(r.breakEven, 2) + " yıl" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "İndirim yüzdesi", max: 100 },
{ id: "tax", label: "Vergi yüzdesi", max: 100 },
{ id: "tip", label: "Bahşiş yüzdesi", max: 100 }]);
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
sentenceText: "Sonra " + money(r.discountAmount) + " indirim, " + money(r.taxAmount) + " vergi ve " + money(r.tipAmount) + " bahşiş; toplam " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Son toplam: " + money(r.total);
ctx.legendB.textContent = "İndirim öncesi fiyat: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Son toplamı gösteren çubuk " + money(r.total) + " başlangıç fiyatına karşı " + money(r.price));
renderTable(ctx.breakBody, [
["İndirim öncesi fiyat", money(r.price)],
["İndirim (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["İndirim sonrası fiyat", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Son toplam (sonucunuz)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Ne çevirdiğinizi seçin: uzunluk, ağırlık, hacim, sıcaklık, alan ya da hız." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Bir sıcaklık birimi seçin: Santigrat, Fahrenheit ya da Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: " için bir başlangıç birimi ve bir hedef birim seçin: " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " " + fmtNum(r.converted, 4) + " " + r.to + ". Tersi 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Çevrildi: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Orijinal: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Çevrilen değeri gösteren çubuk " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Çevrilen değer (sonucunuz)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Çevrim katsayısı", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Ters çevrim", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "A paketi fiyatı" }, { id: "size_a", label: "A paketi boyutu" }, { id: "price_b", label: "B paketi fiyatı" }, { id: "size_b", label: "B paketi boyutu" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "A paketi daha iyi değer";
if (r.ub < r.ua) return "B paketi daha iyi değer";
return "İki paket de aynı maliyete sahip";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "A paketi tasarruf sağlar: $" + fmtNum(r.ub - r.ua, 4) + " birim başına." :
r.ub < r.ua ? "B paketi tasarruf sağlar: $" + fmtNum(r.ua - r.ub, 4) + " birim başına." : "İki paket de birim başına aynı maliyete sahip.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "A paketi: $" + fmtNum(r.ua, 4) + " birim başına. B paketi: $" + fmtNum(r.ub, 4) + " birim başına. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Daha ucuz paket: $" + fmtNum(cheaper, 4) + " birim başına";
ctx.legendB.textContent = "En pahalı paket: $" + fmtNum(dearer, 4) + " birim başına";
ctx.bar.setAttribute("aria-label", "En pahalıya karşı daha ucuz birim fiyatı gösteren çubuk");
renderTable(ctx.breakBody, [
["A paketi birim fiyatı", "$" + fmtNum(r.ua, 4) + " birim başına"],
["B paketi birim fiyatı", "$" + fmtNum(r.ub, 4) + " birim başına"],
["Birim başına fark", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Daha iyi değer (sonucunuz)", verdict]
]);
}
};
