ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Der Einmalbetrag darf nicht unter null liegen." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Die Zahlungsjahre müssen zwischen 1 und 50 liegen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Der jährliche Zinssatz muss zwischen 0% und 100% liegen." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Ein Einmalbetrag von " + fmtMoney("USD", r.p) + " zu " + fmtNum(r.r, 2) + "% pro Jahr, gezahlt über " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + " ergibt " + fmtMoney("USD", r.value) + " pro Monat."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Einmalbetrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Zinsanteil: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Einmalbetrag als Anteil des Gesamteinkommens");
renderTable(ctx.breakBody, [
["Monatseinkommen", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Einmalbetrag", fmtMoney("USD", r.p)],
["Gesamteinkommen", fmtMoney("USD", r.total)],
["Zinsanteil", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Wählen Sie eine Basis aus der Liste: binär, oktal, dezimal oder hexadezimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "nur 0 und 1", 8: "nur 0 bis 7", 10: "nur 0 bis 9", 16: "nur 0–9 und A–F" }[frm];
if (!re.test(val)) return { state: "error", message: "Das ist kein " + name + " Zahl: " + name + " Ziffern sind " + digits + "." };
if (val.length > 64) return { state: "error", message: "Diese Zahl hat mehr als 64 Ziffern. Geben Sie eine Zahl mit bis zu 64 Ziffern ein." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " dezimal = " + r.value.toString(2) + " binär, " + r.value.toString(8) + " oktal, " + r.value.toString(16).toUpperCase() + " hexadezimal";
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
valid: true, resultText: dd + " in dezimal = " + b + " in binär, " + o + " in oktal, " + h + " in hexadezimal",
sentenceText: shown + " in " + names[r.frm] + " ist " + b + " in binär, " + o + " in oktal und " + h + " in hexadezimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Einsen in der Binärform: " + ones + " von " + b.length + " Bits";
ctx.legendB.textContent = "Anteil der 1-Bits in der Binärform";
ctx.bar.setAttribute("aria-label", "Balken zeigt den Anteil der 1-Bits in der Binärform");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Anzahl der 1-Bits", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Die Kosten und die Unterstützung dürfen nicht unter null liegen." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Die Studienjahre müssen zwischen 1 und 10 liegen." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Die finanzielle Unterstützung ist mehr als die jährlichen Studiengebühren plus Lebenshaltungskosten, sodass die Summe unter null läge. Prüfen Sie den Unterstützungsbetrag." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Studiengebühren von " + fmtMoney("USD", r.t) + " pro Jahr und Lebenshaltungskosten von " + fmtMoney("USD", r.l) + " pro Jahr für " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + ", abzüglich " + fmtMoney("USD", r.a) + " pro Jahr an Unterstützung, ergeben " + fmtMoney("USD", r.value) + " insgesamt."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Studiengebühren gesamt: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Lebenshaltungskosten gesamt: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Balken zeigt Studiengebühren als Anteil von Studiengebühren plus Lebenshaltungskosten");
renderTable(ctx.breakBody, [
["Studiengebühren gesamt", fmtMoney("USD", r.tt)],
["Lebenshaltungskosten gesamt", fmtMoney("USD", r.lt)],
["Unterstützung gesamt", fmtMoney("USD", r.at)],
["Gesamtkosten", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Der Gesamtumsatz darf nicht unter null liegen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Der Provisionssatz muss zwischen 0% und 100% liegen." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Umsatz von " + fmtMoney("USD", r.s) + " bei einem Provisionssatz von " + fmtNum(r.r, 2) + "% verdienen " + fmtMoney("USD", r.value) + " an Provision."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provision: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Umsatz: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Provision als Anteil des Umsatzes");
renderTable(ctx.breakBody, [
["Gesamtumsatz", fmtMoney("USD", r.s)],
["Provisionssatz", fmtNum(r.r, 2) + "%"],
["Verdiente Provision", fmtMoney("USD", r.value)],
["Provision pro $1,000 Umsatz", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Wählen Sie ein Konfidenzniveau aus der Liste." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Die Stichprobengröße muss mindestens 2 betragen. Eine Stichprobe von eins kann kein Konfidenzintervall liefern." };
if (v.n > 1000000) return { state: "error", message: "Die Stichprobengröße darf höchstens 1,000,000 betragen." };
if (v.s <= 0) return { state: "error", message: "Die Standardabweichung muss über null liegen." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " bis " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " bis " + fmtNum(r.hi, 4),
sentenceText: "Mit " + r.conf + "% Konfidenz, der wahre Mittelwert liegt zwischen " + fmtNum(r.lo, 4) + " und " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Fehlerspanne: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Fehlerspanne als Anteil des Mittelwerts";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Fehlerspanne als Anteil des Mittelwerts");
renderTable(ctx.breakBody, [
["Stichprobenmittelwert", fmtNum(r.m, 4)],
["Standardfehler", fmtNum(r.se, 4)],
["Fehlerspanne", fmtNum(r.margin, 4)],
["Untere Grenze", fmtNum(r.lo, 4)],
["Obere Grenze", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Die Anzahl der Würfel muss zwischen 1 und 100 liegen." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Die Seiten pro Würfel müssen zwischen 2 und 100 liegen." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Sichere Zufallszahlen sind in diesem Browser nicht verfügbar, sodass keine Würfel geworfen werden können." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Gesamt " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Gesamt " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " geworfen " + r.rolls.join(" und ") + ", für insgesamt " + r.total + " von einem möglichen " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Gesamt: " + r.total;
ctx.legendB.textContent = "Höchstmöglich: " + mx;
ctx.bar.setAttribute("aria-label", "Balken zeigt die Summe gegenüber der höchstmöglichen Summe");
var rows = r.rolls.map(function (roll, i) { return ["Würfel " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Niedrigstmöglich", String(r.d)]);
rows.push(["Höchstmöglich", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 hoch null oder eine negative Potenz ist nicht definiert." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Eine negative Basis mit einem Dezimalexponenten ist keine reelle Zahl." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Das Ergebnis ist zu groß zum Anzeigen. Versuchen Sie eine kleinere Basis oder einen kleineren Exponenten." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " hoch " + fmtNum(r.b, 2) + " ist " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Ergebnis: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Gezeigt begrenzt auf 100";
ctx.bar.setAttribute("aria-label", "Balken zeigt das Ergebnis, begrenzt auf 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Quadrat der Basis", fmtNum(r.a * r.a, 4)],
["Quadratwurzel der Basis", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Keine reelle Zahl"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Der heutige Betrag darf nicht unter null liegen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Die Wachstumsrate muss zwischen 0% und 100% liegen." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Die Jahre müssen zwischen 0 und 100 liegen." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Das Ergebnis ist zu groß zum Anzeigen. Versuchen Sie einen kleineren Betrag, Satz oder eine geringere Anzahl von Jahren." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " zu " + fmtNum(r.r, 2) + "% pro Jahr für " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + " wächst auf " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Startbetrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Wachstum: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Startbetrag als Anteil des Zukunftswerts");
renderTable(ctx.breakBody, [
["Startbetrag", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Zukunftswert", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Jeder Zahlungsstrom muss eine Zahl sein. Prüfen Sie den Strom, der lautet „" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Geben Sie mindestens 2 Zahlungsströme ein: zuerst das investierte Geld, dann das zurückfließende Geld." };
if (flows[0] >= 0) return { state: "error", message: "Der erste Zahlungsstrom ist das investierte Geld, geben Sie ihn also als negative Zahl ein." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Die Zahlungsströme wechseln nie von negativ zu positiv, sodass kein interner Zinsfuß existiert." };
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
return { state: "error", message: "Für diese Zahlungsströme konnte kein interner Zinsfuß gefunden werden." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Die Zahlungsströme " + joined + " ergeben einen internen Zinsfuß von " + fmtNum(r.value, 4) + "% pro Jahr."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Interner Zinsfuß: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettogewinn: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Rendite, von 100%");
renderTable(ctx.breakBody, [
["Zahlungsströme", joined],
["Geldeingang", fmtMoney("USD", totalIn)],
["Geldausgang", fmtMoney("USD", totalOut)],
["Nettogewinn", fmtMoney("USD", totalIn - totalOut)],
["Interner Zinsfuß", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Die Zahl muss über null liegen: Keine Potenz einer positiven Basis kann null oder eine negative Zahl ergeben." };
if (v.b <= 0) return { state: "error", message: "Die Basis muss über null liegen." };
if (v.b === 1) return { state: "error", message: "Die Basis darf nicht 1 sein: 1 hoch jede Potenz ist immer 1, sodass sie nie eine andere Zahl ergeben kann." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Der Logarithmus von " + fmtNum(r.x, 2) + " zur Basis " + fmtNum(r.b, 2) + " ist " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logarithmus-Ergebnis: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Gezeigt gegenüber 10";
ctx.bar.setAttribute("aria-label", "Balken zeigt das Logarithmus-Ergebnis gegenüber 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Natürlicher Logarithmus der Zahl", fmtNum(Math.log(r.x), 10)],
["Natürlicher Logarithmus der Basis", fmtNum(Math.log(r.b), 10)],
["Logarithmus-Ergebnis", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Die Kosten und der Verkaufspreis dürfen nicht unter null liegen." };
if (v.p === 0) return { state: "zero", message: "Der Verkaufspreis ist null, sodass die Marge nicht berechnet werden kann: Die Rechnung teilt durch den Verkaufspreis, und das Teilen durch null hat keine Antwort." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% Marge"; },
render: function (ctx, r) {
var sent = "Kosten " + fmtMoney("USD", r.c) + " und Preis " + fmtMoney("USD", r.p) + " ergeben einen Gewinn von " + fmtMoney("USD", r.profit) + ": eine Marge von " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " und einem Aufschlag von " + fmtNum(r.markup, 2) + "%."
: ". Der Aufschlag ist nicht definiert, wenn die Kosten null sind.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% Marge",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Kosten: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Gewinn: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Balken zeigt die Kosten als Anteil des Verkaufspreises");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Verkaufspreis", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Nicht definiert (Kosten sind null)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Die Investition muss über null liegen." };
if (v.c <= 0) return { state: "error", message: "Der jährliche Zahlungsstrom muss über null liegen, sonst amortisiert sich die Investition nie." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "Jahr", "Jahre") + ", " + months + " " + pluralWord(months, "Monat", "Monate");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Eine Investition von " + fmtMoney("USD", r.i) + " mit " + fmtMoney("USD", r.c) + " Rückfluss pro Jahr amortisiert sich in " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Amortisationszeit: " + r.text;
ctx.legendB.textContent = "Gezeigt gegenüber 10 Jahren";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Amortisationszeit gegenüber 10 Jahren");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Jährlicher Zahlungsstrom", fmtMoney("USD", r.c)],
["Amortisation in Jahren", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Wählen Sie ein Land aus der Liste." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Die Monatsrate und die aktuellen Ersparnisse dürfen nicht unter null liegen." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Die Jahre bis zur Rente müssen zwischen 1 und 60 liegen." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Das jährliche Wachstum muss zwischen 0% und 30% liegen." };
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
sentenceText: "Mit einem " + info.name + ", zahlend " + fmtMoney(sym, r.m) + " pro Monat für " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + " zu " + fmtNum(r.g, 2) + "% jährliches Wachstum ergibt " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Eingezahlt: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Wachstum: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Balken zeigt eingezahltes Geld als Anteil des prognostizierten Wertes");
renderTable(ctx.breakBody, [
["Monatsrate", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Eingezahlt gesamt", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Prognostizierter Wert", fmtMoney(sym, r.value)],
["Hinweis für den " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Der zukünftige Betrag darf nicht unter null liegen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Der Rabattsatz muss zwischen 0% und 100% liegen." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Die Jahre müssen zwischen 0 und 100 liegen." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " in " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + " bei einem Abzinsungssatz von " + fmtNum(r.r, 2) + "% pro Jahr sind wert " + fmtMoney("USD", r.value) + " heute."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Barwert: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Rabatt: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Barwert als Anteil des zukünftigen Betrags");
renderTable(ctx.breakBody, [
["Zukünftiger Betrag", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Barwert", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Die erste Zahl (a) ist null, sodass dies keine quadratische Gleichung ist. Geben Sie einen Wert für a ein, der nicht null ist." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Keine reellen Wurzeln: Die Diskriminante ist " + fmtNum(disc, 4) + ", was unter null liegt, sodass ihre Quadratwurzel keine reelle Zahl ist und die Kurve die x-Achse nie schneidet." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (doppelte Wurzel)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (doppelte Wurzel)";
sent = "Für " + eq + ", die Diskriminante ist 0, es gibt also eine doppelte Wurzel: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Für " + eq + ", die Wurzeln sind x = " + fmtNum(r.r1, 4) + " und x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminante: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Gezeigt begrenzt auf 100";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Diskriminante, begrenzt auf 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Wurzel 1", fmtNum(r.r1, 4)],
["Wurzel 2", r.repeated ? "Gleiche Wurzel (doppelt)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Die Beträge dürfen nicht unter null liegen." };
if (v.c === 0) return { state: "zero", message: "Der investierte Betrag ist null, sodass die Rendite nicht berechnet werden kann: Die Rechnung teilt durch den investierten Betrag, und das Teilen durch null hat keine Antwort." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investieren " + fmtMoney("USD", r.c) + " und Erhalt von " + fmtMoney("USD", r.v) + " ist ein " + (r.gain >= 0 ? "gain" : "loss") + " von " + fmtMoney("USD", Math.abs(r.gain)) + ", eine Rendite von " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Erhalten: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investiert: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Balken zeigt den erhaltenen Betrag gegenüber dem größeren der beiden Beträge");
renderTable(ctx.breakBody, [
["Investierter Betrag", fmtMoney("USD", r.c)],
["Erhaltener Betrag", fmtMoney("USD", r.v)],
["Gewinn oder Verlust", fmtMoney("USD", r.gain)],
["Kapitalrendite", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Römische Zahlen decken nur 1 bis 3,999 ab. Geben Sie eine Zahl in diesem Bereich ein." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Das ist keine gültige römische Zahl in der üblichen Schreibweise. Verwenden Sie die Buchstaben I, V, X, L, C, D und M, mit der Subtraktionsregel – zum Beispiel IV für 4, nicht IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Geben Sie eine Zahl von 1 bis 3,999 ein, oder eine römische Zahl mit den Buchstaben I, V, X, L, C, D und M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " als Zahl ist " + fmtNum(r.value, 0) + ".";
rows = [["Römische Zahl", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " in römischen Ziffern ist " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Römische Zahl", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Zahl: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Gezeigt gegenüber 3,999, der größten römischen Zahl hier";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Zahl gegenüber 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Wählen Sie ein Konfidenzniveau aus der Liste." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Die Bevölkerung muss mindestens 10 betragen." };
if (v.pop > 1000000000) return { state: "error", message: "Die Bevölkerung darf höchstens 1,000,000,000 betragen." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Die Fehlerspanne muss zwischen 1% und 50% liegen." };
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
sentenceText: "Umfrage " + r.value + " " + pluralWord(r.value, "Person", "Personen") + " von einer Bevölkerung von " + fmtNum(r.pop, 0) + " um ein zu erhalten " + r.conf + "% Konfidenzniveau mit einem " + fmtNum(r.e, 2) + "% Fehlerspanne."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Benötigte Stichprobe: " + r.value + " Personen";
ctx.legendB.textContent = "Stichprobe als Anteil der Bevölkerung";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Stichprobe als Anteil der Bevölkerung");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Konfidenzniveau", r.conf + "%"],
["Fehlerspanne", fmtNum(r.e, 2) + "%"],
["Unangepasste Größe", String(Math.ceil(r.n0))],
["Benötigte Stichprobengröße", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Die beiden Punkte haben denselben x-Wert, sodass die Linie vertikal ist und die Steigung nicht definiert ist." };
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
sentenceText: "Die Linie durch (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") und (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") hat eine Steigung von " + fmtNum(r.value, 4) + " und die Gleichung " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Steigung: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Gezeigt gegenüber einer Steigung von 10";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Steigung gegenüber 10");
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
if (v.p < 0) return { state: "error", message: "Der Darlehensbetrag darf nicht unter null liegen." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Die Darlehenslaufzeit muss zwischen 1 und 50 Jahren liegen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Der jährliche Zinssatz muss zwischen 0% und 100% liegen." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Aufnahme von " + fmtMoney("USD", r.p) + " zu " + fmtNum(r.r, 2) + "% pro Jahr für " + r.y + " " + pluralWord(r.y, "Jahr", "Jahre") + " kostet " + fmtMoney("USD", r.value) + " pro Monat."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Darlehensbetrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Zinsen: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balken zeigt den Darlehensbetrag als Anteil der gezahlten Summe");
renderTable(ctx.breakBody, [
["Monatsrate", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Darlehensbetrag", fmtMoney("USD", r.p)],
["Gezahlter Gesamtbetrag", fmtMoney("USD", r.total)],
["Gesamtzinsen", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Geben Sie die Einstempelzeit ein am " + label + " als HH:MM, mit Stunden 00 bis 23 und Minuten 00 bis 59." };
if (!pout) return { state: "error", message: "Geben Sie die Ausstempelzeit ein am " + label + " als HH:MM, mit Stunden 00 bis 23 und Minuten 00 bis 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Die unbezahlte Pause muss zwischen 0 und 480 Minuten pro Tag liegen." };
if (rate < 0) return { state: "error", message: "Der Stundenlohnsatz darf nicht unter null liegen." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Die Ausstempelzeit muss nach der Einstempelzeit liegen am " + day.label + ". Schichten, die über Mitternacht laufen, sind hier nicht abgedeckt." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Die Pause ist länger als die Schicht am " + day.label + ". Verkürzen Sie die Pause oder prüfen Sie die Zeiten." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " Stunden"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " Stunden",
sentenceText: "Diese Woche: " + fmtNum(r.totalH, 2) + " Stunden insgesamt, einschließlich " + fmtNum(r.overtime, 2) + " Stunden Überstunden, zu " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Stunden gesamt: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Stunden gegenüber einer 40-Stunden-Woche";
ctx.bar.setAttribute("aria-label", "Balken zeigt Gesamtstunden gegenüber einer 40-Stunden-Woche");
renderTable(ctx.breakBody, r.rows.concat([
["Stunden gesamt", fmtNum(r.totalH, 2)],
["Überstunden", fmtNum(r.overtime, 2)],
["Stundensatz", fmtMoney("USD", r.rate)],
["Gesamtlohn", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Wählen Sie ein gültiges Datum." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Dieses Datum gibt es nicht. Wählen Sie ein echtes Datum." };
if (y < 1900 || y > 2100) return { state: "error", message: "Daten müssen zwischen 1900 und 2100 liegen." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Geben Sie die Zeit als HH:MM ein, mit Stunden 00 bis 23 und Minuten 00 bis 59 — zum Beispiel 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Diese Zeitzone ist diesem Browser nicht bekannt." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Diese Zeitzone ist diesem Browser nicht bekannt." };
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
sentenceText: r.timeRaw + " am " + r.srcDate + " in " + r.fromTz + " ist " + r.value + " am " + r.dstDate + " in " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Zeit in " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Tageszeit in der neuen Zone";
ctx.bar.setAttribute("aria-label", "Balken zeigt die Tageszeit in der neuen Zone");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Zeit in " + r.fromTz, r.timeRaw],
["Zeit in " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Die Standardabweichung darf nicht unter null liegen." };
if (v.s === 0) return { state: "zero", message: "Die Standardabweichung ist null, sodass der z-Wert nicht berechnet werden kann: Die Rechnung teilt durch die Standardabweichung, und das Teilen durch null hat keine Antwort." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Ein Wert von " + fmtNum(r.v, 2) + " mit einem Mittelwert von " + fmtNum(r.m, 2) + " und einer Standardabweichung von " + fmtNum(r.s, 2) + " hat einen z-Wert von " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "z-Wert: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Gezeigt auf einer Skala von -3 bis +3";
ctx.bar.setAttribute("aria-label", "Balken zeigt den z-Wert auf einer Skala von -3 bis +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standardabweichung", fmtNum(r.s, 2)],
["Differenz vom Mittelwert", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Steigung (m)", min: -50, max: 50 },
          { id: "b", label: "Y-Achsenabschnitt (b)", min: -50, max: 50 }
        ], "Geben Sie Steigung und Achsenabschnitt ein, wählen Sie das Ungleichheitszeichen, und der Graph erscheint hier — kein Knopf zu drücken.");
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
        var sideWord = r.above ? "oberhalb" : "unterhalb";
        var tpText = r.tp
          ? "Testen Sie den Punkt (" + r.tp.x + ", " + r.tp.y + "): er ergibt " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", das ist " + (r.tp.sat ? "wahr — also ist die Seite mit (" + r.tp.x + ", " + r.tp.y + ") schattiert." : "falsch — also ist die Seite ohne (" + r.tp.x + ", " + r.tp.y + ") schattiert.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Schattieren Sie " + sideWord + " " + (r.strict ? "gestrichelt" : "durchgezogen") + " Begrenzungslinie y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Schattierte Seite: " + sideWord + " der Linie";
        if (ctx.legendB) ctx.legendB.textContent = "Begrenzung: " + (r.strict ? "gestrichelt (Punkte auf der Linie zählen nicht)" : "durchgezogen (Punkte auf der Linie zählen)");
        renderTable(ctx.breakBody, [
          ["Ungleichung (Ihr Ergebnis)", r.ineq],
          ["Begrenzungslinie", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "gestrichelt, weil das Zeichen strikt ist" : "durchgezogen, weil das Zeichen das Gleichheitszeichen einschließt")],
          ["Schattierte Seite", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " der Linie"],
          ["Testpunkt", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") → " + (r.tp.sat ? "wahr, also ist seine Seite schattiert" : "falsch, also ist die andere Seite schattiert") : "\u2014"],
          ["Steigung (m)", fmtSci(r.m)],
          ["Y-Achsenabschnitt (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Geben Sie oben einen oder mehrere Punkte ein — wie 3,-2 oder mehrere durch Semikolons getrennt, wie 3,-2; 5,4 — und die Spiegelung erscheint hier. Kein Knopf zu drücken." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "“ ist kein Punkt, den dieses Tool lesen kann. Schreiben Sie jeden Punkt als x,y mit Zahlen und trennen Sie mehrere Punkte mit Semikolons." };
        if (!orig.length) return { state: "empty", message: "Geben Sie oben einen oder mehrere Punkte ein — wie 3,-2 — und die Spiegelung erscheint hier." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-Achse" : mode === "y" ? "y-Achse" : "Ursprung";
        var rule = mode === "x" ? "(x, y) → (x, −y): die x-Koordinate bleibt, die y-Koordinate wechselt das Vorzeichen."
          : mode === "y" ? "(x, y) → (−x, y): die y-Koordinate bleibt, die x-Koordinate wechselt das Vorzeichen."
          : "(x, y) → (−x, −y): beide Koordinaten wechseln das Vorzeichen.";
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
          sentenceText: "Gespiegelt an der " + r.modeLabel + ": " + r.value + ". Die Regel ist " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Spiegelachse: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punkte: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") gespiegelt an der " + r.modeLabel,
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
          g2.fillText("grau = Original, grün = gespiegelt", 8, 16);
        }
      }
    };

