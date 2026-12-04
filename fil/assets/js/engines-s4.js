ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang lump sum." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Ang mga taon ng pagbabayad ay dapat nasa pagitan ng 1 at 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ang taunang interest rate ay dapat nasa pagitan ng 0% at 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Isang lump sum na " + fmtMoney("USD", r.p) + " sa " + fmtNum(r.r, 2) + "% sa isang taon na binayaran sa loob ng " + r.y + " " + pluralWord(r.y, "year", "years") + " ay nagbibigay ng " + fmtMoney("USD", r.value) + " sa isang buwan."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Lump sum: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Bahagi ng interes: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng lump sum bilang bahagi ng kabuuang kita");
renderTable(ctx.breakBody, [
["Buwanang kita", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Lump sum", fmtMoney("USD", r.p)],
["Kabuuang kita", fmtMoney("USD", r.total)],
["Bahagi ng interes", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Pumili ng base mula sa listahan: binary, octal, decimal o hexadecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 at 1 lamang", 8: "0 hanggang 7 lamang", 10: "0 hanggang 9 lamang", 16: "0-9 at A-F lamang" }[frm];
if (!re.test(val)) return { state: "error", message: "Hindi iyan isang " + name + " numero: " + name + " digit ay " + digits + "." };
if (val.length > 64) return { state: "error", message: "Ang numerong iyan ay may higit sa 64 digit. Mag-type ng numerong may hanggang 64 digit." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return "Ang " + r.value.toString(10) + " sa decimal ay " + r.value.toString(2) + " sa binary, " + r.value.toString(8) + " sa octal, " + r.value.toString(16).toUpperCase() + " sa hexadecimal";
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
valid: true, resultText: dd + " sa decimal = " + b + " sa binary, " + o + " sa octal, " + h + " sa hexadecimal",
sentenceText: shown + " sa " + names[r.frm] + " ay " + b + " sa binary, " + o + " sa octal at " + h + " sa hexadecimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Mga 1 sa binary form: " + ones + " ng " + b.length + " bits";
ctx.legendB.textContent = "Bahagi ng 1 bits sa binary form";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng bahagi ng 1 bits sa binary form");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Bilang ng 1 bits", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang mga gastos at ang tulong." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Ang mga taon ng pag-aaral ay dapat nasa pagitan ng 1 at 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Mas mataas ang financial aid kaysa sa taunang tuition plus living costs, kaya magiging mas mababa sa zero ang kabuuan. Suriin ang halaga ng aid." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Tuition na " + fmtMoney("USD", r.t) + " sa isang taon at mga gastusin sa pamumuhay na " + fmtMoney("USD", r.l) + " sa isang taon para sa " + r.y + " " + pluralWord(r.y, "year", "years") + ", bawas " + fmtMoney("USD", r.a) + " sa isang taon na tulong, na umaabot sa " + fmtMoney("USD", r.value) + " sa kabuuan."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Kabuuang tuition: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Kabuuang pamumuhay: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng tuition bilang bahagi ng tuition plus living costs");
renderTable(ctx.breakBody, [
["Kabuuang tuition", fmtMoney("USD", r.tt)],
["Kabuuang living costs", fmtMoney("USD", r.lt)],
["Kabuuang tulong", fmtMoney("USD", r.at)],
["Kabuuang gastos", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang kabuuang sales." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ang commission rate ay dapat nasa pagitan ng 0% at 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Sales na " + fmtMoney("USD", r.s) + " sa commission rate na " + fmtNum(r.r, 2) + "% kumikita ng " + fmtMoney("USD", r.value) + " sa komisyon."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Komisyon: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Sales: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng komisyon bilang bahagi ng sales");
renderTable(ctx.breakBody, [
["Kabuuang sales", fmtMoney("USD", r.s)],
["Commission rate", fmtNum(r.r, 2) + "%"],
["Komisyong kinita", fmtMoney("USD", r.value)],
["Komisyon kada $1,000 ng sales", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Pumili ng confidence level mula sa listahan." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Ang sample size ay dapat hindi bababa sa 2. Ang sample na isa ay hindi makapagbibigay ng confidence interval." };
if (v.n > 1000000) return { state: "error", message: "Ang sample size ay dapat hindi hihigit sa 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Ang standard deviation ay dapat higit sa zero." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " hanggang " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " hanggang " + fmtNum(r.hi, 4),
sentenceText: "Na may " + r.conf + "% confidence, ang tunay na average ay nasa pagitan ng " + fmtNum(r.lo, 4) + " hanggang " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margin of error: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margin bilang bahagi ng average";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng margin of error bilang bahagi ng average");
renderTable(ctx.breakBody, [
["Sample mean", fmtNum(r.m, 4)],
["Standard error", fmtNum(r.se, 4)],
["Margin of error", fmtNum(r.margin, 4)],
["Mababang limit", fmtNum(r.lo, 4)],
["Mataas na limit", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Ang bilang ng dice ay dapat nasa pagitan ng 1 at 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Ang mga side kada die ay dapat nasa pagitan ng 2 at 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Hindi available ang secure random numbers sa browser na ito, kaya walang dice na ma-ro-roll." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Kabuuan " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Kabuuan " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " na-roll " + r.rolls.join(" sa ") + ", para sa kabuuang " + r.total + " mula sa posibleng " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Kabuuan: " + r.total;
ctx.legendB.textContent = "Pinakamataas na posible: " + mx;
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuan laban sa pinakamataas na posibleng kabuuan");
var rows = r.rolls.map(function (roll, i) { return ["Dice " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Pinakamababang posible", String(r.d)]);
rows.push(["Pinakamataas na posible", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "Ang 0 na itinaas sa zero o negatibong kapangyarihan ay hindi matukoy." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Ang negatibong base na may decimal exponent ay hindi tunay na numero." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Masyadong malaki ang resulta para ipakita. Subukan ang mas maliit na base o exponent." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " na itinaas sa kapangyarihan ng " + fmtNum(r.b, 2) + " ay " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resulta: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ipinakita na nililimitahan sa 100";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng resulta, na nililimitahan sa 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Square ng base", fmtNum(r.a * r.a, 4)],
["Square root ng base", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Hindi tunay na numero"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang halaga ngayon." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ang growth rate ay dapat nasa pagitan ng 0% at 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Ang mga taon ay dapat nasa pagitan ng 0 at 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Masyadong malaki ang resulta para ipakita. Subukan ang mas maliit na halaga, rate o bilang ng mga taon." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " sa " + fmtNum(r.r, 2) + "% sa isang taon para sa " + r.y + " " + pluralWord(r.y, "year", "years") + " ay lumalaki sa " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Panimulang halaga: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Paglago: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng panimulang halaga bilang bahagi ng future value");
renderTable(ctx.breakBody, [
["Panimulang halaga", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Future value", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Ang bawat cash flow ay dapat isang numero. Suriin ang flow na nagsasabing “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Mag-type ng hindi bababa sa 2 cash flow: ang perang ininvest muna, pagkatapos ang perang bumabalik." };
if (flows[0] >= 0) return { state: "error", message: "Ang unang cash flow ay ang perang ininvest, kaya ilagay ito bilang negatibong numero." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Hindi kailanman nagbabago ang mga cash flow mula negatibo patungong positibo, kaya walang internal rate of return." };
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
return { state: "error", message: "Walang internal rate of return na matagpuan para sa mga cash flow na ito." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Ang mga cash flow " + joined + " ay nagbibigay ng internal rate of return na " + fmtNum(r.value, 4) + "% sa isang taon."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Internal rate of return: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Net gain: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng rate of return, mula sa 100%");
renderTable(ctx.breakBody, [
["Cash flows", joined],
["Pera papasok", fmtMoney("USD", totalIn)],
["Pera palabas", fmtMoney("USD", totalOut)],
["Net gain", fmtMoney("USD", totalIn - totalOut)],
["Internal rate of return", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Ang numero ay dapat higit sa zero: walang kapangyarihan ng positibong base ang makapagbibigay ng zero o negatibong numero." };
if (v.b <= 0) return { state: "error", message: "Ang base ay dapat higit sa zero." };
if (v.b === 1) return { state: "error", message: "Hindi dapat 1 ang base: ang 1 na itinaas sa anumang kapangyarihan ay laging 1, kaya hindi ito makapagbibigay ng ibang numero." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Ang logarithm ng " + fmtNum(r.x, 2) + " sa base " + fmtNum(r.b, 2) + " ay " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Resulta ng log: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Ipinakita laban sa 10";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng resulta ng log laban sa 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Natural log ng numero", fmtNum(Math.log(r.x), 10)],
["Natural log ng base", fmtNum(Math.log(r.b), 10)],
["Resulta ng log", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang cost at ang selling price." };
if (v.p === 0) return { state: "zero", message: "Zero ang selling price, kaya hindi makalkula ang margin: hinahati ang sum sa selling price, at ang paghahati sa zero ay walang sagot." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% margin"; },
render: function (ctx, r) {
var sent = "Gastos " + fmtMoney("USD", r.c) + " at presyo " + fmtMoney("USD", r.p) + " ay nagbibigay ng tubo na " + fmtMoney("USD", r.profit) + ": isang margin na " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " at isang markup na " + fmtNum(r.markup, 2) + "%."
: ". Hindi matukoy ang markup kapag zero ang cost.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% margin",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Gastos: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Tubo: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng gastos bilang bahagi ng selling price");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Selling price", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Hindi matukoy (zero ang cost)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Ang investment ay dapat higit sa zero." };
if (v.c <= 0) return { state: "error", message: "Ang taunang cash flow ay dapat higit sa zero, kung hindi ay hindi kailanman babayaran ng investment ang sarili nito." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "taon", "taon") + ", " + months + " " + pluralWord(months, "buwan", "buwan");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Isang investment na " + fmtMoney("USD", r.i) + " na may " + fmtMoney("USD", r.c) + " ang pagbabalik bawat taon ay babayaran ang sarili nito sa loob ng " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Payback time: " + r.text;
ctx.legendB.textContent = "Ipinakita laban sa 10 taon";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng payback time laban sa 10 taon");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Taunang cash flow", fmtMoney("USD", r.c)],
["Payback sa taon", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Pumili ng bansa mula sa listahan." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang buwanang bayad at ang kasalukuyang ipon." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Ang mga taon hanggang sa pagreretiro ay dapat nasa pagitan ng 1 at 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Ang taunang paglago ay dapat nasa pagitan ng 0% at 30%." };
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
sentenceText: "Na may isang " + info.name + ", nagbabayad ng " + fmtMoney(sym, r.m) + " sa isang buwan para sa " + r.y + " " + pluralWord(r.y, "year", "years") + " sa " + fmtNum(r.g, 2) + "% na taunang paglago ay nagbibigay ng " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Ibinayad: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Paglago: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng perang ibinayad bilang bahagi ng inaasahang halaga");
renderTable(ctx.breakBody, [
["Buwanang bayad", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Kabuuang ibinayad", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Inaasahang halaga", fmtMoney(sym, r.value)],
["Tala para sa " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang future amount." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ang discount rate ay dapat nasa pagitan ng 0% at 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Ang mga taon ay dapat nasa pagitan ng 0 at 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " sa " + r.y + " " + pluralWord(r.y, "year", "years") + " sa discount rate na " + fmtNum(r.r, 2) + "% sa isang taon ay nagkakahalaga ng " + fmtMoney("USD", r.value) + " ngayon."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Present value: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Diskwento: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng present value bilang bahagi ng future amount");
renderTable(ctx.breakBody, [
["Future amount", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Present value", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Zero ang unang numero (a), kaya hindi ito quadratic equation. Mag-type ng halaga ng a na hindi zero." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Walang tunay na ugat: ang discriminant ay " + fmtNum(disc, 4) + ", na mas mababa sa zero, kaya ang square root nito ay hindi tunay na numero at hindi kailanman tumatawid ang curve sa x-axis." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (paulit-ulit na ugat)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (paulit-ulit na ugat)";
sent = "Para sa " + eq + ", ang discriminant ay 0, kaya mayroong isang paulit-ulit na ugat: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Para sa " + eq + ", ang mga ugat ay x = " + fmtNum(r.r1, 4) + " at x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Ipinakita na nililimitahan sa 100";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng discriminant, na nililimitahan sa 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Ugat 1", fmtNum(r.r1, 4)],
["Ugat 2", r.repeated ? "Parehong ugat (paulit-ulit)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang mga halaga." };
if (v.c === 0) return { state: "zero", message: "Zero ang halagang ininvest, kaya hindi makalkula ang return: hinahati ang sum sa halagang ininvest, at ang paghahati sa zero ay walang sagot." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Pag-iinvest ng " + fmtMoney("USD", r.c) + " at pagtanggap ng " + fmtMoney("USD", r.v) + " ay isang " + (r.gain >= 0 ? "gain" : "loss") + " ng " + fmtMoney("USD", Math.abs(r.gain)) + ", isang return na " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Natanggap: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Ininvest: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng halagang natanggap laban sa mas malaki sa dalawang halaga");
renderTable(ctx.breakBody, [
["Halagang ininvest", fmtMoney("USD", r.c)],
["Halagang natanggap", fmtMoney("USD", r.v)],
["Gain o loss", fmtMoney("USD", r.gain)],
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
if (n < 1 || n > 3999) return { state: "error", message: "Ang Roman numerals ay sumasakop lamang sa 1 hanggang 3,999. Mag-type ng numero sa saklaw na iyon." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Hindi iyan wastong Roman numeral na isinulat sa karaniwang paraan. Gamitin ang mga letrang I, V, X, L, C, D at M, kasama ang subtraction rule — halimbawa, IV para sa 4, hindi IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Mag-type ng numero mula 1 hanggang 3,999, o ng Roman numeral gamit ang mga letrang I, V, X, L, C, D at M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " bilang numero ay " + fmtNum(r.value, 0) + ".";
rows = [["Roman numeral", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " sa Roman numerals ay " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Roman numeral", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Numero: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Ipinakita laban sa 3,999, ang pinakamalaking Roman numeral dito";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng numero laban sa 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Pumili ng confidence level mula sa listahan." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Ang populasyon ay dapat hindi bababa sa 10." };
if (v.pop > 1000000000) return { state: "error", message: "Ang populasyon ay dapat hindi hihigit sa 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Ang margin of error ay dapat nasa pagitan ng 1% at 50%." };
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
sentenceText: "Survey " + r.value + " " + pluralWord(r.value, "person", "people") + " mula sa populasyon na " + fmtNum(r.pop, 0) + " para makakuha ng isang " + r.conf + "% confidence level na may " + fmtNum(r.e, 2) + "% margin of error."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Sample na kailangan: " + r.value + " tao";
ctx.legendB.textContent = "Sample bilang bahagi ng populasyon";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng sample bilang bahagi ng populasyon");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Confidence level", r.conf + "%"],
["Margin of error", fmtNum(r.e, 2) + "%"],
["Unadjusted size", String(Math.ceil(r.n0))],
["Sample size na kailangan", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Pareho ang x value ng dalawang point, kaya patayo ang linya at hindi matukoy ang slope." };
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
sentenceText: "Ang linya sa pamamagitan ng (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") at (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") ay may slope na " + fmtNum(r.value, 4) + " at ang equation " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Slope: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ipinakita laban sa slope na 10";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng slope laban sa 10");
renderTable(ctx.breakBody, [
["Point 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Point 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang halaga ng loan." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Ang loan term ay dapat nasa pagitan ng 1 at 50 taon." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ang taunang interest rate ay dapat nasa pagitan ng 0% at 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Paghiram ng " + fmtMoney("USD", r.p) + " sa " + fmtNum(r.r, 2) + "% sa isang taon para sa " + r.y + " " + pluralWord(r.y, "year", "years") + " ay nagkakahalaga ng " + fmtMoney("USD", r.value) + " sa isang buwan."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Halaga ng loan: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Interes: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng halaga ng loan bilang bahagi ng kabuuang binayaran");
renderTable(ctx.breakBody, [
["Buwanang bayad", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Halaga ng loan", fmtMoney("USD", r.p)],
["Kabuuang binayaran", fmtMoney("USD", r.total)],
["Kabuuang interes", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "I-type ang clock-in time sa " + label + " bilang HH:MM, na ang oras ay 00 hanggang 23 at ang minuto ay 00 hanggang 59." };
if (!pout) return { state: "error", message: "I-type ang clock-out time sa " + label + " bilang HH:MM, na ang oras ay 00 hanggang 23 at ang minuto ay 00 hanggang 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Ang unpaid break ay dapat nasa pagitan ng 0 at 480 minuto sa isang araw." };
if (rate < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang hourly pay rate." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Ang clock-out time ay dapat pagkatapos ng clock-in time sa " + day.label + ". Hindi sakop dito ang mga shift na lumalagpas sa hatinggabi." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Mas mahaba ang break kaysa sa shift sa " + day.label + ". Paikliin ang break o suriin ang mga oras." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " oras"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " oras",
sentenceText: "Ngayong linggo: " + fmtNum(r.totalH, 2) + " oras sa kabuuan, kasama ang " + fmtNum(r.overtime, 2) + " oras ng overtime, sa " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Kabuuang oras: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Mga oras laban sa 40-hour week";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng kabuuang oras laban sa 40-hour week");
renderTable(ctx.breakBody, r.rows.concat([
["Kabuuang oras", fmtNum(r.totalH, 2)],
["Overtime hours", fmtNum(r.overtime, 2)],
["Hourly rate", fmtMoney("USD", r.rate)],
["Kabuuang sahod", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Pumili ng wastong petsa." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Hindi umiiral ang petsang iyon. Pumili ng tunay na petsa." };
if (y < 1900 || y > 2100) return { state: "error", message: "Ang mga petsa ay dapat nasa pagitan ng 1900 at 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "I-type ang oras bilang HH:MM, na ang oras ay 00 hanggang 23 at ang minuto ay 00 hanggang 59 — halimbawa, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Hindi kilala ng browser na ito ang time zone na iyan." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Hindi kilala ng browser na ito ang time zone na iyan." };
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
sentenceText: r.timeRaw + " sa " + r.srcDate + " sa " + r.fromTz + " ay " + r.value + " sa " + r.dstDate + " sa " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Oras sa " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Oras ng araw sa bagong zone";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng oras ng araw sa bagong zone");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Oras sa " + r.fromTz, r.timeRaw],
["Oras sa " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Hindi maaaring mas mababa sa zero ang standard deviation." };
if (v.s === 0) return { state: "zero", message: "Zero ang standard deviation, kaya hindi makalkula ang z-score: hinahati ang sum sa standard deviation, at ang paghahati sa zero ay walang sagot." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Ang halaga na " + fmtNum(r.v, 2) + " na may average na " + fmtNum(r.m, 2) + " at isang standard deviation na " + fmtNum(r.s, 2) + " ay may z-score na " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ipinakita sa scale mula -3 hanggang +3";
ctx.bar.setAttribute("aria-label", "Bar na nagpapakita ng z-score sa scale mula -3 hanggang +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standard deviation", fmtNum(r.s, 2)],
["Pagkakaiba mula sa average", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Slope (m)", min: -50, max: 50 },
          { id: "b", label: "Y-intercept (b)", min: -50, max: 50 }
        ], "Ilagay ang slope at intercept, piliin ang inequality sign, at lilitaw dito ang graph — walang button na pipindutin.");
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
        var sideWord = r.above ? "itaas" : "ibaba";
        var tpText = r.tp
          ? "Subukin ang puntong (" + r.tp.x + ", " + r.tp.y + "): nagbibigay ito ng " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", na " + (r.tp.sat ? "tama — kaya ang bahaging naglalaman ng (" + r.tp.x + ", " + r.tp.y + ") ang kinulayan." : "mali — kaya ang bahaging walang (" + r.tp.x + ", " + r.tp.y + ") ang kinulayan.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Kulayan ang " + sideWord + " ng " + (r.strict ? "putol-putol" : "buo") + " na boundary line y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Bahaging kinulayan: " + sideWord + " ng linya";
        if (ctx.legendB) ctx.legendB.textContent = "Boundary: " + (r.strict ? "putol-putol (ang mga punto sa linya ay hindi binibilang)" : "buo (ang mga punto sa linya ay binibilang)");
        renderTable(ctx.breakBody, [
          ["Inequality (iyong resulta)", r.ineq],
          ["Boundary line", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "putol-putol, dahil strict ang sign" : "buo, dahil kasama ng sign ang equals")],
          ["Bahaging kinulayan", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " ng linya"],
          ["Puntong sinubok", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "tama, kaya ang bahagi nito ang kinulayan" : "mali, kaya ang kabilang bahagi ang kinulayan") : "\u2014"],
          ["Slope (m)", fmtSci(r.m)],
          ["Y-intercept (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Maglagay ng isa o higit pang punto sa itaas — tulad ng 3,-2 o marami na pinaghihiwalay ng semicolon, tulad ng 3,-2; 5,4 — at lilitaw dito ang reflection. Walang button na pipindutin." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” ay hindi punto na mababasa ng tool na ito. Isulat ang bawat punto bilang x,y na may mga bilang, at paghiwalayin ang maraming punto gamit ang semicolon." };
        if (!orig.length) return { state: "empty", message: "Maglagay ng isa o higit pang punto sa itaas — tulad ng 3,-2 — at lilitaw dito ang reflection." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): nananatili ang x-coordinate, nagbabago ng sign ang y-coordinate."
          : mode === "y" ? "(x, y) → (−x, y): nananatili ang y-coordinate, nagbabago ng sign ang x-coordinate."
          : "(x, y) → (−x, −y): parehong coordinate ay nagbabago ng sign.";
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
          sentenceText: "Na-reflect sa " + r.modeLabel + ": " + r.value + ". Ang panuntunan ay " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Mirror line: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Mga punto: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") na na-reflect sa " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Panuntunan", r.rule]);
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
          g2.fillText("grey = orihinal, green = na-reflect", 8, 16);
        }
      }
    };

