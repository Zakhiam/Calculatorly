ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Toplu tutar sıfırın altında olamaz." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Ödeme yılları 1 ile 50 arasında olmalıdır." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Yıllık faiz oranı %0 ile %100 arasında olmalıdır." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Toplu tutar: " + fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% yılda, ödenen " + r.y + " " + pluralWord(r.y, "year", "years") + " verir " + fmtMoney("USD", r.value) + " ayda."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Toplu tutar: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Faiz kısmı: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Toplam gelirin payı olarak toplu tutarı gösteren çubuk");
renderTable(ctx.breakBody, [
["Aylık gelir", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Toplu tutar", fmtMoney("USD", r.p)],
["Toplam gelir", fmtMoney("USD", r.total)],
["Faiz kısmı", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Listeden bir taban seçin: ikili, sekizli, ondalık ya da onaltılık." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "yalnızca 0 ve 1", 8: "yalnızca 0 ile 7 arası", 10: "yalnızca 0 ile 9 arası", 16: "yalnızca 0-9 ve A-F" }[frm];
if (!re.test(val)) return { state: "error", message: "Bu bir " + name + " sayı: " + name + " rakamlar " + digits + "." };
if (val.length > 64) return { state: "error", message: "Bu sayı 64 basamaktan fazla. En fazla 64 basamaklı bir sayı yazın." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return "Ondalık " + r.value.toString(10) + " = ikili " + r.value.toString(2) + ", sekizli " + r.value.toString(8) + ", onaltılı " + r.value.toString(16).toUpperCase();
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
valid: true, resultText: dd + " ondalık olarak = " + b + " ikili olarak, " + o + " sekizli olarak, " + h + " onaltılık olarak",
sentenceText: shown + " " + names[r.frm] + " " + b + " ikili olarak, " + o + " sekizli olarak ve " + h + " onaltılık olarak."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "İkili biçimde birler: " + ones + " " + b.length + " bit";
ctx.legendB.textContent = "İkili biçimde 1 bitlerinin payı";
ctx.bar.setAttribute("aria-label", "İkili biçimde 1 bitlerinin payını gösteren çubuk");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["1 bitlerinin sayısı", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Maliyetler ve yardım sıfırın altında olamaz." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Eğitim yılları 1 ile 10 arasında olmalıdır." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Mali yardım, yıllık harç artı yaşam maliyetlerinden fazla; bu yüzden toplam sıfırın altında olur. Yardım rakamını kontrol edin." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Harç: " + fmtMoney("USD", r.t) + " yılda ve yaşam maliyetleri " + fmtMoney("USD", r.l) + " yılda " + r.y + " " + pluralWord(r.y, "year", "years") + ", eksi " + fmtMoney("USD", r.a) + " yıllık yardım, toplam " + fmtMoney("USD", r.value) + " toplam."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Toplam harç: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Yaşam toplamı: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Harç artı yaşam maliyetlerinin payı olarak harcı gösteren çubuk");
renderTable(ctx.breakBody, [
["Toplam harç", fmtMoney("USD", r.tt)],
["Yaşam maliyetleri toplamı", fmtMoney("USD", r.lt)],
["Toplam yardım", fmtMoney("USD", r.at)],
["Toplam maliyet", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Toplam satışlar sıfırın altında olamaz." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Komisyon oranı %0 ile %100 arasında olmalıdır." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Satış: " + fmtMoney("USD", r.s) + " komisyon oranında " + fmtNum(r.r, 2) + "% kazanır " + fmtMoney("USD", r.value) + " komisyon."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Komisyon: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Satış: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Satışların payı olarak komisyonu gösteren çubuk");
renderTable(ctx.breakBody, [
["Toplam satışlar", fmtMoney("USD", r.s)],
["Komisyon oranı", fmtNum(r.r, 2) + "%"],
["Kazanılan komisyon", fmtMoney("USD", r.value)],
["$1,000 satış başına komisyon", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Listeden bir güven düzeyi seçin." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Örneklem büyüklüğü en az 2 olmalıdır. Tek kişilik örneklem güven aralığı veremez." };
if (v.n > 1000000) return { state: "error", message: "Örneklem büyüklüğü 1,000,000'dan fazla olamaz." };
if (v.s <= 0) return { state: "error", message: "Standart sapma sıfırdan büyük olmalıdır." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " ile " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " " + fmtNum(r.hi, 4),
sentenceText: r.conf + "% güvenle gerçek ortalama şu aralıktadır: " + fmtNum(r.lo, 4) + " ve " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Hata payı: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Ortalamanın payı olarak marj";
ctx.bar.setAttribute("aria-label", "Ortalamanın payı olarak hata payını gösteren çubuk");
renderTable(ctx.breakBody, [
["Örneklem ortalaması", fmtNum(r.m, 4)],
["Standart hata", fmtNum(r.se, 4)],
["Hata payı", fmtNum(r.margin, 4)],
["Alt sınır", fmtNum(r.lo, 4)],
["Üst sınır", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Zar sayısı 1 ile 100 arasında olmalıdır." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Zar başına yüz sayısı 2 ile 100 arasında olmalıdır." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Bu tarayıcıda güvenli rastgele sayılar kullanılamıyor; bu yüzden zar atılamaz." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Toplam " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Toplam " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " atılan " + r.rolls.join(" ve ") + ", toplam " + r.total + " olası " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Toplam: " + r.total;
ctx.legendB.textContent = "Mümkün olan en yüksek: " + mx;
ctx.bar.setAttribute("aria-label", "Mümkün olan en yüksek toplama karşı toplamı gösteren çubuk");
var rows = r.rolls.map(function (roll, i) { return ["Zar " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Mümkün olan en düşük", String(r.d)]);
rows.push(["Mümkün olan en yüksek", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0'ın sıfır ya da negatif kuvveti tanımsızdır." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Ondalık üslü negatif taban gerçek bir sayı değildir." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Sonuç gösterilemeyecek kadar büyük. Daha küçük bir taban ya da üs deneyin." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " üssü " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Sonuç: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "100 ile sınırlı gösterildi";
ctx.bar.setAttribute("aria-label", "100 ile sınırlı sonucu gösteren çubuk");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Tabanın karesi", fmtNum(r.a * r.a, 4)],
["Tabanın karekökü", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Gerçek bir sayı değil"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Bugünkü tutar sıfırın altında olamaz." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Büyüme oranı %0 ile %100 arasında olmalıdır." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Yıllar 0 ile 100 arasında olmalıdır." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Sonuç gösterilemeyecek kadar büyük. Daha küçük bir tutar, oran ya da yıl sayısı deneyin." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% yılda " + r.y + " " + pluralWord(r.y, "year", "years") + " büyür: " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Başlangıç tutarı: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Büyüme: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Gelecekteki değerin payı olarak başlangıç tutarını gösteren çubuk");
renderTable(ctx.breakBody, [
["Başlangıç tutarı", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Gelecekteki değer", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Her nakit akışı bir sayı olmalıdır. Şöyle yazan akışı kontrol edin: “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "En az 2 nakit akışı yazın: önce yatırılan para, sonra geri gelen para." };
if (flows[0] >= 0) return { state: "error", message: "İlk nakit akışı yatırılan paradır; bu yüzden negatif sayı olarak girin." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Nakit akışları asla negatiften pozitife dönmez; bu yüzden iç getiri oranı yoktur." };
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
return { state: "error", message: "Bu nakit akışları için iç getiri oranı bulunamadı." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Nakit akışları " + joined + " iç getiri oranı verir: " + fmtNum(r.value, 4) + "% yılda."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "İç getiri oranı: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Net kazanç: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "%100 üzerinden getiri oranını gösteren çubuk");
renderTable(ctx.breakBody, [
["Nakit akışları", joined],
["Giren para", fmtMoney("USD", totalIn)],
["Çıkan para", fmtMoney("USD", totalOut)],
["Net kazanç", fmtMoney("USD", totalIn - totalOut)],
["İç getiri oranı", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Sayı sıfırdan büyük olmalıdır: pozitif bir tabanın hiçbir kuvveti sıfır ya da negatif sayı veremez." };
if (v.b <= 0) return { state: "error", message: "Taban sıfırdan büyük olmalıdır." };
if (v.b === 1) return { state: "error", message: "Taban 1 olmamalıdır: 1'in herhangi bir kuvveti her zaman 1'dir; bu yüzden asla başka bir sayı veremez." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Logaritması: " + fmtNum(r.x, 2) + " tabana " + fmtNum(r.b, 2) + " " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Log sonucu: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "10'a karşı gösterildi";
ctx.bar.setAttribute("aria-label", "10'a karşı log sonucunu gösteren çubuk");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Sayının doğal logaritması", fmtNum(Math.log(r.x), 10)],
["Tabanın doğal logaritması", fmtNum(Math.log(r.b), 10)],
["Log sonucu", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Maliyet ve satış fiyatı sıfırın altında olamaz." };
if (v.p === 0) return { state: "zero", message: "Satış fiyatı sıfırdır; bu yüzden marj hesaplanamaz: toplam satış fiyatına bölünür ve sıfıra bölmenin cevabı yoktur." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "%" + fmtNum(r.value, 2) + " marj"; },
render: function (ctx, r) {
var sent = "Maliyet " + fmtMoney("USD", r.c) + " ve fiyat " + fmtMoney("USD", r.p) + " kâr verir: " + fmtMoney("USD", r.profit) + ": marj " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " ve kâr oranı " + fmtNum(r.markup, 2) + "%."
: ". Maliyet sıfır olduğunda kâr oranı tanımlanmaz.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% marj",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Maliyet: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Kâr: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Satış fiyatının payı olarak maliyeti gösteren çubuk");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Satış fiyatı", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Tanımlanmadı (maliyet sıfır)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Yatırım sıfırdan büyük olmalıdır." };
if (v.c <= 0) return { state: "error", message: "Yıllık nakit akışı sıfırdan büyük olmalıdır; yoksa yatırım asla kendini ödemez." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " yıl, " + months + " ay";
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Yatırım: " + fmtMoney("USD", r.i) + " " + fmtMoney("USD", r.c) + " her yıl geri gelmek kendini öder: " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Geri ödeme süresi: " + r.text;
ctx.legendB.textContent = "10 yıla karşı gösterildi";
ctx.bar.setAttribute("aria-label", "10 yıla karşı geri ödeme süresini gösteren çubuk");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Yıllık nakit akışı", fmtMoney("USD", r.c)],
["Yıllık geri ödeme", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Listeden bir ülke seçin." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Aylık ödeme ve mevcut birikim sıfırın altında olamaz." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Emekliliğe kalan yıllar 1 ile 60 arasında olmalıdır." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Yıllık büyüme %0 ile %30 arasında olmalıdır." };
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
sentenceText: info.name + ", ödeyerek " + fmtMoney(sym, r.m) + " ayda " + r.y + " " + pluralWord(r.y, "year", "years") + " " + fmtNum(r.g, 2) + "% yıllık büyüme verir: " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Ödenen: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Büyüme: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Öngörülen değerin payı olarak ödenen parayı gösteren çubuk");
renderTable(ctx.breakBody, [
["Aylık ödeme", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Ödenen toplam", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Öngörülen değer", fmtMoney(sym, r.value)],
["Not: " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Gelecekteki tutar sıfırın altında olamaz." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "İndirim oranı %0 ile %100 arasında olmalıdır." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Yıllar 0 ile 100 arasında olmalıdır." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " " + r.y + " " + pluralWord(r.y, "year", "years") + " indirim oranında " + fmtNum(r.r, 2) + "% yılda değeri " + fmtMoney("USD", r.value) + " bugün."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Bugünkü değer: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "İndirim: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Gelecekteki tutarın payı olarak bugünkü değeri gösteren çubuk");
renderTable(ctx.breakBody, [
["Gelecekteki tutar", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Bugünkü değer", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "İlk sayı (a) sıfırdır; bu yüzden bu ikinci dereceden bir denklem değildir. a için sıfır olmayan bir değer yazın." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Gerçek kök yok: diskriminant " + fmtNum(disc, 4) + ", bu sıfırın altındadır; bu yüzden karekökü gerçek bir sayı değildir ve eğri x eksenini asla kesmez." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (tekrarlanan kök)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (tekrarlanan kök)";
sent = "İçin " + eq + ", diskriminant 0'dır; bu yüzden tek bir tekrarlanan kök vardır: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "İçin " + eq + ", kökler x = " + fmtNum(r.r1, 4) + " ve x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Diskriminant: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "100 ile sınırlı gösterildi";
ctx.bar.setAttribute("aria-label", "100 ile sınırlı diskriminantı gösteren çubuk");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Kök 1", fmtNum(r.r1, 4)],
["Kök 2", r.repeated ? "Aynı kök (tekrarlanan)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Tutarlar sıfırın altında olamaz." };
if (v.c === 0) return { state: "zero", message: "Yatırılan tutar sıfırdır; bu yüzden getiri hesaplanamaz: toplam yatırılan tutara bölünür ve sıfıra bölmenin cevabı yoktur." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Yatırım: " + fmtMoney("USD", r.c) + " ve alarak " + fmtMoney("USD", r.v) + " " + (r.gain >= 0 ? "gain" : "loss") + " " + fmtMoney("USD", Math.abs(r.gain)) + ", getiri: " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Alınan: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Yatırılan: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "İki tutarın büyüğüne karşı alınan tutarı gösteren çubuk");
renderTable(ctx.breakBody, [
["Yatırılan tutar", fmtMoney("USD", r.c)],
["Alınan tutar", fmtMoney("USD", r.v)],
["Kazanç ya da zarar", fmtMoney("USD", r.gain)],
["Yatırım getirisi", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Roma rakamları yalnızca 1 ile 3,999 arasını kapsar. Bu aralıkta bir sayı yazın." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Bu, standart biçimde yazılmış geçerli bir Roma rakamı değil. I, V, X, L, C, D ve M harflerini, çıkarma kuralıyla kullanın — örneğin 4 için IV, IIII değil." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "1 ile 3,999 arasında bir sayı ya da I, V, X, L, C, D ve M harflerini kullanan bir Roma rakamı yazın." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " sayı olarak " + fmtNum(r.value, 0) + ".";
rows = [["Roma rakamı", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " Roma rakamlarıyla " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Roma rakamı", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Sayı: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "3,999'a karşı gösterildi; buradaki en büyük Roma rakamı";
ctx.bar.setAttribute("aria-label", "3,999'a karşı sayıyı gösteren çubuk");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Listeden bir güven düzeyi seçin." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Nüfus en az 10 olmalıdır." };
if (v.pop > 1000000000) return { state: "error", message: "Nüfus 1,000,000,000'dan fazla olamaz." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Hata payı %1 ile %50 arasında olmalıdır." };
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
sentenceText: "Anket " + r.value + " " + pluralWord(r.value, "person", "people") + " nüfustan " + fmtNum(r.pop, 0) + " almak için " + r.conf + "% güven düzeyi, " + fmtNum(r.e, 2) + "% hata payı."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Gerekli örneklem: " + r.value + " kişi";
ctx.legendB.textContent = "Nüfusun payı olarak örneklem";
ctx.bar.setAttribute("aria-label", "Nüfusun payı olarak örneklemi gösteren çubuk");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Güven düzeyi", r.conf + "%"],
["Hata payı", fmtNum(r.e, 2) + "%"],
["Düzeltilmemiş boyut", String(Math.ceil(r.n0))],
["Gerekli örneklem büyüklüğü", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "İki noktanın x değeri aynı; bu yüzden çizgi diktir ve eğim tanımlanmaz." };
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
sentenceText: "Şu noktadan geçen çizgi (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") ve (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") eğimi: " + fmtNum(r.value, 4) + " ve denklem " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Eğim: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "10 eğime karşı gösterildi";
ctx.bar.setAttribute("aria-label", "10'a karşı eğimi gösteren çubuk");
renderTable(ctx.breakBody, [
["Nokta 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Nokta 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Kredi tutarı sıfırın altında olamaz." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Kredi vadesi 1 ile 50 yıl arasında olmalıdır." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Yıllık faiz oranı %0 ile %100 arasında olmalıdır." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Borç alma: " + fmtMoney("USD", r.p) + " " + fmtNum(r.r, 2) + "% yılda " + r.y + " " + pluralWord(r.y, "year", "years") + " maliyeti " + fmtMoney("USD", r.value) + " ayda."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Kredi tutarı: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Faiz: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Ödenen toplamın payı olarak kredi tutarını gösteren çubuk");
renderTable(ctx.breakBody, [
["Aylık ödeme", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Kredi tutarı", fmtMoney("USD", r.p)],
["Toplam ödenen", fmtMoney("USD", r.total)],
["Toplam faiz", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Giriş saatini yazın: " + label + " SS:DD olarak; saatler 00 ile 23, dakikalar 00 ile 59 arasında." };
if (!pout) return { state: "error", message: "Çıkış saatini yazın: " + label + " SS:DD olarak; saatler 00 ile 23, dakikalar 00 ile 59 arasında." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Ücretsiz ara günde 0 ile 480 dakika arasında olmalıdır." };
if (rate < 0) return { state: "error", message: "Saatlik ücret sıfırın altında olamaz." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Çıkış saati, giriş saatinden sonra olmalıdır: " + day.label + ". Gece yarısını aşan vardiyalar burada kapsanmaz." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Ara, vardiyadan daha uzun: " + day.label + ". Arayı kısaltın ya da saatleri kontrol edin." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " saat"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " saat",
sentenceText: "Bu hafta: " + fmtNum(r.totalH, 2) + " toplam saat, dahil: " + fmtNum(r.overtime, 2) + " saat fazla mesai, " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Toplam saatler: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "40 saatlik haftaya karşı saatler";
ctx.bar.setAttribute("aria-label", "40 saatlik haftaya karşı toplam saati gösteren çubuk");
renderTable(ctx.breakBody, r.rows.concat([
["Toplam saatler", fmtNum(r.totalH, 2)],
["Fazla mesai saatleri", fmtNum(r.overtime, 2)],
["Saatlik ücret", fmtMoney("USD", r.rate)],
["Toplam ücret", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Geçerli bir tarih seçin." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Bu tarih yok. Gerçek bir tarih seçin." };
if (y < 1900 || y > 2100) return { state: "error", message: "Tarihler 1900 ile 2100 arasında olmalıdır." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Saati SS:DD olarak yazın; saatler 00 ile 23, dakikalar 00 ile 59 arasında — örneğin 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Bu saat dilimi bu tarayıcıda bilinmiyor." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Bu saat dilimi bu tarayıcıda bilinmiyor." };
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
ctx.legendA.textContent = "Süre: " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Yeni bölgedeki günün saati";
ctx.bar.setAttribute("aria-label", "Yeni bölgedeki günün saatini gösteren çubuk");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Süre: " + r.fromTz, r.timeRaw],
["Süre: " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Standart sapma sıfırın altında olamaz." };
if (v.s === 0) return { state: "zero", message: "Standart sapma sıfırdır; bu yüzden z-skoru hesaplanamaz: toplam standart sapmaya bölünür ve sıfıra bölmenin cevabı yoktur." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Değer: " + fmtNum(r.v, 2) + " ortalaması " + fmtNum(r.m, 2) + " ve standart sapma " + fmtNum(r.s, 2) + " z-skoru: " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-skoru: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "-3 ile +3 arası ölçekte gösterildi";
ctx.bar.setAttribute("aria-label", "-3 ile +3 arası ölçekte z-skorunu gösteren çubuk");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Standart sapma", fmtNum(r.s, 2)],
["Ortalamadan fark", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Eğim (m)", min: -50, max: 50 },
          { id: "b", label: "y kesişimi (b)", min: -50, max: 50 }
        ], "Eğimi ve kesişimi yazın, eşitsizlik işaretini seçin; grafik burada görünür — basılacak düğme yok.");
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
        var sideWord = r.above ? "üstte" : "altta";
        var tpText = r.tp
          ? "Noktayı test edin (" + r.tp.x + ", " + r.tp.y + "): şunu verir " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", bu da şudur " + (r.tp.sat ? "doğru — yani ( içeren taraf" + r.tp.x + ", " + r.tp.y + ") taranır." : "yanlış — yani ( olmayan taraf" + r.tp.x + ", " + r.tp.y + ") taranır.")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Tara " + sideWord + " şu " + (r.strict ? "kesikli" : "düz") + " sınır doğrusu y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Taranan taraf: " + sideWord + " doğru";
        if (ctx.legendB) ctx.legendB.textContent = "Sınır: " + (r.strict ? "kesikli (doğru üzerindeki noktalar sayılmaz)" : "düz (doğru üzerindeki noktalar sayılır)");
        renderTable(ctx.breakBody, [
          ["Eşitsizlik (sonucunuz)", r.ineq],
          ["Sınır doğrusu", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "kesikli, çünkü işaret katıdır" : "düz, çünkü işaret eşitliği içerir")],
          ["Taranan taraf", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " doğru"],
          ["Test noktası", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "doğru, yani tarafı taranır" : "yanlış, yani diğer taraf taranır") : "\u2014"],
          ["Eğim (m)", fmtSci(r.m)],
          ["y kesişimi (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Yukarıya bir veya daha fazla nokta yazın — 3,-2 gibi veya noktalı virgülle ayrılmış birkaç tane, 3,-2; 5,4 gibi — ve yansıma burada görünür. Basılacak düğme yok." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” bu aracın okuyabileceği bir nokta değildir. Her noktayı sayılarla x,y olarak yazın ve birkaç noktayı noktalı virgülle ayırın." };
        if (!orig.length) return { state: "empty", message: "Yukarıya bir veya daha fazla nokta yazın — 3,-2 gibi — ve yansıma burada görünür." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x" : mode === "y" ? "y ekseni" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): x koordinatı kalır, y koordinatı işaret değiştirir."
          : mode === "y" ? "(x, y) → (−x, y): y koordinatı kalır, x koordinatı işaret değiştirir."
          : "(x, y) → (−x, −y): her iki koordinat da işaret değiştirir.";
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
          sentenceText: "Şunda yansıtıldı " + r.modeLabel + ": " + r.value + ". Kural şudur " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Ayna doğrusu: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Noktalar: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") şunda yansıtılmış " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Kural", r.rule]);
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
          g2.fillText("gri = orijinal, yeşil = yansıtılmış", 8, 16);
        }
      }
    };


