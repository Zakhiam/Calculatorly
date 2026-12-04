ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "開始日が終了日より後です。" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return "営業日" + r.business + "日"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "から " + fmtDate(r.start) + " へ " + fmtDate(r.end) + " あります " + r.total + " 日の合計、 " + r.weekend + " のうち週末の日があり、残りは " + r.business + " 営業日。"
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "営業日： " + r.business;
ctx.legendB.textContent = "週末の日： " + r.weekend;
ctx.bar.setAttribute("aria-label", "棒グラフ：合計日数のうちの営業日");
renderTable(ctx.breakBody, [
["開始日", fmtDate(r.start)],
["終了日", fmtDate(r.end)],
["合計日数（両端を含む）", "" + r.total],
["週末の日", "" + r.weekend],
["営業日（あなたの結果）", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "長さは0より大きくなければなりません。" }],
["width", { min: 0, rangeMsg: "長さは0より大きくなければなりません。" }],
["depth", { min: 0, rangeMsg: "長さは0より大きくなければなりません。" }],
["waste", { min: 0, max: 100, rangeMsg: "ロスは0%〜100%の間でなければなりません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "長さは0より大きくなければなりません。" };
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
sentenceText: "スラブに必要なのは " + fmtNum(r.withWaste, 2) + " m³のコンクリート（ロス込み）、つまり " + r.bags + " 25 kgの袋で、重さは " + fmtNum(r.weight, 2) + " kg。"
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "注文する体積： " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "ロスなしの体積： " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "棒グラフ：5立方メートルのうち注文する体積");
renderTable(ctx.breakBody, [
["ロスなしの体積", fmtNum(r.vol, 2) + " m³"],
["ロス込みの体積（あなたの結果）", fmtNum(r.withWaste, 2) + " m³"],
["必要な25 kgの袋", "" + r.bags],
["コンクリートの重さ", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "その日付は有効ではありません。日付ピッカーを使ってください。" };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "目標日は過去です。" };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + "日、" + r.hours + "時間、" + r.minutes + "分、" + r.seconds + "秒";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: " まで " + fmtDate(r.target) + " あります " + r.days + " 日、 " + r.hours + " 時間、 " + r.minutes + " 分と " + r.seconds + " 秒残っています。ページを更新すると数え方が更新されます。"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "残りの日数： " + r.days;
ctx.legendB.textContent = "目標日： " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "棒グラフ：1年のうちの残りの日数");
renderTable(ctx.breakBody, [
["目標日", fmtDate(r.target)],
["残りの日数", "" + r.days],
["残りの週数", fmtNum(r.days / 7, 2)],
["残りの時間の合計", fmtNum(r.days * 24 + r.hours, 0)],
["残り時間（あなたの結果）", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "金利は0%〜100%の間でなければなりません。" }],
["variable_rate", { min: 0, max: 100, rangeMsg: "金利は0%〜100%の間でなければなりません。" }],
["term", { min: 1, max: 50, rangeMsg: "期間は1〜50年の間でなければなりません。" }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "両方のローンの総額は同じです。$" + fmtNum(r.fixedTotal, 2) + "です。";
if (r.fixedTotal < r.varTotal) return "固定金利のほうが$" + fmtNum(r.varTotal - r.fixedTotal, 2) + "安い";
return "変動の方が$" + fmtNum(r.fixedTotal - r.varTotal, 2) + "安い";
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "固定費 " + fmtMoney("USD", r.fixedTotal) + " の合計で、変動費は " + fmtMoney("USD", r.varTotal) + " の合計で " + r.months + " か月、変動金利が動かない場合。"
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "固定の合計： " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "変動の合計： " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "棒グラフ：高い方の合計に対する安い方の合計");
renderTable(ctx.breakBody, [
["固定の月々の支払い", fmtMoney("USD", r.fixedPay)],
["変動の月々の支払い", fmtMoney("USD", r.varPay)],
["固定の合計コスト", fmtMoney("USD", r.fixedTotal)],
["変動の合計コスト", fmtMoney("USD", r.varTotal)],
["差額（あなたの結果）", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["costs", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["hours", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return "時給" + fmtMoney("USD", r.rate); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "まかなうには " + fmtMoney("USD", r.total) + " を超えて " + fmtNum(r.hours, 2) + " 請求可能な時間、請求額は " + fmtMoney("USD", r.rate) + " 時間あたり。"
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "目標収入： " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "事業費： " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "棒グラフ：まかなう年間の合計に対する目標収入");
renderTable(ctx.breakBody, [
["目標年収", fmtMoney("USD", r.salary)],
["年間の事業費", fmtMoney("USD", r.costs)],
["まかなう年間の合計", fmtMoney("USD", r.total)],
["請求可能な時間", fmtNum(r.hours, 2)],
["時給（あなたの結果）", fmtMoney("USD", r.rate) + " 1時間あたり"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["rate", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "支払日は支払期日より前なので、遅延利息はかかりません。" };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " 請求書は " + fmtNum(r.rate, 2) + "% 年間、支払う " + r.days + " 日遅れ、支払うべき額は " + fmtMoney("USD", r.interest) + " の利息。"
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "遅れた日数： " + r.days;
ctx.legendB.textContent = "利息： " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "棒グラフ：1年のうちの遅れた日数");
renderTable(ctx.breakBody, [
["請求書の金額", fmtMoney("USD", r.amount)],
["年利", fmtNum(r.rate, 2) + "%"],
["遅れた日数", "" + r.days],
["支払うべき利息（あなたの結果）", fmtMoney("USD", r.interest)],
["支払う合計（請求書 + 利息）", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["a_bonus", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["a_benefits", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["b_salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["b_bonus", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["b_benefits", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "両方のオファーは同じです。各$" + fmtNum(r.aTotal, 2) + "です。";
if (r.aTotal > r.bTotal) return "オファーAが$" + fmtNum(r.aTotal - r.bTotal, 2) + "だけ良い";
return "オファーBが$" + fmtNum(r.bTotal - r.aTotal, 2) + "だけ良い";
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "オファーAの価値は$ " + fmtNum(r.aTotal, 2) + " 年間で、オファーBは$ " + fmtNum(r.bTotal, 2) + " 年間。"
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "オファーAの合計：$" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "オファーBの合計：$" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：2つの合計のうちよい方のオファー");
renderTable(ctx.breakBody, [
["オファーA：給与", fmtMoney("USD", r.a.a_salary)],
["オファーA：ボーナス + 福利厚生", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["オファーAの合計（あなたの結果）", fmtMoney("USD", r.aTotal)],
["オファーB：給与", fmtMoney("USD", r.b.b_salary)],
["オファーB：ボーナス + 福利厚生", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["オファーBの合計", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["rate", { min: 0, max: 100, rangeMsg: "金利は0%〜100%の間でなければなりません。" }],
["term", { min: 1, max: 50, rangeMsg: "期間は1〜50年の間でなければなりません。" }],
["extra", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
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
sentenceText: "支払う " + fmtMoney("USD", r.extra) + " 月の追加支払いで節約できる額は " + fmtMoney("USD", r.saved) + " の利息でローンが終わる " + r.monthsSaved + " か月早く終わります。"
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "節約される利息： " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "追加の支払いがない場合の利息： " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "棒グラフ：追加の支払いがない場合の利息に対する節約される利息");
renderTable(ctx.breakBody, [
["通常の月々の支払い", fmtMoney("USD", r.basePay)],
["追加の支払いがない場合の月数", "" + r.baseMonths],
["追加の支払いがない場合の利息", fmtMoney("USD", r.baseInterest)],
["追加の支払いがある場合の月数", "" + r.newMonths],
["追加の支払いがある場合の利息", fmtMoney("USD", r.newInterest)],
["節約される利息（あなたの結果）", fmtMoney("USD", r.saved)],
["節約された月数", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["hours", { min: 0, max: 168, rangeMsg: "1週間の時間は0〜168の間でなければなりません。" }]]);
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
sent = "オーストラリアでは、 " + fmtNum(r.otHours, 2) + " 時間の残業代 " + fmtMoney("USD", r.pay) + "：最初は " + fmtNum(first2, 2) + " 時の " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") ともう一方 " + fmtNum(rest, 2) + " 時の " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "オーストラリアでは、 " + fmtNum(r.otHours, 2) + " 時間の残業 " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") が支払う " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "アメリカでは、 " + fmtNum(r.otHours, 2) + " 時間の残業 " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") が支払う " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "残業時間： " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "通常の時間： " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：働いた時間のうちの残業時間");
renderTable(ctx.breakBody, [
["時給", fmtMoney("USD", r.rate)],
["残業時給", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["働いた合計時間", fmtNum(r.hours, 2)],
["通常の時間", fmtNum(r.ordinary, 2)],
["残業時間", fmtNum(r.otHours, 2)],
["残業代（あなたの結果）", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["coats", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["coverage", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["waste", { min: 0, max: 100, rangeMsg: "ロスは0%〜100%の間でなければなりません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + "リットル"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "に対して " + fmtNum(r.area, 2) + " m²で " + fmtNum(r.coats, 2) + " 塗る回数が必要です " + fmtNum(r.litres, 2) + " リットルのペンキ、つまり " + r.tins + " 5リットル缶。"
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "必要なペンキ： " + fmtNum(r.litres, 2) + " リットル";
ctx.legendB.textContent = "5リットル缶： " + r.tins;
ctx.bar.setAttribute("aria-label", "棒グラフ：20リットルのうち必要なリットル数");
renderTable(ctx.breakBody, [
["壁の面積", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["1回分のペンキ", fmtNum(r.perCoat, 2) + " リットル"],
["必要なペンキ（あなたの結果）", fmtNum(r.litres, 2) + " リットル"],
["必要な5リットル缶", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["weeks", { min: 0, max: 52, rangeMsg: "休暇の週数は0〜52の間でなければなりません。" }],
["pay_rate", { min: 0, max: 100, rangeMsg: "給与率は100%を超えることはできません。" }]]);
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
sentenceText: "週給 " + fmtMoney("USD", r.weekly) + " に対して " + fmtNum(r.weeks, 2) + " 週間あたり " + fmtNum(r.payRate, 2) + "% となります " + fmtMoney("USD", r.total) + " 休暇の場合。"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "休暇給与： " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "年収： " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "棒グラフ：年収に対する休暇給与");
renderTable(ctx.breakBody, [
["年収", fmtMoney("USD", r.salary)],
["週給", fmtMoney("USD", r.weekly)],
["休暇の週数", fmtNum(r.weeks, 2)],
["給与率", fmtNum(r.payRate, 2) + "%"],
["休暇給与の合計（あなたの結果）", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "そのパスワードは128文字を超えており、ここでは確認できません。" };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "非常に弱い" : (entropy < 36 ? "弱い" : (entropy < 60 ? "普通" : (entropy < 80 ? "強い" : "非常に強い")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + "（" + r.bits + "ビット）"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "このパスワードは " + r.band + " と " + r.bits + " ビットのエントロピーです。自分のブラウザでのみ確認され、どこにも送られませんでした。"
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "強さ： " + r.band + "（" + r.bits + "ビット）";
ctx.legendB.textContent = "長さ： " + r.length + " 文字";
ctx.bar.setAttribute("aria-label", "棒グラフ：128ビットのうちのエントロピー");
renderTable(ctx.breakBody, [
["パスワードの長さ", "" + r.length + " 文字"],
["小文字 (a-z)", r.hasLower ? "はい (+26)" : "No"],
["大文字 (A-Z)", r.hasUpper ? "はい (+26)" : "No"],
["数字 (0-9)", r.hasDigit ? "はい (+10)" : "No"],
["Symbols", r.hasSymbol ? "はい (+33)" : "No"],
["文字セットのサイズ", "" + r.pool],
["エントロピー（あなたの結果）", r.bits + " ビット"],
["解読にかかる推定時間", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "最終月経の初日は将来にすることはできません。" };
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
sentenceText: "出産予定日は " + fmtDate(r.due) + "、最終月経の初日から280日後です。これは目安にすぎず、医学的な助言ではありません。"
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "出産予定日： " + fmtDate(r.due);
ctx.legendB.textContent = "最終月経の初日： " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "棒グラフ：40週のうちの経過した週数");
renderTable(ctx.breakBody, [
["最終月経の初日", fmtDate(r.lmp)],
["12週の検査（約）", fmtDate(r.scan12)],
["20週の検査（約）", fmtDate(r.scan20)],
["第1三半期の終わり（13週6日）", fmtDate(r.t1end)],
["第2三半期の終わり（27週6日）", fmtDate(r.t2end)],
["満期（37週）", fmtDate(r.fullTerm)],
["出産予定日（あなたの結果）", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["worked", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["year_days", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "働いた日数は、1年間の稼働日数を超えることはできません。" };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + "日"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "と " + fmtNum(r.worked, 2) + " の " + fmtNum(r.yearDays, 2) + " 営業日を消化し、得た日数は " + fmtNum(r.earned, 2) + " 日分の " + fmtNum(r.allowance, 2) + "日分の許容量。"
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "得た日数： " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "まだ得ていない日数： " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "棒グラフ：年間の許容量のうち得た日数");
renderTable(ctx.breakBody, [
["年間の許容量", fmtNum(r.allowance, 2) + " 日"],
["消化した稼働日", fmtNum(r.worked, 2)],
["年間の稼働日", fmtNum(r.yearDays, 2)],
["得た日数（あなたの結果）", fmtNum(r.earned, 2) + " 日"],
["まだ得ていない日数", fmtNum(r.allowance - r.earned, 2) + " 日"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "年齢は16〜100歳の間でなければなりません。" }],
["years", { min: 0, max: 60, rangeMsg: "勤続年数は0〜60年の間でなければなりません。" }],
["weekly_pay", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "法定の退職金には、少なくとも2年間の継続勤務が必要です。" };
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
sentenceText: fmtNum(r.weeks, 2) + " 週間の給与は " + fmtMoney("GBP", r.capped) + " 週間で法定の退職金は " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "給与の週数： " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "誰でも得られる最大：30週間";
ctx.bar.setAttribute("aria-label", "棒グラフ：最大30週のうちの給与の週数");
renderTable(ctx.breakBody, [
["22歳未満の年数（1年につき0.5週間）", "" + r.under22],
["22〜40歳の年数（1年につき1週間）", "" + r.mid],
["41歳以上の年数（1年につき1.5週間）", "" + r.over41],
["給与の合計週数", fmtNum(r.weeks, 2)],
["使われる週給（上限£751.00）", fmtMoney("GBP", r.capped)],
["法定の退職金（あなたの結果）", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["イギリス", "£", uk], ["アメリカ", "$", us], ["オーストラリア", "A$", au], ["カナダ", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + "：" + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "において " + fmtNum(r.salary, 2) + " 各通貨で、イギリスは£ " + fmtNum(r.uk, 2) + "、アメリカは$ " + fmtNum(r.us, 2) + "、オーストラリアはA$ " + fmtNum(r.au, 2) + " とカナダはC$ " + fmtNum(r.ca, 2) + "。これは目安にすぎず、専門的な助言ではありません。"
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "最もよい手取り： " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "総給与： " + fmtNum(r.salary, 2) + " 各通貨で";
ctx.bar.setAttribute("aria-label", "棒グラフ：総給与に対する最もよい手取り");
renderTable(ctx.breakBody, [
["イギリスの手取り", "£" + fmtNum(r.uk, 2)],
["アメリカの手取り", "$" + fmtNum(r.us, 2)],
["オーストラリアの手取り", "A$" + fmtNum(r.au, 2)],
["カナダの手取り", "C$" + fmtNum(r.ca, 2)],
["最も高い手取り（あなたの結果）", r.best[0] + "：" + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["sacrifice", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "犠牲にした金額は給与を超えることはできません。" };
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
sentenceText: "犠牲にする " + fmtMoney("AUD", r.sacrifice) + " 節約できます " + fmtMoney("AUD", r.saved) + " の税金。手取りは " + fmtMoney("AUD", r.takeAfter) + " と " + fmtMoney("AUD", r.superIn) + " スーパーに入ります。"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "節約される税金： " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "犠牲にした額： " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "棒グラフ：犠牲にした金額に対する節約される税金");
renderTable(ctx.breakBody, [
["給与全体の税金", fmtMoney("AUD", r.taxBefore)],
["犠牲後の税金", fmtMoney("AUD", r.taxAfter)],
["節約される税金（あなたの結果）", fmtMoney("AUD", r.saved)],
["前の手取り", fmtMoney("AUD", r.takeBefore)],
["後の手取り", fmtMoney("AUD", r.takeAfter)],
["スーパーに入れる金額（15%の基金税の後）", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["sacrifice", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "犠牲にした金額は給与を超えることはできません。" };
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
sentenceText: "犠牲にする " + fmtMoney("GBP", r.sacrifice) + " 節約できます " + fmtMoney("GBP", r.saved) + " の税金と国民保険。手取りは " + fmtMoney("GBP", r.takeAfter) + " と " + fmtMoney("GBP", r.sacrifice) + " 年金に入ります。"
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "節約される税金と国民保険： " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "犠牲にした額： " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "棒グラフ：犠牲にした金額に対する節約される税金");
renderTable(ctx.breakBody, [
["前の所得税", fmtMoney("GBP", r.taxBefore)],
["前の国民保険", fmtMoney("GBP", r.niBefore)],
["後の所得税", fmtMoney("GBP", r.taxAfter)],
["後の国民保険", fmtMoney("GBP", r.niAfter)],
["節約額の合計（あなたの結果）", fmtMoney("GBP", r.saved)],
["後の手取り", fmtMoney("GBP", r.takeAfter)],
["年金に入れる金額", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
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
sentenceText: "における " + fmtMoney("USD", r.price) + " 購入では " + r.name + " 基本の消費税は " + fmtMoney("USD", r.tax) + "、そのため合計は " + fmtMoney("USD", r.price + r.tax) + "。郡と市の税金がさらに加わる場合があります。"
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "基本の消費税： " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "税金前の価格： " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "棒グラフ：支払い合計に対する基本の消費税");
renderTable(ctx.breakBody, [
["税金前の価格", fmtMoney("USD", r.price)],
["基本税率： " + r.name, fmtNum(r.rate, 3) + "%"],
["基本の消費税（あなたの結果）", fmtMoney("USD", r.tax)],
["支払う合計", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["loan_rate", { min: 0, max: 100, rangeMsg: "金利は0%〜100%の間でなければなりません。" }],
["savings_rate", { min: 0, max: 100, rangeMsg: "金利は0%〜100%の間でなければなりません。" }],
["months", { min: 1, max: 600, rangeMsg: "月数は1〜600の間でなければなりません。" }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "両方の選択は同じです。$" + fmtNum(r.loanSaved, 2) + " どちらでも増えます。";
if (r.loanSaved > r.savInt) return "ローンを支払う方が$" + fmtNum(r.loanSaved - r.savInt, 2) + "お得";
return "貯蓄の方が$" + fmtNum(r.savInt - r.loanSaved, 2) + "お得";
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "を超えて " + r.months + " か月間、ローンを支払うと節約できる額は " + fmtMoney("USD", r.loanSaved) + " の利息で、貯蓄が得る額は " + fmtMoney("USD", r.savInt) + " の利息。"
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "節約されるローンの利息： " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "得られる貯蓄の利息： " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "棒グラフ：2つの利益のうち勝つ選択");
renderTable(ctx.breakBody, [
["月額", fmtMoney("USD", r.amount)],
["比べた月数", "" + r.months],
["節約されるローンの利息", fmtMoney("USD", r.loanSaved)],
["得られる貯蓄の利息", fmtMoney("USD", r.savInt)],
["勝者（あなたの結果）", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "時間はマイナスにできません。" }],
["day_rate", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["night_hours", { min: 0, rangeMsg: "時間はマイナスにできません。" }],
["night_rate", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["weekend_hours", { min: 0, rangeMsg: "時間はマイナスにできません。" }],
["weekend_rate", { min: 0, rangeMsg: "金額はマイナスにできません。" }]]);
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
sentenceText: "日中の給与 " + fmtMoney("USD", r.day) + " + 夜間の給与 " + fmtMoney("USD", r.night) + " + 週末の給与 " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " シフトの場合。"
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "日中の給与： " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "夜間 + 週末の給与： " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "棒グラフ：シフトの給与合計に対する日中の給与");
renderTable(ctx.breakBody, [
["日中の給与（" + fmtNum(r.v.day_hours, 2) + " 時間）", fmtMoney("USD", r.day)],
["夜間の給与（" + fmtNum(r.v.night_hours, 2) + " 時間）", fmtMoney("USD", r.night)],
["週末の給与（" + fmtNum(r.v.weekend_hours, 2) + " 時間）", fmtMoney("USD", r.weekend)],
["給与の合計（あなたの結果）", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "その起床時刻は有効ではありません。時間と分を使ってください。" };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "寝つくまでの分数は0〜120の間でなければなりません。" }]]);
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
sentenceText: "起きるには " + r.wake + " 90分の睡眠サイクルを5回とった後、 " + r.bed[5] + "。6サイクルの場合は " + r.bed[6] + "、4サイクルの場合は " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "最適な就寝時刻（5サイクル、7.5時間）： " + r.bed[5];
ctx.legendB.textContent = "6サイクル（9時間）： " + r.bed[6] + "  ｜ 4サイクル（6時間）： " + r.bed[4];
ctx.bar.setAttribute("aria-label", "棒グラフ：9時間のうち7.5時間の睡眠");
renderTable(ctx.breakBody, [
["起きる時刻", r.wake],
["寝つくまでの分数", "" + Math.round(r.fall)],
["6サイクル（9時間）の就寝時刻", r.bed[6]],
["5サイクル（7.5時間、あなたの結果）の就寝時刻", r.bed[5]],
["4サイクル（6時間）の就寝時刻", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "歩数は1日0〜100,000の間でなければなりません。" }],
["weight", { min: 20, max: 300, rangeMsg: "体重は20〜300 kgの間でなければなりません。" }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + "カロリー"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " 歩で " + fmtNum(r.weight, 2) + " kgあたり約 " + r.kcal + " カロリーです。これは一般的な目安にすぎず、医学的な助言ではありません。"
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "消費カロリー： " + r.kcal;
ctx.legendB.textContent = "歩数： " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "棒グラフ：10,000歩のうちの歩数");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["体重", fmtNum(r.weight, 2) + " kg"],
["5,000歩のカロリー", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["10,000歩のカロリー", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["15,000歩のカロリー", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["消費カロリー（あなたの結果）", r.kcal + " カロリー"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "有効なIPv4アドレスではありません。0〜255の4つの数字をドットで区切って使ってください。" };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "有効なIPv4アドレスではありません。0〜255の4つの数字をドットで区切って使ってください。" };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "有効なIPv4アドレスではありません。0〜255の4つの数字をドットで区切って使ってください。" };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "プレフィックスの長さは0〜32でなければなりません。" }]]);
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
sentenceText: "ネットワーク " + ipText(r.network) + "、ブロードキャスト " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " 使えるホスト。"
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "ネットワーク： " + ipText(r.network);
ctx.legendB.textContent = "ブロードキャスト： " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "棒グラフ：32ビットのうちのプレフィックスの長さ");
renderTable(ctx.breakBody, [
["入力された住所", r.ip],
["サブネットマスク", ipText(r.mask)],
["ネットワークアドレス（あなたの結果）", ipText(r.network) + "/" + r.prefix],
["ブロードキャストアドレス", ipText(r.broadcast)],
["最初に使えるホスト", ipText(r.first)],
["最後に使えるホスト", ipText(r.last)],
["使えるホスト", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "金額はマイナスにできません。" }],
["tile_length", { min: 0, rangeMsg: "長さは0より大きくなければなりません。" }],
["tile_width", { min: 0, rangeMsg: "長さは0より大きくなければなりません。" }],
["waste", { min: 0, max: 100, rangeMsg: "ロスは0%〜100%の間でなければなりません。" }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return "タイル" + r.tiles + "枚"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "に対して " + fmtNum(r.area, 2) + " m²が必要です " + r.tiles + " 枚のタイル、つまり " + r.boxes + " 1箱10枚。"
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "必要なタイル： " + r.tiles;
ctx.legendB.textContent = "10枚入りの箱： " + r.boxes;
ctx.bar.setAttribute("aria-label", "棒グラフ：500枚のうち必要なタイル");
renderTable(ctx.breakBody, [
["床面積", fmtNum(r.area, 2) + " m²"],
["1枚のタイルの面積", fmtNum(r.tileArea, 4) + " m²"],
["ロスなしのタイル", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["必要なタイル（あなたの結果）", "" + r.tiles],
["必要な10枚入りの箱", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "体重は20〜300 kgの間でなければなりません。" }],
["activity", { min: 0, max: 5, rangeMsg: "活動は1日0〜5時間の間でなければなりません。" }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + "リットル"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "で " + fmtNum(r.weight, 2) + " kgで " + fmtNum(r.activity, 2) + " 活動時間、目標は " + fmtNum(r.litres, 1) + " リットルの水を1日に飲んでください。これは一般的な目安にすぎず、医学的な助言ではありません。"
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "1日の摂取量： " + fmtNum(r.litres, 1) + " リットル";
ctx.legendB.textContent = "目安：1日最大約4リットル";
ctx.bar.setAttribute("aria-label", "棒グラフ：4リットルのうちの1日の摂取量");
renderTable(ctx.breakBody, [
["基本量（1 kgあたり35 ml）", fmtNum(r.base, 2) + " リットル"],
["活動のための追加（1時間あたり400 ml）", fmtNum(r.extra, 2) + " リットル"],
["1日の水分摂取量（あなたの結果）", fmtNum(r.litres, 1) + " リットル"],
["ミリリットルで", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "祝日はマイナスにできません。" }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "開始日が終了日より後です。" };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "祝日は、範囲内の営業日数を超えることはできません。" };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return "稼働日" + r.working + "日"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "から " + fmtDate(r.start) + " へ " + fmtDate(r.end) + " あります " + r.business + " " + pluralWord(r.business, "営業日", "営業日") + "、さらに " + r.holidays + " " + pluralWord(r.holidays, "祝日", "祝日") + " 差し引くと残りは " + r.working + " " + pluralWord(r.working, "稼働日", "稼働日") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "稼働日： " + r.working;
ctx.legendB.textContent = "祝日前の営業日： " + r.business;
ctx.bar.setAttribute("aria-label", "棒グラフ：営業日のうちの稼働日");
renderTable(ctx.breakBody, [
["開始日", fmtDate(r.start)],
["終了日", fmtDate(r.end)],
["合計日数（両端を含む）", "" + r.total],
["週末の日", "" + r.weekend],
["営業日", "" + r.business],
["祝日", "" + r.holidays],
["稼働日（あなたの結果）", "" + r.working]
]);
}
};
    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "犬の年齢（歳）", min: 0, allowZero: false, max: 30 }
        ], "犬の年齢を年単位で入力すると、人間の年齢に換算した値がここに表示されます — ボタンを押す必要はありません。");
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
          ? "対数式によると、" + fmtSci(r.age) + "歳の犬は、人間の年齢でおよそ" + fmtNum(r.log, 0) + "歳に相当します。サイズ表では" + fmtNum(r.table, 0) + "歳で、" + r.size + "の犬に相当します。昔の「7倍」ルールでは" + fmtNum(r.myth, 0) + "歳と言われます — しかしそれは迷信です。犬は最初の2年を速く駆け抜け、その後ははるかにゆっくりと年を取るためです。"
          : "生後" + fmtSci(r.age) + "年の子犬は、サイズ表では人間の年齢でおよそ" + fmtNum(r.table, 0) + "歳に相当します（犬の生涯の最初の1年は、人間の約15年に相当します）。対数式は1歳以上の場合にのみ適用されます。昔の「7倍」ルールでは" + fmtNum(r.myth, 0) + " — しかしそれは迷信です。犬は幼い時期にはるかに速く成熟するためです。";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + "歳",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "人間の年齢：" + fmtNum(r.value, 0);
        ctx.legendB.textContent = "犬の年齢：" + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "" + fmtNum(r.value, 0) + "歳（人間換算）を100までの尺度で示すバー");
        var rows = [
          ["犬の年齢", fmtSci(r.age) + pluralWord(r.age, "歳", "歳")],
          ["人間の年齢、対数式（あなたの結果）", r.log !== null ? fmtNum(r.log, 0) : "1歳から適用"],
          ["人間の年齢、サイズ表 — 小型犬", fmtNum(r.small, 0)],
          ["人間の年齢、サイズ表 — 中型犬", fmtNum(r.medium, 0)],
          ["人間の年齢、サイズ表 — 大型犬", fmtNum(r.large, 0)],
          ["昔の7年ルール（迷信）", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "上の日付を選ぶと、その夜の月の位相がここに表示されます — ボタンを押す必要はありません。" };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "その日付が読み取れませんでした。日付を選び直してください。" };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["新月", "三日月（満ちていく）", "上弦の月", "満月前の月", "満月", "満月過ぎの月", "下弦の月", "三日月（欠けていく）"];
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
          sentenceText: "" + fmtDateLong(r.date) + "の月は" + r.name + "で、月齢" + fmtNum(r.age, 1) + "日（29.53日の周期）で、照らされている割合は" + fmtNum(r.illum, 0) + "%です。次の新月は" + fmtDateLong(r.nextNew) + "、次の満月は" + fmtDateLong(r.nextFull) + "です。"
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "太陽に照らされている割合：" + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "月齢：" + fmtNum(r.age, 1) + "日";
        ctx.bar.setAttribute("aria-label", "" + fmtNum(r.illum, 0) + "パーセント照らされた月を示すバー");
        renderTable(ctx.breakBody, [
          ["月の位相（あなたの結果）", r.name],
          ["照らされている割合", fmtNum(r.illum, 1) + "%"],
          ["月齢", fmtNum(r.age, 1) + "日"],
          ["次の新月", fmtDateLong(r.nextNew)],
          ["次の満月", fmtDateLong(r.nextFull)],
          ["確認した日付", fmtDateLong(r.date)]
        ]);
      }
    };

