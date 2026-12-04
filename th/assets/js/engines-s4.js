ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "เงินก้อนไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ปีที่ชำระเงินต้องอยู่ระหว่าง 1 ถึง 50" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "อัตราดอกเบี้ยรายปีต้องอยู่ระหว่าง 0% ถึง 100%" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "เงินก้อน " + fmtMoney("USD", r.p) + " ที่ " + fmtNum(r.r, 2) + "% ต่อปีที่จ่ายตลอด " + r.y + " " + pluralWord(r.y, "year", "years") + " ให้ " + fmtMoney("USD", r.value) + " ต่อเดือน"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "เงินก้อน: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "ส่วนดอกเบี้ย: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินก้อนเป็นส่วนแบ่งของรายได้รวม");
renderTable(ctx.breakBody, [
["รายได้ต่อเดือน", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["เงินก้อน", fmtMoney("USD", r.p)],
["รายได้รวม", fmtMoney("USD", r.total)],
["ส่วนดอกเบี้ย", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "เลือกฐานจากรายการ: เลขฐานสอง เลขฐานแปด เลขฐานสิบ หรือเลขฐานสิบหก" };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "เฉพาะ 0 และ 1 เท่านั้น", 8: "เฉพาะ 0 ถึง 7 เท่านั้น", 10: "เฉพาะ 0 ถึง 9 เท่านั้น", 16: "เฉพาะ 0-9 และ A-F เท่านั้น" }[frm];
if (!re.test(val)) return { state: "error", message: "นั่นไม่ใช่ " + name + " ตัวเลขคือ " + name + " หลักคือ " + digits + "." };
if (val.length > 64) return { state: "error", message: "ตัวเลขนั้นมีมากกว่า 64 หลัก กรอกตัวเลขไม่เกิน 64 หลัก" };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " ในเลขฐานสิบ = " + r.value.toString(2) + " ในเลขฐานสอง, " + r.value.toString(8) + " ในเลขฐานแปด, " + r.value.toString(16).toUpperCase() + " ในเลขฐานสิบหก";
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
valid: true, resultText: dd + " ในเลขฐานสิบ = " + b + " ในเลขฐานสอง, " + o + " ในเลขฐานแปด, " + h + " ในเลขฐานสิบหก",
sentenceText: shown + " ใน " + names[r.frm] + " คือ " + b + " ในเลขฐานสอง, " + o + " ในเลขฐานแปดและ " + h + " ในเลขฐานสิบหก"
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "เลข 1 ในรูปแบบเลขฐานสอง: " + ones + " ของดอกเบี้ยธรรมดาที่ " + b.length + " บิต";
ctx.legendB.textContent = "ส่วนแบ่งของบิต 1 ในรูปแบบเลขฐานสอง";
ctx.bar.setAttribute("aria-label", "แถบแสดงส่วนแบ่งของบิต 1 ในรูปแบบเลขฐานสอง");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["จำนวนบิต 1", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "ต้นทุนและเงินช่วยเหลือไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.y < 1 || v.y > 10) return { state: "error", message: "ปีที่เรียนต้องอยู่ระหว่าง 1 ถึง 10" };
if (v.t + v.l - v.a < 0) return { state: "error", message: "เงินช่วยเหลือทางการเงินมากกว่าค่าเล่าเรียนรายปีบวกค่าครองชีพ ดังนั้นยอดรวมจะต่ำกว่าศูนย์ โปรดตรวจสอบตัวเลขเงินช่วยเหลือ" };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "ค่าเล่าเรียนของ " + fmtMoney("USD", r.t) + " ต่อปี และค่าครองชีพ " + fmtMoney("USD", r.l) + " ต่อปีสำหรับ " + r.y + " " + pluralWord(r.y, "year", "years") + ", ลบ " + fmtMoney("USD", r.a) + " ต่อปีของความช่วยเหลือ รวมเป็น " + fmtMoney("USD", r.value) + " รวมกัน"
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "ค่าเล่าเรียนรวม: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "ค่าครองชีพรวม: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าเล่าเรียนเป็นส่วนแบ่งของค่าเล่าเรียนบวกค่าครองชีพ");
renderTable(ctx.breakBody, [
["ค่าเล่าเรียนรวม", fmtMoney("USD", r.tt)],
["ค่าครองชีพรวม", fmtMoney("USD", r.lt)],
["ความช่วยเหลือรวม", fmtMoney("USD", r.at)],
["ค่าใช้จ่ายรวม", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "ยอดขายรวมไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "อัตราค่าคอมมิชชันต้องอยู่ระหว่าง 0% ถึง 100%" };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "ยอดขาย " + fmtMoney("USD", r.s) + " ที่อัตราค่าคอมมิชชัน " + fmtNum(r.r, 2) + "% ได้รับ " + fmtMoney("USD", r.value) + " เป็นค่าคอมมิชชัน"
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "ค่าคอมมิชชัน: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "ยอดขาย: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าคอมมิชชันเป็นส่วนแบ่งของยอดขาย");
renderTable(ctx.breakBody, [
["ยอดขายรวม", fmtMoney("USD", r.s)],
["อัตราค่าคอมมิชชัน", fmtNum(r.r, 2) + "%"],
["ค่าคอมมิชชันที่ได้รับ", fmtMoney("USD", r.value)],
["ค่าคอมมิชชันต่อยอดขาย $1,000", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "เลือกระดับความเชื่อมั่นจากรายการ" };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "ขนาดตัวอย่างต้องมีอย่างน้อย 2 ตัวอย่างหนึ่งตัวไม่สามารถให้ช่วงความเชื่อมั่นได้" };
if (v.n > 1000000) return { state: "error", message: "ขนาดตัวอย่างต้องไม่มากกว่า 1,000,000" };
if (v.s <= 0) return { state: "error", message: "ส่วนเบี่ยงเบนมาตรฐานต้องมากกว่าศูนย์" };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " ถึง " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " ถึง " + fmtNum(r.hi, 4),
sentenceText: "ด้วย " + r.conf + "% ความเชื่อมั่น ค่าเฉลี่ยที่แท้จริงอยู่ระหว่าง " + fmtNum(r.lo, 4) + " และ " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "ค่าคลาดเคลื่อน: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "ค่าคลาดเคลื่อนเป็นส่วนแบ่งของค่าเฉลี่ย";
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าคลาดเคลื่อนเป็นส่วนแบ่งของค่าเฉลี่ย");
renderTable(ctx.breakBody, [
["ค่าเฉลี่ยตัวอย่าง", fmtNum(r.m, 4)],
["ค่าคลาดเคลื่อนมาตรฐาน", fmtNum(r.se, 4)],
["ค่าคลาดเคลื่อน", fmtNum(r.margin, 4)],
["ขีดจำกัดล่าง", fmtNum(r.lo, 4)],
["ขีดจำกัดบน", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "จำนวนลูกเต๋าต้องอยู่ระหว่าง 1 ถึง 100" };
if (v.s < 2 || v.s > 100) return { state: "error", message: "ด้านต่อลูกเต๋าต้องอยู่ระหว่าง 2 ถึง 100" };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "ไม่มีตัวเลขสุ่มที่ปลอดภัยในเบราว์เซอร์นี้ ดังนั้นจึงไม่สามารถทอยลูกเต๋าได้" };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "ยอดรวม " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "ยอดรวม " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "die", "dice") + " ประหยัด " + r.rolls.join(" และ ") + ", รวมเป็น " + r.total + " หมดหนี้บวกดอกเบี้ยแบบ avalanche" + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "ยอดรวม: " + r.total;
ctx.legendB.textContent = "สูงสุดที่เป็นไปได้: " + mx;
ctx.bar.setAttribute("aria-label", "แถบแสดงยอดรวมเทียบกับยอดรวมสูงสุดที่เป็นไปได้");
var rows = r.rolls.map(function (roll, i) { return ["ลูกเต๋า " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["ต่ำสุดที่เป็นไปได้", String(r.d)]);
rows.push(["สูงสุดที่เป็นไปได้", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 ยกกำลังศูนย์หรือกำลังติดลบไม่ได้ถูกนิยาม" };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "ฐานติดลบที่มีเลขชี้กำลังทศนิยมไม่ใช่จำนวนจริง" };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "ผลลัพธ์ใหญ่เกินกว่าจะแสดง ลองใช้ฐานหรือเลขยกกำลังที่น้อยกว่า" };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " ทอยได้ " + fmtNum(r.b, 2) + " คือ " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "ผลลัพธ์: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "แสดงโดยจำกัดที่ 100";
ctx.bar.setAttribute("aria-label", "แถบแสดงผลลัพธ์ จำกัดที่ 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["กำลังสองของฐาน", fmtNum(r.a * r.a, 4)],
["รากที่สองของฐาน", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "ไม่ใช่ตัวเลขจริง"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "จำนวนเงินวันนี้ไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "อัตราการเติบโตต้องอยู่ระหว่าง 0% ถึง 100%" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "ปีต้องอยู่ระหว่าง 0 ถึง 100" };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "ผลลัพธ์ใหญ่เกินกว่าจะแสดง ลองใช้จำนวนเงิน อัตรา หรือจำนวนปีที่น้อยกว่า" };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " ที่ " + fmtNum(r.r, 2) + "% ต่อปีสำหรับ " + r.y + " " + pluralWord(r.y, "year", "years") + " เติบโตเป็น " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "จำนวนเงินเริ่มต้น: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "การเติบโต: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงินเริ่มต้นเป็นส่วนแบ่งของมูลค่าในอนาคต");
renderTable(ctx.breakBody, [
["จำนวนเงินเริ่มต้น", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["มูลค่าในอนาคต", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "กระแสเงินสดแต่ละตัวต้องเป็นตัวเลข ตรวจสอบกระแสที่อ่านว่า “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "กรอกกระแสเงินสดอย่างน้อย 2 ตัว: เงินที่ลงทุนก่อน แล้วจึงเงินที่ได้กลับมา" };
if (flows[0] >= 0) return { state: "error", message: "กระแสเงินสดตัวแรกคือเงินที่ลงทุน ดังนั้นกรอกเป็นตัวเลขติดลบ" };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "กระแสเงินสดไม่เคยเปลี่ยนจากติดลบเป็นบวก ดังนั้นจึงไม่มีอัตราผลตอบแทนภายใน" };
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
return { state: "error", message: "ไม่พบอัตราผลตอบแทนภายในสำหรับกระแสเงินสดเหล่านี้" };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "กระแสเงินสด " + joined + " ให้อัตราผลตอบแทนภายใน " + fmtNum(r.value, 4) + "% ต่อปี"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "อัตราผลตอบแทนภายใน: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "กำไรสุทธิ: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "แถบแสดงอัตราผลตอบแทน จาก 100%");
renderTable(ctx.breakBody, [
["กระแสเงินสด", joined],
["เงินเข้า", fmtMoney("USD", totalIn)],
["เงินออก", fmtMoney("USD", totalOut)],
["กำไรสุทธิ", fmtMoney("USD", totalIn - totalOut)],
["อัตราผลตอบแทนภายใน", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "ตัวเลขต้องมากกว่าศูนย์: ไม่มีเลขยกกำลังของฐานบวกใดที่ให้ศูนย์หรือตัวเลขติดลบได้" };
if (v.b <= 0) return { state: "error", message: "ฐานต้องมากกว่าศูนย์" };
if (v.b === 1) return { state: "error", message: "ฐานต้องไม่เป็น 1: 1 ยกกำลังใด ๆ ก็ได้ 1 เสมอ ดังนั้นจึงไม่สามารถให้ตัวเลขอื่นใดได้" };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "ลอการิทึมของ " + fmtNum(r.x, 2) + " เพื่อให้ได้ " + fmtNum(r.b, 2) + " คือ " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "ผลลัพธ์ลอการิทึม: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "แสดงเทียบกับ 10";
ctx.bar.setAttribute("aria-label", "แถบแสดงผลลัพธ์ลอการิทึมเทียบกับ 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["ลอการิทึมธรรมชาติของตัวเลข", fmtNum(Math.log(r.x), 10)],
["ลอการิทึมธรรมชาติของฐาน", fmtNum(Math.log(r.b), 10)],
["ผลลัพธ์ลอการิทึม", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "ต้นทุนและราคาขายไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.p === 0) return { state: "zero", message: "ราคาขายเป็นศูนย์ ดังนั้นจึงไม่สามารถคำนวณอัตรากำไรได้: ผลรวมหารด้วยราคาขาย และการหารด้วยศูนย์ไม่มีคำตอบ" };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return "อัตรากำไร " + fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
var sent = "ต้นทุน " + fmtMoney("USD", r.c) + " และราคา " + fmtMoney("USD", r.p) + " ให้กำไร " + fmtMoney("USD", r.profit) + ": อัตรากำไรขั้นต้น " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " และอัตราบวกเพิ่ม " + fmtNum(r.markup, 2) + "%."
: " อัตราบวกเพิ่มไม่ได้ถูกนิยามเมื่อต้นทุนเป็นศูนย์";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "อัตรากำไร " + fmtNum(r.value, 2) + "%",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "ต้นทุน: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "กำไร: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "แถบแสดงต้นทุนเป็นส่วนแบ่งของราคาขาย");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["ราคาขาย", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "ไม่ได้กำหนด (ต้นทุนเป็นศูนย์)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "การลงทุนต้องมากกว่าศูนย์" };
if (v.c <= 0) return { state: "error", message: "กระแสเงินสดรายปีต้องมากกว่าศูนย์ มิฉะนั้นการลงทุนจะไม่คืนทุนเลย" };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "ปี", "ปี") + " " + months + " " + pluralWord(months, "เดือน", "เดือน");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "การลงทุน " + fmtMoney("USD", r.i) + " พร้อม " + fmtMoney("USD", r.c) + " ที่กลับมาในแต่ละปีจะคืนทุนใน " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "เวลาคืนทุน: " + r.text;
ctx.legendB.textContent = "แสดงเทียบกับ 10 ปี";
ctx.bar.setAttribute("aria-label", "แถบแสดงเวลาคืนทุนเทียบกับ 10 ปี");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["กระแสเงินสดรายปี", fmtMoney("USD", r.c)],
["คืนทุนในหน่วยปี", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "เลือกประเทศจากรายการ" };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "ค่างวดรายเดือนและเงินออมปัจจุบันไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.y < 1 || v.y > 60) return { state: "error", message: "ปีจนถึงเกษียณต้องอยู่ระหว่าง 1 ถึง 60" };
if (v.g < 0 || v.g > 30) return { state: "error", message: "การเติบโตรายปีต้องอยู่ระหว่าง 0% ถึง 30%" };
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
sentenceText: "ด้วย " + info.name + ", จ่าย " + fmtMoney(sym, r.m) + " ต่อเดือนสำหรับ " + r.y + " " + pluralWord(r.y, "year", "years") + " ที่ " + fmtNum(r.g, 2) + "% การเติบโตต่อปีให้ " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "จ่ายเข้าไป: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "การเติบโต: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่จ่ายเข้าไปเป็นส่วนแบ่งของมูลค่าที่คาดการณ์");
renderTable(ctx.breakBody, [
["ค่างวดรายเดือน", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["ยอดรวมที่จ่ายเข้าไป", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["มูลค่าที่คาดการณ์ไว้", fmtMoney(sym, r.value)],
["หมายเหตุสำหรับ " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "จำนวนเงินในอนาคตไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "อัตราส่วนลดต้องอยู่ระหว่าง 0% ถึง 100%" };
if (v.y < 0 || v.y > 100) return { state: "error", message: "ปีต้องอยู่ระหว่าง 0 ถึง 100" };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " ใน " + r.y + " " + pluralWord(r.y, "year", "years") + " ที่อัตราคิดลด " + fmtNum(r.r, 2) + "% ต่อปีมีมูลค่า " + fmtMoney("USD", r.value) + " เครื่องมือตรงกับ"
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "มูลค่าปัจจุบัน: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "ส่วนลด: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงมูลค่าปัจจุบันเป็นส่วนแบ่งของจำนวนเงินในอนาคต");
renderTable(ctx.breakBody, [
["จำนวนเงินในอนาคต", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["มูลค่าปัจจุบัน", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "ตัวเลขตัวแรก (a) เป็นศูนย์ ดังนั้นนี่ไม่ใช่สมการกำลังสอง กรอกค่า a ที่ไม่ใช่ศูนย์" };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "ไม่มีรากจริง: ตัวแยกแยะคือ " + fmtNum(disc, 4) + ", ซึ่งต่ำกว่าศูนย์ ดังนั้นรากที่สองของมันจึงไม่ใช่จำนวนจริง และเส้นโค้งไม่เคยตัดแกน x" };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (รากซ้ำ)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (รากซ้ำ)";
sent = "สำหรับ " + eq + ", ตัวแยกแยะคือ 0 ดังนั้นจึงมีรากซ้ำหนึ่งราก: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "สำหรับ " + eq + ", รากคือ x = " + fmtNum(r.r1, 4) + " และ x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "ตัวแยกแยะ: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "แสดงโดยจำกัดที่ 100";
ctx.bar.setAttribute("aria-label", "แถบแสดงตัวแยกแยะ จำกัดที่ 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["รากที่ 1", fmtNum(r.r1, 4)],
["รากที่ 2", r.repeated ? "รากเดียวกัน (ซ้ำ)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "จำนวนเงินไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.c === 0) return { state: "zero", message: "จำนวนเงินที่ลงทุนเป็นศูนย์ ดังนั้นจึงไม่สามารถคำนวณผลตอบแทนได้: ผลรวมหารด้วยจำนวนเงินที่ลงทุน และการหารด้วยศูนย์ไม่มีคำตอบ" };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "การลงทุน " + fmtMoney("USD", r.c) + " และได้รับ " + fmtMoney("USD", r.v) + " คือ " + (r.gain >= 0 ? "gain" : "loss") + " ของดอกเบี้ยธรรมดาที่ " + fmtMoney("USD", Math.abs(r.gain)) + ", ผลตอบแทน " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "ได้รับ: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "ลงทุนแล้ว: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงินที่ได้รับเทียบกับจำนวนที่มากกว่าของสองจำนวน");
renderTable(ctx.breakBody, [
["จำนวนเงินที่ลงทุน", fmtMoney("USD", r.c)],
["จำนวนเงินที่ได้รับ", fmtMoney("USD", r.v)],
["กำไรหรือขาดทุน", fmtMoney("USD", r.gain)],
["ผลตอบแทนจากการลงทุน", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "เลขโรมันครอบคลุมเฉพาะ 1 ถึง 3,999 เท่านั้น กรอกตัวเลขภายในช่วงนั้น" };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "นั่นไม่ใช่เลขโรมันที่เขียนตามวิธีมาตรฐาน ใช้ตัวอักษร I, V, X, L, C, D และ M ตามกฎการลบ — ตัวอย่างเช่น IV แทน 4 ไม่ใช่ IIII" };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "กรอกตัวเลขจาก 1 ถึง 3,999 หรือเลขโรมันโดยใช้ตัวอักษร I, V, X, L, C, D และ M" };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " เป็นตัวเลขคือ " + fmtNum(r.value, 0) + ".";
rows = [["เลขโรมัน", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " ในตัวเลขโรมันคือ " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["เลขโรมัน", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "ตัวเลข: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "แสดงเทียบกับ 3,999 ซึ่งเป็นเลขโรมันที่ใหญ่ที่สุดที่นี่";
ctx.bar.setAttribute("aria-label", "แถบแสดงตัวเลขเทียบกับ 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "เลือกระดับความเชื่อมั่นจากรายการ" };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "ประชากรต้องมีอย่างน้อย 10" };
if (v.pop > 1000000000) return { state: "error", message: "ประชากรต้องไม่มากกว่า 1,000,000,000" };
if (v.e < 1 || v.e > 50) return { state: "error", message: "ค่าคลาดเคลื่อนต้องอยู่ระหว่าง 1% ถึง 50%" };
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
sentenceText: "แบบสำรวจ " + r.value + " " + pluralWord(r.value, "person", "people") + " จากที่เป็นไปได้ " + fmtNum(r.pop, 0) + " วันนี้ — เพิ่มขึ้น " + r.conf + "% ระดับความเชื่อมั่นพร้อม " + fmtNum(r.e, 2) + "% ค่าคลาดเคลื่อน"
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "ตัวอย่างที่ต้องการ: " + r.value + " คนจ่าย";
ctx.legendB.textContent = "ตัวอย่างเป็นส่วนแบ่งของประชากร";
ctx.bar.setAttribute("aria-label", "แถบแสดงตัวอย่างเป็นส่วนแบ่งของประชากร");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["ระดับความเชื่อมั่น", r.conf + "%"],
["ค่าคลาดเคลื่อน", fmtNum(r.e, 2) + "%"],
["ขนาดที่ไม่ได้ปรับ", String(Math.ceil(r.n0))],
["ขนาดตัวอย่างที่ต้องการ", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "จุดทั้งสองมีค่า x เท่ากัน ดังนั้นเส้นจึงเป็นแนวตั้งและไม่ได้กำหนดความชัน" };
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
sentenceText: "เส้นที่ผ่าน (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") และ (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") มีความชัน " + fmtNum(r.value, 4) + " และสมการ " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "ความชัน: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "แสดงเทียบกับความชัน 10";
ctx.bar.setAttribute("aria-label", "แถบแสดงความชันเทียบกับ 10");
renderTable(ctx.breakBody, [
["จุด 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["จุด 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "จำนวนเงินกู้ไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.y < 1 || v.y > 50) return { state: "error", message: "ระยะเวลาเงินกู้ต้องอยู่ระหว่าง 1 ถึง 50 ปี" };
if (v.r < 0 || v.r > 100) return { state: "error", message: "อัตราดอกเบี้ยรายปีต้องอยู่ระหว่าง 0% ถึง 100%" };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "การกู้ยืม " + fmtMoney("USD", r.p) + " ที่ " + fmtNum(r.r, 2) + "% ต่อปีสำหรับ " + r.y + " " + pluralWord(r.y, "year", "years") + " มีค่าใช้จ่าย " + fmtMoney("USD", r.value) + " ต่อเดือน"
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "จำนวนเงินกู้: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "ดอกเบี้ย: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงินกู้เป็นส่วนแบ่งของยอดรวมที่จ่าย");
renderTable(ctx.breakBody, [
["ค่างวดรายเดือน", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["จำนวนเงินกู้", fmtMoney("USD", r.p)],
["ยอดรวมที่จ่าย", fmtMoney("USD", r.total)],
["ดอกเบี้ยรวม", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "กรอกเวลาเข้างานใน " + label + " เป็น HH:MM โดยชั่วโมง 00 ถึง 23 และนาที 00 ถึง 59" };
if (!pout) return { state: "error", message: "กรอกเวลาออกงานใน " + label + " เป็น HH:MM โดยชั่วโมง 00 ถึง 23 และนาที 00 ถึง 59" };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "ช่วงพักที่ไม่ได้รับค่าจ้างต้องอยู่ระหว่าง 0 ถึง 480 นาทีต่อวัน" };
if (rate < 0) return { state: "error", message: "อัตราค่าจ้างรายชั่วโมงไม่สามารถต่ำกว่าศูนย์ได้" };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "เวลาออกงานต้องอยู่หลังเวลาเข้างานใน " + day.label + " กะที่เลยเที่ยงคืนไม่ครอบคลุมที่นี่" };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "ช่วงพักยาวกว่ากะใน " + day.label + " ลดเวลาพักหรือตรวจสอบเวลา" };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " ชั่วโมง"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " ชั่วโมง",
sentenceText: "สัปดาห์นี้: " + fmtNum(r.totalH, 2) + " ชั่วโมงรวมกัน รวม " + fmtNum(r.overtime, 2) + " ชั่วโมงล่วงเวลา ที่ " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "ชั่วโมงรวม: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "ชั่วโมงเทียบกับสัปดาห์ 40 ชั่วโมง";
ctx.bar.setAttribute("aria-label", "แถบแสดงชั่วโมงรวมเทียบกับสัปดาห์ 40 ชั่วโมง");
renderTable(ctx.breakBody, r.rows.concat([
["ชั่วโมงรวม", fmtNum(r.totalH, 2)],
["ชั่วโมงล่วงเวลา", fmtNum(r.overtime, 2)],
["อัตรารายชั่วโมง", fmtMoney("USD", r.rate)],
["ค่าจ้างรวม", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "เลือกวันที่ถูกต้อง" };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "วันที่นั้นไม่มีอยู่จริง โปรดเลือกวันที่จริง" };
if (y < 1900 || y > 2100) return { state: "error", message: "วันที่ต้องอยู่ระหว่างปี 1900 ถึง 2100" };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "กรอกเวลาเป็น HH:MM ชั่วโมง 00 ถึง 23 และนาที 00 ถึง 59 — ตัวอย่างเช่น 14:00" };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "เบราว์เซอร์นี้ไม่รู้จักเขตเวลานั้น" };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "เบราว์เซอร์นี้ไม่รู้จักเขตเวลานั้น" };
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
sentenceText: r.timeRaw + " ใน " + r.srcDate + " ใน " + r.fromTz + " คือ " + r.value + " ใน " + r.dstDate + " ใน " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "เวลาใน " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "เวลาของวันในเขตใหม่";
ctx.bar.setAttribute("aria-label", "แถบแสดงเวลาของวันในเขตใหม่");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["เวลาใน " + r.fromTz, r.timeRaw],
["เวลาใน " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "ส่วนเบี่ยงเบนมาตรฐานไม่สามารถต่ำกว่าศูนย์ได้" };
if (v.s === 0) return { state: "zero", message: "ส่วนเบี่ยงเบนมาตรฐานเป็นศูนย์ ดังนั้นจึงไม่สามารถคำนวณค่า z-score ได้: ผลรวมหารด้วยส่วนเบี่ยงเบนมาตรฐาน และการหารด้วยศูนย์ไม่มีคำตอบ" };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "ค่าของ " + fmtNum(r.v, 2) + " ที่มีค่าเฉลี่ย " + fmtNum(r.m, 2) + " และส่วนเบี่ยงเบนมาตรฐาน " + fmtNum(r.s, 2) + " มีค่า z-score " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Z-score: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "แสดงในเกณฑ์ -3 ถึง +3";
ctx.bar.setAttribute("aria-label", "แถบแสดงค่า z-score ในเกณฑ์ -3 ถึง +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["ส่วนเบี่ยงเบนมาตรฐาน", fmtNum(r.s, 2)],
["ผลต่างจากค่าเฉลี่ย", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};
    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "ความชัน (m)", min: -50, max: 50 },
          { id: "b", label: "จุดตัดแกน y (b)", min: -50, max: 50 }
        ], "พิมพ์ความชันและจุดตัด เลือกเครื่องหมายอสมการ แล้วกราฟจะปรากฏที่นี่ — ไม่ต้องกดปุ่ม");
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
        var sideWord = r.above ? "ด้านบนของเส้น" : "ด้านล่างของเส้น";
        var tpText = r.tp
          ? "ทดสอบจุด (" + r.tp.x + ", " + r.tp.y + "): จะได้ " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + " ซึ่งเป็น " + (r.tp.sat ? "จริง — ดังนั้นด้านที่มี (" + r.tp.x + ", " + r.tp.y + ") จะถูกแรเงา" : "เท็จ — ดังนั้นด้านที่ไม่มี (" + r.tp.x + ", " + r.tp.y + ") จะถูกแรเงา")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "แรเงา" + sideWord + " " + (r.strict ? "แบบเส้นประ" : "แบบเส้นทึบ") + " ของเส้นขอบ y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "ด้านที่แรเงา: " + sideWord + "";
        if (ctx.legendB) ctx.legendB.textContent = "Boundary: " + (r.strict ? "เส้นประ (จุดบนเส้นไม่นับ)" : "เส้นทึบ (จุดบนเส้นนับ)");
        renderTable(ctx.breakBody, [
          ["อสมการ (ผลลัพธ์ของคุณ)", r.ineq],
          ["เส้นขอบ", "y = " + r.ineq.slice(4) + " \u2014 " + (r.strict ? "เส้นประ เนื่องจากเครื่องหมายเป็นแบบเข้มงวด" : "เส้นทึบ เนื่องจากเครื่องหมายรวมเท่ากับ")],
          ["ด้านที่แรเงา", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + ""],
          ["จุดทดสอบ", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "จริง ดังนั้นด้านของมันถูกแรเงา" : "เท็จ ดังนั้นอีกด้านถูกแรเงา") : "\u2014"],
          ["ความชัน (m)", fmtSci(r.m)],
          ["จุดตัดแกน y (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "พิมพ์จุดหนึ่งจุดหรือมากกว่าด้านบน — เช่น 3,-2 หรือหลายจุดคั่นด้วยเซมิโคลอน เช่น 3,-2; 5,4 — แล้วการสะท้อนจะปรากฏที่นี่ ไม่ต้องกดปุ่ม" };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "” ไม่ใช่จุดที่เครื่องมือนี้อ่านได้ เขียนแต่ละจุดเป็น x,y ด้วยตัวเลข และคั่นหลายจุดด้วยเซมิโคลอน" };
        if (!orig.length) return { state: "empty", message: "พิมพ์จุดหนึ่งจุดหรือมากกว่าด้านบน — เช่น 3,-2 — แล้วการสะท้อนจะปรากฏที่นี่" };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "x-axis" : mode === "y" ? "y-axis" : "origin";
        var rule = mode === "x" ? "(x, y) → (x, −y): พิกัด x คงเดิม พิกัด y กลับเครื่องหมาย"
          : mode === "y" ? "(x, y) → (−x, y): พิกัด y คงเดิม พิกัด x กลับเครื่องหมาย"
          : "(x, y) → (−x, −y): ทั้งสองพิกัดกลับเครื่องหมาย";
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
          sentenceText: "สะท้อนใน " + r.modeLabel + ": " + r.value + ". กฎคือ " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "เส้นกระจก: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "จุด: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") สะท้อนใน " + r.modeLabel,
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["กฎ", r.rule]);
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
          g2.fillText("สีเทา = ต้นฉบับ สีเขียว = สะท้อน", 8, 16);
        }
      }
    };

