ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "یکمشت صفر سے کم نہیں ہو سکتی۔" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ادائیگیوں کے سال 1 اور 50 کے درمیان ہونے چاہئیں۔" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "سالانہ سود کی شرح 0% اور 100% کے درمیان ہونی چاہیے۔" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "کی ایک جمع رقم " + fmtMoney("USD", r.p) + " پر " + fmtNum(r.r, 2) + "% ایک سال سے زیادہ کی ادائیگی " + r.y + " " + pluralWord(r.y, "year", "years") + " دیتا ہے " + fmtMoney("USD", r.value) + " ایک مہینہ"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "یکمشت: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "سود کا حصہ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "بار جس میں کل آمدنی کے حصہ کے طور پر یکمشت رقم دکھائی جاتی ہے۔");
renderTable(ctx.breakBody, [
["ماہانہ آمدنی", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["یکمشت", fmtMoney("USD", r.p)],
["کل آمدنی", fmtMoney("USD", r.total)],
["سود کا حصہ", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "فہرست سے ایک بنیاد منتخب کریں: بائنری، آکٹل، ڈیسیمل یا ہیکسا ڈیسیمل۔" };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "صرف 0 اور 1", 8: "صرف 0 سے 7", 10: "صرف 0 سے 9", 16: "صرف 0-9 اور A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "وہ نہیں ہے a " + name + " نمبر: " + name + " ہندسے ہیں " + digits + "." };
if (val.length > 64) return { state: "error", message: "اس نمبر میں 64 سے زیادہ ہندسے ہیں۔ 64 ہندسوں تک کا نمبر ٹائپ کریں۔" };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " اعشاریہ میں = " + r.value.toString(2) + " بائنری میں، " + r.value.toString(8) + " آکٹل میں، " + r.value.toString(16).toUpperCase() + " ہیکساڈیسیمل میں";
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
valid: true, resultText: dd + " اعشاریہ میں = " + b + " بائنری میں، " + o + " آکٹل میں، " + h + " ہیکساڈیسیمل میں",
sentenceText: shown + " میں " + names[r.frm] + " ہے " + b + " بائنری میں، " + o + " اوکٹل میں اور " + h + " ہیکساڈیسیمل میں"
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "بائنری شکل میں والے: " + ones + " کی " + b.length + " بٹس";
ctx.legendB.textContent = "بائنری شکل میں 1 بٹس کا حصہ";
ctx.bar.setAttribute("aria-label", "بار بائنری شکل میں 1 بٹس کا حصہ دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 بٹس کی تعداد", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "اخراجات اور امداد صفر سے نیچے نہیں ہو سکتی۔" };
if (v.y < 1 || v.y > 10) return { state: "error", message: "مطالعہ کے سال 1 اور 10 کے درمیان ہونے چاہئیں۔" };
if (v.t + v.l - v.a < 0) return { state: "error", message: "مالی امداد سالانہ ٹیوشن کے علاوہ رہنے کے اخراجات سے زیادہ ہے، اس لیے کل صفر سے کم ہوگی۔ امدادی اعداد و شمار کو چیک کریں۔" };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "کی ٹیوشن " + fmtMoney("USD", r.t) + " ایک سال اور رہنے کے اخراجات " + fmtMoney("USD", r.l) + " کے لئے ایک سال " + r.y + " " + pluralWord(r.y, "year", "years") + "، کم " + fmtMoney("USD", r.a) + " امداد کا ایک سال، آو " + fmtMoney("USD", r.value) + " مجموعی طور پر"
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "ٹیوشن کل: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "مجموعی زندگی: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "بار جس میں ٹیوشن کو ٹیوشن کے ساتھ ساتھ رہنے کے اخراجات کا حصہ دکھایا جاتا ہے۔");
renderTable(ctx.breakBody, [
["ٹیوشن کل", fmtMoney("USD", r.tt)],
["رہنے کے کل اخراجات", fmtMoney("USD", r.lt)],
["مجموعی امداد", fmtMoney("USD", r.at)],
["کل لاگت", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "کل فروخت صفر سے کم نہیں ہو سکتی۔" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "کمیشن کی شرح 0% اور 100% کے درمیان ہونی چاہیے۔" };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "کی فروخت " + fmtMoney("USD", r.s) + " کمیشن کی شرح پر " + fmtNum(r.r, 2) + "% کمائیں۔ " + fmtMoney("USD", r.value) + " کمیشن میں."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "کمیشن: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "فروخت: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "بار جو کمیشن کو فروخت کے حصہ کے طور پر دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["کل فروخت", fmtMoney("USD", r.s)],
["کمیشن کی شرح", fmtNum(r.r, 2) + "%"],
["کمیشن کمایا", fmtMoney("USD", r.value)],
["کمیشن فی $1,000 برائے فروخت", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "فہرست سے اعتماد کی سطح کا انتخاب کریں۔" };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "نمونے کا سائز کم از کم 2 ہونا چاہیے۔ کسی ایک کا نمونہ اعتماد کا وقفہ نہیں دے سکتا۔" };
if (v.n > 1000000) return { state: "error", message: "نمونہ کا سائز 1,000,000 سے زیادہ نہیں ہونا چاہئے۔" };
if (v.s <= 0) return { state: "error", message: "معیاری انحراف صفر سے اوپر ہونا چاہیے۔" };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " سے " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " کو " + fmtNum(r.hi, 4),
sentenceText: "کے ساتھ " + r.conf + "% اعتماد، حقیقی مطلب درمیان میں ہے۔ " + fmtNum(r.lo, 4) + " اور " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "غلطی کا مارجن: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "اوسط کے ایک حصہ کے طور پر مارجن";
ctx.bar.setAttribute("aria-label", "بار جس میں غلطی کے مارجن کو اوسط کے حصہ کے طور پر دکھایا گیا ہے۔");
renderTable(ctx.breakBody, [
["نمونہ کا مطلب", fmtNum(r.m, 4)],
["معیاری غلطی", fmtNum(r.se, 4)],
["غلطی کا مارجن", fmtNum(r.margin, 4)],
["کم حد", fmtNum(r.lo, 4)],
["بالائی حد", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "ڈائس کی تعداد 1 اور 100 کے درمیان ہونی چاہیے۔" };
if (v.s < 2 || v.s > 100) return { state: "error", message: "سائیڈ فی ڈائی 2 اور 100 کے درمیان ہونے چاہئیں۔" };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "اس براؤزر میں محفوظ بے ترتیب نمبر دستیاب نہیں ہیں، اس لیے کوئی ڈائس رول نہیں کیا جا سکتا۔" };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "کل " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "کل " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " رولڈ " + r.rolls.join(" اور ") + "، کل کے لئے " + r.total + " ایک ممکنہ سے باہر " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "کل: " + r.total;
ctx.legendB.textContent = "زیادہ سے زیادہ ممکنہ: " + mx;
ctx.bar.setAttribute("aria-label", "بار جو کہ سب سے زیادہ ممکنہ کل کے خلاف کل دکھا رہا ہے۔");
var rows = r.rolls.map(function (roll, i) { return ["مرنا " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["سب سے کم ممکن", String(r.d)]);
rows.push(["سب سے زیادہ ممکن ہے۔", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 کو صفر تک بڑھایا گیا یا منفی طاقت کی وضاحت نہیں کی گئی ہے۔" };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "اعشاریہ ایکسپوننٹ کے ساتھ منفی بنیاد حقیقی نمبر نہیں ہے۔" };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "نتیجہ دکھانے کے لیے بہت بڑا ہے۔ ایک چھوٹا بیس یا ایکسپوننٹ آزمائیں۔" };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " اقتدار پر اٹھایا گیا " + fmtNum(r.b, 2) + " ہے " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "نتیجہ: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100 پر محدود دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "بار نتیجہ دکھا رہا ہے، 100 پر محدود ہے۔");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["بیس کا مربع", fmtNum(r.a * r.a, 4)],
["بیس کی مربع جڑ", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "حقیقی نمبر نہیں۔"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "آج کی رقم صفر سے کم نہیں ہو سکتی۔" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "شرح نمو 0% اور 100% کے درمیان ہونی چاہیے۔" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "سال 0 اور 100 کے درمیان ہونے چاہئیں۔" };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "نتیجہ دکھانے کے لیے بہت بڑا ہے۔ ایک چھوٹی رقم، شرح یا سالوں کی تعداد آزمائیں۔" };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " پر " + fmtNum(r.r, 2) + "% ایک سال کے لئے " + r.y + " " + pluralWord(r.y, "year", "years") + " تک بڑھتا ہے " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "ابتدائی رقم: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "نمو: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "بار جو مستقبل کی قیمت کے حصہ کے طور پر ابتدائی رقم دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["ابتدائی رقم", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["مستقبل کی قیمت", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "ہر کیش فلو ایک نمبر ہونا چاہیے۔ اس بہاؤ کو چیک کریں جو پڑھتا ہے \"" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "کم از کم 2 نقد بہاؤ ٹائپ کریں: پہلے سرمایہ کاری کی گئی رقم، پھر رقم واپس آ رہی ہے۔" };
if (flows[0] >= 0) return { state: "error", message: "پہلا کیش فلو سرمایہ کاری کی گئی رقم ہے، لہذا اسے منفی نمبر کے طور پر درج کریں۔" };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "کیش فلو کبھی بھی منفی سے مثبت میں تبدیل نہیں ہوتا ہے، لہذا کوئی اندرونی شرح منافع موجود نہیں ہے۔" };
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
return { state: "error", message: "ان نقد بہاؤ کے لیے کوئی اندرونی شرح منافع نہیں مل سکا۔" };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "کیش بہتا ہے۔ " + joined + " کی اندرونی شرح منافع " + fmtNum(r.value, 4) + "% ایک سال."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "اندرونی شرح منافع: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "خالص فائدہ: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "بار واپسی کی شرح دکھا رہا ہے، 100% میں سے");
renderTable(ctx.breakBody, [
["کیش فلو", joined],
["پیسے میں", fmtMoney("USD", totalIn)],
["پیسے باہر", fmtMoney("USD", totalOut)],
["خالص فائدہ", fmtMoney("USD", totalIn - totalOut)],
["اندرونی شرح منافع", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "نمبر صفر سے اوپر ہونا چاہیے: مثبت بنیاد کی کوئی طاقت صفر یا منفی نمبر نہیں دے سکتی۔" };
if (v.b <= 0) return { state: "error", message: "بنیاد صفر سے اوپر ہونی چاہیے۔" };
if (v.b === 1) return { state: "error", message: "بنیاد 1 نہیں ہونی چاہیے: 1 کسی بھی طاقت پر اٹھا کر ہمیشہ 1 ہوتا ہے، اس لیے یہ کبھی کوئی دوسرا نمبر نہیں دے سکتا۔" };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "کا لوگارتھم " + fmtNum(r.x, 2) + " بنیاد پر " + fmtNum(r.b, 2) + " ہے " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "لاگ نتیجہ: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10 کے خلاف دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "بار 10 کے خلاف لاگ کا نتیجہ دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["نمبر کا قدرتی لاگ", fmtNum(Math.log(r.x), 10)],
["بیس کا قدرتی لاگ", fmtNum(Math.log(r.b), 10)],
["لاگ نتیجہ", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "قیمت اور فروخت کی قیمت صفر سے کم نہیں ہو سکتی۔" };
if (v.p === 0) return { state: "zero", message: "فروخت کی قیمت صفر ہے، اس لیے مارجن پر کام نہیں کیا جا سکتا: رقم کو فروخت کی قیمت سے تقسیم کیا جاتا ہے، اور صفر سے تقسیم کرنے کا کوئی جواب نہیں ہے۔" };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% مارجن"; },
render: function (ctx, r) {
var sent = "لاگت " + fmtMoney("USD", r.c) + " اور قیمت " + fmtMoney("USD", r.p) + " کا منافع دیں " + fmtMoney("USD", r.profit) + ": کا ایک مارجن " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " اور کا ایک مارک اپ " + fmtNum(r.markup, 2) + "%."
: ". لاگت صفر ہونے پر مارک اپ کی وضاحت نہیں کی جاتی ہے۔";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% مارجن",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "لاگت: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "منافع: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "بار جو قیمت کو فروخت کی قیمت کے حصہ کے طور پر دکھاتا ہے۔");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["فروخت کی قیمت", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "متعین نہیں (قیمت صفر ہے)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "سرمایہ کاری صفر سے اوپر ہونی چاہیے۔" };
if (v.c <= 0) return { state: "error", message: "سالانہ نقد بہاؤ صفر سے اوپر ہونا چاہیے، یا سرمایہ کاری کبھی بھی اپنے لیے ادائیگی نہیں کرتی ہے۔" };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " سال، " + months + " ماہ";
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "کی سرمایہ کاری " + fmtMoney("USD", r.i) + " کے ساتھ " + fmtMoney("USD", r.c) + " ہر سال واپس آنا خود ہی ادائیگی کرتا ہے۔ " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "ادائیگی کا وقت: " + r.text;
ctx.legendB.textContent = "10 سال کے خلاف دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "بار 10 سال کے خلاف ادائیگی کا وقت دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["سالانہ کیش فلو", fmtMoney("USD", r.c)],
["سالوں میں ادائیگی", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "فہرست سے ایک ملک منتخب کریں۔" };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "ماہانہ ادائیگی اور موجودہ بچت صفر سے کم نہیں ہو سکتی۔" };
if (v.y < 1 || v.y > 60) return { state: "error", message: "ریٹائرمنٹ تک کے سال 1 اور 60 کے درمیان ہونے چاہئیں۔" };
if (v.g < 0 || v.g > 30) return { state: "error", message: "سالانہ ترقی 0% اور 30% کے درمیان ہونی چاہیے۔" };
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
sentenceText: "ایک کے ساتھ " + info.name + "، ادائیگی کرنا " + fmtMoney(sym, r.m) + " کے لئے ایک ماہ " + r.y + " " + pluralWord(r.y, "year", "years") + " پر " + fmtNum(r.g, 2) + "% سالانہ ترقی دیتا ہے۔ " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "اس میں ادائیگی: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "نمو: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "بار جو پیش کی گئی قیمت کے حصہ کے طور پر ادا کی گئی رقم کو دکھا رہی ہے۔");
renderTable(ctx.breakBody, [
["ماہانہ ادائیگی", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["کل ادائیگی", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["متوقع قدر", fmtMoney(sym, r.value)],
["کے لیے نوٹ کریں۔ " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "مستقبل کی رقم صفر سے کم نہیں ہو سکتی۔" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "رعایت کی شرح 0% اور 100% کے درمیان ہونی چاہیے۔" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "سال 0 اور 100 کے درمیان ہونے چاہئیں۔" };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " میں " + r.y + " " + pluralWord(r.y, "year", "years") + " کی رعایتی شرح پر " + fmtNum(r.r, 2) + "% ایک سال کے قابل ہے " + fmtMoney("USD", r.value) + " آج"
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "موجودہ قیمت: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "رعایت: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "بار جو موجودہ قیمت کو مستقبل کی رقم کے حصہ کے طور پر دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["مستقبل کی رقم", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["موجودہ قیمت", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "پہلا نمبر (a) صفر ہے، اس لیے یہ چوکور مساوات نہیں ہے۔ ایک ایسی قدر ٹائپ کریں جو صفر نہ ہو۔" };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "کوئی حقیقی جڑیں نہیں: امتیاز کرنے والا ہے۔ " + fmtNum(disc, 4) + "جو کہ صفر سے نیچے ہے، اس لیے اس کا مربع جڑ حقیقی نمبر نہیں ہے اور وکر کبھی بھی ایکس محور کو عبور نہیں کرتا ہے۔" };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (بار بار جڑ)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (بار بار جڑ)";
sent = "کے لیے " + eq + "، امتیاز 0 ہے، لہذا ایک بار بار جڑ ہے: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "کے لیے " + eq + "، جڑیں x = ہیں۔ " + fmtNum(r.r1, 4) + " اور x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "امتیازی سلوک کرنے والا: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100 پر محدود دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "امتیازی سلوک کرنے والا بار، 100 پر محدود");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["جڑ 1", fmtNum(r.r1, 4)],
["جڑ 2", r.repeated ? "ایک ہی جڑ (بار بار)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "رقم صفر سے کم نہیں ہو سکتی۔" };
if (v.c === 0) return { state: "zero", message: "سرمایہ کاری کی گئی رقم صفر ہے، اس لیے واپسی پر کام نہیں کیا جا سکتا: رقم کو سرمایہ کاری کی رقم سے تقسیم کرتا ہے، اور صفر سے تقسیم کرنے کا کوئی جواب نہیں ہے۔" };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "سرمایہ کاری " + fmtMoney("USD", r.c) + " اور وصول کرنا " + fmtMoney("USD", r.v) + " ایک ہے " + (r.gain >= 0 ? "gain" : "loss") + " کی " + fmtMoney("USD", Math.abs(r.gain)) + "کی واپسی " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "موصول: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "سرمایہ کاری: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "دو رقموں میں سے بڑی رقم کے مقابلے میں موصول ہونے والی رقم کو ظاہر کرنے والا بار");
renderTable(ctx.breakBody, [
["سرمایہ کاری کی گئی رقم", fmtMoney("USD", r.c)],
["وصول شدہ رقم", fmtMoney("USD", r.v)],
["فائدہ یا نقصان", fmtMoney("USD", r.gain)],
["سرمایہ کاری پر واپسی", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "رومن ہندسے صرف 1 سے 3,999 کا احاطہ کرتے ہیں۔ اس رینج میں ایک نمبر ٹائپ کریں۔" };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "یہ ایک درست رومن ہندسہ نہیں ہے جو معیاری طریقے سے لکھا گیا ہے۔ گھٹاؤ کے اصول کے ساتھ I, V, X, L, C, D اور M حروف استعمال کریں — مثال کے طور پر, IV کے لیے 4، IIII نہیں۔" };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 سے 3,999 تک کوئی نمبر ٹائپ کریں، یا حروف I، V، X، L، C، D اور M کا استعمال کرتے ہوئے ایک رومن ہندسہ ٹائپ کریں۔" };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " جیسا کہ ایک نمبر ہے " + fmtNum(r.value, 0) + ".";
rows = [["رومن عدد", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " رومن ہندسوں میں ہے۔ " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["رومن عدد", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "نمبر: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999 کے خلاف دکھایا گیا، یہاں سب سے بڑا رومن ہندسہ";
ctx.bar.setAttribute("aria-label", "بار 3,999 کے خلاف نمبر دکھا رہا ہے۔");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "فہرست سے اعتماد کی سطح کا انتخاب کریں۔" };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "آبادی کم از کم 10 ہونی چاہیے۔" };
if (v.pop > 1000000000) return { state: "error", message: "آبادی 1,000,000,000 سے زیادہ نہیں ہونی چاہئے۔" };
if (v.e < 1 || v.e > 50) return { state: "error", message: "غلطی کا مارجن 1% اور 50% کے درمیان ہونا چاہیے۔" };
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
sentenceText: "سروے " + r.value + " " + pluralWord(r.value, "person", "people") + " کی آبادی میں سے " + fmtNum(r.pop, 0) + " ایک حاصل کرنے کے لئے " + r.conf + "a کے ساتھ % اعتماد کی سطح " + fmtNum(r.e, 2) + "غلطی کا % مارجن۔"
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "نمونہ کی ضرورت ہے: " + r.value + " لوگ";
ctx.legendB.textContent = "آبادی کے حصہ کے طور پر نمونہ";
ctx.bar.setAttribute("aria-label", "بار جو نمونے کو آبادی کے حصہ کے طور پر دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["اعتماد کی سطح", r.conf + "%"],
["غلطی کا مارجن", fmtNum(r.e, 2) + "%"],
["غیر ایڈجسٹ سائز", String(Math.ceil(r.n0))],
["نمونہ سائز کی ضرورت ہے", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "دونوں پوائنٹس کی ایکس ویلیو ایک جیسی ہے، لہذا لائن عمودی ہے اور ڈھلوان کی وضاحت نہیں کی گئی ہے۔" };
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
sentenceText: "لائن کے ذریعے (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") اور (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") کی ڈھلوان ہے۔ " + fmtNum(r.value, 4) + " اور مساوات " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "ڈھلوان: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 کی ڈھلوان کے خلاف دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "بار 10 کے خلاف ڈھلوان دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["پوائنٹ 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["پوائنٹ 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "قرض کی رقم صفر سے کم نہیں ہو سکتی۔" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "قرض کی مدت 1 سے 50 سال کے درمیان ہونی چاہیے۔" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "سالانہ سود کی شرح 0% اور 100% کے درمیان ہونی چاہیے۔" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "ادھار لینا " + fmtMoney("USD", r.p) + " پر " + fmtNum(r.r, 2) + "% ایک سال کے لئے " + r.y + " " + pluralWord(r.y, "year", "years") + " اخراجات " + fmtMoney("USD", r.value) + " ایک مہینہ"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "قرض کی رقم: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "سود: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "بار جس میں قرض کی رقم کو کل ادا کردہ حصہ کے طور پر دکھایا گیا ہے۔");
renderTable(ctx.breakBody, [
["ماہانہ ادائیگی", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["قرض کی رقم", fmtMoney("USD", r.p)],
["کل ادائیگی", fmtMoney("USD", r.total)],
["کل سود", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "کلاک ان ٹائم آن ٹائپ کریں۔ " + label + " HH:MM کے طور پر، گھنٹے 00 سے 23 اور منٹ 00 سے 59 تک۔" };
if (!pout) return { state: "error", message: "کلاک آؤٹ ٹائم آن ٹائپ کریں۔ " + label + " HH:MM کے طور پر، گھنٹے 00 سے 23 اور منٹ 00 سے 59 تک۔" };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "بلا معاوضہ وقفہ روزانہ 0 اور 480 منٹ کے درمیان ہونا چاہیے۔" };
if (rate < 0) return { state: "error", message: "فی گھنٹہ تنخواہ کی شرح صفر سے کم نہیں ہو سکتی۔" };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "کلاک آؤٹ ٹائم کلاک ان ٹائم آن کے بعد ہونا چاہیے۔ " + day.label + ". آدھی رات کے بعد چلنے والی شفٹوں کا یہاں احاطہ نہیں کیا گیا ہے۔" };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "وقفہ شفٹ آن ہونے سے زیادہ طویل ہے۔ " + day.label + ". وقفے کو مختصر کریں یا اوقات چیک کریں۔" };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " گھنٹے"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " گھنٹے",
sentenceText: "اس ہفتے: " + fmtNum(r.totalH, 2) + " کل گھنٹے، بشمول " + fmtNum(r.overtime, 2) + " اوور ٹائم کے گھنٹے، پر " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "کل گھنٹے: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40 گھنٹے کے ہفتے کے مقابلے میں گھنٹے";
ctx.bar.setAttribute("aria-label", "بار 40 گھنٹے کے ہفتے کے مقابلے میں کل گھنٹے دکھا رہا ہے۔");
renderTable(ctx.breakBody, r.rows.concat([
["کل گھنٹے", fmtNum(r.totalH, 2)],
["اوور ٹائم گھنٹے", fmtNum(r.overtime, 2)],
["فی گھنٹہ کی شرح", fmtMoney("USD", r.rate)],
["کل تنخواہ", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "ایک درست تاریخ چنیں۔" };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "وہ تاریخ موجود نہیں ہے۔ ایک حقیقی تاریخ منتخب کریں۔" };
if (y < 1900 || y > 2100) return { state: "error", message: "تاریخیں 1900 اور 2100 کے درمیان ہونی چاہئیں۔" };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "وقت کو HH:MM کے طور پر ٹائپ کریں، گھنٹے 00 سے 23 اور منٹ 00 سے 59 - مثال کے طور پر، 14:00۔" };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "اس براؤزر کو وہ ٹائم زون معلوم نہیں ہے۔" };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "اس براؤزر کو وہ ٹائم زون معلوم نہیں ہے۔" };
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
sentenceText: r.timeRaw + " پر " + r.srcDate + " میں " + r.fromTz + " ہے " + r.value + " پر " + r.dstDate + " میں " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "وقت میں " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "نئے زون میں دن کا وقت";
ctx.bar.setAttribute("aria-label", "بار نئے زون میں دن کا وقت دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["وقت میں " + r.fromTz, r.timeRaw],
["وقت میں " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "معیاری انحراف صفر سے نیچے نہیں ہو سکتا۔" };
if (v.s === 0) return { state: "zero", message: "معیاری انحراف صفر ہے، اس لیے زیڈ سکور پر کام نہیں کیا جا سکتا: رقم کو معیاری انحراف سے تقسیم کیا جاتا ہے، اور صفر سے تقسیم کرنے کا کوئی جواب نہیں ہے۔" };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "کی ایک قدر " + fmtNum(r.v, 2) + " کے ایک مطلب کے ساتھ " + fmtNum(r.m, 2) + " اور کا ایک معیاری انحراف " + fmtNum(r.s, 2) + " کا زیڈ سکور ہے۔ " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "زیڈ سکور: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 سے +3 کے پیمانے پر دکھایا گیا ہے۔";
ctx.bar.setAttribute("aria-label", "بار -3 سے +3 کے پیمانے پر زیڈ سکور دکھا رہا ہے۔");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["معیاری انحراف", fmtNum(r.s, 2)],
["وسط سے فرق", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "ڈھلوان (m)", min: -50, max: 50 },
          { id: "b", label: "Y انٹرسیپٹ (b)", min: -50, max: 50 }
        ], "ڈھلوان اور انٹرسیپٹ لکھیں، عدم مساوات کی علامت منتخب کریں، اور گراف یہاں ظاہر ہوتا ہے — کوئی بٹن دبانا نہیں۔");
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
        var sideWord = r.above ? "اوپر" : "نیچے";
        var tpText = r.tp
          ? "نقطے کو جانچیں (" + r.tp.x + ", " + r.tp.y + "): یہ دیتا ہے " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + "، جو ہے " + (r.tp.sat ? "درست — لہٰذا وہ طرف جس میں ہے (" + r.tp.x + ", " + r.tp.y + ") سایہ دار ہے۔" : "غلط — لہٰذا وہ طرف جس میں نہیں ہے (" + r.tp.x + ", " + r.tp.y + ") سایہ دار ہے۔")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "سایہ " + sideWord + " وہ " + (r.strict ? "نقطہ دار" : "ٹھوس") + " حدی لکیر y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "سایہ دار طرف: " + sideWord + " لکیر";
        if (ctx.legendB) ctx.legendB.textContent = "حد: " + (r.strict ? "نقطہ دار (لکیر پر نقاط شمار نہیں ہوتے)" : "ٹھوس (لکیر پر نقاط شمار ہوتے ہیں)");
        renderTable(ctx.breakBody, [
          ["عدم مساوات (آپ کا نتیجہ)", r.ineq],
          ["حدی لکیر", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "نقطہ دار، کیونکہ علامت سخت ہے" : "ٹھوس، کیونکہ علامت میں برابر شامل ہے")],
          ["سایہ دار طرف", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " لکیر"],
          ["جانچ نقطہ", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "درست، لہٰذا اس کی طرف سایہ دار ہے" : "غلط، لہٰذا دوسری طرف سایہ دار ہے") : "\u2014"],
          ["ڈھلوان (m)", fmtSci(r.m)],
          ["Y انٹرسیپٹ (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "اوپر ایک یا زیادہ نقاط لکھیں — جیسے 3,-2 یا کئی سیمی کولن سے الگ، جیسے 3,-2; 5,4 — اور عکس یہاں ظاہر ہوتا ہے۔ کوئی بٹن دبانا نہیں۔" };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "» کوئی نقطہ نہیں ہے جسے یہ ٹول پڑھ سکے۔ ہر نقطہ x,y کے طور پر اعداد کے ساتھ لکھیں، اور کئی نقاط کو سیمی کولن سے الگ کریں۔" };
        if (!orig.length) return { state: "empty", message: "اوپر ایک یا زیادہ نقاط لکھیں — جیسے 3,-2 — اور عکس یہاں ظاہر ہوتا ہے۔" };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x محور" : mode === "y" ? "y محور" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): x کوآرڈینیٹ وہیں رہتا ہے، y کوآرڈینیٹ کی علامت الٹ جاتی ہے۔"
          : mode === "y" ? "(x, y) → (−x, y): y کوآرڈینیٹ وہیں رہتا ہے، x کوآرڈینیٹ کی علامت الٹ جاتی ہے۔"
          : "(x, y) → (−x, −y): دونوں کوآرڈینیٹ کی علامت الٹ جاتی ہے۔";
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
          sentenceText: "میں منعکس " + r.modeLabel + ": " + r.value + "۔ اصول ہے " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "آئینہ لکیر: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "نقاط: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") منعکس ہوا " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["اصول", r.rule]);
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
          g2.fillText("سرمئی = اصل، سبز = منعکس", 8, 16);
        }
      }
    };


