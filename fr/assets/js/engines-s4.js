ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "La somme forfaitaire ne peut pas être inférieure à zéro." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Les années de paiement doivent être entre 1 et 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Le taux d'intérêt annuel doit être entre 0 % et 100 %." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Une somme forfaitaire de " + fmtMoney("USD", r.p) + " à " + fmtNum(r.r, 2) + "% par an payés sur " + r.y + " " + pluralWord(r.y, "an", "ans") + " donne " + fmtMoney("USD", r.value) + " par mois."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Somme forfaitaire : " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Part d'intérêts : " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barre montrant la somme forfaitaire en part du revenu total");
renderTable(ctx.breakBody, [
["Revenu mensuel", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Somme forfaitaire", fmtMoney("USD", r.p)],
["Revenu total", fmtMoney("USD", r.total)],
["Part d'intérêts", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Choisissez une base dans la liste : binaire, octal, décimal ou hexadécimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 et 1 seulement", 8: "0 à 7 seulement", 10: "0 à 9 seulement", 16: "0-9 et A-F seulement" }[frm];
if (!re.test(val)) return { state: "error", message: "Ce n'est pas un " + name + " nombre : " + name + " chiffres sont " + digits + "." };
if (val.length > 64) return { state: "error", message: "Ce nombre a plus de 64 chiffres. Saisissez un nombre de 64 chiffres maximum." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " en décimal = " + r.value.toString(2) + " en binaire, " + r.value.toString(8) + " en octal, " + r.value.toString(16).toUpperCase() + " en hexadécimal";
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
valid: true, resultText: dd + " en décimal = " + b + " en binaire, " + o + " en octal, " + h + " en hexadécimal",
sentenceText: shown + " en " + names[r.frm] + " est " + b + " en binaire, " + o + " en octal et " + h + " en hexadécimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Les uns dans la forme binaire : " + ones + " de " + b.length + " bits";
ctx.legendB.textContent = "Part des bits 1 dans la forme binaire";
ctx.bar.setAttribute("aria-label", "Barre montrant la part des bits 1 dans la forme binaire");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Nombre de bits 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Les coûts et l'aide ne peuvent pas être inférieurs à zéro." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Les années d'études doivent être entre 1 et 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "L'aide financière dépasse les frais de scolarité annuels plus les frais de vie, le total serait donc inférieur à zéro. Vérifiez le montant de l'aide." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Frais de scolarité de " + fmtMoney("USD", r.t) + " par an et des frais de vie de " + fmtMoney("USD", r.l) + " par an pour " + r.y + " " + pluralWord(r.y, "an", "ans") + ", moins " + fmtMoney("USD", r.a) + " par an d'aide, soit " + fmtMoney("USD", r.value) + " au total."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Total des frais de scolarité : " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Total de vie : " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Barre montrant les frais de scolarité en part des frais de scolarité plus les frais de vie");
renderTable(ctx.breakBody, [
["Total des frais de scolarité", fmtMoney("USD", r.tt)],
["Total des frais de vie", fmtMoney("USD", r.lt)],
["Total de l'aide", fmtMoney("USD", r.at)],
["Coût total", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Les ventes totales ne peuvent pas être inférieures à zéro." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Le taux de commission doit être entre 0 % et 100 %." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Ventes de " + fmtMoney("USD", r.s) + " à un taux de commission de " + fmtNum(r.r, 2) + "% gagnent " + fmtMoney("USD", r.value) + " en commission."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Commission : " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Ventes : " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Barre montrant la commission en part des ventes");
renderTable(ctx.breakBody, [
["Ventes totales", fmtMoney("USD", r.s)],
["Taux de commission", fmtNum(r.r, 2) + "%"],
["Commission gagnée", fmtMoney("USD", r.value)],
["Commission par $1,000 de ventes", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Choisissez un niveau de confiance dans la liste." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "La taille de l'échantillon doit être d'au moins 2. Un échantillon d'un seul ne peut pas donner d'intervalle de confiance." };
if (v.n > 1000000) return { state: "error", message: "La taille de l'échantillon ne doit pas dépasser 1,000,000." };
if (v.s <= 0) return { state: "error", message: "L'écart type doit être supérieur à zéro." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " à " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " à " + fmtNum(r.hi, 4),
sentenceText: "Avec " + r.conf + "% de confiance, la vraie moyenne se situe entre " + fmtNum(r.lo, 4) + " et " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Marge d'erreur : " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marge en part de la moyenne";
ctx.bar.setAttribute("aria-label", "Barre montrant la marge d'erreur en part de la moyenne");
renderTable(ctx.breakBody, [
["Moyenne de l'échantillon", fmtNum(r.m, 4)],
["Erreur standard", fmtNum(r.se, 4)],
["Marge d'erreur", fmtNum(r.margin, 4)],
["Limite inférieure", fmtNum(r.lo, 4)],
["Limite supérieure", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Le nombre de dés doit être entre 1 et 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Le nombre de faces par dé doit être entre 2 et 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Les nombres aléatoires sécurisés ne sont pas disponibles dans ce navigateur, aucun dé ne peut donc être lancé." };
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
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " lancé " + r.rolls.join(" et ") + ", pour un total de " + r.total + " sur un possible " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Total : " + r.total;
ctx.legendB.textContent = "Le plus élevé possible : " + mx;
ctx.bar.setAttribute("aria-label", "Barre montrant le total par rapport au total le plus élevé possible");
var rows = r.rolls.map(function (roll, i) { return ["Dé " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Le plus bas possible", String(r.d)]);
rows.push(["Le plus élevé possible", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 à la puissance zéro ou négative n'est pas défini." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Une base négative avec un exposant décimal n'est pas un nombre réel." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Le résultat est trop grand pour être affiché. Essayez une base ou un exposant plus petit." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " à la puissance " + fmtNum(r.b, 2) + " est " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Résultat : " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Affiché plafonné à 100";
ctx.bar.setAttribute("aria-label", "Barre montrant le résultat, plafonné à 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Carré de la base", fmtNum(r.a * r.a, 4)],
["Racine carrée de la base", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Pas un nombre réel"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Le montant d'aujourd'hui ne peut pas être inférieur à zéro." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Le taux de croissance doit être entre 0 % et 100 %." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Les années doivent être entre 0 et 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Le résultat est trop grand pour être affiché. Essayez un montant, un taux ou un nombre d'années plus petit." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " à " + fmtNum(r.r, 2) + "% par an pour " + r.y + " " + pluralWord(r.y, "an", "ans") + " croît jusqu'à " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Montant de départ : " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Croissance : " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Barre montrant le montant de départ en part de la valeur future");
renderTable(ctx.breakBody, [
["Montant de départ", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Valeur future", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Chaque flux de trésorerie doit être un nombre. Vérifiez le flux qui indique « " + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Saisissez au moins 2 flux de trésorerie : l'argent investi d'abord, puis l'argent qui revient." };
if (flows[0] >= 0) return { state: "error", message: "Le premier flux de trésorerie est l'argent investi, saisissez-le donc en nombre négatif." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Les flux de trésorerie ne passent jamais de négatif à positif, il n'existe donc pas de taux de rendement interne." };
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
return { state: "error", message: "Aucun taux de rendement interne n'a pu être trouvé pour ces flux de trésorerie." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Les flux de trésorerie " + joined + " donnent un taux de rendement interne de " + fmtNum(r.value, 4) + "% par an."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Taux de rendement interne : " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Gain net : " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Barre montrant le taux de rendement, sur 100 %");
renderTable(ctx.breakBody, [
["Flux de trésorerie", joined],
["Argent entrant", fmtMoney("USD", totalIn)],
["Argent sortant", fmtMoney("USD", totalOut)],
["Gain net", fmtMoney("USD", totalIn - totalOut)],
["Taux de rendement interne", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Le nombre doit être supérieur à zéro : aucune puissance d'une base positive ne peut donner zéro ou un nombre négatif." };
if (v.b <= 0) return { state: "error", message: "La base doit être supérieure à zéro." };
if (v.b === 1) return { state: "error", message: "La base ne doit pas être 1 : 1 élevé à n'importe quelle puissance donne toujours 1, il ne peut donc jamais donner un autre nombre." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Le logarithme de " + fmtNum(r.x, 2) + " à la base " + fmtNum(r.b, 2) + " est " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Résultat du log : " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Affiché par rapport à 10";
ctx.bar.setAttribute("aria-label", "Barre montrant le résultat du log par rapport à 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logarithme naturel du nombre", fmtNum(Math.log(r.x), 10)],
["Logarithme naturel de la base", fmtNum(Math.log(r.b), 10)],
["Résultat du log", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Le coût et le prix de vente ne peuvent pas être inférieurs à zéro." };
if (v.p === 0) return { state: "zero", message: "Le prix de vente est nul, la marge ne peut donc pas être calculée : la somme est divisée par le prix de vente, et diviser par zéro n'a pas de réponse." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% de marge"; },
render: function (ctx, r) {
var sent = "Coût " + fmtMoney("USD", r.c) + " et le prix " + fmtMoney("USD", r.p) + " donnent un bénéfice de " + fmtMoney("USD", r.profit) + ": une marge de " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " et une majoration de " + fmtNum(r.markup, 2) + "%."
: ". La majoration n'est pas définie quand le coût est nul.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% de marge",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Coût : " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Bénéfice : " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Barre montrant le coût en part du prix de vente");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Prix de vente", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Non défini (le coût est nul)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "L'investissement doit être supérieur à zéro." };
if (v.c <= 0) return { state: "error", message: "Le flux de trésorerie annuel doit être supérieur à zéro, sinon l'investissement ne se rembourse jamais." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "an", "ans") + ", " + months + " " + pluralWord(months, "mois", "mois");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Un investissement de " + fmtMoney("USD", r.i) + " avec " + fmtMoney("USD", r.c) + " qui reviennent chaque année se remboursent en " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Délai de remboursement : " + r.text;
ctx.legendB.textContent = "Affiché par rapport à 10 ans";
ctx.bar.setAttribute("aria-label", "Barre montrant le délai de remboursement par rapport à 10 ans");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Flux de trésorerie annuel", fmtMoney("USD", r.c)],
["Remboursement en années", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Choisissez un pays dans la liste." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Le paiement mensuel et l'épargne actuelle ne peuvent pas être inférieurs à zéro." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Les années jusqu'à la retraite doivent être entre 1 et 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "La croissance annuelle doit être entre 0 % et 30 %." };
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
sentenceText: "Avec un " + info.name + ", en payant " + fmtMoney(sym, r.m) + " par mois pour " + r.y + " " + pluralWord(r.y, "an", "ans") + " à " + fmtNum(r.g, 2) + "% de croissance annuelle donnent " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Versé : " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Croissance : " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Barre montrant l'argent versé en part de la valeur prévue");
renderTable(ctx.breakBody, [
["Paiement mensuel", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Total versé", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Valeur prévue", fmtMoney(sym, r.value)],
["Note pour le " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Le montant futur ne peut pas être inférieur à zéro." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Le taux de remise doit être entre 0 % et 100 %." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Les années doivent être entre 0 et 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " en " + r.y + " " + pluralWord(r.y, "an", "ans") + " à un taux de remise de " + fmtNum(r.r, 2) + "% par an valent " + fmtMoney("USD", r.value) + " aujourd'hui."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Valeur actuelle : " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Remise : " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant la valeur actuelle en part du montant futur");
renderTable(ctx.breakBody, [
["Montant futur", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Valeur actuelle", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Le premier nombre (a) est zéro, ce n'est donc pas une équation du second degré. Saisissez une valeur de a différente de zéro." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Aucune racine réelle : le discriminant est " + fmtNum(disc, 4) + ", ce qui est inférieur à zéro, sa racine carrée n'est donc pas un nombre réel et la courbe ne croise jamais l'axe des x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (racine répétée)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (racine répétée)";
sent = "Pour " + eq + ", le discriminant est 0, donc il y a une racine répétée : x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Pour " + eq + ", les racines sont x = " + fmtNum(r.r1, 4) + " et x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminant : " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Affiché plafonné à 100";
ctx.bar.setAttribute("aria-label", "Barre montrant le discriminant, plafonné à 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Racine 1", fmtNum(r.r1, 4)],
["Racine 2", r.repeated ? "Même racine (répétée)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Les montants ne peuvent pas être inférieurs à zéro." };
if (v.c === 0) return { state: "zero", message: "Le montant investi est nul, le rendement ne peut donc pas être calculé : la somme est divisée par le montant investi, et diviser par zéro n'a pas de réponse." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Investissement " + fmtMoney("USD", r.c) + " et en recevant " + fmtMoney("USD", r.v) + " est un " + (r.gain >= 0 ? "gain" : "loss") + " de " + fmtMoney("USD", Math.abs(r.gain)) + ", un rendement de " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Reçu : " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investi : " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Barre montrant le montant reçu par rapport au plus grand des deux montants");
renderTable(ctx.breakBody, [
["Montant investi", fmtMoney("USD", r.c)],
["Montant reçu", fmtMoney("USD", r.v)],
["Gain ou perte", fmtMoney("USD", r.gain)],
["Rendement de l'investissement", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Les chiffres romains couvrent uniquement 1 à 3,999. Saisissez un nombre dans cette plage." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Ce n'est pas un chiffre romain valide écrit de la façon standard. Utilisez les lettres I, V, X, L, C, D et M, avec la règle de soustraction — par exemple, IV pour 4, et non IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Saisissez un nombre de 1 à 3,999, ou un chiffre romain en utilisant les lettres I, V, X, L, C, D et M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " en nombre est " + fmtNum(r.value, 0) + ".";
rows = [["Chiffre romain", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " en chiffres romains est " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Chiffre romain", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Nombre : " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Affiché par rapport à 3,999, le plus grand chiffre romain ici";
ctx.bar.setAttribute("aria-label", "Barre montrant le nombre par rapport à 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Choisissez un niveau de confiance dans la liste." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "La population doit être d'au moins 10." };
if (v.pop > 1000000000) return { state: "error", message: "La population ne doit pas dépasser 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "La marge d'erreur doit être entre 1 % et 50 %." };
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
sentenceText: "Enquête " + r.value + " " + pluralWord(r.value, "personne", "personnes") + " sur une population de " + fmtNum(r.pop, 0) + " pour obtenir un " + r.conf + "% de niveau de confiance avec un " + fmtNum(r.e, 2) + "% de marge d'erreur."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Échantillon nécessaire : " + r.value + " personnes";
ctx.legendB.textContent = "Échantillon en part de la population";
ctx.bar.setAttribute("aria-label", "Barre montrant l'échantillon en part de la population");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Niveau de confiance", r.conf + "%"],
["Marge d'erreur", fmtNum(r.e, 2) + "%"],
["Taille non ajustée", String(Math.ceil(r.n0))],
["Taille d'échantillon nécessaire", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Les deux points ont la même valeur x, la droite est donc verticale et la pente n'est pas définie." };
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
sentenceText: "La droite passant par (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") et (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") a une pente de " + fmtNum(r.value, 4) + " et l'équation " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Pente : " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Affiché par rapport à une pente de 10";
ctx.bar.setAttribute("aria-label", "Barre montrant la pente par rapport à 10");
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
if (v.p < 0) return { state: "error", message: "Le montant du prêt ne peut pas être inférieur à zéro." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "La durée du prêt doit être entre 1 et 50 ans." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Le taux d'intérêt annuel doit être entre 0 % et 100 %." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Emprunt " + fmtMoney("USD", r.p) + " à " + fmtNum(r.r, 2) + "% par an pour " + r.y + " " + pluralWord(r.y, "an", "ans") + " coûte " + fmtMoney("USD", r.value) + " par mois."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Montant du prêt : " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Intérêts : " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barre montrant le montant du prêt en part du total payé");
renderTable(ctx.breakBody, [
["Paiement mensuel", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Montant du prêt", fmtMoney("USD", r.p)],
["Total payé", fmtMoney("USD", r.total)],
["Intérêts totaux", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Saisissez l'heure d'arrivée le " + label + " au format HH:MM, avec des heures de 00 à 23 et des minutes de 00 à 59." };
if (!pout) return { state: "error", message: "Saisissez l'heure de départ le " + label + " au format HH:MM, avec des heures de 00 à 23 et des minutes de 00 à 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "La pause non payée doit être entre 0 et 480 minutes par jour." };
if (rate < 0) return { state: "error", message: "Le taux de rémunération horaire ne peut pas être inférieur à zéro." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "L'heure de départ doit être après l'heure d'arrivée le " + day.label + ". Les quarts qui dépassent minuit ne sont pas couverts ici." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "La pause est plus longue que le quart le " + day.label + ". Raccourcissez la pause ou vérifiez les heures." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " heures"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " heures",
sentenceText: "Cette semaine : " + fmtNum(r.totalH, 2) + " heures au total, dont " + fmtNum(r.overtime, 2) + " heures supplémentaires, à " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Heures totales : " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Heures par rapport à une semaine de 40 heures";
ctx.bar.setAttribute("aria-label", "Barre montrant les heures totales par rapport à une semaine de 40 heures");
renderTable(ctx.breakBody, r.rows.concat([
["Heures totales", fmtNum(r.totalH, 2)],
["Heures supplémentaires", fmtNum(r.overtime, 2)],
["Taux horaire", fmtMoney("USD", r.rate)],
["Salaire total", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Choisissez une date valide." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Cette date n'existe pas. Choisissez une vraie date." };
if (y < 1900 || y > 2100) return { state: "error", message: "Les dates doivent être entre 1900 et 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Saisissez l'heure au format HH:MM, avec des heures de 00 à 23 et des minutes de 00 à 59 — par exemple, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Ce fuseau horaire n'est pas connu de ce navigateur." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Ce fuseau horaire n'est pas connu de ce navigateur." };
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
sentenceText: r.timeRaw + " sur " + r.srcDate + " en " + r.fromTz + " est " + r.value + " sur " + r.dstDate + " en " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Heure à " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Heure du jour dans le nouveau fuseau";
ctx.bar.setAttribute("aria-label", "Barre montrant l'heure du jour dans le nouveau fuseau");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Heure à " + r.fromTz, r.timeRaw],
["Heure à " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "L'écart type ne peut pas être inférieur à zéro." };
if (v.s === 0) return { state: "zero", message: "L'écart type est nul, le score z ne peut donc pas être calculé : la somme est divisée par l'écart type, et diviser par zéro n'a pas de réponse." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Une valeur de " + fmtNum(r.v, 2) + " avec une moyenne de " + fmtNum(r.m, 2) + " et un écart type de " + fmtNum(r.s, 2) + " a un score z de " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Score z : " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Affiché sur une échelle de -3 à +3";
ctx.bar.setAttribute("aria-label", "Barre montrant le score z sur une échelle de -3 à +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Écart type", fmtNum(r.s, 2)],
["Différence par rapport à la moyenne", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Pente (m)", min: -50, max: 50 },
          { id: "b", label: "Ordonnée à l’origine (b)", min: -50, max: 50 }
        ], "Saisissez la pente et l’ordonnée à l’origine, choisissez le signe d’inégalité, et le graphique apparaît ici — aucun bouton à presser.");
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
        var sideWord = r.above ? "au-dessus" : "en dessous";
        var tpText = r.tp
          ? "Testez le point (" + r.tp.x + ", " + r.tp.y + ") : cela donne " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", ce qui est " + (r.tp.sat ? "vrai — donc le côté contenant (" + r.tp.x + ", " + r.tp.y + ") est ombré." : "faux — donc le côté sans (" + r.tp.x + ", " + r.tp.y + ") est ombré.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Ombrez " + sideWord + " " + (r.strict ? "en pointillés" : "pleine") + " la droite frontière y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Côté ombré : " + sideWord + " la droite";
        if (ctx.legendB) ctx.legendB.textContent = "Frontière : " + (r.strict ? "en pointillés (les points sur la droite ne comptent pas)" : "pleine (les points sur la droite comptent)");
        renderTable(ctx.breakBody, [
          ["Inégalité (votre résultat)", r.ineq],
          ["Droite frontière", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "en pointillés, car le signe est strict" : "pleine, car le signe inclut l’égalité")],
          ["Côté ombré", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " la droite"],
          ["Point de test", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") → " + (r.tp.sat ? "vrai, donc son côté est ombré" : "faux, donc l’autre côté est ombré") : "\u2014"],
          ["Pente (m)", fmtSci(r.m)],
          ["Ordonnée à l’origine (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Saisissez un ou plusieurs points ci-dessus — comme 3,-2 ou plusieurs séparés par des points-virgules, comme 3,-2 ; 5,4 — et la réflexion apparaît ici. Aucun bouton à presser." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + " » n’est pas un point que cet outil peut lire. Écrivez chaque point sous la forme x,y avec des nombres, et séparez plusieurs points par des points-virgules." };
        if (!orig.length) return { state: "empty", message: "Saisissez un ou plusieurs points ci-dessus — comme 3,-2 — et la réflexion apparaît ici." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "l’axe x" : mode === "y" ? "l’axe y" : "l’origine";
        var rule = mode === "x" ? "(x, y) → (x, −y) : l’abscisse reste, l’ordonnée change de signe."
          : mode === "y" ? "(x, y) → (−x, y) : l’ordonnée reste, l’abscisse change de signe."
          : "(x, y) → (−x, −y) : les deux coordonnées changent de signe.";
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
          sentenceText: "Réfléchi par rapport à " + r.modeLabel + " : " + r.value + ". La règle est " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Droite miroir : " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Points : " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") réfléchi par rapport à " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Règle", r.rule]);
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
          g2.fillText("gris = original, vert = réfléchi", 8, 16);
        }
      }
    };

