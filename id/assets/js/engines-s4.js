ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Jumlah sekaligus tidak boleh di bawah nol." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Tahun pembayaran harus antara 1 dan 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Suku bunga tahunan harus antara 0% dan 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Jumlah sekaligus sebesar " + fmtMoney("USD", r.p) + " pada " + fmtNum(r.r, 2) + "% setahun dibayar selama " + r.y + " " + pluralWord(r.y, "year", "years") + " memberi " + fmtMoney("USD", r.value) + " sebulan."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Jumlah sekaligus: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Bagian bunga: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah sekaligus sebagai bagian dari total penghasilan");
renderTable(ctx.breakBody, [
["Penghasilan bulanan", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Jumlah sekaligus", fmtMoney("USD", r.p)],
["Total penghasilan", fmtMoney("USD", r.total)],
["Bagian bunga", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Pilih basis dari daftar: biner, oktal, desimal, atau heksadesimal." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "Hanya 0 dan 1", 8: "Hanya 0 sampai 7", 10: "Hanya 0 sampai 9", 16: "Hanya 0-9 dan A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Itu bukan " + name + " bilangan: " + name + " digit adalah " + digits + "." };
if (val.length > 64) return { state: "error", message: "Bilangan itu memiliki lebih dari 64 digit. Ketik bilangan dengan hingga 64 digit." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " dalam desimal = " + r.value.toString(2) + " dalam biner, " + r.value.toString(8) + " dalam oktal, " + r.value.toString(16).toUpperCase() + " dalam heksadesimal";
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
valid: true, resultText: dd + " dalam desimal = " + b + " dalam biner, " + o + " dalam oktal, " + h + " dalam heksadesimal",
sentenceText: shown + " dalam " + names[r.frm] + " adalah " + b + " dalam biner, " + o + " dalam oktal dan " + h + " dalam heksadesimal."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Satuan dalam bentuk biner: " + ones + " dari " + b.length + " bit";
ctx.legendB.textContent = "Bagian bit 1 dalam bentuk biner";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bagian bit 1 dalam bentuk biner");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Jumlah bit 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Biaya dan bantuan tidak boleh di bawah nol." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Tahun belajar harus antara 1 dan 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Bantuan keuangan lebih dari biaya kuliah tahunan ditambah biaya hidup, jadi totalnya akan di bawah nol. Periksa angka bantuan." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Biaya kuliah sebesar " + fmtMoney("USD", r.t) + " setahun dan biaya hidup sebesar " + fmtMoney("USD", r.l) + " setahun untuk " + r.y + " " + pluralWord(r.y, "year", "years") + ", dikurangi " + fmtMoney("USD", r.a) + " setahun bantuan, menjadi " + fmtMoney("USD", r.value) + " total."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Total biaya kuliah: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Total biaya hidup: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan biaya kuliah sebagai bagian dari biaya kuliah ditambah biaya hidup");
renderTable(ctx.breakBody, [
["Total biaya kuliah", fmtMoney("USD", r.tt)],
["Total biaya hidup", fmtMoney("USD", r.lt)],
["Total bantuan", fmtMoney("USD", r.at)],
["Total biaya", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Total penjualan tidak boleh di bawah nol." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Tarif komisi harus antara 0% dan 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Penjualan sebesar " + fmtMoney("USD", r.s) + " pada tarif komisi sebesar " + fmtNum(r.r, 2) + "% menghasilkan " + fmtMoney("USD", r.value) + " komisi."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Komisi: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Penjualan: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan komisi sebagai bagian dari penjualan");
renderTable(ctx.breakBody, [
["Total penjualan", fmtMoney("USD", r.s)],
["Tarif komisi", fmtNum(r.r, 2) + "%"],
["Komisi yang diperoleh", fmtMoney("USD", r.value)],
["Komisi per $1,000 penjualan", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Pilih tingkat kepercayaan dari daftar." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Ukuran sampel harus setidaknya 2. Sampel satu tidak dapat memberi interval kepercayaan." };
if (v.n > 1000000) return { state: "error", message: "Ukuran sampel harus tidak lebih dari 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Simpangan baku harus di atas nol." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " ke " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " ke " + fmtNum(r.hi, 4),
sentenceText: "Dengan " + r.conf + "% kepercayaan, rata-rata sebenarnya terletak antara " + fmtNum(r.lo, 4) + " dan " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Margin kesalahan: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Margin sebagai bagian dari rata-rata";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan margin kesalahan sebagai bagian dari rata-rata");
renderTable(ctx.breakBody, [
["Rata-rata sampel", fmtNum(r.m, 4)],
["Kesalahan standar", fmtNum(r.se, 4)],
["Margin kesalahan", fmtNum(r.margin, 4)],
["Batas bawah", fmtNum(r.lo, 4)],
["Batas atas", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Jumlah dadu harus antara 1 dan 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Sisi per dadu harus antara 2 dan 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Bilangan acak aman tidak tersedia di browser ini, jadi tidak ada dadu yang dapat dilempar." };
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
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " dilempar " + r.rolls.join(" dan ") + ", dengan total " + r.total + " dari kemungkinan " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Total: " + r.total;
ctx.legendB.textContent = "Tertinggi yang mungkin: " + mx;
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total terhadap total tertinggi yang mungkin");
var rows = r.rolls.map(function (roll, i) { return ["Dadu " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Terendah yang mungkin", String(r.d)]);
rows.push(["Tertinggi yang mungkin", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 dipangkatkan nol atau pangkat negatif tidak terdefinisi." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Basis negatif dengan pangkat desimal bukan bilangan real." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Hasilnya terlalu besar untuk ditampilkan. Coba basis atau pangkat yang lebih kecil." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " dipangkatkan " + fmtNum(r.b, 2) + " adalah " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Hasil: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ditampilkan dibatasi hingga 100";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hasil, dibatasi hingga 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Kuadrat dari basis", fmtNum(r.a * r.a, 4)],
["Akar kuadrat dari basis", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Bukan bilangan real"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Jumlah hari ini tidak boleh di bawah nol." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Tarif pertumbuhan harus antara 0% dan 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Tahun harus antara 0 dan 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Hasilnya terlalu besar untuk ditampilkan. Coba jumlah, tarif, atau jumlah tahun yang lebih kecil." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " pada " + fmtNum(r.r, 2) + "% setahun selama " + r.y + " " + pluralWord(r.y, "year", "years") + " bertumbuh menjadi " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Jumlah awal: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Pertumbuhan: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah awal sebagai bagian dari nilai masa depan");
renderTable(ctx.breakBody, [
["Jumlah awal", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Nilai masa depan", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Setiap arus kas harus berupa bilangan. Periksa arus yang berbunyi “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Ketik setidaknya 2 arus kas: uang yang diinvestasikan terlebih dahulu, lalu uang yang kembali." };
if (flows[0] >= 0) return { state: "error", message: "Arus kas pertama adalah uang yang diinvestasikan, jadi masukkan sebagai bilangan negatif." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Arus kas tidak pernah berubah dari negatif menjadi positif, jadi tidak ada tingkat pengembalian internal." };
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
return { state: "error", message: "Tidak ada akar real: diskriminannya adalah " };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Arus kas " + joined + " memberi tingkat pengembalian internal sebesar " + fmtNum(r.value, 4) + "% setahun."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tingkat pengembalian internal: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Keuntungan bersih: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan tingkat pengembalian, dari 100%");
renderTable(ctx.breakBody, [
["Arus kas", joined],
["Uang masuk", fmtMoney("USD", totalIn)],
["Uang keluar", fmtMoney("USD", totalOut)],
["Keuntungan bersih", fmtMoney("USD", totalIn - totalOut)],
["Tingkat pengembalian internal", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Bilangan harus di atas nol: tidak ada pangkat dari basis positif yang dapat memberi nol atau bilangan negatif." };
if (v.b <= 0) return { state: "error", message: "Basis harus di atas nol." };
if (v.b === 1) return { state: "error", message: "Basis tidak boleh 1: 1 dipangkatkan berapa pun selalu 1, jadi tidak pernah dapat memberi bilangan lain." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritma dari " + fmtNum(r.x, 2) + " ke basis " + fmtNum(r.b, 2) + " adalah " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Hasil log: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Ditampilkan terhadap 10";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan hasil log terhadap 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Log natural dari bilangan", fmtNum(Math.log(r.x), 10)],
["Log natural dari basis", fmtNum(Math.log(r.b), 10)],
["Hasil log", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Biaya dan harga jual tidak boleh di bawah nol." };
if (v.p === 0) return { state: "zero", message: "Harga jual adalah nol, jadi margin tidak dapat dihitung: hitungan membagi dengan harga jual, dan membagi dengan nol tidak memiliki jawaban." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% margin"; },
render: function (ctx, r) {
var sent = "Biaya " + fmtMoney("USD", r.c) + " dan harga " + fmtMoney("USD", r.p) + " memberi laba sebesar " + fmtMoney("USD", r.profit) + ": margin sebesar " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " dan markup sebesar " + fmtNum(r.markup, 2) + "%."
: ". Markup tidak terdefinisi saat biayanya nol.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% margin",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Biaya: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Laba: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan biaya sebagai bagian dari harga jual");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Harga jual", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Tidak terdefinisi (biaya adalah nol)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Investasi harus di atas nol." };
if (v.c <= 0) return { state: "error", message: "Arus kas tahunan harus di atas nol, atau investasi tidak pernah terbayar sendiri." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "year", "years") + ", " + months + " " + pluralWord(months, "month", "months");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Investasi sebesar " + fmtMoney("USD", r.i) + " dengan " + fmtMoney("USD", r.c) + " yang kembali setiap tahun terbayar sendiri dalam " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Waktu balik modal: " + r.text;
ctx.legendB.textContent = "Ditampilkan terhadap 10 tahun";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan waktu balik modal terhadap 10 tahun");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Arus kas tahunan", fmtMoney("USD", r.c)],
["Balik modal dalam tahun", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Pilih negara dari daftar." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Cicilan bulanan dan tabungan saat ini tidak boleh di bawah nol." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Tahun hingga pensiun harus antara 1 dan 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Pertumbuhan tahunan harus antara 0% dan 30%." };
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
sentenceText: "Dengan " + info.name + ", membayar " + fmtMoney(sym, r.m) + " sebulan untuk " + r.y + " " + pluralWord(r.y, "year", "years") + " pada " + fmtNum(r.g, 2) + "% pertumbuhan tahunan memberi " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Dibayarkan: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Pertumbuhan: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan uang yang dibayarkan sebagai bagian dari nilai yang diproyeksikan");
renderTable(ctx.breakBody, [
["Cicilan bulanan", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Total yang dibayarkan", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Nilai yang diproyeksikan", fmtMoney(sym, r.value)],
["Catatan untuk " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Jumlah di masa depan tidak boleh di bawah nol." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Tarif diskon harus antara 0% dan 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Tahun harus antara 0 dan 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " dalam " + r.y + " " + pluralWord(r.y, "year", "years") + " pada tarif diskon sebesar " + fmtNum(r.r, 2) + "% setahun bernilai " + fmtMoney("USD", r.value) + " hari ini."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Nilai sekarang: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Diskon: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan nilai sekarang sebagai bagian dari jumlah di masa depan");
renderTable(ctx.breakBody, [
["Jumlah di masa depan", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Nilai sekarang", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Bilangan pertama (a) adalah nol, jadi ini bukan persamaan kuadrat. Ketik nilai a yang bukan nol." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Tidak ada hasil (" + fmtNum(disc, 4) + ", yang berada di bawah nol, jadi akar kuadratnya bukan bilangan real dan kurva tidak pernah memotong sumbu-x." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (akar berulang)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (akar berulang)";
sent = "Untuk " + eq + ", diskriminannya adalah 0, jadi ada satu akar berulang: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Untuk " + eq + ", akar-akarnya adalah x = " + fmtNum(r.r1, 4) + " dan x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminan: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Ditampilkan dibatasi hingga 100";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan diskriminan, dibatasi hingga 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Akar 1", fmtNum(r.r1, 4)],
["Akar 2", r.repeated ? "Akar yang sama (berulang)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Jumlah-jumlah tidak boleh di bawah nol." };
if (v.c === 0) return { state: "zero", message: "Jumlah yang diinvestasikan adalah nol, jadi pengembaliannya tidak dapat dihitung: hitungan membagi dengan jumlah yang diinvestasikan, dan membagi dengan nol tidak memiliki jawaban." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Menginvestasikan " + fmtMoney("USD", r.c) + " dan menerima " + fmtMoney("USD", r.v) + " adalah " + (r.gain >= 0 ? "gain" : "loss") + " dari " + fmtMoney("USD", Math.abs(r.gain)) + ", pengembalian sebesar " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Diterima: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Diinvestasikan: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah yang diterima terhadap yang lebih besar dari kedua jumlah");
renderTable(ctx.breakBody, [
["Jumlah yang diinvestasikan", fmtMoney("USD", r.c)],
["Jumlah yang diterima", fmtMoney("USD", r.v)],
["Keuntungan atau kerugian", fmtMoney("USD", r.gain)],
["Pengembalian atas investasi", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Angka Romawi hanya mencakup 1 sampai 3,999. Ketik bilangan dalam rentang itu." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Itu bukan angka Romawi yang valid yang ditulis dengan cara standar. Pakai huruf I, V, X, L, C, D, dan M, dengan aturan pengurangan — misalnya, IV untuk 4, bukan IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Ketik bilangan dari 1 sampai 3,999, atau angka Romawi memakai huruf I, V, X, L, C, D, dan M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " sebagai bilangan adalah " + fmtNum(r.value, 0) + ".";
rows = [["Angka Romawi", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " dalam angka Romawi adalah " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Angka Romawi", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Bilangan: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Ditampilkan terhadap 3,999, angka Romawi terbesar di sini";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan bilangan terhadap 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Pilih tingkat kepercayaan dari daftar." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Populasi harus setidaknya 10." };
if (v.pop > 1000000000) return { state: "error", message: "Populasi harus tidak lebih dari 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Margin kesalahan harus antara 1% dan 50%." };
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
sentenceText: "Survei " + r.value + " " + pluralWord(r.value, "person", "people") + " dari populasi sebesar " + fmtNum(r.pop, 0) + " untuk mendapatkan " + r.conf + "% tingkat kepercayaan dengan " + fmtNum(r.e, 2) + "% margin kesalahan."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Sampel yang dibutuhkan: " + r.value + " orang";
ctx.legendB.textContent = "Sampel sebagai bagian dari populasi";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan sampel sebagai bagian dari populasi");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Tingkat kepercayaan", r.conf + "%"],
["Margin kesalahan", fmtNum(r.e, 2) + "%"],
["Ukuran yang tidak disesuaikan", String(Math.ceil(r.n0))],
["Ukuran sampel yang dibutuhkan", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Kedua titik memiliki nilai x yang sama, jadi garisnya vertikal dan kemiringannya tidak terdefinisi." };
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
sentenceText: "Garis melalui (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") dan (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") memiliki kemiringan sebesar " + fmtNum(r.value, 4) + " dan persamaan " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Kemiringan: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ditampilkan terhadap kemiringan 10";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan kemiringan terhadap 10");
renderTable(ctx.breakBody, [
["Titik 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Titik 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Jumlah pinjaman tidak boleh di bawah nol." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Jangka waktu pinjaman harus antara 1 dan 50 tahun." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Suku bunga tahunan harus antara 0% dan 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Meminjam " + fmtMoney("USD", r.p) + " pada " + fmtNum(r.r, 2) + "% setahun selama " + r.y + " " + pluralWord(r.y, "year", "years") + " menghabiskan " + fmtMoney("USD", r.value) + " sebulan."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Jumlah pinjaman: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Bunga: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan jumlah pinjaman sebagai bagian dari total yang dibayar");
renderTable(ctx.breakBody, [
["Cicilan bulanan", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Jumlah pinjaman", fmtMoney("USD", r.p)],
["Total yang dibayar", fmtMoney("USD", r.total)],
["Total bunga", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Ketik waktu masuk pada " + label + " sebagai JJ:MM, dengan jam 00 sampai 23 dan menit 00 sampai 59." };
if (!pout) return { state: "error", message: "Ketik waktu pulang pada " + label + " sebagai JJ:MM, dengan jam 00 sampai 23 dan menit 00 sampai 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Istirahat tidak dibayar harus antara 0 dan 480 menit sehari." };
if (rate < 0) return { state: "error", message: "Tarif bayaran per jam tidak boleh di bawah nol." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Waktu pulang harus setelah waktu masuk pada " + day.label + ". Shift yang melewati tengah malam tidak tercakup di sini." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Istirahat lebih lama daripada shift pada " + day.label + ". Persingkat istirahat atau periksa waktunya." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " jam"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " jam",
sentenceText: "Minggu ini: " + fmtNum(r.totalH, 2) + " jam total, termasuk " + fmtNum(r.overtime, 2) + " jam lembur, pada " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Total jam: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Jam terhadap minggu 40 jam";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan total jam terhadap minggu 40 jam");
renderTable(ctx.breakBody, r.rows.concat([
["Total jam", fmtNum(r.totalH, 2)],
["Jam lembur", fmtNum(r.overtime, 2)],
["Tarif per jam", fmtMoney("USD", r.rate)],
["Total bayaran", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Pilih tanggal yang valid." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Tanggal itu tidak ada. Pilih tanggal yang nyata." };
if (y < 1900 || y > 2100) return { state: "error", message: "Tanggal harus antara tahun 1900 dan 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Ketik waktu sebagai JJ:MM, dengan jam 00 sampai 23 dan menit 00 sampai 59 — misalnya, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Zona waktu itu tidak dikenal browser ini." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Zona waktu itu tidak dikenal browser ini." };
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
sentenceText: r.timeRaw + " pada " + r.srcDate + " dalam " + r.fromTz + " adalah " + r.value + " pada " + r.dstDate + " dalam " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Waktu di " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Waktu dalam zona baru";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan waktu dalam zona baru");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Waktu di " + r.fromTz, r.timeRaw],
["Waktu di " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Simpangan baku tidak boleh di bawah nol." };
if (v.s === 0) return { state: "zero", message: "Simpangan baku adalah nol, jadi skor-z tidak dapat dihitung: hitungan membagi dengan simpangan baku, dan membagi dengan nol tidak memiliki jawaban." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Nilai sebesar " + fmtNum(r.v, 2) + " dengan rata-rata sebesar " + fmtNum(r.m, 2) + " dan simpangan baku sebesar " + fmtNum(r.s, 2) + " memiliki skor-z sebesar " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Skor-z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Ditampilkan pada skala dari -3 sampai +3";
ctx.bar.setAttribute("aria-label", "Diagram batang menunjukkan skor-z pada skala dari -3 sampai +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Simpangan baku", fmtNum(r.s, 2)],
["Selisih dari rata-rata", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
