ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Het eenmalige bedrag kan niet onder nul liggen." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "De jaren van betalingen moeten tussen 1 en 50 liggen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Het jaarlijkse rentetarief moet tussen 0% en 100% liggen." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Een eenmalig bedrag van " + fmtMoney("USD", r.p) + " tegen " + fmtNum(r.r, 2) + "% per jaar betaald over " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + " geeft " + fmtMoney("USD", r.value) + " per maand."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Eenmalig bedrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Rentedeel: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balk met het eenmalige bedrag als aandeel van het totale inkomen");
renderTable(ctx.breakBody, [
["Maandelijks inkomen", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Eenmalig bedrag", fmtMoney("USD", r.p)],
["Totaal inkomen", fmtMoney("USD", r.total)],
["Rentedeel", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Kies een grondtal uit de lijst: binair, octaal, decimaal of hexadecimaal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "alleen 0 en 1", 8: "alleen 0 tot 7", 10: "alleen 0 tot 9", 16: "alleen 0-9 en A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Dat is geen " + name + " getal: " + name + " cijfers zijn " + digits + "." };
if (val.length > 64) return { state: "error", message: "Dat getal heeft meer dan 64 cijfers. Typ een getal met maximaal 64 cijfers." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " in decimaal = " + r.value.toString(2) + " in binair, " + r.value.toString(8) + " in octaal, " + r.value.toString(16).toUpperCase() + " in hexadecimaal";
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
valid: true, resultText: dd + " in decimaal = " + b + " in binair, " + o + " in octaal, " + h + " in hexadecimaal",
sentenceText: shown + " in " + names[r.frm] + " is " + b + " in binair, " + o + " in octaal en " + h + " in hexadecimaal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Enen in de binaire vorm: " + ones + " van " + b.length + " bits";
ctx.legendB.textContent = "Aandeel van 1-bits in de binaire vorm";
ctx.bar.setAttribute("aria-label", "Balk met het aandeel van 1-bits in de binaire vorm");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Aantal 1-bits", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "De kosten en de hulp kunnen niet onder nul liggen." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "De studiejaren moeten tussen 1 en 10 liggen." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "De financiële hulp is meer dan het jaarlijkse collegegeld plus kosten van levensonderhoud, dus het totaal zou onder nul komen. Controleer het hulpbedrag." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Collegegeld van " + fmtMoney("USD", r.t) + " per jaar en kosten van levensonderhoud van " + fmtMoney("USD", r.l) + " per jaar voor " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + ", min " + fmtMoney("USD", r.a) + " per jaar aan steun, is in totaal " + fmtMoney("USD", r.value) + " in totaal."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Totaal collegegeld: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Totaal levensonderhoud: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Balk met collegegeld als aandeel van collegegeld plus kosten van levensonderhoud");
renderTable(ctx.breakBody, [
["Totaal collegegeld", fmtMoney("USD", r.tt)],
["Totaal kosten van levensonderhoud", fmtMoney("USD", r.lt)],
["Totaal steun", fmtMoney("USD", r.at)],
["Totale kosten", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "De totale verkoop kan niet onder nul liggen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Het commissiepercentage moet tussen 0% en 100% liggen." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Verkoop van " + fmtMoney("USD", r.s) + " tegen een commissiepercentage van " + fmtNum(r.r, 2) + "% verdient " + fmtMoney("USD", r.value) + " aan commissie."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Commissie: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Verkoop: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Balk met de commissie als aandeel van de verkoop");
renderTable(ctx.breakBody, [
["Totale verkoop", fmtMoney("USD", r.s)],
["Commissiepercentage", fmtNum(r.r, 2) + "%"],
["Verdiende commissie", fmtMoney("USD", r.value)],
["Commissie per $1,000 aan verkoop", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Kies een betrouwbaarheidsniveau uit de lijst." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "De steekproefgrootte moet minstens 2 zijn. Een steekproef van één kan geen betrouwbaarheidsinterval geven." };
if (v.n > 1000000) return { state: "error", message: "De steekproefgrootte mag niet meer dan 1,000,000 zijn." };
if (v.s <= 0) return { state: "error", message: "De standaardafwijking moet boven nul liggen." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " tot " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " tot " + fmtNum(r.hi, 4),
sentenceText: "Met " + r.conf + "% zekerheid ligt het werkelijke gemiddelde tussen " + fmtNum(r.lo, 4) + " en " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Foutmarge: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marge als aandeel van het gemiddelde";
ctx.bar.setAttribute("aria-label", "Balk met de foutmarge als aandeel van het gemiddelde");
renderTable(ctx.breakBody, [
["Steekproefgemiddelde", fmtNum(r.m, 4)],
["Standaardfout", fmtNum(r.se, 4)],
["Foutmarge", fmtNum(r.margin, 4)],
["Ondergrens", fmtNum(r.lo, 4)],
["Bovengrens", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Het aantal dobbelstenen moet tussen 1 en 100 liggen." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Het aantal zijden per dobbelsteen moet tussen 2 en 100 liggen." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Veilige willekeurige getallen zijn niet beschikbaar in deze browser, dus er kan geen dobbelsteen worden gegooid." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Totaal " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Totaal " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "dobbelsteen", "dobbelstenen") + " gegooid " + r.rolls.join(" en ") + ", voor een totaal van " + r.total + " van een mogelijke " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Totaal: " + r.total;
ctx.legendB.textContent = "Hoogst mogelijke: " + mx;
ctx.bar.setAttribute("aria-label", "Balk met het totaal tegen het hoogst mogelijke totaal");
var rows = r.rolls.map(function (roll, i) { return ["Dobbelsteen " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Laagst mogelijke", String(r.d)]);
rows.push(["Hoogst mogelijke", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 tot een macht van nul of een negatieve macht is niet gedefinieerd." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Een negatief grondtal met een decimale exponent is geen reëel getal." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Het resultaat is te groot om weer te geven. Probeer een kleiner grondtal of exponent." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " tot de macht " + fmtNum(r.b, 2) + " is " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resultaat: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Weergegeven begrensd op 100";
ctx.bar.setAttribute("aria-label", "Balk met het resultaat, begrensd op 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kwadraat van het grondtal", fmtNum(r.a * r.a, 4)],
["Vierkantswortel van het grondtal", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Geen echt getal"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Het bedrag vandaag kan niet onder nul liggen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Het groeipercentage moet tussen 0% en 100% liggen." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "De jaren moeten tussen 0 en 100 liggen." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Het resultaat is te groot om weer te geven. Probeer een kleiner bedrag, tarief of aantal jaren." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " tegen " + fmtNum(r.r, 2) + "% per jaar gedurende " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + " groeit naar " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Startbedrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Groei: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Balk met het startbedrag als aandeel van de toekomstige waarde");
renderTable(ctx.breakBody, [
["Startbedrag", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Toekomstige waarde", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Elke kasstroom moet een getal zijn. Controleer de stroom die luidt \"" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Typ minstens 2 kasstromen: eerst het geïnvesteerde geld, dan het geld dat terugkomt." };
if (flows[0] >= 0) return { state: "error", message: "De eerste kasstroom is het geïnvesteerde geld, dus voer die in als een negatief getal." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "De kasstromen veranderen nooit van negatief naar positief, dus er bestaat geen intern rendement." };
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
return { state: "error", message: "Er kon geen intern rendement worden gevonden voor deze kasstromen." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "De kasstromen " + joined + " geeft een intern rendement van " + fmtNum(r.value, 4) + "% per jaar."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Intern rendement: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettowinst: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Balk met het rendementspercentage, van 100%");
renderTable(ctx.breakBody, [
["Kasstromen", joined],
["Geld erin", fmtMoney("USD", totalIn)],
["Geld eruit", fmtMoney("USD", totalOut)],
["Nettowinst", fmtMoney("USD", totalIn - totalOut)],
["Intern rendement", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Het getal moet boven nul liggen: geen macht van een positief grondtal kan nul of een negatief getal geven." };
if (v.b <= 0) return { state: "error", message: "Het grondtal moet boven nul liggen." };
if (v.b === 1) return { state: "error", message: "Het grondtal mag niet 1 zijn: 1 tot welke macht dan ook is altijd 1, dus het kan nooit een ander getal geven." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "De logaritme van " + fmtNum(r.x, 2) + " naar grondtal " + fmtNum(r.b, 2) + " is " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logaritmeresultaat: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Weergegeven tegen 10";
ctx.bar.setAttribute("aria-label", "Balk met het logaritmeresultaat tegen 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Natuurlijke logaritme van het getal", fmtNum(Math.log(r.x), 10)],
["Natuurlijke logaritme van het grondtal", fmtNum(Math.log(r.b), 10)],
["Logaritmeresultaat", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "De kosten en de verkoopprijs kunnen niet onder nul liggen." };
if (v.p === 0) return { state: "zero", message: "De verkoopprijs is nul, dus de marge kan niet worden berekend: de som deelt door de verkoopprijs, en delen door nul heeft geen antwoord." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% marge"; },
render: function (ctx, r) {
var sent = "Kosten " + fmtMoney("USD", r.c) + " en prijs " + fmtMoney("USD", r.p) + " geeft een winst van " + fmtMoney("USD", r.profit) + ": een marge van " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " en een opslag van " + fmtNum(r.markup, 2) + "%."
: ". De opslag is niet gedefinieerd als de kostprijs nul is.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% marge",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Kosten: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Winst: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Balk met de kosten als aandeel van de verkoopprijs");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Verkoopprijs", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Niet gedefinieerd (kosten zijn nul)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "De investering moet boven nul liggen." };
if (v.c <= 0) return { state: "error", message: "De jaarlijkse kasstroom moet boven nul liggen, anders verdient de investering zichzelf nooit terug." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "jaar", "jaar") + ", " + months + " " + pluralWord(months, "maand", "maanden");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Een investering van " + fmtMoney("USD", r.i) + " met " + fmtMoney("USD", r.c) + " dat elk jaar terugkomt, verdient zichzelf terug in " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Terugverdientijd: " + r.text;
ctx.legendB.textContent = "Weergegeven tegen 10 jaar";
ctx.bar.setAttribute("aria-label", "Balk met de terugverdientijd tegen 10 jaar");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Jaarlijkse kasstroom", fmtMoney("USD", r.c)],
["Terugverdientijd in jaren", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Kies een land uit de lijst." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "De maandelijkse betaling en het huidige spaargeld kunnen niet onder nul liggen." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "De jaren tot pensionering moeten tussen 1 en 60 liggen." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "De jaarlijkse groei moet tussen 0% en 30% liggen." };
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
sentenceText: "Met een " + info.name + ", waarbij wordt betaald " + fmtMoney(sym, r.m) + " per maand voor " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + " tegen " + fmtNum(r.g, 2) + "% jaarlijkse groei geeft " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Betaald in: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Groei: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Balk met ingelegd geld als aandeel van de geprojecteerde waarde");
renderTable(ctx.breakBody, [
["Maandelijkse betaling", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Totaal ingelegd", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Voorspelde waarde", fmtMoney(sym, r.value)],
["Opmerking voor de " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Het toekomstige bedrag kan niet onder nul liggen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Het kortingspercentage moet tussen 0% en 100% liggen." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "De jaren moeten tussen 0 en 100 liggen." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " in " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + " tegen een disconteringsvoet van " + fmtNum(r.r, 2) + "% per jaar is waard " + fmtMoney("USD", r.value) + " vandaag."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Contante waarde: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Korting: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Balk met de contante waarde als aandeel van het toekomstige bedrag");
renderTable(ctx.breakBody, [
["Toekomstig bedrag", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Contante waarde", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Het eerste getal (a) is nul, dus dit is geen kwadratische vergelijking. Typ een waarde voor a die niet nul is." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Geen reële wortels: de discriminant is " + fmtNum(disc, 4) + ", dat onder nul ligt, dus de vierkantswortel ervan is geen reëel getal en de kromme kruist de x-as nooit." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (herhaalde wortel)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (herhaalde wortel)";
sent = "Voor " + eq + ", de discriminant is 0, dus er is één herhaalde wortel: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Voor " + eq + ", de wortels zijn x = " + fmtNum(r.r1, 4) + " en x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Weergegeven begrensd op 100";
ctx.bar.setAttribute("aria-label", "Balk met de discriminant, begrensd op 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Wortel 1", fmtNum(r.r1, 4)],
["Wortel 2", r.repeated ? "Zelfde wortel (herhaald)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "De bedragen kunnen niet onder nul liggen." };
if (v.c === 0) return { state: "zero", message: "Het geïnvesteerde bedrag is nul, dus het rendement kan niet worden berekend: de som deelt door het geïnvesteerde bedrag, en delen door nul heeft geen antwoord." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investeren van " + fmtMoney("USD", r.c) + " en het ontvangen van " + fmtMoney("USD", r.v) + " is een " + (r.gain >= 0 ? "gain" : "loss") + " van " + fmtMoney("USD", Math.abs(r.gain)) + ", een rendement van " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Ontvangen: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Geïnvesteerd: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Balk met het ontvangen bedrag tegen het grootste van de twee bedragen");
renderTable(ctx.breakBody, [
["Geïnvesteerd bedrag", fmtMoney("USD", r.c)],
["Ontvangen bedrag", fmtMoney("USD", r.v)],
["Winst of verlies", fmtMoney("USD", r.gain)],
["Rendement op investering", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Romeinse cijfers dekken alleen 1 tot 3,999. Typ een getal in dat bereik." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Dat is geen geldig Romeins cijfer op de standaardmanier geschreven. Gebruik de letters I, V, X, L, C, D en M, met de aftrekregel — bijvoorbeeld IV voor 4, niet IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Typ een getal van 1 tot 3,999, of een Romeins cijfer met de letters I, V, X, L, C, D en M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " als getal is " + fmtNum(r.value, 0) + ".";
rows = [["Romeins cijfer", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " in Romeinse cijfers is " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Romeins cijfer", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Getal: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Weergegeven tegen 3,999, het grootste Romeinse cijfer hier";
ctx.bar.setAttribute("aria-label", "Balk met het getal tegen 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Kies een betrouwbaarheidsniveau uit de lijst." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "De populatie moet minstens 10 zijn." };
if (v.pop > 1000000000) return { state: "error", message: "De populatie mag niet meer dan 1,000,000,000 zijn." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "De foutmarge moet tussen 1% en 50% liggen." };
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
sentenceText: "Enquête " + r.value + " " + pluralWord(r.value, "persoon", "personen") + " van een populatie van " + fmtNum(r.pop, 0) + " om een te krijgen " + r.conf + "% betrouwbaarheidsniveau met een " + fmtNum(r.e, 2) + "% foutmarge."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Benodigde steekproef: " + r.value + " personen";
ctx.legendB.textContent = "Steekproef als aandeel van de populatie";
ctx.bar.setAttribute("aria-label", "Balk met de steekproef als aandeel van de populatie");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Betrouwbaarheidsniveau", r.conf + "%"],
["Foutmarge", fmtNum(r.e, 2) + "%"],
["Onaangepaste grootte", String(Math.ceil(r.n0))],
["Benodigde steekproefgrootte", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "De twee punten hebben dezelfde x-waarde, dus de lijn is verticaal en de helling is niet gedefinieerd." };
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
sentenceText: "De lijn door (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") en (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") heeft een helling van " + fmtNum(r.value, 4) + " en de vergelijking " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Helling: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Weergegeven tegen een helling van 10";
ctx.bar.setAttribute("aria-label", "Balk met de helling tegen 10");
renderTable(ctx.breakBody, [
["Punt 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Punt 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Het leenbedrag kan niet onder nul liggen." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "De looptijd moet tussen 1 en 50 jaar liggen." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Het jaarlijkse rentetarief moet tussen 0% en 100% liggen." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Lenen van " + fmtMoney("USD", r.p) + " tegen " + fmtNum(r.r, 2) + "% per jaar gedurende " + r.y + " " + pluralWord(r.y, "jaar", "jaren") + " kost " + fmtMoney("USD", r.value) + " per maand."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Leenbedrag: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Rente: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Balk met het leenbedrag als aandeel van het totaal betaalde");
renderTable(ctx.breakBody, [
["Maandelijkse betaling", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Leenbedrag", fmtMoney("USD", r.p)],
["Totaal betaald", fmtMoney("USD", r.total)],
["Totale rente", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Typ de inkloktijd op " + label + " als UU:MM, met uren 00 tot 23 en minuten 00 tot 59." };
if (!pout) return { state: "error", message: "Typ de uitkloktijd op " + label + " als UU:MM, met uren 00 tot 23 en minuten 00 tot 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "De onbetaalde pauze moet tussen 0 en 480 minuten per dag liggen." };
if (rate < 0) return { state: "error", message: "Het uurtarief kan niet onder nul liggen." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "De uitkloktijd moet na de inkloktijd liggen op " + day.label + ". Diensten die voorbij middernacht lopen, worden hier niet gedekt." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "De pauze is langer dan de dienst op " + day.label + ". Verkort de pauze of controleer de tijden." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " uur"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " uur",
sentenceText: "Deze week: " + fmtNum(r.totalH, 2) + " uur in totaal, inclusief " + fmtNum(r.overtime, 2) + " uur overuren, tegen " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Totaal aantal uren: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Uren tegen een werkweek van 40 uur";
ctx.bar.setAttribute("aria-label", "Balk met totale uren tegen een werkweek van 40 uur");
renderTable(ctx.breakBody, r.rows.concat([
["Totaal aantal uren", fmtNum(r.totalH, 2)],
["Overuren", fmtNum(r.overtime, 2)],
["Uurtarief", fmtMoney("USD", r.rate)],
["Totale beloning", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Kies een geldige datum." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Die datum bestaat niet. Kies een echte datum." };
if (y < 1900 || y > 2100) return { state: "error", message: "Datums moeten tussen 1900 en 2100 liggen." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Typ de tijd als UU:MM, met uren 00 tot 23 en minuten 00 tot 59 — bijvoorbeeld 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Die tijdzone is niet bekend bij deze browser." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Die tijdzone is niet bekend bij deze browser." };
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
sentenceText: r.timeRaw + " op " + r.srcDate + " in " + r.fromTz + " is " + r.value + " op " + r.dstDate + " in " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Tijd in " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Tijd van de dag in de nieuwe zone";
ctx.bar.setAttribute("aria-label", "Balk met de tijd van de dag in de nieuwe zone");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Tijd in " + r.fromTz, r.timeRaw],
["Tijd in " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "De standaardafwijking kan niet onder nul liggen." };
if (v.s === 0) return { state: "zero", message: "De standaardafwijking is nul, dus de z-score kan niet worden berekend: de som deelt door de standaardafwijking, en delen door nul heeft geen antwoord." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Een waarde van " + fmtNum(r.v, 2) + " met een gemiddelde van " + fmtNum(r.m, 2) + " en een standaardafwijking van " + fmtNum(r.s, 2) + " heeft een z-score van " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Weergegeven op een schaal van -3 tot +3";
ctx.bar.setAttribute("aria-label", "Balk met de z-score op een schaal van -3 tot +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standaardafwijking", fmtNum(r.s, 2)],
["Verschil met het gemiddelde", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Helling (m)", min: -50, max: 50 },
          { id: "b", label: "Y-snijpunt (b)", min: -50, max: 50 }
        ], "Typ de helling en het snijpunt, kies het ongelijkheidsteken, en de grafiek verschijnt hier \u2014 geen knop om in te drukken.");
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
        var sideWord = r.above ? "boven" : "onder";
        var tpText = r.tp
          ? "Test het punt (" + r.tp.x + ", " + r.tp.y + "): het geeft " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", wat is " + (r.tp.sat ? "waar \u2014 dus de kant met (" + r.tp.x + ", " + r.tp.y + ") wordt gekleurd." : "onwaar \u2014 dus de kant zonder (" + r.tp.x + ", " + r.tp.y + ") wordt gekleurd.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Kleur " + sideWord + " de " + (r.strict ? "gestreept" : "doorgetrokken") + " grenslijn y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Gekleurde kant: " + sideWord + " de lijn";
        if (ctx.legendB) ctx.legendB.textContent = "Grens: " + (r.strict ? "gestreept (punten op de lijn tellen niet mee)" : "doorgetrokken (punten op de lijn tellen mee)");
        renderTable(ctx.breakBody, [
          ["Ongelijkheid (uw resultaat)", r.ineq],
          ["Grenslijn", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "gestreept, omdat het teken strikt is" : "doorgetrokken, omdat het teken gelijk bevat")],
          ["Gekleurde kant", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " de lijn"],
          ["Testpunt", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "waar, dus zijn kant wordt gekleurd" : "onwaar, dus de andere kant wordt gekleurd") : "\u2014"],
          ["Helling (m)", fmtSci(r.m)],
          ["Y-snijpunt (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Typ hierboven een of meer punten \u2014 zoals 3,-2 of meerdere gescheiden door puntkomma's, zoals 3,-2; 5,4 \u2014 en de spiegeling verschijnt hier. Geen knop om in te drukken." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D is geen punt dat deze tool kan lezen. Schrijf elk punt als x,y met getallen, en scheid meerdere punten met puntkomma's." };
        if (!orig.length) return { state: "empty", message: "Typ hierboven een of meer punten \u2014 zoals 3,-2 \u2014 en de spiegeling verschijnt hier." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): de x-co\u00F6rdinaat blijft, de y-co\u00F6rdinaat klapt van teken om."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): de y-co\u00F6rdinaat blijft, de x-co\u00F6rdinaat klapt van teken om."
          : "(x, y) \u2192 (\u2212x, \u2212y): beide co\u00F6rdinaten klappen van teken om.";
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
          sentenceText: "Gespiegeld in de " + r.modeLabel + ": " + r.value + ". De regel is " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Spiegellijn: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punten: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") gespiegeld in de " + r.modeLabel,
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
          g2.fillText("grijs = origineel, groen = gespiegeld", 8, 16);
        }
      }
    };

