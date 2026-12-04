ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Klumpsumman kan inte vara under noll." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Betalningsåren måste vara mellan 1 och 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Den årliga räntan måste vara mellan 0 % och 100 %." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "En klumpsumma på " + fmtMoney("USD", r.p) + " vid " + fmtNum(r.r, 2) + " % om året betalt över " + r.y + " " + pluralWord(r.y, "år", "år") + " ger " + fmtMoney("USD", r.value) + " i månaden."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Klumpsumma: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Räntedel: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Stapel som visar klumpsumman som en andel av totalinkomsten");
renderTable(ctx.breakBody, [
["Månadsinkomst", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Klumpsumma", fmtMoney("USD", r.p)],
["Total inkomst", fmtMoney("USD", r.total)],
["Räntedel", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Välj en bas från listan: binärt, oktalt, decimalt eller hexadecimalt." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "bara 0 och 1", 8: "bara 0 till 7", 10: "bara 0 till 9", 16: "bara 0-9 och A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Det är inte en " + name + " tal: " + name + " siffror är " + digits + "." };
if (val.length > 64) return { state: "error", message: "Det talet har fler än 64 siffror. Skriv ett tal med högst 64 siffror." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " i decimalt = " + r.value.toString(2) + " i binärt, " + r.value.toString(8) + " i oktalt, " + r.value.toString(16).toUpperCase() + " i hexadecimalt";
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
valid: true, resultText: dd + " i decimalt = " + b + " i binärt, " + o + " i oktalt, " + h + " i hexadecimalt",
sentenceText: shown + " i " + names[r.frm] + " är " + b + " i binärt, " + o + " i oktalt och " + h + " i hexadecimalt."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Ettor i den binära formen: " + ones + " av " + b.length + " bitar";
ctx.legendB.textContent = "Andel 1-bitar i den binära formen";
ctx.bar.setAttribute("aria-label", "Stapel som visar andelen 1-bitar i den binära formen");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Antal 1-bitar", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Kostnaderna och stödet kan inte vara under noll." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Studieåren måste vara mellan 1 och 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Det ekonomiska stödet är mer än den årliga studieavgiften plus levnadskostnader, så totalen skulle bli under noll. Kontrollera stödsiffran." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Studieavgift på " + fmtMoney("USD", r.t) + " om året och levnadskostnader på " + fmtMoney("USD", r.l) + " om året för " + r.y + " " + pluralWord(r.y, "år", "år") + ", minus " + fmtMoney("USD", r.a) + " om året i stöd, blir " + fmtMoney("USD", r.value) + " totalt."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Studieavgift totalt: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Levnadstotal: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Stapel som visar studieavgiften som en andel av studieavgift plus levnadskostnader");
renderTable(ctx.breakBody, [
["Studieavgift totalt", fmtMoney("USD", r.tt)],
["Levnadskostnader totalt", fmtMoney("USD", r.lt)],
["Stöd totalt", fmtMoney("USD", r.at)],
["Total kostnad", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Den totala försäljningen kan inte vara under noll." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Provisionssatsen måste vara mellan 0 % och 100 %." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Försäljning på " + fmtMoney("USD", r.s) + " till en provisionssats på " + fmtNum(r.r, 2) + " % tjänar " + fmtMoney("USD", r.value) + " i provision."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provision: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Försäljning: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Stapel som visar provisionen som en andel av försäljningen");
renderTable(ctx.breakBody, [
["Total försäljning", fmtMoney("USD", r.s)],
["Provisionssats", fmtNum(r.r, 2) + "%"],
["Provision tjänad", fmtMoney("USD", r.value)],
["Provision per $1,000 i försäljning", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Välj en konfidensnivå från listan." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Stickprovsstorleken måste vara minst 2. Ett stickprov på en kan inte ge ett konfidensintervall." };
if (v.n > 1000000) return { state: "error", message: "Stickprovsstorleken får vara högst 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Standardavvikelsen måste vara över noll." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " till " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " till " + fmtNum(r.hi, 4),
sentenceText: "Med " + r.conf + " % konfidens, det sanna medelvärdet ligger mellan " + fmtNum(r.lo, 4) + " och " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Felmarginal: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marginal som en andel av medelvärdet";
ctx.bar.setAttribute("aria-label", "Stapel som visar felmarginalen som en andel av medelvärdet");
renderTable(ctx.breakBody, [
["Stickprovsmedelvärde", fmtNum(r.m, 4)],
["Standardfel", fmtNum(r.se, 4)],
["Felmarginal", fmtNum(r.margin, 4)],
["Nedre gräns", fmtNum(r.lo, 4)],
["Övre gräns", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Antalet tärningar måste vara mellan 1 och 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Sidorna per tärning måste vara mellan 2 och 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Säkra slumptal är inte tillgängliga i den här webbläsaren, så inga tärningar kan kastas." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Total " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Total " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "tärning", "tärningar") + " kastade " + r.rolls.join(" och ") + ", för totalt " + r.total + " av möjliga " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Totalt: " + r.total;
ctx.legendB.textContent = "Högsta möjliga: " + mx;
ctx.bar.setAttribute("aria-label", "Stapel som visar totalen mot den högsta möjliga totalen");
var rows = r.rolls.map(function (roll, i) { return ["Tärning " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Lägsta möjliga", String(r.d)]);
rows.push(["Högsta möjliga", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 upphöjt till en noll- eller negativ potens är inte definierat." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "En negativ bas med en decimalexponent är inte ett reellt tal." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Resultatet är för stort för att visas. Prova en mindre bas eller exponent." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " upphöjt till " + fmtNum(r.b, 2) + " är " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resultat: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Visas begränsat till 100";
ctx.bar.setAttribute("aria-label", "Stapel som visar resultatet, begränsat till 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kvadraten av basen", fmtNum(r.a * r.a, 4)],
["Kvadratroten av basen", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Inte ett reellt tal"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Beloppet idag kan inte vara under noll." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Tillväxttakten måste vara mellan 0 % och 100 %." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Åren måste vara mellan 0 och 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Resultatet är för stort för att visas. Prova ett mindre belopp, en mindre sats eller färre år." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " vid " + fmtNum(r.r, 2) + " % om året i " + r.y + " " + pluralWord(r.y, "år", "år") + " växer till " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Startbelopp: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Tillväxt: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Stapel som visar startbeloppet som en andel av det framtida värdet");
renderTable(ctx.breakBody, [
["Startbelopp", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Framtida värde", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Varje kassaflöde måste vara ett tal. Kontrollera flödet som lyder “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Skriv minst 2 kassaflöden: pengarna som investerats först, sedan pengarna som kommer tillbaka." };
if (flows[0] >= 0) return { state: "error", message: "Det första kassaflödet är pengarna som investerats, så skriv in det som ett negativt tal." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Kassaflödena byter aldrig från negativt till positivt, så det finns ingen internränta." };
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
return { state: "error", message: "Ingen internränta kunde hittas för de här kassaflödena." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Kassaflödena " + joined + " ger en internränta på " + fmtNum(r.value, 4) + " % om året."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Internränta: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettovinst: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Stapel som visar avkastningstakten, av 100 %");
renderTable(ctx.breakBody, [
["Kassaflöden", joined],
["Pengar in", fmtMoney("USD", totalIn)],
["Pengar ut", fmtMoney("USD", totalOut)],
["Nettovinst", fmtMoney("USD", totalIn - totalOut)],
["Internränta", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Talet måste vara över noll: ingen potens av en positiv bas kan ge noll eller ett negativt tal." };
if (v.b <= 0) return { state: "error", message: "Basen måste vara över noll." };
if (v.b === 1) return { state: "error", message: "Basen får inte vara 1: 1 upphöjt till vilken potens som helst är alltid 1, så det kan aldrig ge något annat tal." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritmen av " + fmtNum(r.x, 2) + " till bas " + fmtNum(r.b, 2) + " är " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logresultat: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Visas mot 10";
ctx.bar.setAttribute("aria-label", "Stapel som visar logresultatet mot 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Naturlig logaritm av talet", fmtNum(Math.log(r.x), 10)],
["Naturlig logaritm av basen", fmtNum(Math.log(r.b), 10)],
["Logresultat", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Kostnaden och försäljningspriset kan inte vara under noll." };
if (v.p === 0) return { state: "zero", message: "Försäljningspriset är noll, så marginalen kan inte räknas ut: summan divideras med försäljningspriset, och att dividera med noll har inget svar." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + " % marginal"; },
render: function (ctx, r) {
var sent = "Kostnad " + fmtMoney("USD", r.c) + " och pris " + fmtMoney("USD", r.p) + " ger en vinst på " + fmtMoney("USD", r.profit) + ": en marginal på " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " och ett påslag på " + fmtNum(r.markup, 2) + "%."
: ". Påslaget är inte definierat när kostnaden är noll.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + " % marginal",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Kostnad: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Vinst: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Stapel som visar kostnaden som en andel av försäljningspriset");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Försäljningspris", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Inte definierat (kostnaden är noll)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Investeringen måste vara över noll." };
if (v.c <= 0) return { state: "error", message: "Det årliga kassaflödet måste vara över noll, annars betalar investeringen sig aldrig." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "år", "år") + ", " + months + " " + pluralWord(months, "månad", "månader");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "En investering på " + fmtMoney("USD", r.i) + " med " + fmtMoney("USD", r.c) + " som kommer tillbaka varje år betalar sig på " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Återbetalningstid: " + r.text;
ctx.legendB.textContent = "Visas mot 10 år";
ctx.bar.setAttribute("aria-label", "Stapel som visar återbetalningstiden mot 10 år");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Årligt kassaflöde", fmtMoney("USD", r.c)],
["Återbetalning i år", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Välj ett land från listan." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Månadsbetalningen och de aktuella besparingarna kan inte vara under noll." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Åren till pension måste vara mellan 1 och 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Den årliga tillväxten måste vara mellan 0 % och 30 %." };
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
sentenceText: "Med en " + info.name + ", betalar " + fmtMoney(sym, r.m) + " i månaden för " + r.y + " " + pluralWord(r.y, "år", "år") + " vid " + fmtNum(r.g, 2) + " % årlig tillväxt ger " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Inbetalt: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Tillväxt: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Stapel som visar pengar som betalats in som en andel av det beräknade värdet");
renderTable(ctx.breakBody, [
["Månadsbetalning", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Totalt inbetalt", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Beräknat värde", fmtMoney(sym, r.value)],
["Notering för " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Det framtida beloppet kan inte vara under noll." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rabattsatsen måste vara mellan 0 % och 100 %." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Åren måste vara mellan 0 och 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " i " + r.y + " " + pluralWord(r.y, "år", "år") + " till en rabatt på " + fmtNum(r.r, 2) + " % om året är värt " + fmtMoney("USD", r.value) + " idag."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Nuvärde: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Rabatt: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Stapel som visar nuvärdet som en andel av det framtida beloppet");
renderTable(ctx.breakBody, [
["Framtida belopp", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Nuvärde", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Det första talet (a) är noll, så detta är inte en andragradsekvation. Skriv ett värde på a som inte är noll." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Inga reella rötter: diskriminanten är " + fmtNum(disc, 4) + ", vilket är under noll, så dess kvadratrot är inte ett reellt tal och kurvan korsar aldrig x-axeln." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (upprepad rot)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (upprepad rot)";
sent = "För " + eq + ", diskriminanten är 0, så det finns en upprepad rot: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "För " + eq + ", rötterna är x = " + fmtNum(r.r1, 4) + " och x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Visas begränsat till 100";
ctx.bar.setAttribute("aria-label", "Stapel som visar diskriminanten, begränsad till 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Rot 1", fmtNum(r.r1, 4)],
["Rot 2", r.repeated ? "Samma rot (upprepad)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Beloppen kan inte vara under noll." };
if (v.c === 0) return { state: "zero", message: "Beloppet som investerats är noll, så avkastningen kan inte räknas ut: summan divideras med beloppet som investerats, och att dividera med noll har inget svar." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investerar " + fmtMoney("USD", r.c) + " och få " + fmtMoney("USD", r.v) + " är en " + (r.gain >= 0 ? "gain" : "loss") + " av " + fmtMoney("USD", Math.abs(r.gain)) + ", en avkastning på " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Mottaget: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investerat: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Stapel som visar beloppet som tagits emot mot det större av de två beloppen");
renderTable(ctx.breakBody, [
["Belopp investerat", fmtMoney("USD", r.c)],
["Belopp mottaget", fmtMoney("USD", r.v)],
["Vinst eller förlust", fmtMoney("USD", r.gain)],
["Avkastning på investering", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Romerska tal täcker bara 1 till 3,999. Skriv ett tal i det intervallet." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Det är inte ett giltigt romerskt tal skrivet på det vanliga sättet. Använd bokstäverna I, V, X, L, C, D och M, med subtraktionsregeln – till exempel IV för 4, inte IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Skriv ett tal från 1 till 3,999, eller ett romerskt tal med bokstäverna I, V, X, L, C, D och M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " som ett tal är " + fmtNum(r.value, 0) + ".";
rows = [["Romerskt tal", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " i romerska tal är " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Romerskt tal", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Tal: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Visas mot 3,999, det största romerska talet här";
ctx.bar.setAttribute("aria-label", "Stapel som visar talet mot 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Välj en konfidensnivå från listan." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populationen måste vara minst 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populationen får vara högst 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Felmarginalen måste vara mellan 1 % och 50 %." };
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
sentenceText: "Undersökning " + r.value + " " + pluralWord(r.value, "person", "personer") + " av en population på " + fmtNum(r.pop, 0) + " för att få en " + r.conf + " % konfidensnivå med en " + fmtNum(r.e, 2) + " % felmarginal."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Stickprov behövs: " + r.value + " personer";
ctx.legendB.textContent = "Stickprov som en andel av populationen";
ctx.bar.setAttribute("aria-label", "Stapel som visar stickprovet som en andel av populationen");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Konfidensnivå", r.conf + "%"],
["Felmarginal", fmtNum(r.e, 2) + "%"],
["Ojusterad storlek", String(Math.ceil(r.n0))],
["Stickprovsstorlek behövs", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "De två punkterna har samma x-värde, så linjen är vertikal och lutningen är inte definierad." };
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
sentenceText: "Linjen genom (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") och (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") har en lutning på " + fmtNum(r.value, 4) + " och ekvationen " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Lutning: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Visas mot en lutning på 10";
ctx.bar.setAttribute("aria-label", "Stapel som visar lutningen mot 10");
renderTable(ctx.breakBody, [
["Punkt 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Punkt 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Lånebeloppet kan inte vara under noll." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Lånelöptiden måste vara mellan 1 och 50 år." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Den årliga räntan måste vara mellan 0 % och 100 %." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Lånar " + fmtMoney("USD", r.p) + " vid " + fmtNum(r.r, 2) + " % om året i " + r.y + " " + pluralWord(r.y, "år", "år") + " kostar " + fmtMoney("USD", r.value) + " i månaden."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Lånebelopp: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Ränta: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Stapel som visar lånebeloppet som en andel av totalen som betalats");
renderTable(ctx.breakBody, [
["Månadsbetalning", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Lånebelopp", fmtMoney("USD", r.p)],
["Totalt betalat", fmtMoney("USD", r.total)],
["Total ränta", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Skriv in instämplingstiden den " + label + " som TT:MM, med timmar 00 till 23 och minuter 00 till 59." };
if (!pout) return { state: "error", message: "Skriv in utstämplingstiden den " + label + " som TT:MM, med timmar 00 till 23 och minuter 00 till 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Den obetalda rasten måste vara mellan 0 och 480 minuter om dagen." };
if (rate < 0) return { state: "error", message: "Timlönen kan inte vara under noll." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Utstämplingstiden måste vara efter instämplingstiden den " + day.label + ". Skift som går över midnatt täcks inte här." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Rasten är längre än skiftet den " + day.label + ". Förkorta rasten eller kontrollera tiderna." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " timmar"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " timmar",
sentenceText: "Den här veckan: " + fmtNum(r.totalH, 2) + " timmar totalt, inklusive " + fmtNum(r.overtime, 2) + " övertidstimmar, till " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Totala timmar: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Timmar mot en 40-timmarsvecka";
ctx.bar.setAttribute("aria-label", "Stapel som visar totala timmar mot en 40-timmarsvecka");
renderTable(ctx.breakBody, r.rows.concat([
["Totala timmar", fmtNum(r.totalH, 2)],
["Övertidstimmar", fmtNum(r.overtime, 2)],
["Timlön", fmtMoney("USD", r.rate)],
["Total lön", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Välj ett giltigt datum." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Det datumet finns inte. Välj ett riktigt datum." };
if (y < 1900 || y > 2100) return { state: "error", message: "Datum måste vara mellan 1900 och 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Skriv in tiden som TT:MM, med timmar 00 till 23 och minuter 00 till 59 – till exempel 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Den tidszonen är inte känd för den här webbläsaren." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Den tidszonen är inte känd för den här webbläsaren." };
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
sentenceText: r.timeRaw + " på " + r.srcDate + " i " + r.fromTz + " är " + r.value + " på " + r.dstDate + " i " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Tid i " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Tid på dygnet i den nya zonen";
ctx.bar.setAttribute("aria-label", "Stapel som visar tiden på dygnet i den nya zonen");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Tid i " + r.fromTz, r.timeRaw],
["Tid i " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Standardavvikelsen kan inte vara under noll." };
if (v.s === 0) return { state: "zero", message: "Standardavvikelsen är noll, så z-poängen kan inte räknas ut: summan divideras med standardavvikelsen, och att dividera med noll har inget svar." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Ett värde på " + fmtNum(r.v, 2) + " med ett medelvärde på " + fmtNum(r.m, 2) + " och en standardavvikelse på " + fmtNum(r.s, 2) + " har en z-poäng på " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-poäng: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Visas på en skala från -3 till +3";
ctx.bar.setAttribute("aria-label", "Stapel som visar z-poängen på en skala från -3 till +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standardavvikelse", fmtNum(r.s, 2)],
["Skillnad från medelvärdet", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Lutning (m)", min: -50, max: 50 },
          { id: "b", label: "Y-skärning (b)", min: -50, max: 50 }
        ], "Skriv lutningen och sk\u00E4rningen, v\u00E4lj olikhetstecknet, s\u00E5 visas grafen h\u00E4r \u2014 ingen knapp att trycka p\u00E5.");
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
        var sideWord = r.above ? "ovanför" : "nedanför";
        var tpText = r.tp
          ? "Testa punkten (" + r.tp.x + ", " + r.tp.y + "): det ger " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", vilket är " + (r.tp.sat ? "sant \u2014 s\u00E5 sidan som inneh\u00E5ller (" + r.tp.x + ", " + r.tp.y + ") skuggas." : "falskt \u2014 s\u00E5 sidan utan (" + r.tp.x + ", " + r.tp.y + ") skuggas.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Skugga " + sideWord + " den " + (r.strict ? "streckad" : "heldragen") + " gränslinje y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Skuggad sida: " + sideWord + " linjen";
        if (ctx.legendB) ctx.legendB.textContent = "Gräns: " + (r.strict ? "streckad (punkter på linjen räknas inte)" : "heldragen (punkter på linjen räknas)");
        renderTable(ctx.breakBody, [
          ["Olikhet (ditt resultat)", r.ineq],
          ["Gränslinje", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "streckad, eftersom tecknet är strikt" : "heldragen, eftersom tecknet inkluderar lika med")],
          ["Skuggad sida", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " linjen"],
          ["Testpunkt", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "sant, så dess sida skuggas" : "falskt, så den andra sidan skuggas") : "\u2014"],
          ["Lutning (m)", fmtSci(r.m)],
          ["Y-skärning (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Skriv en eller flera punkter ovan \u2014 som 3,-2 eller flera \u00E5tskilda av semikolon, som 3,-2; 5,4 \u2014 s\u00E5 visas speglingen h\u00E4r. Ingen knapp att trycka p\u00E5." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D \u00E4r inte en punkt det h\u00E4r verktyget kan l\u00E4sa. Skriv varje punkt som x,y med tal, och separera flera punkter med semikolon." };
        if (!orig.length) return { state: "empty", message: "Skriv en eller flera punkter ovan \u2014 som 3,-2 \u2014 s\u00E5 visas speglingen h\u00E4r." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): x-koordinaten stannar, y-koordinaten v\u00E4nder tecken."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): y-koordinaten stannar, x-koordinaten v\u00E4nder tecken."
          : "(x, y) \u2192 (\u2212x, \u2212y): b\u00E5da koordinaterna v\u00E4nder tecken.";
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
          sentenceText: "Speglad i " + r.modeLabel + ": " + r.value + ". Regeln är " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Spegellinje: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punkter: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") speglad i " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Regel", r.rule]);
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
          g2.fillText("grått = original, grönt = speglat", 8, 16);
        }
      }
    };

