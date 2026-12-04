ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "一括払いは0を下回ることはできません。" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "支払いの年数は1〜50の間でなければなりません。" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "年利は0%〜100%の間でなければなりません。" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "一括払いは " + fmtMoney("USD", r.p) + " で " + fmtNum(r.r, 2) + "% 年間で支払う " + r.y + " " + pluralWord(r.y, "year", "years") + " となります " + fmtMoney("USD", r.value) + " か月。"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "一括払い： " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "利息部分： " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "棒グラフ：収入合計に占める一括払いの割合");
renderTable(ctx.breakBody, [
["月収", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["一括払い", fmtMoney("USD", r.p)],
["合計収入", fmtMoney("USD", r.total)],
["利息部分", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "リストから底を選んでください。2進数、8進数、10進数、16進数です。" };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0と1だけです", 8: "0〜7だけです", 10: "0〜9だけです", 16: "0-9とA-Fだけです" }[frm];
if (!re.test(val)) return { state: "error", message: " ではありません" + name + " 数値： " + name + " 数字は " + digits + "." };
if (val.length > 64) return { state: "error", message: "その数字は64桁を超えています。64桁までの数字を入力してください。" };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return "10進数の" + r.value.toString(10) + " = 2進数で" + r.value.toString(2) + "、8進数で" + r.value.toString(8) + "、16進数で" + r.value.toString(16).toUpperCase();
},
render: function (ctx, r) {
var b = r.value.toString(2), o = r.value.toString(8),
dd = r.value.toString(10), h = r.value.toString(16).toUpperCase();
var names = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" };
var shown = (r.frm === 10) ? dd : { 2: b, 8: o, 16: h }[r.frm];
var ones = 0;
for (var i = 0; i < b.length; i++) if (b[i] === "1") ones++;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: dd + " 10進数で = " + b + " 2進数で、 " + o + " 8進数で、 " + h + " 16進数で",
sentenceText: shown + " で " + names[r.frm] + " は " + b + " 2進数で、 " + o + " 8進数で " + h + " 16進数で。"
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "2進数での1の数： " + ones + " の " + b.length + " ビット";
ctx.legendB.textContent = "2進数での1ビットの割合";
ctx.bar.setAttribute("aria-label", "棒グラフ：2進数での1ビットの割合");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1ビットの数", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "費用と援助は0を下回ることはできません。" };
if (v.y < 1 || v.y > 10) return { state: "error", message: "修学年数は1〜10の間でなければなりません。" };
if (v.t + v.l - v.a < 0) return { state: "error", message: "経済的援助が年間の授業料と生活費の合計を超えているので、合計が0を下回ります。援助の数字を確認してください。" };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "授業料は " + fmtMoney("USD", r.t) + " 年間の生活費 " + fmtMoney("USD", r.l) + " 年間 " + r.y + " " + pluralWord(r.y, "year", "years") + "、引く " + fmtMoney("USD", r.a) + " 年間の援助で、合計 " + fmtMoney("USD", r.value) + " の合計。"
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "授業料の合計： " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "生活費の合計： " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "棒グラフ：授業料と生活費の合計に占める授業料の割合");
renderTable(ctx.breakBody, [
["授業料の合計", fmtMoney("USD", r.tt)],
["生活費の合計", fmtMoney("USD", r.lt)],
["援助の合計", fmtMoney("USD", r.at)],
["合計コスト", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "売上の合計は0を下回ることはできません。" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "歩合率は0%〜100%の間でなければなりません。" };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "売上は " + fmtMoney("USD", r.s) + " 歩合率 " + fmtNum(r.r, 2) + "% 稼ぐ " + fmtMoney("USD", r.value) + " の歩合。"
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "歩合： " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "売上： " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "棒グラフ：売上に占める歩合の割合");
renderTable(ctx.breakBody, [
["売上の合計", fmtMoney("USD", r.s)],
["歩合率", fmtNum(r.r, 2) + "%"],
["得た歩合", fmtMoney("USD", r.value)],
["売上$1,000あたりの歩合", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "リストから信頼度を選んでください。" };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "標本数は少なくとも2でなければなりません。標本が1つでは信頼区間は得られません。" };
if (v.n > 1000000) return { state: "error", message: "標本数は1,000,000以下でなければなりません。" };
if (v.s <= 0) return { state: "error", message: "標準偏差は0より大きくなければなりません。" };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " 〜 " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " 〜 " + fmtNum(r.hi, 4),
sentenceText: "と " + r.conf + "% の信頼度で、真の平均は " + fmtNum(r.lo, 4) + " と " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "誤差範囲： " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "平均に対する割合としての誤差範囲";
ctx.bar.setAttribute("aria-label", "棒グラフ：平均に対する誤差範囲の割合");
renderTable(ctx.breakBody, [
["標本平均", fmtNum(r.m, 4)],
["標準誤差", fmtNum(r.se, 4)],
["誤差範囲", fmtNum(r.margin, 4)],
["下限", fmtNum(r.lo, 4)],
["上限", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "サイコロの数は1〜100の間でなければなりません。" };
if (v.s < 2 || v.s > 100) return { state: "error", message: "1個あたりの面の数は2〜100の間でなければなりません。" };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "このブラウザでは安全な乱数が使えないので、サイコロは振れません。" };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "合計 " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "合計 " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " 出目 " + r.rolls.join(" と ") + "、合計 " + r.total + " 可能な " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "合計： " + r.total;
ctx.legendB.textContent = "可能な最も高い値： " + mx;
ctx.bar.setAttribute("aria-label", "棒グラフ：可能な最も高い合計に対する合計");
var rows = r.rolls.map(function (roll, i) { return ["サイコロ " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["可能な最も低い値", String(r.d)]);
rows.push(["可能な最も高い値", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0の0乗またはマイナスの累乗は定義されません。" };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "小数の指数の負の底は実数ではありません。" };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "結果が大きすぎて表示できません。もっと小さな底または指数を試してください。" };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " 乗" + fmtNum(r.b, 2) + " は " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "結果： " + fmtNum(r.value, 4);
ctx.legendB.textContent = "上限100で表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：結果（上限100）");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["底の2乗", fmtNum(r.a * r.a, 4)],
["底の平方根", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "実数ではありません"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "今日の金額は0を下回ることはできません。" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "成長率は0%〜100%の間でなければなりません。" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "年数は0〜100の間でなければなりません。" };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "結果が大きすぎて表示できません。もっと小さな金額、金利、年数を試してください。" };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " で " + fmtNum(r.r, 2) + "% 年間で " + r.y + " " + pluralWord(r.y, "year", "years") + " に増えます " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "開始金額： " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "成長： " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "棒グラフ：将来価値に占める開始金額の割合");
renderTable(ctx.breakBody, [
["開始金額", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["将来価値", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["irr"] = {
computeInputs: function (inputs) {
var raw = (inputs.flows === null || inputs.flows === undefined) ? "" : String(inputs.flows).trim();
if (raw === "") return { state: "empty" };
var parts = raw.split(",");
var flows = [];
for (var i = 0; i < parts.length; i++) {
var t = parts[i].trim();
if (t === "") continue;
var v = Number(t);
if (!isFinite(v)) return { state: "error", message: "各キャッシュフローは数字でなければなりません。「" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "少なくとも2つのキャッシュフローを入力してください。最初に投資したお金、次に戻ってくるお金です。" };
if (flows[0] >= 0) return { state: "error", message: "最初のキャッシュフローは投資したお金なので、マイナスの数字で入力してください。" };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "キャッシュフローはマイナスからプラスに変わらないので、内部収益率は存在しません。" };
function npv(rate) {
var s = 0;
for (var t = 0; t < flows.length; t++) s += flows[t] / Math.pow(1 + rate, t);
return s;
}
var grid = [-0.9, -0.5, -0.25, 0, 0.25, 0.5, 1, 2, 5, 10, 20, 50, 100];
var vals = grid.map(npv);
for (var g = 0; g < grid.length - 1; g++) {
if (vals[g] === 0) return { state: "ok", value: grid[g] * 100, flows: flows };
if (vals[g] * vals[g + 1] < 0) {
var lo = grid[g], hi = grid[g + 1], flo = vals[g];
for (var k = 0; k < 200; k++) {
var mid = (lo + hi) / 2, fm = npv(mid);
if (flo * fm <= 0) hi = mid; else { lo = mid; flo = fm; }
}
return { state: "ok", value: (lo + hi) / 2 * 100, flows: flows };
}
}
return { state: "error", message: "これらのキャッシュフローに対する内部収益率は見つかりませんでした。" };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "キャッシュフロー " + joined + " 内部収益率は " + fmtNum(r.value, 4) + "% 年間。"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "内部収益率： " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "純利益： " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "棒グラフ：収益率（100%のうち）");
renderTable(ctx.breakBody, [
["キャッシュフロー", joined],
["入ってくるお金", fmtMoney("USD", totalIn)],
["出ていくお金", fmtMoney("USD", totalOut)],
["純利益", fmtMoney("USD", totalIn - totalOut)],
["内部収益率", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "数値は0より大きくなければなりません。正の底の累乗で0やマイナスの数値になることはありません。" };
if (v.b <= 0) return { state: "error", message: "底は0より大きくなければなりません。" };
if (v.b === 1) return { state: "error", message: "底は1にしてはいけません。1を何乗しても常に1なので、他の数字になることは決してありません。" };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "の対数 " + fmtNum(r.x, 2) + " 底へ " + fmtNum(r.b, 2) + " は " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "対数の結果： " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10に対して表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：10に対する対数の結果");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["数値の自然対数", fmtNum(Math.log(r.x), 10)],
["底の自然対数", fmtNum(Math.log(r.b), 10)],
["対数の結果", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "原価と売値は0を下回ることはできません。" };
if (v.p === 0) return { state: "zero", message: "売値が0なので、利益率は計算できません。計算は売値で割るので、0で割ることは答えがありません。" };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "利益率" + fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
var sent = "原価 " + fmtMoney("USD", r.c) + " と価格 " + fmtMoney("USD", r.p) + " 利益は " + fmtMoney("USD", r.profit) + "：利益率は " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " と値入率 " + fmtNum(r.markup, 2) + "%."
: "。原価が0の場合、値入率は定義されません。";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% の利益率",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "原価： " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "利益： " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "棒グラフ：売値に占める原価の割合");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["売値", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "定義されません（原価が0です）"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "投資額は0より大きくなければなりません。" };
if (v.c <= 0) return { state: "error", message: "年間のキャッシュフローは0より大きくなければなりません。そうでないと、投資は決して元が取れません。" };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + pluralWord(whole, "年", "年") + months + pluralWord(months, "か月", "か月");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "投資額は " + fmtMoney("USD", r.i) + " と " + fmtMoney("USD", r.c) + " 毎年戻ってくると、元が取れるまでの期間は " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "回収期間： " + r.text;
ctx.legendB.textContent = "10年に対して表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：10年に対する回収期間");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["年間のキャッシュフロー", fmtMoney("USD", r.c)],
["回収までの年数", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "リストから国を選んでください。" };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "月々の支払いと現在の貯蓄は0を下回ることはできません。" };
if (v.y < 1 || v.y > 60) return { state: "error", message: "定年までの年数は1〜60の間でなければなりません。" };
if (v.g < 0 || v.g > 30) return { state: "error", message: "年間の成長率は0%〜30%の間でなければなりません。" };
var r = v.g / 100 / 12, n = v.y * 12;
var fvPay = (r === 0) ? v.m * n : v.m * ((Math.pow(1 + r, n) - 1) / r);
var fvBal = v.b * Math.pow(1 + r, n);
var total = fvPay + fvBal;
var paidIn = v.m * n + v.b;
return { state: "ok", value: total, country: country, m: v.m, g: v.g, y: v.y,
b: v.b, n: n, paidIn: paidIn, growth: total - paidIn };
},
format: function (r) { return fmtMoney(PENSION_COUNTRIES[r.country].code, r.value); },
render: function (ctx, r) {
var info = PENSION_COUNTRIES[r.country];
var sym = info.code;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(sym, r.value),
sentenceText: "と " + info.name + "、支払う " + fmtMoney(sym, r.m) + " か月あたり、 " + r.y + " " + pluralWord(r.y, "year", "years") + " で " + fmtNum(r.g, 2) + "% の年間成長率は " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "支払い額： " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "成長： " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "棒グラフ：予測される資金に占める支払い額の割合");
renderTable(ctx.breakBody, [
["月々の支払い", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["支払い合計", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["予測される価値", fmtMoney(sym, r.value)],
[" についての注記 " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "将来の金額は0を下回ることはできません。" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "割引率は0%〜100%の間でなければなりません。" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "年数は0〜100の間でなければなりません。" };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " で " + r.y + " " + pluralWord(r.y, "year", "years") + " 割引率 " + fmtNum(r.r, 2) + "% 年間の価値は " + fmtMoney("USD", r.value) + " 今日。"
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "現在価値： " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "割引： " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "棒グラフ：将来の金額に占める現在価値の割合");
renderTable(ctx.breakBody, [
["将来の金額", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["現在価値", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "最初の数値（a）が0なので、これは二次方程式ではありません。0でないaの値を入力してください。" };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "実数の解なし：判別式は " + fmtNum(disc, 4) + "、0を下回るので、その平方根は実数ではなく、曲線はx軸と交わりません。" };
if (disc === 0) {
var root = -v.b / (2 * v.a);
return { state: "ok", value: root, a: v.a, b: v.b, c: v.c, disc: disc,
repeated: true, r1: root, r2: root };
}
var sq = Math.sqrt(disc);
return { state: "ok", value: (-v.b + sq) / (2 * v.a), a: v.a, b: v.b, c: v.c,
disc: disc, repeated: false,
r1: (-v.b + sq) / (2 * v.a), r2: (-v.b - sq) / (2 * v.a) };
},
format: function (r) {
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + "（重解）";
return "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
},
render: function (ctx, r) {
var sent, resultText;

function term(v, label, first) {
if (v === 0) return first ? "0.00" + label : "";
var s = fmtNum(Math.abs(v), 2) + label;
return first ? (v < 0 ? "\u2212" + s : s) : (v < 0 ? " \u2212 " + s : " + " + s);
}
var eq = term(r.a, "x\u00b2", true) + term(r.b, "x", false) + term(r.c, "", false) + " = 0";
if (r.repeated) {
resultText = "x = " + fmtNum(r.r1, 4) + "（重解）";
sent = "に対して " + eq + "、判別式は0なので、重解が1つあります。x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "に対して " + eq + "、解はx = " + fmtNum(r.r1, 4) + " とx = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "判別式： " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "上限100で表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：判別式（上限100）");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["解1", fmtNum(r.r1, 4)],
["解2", r.repeated ? "同じ解（重解）" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "金額は0を下回ることはできません。" };
if (v.c === 0) return { state: "zero", message: "投資額が0なので、収益率は計算できません。計算は投資額で割るので、0で割ることは答えがありません。" };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "投資する " + fmtMoney("USD", r.c) + " と受け取る " + fmtMoney("USD", r.v) + " は " + (r.gain >= 0 ? "gain" : "loss") + " の " + fmtMoney("USD", Math.abs(r.gain)) + "、収益率は " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "受け取った額： " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "投資額： " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "棒グラフ：2つの金額のうち大きい方に対する受け取った金額");
renderTable(ctx.breakBody, [
["投資した金額", fmtMoney("USD", r.c)],
["受け取った金額", fmtMoney("USD", r.v)],
["利益または損失", fmtMoney("USD", r.gain)],
["投資収益率", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "ローマ数字は1〜3,999だけです。その範囲の数字を入力してください。" };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "標準的な書き方の有効なローマ数字ではありません。I、V、X、L、C、D、Mの文字を使い、減算のルールを守ってください。たとえば、4はIIIIではなくIVです。" };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1〜3,999の数字、またはI、V、X、L、C、D、Mの文字を使ったローマ数字を入力してください。" };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " 数値として " + fmtNum(r.value, 0) + ".";
rows = [["ローマ数字", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " ローマ数字で " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["ローマ数字", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "数値： " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999に対して表示（ここでの最大のローマ数字）";
ctx.bar.setAttribute("aria-label", "棒グラフ：3,999に対する数値");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "リストから信頼度を選んでください。" };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "母集団は少なくとも10でなければなりません。" };
if (v.pop > 1000000000) return { state: "error", message: "母集団は1,000,000,000以下でなければなりません。" };
if (v.e < 1 || v.e > 50) return { state: "error", message: "誤差範囲は1%〜50%の間でなければなりません。" };
var z = Z_VALUES[conf];
var er = v.e / 100;
var n0 = z * z * 0.25 / (er * er);
var n = n0 / (1 + (n0 - 1) / v.pop);
return { state: "ok", value: Math.ceil(n), pop: v.pop, conf: conf, e: v.e, n0: n0 };
},
format: function (r) { return String(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: String(r.value),
sentenceText: "調査 " + r.value + " " + pluralWord(r.value, "person", "people") + " 母集団 " + fmtNum(r.pop, 0) + " 得るには " + r.conf + "% の信頼度で、 " + fmtNum(r.e, 2) + "% の誤差範囲。"
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "必要な標本： " + r.value + " 人";
ctx.legendB.textContent = "母集団に占める標本の割合";
ctx.bar.setAttribute("aria-label", "棒グラフ：母集団に占める標本の割合");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["信頼度", r.conf + "%"],
["誤差範囲", fmtNum(r.e, 2) + "%"],
["調整前のサイズ", String(Math.ceil(r.n0))],
["必要な標本数", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "2つの点のxの値が同じなので、直線は垂直で、傾きは定義されません。" };
var m = dy / dx;
return { state: "ok", value: m, x1: v.x1, y1: v.y1, x2: v.x2, y2: v.y2,
dx: dx, dy: dy, b: v.y1 - m * v.x1 };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
var eq = "y = " + fmtNum(r.value, 4) + "x " + (r.b >= 0 ? "+" : "\u2212") + " " + fmtNum(Math.abs(r.b), 4);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "を通る直線（" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") と (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") の傾きは " + fmtNum(r.value, 4) + " と方程式 " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "傾き： " + fmtNum(r.value, 4);
ctx.legendB.textContent = "傾き10に対して表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：10に対する傾き");
renderTable(ctx.breakBody, [
["点1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["点2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
["Rise", fmtNum(r.dy, 2)],
["Run", fmtNum(r.dx, 2)],
["Slope", fmtNum(r.value, 4)],
["Y-intercept", fmtNum(r.b, 4)]
]);
}
};
ENGINES["student-loan"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") {
if (c.state === "empty") return c;
return { state: "limit" };
}
var v = c.vals;
if (v.p < 0) return { state: "error", message: "ローン金額は0を下回ることはできません。" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ローン期間は1〜50年の間でなければなりません。" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "年利は0%〜100%の間でなければなりません。" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "借りる " + fmtMoney("USD", r.p) + " で " + fmtNum(r.r, 2) + "% 年間で " + r.y + " " + pluralWord(r.y, "year", "years") + " かかります " + fmtMoney("USD", r.value) + " か月。"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "ローン金額： " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "利息： " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "棒グラフ：支払い合計に占めるローン金額の割合");
renderTable(ctx.breakBody, [
["月々の支払い", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["ローン金額", fmtMoney("USD", r.p)],
["支払い合計", fmtMoney("USD", r.total)],
["利息の合計", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["time-card"] = {
computeInputs: function (inputs) {
var days = [["Monday", "mon_in", "mon_out"], ["Tuesday", "tue_in", "tue_out"],
["Wednesday", "wed_in", "wed_out"], ["Thursday", "thu_in", "thu_out"],
["Friday", "fri_in", "fri_out"]];
var parsed = [];
for (var i = 0; i < days.length; i++) {
var label = days[i][0];
var inn = (inputs[days[i][1]] || "").trim();
var out = (inputs[days[i][2]] || "").trim();
if (inn === "" || out === "") return { state: "empty" };
var pin = parseHHMM(inn), pout = parseHHMM(out);
if (!pin) return { state: "error", message: " の出勤時刻を入力してください" + label + " HH:MMとして、時間は00〜23、分は00〜59です。" };
if (!pout) return { state: "error", message: " の退勤時刻を入力してください" + label + " HH:MMとして、時間は00〜23、分は00〜59です。" };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "無給の休憩は1日0〜480分の間でなければなりません。" };
if (rate < 0) return { state: "error", message: "時給は0を下回ることはできません。" };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "退勤時刻は、 の出勤時刻より後でなければなりません。" + day.label + "。深夜をまたぐシフトはここでは対象外です。" };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "休憩がシフトより長いです。 " + day.label + "。休憩を短くするか、時刻を確認してください。" };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + "時間"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + "時間",
sentenceText: "今週： " + fmtNum(r.totalH, 2) + " 時間の合計、残業 " + fmtNum(r.overtime, 2) + " 時間の残業、時給 " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "合計時間： " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "週40時間に対する時間";
ctx.bar.setAttribute("aria-label", "棒グラフ：週40時間に対する合計時間");
renderTable(ctx.breakBody, r.rows.concat([
["合計時間", fmtNum(r.totalH, 2)],
["残業時間", fmtNum(r.overtime, 2)],
["時給", fmtMoney("USD", r.rate)],
["給与の合計", fmtMoney("USD", r.pay)]
]));
}
};
ENGINES["time-zone"] = {
computeInputs: function (inputs) {
var dateRaw = (inputs.date || "").trim();
var timeRaw = (inputs.time || "").trim();
var fromTz = (inputs.frm || "").trim();
var toTz = (inputs.to || "").trim();
if (dateRaw === "" || timeRaw === "" || fromTz === "" || toTz === "") return { state: "empty" };
var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateRaw);
if (!dm) return { state: "error", message: "有効な日付を選んでください。" };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "その日付は存在しません。実際の日付を選んでください。" };
if (y < 1900 || y > 2100) return { state: "error", message: "日付は1900年から2100年の間でなければなりません。" };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "時刻をHH:MMで入力してください。時間は00〜23、分は00〜59です。たとえば、14:00です。" };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "そのタイムゾーンはこのブラウザでは知られていません。" };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "そのタイムゾーンはこのブラウザでは知られていません。" };
}
var offFrom = tzOffsetMinutes(fromTz, utc);
var offTo = tzOffsetMinutes(toTz, utc);
var result = ("0" + ((+dstParts.hour) % 24)).slice(-2) + ":" + dstParts.minute;
return { state: "ok", value: result, dateRaw: dateRaw, timeRaw: timeRaw,
fromTz: fromTz, toTz: toTz, srcDate: fmtDayFromParts(srcParts),
dstDate: fmtDayFromParts(dstParts), diff: offTo - offFrom,
hour: (+dstParts.hour) % 24, minute: +dstParts.minute };
},
format: function (r) { return r.value; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.value,
sentenceText: r.timeRaw + " において " + r.srcDate + " で " + r.fromTz + " は " + r.value + " において " + r.dstDate + " で " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "での時刻 " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "新しいゾーンでの時刻";
ctx.bar.setAttribute("aria-label", "棒グラフ：新しいゾーンでの時刻");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["での時刻 " + r.fromTz, r.timeRaw],
["での時刻 " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "標準偏差は0を下回ることはできません。" };
if (v.s === 0) return { state: "zero", message: "標準偏差が0なので、zスコアは計算できません。計算は標準偏差で割るので、0で割ることは答えがありません。" };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "値は " + fmtNum(r.v, 2) + " 平均 " + fmtNum(r.m, 2) + " と標準偏差 " + fmtNum(r.s, 2) + " のzスコアは " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Zスコア： " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3〜+3の目盛りで表示";
ctx.bar.setAttribute("aria-label", "棒グラフ：-3〜+3の目盛りでのzスコア");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["標準偏差", fmtNum(r.s, 2)],
["平均との差", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "傾き (m)", min: -50, max: 50 },
          { id: "b", label: "y切片 (b)", min: -50, max: 50 }
        ], "傾きと切片を入力し、不等号を選ぶと、グラフがここに表示されます — ボタンを押す必要はありません。");
        if (!g.ok) return g;
        var m = g.values.m, b = g.values.b;
        var strict = op === "gt" || op === "lt";
        var above = op === "gt" || op === "ge";
        var symbol = op === "gt" ? ">" : op === "ge" ? "\u2265" : op === "lt" ? "<" : "\u2264";
        var slopePart = "";
        if (m === 1) slopePart = "x";
        else if (m === -1) slopePart = "-x";
        else if (m !== 0) slopePart = fmtSci(m) + "x";
        var rhs;
        if (m === 0) rhs = fmtSci(b);
        else if (b === 0) rhs = slopePart;
        else rhs = slopePart + (b > 0 ? " + " + fmtSci(b) : " - " + fmtSci(-b));
        var ineq = "y " + symbol + " " + rhs;
        function side(x, y) { return (y - (m * x + b)) * (above ? 1 : -1); }
        /* Boundary segment clipped to the [-10, 10] box. */
        var cand = [];
        function addCand(x, y) {
          if (x < -10.000001 || x > 10.000001 || y < -10.000001 || y > 10.000001) return;
          x = Math.max(-10, Math.min(10, x)); y = Math.max(-10, Math.min(10, y));
          for (var i = 0; i < cand.length; i++) if (Math.abs(cand[i][0] - x) < 1e-9 && Math.abs(cand[i][1] - y) < 1e-9) return;
          cand.push([x, y]);
        }
        addCand(-10, m * -10 + b); addCand(10, m * 10 + b);
        if (m !== 0) { addCand((-10 - b) / m, -10); addCand((10 - b) / m, 10); }
        var seg = cand.length >= 2 ? [cand[0], cand[1]] : null;
        /* Shade polygon: Sutherland\u2013Hodgman clip of the box against the half-plane. */
        var box = [[-10, -10], [10, -10], [10, 10], [-10, 10]];
        var poly = [];
        for (var i2 = 0; i2 < box.length; i2++) {
          var cur = box[i2], nxt = box[(i2 + 1) % box.length];
          var sc = side(cur[0], cur[1]), sn = side(nxt[0], nxt[1]);
          if (sc >= 0) poly.push(cur);
          if ((sc >= 0 && sn < 0) || (sc < 0 && sn >= 0)) {
            var t = sc / (sc - sn);
            poly.push([cur[0] + (nxt[0] - cur[0]) * t, cur[1] + (nxt[1] - cur[1]) * t]);
          }
        }
        /* Test point: first candidate that is not on the line. */
        var cands = [[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0], [1, 1]];
        var tp = null;
        for (var i3 = 0; i3 < cands.length; i3++) {
          var cx = cands[i3][0], cy = cands[i3][1];
          if (Math.abs(cy - (m * cx + b)) > 1e-9) {
            var lhs = cy, rv = m * cx + b;
            var sat = op === "gt" ? lhs > rv : op === "ge" ? lhs >= rv : op === "lt" ? lhs < rv : lhs <= rv;
            tp = { x: cx, y: cy, rhs: rv, sat: sat };
            break;
          }
        }
        return { state: "ok", value: ineq, ineq: ineq, m: m, b: b, op: op, symbol: symbol, strict: strict,
                 above: above, seg: seg, poly: poly, tp: tp };
      },
      format: function (r) { return r.ineq; },
      render: function (ctx, r) {
        var sideWord = r.above ? "直線の上側" : "直線の下側";
        var tpText = r.tp
          ? "点（" + r.tp.x + ", " + r.tp.y + "）でテストすると、" + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + "となり、これは" + (r.tp.sat ? "真です — そのため、（" + r.tp.x + ", " + r.tp.y + "）を含む側が塗りつぶされます。" : "偽です — そのため、（" + r.tp.x + ", " + r.tp.y + "）を含まない側が塗りつぶされます。")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "" + sideWord + "にある" + (r.strict ? "破線で描かれた" : "実線で描かれた") + "境界線 y = " + r.ineq.slice(4) + "の領域を塗りつぶします。" + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "塗りつぶす側：" + sideWord + "";
        if (ctx.legendB) ctx.legendB.textContent = "Boundary: " + (r.strict ? "破線（直線上の点は含みません）" : "実線（直線上の点を含みます）");
        renderTable(ctx.breakBody, [
          ["不等式（あなたの結果）", r.ineq],
          ["境界線", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "破線（記号が厳密なため）" : "実線（記号に等号が含まれるため）")],
          ["塗りつぶす側", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + ""],
          ["テスト点", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "真のため、その側が塗りつぶされます" : "偽のため、反対側が塗りつぶされます") : "\u2014"],
          ["傾き (m)", fmtSci(r.m)],
          ["y切片 (b)", fmtSci(r.b)]
        ]);
        var cv = document.getElementById("plot");
        if (cv && cv.getContext) {
          var g2 = cv.getContext("2d");
          var W = cv.width, H = cv.height;
          function px(x) { return (x + 10) / 20 * W; }
          function py(y) { return (1 - (y + 10) / 20) * H; }
          g2.clearRect(0, 0, W, H);
          g2.strokeStyle = "#e3ddcb"; g2.lineWidth = 1;
          for (var gx = -10; gx <= 10; gx += 2) { g2.beginPath(); g2.moveTo(px(gx), 0); g2.lineTo(px(gx), H); g2.stroke(); }
          for (var gy = -10; gy <= 10; gy += 2) { g2.beginPath(); g2.moveTo(0, py(gy)); g2.lineTo(W, py(gy)); g2.stroke(); }
          if (r.poly.length) {
            g2.beginPath();
            r.poly.forEach(function (p, ix) { if (ix === 0) g2.moveTo(px(p[0]), py(p[1])); else g2.lineTo(px(p[0]), py(p[1])); });
            g2.closePath();
            g2.fillStyle = "rgba(26, 110, 84, 0.28)";
            g2.fill();
          }
          g2.strokeStyle = "#8a8266"; g2.lineWidth = 1.5;
          g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke();
          g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke();
          if (r.seg) {
            g2.strokeStyle = "#0D352A"; g2.lineWidth = 2.5;
            g2.setLineDash(r.strict ? [7, 5] : []);
            g2.beginPath(); g2.moveTo(px(r.seg[0][0]), py(r.seg[0][1])); g2.lineTo(px(r.seg[1][0]), py(r.seg[1][1])); g2.stroke();
            g2.setLineDash([]);
          }
          if (r.tp) {
            g2.fillStyle = "#B8860B";
            g2.beginPath(); g2.arc(px(r.tp.x), py(r.tp.y), 5, 0, 2 * Math.PI); g2.fill();
          }
          g2.fillStyle = "#0D352A";
          g2.font = "12px sans-serif";
          g2.fillText("x", W - 14, py(0) - 6);
          g2.fillText("y", px(0) + 6, 14);
        }
      }
    };

    ENGINES["x-axis-reflection"] = {
      compute: function (v) {
        var mode = v.mode || "x";
        if (mode !== "x" && mode !== "y" && mode !== "origin") mode = "x";
        var raw = v.points == null ? "" : String(v.points).trim();
        if (raw === "") return { state: "empty", message: "上に1つ以上の点を入力してください — 例：3,-2、またはセミコロンで区切った複数、例：3,-2; 5,4 — すると、反射がここに表示されます。ボタンを押す必要はありません。" };
        var parts = raw.split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(function (s) { return s !== ""; });
        var orig = [], bad = null;
        for (var i = 0; i < parts.length; i++) {
          var xy = parts[i].split(",");
          if (xy.length !== 2) { bad = parts[i]; break; }
          var x = parseFloat(xy[0]), y = parseFloat(xy[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(xy[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(xy[1]).trim()) || !isFinite(x) || !isFinite(y)) { bad = parts[i]; break; }
          if (Math.abs(x) > 1e6 || Math.abs(y) > 1e6) { bad = parts[i]; break; }
          orig.push([x, y]);
        }
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "”はこのツールで読み取れる点ではありません。各点を数字を使ったx,yの形で書き、複数の点はセミコロンで区切ってください。" };
        if (!orig.length) return { state: "empty", message: "上に1つ以上の点を入力してください — 例：3,-2 — すると、反射がここに表示されます。" };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y)：x座標はそのまま、y座標の符号が反転します。"
          : mode === "y" ? "(x, y) → (−x, y)：y座標はそのまま、x座標の符号が反転します。"
          : "(x, y) → (−x, −y)：両方の座標の符号が反転します。";
        var extent = 5;
        orig.concat(reflPts).forEach(function (p) { extent = Math.max(extent, Math.ceil(Math.max(Math.abs(p[0]), Math.abs(p[1]))) + 1); });
        return { state: "ok", value: reflPts.map(function (p) { return "(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ")"; }).join("; "),
                 orig: orig, refl: reflPts, mode: mode, modeLabel: modeLabel, rule: rule, extent: extent };
      },
      format: function (r) { return r.value; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.value,
          sentenceText: "" + r.modeLabel + "での反射：" + r.value + "。ルールは" + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "鏡の直線：" + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "点：" + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + "）の" + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["ルール", r.rule]);
        renderTable(ctx.breakBody, rows);
        var cv = document.getElementById("plot");
        if (cv && cv.getContext) {
          var g2 = cv.getContext("2d");
          var W = cv.width, H = cv.height, E = r.extent;
          function px(x) { return (x + E) / (2 * E) * W; }
          function py(y) { return (1 - (y + E) / (2 * E)) * H; }
          g2.clearRect(0, 0, W, H);
          g2.strokeStyle = "#e3ddcb"; g2.lineWidth = 1;
          for (var gx = -E; gx <= E; gx++) { g2.beginPath(); g2.moveTo(px(gx), 0); g2.lineTo(px(gx), H); g2.stroke(); }
          for (var gy = -E; gy <= E; gy++) { g2.beginPath(); g2.moveTo(0, py(gy)); g2.lineTo(W, py(gy)); g2.stroke(); }
          g2.strokeStyle = "#8a8266"; g2.lineWidth = 1.5;
          g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke();
          g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke();
          g2.strokeStyle = "#B8860B"; g2.lineWidth = 2;
          if (r.mode === "x") { g2.beginPath(); g2.moveTo(0, py(0)); g2.lineTo(W, py(0)); g2.stroke(); }
          if (r.mode === "y") { g2.beginPath(); g2.moveTo(px(0), 0); g2.lineTo(px(0), H); g2.stroke(); }
          g2.setLineDash([4, 4]); g2.strokeStyle = "#8a8266"; g2.lineWidth = 1;
          r.orig.forEach(function (p, ix) {
            g2.beginPath(); g2.moveTo(px(p[0]), py(p[1])); g2.lineTo(px(r.refl[ix][0]), py(r.refl[ix][1])); g2.stroke();
          });
          g2.setLineDash([]);
          r.orig.forEach(function (p) { g2.fillStyle = "#8a8266"; g2.beginPath(); g2.arc(px(p[0]), py(p[1]), 5, 0, 2 * Math.PI); g2.fill(); });
          r.refl.forEach(function (p) { g2.fillStyle = "#1A6E54"; g2.beginPath(); g2.arc(px(p[0]), py(p[1]), 5, 0, 2 * Math.PI); g2.fill(); });
          g2.fillStyle = "#0D352A"; g2.font = "12px sans-serif";
          g2.fillText("グレー = 元の点、緑 = 反射した点", 8, 16);
        }
      }
    };

