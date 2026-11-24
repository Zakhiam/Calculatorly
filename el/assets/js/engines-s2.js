ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Ποσό δανείου" }, { id: "rate", label: "Ετησίως επιτόκιο" }, { id: "years", label: "Διάρκεια δανείου" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Το δάνειο διάρκεια δεν μπορεί να είναι μηδέν χρόνια." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "Σας μηνιαία δόση είναι " + money(r.payment) + ". Για " + r.years + " " + pluralWord(r.years, "year", "years") + " πληρώνετε " + money(total) + " συνολικά, του που " + money(r.totalInterest) + " είναι τόκος."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "Ποσό δανείου: " + money(r.amount);
ctx.legendB.textContent = "Συνολικοί τόκοι: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το δάνειο ποσό " + money(r.amount) + " από το σύνολο πληρωμένος " + money(total));
var rows = [["Μηνιαία δόση", money(r.payment)], ["Σύνολο πληρωμένος για " + r.years + " χρόνια", money(total)], ["Συνολικοί τόκοι", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["Χρόνος " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["Χρόνος " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["Χρόνος " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["Μήνας " + m.month + " δόση", money(r.payment) + " (τόκος " + money(m.interest) + ", κεφάλαιο " + money(m.principal) + ", υπόλοιπο " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Επιλέξτε άνδρας ή γυναίκα." };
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
cat = v < 6 ? "Essential λίπος" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "Essential λίπος" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "Σωματικό λίπος σχετικά με " + fmtNum(r.value, 1) + "% (Αμερικανικό Ναυτικό μέθοδος). Κατηγορία: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Σας σωματικό λίπος: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "Κατηγορία: " + r.category;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει σωματικό λίπος " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["Σωματικό λίπος τοις εκατό (το αποτέλεσμά σας)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["Λίπος mass", fmtNum(r.fatMass, 1) + " kg"],
["Lean mass", fmtNum(r.leanMass, 1) + " kg"],
["Μέση μείον λαιμός", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Μηνιαίο εισόδημα" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "Ανάγκες " + money(r.needs) + ", επιθυμίες " + money(r.wants) + ", αποταμίευση " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% για ανάγκες, 30% για επιθυμίες και 20% για αποταμίευση, από " + money(r.income) + " τον μήνα μετά από φόρος."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "Ανάγκες (50%): " + money(r.needs);
ctx.legendB.textContent = "Επιθυμίες (30%) και αποταμίευση (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ανάγκες σε 50% του εισόδημα");
renderTable(ctx.breakBody, [
["Μηνιαίο εισόδημα μετά από φόρος", money(r.income)],
["Ανάγκες (50%)", money(r.needs)],
["Επιθυμίες (30%)", money(r.wants)],
["Αποταμίευση (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Κάρτα υπόλοιπο" }, { id: "rate", label: "Ετησίως επιτόκιο" }, { id: "payment", label: "Μηνιαία δόση" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Η μηνιαία δόση πρέπει να είναι περισσότερο από $0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "Σας δόση του " + money(r.values.payment) + " δεν καλύπτει μηνιαίως τόκος του " + money(firstInterest) + ", ώστε το υπόλοιπο ποτέ πέφτει." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " μήνες, " + money(r.interest) + " τόκος"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σύνολο πληρωμένος " + money(r.totalPaid) + " για " + r.months + " μήνες. Πρώτος μήνας's τόκος " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "Κάρτα υπόλοιπο: " + money(r.balance);
ctx.legendB.textContent = "Συνολικοί τόκοι: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει κάρτα υπόλοιπο " + money(r.balance) + " από το σύνολο πληρωμένος " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["Μήνες σε σαφής κάρτα", r.months + " μήνες"],
["Σύνολο πληρωμένος", money(r.totalPaid)],
["Συνολικοί τόκοι (το αποτέλεσμά σας)", money(r.interest)],
["Πρώτος μήνας's τόκος", money(r.firstInterest)],
["Τελευταίος δόση", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "Ισοτιμία" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " σε επιτόκιο του " + fmtNum(r.rate, 2) + " μετατρέπει σε " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "Ποσό: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "Μετατράπηκε ποσό: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το ποσό " + fmtNum(r.amount, 2) + " έναντι μετατράπηκε ποσό " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["Ποσό προς μετατροπή", fmtNum(r.amount, 2)],
["Ισοτιμία (πληκτρολογήθηκε από εσείς)", fmtNum(r.rate, 2)],
["Μετατράπηκε ποσό (το αποτέλεσμά σας)", fmtNum(r.converted, 2)],
["Αντίστροφο επιτόκιο", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["Ίδιο ποσό σε επιτόκιο του 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "Σύνολο μηνιαία δόση" }, { id: "balance1", label: "Χρέος 1 υπόλοιπο" }, { id: "rate1", label: "Χρέος 1 ετήσιο επιτόκιο" }, { id: "balance2", label: "Χρέος 2 υπόλοιπο" }, { id: "rate2", label: "Χρέος 2 ετήσιο επιτόκιο" }, { id: "balance3", label: "Χρέος 3 υπόλοιπο" }, { id: "rate3", label: "Χρέος 3 ετήσιο επιτόκιο" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "Η μηνιαία δόση πρέπει να είναι περισσότερο από $0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "Χρέος " + i });
});
if (!debts.length) return { state: "invalid", message: "Προσθέστε τουλάχιστον ένα χρέος με υπόλοιπο παραπάνω $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "Σας δόση του " + money(r.values.payment) + " δεν καλύπτει μηνιαίως τόκος του " + money(firstInterest) + ", ώστε το χρέη ποτέ πτώση." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "Αυτό δόση ποτέ εκκαθαρίζει χρέη." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Χιονόμπαλα: " + r.snow.months + " μήνες, " + money(r.snow.interest) + " τόκος. Χιονοστιβάδα: " + r.aval.months + " μήνες, " + money(r.aval.interest) + " τόκος.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Σύνολο χρέος " + money(r.total) + ". Χιονόμπαλα σειρά: " + r.snowOrder + ". Χιονοστιβάδα σειρά: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "Σύνολο χρέος: " + money(r.total);
ctx.legendB.textContent = "Χιονοστιβάδα τόκος: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το σύνολο χρέος " + money(r.total) + " από χρέος συν χιονοστιβάδα τόκος");
renderTable(ctx.breakBody, [
["Σύνολο χρέος", money(r.total)],
["Μηνιαία δόση", money(r.payment)],
["Χιονόμπαλα μήνες", r.snow.months + " μήνες"],
["Χιονόμπαλα τόκος", money(r.snow.interest)],
["Χιονοστιβάδα μήνες", r.aval.months + " μήνες"],
["Χιονοστιβάδα τόκος", money(r.aval.interest)],
["Χιονόμπαλα σειρά", r.snowOrder],
["Χιονοστιβάδα σειρά", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "Τιμή κατοικίας" }, { id: "percent", label: "Προκαταβολή τοις εκατό", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "Προκαταβολή " + money(r.deposit) + " σε " + money(r.price) + " αρχική αφήνει δάνειο του " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "Προκαταβολή: " + money(r.deposit);
ctx.legendB.textContent = "Δάνειο απομένει να δανειστείτε: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει προκαταβολή " + money(r.deposit) + " από το τιμή κατοικίας " + money(r.price));
renderTable(ctx.breakBody, [
["Τιμή κατοικίας", money(r.price)],
["Προκαταβολή τοις εκατό", fmtNum(r.percent, 2) + "%"],
["Προκαταβολή (το αποτέλεσμά σας)", money(r.deposit)],
["Δάνειο απομένει να δανειστείτε", money(r.loan)],
["Προκαταβολή σε 5%", money(r.price * 0.05)],
["Προκαταβολή σε 10%", money(r.price * 0.10)],
["Προκαταβολή σε 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "Μίλια driven σε ένα χρόνο" }, { id: "mpg", label: "Μίλια ανά γαλόνι" }, { id: "fuel_price", label: "Βενζίνη τιμή ανά γαλόνι" }, { id: "kwh_per_mile", label: "kWh χρησιμοποιείται ανά μίλι" }, { id: "elec_price", label: "Ηλεκτρικό ρεύμα τιμή ανά kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "Βενζίνη: " + money(r.petrol) + " τον χρόνο, ηλεκτρικό: " + money(r.ev) + " τον χρόνο"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "Με 0 μίλια τον χρόνο, και τα δύο κόστος $0.00 τον χρόνο.";
else if (r.petrol < r.ev) sentence = "Βενζίνη κόστη " + money(diff) + " λιγότερο τον χρόνο. Βενζίνη είναι " + money(r.petrol / r.miles) + " ανά μίλι; ηλεκτρικό είναι " + money(r.ev / r.miles) + " ανά μίλι.";
else if (r.ev < r.petrol) sentence = "Ηλεκτρικό κόστη " + money(diff) + " λιγότερο τον χρόνο. Βενζίνη είναι " + money(r.petrol / r.miles) + " ανά μίλι; ηλεκτρικό είναι " + money(r.ev / r.miles) + " ανά μίλι.";
else sentence = "Και τα δύο κόστος το ίδιο τον χρόνο.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Βενζίνη: " + money(r.petrol) + " τον χρόνο";
ctx.legendB.textContent = "Ηλεκτρικό: " + money(r.ev) + " τον χρόνο";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φθηνότερο ετησίως κόστος έναντι dearest");
renderTable(ctx.breakBody, [
["Βενζίνη κόστος ανά έτος", money(r.petrol)],
["Ηλεκτρικό κόστος ανά έτος", money(r.ev)],
["Διαφορά ανά έτος", money(diff)],
["Βενζίνη κόστος ανά μίλι", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["Ηλεκτρικό κόστος ανά μίλι", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "Μάθημα " + i + " πίστωση ώρες", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "Μάθημα " + i + " βαθμός πρέπει να είναι , B, C, D ή F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "Μάθημα " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "Μάθημα " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "Προσθέστε τουλάχιστον ένα μάθημα με βαθμός και πιστωτικές μονάδες." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "Σύνολο βαθμός πόντοι " + fmtNum(r.totalPoints, 2) + " για " + r.totalCredits + " πιστωτικές μονάδες."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "Σας GPA: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "Κορυφαίος του κλίμακα: 4.00";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει GPA " + fmtNum(r.gpa, 2) + " από 4.00");
var rows = [["Σύνολο πιστωτικές μονάδες", "" + r.totalCredits], ["Σύνολο βαθμός πόντοι", fmtNum(r.totalPoints, 2)], ["GPA (το αποτέλεσμά σας)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["Μάθημα " + (i + 1) + " (" + c.grade + ", " + c.credits + " πιστωτικές μονάδες)", fmtNum(c.points, 2) + " πόντοι"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "Ετήσιο εισόδημα" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "Άλλο μηνιαίως χρέος δόσεις" }, { id: "rate", label: "Στεγαστικό δάνειο επιτόκιο" }, { id: "years", label: "Στεγαστικό δάνειο διάρκεια" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Το στεγαστικό δάνειο διάρκεια δεν μπορεί να είναι μηδέν χρόνια." };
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
sentenceText: "Μεγαλύτερος μηνιαία δόση " + money(r.payment) + " supports δάνειο του " + money(r.loan) + "; με σας " + money(r.deposit) + " προκαταβολή υψηλότερος τιμή είναι " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "Μεγαλύτερος δάνειο: " + money(r.loan);
ctx.legendB.textContent = "Προκαταβολή: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει μεγαλύτερος δάνειο " + money(r.loan) + " από το υψηλότερος τιμή " + money(r.price));
renderTable(ctx.breakBody, [
["Μηνιαίο εισόδημα", money(r.income / 12)],
["28% του μηνιαίο εισόδημα", money(r.income / 12 * 0.28)],
["Μεγαλύτερος μηνιαία δόση (μετά από χρέη)", money(r.payment)],
["Μεγαλύτερος δάνειο", money(r.loan)],
["Deposit", money(r.deposit)],
["Υψηλότερος τιμή κατοικίας", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "Επιλέξτε άνδρας ή γυναίκα." };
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
sentenceText: "Υγιές εύρος " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb). Devine ideal: " + fmtNum(r.devine, 1) + " kg."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "Υγιές εύρος: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devine ideal: " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει Devine ιδανικό βάρος μέσα υγιές εύρος");
renderTable(ctx.breakBody, [
["Χαμηλότερος υγιές βάρος", fmtNum(r.low, 1) + " kg"],
["Υψηλότερος υγιές βάρος", fmtNum(r.high, 1) + " kg"],
["Χαμηλότερος υγιές βάρος", fmtNum(r.low * 2.20462, 1) + " lb"],
["Υψηλότερος υγιές βάρος", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devine ιδανικό βάρος", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "Ετησίως ρυθμός πληθωρισμού" }]);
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
sentenceText: r.amount === 0 ? "Ποσό του $0.00 παραμένει $0.00, whatever το επιτόκιο." :
money(r.amount) + " από " + r.years + " χρόνια πριν σε " + fmtNum(r.rate, 2) + "% τον χρόνο είναι " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "Παρελθόν ποσό: " + money(r.amount);
ctx.legendB.textContent = "Σήμερα's ποσό: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει παρελθόν ποσό " + money(r.amount) + " από σήμερα's ποσό " + money(r.adjusted));
renderTable(ctx.breakBody, [
["Ποσό στο παρελθόν χρόνος", money(r.amount)],
["Ποσό σε σήμερα's χρήματα (το αποτέλεσμά σας)", money(r.adjusted)],
["Αύξηση σε dollars", money(rise)],
["Αύξηση σε τοις εκατό", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["Ίδιο ποσό σε 2% τον χρόνο", money(r.amount * Math.pow(1.02, r.years))],
["Ίδιο ποσό σε 5% τον χρόνο", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "Δάνειο ποσό" }, { id: "rate_a", label: "Δάνειο επιτόκιο" }, { id: "years_a", label: "Δάνειο διάρκεια" }, { id: "amount_b", label: "Δάνειο B ποσό" }, { id: "rate_b", label: "Δάνειο B επιτόκιο" }, { id: "years_b", label: "Δάνειο B διάρκεια" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "Διάρκεια δανείου δεν μπορεί να είναι μηδέν χρόνια." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "Δάνειο κόστη " + money(r.ib - r.ia) + " λιγότερο συνολικά τόκος";
if (r.ib < r.ia) return "Δάνειο κόστη " + money(r.ia - r.ib) + " περισσότερο συνολικά τόκος";
return "Και τα δύο δάνεια κόστος το ίδιο συνολικά τόκος";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Δάνειο : " + money(r.pa) + " τον μήνα, " + money(r.ia) + " τόκος. Δάνειο B: " + money(r.pb) + " τον μήνα, " + money(r.ib) + " τόκος."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Φθηνότερο δάνειο τόκος: " + money(cheaper);
ctx.legendB.textContent = "Dearest δάνειο τόκος: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φθηνότερο συνολικοί τόκοι " + money(cheaper) + " έναντι dearest " + money(dearer));
renderTable(ctx.breakBody, [
["Δάνειο μηνιαία δόση", money(r.pa)],
["Δάνειο συνολικοί τόκοι", money(r.ia)],
["Δάνειο σύνολο πληρωμένος", money(r.ta)],
["Δάνειο B μηνιαία δόση", money(r.pb)],
["Δάνειο B συνολικοί τόκοι", money(r.ib)],
["Δάνειο B σύνολο πληρωμένος", money(r.tb)],
["Διαφορά συνολικά τόκος", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "Ημερήσιες θερμίδες" },
{ id: "protein", label: "Πρωτεΐνη τοις εκατό", max: 100 },
{ id: "carbs", label: "Υδατάνθρακες τοις εκατό", max: 100 },
{ id: "fat", label: "Λίπος τοις εκατό", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "Πρωτεΐνη " + r.protein + " g, υδατάνθρακες " + r.carbs + " g, λίπος " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Πρωτεΐνη δίνει " + kcalP + " θερμίδες, υδατάνθρακες " + kcalC + " και λίπος " + kcalF + ", από το στρογγυλοποιημένο γραμμάρια."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "Πρωτεΐνη θερμίδες: " + kcalP;
ctx.legendB.textContent = "Υδατάνθρακες και λίπος θερμίδες: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει πρωτεΐνη θερμίδες από το σύνολο");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g (" + kcalP + " θερμίδες)"],
["Carbs", r.carbs + " g (" + kcalC + " θερμίδες)"],
["Fat", r.fat + " g (" + kcalF + " θερμίδες)"],
["Σύνολο από το στρογγυλοποιημένο γραμμάρια", total + " θερμίδες"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km, " + fmtPace(r.perMile) + " min/mile"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ταχύτητα " + fmtNum(kmh, 2) + " km/h (" + fmtNum(mph, 2) + " mph) για " + fmtNum(r.distance, 2) + " km σε " + fmtNum(r.time, 2) + " λεπτά."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "Ρυθμός ανά km: " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "Ρυθμός ανά μίλι: " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ταχύτητα " + fmtNum(kmh, 2) + " km/h από 20 km/h");
renderTable(ctx.breakBody, [
["Ρυθμός ανά χιλιόμετρο", fmtPace(r.perKm) + " min/km"],
["Ρυθμός ανά μίλι", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " λεπτά"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "Επιλέξτε valid ημερομηνία για το πρώτος ημέρα του σας τελευταία περίοδος." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "Το τελευταίο period δεν μπορεί ξεκινήστε στο μέλλον." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "Παρελθόν πιθανή ημερομηνία τοκετού" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "Αυτό είναι 40 εβδομάδες από το πρώτος ημέρα του τελευταία περίοδος. Εσείς είναι σχετικά με " + r.weeks + " εβδομάδες pregnant σήμερα."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "Εβδομάδες pregnant: " + r.weeks;
ctx.legendB.textContent = "Πλήρης εγκυμοσύνη: 40 εβδομάδες";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει " + r.weeks + " εβδομάδες από 40");
renderTable(ctx.breakBody, [
["Εκτιμώμενο πιθανή ημερομηνία τοκετού (το αποτέλεσμά σας)", fmtDate(r.due)],
["Εβδομάδα του εγκυμοσύνη", r.weeks + " εβδομάδες"],
["Trimester", r.trimester],
["Πρώτος ημέρα του τελευταία περίοδος", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "Δάνειο υπόλοιπο" }, { id: "current_rate", label: "Τρέχων επιτόκιο" }, { id: "new_rate", label: "Νέος επιτόκιο" }, { id: "years", label: "Νέος διάρκεια δανείου" }, { id: "costs", label: "Αναχρηματοδότηση έξοδα" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Νέος διάρκεια δανείου δεν μπορεί να είναι μηδέν χρόνια." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "Αποταμιεύστε " + money(r.saving) + " τον μήνα";
if (r.saving < 0) return "Κόστη " + money(-r.saving) + " περισσότερο τον μήνα";
return "Όχι αλλαγή στο μηνιαία δόση";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Παλιός δόση " + money(r.oldPayment) + ", νέος δόση " + money(r.newPayment) + ". " +
(r.saving > 0 ? "Το " + money(r.costs) + " έξοδα αμοιβή για οι ίδιοι σε " + r.breakEven + " μήνες." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "Δόσεις είναι το ίδιο.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "Μηνιαία αποταμίευση: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "Παλιός μηνιαία δόση: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει μηνιαία αποταμίευση " + money(Math.max(0, r.saving)) + " έναντι παλιός δόση " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["Παλιός μηνιαία δόση", money(r.oldPayment)],
["Νέος μηνιαία δόση", money(r.newPayment)],
["Μηνιαία αποταμίευση (το αποτέλεσμά σας)", money(r.saving)],
["Αναχρηματοδότηση έξοδα", money(r.costs)],
["Μήνας νεκρού σημείου", r.breakEven !== null ? r.breakEven + " μήνες" : "Όχι μήνας νεκρού σημείου"],
["Αποταμίευση για πλήρης διάρκεια (μετά από έξοδα)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "Μηνιαίως ενοίκιο" }, { id: "price", label: "Τιμή κατοικίας" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "Στεγαστικό δάνειο επιτόκιο" }, { id: "years", label: "Χρόνια σε συγκρίνετε" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "Ο αριθμός των χρόνια δεν μπορεί να είναι μηδέν." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "Προκαταβολή δεν μπορεί να είναι περισσότερο από η τιμή κατοικίας." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "Αγορά είναι φθηνότερο από " + money(r.renting - r.buying);
if (r.renting < r.buying) return "Ενοικίαση είναι φθηνότερο από " + money(r.buying - r.renting);
return "Και τα δύο κόστος το ίδιο";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Αγορά κόστη " + money(r.buying) + " για " + r.years + " χρόνια; ενοικίαση κόστη " + money(r.renting) + ". " +
(r.breakEven !== null ? "Δύο σύνολα meet μετά από σχετικά με " + fmtNum(r.breakEven, 2) + " χρόνια." : "Ενοίκιο είναι παρακάτω μηνιαίως στεγαστικό δάνειο δόση, ώστε το δύο σύνολα ποτέ meet.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Φθηνότερο επιλογή σύνολο: " + money(cheaper);
ctx.legendB.textContent = "Dearest επιλογή σύνολο: " + money(dearer);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φθηνότερο σύνολο " + money(cheaper) + " έναντι dearest σύνολο " + money(dearer));
renderTable(ctx.breakBody, [
["Μηνιαίως στεγαστικό δάνειο δόση (30 ετών διάρκεια)", money(r.payment)],
["Συνολικό κόστος του αγορά για " + r.years + " χρόνια", money(r.buying)],
["Συνολικό κόστος του ενοικίαση για " + r.years + " χρόνια", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["Έτος νεκρού σημείου", r.breakEven !== null ? "Σχετικά με " + fmtNum(r.breakEven, 2) + " χρόνια" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "Έκπτωση τοις εκατό", max: 100 },
{ id: "tax", label: "Φόρος τοις εκατό", max: 100 },
{ id: "tip", label: "Φιλοδώρημα τοις εκατό", max: 100 }]);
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
sentenceText: "Μετά από " + money(r.discountAmount) + " έκπτωση, " + money(r.taxAmount) + " φόρος και " + money(r.tipAmount) + " φιλοδώρημα, το σύνολο είναι " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "Τελικός σύνολο: " + money(r.total);
ctx.legendB.textContent = "Τιμή πριν από έκπτωση: " + money(r.price);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει τελικός σύνολο " + money(r.total) + " έναντι αρχικό τιμή " + money(r.price));
renderTable(ctx.breakBody, [
["Τιμή πριν από έκπτωση", money(r.price)],
["Έκπτωση (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["Τιμή μετά από έκπτωση", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["Τελικός σύνολο (το αποτέλεσμά σας)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "Επιλέξτε τι εσείς είναι converting: μήκος, βάρος, όγκος, θερμοκρασία, εμβαδόν ή ταχύτητα." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "Επιλέξτε θερμοκρασία μονάδα: Celsius, Fahrenheit ή Kelvin." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "Επιλέξτε από μονάδα και σε μονάδα για " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " είναι " + fmtNum(r.converted, 4) + " " + r.to + ". Αντίστροφο είναι 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "Μετατράπηκε: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "Original: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει μετατράπηκε τιμή " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["Μετατράπηκε τιμή (το αποτέλεσμά σας)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["Μετατροπή συντελεστής", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["Αντίστροφο μετατροπή", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "Πακέτο τιμή" }, { id: "size_a", label: "Πακέτο μέγεθος" }, { id: "price_b", label: "Πακέτο B τιμή" }, { id: "size_b", label: "Πακέτο B μέγεθος" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "Πακέτο είναι καλύτερα τιμή";
if (r.ub < r.ua) return "Πακέτο B είναι καλύτερα τιμή";
return "Και τα δύο πακέτα κόστος το ίδιο";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "Πακέτο εξοικονομεί $" + fmtNum(r.ub - r.ua, 4) + " ανά μονάδα." :
r.ub < r.ua ? "Πακέτο B εξοικονομεί $" + fmtNum(r.ua - r.ub, 4) + " ανά μονάδα." : "Και τα δύο πακέτα κόστος το ίδιο ανά μονάδα.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "Πακέτο : $" + fmtNum(r.ua, 4) + " ανά μονάδα. Πακέτο B: $" + fmtNum(r.ub, 4) + " ανά μονάδα. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Φθηνότερο πακέτο: $" + fmtNum(cheaper, 4) + " ανά μονάδα";
ctx.legendB.textContent = "Dearest πακέτο: $" + fmtNum(dearer, 4) + " ανά μονάδα";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φθηνότερο τιμή μονάδας έναντι dearest");
renderTable(ctx.breakBody, [
["Πακέτο τιμή μονάδας", "$" + fmtNum(r.ua, 4) + " ανά μονάδα"],
["Πακέτο B τιμή μονάδας", "$" + fmtNum(r.ub, 4) + " ανά μονάδα"],
["Διαφορά ανά μονάδα", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["Καλύτερα τιμή (το αποτέλεσμά σας)", verdict]
]);
}
};
