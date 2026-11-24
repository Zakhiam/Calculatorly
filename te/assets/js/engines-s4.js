ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "lump sum సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "చెల్లింపుల సంవత్సరాలు 1 నుంచి 50 మధ్య ఉండాలి." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "వార్షిక వడ్డీ రేటు 0% నుంచి 100% మధ్య ఉండాలి." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "lump sum " + fmtMoney("USD", r.p) + " వద్ద " + fmtNum(r.r, 2) + "% సంవత్సరానికి, చెల్లించబడింది " + r.y + " " + pluralWord(r.y, "year", "years") + " ఇస్తుంది " + fmtMoney("USD", r.value) + " నెలకు."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Lump sum: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "వడ్డీ భాగం: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "మొత్తం ఆదాయంలో వాటాగా lump sumను చూపే బార్");
renderTable(ctx.breakBody, [
["నెలవారీ ఆదాయం", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Lump sum", fmtMoney("USD", r.p)],
["మొత్తం ఆదాయం", fmtMoney("USD", r.total)],
["వడ్డీ భాగం", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "జాబితా నుంచి baseను ఎంచుకోండి: binary, octal, decimal లేదా hexadecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0, 1 మాత్రమే", 8: "0 నుంచి 7 మాత్రమే", 10: "0 నుంచి 9 మాత్రమే", 16: "0-9, A-F మాత్రమే" }[frm];
if (!re.test(val)) return { state: "error", message: "అది కాదు " + name + " సంఖ్య: " + name + " అంకెలు " + digits + "." };
if (val.length > 64) return { state: "error", message: "ఆ సంఖ్యలో 64 కంటే ఎక్కువ అంకెలు ఉన్నాయి. 64 అంకెల వరకు ఉన్న సంఖ్యను టైప్ చేయండి." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " దశాంశంలో = " + r.value.toString(2) + " binaryలో, " + r.value.toString(8) + " octalలో, " + r.value.toString(16).toUpperCase() + " hexadecimalలో";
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
valid: true, resultText: dd + " దశాంశంలో = " + b + " binaryలో, " + o + " octalలో, " + h + " hexadecimalలో",
sentenceText: shown + " లో " + names[r.frm] + " అంటే " + b + " binaryలో, " + o + " octalలో, " + h + " hexadecimalలో."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "binary రూపంలో ఒకట్లు: " + ones + " యొక్క " + b.length + " bits";
ctx.legendB.textContent = "binary రూపంలో 1 bits వాటా";
ctx.bar.setAttribute("aria-label", "binary రూపంలో 1 bits వాటాను చూపే బార్");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 bits సంఖ్య", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "ఖర్చులు, సహాయం సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "చదువు సంవత్సరాలు 1 నుంచి 10 మధ్య ఉండాలి." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "financial aid వార్షిక tuition ప్లస్ జీవన ఖర్చుల కంటే ఎక్కువ, కాబట్టి మొత్తం సున్నా కంటే తక్కువ అవుతుంది. aid సంఖ్యను తనిఖీ చేయండి." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Tuition " + fmtMoney("USD", r.t) + " సంవత్సరానికి, జీవన ఖర్చులు " + fmtMoney("USD", r.l) + " సంవత్సరానికి " + r.y + " " + pluralWord(r.y, "year", "years") + ", తక్కువ " + fmtMoney("USD", r.a) + " సంవత్సరానికి సహాయం, మొత్తం " + fmtMoney("USD", r.value) + " మొత్తం."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Tuition మొత్తం: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "జీవన మొత్తం: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "tuition ప్లస్ జీవన ఖర్చులలో వాటాగా tuitionను చూపే బార్");
renderTable(ctx.breakBody, [
["Tuition మొత్తం", fmtMoney("USD", r.tt)],
["జీవన ఖర్చుల మొత్తం", fmtMoney("USD", r.lt)],
["సహాయ మొత్తం", fmtMoney("USD", r.at)],
["మొత్తం ఖర్చు", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "మొత్తం అమ్మకాలు సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "commission రేటు 0% నుంచి 100% మధ్య ఉండాలి." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "అమ్మకాలు " + fmtMoney("USD", r.s) + " commission రేటు వద్ద " + fmtNum(r.r, 2) + "% సంపాదిస్తారు " + fmtMoney("USD", r.value) + " commissionలో."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Commission: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "అమ్మకాలు: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "అమ్మకాలలో వాటాగా commissionను చూపే బార్");
renderTable(ctx.breakBody, [
["మొత్తం అమ్మకాలు", fmtMoney("USD", r.s)],
["Commission రేటు", fmtNum(r.r, 2) + "%"],
["సంపాదించిన commission", fmtMoney("USD", r.value)],
["$1,000 అమ్మకాలకు commission", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "జాబితా నుంచి confidence స్థాయిని ఎంచుకోండి." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "sample పరిమాణం కనీసం 2 ఉండాలి. ఒకదాని sample confidence interval ఇవ్వలేదు." };
if (v.n > 1000000) return { state: "error", message: "sample పరిమాణం 1,000,000 కంటే ఎక్కువ ఉండకూడదు." };
if (v.s <= 0) return { state: "error", message: "standard deviation సున్నా కంటే ఎక్కువ ఉండాలి." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " కు " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " కు " + fmtNum(r.hi, 4),
sentenceText: "తో " + r.conf + "% confidence, నిజమైన mean మధ్య ఉంటుంది " + fmtNum(r.lo, 4) + " మరియు " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margin of error: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "meanలో వాటాగా Margin";
ctx.bar.setAttribute("aria-label", "meanలో వాటాగా margin of errorను చూపే బార్");
renderTable(ctx.breakBody, [
["Sample mean", fmtNum(r.m, 4)],
["Standard error", fmtNum(r.se, 4)],
["Margin of error", fmtNum(r.margin, 4)],
["దిగువ పరిమితి", fmtNum(r.lo, 4)],
["ఎగువ పరిమితి", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "dice సంఖ్య 1 నుంచి 100 మధ్య ఉండాలి." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "dieకు వైపులు 2 నుంచి 100 మధ్య ఉండాలి." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "ఈ బ్రౌజర్‌లో secure random సంఖ్యలు అందుబాటులో లేవు, కాబట్టి dice రోల్ చేయలేము." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "మొత్తం " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "మొత్తం " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " రోల్ చేయబడింది " + r.rolls.join(" మరియు ") + ", మొత్తం " + r.total + " సాధ్యమైన " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "మొత్తం: " + r.total;
ctx.legendB.textContent = "అత్యధిక సాధ్యమైనది: " + mx;
ctx.bar.setAttribute("aria-label", "అత్యధిక సాధ్యమైన మొత్తానికి వ్యతిరేకంగా మొత్తాన్ని చూపే బార్");
var rows = r.rolls.map(function (roll, i) { return ["Die " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["అత్యల్ప సాధ్యమైనది", String(r.d)]);
rows.push(["అత్యధిక సాధ్యమైనది", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0ను సున్నా లేదా negative ఘాతంకు పెంచడం నిర్వచించబడలేదు." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "దశాంశ ఘాతంతో negative base నిజమైన సంఖ్య కాదు." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "ఫలితం చూపించడానికి చాలా పెద్దది. చిన్న base లేదా ఘాతంను ప్రయత్నించండి." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " ఘాతంకు పెంచబడింది " + fmtNum(r.b, 2) + " అంటే " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "ఫలితం: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100 వద్ద cappedగా చూపబడింది";
ctx.bar.setAttribute("aria-label", "ఫలితాన్ని చూపే బార్, 100 వద్ద capped");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["base square", fmtNum(r.a * r.a, 4)],
["base square root", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "నిజమైన సంఖ్య కాదు"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "ఈరోజు మొత్తం సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "వృద్ధి రేటు 0% నుంచి 100% మధ్య ఉండాలి." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "సంవత్సరాలు 0 నుంచి 100 మధ్య ఉండాలి." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "ఫలితం చూపించడానికి చాలా పెద్దది. చిన్న మొత్తం, రేటు లేదా సంవత్సరాల సంఖ్యను ప్రయత్నించండి." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " వద్ద " + fmtNum(r.r, 2) + "% సంవత్సరానికి " + r.y + " " + pluralWord(r.y, "year", "years") + " కి పెరుగుతుంది " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "ప్రారంభ మొత్తం: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "వృద్ధి: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "భవిష్యత్తు విలువలో వాటాగా ప్రారంభ మొత్తాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["ప్రారంభ మొత్తం", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["భవిష్యత్తు విలువ", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "ప్రతి cash flow సంఖ్య అయి ఉండాలి. చదివే flowను తనిఖీ చేయండి “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "కనీసం 2 cash flows టైప్ చేయండి: మొదట పెట్టుబడి పెట్టిన డబ్బు, తర్వాత తిరిగి వచ్చే డబ్బు." };
if (flows[0] >= 0) return { state: "error", message: "మొదటి cash flow పెట్టుబడి పెట్టిన డబ్బు, కాబట్టి దాన్ని negative సంఖ్యగా నమోదు చేయండి." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "cash flows ఎప్పుడూ negative నుంచి positiveకు మారవు, కాబట్టి internal rate of return లేదు." };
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
return { state: "error", message: "ఈ cash flowsకు internal rate of return కనుగొనలేకపోయారు." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "cash flows " + joined + " internal rate of returnను ఇస్తాయి " + fmtNum(r.value, 4) + "% సంవత్సరానికి."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Internal rate of return: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Net లాభం: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "100%లో return రేటును చూపే బార్");
renderTable(ctx.breakBody, [
["నగదు ప్రవాహాలు", joined],
["డబ్బు లోపలికి", fmtMoney("USD", totalIn)],
["డబ్బు బయటకు", fmtMoney("USD", totalOut)],
["Net లాభం", fmtMoney("USD", totalIn - totalOut)],
["Internal rate of return", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "సంఖ్య సున్నా కంటే ఎక్కువ ఉండాలి: positive base యొక్క ఏ ఘాతం సున్నా లేదా negative సంఖ్యను ఇవ్వలేదు." };
if (v.b <= 0) return { state: "error", message: "base సున్నా కంటే ఎక్కువ ఉండాలి." };
if (v.b === 1) return { state: "error", message: "base 1 కాకూడదు: ఏ ఘాతంకైనా 1 ఎప్పుడూ 1, కాబట్టి అది మరే సంఖ్యనూ ఇవ్వలేదు." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: " యొక్క logarithm" + fmtNum(r.x, 2) + " baseకు " + fmtNum(r.b, 2) + " అంటే " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Log ఫలితం: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10కు వ్యతిరేకంగా చూపబడింది";
ctx.bar.setAttribute("aria-label", "10కు వ్యతిరేకంగా log ఫలితాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["సంఖ్య natural log", fmtNum(Math.log(r.x), 10)],
["base natural log", fmtNum(Math.log(r.b), 10)],
["Log ఫలితం", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "cost, అమ్మకపు ధర సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.p === 0) return { state: "zero", message: "అమ్మకపు ధర సున్నా, కాబట్టి marginను లెక్కించలేము: మొత్తం అమ్మకపు ధరతో భాగించబడుతుంది, సున్నాతో భాగించడానికి సమాధానం లేదు." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% margin"; },
render: function (ctx, r) {
var sent = "ఖర్చు " + fmtMoney("USD", r.c) + " మరియు ధర " + fmtMoney("USD", r.p) + " లాభాన్ని ఇస్తాయి " + fmtMoney("USD", r.profit) + ": margin " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " మరియు markup " + fmtNum(r.markup, 2) + "%."
: ". cost సున్నా ఉన్నప్పుడు markup నిర్వచించబడదు.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% margin",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "ఖర్చు: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "లాభం: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "అమ్మకపు ధరలో వాటాగా ఖర్చును చూపే బార్");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["అమ్మకపు ధర", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "నిర్వచించబడలేదు (cost సున్నా)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "పెట్టుబడి సున్నా కంటే ఎక్కువ ఉండాలి." };
if (v.c <= 0) return { state: "error", message: "వార్షిక cash flow సున్నా కంటే ఎక్కువ ఉండాలి, లేదా పెట్టుబడి ఎప్పుడూ తనను తాను చెల్లించదు." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "year", "years") + ", " + months + " " + pluralWord(months, "month", "months");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "పెట్టుబడి " + fmtMoney("USD", r.i) + " తో " + fmtMoney("USD", r.c) + " ప్రతి సంవత్సరం తిరిగి రావడం తనను తాను చెల్లిస్తుంది " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Payback సమయం: " + r.text;
ctx.legendB.textContent = "10 సంవత్సరాలకు వ్యతిరేకంగా చూపబడింది";
ctx.bar.setAttribute("aria-label", "10 సంవత్సరాలకు వ్యతిరేకంగా payback సమయాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["వార్షిక cash flow", fmtMoney("USD", r.c)],
["సంవత్సరాలలో Payback", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "జాబితా నుంచి దేశాన్ని ఎంచుకోండి." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "నెలవారీ చెల్లింపు, ప్రస్తుత పొదుపులు సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "పదవీ విరమణ వరకు సంవత్సరాలు 1 నుంచి 60 మధ్య ఉండాలి." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "వార్షిక వృద్ధి 0% నుంచి 30% మధ్య ఉండాలి." };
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
sentenceText: "తో ఒక " + info.name + ", చెల్లిస్తూ " + fmtMoney(sym, r.m) + " నెలకు " + r.y + " " + pluralWord(r.y, "year", "years") + " వద్ద " + fmtNum(r.g, 2) + "% వార్షిక వృద్ధి ఇస్తుంది " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "చెల్లించింది: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "వృద్ధి: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "అంచనా విలువలో వాటాగా చెల్లించిన డబ్బును చూపే బార్");
renderTable(ctx.breakBody, [
["నెలవారీ చెల్లింపు", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["చెల్లించిన మొత్తం", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["అంచనా విలువ", fmtMoney(sym, r.value)],
[" కోసం గమనిక" + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "భవిష్యత్తు మొత్తం సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "discount రేటు 0% నుంచి 100% మధ్య ఉండాలి." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "సంవత్సరాలు 0 నుంచి 100 మధ్య ఉండాలి." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " లో " + r.y + " " + pluralWord(r.y, "year", "years") + " discount రేటు వద్ద " + fmtNum(r.r, 2) + "% సంవత్సరానికి విలువ " + fmtMoney("USD", r.value) + " ఈరోజు."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "ప్రస్తుత విలువ: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "తగ్గింపు: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "భవిష్యత్తు మొత్తంలో వాటాగా ప్రస్తుత విలువను చూపే బార్");
renderTable(ctx.breakBody, [
["భవిష్యత్తు మొత్తం", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["ప్రస్తుత విలువ", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "మొదటి సంఖ్య (a) సున్నా, కాబట్టి ఇది quadratic సమీకరణం కాదు. a విలువ సున్నా కానిదాన్ని టైప్ చేయండి." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "నిజమైన roots లేవు: discriminant " + fmtNum(disc, 4) + ", అది సున్నా కంటే తక్కువ, కాబట్టి దాని square root నిజమైన సంఖ్య కాదు, curve x-axisను ఎప్పుడూ దాటదు." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (repeated root)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (repeated root)";
sent = "కోసం " + eq + ", discriminant 0, కాబట్టి ఒక repeated root ఉంది: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "కోసం " + eq + ", roots x = " + fmtNum(r.r1, 4) + " మరియు x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100 వద్ద cappedగా చూపబడింది";
ctx.bar.setAttribute("aria-label", "discriminantను చూపే బార్, 100 వద్ద capped");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Root 1", fmtNum(r.r1, 4)],
["Root 2", r.repeated ? "అదే root (repeated)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "మొత్తాలు సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.c === 0) return { state: "zero", message: "పెట్టుబడి పెట్టిన మొత్తం సున్నా, కాబట్టి returnను లెక్కించలేము: మొత్తం పెట్టుబడి పెట్టిన మొత్తంతో భాగించబడుతుంది, సున్నాతో భాగించడానికి సమాధానం లేదు." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "పెట్టుబడి పెడుతూ " + fmtMoney("USD", r.c) + " మరియు అందుకోవడం " + fmtMoney("USD", r.v) + " ఒక " + (r.gain >= 0 ? "gain" : "loss") + " యొక్క " + fmtMoney("USD", Math.abs(r.gain)) + ", return " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "అందుకుంది: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "పెట్టుబడి పెట్టింది: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "రెండు మొత్తాలలో పెద్దదానికి వ్యతిరేకంగా అందుకున్న మొత్తాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["పెట్టుబడి పెట్టిన మొత్తం", fmtMoney("USD", r.c)],
["అందుకున్న మొత్తం", fmtMoney("USD", r.v)],
["లాభం లేదా నష్టం", fmtMoney("USD", r.gain)],
["Return on investment", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Roman సంఖ్యలు 1 నుంచి 3,999 మాత్రమే. ఆ పరిధిలో సంఖ్యను టైప్ చేయండి." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "అది ప్రామాణిక పద్ధతిలో రాసిన చెల్లుబాటు అయ్యే Roman సంఖ్య కాదు. I, V, X, L, C, D, M అక్షరాలను ఉపయోగించండి, తీసివేత నియమంతో — ఉదాహరణకు 4కు IV, IIII కాదు." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 నుంచి 3,999 వరకు సంఖ్యను టైప్ చేయండి, లేదా I, V, X, L, C, D, M అక్షరాలను ఉపయోగించి Roman సంఖ్యను టైప్ చేయండి." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " సంఖ్యగా " + fmtNum(r.value, 0) + ".";
rows = [["Roman సంఖ్య", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " Roman సంఖ్యలలో " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Roman సంఖ్య", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "సంఖ్య: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999కు వ్యతిరేకంగా చూపబడింది, ఇక్కడ అతిపెద్ద Roman సంఖ్య";
ctx.bar.setAttribute("aria-label", "3,999కు వ్యతిరేకంగా సంఖ్యను చూపే బార్");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "జాబితా నుంచి confidence స్థాయిని ఎంచుకోండి." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "జనాభా కనీసం 10 ఉండాలి." };
if (v.pop > 1000000000) return { state: "error", message: "జనాభా 1,000,000,000 కంటే ఎక్కువ ఉండకూడదు." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "margin of error 1% నుంచి 50% మధ్య ఉండాలి." };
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
sentenceText: "Survey " + r.value + " " + pluralWord(r.value, "person", "people") + " జనాభాలో " + fmtNum(r.pop, 0) + " పొందడానికి ఒక " + r.conf + "% confidence level తో ఒక " + fmtNum(r.e, 2) + "% margin of error."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "అవసరమైన Sample: " + r.value + " వ్యక్తులు";
ctx.legendB.textContent = "జనాభాలో వాటాగా Sample";
ctx.bar.setAttribute("aria-label", "జనాభాలో వాటాగా sampleను చూపే బార్");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Confidence స్థాయి", r.conf + "%"],
["Margin of error", fmtNum(r.e, 2) + "%"],
["సర్దుబాటు చేయని పరిమాణం", String(Math.ceil(r.n0))],
["అవసరమైన Sample పరిమాణం", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "రెండు పాయింట్లకు ఒకే x విలువ ఉంది, కాబట్టి రేఖ నిలువుగా ఉంటుంది, slope నిర్వచించబడలేదు." };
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
sentenceText: "ద్వారా వెళ్లే రేఖ (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") మరియు (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") కు slope ఉంది " + fmtNum(r.value, 4) + " మరియు సమీకరణం " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Slope: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 slopeకు వ్యతిరేకంగా చూపబడింది";
ctx.bar.setAttribute("aria-label", "10కు వ్యతిరేకంగా slopeను చూపే బార్");
renderTable(ctx.breakBody, [
["పాయింట్ 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["పాయింట్ 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "లోన్ మొత్తం సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "లోన్ కాలం 1 నుంచి 50 సంవత్సరాల మధ్య ఉండాలి." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "వార్షిక వడ్డీ రేటు 0% నుంచి 100% మధ్య ఉండాలి." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "అప్పు తీసుకోవడం " + fmtMoney("USD", r.p) + " వద్ద " + fmtNum(r.r, 2) + "% సంవత్సరానికి " + r.y + " " + pluralWord(r.y, "year", "years") + " ఖర్చవుతుంది " + fmtMoney("USD", r.value) + " నెలకు."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "లోన్ మొత్తం: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "వడ్డీ: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "చెల్లించిన మొత్తంలో వాటాగా లోన్ మొత్తాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["నెలవారీ చెల్లింపు", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["లోన్ మొత్తం", fmtMoney("USD", r.p)],
["చెల్లించిన మొత్తం", fmtMoney("USD", r.total)],
["మొత్తం వడ్డీ", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: " పై clock-in సమయాన్ని టైప్ చేయండి" + label + " HH:MMగా, గంటలు 00 నుంచి 23, నిమిషాలు 00 నుంచి 59." };
if (!pout) return { state: "error", message: " పై clock-out సమయాన్ని టైప్ చేయండి" + label + " HH:MMగా, గంటలు 00 నుంచి 23, నిమిషాలు 00 నుంచి 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "చెల్లించని విరామం రోజుకు 0 నుంచి 480 నిమిషాల మధ్య ఉండాలి." };
if (rate < 0) return { state: "error", message: "గంట జీతం రేటు సున్నా కంటే తక్కువ ఉండకూడదు." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "clock-out సమయం పై clock-in సమయం తర్వాత ఉండాలి " + day.label + ". అర్ధరాత్రి దాటి నడిచే షిఫ్ట్‌లు ఇక్కడ కవర్ చేయబడలేదు." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "విరామం పై షిఫ్ట్ కంటే పొడవుగా ఉంది " + day.label + ". విరామాన్ని తగ్గించండి లేదా సమయాలను తనిఖీ చేయండి." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " గంటలు"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " గంటలు",
sentenceText: "ఈ వారం: " + fmtNum(r.totalH, 2) + " మొత్తం గంటలు, చేర్చి " + fmtNum(r.overtime, 2) + " ఓవర్‌టైమ్ గంటలు, వద్ద " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "మొత్తం గంటలు: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40-గంటల వారానికి వ్యతిరేకంగా గంటలు";
ctx.bar.setAttribute("aria-label", "40-గంటల వారానికి వ్యతిరేకంగా మొత్తం గంటలను చూపే బార్");
renderTable(ctx.breakBody, r.rows.concat([
["మొత్తం గంటలు", fmtNum(r.totalH, 2)],
["ఓవర్‌టైమ్ గంటలు", fmtNum(r.overtime, 2)],
["గంట రేటు", fmtMoney("USD", r.rate)],
["మొత్తం జీతం", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "చెల్లుబాటు అయ్యే తేదీని ఎంచుకోండి." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "ఆ తేదీ ఉనికిలో లేదు. నిజమైన తేదీని ఎంచుకోండి." };
if (y < 1900 || y > 2100) return { state: "error", message: "తేదీలు 1900 నుంచి 2100 మధ్య ఉండాలి." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "సమయాన్ని HH:MMగా టైప్ చేయండి, గంటలు 00 నుంచి 23, నిమిషాలు 00 నుంచి 59 — ఉదాహరణకు, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "ఆ time zone ఈ బ్రౌజర్‌కు తెలియదు." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "ఆ time zone ఈ బ్రౌజర్‌కు తెలియదు." };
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
sentenceText: r.timeRaw + " పై " + r.srcDate + " లో " + r.fromTz + " అంటే " + r.value + " పై " + r.dstDate + " లో " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = " లో సమయం" + r.toTz + ": " + r.value;
ctx.legendB.textContent = "కొత్త జోన్‌లో రోజు సమయం";
ctx.bar.setAttribute("aria-label", "కొత్త జోన్‌లో రోజు సమయాన్ని చూపే బార్");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
[" లో సమయం" + r.fromTz, r.timeRaw],
[" లో సమయం" + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "standard deviation సున్నా కంటే తక్కువ ఉండకూడదు." };
if (v.s === 0) return { state: "zero", message: "standard deviation సున్నా, కాబట్టి z-scoreను లెక్కించలేము: మొత్తం standard deviationతో భాగించబడుతుంది, సున్నాతో భాగించడానికి సమాధానం లేదు." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "విలువ " + fmtNum(r.v, 2) + " meanతో " + fmtNum(r.m, 2) + " మరియు standard deviation " + fmtNum(r.s, 2) + " కు z-score ఉంది " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 నుంచి +3 స్కేల్‌పై చూపబడింది";
ctx.bar.setAttribute("aria-label", "-3 నుంచి +3 స్కేల్‌పై z-scoreను చూపే బార్");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standard deviation", fmtNum(r.s, 2)],
["mean నుంచి తేడా", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
