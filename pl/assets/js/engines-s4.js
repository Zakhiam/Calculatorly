ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Kwota jednorazowa nie może być poniżej zera." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Lata płatności muszą wynosić od 1 do 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Roczna stopa procentowa musi wynosić od 0% do 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Kwota jednorazowa " + fmtMoney("USD", r.p) + " przy " + fmtNum(r.r, 2) + "% rocznie, płacone przez " + r.y + " " + pluralWord(r.y, "rok", "lat") + " daje " + fmtMoney("USD", r.value) + " miesięcznie."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Kwota jednorazowa: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Część odsetkowa: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę jednorazową jako udział całkowitego dochodu");
renderTable(ctx.breakBody, [
["Miesięczny dochód", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Kwota jednorazowa", fmtMoney("USD", r.p)],
["Całkowity dochód", fmtMoney("USD", r.total)],
["Część odsetkowa", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Wybierz podstawę z listy: binarną, ósemkową, dziesiętną lub szesnastkową." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "tylko 0 i 1", 8: "tylko 0 do 7", 10: "tylko 0 do 9", 16: "tylko 0-9 i A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "To nie jest " + name + " liczba: " + name + " cyfry to " + digits + "." };
if (val.length > 64) return { state: "error", message: "Ta liczba ma więcej niż 64 cyfry. Wpisz liczbę do 64 cyfr." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " w systemie dziesiętnym = " + r.value.toString(2) + " w systemie binarnym, " + r.value.toString(8) + " w systemie ósemkowym, " + r.value.toString(16).toUpperCase() + " w systemie szesnastkowym";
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
valid: true, resultText: dd + " w systemie dziesiętnym = " + b + " w systemie binarnym, " + o + " w systemie ósemkowym, " + h + " w systemie szesnastkowym",
sentenceText: shown + " w " + names[r.frm] + " do " + b + " w systemie binarnym, " + o + " w systemie ósemkowym i " + h + " w systemie szesnastkowym."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Jedynki w formie binarnej: " + ones + " z " + b.length + " bity";
ctx.legendB.textContent = "Udział bitów 1 w formie binarnej";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący udział bitów 1 w formie binarnej");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Liczba bitów 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Koszty i pomoc nie mogą być poniżej zera." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Lata nauki muszą wynosić od 1 do 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Pomoc finansowa jest większa niż roczne czesne plus koszty utrzymania, więc suma byłaby poniżej zera. Sprawdź kwotę pomocy." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Czesne " + fmtMoney("USD", r.t) + " rocznie i koszty utrzymania " + fmtMoney("USD", r.l) + " rocznie dla " + r.y + " " + pluralWord(r.y, "rok", "lat") + ", minus " + fmtMoney("USD", r.a) + " rocznie pomocy, daje łącznie " + fmtMoney("USD", r.value) + " łącznie."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Suma czesnego: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Suma utrzymania: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący czesne jako udział czesnego plus koszty utrzymania");
renderTable(ctx.breakBody, [
["Suma czesnego", fmtMoney("USD", r.tt)],
["Suma kosztów utrzymania", fmtMoney("USD", r.lt)],
["Suma pomocy", fmtMoney("USD", r.at)],
["Całkowity koszt", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Całkowita sprzedaż nie może być poniżej zera." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Stopa prowizji musi wynosić od 0% do 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Sprzedaż " + fmtMoney("USD", r.s) + " przy stopie prowizji " + fmtNum(r.r, 2) + "% zarabia " + fmtMoney("USD", r.value) + " prowizji."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Prowizja: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Sprzedaż: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący prowizję jako udział sprzedaży");
renderTable(ctx.breakBody, [
["Całkowita sprzedaż", fmtMoney("USD", r.s)],
["Stopa prowizji", fmtNum(r.r, 2) + "%"],
["Zarobiona prowizja", fmtMoney("USD", r.value)],
["Prowizja na $1,000 sprzedaży", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Wybierz poziom ufności z listy." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Rozmiar próbki musi wynosić co najmniej 2. Próbka z jednej osoby nie może dać przedziału ufności." };
if (v.n > 1000000) return { state: "error", message: "Rozmiar próbki nie może przekraczać 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Odchylenie standardowe musi być powyżej zera." };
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
sentenceText: "Z " + r.conf + "% ufności, prawdziwa średnia leży między " + fmtNum(r.lo, 4) + " i " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margines błędu: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Marża jako udział średniej";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący margines błędu jako udział średniej");
renderTable(ctx.breakBody, [
["Średnia próbki", fmtNum(r.m, 4)],
["Błąd standardowy", fmtNum(r.se, 4)],
["Margines błędu", fmtNum(r.margin, 4)],
["Dolny limit", fmtNum(r.lo, 4)],
["Górny limit", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Liczba kostek musi wynosić od 1 do 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Ściany na kostkę muszą wynosić od 2 do 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Bezpieczne liczby losowe nie są dostępne w tej przeglądarce, więc nie można rzucić kostką." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Suma " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Suma " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "kostka", "kostki") + " rzucone " + r.rolls.join(" i ") + ", łącznie " + r.total + " z możliwych " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Suma: " + r.total;
ctx.legendB.textContent = "Najwyższa możliwa: " + mx;
ctx.bar.setAttribute("aria-label", "Pasek pokazujący sumę wobec najwyższej możliwej sumy");
var rows = r.rolls.map(function (roll, i) { return ["Kostka " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Najniższa możliwa", String(r.d)]);
rows.push(["Najwyższa możliwa", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 podniesione do zerowej lub ujemnej potęgi nie jest określone." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Ujemna podstawa z wykładnikiem dziesiętnym nie jest liczbą rzeczywistą." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Wynik jest za duży do pokazania. Spróbuj mniejszej podstawy lub wykładnika." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " podniesione do potęgi " + fmtNum(r.b, 2) + " do " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Wynik: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Pokazane z ograniczeniem do 100";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wynik, ograniczony do 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kwadrat podstawy", fmtNum(r.a * r.a, 4)],
["Pierwiastek kwadratowy z podstawy", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Nie jest liczbą rzeczywistą"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Dzisiejsza kwota nie może być poniżej zera." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Stopa wzrostu musi wynosić od 0% do 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Lata muszą wynosić od 0 do 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Wynik jest za duży do pokazania. Spróbuj mniejszej kwoty, stopy lub liczby lat." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " przy " + fmtNum(r.r, 2) + "% rocznie przez " + r.y + " " + pluralWord(r.y, "rok", "lat") + " rośnie do " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Kwota początkowa: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Wzrost: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę początkową jako udział przyszłej wartości");
renderTable(ctx.breakBody, [
["Kwota początkowa", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Wartość przyszła", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Każdy przepływ pieniężny musi być liczbą. Sprawdź przepływ, który brzmi „" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Wpisz co najmniej 2 przepływy pieniężne: najpierw zainwestowane pieniądze, potem pieniądze wracające." };
if (flows[0] >= 0) return { state: "error", message: "Pierwszy przepływ pieniężny to zainwestowane pieniądze, więc wpisz go jako liczbę ujemną." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Przepływy pieniężne nigdy nie zmieniają się z ujemnych na dodatnie, więc nie istnieje wewnętrzna stopa zwrotu." };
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
return { state: "error", message: "Nie można znaleźć wewnętrznej stopy zwrotu dla tych przepływów pieniężnych." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Przepływy pieniężne " + joined + " daje wewnętrzną stopę zwrotu " + fmtNum(r.value, 4) + "% rocznie."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Wewnętrzna stopa zwrotu: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Zysk netto: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący stopę zwrotu, ze 100%");
renderTable(ctx.breakBody, [
["Przepływy pieniężne", joined],
["Pieniądze wchodzące", fmtMoney("USD", totalIn)],
["Pieniądze wychodzące", fmtMoney("USD", totalOut)],
["Zysk netto", fmtMoney("USD", totalIn - totalOut)],
["Wewnętrzna stopa zwrotu", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Liczba musi być powyżej zera: żadna potęga dodatniej podstawy nie może dać zera ani liczby ujemnej." };
if (v.b <= 0) return { state: "error", message: "Podstawa musi być powyżej zera." };
if (v.b === 1) return { state: "error", message: "Podstawa nie może wynosić 1: 1 podniesione do dowolnej potęgi zawsze daje 1, więc nigdy nie może dać żadnej innej liczby." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logarytm z " + fmtNum(r.x, 2) + " do podstawy " + fmtNum(r.b, 2) + " do " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Wynik logarytmu: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Pokazane wobec 10";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wynik logarytmu wobec 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Logarytm naturalny z liczby", fmtNum(Math.log(r.x), 10)],
["Logarytm naturalny z podstawy", fmtNum(Math.log(r.b), 10)],
["Wynik logarytmu", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Koszt i cena sprzedaży nie mogą być poniżej zera." };
if (v.p === 0) return { state: "zero", message: "Cena sprzedaży wynosi zero, więc marży nie można obliczyć: suma dzieli przez cenę sprzedaży, a dzielenie przez zero nie ma odpowiedzi." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% marża"; },
render: function (ctx, r) {
var sent = "Koszt " + fmtMoney("USD", r.c) + " i cena " + fmtMoney("USD", r.p) + " daje zysk " + fmtMoney("USD", r.profit) + ": marża " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " i narzut " + fmtNum(r.markup, 2) + "%."
: ". Narzut nie jest określony, gdy koszt wynosi zero.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% marża",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Koszt: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Zysk: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący koszt jako udział ceny sprzedaży");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Cena sprzedaży", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Nieokreślone (koszt wynosi zero)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Inwestycja musi być powyżej zera." };
if (v.c <= 0) return { state: "error", message: "Roczny przepływ pieniężny musi być powyżej zera, w przeciwnym razie inwestycja nigdy się nie zwróci." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + (whole === 1 ? "rok" : ((whole % 10 >= 2 && whole % 10 <= 4 && (whole % 100 < 12 || whole % 100 > 14)) ? "lata" : "lat")) + ", " + months + " " + (months === 1 ? "miesiąc" : ((months % 10 >= 2 && months % 10 <= 4 && (months % 100 < 12 || months % 100 > 14)) ? "miesiące" : "miesięcy"));
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Inwestycja " + fmtMoney("USD", r.i) + " z " + fmtMoney("USD", r.c) + " wracających każdego roku zwraca się w " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Czas zwrotu: " + r.text;
ctx.legendB.textContent = "Pokazane wobec 10 lat";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący czas zwrotu wobec 10 lat");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Roczny przepływ pieniężny", fmtMoney("USD", r.c)],
["Zwrot w latach", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Wybierz kraj z listy." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Miesięczna rata i bieżące oszczędności nie mogą być poniżej zera." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Lata do emerytury muszą wynosić od 1 do 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Roczny wzrost musi wynosić od 0% do 30%." };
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
sentenceText: "Z " + info.name + ", płacąc " + fmtMoney(sym, r.m) + " miesięcznie dla " + r.y + " " + pluralWord(r.y, "rok", "lat") + " przy " + fmtNum(r.g, 2) + "% roczny wzrost daje " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Wpłacone: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Wzrost: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wpłacone pieniądze jako udział prognozowanej wartości");
renderTable(ctx.breakBody, [
["Miesięczna rata", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Całkowita wpłata", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Prognozowana wartość", fmtMoney(sym, r.value)],
["Uwaga dla " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Przyszła kwota nie może być poniżej zera." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Stopa rabatu musi wynosić od 0% do 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Lata muszą wynosić od 0 do 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " w " + r.y + " " + pluralWord(r.y, "rok", "lat") + " przy stopie dyskontowej " + fmtNum(r.r, 2) + "% rocznie jest warte " + fmtMoney("USD", r.value) + " dziś."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Wartość bieżąca: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Rabat: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wartość bieżącą jako udział przyszłej kwoty");
renderTable(ctx.breakBody, [
["Przyszła kwota", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Wartość bieżąca", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Pierwsza liczba (a) wynosi zero, więc to nie jest równanie kwadratowe. Wpisz wartość a, która nie jest zerowa." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Brak pierwiastków rzeczywistych: wyróżnik to " + fmtNum(disc, 4) + ", co jest poniżej zera, więc jego pierwiastek kwadratowy nie jest liczbą rzeczywistą, a krzywa nigdy nie przecina osi x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (powtarzający się pierwiastek)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (powtarzający się pierwiastek)";
sent = "Dla " + eq + ", wyróżnik wynosi 0, więc jest jeden powtarzający się pierwiastek: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Dla " + eq + ", pierwiastki to x = " + fmtNum(r.r1, 4) + " i x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Wyróżnik: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Pokazane z ograniczeniem do 100";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wyróżnik, ograniczony do 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Pierwiastek 1", fmtNum(r.r1, 4)],
["Pierwiastek 2", r.repeated ? "Ten sam pierwiastek (powtarzający się)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Kwoty nie mogą być poniżej zera." };
if (v.c === 0) return { state: "zero", message: "Zainwestowana kwota wynosi zero, więc zwrotu nie można obliczyć: suma dzieli przez zainwestowaną kwotę, a dzielenie przez zero nie ma odpowiedzi." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Inwestowanie " + fmtMoney("USD", r.c) + " i otrzymywanie " + fmtMoney("USD", r.v) + " do " + (r.gain >= 0 ? "gain" : "loss") + " z " + fmtMoney("USD", Math.abs(r.gain)) + ", zwrot " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Otrzymano: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Zainwestowane: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący otrzymaną kwotę wobec większej z dwóch kwot");
renderTable(ctx.breakBody, [
["Zainwestowana kwota", fmtMoney("USD", r.c)],
["Otrzymana kwota", fmtMoney("USD", r.v)],
["Zysk lub strata", fmtMoney("USD", r.gain)],
["Zwrot z inwestycji", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Liczby rzymskie obejmują tylko od 1 do 3,999. Wpisz liczbę w tym zakresie." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "To nie jest prawidłowa liczba rzymska napisana standardowym sposobem. Użyj liter I, V, X, L, C, D i M, z regułą odejmowania — na przykład IV dla 4, nie IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Wpisz liczbę od 1 do 3,999 lub liczbę rzymską, używając liter I, V, X, L, C, D i M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " jako liczba to " + fmtNum(r.value, 0) + ".";
rows = [["Liczba rzymska", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " w liczbach rzymskich to " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Liczba rzymska", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Liczba: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Pokazane wobec 3,999, największej liczby rzymskiej tutaj";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący liczbę wobec 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Wybierz poziom ufności z listy." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populacja musi wynosić co najmniej 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populacja nie może przekraczać 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Margines błędu musi wynosić od 1% do 50%." };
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
sentenceText: "Ankieta " + r.value + " " + pluralWord(r.value, "osoba", "osób") + " z populacji " + fmtNum(r.pop, 0) + " aby uzyskać " + r.conf + "% poziom ufności przy " + fmtNum(r.e, 2) + "% margines błędu."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Potrzebna próbka: " + r.value + " osób";
ctx.legendB.textContent = "Próbka jako udział populacji";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący próbkę jako udział populacji");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Poziom ufności", r.conf + "%"],
["Margines błędu", fmtNum(r.e, 2) + "%"],
["Nieskorygowany rozmiar", String(Math.ceil(r.n0))],
["Potrzebny rozmiar próbki", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Dwa punkty mają tę samą wartość x, więc linia jest pionowa, a nachylenie nie jest określone." };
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
sentenceText: "Linia przechodząca przez (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") i (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") ma nachylenie " + fmtNum(r.value, 4) + " i równanie " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Nachylenie: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Pokazane wobec nachylenia 10";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący nachylenie wobec 10");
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
if (v.p < 0) return { state: "error", message: "Kwota kredytu nie może być poniżej zera." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Termin kredytu musi wynosić od 1 do 50 lat." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Roczna stopa procentowa musi wynosić od 0% do 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Pożyczanie " + fmtMoney("USD", r.p) + " przy " + fmtNum(r.r, 2) + "% rocznie przez " + r.y + " " + pluralWord(r.y, "rok", "lat") + " kosztuje " + fmtMoney("USD", r.value) + " miesięcznie."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Kwota kredytu: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Odsetki: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Pasek pokazujący kwotę kredytu jako udział całkowitej zapłaty");
renderTable(ctx.breakBody, [
["Miesięczna rata", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Kwota kredytu", fmtMoney("USD", r.p)],
["Całkowita zapłata", fmtMoney("USD", r.total)],
["Całkowite odsetki", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Wpisz godzinę wejścia w " + label + " jako GG:MM, z godzinami od 00 do 23 i minutami od 00 do 59." };
if (!pout) return { state: "error", message: "Wpisz godzinę wyjścia w " + label + " jako GG:MM, z godzinami od 00 do 23 i minutami od 00 do 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Niepłatna przerwa musi wynosić od 0 do 480 minut dziennie." };
if (rate < 0) return { state: "error", message: "Godzinowa stawka wynagrodzenia nie może być poniżej zera." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Godzina wyjścia musi być po godzinie wejścia w " + day.label + ". Zmiany trwające po północy nie są tutaj objęte." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Przerwa jest dłuższa niż zmiana w " + day.label + ". Skróć przerwę lub sprawdź godziny." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + (r.totalH % 1 === 0 ? " godzin" : " godziny"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + (r.totalH % 1 === 0 ? " godzin" : " godziny"),
sentenceText: "Ten tydzień: " + fmtNum(r.totalH, 2) + " godzin łącznie, w tym " + fmtNum(r.overtime, 2) + " godzin nadgodzin, przy " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Całkowite godziny: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Godziny wobec 40-godzinnego tygodnia";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący całkowite godziny wobec 40-godzinnego tygodnia");
renderTable(ctx.breakBody, r.rows.concat([
["Całkowite godziny", fmtNum(r.totalH, 2)],
["Godziny nadgodzin", fmtNum(r.overtime, 2)],
["Stawka godzinowa", fmtMoney("USD", r.rate)],
["Całkowite wynagrodzenie", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Wybierz prawidłową datę." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Ta data nie istnieje. Wybierz prawdziwą datę." };
if (y < 1900 || y > 2100) return { state: "error", message: "Daty muszą być między 1900 a 2100 rokiem." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Wpisz godzinę w formacie GG:MM, godziny od 00 do 23 i minuty od 00 do 59 — na przykład 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Ta strefa czasowa nie jest znana tej przeglądarce." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Ta strefa czasowa nie jest znana tej przeglądarce." };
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
sentenceText: r.timeRaw + " dnia " + r.srcDate + " w " + r.fromTz + " do " + r.value + " dnia " + r.dstDate + " w " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Czas w " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Pora dnia w nowej strefie";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący porę dnia w nowej strefie");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Czas w " + r.fromTz, r.timeRaw],
["Czas w " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Odchylenie standardowe nie może być poniżej zera." };
if (v.s === 0) return { state: "zero", message: "Odchylenie standardowe wynosi zero, więc wyniku z nie można obliczyć: suma dzieli przez odchylenie standardowe, a dzielenie przez zero nie ma odpowiedzi." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Wartość " + fmtNum(r.v, 2) + " przy średniej " + fmtNum(r.m, 2) + " i odchylenie standardowe " + fmtNum(r.s, 2) + " ma wynik z " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Wynik z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Pokazane w skali od -3 do +3";
ctx.bar.setAttribute("aria-label", "Pasek pokazujący wynik z w skali od -3 do +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Odchylenie standardowe", fmtNum(r.s, 2)],
["Różnica od średniej", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};

    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Nachylenie (m)", min: -50, max: 50 },
          { id: "b", label: "Wyraz wolny (b)", min: -50, max: 50 }
        ], "Wpisz nachylenie i wyraz wolny, wybierz znak nierówności, a wykres pojawi się tutaj — bez przycisku do naciśnięcia.");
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
        var sideWord = r.above ? "powyżej" : "poniżej";
        var tpText = r.tp
          ? "Sprawdź punkt (" + r.tp.x + ", " + r.tp.y + "): daje " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", co jest " + (r.tp.sat ? "prawdą — więc strona zawierająca punkt (" + r.tp.x + ", " + r.tp.y + ") jest zacieniona." : "fałszem — więc strona niezawierająca punktu (" + r.tp.x + ", " + r.tp.y + ") jest zacieniona.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Zacieniuj obszar " + sideWord + " " + (r.strict ? "przerywanej" : "ciągłej") + " linii granicznej y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Zacieniona strona: " + sideWord + " linii";
        if (ctx.legendB) ctx.legendB.textContent = "Linia graniczna: " + (r.strict ? "przerywana (punkty na linii się nie liczą)" : "ciągła (punkty na linii się liczą)");
        renderTable(ctx.breakBody, [
          ["Nierówność (Twój wynik)", r.ineq],
          ["Linia graniczna", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "przerywana, ponieważ znak jest ostry" : "ciągła, ponieważ znak zawiera równość")],
          ["Zacieniona strona", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " linii"],
          ["Punkt testowy", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "prawda, więc jej strona jest zacieniona" : "fałsz, więc zacieniona jest druga strona") : "\u2014"],
          ["Nachylenie (m)", fmtSci(r.m)],
          ["Wyraz wolny (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Wpisz powyżej jeden lub więcej punktów — na przykład 3,-2 albo kilka oddzielonych średnikami, na przykład 3,-2; 5,4 — a odbicie pojawi się tutaj. Bez przycisku do naciśnięcia." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” nie jest punktem, który to narzędzie potrafi odczytać. Zapisz każdy punkt jako x,y liczbami i oddzielaj punkty średnikami." };
        if (!orig.length) return { state: "empty", message: "Wpisz powyżej jeden lub więcej punktów — na przykład 3,-2 — a odbicie pojawi się tutaj." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "oś x" : mode === "y" ? "oś y" : "początek układu współrzędnych";
        var rule = mode === "x" ? "(x, y) → (x, −y): współrzędna x zostaje, współrzędna y zmienia znak."
          : mode === "y" ? "(x, y) → (−x, y): współrzędna y zostaje, współrzędna x zmienia znak."
          : "(x, y) → (−x, −y): obie współrzędne zmieniają znak.";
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
          sentenceText: "Odbicie względem: " + r.modeLabel + ": " + r.value + ". Zasada brzmi: " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Prosta odbicia: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Punkty: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") odbity względem: " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Zasada", r.rule]);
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
          g2.fillText("szary = oryginał, zielony = odbicie", 8, 16);
        }
      }
    };


