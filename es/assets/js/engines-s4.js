ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "La suma global no puede ser inferior a cero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Los años de pagos deben estar entre 1 y 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La tasa de interés anual debe estar entre 0% y 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Una suma global de " + fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% al año pagado durante " + r.y + " " + pluralWord(r.y, "año", "años") + " da " + fmtMoney("USD", r.value) + " al mes."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Suma global: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Parte de interés: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra que muestra la suma global como parte de los ingresos totales");
renderTable(ctx.breakBody, [
["Ingresos mensuales", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Suma global", fmtMoney("USD", r.p)],
["Ingresos totales", fmtMoney("USD", r.total)],
["Parte de interés", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Elige una base de la lista: binario, octal, decimal o hexadecimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "solo 0 y 1", 8: "solo de 0 a 7", 10: "solo de 0 a 9", 16: "solo 0-9 y A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Eso no es un " + name + " número: " + name + " dígitos son " + digits + "." };
if (val.length > 64) return { state: "error", message: "Ese número tiene más de 64 dígitos. Escribe un número de hasta 64 dígitos." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " en decimal = " + r.value.toString(2) + " en binario, " + r.value.toString(8) + " en octal, " + r.value.toString(16).toUpperCase() + " en hexadecimal";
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
valid: true, resultText: dd + " en decimal = " + b + " en binario, " + o + " en octal, " + h + " en hexadecimal",
sentenceText: shown + " en " + names[r.frm] + " es " + b + " en binario, " + o + " en octal y " + h + " en hexadecimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Unos en la forma binaria: " + ones + " de " + b.length + " bits";
ctx.legendB.textContent = "Proporción de bits 1 en la forma binaria";
ctx.bar.setAttribute("aria-label", "Barra que muestra la proporción de bits 1 en la forma binaria");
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
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Los costes y la ayuda no pueden ser inferiores a cero." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Los años de estudio deben estar entre 1 y 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "La ayuda económica es mayor que la matrícula anual más los gastos de vida, así que el total quedaría por debajo de cero. Revisa la cifra de la ayuda." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Matrícula de " + fmtMoney("USD", r.t) + " al año y unos gastos de vida de " + fmtMoney("USD", r.l) + " al año durante " + r.y + " " + pluralWord(r.y, "año", "años") + ", menos " + fmtMoney("USD", r.a) + " al año de ayuda, suman " + fmtMoney("USD", r.value) + " en total."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Total de matrícula: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Total de vida: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Barra que muestra la matrícula como parte de la matrícula más los gastos de vida");
renderTable(ctx.breakBody, [
["Total de matrícula", fmtMoney("USD", r.tt)],
["Total de gastos de vida", fmtMoney("USD", r.lt)],
["Total de ayuda", fmtMoney("USD", r.at)],
["Coste total", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Las ventas totales no pueden ser inferiores a cero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La tasa de comisión debe estar entre 0% y 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Ventas de " + fmtMoney("USD", r.s) + " con una tasa de comisión de " + fmtNum(r.r, 2) + "% ganan " + fmtMoney("USD", r.value) + " en comisión."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Comisión: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Ventas: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Barra que muestra la comisión como parte de las ventas");
renderTable(ctx.breakBody, [
["Ventas totales", fmtMoney("USD", r.s)],
["Tasa de comisión", fmtNum(r.r, 2) + "%"],
["Comisión ganada", fmtMoney("USD", r.value)],
["Comisión por cada $1,000 de ventas", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Elige un nivel de confianza de la lista." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "El tamaño de la muestra debe ser de al menos 2. Una muestra de uno no puede dar un intervalo de confianza." };
if (v.n > 1000000) return { state: "error", message: "El tamaño de la muestra no debe ser mayor que 1,000,000." };
if (v.s <= 0) return { state: "error", message: "La desviación típica debe ser mayor que cero." };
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
sentenceText: "Con " + r.conf + "% de confianza, la media real está entre " + fmtNum(r.lo, 4) + " y " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margen de error: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margen como parte de la media";
ctx.bar.setAttribute("aria-label", "Barra que muestra el margen de error como parte de la media");
renderTable(ctx.breakBody, [
["Media muestral", fmtNum(r.m, 4)],
["Error estándar", fmtNum(r.se, 4)],
["Margen de error", fmtNum(r.margin, 4)],
["Límite inferior", fmtNum(r.lo, 4)],
["Límite superior", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "El número de dados debe estar entre 1 y 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Las caras por dado deben estar entre 2 y 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Los números aleatorios seguros no están disponibles en este navegador, así que no se pueden lanzar dados." };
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
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " lanzados " + r.rolls.join(" y ") + ", por un total de " + r.total + " de un posible " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Total: " + r.total;
ctx.legendB.textContent = "Máximo posible: " + mx;
ctx.bar.setAttribute("aria-label", "Barra que muestra el total frente al total más alto posible");
var rows = r.rolls.map(function (roll, i) { return ["Dado " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Mínimo posible", String(r.d)]);
rows.push(["Máximo posible", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 elevado a una potencia cero o negativa no está definido." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Una base negativa con un exponente decimal no es un número real." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "El resultado es demasiado grande para mostrarlo. Prueba con una base o exponente menor." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " elevado a la potencia " + fmtNum(r.b, 2) + " es " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Resultado: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado con un máximo de 100";
ctx.bar.setAttribute("aria-label", "Barra que muestra el resultado, con un máximo de 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Cuadrado de la base", fmtNum(r.a * r.a, 4)],
["Raíz cuadrada de la base", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "No es un número real"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "La cantidad de hoy no puede ser inferior a cero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La tasa de crecimiento debe estar entre 0% y 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Los años deben estar entre 0 y 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "El resultado es demasiado grande para mostrarlo. Prueba con una cantidad, tasa o número de años menor." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% al año durante " + r.y + " " + pluralWord(r.y, "año", "años") + " crece hasta " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Cantidad inicial: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Crecimiento: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad inicial como parte del valor futuro");
renderTable(ctx.breakBody, [
["Cantidad inicial", fmtMoney("USD", r.p)],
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
if (!isFinite(v)) return { state: "error", message: "Cada flujo de caja debe ser un número. Revisa el flujo que dice “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Escribe al menos 2 flujos de caja: primero el dinero invertido, luego el dinero que vuelve." };
if (flows[0] >= 0) return { state: "error", message: "El primer flujo de caja es el dinero invertido, así que escríbelo como un número negativo." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Los flujos de caja nunca pasan de negativos a positivos, así que no existe una tasa interna de retorno." };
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
return { state: "error", message: "No se pudo encontrar una tasa interna de retorno para estos flujos de caja." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Los flujos de caja " + joined + " dan una tasa interna de retorno de " + fmtNum(r.value, 4) + "% al año."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tasa interna de retorno: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Ganancia neta: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Barra que muestra la tasa de retorno, sobre 100%");
renderTable(ctx.breakBody, [
["Flujos de caja", joined],
["Dinero que entra", fmtMoney("USD", totalIn)],
["Dinero que sale", fmtMoney("USD", totalOut)],
["Ganancia neta", fmtMoney("USD", totalIn - totalOut)],
["Tasa interna de retorno", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "El número debe ser mayor que cero: ninguna potencia de una base positiva puede dar cero ni un número negativo." };
if (v.b <= 0) return { state: "error", message: "La base debe ser mayor que cero." };
if (v.b === 1) return { state: "error", message: "La base no debe ser 1: 1 elevado a cualquier potencia siempre es 1, así que nunca puede dar otro número." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "El logaritmo de " + fmtNum(r.x, 2) + " a base " + fmtNum(r.b, 2) + " es " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Resultado del logaritmo: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Mostrado frente a 10";
ctx.bar.setAttribute("aria-label", "Barra que muestra el resultado del logaritmo frente a 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logaritmo natural del número", fmtNum(Math.log(r.x), 10)],
["Logaritmo natural de la base", fmtNum(Math.log(r.b), 10)],
["Resultado del logaritmo", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "El coste y el precio de venta no pueden ser inferiores a cero." };
if (v.p === 0) return { state: "zero", message: "El precio de venta es cero, así que el margen no se puede calcular: la suma se divide entre el precio de venta, y dividir entre cero no tiene respuesta." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% de margen"; },
render: function (ctx, r) {
var sent = "Coste " + fmtMoney("USD", r.c) + " y precio " + fmtMoney("USD", r.p) + " dan un beneficio de " + fmtMoney("USD", r.profit) + ": un margen de " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " y un margen de " + fmtNum(r.markup, 2) + "%."
: ". El margen no está definido cuando el coste es cero.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% de margen",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Coste: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Beneficio: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Barra que muestra el coste como parte del precio de venta");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Precio de venta", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "No definido (el coste es cero)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "La inversión debe ser mayor que cero." };
if (v.c <= 0) return { state: "error", message: "El flujo de caja anual debe ser mayor que cero, o la inversión nunca se amortiza." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "año", "años") + ", " + months + " " + pluralWord(months, "mes", "meses");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Una inversión de " + fmtMoney("USD", r.i) + " con " + fmtMoney("USD", r.c) + " volver cada año se amortiza en " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Tiempo de amortización: " + r.text;
ctx.legendB.textContent = "Mostrado frente a 10 años";
ctx.bar.setAttribute("aria-label", "Barra que muestra el tiempo de amortización frente a 10 años");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Flujo de caja anual", fmtMoney("USD", r.c)],
["Amortización en años", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Elige un país de la lista." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "El pago mensual y los ahorros actuales no pueden ser inferiores a cero." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Los años hasta la jubilación deben estar entre 1 y 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "El crecimiento anual debe estar entre 0% y 30%." };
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
sentenceText: "Con un " + info.name + ", pagando " + fmtMoney(sym, r.m) + " al mes durante " + r.y + " " + pluralWord(r.y, "año", "años") + " a " + fmtNum(r.g, 2) + "% de crecimiento anual da " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Aportado: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Crecimiento: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Barra que muestra el dinero aportado como parte del valor previsto");
renderTable(ctx.breakBody, [
["Pago mensual", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Total aportado", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Valor previsto", fmtMoney(sym, r.value)],
["Nota para " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "La cantidad futura no puede ser inferior a cero." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La tasa de descuento debe estar entre 0% y 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Los años deben estar entre 0 y 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " en " + r.y + " " + pluralWord(r.y, "año", "años") + " con una tasa de descuento de " + fmtNum(r.r, 2) + "% al año vale " + fmtMoney("USD", r.value) + " hoy."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Valor actual: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Descuento: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Barra que muestra el valor actual como parte del importe futuro");
renderTable(ctx.breakBody, [
["Cantidad futura", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Valor actual", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "El primer número (a) es cero, así que esto no es una ecuación cuadrática. Escribe un valor de a distinto de cero." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Sin raíces reales: el discriminante es " + fmtNum(disc, 4) + ", que está por debajo de cero, así que su raíz cuadrada no es un número real y la curva nunca cruza el eje x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (raíz repetida)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (raíz repetida)";
sent = "Para " + eq + ", el discriminante es 0, así que hay una raíz repetida: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Para " + eq + ", las raíces son x = " + fmtNum(r.r1, 4) + " y x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Discriminante: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Mostrado con un máximo de 100";
ctx.bar.setAttribute("aria-label", "Barra que muestra el discriminante, con un máximo de 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Raíz 1", fmtNum(r.r1, 4)],
["Raíz 2", r.repeated ? "Misma raíz (repetida)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Las cantidades no pueden ser inferiores a cero." };
if (v.c === 0) return { state: "zero", message: "La cantidad invertida es cero, así que el retorno no se puede calcular: la suma se divide entre la cantidad invertida, y dividir entre cero no tiene respuesta." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Invirtiendo " + fmtMoney("USD", r.c) + " y recibiendo " + fmtMoney("USD", r.v) + " es un " + (r.gain >= 0 ? "gain" : "loss") + " de " + fmtMoney("USD", Math.abs(r.gain)) + ", un rendimiento de " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Recibido: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Invertido: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad recibida frente a la mayor de las dos cantidades");
renderTable(ctx.breakBody, [
["Cantidad invertida", fmtMoney("USD", r.c)],
["Cantidad recibida", fmtMoney("USD", r.v)],
["Ganancia o pérdida", fmtMoney("USD", r.gain)],
["Retorno de la inversión", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Los números romanos solo cubren del 1 al 3,999. Escribe un número dentro de ese rango." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Ese no es un número romano válido escrito de la forma estándar. Usa las letras I, V, X, L, C, D y M, con la regla de la resta; por ejemplo, IV para 4, no IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Escribe un número del 1 al 3,999, o un número romano con las letras I, V, X, L, C, D y M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " como número es " + fmtNum(r.value, 0) + ".";
rows = [["Número romano", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " en números romanos es " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Número romano", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Número: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Mostrado frente a 3,999, el número romano más grande aquí";
ctx.bar.setAttribute("aria-label", "Barra que muestra el número frente a 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Elige un nivel de confianza de la lista." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "La población debe ser de al menos 10." };
if (v.pop > 1000000000) return { state: "error", message: "La población no debe ser mayor que 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "El margen de error debe estar entre 1% y 50%." };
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
sentenceText: "Encuesta " + r.value + " " + pluralWord(r.value, "persona", "personas") + " de una población de " + fmtNum(r.pop, 0) + " para conseguir un " + r.conf + "% de nivel de confianza con un " + fmtNum(r.e, 2) + "% de margen de error."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Muestra necesaria: " + r.value + " personas";
ctx.legendB.textContent = "Muestra como parte de la población";
ctx.bar.setAttribute("aria-label", "Barra que muestra la muestra como parte de la población");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Nivel de confianza", r.conf + "%"],
["Margen de error", fmtNum(r.e, 2) + "%"],
["Tamaño sin ajustar", String(Math.ceil(r.n0))],
["Tamaño de muestra necesario", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Los dos puntos tienen el mismo valor de x, así que la línea es vertical y la pendiente no está definida." };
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
sentenceText: "La línea que pasa por (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") y (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") tiene una pendiente de " + fmtNum(r.value, 4) + " y la ecuación " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Pendiente: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado frente a una pendiente de 10";
ctx.bar.setAttribute("aria-label", "Barra que muestra la pendiente frente a 10");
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
if (v.p < 0) return { state: "error", message: "La cantidad del préstamo no puede ser inferior a cero." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "El plazo del préstamo debe estar entre 1 y 50 años." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "La tasa de interés anual debe estar entre 0% y 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Pidiendo prestado " + fmtMoney("USD", r.p) + " a " + fmtNum(r.r, 2) + "% al año durante " + r.y + " " + pluralWord(r.y, "año", "años") + " cuesta " + fmtMoney("USD", r.value) + " al mes."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Cantidad del préstamo: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Interés: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra que muestra la cantidad del préstamo como parte del total pagado");
renderTable(ctx.breakBody, [
["Pago mensual", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Cantidad del préstamo", fmtMoney("USD", r.p)],
["Total pagado", fmtMoney("USD", r.total)],
["Interés total", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Escribe la hora de entrada del " + label + " como HH:MM, con horas de 00 a 23 y minutos de 00 a 59." };
if (!pout) return { state: "error", message: "Escribe la hora de salida del " + label + " como HH:MM, con horas de 00 a 23 y minutos de 00 a 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "El descanso no remunerado debe estar entre 0 y 480 minutos al día." };
if (rate < 0) return { state: "error", message: "La tarifa por hora no puede ser inferior a cero." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "La hora de salida debe ser posterior a la hora de entrada del " + day.label + ". Los turnos que pasan de la medianoche no están cubiertos aquí." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "El descanso es más largo que el turno del " + day.label + ". Acorta el descanso o revisa las horas." };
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
sentenceText: "Esta semana: " + fmtNum(r.totalH, 2) + " horas en total, incluyendo " + fmtNum(r.overtime, 2) + " horas extra, a " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Horas totales: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Horas frente a una semana de 40 horas";
ctx.bar.setAttribute("aria-label", "Barra que muestra las horas totales frente a una semana de 40 horas");
renderTable(ctx.breakBody, r.rows.concat([
["Horas totales", fmtNum(r.totalH, 2)],
["Horas extra", fmtNum(r.overtime, 2)],
["Tarifa por hora", fmtMoney("USD", r.rate)],
["Paga total", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Elige una fecha válida." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Esa fecha no existe. Elige una fecha real." };
if (y < 1900 || y > 2100) return { state: "error", message: "Las fechas deben estar entre 1900 y 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Escribe la hora como HH:MM, con horas de 00 a 23 y minutos de 00 a 59; por ejemplo, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Esa zona horaria no es conocida por este navegador." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Esa zona horaria no es conocida por este navegador." };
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
sentenceText: r.timeRaw + " en " + r.srcDate + " en " + r.fromTz + " es " + r.value + " en " + r.dstDate + " en " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Hora en " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Hora del día en la nueva zona";
ctx.bar.setAttribute("aria-label", "Barra que muestra la hora del día en la nueva zona");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Hora en " + r.fromTz, r.timeRaw],
["Hora en " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "La desviación típica no puede ser inferior a cero." };
if (v.s === 0) return { state: "zero", message: "La desviación típica es cero, así que la puntuación z no se puede calcular: la suma se divide entre la desviación típica, y dividir entre cero no tiene respuesta." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Un valor de " + fmtNum(r.v, 2) + " con una media de " + fmtNum(r.m, 2) + " y una desviación típica de " + fmtNum(r.s, 2) + " tiene una puntuación z de " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Puntuación z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Mostrado en una escala de -3 a +3";
ctx.bar.setAttribute("aria-label", "Barra que muestra la puntuación z en una escala de -3 a +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Desviación típica", fmtNum(r.s, 2)],
["Diferencia respecto a la media", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Pendiente (m)", min: -50, max: 50 },
          { id: "b", label: "Intersección con el eje y (b)", min: -50, max: 50 }
        ], "Escribe la pendiente y la intersección, elige el signo de la desigualdad y el gráfico aparece aquí \u2014 sin botón que pulsar.");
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
        var sideWord = r.above ? "encima" : "debajo";
        var tpText = r.tp
          ? "Prueba el punto (" + r.tp.x + ", " + r.tp.y + "): da " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", que es " + (r.tp.sat ? "verdadero \u2014 así que se sombrea el lado que contiene (" + r.tp.x + ", " + r.tp.y + ")." : "falso \u2014 así que se sombrea el lado que no contiene (" + r.tp.x + ", " + r.tp.y + ").")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Sombrea la parte de " + sideWord + " de la recta límite " + (r.strict ? "discontinua" : "continua") + " y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Lado sombreado: " + sideWord + " de la recta";
        if (ctx.legendB) ctx.legendB.textContent = "Límite: " + (r.strict ? "discontinua (los puntos de la recta no cuentan)" : "continua (los puntos de la recta cuentan)");
        renderTable(ctx.breakBody, [
          ["Desigualdad (tu resultado)", r.ineq],
          ["Recta límite", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "discontinua, porque el signo es estricto" : "continua, porque el signo incluye la igualdad")],
          ["Lado sombreado", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " de la recta"],
          ["Punto de prueba", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "verdadero, así que su lado se sombrea" : "falso, así que se sombrea el otro lado") : "\u2014"],
          ["Pendiente (m)", fmtSci(r.m)],
          ["Intersección con el eje y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Escribe uno o más puntos arriba \u2014 como 3,-2 o varios separados por puntos y comas, como 3,-2; 5,4 \u2014 y la reflexión aparece aquí. Sin botón que pulsar." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D no es un punto que esta herramienta pueda leer. Escribe cada punto como x,y con números, y separa varios puntos con puntos y comas." };
        if (!orig.length) return { state: "empty", message: "Escribe uno o más puntos arriba \u2014 como 3,-2 \u2014 y la reflexión aparece aquí." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "eje x" : mode === "y" ? "eje y" : "origen";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): la coordenada x se queda, la coordenada y cambia de signo."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): la coordenada y se queda, la coordenada x cambia de signo."
          : "(x, y) \u2192 (\u2212x, \u2212y): ambas coordenadas cambian de signo.";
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
          sentenceText: "Reflejado en el " + r.modeLabel + ": " + r.value + ". La regla es " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Recta espejo: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Puntos: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") reflejado en el " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Regla", r.rule]);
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
          g2.fillText("gris = original, verde = reflejado", 8, 16);
        }
      }
    };

