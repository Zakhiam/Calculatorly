ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "एकमुश्त राशि शून्य से कम नहीं हो सकती।" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "भुगतान के वर्ष 1 से 50 के बीच होने चाहिए।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "वार्षिक ब्याज दर 0% और 100% के बीच होनी चाहिए।" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "एकमुश्त राशि " + fmtMoney("USD", r.p) + " पर " + fmtNum(r.r, 2) + "% प्रति वर्ष, भुगतान " + r.y + " " + pluralWord(r.y, "year", "years") + " देता है " + fmtMoney("USD", r.value) + " प्रति माह।"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "एकमुश्त राशि: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "ब्याज भाग: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "कुल आय के हिस्से के रूप में एकमुश्त राशि दिखाता बार");
renderTable(ctx.breakBody, [
["मासिक आय", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["एकमुश्त राशि", fmtMoney("USD", r.p)],
["कुल आय", fmtMoney("USD", r.total)],
["ब्याज भाग", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "सूची से आधार चुनें: बाइनरी, ऑक्टल, दशमलव या हेक्साडेसिमल।" };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "केवल 0 और 1", 8: "केवल 0 से 7", 10: "केवल 0 से 9", 16: "केवल 0-9 और A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "वह नहीं है " + name + " संख्या: " + name + " अंक हैं " + digits + "." };
if (val.length > 64) return { state: "error", message: "उस संख्या में 64 से अधिक अंक हैं। अधिकतम 64 अंकों वाली संख्या टाइप करें।" };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " दशमलव में = " + r.value.toString(2) + " बाइनरी में, " + r.value.toString(8) + " ऑक्टल में, " + r.value.toString(16).toUpperCase() + " हेक्साडेसिमल में";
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
valid: true, resultText: dd + " दशमलव में = " + b + " बाइनरी में, " + o + " ऑक्टल में, " + h + " हेक्साडेसिमल में",
sentenceText: shown + " में " + names[r.frm] + " है " + b + " बाइनरी में, " + o + " ऑक्टल में और " + h + " हेक्साडेसिमल में।"
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "बाइनरी रूप में एक: " + ones + " का " + b.length + " बिट्स";
ctx.legendB.textContent = "बाइनरी रूप में 1 बिट्स का हिस्सा";
ctx.bar.setAttribute("aria-label", "बाइनरी रूप में 1 बिट्स का हिस्सा दिखाता बार");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 बिट्स की संख्या", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "लागतें और सहायता शून्य से कम नहीं हो सकतीं।" };
if (v.y < 1 || v.y > 10) return { state: "error", message: "अध्ययन के वर्ष 1 से 10 के बीच होने चाहिए।" };
if (v.t + v.l - v.a < 0) return { state: "error", message: "वित्तीय सहायता वार्षिक ट्यूशन और रहन-सहन लागत से अधिक है, इसलिए कुल शून्य से नीचे होगा। सहायता आँकड़ा जाँचें।" };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "की ट्यूशन " + fmtMoney("USD", r.t) + " प्रति वर्ष और रहन-सहन लागत " + fmtMoney("USD", r.l) + " प्रति वर्ष के लिए " + r.y + " " + pluralWord(r.y, "year", "years") + ", घटा " + fmtMoney("USD", r.a) + " प्रति वर्ष सहायता, कुल " + fmtMoney("USD", r.value) + " कुल में।"
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "ट्यूशन कुल: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "रहन-सहन कुल: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "ट्यूशन और रहन-सहन लागत के हिस्से के रूप में ट्यूशन दिखाता बार");
renderTable(ctx.breakBody, [
["ट्यूशन कुल", fmtMoney("USD", r.tt)],
["रहन-सहन लागत कुल", fmtMoney("USD", r.lt)],
["सहायता कुल", fmtMoney("USD", r.at)],
["कुल लागत", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "कुल बिक्री शून्य से कम नहीं हो सकती।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "कमीशन दर 0% और 100% के बीच होनी चाहिए।" };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "की बिक्री " + fmtMoney("USD", r.s) + " कमीशन दर पर " + fmtNum(r.r, 2) + "% कमाते हैं " + fmtMoney("USD", r.value) + " कमीशन में।"
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "कमीशन: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "बिक्री: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "बिक्री के हिस्से के रूप में कमीशन दिखाता बार");
renderTable(ctx.breakBody, [
["कुल बिक्री", fmtMoney("USD", r.s)],
["कमीशन दर", fmtNum(r.r, 2) + "%"],
["अर्जित कमीशन", fmtMoney("USD", r.value)],
["बिक्री के प्रत्येक $1,000 पर कमीशन", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "सूची से विश्वास स्तर चुनें।" };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "नमूना आकार कम से कम 2 होना चाहिए। एक का नमूना विश्वास अंतराल नहीं दे सकता।" };
if (v.n > 1000000) return { state: "error", message: "नमूना आकार अधिकतम 1,000,000 होना चाहिए।" };
if (v.s <= 0) return { state: "error", message: "मानक विचलन शून्य से ऊपर होना चाहिए।" };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " से " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " से " + fmtNum(r.hi, 4),
sentenceText: "के साथ " + r.conf + "% विश्वास, वास्तविक माध्य के बीच है " + fmtNum(r.lo, 4) + " और " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "त्रुटि की सीमा: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "माध्य के हिस्से के रूप में मार्जिन";
ctx.bar.setAttribute("aria-label", "माध्य के हिस्से के रूप में त्रुटि की सीमा दिखाता बार");
renderTable(ctx.breakBody, [
["नमूना माध्य", fmtNum(r.m, 4)],
["मानक त्रुटि", fmtNum(r.se, 4)],
["त्रुटि की सीमा", fmtNum(r.margin, 4)],
["निचली सीमा", fmtNum(r.lo, 4)],
["ऊपरी सीमा", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "पासों की संख्या 1 से 100 के बीच होनी चाहिए।" };
if (v.s < 2 || v.s > 100) return { state: "error", message: "प्रति पासे फलक 2 से 100 के बीच होने चाहिए।" };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "इस ब्राउज़र में सुरक्षित यादृच्छिक संख्याएँ उपलब्ध नहीं हैं, इसलिए कोई पासा नहीं फेंका जा सकता।" };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "कुल " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "कुल " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " फेंका गया " + r.rolls.join(" और ") + ", कुल " + r.total + " संभव में से" + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "कुल: " + r.total;
ctx.legendB.textContent = "सबसे ऊँचा संभव: " + mx;
ctx.bar.setAttribute("aria-label", "सबसे ऊँचे संभव कुल के मुकाबले कुल दिखाता बार");
var rows = r.rolls.map(function (roll, i) { return ["पासा " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["सबसे कम संभव", String(r.d)]);
rows.push(["सबसे ऊँचा संभव", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 की शून्य या ऋणात्मक घात परिभाषित नहीं है।" };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "दशमलव घातांक वाला ऋणात्मक आधार वास्तविक संख्या नहीं है।" };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "परिणाम दिखाने के लिए बहुत बड़ा है। छोटा आधार या घातांक आज़माएँ।" };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " की घात " + fmtNum(r.b, 2) + " है " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "परिणाम: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "अधिकतम 100 पर दिखाया गया";
ctx.bar.setAttribute("aria-label", "परिणाम दिखाता बार, अधिकतम 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["आधार का वर्ग", fmtNum(r.a * r.a, 4)],
["आधार का वर्गमूल", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "वास्तविक संख्या नहीं"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "आज की राशि शून्य से कम नहीं हो सकती।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "वृद्धि दर 0% और 100% के बीच होनी चाहिए।" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "वर्ष 0 से 100 के बीच होने चाहिए।" };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "परिणाम दिखाने के लिए बहुत बड़ा है। छोटी राशि, दर या वर्षों की संख्या आज़माएँ।" };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " पर " + fmtNum(r.r, 2) + "% प्रति वर्ष के लिए " + r.y + " " + pluralWord(r.y, "year", "years") + " बढ़कर हो जाता है " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "आरंभिक राशि: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "वृद्धि: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "भविष्य मूल्य के हिस्से के रूप में आरंभिक राशि दिखाता बार");
renderTable(ctx.breakBody, [
["आरंभिक राशि", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["भविष्य मूल्य", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "प्रत्येक नकदी प्रवाह संख्या होनी चाहिए। वह प्रवाह जाँचें जिसमें लिखा है “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "कम से कम 2 नकदी प्रवाह टाइप करें: पहले निवेशित पैसा, फिर वापस आने वाला पैसा।" };
if (flows[0] >= 0) return { state: "error", message: "पहला नकदी प्रवाह निवेशित पैसा है, इसलिए इसे ऋणात्मक संख्या के रूप में दर्ज करें।" };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "नकदी प्रवाह कभी ऋणात्मक से धनात्मक नहीं बदलते, इसलिए कोई आंतरिक प्रतिफल दर मौजूद नहीं है।" };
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
return { state: "error", message: "इन नकदी प्रवाहों के लिए कोई आंतरिक प्रतिफल दर नहीं मिली।" };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "नकदी प्रवाह " + joined + " आंतरिक प्रतिफल दर देते हैं " + fmtNum(r.value, 4) + "% प्रति वर्ष।"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "आंतरिक प्रतिफल दर: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "शुद्ध लाभ: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "100% में से प्रतिफल दर दिखाता बार");
renderTable(ctx.breakBody, [
["नकदी प्रवाह", joined],
["आने वाला पैसा", fmtMoney("USD", totalIn)],
["जाने वाला पैसा", fmtMoney("USD", totalOut)],
["शुद्ध लाभ", fmtMoney("USD", totalIn - totalOut)],
["आंतरिक प्रतिफल दर", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "संख्या शून्य से ऊपर होनी चाहिए: धनात्मक आधार की कोई घात शून्य या ऋणात्मक संख्या नहीं दे सकती।" };
if (v.b <= 0) return { state: "error", message: "आधार शून्य से ऊपर होना चाहिए।" };
if (v.b === 1) return { state: "error", message: "आधार 1 नहीं होना चाहिए: 1 की किसी भी घात हमेशा 1 होती है, इसलिए यह कभी कोई अन्य संख्या नहीं दे सकता।" };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "का लॉगरिदम " + fmtNum(r.x, 2) + " आधार तक " + fmtNum(r.b, 2) + " है " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "लॉग परिणाम: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10 के मुकाबले दिखाया गया";
ctx.bar.setAttribute("aria-label", "10 के मुकाबले लॉग परिणाम दिखाता बार");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["संख्या का प्राकृतिक लॉग", fmtNum(Math.log(r.x), 10)],
["आधार का प्राकृतिक लॉग", fmtNum(Math.log(r.b), 10)],
["लॉग परिणाम", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "लागत और बिक्री मूल्य शून्य से कम नहीं हो सकते।" };
if (v.p === 0) return { state: "zero", message: "बिक्री मूल्य शून्य है, इसलिए मार्जिन नहीं निकाला जा सकता: योग बिक्री मूल्य से भाग होता है, और शून्य से भाग देने का कोई उत्तर नहीं है।" };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% मार्जिन"; },
render: function (ctx, r) {
var sent = "लागत " + fmtMoney("USD", r.c) + " और मूल्य " + fmtMoney("USD", r.p) + " का लाभ देते हैं " + fmtMoney("USD", r.profit) + ": मार्जिन " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " और मार्कअप " + fmtNum(r.markup, 2) + "%."
: "। लागत शून्य होने पर मार्कअप परिभाषित नहीं होता।";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% मार्जिन",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "लागत: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "लाभ: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "बिक्री मूल्य के हिस्से के रूप में लागत दिखाता बार");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["बिक्री मूल्य", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "परिभाषित नहीं (लागत शून्य है)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "निवेश शून्य से ऊपर होना चाहिए।" };
if (v.c <= 0) return { state: "error", message: "वार्षिक नकदी प्रवाह शून्य से ऊपर होना चाहिए, नहीं तो निवेश कभी अपने आप में भुगतान नहीं करता।" };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "साल", "साल") + ", " + months + " " + pluralWord(months, "महीने", "महीने");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "निवेश " + fmtMoney("USD", r.i) + " के साथ " + fmtMoney("USD", r.c) + " हर वर्ष वापस आना अपने आप में भुगतान करता है " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "वापसी समय: " + r.text;
ctx.legendB.textContent = "10 वर्ष के मुकाबले दिखाया गया";
ctx.bar.setAttribute("aria-label", "10 वर्ष के मुकाबले वापसी समय दिखाता बार");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["वार्षिक नकदी प्रवाह", fmtMoney("USD", r.c)],
["वर्षों में वापसी", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "सूची से देश चुनें।" };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "मासिक भुगतान और वर्तमान बचत शून्य से कम नहीं हो सकते।" };
if (v.y < 1 || v.y > 60) return { state: "error", message: "सेवानिवृत्ति तक के वर्ष 1 से 60 के बीच होने चाहिए।" };
if (v.g < 0 || v.g > 30) return { state: "error", message: "वार्षिक वृद्धि 0% और 30% के बीच होनी चाहिए।" };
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
sentenceText: "के साथ " + info.name + ", भुगतान " + fmtMoney(sym, r.m) + " प्रति माह, " + r.y + " " + pluralWord(r.y, "year", "years") + " पर " + fmtNum(r.g, 2) + "% वार्षिक वृद्धि देता है " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "जमा किया गया: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "वृद्धि: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "अनुमानित मूल्य के हिस्से के रूप में भुगतान किया गया पैसा दिखाता बार");
renderTable(ctx.breakBody, [
["मासिक भुगतान", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["कुल जमा किया गया", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["अनुमानित मूल्य", fmtMoney(sym, r.value)],
["के लिए नोट " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "भविष्य राशि शून्य से कम नहीं हो सकती।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "छूट दर 0% और 100% के बीच होनी चाहिए।" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "वर्ष 0 से 100 के बीच होने चाहिए।" };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " में " + r.y + " " + pluralWord(r.y, "year", "years") + " छूट दर पर " + fmtNum(r.r, 2) + "% प्रति वर्ष का मूल्य है " + fmtMoney("USD", r.value) + " आज।"
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "वर्तमान मूल्य: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "छूट: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "भविष्य राशि के हिस्से के रूप में वर्तमान मूल्य दिखाता बार");
renderTable(ctx.breakBody, [
["भविष्य राशि", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["वर्तमान मूल्य", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "पहली संख्या (a) शून्य है, इसलिए यह द्विघात समीकरण नहीं है। a का ऐसा मान टाइप करें जो शून्य न हो।" };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "कोई वास्तविक मूल नहीं: विवेचक है " + fmtNum(disc, 4) + ", जो शून्य से नीचे है, इसलिए इसका वर्गमूल वास्तविक संख्या नहीं है और वक्र कभी x-अक्ष को नहीं काटता।" };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (पुनरावर्तित मूल)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (पुनरावर्तित मूल)";
sent = "के लिए " + eq + ", विवेचक 0 है, इसलिए एक पुनरावर्तित मूल है: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "के लिए " + eq + ", मूल हैं x = " + fmtNum(r.r1, 4) + " और x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "विवेचक: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "अधिकतम 100 पर दिखाया गया";
ctx.bar.setAttribute("aria-label", "विवेचक दिखाता बार, अधिकतम 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["मूल 1", fmtNum(r.r1, 4)],
["मूल 2", r.repeated ? "समान मूल (पुनरावर्तित)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "राशियाँ शून्य से कम नहीं हो सकतीं।" };
if (v.c === 0) return { state: "zero", message: "निवेशित राशि शून्य है, इसलिए प्रतिफल नहीं निकाला जा सकता: योग निवेशित राशि से भाग होता है, और शून्य से भाग देने का कोई उत्तर नहीं है।" };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "निवेश " + fmtMoney("USD", r.c) + " और प्राप्त " + fmtMoney("USD", r.v) + " है एक " + (r.gain >= 0 ? "gain" : "loss") + " का " + fmtMoney("USD", Math.abs(r.gain)) + ", प्रतिफल " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "प्राप्त: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "निवेशित: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "दोनों राशियों में से बड़ी के मुकाबले प्राप्त राशि दिखाता बार");
renderTable(ctx.breakBody, [
["निवेशित राशि", fmtMoney("USD", r.c)],
["प्राप्त राशि", fmtMoney("USD", r.v)],
["लाभ या हानि", fmtMoney("USD", r.gain)],
["निवेश पर प्रतिफल", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "रोमन अंक केवल 1 से 3,999 तक होते हैं। उस सीमा में संख्या टाइप करें।" };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "वह मानक तरीके से लिखा मान्य रोमन अंक नहीं है। I, V, X, L, C, D और M अक्षर उपयोग करें, घटाव नियम के साथ — उदाहरण के लिए, 4 के लिए IV, IIII नहीं।" };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 से 3,999 तक संख्या टाइप करें, या I, V, X, L, C, D और M अक्षरों वाला रोमन अंक।" };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " संख्या के रूप में है " + fmtNum(r.value, 0) + ".";
rows = [["रोमन अंक", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " रोमन अंकों में है " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["रोमन अंक", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "संख्या: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999 के मुकाबले दिखाया गया, यहाँ का सबसे बड़ा रोमन अंक";
ctx.bar.setAttribute("aria-label", "3,999 के मुकाबले संख्या दिखाता बार");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "सूची से विश्वास स्तर चुनें।" };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "जनसंख्या कम से कम 10 होनी चाहिए।" };
if (v.pop > 1000000000) return { state: "error", message: "जनसंख्या अधिकतम 1,000,000,000 होनी चाहिए।" };
if (v.e < 1 || v.e > 50) return { state: "error", message: "त्रुटि की सीमा 1% और 50% के बीच होनी चाहिए।" };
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
sentenceText: "सर्वेक्षण " + r.value + " " + pluralWord(r.value, "person", "people") + " की जनसंख्या में से" + fmtNum(r.pop, 0) + " पाने के लिए " + r.conf + "% विश्वास स्तर के साथ " + fmtNum(r.e, 2) + "% त्रुटि की सीमा।"
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "ज़रूरी नमूना: " + r.value + " लोग";
ctx.legendB.textContent = "जनसंख्या के हिस्से के रूप में नमूना";
ctx.bar.setAttribute("aria-label", "जनसंख्या के हिस्से के रूप में नमूना दिखाता बार");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["विश्वास स्तर", r.conf + "%"],
["त्रुटि की सीमा", fmtNum(r.e, 2) + "%"],
["असमायोजित आकार", String(Math.ceil(r.n0))],
["ज़रूरी नमूना आकार", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "दोनों बिंदुओं का x मान समान है, इसलिए रेखा ऊर्ध्वाधर है और ढलान परिभाषित नहीं है।" };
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
sentenceText: "से होकर जाने वाली रेखा (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") और (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") का ढलान है " + fmtNum(r.value, 4) + " और समीकरण " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "ढलान: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 के ढलान के मुकाबले दिखाया गया";
ctx.bar.setAttribute("aria-label", "10 के मुकाबले ढलान दिखाता बार");
renderTable(ctx.breakBody, [
["बिंदु 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["बिंदु 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "ऋण राशि शून्य से कम नहीं हो सकती।" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ऋण अवधि 1 से 50 वर्ष के बीच होनी चाहिए।" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "वार्षिक ब्याज दर 0% और 100% के बीच होनी चाहिए।" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "उधार लेना " + fmtMoney("USD", r.p) + " पर " + fmtNum(r.r, 2) + "% प्रति वर्ष के लिए " + r.y + " " + pluralWord(r.y, "year", "years") + " लागत " + fmtMoney("USD", r.value) + " प्रति माह।"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "ऋण राशि: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "ब्याज: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "कुल भुगतान के हिस्से के रूप में ऋण राशि दिखाता बार");
renderTable(ctx.breakBody, [
["मासिक भुगतान", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["ऋण राशि", fmtMoney("USD", r.p)],
["कुल भुगतान", fmtMoney("USD", r.total)],
["कुल ब्याज", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "पर घड़ी-अंदर का समय टाइप करें " + label + " HH:MM के रूप में, घंटे 00 से 23 और मिनट 00 से 59।" };
if (!pout) return { state: "error", message: "पर घड़ी-बाहर का समय टाइप करें " + label + " HH:MM के रूप में, घंटे 00 से 23 और मिनट 00 से 59।" };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "बिना भुगतान वाला ब्रेक प्रतिदिन 0 से 480 मिनट के बीच होना चाहिए।" };
if (rate < 0) return { state: "error", message: "प्रति घंटा वेतन दर शून्य से कम नहीं हो सकती।" };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "घड़ी-बाहर का समय घड़ी-अंदर के समय के बाद होना चाहिए " + day.label + "। आधी रात के बाद चलने वाली पालियाँ यहाँ कवर नहीं हैं।" };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "ब्रेक पाली से लंबा है " + day.label + "। ब्रेक छोटा करें या समय जाँचें।" };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " घंटे"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " घंटे",
sentenceText: "इस सप्ताह: " + fmtNum(r.totalH, 2) + " कुल घंटे, सहित " + fmtNum(r.overtime, 2) + " ओवरटाइम के घंटे, " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "कुल घंटे: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40-घंटे सप्ताह के मुकाबले घंटे";
ctx.bar.setAttribute("aria-label", "40-घंटे सप्ताह के मुकाबले कुल घंटे दिखाता बार");
renderTable(ctx.breakBody, r.rows.concat([
["कुल घंटे", fmtNum(r.totalH, 2)],
["ओवरटाइम घंटे", fmtNum(r.overtime, 2)],
["प्रति घंटा दर", fmtMoney("USD", r.rate)],
["कुल वेतन", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "मान्य तिथि चुनें।" };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "वह तिथि मौजूद नहीं है। वास्तविक तिथि चुनें।" };
if (y < 1900 || y > 2100) return { state: "error", message: "तिथियाँ 1900 और 2100 के बीच होनी चाहिए।" };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "समय HH:MM के रूप में टाइप करें, घंटे 00 से 23 और मिनट 00 से 59 — उदाहरण के लिए, 14:00।" };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "वह समय क्षेत्र इस ब्राउज़र को ज्ञात नहीं है।" };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "वह समय क्षेत्र इस ब्राउज़र को ज्ञात नहीं है।" };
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
sentenceText: r.timeRaw + " पर " + r.srcDate + " में " + r.fromTz + " है " + r.value + " पर " + r.dstDate + " में " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "में समय " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "नए क्षेत्र में दिन का समय";
ctx.bar.setAttribute("aria-label", "नए क्षेत्र में दिन का समय दिखाता बार");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["में समय " + r.fromTz, r.timeRaw],
["में समय " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "मानक विचलन शून्य से कम नहीं हो सकता।" };
if (v.s === 0) return { state: "zero", message: "मानक विचलन शून्य है, इसलिए z-score नहीं निकाला जा सकता: योग मानक विचलन से भाग होता है, और शून्य से भाग देने का कोई उत्तर नहीं है।" };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "मान " + fmtNum(r.v, 2) + " माध्य के साथ " + fmtNum(r.m, 2) + " और मानक विचलन " + fmtNum(r.s, 2) + " का z-score है " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 से +3 के पैमाने पर दिखाया गया";
ctx.bar.setAttribute("aria-label", "-3 से +3 के पैमाने पर z-score दिखाता बार");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["मानक विचलन", fmtNum(r.s, 2)],
["माध्य से अंतर", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "ढलान (m)", min: -50, max: 50 },
          { id: "b", label: "Y-अंतःखंड (b)", min: -50, max: 50 }
        ], "ढलान और अंतःखंड डालें, असमानता का चिह्न चुनें, और ग्राफ़ यहाँ दिखेगा — कोई बटन दबाना नहीं है।");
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
        var sideWord = r.above ? "ऊपर" : "नीचे";
        var tpText = r.tp
          ? "बिंदु का परीक्षण करें (" + r.tp.x + ", " + r.tp.y + "): यह देता है " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", जो है " + (r.tp.sat ? "सत्य — इसलिए वह पक्ष जिसमें ( है" + r.tp.x + ", " + r.tp.y + ") को छायांकित किया गया है।" : "असत्य — इसलिए वह पक्ष जिसमें ( नहीं है" + r.tp.x + ", " + r.tp.y + ") को छायांकित किया गया है।")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "छायांकित करें " + sideWord + " " + (r.strict ? "डैश वाली" : "ठोस") + " सीमा रेखा y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "छायांकित पक्ष: " + sideWord + " रेखा";
        if (ctx.legendB) ctx.legendB.textContent = "सीमा: " + (r.strict ? "डैश वाली (रेखा पर के बिंदु नहीं गिने जाते)" : "ठोस (रेखा पर के बिंदु गिने जाते हैं)");
        renderTable(ctx.breakBody, [
          ["असमानता (आपका परिणाम)", r.ineq],
          ["सीमा रेखा", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "डैश वाली, क्योंकि चिह्न कठोर है" : "ठोस, क्योंकि चिह्न में बराबर शामिल है")],
          ["छायांकित पक्ष", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " रेखा"],
          ["परीक्षण बिंदु", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "सत्य, इसलिए उसका पक्ष छायांकित है" : "असत्य, इसलिए दूसरा पक्ष छायांकित है") : "\u2014"],
          ["ढलान (m)", fmtSci(r.m)],
          ["Y-अंतःखंड (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "ऊपर एक या अधिक बिंदु डालें — जैसे 3,-2 या अर्धविराम से अलग किए गए कई, जैसे 3,-2; 5,4 — और परावर्तन यहाँ दिखेगा। कोई बटन दबाना नहीं है।" };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” ऐसा बिंदु नहीं है जिसे यह टूल पढ़ सके। प्रत्येक बिंदु को संख्याओं के साथ x,y लिखें, और कई बिंदुओं को अर्धविराम से अलग करें।" };
        if (!orig.length) return { state: "empty", message: "ऊपर एक या अधिक बिंदु डालें — जैसे 3,-2 — और परावर्तन यहाँ दिखेगा।" };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): x-निर्देशांक वही रहता है, y-निर्देशांक का चिह्न पलट जाता है।"
          : mode === "y" ? "(x, y) → (−x, y): y-निर्देशांक वही रहता है, x-निर्देशांक का चिह्न पलट जाता है।"
          : "(x, y) → (−x, −y): दोनों निर्देशांकों के चिह्न पलट जाते हैं।";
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
          sentenceText: "में परावर्तित " + r.modeLabel + ": " + r.value + "। नियम है " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "दर्पण रेखा: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "बिंदु: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") में परावर्तित " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["नियम", r.rule]);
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
          g2.fillText("धूसर = मूल, हरा = परावर्तित", 8, 16);
        }
      }
    };

