ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Kertamaksu ei voi olla alle nollan." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Maksuvuosien on oltava 1 ja 50 välillä." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Vuosittaisen koron on oltava 0% ja 100% välillä." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Kertamaksu " + fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% vuodessa maksettuna " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + " antaa " + fmtMoney("USD", r.value) + " kuukaudessa."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Kertamaksu: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Korko-osa: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kertamaksun osuutena kokonaistulosta");
renderTable(ctx.breakBody, [
["Kuukausitulot", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Kertamaksu", fmtMoney("USD", r.p)],
["Kokonaistulo", fmtMoney("USD", r.total)],
["Korko-osa", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Valitse kantaluku listasta: binääri, oktaali, desimaali tai heksadesimaali." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "Vain 0 ja 1", 8: "Vain 0–7", 10: "Vain 0–9", 16: "Vain 0-9 ja A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Se ei ole " + name + " luku: " + name + " numeroa ovat " + digits + "." };
if (val.length > 64) return { state: "error", message: "Kyseisessä luvussa on yli 64 numeroa. Kirjoita luku, jossa on enintään 64 numeroa." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " desimaalina = " + r.value.toString(2) + " binäärinä, " + r.value.toString(8) + " oktaalina, " + r.value.toString(16).toUpperCase() + " heksadesimaalina";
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
valid: true, resultText: dd + " desimaalina = " + b + " binäärinä, " + o + " oktaalina, " + h + " heksadesimaalina",
sentenceText: shown + " " + names[r.frm] + " " + b + " binäärinä, " + o + " oktaalina ja " + h + " heksadesimaalina."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Ykköset binäärimuodossa: " + ones + " " + b.length + " bittiä";
ctx.legendB.textContent = "1-bittien osuus binäärimuodossa";
ctx.bar.setAttribute("aria-label", "Palkki näyttää 1-bittien osuuden binäärimuodossa");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1-bittien määrä", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Kustannukset ja tuki eivät voi olla alle nollan." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Opiskeluvuosien on oltava 1 ja 10 välillä." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Taloudellinen tuki on suurempi kuin vuosittainen lukukausimaksu plus elinkustannukset, joten kokonaissumma olisi alle nollan. Tarkista tukiluku." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Lukukausimaksu " + fmtMoney("USD", r.t) + " vuodessa ja elinkustannukset " + fmtMoney("USD", r.l) + " vuodessa " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + ", miinus " + fmtMoney("USD", r.a) + " vuodessa tukea, ovat yhteensä " + fmtMoney("USD", r.value) + " yhteensä."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Lukukausimaksu yhteensä: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Elinkustannukset yhteensä: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Palkki näyttää lukukausimaksun osuutena lukukausimaksusta plus elinkustannukset");
renderTable(ctx.breakBody, [
["Lukukausimaksu yhteensä", fmtMoney("USD", r.tt)],
["Elinkustannukset yhteensä", fmtMoney("USD", r.lt)],
["Tuki yhteensä", fmtMoney("USD", r.at)],
["Kokonaiskustannus", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Kokonaissumma ei voi olla alle nollan." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Provisiokoron on oltava 0% ja 100% välillä." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Myynti " + fmtMoney("USD", r.s) + " provisiokorolla " + fmtNum(r.r, 2) + "% ansaitsee " + fmtMoney("USD", r.value) + " provisiota."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Provisio: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Myynti: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Palkki näyttää provision osuutena myynnistä");
renderTable(ctx.breakBody, [
["Myynti yhteensä", fmtMoney("USD", r.s)],
["Provisiokorko", fmtNum(r.r, 2) + "%"],
["Ansaittu provisio", fmtMoney("USD", r.value)],
["Provisio $1,000 myyntiä kohden", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Valitse luottamustaso listasta." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Otoksen koon on oltava vähintään 2. Yhden otos ei voi antaa luottamusväliä." };
if (v.n > 1000000) return { state: "error", message: "Otoksen koon on oltava enintään 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Keskihajonnan on oltava nollan yläpuolella." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + "–" + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + "–" + fmtNum(r.hi, 4),
sentenceText:  r.conf + "% luottamuksella todellinen keskiarvo on " + fmtNum(r.lo, 4) + " ja " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Virhemarginaali: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Kate osuutena keskiarvosta";
ctx.bar.setAttribute("aria-label", "Palkki näyttää virhemarginaalin osuutena keskiarvosta");
renderTable(ctx.breakBody, [
["Otoksen keskiarvo", fmtNum(r.m, 4)],
["Keskivirhe", fmtNum(r.se, 4)],
["Virhemarginaali", fmtNum(r.margin, 4)],
["Alaraja", fmtNum(r.lo, 4)],
["Yläraja", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Noppien määrän on oltava 1 ja 100 välillä." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Sivujen määrän noppaa kohden on oltava 2 ja 100 välillä." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Turvallisia satunnaislukuja ei ole saatavilla tässä selaimessa, joten noppaa ei voi heittää." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Yhteensä " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Yhteensä " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "noppa", "noppaa") + " heitetty " + r.rolls.join(" ja ") + ", yhteensä " + r.total + " mahdollisesta " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Yhteensä: " + r.total;
ctx.legendB.textContent = "Korkein mahdollinen: " + mx;
ctx.bar.setAttribute("aria-label", "Palkki näyttää kokonaissumman verrattuna korkeimpaan mahdolliseen kokonaissummaan");
var rows = r.rolls.map(function (roll, i) { return ["Noppa " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Alhaisin mahdollinen", String(r.d)]);
rows.push(["Korkein mahdollinen", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 korotettuna nollaan tai negatiiviseen potenssiin ei ole määritelty." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Negatiivinen kanta desimaalieksponentilla ei ole todellinen luku." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Tulos on liian suuri näytettäväksi. Kokeile pienempää kantaa tai eksponenttia." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " korotettuna potenssiin " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Tulos: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Näytetään rajattuna 100:een";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloksen, rajattuna 100:een");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kannan neliö", fmtNum(r.a * r.a, 4)],
["Kannan neliöjuuri", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Ei todellinen luku"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Tämän päivän summa ei voi olla alle nollan." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Kasvukoron on oltava 0% ja 100% välillä." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Vuosien on oltava 0 ja 100 välillä." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Tulos on liian suuri näytettäväksi. Kokeile pienempää summaa, korkoa tai vuosien määrää." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% vuodessa " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + " kasvaa " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Aloitussumma: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Kasvu: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Palkki näyttää aloitussumman osuutena tulevasta arvosta");
renderTable(ctx.breakBody, [
["Aloitussumma", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Tuleva arvo", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Jokaisen kassavirran on oltava luku. Tarkista virta, joka lukee ”" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Kirjoita vähintään 2 kassavirtaa: ensin sijoitettu raha, sitten takaisin tuleva raha." };
if (flows[0] >= 0) return { state: "error", message: "Ensimmäinen kassavirta on sijoitettu raha, joten kirjoita se negatiivisena lukuna." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Kassavirrat eivät koskaan muutu negatiivisesta positiiviseksi, joten sisäistä korkokantaa ei ole olemassa." };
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
return { state: "error", message: "Näille kassavirroille ei löytynyt sisäistä korkokantaa." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Kassavirrat " + joined + " antaa sisäisen korkokannan " + fmtNum(r.value, 4) + "% vuodessa."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Sisäinen korkokanta: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Nettovoitto: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuottokoron, 100%:sta");
renderTable(ctx.breakBody, [
["Kassavirrat", joined],
["Rahaa sisään", fmtMoney("USD", totalIn)],
["Rahaa ulos", fmtMoney("USD", totalOut)],
["Nettovoitto", fmtMoney("USD", totalIn - totalOut)],
["Sisäinen korkokanta", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Luvun on oltava nollan yläpuolella: mikään positiivisen kannan potenssi ei voi antaa nollaa tai negatiivista lukua." };
if (v.b <= 0) return { state: "error", message: "Kannan on oltava nollan yläpuolella." };
if (v.b === 1) return { state: "error", message: "Kanta ei saa olla 1: 1 korotettuna mihin tahansa potenssiin on aina 1, joten se ei voi koskaan antaa mitään muuta lukua." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritmi " + fmtNum(r.x, 2) + " kantaan " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Logaritmitulos: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Näytetään verrattuna 10:een";
ctx.bar.setAttribute("aria-label", "Palkki näyttää logaritmituloksen verrattuna 10:een");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Luvun luonnollinen logaritmi", fmtNum(Math.log(r.x), 10)],
["Kannan luonnollinen logaritmi", fmtNum(Math.log(r.b), 10)],
["Logaritmitulos", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Kustannus ja myyntihinta eivät voi olla alle nollan." };
if (v.p === 0) return { state: "zero", message: "Myyntihinta on nolla, joten katetta ei voi laskea: summa jaetaan myyntihinnalla, eikä nollalla jakamisella ole vastausta." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% kate"; },
render: function (ctx, r) {
var sent = "Kustannus " + fmtMoney("USD", r.c) + " ja hinta " + fmtMoney("USD", r.p) + " antaa voittoa " + fmtMoney("USD", r.profit) + ": kate " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " ja hinnoittelulisä " + fmtNum(r.markup, 2) + "%."
: ". Hinnoittelulisää ei ole määritelty, kun kustannus on nolla.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% kate",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Kustannus: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Voitto: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kustannuksen osuutena myyntihinnasta");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Myyntihinta", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Ei määritelty (kustannus on nolla)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Sijoituksen on oltava nollan yläpuolella." };
if (v.c <= 0) return { state: "error", message: "Vuosittaisen kassavirran on oltava nollan yläpuolella, tai sijoitus ei koskaan maksa itseään takaisin." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "vuosi", "vuotta") + ", " + months + " " + pluralWord(months, "kuukausi", "kuukautta");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Sijoitus " + fmtMoney("USD", r.i) + " " + fmtMoney("USD", r.c) + " joka vuosi takaisin tuleva maksaa itsensä takaisin " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Takaisinmaksuaika: " + r.text;
ctx.legendB.textContent = "Näytetään verrattuna 10 vuoteen";
ctx.bar.setAttribute("aria-label", "Palkki näyttää takaisinmaksuajan verrattuna 10 vuoteen");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Vuosittainen kassavirta", fmtMoney("USD", r.c)],
["Takaisinmaksu vuosina", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Valitse maa listasta." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Kuukausimaksu ja nykyiset säästöt eivät voi olla alle nollan." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Eläkkeelle jäämiseen jäljellä olevien vuosien on oltava 1 ja 60 välillä." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Vuosittaisen kasvun on oltava 0% ja 30% välillä." };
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
sentenceText:  info.name + ", maksaen " + fmtMoney(sym, r.m) + " kuukaudessa " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + " " + fmtNum(r.g, 2) + "% vuosikasvu antaa " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Maksettu sisään: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Kasvu: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Palkki näyttää maksetun rahan osuutena ennustetusta arvosta");
renderTable(ctx.breakBody, [
["Kuukausimaksu", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Maksettu sisään yhteensä", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Ennustettu arvo", fmtMoney(sym, r.value)],
["Huomautus " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Tuleva summa ei voi olla alle nollan." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Alennuskoron on oltava 0% ja 100% välillä." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Vuosien on oltava 0 ja 100 välillä." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + " diskonttokorolla " + fmtNum(r.r, 2) + "% vuodessa on arvoltaan " + fmtMoney("USD", r.value) + " tänään."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Nykyarvo: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Alennus: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää nykyarvon osuutena tulevasta summasta");
renderTable(ctx.breakBody, [
["Tuleva summa", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Nykyarvo", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Ensimmäinen luku (a) on nolla, joten tämä ei ole toisen asteen yhtälö. Kirjoita a:n arvo, joka ei ole nolla." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Ei todellisia juuria: diskriminantti on " + fmtNum(disc, 4) + ", joka on alle nollan, joten sen neliöjuuri ei ole todellinen luku eikä käyrä koskaan ylitä x-akselia." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (toistuva juuri)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (toistuva juuri)";
sent = eq + ", diskriminantti on 0, joten on yksi toistuva juuri: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = eq + ", juuret ovat x = " + fmtNum(r.r1, 4) + " ja x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminantti: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Näytetään rajattuna 100:een";
ctx.bar.setAttribute("aria-label", "Palkki näyttää diskriminantin, rajattuna 100:een");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Juuri 1", fmtNum(r.r1, 4)],
["Juuri 2", r.repeated ? "Sama juuri (toistuva)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Summat eivät voi olla alle nollan." };
if (v.c === 0) return { state: "zero", message: "Sijoitettu summa on nolla, joten tuottoa ei voi laskea: summa jaetaan sijoitetulla summalla, eikä nollalla jakamisella ole vastausta." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Sijoittaen " + fmtMoney("USD", r.c) + " ja vastaanottaen " + fmtMoney("USD", r.v) + " " + (r.gain >= 0 ? "gain" : "loss") + " " + fmtMoney("USD", Math.abs(r.gain)) + ", tuotto " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Vastaanotettu: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Sijoitettu: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Palkki näyttää vastaanotetun summan verrattuna kahden summan suurempaan");
renderTable(ctx.breakBody, [
["Sijoitettu summa", fmtMoney("USD", r.c)],
["Vastaanotettu summa", fmtMoney("USD", r.v)],
["Voitto tai tappio", fmtMoney("USD", r.gain)],
["Sijoitetun pääoman tuotto", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Roomalaiset numerot kattavat vain 1–3,999. Kirjoita luku kyseiseltä alueelta." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Se ei ole kelvollinen roomalainen numero, joka on kirjoitettu vakiotavalla. Käytä kirjaimia I, V, X, L, C, D ja M vähennyssäännöllä — esimerkiksi IV 4:lle, ei IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Kirjoita luku 1–3,999 tai roomalainen numero käyttäen kirjaimia I, V, X, L, C, D ja M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " lukuna on " + fmtNum(r.value, 0) + ".";
rows = [["Roomalainen numero", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " roomalaisina numeroina on " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Roomalainen numero", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Numero: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Näytetään verrattuna 3,999:ään, suurimpaan roomalaiseen numeroon tässä";
ctx.bar.setAttribute("aria-label", "Palkki näyttää luvun verrattuna 3,999:ään");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Valitse luottamustaso listasta." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Väestön on oltava vähintään 10." };
if (v.pop > 1000000000) return { state: "error", message: "Väestön on oltava enintään 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Virhemarginaalin on oltava 1% ja 50% välillä." };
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
sentenceText: "Kysely " + r.value + " " + pluralWord(r.value, "henkilö", "henkilöä") + " väestöstä " + fmtNum(r.pop, 0) + " saadaksesi " + r.conf + "% luottamustaso, jossa " + fmtNum(r.e, 2) + "% virhemarginaali."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Tarvittava otos: " + r.value + " henkilöä";
ctx.legendB.textContent = "Otos osuutena väestöstä";
ctx.bar.setAttribute("aria-label", "Palkki näyttää otoksen osuutena väestöstä");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Luottamustaso", r.conf + "%"],
["Virhemarginaali", fmtNum(r.e, 2) + "%"],
["Säätämätön koko", String(Math.ceil(r.n0))],
["Tarvittava otoskoko", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Kahdella pisteellä on sama x-arvo, joten suora on pystysuora eikä kulmakerrointa ole määritelty." };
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
sentenceText: "Suora pisteiden (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") ja (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") kulmakerroin on " + fmtNum(r.value, 4) + " ja yhtälö " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Kulmakerroin: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Näytetään verrattuna kulmakertoimeen 10";
ctx.bar.setAttribute("aria-label", "Palkki näyttää kulmakertoimen verrattuna 10:een");
renderTable(ctx.breakBody, [
["Piste 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Piste 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Lainan summa ei voi olla alle nollan." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Lainan kauden on oltava 1 ja 50 vuoden välillä." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Vuosittaisen koron on oltava 0% ja 100% välillä." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Lainaten " + fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% vuodessa " + r.y + " " + pluralWord(r.y, "vuosi", "vuotta") + " maksaa " + fmtMoney("USD", r.value) + " kuukaudessa."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Lainan summa: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Korko: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Palkki näyttää lainan summan osuutena maksetusta kokonaissummasta");
renderTable(ctx.breakBody, [
["Kuukausimaksu", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Lainan summa", fmtMoney("USD", r.p)],
["Maksettu yhteensä", fmtMoney("USD", r.total)],
["Kokonaiskorko", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Kirjoita kellonaika sisään " + label + " muodossa TT:MM, tunnit 00–23 ja minuutit 00–59." };
if (!pout) return { state: "error", message: "Kirjoita kellonaika ulos " + label + " muodossa TT:MM, tunnit 00–23 ja minuutit 00–59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Palkattoman tauon on oltava 0 ja 480 minuutin välillä päivässä." };
if (rate < 0) return { state: "error", message: "Tuntipalkka ei voi olla alle nollan." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Kellonajan ulos on oltava kellonajan sisään jälkeen " + day.label + ". Vuorot, jotka jatkuvat keskiyön yli, eivät ole katettu tässä." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Tauko on pidempi kuin vuoro " + day.label + ". Lyhennä taukoa tai tarkista ajat." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " tuntia"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " tuntia",
sentenceText: "Tällä viikolla: " + fmtNum(r.totalH, 2) + " tuntia yhteensä, mukaan lukien " + fmtNum(r.overtime, 2) + " tuntia ylityötä, " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Tunnit yhteensä: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Tunnit verrattuna 40 tunnin viikkoon";
ctx.bar.setAttribute("aria-label", "Palkki näyttää kokonaistunnit verrattuna 40 tunnin viikkoon");
renderTable(ctx.breakBody, r.rows.concat([
["Tuntien kokonaismäärä", fmtNum(r.totalH, 2)],
["Ylityötunnit", fmtNum(r.overtime, 2)],
["Tuntipalkka", fmtMoney("USD", r.rate)],
["Palkka yhteensä", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Valitse kelvollinen päivämäärä." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Kyseistä päivämäärää ei ole olemassa. Valitse todellinen päivämäärä." };
if (y < 1900 || y > 2100) return { state: "error", message: "Päivämäärien on oltava vuosien 1900 ja 2100 välillä." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Kirjoita aika muodossa TT:MM, tunnit 00–23 ja minuutit 00–59 — esimerkiksi 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Kyseinen aikavyöhyke ei ole tämän selaimen tiedossa." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Kyseinen aikavyöhyke ei ole tämän selaimen tiedossa." };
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
sentenceText: r.timeRaw + " " + r.srcDate + " " + r.fromTz + " " + r.value + " " + r.dstDate + " " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Aika " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Kellonaika uudella vyöhykkeellä";
ctx.bar.setAttribute("aria-label", "Palkki näyttää kellonajan uudella vyöhykkeellä");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Aika " + r.fromTz, r.timeRaw],
["Aika " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Keskihajonta ei voi olla alle nollan." };
if (v.s === 0) return { state: "zero", message: "Keskihajonta on nolla, joten z-pistettä ei voi laskea: summa jaetaan keskihajonnalla, eikä nollalla jakamisella ole vastausta." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Arvo " + fmtNum(r.v, 2) + " keskiarvolla " + fmtNum(r.m, 2) + " ja keskihajonta " + fmtNum(r.s, 2) + " on z-piste " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-pisteet: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Näytetään asteikolla -3:sta +3:een";
ctx.bar.setAttribute("aria-label", "Palkki näyttää z-pisteen asteikolla -3:sta +3:een");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Keskihajonta", fmtNum(r.s, 2)],
["Ero keskiarvosta", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Kulmakerroin (m)", min: -50, max: 50 },
          { id: "b", label: "Y-leikkauspiste (b)", min: -50, max: 50 }
        ], "Kirjoita kulmakerroin ja leikkauspiste, valitse ep\u00e4yht\u00e4l\u00f6merkki, niin kaavio ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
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
        var sideWord = r.above ? "yl\u00e4puolella" : "alapuolella";
        var tpText = r.tp
          ? "Testaa piste (" + r.tp.x + ", " + r.tp.y + "): se antaa " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", mik\u00e4 on " + (r.tp.sat ? "tosi \u2014 joten puoli, joka sis\u00e4lt\u00e4\u00e4 pisteen (" + r.tp.x + ", " + r.tp.y + ") varjostetaan." : "ep\u00e4tosi \u2014 joten puoli ilman pistett\u00e4 (" + r.tp.x + ", " + r.tp.y + ") varjostetaan.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Varjosta " + sideWord + " " + (r.strict ? "katkoviiva" : "yhten\u00e4inen") + " rajaviiva y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Varjostettu puoli: " + sideWord + " suora";
        if (ctx.legendB) ctx.legendB.textContent = "Raja: " + (r.strict ? "katkoviiva (suoralla olevat pisteet eiv\u00e4t laske)" : "yhten\u00e4inen (suoralla olevat pisteet laskevat)");
        renderTable(ctx.breakBody, [
          ["Ep\u00e4yht\u00e4l\u00f6 (tuloksesi)", r.ineq],
          ["Rajaviiva", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "katkoviiva, koska merkki on tiukka" : "yhten\u00e4inen, koska merkki sis\u00e4lt\u00e4\u00e4 yht\u00e4suuruuden")],
          ["Varjostettu puoli", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " suora"],
          ["Testipiste", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "tosi, joten sen puoli varjostetaan" : "ep\u00e4tosi, joten toinen puoli varjostetaan") : "\u2014"],
          ["Kulmakerroin (m)", fmtSci(r.m)],
          ["Y-leikkauspiste (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Kirjoita yksi tai useampi piste yll\u00e4 \u2014 kuten 3,-2 tai useita puolipisteill\u00e4 erotettuina, kuten 3,-2; 5,4 \u2014 niin peilaus ilmestyy t\u00e4h\u00e4n. Ei painettavaa painiketta." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201d ei ole piste, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. Kirjoita jokainen piste muodossa x,y luvuilla, ja erota useat pisteet puolipisteill\u00e4." };
        if (!orig.length) return { state: "empty", message: "Kirjoita yksi tai useampi piste yll\u00e4 \u2014 kuten 3,-2 \u2014 niin peilaus ilmestyy t\u00e4h\u00e4n." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): x-koordinaatti pysyy, y-koordinaatti k\u00e4\u00e4nt\u00e4\u00e4 merkin."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): y-koordinaatti pysyy, x-koordinaatti k\u00e4\u00e4nt\u00e4\u00e4 merkin."
          : "(x, y) \u2192 (\u2212x, \u2212y): molemmat koordinaatit k\u00e4\u00e4nt\u00e4v\u00e4t merkin.";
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
          sentenceText: "Peilattuna: " + r.modeLabel + ": " + r.value + ". S\u00e4\u00e4nt\u00f6 on " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Peiliviiva: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Pisteet: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") peilattuna: " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["S\u00e4\u00e4nt\u00f6", r.rule]);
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
          g2.fillText("harmaa = alkuper\u00e4inen, vihre\u00e4 = peilattu", 8, 16);
        }
      }
    };

