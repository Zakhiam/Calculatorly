ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Engangsbeløbet kan ikke være under nul." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Betalingsårene skal være mellem 1 og 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Den årlige rentesats skal være mellem 0% og 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Et engangsbeløb på " + fmtMoney("USD", r.p) + " til " + fmtNum(r.r, 2) + "% om året betalt over " + r.y + " " + pluralWord(r.y, "år", "år") + " giver " + fmtMoney("USD", r.value) + " om måneden."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Engangsbeløb: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Rentedel: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser engangsbeløbet som andel af den samlede indkomst");
renderTable(ctx.breakBody, [
["Månedlig indkomst", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Engangsbeløb", fmtMoney("USD", r.p)],
["Samlet indkomst", fmtMoney("USD", r.total)],
["Rentedel", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Vælg et grundtal fra listen: binær, oktal, decimal eller hexadecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "kun 0 og 1", 8: "kun 0 til 7", 10: "kun 0 til 9", 16: "kun 0-9 og A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Det er ikke en " + name + " tal: " + name + " cifre er " + digits + "." };
if (val.length > 64) return { state: "error", message: "Det tal har mere end 64 cifre. Skriv et tal med højst 64 cifre." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " i decimaltal = " + r.value.toString(2) + " i binær, " + r.value.toString(8) + " i oktal, " + r.value.toString(16).toUpperCase() + " i hexadecimal";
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
valid: true, resultText: dd + " i decimaltal = " + b + " i binær, " + o + " i oktal, " + h + " i hexadecimal",
sentenceText: shown + " i " + names[r.frm] + " er " + b + " i binær, " + o + " i oktal og " + h + " i hexadecimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Ettere i den binære form: " + ones + " af " + b.length + " bit";
ctx.legendB.textContent = "Andel af 1-bit i den binære form";
ctx.bar.setAttribute("aria-label", "Søjle, der viser andelen af 1-bit i den binære form");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Antal 1-bit", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Omkostningerne og støtten kan ikke være under nul." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Studieårene skal være mellem 1 og 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Den økonomiske støtte er større end den årlige undervisning plus leveomkostninger, så totalen ville være under nul. Tjek støttebeløbet." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Undervisning på " + fmtMoney("USD", r.t) + " om året og leveomkostninger på " + fmtMoney("USD", r.l) + " om året i " + r.y + " " + pluralWord(r.y, "år", "år") + ", minus " + fmtMoney("USD", r.a) + " om året i støtte, giver " + fmtMoney("USD", r.value) + " i alt."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Undervisning i alt: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Levetotal: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Søjle, der viser undervisning som andel af undervisning plus leveomkostninger");
renderTable(ctx.breakBody, [
["Undervisning i alt", fmtMoney("USD", r.tt)],
["Leveomkostninger i alt", fmtMoney("USD", r.lt)],
["Støtte i alt", fmtMoney("USD", r.at)],
["Samlet omkostning", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Det samlede salg kan ikke være under nul." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Provisionssatsen skal være mellem 0% og 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Salg på " + fmtMoney("USD", r.s) + " til en provisionssats på " + fmtNum(r.r, 2) + "% tjener " + fmtMoney("USD", r.value) + " i provision."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provision: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Salg: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Søjle, der viser provisionen som andel af salget");
renderTable(ctx.breakBody, [
["Samlet salg", fmtMoney("USD", r.s)],
["Provisionssats", fmtNum(r.r, 2) + "%"],
["Provision tjent", fmtMoney("USD", r.value)],
["Provision pr. $1,000 i salg", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Vælg et konfidensniveau fra listen." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Stikprøvestørrelsen skal være mindst 2. En stikprøve på én kan ikke give et konfidensinterval." };
if (v.n > 1000000) return { state: "error", message: "Stikprøvestørrelsen må højst være 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Standardafvigelsen skal være over nul." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " til " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " til " + fmtNum(r.hi, 4),
sentenceText: "Med " + r.conf + "% sikkerhed, det sande gennemsnit ligger mellem " + fmtNum(r.lo, 4) + " og " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Fejlmargin: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margin som andel af gennemsnittet";
ctx.bar.setAttribute("aria-label", "Søjle, der viser fejlmarginen som andel af gennemsnittet");
renderTable(ctx.breakBody, [
["Stikprøvegennemsnit", fmtNum(r.m, 4)],
["Standardfejl", fmtNum(r.se, 4)],
["Fejlmargin", fmtNum(r.margin, 4)],
["Nedre grænse", fmtNum(r.lo, 4)],
["Øvre grænse", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Antallet af terninger skal være mellem 1 og 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Siderne pr. terning skal være mellem 2 og 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Sikre tilfældige tal er ikke tilgængelige i denne browser, så der kan ikke kastes nogen terninger." };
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
sentenceText: r.d + " " + pluralWord(r.d, "terning", "terninger") + " kastet " + r.rolls.join(" og ") + ", for en total på " + r.total + " ud af en mulig " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Total: " + r.total;
ctx.legendB.textContent = "Højest mulige: " + mx;
ctx.bar.setAttribute("aria-label", "Søjle, der viser totalen mod den højest mulige total");
var rows = r.rolls.map(function (roll, i) { return ["Terning " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Lavest mulige", String(r.d)]);
rows.push(["Højest mulige", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 opløftet til nul eller en negativ potens er ikke defineret." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Et negativt grundtal med en decimal eksponent er ikke et reelt tal." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Resultatet er for stort til at vise. Prøv et mindre grundtal eller en mindre eksponent." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " opløftet til potensen " + fmtNum(r.b, 2) + " er " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resultat: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Vist begrænset til 100";
ctx.bar.setAttribute("aria-label", "Søjle, der viser resultatet, begrænset til 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kvadratet af grundtallet", fmtNum(r.a * r.a, 4)],
["Kvadratroden af grundtallet", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Ikke et reelt tal"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Beløbet i dag kan ikke være under nul." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Vækstraten skal være mellem 0% og 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Årene skal være mellem 0 og 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Resultatet er for stort til at vise. Prøv et mindre beløb, en mindre sats eller færre år." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " til " + fmtNum(r.r, 2) + "% om året i " + r.y + " " + pluralWord(r.y, "år", "år") + " vokser til " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Startbeløb: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Vækst: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Søjle, der viser startbeløbet som andel af fremtidsværdien");
renderTable(ctx.breakBody, [
["Startbeløb", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Fremtidsværdi", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Hver pengestrøm skal være et tal. Tjek den strøm, der lyder “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Skriv mindst 2 pengestrømme: de investerede penge først, derefter pengene, der kommer tilbage." };
if (flows[0] >= 0) return { state: "error", message: "Den første pengestrøm er de investerede penge, så skriv den som et negativt tal." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Pengestrømmene skifter aldrig fra negative til positive, så der findes ingen intern rente." };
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
return { state: "error", message: "Der kunne ikke findes nogen intern rente for disse pengestrømme." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Pengestrømmene " + joined + " giver en intern rente på " + fmtNum(r.value, 4) + "% om året."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Intern rente: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettogevinst: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Søjle, der viser afkastet, ud af 100%");
renderTable(ctx.breakBody, [
["Pengestrømme", joined],
["Penge ind", fmtMoney("USD", totalIn)],
["Penge ud", fmtMoney("USD", totalOut)],
["Nettogevinst", fmtMoney("USD", totalIn - totalOut)],
["Intern rente", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Tallet skal være over nul: ingen potens af et positivt grundtal kan give nul eller et negativt tal." };
if (v.b <= 0) return { state: "error", message: "Grundtallet skal være over nul." };
if (v.b === 1) return { state: "error", message: "Grundtallet må ikke være 1: 1 opløftet til enhver potens er altid 1, så det kan aldrig give et andet tal." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritmen af " + fmtNum(r.x, 2) + " til grundtal " + fmtNum(r.b, 2) + " er " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logaritmeresultat: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Vist mod 10";
ctx.bar.setAttribute("aria-label", "Søjle, der viser logaritmeresultatet mod 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Naturlig logaritme af tallet", fmtNum(Math.log(r.x), 10)],
["Naturlig logaritme af grundtallet", fmtNum(Math.log(r.b), 10)],
["Logaritmeresultat", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Omkostningen og salgsprisen kan ikke være under nul." };
if (v.p === 0) return { state: "zero", message: "Salgsprisen er nul, så marginen kan ikke regnes ud: regnestykket dividerer med salgsprisen, og division med nul har intet svar." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% margin"; },
render: function (ctx, r) {
var sent = "Omkostning " + fmtMoney("USD", r.c) + " og pris " + fmtMoney("USD", r.p) + " giver en gevinst på " + fmtMoney("USD", r.profit) + ": en margin på " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " og en avance på " + fmtNum(r.markup, 2) + "%."
: ". Avancen er ikke defineret, når omkostningen er nul.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% margin",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Omkostning: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Fortjeneste: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Søjle, der viser omkostningen som andel af salgsprisen");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Salgspris", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Ikke defineret (omkostningen er nul)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Investeringen skal være over nul." };
if (v.c <= 0) return { state: "error", message: "Den årlige pengestrøm skal være over nul, ellers tjener investeringen sig aldrig hjem." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "år", "år") + ", " + months + " " + pluralWord(months, "måned", "måneder");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "En investering på " + fmtMoney("USD", r.i) + " med " + fmtMoney("USD", r.c) + " der kommer tilbage hvert år, betaler sig selv på " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Tilbagebetalingstid: " + r.text;
ctx.legendB.textContent = "Vist mod 10 år";
ctx.bar.setAttribute("aria-label", "Søjle, der viser tilbagebetalingstiden mod 10 år");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Årlig pengestrøm", fmtMoney("USD", r.c)],
["Tilbagebetaling i år", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Vælg et land fra listen." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Den månedlige ydelse og den nuværende opsparing kan ikke være under nul." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Årene til pensionen skal være mellem 1 og 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Den årlige vækst skal være mellem 0% og 30%." };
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
sentenceText: "Med en " + info.name + ", betaler " + fmtMoney(sym, r.m) + " om måneden i " + r.y + " " + pluralWord(r.y, "år", "år") + " til " + fmtNum(r.g, 2) + "% årlig vækst giver " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Indbetalt: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Vækst: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Søjle, der viser penge indbetalt som andel af den forventede værdi");
renderTable(ctx.breakBody, [
["Månedlig ydelse", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Samlet indbetalt", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Forventet værdi", fmtMoney(sym, r.value)],
["Note til " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Det fremtidige beløb kan ikke være under nul." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rabatsatsen skal være mellem 0% og 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Årene skal være mellem 0 og 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " i " + r.y + " " + pluralWord(r.y, "år", "år") + " til en rabatprocent på " + fmtNum(r.r, 2) + "% om året er værd " + fmtMoney("USD", r.value) + " i dag."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Nutidsværdi: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Rabat: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Søjle, der viser nutidsværdien som andel af det fremtidige beløb");
renderTable(ctx.breakBody, [
["Fremtidigt beløb", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Nutidsværdi", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Det første tal (a) er nul, så dette er ikke en andengradsligning. Skriv en værdi for a, der ikke er nul." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Ingen reelle rødder: diskriminanten er " + fmtNum(disc, 4) + ", hvilket er under nul, så dets kvadratrod ikke er et reelt tal, og kurven aldrig krydser x-aksen." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (gentagen rod)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (gentagen rod)";
sent = "For " + eq + ", diskriminanten er 0, så der er én gentagen rod: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "For " + eq + ", rødderne er x = " + fmtNum(r.r1, 4) + " og x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Vist begrænset til 100";
ctx.bar.setAttribute("aria-label", "Søjle, der viser diskriminanten, begrænset til 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Rod 1", fmtNum(r.r1, 4)],
["Rod 2", r.repeated ? "Samme rod (gentagen)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Beløbene kan ikke være under nul." };
if (v.c === 0) return { state: "zero", message: "Det investerede beløb er nul, så afkastet kan ikke regnes ud: regnestykket dividerer med det investerede beløb, og division med nul har intet svar." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investerer " + fmtMoney("USD", r.c) + " og modtager " + fmtMoney("USD", r.v) + " er en " + (r.gain >= 0 ? "gain" : "loss") + " af " + fmtMoney("USD", Math.abs(r.gain)) + ", et afkast på " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Modtaget: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investeret: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Søjle, der viser det modtagne beløb mod det største af de to beløb");
renderTable(ctx.breakBody, [
["Beløb investeret", fmtMoney("USD", r.c)],
["Beløb modtaget", fmtMoney("USD", r.v)],
["Gevinst eller tab", fmtMoney("USD", r.gain)],
["Afkast på investering", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Romertal dækker kun 1 til 3,999. Skriv et tal i det interval." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Det er ikke et gyldigt romertal skrevet på den almindelige måde. Brug bogstaverne I, V, X, L, C, D og M med subtraktionsreglen — for eksempel IV for 4, ikke IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Skriv et tal fra 1 til 3,999 eller et romertal med bogstaverne I, V, X, L, C, D og M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " som tal er " + fmtNum(r.value, 0) + ".";
rows = [["Romertal", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " i romertal er " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Romertal", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Nummer: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Vist mod 3,999, det største romertal her";
ctx.bar.setAttribute("aria-label", "Søjle, der viser tallet mod 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Vælg et konfidensniveau fra listen." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populationen skal være mindst 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populationen må højst være 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Fejlmarginen skal være mellem 1% og 50%." };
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
sentenceText: "Undersøgelse " + r.value + " " + pluralWord(r.value, "person", "personer") + " ud af en population på " + fmtNum(r.pop, 0) + " for at få en " + r.conf + "% sikkerhedsniveau med en " + fmtNum(r.e, 2) + "% fejlmargin."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Stikprøve nødvendig: " + r.value + " personer";
ctx.legendB.textContent = "Stikprøve som andel af populationen";
ctx.bar.setAttribute("aria-label", "Søjle, der viser stikprøven som andel af populationen");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Konfidensniveau", r.conf + "%"],
["Fejlmargin", fmtNum(r.e, 2) + "%"],
["Ujusteret størrelse", String(Math.ceil(r.n0))],
["Nødvendig stikprøvestørrelse", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "De to punkter har samme x-værdi, så linjen er lodret, og hældningen er ikke defineret." };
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
sentenceText: "Linjen gennem (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") og (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") har en hældning på " + fmtNum(r.value, 4) + " og ligningen " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Hældning: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Vist mod en hældning på 10";
ctx.bar.setAttribute("aria-label", "Søjle, der viser hældningen mod 10");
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
if (v.p < 0) return { state: "error", message: "Lånebeløbet kan ikke være under nul." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Låneløbetiden skal være mellem 1 og 50 år." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Den årlige rentesats skal være mellem 0% og 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Låner " + fmtMoney("USD", r.p) + " til " + fmtNum(r.r, 2) + "% om året i " + r.y + " " + pluralWord(r.y, "år", "år") + " koster " + fmtMoney("USD", r.value) + " om måneden."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Lånebeløb: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Renter: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Søjle, der viser lånebeløbet som andel af det samlede betalte beløb");
renderTable(ctx.breakBody, [
["Månedlig ydelse", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Lånebeløb", fmtMoney("USD", r.p)],
["Samlet betalt", fmtMoney("USD", r.total)],
["Samlede renter", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Skriv indstemplingstidspunktet den " + label + " som TT:MM, med timer 00 til 23 og minutter 00 til 59." };
if (!pout) return { state: "error", message: "Skriv udstemplingstidspunktet den " + label + " som TT:MM, med timer 00 til 23 og minutter 00 til 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Den ubetalte pause skal være mellem 0 og 480 minutter om dagen." };
if (rate < 0) return { state: "error", message: "Timelønssatsen kan ikke være under nul." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Udstemplingstidspunktet skal være efter indstemplingstidspunktet den " + day.label + ". Vagter, der løber forbi midnat, er ikke dækket her." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Pausen er længere end vagten den " + day.label + ". Forkort pausen, eller tjek tiderne." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " timer"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " timer",
sentenceText: "Denne uge: " + fmtNum(r.totalH, 2) + " timer i alt, inklusive " + fmtNum(r.overtime, 2) + " overarbejdstimer, til " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Samlede timer: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Timer mod en 40-timers uge";
ctx.bar.setAttribute("aria-label", "Søjle, der viser de samlede timer mod en 40-timers uge");
renderTable(ctx.breakBody, r.rows.concat([
["Samlede timer", fmtNum(r.totalH, 2)],
["Overarbejdstimer", fmtNum(r.overtime, 2)],
["Timeløn", fmtMoney("USD", r.rate)],
["Samlet løn", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Vælg en gyldig dato." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Den dato findes ikke. Vælg en rigtig dato." };
if (y < 1900 || y > 2100) return { state: "error", message: "Datoer skal være mellem 1900 og 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Skriv tiden som TT:MM, med timer 00 til 23 og minutter 00 til 59 — for eksempel 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Den tidszone er ikke kendt af denne browser." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Den tidszone er ikke kendt af denne browser." };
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
sentenceText: r.timeRaw + " den " + r.srcDate + " i " + r.fromTz + " er " + r.value + " den " + r.dstDate + " i " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Tid i " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Tidspunkt på dagen i den nye zone";
ctx.bar.setAttribute("aria-label", "Søjle, der viser tidspunktet på dagen i den nye zone");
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
if (v.s < 0) return { state: "error", message: "Standardafvigelsen kan ikke være under nul." };
if (v.s === 0) return { state: "zero", message: "Standardafvigelsen er nul, så z-scoren kan ikke regnes ud: regnestykket dividerer med standardafvigelsen, og division med nul har intet svar." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "En værdi på " + fmtNum(r.v, 2) + " med et gennemsnit på " + fmtNum(r.m, 2) + " og en standardafvigelse på " + fmtNum(r.s, 2) + " har en z-score på " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Vist på en skala fra -3 til +3";
ctx.bar.setAttribute("aria-label", "Søjle, der viser z-scoren på en skala fra -3 til +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standardafvigelse", fmtNum(r.s, 2)],
["Forskel fra gennemsnittet", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Hældning (m)", min: -50, max: 50 },
          { id: "b", label: "Y-skæring (b)", min: -50, max: 50 }
        ], "Skriv h\u00E6ldningen og sk\u00E6ringen, v\u00E6lg ulighedstegnet, og grafen vises her \u2014 ingen knap at trykke p\u00E5.");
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
        var sideWord = r.above ? "over" : "under";
        var tpText = r.tp
          ? "Test punktet (" + r.tp.x + ", " + r.tp.y + "): det giver " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", hvilket er " + (r.tp.sat ? "sand \u2014 s\u00E5 siden, der indeholder (" + r.tp.x + ", " + r.tp.y + ") skygges." : "falsk \u2014 s\u00E5 siden uden (" + r.tp.x + ", " + r.tp.y + ") skygges.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Skyg " + sideWord + " den " + (r.strict ? "stiplet" : "fuld") + " grænselinje y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Skygget side: " + sideWord + " linjen";
        if (ctx.legendB) ctx.legendB.textContent = "Grænse: " + (r.strict ? "stiplet (punkter på linjen tæller ikke)" : "fuld (punkter på linjen tæller)");
        renderTable(ctx.breakBody, [
          ["Ulighed (dit resultat)", r.ineq],
          ["Grænselinje", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "stiplet, fordi tegnet er strengt" : "fuld, fordi tegnet inkluderer lig med")],
          ["Skygget side", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " linjen"],
          ["Testpunkt", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "sand, så dens side skygges" : "falsk, så den anden side skygges") : "\u2014"],
          ["Hældning (m)", fmtSci(r.m)],
          ["Y-skæring (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Skriv et eller flere punkter ovenfor \u2014 som 3,-2 eller flere adskilt af semikolon, som 3,-2; 5,4 \u2014 og spejlingen vises her. Ingen knap at trykke p\u00E5." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D er ikke et punkt, dette v\u00E6rkt\u00F8j kan l\u00E6se. Skriv hvert punkt som x,y med tal, og adskil flere punkter med semikolon." };
        if (!orig.length) return { state: "empty", message: "Skriv et eller flere punkter ovenfor \u2014 som 3,-2 \u2014 og spejlingen vises her." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): x-koordinaten bliver, y-koordinaten vender fortegn."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): y-koordinaten bliver, x-koordinaten vender fortegn."
          : "(x, y) \u2192 (\u2212x, \u2212y): begge koordinater vender fortegn.";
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
          sentenceText: "Spejlet i " + r.modeLabel + ": " + r.value + ". Reglen er " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Spejllinje: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punkter: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") spejlet i " + r.modeLabel,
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
          g2.fillText("grå = original, grøn = spejlet", 8, 16);
        }
      }
    };

