ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Jednorázová částka nemůže být nižší než nula." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Roky splátek musí být 1 až 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Roční úroková sazba musí být 0% až 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Jednorázová částka ve výši " + fmtMoney("USD", r.p) + " v " + fmtNum(r.r, 2) + "% ročně vyplácených po dobu " + r.y + " " + pluralWord(r.y, "rok", "let") + " dává " + fmtMoney("USD", r.value) + " měsíčně."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Jednorázová částka: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Úroková část: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující jednorázovou částku jako podíl z celkového příjmu");
renderTable(ctx.breakBody, [
["Měsíční příjem", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Jednorázová částka", fmtMoney("USD", r.p)],
["Celkový příjem", fmtMoney("USD", r.total)],
["Úroková část", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Vyberte základ ze seznamu: binární, osmičkový, desítkový nebo šestnáctkový." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "Pouze 0 a 1", 8: "Pouze 0 až 7", 10: "Pouze 0 až 9", 16: "Pouze 0-9 a A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "To není " + name + " číslo: " + name + " číslic je " + digits + "." };
if (val.length > 64) return { state: "error", message: "Toto číslo má více než 64 číslic. Zadejte číslo s nejvýše 64 číslicemi." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " v desítkové soustavě = " + r.value.toString(2) + " v binární soustavě, " + r.value.toString(8) + " v osmičkové soustavě, " + r.value.toString(16).toUpperCase() + " v šestnáctkové soustavě";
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
valid: true, resultText: dd + " v desítkové soustavě = " + b + " v binární soustavě, " + o + " v osmičkové soustavě, " + h + " v šestnáctkové soustavě",
sentenceText: shown + " v " + names[r.frm] + " je " + b + " v binární soustavě, " + o + " v osmičkové soustavě a " + h + " v šestnáctkové soustavě."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Jedničky v binárním tvaru: " + ones + " z " + b.length + " bitů";
ctx.legendB.textContent = "Podíl bitů 1 v binárním tvaru";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující podíl bitů 1 v binárním tvaru");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Počet bitů 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Náklady a podpora nemohou být nižší než nula." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Roky studia musí být 1 až 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Finanční podpora je vyšší než roční školné plus životní náklady, takže celek by byl nižší než nula. Zkontrolujte výši podpory." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Školné ve výši " + fmtMoney("USD", r.t) + " ročně a životní náklady ve výši " + fmtMoney("USD", r.l) + " ročně za " + r.y + " " + pluralWord(r.y, "rok", "let") + ", minus " + fmtMoney("USD", r.a) + " ročně podpory, celkem " + fmtMoney("USD", r.value) + " celkem."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Školné celkem: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Životní náklady celkem: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující školné jako podíl ze školného plus životních nákladů");
renderTable(ctx.breakBody, [
["Školné celkem", fmtMoney("USD", r.tt)],
["Celkové životní náklady", fmtMoney("USD", r.lt)],
["Celková podpora", fmtMoney("USD", r.at)],
["Celkové náklady", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Celkové tržby nemohou být nižší než nula." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Sazba provize musí být 0% až 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Prodej " + fmtMoney("USD", r.s) + " při sazbě provize ve výši " + fmtNum(r.r, 2) + "% vydělá " + fmtMoney("USD", r.value) + " na provizích."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provize: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Prodej: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující provizi jako podíl z prodeje");
renderTable(ctx.breakBody, [
["Celkové tržby", fmtMoney("USD", r.s)],
["Sazba provize", fmtNum(r.r, 2) + "%"],
["Získaná provize", fmtMoney("USD", r.value)],
["Provize za $1,000 prodeje", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Vyberte úroveň spolehlivosti ze seznamu." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Velikost vzorku musí být alespoň 2. Vzorek o jednom nemůže dát interval spolehlivosti." };
if (v.n > 1000000) return { state: "error", message: "Velikost vzorku nesmí být více než 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Směrodatná odchylka musí být větší než nula." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " do " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " do " + fmtNum(r.hi, 4),
sentenceText: "S " + r.conf + "% spolehlivosti, skutečný průměr leží mezi " + fmtNum(r.lo, 4) + " a " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Chybová marže: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marže jako podíl z průměru";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující chybovou marži jako podíl z průměru");
renderTable(ctx.breakBody, [
["Průměr vzorku", fmtNum(r.m, 4)],
["Standardní chyba", fmtNum(r.se, 4)],
["Chybová marže", fmtNum(r.margin, 4)],
["Dolní mez", fmtNum(r.lo, 4)],
["Horní mez", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Počet kostek musí být 1 až 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Počet stran kostky musí být 2 až 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "V tomto prohlížeči nejsou k dispozici bezpečná náhodná čísla, takže nelze hodit kostkou." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Celkem " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Celkem " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "kostka", "kostky") + " hozeno " + r.rolls.join(" a ") + ", celkem " + r.total + " z možných " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Celkem: " + r.total;
ctx.legendB.textContent = "Nejvyšší možná: " + mx;
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celek vůči nejvyššímu možnému celku");
var rows = r.rolls.map(function (roll, i) { return ["Kostka " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Nejnižší možná", String(r.d)]);
rows.push(["Nejvyšší možná", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 umocněná na nulu nebo zápornou mocninu není definována." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Záporný základ s desetinným exponentem není reálné číslo." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Výsledek je příliš velký na zobrazení. Zkuste menší základ nebo exponent." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " umocněno na " + fmtNum(r.b, 2) + " je " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Výsledek: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Zobrazeno s omezením na 100";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující výsledek, omezený na 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Druhá mocnina základu", fmtNum(r.a * r.a, 4)],
["Druhá odmocnina základu", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Není reálné číslo"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Dnešní částka nemůže být nižší než nula." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Míra růstu musí být 0% až 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Roky musí být 0 až 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Výsledek je příliš velký na zobrazení. Zkuste menší částku, sazbu nebo počet let." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " v " + fmtNum(r.r, 2) + "% ročně po dobu " + r.y + " " + pluralWord(r.y, "rok", "let") + " vzroste na " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Výchozí částka: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Růst: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující výchozí částku jako podíl z budoucí hodnoty");
renderTable(ctx.breakBody, [
["Výchozí částka", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Budoucí hodnota", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Každý peněžní tok musí být číslo. Zkontrolujte tok, který zní „" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Zadejte alespoň 2 peněžní toky: nejprve investované peníze, pak peníze, které se vracejí." };
if (flows[0] >= 0) return { state: "error", message: "První peněžní tok je investovaná částka, zadejte jej proto jako záporné číslo." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Peněžní toky se nikdy nemění ze záporných na kladné, takže žádné vnitřní výnosové procento neexistuje." };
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
return { state: "error", message: "Pro tyto peněžní toky nebylo nalezeno žádné vnitřní výnosové procento." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Peněžní toky " + joined + " dávají vnitřní výnosové procento ve výši " + fmtNum(r.value, 4) + "% ročně."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Vnitřní výnosové procento: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Čistý zisk: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující míru návratnosti, ze 100%");
renderTable(ctx.breakBody, [
["Peněžní toky", joined],
["Příjem peněz", fmtMoney("USD", totalIn)],
["Výdaj peněz", fmtMoney("USD", totalOut)],
["Čistý zisk", fmtMoney("USD", totalIn - totalOut)],
["Vnitřní výnosové procento", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Číslo musí být větší než nula: žádná mocnina kladného základu nemůže dát nulu ani záporné číslo." };
if (v.b <= 0) return { state: "error", message: "Základ musí být větší než nula." };
if (v.b === 1) return { state: "error", message: "Základ nesmí být 1: 1 umocněná na jakoukoli mocninu je vždy 1, takže nikdy nemůže dát jiné číslo." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritmus " + fmtNum(r.x, 2) + " na základ " + fmtNum(r.b, 2) + " je " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Výsledek logaritmu: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Zobrazeno vůči 10";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující výsledek logaritmu vůči 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Přirozený logaritmus čísla", fmtNum(Math.log(r.x), 10)],
["Přirozený logaritmus základu", fmtNum(Math.log(r.b), 10)],
["Výsledek logaritmu", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Náklady a prodejní cena nemohou být nižší než nula." };
if (v.p === 0) return { state: "zero", message: "Prodejní cena je nula, takže marži nelze vypočítat: součet se dělí prodejní cenou a dělení nulou nemá odpověď." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% marže"; },
render: function (ctx, r) {
var sent = "Náklady " + fmtMoney("USD", r.c) + " a cena " + fmtMoney("USD", r.p) + " přinesou zisk ve výši " + fmtMoney("USD", r.profit) + ": marže " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " a marži ve výši " + fmtNum(r.markup, 2) + "%."
: ". Marže není definována, když je cena nula.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% marže",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Náklady: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Zisk: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující náklady jako podíl z prodejní ceny");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Prodejní cena", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Není definováno (náklady jsou nula)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Investice musí být větší než nula." };
if (v.c <= 0) return { state: "error", message: "Roční peněžní tok musí být větší než nula, jinak se investice nikdy nevrátí." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + (whole === 1 ? "rok" : (whole >= 2 && whole <= 4 ? "roky" : "let")) + ", " + months + " " + (months === 1 ? "měsíc" : (months >= 2 && months <= 4 ? "měsíce" : "měsíců"));
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Investice ve výši " + fmtMoney("USD", r.i) + " s " + fmtMoney("USD", r.c) + " se každoročně vrátí za " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Doba návratnosti: " + r.text;
ctx.legendB.textContent = "Zobrazeno vůči 10 letům";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující dobu návratnosti vůči 10 letům");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Roční peněžní tok", fmtMoney("USD", r.c)],
["Návratnost v letech", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Vyberte zemi ze seznamu." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Měsíční splátka a aktuální úspory nemohou být nižší než nula." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Roky do důchodu musí být 1 až 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Roční růst musí být 0% až 30%." };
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
sentenceText: "S " + info.name + ", placení " + fmtMoney(sym, r.m) + " měsíčně za " + r.y + " " + pluralWord(r.y, "rok", "let") + " v " + fmtNum(r.g, 2) + "% roční růst dává " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Vloženo: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Růst: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující vložené peníze jako podíl předpokládané hodnoty");
renderTable(ctx.breakBody, [
["Měsíční splátka", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Celkem vloženo", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Předpokládaná hodnota", fmtMoney(sym, r.value)],
["Poznámka pro " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Budoucí částka nemůže být nižší než nula." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Diskontní sazba musí být 0% až 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Roky musí být 0 až 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " v " + r.y + " " + pluralWord(r.y, "rok", "let") + " při diskontní sazbě ve výši " + fmtNum(r.r, 2) + "% ročně má hodnotu " + fmtMoney("USD", r.value) + " dnes."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Současná hodnota: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Sleva: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující současnou hodnotu jako podíl z budoucí částky");
renderTable(ctx.breakBody, [
["Budoucí částka", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Současná hodnota", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "První číslo (a) je nula, takže toto není kvadratická rovnice. Zadejte hodnotu a, která není nula." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Žádné reálné kořeny: diskriminant je " + fmtNum(disc, 4) + ", což je pod nulou, takže jeho druhá odmocnina není reálné číslo a křivka nikdy neprotne osu x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (opakovaný kořen)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (opakovaný kořen)";
sent = "Pro " + eq + ", diskriminant je 0, takže existuje jeden opakovaný kořen: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Pro " + eq + ", kořeny jsou x = " + fmtNum(r.r1, 4) + " a x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Zobrazeno s omezením na 100";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující diskriminant, omezený na 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Kořen 1", fmtNum(r.r1, 4)],
["Kořen 2", r.repeated ? "Stejný kořen (opakovaný)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Částky nemohou být nižší než nula." };
if (v.c === 0) return { state: "zero", message: "Investovaná částka je nula, takže návratnost nelze vypočítat: součet se dělí investovanou částkou a dělení nulou nemá odpověď." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investování " + fmtMoney("USD", r.c) + " a obdržení " + fmtMoney("USD", r.v) + " je " + (r.gain >= 0 ? "gain" : "loss") + " z " + fmtMoney("USD", Math.abs(r.gain)) + ", návratnost " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Obdrženo: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investováno: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující obdrženou částku vůči větší ze dvou částek");
renderTable(ctx.breakBody, [
["Investovaná částka", fmtMoney("USD", r.c)],
["Obdržená částka", fmtMoney("USD", r.v)],
["Zisk nebo ztráta", fmtMoney("USD", r.gain)],
["Návratnost investice", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Římské číslice pokrývají pouze 1 až 3,999. Zadejte číslo v tomto rozmezí." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "To není platná římská číslice zapsaná standardním způsobem. Použijte písmena I, V, X, L, C, D a M s pravidlem odčítání — například IV pro 4, ne IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Zadejte číslo od 1 do 3,999 nebo římskou číslici s použitím písmen I, V, X, L, C, D a M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " jako číslo je " + fmtNum(r.value, 0) + ".";
rows = [["Římská číslice", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " v římských číslicích je " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Římská číslice", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Číslo: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Zobrazeno vůči 3,999, největší římské číslici zde";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující číslo vůči 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Vyberte úroveň spolehlivosti ze seznamu." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populace musí být alespoň 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populace nesmí být více než 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Chybová marže musí být 1% až 50%." };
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
sentenceText: "Průzkum " + r.value + " " + pluralWord(r.value, "osoba", "osob") + " z populace o velikosti " + fmtNum(r.pop, 0) + " k získání " + r.conf + "% úroveň spolehlivosti s " + fmtNum(r.e, 2) + "% chybová marže."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Potřebný vzorek: " + r.value + " lidí";
ctx.legendB.textContent = "Vzorek jako podíl z populace";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující vzorek jako podíl z populace");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Úroveň spolehlivosti", r.conf + "%"],
["Chybová marže", fmtNum(r.e, 2) + "%"],
["Neupravená velikost", String(Math.ceil(r.n0))],
["Potřebná velikost vzorku", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Dva body mají stejnou hodnotu x, takže přímka je svislá a sklon není definován." };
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
sentenceText: "Přímka procházející (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") a (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") má sklon " + fmtNum(r.value, 4) + " a rovnice " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Sklon: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Zobrazeno vůči sklonu 10";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující sklon vůči 10");
renderTable(ctx.breakBody, [
["Bod 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Bod 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Výše půjčky nemůže být nižší než nula." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Doba půjčky musí být 1 až 50 let." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Roční úroková sazba musí být 0% až 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Půjčka " + fmtMoney("USD", r.p) + " v " + fmtNum(r.r, 2) + "% ročně po dobu " + r.y + " " + pluralWord(r.y, "rok", "let") + " stojí " + fmtMoney("USD", r.value) + " měsíčně."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Výše půjčky: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Úrok: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující výši půjčky jako podíl z celkové zaplacené částky");
renderTable(ctx.breakBody, [
["Měsíční splátka", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Výše půjčky", fmtMoney("USD", r.p)],
["Celkem zaplaceno", fmtMoney("USD", r.total)],
["Celkové úroky", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Zadejte čas příchodu dne " + label + " ve formátu HH:MM, hodiny 00 až 23 a minuty 00 až 59." };
if (!pout) return { state: "error", message: "Zadejte čas odchodu dne " + label + " ve formátu HH:MM, hodiny 00 až 23 a minuty 00 až 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Neplacená přestávka musí být 0 až 480 minut denně." };
if (rate < 0) return { state: "error", message: "Hodinová mzdová sazba nemůže být nižší než nula." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Čas odchodu musí být po čase příchodu dne " + day.label + ". Směny přesahující půlnoc zde nejsou pokryty." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Přestávka je delší než směna dne " + day.label + ". Zkraťte přestávku nebo zkontrolujte časy." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " hodin"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " hodin",
sentenceText: "Tento týden: " + fmtNum(r.totalH, 2) + " hodin celkem, včetně " + fmtNum(r.overtime, 2) + " hodin přesčasů, při " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Celkový počet hodin: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Hodiny vůči 40hodinovému týdnu";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující celkové hodiny vůči 40hodinovému týdnu");
renderTable(ctx.breakBody, r.rows.concat([
["Celkový počet hodin", fmtNum(r.totalH, 2)],
["Hodiny přesčasů", fmtNum(r.overtime, 2)],
["Hodinová sazba", fmtMoney("USD", r.rate)],
["Celková mzda", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Vyberte platné datum." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Toto datum neexistuje. Vyberte skutečné datum." };
if (y < 1900 || y > 2100) return { state: "error", message: "Data musí být mezi 1900 a 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Zadejte čas ve formátu HH:MM, hodiny 00 až 23 a minuty 00 až 59 — například 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Toto časové pásmo není tomuto prohlížeči známo." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Toto časové pásmo není tomuto prohlížeči známo." };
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
sentenceText: r.timeRaw + " dne " + r.srcDate + " v " + r.fromTz + " je " + r.value + " dne " + r.dstDate + " v " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Čas v " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Denní doba v novém pásmu";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující denní dobu v novém pásmu");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Čas v " + r.fromTz, r.timeRaw],
["Čas v " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Směrodatná odchylka nemůže být nižší než nula." };
if (v.s === 0) return { state: "zero", message: "Směrodatná odchylka je nula, takže z-skóre nelze vypočítat: součet se dělí směrodatnou odchylkou a dělení nulou nemá odpověď." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Hodnota " + fmtNum(r.v, 2) + " s průměrem " + fmtNum(r.m, 2) + " a směrodatnou odchylku ve výši " + fmtNum(r.s, 2) + " má z-skóre " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-skóre: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Zobrazeno na stupnici od -3 do +3";
ctx.bar.setAttribute("aria-label", "Sloupec zobrazující z-skóre na stupnici od -3 do +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Směrodatná odchylka", fmtNum(r.s, 2)],
["Rozdíl od průměru", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Sklon (m)", min: -50, max: 50 },
          { id: "b", label: "Průsečík s osou y (b)", min: -50, max: 50 }
        ], "Zadejte sklon a průsečík, vyberte znaménko nerovnosti a graf se zobrazí zde — bez tlačítka.");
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
        var sideWord = r.above ? "nad" : "pod";
        var tpText = r.tp
          ? "Otestujte bod (" + r.tp.x + ", " + r.tp.y + "): dává " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", což je " + (r.tp.sat ? "pravda — takže strana obsahující (" + r.tp.x + ", " + r.tp.y + ") je vybarvená." : "nepravda — takže strana bez (" + r.tp.x + ", " + r.tp.y + ") je vybarvená.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Vybarvěte oblast " + sideWord + " " + (r.strict ? "čárkovanou" : "plnou") + " hraniční přímkou y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Vybarvená strana: " + sideWord + " přímkou";
        if (ctx.legendB) ctx.legendB.textContent = "Hranice: " + (r.strict ? "čárkovaná (body na přímce se nepočítají)" : "plná (body na přímce se počítají)");
        renderTable(ctx.breakBody, [
          ["Nerovnost (váš výsledek)", r.ineq],
          ["Hraniční přímka", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "čárkovaná, protože znaménko je ostré" : "plná, protože znaménko zahrnuje rovnost")],
          ["Vybarvená strana", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " přímkou"],
          ["Testovací bod", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "pravda, takže jeho strana je vybarvená" : "nepravda, takže je vybarvená druhá strana") : "\u2014"],
          ["Sklon (m)", fmtSci(r.m)],
          ["Průsečík s osou y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Zadejte jeden nebo více bodů výše — například 3,-2 nebo několik oddělených středníky, například 3,-2; 5,4 — a odraz se zobrazí zde. Bez tlačítka." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "“ není bod, který tento nástroj umí přečíst. Každý bod zapište jako x,y s čísly a více bodů oddělte středníky." };
        if (!orig.length) return { state: "empty", message: "Zadejte jeden nebo více bodů výše — například 3,-2 — a odraz se zobrazí zde." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "osu x" : mode === "y" ? "osu y" : "počátek";
        var rule = mode === "x" ? "(x, y) → (x, −y): souřadnice x zůstává, souřadnice y mění znaménko."
          : mode === "y" ? "(x, y) → (−x, y): souřadnice y zůstává, souřadnice x mění znaménko."
          : "(x, y) → (−x, −y): obě souřadnice mění znaménko.";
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
          sentenceText: "Odraz přes " + r.modeLabel + ": " + r.value + ". Pravidlo je " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Zrcadlení přes: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Body: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") odražený přes " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Pravidlo", r.rule]);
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
          g2.fillText("šedá = původní, zelená = odražený", 8, 16);
        }
      }
    };

