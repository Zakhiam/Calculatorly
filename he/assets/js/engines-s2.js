ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "סכום הלוואה" }, { id: "rate", label: "שיעור ריבית שנתי" }, { id: "years", label: "תקופת הלוואה" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "תקופת ההלוואה לא יכולה להיות אפס שנים." };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "התשלום החודשי שלכם הוא " + money(r.payment) + ". על פני " + r.years + " " + pluralWord(r.years, "year", "years") + " אתם משלמים " + money(total) + " בסך הכול, מתוכם " + money(r.totalInterest) + " הוא ריבית."
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "סכום הלוואה: " + money(r.amount);
ctx.legendB.textContent = "ריבית כוללת: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את סכום ההלוואה " + money(r.amount) + " מתוך הסכום ששולם " + money(total));
var rows = [["תשלום חודשי", money(r.payment)], ["סכום ששולם על פני " + r.years + " שנים", money(total)], ["ריבית כוללת", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["שנה " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["שנה " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["שנה " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["חודש " + m.month + " תשלום", money(r.payment) + " (ריבית " + money(m.interest) + ", קרן " + money(m.principal) + ", יתרה " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "בחרו זכר או נקבה." };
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
cat = v < 6 ? "שומן חיוני" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "שומן חיוני" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "שומן גוף כ-" + fmtNum(r.value, 1) + "% (שיטת הצי האמריקאי). קטגוריה: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "אחוז השומן בגוף שלכם: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "קטגוריה: " + r.category;
ctx.bar.setAttribute("aria-label", "תרשים המציג שומן גוף " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["אחוז שומן גוף (התוצאה שלכם)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " ק״ג"],
["מסת שומן", fmtNum(r.fatMass, 1) + " ק״ג"],
["מסת שריר", fmtNum(r.leanMass, 1) + " ק״ג"],
["מותניים פחות צוואר", fmtNum(r.waist - r.neck, 2) + " ס״מ"],
["Height", fmtNum(r.height, 2) + " ס״מ"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "הכנסה חודשית" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "צרכים " + money(r.needs) + ", רצונות " + money(r.wants) + ", חיסכון " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% לצרכים, 30% לרצונות ו-20% לחיסכון, מתוך " + money(r.income) + " בחודש אחרי מס."
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "צרכים (50%): " + money(r.needs);
ctx.legendB.textContent = "רצונות (30%) וחיסכון (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "תרשים המציג צרכים ב-50% מההכנסה");
renderTable(ctx.breakBody, [
["הכנסה חודשית אחרי מס", money(r.income)],
["צרכים (50%)", money(r.needs)],
["רצונות (30%)", money(r.wants)],
["חיסכון (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "יתרת כרטיס" }, { id: "rate", label: "שיעור ריבית שנתי" }, { id: "payment", label: "תשלום חודשי" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "התשלום החודשי חייב להיות יותר מ-$0.00." };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "התשלום שלכם של " + money(r.values.payment) + " לא מכסה את הריבית החודשית של " + money(firstInterest) + ", אז היתרה לעולם לא יורדת." };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " חודשים, " + money(r.interest) + " ריבית"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "סכום ששולם " + money(r.totalPaid) + " על פני " + r.months + " חודשים. הריבית של החודש הראשון " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "יתרת כרטיס: " + money(r.balance);
ctx.legendB.textContent = "ריבית כוללת: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את יתרת הכרטיס " + money(r.balance) + " מתוך הסכום ששולם " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["חודשים לניקוי הכרטיס", r.months + " חודשים"],
["סכום ששולם", money(r.totalPaid)],
["ריבית כוללת (התוצאה שלכם)", money(r.interest)],
["הריבית של החודש הראשון", money(r.firstInterest)],
["תשלום אחרון", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "שער חליפין" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " בשיעור של " + fmtNum(r.rate, 2) + " ממיר ל-" + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "סכום: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "סכום שהומר: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום " + fmtNum(r.amount, 2) + " מול הסכום שהומר " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["סכום להמרה", fmtNum(r.amount, 2)],
["שער חליפין (הוקלד על ידכם)", fmtNum(r.rate, 2)],
["סכום שהומר (התוצאה שלכם)", fmtNum(r.converted, 2)],
["שיעור הפוך", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["אותו סכום בשיעור של 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "תשלום חודשי כולל" }, { id: "balance1", label: "יתרת חוב 1" }, { id: "rate1", label: "שיעור שנתי של חוב 1" }, { id: "balance2", label: "יתרת חוב 2" }, { id: "rate2", label: "שיעור שנתי של חוב 2" }, { id: "balance3", label: "יתרת חוב 3" }, { id: "rate3", label: "שיעור שנתי של חוב 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "התשלום החודשי חייב להיות יותר מ-$0.00." };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "חוב " + i });
});
if (!debts.length) return { state: "invalid", message: "הוסיפו לפחות חוב אחד עם יתרה מעל $0.00." };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "התשלום שלכם של " + money(r.values.payment) + " לא מכסה את הריבית החודשית של " + money(firstInterest) + ", אז החובות לעולם לא יורדים." };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "תשלום זה לעולם לא מנקה את החובות." };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "Snowball: " + r.snow.months + " חודשים, " + money(r.snow.interest) + " ריבית. Avalanche: " + r.aval.months + " חודשים, " + money(r.aval.interest) + " ריבית.";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "חוב כולל " + money(r.total) + ". סדר Snowball: " + r.snowOrder + ". סדר Avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "חוב כולל: " + money(r.total);
ctx.legendB.textContent = "ריבית Avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "תרשים המציג את החוב הכולל " + money(r.total) + " מתוך החוב ועוד ריבית Avalanche");
renderTable(ctx.breakBody, [
["חוב כולל", money(r.total)],
["תשלום חודשי", money(r.payment)],
["חודשי Snowball", r.snow.months + " חודשים"],
["ריבית Snowball", money(r.snow.interest)],
["חודשי Avalanche", r.aval.months + " חודשים"],
["ריבית Avalanche", money(r.aval.interest)],
["סדר Snowball", r.snowOrder],
["סדר Avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "מחיר בית" }, { id: "percent", label: "אחוז מקדמה", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "מקדמה " + money(r.deposit) + " על " + money(r.price) + " בית משאיר הלוואה של " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "מקדמה: " + money(r.deposit);
ctx.legendB.textContent = "הלוואה שנותרה ללוות: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "תרשים המציג את המקדמה " + money(r.deposit) + " מתוך מחיר הבית " + money(r.price));
renderTable(ctx.breakBody, [
["מחיר בית", money(r.price)],
["אחוז מקדמה", fmtNum(r.percent, 2) + "%"],
["מקדמה (התוצאה שלכם)", money(r.deposit)],
["הלוואה שנותרה ללוות", money(r.loan)],
["מקדמה ב-5%", money(r.price * 0.05)],
["מקדמה ב-10%", money(r.price * 0.10)],
["מקדמה ב-20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "מיילים שנהגו בשנה" }, { id: "mpg", label: "מיילים לגלון" }, { id: "fuel_price", label: "מחיר בנזין לגלון" }, { id: "kwh_per_mile", label: "קוט״ש למייל" }, { id: "elec_price", label: "מחיר חשמל לקוט״ש" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "בנזין: " + money(r.petrol) + " בשנה, חשמל: " + money(r.ev) + " בשנה"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "עם 0 מיילים בשנה, שניהם עולים $0.00 בשנה.";
else if (r.petrol < r.ev) sentence = "עלויות בנזין " + money(diff) + " פחות בשנה. בנזין הוא " + money(r.petrol / r.miles) + " למייל; חשמל הוא " + money(r.ev / r.miles) + " למייל.";
else if (r.ev < r.petrol) sentence = "עלויות חשמל " + money(diff) + " פחות בשנה. בנזין הוא " + money(r.petrol / r.miles) + " למייל; חשמל הוא " + money(r.ev / r.miles) + " למייל.";
else sentence = "שניהם עולים אותו דבר בשנה.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "בנזין: " + money(r.petrol) + " בשנה";
ctx.legendB.textContent = "חשמל: " + money(r.ev) + " בשנה";
ctx.bar.setAttribute("aria-label", "תרשים המציג את העלות השנתית הזולה יותר מול היקרה ביותר");
renderTable(ctx.breakBody, [
["עלות בנזין לשנה", money(r.petrol)],
["עלות חשמל לשנה", money(r.ev)],
["הפרש לשנה", money(diff)],
["עלות בנזין למייל", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["עלות חשמל למייל", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "קורס " + i + " שעות נ״ז", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "קורס " + i + " ציון חייב להיות A, B, C, D או F." };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "קורס " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "קורס " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "הוסיפו לפחות קורס אחד עם ציון ונקודות זכות." };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "סך נקודות ציון " + fmtNum(r.totalPoints, 2) + " על פני " + r.totalCredits + " נקודות זכות."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "הממוצע שלכם: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "ראש הסולם: 4.00";
ctx.bar.setAttribute("aria-label", "תרשים המציג ממוצע " + fmtNum(r.gpa, 2) + " מתוך 4.00");
var rows = [["סך נקודות הזכות", "" + r.totalCredits], ["סך נקודות ציון", fmtNum(r.totalPoints, 2)], ["ממוצע (התוצאה שלכם)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["קורס " + (i + 1) + " (" + c.grade + ", " + c.credits + " נקודות זכות)", fmtNum(c.points, 2) + " נקודות"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "הכנסה שנתית" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "תשלומי חובות חודשיים אחרים" }, { id: "rate", label: "שיעור משכנתא" }, { id: "years", label: "תקופת משכנתא" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "תקופת המשכנתא לא יכולה להיות אפס שנים." };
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
sentenceText: "תשלום חודשי הגדול ביותר " + money(r.payment) + " תומך בהלוואה של " + money(r.loan) + "; עם ה-" + money(r.deposit) + " מקדמה המחיר הגבוה ביותר הוא " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "הלוואה גדולה ביותר: " + money(r.loan);
ctx.legendB.textContent = "מקדמה: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "תרשים המציג את ההלוואה הגדולה ביותר " + money(r.loan) + " מתוך המחיר הגבוה ביותר " + money(r.price));
renderTable(ctx.breakBody, [
["הכנסה חודשית", money(r.income / 12)],
["28% מההכנסה החודשית", money(r.income / 12 * 0.28)],
["תשלום חודשי הגדול ביותר (אחרי חובות)", money(r.payment)],
["הלוואה גדולה ביותר", money(r.loan)],
["Deposit", money(r.deposit)],
["מחיר בית מרבי", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "בחרו זכר או נקבה." };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " ק״ג"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "טווח בריא " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " ק״ג (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " פאונד). אידיאלי לפי Devine: " + fmtNum(r.devine, 1) + " ק״ג."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "טווח בריא: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " ק״ג";
ctx.legendB.textContent = "אידיאלי לפי Devine: " + fmtNum(r.devine, 1) + " ק״ג";
ctx.bar.setAttribute("aria-label", "תרשים המציג את המשקל האידיאלי לפי Devine בתוך הטווח הבריא");
renderTable(ctx.breakBody, [
["משקל בריא נמוך ביותר", fmtNum(r.low, 1) + " ק״ג"],
["משקל בריא מרבי", fmtNum(r.high, 1) + " ק״ג"],
["משקל בריא נמוך ביותר", fmtNum(r.low * 2.20462, 1) + " פאונד"],
["משקל בריא מרבי", fmtNum(r.high * 2.20462, 1) + " פאונד"],
["משקל אידיאלי לפי Devine", fmtNum(r.devine, 1) + " ק״ג"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "שיעור אינפלציה שנתי" }]);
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
sentenceText: r.amount === 0 ? "סכום של $0.00 נשאר $0.00, לא משנה מה השיעור." :
money(r.amount) + " מ-" + r.years + " שנים לפני ב-" + fmtNum(r.rate, 2) + "% בשנה הוא " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "סכום מהעבר: " + money(r.amount);
ctx.legendB.textContent = "הסכום של היום: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום מהעבר " + money(r.amount) + " מתוך הסכום של היום " + money(r.adjusted));
renderTable(ctx.breakBody, [
["סכום בשנה שעברה", money(r.amount)],
["סכום בכסף של היום (התוצאה שלכם)", money(r.adjusted)],
["עלייה בדולרים", money(rise)],
["עלייה באחוזים", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["אותו סכום ב-2% בשנה", money(r.amount * Math.pow(1.02, r.years))],
["אותו סכום ב-5% בשנה", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "סכום הלוואה A" }, { id: "rate_a", label: "שיעור הלוואה A" }, { id: "years_a", label: "תקופת הלוואה A" }, { id: "amount_b", label: "סכום הלוואה B" }, { id: "rate_b", label: "שיעור הלוואה B" }, { id: "years_b", label: "תקופת הלוואה B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "תקופת הלוואה לא יכולה להיות אפס שנים." };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "הלוואה A עולה " + money(r.ib - r.ia) + " פחות בריבית הכוללת";
if (r.ib < r.ia) return "הלוואה A עולה " + money(r.ia - r.ib) + " יותר בריבית הכוללת";
return "שתי ההלוואות עולות אותו דבר בריבית הכוללת";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "הלוואה A: " + money(r.pa) + " בחודש, " + money(r.ia) + " ריבית. הלוואה B: " + money(r.pb) + " בחודש, " + money(r.ib) + " ריבית."
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "ריבית הלוואה זולה יותר: " + money(cheaper);
ctx.legendB.textContent = "ריבית הלוואה יקרה יותר: " + money(dearer);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הריבית הכוללת הזולה יותר " + money(cheaper) + " מול היקר ביותר " + money(dearer));
renderTable(ctx.breakBody, [
["תשלום חודשי של הלוואה A", money(r.pa)],
["ריבית כוללת של הלוואה A", money(r.ia)],
["סכום ששולם של הלוואה A", money(r.ta)],
["תשלום חודשי של הלוואה B", money(r.pb)],
["ריבית כוללת של הלוואה B", money(r.ib)],
["סכום ששולם של הלוואה B", money(r.tb)],
["הפרש בריבית הכוללת", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "קלוריות יומיות" },
{ id: "protein", label: "אחוז חלבון", max: 100 },
{ id: "carbs", label: "אחוז פחמימות", max: 100 },
{ id: "fat", label: "אחוז שומן", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "חלבון " + r.protein + " גרם, פחמימות " + r.carbs + " גרם, שומן " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "חלבון נותן " + kcalP + " קלוריות, פחמימות " + kcalC + " ושומן " + kcalF + ", מהגרמים המעוגלים."
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "קלוריות חלבון: " + kcalP;
ctx.legendB.textContent = "קלוריות פחמימות ושומן: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "תרשים המציג קלוריות חלבון מתוך הסכום הכולל");
renderTable(ctx.breakBody, [
["Protein", r.protein + " גרם (" + kcalP + " קלוריות)"],
["Carbs", r.carbs + " גרם (" + kcalC + " קלוריות)"],
["Fat", r.fat + " גרם (" + kcalF + " קלוריות)"],
["סכום כולל מהגרמים המעוגלים", total + " קלוריות"]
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
format: function (r) { return fmtPace(r.perKm) + " דק׳/ק״מ, " + fmtPace(r.perMile) + " דק׳/מייל"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "מהירות " + fmtNum(kmh, 2) + " קמ״ש (" + fmtNum(mph, 2) + " מייל/שעה) על פני " + fmtNum(r.distance, 2) + " ק״מ ב-" + fmtNum(r.time, 2) + " דקות."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "קצב לק״מ: " + fmtPace(r.perKm) + " דק׳/ק״מ";
ctx.legendB.textContent = "קצב למייל: " + fmtPace(r.perMile) + " דק׳/מייל";
ctx.bar.setAttribute("aria-label", "תרשים המציג מהירות " + fmtNum(kmh, 2) + " קמ״ש מתוך 20 קמ״ש");
renderTable(ctx.breakBody, [
["קצב לקילומטר", fmtPace(r.perKm) + " דק׳/ק״מ"],
["קצב למייל", fmtPace(r.perMile) + " דק׳/מייל"],
["Speed", fmtNum(kmh, 2) + " קמ״ש"],
["Speed", fmtNum(mph, 2) + " מייל/שעה"],
["Distance", fmtNum(r.distance, 2) + " ק״מ"],
["Time", fmtNum(r.time, 2) + " דקות"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "בחרו תאריך תקין ליום הראשון של הווסת האחרונה שלכם." };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "הווסת האחרונה לא יכולה להתחיל בעתיד." };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "אחרי תאריך היעד" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "זה 40 שבועות מהיום הראשון של הווסת האחרונה. אתם בערך " + r.weeks + " שבועות בהיריון היום."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "שבועות בהיריון: " + r.weeks;
ctx.legendB.textContent = "היריון מלא: 40 שבועות";
ctx.bar.setAttribute("aria-label", "תרשים המציג " + r.weeks + " שבועות מתוך 40");
renderTable(ctx.breakBody, [
["תאריך לידה משוער (התוצאה שלכם)", fmtDate(r.due)],
["שבוע היריון", r.weeks + " שבועות"],
["Trimester", r.trimester],
["היום הראשון של הווסת האחרונה", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "יתרת הלוואה" }, { id: "current_rate", label: "שיעור נוכחי" }, { id: "new_rate", label: "שיעור חדש" }, { id: "years", label: "תקופת הלוואה חדשה" }, { id: "costs", label: "עמלות מיחזור" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "תקופת ההלוואה החדשה לא יכולה להיות אפס שנים." };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "חסכו " + money(r.saving) + " בחודש";
if (r.saving < 0) return "עלויות " + money(-r.saving) + " יותר בחודש";
return "אין שינוי בתשלום החודשי";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "תשלום ישן " + money(r.oldPayment) + ", תשלום חדש " + money(r.newPayment) + ". " +
(r.saving > 0 ? "ה-" + money(r.costs) + " עמלות מחזירות את עצמן בעוד " + r.breakEven + " חודשים." :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "התשלומים זהים.")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "חיסכון חודשי: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "תשלום חודשי ישן: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "תרשים המציג את החיסכון החודשי " + money(Math.max(0, r.saving)) + " מול התשלום הישן " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["תשלום חודשי ישן", money(r.oldPayment)],
["תשלום חודשי חדש", money(r.newPayment)],
["חיסכון חודשי (התוצאה שלכם)", money(r.saving)],
["עמלות מיחזור", money(r.costs)],
["חודש איזון", r.breakEven !== null ? r.breakEven + " חודשים" : "אין חודש איזון"],
["חיסכון לאורך כל התקופה (אחרי עמלות)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "שכירות חודשית" }, { id: "price", label: "מחיר בית" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "שיעור משכנתא" }, { id: "years", label: "שנים להשוואה" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "מספר השנים לא יכול להיות אפס." };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "המקדמה לא יכולה להיות יותר ממחיר הבית." };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "קנייה זולה יותר ב-" + money(r.renting - r.buying);
if (r.renting < r.buying) return "שכירות זולה יותר ב-" + money(r.buying - r.renting);
return "שניהם עולים אותו דבר";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "עלויות קנייה " + money(r.buying) + " על פני " + r.years + " שנים; שכירות עולה " + money(r.renting) + ". " +
(r.breakEven !== null ? "שני הסכומים הכוללים נפגשים אחרי כ-" + fmtNum(r.breakEven, 2) + " שנים." : "השכירות נמוכה מהתשלום החודשי למשכנתא, אז שני הסכומים הכוללים לעולם לא נפגשים.")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "סכום הבחירה הזולה יותר: " + money(cheaper);
ctx.legendB.textContent = "סכום הבחירה היקרה ביותר: " + money(dearer);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום הכולל הזול יותר " + money(cheaper) + " מול הסכום היקר ביותר " + money(dearer));
renderTable(ctx.breakBody, [
["תשלום משכנתא חודשי (תקופה של 30 שנה)", money(r.payment)],
["עלות כוללת של קנייה על פני " + r.years + " שנים", money(r.buying)],
["עלות כוללת של שכירות על פני " + r.years + " שנים", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["שנת איזון", r.breakEven !== null ? "בערך " + fmtNum(r.breakEven, 2) + " שנים" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "אחוז הנחה", max: 100 },
{ id: "tax", label: "אחוז מס", max: 100 },
{ id: "tip", label: "אחוז טיפ", max: 100 }]);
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
sentenceText: "אחרי " + money(r.discountAmount) + " הנחה, " + money(r.taxAmount) + " מס ו-" + money(r.tipAmount) + " טיפ, הסכום הכולל הוא " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "סכום סופי: " + money(r.total);
ctx.legendB.textContent = "מחיר לפני הנחה: " + money(r.price);
ctx.bar.setAttribute("aria-label", "תרשים המציג את הסכום הסופי " + money(r.total) + " מול המחיר ההתחלתי " + money(r.price));
renderTable(ctx.breakBody, [
["מחיר לפני הנחה", money(r.price)],
["הנחה (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["מחיר אחרי הנחה", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["סכום סופי (התוצאה שלכם)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "בחרו מה אתם ממירים: אורך, משקל, נפח, טמפרטורה, שטח או מהירות." };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "בחרו יחידת טמפרטורה: צלזיוס, פרנהייט או קלווין." };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "בחרו יחידת מקור ויחידת יעד עבור " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " הוא " + fmtNum(r.converted, 4) + " " + r.to + ". ההפוך הוא 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "הומר: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "מקורי: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "תרשים המציג את הערך שהומר " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["ערך שהומר (התוצאה שלכם)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["מקדם המרה", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["המרה הפוכה", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "מחיר חבילה A" }, { id: "size_a", label: "גודל חבילה A" }, { id: "price_b", label: "מחיר חבילה B" }, { id: "size_b", label: "גודל חבילה B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "חבילה A היא הערך הטוב יותר";
if (r.ub < r.ua) return "חבילה B היא הערך הטוב יותר";
return "שתי החבילות עולות אותו דבר";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "חבילה A חוסכת $" + fmtNum(r.ub - r.ua, 4) + " ליחידה." :
r.ub < r.ua ? "חבילה B חוסכת $" + fmtNum(r.ua - r.ub, 4) + " ליחידה." : "שתי החבילות עולות אותו דבר ליחידה.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "חבילה A: $" + fmtNum(r.ua, 4) + " ליחידה. חבילה B: $" + fmtNum(r.ub, 4) + " ליחידה. " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "חבילה זולה יותר: $" + fmtNum(cheaper, 4) + " ליחידה";
ctx.legendB.textContent = "חבילה יקרה יותר: $" + fmtNum(dearer, 4) + " ליחידה";
ctx.bar.setAttribute("aria-label", "תרשים המציג את מחיר היחידה הזול יותר מול היקר ביותר");
renderTable(ctx.breakBody, [
["מחיר יחידה של חבילה A", "$" + fmtNum(r.ua, 4) + " ליחידה"],
["מחיר יחידה של חבילה B", "$" + fmtNum(r.ub, 4) + " ליחידה"],
["הפרש ליחידה", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["ערך טוב יותר (התוצאה שלכם)", verdict]
]);
}
};
