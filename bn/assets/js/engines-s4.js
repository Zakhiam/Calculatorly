ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "এককালীন পরিমাণ শূন্যের নিচে হতে পারে না।" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "পেমেন্টের বছর 1 থেকে 50-এর মধ্যে হতে হবে।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "বার্ষিক সুদের হার 0% থেকে 100%-এর মধ্যে হতে হবে।" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "এককালীন পরিমাণ " + fmtMoney("USD", r.p) + " এ " + fmtNum(r.r, 2) + "% প্রতি বছর প্রদান " + r.y + " " + pluralWord(r.y, "year", "years") + " দেয় " + fmtMoney("USD", r.value) + " প্রতি মাসে।"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "এককালীন পরিমাণ: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "সুদের অংশ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "মোট আয়ের অংশ হিসেবে এককালীন পরিমাণের বার");
renderTable(ctx.breakBody, [
["মাসিক আয়", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["এককালীন পরিমাণ", fmtMoney("USD", r.p)],
["মোট আয়", fmtMoney("USD", r.total)],
["সুদের অংশ", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "তালিকা থেকে একটি ভিত্তি বেছে নিন: বাইনারি, অক্টাল, দশমিক বা হেক্সাডেসিমেল।" };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "শুধু 0 এবং 1", 8: "শুধু 0 থেকে 7", 10: "শুধু 0 থেকে 9", 16: "শুধু 0-9 এবং A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "এটি নয় " + name + " সংখ্যা: " + name + " অঙ্ক " + digits + "." };
if (val.length > 64) return { state: "error", message: "সেই সংখ্যায় 64 অঙ্কের বেশি আছে। সর্বোচ্চ 64 অঙ্কের সংখ্যা লিখুন।" };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " দশমিকে = " + r.value.toString(2) + " বাইনারিতে, " + r.value.toString(8) + " অক্টালে, " + r.value.toString(16).toUpperCase() + " হেক্সাডেসিমেলে";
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
valid: true, resultText: dd + " দশমিকে = " + b + " বাইনারিতে, " + o + " অক্টালে, " + h + " হেক্সাডেসিমেলে",
sentenceText: shown + " এ " + names[r.frm] + " হল " + b + " বাইনারিতে, " + o + " অক্টালে এবং " + h + " হেক্সাডেসিমেলে।"
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "বাইনারি রূপে একের সংখ্যা: " + ones + " এর " + b.length + " বিট";
ctx.legendB.textContent = "বাইনারি রূপে 1 বিটের অংশ";
ctx.bar.setAttribute("aria-label", "বাইনারি রূপে 1 বিটের অংশের বার");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 বিটের সংখ্যা", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "খরচ ও সাহায্য শূন্যের নিচে হতে পারে না।" };
if (v.y < 1 || v.y > 10) return { state: "error", message: "পড়াশোনার বছর 1 থেকে 10-এর মধ্যে হতে হবে।" };
if (v.t + v.l - v.a < 0) return { state: "error", message: "আর্থিক সাহায্য বার্ষিক টিউশন প্লাস জীবনযাত্রার খরচের চেয়ে বেশি, তাই মোট শূন্যের নিচে যাবে। সাহায্যের অঙ্ক যাচাই করুন।" };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "টিউশন " + fmtMoney("USD", r.t) + " প্রতি বছর এবং জীবনযাত্রার খরচ " + fmtMoney("USD", r.l) + " প্রতি বছরের জন্য " + r.y + " " + pluralWord(r.y, "year", "years") + ", কম " + fmtMoney("USD", r.a) + " প্রতি বছর সাহায্য, মোট " + fmtMoney("USD", r.value) + " মোট।"
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "টিউশনের মোট: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "জীবনযাত্রার মোট: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "টিউশন প্লাস জীবনযাত্রার খরচের অংশ হিসেবে টিউশনের বার");
renderTable(ctx.breakBody, [
["টিউশনের মোট", fmtMoney("USD", r.tt)],
["জীবনযাত্রার খরচের মোট", fmtMoney("USD", r.lt)],
["সাহায্যের মোট", fmtMoney("USD", r.at)],
["মোট খরচ", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "মোট বিক্রয় শূন্যের নিচে হতে পারে না।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "কমিশনের হার 0% থেকে 100%-এর মধ্যে হতে হবে।" };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "বিক্রয় " + fmtMoney("USD", r.s) + " কমিশন হারে " + fmtNum(r.r, 2) + "% উপার্জন করে " + fmtMoney("USD", r.value) + " কমিশনে।"
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "কমিশন: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "বিক্রয়: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "বিক্রয়ের অংশ হিসেবে কমিশনের বার");
renderTable(ctx.breakBody, [
["মোট বিক্রয়", fmtMoney("USD", r.s)],
["কমিশনের হার", fmtNum(r.r, 2) + "%"],
["অর্জিত কমিশন", fmtMoney("USD", r.value)],
["প্রতি $1,000 বিক্রয়ে কমিশন", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "তালিকা থেকে একটি আস্থার স্তর বেছে নিন।" };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "নমুনার আকার অন্তত 2 হতে হবে। একজনের নমুনা আস্থা ব্যবধান দিতে পারে না।" };
if (v.n > 1000000) return { state: "error", message: "নমুনার আকার সর্বোচ্চ 1,000,000 হতে হবে।" };
if (v.s <= 0) return { state: "error", message: "আদর্শ বিচ্যুতি শূন্যের বেশি হতে হবে।" };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " পর্যন্ত " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " পর্যন্ত " + fmtNum(r.hi, 4),
sentenceText: "সঙ্গে " + r.conf + "% আস্থায়, প্রকৃত গড় " + fmtNum(r.lo, 4) + " এবং " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "ত্রুটির মার্জিন: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "গড়ের অংশ হিসেবে মার্জিন";
ctx.bar.setAttribute("aria-label", "গড়ের অংশ হিসেবে ত্রুটির মার্জিনের বার");
renderTable(ctx.breakBody, [
["নমুনার গড়", fmtNum(r.m, 4)],
["স্ট্যান্ডার্ড ত্রুটি", fmtNum(r.se, 4)],
["ত্রুটির মার্জিন", fmtNum(r.margin, 4)],
["নিম্ন সীমা", fmtNum(r.lo, 4)],
["উচ্চ সীমা", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "ছক্কার সংখ্যা 1 থেকে 100-এর মধ্যে হতে হবে।" };
if (v.s < 2 || v.s > 100) return { state: "error", message: "প্রতি ছক্কার পাশ 2 থেকে 100-এর মধ্যে হতে হবে।" };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "এই ব্রাউজারে নিরাপদ র‍্যান্ডম সংখ্যা পাওয়া যায় না, তাই কোনো ছক্কা ফেলা যাবে না।" };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "মোট " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "মোট " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " ঘূর্ণিত " + r.rolls.join(" এবং ") + ", মোট " + r.total + " সম্ভাব্য " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "মোট: " + r.total;
ctx.legendB.textContent = "সর্বোচ্চ সম্ভাব্য: " + mx;
ctx.bar.setAttribute("aria-label", "সর্বোচ্চ সম্ভাব্য মোটের বিপরীতে মোটের বার");
var rows = r.rolls.map(function (roll, i) { return ["ছক্কা " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["সর্বনিম্ন সম্ভাব্য", String(r.d)]);
rows.push(["সর্বোচ্চ সম্ভাব্য", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0-কে শূন্য বা ঋণাত্মক ঘাতে নিলে তা নির্ধারিত হয় না।" };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "দশমিক ঘাতসহ ঋণাত্মক ভিত্তি বাস্তব সংখ্যা নয়।" };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "ফলাফল দেখানোর জন্য খুব বড়। ছোট ভিত্তি বা ঘাত চেষ্টা করুন।" };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " এর ঘাত " + fmtNum(r.b, 2) + " হল " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "ফলাফল: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100-এ সীমাবদ্ধ দেখানো";
ctx.bar.setAttribute("aria-label", "100-এ সীমাবদ্ধ ফলাফলের বার");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["ভিত্তির বর্গ", fmtNum(r.a * r.a, 4)],
["ভিত্তির বর্গমূল", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "বাস্তব সংখ্যা নয়"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "আজকের পরিমাণ শূন্যের নিচে হতে পারে না।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "বৃদ্ধির হার 0% থেকে 100%-এর মধ্যে হতে হবে।" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "বছর 0 থেকে 100-এর মধ্যে হতে হবে।" };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "ফলাফল দেখানোর জন্য খুব বড়। ছোট পরিমাণ, হার বা বছরের সংখ্যা চেষ্টা করুন।" };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " এ " + fmtNum(r.r, 2) + "% প্রতি বছর " + r.y + " " + pluralWord(r.y, "year", "years") + " বেড়ে হয় " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "শুরুর পরিমাণ: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "বৃদ্ধি: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "ভবিষ্যৎ মূল্যের অংশ হিসেবে শুরুর পরিমাণের বার");
renderTable(ctx.breakBody, [
["শুরুর পরিমাণ", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["ভবিষ্যৎ মূল্য", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "প্রতিটি নগদ প্রবাহ একটি সংখ্যা হতে হবে। যে প্রবাহে লেখা আছে তা যাচাই করুন “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "অন্তত 2টি নগদ প্রবাহ লিখুন: প্রথমে বিনিয়োগ করা টাকা, তারপর ফিরে আসা টাকা।" };
if (flows[0] >= 0) return { state: "error", message: "প্রথম নগদ প্রবাহ হল বিনিয়োগ করা টাকা, তাই এটি ঋণাত্মক সংখ্যা হিসেবে লিখুন।" };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "নগদ প্রবাহ কখনো ঋণাত্মক থেকে ধনাত্মকে বদলায় না, তাই কোনো অভ্যন্তরীণ রিটার্ন হার নেই।" };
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
return { state: "error", message: "এই নগদ প্রবাহগুলোর জন্য কোনো অভ্যন্তরীণ রিটার্ন হার পাওয়া যায়নি।" };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "নগদ প্রবাহ " + joined + " অভ্যন্তরীণ রিটার্ন হার দেয় " + fmtNum(r.value, 4) + "% প্রতি বছর।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "অভ্যন্তরীণ রিটার্ন হার: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "নিট লাভ: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "100%-এর মধ্যে রিটার্ন হারের বার");
renderTable(ctx.breakBody, [
["নগদ প্রবাহ", joined],
["টাকা আসা", fmtMoney("USD", totalIn)],
["টাকা যাওয়া", fmtMoney("USD", totalOut)],
["নিট লাভ", fmtMoney("USD", totalIn - totalOut)],
["অভ্যন্তরীণ রিটার্ন হার", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "সংখ্যা শূন্যের বেশি হতে হবে: ধনাত্মক ভিত্তির কোনো ঘাত শূন্য বা ঋণাত্মক সংখ্যা দিতে পারে না।" };
if (v.b <= 0) return { state: "error", message: "ভিত্তি শূন্যের বেশি হতে হবে।" };
if (v.b === 1) return { state: "error", message: "ভিত্তি 1 হতে পারে না: 1-কে যেকোনো ঘাতে নিলে সবসময় 1 হয়, তাই এটি কখনো অন্য কোনো সংখ্যা দিতে পারে না।" };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "লগারিদম " + fmtNum(r.x, 2) + " বেসে " + fmtNum(r.b, 2) + " হল " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "লগ ফলাফল: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10-এর বিপরীতে দেখানো";
ctx.bar.setAttribute("aria-label", "10-এর বিপরীতে লগ ফলাফলের বার");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["সংখ্যার স্বাভাবিক লগ", fmtNum(Math.log(r.x), 10)],
["ভিত্তির স্বাভাবিক লগ", fmtNum(Math.log(r.b), 10)],
["লগ ফলাফল", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "খরচ ও বিক্রয় মূল্য শূন্যের নিচে হতে পারে না।" };
if (v.p === 0) return { state: "zero", message: "বিক্রয় মূল্য শূন্য, তাই মার্জিন হিসাব করা যায় না: যোগফল বিক্রয় মূল্য দিয়ে ভাগ হয়, এবং শূন্য দিয়ে ভাগের কোনো উত্তর নেই।" };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% মার্জিন"; },
render: function (ctx, r) {
var sent = "খরচ " + fmtMoney("USD", r.c) + " এবং দাম " + fmtMoney("USD", r.p) + " লাভ দেয় " + fmtMoney("USD", r.profit) + ": মার্জিন " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " এবং মার্কআপ " + fmtNum(r.markup, 2) + "%."
: "। খরচ শূন্য হলে মার্কআপ নির্ধারিত হয় না।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% মার্জিন",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "খরচ: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "লাভ: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "বিক্রয় মূল্যের অংশ হিসেবে খরচের বার");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["বিক্রয় মূল্য", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "নির্ধারিত নয় (খরচ শূন্য)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "বিনিয়োগ শূন্যের বেশি হতে হবে।" };
if (v.c <= 0) return { state: "error", message: "বার্ষিক নগদ প্রবাহ শূন্যের বেশি হতে হবে, নইলে বিনিয়োগ কখনো নিজের খরচ উঠাবে না।" };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "বছর", "বছর") + ", " + months + " " + pluralWord(months, "মাস", "মাস");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "বিনিয়োগ " + fmtMoney("USD", r.i) + " সঙ্গে " + fmtMoney("USD", r.c) + " প্রতি বছর ফিরে আসা নিজের খরচ উঠিয়ে দেয় " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "ফেরতের সময়: " + r.text;
ctx.legendB.textContent = "10 বছরের বিপরীতে দেখানো";
ctx.bar.setAttribute("aria-label", "10 বছরের বিপরীতে ফেরতের সময়ের বার");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["বার্ষিক নগদ প্রবাহ", fmtMoney("USD", r.c)],
["বছরে ফেরত", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "তালিকা থেকে একটি দেশ বেছে নিন।" };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "মাসিক পেমেন্ট ও বর্তমান সঞ্চয় শূন্যের নিচে হতে পারে না।" };
if (v.y < 1 || v.y > 60) return { state: "error", message: "অবসর পর্যন্ত বছর 1 থেকে 60-এর মধ্যে হতে হবে।" };
if (v.g < 0 || v.g > 30) return { state: "error", message: "বার্ষিক বৃদ্ধি 0% থেকে 30%-এর মধ্যে হতে হবে।" };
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
sentenceText: "একটি " + info.name + ", প্রদান " + fmtMoney(sym, r.m) + " প্রতি মাসে, " + r.y + " " + pluralWord(r.y, "year", "years") + " এ " + fmtNum(r.g, 2) + "% বার্ষিক বৃদ্ধি দেয় " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "জমা দেওয়া হয়েছে: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "বৃদ্ধি: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "অনুমিত মূল্যের অংশ হিসেবে জমা দেওয়া টাকার বার");
renderTable(ctx.breakBody, [
["মাসিক পেমেন্ট", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["মোট জমা দেওয়া", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["অনুমিত মূল্য", fmtMoney(sym, r.value)],
["নোট " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "ভবিষ্যৎ পরিমাণ শূন্যের নিচে হতে পারে না।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "ছাড়ের হার 0% থেকে 100%-এর মধ্যে হতে হবে।" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "বছর 0 থেকে 100-এর মধ্যে হতে হবে।" };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " এ " + r.y + " " + pluralWord(r.y, "year", "years") + " ছাড়ের হারে " + fmtNum(r.r, 2) + "% প্রতি বছর মূল্য " + fmtMoney("USD", r.value) + " আজ।"
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "বর্তমান মূল্য: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "ছাড়: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "ভবিষ্যৎ পরিমাণের অংশ হিসেবে বর্তমান মূল্যের বার");
renderTable(ctx.breakBody, [
["ভবিষ্যৎ পরিমাণ", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["বর্তমান মূল্য", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "প্রথম সংখ্যা (a) শূন্য, তাই এটি দ্বিঘাত সমীকরণ নয়। a-এর এমন মান লিখুন যা শূন্য নয়।" };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "কোনো বাস্তব মূল নেই: বিভাজক " + fmtNum(disc, 4) + ", যা শূন্যের নিচে, তাই এর বর্গমূল বাস্তব সংখ্যা নয় এবং বক্ররেখা কখনো x-অক্ষ অতিক্রম করে না।" };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (পুনরাবৃত্ত মূল)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (পুনরাবৃত্ত মূল)";
sent = "জন্য " + eq + ", বিভাজক 0, তাই একটি পুনরাবৃত্ত মূল আছে: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "জন্য " + eq + ", মূলগুলো হল x = " + fmtNum(r.r1, 4) + " এবং x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "বিভাজক: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100-এ সীমাবদ্ধ দেখানো";
ctx.bar.setAttribute("aria-label", "100-এ সীমাবদ্ধ বিভাজকের বার");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["মূল 1", fmtNum(r.r1, 4)],
["মূল 2", r.repeated ? "একই মূল (পুনরাবৃত্ত)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "পরিমাণগুলো শূন্যের নিচে হতে পারে না।" };
if (v.c === 0) return { state: "zero", message: "বিনিয়োগ করা পরিমাণ শূন্য, তাই রিটার্ন হিসাব করা যায় না: যোগফল বিনিয়োগ করা পরিমাণ দিয়ে ভাগ হয়, এবং শূন্য দিয়ে ভাগের কোনো উত্তর নেই।" };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "বিনিয়োগ করা " + fmtMoney("USD", r.c) + " এবং পেয়ে " + fmtMoney("USD", r.v) + " হল একটি " + (r.gain >= 0 ? "gain" : "loss") + " এর " + fmtMoney("USD", Math.abs(r.gain)) + ", রিটার্ন " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "প্রাপ্ত: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "বিনিয়োগ করা হয়েছে: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "দুটি পরিমাণের মধ্যে বড়টির বিপরীতে প্রাপ্ত পরিমাণের বার");
renderTable(ctx.breakBody, [
["বিনিয়োগ করা পরিমাণ", fmtMoney("USD", r.c)],
["প্রাপ্ত পরিমাণ", fmtMoney("USD", r.v)],
["লাভ বা ক্ষতি", fmtMoney("USD", r.gain)],
["বিনিয়োগের রিটার্ন", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "রোমান সংখ্যা শুধু 1 থেকে 3,999 পর্যন্ত। সেই সীমার মধ্যে সংখ্যা লিখুন।" };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "এটি প্রমিতভাবে লেখা বৈধ রোমান সংখ্যা নয়। I, V, X, L, C, D এবং M অক্ষরগুলো ব্যবহার করুন, বিয়োগের নিয়মসহ — যেমন 4-এর জন্য IV, IIII নয়।" };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 থেকে 3,999-এর মধ্যে একটি সংখ্যা লিখুন, অথবা I, V, X, L, C, D এবং M অক্ষর দিয়ে একটি রোমান সংখ্যা।" };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " সংখ্যা হিসেবে " + fmtNum(r.value, 0) + ".";
rows = [["রোমান সংখ্যা", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " রোমান সংখ্যায় " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["রোমান সংখ্যা", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "সংখ্যা: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999-এর বিপরীতে দেখানো, এখানে সবচেয়ে বড় রোমান সংখ্যা";
ctx.bar.setAttribute("aria-label", "3,999-এর বিপরীতে সংখ্যার বার");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "তালিকা থেকে একটি আস্থার স্তর বেছে নিন।" };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "জনসংখ্যা অন্তত 10 হতে হবে।" };
if (v.pop > 1000000000) return { state: "error", message: "জনসংখ্যা সর্বোচ্চ 1,000,000,000 হতে হবে।" };
if (v.e < 1 || v.e > 50) return { state: "error", message: "ত্রুটির মার্জিন 1% থেকে 50%-এর মধ্যে হতে হবে।" };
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
sentenceText: "জরিপ " + r.value + " " + pluralWord(r.value, "person", "people") + " জনসংখ্যার মধ্যে " + fmtNum(r.pop, 0) + " পেতে একটি " + r.conf + "% আস্থার স্তর " + fmtNum(r.e, 2) + "% ত্রুটির মার্জিন।"
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "প্রয়োজনীয় নমুনা: " + r.value + " জন";
ctx.legendB.textContent = "জনসংখ্যার অংশ হিসেবে নমুনা";
ctx.bar.setAttribute("aria-label", "জনসংখ্যার অংশ হিসেবে নমুনার বার");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["আস্থার স্তর", r.conf + "%"],
["ত্রুটির মার্জিন", fmtNum(r.e, 2) + "%"],
["সমন্বয়হীন আকার", String(Math.ceil(r.n0))],
["প্রয়োজনীয় নমুনার আকার", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "দুটি পয়েন্টের x মান একই, তাই রেখাটি উল্লম্ব এবং ঢাল নির্ধারিত নয়।" };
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
sentenceText: "রেখা (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") এবং (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") এর ঢাল " + fmtNum(r.value, 4) + " এবং সমীকরণ " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "ঢাল: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 ঢালের বিপরীতে দেখানো";
ctx.bar.setAttribute("aria-label", "10-এর বিপরীতে ঢালের বার");
renderTable(ctx.breakBody, [
["পয়েন্ট 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["পয়েন্ট 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "ঋণের পরিমাণ শূন্যের নিচে হতে পারে না।" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ঋণের মেয়াদ 1 থেকে 50 বছরের মধ্যে হতে হবে।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "বার্ষিক সুদের হার 0% থেকে 100%-এর মধ্যে হতে হবে।" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "ধার নেওয়া " + fmtMoney("USD", r.p) + " এ " + fmtNum(r.r, 2) + "% প্রতি বছর " + r.y + " " + pluralWord(r.y, "year", "years") + " খরচ " + fmtMoney("USD", r.value) + " প্রতি মাসে।"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "ঋণের পরিমাণ: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "সুদ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "মোট প্রদত্ত অর্থের অংশ হিসেবে ঋণের পরিমাণের বার");
renderTable(ctx.breakBody, [
["মাসিক পেমেন্ট", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["ঋণের পরিমাণ", fmtMoney("USD", r.p)],
["মোট প্রদত্ত", fmtMoney("USD", r.total)],
["মোট সুদ", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "ক্লক-ইন সময় লিখুন " + label + " HH:MM হিসেবে, ঘণ্টা 00 থেকে 23 এবং মিনিট 00 থেকে 59।" };
if (!pout) return { state: "error", message: "ক্লক-আউট সময় লিখুন " + label + " HH:MM হিসেবে, ঘণ্টা 00 থেকে 23 এবং মিনিট 00 থেকে 59।" };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "অবৈতনিক বিরতি প্রতিদিন 0 থেকে 480 মিনিটের মধ্যে হতে হবে।" };
if (rate < 0) return { state: "error", message: "ঘণ্টাপ্রতি বেতনের হার শূন্যের নিচে হতে পারে না।" };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "ক্লক-আউট সময় ক্লক-ইন সময়ের পরে হতে হবে " + day.label + "। মধ্যরাত পেরিয়ে যাওয়া শিফট এখানে অন্তর্ভুক্ত নয়।" };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "বিরতি শিফটের চেয়ে লম্বা " + day.label + "। বিরতি ছোট করুন বা সময়গুলো যাচাই করুন।" };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " ঘণ্টা"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " ঘণ্টা",
sentenceText: "এই সপ্তাহ: " + fmtNum(r.totalH, 2) + " মোট ঘণ্টা, যার মধ্যে " + fmtNum(r.overtime, 2) + " ঘণ্টা ওভারটাইম, " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "মোট ঘণ্টা: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40 ঘণ্টার সপ্তাহের বিপরীতে ঘণ্টা";
ctx.bar.setAttribute("aria-label", "40 ঘণ্টার সপ্তাহের বিপরীতে মোট ঘণ্টার বার");
renderTable(ctx.breakBody, r.rows.concat([
["মোট ঘণ্টা", fmtNum(r.totalH, 2)],
["ওভারটাইম ঘণ্টা", fmtNum(r.overtime, 2)],
["ঘণ্টাপ্রতি হার", fmtMoney("USD", r.rate)],
["মোট বেতন", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "একটি বৈধ তারিখ বেছে নিন।" };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "সেই তারিখটি নেই। একটি বাস্তব তারিখ বেছে নিন।" };
if (y < 1900 || y > 2100) return { state: "error", message: "তারিখ 1900 থেকে 2100-এর মধ্যে হতে হবে।" };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "সময় HH:MM হিসেবে লিখুন, ঘণ্টা 00 থেকে 23 এবং মিনিট 00 থেকে 59 — যেমন, 14:00।" };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "সেই টাইম জোন এই ব্রাউজারের জানা নয়।" };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "সেই টাইম জোন এই ব্রাউজারের জানা নয়।" };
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
sentenceText: r.timeRaw + " এ " + r.srcDate + " এ " + r.fromTz + " হল " + r.value + " এ " + r.dstDate + " এ " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "সময় " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "নতুন অঞ্চলে দিনের সময়";
ctx.bar.setAttribute("aria-label", "নতুন অঞ্চলে দিনের সময়ের বার");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["সময় " + r.fromTz, r.timeRaw],
["সময় " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "আদর্শ বিচ্যুতি শূন্যের নিচে হতে পারে না।" };
if (v.s === 0) return { state: "zero", message: "আদর্শ বিচ্যুতি শূন্য, তাই z-স্কোর হিসাব করা যায় না: যোগফল আদর্শ বিচ্যুতি দিয়ে ভাগ হয়, এবং শূন্য দিয়ে ভাগের কোনো উত্তর নেই।" };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "মান " + fmtNum(r.v, 2) + " গড় " + fmtNum(r.m, 2) + " এবং আদর্শ বিচ্যুতি " + fmtNum(r.s, 2) + " এর z-স্কোর " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-স্কোর: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 থেকে +3 স্কেলে দেখানো";
ctx.bar.setAttribute("aria-label", "-3 থেকে +3 স্কেলে z-স্কোরের বার");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["আদর্শ বিচ্যুতি", fmtNum(r.s, 2)],
["গড় থেকে পার্থক্য", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "ঢাল (m)", min: -50, max: 50 },
          { id: "b", label: "Y-ছেদবিন্দু (b)", min: -50, max: 50 }
        ], "ঢাল ও ছেদবিন্দু লিখুন, অসমতার চিহ্ন বেছে নিন, গ্রাফ এখানে দেখা যাবে — কোনো বোতাম চাপতে হবে না।");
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
        var sideWord = r.above ? "উপরে" : "নিচে";
        var tpText = r.tp
          ? "বিন্দুটি পরীক্ষা করুন (" + r.tp.x + ", " + r.tp.y + "): এটি দেয় " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", যা " + (r.tp.sat ? "সত্য — তাই যে দিকে (" + r.tp.x + ", " + r.tp.y + ") ছায়া দেওয়া হয়েছে।" : "মিথ্যা — তাই যে দিকে (" + r.tp.x + ", " + r.tp.y + ") ছায়া দেওয়া হয়েছে।")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "ছায়া দিন " + sideWord + " " + (r.strict ? "ড্যাশযুক্ত" : "নিরেট") + " সীমানা রেখা y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "ছায়া দেওয়া দিক: " + sideWord + " রেখা";
        if (ctx.legendB) ctx.legendB.textContent = "সীমানা: " + (r.strict ? "ড্যাশযুক্ত (রেখার উপরের বিন্দু গণনা হয় না)" : "নিরেট (রেখার উপরের বিন্দু গণনা হয়)");
        renderTable(ctx.breakBody, [
          ["অসমতা (আপনার ফলাফল)", r.ineq],
          ["সীমানা রেখা", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "ড্যাশযুক্ত, কারণ চিহ্নটি কঠোর" : "নিরেট, কারণ চিহ্নে সমান অন্তর্ভুক্ত")],
          ["ছায়া দেওয়া দিক", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " রেখা"],
          ["পরীক্ষা বিন্দু", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "সত্য, তাই সেই দিকে ছায়া দেওয়া হয়েছে" : "মিথ্যা, তাই অন্য দিকে ছায়া দেওয়া হয়েছে") : "\u2014"],
          ["ঢাল (m)", fmtSci(r.m)],
          ["Y-ছেদবিন্দু (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "উপরে এক বা একাধিক বিন্দু লিখুন — যেমন 3,-2 বা সেমিকোলন দিয়ে আলাদা করা কয়েকটি, যেমন 3,-2; 5,4 — প্রতিফলন এখানে দেখা যাবে। কোনো বোতাম চাপতে হবে না।" };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” এই টুল পড়তে পারে এমন বিন্দু নয়। প্রতিটি বিন্দু সংখ্যা দিয়ে x,y আকারে লিখুন, এবং কয়েকটি বিন্দু সেমিকোলন দিয়ে আলাদা করুন।" };
        if (!orig.length) return { state: "empty", message: "উপরে এক বা একাধিক বিন্দু লিখুন — যেমন 3,-2 — প্রতিফলন এখানে দেখা যাবে।" };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): x-স্থানাঙ্ক একই থাকে, y-স্থানাঙ্কের চিহ্ন উল্টে যায়।"
          : mode === "y" ? "(x, y) → (−x, y): y-স্থানাঙ্ক একই থাকে, x-স্থানাঙ্কের চিহ্ন উল্টে যায়।"
          : "(x, y) → (−x, −y): দুটি স্থানাঙ্কেরই চিহ্ন উল্টে যায়।";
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
          sentenceText: "প্রতিফলিত " + r.modeLabel + ": " + r.value + "। নিয়মটি হলো " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "দর্পণ রেখা: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "পয়েন্ট: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") প্রতিফলিত " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["নিয়ম", r.rule]);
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
          g2.fillText("ধূসর = মূল, সবুজ = প্রতিফলিত", 8, 16);
        }
      }
    };

