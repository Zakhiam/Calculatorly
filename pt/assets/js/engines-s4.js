ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "O montante único não pode ser inferior a zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Os anos de pagamentos têm de estar entre 1 e 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A taxa de juro anual tem de estar entre 0% e 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Um montante único de " + fmtMoney("USD", r.p) + " às " + fmtNum(r.r, 2) + "% ao ano pago ao longo de " + r.y + " " + pluralWord(r.y, "ano", "anos") + " dá " + fmtMoney("USD", r.value) + " por mês."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Montante único: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Parte dos juros: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante único como parte do rendimento total");
renderTable(ctx.breakBody, [
["Rendimento mensal", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Montante único", fmtMoney("USD", r.p)],
["Rendimento total", fmtMoney("USD", r.total)],
["Parte dos juros", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Escolha uma base da lista: binário, octal, decimal ou hexadecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "apenas 0 e 1", 8: "apenas 0 a 7", 10: "apenas 0 a 9", 16: "apenas 0-9 e A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Isso não é um " + name + " número: " + name + " algarismos são " + digits + "." };
if (val.length > 64) return { state: "error", message: "Esse número tem mais de 64 algarismos. Escreva um número com até 64 algarismos." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " em decimal = " + r.value.toString(2) + " em binário, " + r.value.toString(8) + " em octal, " + r.value.toString(16).toUpperCase() + " em hexadecimal";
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
valid: true, resultText: dd + " em decimal = " + b + " em binário, " + o + " em octal, " + h + " em hexadecimal",
sentenceText: shown + " em " + names[r.frm] + " é " + b + " em binário, " + o + " em octal e " + h + " em hexadecimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Uns na forma binária: " + ones + " de " + b.length + " bits";
ctx.legendB.textContent = "Parte de bits 1 na forma binária";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a parte de bits 1 na forma binária");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Número de bits 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Os custos e a ajuda não podem ser inferiores a zero." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Os anos de estudo têm de estar entre 1 e 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "A ajuda financeira é superior às propinas anuais mais os custos de vida, por isso o total ficaria abaixo de zero. Verifique o valor da ajuda." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Propinas de " + fmtMoney("USD", r.t) + " por ano e custos de vida de " + fmtMoney("USD", r.l) + " por ano durante " + r.y + " " + pluralWord(r.y, "ano", "anos") + ", menos " + fmtMoney("USD", r.a) + " por ano de ajuda, totalizam " + fmtMoney("USD", r.value) + " no total."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Total das propinas: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Total dos custos de vida: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as propinas como parte das propinas mais os custos de vida");
renderTable(ctx.breakBody, [
["Total das propinas", fmtMoney("USD", r.tt)],
["Total dos custos de vida", fmtMoney("USD", r.lt)],
["Total da ajuda", fmtMoney("USD", r.at)],
["Custo total", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "As vendas totais não podem ser inferiores a zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A taxa de comissão tem de estar entre 0% e 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Vendas de " + fmtMoney("USD", r.s) + " com uma taxa de comissão de " + fmtNum(r.r, 2) + "% ganham " + fmtMoney("USD", r.value) + " em comissão."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Comissão: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vendas: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a comissão como parte das vendas");
renderTable(ctx.breakBody, [
["Vendas totais", fmtMoney("USD", r.s)],
["Taxa de comissão", fmtNum(r.r, 2) + "%"],
["Comissão ganha", fmtMoney("USD", r.value)],
["Comissão por cada $1,000 de vendas", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Escolha um nível de confiança da lista." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "O tamanho da amostra tem de ser pelo menos 2. Uma amostra de um só não pode dar um intervalo de confiança." };
if (v.n > 1000000) return { state: "error", message: "O tamanho da amostra não pode ser superior a 1,000,000." };
if (v.s <= 0) return { state: "error", message: "O desvio-padrão tem de ser superior a zero." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " a " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " a " + fmtNum(r.hi, 4),
sentenceText: "Com " + r.conf + "% de confiança, a verdadeira média está entre " + fmtNum(r.lo, 4) + " e " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margem de erro: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margem como parte da média";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a margem de erro como parte da média");
renderTable(ctx.breakBody, [
["Média da amostra", fmtNum(r.m, 4)],
["Erro-padrão", fmtNum(r.se, 4)],
["Margem de erro", fmtNum(r.margin, 4)],
["Limite inferior", fmtNum(r.lo, 4)],
["Limite superior", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "O número de dados tem de estar entre 1 e 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Os lados por dado têm de estar entre 2 e 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Os números aleatórios seguros não estão disponíveis neste navegador, por isso não é possível lançar dados." };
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
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " rolado " + r.rolls.join(" e ") + ", num total de " + r.total + " de um possível " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Total: " + r.total;
ctx.legendB.textContent = "Máximo possível: " + mx;
ctx.bar.setAttribute("aria-label", "Barra a mostrar o total em relação ao maior total possível");
var rows = r.rolls.map(function (roll, i) { return ["Dado " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Mínimo possível", String(r.d)]);
rows.push(["Máximo possível", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 elevado a uma potência zero ou negativa não está definido." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Uma base negativa com um expoente decimal não é um número real." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "O resultado é demasiado grande para mostrar. Experimente uma base ou um expoente menor." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " elevado à potência " + fmtNum(r.b, 2) + " é " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resultado: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado com limite de 100";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o resultado, limitado a 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Quadrado da base", fmtNum(r.a * r.a, 4)],
["Raiz quadrada da base", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Não é um número real"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "O montante de hoje não pode ser inferior a zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A taxa de crescimento tem de estar entre 0% e 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Os anos têm de estar entre 0 e 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "O resultado é demasiado grande para mostrar. Experimente um montante, uma taxa ou um número de anos menor." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " às " + fmtNum(r.r, 2) + "% ao ano durante " + r.y + " " + pluralWord(r.y, "ano", "anos") + " cresce para " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Montante inicial: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Crescimento: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante inicial como parte do valor futuro");
renderTable(ctx.breakBody, [
["Montante inicial", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Valor futuro", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Cada fluxo de caixa tem de ser um número. Verifique o fluxo que diz “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Escreva pelo menos 2 fluxos de caixa: primeiro o dinheiro investido, depois o dinheiro que volta." };
if (flows[0] >= 0) return { state: "error", message: "O primeiro fluxo de caixa é o dinheiro investido, por isso introduza-o como um número negativo." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Os fluxos de caixa nunca mudam de negativo para positivo, por isso não existe taxa interna de retorno." };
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
return { state: "error", message: "Não foi possível encontrar uma taxa interna de retorno para estes fluxos de caixa." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Os fluxos de caixa " + joined + " dão uma taxa interna de retorno de " + fmtNum(r.value, 4) + "% ao ano."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Taxa interna de retorno: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Ganho líquido: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a taxa de retorno, de 100%");
renderTable(ctx.breakBody, [
["Fluxos de caixa", joined],
["Dinheiro a entrar", fmtMoney("USD", totalIn)],
["Dinheiro a sair", fmtMoney("USD", totalOut)],
["Ganho líquido", fmtMoney("USD", totalIn - totalOut)],
["Taxa interna de retorno", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "O número tem de ser superior a zero: nenhuma potência de uma base positiva pode dar zero ou um número negativo." };
if (v.b <= 0) return { state: "error", message: "A base tem de ser superior a zero." };
if (v.b === 1) return { state: "error", message: "A base não pode ser 1: 1 elevado a qualquer potência é sempre 1, por isso nunca pode dar outro número." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "O logaritmo de " + fmtNum(r.x, 2) + " para a base " + fmtNum(r.b, 2) + " é " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Resultado do logaritmo: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Mostrado em relação a 10";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o resultado do logaritmo em relação a 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logaritmo natural do número", fmtNum(Math.log(r.x), 10)],
["Logaritmo natural da base", fmtNum(Math.log(r.b), 10)],
["Resultado do logaritmo", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "O custo e o preço de venda não podem ser inferiores a zero." };
if (v.p === 0) return { state: "zero", message: "O preço de venda é zero, por isso a margem não pode ser calculada: a soma divide-se pelo preço de venda, e dividir por zero não tem resposta." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% de margem"; },
render: function (ctx, r) {
var sent = "Custo " + fmtMoney("USD", r.c) + " e preço " + fmtMoney("USD", r.p) + " dão um lucro de " + fmtMoney("USD", r.profit) + ": uma margem de " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " e uma margem de " + fmtNum(r.markup, 2) + "%."
: ". A margem não está definida quando o custo é zero.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% de margem",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Custo: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Lucro: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o custo como parte do preço de venda");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Preço de venda", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Não definido (o custo é zero)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "O investimento tem de ser superior a zero." };
if (v.c <= 0) return { state: "error", message: "O fluxo de caixa anual tem de ser superior a zero, ou o investimento nunca se paga a si próprio." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "ano", "anos") + ", " + months + " " + pluralWord(months, "mês", "meses");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Um investimento de " + fmtMoney("USD", r.i) + " com " + fmtMoney("USD", r.c) + " que volta todos os anos paga-se a si próprio em " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Tempo de retorno: " + r.text;
ctx.legendB.textContent = "Mostrado em relação a 10 anos";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o tempo de retorno em relação a 10 anos");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Fluxo de caixa anual", fmtMoney("USD", r.c)],
["Retorno em anos", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Escolha um país da lista." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "A prestação mensal e as poupanças atuais não podem ser inferiores a zero." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Os anos até à reforma têm de estar entre 1 e 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "O crescimento anual tem de estar entre 0% e 30%." };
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
sentenceText: "Com um " + info.name + ", a pagar " + fmtMoney(sym, r.m) + " por mês durante " + r.y + " " + pluralWord(r.y, "ano", "anos") + " às " + fmtNum(r.g, 2) + "% de crescimento anual dá " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Pago: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Crescimento: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o dinheiro pago como parte do valor projetado");
renderTable(ctx.breakBody, [
["Prestação mensal", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Total pago", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Valor projetado", fmtMoney(sym, r.value)],
["Nota para o " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "O montante futuro não pode ser inferior a zero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A taxa de desconto tem de estar entre 0% e 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Os anos têm de estar entre 0 e 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " em " + r.y + " " + pluralWord(r.y, "ano", "anos") + " com uma taxa de desconto de " + fmtNum(r.r, 2) + "% ao ano vale " + fmtMoney("USD", r.value) + " hoje."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Valor atual: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Desconto: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o valor atual como parte do montante futuro");
renderTable(ctx.breakBody, [
["Montante futuro", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Valor atual", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "O primeiro número (a) é zero, por isso isto não é uma equação quadrática. Escreva um valor de a diferente de zero." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Sem raízes reais: o discriminante é " + fmtNum(disc, 4) + ", que está abaixo de zero, por isso a sua raiz quadrada não é um número real e a curva nunca cruza o eixo dos x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (raiz repetida)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (raiz repetida)";
sent = "Para " + eq + ", o discriminante é 0, por isso há uma raiz repetida: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Para " + eq + ", as raízes são x = " + fmtNum(r.r1, 4) + " e x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminante: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Mostrado com limite de 100";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o discriminante, limitado a 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Raiz 1", fmtNum(r.r1, 4)],
["Raiz 2", r.repeated ? "A mesma raiz (repetida)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Os montantes não podem ser inferiores a zero." };
if (v.c === 0) return { state: "zero", message: "O montante investido é zero, por isso o retorno não pode ser calculado: a soma divide-se pelo montante investido, e dividir por zero não tem resposta." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "A investir " + fmtMoney("USD", r.c) + " e receber " + fmtMoney("USD", r.v) + " é um " + (r.gain >= 0 ? "gain" : "loss") + " de " + fmtMoney("USD", Math.abs(r.gain)) + ", um retorno de " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Recebido: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Investido: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante recebido em relação ao maior dos dois montantes");
renderTable(ctx.breakBody, [
["Montante investido", fmtMoney("USD", r.c)],
["Montante recebido", fmtMoney("USD", r.v)],
["Ganho ou perda", fmtMoney("USD", r.gain)],
["Retorno do investimento", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Os numerais romanos abrangem apenas 1 a 3,999. Escreva um número dentro desse intervalo." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Isso não é um numeral romano válido escrito da forma padrão. Use as letras I, V, X, L, C, D e M, com a regra da subtração — por exemplo, IV para 4, não IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Escreva um número de 1 a 3,999, ou um numeral romano com as letras I, V, X, L, C, D e M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " como número é " + fmtNum(r.value, 0) + ".";
rows = [["Numeral romano", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " em numeração romana é " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Numeral romano", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Número: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Mostrado em relação a 3,999, o maior numeral romano aqui";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o número em relação a 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Escolha um nível de confiança da lista." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "A população tem de ser pelo menos 10." };
if (v.pop > 1000000000) return { state: "error", message: "A população não pode ser superior a 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "A margem de erro tem de estar entre 1% e 50%." };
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
sentenceText: "Inquérito " + r.value + " " + pluralWord(r.value, "pessoa", "pessoas") + " de uma população de " + fmtNum(r.pop, 0) + " para obter um " + r.conf + "% de nível de confiança com um " + fmtNum(r.e, 2) + "% de margem de erro."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Amostra necessária: " + r.value + " pessoas";
ctx.legendB.textContent = "Amostra como parte da população";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a amostra como parte da população");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Nível de confiança", r.conf + "%"],
["Margem de erro", fmtNum(r.e, 2) + "%"],
["Tamanho não ajustado", String(Math.ceil(r.n0))],
["Tamanho da amostra necessário", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Os dois pontos têm o mesmo valor de x, por isso a reta é vertical e o declive não está definido." };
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
sentenceText: "A reta que passa por (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") e (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") tem um declive de " + fmtNum(r.value, 4) + " e a equação " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Declive: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado em relação a um declive de 10";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o declive em relação a 10");
renderTable(ctx.breakBody, [
["Ponto 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Ponto 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "O montante do empréstimo não pode ser inferior a zero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "O prazo do empréstimo tem de estar entre 1 e 50 anos." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "A taxa de juro anual tem de estar entre 0% e 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Pedir emprestado " + fmtMoney("USD", r.p) + " às " + fmtNum(r.r, 2) + "% ao ano durante " + r.y + " " + pluralWord(r.y, "ano", "anos") + " custa " + fmtMoney("USD", r.value) + " por mês."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Montante do empréstimo: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Juros: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o montante do empréstimo como parte do total pago");
renderTable(ctx.breakBody, [
["Prestação mensal", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Montante do empréstimo", fmtMoney("USD", r.p)],
["Total pago", fmtMoney("USD", r.total)],
["Juros totais", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Escreva a hora de entrada em " + label + " como HH:MM, com horas de 00 a 23 e minutos de 00 a 59." };
if (!pout) return { state: "error", message: "Escreva a hora de saída em " + label + " como HH:MM, com horas de 00 a 23 e minutos de 00 a 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "A pausa não remunerada tem de estar entre 0 e 480 minutos por dia." };
if (rate < 0) return { state: "error", message: "A taxa horária de pagamento não pode ser inferior a zero." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "A hora de saída tem de ser depois da hora de entrada em " + day.label + ". Os turnos que passam da meia-noite não estão aqui abrangidos." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "A pausa é mais longa do que o turno em " + day.label + ". Encurte a pausa ou verifique as horas." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " horas"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " horas",
sentenceText: "Esta semana: " + fmtNum(r.totalH, 2) + " horas no total, incluindo " + fmtNum(r.overtime, 2) + " horas de horas extraordinárias, a " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Horas totais: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Horas em relação a uma semana de 40 horas";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o total de horas em relação a uma semana de 40 horas");
renderTable(ctx.breakBody, r.rows.concat([
["Horas totais", fmtNum(r.totalH, 2)],
["Horas extraordinárias", fmtNum(r.overtime, 2)],
["Taxa horária", fmtMoney("USD", r.rate)],
["Pagamento total", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Escolha uma data válida." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Essa data não existe. Escolha uma data real." };
if (y < 1900 || y > 2100) return { state: "error", message: "As datas têm de estar entre 1900 e 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Escreva a hora como HH:MM, com horas de 00 a 23 e minutos de 00 a 59 — por exemplo, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Esse fuso horário não é conhecido por este navegador." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Esse fuso horário não é conhecido por este navegador." };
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
sentenceText: r.timeRaw + " em " + r.srcDate + " em " + r.fromTz + " é " + r.value + " em " + r.dstDate + " em " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Hora em " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Hora do dia na nova zona";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a hora do dia na nova zona");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Hora em " + r.fromTz, r.timeRaw],
["Hora em " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "O desvio-padrão não pode ser inferior a zero." };
if (v.s === 0) return { state: "zero", message: "O desvio-padrão é zero, por isso o z-score não pode ser calculado: a soma divide-se pelo desvio-padrão, e dividir por zero não tem resposta." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Um valor de " + fmtNum(r.v, 2) + " com uma média de " + fmtNum(r.m, 2) + " e um desvio-padrão de " + fmtNum(r.s, 2) + " tem um z-score de " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado numa escala de -3 a +3";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o z-score numa escala de -3 a +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Desvio-padrão", fmtNum(r.s, 2)],
["Diferença em relação à média", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Declive (m)", min: -50, max: 50 },
          { id: "b", label: "Interseção com o eixo y (b)", min: -50, max: 50 }
        ], "Escreva o declive e a interseção, escolha o sinal da desigualdade e o gráfico aparece aqui \u2014 sem botão para premir.");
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
        var sideWord = r.above ? "acima" : "abaixo";
        var tpText = r.tp
          ? "Teste o ponto (" + r.tp.x + ", " + r.tp.y + "): dá " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", o que é " + (r.tp.sat ? "verdadeiro \u2014 por isso o lado que contém (" + r.tp.x + ", " + r.tp.y + ") é sombreado." : "falso \u2014 por isso o lado sem (" + r.tp.x + ", " + r.tp.y + ") é sombreado.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Sombreie " + sideWord + " da linha de fronteira " + (r.strict ? "tracejada" : "contínua") + " y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Lado sombreado: " + sideWord + " da linha";
        if (ctx.legendB) ctx.legendB.textContent = "Fronteira: " + (r.strict ? "tracejada (os pontos sobre a linha não contam)" : "contínua (os pontos sobre a linha contam)");
        renderTable(ctx.breakBody, [
          ["Desigualdade (o seu resultado)", r.ineq],
          ["Linha de fronteira", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "tracejada, porque o sinal é estrito" : "contínua, porque o sinal inclui a igualdade")],
          ["Lado sombreado", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " da linha"],
          ["Ponto de teste", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "verdadeiro, por isso o seu lado é sombreado" : "falso, por isso o outro lado é sombreado") : "\u2014"],
          ["Declive (m)", fmtSci(r.m)],
          ["Interseção com o eixo y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Escreva um ou mais pontos acima \u2014 como 3,-2 ou vários separados por pontos e vírgulas, como 3,-2; 5,4 \u2014 e a reflexão aparece aqui. Sem botão para premir." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D não é um ponto que esta ferramenta consiga ler. Escreva cada ponto como x,y com números e separe vários pontos com pontos e vírgulas." };
        if (!orig.length) return { state: "empty", message: "Escreva um ou mais pontos acima \u2014 como 3,-2 \u2014 e a reflexão aparece aqui." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "eixo x" : mode === "y" ? "eixo y" : "origem";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): a coordenada x fica, a coordenada y muda de sinal."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): a coordenada y fica, a coordenada x muda de sinal."
          : "(x, y) \u2192 (\u2212x, \u2212y): ambas as coordenadas mudam de sinal.";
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
          sentenceText: "Refletido no " + r.modeLabel + ": " + r.value + ". A regra é " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Linha espelho: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Pontos: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") refletido no " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Regra", r.rule]);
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
          g2.fillText("cinzento = original, verde = refletido", 8, 16);
        }
      }
    };

