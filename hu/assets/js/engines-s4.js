ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Az egyösszegű kifizetés nem lehet nulla alatt." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "A fizetési éveknek 1 és 50 között kell lenniük." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Az éves kamatlábnak 0% és 100% között kell lennie." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Egy egyösszegű " + fmtMoney("USD", r.p) + " ekkor " + fmtNum(r.r, 2) + "% évente fizetve " + r.y + " " + pluralWord(r.y, "év", "év") + " ad " + fmtMoney("USD", r.value) + " havonta."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Egyösszegű kifizetés: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Kamatrész: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sáv, amely az egyösszegű kifizetést mutatja a teljes jövedelem arányában");
renderTable(ctx.breakBody, [
["Havi jövedelem", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Egyösszegű kifizetés", fmtMoney("USD", r.p)],
["Teljes jövedelem", fmtMoney("USD", r.total)],
["Kamatrész", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Válasszon alapot a listából: bináris, oktális, decimális vagy hexadecimális." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "Csak 0 és 1", 8: "Csak 0 és 7 között", 10: "Csak 0 és 9 között", 16: "Csak 0–9 és A–F" }[frm];
if (!re.test(val)) return { state: "error", message: "Ez nem egy " + name + " szám: " + name + " számjegy: " + digits + "." };
if (val.length > 64) return { state: "error", message: "Ez a szám több mint 64 számjegyből áll. Írjon be legfeljebb 64 számjegyű számot." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " tizedes = " + r.value.toString(2) + " binárisan, " + r.value.toString(8) + " oktálisan, " + r.value.toString(16).toUpperCase() + " hexadecimálisan";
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
valid: true, resultText: dd + " tizedes = " + b + " binárisan, " + o + " oktálisan, " + h + " hexadecimálisan",
sentenceText: shown + " -ban " + names[r.frm] + " " + b + " binárisan, " + o + " oktálisan, és " + h + " hexadecimálisan."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Egyesek a bináris alakban: " + ones + " -ból " + b.length + " bit";
ctx.legendB.textContent = "Az 1-es bitek aránya a bináris alakban";
ctx.bar.setAttribute("aria-label", "Sáv, amely az 1-es bitek arányát mutatja a bináris alakban");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Az 1-es bitek száma", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "A költségek és a támogatás nem lehet nulla alatt." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "A tanulmányi éveknek 1 és 10 között kell lenniük." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "A pénzügyi támogatás több, mint az éves tandíj plusz a megélhetési költségek, így az összeg nulla alá kerülne. Ellenőrizze a támogatás összegét." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Tandíj: " + fmtMoney("USD", r.t) + " évente, megélhetési költsége " + fmtMoney("USD", r.l) + " évente, " + r.y + " " + pluralWord(r.y, "év", "év") + ", kevesebb " + fmtMoney("USD", r.a) + " évi támogatás összege " + fmtMoney("USD", r.value) + " összesen."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Tandíj összesen: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Megélhetés összesen: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Sáv, amely a tandíjat mutatja a tandíj plusz megélhetési költségek arányában");
renderTable(ctx.breakBody, [
["Tandíj összesen", fmtMoney("USD", r.tt)],
["Megélhetési költségek összesen", fmtMoney("USD", r.lt)],
["Támogatás összesen", fmtMoney("USD", r.at)],
["Teljes költség", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "A teljes eladás nem lehet nulla alatt." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A jutalékmértéknek 0% és 100% között kell lennie." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Eladások: " + fmtMoney("USD", r.s) + " ekkora jutalék mellett: " + fmtNum(r.r, 2) + "% keres " + fmtMoney("USD", r.value) + " jutalékban."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Jutalék: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Eladások: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Sáv, amely a jutalékot mutatja az eladások arányában");
renderTable(ctx.breakBody, [
["Teljes eladás", fmtMoney("USD", r.s)],
["Jutalékmérték", fmtNum(r.r, 2) + "%"],
["Megkeresett jutalék", fmtMoney("USD", r.value)],
["Jutalék minden $1,000 eladás után", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Válasszon megbízhatósági szintet a listából." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "A mintanagyságnak legalább 2-nek kell lennie. Egyelemű minta nem ad megbízhatósági intervallumot." };
if (v.n > 1000000) return { state: "error", message: "A mintanagyság legfeljebb 1,000,000 lehet." };
if (v.s <= 0) return { state: "error", message: "A szórásnak nullánál nagyobbnak kell lennie." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " és " + fmtNum(r.hi, 4) + " között"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " -hoz " + fmtNum(r.hi, 4),
sentenceText: "Ezzel: " + r.conf + "% megbízhatóság mellett a valódi átlag e között van: " + fmtNum(r.lo, 4) + " és " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Hibahatár: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Hibahatár az átlag arányában";
ctx.bar.setAttribute("aria-label", "Sáv, amely a hibahatárt mutatja az átlag arányában");
renderTable(ctx.breakBody, [
["Mintaátlag", fmtNum(r.m, 4)],
["Standard hiba", fmtNum(r.se, 4)],
["Hibahatár", fmtNum(r.margin, 4)],
["Alsó határ", fmtNum(r.lo, 4)],
["Felső határ", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "A kockák számának 1 és 100 között kell lennie." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "A kocka oldalainak számának 2 és 100 között kell lennie." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Ebben a böngészőben nem érhetők el biztonságos véletlen számok, ezért nem lehet kockát dobni." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Összesen " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Összesen " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "dobókocka", "dobókocka") + " dobva " + r.rolls.join(" és ") + ", összesen " + r.total + " egy lehetséges " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Összesen: " + r.total;
ctx.legendB.textContent = "Legmagasabb lehetséges: " + mx;
ctx.bar.setAttribute("aria-label", "Sáv, amely az összeget mutatja a lehető legmagasabb összeghez képest");
var rows = r.rolls.map(function (roll, i) { return ["Kocka " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Legalacsonyabb lehetséges", String(r.d)]);
rows.push(["Legmagasabb lehetséges", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "A 0 nulladik vagy negatív hatványa nem értelmezhető." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "A negatív alap tizedes kitevővel nem valós szám." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Az eredmény túl nagy a megjelenítéshez. Próbáljon kisebb alapot vagy kitevőt." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " hatványra emelve " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Eredmény: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100-ra korlátozva";
ctx.bar.setAttribute("aria-label", "Sáv, amely az eredményt mutatja, legfeljebb 100-ig");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Az alap négyzete", fmtNum(r.a * r.a, 4)],
["Az alap négyzetgyöke", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Nem valós szám"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "A mai összeg nem lehet nulla alatt." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A növekedési ütemnek 0% és 100% között kell lennie." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Az éveknek 0 és 100 között kell lenniük." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Az eredmény túl nagy a megjelenítéshez. Próbáljon kisebb összeget, kamatlábat vagy évszámot." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " ekkor " + fmtNum(r.r, 2) + "% évente, " + r.y + " " + pluralWord(r.y, "év", "év") + " erre nő: " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Kiinduló összeg: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Növekedés: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Sáv, amely a kiinduló összeget mutatja a jövőbeli érték arányában");
renderTable(ctx.breakBody, [
["Kiinduló összeg", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Jövőbeli érték", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Minden pénzáramlásnak számnak kell lennie. Ellenőrizze azt a sort, amely így szól: „" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Írjon be legalább 2 pénzáramlást: először a befektetett pénzt, majd a visszatérő pénzt." };
if (flows[0] >= 0) return { state: "error", message: "Az első pénzáramlás a befektetett pénz, ezért negatív számként adja meg." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "A pénzáramlások sosem váltanak negatívból pozitívba, ezért nem létezik belső megtérülési ráta." };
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
return { state: "error", message: "Nem található belső megtérülési ráta ezekhez a pénzáramlásokhoz." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "A pénzáramlások " + joined + " ekkora belső megtérülési rátát ad: " + fmtNum(r.value, 4) + "% évente."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Belső megtérülési ráta: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettó nyereség: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Sáv, amely a megtérülési rátát mutatja, 100%-hoz képest");
renderTable(ctx.breakBody, [
["Pénzáramlások", joined],
["Bevétel", fmtMoney("USD", totalIn)],
["Kiadás", fmtMoney("USD", totalOut)],
["Nettó nyereség", fmtMoney("USD", totalIn - totalOut)],
["Belső megtérülési ráta", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "A számnak nullánál nagyobbnak kell lennie: pozitív alap egyetlen hatványa sem adhat nullát vagy negatív számot." };
if (v.b <= 0) return { state: "error", message: "Az alapnak nullánál nagyobbnak kell lennie." };
if (v.b === 1) return { state: "error", message: "Az alap nem lehet 1: 1 bármely hatványa mindig 1, ezért sosem adhat más számot." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "A(z) logaritmusa: " + fmtNum(r.x, 2) + " alaphoz " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logaritmus eredménye: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10-hez viszonyítva";
ctx.bar.setAttribute("aria-label", "Sáv, amely a logaritmus eredményét mutatja 10-hez képest");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["A szám természetes logaritmusa", fmtNum(Math.log(r.x), 10)],
["Az alap természetes logaritmusa", fmtNum(Math.log(r.b), 10)],
["Logaritmus eredménye", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "A költség és az eladási ár nem lehet nulla alatt." };
if (v.p === 0) return { state: "zero", message: "Az eladási ár nulla, ezért a haszonkulcs nem számítható ki: az összeg osztódik az eladási árral, és a nullával való osztásnak nincs eredménye." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% haszonkulcs"; },
render: function (ctx, r) {
var sent = "Költség " + fmtMoney("USD", r.c) + " és ár " + fmtMoney("USD", r.p) + " ekkora nyereséget hoz: " + fmtMoney("USD", r.profit) + ": ekkora haszonkulcs: " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " és egy ekkora haszonkulcs: " + fmtNum(r.markup, 2) + "%."
: ". A haszonkulcs nem értelmezhető, ha a költség nulla.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% haszonkulcs",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Költség: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Nyereség: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Sáv, amely a költséget mutatja az eladási ár arányában");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Eladási ár", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Nem értelmezhető (a költség nulla)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "A befektetésnek nullánál nagyobbnak kell lennie." };
if (v.c <= 0) return { state: "error", message: "Az éves pénzáramlásnak nullánál nagyobbnak kell lennie, különben a befektetés sosem térül meg." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "év", "év") + ", " + months + " " + pluralWord(months, "hónap", "hónap");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Egy ekkora befektetés: " + fmtMoney("USD", r.i) + " -val " + fmtMoney("USD", r.c) + " az évenkénti visszatérés megtérül " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Megtérülési idő: " + r.text;
ctx.legendB.textContent = "10 évhez viszonyítva";
ctx.bar.setAttribute("aria-label", "Sáv, amely a megtérülési időt mutatja 10 évhez képest");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Éves pénzáramlás", fmtMoney("USD", r.c)],
["Megtérülés években", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Válasszon országot a listából." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "A havi fizetés és a jelenlegi megtakarítás nem lehet nulla alatt." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "A nyugdíjig hátralévő éveknek 1 és 60 között kell lenniük." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Az éves növekedésnek 0% és 30% között kell lennie." };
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
sentenceText: "Egy " + info.name + ", fizetve " + fmtMoney(sym, r.m) + " havonta, " + r.y + " " + pluralWord(r.y, "év", "év") + " ekkor " + fmtNum(r.g, 2) + "% éves növekedés ad " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Befizetve: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Növekedés: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Sáv, amely a befizetett pénzt mutatja a tervezett érték arányában");
renderTable(ctx.breakBody, [
["Havi fizetés", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Összes befizetés", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Tervezett érték", fmtMoney(sym, r.value)],
["Megjegyzés a " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "A jövőbeli összeg nem lehet nulla alatt." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A kedvezmény mértékének 0% és 100% között kell lennie." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Az éveknek 0 és 100 között kell lenniük." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " -ban " + r.y + " " + pluralWord(r.y, "év", "év") + " ekkora kedvezményes kamatláb mellett: " + fmtNum(r.r, 2) + "% évente értéke " + fmtMoney("USD", r.value) + " ma."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Jelenérték: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Kedvezmény: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Sáv, amely a jelenértéket mutatja a jövőbeli összeg arányában");
renderTable(ctx.breakBody, [
["Jövőbeli összeg", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Jelenérték", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Az első szám (a) nulla, ezért ez nem másodfokú egyenlet. Adjon meg egy a értéket, amely nem nulla." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Nincs valós gyök: a diszkrimináns " + fmtNum(disc, 4) + ", ami nulla alatt van, így a négyzetgyöke nem valós szám, és a görbe sosem metszi az x tengelyt." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (ismételt gyök)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (ismételt gyök)";
sent = "Esetén: " + eq + ", a diszkrimináns 0, tehát egy ismételt gyök van: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Esetén: " + eq + ", a gyökök: x = " + fmtNum(r.r1, 4) + " és x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diszkrimináns: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100-ra korlátozva";
ctx.bar.setAttribute("aria-label", "Sáv, amely a diszkriminánst mutatja, legfeljebb 100-ig");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["1. gyök", fmtNum(r.r1, 4)],
["2. gyök", r.repeated ? "Ugyanaz a gyök (ismételt)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Az összegek nem lehetnek nulla alatt." };
if (v.c === 0) return { state: "zero", message: "A befektetett összeg nulla, ezért a hozam nem számítható ki: az összeg osztódik a befektetett összeggel, és a nullával való osztásnak nincs eredménye." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Befektetés " + fmtMoney("USD", r.c) + " és kap " + fmtMoney("USD", r.v) + " egy " + (r.gain >= 0 ? "gain" : "loss") + " -ból " + fmtMoney("USD", Math.abs(r.gain)) + ", hozama " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Kapott: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Befektetve: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Sáv, amely a kapott összeget mutatja a két összeg közül a nagyobbhoz képest");
renderTable(ctx.breakBody, [
["Befektetett összeg", fmtMoney("USD", r.c)],
["Kapott összeg", fmtMoney("USD", r.v)],
["Nyereség vagy veszteség", fmtMoney("USD", r.gain)],
["Befektetés megtérülése", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "A római számok csak 1 és 3,999 közöttiek. Írjon be egy számot ebben a tartományban." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Ez nem a standard módon írt érvényes római szám. Használja az I, V, X, L, C, D és M betűket a kivonási szabállyal — például IV a 4-re, nem IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Írjon be egy számot 1 és 3,999 között, vagy egy római számot az I, V, X, L, C, D és M betűkkel." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " számként " + fmtNum(r.value, 0) + ".";
rows = [["Római szám", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " római számokkal " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Római szám", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Szám: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999-hez viszonyítva, a legnagyobb római szám itt";
ctx.bar.setAttribute("aria-label", "Sáv, amely a számot mutatja 3,999-hez képest");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Válasszon megbízhatósági szintet a listából." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "A sokaságnak legalább 10-nek kell lennie." };
if (v.pop > 1000000000) return { state: "error", message: "A sokaság legfeljebb 1,000,000,000 lehet." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "A hibahatárnak 1% és 50% között kell lennie." };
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
sentenceText: "Felmérés " + r.value + " " + pluralWord(r.value, "személy", "személy") + " ekkora népességből: " + fmtNum(r.pop, 0) + " egy " + r.conf + "% megbízhatósági szint, " + fmtNum(r.e, 2) + "% hibahatár."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Szükséges minta: " + r.value + " fő";
ctx.legendB.textContent = "Minta a sokaság arányában";
ctx.bar.setAttribute("aria-label", "Sáv, amely a mintát mutatja a sokaság arányában");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Megbízhatósági szint", r.conf + "%"],
["Hibahatár", fmtNum(r.e, 2) + "%"],
["Kiigazítatlan méret", String(Math.ceil(r.n0))],
["Szükséges mintanagyság", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "A két pont x értéke megegyezik, ezért az egyenes függőleges, és a meredekség nem értelmezhető." };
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
sentenceText: "Az egyenes, amely áthalad a(z) (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") és (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") meredeksége " + fmtNum(r.value, 4) + " és az egyenlet " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Meredekség: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10-es meredekséghez viszonyítva";
ctx.bar.setAttribute("aria-label", "Sáv, amely a meredekséget mutatja 10-hez képest");
renderTable(ctx.breakBody, [
["1. pont", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["2. pont", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "A hitelösszeg nem lehet nulla alatt." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "A hitel futamidejének 1 és 50 év között kell lennie." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Az éves kamatlábnak 0% és 100% között kell lennie." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Hitelfelvétel " + fmtMoney("USD", r.p) + " ekkor " + fmtNum(r.r, 2) + "% évente, " + r.y + " " + pluralWord(r.y, "év", "év") + " költsége " + fmtMoney("USD", r.value) + " havonta."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Hitelösszeg: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Kamat: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Sáv, amely a hitelösszeget mutatja a befizetett összeg arányában");
renderTable(ctx.breakBody, [
["Havi fizetés", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Hitelösszeg", fmtMoney("USD", r.p)],
["Összes befizetés", fmtMoney("USD", r.total)],
["Összes kamat", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Írja be a belépési időt ekkor: " + label + " ÓÓ:PP formátumban, az órák 00 és 23, a percek 00 és 59 között." };
if (!pout) return { state: "error", message: "Írja be a kilépési időt ekkor: " + label + " ÓÓ:PP formátumban, az órák 00 és 23, a percek 00 és 59 között." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "A fizetetlen szünetnek napi 0 és 480 perc között kell lennie." };
if (rate < 0) return { state: "error", message: "Az órabér nem lehet nulla alatt." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "A kilépési időnek a belépési idő után kell lennie ekkor: " + day.label + ". Az éjfél után is tartó műszakok itt nem szerepelnek." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "A szünet hosszabb, mint a műszak ekkor: " + day.label + ". Rövidítse le a szünetet, vagy ellenőrizze az időpontokat." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " óra"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " óra",
sentenceText: "Ezen a héten: " + fmtNum(r.totalH, 2) + " óra összesen, beleértve " + fmtNum(r.overtime, 2) + " túlóra, " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Összes óra: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Órák egy 40 órás héthez képest";
ctx.bar.setAttribute("aria-label", "Sáv, amely az összes órát mutatja egy 40 órás héthez képest");
renderTable(ctx.breakBody, r.rows.concat([
["Összes óra", fmtNum(r.totalH, 2)],
["Túlórák", fmtNum(r.overtime, 2)],
["Órabér", fmtMoney("USD", r.rate)],
["Teljes fizetés", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Válasszon érvényes dátumot." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Ez a dátum nem létezik. Válasszon valós dátumot." };
if (y < 1900 || y > 2100) return { state: "error", message: "A dátumoknak 1900 és 2100 között kell lenniük." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Írja be az időt ÓÓ:PP formátumban, az órák 00 és 23, a percek 00 és 59 között — például 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Ez az időzóna nem ismert ebben a böngészőben." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Ez az időzóna nem ismert ebben a böngészőben." };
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
sentenceText: r.timeRaw + " -on " + r.srcDate + " -ban " + r.fromTz + " " + r.value + " -on " + r.dstDate + " -ban " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Idő: " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Napszak az új időzónában";
ctx.bar.setAttribute("aria-label", "Sáv, amely a napszakot mutatja az új időzónában");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Idő: " + r.fromTz, r.timeRaw],
["Idő: " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "A szórás nem lehet nulla alatt." };
if (v.s === 0) return { state: "zero", message: "A szórás nulla, ezért a z-érték nem számítható ki: az összeg osztódik a szórással, és a nullával való osztásnak nincs eredménye." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Egy ekkora érték: " + fmtNum(r.v, 2) + " átlaggal: " + fmtNum(r.m, 2) + " és a szórás " + fmtNum(r.s, 2) + " z-értéke " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-érték: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 és +3 közötti skálán";
ctx.bar.setAttribute("aria-label", "Sáv, amely a z-értéket mutatja -3 és +3 közötti skálán");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Szórás", fmtNum(r.s, 2)],
["Különbség az átlagtól", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Meredekség (m)", min: -50, max: 50 },
          { id: "b", label: "Y-metszet (b)", min: -50, max: 50 }
        ], "Írja be a meredekséget és a metszetet, válassza ki az egyenlőtlenség jelét, és a grafikon megjelenik itt \u2014 nem kell gombot megnyomni.");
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
        var sideWord = r.above ? "felett" : "alatt";
        var tpText = r.tp
          ? "Tesztelje a (" + r.tp.x + ", " + r.tp.y + ") pontot: " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + " adódik, ami " + (r.tp.sat ? "igaz \u2014 tehát a (" + r.tp.x + ", " + r.tp.y + ") pontot tartalmazó oldal árnyékolt." : "hamis \u2014 tehát a (" + r.tp.x + ", " + r.tp.y + ") pontot nem tartalmazó oldal árnyékolt.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Árnyékoljon a vonal " + sideWord + ", a határvonal " + (r.strict ? "szaggatott" : "folytonos") + ": y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Árnyékolt oldal: a vonal " + sideWord;
        if (ctx.legendB) ctx.legendB.textContent = "Határvonal: " + (r.strict ? "szaggatott (a vonalon lévő pontok nem számítanak)" : "folytonos (a vonalon lévő pontok számítanak)");
        renderTable(ctx.breakBody, [
          ["Egyenlőtlenség (az Ön eredménye)", r.ineq],
          ["Határvonal", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "szaggatott, mert a jel szigorú" : "folytonos, mert a jel tartalmazza az egyenlőséget")],
          ["Árnyékolt oldal", "A vonal " + sideWord],
          ["Próbapont", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "igaz, tehát az ő oldala árnyékolt" : "hamis, tehát a másik oldal árnyékolt") : "\u2014"],
          ["Meredekség (m)", fmtSci(r.m)],
          ["Y-metszet (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Írjon be egy vagy több pontot fent \u2014 például 3,-2, vagy többet pontosvesszővel elválasztva, például 3,-2; 5,4 \u2014 és a tükrözés megjelenik itt. Nem kell gombot megnyomni." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D nem olyan pont, amelyet ez az eszköz olvasni tud. Minden pontot x,y alakban írjon számokkal, és több pontot pontosvesszővel válasszon el." };
        if (!orig.length) return { state: "empty", message: "Írjon be egy vagy több pontot fent \u2014 például 3,-2 \u2014 és a tükrözés megjelenik itt." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-tengely" : mode === "y" ? "y-tengely" : "origó";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): az x-koordináta marad, az y-koordináta előjelet vált."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): az y-koordináta marad, az x-koordináta előjelet vált."
          : "(x, y) \u2192 (\u2212x, \u2212y): mindkét koordináta előjelet vált.";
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
          sentenceText: "Tükrözés: " + r.modeLabel + ": " + r.value + ". A szabály: " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Tükörtengely: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Pontok: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") tükrözve erre: " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Szabály", r.rule]);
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
          g2.fillText("szürke = eredeti, zöld = tükrözött", 8, 16);
        }
      }
    };

