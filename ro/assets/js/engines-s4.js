ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Suma forfetară nu poate fi sub zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Anii de plăți trebuie să fie între 1 și 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rata anuală a dobânzii trebuie să fie între 0% și 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "O sumă forfetară de " + fmtMoney("USD", r.p) + " la " + fmtNum(r.r, 2) + "% pe an plătită pe " + r.y + " " + pluralWord(r.y, "an", "ani") + " dă " + fmtMoney("USD", r.value) + " pe lună."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Suma forfetară: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Partea de dobândă: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bară care arată suma forfetară ca parte din venitul total");
renderTable(ctx.breakBody, [
["Venitul lunar", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Suma forfetară", fmtMoney("USD", r.p)],
["Venitul total", fmtMoney("USD", r.total)],
["Partea de dobândă", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Alege o bază din listă: binar, octal, zecimal sau hexazecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 și 1 numai", 8: "0 până la 7 numai", 10: "0 până la 9 numai", 16: "0-9 și A-F numai" }[frm];
if (!re.test(val)) return { state: "error", message: "Asta nu este un " + name + " număr: " + name + " cifrele sunt " + digits + "." };
if (val.length > 64) return { state: "error", message: "Acel număr are mai mult de 64 de cifre. Tastează un număr cu cel mult 64 de cifre." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " în zecimal = " + r.value.toString(2) + " în binar, " + r.value.toString(8) + " în octal, " + r.value.toString(16).toUpperCase() + " în hexazecimal";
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
valid: true, resultText: dd + " în zecimal = " + b + " în binar, " + o + " în octal, " + h + " în hexazecimal",
sentenceText: shown + " în " + names[r.frm] + " este " + b + " în binar, " + o + " în octal și " + h + " în hexazecimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Unu în forma binară: " + ones + " de " + b.length + " biți";
ctx.legendB.textContent = "Partea de biți 1 în forma binară";
ctx.bar.setAttribute("aria-label", "Bară care arată partea de biți 1 în forma binară");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Numărul de biți 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Costurile și ajutorul nu pot fi sub zero." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Anii de studiu trebuie să fie între 1 și 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Ajutorul financiar este mai mare decât taxa anuală de școlarizare plus costurile de trai, deci totalul ar fi sub zero. Verifică cifra ajutorului." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Taxa de școlarizare de " + fmtMoney("USD", r.t) + " pe an și costurile de trai de " + fmtMoney("USD", r.l) + " pe an pentru " + r.y + " " + pluralWord(r.y, "an", "ani") + ", minus " + fmtMoney("USD", r.a) + " pe an de ajutor, ajung la " + fmtMoney("USD", r.value) + " în total."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Totalul taxei de școlarizare: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Totalul de trai: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Bară care arată taxa de școlarizare ca parte din taxa de școlarizare plus costurile de trai");
renderTable(ctx.breakBody, [
["Totalul taxei de școlarizare", fmtMoney("USD", r.tt)],
["Totalul costurilor de trai", fmtMoney("USD", r.lt)],
["Totalul ajutorului", fmtMoney("USD", r.at)],
["Costul total", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Vânzările totale nu pot fi sub zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rata comisionului trebuie să fie între 0% și 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Vânzări de " + fmtMoney("USD", r.s) + " la o rată de comision de " + fmtNum(r.r, 2) + "% câștigă " + fmtMoney("USD", r.value) + " în comision."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Comisionul: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vânzări: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Bară care arată comisionul ca parte din vânzări");
renderTable(ctx.breakBody, [
["Vânzările totale", fmtMoney("USD", r.s)],
["Rata comisionului", fmtNum(r.r, 2) + "%"],
["Comisionul câștigat", fmtMoney("USD", r.value)],
["Comisionul pe $1,000 de vânzări", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Alege un nivel de încredere din listă." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Mărimea eșantionului trebuie să fie de cel puțin 2. Un eșantion de unul nu poate da un interval de încredere." };
if (v.n > 1000000) return { state: "error", message: "Mărimea eșantionului trebuie să fie de cel mult 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Abaterea standard trebuie să fie peste zero." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " până la " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " la " + fmtNum(r.hi, 4),
sentenceText: "Cu " + r.conf + "% încredere, media adevărată se află între " + fmtNum(r.lo, 4) + " și " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Marja de eroare: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marja ca parte din medie";
ctx.bar.setAttribute("aria-label", "Bară care arată marja de eroare ca parte din medie");
renderTable(ctx.breakBody, [
["Media eșantionului", fmtNum(r.m, 4)],
["Eroarea standard", fmtNum(r.se, 4)],
["Marja de eroare", fmtNum(r.margin, 4)],
["Limita inferioară", fmtNum(r.lo, 4)],
["Limita superioară", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Numărul de zaruri trebuie să fie între 1 și 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Fețele pe zar trebuie să fie între 2 și 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Numerele aleatoare sigure nu sunt disponibile în acest browser, deci nu se pot arunca zaruri." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Totalul " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Totalul " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "zar", "zaruri") + " aruncat " + r.rolls.join(" și ") + ", pentru un total de " + r.total + " dintr-un posibil " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Totalul: " + r.total;
ctx.legendB.textContent = "Cel mai mare posibil: " + mx;
ctx.bar.setAttribute("aria-label", "Bară care arată totalul față de cel mai mare total posibil");
var rows = r.rolls.map(function (roll, i) { return ["Zar " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Cel mai mic posibil", String(r.d)]);
rows.push(["Cel mai mare posibil", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 ridicat la o putere zero sau negativă nu este definit." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "O bază negativă cu un exponent zecimal nu este un număr real." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Rezultatul este prea mare pentru a fi arătat. Încearcă o bază sau un exponent mai mic." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " ridicat la puterea " + fmtNum(r.b, 2) + " este " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Rezultatul: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Arătat limitat la 100";
ctx.bar.setAttribute("aria-label", "Bară care arată rezultatul, limitat la 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Pătratul bazei", fmtNum(r.a * r.a, 4)],
["Rădăcina pătrată a bazei", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Nu este un număr real"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Suma de astăzi nu poate fi sub zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rata de creștere trebuie să fie între 0% și 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Anii trebuie să fie între 0 și 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Rezultatul este prea mare pentru a fi arătat. Încearcă o sumă, o rată sau un număr de ani mai mic." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " la " + fmtNum(r.r, 2) + "% pe an pentru " + r.y + " " + pluralWord(r.y, "an", "ani") + " crește la " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Suma de pornire: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Creșterea: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Bară care arată suma de pornire ca parte din valoarea viitoare");
renderTable(ctx.breakBody, [
["Suma de pornire", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Valoarea viitoare", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Fiecare flux de numerar trebuie să fie un număr. Verifică fluxul care scrie „" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Tastează cel puțin 2 fluxuri de numerar: banii investiți mai întâi, apoi banii care revin." };
if (flows[0] >= 0) return { state: "error", message: "Primul flux de numerar este banii investiți, deci introdu-l ca număr negativ." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Fluxurile de numerar nu trec niciodată de la negativ la pozitiv, deci nu există nicio rată internă de rentabilitate." };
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
return { state: "error", message: "Nu s-a putut găsi nicio rată internă de rentabilitate pentru aceste fluxuri de numerar." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Fluxurile de numerar " + joined + " dau o rată internă de rentabilitate de " + fmtNum(r.value, 4) + "% pe an."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Rata internă de rentabilitate: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Câștigul net: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Bară care arată rata de rentabilitate, din 100%");
renderTable(ctx.breakBody, [
["Fluxuri de numerar", joined],
["Bani intrați", fmtMoney("USD", totalIn)],
["Bani ieșiți", fmtMoney("USD", totalOut)],
["Câștigul net", fmtMoney("USD", totalIn - totalOut)],
["Rata internă de rentabilitate", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Numărul trebuie să fie peste zero: nicio putere a unei baze pozitive nu poate da zero sau un număr negativ." };
if (v.b <= 0) return { state: "error", message: "Baza trebuie să fie peste zero." };
if (v.b === 1) return { state: "error", message: "Baza nu trebuie să fie 1: 1 ridicat la orice putere este întotdeauna 1, deci nu poate da niciodată alt număr." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritmul lui " + fmtNum(r.x, 2) + " la bază " + fmtNum(r.b, 2) + " este " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Rezultatul logaritmului: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Arătat față de 10";
ctx.bar.setAttribute("aria-label", "Bară care arată rezultatul logaritmului față de 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logaritmul natural al numărului", fmtNum(Math.log(r.x), 10)],
["Logaritmul natural al bazei", fmtNum(Math.log(r.b), 10)],
["Rezultatul logaritmului", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Costul și prețul de vânzare nu pot fi sub zero." };
if (v.p === 0) return { state: "zero", message: "Prețul de vânzare este zero, deci marja nu poate fi calculată: suma se împarte la prețul de vânzare, iar împărțirea la zero nu are răspuns." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% marjă"; },
render: function (ctx, r) {
var sent = "Cost " + fmtMoney("USD", r.c) + " și prețul " + fmtMoney("USD", r.p) + " dau un profit de " + fmtMoney("USD", r.profit) + ": o marjă de " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " și un adaos de " + fmtNum(r.markup, 2) + "%."
: ". Adaosul nu este definit când costul este zero.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% marjă",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Cost: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Profitul: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Bară care arată costul ca parte din prețul de vânzare");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Prețul de vânzare", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Nedefinit (costul este zero)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Investiția trebuie să fie peste zero." };
if (v.c <= 0) return { state: "error", message: "Fluxul anual de numerar trebuie să fie peste zero, altfel investiția nu se plătește niciodată singură." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "an", "ani") + ", " + months + " " + pluralWord(months, "lună", "luni");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "O investiție de " + fmtMoney("USD", r.i) + " cu " + fmtMoney("USD", r.c) + " revenirea în fiecare an se plătește singură în " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Timpul de rambursare: " + r.text;
ctx.legendB.textContent = "Arătat față de 10 ani";
ctx.bar.setAttribute("aria-label", "Bară care arată timpul de rambursare față de 10 ani");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Fluxul anual de numerar", fmtMoney("USD", r.c)],
["Rambursarea în ani", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Alege o țară din listă." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Rata lunară și economiile actuale nu pot fi sub zero." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Anii până la pensie trebuie să fie între 1 și 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Creșterea anuală trebuie să fie între 0% și 30%." };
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
sentenceText: "Cu un " + info.name + ", plătind " + fmtMoney(sym, r.m) + " pe lună pentru " + r.y + " " + pluralWord(r.y, "an", "ani") + " la " + fmtNum(r.g, 2) + "% creștere anuală dă " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Plătit: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Creșterea: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Bară care arată banii plătiți ca parte din valoarea proiectată");
renderTable(ctx.breakBody, [
["Rata lunară", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Totalul plătit", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Valoarea proiectată", fmtMoney(sym, r.value)],
["Notă pentru " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Suma viitoare nu poate fi sub zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rata de actualizare trebuie să fie între 0% și 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Anii trebuie să fie între 0 și 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " în " + r.y + " " + pluralWord(r.y, "an", "ani") + " la o rată de actualizare de " + fmtNum(r.r, 2) + "% pe an valorează " + fmtMoney("USD", r.value) + " astăzi."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Valoarea actuală: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Reducere: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Bară care arată valoarea actuală ca parte din suma viitoare");
renderTable(ctx.breakBody, [
["Suma viitoare", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Valoarea actuală", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Primul număr (a) este zero, deci aceasta nu este o ecuație pătratică. Tastează o valoare a lui a care nu este zero." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Nicio rădăcină reală: discriminantul este " + fmtNum(disc, 4) + ", care este sub zero, deci rădăcina sa pătrată nu este un număr real, iar curba nu traversează niciodată axa x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (rădăcină repetată)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (rădăcină repetată)";
sent = "Pentru " + eq + ", discriminantul este 0, deci există o singură rădăcină repetată: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Pentru " + eq + ", rădăcinile sunt x = " + fmtNum(r.r1, 4) + " și x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminantul: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Arătat limitat la 100";
ctx.bar.setAttribute("aria-label", "Bară care arată discriminantul, limitat la 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Rădăcina 1", fmtNum(r.r1, 4)],
["Rădăcina 2", r.repeated ? "Aceeași rădăcină (repetată)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Sumele nu pot fi sub zero." };
if (v.c === 0) return { state: "zero", message: "Suma investită este zero, deci randamentul nu poate fi calculat: suma se împarte la suma investită, iar împărțirea la zero nu are răspuns." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investind " + fmtMoney("USD", r.c) + " și primind " + fmtMoney("USD", r.v) + " este o " + (r.gain >= 0 ? "gain" : "loss") + " de " + fmtMoney("USD", Math.abs(r.gain)) + ", un randament de " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Primit: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investit: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Bară care arată suma primită față de cea mai mare dintre cele două sume");
renderTable(ctx.breakBody, [
["Suma investită", fmtMoney("USD", r.c)],
["Suma primită", fmtMoney("USD", r.v)],
["Câștig sau pierdere", fmtMoney("USD", r.gain)],
["Rentabilitatea investiției", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Cifrele romane acoperă doar de la 1 la 3,999. Tastează un număr în acel interval." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Aceasta nu este o cifră romană validă scrisă în modul standard. Folosește literele I, V, X, L, C, D și M, cu regula scăderii — de exemplu, IV pentru 4, nu IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Tastează un număr de la 1 la 3,999 sau o cifră romană folosind literele I, V, X, L, C, D și M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " ca număr este " + fmtNum(r.value, 0) + ".";
rows = [["Cifra romană", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " în cifre romane este " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Cifra romană", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Numărul: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Arătat față de 3,999, cea mai mare cifră romană aici";
ctx.bar.setAttribute("aria-label", "Bară care arată numărul față de 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Alege un nivel de încredere din listă." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populația trebuie să fie de cel puțin 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populația trebuie să fie de cel mult 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Marja de eroare trebuie să fie între 1% și 50%." };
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
sentenceText: "Sondaj " + r.value + " " + pluralWord(r.value, "persoană", "persoane") + " dintr-o populație de " + fmtNum(r.pop, 0) + " pentru a obține un " + r.conf + "% nivel de încredere cu un " + fmtNum(r.e, 2) + "% marjă de eroare."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Eșantionul necesar: " + r.value + " persoane";
ctx.legendB.textContent = "Eșantionul ca parte din populație";
ctx.bar.setAttribute("aria-label", "Bară care arată eșantionul ca parte din populație");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Nivelul de încredere", r.conf + "%"],
["Marja de eroare", fmtNum(r.e, 2) + "%"],
["Mărimea neajustată", String(Math.ceil(r.n0))],
["Mărimea necesară a eșantionului", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Cele două puncte au aceeași valoare x, deci dreapta este verticală și panta nu este definită." };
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
sentenceText: "Dreapta prin (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") și (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") are o pantă de " + fmtNum(r.value, 4) + " și ecuația " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Panta: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Arătat față de o pantă de 10";
ctx.bar.setAttribute("aria-label", "Bară care arată panta față de 10");
renderTable(ctx.breakBody, [
["Punctul 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Punctul 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Suma împrumutului nu poate fi sub zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Durata împrumutului trebuie să fie între 1 și 50 de ani." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Rata anuală a dobânzii trebuie să fie între 0% și 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Împrumutul " + fmtMoney("USD", r.p) + " la " + fmtNum(r.r, 2) + "% pe an pentru " + r.y + " " + pluralWord(r.y, "an", "ani") + " costă " + fmtMoney("USD", r.value) + " pe lună."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Suma împrumutului: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Dobânda: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Bară care arată suma împrumutului ca parte din totalul plătit");
renderTable(ctx.breakBody, [
["Rata lunară", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Suma împrumutului", fmtMoney("USD", r.p)],
["Totalul plătit", fmtMoney("USD", r.total)],
["Dobânda totală", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Tastează ora de intrare de " + label + " ca HH:MM, cu ore de la 00 la 23 și minute de la 00 la 59." };
if (!pout) return { state: "error", message: "Tastează ora de ieșire de " + label + " ca HH:MM, cu ore de la 00 la 23 și minute de la 00 la 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Pauza neplătită trebuie să fie între 0 și 480 de minute pe zi." };
if (rate < 0) return { state: "error", message: "Tariful orar de plată nu poate fi sub zero." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Ora de ieșire trebuie să fie după ora de intrare de " + day.label + ". Turele care trec de miezul nopții nu sunt acoperite aici." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Pauza este mai lungă decât tura de " + day.label + ". Scurtează pauza sau verifică orele." };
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
sentenceText: "Săptămâna aceasta: " + fmtNum(r.totalH, 2) + " ore în total, inclusiv " + fmtNum(r.overtime, 2) + " ore de ore suplimentare, la " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Orele totale: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Ore față de o săptămână de 40 de ore";
ctx.bar.setAttribute("aria-label", "Bară care arată orele totale față de o săptămână de 40 de ore");
renderTable(ctx.breakBody, r.rows.concat([
["Orele totale", fmtNum(r.totalH, 2)],
["Ore suplimentare", fmtNum(r.overtime, 2)],
["Tariful orar", fmtMoney("USD", r.rate)],
["Plata totală", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Alege o dată validă." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Acea dată nu există. Alege o dată reală." };
if (y < 1900 || y > 2100) return { state: "error", message: "Datele trebuie să fie între 1900 și 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Tastează ora ca HH:MM, cu ore de la 00 la 23 și minute de la 00 la 59 — de exemplu, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Acel fus orar nu este cunoscut de acest browser." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Acel fus orar nu este cunoscut de acest browser." };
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
sentenceText: r.timeRaw + " pe " + r.srcDate + " în " + r.fromTz + " este " + r.value + " pe " + r.dstDate + " în " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Ora în " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Ora zilei în noul fus";
ctx.bar.setAttribute("aria-label", "Bară care arată ora zilei în noul fus");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Ora în " + r.fromTz, r.timeRaw],
["Ora în " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Abaterea standard nu poate fi sub zero." };
if (v.s === 0) return { state: "zero", message: "Abaterea standard este zero, deci scorul z nu poate fi calculat: suma se împarte la abaterea standard, iar împărțirea la zero nu are răspuns." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "O valoare de " + fmtNum(r.v, 2) + " cu o medie de " + fmtNum(r.m, 2) + " și o abatere standard de " + fmtNum(r.s, 2) + " are un scor z de " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Scorul z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Arătat pe o scară de la -3 la +3";
ctx.bar.setAttribute("aria-label", "Bară care arată scorul z pe o scară de la -3 la +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Abaterea standard", fmtNum(r.s, 2)],
["Diferența față de medie", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Panta (m)", min: -50, max: 50 },
          { id: "b", label: "Ordonata la origine (b)", min: -50, max: 50 }
        ], "Tastează panta și ordonata la origine, alege semnul inegalității, iar graficul apare aici \u2014 fără niciun buton de apăsat.");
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
        var sideWord = r.above ? "deasupra" : "sub";
        var tpText = r.tp
          ? "Testează punctul (" + r.tp.x + ", " + r.tp.y + "): dă " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", ceea ce este " + (r.tp.sat ? "adevărat \u2014 așa că partea care conține (" + r.tp.x + ", " + r.tp.y + ") este hașurată." : "fals \u2014 așa că partea fără (" + r.tp.x + ", " + r.tp.y + ") este hașurată.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Hașurează " + sideWord + " dreptei de frontieră " + (r.strict ? "întrerupte" : "continue") + " y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Partea hașurată: " + sideWord + " dreptei";
        if (ctx.legendB) ctx.legendB.textContent = "Frontieră: " + (r.strict ? "întreruptă (punctele de pe dreaptă nu contează)" : "continuă (punctele de pe dreaptă contează)");
        renderTable(ctx.breakBody, [
          ["Inegalitatea (rezultatul tău)", r.ineq],
          ["Dreapta de frontieră", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "întreruptă, pentru că semnul este strict" : "continuă, pentru că semnul include egalitatea")],
          ["Partea hașurată", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " dreptei"],
          ["Punct de test", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "adevărat, așa că partea lui este hașurată" : "fals, așa că cealaltă parte este hașurată") : "\u2014"],
          ["Panta (m)", fmtSci(r.m)],
          ["Ordonata la origine (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Tastează unul sau mai multe puncte mai sus \u2014 ca 3,-2 sau mai multe separate prin punct și virgulă, ca 3,-2; 5,4 \u2014 iar reflexia apare aici. Fără niciun buton de apăsat." };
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
        if (bad !== null) return { state: "invalid", message: "\u201E" + bad + "\u201D nu este un punct pe care acest instrument îl poate citi. Scrie fiecare punct ca x,y cu numere și separă mai multe puncte cu punct și virgulă." };
        if (!orig.length) return { state: "empty", message: "Tastează unul sau mai multe puncte mai sus \u2014 ca 3,-2 \u2014 iar reflexia apare aici." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "axa x" : mode === "y" ? "axa y" : "origine";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): coordonata x rămâne, coordonata y își schimbă semnul."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): coordonata y rămâne, coordonata x își schimbă semnul."
          : "(x, y) \u2192 (\u2212x, \u2212y): ambele coordonate își schimbă semnul.";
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
          sentenceText: "Reflectat față de " + r.modeLabel + ": " + r.value + ". Regula este " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Dreapta oglindă: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Puncte: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") reflectat față de " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Regula", r.rule]);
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
          g2.fillText("gri = original, verde = reflectat", 8, 16);
        }
      }
    };

