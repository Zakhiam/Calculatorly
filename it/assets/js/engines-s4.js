ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "La somma forfettaria non può essere sotto zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Gli anni di pagamenti devono essere tra 1 e 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Il tasso di interesse annuale deve essere tra 0% e 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Una somma forfettaria di " + fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% all'anno pagato in " + r.y + " " + pluralWord(r.y, "anno", "anni") + " dà " + fmtMoney("USD", r.value) + " al mese."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Somma forfettaria: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Parte di interessi: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra che mostra la somma forfettaria come quota del reddito totale");
renderTable(ctx.breakBody, [
["Reddito mensile", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Somma forfettaria", fmtMoney("USD", r.p)],
["Reddito totale", fmtMoney("USD", r.total)],
["Parte di interessi", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Scegli una base dall'elenco: binario, ottale, decimale o esadecimale." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "Solo 0 e 1", 8: "Solo da 0 a 7", 10: "Solo da 0 a 9", 16: "Solo 0-9 e A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Non è un " + name + " numero: " + name + " cifre sono " + digits + "." };
if (val.length > 64) return { state: "error", message: "Quel numero ha più di 64 cifre. Digita un numero con fino a 64 cifre." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " in decimale = " + r.value.toString(2) + " in binario, " + r.value.toString(8) + " in ottale, " + r.value.toString(16).toUpperCase() + " in esadecimale";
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
valid: true, resultText: dd + " in decimale = " + b + " in binario, " + o + " in ottale, " + h + " in esadecimale",
sentenceText: shown + " in " + names[r.frm] + " è " + b + " in binario, " + o + " in ottale e " + h + " in esadecimale."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Uno nella forma binaria: " + ones + " di " + b.length + " bit";
ctx.legendB.textContent = "Quota di bit 1 nella forma binaria";
ctx.bar.setAttribute("aria-label", "Barra che mostra la quota di bit 1 nella forma binaria");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Numero di bit 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "I costi e gli aiuti non possono essere sotto zero." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Gli anni di studio devono essere tra 1 e 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "L'aiuto finanziario è più della retta annuale più i costi di vita, quindi il totale sarebbe sotto zero. Controlla la cifra degli aiuti." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Retta di " + fmtMoney("USD", r.t) + " all'anno e costi di vita di " + fmtMoney("USD", r.l) + " all'anno per " + r.y + " " + pluralWord(r.y, "anno", "anni") + ", meno " + fmtMoney("USD", r.a) + " all'anno di aiuti, fanno " + fmtMoney("USD", r.value) + " in totale."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Retta totale: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Totale vita: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Barra che mostra la retta come quota di retta più costi di vita");
renderTable(ctx.breakBody, [
["Retta totale", fmtMoney("USD", r.tt)],
["Totale dei costi di vita", fmtMoney("USD", r.lt)],
["Aiuti totali", fmtMoney("USD", r.at)],
["Costo totale", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Le vendite totali non possono essere sotto zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La percentuale di provvigione deve essere tra 0% e 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Vendite di " + fmtMoney("USD", r.s) + " a una percentuale di provvigione del " + fmtNum(r.r, 2) + "% guadagnano " + fmtMoney("USD", r.value) + " in provvigione."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provvigione: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vendite: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Barra che mostra la provvigione come quota delle vendite");
renderTable(ctx.breakBody, [
["Vendite totali", fmtMoney("USD", r.s)],
["Percentuale di provvigione", fmtNum(r.r, 2) + "%"],
["Provvigione guadagnata", fmtMoney("USD", r.value)],
["Provvigione per $1,000 di vendite", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Scegli un livello di confidenza dall'elenco." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "La dimensione del campione deve essere almeno 2. Un campione di uno non può dare un intervallo di confidenza." };
if (v.n > 1000000) return { state: "error", message: "La dimensione del campione deve essere al massimo 1,000,000." };
if (v.s <= 0) return { state: "error", message: "La deviazione standard deve essere sopra zero." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return "da " + fmtNum(r.lo, 4) + " a " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " a " + fmtNum(r.hi, 4),
sentenceText: "Con " + r.conf + "% di confidenza, la vera media sta tra " + fmtNum(r.lo, 4) + " e " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margine di errore: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margine come quota della media";
ctx.bar.setAttribute("aria-label", "Barra che mostra il margine di errore come quota della media");
renderTable(ctx.breakBody, [
["Media del campione", fmtNum(r.m, 4)],
["Errore standard", fmtNum(r.se, 4)],
["Margine di errore", fmtNum(r.margin, 4)],
["Limite inferiore", fmtNum(r.lo, 4)],
["Limite superiore", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Il numero di dadi deve essere tra 1 e 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "I lati per dado devono essere tra 2 e 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "I numeri casuali sicuri non sono disponibili in questo browser, quindi non si possono tirare dadi." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Totale " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Totale " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " tirati " + r.rolls.join(" e ") + ", per un totale di " + r.total + " su un possibile " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Totale: " + r.total;
ctx.legendB.textContent = "Il più alto possibile: " + mx;
ctx.bar.setAttribute("aria-label", "Barra che mostra il totale contro il totale più alto possibile");
var rows = r.rolls.map(function (roll, i) { return ["Dado " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Il più basso possibile", String(r.d)]);
rows.push(["Il più alto possibile", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 elevato a una potenza zero o negativa non è definito." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Una base negativa con un esponente decimale non è un numero reale." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Il risultato è troppo grande da mostrare. Prova una base o un esponente più piccoli." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " elevato alla potenza " + fmtNum(r.b, 2) + " è " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Risultato: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrato con tetto a 100";
ctx.bar.setAttribute("aria-label", "Barra che mostra il risultato, con tetto a 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Quadrato della base", fmtNum(r.a * r.a, 4)],
["Radice quadrata della base", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Non è un numero reale"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "L'importo di oggi non può essere sotto zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Il tasso di crescita deve essere tra 0% e 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Gli anni devono essere tra 0 e 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Il risultato è troppo grande da mostrare. Prova un importo, un tasso o un numero di anni più piccoli." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% all'anno per " + r.y + " " + pluralWord(r.y, "anno", "anni") + " cresce a " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Importo iniziale: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Crescita: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo iniziale come quota del valore futuro");
renderTable(ctx.breakBody, [
["Importo iniziale", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Valore futuro", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Ogni flusso di cassa deve essere un numero. Controlla il flusso che dice “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Digita almeno 2 flussi di cassa: prima il denaro investito, poi il denaro che torna." };
if (flows[0] >= 0) return { state: "error", message: "Il primo flusso di cassa è il denaro investito, quindi inseriscilo come un numero negativo." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "I flussi di cassa non passano mai da negativi a positivi, quindi non esiste un tasso interno di rendimento." };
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
return { state: "error", message: "Non è stato possibile trovare un tasso interno di rendimento per questi flussi di cassa." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "I flussi di cassa " + joined + " danno un tasso interno di rendimento del " + fmtNum(r.value, 4) + "% all'anno."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tasso interno di rendimento: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Guadagno netto: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Barra che mostra il tasso di rendimento, su 100%");
renderTable(ctx.breakBody, [
["Flussi di cassa", joined],
["Denaro in entrata", fmtMoney("USD", totalIn)],
["Denaro in uscita", fmtMoney("USD", totalOut)],
["Guadagno netto", fmtMoney("USD", totalIn - totalOut)],
["Tasso interno di rendimento", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Il numero deve essere sopra zero: nessuna potenza di una base positiva può dare zero o un numero negativo." };
if (v.b <= 0) return { state: "error", message: "La base deve essere sopra zero." };
if (v.b === 1) return { state: "error", message: "La base non deve essere 1: 1 elevato a qualsiasi potenza è sempre 1, quindi non può mai dare nessun altro numero." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Il logaritmo di " + fmtNum(r.x, 2) + " alla base " + fmtNum(r.b, 2) + " è " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Risultato del logaritmo: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Mostrato contro 10";
ctx.bar.setAttribute("aria-label", "Barra che mostra il risultato del logaritmo contro 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logaritmo naturale del numero", fmtNum(Math.log(r.x), 10)],
["Logaritmo naturale della base", fmtNum(Math.log(r.b), 10)],
["Risultato del logaritmo", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Il costo e il prezzo di vendita non possono essere sotto zero." };
if (v.p === 0) return { state: "zero", message: "Il prezzo di vendita è zero, quindi il margine non può essere calcolato: il calcolo divide per il prezzo di vendita, e dividere per zero non ha risposta." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% di margine"; },
render: function (ctx, r) {
var sent = "Costo " + fmtMoney("USD", r.c) + " e prezzo " + fmtMoney("USD", r.p) + " danno un profitto di " + fmtMoney("USD", r.profit) + ": un margine di " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " e un ricarico di " + fmtNum(r.markup, 2) + "%."
: ". Il ricarico non è definito quando il costo è zero.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% di margine",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Costo: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Profitto: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Barra che mostra il costo come quota del prezzo di vendita");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Prezzo di vendita", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Non definito (il costo è zero)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "L'investimento deve essere sopra zero." };
if (v.c <= 0) return { state: "error", message: "Il flusso di cassa annuale deve essere sopra zero, o l'investimento non si ripaga mai." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "anno", "anni") + ", " + months + " " + pluralWord(months, "mese", "mesi");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Un investimento di " + fmtMoney("USD", r.i) + " con " + fmtMoney("USD", r.c) + " che torna ogni anno si ripaga in " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Tempo di rimborso: " + r.text;
ctx.legendB.textContent = "Mostrato contro 10 anni";
ctx.bar.setAttribute("aria-label", "Barra che mostra il tempo di rimborso contro 10 anni");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Flusso di cassa annuale", fmtMoney("USD", r.c)],
["Rimborso in anni", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Scegli un paese dall'elenco." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "La rata mensile e i risparmi attuali non possono essere sotto zero." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Gli anni fino alla pensione devono essere tra 1 e 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "La crescita annuale deve essere tra 0% e 30%." };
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
sentenceText: "Con un " + info.name + ", pagando " + fmtMoney(sym, r.m) + " al mese per " + r.y + " " + pluralWord(r.y, "anno", "anni") + " a " + fmtNum(r.g, 2) + "% di crescita annuale dà " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Versato: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Crescita: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Barra che mostra il denaro versato come quota del valore previsto");
renderTable(ctx.breakBody, [
["Rata mensile", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Totale versato", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Valore previsto", fmtMoney(sym, r.value)],
["Nota per il " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "L'importo futuro non può essere sotto zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Il tasso di sconto deve essere tra 0% e 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Gli anni devono essere tra 0 e 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " in " + r.y + " " + pluralWord(r.y, "anno", "anni") + " a un tasso di sconto del " + fmtNum(r.r, 2) + "% all'anno vale " + fmtMoney("USD", r.value) + " oggi."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Valore attuale: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Sconto: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Barra che mostra il valore attuale come quota dell'importo futuro");
renderTable(ctx.breakBody, [
["Importo futuro", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Valore attuale", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Il primo numero (a) è zero, quindi questa non è un'equazione quadratica. Digita un valore di a che non sia zero." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Nessuna radice reale: il discriminante è " + fmtNum(disc, 4) + ", che è sotto zero, quindi la sua radice quadrata non è un numero reale e la curva non attraversa mai l'asse x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (radice ripetuta)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (radice ripetuta)";
sent = "Per " + eq + ", il discriminante è 0, quindi c'è una radice ripetuta: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Per " + eq + ", le radici sono x = " + fmtNum(r.r1, 4) + " e x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminante: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Mostrato con tetto a 100";
ctx.bar.setAttribute("aria-label", "Barra che mostra il discriminante, con tetto a 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Radice 1", fmtNum(r.r1, 4)],
["Radice 2", r.repeated ? "Stessa radice (ripetuta)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Gli importi non possono essere sotto zero." };
if (v.c === 0) return { state: "zero", message: "L'importo investito è zero, quindi il rendimento non può essere calcolato: il calcolo divide per l'importo investito, e dividere per zero non ha risposta." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investendo " + fmtMoney("USD", r.c) + " e ricevendo " + fmtMoney("USD", r.v) + " è un " + (r.gain >= 0 ? "gain" : "loss") + " di " + fmtMoney("USD", Math.abs(r.gain)) + ", un rendimento di " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Ricevuto: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investiti: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo ricevuto contro il maggiore dei due importi");
renderTable(ctx.breakBody, [
["Importo investito", fmtMoney("USD", r.c)],
["Importo ricevuto", fmtMoney("USD", r.v)],
["Guadagno o perdita", fmtMoney("USD", r.gain)],
["Rendimento sull'investimento", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "I numeri romani coprono solo da 1 a 3,999. Digita un numero in quell'intervallo." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Non è un numero romano valido scritto nel modo standard. Usa le lettere I, V, X, L, C, D e M, con la regola della sottrazione — per esempio, IV per 4, non IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Digita un numero da 1 a 3,999, o un numero romano usando le lettere I, V, X, L, C, D e M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " come numero è " + fmtNum(r.value, 0) + ".";
rows = [["Numero romano", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " in numeri romani è " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Numero romano", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Numero: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Mostrato contro 3,999, il più grande numero romano qui";
ctx.bar.setAttribute("aria-label", "Barra che mostra il numero contro 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Scegli un livello di confidenza dall'elenco." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "La popolazione deve essere almeno 10." };
if (v.pop > 1000000000) return { state: "error", message: "La popolazione deve essere al massimo 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Il margine di errore deve essere tra 1% e 50%." };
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
sentenceText: "Sondaggio " + r.value + " " + pluralWord(r.value, "persona", "persone") + " su una popolazione di " + fmtNum(r.pop, 0) + " per ottenere un " + r.conf + "% di livello di confidenza con un " + fmtNum(r.e, 2) + "% di margine di errore."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Campione necessario: " + r.value + " persone";
ctx.legendB.textContent = "Campione come quota della popolazione";
ctx.bar.setAttribute("aria-label", "Barra che mostra il campione come quota della popolazione");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Livello di confidenza", r.conf + "%"],
["Margine di errore", fmtNum(r.e, 2) + "%"],
["Misura non aggiustata", String(Math.ceil(r.n0))],
["Dimensione del campione necessaria", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "I due punti hanno lo stesso valore x, quindi la retta è verticale e la pendenza non è definita." };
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
sentenceText: "La retta attraverso (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") e (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") ha una pendenza di " + fmtNum(r.value, 4) + " e l'equazione " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Pendenza: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrato contro una pendenza di 10";
ctx.bar.setAttribute("aria-label", "Barra che mostra la pendenza contro 10");
renderTable(ctx.breakBody, [
["Punto 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Punto 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "L'importo del prestito non può essere sotto zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "La durata del prestito deve essere tra 1 e 50 anni." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Il tasso di interesse annuale deve essere tra 0% e 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Prendere in prestito " + fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% all'anno per " + r.y + " " + pluralWord(r.y, "anno", "anni") + " costi " + fmtMoney("USD", r.value) + " al mese."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Importo del prestito: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Interessi: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra che mostra l'importo del prestito come quota del totale pagato");
renderTable(ctx.breakBody, [
["Rata mensile", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Importo del prestito", fmtMoney("USD", r.p)],
["Totale pagato", fmtMoney("USD", r.total)],
["Interessi totali", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Digita l'orario di entrata il " + label + " come HH:MM, con ore da 00 a 23 e minuti da 00 a 59." };
if (!pout) return { state: "error", message: "Digita l'orario di uscita il " + label + " come HH:MM, con ore da 00 a 23 e minuti da 00 a 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "La pausa non retribuita deve essere tra 0 e 480 minuti al giorno." };
if (rate < 0) return { state: "error", message: "La tariffa oraria non può essere sotto zero." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "L'orario di uscita deve essere dopo l'orario di entrata il " + day.label + ". I turni che passano la mezzanotte non sono coperti qui." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "La pausa è più lunga del turno il " + day.label + ". Accorcia la pausa o controlla gli orari." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " ore"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " ore",
sentenceText: "Questa settimana: " + fmtNum(r.totalH, 2) + " ore in totale, incluse " + fmtNum(r.overtime, 2) + " ore di straordinario, a " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Ore totali: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Ore contro una settimana di 40 ore";
ctx.bar.setAttribute("aria-label", "Barra che mostra le ore totali contro una settimana di 40 ore");
renderTable(ctx.breakBody, r.rows.concat([
["Ore totali", fmtNum(r.totalH, 2)],
["Ore di straordinario", fmtNum(r.overtime, 2)],
["Tariffa oraria", fmtMoney("USD", r.rate)],
["Retribuzione totale", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Scegli una data valida." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Quella data non esiste. Scegli una data reale." };
if (y < 1900 || y > 2100) return { state: "error", message: "Le date devono essere tra il 1900 e il 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Digita l'ora come HH:MM, con ore da 00 a 23 e minuti da 00 a 59 — per esempio, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Quel fuso orario non è noto a questo browser." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Quel fuso orario non è noto a questo browser." };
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
sentenceText: r.timeRaw + " il " + r.srcDate + " in " + r.fromTz + " è " + r.value + " il " + r.dstDate + " in " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Ora in " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Ora del giorno nella nuova zona";
ctx.bar.setAttribute("aria-label", "Barra che mostra l'ora del giorno nella nuova zona");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Ora in " + r.fromTz, r.timeRaw],
["Ora in " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "La deviazione standard non può essere sotto zero." };
if (v.s === 0) return { state: "zero", message: "La deviazione standard è zero, quindi il punteggio z non può essere calcolato: il calcolo divide per la deviazione standard, e dividere per zero non ha risposta." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Un valore di " + fmtNum(r.v, 2) + " con una media di " + fmtNum(r.m, 2) + " e una deviazione standard di " + fmtNum(r.s, 2) + " ha un punteggio z di " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Punteggio z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrato su una scala da -3 a +3";
ctx.bar.setAttribute("aria-label", "Barra che mostra il punteggio z su una scala da -3 a +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Deviazione standard", fmtNum(r.s, 2)],
["Differenza dalla media", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Pendenza (m)", min: -50, max: 50 },
          { id: "b", label: "Intercetta y (b)", min: -50, max: 50 }
        ], "Digita la pendenza e l’intercetta, scegli il segno della disuguaglianza, e il grafico appare qui — nessun pulsante da premere.");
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
        var sideWord = r.above ? "sopra" : "sotto";
        var tpText = r.tp
          ? "Testa il punto (" + r.tp.x + ", " + r.tp.y + "): dà " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", che è " + (r.tp.sat ? "vero — quindi il lato che contiene (" + r.tp.x + ", " + r.tp.y + ") è ombreggiato." : "falso — quindi il lato senza (" + r.tp.x + ", " + r.tp.y + ") è ombreggiato.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Ombreggia " + sideWord + " " + (r.strict ? "tratteggiata" : "continua") + " linea di confine y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Lato ombreggiato: " + sideWord + " la linea";
        if (ctx.legendB) ctx.legendB.textContent = "Confine: " + (r.strict ? "tratteggiata (i punti sulla linea non contano)" : "continua (i punti sulla linea contano)");
        renderTable(ctx.breakBody, [
          ["Disuguaglianza (il tuo risultato)", r.ineq],
          ["Linea di confine", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "tratteggiata, perché il segno è stretto" : "continua, perché il segno include l’uguale")],
          ["Lato ombreggiato", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " la linea"],
          ["Punto di test", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") → " + (r.tp.sat ? "vero, quindi il suo lato è ombreggiato" : "falso, quindi l’altro lato è ombreggiato") : "\u2014"],
          ["Pendenza (m)", fmtSci(r.m)],
          ["Intercetta y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Digita uno o più punti sopra — come 3,-2 o diversi separati da punti e virgola, come 3,-2; 5,4 — e la riflessione appare qui. Nessun pulsante da premere." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "» non è un punto che questo strumento può leggere. Scrivi ogni punto come x,y con numeri, e separa diversi punti con punti e virgola." };
        if (!orig.length) return { state: "empty", message: "Digita uno o più punti sopra — come 3,-2 — e la riflessione appare qui." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "asse x" : mode === "y" ? "asse y" : "origine";
        var rule = mode === "x" ? "(x, y) → (x, −y): la coordinata x resta, la coordinata y cambia segno."
          : mode === "y" ? "(x, y) → (−x, y): la coordinata y resta, la coordinata x cambia segno."
          : "(x, y) → (−x, −y): entrambe le coordinate cambiano segno.";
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
          sentenceText: "Riflesso nell’ " + r.modeLabel + ": " + r.value + ". La regola è " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Linea specchio: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punti: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") riflesso nell’ " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Regola", r.rule]);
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
          g2.fillText("grigio = originale, verde = riflesso", 8, 16);
        }
      }
    };

