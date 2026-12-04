ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "மொத்த தொகை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "கட்டண ஆண்டுகள் 1 மற்றும் 50 இடையே இருக்க வேண்டும்." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "ஆண்டு வட்டி விகிதம் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "மொத்த தொகை " + fmtMoney("USD", r.p) + " இல் " + fmtNum(r.r, 2) + "% ஆண்டு செலுத்தப்பட்டது " + r.y + " " + pluralWord(r.y, "year", "years") + " அளிக்கிறது " + fmtMoney("USD", r.value) + " மாதம்."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "மொத்த தொகை: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "வட்டி பகுதி: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "மொத்த வருமானத்தின் பங்காக மொத்த தொகையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மாதாந்திர வருமானம்", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["மொத்த தொகை", fmtMoney("USD", r.p)],
["மொத்த வருமானம்", fmtMoney("USD", r.total)],
["வட்டி பகுதி", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "பட்டியலிலிருந்து அடிமானத்தைத் தேர்ந்தெடுங்கள்: இருமம், எண்மம், பதின்மம் அல்லது பதினாறுமம்." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 மற்றும் 1 மட்டும்", 8: "0 முதல் 7 வரை மட்டும்", 10: "0 முதல் 9 வரை மட்டும்", 16: "0-9 மற்றும் A-F மட்டும்" }[frm];
if (!re.test(val)) return { state: "error", message: "அது அல்ல " + name + " எண்: " + name + " இலக்கங்கள் " + digits + "." };
if (val.length > 64) return { state: "error", message: "அந்த எண்ணில் 64 இலக்கங்களுக்கு மேல் உள்ளன. 64 இலக்கங்கள் வரையிலான எண்ணைத் தட்டச்சு செய்யுங்கள்." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " பதின்மத்தில் = " + r.value.toString(2) + " இருமத்தில், " + r.value.toString(8) + " எண்மத்தில், " + r.value.toString(16).toUpperCase() + " பதினாறுமத்தில்";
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
valid: true, resultText: dd + " பதின்மத்தில் = " + b + " இருமத்தில், " + o + " எண்மத்தில், " + h + " பதினாறுமத்தில்",
sentenceText: shown + " இல் " + names[r.frm] + " " + b + " இருமத்தில், " + o + " எண்மத்தில் மற்றும் " + h + " பதினாறுமத்தில்."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "இரும வடிவத்தில் ஒன்றுகள்: " + ones + " இன் " + b.length + " பிட்கள்";
ctx.legendB.textContent = "இரும வடிவத்தில் 1 பிட்களின் பங்கு";
ctx.bar.setAttribute("aria-label", "இரும வடிவத்தில் 1 பிட்களின் பங்கைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 பிட்களின் எண்ணிக்கை", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "செலவுகள் மற்றும் உதவி பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "படிப்பு ஆண்டுகள் 1 மற்றும் 10 இடையே இருக்க வேண்டும்." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "நிதி உதவி ஆண்டு கல்விக் கட்டணம் கூட்டல் வாழ்க்கைச் செலவுகளை விட அதிகம், எனவே மொத்தம் பூஜ்ஜியத்திற்குக் கீழே இருக்கும். உதவி எண்ணைச் சரிபாருங்கள்." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "கல்விக் கட்டணம் " + fmtMoney("USD", r.t) + " ஆண்டு மற்றும் வாழ்க்கைச் செலவுகள் " + fmtMoney("USD", r.l) + " ஆண்டு " + r.y + " " + pluralWord(r.y, "year", "years") + ", கழித்தல் " + fmtMoney("USD", r.a) + " ஆண்டு உதவி, மொத்தம் " + fmtMoney("USD", r.value) + " மொத்தம்."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "கல்விக் கட்டண மொத்தம்: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "வாழ்க்கை மொத்தம்: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "கல்விக் கட்டணம் கூட்டல் வாழ்க்கைச் செலவுகளின் பங்காக கல்விக் கட்டணத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["கல்விக் கட்டண மொத்தம்", fmtMoney("USD", r.tt)],
["வாழ்க்கைச் செலவுகள் மொத்தம்", fmtMoney("USD", r.lt)],
["உதவி மொத்தம்", fmtMoney("USD", r.at)],
["மொத்த செலவு", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "மொத்த விற்பனை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "கமிஷன் விகிதம் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "விற்பனை " + fmtMoney("USD", r.s) + " கமிஷன் விகிதத்தில் " + fmtNum(r.r, 2) + "% சம்பாதிக்கிறது " + fmtMoney("USD", r.value) + " கமிஷனில்."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "கமிஷன்: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "விற்பனை: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "விற்பனையின் பங்காக கமிஷனைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மொத்த விற்பனை", fmtMoney("USD", r.s)],
["கமிஷன் விகிதம்", fmtNum(r.r, 2) + "%"],
["சம்பாதித்த கமிஷன்", fmtMoney("USD", r.value)],
["விற்பனையில் $1,000-க்கு கமிஷன்", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "பட்டியலிலிருந்து நம்பிக்கை நிலையைத் தேர்ந்தெடுங்கள்." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "மாதிரி அளவு குறைந்தது 2 ஆக இருக்க வேண்டும். ஒன்றின் மாதிரி நம்பிக்கை இடைவெளியைத் தர முடியாது." };
if (v.n > 1000000) return { state: "error", message: "மாதிரி அளவு 1,000,000-க்கு மேல் இருக்கக் கூடாது." };
if (v.s <= 0) return { state: "error", message: "திட்ட விலகல் பூஜ்ஜியத்திற்கு மேல் இருக்க வேண்டும்." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " முதல் " + fmtNum(r.hi, 4) + " வரை"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " முதல் " + fmtNum(r.hi, 4) + " வரை",
sentenceText: "உடன் " + r.conf + "% நம்பிக்கை, உண்மையான சராசரி இடையே உள்ளது " + fmtNum(r.lo, 4) + " மற்றும் " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "பிழை விளிம்பு: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "சராசரியின் பங்காக லாப விளிம்பு";
ctx.bar.setAttribute("aria-label", "சராசரியின் பங்காக பிழை விளிம்பைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மாதிரி சராசரி", fmtNum(r.m, 4)],
["திட்டப் பிழை", fmtNum(r.se, 4)],
["பிழை விளிம்பு", fmtNum(r.margin, 4)],
["கீழ் வரம்பு", fmtNum(r.lo, 4)],
["மேல் வரம்பு", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "பகடைகளின் எண்ணிக்கை 1 மற்றும் 100 இடையே இருக்க வேண்டும்." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "ஒரு பகடைக்கு பக்கங்கள் 2 மற்றும் 100 இடையே இருக்க வேண்டும்." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "பாதுகாப்பான சீரற்ற எண்கள் இந்த உலாவியில் கிடைக்கவில்லை, எனவே பகடைகளை உருட்ட முடியாது." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "மொத்தம் " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "மொத்தம் " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " உருட்டப்பட்டது " + r.rolls.join(" மற்றும் ") + ", மொத்தம் " + r.total + " சாத்தியமான " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "மொத்தம்: " + r.total;
ctx.legendB.textContent = "சாத்தியமான அதிகபட்சம்: " + mx;
ctx.bar.setAttribute("aria-label", "சாத்தியமான அதிகபட்ச மொத்தத்திற்கு எதிராக மொத்தத்தைக் காட்டும் பட்டை");
var rows = r.rolls.map(function (roll, i) { return ["பகடை " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["சாத்தியமான குறைந்தபட்சம்", String(r.d)]);
rows.push(["சாத்தியமான அதிகபட்சம்", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0-ஐ பூஜ்ஜிய அல்லது எதிர்மறை அடுக்குக்கு உயர்த்துவது வரையறுக்கப்படவில்லை." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "பதின்ம அடுக்குடன் கூடிய எதிர்மறை அடிமானம் உண்மையான எண் அல்ல." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "முடிவு காட்ட மிகப் பெரியது. சிறிய அடிமானம் அல்லது அடுக்கை முயற்சிக்கவும்." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " அடுக்குக்கு உயர்த்தப்பட்டது " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "முடிவு: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100-இல் வரம்பிடப்பட்டு காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "100-இல் வரம்பிடப்பட்ட முடிவைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["அடிமானத்தின் வர்க்கம்", fmtNum(r.a * r.a, 4)],
["அடிமானத்தின் வர்க்கமூலம்", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "உண்மையான எண் அல்ல"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "இன்றைய தொகை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "வளர்ச்சி விகிதம் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "ஆண்டுகள் 0 மற்றும் 100 இடையே இருக்க வேண்டும்." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "முடிவு காட்ட மிகப் பெரியது. சிறிய தொகை, விகிதம் அல்லது ஆண்டுகளின் எண்ணிக்கையை முயற்சிக்கவும்." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " இல் " + fmtNum(r.r, 2) + "% ஆண்டு " + r.y + " " + pluralWord(r.y, "year", "years") + " வளர்ந்து " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "தொடக்க தொகை: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "வளர்ச்சி: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "எதிர்கால மதிப்பின் பங்காக தொடக்க தொகையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["தொடக்க தொகை", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["எதிர்கால மதிப்பு", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "ஒவ்வொரு பணப் பாய்வும் எண்ணாக இருக்க வேண்டும். “ என்று படிக்கும் பாய்வைச் சரிபாருங்கள்" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "குறைந்தது 2 பணப் பாய்வுகளைத் தட்டச்சு செய்யுங்கள்: முதலில் முதலீடு செய்யப்பட்ட பணம், பின்னர் திரும்பி வரும் பணம்." };
if (flows[0] >= 0) return { state: "error", message: "முதல் பணப் பாய்வு முதலீடு செய்யப்பட்ட பணம், எனவே அதை எதிர்மறை எண்ணாக உள்ளிடுங்கள்." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "பணப் பாய்வுகள் எதிர்மறையிலிருந்து நேர்மறைக்கு ஒருபோதும் மாறுவதில்லை, எனவே உள் வருவாய் விகிதம் இல்லை." };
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
return { state: "error", message: "இந்த பணப் பாய்வுகளுக்கு உள் வருவாய் விகிதம் கண்டறிய முடியவில்லை." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "பணப் பாய்வுகள் " + joined + " உள் வருவாய் விகிதம் அளிக்கிறது " + fmtNum(r.value, 4) + "% ஆண்டு."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "உள் வருவாய் விகிதம்: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "நிகர லாபம்: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "100%-இல் வருவாய் விகிதத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["பணப் பாய்வுகள்", joined],
["உள்ளே வரும் பணம்", fmtMoney("USD", totalIn)],
["வெளியே செல்லும் பணம்", fmtMoney("USD", totalOut)],
["நிகர லாபம்", fmtMoney("USD", totalIn - totalOut)],
["உள் வருவாய் விகிதம்", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "எண் பூஜ்ஜியத்திற்கு மேல் இருக்க வேண்டும்: நேர்மறை அடிமானத்தின் எந்த அடுக்கும் பூஜ்ஜியம் அல்லது எதிர்மறை எண்ணைத் தர முடியாது." };
if (v.b <= 0) return { state: "error", message: "அடிமானம் பூஜ்ஜியத்திற்கு மேல் இருக்க வேண்டும்." };
if (v.b === 1) return { state: "error", message: "அடிமானம் 1 ஆக இருக்கக் கூடாது: 1-ஐ எந்த அடுக்குக்கு உயர்த்தினாலும் எப்போதும் 1, எனவே அது வேறு எந்த எண்ணையும் தர முடியாது." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "மடக்கை " + fmtNum(r.x, 2) + " அடிமானத்திற்கு " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "மடக்கை முடிவு: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10-க்கு எதிராக காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "10-க்கு எதிராக மடக்கை முடிவைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["எண்ணின் இயற்கை மடக்கை", fmtNum(Math.log(r.x), 10)],
["அடிமானத்தின் இயற்கை மடக்கை", fmtNum(Math.log(r.b), 10)],
["மடக்கை முடிவு", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "செலவு மற்றும் விற்பனை விலை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.p === 0) return { state: "zero", message: "விற்பனை விலை பூஜ்ஜியம், எனவே லாப விளிம்பை கணக்கிட முடியாது: கூட்டல் விற்பனை விலையால் வகுக்கப்படுகிறது, மற்றும் பூஜ்ஜியத்தால் வகுப்பதற்கு பதில் இல்லை." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% லாப விளிம்பு"; },
render: function (ctx, r) {
var sent = "செலவு " + fmtMoney("USD", r.c) + " மற்றும் விலை " + fmtMoney("USD", r.p) + " லாபம் அளிக்கிறது " + fmtMoney("USD", r.profit) + ": லாப விளிம்பு " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " மற்றும் மார்க்அப் " + fmtNum(r.markup, 2) + "%."
: ". செலவு பூஜ்ஜியமாக இருக்கும்போது மார்க்அப் வரையறுக்கப்படவில்லை.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% லாப விளிம்பு",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "செலவு: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "லாபம்: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "விற்பனை விலையின் பங்காக செலவைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["விற்பனை விலை", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "வரையறுக்கப்படவில்லை (செலவு பூஜ்ஜியம்)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "முதலீடு பூஜ்ஜியத்திற்கு மேல் இருக்க வேண்டும்." };
if (v.c <= 0) return { state: "error", message: "ஆண்டு பணப் பாய்வு பூஜ்ஜியத்திற்கு மேல் இருக்க வேண்டும், இல்லையெனில் முதலீடு ஒருபோதும் தன்னை ஈடு செய்யாது." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "ஆண்டு", "ஆண்டுகள்") + ", " + months + " " + pluralWord(months, "மாதங்கள்", "மாதங்கள்");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "முதலீடு " + fmtMoney("USD", r.i) + " உடன் " + fmtMoney("USD", r.c) + " ஒவ்வொரு ஆண்டும் திரும்பி வருவது தன்னைத் தானே ஈடு செய்கிறது " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "திருப்பிச் செலுத்தும் நேரம்: " + r.text;
ctx.legendB.textContent = "10 ஆண்டுகளுக்கு எதிராக காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "10 ஆண்டுகளுக்கு எதிராக திருப்பிச் செலுத்தும் நேரத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["ஆண்டு பணப் பாய்வு", fmtMoney("USD", r.c)],
["ஆண்டுகளில் திருப்பிச் செலுத்துதல்", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "பட்டியலிலிருந்து நாட்டைத் தேர்ந்தெடுங்கள்." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "மாதத் தவணை மற்றும் தற்போதைய சேமிப்பு பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "ஓய்வு வரையிலான ஆண்டுகள் 1 மற்றும் 60 இடையே இருக்க வேண்டும்." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "ஆண்டு வளர்ச்சி 0% மற்றும் 30% இடையே இருக்க வேண்டும்." };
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
sentenceText: "ஒரு உடன் " + info.name + ", செலுத்துதல் " + fmtMoney(sym, r.m) + " மாதம் " + r.y + " " + pluralWord(r.y, "year", "years") + " இல் " + fmtNum(r.g, 2) + "% ஆண்டு வளர்ச்சி அளிக்கிறது " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "செலுத்தப்பட்டது: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "வளர்ச்சி: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "திட்டமிடப்பட்ட மதிப்பின் பங்காக செலுத்தப்பட்ட பணத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மாதத் தவணை", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["செலுத்தப்பட்ட மொத்தம்", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["திட்டமிடப்பட்ட மதிப்பு", fmtMoney(sym, r.value)],
["குறிப்பு " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "எதிர்கால தொகை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "தள்ளுபடி விகிதம் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "ஆண்டுகள் 0 மற்றும் 100 இடையே இருக்க வேண்டும்." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " இல் " + r.y + " " + pluralWord(r.y, "year", "years") + " தள்ளுபடி விகிதத்தில் " + fmtNum(r.r, 2) + "% ஆண்டு மதிப்பு " + fmtMoney("USD", r.value) + " இன்று."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "தற்போதைய மதிப்பு: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "தள்ளுபடி: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "எதிர்கால தொகையின் பங்காக தற்போதைய மதிப்பைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["எதிர்கால தொகை", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["தற்போதைய மதிப்பு", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "முதல் எண் (a) பூஜ்ஜியம், எனவே இது இருபடி சமன்பாடு அல்ல. பூஜ்ஜியம் அல்லாத a-இன் மதிப்பைத் தட்டச்சு செய்யுங்கள்." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "உண்மையான மூலங்கள் இல்லை: பாகுபடுத்தி " + fmtNum(disc, 4) + ", அது பூஜ்ஜியத்திற்குக் கீழே உள்ளது, எனவே அதன் வர்க்கமூலம் உண்மையான எண் அல்ல மற்றும் வளைவு x-அச்சை ஒருபோதும் கடக்காது." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (மீண்டும் வரும் மூலம்)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (மீண்டும் வரும் மூலம்)";
sent = "க்கு " + eq + ", பாகுபடுத்தி 0, எனவே ஒரு மீண்டும் வரும் மூலம் உள்ளது: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "க்கு " + eq + ", மூலங்கள் x = " + fmtNum(r.r1, 4) + " மற்றும் x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "பாகுபடுத்தி: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100-இல் வரம்பிடப்பட்டு காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "100-இல் வரம்பிடப்பட்ட பாகுபடுத்தியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["மூலம் 1", fmtNum(r.r1, 4)],
["மூலம் 2", r.repeated ? "அதே மூலம் (மீண்டும் வரும்)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "தொகைகள் பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.c === 0) return { state: "zero", message: "முதலீடு செய்யப்பட்ட தொகை பூஜ்ஜியம், எனவே வருவாயை கணக்கிட முடியாது: கூட்டல் முதலீடு செய்யப்பட்ட தொகையால் வகுக்கப்படுகிறது, மற்றும் பூஜ்ஜியத்தால் வகுப்பதற்கு பதில் இல்லை." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "முதலீடு செய்தல் " + fmtMoney("USD", r.c) + " மற்றும் பெறுதல் " + fmtMoney("USD", r.v) + " ஒரு " + (r.gain >= 0 ? "gain" : "loss") + " இன் " + fmtMoney("USD", Math.abs(r.gain)) + ", வருவாய் " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "பெறப்பட்டது: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "முதலீடு செய்யப்பட்டது: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "இரு தொகைகளில் பெரியதற்கு எதிராக பெறப்பட்ட தொகையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["முதலீடு செய்யப்பட்ட தொகை", fmtMoney("USD", r.c)],
["பெறப்பட்ட தொகை", fmtMoney("USD", r.v)],
["லாபம் அல்லது நஷ்டம்", fmtMoney("USD", r.gain)],
["முதலீட்டின் மீதான வருவாய்", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "ரோமன் எண்கள் 1 முதல் 3,999 வரை மட்டுமே. அந்த வரம்பில் எண்ணைத் தட்டச்சு செய்யுங்கள்." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "அது நிலையான முறையில் எழுதப்பட்ட செல்லுபடியாகும் ரோமன் எண் அல்ல. I, V, X, L, C, D மற்றும் M எழுத்துகளைப் பயன்படுத்துங்கள், கழித்தல் விதியுடன் — உதாரணமாக, 4-க்கு IV, IIII அல்ல." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 முதல் 3,999 வரையிலான எண்ணை, அல்லது I, V, X, L, C, D மற்றும் M எழுத்துகளைப் பயன்படுத்தி ரோமன் எண்ணைத் தட்டச்சு செய்யுங்கள்." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " ஒரு எண்ணாக " + fmtNum(r.value, 0) + ".";
rows = [["ரோமன் எண்", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " ரோமன் எண்களில் " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["ரோமன் எண்", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "எண்: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999-க்கு எதிராக காட்டப்பட்டது, இங்கு மிகப்பெரிய ரோமன் எண்";
ctx.bar.setAttribute("aria-label", "3,999-க்கு எதிராக எண்ணைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "பட்டியலிலிருந்து நம்பிக்கை நிலையைத் தேர்ந்தெடுங்கள்." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "மக்கள் தொகை குறைந்தது 10 ஆக இருக்க வேண்டும்." };
if (v.pop > 1000000000) return { state: "error", message: "மக்கள் தொகை 1,000,000,000-க்கு மேல் இருக்கக் கூடாது." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "பிழை விளிம்பு 1% மற்றும் 50% இடையே இருக்க வேண்டும்." };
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
sentenceText: "கணக்கெடுப்பு " + r.value + " " + pluralWord(r.value, "person", "people") + " மக்கள் தொகையிலிருந்து " + fmtNum(r.pop, 0) + " பெற " + r.conf + "% நம்பிக்கை நிலை உடன் " + fmtNum(r.e, 2) + "% பிழை விளிம்பு."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "தேவையான மாதிரி: " + r.value + " நபர்கள்";
ctx.legendB.textContent = "மக்கள் தொகையின் பங்காக மாதிரி";
ctx.bar.setAttribute("aria-label", "மக்கள் தொகையின் பங்காக மாதிரியைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["நம்பிக்கை நிலை", r.conf + "%"],
["பிழை விளிம்பு", fmtNum(r.e, 2) + "%"],
["சரிசெய்யப்படாத அளவு", String(Math.ceil(r.n0))],
["தேவையான மாதிரி அளவு", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "இரு புள்ளிகளும் ஒரே x மதிப்பைக் கொண்டுள்ளன, எனவே கோடு செங்குத்தாக உள்ளது மற்றும் சாய்வு வரையறுக்கப்படவில்லை." };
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
sentenceText: "வழியாக செல்லும் கோடு (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") மற்றும் (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") சாய்வு " + fmtNum(r.value, 4) + " மற்றும் சமன்பாடு " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "சாய்வு: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 சாய்வுக்கு எதிராக காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "10-க்கு எதிராக சாய்வைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["புள்ளி 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["புள்ளி 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "கடன் தொகை பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "கடன் காலம் 1 மற்றும் 50 ஆண்டுகள் இடையே இருக்க வேண்டும்." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "ஆண்டு வட்டி விகிதம் 0% மற்றும் 100% இடையே இருக்க வேண்டும்." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "கடன் வாங்குதல் " + fmtMoney("USD", r.p) + " இல் " + fmtNum(r.r, 2) + "% ஆண்டு " + r.y + " " + pluralWord(r.y, "year", "years") + " செலவுகள் " + fmtMoney("USD", r.value) + " மாதம்."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "கடன் தொகை: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "வட்டி: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "செலுத்தப்பட்ட மொத்தத்தின் பங்காக கடன் தொகையைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["மாதத் தவணை", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["கடன் தொகை", fmtMoney("USD", r.p)],
["மொத்தம் செலுத்தப்பட்டது", fmtMoney("USD", r.total)],
["மொத்த வட்டி", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "clock-in நேரத்தைத் தட்டச்சு செய்யுங்கள் " + label + " HH:MM ஆக, மணி நேரங்கள் 00 முதல் 23 வரை மற்றும் நிமிடங்கள் 00 முதல் 59 வரை." };
if (!pout) return { state: "error", message: "clock-out நேரத்தைத் தட்டச்சு செய்யுங்கள் " + label + " HH:MM ஆக, மணி நேரங்கள் 00 முதல் 23 வரை மற்றும் நிமிடங்கள் 00 முதல் 59 வரை." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "சம்பளம் இல்லாத இடைவேளை ஒரு நாளைக்கு 0 மற்றும் 480 நிமிடங்கள் இடையே இருக்க வேண்டும்." };
if (rate < 0) return { state: "error", message: "மணி நேர ஊதிய விகிதம் பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "clock-out நேரம் clock-in நேரத்திற்குப் பிறகு இருக்க வேண்டும் " + day.label + ". நள்ளிரவைக் கடந்து செல்லும் ஷிப்டுகள் இங்கு உள்ளடக்கப்படவில்லை." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "இடைவேளை ஷிப்டை விட நீண்டது " + day.label + ". இடைவேளையைக் குறைக்கவும் அல்லது நேரங்களைச் சரிபார்க்கவும்." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " மணி நேரம்"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " மணி நேரம்",
sentenceText: "இந்த வாரம்: " + fmtNum(r.totalH, 2) + " மொத்த மணி நேரங்கள், உட்பட " + fmtNum(r.overtime, 2) + " மிகைநேர மணி நேரங்கள், " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "மொத்த மணி நேரம்: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40-மணி நேர வாரத்திற்கு எதிராக மணி நேரங்கள்";
ctx.bar.setAttribute("aria-label", "40-மணி நேர வாரத்திற்கு எதிராக மொத்த மணி நேரங்களைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, r.rows.concat([
["மொத்த மணி நேரம்", fmtNum(r.totalH, 2)],
["மிகைநேர மணி நேரங்கள்", fmtNum(r.overtime, 2)],
["மணி நேர விகிதம்", fmtMoney("USD", r.rate)],
["மொத்த ஊதியம்", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "செல்லுபடியாகும் தேதியைத் தேர்ந்தெடுங்கள்." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "அந்த தேதி இல்லை. உண்மையான தேதியைத் தேர்ந்தெடுங்கள்." };
if (y < 1900 || y > 2100) return { state: "error", message: "தேதிகள் 1900 மற்றும் 2100 இடையே இருக்க வேண்டும்." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "நேரத்தை HH:MM ஆகத் தட்டச்சு செய்யுங்கள், மணி நேரங்கள் 00 முதல் 23 வரை மற்றும் நிமிடங்கள் 00 முதல் 59 வரை — உதாரணமாக, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "அந்த நேர மண்டலம் இந்த உலாவிக்கு தெரியாது." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "அந்த நேர மண்டலம் இந்த உலாவிக்கு தெரியாது." };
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
sentenceText: r.timeRaw + " இல் " + r.srcDate + " இல் " + r.fromTz + " " + r.value + " இல் " + r.dstDate + " இல் " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "நேரம் " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "புதிய மண்டலத்தில் நாளின் நேரம்";
ctx.bar.setAttribute("aria-label", "புதிய மண்டலத்தில் நாளின் நேரத்தைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["நேரம் " + r.fromTz, r.timeRaw],
["நேரம் " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "திட்ட விலகல் பூஜ்ஜியத்திற்குக் கீழே இருக்க முடியாது." };
if (v.s === 0) return { state: "zero", message: "திட்ட விலகல் பூஜ்ஜியம், எனவே z-மதிப்பெண்ணை கணக்கிட முடியாது: கூட்டல் திட்ட விலகலால் வகுக்கப்படுகிறது, மற்றும் பூஜ்ஜியத்தால் வகுப்பதற்கு பதில் இல்லை." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "மதிப்பு " + fmtNum(r.v, 2) + " சராசரியுடன் " + fmtNum(r.m, 2) + " மற்றும் திட்ட விலகல் " + fmtNum(r.s, 2) + " z-மதிப்பெண் " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-மதிப்பெண்: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 முதல் +3 வரையிலான அளவுகோலில் காட்டப்பட்டது";
ctx.bar.setAttribute("aria-label", "-3 முதல் +3 வரையிலான அளவுகோலில் z-மதிப்பெண்ணைக் காட்டும் பட்டை");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["திட்ட விலகல்", fmtNum(r.s, 2)],
["சராசரியிலிருந்து வித்தியாசம்", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "சாய்வு (m)", min: -50, max: 50 },
          { id: "b", label: "Y-இடைமறிப்பு (b)", min: -50, max: 50 }
        ], "சாய்வு மற்றும் இடைமறிப்பைத் தட்டச்சு செய்து, சமனின்மைக் குறியைத் தேர்ந்தெடுக்கவும், வரைபடம் இங்கே தோன்றும் — அழுத்த வேண்டிய பொத்தான் இல்லை.");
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
        var sideWord = r.above ? "மேலே" : "கீழே";
        var tpText = r.tp
          ? "புள்ளியைச் சோதிக்கவும் (" + r.tp.x + ", " + r.tp.y + "): அது தருகிறது " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", இது " + (r.tp.sat ? "உண்மை — எனவே ( ஐக் கொண்ட பக்கம்" + r.tp.x + ", " + r.tp.y + ") நிழலிடப்படுகிறது." : "தவறு — எனவே ( இல்லாத பக்கம்" + r.tp.x + ", " + r.tp.y + ") நிழலிடப்படுகிறது.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "நிழலிடவும் " + sideWord + " " + (r.strict ? "கோடிட்டது" : "திடமானது") + " எல்லைக் கோடு y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "நிழலிடப்பட்ட பக்கம்: " + sideWord + " கோடு";
        if (ctx.legendB) ctx.legendB.textContent = "எல்லை: " + (r.strict ? "கோடிட்டது (கோட்டின் மீதுள்ள புள்ளிகள் கணக்கில் சேராது)" : "திடமானது (கோட்டின் மீதுள்ள புள்ளிகள் கணக்கில் சேரும்)");
        renderTable(ctx.breakBody, [
          ["சமனின்மை (உங்கள் முடிவு)", r.ineq],
          ["எல்லைக் கோடு", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "கோடிட்டது, ஏனெனில் குறி கண்டிப்பானது" : "திடமானது, ஏனெனில் குறி சமனை உள்ளடக்குகிறது")],
          ["நிழலிடப்பட்ட பக்கம்", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " கோடு"],
          ["சோதனைப் புள்ளி", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "உண்மை, எனவே அதன் பக்கம் நிழலிடப்படுகிறது" : "தவறு, எனவே மறுபக்கம் நிழலிடப்படுகிறது") : "\u2014"],
          ["சாய்வு (m)", fmtSci(r.m)],
          ["Y-இடைமறிப்பு (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "மேலே ஒன்று அல்லது அதற்கு மேற்பட்ட புள்ளிகளைத் தட்டச்சு செய்யவும் — 3,-2 போல அல்லது அரைப்புள்ளிகளால் பிரிக்கப்பட்ட பல, 3,-2; 5,4 போல — பிரதிபலிப்பு இங்கே தோன்றும். அழுத்த வேண்டிய பொத்தான் இல்லை." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” இந்தக் கருவி படிக்கக்கூடிய புள்ளி அல்ல. ஒவ்வொரு புள்ளியையும் எண்களுடன் x,y ஆக எழுதவும், பல புள்ளிகளை அரைப்புள்ளிகளால் பிரிக்கவும்." };
        if (!orig.length) return { state: "empty", message: "மேலே ஒன்று அல்லது அதற்கு மேற்பட்ட புள்ளிகளைத் தட்டச்சு செய்யவும் — 3,-2 போல — பிரதிபலிப்பு இங்கே தோன்றும்." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): x-ஆயம் அப்படியே இருக்கும், y-ஆயத்தின் குறி மாறுகிறது."
          : mode === "y" ? "(x, y) → (−x, y): y-ஆயம் அப்படியே இருக்கும், x-ஆயத்தின் குறி மாறுகிறது."
          : "(x, y) → (−x, −y): இரண்டு ஆயங்களின் குறிகளும் மாறுகின்றன.";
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
          sentenceText: "பிரதிபலிக்கப்பட்டது " + r.modeLabel + ": " + r.value + ". விதி " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "கண்ணாடிக் கோடு: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "புள்ளிகள்: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") பிரதிபலிக்கப்பட்டது " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["விதி", r.rule]);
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
          g2.fillText("சாம்பல் = அசல், பச்சை = பிரதிபலிக்கப்பட்டது", 8, 16);
        }
      }
    };

