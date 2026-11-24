ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "วันที่หนึ่งไม่ใช่วันตามปฏิทินจริง โปรดเลือกวันที่ทั้งสองจากกล่องปฏิทิน" };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "วันเกิดต้องอยู่ในปี 1900 หรือหลังจากนั้น โปรดเลือกวันที่หลังจากนั้น" };
if (asof < dob) return { state: "invalid", message: "วันเกิดอยู่หลังวันที่คุณกำลังวัดถึง โปรดเลือกวันเกิดในหรือก่อนวันที่นั้น" };
var y = asof.getUTCFullYear() - dob.getUTCFullYear();
var m = asof.getUTCMonth() - dob.getUTCMonth();
var d = asof.getUTCDate() - dob.getUTCDate();
if (d < 0) {
m--;
var prev = new Date(Date.UTC(asof.getUTCFullYear(), asof.getUTCMonth(), 0));
d += prev.getUTCDate();
}
if (m < 0) { y--; m += 12; }
var totalDays = Math.round((asof - dob) / 86400000);
return { state: "ok", value: y, years: y, months: m, days: d, totalDays: totalDays, totalMonths: y * 12 + m, totalWeeks: Math.floor(totalDays / 7) };
},
format: function (r) {
return r.years + (r.years === 1 ? " ปี " : " ปี ") + r.months + (r.months === 1 ? " เดือน " : " เดือน ") + r.days + (r.days === 1 ? " วัน" : " วัน");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " ปี " : " ปี ") + r.months + (r.months === 1 ? " เดือน " : " เดือน ") + r.days + (r.days === 1 ? " วัน" : " วัน");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "อายุของคุณคือ " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " วันรวมกัน"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "อายุ: " + text;
ctx.legendB.textContent = "วันที่ใช้ชีวิตทั้งหมด: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "แถบแสดงอายุเป็นปี " + r.years + " ในเกณฑ์ถึง 3,000");
renderTable(ctx.breakBody, [
["อายุ (ผลลัพธ์ของคุณ)", text],
["เดือนทั้งหมด", fmtNum(r.totalMonths, 0)],
["สัปดาห์ทั้งหมด", fmtNum(r.totalWeeks, 0)],
["วันทั้งหมด", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "ราคารถ", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "อัตราดอกเบี้ย", min: 0, max: 100 }, { id: "years", label: "ระยะเวลาเป็นปี", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "เงินดาวน์ไม่สามารถมากกว่าราคารถได้ โปรดลดเงินดาวน์หรือเพิ่มราคา" };
}
var borrowed = price - deposit;
var pay = monthlyPayment(borrowed, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, price: price, deposit: deposit, borrowed: borrowed, rate: rate, years: years, total: total, interest: total - borrowed };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ค่างวดรายเดือนของคุณคือ " + fmtNum(r.value, 2) + " สำหรับการกู้ยืม " + fmtNum(r.borrowed, 2) +
" (รถยนต์ราคา " + fmtNum(r.price, 2) + " ลบเงินดาวน์ " + fmtNum(r.deposit, 2) + ") ตลอด " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ที่ " + fmtNum(r.rate, 2) + "% ต่อปี ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยรวม: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "จำนวนเงินที่กู้ยืม: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยรวม " + fmtNum(r.interest, 2) + " จากจำนวนเงินวันนี้ " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["ราคารถ", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["จำนวนเงินที่กู้ยืม", fmtNum(r.borrowed, 2)],
["ค่างวดรายเดือน (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)],
["ดอกเบี้ยรวม", fmtNum(r.interest, 2)],
["ยอดรวมที่จ่ายตลอด " + fmtNum(r.years, 0) + " ปี", fmtNum(r.total, 2)]
]);
}
};
ENGINES["bmi"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Weight", min: 0 }, { id: "height", label: "Height", min: 0 }],
"Type your weight and height and your BMI appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height;
var units = v.units || "metric";
if (units === "metric") {
if (h < 50 || h > 250) return { state: "invalid", message: "ส่วนสูงเป็นเซนติเมตรต้องอยู่ระหว่าง 50 ถึง 250 โปรดกรอกส่วนสูงภายในช่วงนั้น" };
if (w < 10 || w > 400) return { state: "invalid", message: "น้ำหนักเป็นกิโลกรัมต้องอยู่ระหว่าง 10 ถึง 400 โปรดกรอกน้ำหนักภายในช่วงนั้น" };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "ส่วนสูงเป็นนิ้วต้องอยู่ระหว่าง 20 ถึง 100 โปรดกรอกส่วนสูงภายในช่วงนั้น" };
if (w < 22 || w > 880) return { state: "invalid", message: "น้ำหนักเป็นปอนด์ต้องอยู่ระหว่าง 22 ถึง 880 โปรดกรอกน้ำหนักภายในช่วงนั้น" };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "น้ำหนักที่ดีต่อสุขภาพ" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " กก." : " ปอนด์";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "BMI ของคุณคือ " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI ของคุณ: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "น้ำหนักที่ดีต่อสุขภาพสำหรับส่วนสูงของคุณ: " + fmtNum(r.low, 1) + " เป็นฐาน " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "แถบแสดง BMI ของคุณ " + fmtNum(r.value, 1) + " ในเกณฑ์ถึงหนึ่งปี");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " ซม." : " ใน")],
["BMI (ผลลัพธ์ของคุณ)", fmtNum(r.value, 1)],
["Category", r.cat],
["ช่วงน้ำหนักที่ดีต่อสุขภาพสำหรับส่วนสูงของคุณ", fmtNum(r.low, 1) + " เป็นฐาน " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "น้ำหนักเป็นกิโลกรัม", min: 30, max: 300 }, { id: "height", label: "ส่วนสูงเป็นเซนติเมตร", min: 100, max: 250 }, { id: "age", label: "อายุเป็นปี", min: 10, max: 100 }],
"Type your weight, height, age and sex and your resting burn appears here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
return { state: "ok", value: Math.round(bmr), weight: w, height: h, age: age, sex: sex, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "อัตราการเผาผลาญพื้นฐาน (BMR) ของคุณประมาณ " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " แคลอรีต่อวัน";
ctx.legendB.textContent = "ความต้องการรายวันเมื่อเคลื่อนไหวน้อย: " + fmtNum(Math.round(r.value * 1.375), 0) + " แคลอรี";
ctx.bar.setAttribute("aria-label", "แถบแสดง BMR " + fmtNum(r.value, 0) + " ในเกณฑ์ถึง 4,000");
renderTable(ctx.breakBody, [
["BMR ขณะพัก (ผลลัพธ์ของคุณ)", fmtNum(r.value, 0) + " แคลอรีต่อวัน"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " แคลอรีต่อวัน"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " แคลอรีต่อวัน"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " แคลอรีต่อวัน"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "น้ำหนักเป็นกิโลกรัม", min: 30, max: 300 }, { id: "height", label: "ส่วนสูงเป็นเซนติเมตร", min: 100, max: 250 }, { id: "age", label: "อายุเป็นปี", min: 10, max: 100 }],
"Type your weight, height, age and activity level and your daily calories appear here \u2014 no button to press.");
if (!g.ok) return g;
var w = g.values.weight, h = g.values.height, age = g.values.age;
var sex = v.sex || "male";
var act = Number(v.activity) || 1.55;
var bmr = 10 * w + 6.25 * h - 5 * age + (sex === "female" ? -161 : 5);
var tdee = Math.round(bmr * act);
return { state: "ok", value: tdee, weight: w, height: h, age: age, sex: sex, act: act, bmr: Math.round(bmr) };
},
format: function (r) { return fmtNum(r.value, 0); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 0),
sentenceText: "ความต้องการแคลอรีรายวัน (TDEE) ของคุณประมาณ " + fmtNum(r.value, 0) + " แคลอรีต่อวัน นั่นคือการเผาผลาญขณะพักของคุณ " +
fmtNum(r.bmr, 0) + " แคลอรีคูณด้วยตัวคูณกิจกรรม " + r.act + " มันเป็นเพียงแนวทางเท่านั้น ไม่ใช่แผนอาหาร"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "แคลอรีรายวัน (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "การเผาผลาญขณะพัก (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "แถบแสดงแคลอรีรายวัน " + fmtNum(r.value, 0) + " ในเกณฑ์ถึง 40");
renderTable(ctx.breakBody, [
["การเผาผลาญขณะพัก (BMR)", fmtNum(r.bmr, 0) + " แคลอรีต่อวัน"],
["ตัวคูณกิจกรรม", String(r.act)],
["แคลอรีรายวัน TDEE (ผลลัพธ์ของคุณ)", fmtNum(r.value, 0) + " แคลอรีต่อวัน"],
["เพื่อลดน้ำหนักประมาณครึ่งกิโลกรัมต่อสัปดาห์", fmtNum(r.value - 500, 0) + " แคลอรีต่อวัน"],
["เพื่อเพิ่มน้ำหนักอย่างช้า ๆ", fmtNum(r.value + 500, 0) + " แคลอรีต่อวัน"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "จำนวนเงินเริ่มต้น", min: 0 }, { id: "rate", label: "อัตราดอกเบี้ยรายปี", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the future value appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var n = Number(v.times) || 12;
var fv = p * Math.pow(1 + rate / 100 / n, n * years);
var eff = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: fv, principal: p, rate: rate, years: years, n: n, interest: fv - p, eff: eff };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: fmtNum(r.principal, 2) + " เติบโตเป็น " + fmtNum(r.value, 2) + " ใน " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" ที่ " + fmtNum(r.rate, 2) + "% ต่อปี ทบต้น " + (r.n === 1 ? "ปีละครั้ง" : r.n + " กระป๋อง 5 ลิตร") + ", ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยที่ได้รับ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "จำนวนเงินเริ่มต้น: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยที่ได้ " + fmtNum(r.interest, 2) + " จากราคารวม " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["จำนวนเงินเริ่มต้น", fmtNum(r.principal, 2)],
["ดอกเบี้ยที่ได้รับ", fmtNum(r.interest, 2)],
["มูลค่าในอนาคต (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)],
["อัตราต่อปีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
ENGINES["date"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), secondRaw = (v.second || "").trim();
if (startRaw === "" || secondRaw === "") {
return { state: "empty", message: "Pick the two dates and type the number of days, and the answer appears here \u2014 no button to press." };
}
var start = parseDate(startRaw), second = parseDate(secondRaw);
if (!start || !second) return { state: "invalid", message: "วันที่หนึ่งไม่ใช่วันตามปฏิทินจริง โปรดเลือกวันที่ทั้งสองจากกล่องปฏิทิน" };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "วันที่ทั้งสองต้องอยู่ระหว่างปี 1900 ถึง 2100 โปรดเลือกวันที่ภายในช่วงนั้น" };
}
var g = readNums(v, [{ id: "days", label: "จำนวนวัน", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " วัน" : " วัน"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " วัน" : " วัน");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " วันก่อน " : fmtNum(r.days, 0) + " วันหลัง ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "มี " + betweenText + " ระหว่าง " + fmtDateLong(r.start) + " และ " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " คือ " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "วันระหว่างวันที่: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "แถบแสดง " + betweenText + " ตามรหัสภาษี ");
renderTable(ctx.breakBody, [
["วันระหว่างสองวันที่ (ผลลัพธ์ของคุณ)", betweenText],
[fmtNum(r.days, 0) + " วันหลัง " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " วันก่อน " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
]);
}
};
ENGINES["discount"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "pct", label: "Discount", min: 0, max: 100 }],
"Type the price and the discount percent and the sale price appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, pct = g.values.pct;
var saved = price * pct / 100;
return { state: "ok", value: price - saved, price: price, pct: pct, saved: saved };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ราคาขายคือ " + fmtNum(r.value, 2) + " หลังออม " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% จากราคาของ " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "ราคาขาย: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "คุณประหยัดได้: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงราคาขาย " + fmtNum(r.value, 2) + " จากมูลค่าในอนาคต " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["ราคาเต็ม", fmtNum(r.price, 2)],
["ส่วนลด (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["คุณประหยัดได้", fmtNum(r.saved, 2)],
["ราคาขาย (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "ตัวเศษตัวแรก", min: -LIMIT, max: LIMIT }, { id: "d1", label: "ตัวส่วนตัวแรก", min: -LIMIT, max: LIMIT }, { id: "n2", label: "ตัวเศษตัวที่สอง", min: -LIMIT, max: LIMIT }, { id: "d2", label: "ตัวส่วนตัวที่สอง", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "เศษส่วนไม่สามารถมีศูนย์เป็นตัวส่วนได้ เปลี่ยนตัวส่วนที่เป็นศูนย์ใด ๆ เป็นตัวเลขอื่น" };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "เศษส่วนต้องการจำนวนเต็มที่ตัวเศษและตัวส่วน กรอกจำนวนเต็ม ตัวอย่างเช่น 1 ส่วน 2" };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "คุณไม่สามารถหารด้วยเศษส่วนที่มีค่าเป็นศูนย์ได้ เปลี่ยนเศษส่วนที่สองเป็นเศษส่วนที่ไม่ใช่ศูนย์" };
num = n1 * d2; den = d1 * n2;
}
if (den < 0) { num = -num; den = -den; }
var a = Math.abs(num), b = Math.abs(den);
while (b !== 0) { var t = a % b; a = b; b = t; }
var gcd = a || 1;
num = num / gcd; den = den / gcd;
var dec = num / den;
return { state: "ok", value: dec, num: num, den: den, n1: n1, d1: d1, n2: n2, d2: d2, op: op };
},
format: function (r) { return (r.den === 1) ? String(r.num) : r.num + "/" + r.den; },
render: function (ctx, r) {
var opSym = { add: "+", subtract: "\u2212", multiply: "\u00d7", divide: "\u00f7" }[r.op] || "+";
var frac = (r.den === 1) ? String(r.num) : r.num + "/" + r.den;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: frac,
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (ประมาณ " + fmtNum(r.value, 2) + " เป็นทศนิยม)"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "คำตอบ: " + frac;
ctx.legendB.textContent = "เป็นทศนิยม: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงคำตอบ " + frac + " เป็นส่วนแบ่งของ 1");
renderTable(ctx.breakBody, [
["เศษส่วนแรก", r.n1 + "/" + r.d1],
["เศษส่วนที่สอง", r.n2 + "/" + r.d2],
["คำตอบเป็นเศษส่วน (ผลลัพธ์ของคุณ)", frac],
["คำตอบเป็นทศนิยม", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
return { state: "ok", value: tax, salary: salary, taxable: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("AUD", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("AUD", r.salary) +
", คำนวณโดยไม่มีการหักลดหย่อนหรือเครดิตใด ๆ ไม่รวมเงินสมทบ Medicare"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "เกณฑ์ปลอดภาษี: A$18,200";
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("AUD", r.value) + " จากเป้าหมาย " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("AUD", r.salary)],
["เกณฑ์ปลอดภาษี", "A$18,200"],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("AUD", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("AUD", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var gross = cents(marginalTax(salary, CA_BRACKETS));
var bpa = cents(caBpa(salary));
var credit = cents(bpa * 0.14);
var tax = caFederalTax(salary);
return { state: "ok", value: tax, salary: salary, gross: gross, bpa: bpa, credit: credit, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "ภาษีเงินได้ของรัฐบาลกลางของคุณคือ " + fmtMoney("CAD", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("CAD", r.salary) +
", หลังเครดิตจำนวนเงินพื้นฐานส่วนบุคคล " + fmtMoney("CAD", r.credit) + " ไม่รวมภาษีมณฑล"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้ของรัฐบาลกลาง: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "จำนวนเงินพื้นฐานส่วนบุคคล: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ของรัฐบาลกลาง " + fmtMoney("CAD", r.value) + " จากเป้าหมาย " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("CAD", r.salary)],
["ภาษีตามวงเล็บ ก่อนเครดิต", fmtMoney("CAD", r.gross)],
["จำนวนเงินพื้นฐานส่วนบุคคล", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["ภาษีเงินได้ของรัฐบาลกลาง (ผลลัพธ์ของคุณ)", fmtMoney("CAD", r.value)],
["ภาษีของรัฐบาลกลางต่อเดือน", fmtMoney("CAD", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }, { id: "code", label: "หมายเลขรหัสภาษี", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var pa = code * 10;
if (salary > 100000) pa = Math.max(0, pa - (salary - 100000) / 2);
var taxable = Math.max(0, salary - pa);
var tax = ukTax(salary, code);
return { state: "ok", value: tax, salary: salary, code: code, pa: cents(pa), taxable: cents(taxable), monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "ภาษีเงินได้ของคุณคือ " + fmtMoney("GBP", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("GBP", r.salary) +
", หลังค่าลดหย่อนส่วนบุคคล " + fmtMoney("GBP", r.pa) + " จาก " + fmtNum(r.code, 0) + "L. ไม่รวมประกันแห่งชาติ"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "รายได้ที่ต้องเสียภาษี: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ " + fmtMoney("GBP", r.value) + " จากเป้าหมาย " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("GBP", r.salary)],
["ค่าลดหย่อนส่วนบุคคล", "\u2212" + fmtMoney("GBP", r.pa)],
["รายได้ที่ต้องเสียภาษี", fmtMoney("GBP", r.taxable)],
["ภาษีเงินได้ (ผลลัพธ์ของคุณ)", fmtMoney("GBP", r.value)],
["ภาษีเงินได้ต่อเดือน", fmtMoney("GBP", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and pick a filing status and the federal income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var ded = US_STD_DED[status] || US_STD_DED.single;
var taxable = Math.max(0, salary - ded);
var tax = usFederalTax(salary, status);
return { state: "ok", value: tax, salary: salary, status: status, ded: ded, taxable: taxable, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "ภาษีเงินได้ของรัฐบาลกลางของคุณคือ " + fmtMoney("USD", r.value) + " ต่อปีจากเงินเดือน " + fmtMoney("USD", r.salary) +
", หลัง " + fmtMoney("USD", r.ded) + " ก้าวที่ "
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "ภาษีเงินได้ของรัฐบาลกลาง: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "รายได้ที่ต้องเสียภาษี: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีเงินได้ของรัฐบาลกลาง " + fmtMoney("USD", r.value) + " จากเป้าหมาย " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("USD", r.salary)],
["ค่าลดหย่อนมาตรฐาน", "\u2212" + fmtMoney("USD", r.ded)],
["รายได้ที่ต้องเสียภาษี", fmtMoney("USD", r.taxable)],
["ภาษีเงินได้ของรัฐบาลกลาง (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.value)],
["ภาษีของรัฐบาลกลางต่อเดือน", fmtMoney("USD", r.monthly)],
["อัตราภาษีที่แท้จริง", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "อัตราระบุต่อปี", min: 0, max: 100 }],
"Type the nominal yearly rate and the yearly yield appears here \u2014 no button to press.");
if (!g.ok) return g;
var rate = g.values.rate;
var n = Number(v.times) || 12;
var apy = (Math.pow(1 + rate / 100 / n, n) - 1) * 100;
return { state: "ok", value: apy, rate: rate, n: n, grown: 100 * (1 + apy / 100) };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: "ผลตอบแทนรายปี (APY) คือ " + fmtPct(r.value) + " สำหรับอัตราที่ระบุ " + fmtNum(r.rate, 2) +
"% ต่อปี ทบต้น " + (r.n === 1 ? "ปีละครั้ง" : r.n + " กระป๋อง 5 ลิตร") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "อัตราระบุ: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "แถบแสดงผลตอบแทนรายปี " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["อัตราระบุต่อปี", fmtPct(r.rate)],
["ครั้งที่ทบต้นต่อปี", String(r.n)],
["ผลตอบแทนรายปี APY (ผลลัพธ์ของคุณ)", fmtPct(r.value)],
["สิ่งที่ 100 เติบโตเป็นในหนึ่งปี", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "จำนวนเงินกู้", min: 0 }, { id: "rate", label: "อัตราดอกเบี้ย", min: 0, max: 100 }, { id: "years", label: "ระยะเวลาเป็นปี", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var total = pay * years * 12;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ค่างวดรายเดือนของคุณคือ " + fmtNum(r.value, 2) + " สำหรับเงินกู้ " + fmtNum(r.loan, 2) +
" ชั่วโมงล่วงเวลาที่ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ที่ " + fmtNum(r.rate, 2) + "% ต่อปี ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยรวม: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "จำนวนเงินที่กู้ยืม: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยรวม " + fmtNum(r.interest, 2) + " จากจำนวนเงินวันนี้ " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["จำนวนเงินที่กู้ยืม", fmtNum(r.loan, 2)],
["ค่างวดรายเดือน (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)],
["ดอกเบี้ยรวม", fmtNum(r.interest, 2)],
["ยอดรวมที่จ่ายตลอด " + fmtNum(r.years, 0) + " ปี", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "จำนวนเงินกู้", min: 0 }, { id: "rate", label: "อัตราดอกเบี้ย", min: 0, max: 100 }, { id: "years", label: "ระยะเวลาเป็นปี", min: 0, allowZero: false, max: 50 }],
"Type the loan amount, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var loan = g.values.loan, rate = g.values.rate, years = g.values.years;
var pay = monthlyPayment(loan, rate, years);
var n = years * 12;
var total = pay * n;
return { state: "ok", value: pay, loan: loan, rate: rate, years: years, total: total, interest: total - loan, country: v.country || "uk" };
},
format: function (r) {
var sym = { uk: "\u00A3", us: "$", au: "A$", ca: "C$" }[r.country] || "\u00A3";
return sym + fmtNum(r.value, 2);
},
render: function (ctx, r) {
var cur = { uk: "GBP", us: "USD", au: "AUD", ca: "CAD" }[r.country] || "GBP";
var note = {
uk: "United Kingdom \u2014 payment in pounds (\u00A3). Lender fees and insurance are not included.",
us: "USA \u2014 payment in dollars ($). Taxes, insurance and lender fees are not included.",
au: "Australia \u2014 payment in Australian dollars (A$). Lender fees and insurance are not included.",
ca: "Canada \u2014 payment in Canadian dollars (C$). Taxes, insurance and lender fees are not included."
}[r.country] || "";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney(cur, r.value),
sentenceText: "ค่างวดรายเดือนของคุณคือ " + fmtMoney(cur, r.value) + " สำหรับเงินกู้ " + fmtMoney(cur, r.loan) +
" ชั่วโมงล่วงเวลาที่ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ที่ " + fmtNum(r.rate, 2) + "% ต่อปี"
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยรวม: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยรวม " + fmtMoney(cur, r.interest) + " จากจำนวนเงินวันนี้ " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["จำนวนเงินกู้", fmtMoney(cur, r.loan)],
["ค่างวดรายเดือน (ผลลัพธ์ของคุณ)", fmtMoney(cur, r.value)],
["ดอกเบี้ยรวม", fmtMoney(cur, r.interest)],
["ยอดรวมที่จ่ายตลอด " + fmtNum(r.years, 0) + " ปี", fmtMoney(cur, r.total)]
]);
}
};
ENGINES["percentage-increase-decrease"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.a === 0) return { state: "zero" };
return { state: "ok", value: ((s.b - s.a) / s.a) * 100, a: s.a, b: s.b };
},
format: function (r) {
var w = r.value > 0 ? " เพิ่มขึ้น" : (r.value < 0 ? " ลดลง" : " ตัวเลข: ");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "การเพิ่มขึ้น" : (r.value < 0 ? "การลดลง" : "ไม่มีการเปลี่ยนแปลง");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "จาก " + fmtNum(r.a, 2) + " เป็นฐาน " + fmtNum(r.b, 2) + " คือ " + word + " ของดอกเบี้ยธรรมดาที่ " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "ค่าใหม่: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "วัดเทียบกับค่าที่มากกว่าของสองค่า";
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าใหม่ " + fmtNum(r.b, 2) + " เทียบกับค่าเก่า " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["ค่าเก่า", fmtNum(r.a, 2)],
["ค่าใหม่", fmtNum(r.b, 2)],
["ส่วนต่าง (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["การเปลี่ยนแปลง (ผลลัพธ์ของคุณ)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
]);
}
};
ENGINES["percentage-of-a-number"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
return { state: "ok", value: (s.a / 100) * s.b, a: s.a, b: s.b };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var part = r.value, rest = r.b - part;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(part, 2),
sentenceText: fmtNum(r.a, 2) + "% ของ " + fmtNum(r.b, 2) + " คือ " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "ผลลัพธ์ของคุณ: " + fmtNum(part, 2);
ctx.legendB.textContent = "ส่วนที่เหลือ: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดง " + fmtNum(part, 2) + " จาก 4.00" + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% ของ " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% ของ " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% ของ " + fmtNum(r.b, 2) + " (ผลลัพธ์ของคุณ)", fmtNum(part, 2)],
["สิ่งที่เหลือ (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["จำนวนเต็ม", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "เงินออมปัจจุบัน", min: 0 }, { id: "monthly", label: "เงินออมรายเดือน", min: 0 }, { id: "rate", label: "อัตราการเติบโตต่อปีที่คุณคาดหวัง", min: 0, max: 100 }, { id: "years", label: "ปีจนถึงเกษียณ", min: 0, allowZero: false, max: 80 }],
"Type your current savings, monthly saving, expected yearly growth and years, and the projection appears here \u2014 no button to press.");
if (!g.ok) return g;
var cur = g.values.current, mon = g.values.monthly, rate = g.values.rate, years = g.values.years;
var r = rate / 100 / 12, n = years * 12;
var growth = Math.pow(1 + r, n);
var fv = (r === 0) ? cur + mon * n : cur * growth + mon * (growth - 1) / r;
var paid = cur + mon * n;
return { state: "ok", value: fv, current: cur, monthly: mon, rate: rate, years: years, paid: paid, growth: fv - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "เงินออมของคุณอาจมีมูลค่า " + fmtNum(r.value, 2) + " ใน " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
" หากเติบโตที่ " + fmtNum(r.rate, 2) + "% ต่อปี และคุณประหยัด " + fmtNum(r.monthly, 2) +
" ต่อเดือน ในสกุลเงินของคุณเอง อัตราการเติบโตคือสมมติฐานของคุณเอง ไม่ใช่คำสัญญา"
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "การเติบโต: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "สิ่งที่คุณจ่ายเข้าไป: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงการเติบโต " + fmtNum(r.growth, 2) + " จากเงินเดือน " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["เงินออมปัจจุบัน", fmtNum(r.current, 2)],
["เงินออมรายเดือน", fmtNum(r.monthly, 2)],
["ยอดรวมที่คุณจ่ายเข้าไป", fmtNum(r.paid, 2)],
["การเติบโตที่ " + fmtNum(r.rate, 2) + "% ต่อปี", fmtNum(r.growth, 2)],
["เงินกองทุนที่คาดการณ์ไว้ (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }, { id: "hours", label: "ชั่วโมงต่อสัปดาห์", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "สัปดาห์ที่ทำงานต่อปี", min: 0, allowZero: false, max: 52 }],
"Type the yearly salary, hours per week and weeks a year and the hourly rate appears here \u2014 no button to press.");
if (!g.ok) return g;
var s = g.values.salary, h = g.values.hours, w = g.values.weeks;
var hoursYear = h * w;
return { state: "ok", value: s / hoursYear, salary: s, hours: h, weeks: w, hoursYear: hoursYear };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "อัตรารายชั่วโมงของคุณคือ " + fmtNum(r.value, 2) + " สำหรับเงินเดือนต่อปี " + fmtNum(r.salary, 2) +
" ที่ " + fmtNum(r.hours, 0) + " ชั่วโมงต่อสัปดาห์สำหรับ " + fmtNum(r.weeks, 0) + " สัปดาห์ต่อปี ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "อัตรารายชั่วโมง: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "ชั่วโมงต่อปี: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "แถบแสดงอัตรารายชั่วโมง " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["เงินเดือนรายปี", fmtNum(r.salary, 2)],
["ชั่วโมงต่อสัปดาห์", fmtNum(r.hours, 0)],
["สัปดาห์ต่อปี", fmtNum(r.weeks, 0)],
["ชั่วโมงต่อปี", fmtNum(r.hoursYear, 0)],
["อัตรารายชั่วโมง (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "ราคาก่อนภาษี", min: 0 }, { id: "rate", label: "อัตราภาษีการขาย", min: 0, max: 100 }],
"Type the price and the sales tax rate and the total to pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var tax = price * rate / 100;
return { state: "ok", value: price + tax, price: price, rate: rate, tax: tax };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ยอดรวมที่ต้องจ่ายคือ " + fmtNum(r.value, 2) + ": ราคาของ " + fmtNum(r.price, 2) + " คะแนน" +
fmtNum(r.tax, 2) + " ที่ " + fmtNum(r.rate, 2) + "%, ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "ภาษีการขาย: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "ราคาก่อนภาษี: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงภาษีการขาย " + fmtNum(r.tax, 2) + " จากยอดรวมที่จ่าย " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["ราคาก่อนภาษี", fmtNum(r.price, 2)],
["อัตราภาษีการขาย", fmtNum(r.rate, 2) + "%"],
["ภาษีการขาย", fmtNum(r.tax, 2)],
["ยอดรวมที่ต้องจ่าย (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "จำนวนเงินเป้าหมาย", min: 0, allowZero: false }, { id: "years", label: "ปีที่ออม", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "อัตราดอกเบี้ยรายปี", min: 0, max: 100 }],
"Type the target, the years and the yearly rate and the monthly amount appears here \u2014 no button to press.");
if (!g.ok) return g;
var target = g.values.target, years = g.values.years, rate = g.values.rate;
var r = rate / 100 / 12, n = years * 12;
var pmt = (r === 0) ? target / n : target * r / (Math.pow(1 + r, n) - 1);
var paid = pmt * n;
return { state: "ok", value: pmt, target: target, years: years, rate: rate, months: n, paid: paid, interest: target - paid };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ประหยัด " + fmtNum(r.value, 2) + " ต่อเดือนสำหรับ " + fmtNum(r.months, 0) + " เดือนเพื่อให้ถึง " +
fmtNum(r.target, 2) + " ใน " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " ที่ " + fmtNum(r.rate, 2) + "% ต่อปี ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "คุณจ่ายเข้าไป: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "ดอกเบี้ยเพิ่ม: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงสิ่งที่คุณจ่ายเข้าไป " + fmtNum(r.paid, 2) + " จากยอดรวม " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["จำนวนเงินเป้าหมาย", fmtNum(r.target, 2)],
["เงินออมรายเดือน (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)],
["เดือนที่ประหยัด", fmtNum(r.months, 0)],
["ยอดรวมที่คุณจ่ายเข้าไป", fmtNum(r.paid, 2)],
["ดอกเบี้ยที่ได้รับระหว่างทาง", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "ผลรวมนั้นยาวเกินไป โปรดให้สั้นกว่า 200 ตัวอักษร" };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "ไม่สามารถคำนวณผลรวมนั้นได้: " + (e && e.message ? e.message : "ตรวจสอบวงเล็บและสัญลักษณ์") + "มุมเป็นองศา และ % หมายถึงเปอร์เซ็นต์ (50% คือ 0.5)" };
}
if (!isFinite(value)) return { state: "invalid", message: "ผลรวมนั้นใหญ่เกินกว่าจะแสดงเป็นตัวเลข ลองใช้ตัวเลขที่น้อยกว่า" };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + " มุมเป็นองศา และคำตอบถูกปัดเศษปัดขึ้นครึ่งหนึ่งเป็นทศนิยม 10 ตำแหน่ง"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "คำตอบ: " + fmtSci(r.value);
ctx.legendB.textContent = "ผลรวม: " + r.expr;
ctx.bar.setAttribute("aria-label", "แถบแสดงคำตอบ " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["คำตอบ (ผลลัพธ์ของคุณ)", fmtSci(r.value)],
["คำตอบเป็นทศนิยม 2 ตำแหน่ง", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "จำนวนเงินเริ่มต้น", min: 0 }, { id: "rate", label: "อัตราดอกเบี้ยรายปี", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
"Type the starting amount, yearly rate and years and the total appears here \u2014 no button to press.");
if (!g.ok) return g;
var p = g.values.principal, rate = g.values.rate, years = g.values.years;
var interest = p * rate / 100 * years;
return { state: "ok", value: p + interest, principal: p, rate: rate, years: years, interest: interest };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "ยอดรวมคือ " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " บวกทิป " + fmtNum(r.interest, 2) +
" ของ super นอกเหนือจากเงินเดือนของคุณ — ไม่ได้หักออกจากค่าจ้างของคุณ" + fmtNum(r.rate, 2) + "% ต่อปีสำหรับ " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยที่ได้รับ: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "จำนวนเงินเริ่มต้น: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ย " + fmtNum(r.interest, 2) + " จากยอดรวมที่จ่าย " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["จำนวนเงินเริ่มต้น", fmtNum(r.principal, 2)],
["ดอกเบี้ยธรรมดา", fmtNum(r.interest, 2)],
["จำนวนเงินรวม (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["standard-deviation"] = {
compute: function (v) {
var raw = (v.list || "").trim();
if (raw === "") {
return { state: "empty", message: "Type at least two numbers, separated by commas, and the standard deviation appears here \u2014 no button to press." };
}
var parts = raw.split(/[\s,;]+/).filter(function (s) { return s !== ""; });
if (parts.length < 2) return { state: "invalid", message: "ส่วนเบี่ยงเบนมาตรฐานต้องการอย่างน้อยสองตัวเลข กรอกตัวเลขสองตัวขึ้นไปคั่นด้วยเครื่องหมายจุลภาค" };
var nums = [];
for (var i = 0; i < parts.length; i++) {
var x = Number(parts[i]);
if (!isFinite(x)) return { state: "invalid", message: "\u201C" + parts[i] + "\u201D is not a number. Type numbers only, separated by commas." };
if (Math.abs(x) > LIMIT) return { state: "limit" };
nums.push(x);
}
var sum = 0, j;
for (j = 0; j < nums.length; j++) sum += nums[j];
var mean = sum / nums.length;
var sq = 0;
for (j = 0; j < nums.length; j++) sq += Math.pow(nums[j] - mean, 2);
var variance = sq / nums.length;
var sd = Math.sqrt(variance);
return { state: "ok", value: sd, nums: nums, mean: mean, variance: variance };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "ส่วนเบี่ยงเบนมาตรฐานของ " + r.nums.length + " ของ " + fmtNum(r.value, 4) +
" (ส่วนเบี่ยงเบนมาตรฐานของประชากร คำนวณจากค่าเฉลี่ย " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "ส่วนเบี่ยงเบนมาตรฐาน: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "ค่าเฉลี่ย: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "แถบแสดงส่วนเบี่ยงเบนมาตรฐาน " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["จำนวนตัวเลข", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["ส่วนเบี่ยงเบนมาตรฐาน (ผลลัพธ์ของคุณ)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = auTax(salary);
var levy = auLevy(salary);
var sup = cents(0.12 * salary);
var take = cents(salary - tax - levy);
return { state: "ok", value: take, salary: salary, tax: tax, levy: levy, sup: sup, monthly: take / 12 };
},
format: function (r) { return fmtMoney("AUD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("AUD", r.value),
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("AUD", r.value) + " ต่อปี (" + fmtMoney("AUD", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("AUD", r.salary) + " หลังภาษีเงินได้และเงินสมทบ Medicare นายจ้างของคุณยังจ่าย " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "ภาษีและค่าธรรมเนียมที่หักออก: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("AUD", r.value) + " จากเป้าหมาย " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("AUD", r.salary)],
["ภาษีเงินได้", "\u2212" + fmtMoney("AUD", r.tax)],
["ค่าธรรมเนียม Medicare (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("AUD", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("AUD", r.monthly)],
["Super ที่นายจ้างจ่ายให้ (12% เพิ่มเติม)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var fed = caFederalTax(salary);
var cpp = caCpp(salary);
var ei = caEi(salary);
var take = cents(salary - fed - cpp.total - ei);
return { state: "ok", value: take, salary: salary, fed: fed, cpp: cpp, ei: ei, monthly: take / 12 };
},
format: function (r) { return fmtMoney("CAD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("CAD", r.value),
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("CAD", r.value) + " ต่อปี (" + fmtMoney("CAD", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("CAD", r.salary) + " หลังภาษีเงินได้ของรัฐบาลกลาง CPP และ EI ไม่รวมภาษีมณฑล และ Quebec ไม่ครอบคลุม"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "ภาษีของรัฐบาลกลาง CPP และ EI ที่หักออก: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("CAD", r.value) + " จากเป้าหมาย " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("CAD", r.salary)],
["ภาษีเงินได้ของรัฐบาลกลาง", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (เงินสมทบเพิ่มเติมครั้งที่สอง)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["ประกันการจ้างงาน (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("CAD", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }, { id: "code", label: "หมายเลขรหัสภาษี", min: 0, max: 9999 }],
"Type the yearly salary and tax code number and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary, code = g.values.code;
var tax = ukTax(salary, code);
var ni = ukNI(salary);
var take = cents(salary - tax - ni);
return { state: "ok", value: take, salary: salary, code: code, tax: tax, ni: ni, monthly: take / 12 };
},
format: function (r) { return fmtMoney("GBP", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("GBP", r.value),
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("GBP", r.value) + " ต่อปี (" + fmtMoney("GBP", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("GBP", r.salary) + " หลังภาษีเงินได้และประกันสังคม ตามรหัสภาษี " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "ภาษีและประกันแห่งชาติที่หักออก: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("GBP", r.value) + " จากเป้าหมาย " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("GBP", r.salary)],
["ภาษีเงินได้", "\u2212" + fmtMoney("GBP", r.tax)],
["ประกันแห่งชาติ (Class 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("GBP", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "เงินเดือนรายปี", min: 0 }],
"Type the yearly salary and pick a filing status and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var status = v.status || "single";
var fed = usFederalTax(salary, status);
var fica = usFica(salary, status);
var take = cents(salary - fed - fica.total);
return { state: "ok", value: take, salary: salary, status: status, fed: fed, fica: fica, monthly: take / 12 };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "เงินที่ได้รับจริงของคุณคือ " + fmtMoney("USD", r.value) + " ต่อปี (" + fmtMoney("USD", r.monthly) +
" ต่อเดือน) จากเงินเดือน " + fmtMoney("USD", r.salary) + " หลังภาษีเงินได้ของรัฐบาลกลางและ FICA ไม่รวมภาษีของรัฐ"
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "เงินที่ได้รับจริง: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "ภาษีและ FICA ที่หักออก: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ได้รับจริง " + fmtMoney("USD", r.value) + " จากเป้าหมาย " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["เงินเดือนรวม", fmtMoney("USD", r.salary)],
["ภาษีเงินได้ของรัฐบาลกลาง", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% บวกเพิ่มอีก 0.9% หากใช้)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["เงินที่ได้รับจริงต่อปี (ผลลัพธ์ของคุณ)", fmtMoney("USD", r.value)],
["เงินที่ได้รับจริงต่อเดือน", fmtMoney("USD", r.monthly)]
]);
}
};
ENGINES["time"] = {
compute: function (v) {
var startRaw = (v.start || "").trim(), endRaw = (v.end || "").trim();
if (startRaw === "" || endRaw === "") {
return { state: "empty", message: "Pick the start and end times and the time between them appears here \u2014 no button to press." };
}
var start = parseTime(startRaw), end = parseTime(endRaw);
if (start === null || end === null) return { state: "invalid", message: "เวลาหนึ่งไม่ถูกต้อง ชั่วโมงอยู่ระหว่าง 0 ถึง 23 และนาทีอยู่ระหว่าง 0 ถึง 59" };
var g = readNums(v, [{ id: "hours", label: "ชั่วโมงที่จะบวกหรือลบ", min: 0, max: 23 }, { id: "minutes", label: "นาทีที่จะบวกหรือลบ", min: 0, max: 59 }],
"Type the hours and minutes to add or subtract as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var dur = end - start;
if (dur < 0) dur += 1440;
var addMin = g.values.hours * 60 + g.values.minutes;
var dir = v.direction || "add";
var shifted = (dir === "subtract") ? start - addMin : start + addMin;
return { state: "ok", value: dur, start: start, end: end, addMin: addMin, dir: dir, shifted: shifted };
},
format: function (r) { return fmtDuration(r.value); },
render: function (ctx, r) {
var durText = fmtDuration(r.value);
var shiftLabel = (r.dir === "subtract" ? "ลบ " : "บวก ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "เวลาระหว่าง " + fmtClock(r.start) + " และ " + fmtClock(r.end) + " คือ " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " คือ " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "เวลาระหว่างสองเวลา: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "แถบแสดง " + durText + " จากประชากร ");
renderTable(ctx.breakBody, [
["เวลาระหว่างสองเวลา (ผลลัพธ์ของคุณ)", durText],
[fmtClock(r.start) + " บวกทิป " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " ลบ " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "ยอดบิล", min: 0 }, { id: "tip", label: "เปอร์เซ็นต์ทิป", min: 0, max: 100 }, { id: "people", label: "จำนวนคน", min: 1, allowZero: false, max: 100 }],
"Type the bill, the tip percent and the number of people and each share appears here \u2014 no button to press.");
if (!g.ok) return g;
var bill = g.values.bill, tipPct = g.values.tip, people = g.values.people;
var tipAmt = bill * tipPct / 100;
var total = bill + tipAmt;
var each = total / people;
return { state: "ok", value: each, bill: bill, tipPct: tipPct, people: people, tipAmt: tipAmt, total: total, tipEach: tipAmt / people };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2),
sentenceText: "แต่ละ " + fmtNum(r.people, 0) + " ต่อชั่วโมง" + fmtNum(r.value, 2) + ": บิล " + fmtNum(r.bill, 2) +
" บวกภาษีการขาย " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) คือ " + fmtNum(r.total, 2) + " รวมกัน ในสกุลเงินของคุณเอง"
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "แต่ละคนจ่าย: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "ทิป: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงทิป " + fmtNum(r.tipAmt, 2) + " จากยอดรวมที่จ่าย " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["ทิป (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["ยอดรวมที่ต้องจ่าย", fmtNum(r.total, 2)],
["จำนวนคน", fmtNum(r.people, 0)],
["แต่ละคนจ่าย (ผลลัพธ์ของคุณ)", fmtNum(r.value, 2)],
["ทิปต่อคน", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "อัตรา VAT", min: 0, max: 100 }],
"Type the price and the VAT rate and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, rate = g.values.rate;
var mode = v.mode || "add";
var net, vat, gross;
if (mode === "remove") {
gross = price; net = price / (1 + rate / 100); vat = gross - net;
return { state: "ok", value: net, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
}
net = price; vat = price * rate / 100; gross = net + vat;
return { state: "ok", value: gross, mode: mode, price: price, rate: rate, net: net, vat: vat, gross: gross };
},
format: function (r) { return fmtNum(r.value, 2); },
render: function (ctx, r) {
var sentence = (r.mode === "remove")
? "ราคาไม่รวม VAT คือ " + fmtNum(r.net, 2) + ": VAT ที่อยู่ข้างใน " + fmtNum(r.gross, 2) + " ที่ " + fmtNum(r.rate, 2) + "% คือ " + fmtNum(r.vat, 2) + "."
: "ราคารวม VAT คือ " + fmtNum(r.gross, 2) + ": VAT " + fmtNum(r.vat, 2) + " ที่ " + fmtNum(r.rate, 2) + "% จาก " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "VAT: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "ราคาสุทธิ: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดง VAT " + fmtNum(r.vat, 2) + " จากราคาสูงสุด " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["ราคาสุทธิ (ไม่รวม VAT)", fmtNum(r.net, 2)],
["VAT ที่ " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["ราคารวม (รวม VAT)", fmtNum(r.gross, 2)]
]);
}
};
ENGINES["what-percent"] = {
compute: function (v) {
var s = baseState(v.a, v.b);
if (s.state !== "ok") return s;
if (s.b === 0) return { state: "zero" };
return { state: "ok", value: (s.a / s.b) * 100, a: s.a, b: s.b };
},
format: function (r) { return fmtPct(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtPct(r.value),
sentenceText: fmtNum(r.a, 2) + " คือ " + fmtPct(r.value) + " ของดอกเบี้ยธรรมดาที่ " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "ส่วน: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "ส่วนที่เหลือทั้งหมด: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดง " + fmtNum(r.a, 2) + " เป็น " + fmtPct(r.value) + " ของดอกเบี้ยธรรมดาที่ " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["จำนวนเต็ม", fmtNum(r.b, 2)],
["ส่วนแบ่ง (ผลลัพธ์ของคุณ)", fmtPct(r.value)],
["ส่วนที่เหลือทั้งหมด (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
