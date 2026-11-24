ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "ローン金額" }, { id: "rate", label: "年利" }, { id: "years", label: "ローン期間" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ローン期間は0年にできません。" };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "月々の支払いは " + money(r.payment) + "。以上 " + r.years + " " + pluralWord(r.years, "year", "years") + " 支払います " + money(total) + " の合計、そのうち " + money(r.totalInterest) + " は利息です。"
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "ローン金額： " + money(r.amount);
ctx.legendB.textContent = "利息の合計： " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "棒グラフ：ローン金額 " + money(r.amount) + " 支払い合計から " + money(total));
var rows = [["月々の支払い", money(r.payment)], ["支払い合計（ " + r.years + " 年", money(total)], ["利息の合計", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["年 " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["年 " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["年 " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["月 " + m.month + " 支払い", money(r.payment) + " （利息 " + money(m.interest) + "、元金 " + money(m.principal) + "、残高 " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "男性か女性か選んでください。" };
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
cat = v < 6 ? "必須脂肪" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "必須脂肪" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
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
sentenceText: "体脂肪率 約 " + fmtNum(r.value, 1) + "%（米海軍式）。区分： " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "体脂肪率： " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "区分： " + r.category;
ctx.bar.setAttribute("aria-label", "棒グラフ：体脂肪率 " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["体脂肪率（あなたの結果）", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " kg"],
["脂肪量", fmtNum(r.fatMass, 1) + " kg"],
["除脂肪体重", fmtNum(r.leanMass, 1) + " kg"],
["ウエストから首回りを引いたもの", fmtNum(r.waist - r.neck, 2) + " cm"],
["Height", fmtNum(r.height, 2) + " cm"]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "月収" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "必要 " + money(r.needs) + "、欲しいもの " + money(r.wants) + "、貯蓄 " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "必要50%、欲しいもの30%、貯蓄20%、 " + money(r.income) + " 税金後の月額。"
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "必要（50%）： " + money(r.needs);
ctx.legendB.textContent = "欲しいもの（30%）と貯蓄（20%）： " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "棒グラフ：収入の50%の必要分");
renderTable(ctx.breakBody, [
["税金後の月収", money(r.income)],
["必要（50%）", money(r.needs)],
["欲しいもの（30%）", money(r.wants)],
["貯蓄（20%）", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "カードの残高" }, { id: "rate", label: "年利" }, { id: "payment", label: "月々の支払い" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "月々の支払いは$0.00より大きくなければなりません。" };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "支払いは " + money(r.values.payment) + " 月々の利息 " + money(firstInterest) + "、そのため残高は決して減りません。" };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " か月、 " + money(r.interest) + " 利息"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "支払い合計 " + money(r.totalPaid) + " を超えて " + r.months + " か月。最初の月の利息 " + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "カードの残高： " + money(r.balance);
ctx.legendB.textContent = "利息の合計： " + money(r.interest);
ctx.bar.setAttribute("aria-label", "棒グラフ：カードの残高 " + money(r.balance) + " 支払い合計から " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["カードを返済するまでの月数", r.months + " か月"],
["支払い合計", money(r.totalPaid)],
["利息の合計（あなたの結果）", money(r.interest)],
["最初の月の利息", money(r.firstInterest)],
["最後の支払い", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "為替レート" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " 金利 " + fmtNum(r.rate, 2) + " に換算されます " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "金額： " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "換算された金額： " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：金額 " + fmtNum(r.amount, 2) + " 換算額に対して " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["換算する金額", fmtNum(r.amount, 2)],
["為替レート（自分で入力したもの）", fmtNum(r.rate, 2)],
["換算された金額（あなたの結果）", fmtNum(r.converted, 2)],
["逆レート", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["レート1.00での同じ金額", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "月々の支払い合計" }, { id: "balance1", label: "借金1の残高" }, { id: "rate1", label: "借金1の年利" }, { id: "balance2", label: "借金2の残高" }, { id: "rate2", label: "借金2の年利" }, { id: "balance3", label: "借金3の残高" }, { id: "rate3", label: "借金3の年利" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "月々の支払いは$0.00より大きくなければなりません。" };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "借金 " + i });
});
if (!debts.length) return { state: "invalid", message: "残高が$0.00を超える借金を少なくとも1つ追加してください。" };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "支払いは " + money(r.values.payment) + " 月々の利息 " + money(firstInterest) + "、そのため借金は決して減りません。" };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "この支払いでは借金は決して返済できません。" };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "スノーボール方式： " + r.snow.months + " か月、 " + money(r.snow.interest) + " 利息。アバランチ方式： " + r.aval.months + " か月、 " + money(r.aval.interest) + " 利息。";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "借金の合計 " + money(r.total) + "。スノーボール方式の順番： " + r.snowOrder + "。アバランチ方式の順番： " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "借金の合計： " + money(r.total);
ctx.legendB.textContent = "アバランチ方式の利息： " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "棒グラフ：借金の合計 " + money(r.total) + " 借金から抜け出すまでの期間とアバランチ方式の利息");
renderTable(ctx.breakBody, [
["借金の合計", money(r.total)],
["月々の支払い", money(r.payment)],
["スノーボール方式の月数", r.snow.months + " か月"],
["スノーボール方式の利息", money(r.snow.interest)],
["アバランチ方式の月数", r.aval.months + " か月"],
["アバランチ方式の利息", money(r.aval.interest)],
["スノーボール方式の順番", r.snowOrder],
["アバランチ方式の順番", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "住宅価格" }, { id: "percent", label: "頭金の割合", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "頭金 " + money(r.deposit) + " における " + money(r.price) + " 住宅の場合、ローンは " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "頭金： " + money(r.deposit);
ctx.legendB.textContent = "借りる残りのローン： " + money(r.loan);
ctx.bar.setAttribute("aria-label", "棒グラフ：頭金 " + money(r.deposit) + " 住宅価格から " + money(r.price));
renderTable(ctx.breakBody, [
["住宅価格", money(r.price)],
["頭金の割合", fmtNum(r.percent, 2) + "%"],
["頭金（あなたの結果）", money(r.deposit)],
["借りる残りのローン", money(r.loan)],
["5%の頭金", money(r.price * 0.05)],
["10%の頭金", money(r.price * 0.10)],
["20%の頭金", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "1年間に走るマイル数" }, { id: "mpg", label: "1ガロンあたりのマイル数" }, { id: "fuel_price", label: "1ガロンあたりのガソリン価格" }, { id: "kwh_per_mile", label: "1マイルあたりのkWh" }, { id: "elec_price", label: "1 kWhあたりの電気料金" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "ガソリン： " + money(r.petrol) + " 年間、電気： " + money(r.ev) + " 年間"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "年間0マイルの場合、両方とも年間$0.00です。";
else if (r.petrol < r.ev) sentence = "ガソリン代 " + money(diff) + " 年あたり少なく。ガソリンは " + money(r.petrol / r.miles) + " 1マイルあたり。電気は " + money(r.ev / r.miles) + " 1マイルあたり。";
else if (r.ev < r.petrol) sentence = "電気代 " + money(diff) + " 年あたり少なく。ガソリンは " + money(r.petrol / r.miles) + " 1マイルあたり。電気は " + money(r.ev / r.miles) + " 1マイルあたり。";
else sentence = "両方とも年間のコストは同じです。";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "ガソリン： " + money(r.petrol) + " 年間";
ctx.legendB.textContent = "電気： " + money(r.ev) + " 年間";
ctx.bar.setAttribute("aria-label", "棒グラフ：最も高いものに対する安い方の年間のコスト");
renderTable(ctx.breakBody, [
["年間のガソリン代", money(r.petrol)],
["年間の電気代", money(r.ev)],
["1年あたりの差額", money(diff)],
["1マイルあたりのガソリン代", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["1マイルあたりの電気代", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "科目 " + i + " 単位時間", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "科目 " + i + "成績はA、B、C、D、Fのいずれかでなければなりません。" };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "科目 " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "科目 " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "成績と単位のある科目を少なくとも1つ追加してください。" };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "成績ポイントの合計 " + fmtNum(r.totalPoints, 2) + " を超えて " + r.totalCredits + " 単位。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA： " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "目盛りの上限：4.00";
ctx.bar.setAttribute("aria-label", "棒グラフ：GPA " + fmtNum(r.gpa, 2) + " 4.00のうち");
var rows = [["控除の合計", "" + r.totalCredits], ["成績ポイントの合計", fmtNum(r.totalPoints, 2)], ["GPA（あなたの結果）", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["科目 " + (i + 1) + " (" + c.grade + ", " + c.credits + " 単位）", fmtNum(c.points, 2) + " ポイント"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "年収" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "その他の月々の借金の支払い" }, { id: "rate", label: "住宅ローン金利" }, { id: "years", label: "住宅ローン期間" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "住宅ローン期間は0年にできません。" };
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
sentenceText: "最も大きな月々の支払い " + money(r.payment) + " ローンを支えます " + money(r.loan) + "；自分の " + money(r.deposit) + " 頭金の場合、最も高い価格は " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "最も大きなローン： " + money(r.loan);
ctx.legendB.textContent = "頭金： " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "棒グラフ：最も大きなローン " + money(r.loan) + " 最も高い価格から " + money(r.price));
renderTable(ctx.breakBody, [
["月収", money(r.income / 12)],
["月収の28%", money(r.income / 12 * 0.28)],
["最も大きな月々の支払い（借金の後）", money(r.payment)],
["最も大きなローン", money(r.loan)],
["Deposit", money(r.deposit)],
["最も高い住宅価格", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "男性か女性か選んでください。" };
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
sentenceText: "健康的な範囲 " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg（" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " lb）。Devineの理想体重： " + fmtNum(r.devine, 1) + " kg。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "健康的な範囲： " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " kg";
ctx.legendB.textContent = "Devineの理想体重： " + fmtNum(r.devine, 1) + " kg";
ctx.bar.setAttribute("aria-label", "棒グラフ：健康的な範囲の中のDevineの理想体重");
renderTable(ctx.breakBody, [
["最も低い健康的な体重", fmtNum(r.low, 1) + " kg"],
["最も高い健康的な体重", fmtNum(r.high, 1) + " kg"],
["最も低い健康的な体重", fmtNum(r.low * 2.20462, 1) + " lb"],
["最も高い健康的な体重", fmtNum(r.high * 2.20462, 1) + " lb"],
["Devineの理想体重", fmtNum(r.devine, 1) + " kg"]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "年間のインフレ率" }]);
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
sentenceText: r.amount === 0 ? "$0.00の金額は、金利にかかわらず$0.00のままです。" :
money(r.amount) + " から " + r.years + " 年前の " + fmtNum(r.rate, 2) + "% 年間は " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "過去の金額： " + money(r.amount);
ctx.legendB.textContent = "今日の金額： " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "棒グラフ：過去の金額 " + money(r.amount) + " 今日の金額から " + money(r.adjusted));
renderTable(ctx.breakBody, [
["過去の年の金額", money(r.amount)],
["今日のお金での金額（あなたの結果）", money(r.adjusted)],
["ドルでの上昇", money(rise)],
["パーセントでの上昇", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["年2%での同じ金額", money(r.amount * Math.pow(1.02, r.years))],
["年5%での同じ金額", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "ローンAの金額" }, { id: "rate_a", label: "ローンAの金利" }, { id: "years_a", label: "ローンAの期間" }, { id: "amount_b", label: "ローンBの金額" }, { id: "rate_b", label: "ローンBの金利" }, { id: "years_b", label: "ローンBの期間" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "ローン期間は0年にできません。" };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "ローンAのコスト " + money(r.ib - r.ia) + " 利息の合計が少なくなる";
if (r.ib < r.ia) return "ローンAのコスト " + money(r.ia - r.ib) + " 利息の合計が多くなる";
return "両方のローンの利息の合計は同じです";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ローンA： " + money(r.pa) + " か月、 " + money(r.ia) + " 利息。ローンB： " + money(r.pb) + " か月、 " + money(r.ib) + " 利息。"
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "安い方のローンの利息： " + money(cheaper);
ctx.legendB.textContent = "高い方のローンの利息： " + money(dearer);
ctx.bar.setAttribute("aria-label", "棒グラフ：安い方の利息の合計 " + money(cheaper) + " 最も高いものに対して " + money(dearer));
renderTable(ctx.breakBody, [
["ローンAの月々の支払い", money(r.pa)],
["ローンAの利息の合計", money(r.ia)],
["ローンAの支払い合計", money(r.ta)],
["ローンBの月々の支払い", money(r.pb)],
["ローンBの利息の合計", money(r.ib)],
["ローンBの支払い合計", money(r.tb)],
["利息の合計の差額", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "1日のカロリー" },
{ id: "protein", label: "タンパク質の割合", max: 100 },
{ id: "carbs", label: "炭水化物の割合", max: 100 },
{ id: "fat", label: "脂肪率", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "タンパク質 " + r.protein + " g、炭水化物 " + r.carbs + " g、脂質 " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "タンパク質が与える " + kcalP + " カロリー、炭水化物 " + kcalC + " と脂質 " + kcalF + "、丸めたグラムから。"
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "タンパク質のカロリー： " + kcalP;
ctx.legendB.textContent = "炭水化物と脂質のカロリー： " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "棒グラフ：合計に対するタンパク質のカロリー");
renderTable(ctx.breakBody, [
["Protein", r.protein + " g（" + kcalP + " カロリー）"],
["Carbs", r.carbs + " g（" + kcalC + " カロリー）"],
["Fat", r.fat + " g（" + kcalF + " カロリー）"],
["丸めたグラムからの合計", total + " カロリー"]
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
format: function (r) { return fmtPace(r.perKm) + " min/km、 " + fmtPace(r.perMile) + " min/mile"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "速度 " + fmtNum(kmh, 2) + " km/h（" + fmtNum(mph, 2) + " mph）で " + fmtNum(r.distance, 2) + " kmで " + fmtNum(r.time, 2) + " 分。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "1 kmあたりのペース： " + fmtPace(r.perKm) + " min/km";
ctx.legendB.textContent = "1マイルあたりのペース： " + fmtPace(r.perMile) + " min/mile";
ctx.bar.setAttribute("aria-label", "棒グラフ：速度 " + fmtNum(kmh, 2) + " km/h（20 km/hのうち）");
renderTable(ctx.breakBody, [
["1キロメートルあたりのペース", fmtPace(r.perKm) + " min/km"],
["1マイルあたりのペース", fmtPace(r.perMile) + " min/mile"],
["Speed", fmtNum(kmh, 2) + " km/h"],
["Speed", fmtNum(mph, 2) + " mph"],
["Distance", fmtNum(r.distance, 2) + " km"],
["Time", fmtNum(r.time, 2) + " 分"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "最終月経の初日に有効な日付を選んでください。" };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "最終月経は将来に始まることはありません。" };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "支払期日を過ぎています" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "最終月経の初日から40週間です。あなたは約 " + r.weeks + " 週間妊娠しています。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "妊娠週数： " + r.weeks;
ctx.legendB.textContent = "妊娠全期間：40週間";
ctx.bar.setAttribute("aria-label", "棒グラフ： " + r.weeks + " 週間のうち40週間");
renderTable(ctx.breakBody, [
["出産予定日（あなたの結果）", fmtDate(r.due)],
["妊娠週", r.weeks + " 週間"],
["Trimester", r.trimester],
["最終月経の初日", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "ローン残高" }, { id: "current_rate", label: "現在の金利" }, { id: "new_rate", label: "新しい金利" }, { id: "years", label: "新しいローン期間" }, { id: "costs", label: "借り換え手数料" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "新しいローン期間は0年にできません。" };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "貯める " + money(r.saving) + " か月あたり";
if (r.saving < 0) return "費用 " + money(-r.saving) + " 月あたり多く";
return "月々の支払いに変化なし";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "古い支払い " + money(r.oldPayment) + "、新しい支払い " + money(r.newPayment) + ". " +
(r.saving > 0 ? "その " + money(r.costs) + " 手数料が元が取れるまでの期間は " + r.breakEven + " か月。" :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "支払いは同じです。")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "月々の節約額： " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "古い月々の支払い： " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "棒グラフ：月々の節約額 " + money(Math.max(0, r.saving)) + " 古い支払いに対して " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["古い月々の支払い", money(r.oldPayment)],
["新しい月々の支払い", money(r.newPayment)],
["月々の節約額（あなたの結果）", money(r.saving)],
["借り換え手数料", money(r.costs)],
["損益分岐月", r.breakEven !== null ? r.breakEven + " か月" : "損益分岐月なし"],
["期間全体の節約額（手数料の後）", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "月々の家賃" }, { id: "price", label: "住宅価格" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "住宅ローン金利" }, { id: "years", label: "比べる年数" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "年数は0にできません。" };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "頭金は住宅価格を超えることはできません。" };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "購入の方が安い額は " + money(r.renting - r.buying);
if (r.renting < r.buying) return "賃貸の方が安い額は " + money(r.buying - r.renting);
return "両方とも同じコストです";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "購入費用 " + money(r.buying) + " を超えて " + r.years + " 年。賃貸は " + money(r.renting) + ". " +
(r.breakEven !== null ? "2つの合計は約 " + fmtNum(r.breakEven, 2) + " 年。" : "家賃が月々の住宅ローンの支払いより低いので、2つの合計は決して一致しません。")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "安い方の選択の合計： " + money(cheaper);
ctx.legendB.textContent = "高い方の選択の合計： " + money(dearer);
ctx.bar.setAttribute("aria-label", "棒グラフ：安い方の合計 " + money(cheaper) + " 最も高い合計に対して " + money(dearer));
renderTable(ctx.breakBody, [
["月々の住宅ローンの支払い（30年）", money(r.payment)],
["購入の合計コスト（ " + r.years + " 年", money(r.buying)],
["賃貸の合計コスト（ " + r.years + " 年", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["損益分岐年", r.breakEven !== null ? "約 " + fmtNum(r.breakEven, 2) + " 年" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "割引率", max: 100 },
{ id: "tax", label: "税率", max: 100 },
{ id: "tip", label: "チップの割合", max: 100 }]);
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
sentenceText: " の後 " + money(r.discountAmount) + " 割引、 " + money(r.taxAmount) + " 税金と " + money(r.tipAmount) + " チップ、合計は " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "最終合計： " + money(r.total);
ctx.legendB.textContent = "割引前の価格： " + money(r.price);
ctx.bar.setAttribute("aria-label", "棒グラフ：最終合計 " + money(r.total) + " 開始価格に対して " + money(r.price));
renderTable(ctx.breakBody, [
["割引前の価格", money(r.price)],
["割引（" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["割引後の価格", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["最終合計（あなたの結果）", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "換算するものを選んでください。長さ、重さ、体積、温度、面積、速度です。" };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "温度の単位を選んでください。摂氏、華氏、ケルビンです。" };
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
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: " の換算元と換算先の単位を選んでください" + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " は " + fmtNum(r.converted, 4) + " " + r.to + "。逆レートは1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "換算： " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "元の： " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "棒グラフ：換算された値 " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["換算された値（あなたの結果）", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["換算係数", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["逆の換算", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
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
var r = readAll(inputs, [{ id: "price_a", label: "パックAの価格" }, { id: "size_a", label: "パックAのサイズ" }, { id: "price_b", label: "パックBの価格" }, { id: "size_b", label: "パックBのサイズ" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "パックAの方がお得です";
if (r.ub < r.ua) return "パックBの方がお得です";
return "両方のパックのコストは同じです";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "パックAの節約額は$" + fmtNum(r.ub - r.ua, 4) + " 1単位あたり。" :
r.ub < r.ua ? "パックBの節約額は$" + fmtNum(r.ua - r.ub, 4) + " 1単位あたり。" : "両方のパックの単価は同じです。";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "パックA：$" + fmtNum(r.ua, 4) + " 1単位あたり。パックB：$" + fmtNum(r.ub, 4) + " 1単位あたり。 " + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "安い方のパック：$" + fmtNum(cheaper, 4) + " 1単位あたり";
ctx.legendB.textContent = "高い方のパック：$" + fmtNum(dearer, 4) + " 1単位あたり";
ctx.bar.setAttribute("aria-label", "棒グラフ：最も高いものに対する安い方の単価");
renderTable(ctx.breakBody, [
["パックAの単価", "$" + fmtNum(r.ua, 4) + " 1単位あたり"],
["パックBの単価", "$" + fmtNum(r.ub, 4) + " 1単位あたり"],
["1単位あたりの差額", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["お得な方（あなたの結果）", verdict]
]);
}
};
