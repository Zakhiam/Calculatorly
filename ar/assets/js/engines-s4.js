ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "لا يمكن أن يكون المبلغ الإجمالي دون الصفر." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "يجب أن تكون سنوات الدفعات بين 1 و50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "يجب أن يكون معدل الفائدة السنوي بين 0% و100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "مبلغ إجمالي قدره " + fmtMoney("USD", r.p) + " في " + fmtNum(r.r, 2) + "% سنويًا مدفوعة على مدى " + r.y + " " + pluralWord(r.y, "year", "years") + " يعطي " + fmtMoney("USD", r.value) + " شهريًا."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "المبلغ الإجمالي: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "جزء الفائدة: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ الإجمالي كحصة من الدخل الإجمالي");
renderTable(ctx.breakBody, [
["الدخل الشهري", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["مبلغ إجمالي", fmtMoney("USD", r.p)],
["الدخل الإجمالي", fmtMoney("USD", r.total)],
["جزء الفائدة", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "اختر أساسًا من القائمة: ثنائي أو ثماني أو عشري أو سداسي عشري." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 و1 فقط", 8: "من 0 إلى 7 فقط", 10: "من 0 إلى 9 فقط", 16: "0-9 وA-F فقط" }[frm];
if (!re.test(val)) return { state: "error", message: "هذا ليس " + name + " رقم: " + name + " أرقام هي " + digits + "." };
if (val.length > 64) return { state: "error", message: "هذا الرقم فيه أكثر من 64 رقمًا. اكتب رقمًا حتى 64 رقمًا." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " بالنظام العشري = " + r.value.toString(2) + " بالنظام الثنائي، و" + r.value.toString(8) + " بالنظام الثماني، و" + r.value.toString(16).toUpperCase() + " بالنظام الست عشري";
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
valid: true, resultText: dd + " بالعشري = " + b + " بالثنائي، " + o + " بالثماني، " + h + " بالسداسي عشري",
sentenceText: shown + " في " + names[r.frm] + " هو " + b + " بالثنائي، " + o + " بالثماني و " + h + " بالسداسي عشري."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "الواحدات في الصورة الثنائية: " + ones + " من " + b.length + " بت";
ctx.legendB.textContent = "حصة بتات 1 في الصورة الثنائية";
ctx.bar.setAttribute("aria-label", "شريط يعرض حصة بتات 1 في الصورة الثنائية");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["عدد بتات 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "لا يمكن أن تكون التكاليف والمساعدة دون الصفر." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "يجب أن تكون سنوات الدراسة بين 1 و10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "المساعدة المالية أكثر من الرسوم الدراسية السنوية زائد تكاليف المعيشة، فسيكون الإجمالي دون الصفر. تحقق من رقم المساعدة." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "رسوم دراسية قدرها " + fmtMoney("USD", r.t) + " سنويًا وتكاليف معيشة " + fmtMoney("USD", r.l) + " سنويًا لـ " + r.y + " " + pluralWord(r.y, "year", "years") + "، ناقص " + fmtMoney("USD", r.a) + " سنويًا من المساعدة، يصل إلى " + fmtMoney("USD", r.value) + " إجمالًا."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "إجمالي الرسوم الدراسية: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "إجمالي المعيشة: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "شريط يعرض الرسوم الدراسية كحصة من الرسوم الدراسية زائد تكاليف المعيشة");
renderTable(ctx.breakBody, [
["إجمالي الرسوم الدراسية", fmtMoney("USD", r.tt)],
["إجمالي تكاليف المعيشة", fmtMoney("USD", r.lt)],
["إجمالي المساعدة", fmtMoney("USD", r.at)],
["التكلفة الإجمالية", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "لا يمكن أن تكون إجمالي المبيعات دون الصفر." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "يجب أن يكون معدل العمولة بين 0% و100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "مبيعات قدرها " + fmtMoney("USD", r.s) + " بمعدل عمولة " + fmtNum(r.r, 2) + "% تكسب " + fmtMoney("USD", r.value) + " كعمولة."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "العمولة: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "المبيعات: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "شريط يعرض العمولة كحصة من المبيعات");
renderTable(ctx.breakBody, [
["إجمالي المبيعات", fmtMoney("USD", r.s)],
["معدل العمولة", fmtNum(r.r, 2) + "%"],
["العمولة المكتسبة", fmtMoney("USD", r.value)],
["عمولة لكل $1,000 من المبيعات", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "اختر مستوى ثقة من القائمة." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "يجب أن يكون حجم العينة 2 على الأقل. فعينة من واحد لا يمكن أن تعطي فاصل ثقة." };
if (v.n > 1000000) return { state: "error", message: "يجب ألا يكون حجم العينة أكثر من 1,000,000." };
if (v.s <= 0) return { state: "error", message: "يجب أن يكون الانحراف المعياري فوق الصفر." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " إلى " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " إلى " + fmtNum(r.hi, 4),
sentenceText: "مع " + r.conf + "% ثقة، يقع المتوسط الحقيقي بين " + fmtNum(r.lo, 4) + " و " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "هامش الخطأ: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "الهامش كحصة من المتوسط";
ctx.bar.setAttribute("aria-label", "شريط يعرض هامش الخطأ كحصة من المتوسط");
renderTable(ctx.breakBody, [
["متوسط العينة", fmtNum(r.m, 4)],
["الخطأ المعياري", fmtNum(r.se, 4)],
["هامش الخطأ", fmtNum(r.margin, 4)],
["الحد الأدنى", fmtNum(r.lo, 4)],
["الحد الأعلى", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "يجب أن يكون عدد النرد بين 1 و100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "يجب أن تكون الوجوه لكل نرد بين 2 و100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "الأرقام العشوائية الآمنة غير متوفرة في هذا المتصفح، فلا يمكن رمي نرد." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "الإجمالي " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "الإجمالي " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " رُمي " + r.rolls.join(" و ") + "، لإجمالي قدره " + r.total + " من ممكن " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "الإجمالي: " + r.total;
ctx.legendB.textContent = "أعلى ممكن: " + mx;
ctx.bar.setAttribute("aria-label", "شريط يعرض الإجمالي مقابل أعلى إجمالي ممكن");
var rows = r.rolls.map(function (roll, i) { return ["النرد " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["أدنى ممكن", String(r.d)]);
rows.push(["أعلى ممكن", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 مرفوعًا إلى قوة صفرية أو سالبة غير معرف." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "أساس سالب مع أس عشري ليس عددًا حقيقيًا." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "النتيجة أكبر من أن تُعرض. جرّب أساسًا أو أسًا أصغر." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " مرفوعًا إلى القوة " + fmtNum(r.b, 2) + " هو " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "النتيجة: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "معروض بحد أقصى 100";
ctx.bar.setAttribute("aria-label", "شريط يعرض النتيجة، بحد أقصى 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["مربع الأساس", fmtNum(r.a * r.a, 4)],
["الجذر التربيعي للأساس", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "ليس عددًا حقيقيًا"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "لا يمكن أن يكون مبلغ اليوم دون الصفر." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "يجب أن يكون معدل النمو بين 0% و100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "يجب أن تكون السنوات بين 0 و100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "النتيجة أكبر من أن تُعرض. جرّب مبلغًا أو معدلًا أو عدد سنوات أصغر." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " في " + fmtNum(r.r, 2) + "% سنويًا لـ " + r.y + " " + pluralWord(r.y, "year", "years") + " تنمو إلى " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "المبلغ الأولي: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "النمو: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ الأولي كحصة من القيمة المستقبلية");
renderTable(ctx.breakBody, [
["المبلغ الأولي", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["القيمة المستقبلية", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "يجب أن يكون كل تدفق نقدي رقمًا. تحقق من التدفق الذي يقول “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "اكتب تدفقين نقديين على الأقل: المال المستثمر أولًا، ثم المال العائد." };
if (flows[0] >= 0) return { state: "error", message: "التدفق النقدي الأول هو المال المستثمر، فأدخله كرقم سالب." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "التدفقات النقدية لا تتغير أبدًا من سالبة إلى موجبة، فلا يوجد معدل عائد داخلي." };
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
return { state: "error", message: "تعذر إيجاد معدل عائد داخلي لهذه التدفقات النقدية." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "التدفقات النقدية " + joined + " تعطي معدل عائد داخلي قدره " + fmtNum(r.value, 4) + "% سنويًا."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "معدل العائد الداخلي: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "الربح الصافي: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "شريط يعرض معدل العائد، من 100%");
renderTable(ctx.breakBody, [
["التدفقات النقدية", joined],
["مال داخل", fmtMoney("USD", totalIn)],
["مال خارج", fmtMoney("USD", totalOut)],
["الربح الصافي", fmtMoney("USD", totalIn - totalOut)],
["معدل العائد الداخلي", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "يجب أن يكون الرقم فوق الصفر: فلا قوة لأساس موجب يمكن أن تعطي صفرًا أو رقمًا سالبًا." };
if (v.b <= 0) return { state: "error", message: "يجب أن يكون الأساس فوق الصفر." };
if (v.b === 1) return { state: "error", message: "يجب ألا يكون الأساس 1: فـ 1 مرفوعة إلى أي قوة هي دائمًا 1، فلا يمكن أن تعطي أي رقم آخر أبدًا." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "لوغاريتم " + fmtNum(r.x, 2) + " إلى الأساس " + fmtNum(r.b, 2) + " هو " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "نتيجة اللوغاريتم: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "معروض مقابل 10";
ctx.bar.setAttribute("aria-label", "شريط يعرض نتيجة اللوغاريتم مقابل 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["اللوغاريتم الطبيعي للرقم", fmtNum(Math.log(r.x), 10)],
["اللوغاريتم الطبيعي للأساس", fmtNum(Math.log(r.b), 10)],
["نتيجة اللوغاريتم", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "لا يمكن أن تكون التكلفة وسعر البيع دون الصفر." };
if (v.p === 0) return { state: "zero", message: "سعر البيع صفر، فلا يمكن حساب الهامش: فالمجموع يُقسم على سعر البيع، والقسمة على صفر لا إجابة لها." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "هامش " + fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
var sent = "التكلفة " + fmtMoney("USD", r.c) + " وسعر " + fmtMoney("USD", r.p) + " تعطي ربحًا قدره " + fmtMoney("USD", r.profit) + ": هامش قدره " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " وهامش مضاف " + fmtNum(r.markup, 2) + "%."
: ". والهامش المضاف غير معرف عندما تكون التكلفة صفرًا.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% هامش",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "التكلفة: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "الربح: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "شريط يعرض التكلفة كحصة من سعر البيع");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["سعر البيع", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "غير معرف (التكلفة صفر)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "يجب أن يكون الاستثمار فوق الصفر." };
if (v.c <= 0) return { state: "error", message: "يجب أن يكون التدفق النقدي السنوي فوق الصفر، وإلا فلن يسترد الاستثمار نفسه أبدًا." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var yearText = whole === 1 ? "سنة واحدة" : (whole === 2 ? "سنتان" : whole + " " + arQtyWord(whole, "سنة", "سنوات", "سنة"));
var text = yearText + "، " + months + " " + arQtyWord(months, "شهر", "أشهر", "شهرًا");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "استثمار قدره " + fmtMoney("USD", r.i) + " مع " + fmtMoney("USD", r.c) + " العائد كل سنة يسترد نفسه في " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "وقت الاسترداد: " + r.text;
ctx.legendB.textContent = "معروض مقابل 10 سنوات";
ctx.bar.setAttribute("aria-label", "شريط يعرض وقت الاسترداد مقابل 10 سنوات");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["التدفق النقدي السنوي", fmtMoney("USD", r.c)],
["الاسترداد بالسنوات", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "اختر بلدًا من القائمة." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "لا يمكن أن تكون الدفعة الشهرية والمدخرات الحالية دون الصفر." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "يجب أن تكون السنوات حتى التقاعد بين 1 و60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "يجب أن يكون النمو السنوي بين 0% و30%." };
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
sentenceText: "مع " + info.name + "، تدفع " + fmtMoney(sym, r.m) + " شهريًا لـ " + r.y + " " + pluralWord(r.y, "year", "years") + " في " + fmtNum(r.g, 2) + "% نمو سنوي يعطي " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "مدفوع: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "النمو: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "شريط يعرض المال المدفوع كحصة من القيمة المتوقعة");
renderTable(ctx.breakBody, [
["الدفعة الشهرية", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["الإجمالي المدفوع", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["القيمة المتوقعة", fmtMoney(sym, r.value)],
["ملاحظة لـ " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "لا يمكن أن يكون المبلغ المستقبلي دون الصفر." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "يجب أن يكون معدل الخصم بين 0% و100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "يجب أن تكون السنوات بين 0 و100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " في " + r.y + " " + pluralWord(r.y, "year", "years") + " بمعدل خصم " + fmtNum(r.r, 2) + "% سنويًا تساوي " + fmtMoney("USD", r.value) + " اليوم."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "القيمة الحالية: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "الخصم: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "شريط يعرض القيمة الحالية كحصة من المبلغ المستقبلي");
renderTable(ctx.breakBody, [
["المبلغ المستقبلي", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["القيمة الحالية", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "الرقم الأول (a) صفر، فهذه ليست معادلة تربيعية. اكتب قيمة لـ a ليست صفرًا." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "لا جذور حقيقية: المميز هو " + fmtNum(disc, 4) + "، وهي دون الصفر، فجذرها التربيعي ليس عددًا حقيقيًا والمنحنى لا يعبر محور x أبدًا." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (جذر مكرر)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (جذر مكرر)";
sent = "لـ " + eq + "، والمميز هو 0، فهناك جذر واحد مكرر: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + "، x = " + fmtNum(r.r2, 4);
sent = "لـ " + eq + "، والجذران هما x = " + fmtNum(r.r1, 4) + " وx = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "المميز: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "معروض بحد أقصى 100";
ctx.bar.setAttribute("aria-label", "شريط يعرض المميز، بحد أقصى 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["الجذر 1", fmtNum(r.r1, 4)],
["الجذر 2", r.repeated ? "الجذر نفسه (مكرر)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "لا يمكن أن تكون المبالغ دون الصفر." };
if (v.c === 0) return { state: "zero", message: "المبلغ المستثمر صفر، فلا يمكن حساب العائد: فالمجموع يُقسم على المبلغ المستثمر، والقسمة على صفر لا إجابة لها." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "استثمار " + fmtMoney("USD", r.c) + " واستلام " + fmtMoney("USD", r.v) + " هو " + (r.gain >= 0 ? "gain" : "loss") + " من " + fmtMoney("USD", Math.abs(r.gain)) + "، وعائد قدره " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "مستلم: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "مستثمر: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "شريط يعرض المبلغ المستلم مقابل أكبر المبلغين");
renderTable(ctx.breakBody, [
["المبلغ المستثمر", fmtMoney("USD", r.c)],
["المبلغ المستلم", fmtMoney("USD", r.v)],
["ربح أو خسارة", fmtMoney("USD", r.gain)],
["العائد على الاستثمار", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "تغطي الأرقام الرومانية من 1 إلى 3,999 فقط. اكتب رقمًا في ذلك النطاق." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "هذا ليس رقمًا رومانيًا صالحًا مكتوبًا بالطريقة القياسية. استخدم الحروف I وV وX وL وC وD وM، مع قاعدة الطرح — على سبيل المثال، IV لـ 4، وليس IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "اكتب رقمًا من 1 إلى 3,999، أو رقمًا رومانيًا باستخدام الحروف I وV وX وL وC وD وM." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " كرقم هو " + fmtNum(r.value, 0) + ".";
rows = [["رقم روماني", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " بالأرقام الرومانية هو " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["رقم روماني", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "الرقم: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "معروض مقابل 3,999، أكبر رقم روماني هنا";
ctx.bar.setAttribute("aria-label", "شريط يعرض الرقم مقابل 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "اختر مستوى ثقة من القائمة." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "يجب أن يكون المجتمع 10 على الأقل." };
if (v.pop > 1000000000) return { state: "error", message: "يجب ألا يكون المجتمع أكثر من 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "يجب أن يكون هامش الخطأ بين 1% و50%." };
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
sentenceText: "استطلاع " + r.value + " " + pluralWord(r.value, "person", "people") + " من مجتمع قدره " + fmtNum(r.pop, 0) + " للحصول على " + r.conf + "% مستوى ثقة مع " + fmtNum(r.e, 2) + "% هامش خطأ."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "العينة اللازمة: " + r.value + " أشخاص";
ctx.legendB.textContent = "العينة كحصة من المجتمع";
ctx.bar.setAttribute("aria-label", "شريط يعرض العينة كحصة من المجتمع");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["مستوى الثقة", r.conf + "%"],
["هامش الخطأ", fmtNum(r.e, 2) + "%"],
["الحجم غير المعدل", String(Math.ceil(r.n0))],
["حجم العينة اللازم", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "النقطتان لهما قيمة x نفسها، فالخط عمودي والميل غير معرف." };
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
sentenceText: "الخط عبر (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") و(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") ميله " + fmtNum(r.value, 4) + " والمعادلة " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "الميل: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "معروض مقابل ميل 10";
ctx.bar.setAttribute("aria-label", "شريط يعرض الميل مقابل 10");
renderTable(ctx.breakBody, [
["النقطة 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["النقطة 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "لا يمكن أن يكون مبلغ القرض دون الصفر." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "يجب أن تكون مدة القرض بين 1 و50 سنة." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "يجب أن يكون معدل الفائدة السنوي بين 0% و100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "اقتراض " + fmtMoney("USD", r.p) + " في " + fmtNum(r.r, 2) + "% سنويًا لـ " + r.y + " " + pluralWord(r.y, "year", "years") + " تكاليف " + fmtMoney("USD", r.value) + " شهريًا."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "مبلغ القرض: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "الفائدة: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "شريط يعرض مبلغ القرض كحصة من الإجمالي المدفوع");
renderTable(ctx.breakBody, [
["الدفعة الشهرية", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["مبلغ القرض", fmtMoney("USD", r.p)],
["الإجمالي المدفوع", fmtMoney("USD", r.total)],
["الفائدة الإجمالية", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "اكتب وقت الدخول في " + label + " كـ HH:MM، بساعات من 00 إلى 23 ودقائق من 00 إلى 59." };
if (!pout) return { state: "error", message: "اكتب وقت الخروج في " + label + " كـ HH:MM، بساعات من 00 إلى 23 ودقائق من 00 إلى 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "يجب أن تكون الاستراحة غير المدفوعة بين 0 و480 دقيقة يوميًا." };
if (rate < 0) return { state: "error", message: "لا يمكن أن يكون معدل الأجر بالساعة دون الصفر." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "يجب أن يكون وقت الخروج بعد وقت الدخول في " + day.label + ". والمناوبات التي تتجاوز منتصف الليل غير مغطاة هنا." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "الاستراحة أطول من المناوبة في " + day.label + ". قصّر الاستراحة أو تحقق من الأوقات." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " " + arQtyWord(r.totalH, "ساعة", "ساعات", "ساعة"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " ساعات",
sentenceText: "هذا الأسبوع: " + fmtNum(r.totalH, 2) + " ساعات إجمالًا، بما فيها " + fmtNum(r.overtime, 2) + " ساعات عمل إضافي، بمعدل " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "إجمالي الساعات: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "ساعات مقابل أسبوع 40 ساعة";
ctx.bar.setAttribute("aria-label", "شريط يعرض إجمالي الساعات مقابل أسبوع 40 ساعة");
renderTable(ctx.breakBody, r.rows.concat([
["إجمالي الساعات", fmtNum(r.totalH, 2)],
["ساعات العمل الإضافي", fmtNum(r.overtime, 2)],
["معدل الساعة", fmtMoney("USD", r.rate)],
["إجمالي الأجر", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "اختر تاريخًا صالحًا." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "ذلك التاريخ غير موجود. اختر تاريخًا حقيقيًا." };
if (y < 1900 || y > 2100) return { state: "error", message: "يجب أن تكون التواريخ بين 1900 و2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "اكتب الوقت كـ HH:MM، بساعات من 00 إلى 23 ودقائق من 00 إلى 59 — على سبيل المثال، 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "تلك المنطقة الزمنية غير معروفة لهذا المتصفح." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "تلك المنطقة الزمنية غير معروفة لهذا المتصفح." };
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
sentenceText: r.timeRaw + " في " + r.srcDate + " في " + r.fromTz + " هو " + r.value + " في " + r.dstDate + " في " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "الوقت في " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "وقت اليوم في المنطقة الجديدة";
ctx.bar.setAttribute("aria-label", "شريط يعرض وقت اليوم في المنطقة الجديدة");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["الوقت في " + r.fromTz, r.timeRaw],
["الوقت في " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "لا يمكن أن يكون الانحراف المعياري دون الصفر." };
if (v.s === 0) return { state: "zero", message: "الانحراف المعياري صفر، فلا يمكن حساب درجة z: فالمجموع يُقسم على الانحراف المعياري، والقسمة على صفر لا إجابة لها." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "قيمة قدرها " + fmtNum(r.v, 2) + " بمتوسط " + fmtNum(r.m, 2) + " وانحراف معياري " + fmtNum(r.s, 2) + " له درجة z قدرها " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "درجة z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "معروض على مقياس من -3 إلى +3";
ctx.bar.setAttribute("aria-label", "شريط يعرض درجة z على مقياس من -3 إلى +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["الانحراف المعياري", fmtNum(r.s, 2)],
["الفرق عن المتوسط", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "الميل (m)", min: -50, max: 50 },
          { id: "b", label: "اعتراض Y (b)", min: -50, max: 50 }
        ], "اكتب الميل والاعتراض، واختر إشارة المتباينة، وسيظهر الرسم هنا — بدون زر للضغط عليه.");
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
        var sideWord = r.above ? "فوق" : "أسفل";
        var tpText = r.tp
          ? "اختبر النقطة (" + r.tp.x + ", " + r.tp.y + "): تعطي " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + "، وهو ما يعني " + (r.tp.sat ? "صحيحة — لذا الجانب الذي يحتوي على (" + r.tp.x + ", " + r.tp.y + ") مظللة." : "غير صحيحة — لذا الجانب الذي لا يحتوي على (" + r.tp.x + ", " + r.tp.y + ") مظللة.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "ظلّل " + sideWord + " الـ " + (r.strict ? "متقطع" : "متصل") + " خط الحد y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "الجانب المظلل: " + sideWord + " الخط";
        if (ctx.legendB) ctx.legendB.textContent = "الحد: " + (r.strict ? "متقطع (نقاط الخط لا تُحتسب)" : "متصل (نقاط الخط تُحتسب)");
        renderTable(ctx.breakBody, [
          ["المتباينة (نتيجتك)", r.ineq],
          ["خط الحد", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "متقطع، لأن الإشارة صارمة" : "متصل، لأن الإشارة تتضمن المساواة")],
          ["الجانب المظلل", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " الخط"],
          ["نقطة الاختبار", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "صحيحة، لذا يُظلَّل جانبه" : "غير صحيحة، لذا يُظلَّل الجانب الآخر") : "\u2014"],
          ["الميل (m)", fmtSci(r.m)],
          ["اعتراض Y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "اكتب نقطة واحدة أو أكثر أعلاه — مثل 3,-2 أو عدة نقاط تفصلها فواصل منقوطة، مثل 3,-2; 5,4 — وسيظهر الانعكاس هنا. بدون زر للضغط عليه." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” ليست نقطة تستطيع هذه الأداة قراءتها. اكتب كل نقطة على صورة x,y بأعداد، وافصل بين عدة نقاط بفواصل منقوطة." };
        if (!orig.length) return { state: "empty", message: "اكتب نقطة واحدة أو أكثر أعلاه — مثل 3,-2 — وسيظهر الانعكاس هنا." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "المحور x" : mode === "y" ? "المحور y" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): يبقى إحداثي x، وتنقلب إشارة إحداثي y."
          : mode === "y" ? "(x, y) → (−x, y): يبقى إحداثي y، وتنقلب إشارة إحداثي x."
          : "(x, y) → (−x, −y): ينقلب إشارة كلا الإحداثيين.";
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
          sentenceText: "منعكسة في " + r.modeLabel + ": " + r.value + ". القاعدة هي " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "خط المرآة: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "النقاط: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") منعكسة في " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["القاعدة", r.rule]);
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
          g2.fillText("رمادي = أصلي، أخضر = منعكس", 8, 16);
        }
      }
    };


