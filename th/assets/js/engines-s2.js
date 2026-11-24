ENGINES["amortization"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "จำนวนเงินกู้" }, { id: "rate", label: "อัตราดอกเบี้ยรายปี" }, { id: "years", label: "ระยะเวลาเงินกู้" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ระยะเวลาเงินกู้ไม่สามารถเป็นศูนย์ปีได้" };
var s = amortSchedule(r.values.amount, r.values.rate, r.values.years);
return { state: "ok", amount: r.values.amount, rate: r.values.rate, years: r.values.years, payment: s.payment, totalInterest: s.totalInterest, yearly: s.yearly, first: s.first };
},
format: function (r) { return money(r.payment); },
render: function (ctx, r) {
var n = r.years * 12, total = r.payment * n;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.payment),
sentenceText: "ค่างวดรายเดือนของคุณคือ " + money(r.payment) + " เกิน " + r.years + " " + pluralWord(r.years, "year", "years") + " คุณจ่าย " + money(total) + " รวมกัน ซึ่งในจำนวนนี้ " + money(r.totalInterest) + " คือดอกเบี้ย"
});
renderBar(ctx.bar, total > 0 ? r.amount / total * 100 : 0);
ctx.legendA.textContent = "จำนวนเงินกู้: " + money(r.amount);
ctx.legendB.textContent = "ดอกเบี้ยรวม: " + money(r.totalInterest);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงินกู้ " + money(r.amount) + " จากจำนวนเงินวันนี้ " + money(total));
var rows = [["ค่างวดรายเดือน", money(r.payment)], ["ยอดรวมที่จ่ายตลอด " + r.years + " ปี", money(total)], ["ดอกเบี้ยรวม", money(r.totalInterest)]];
r.yearly.forEach(function (y) {
rows.push(["ปี " + y.year + " \u2014 interest", money(y.interest)]);
rows.push(["ปี " + y.year + " \u2014 principal", money(y.principal)]);
rows.push(["ปี " + y.year + " \u2014 balance at end of year", money(y.balance)]);
});
r.first.forEach(function (m) {
rows.push(["เดือน " + m.month + " คน", money(r.payment) + " (ดอกเบี้ย " + money(m.interest) + ", เงินต้น " + money(m.principal) + ", ยอดคงเหลือ " + money(m.balance) + ")"]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["body-fat"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "เลือกชายหรือหญิง" };
var r = readAll(inputs, [
{ id: "age", label: "Age", min: 10, max: 100 },
{ id: "height", label: "Height", min: 100, max: 250 },
{ id: "waist", label: "Waist", min: 40, max: 200 },
{ id: "neck", label: "Neck", min: 10, max: 100 },
{ id: "hip", label: "Hip", min: 0, max: 200 },
{ id: "weight", label: "Weight", min: 30, max: 300 }]);
if (!r.ok) return r;
if (r.values.waist <= r.values.neck) return { state: "invalid", message: "Waist must be larger than the neck for this formula \u2014 check your measurements." };
var v, cat;
if (sex === "male") {
v = 495 / (1.0324 - 0.19077 * Math.log10(r.values.waist - r.values.neck) + 0.15456 * Math.log10(r.values.height)) - 450;
cat = v < 6 ? "ไขมันจำเป็น" : v < 14 ? "Athletes" : v < 18 ? "Fitness" : v < 25 ? "Average" : "Obese";
} else {
v = 495 / (1.29579 - 0.35004 * Math.log10(r.values.waist + r.values.hip - r.values.neck) + 0.22100 * Math.log10(r.values.height)) - 450;
cat = v < 14 ? "ไขมันจำเป็น" : v < 21 ? "Athletes" : v < 25 ? "Fitness" : v < 32 ? "Average" : "Obese";
}
if (sex === "female" && r.values.waist + r.values.hip - r.values.neck <= 0) return { state: "invalid", message: "Waist plus hip must be larger than the neck for this formula \u2014 check your measurements." };
var fatMass = r.values.weight * v / 100;
return { state: "ok", sex: sex, height: r.values.height, waist: r.values.waist, neck: r.values.neck, hip: r.values.hip, weight: r.values.weight, value: v, category: cat, fatMass: fatMass, leanMass: r.values.weight - fatMass };
},
format: function (r) { return fmtNum(r.value, 1) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1) + "%",
sentenceText: "ไขมันในร่างกายประมาณ " + fmtNum(r.value, 1) + "% (วิธีของกองทัพเรือสหรัฐฯ) หมวดหมู่: " + r.category + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "ไขมันในร่างกายของคุณ: " + fmtNum(r.value, 1) + "%";
ctx.legendB.textContent = "หมวดหมู่: " + r.category;
ctx.bar.setAttribute("aria-label", "แถบแสดงไขมันในร่างกาย " + fmtNum(r.value, 1) + "%");
renderTable(ctx.breakBody, [
["เปอร์เซ็นต์ไขมันในร่างกาย (ผลลัพธ์ของคุณ)", fmtNum(r.value, 1) + "%"],
["Category", r.category],
["Weight", fmtNum(r.weight, 2) + " กก."],
["มวลไขมัน", fmtNum(r.fatMass, 1) + " กก."],
["มวลไร้ไขมัน", fmtNum(r.leanMass, 1) + " กก."],
["เอวลบคอ", fmtNum(r.waist - r.neck, 2) + " ซม."],
["Height", fmtNum(r.height, 2) + " ซม."]
]);
}
};
ENGINES["budget-50-30-20"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "รายได้ต่อเดือน" }]);
if (!r.ok) return r;
return { state: "ok", income: r.values.income, needs: r.values.income * 0.5, wants: r.values.income * 0.3, savings: r.values.income * 0.2 };
},
format: function (r) { return "ความจำเป็น " + money(r.needs) + ", ความต้องการ " + money(r.wants) + ", เงินออม " + money(r.savings); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "50% สำหรับความจำเป็น 30% สำหรับความต้องการ และ 20% สำหรับเงินออม จาก " + money(r.income) + " ต่อเดือนหลังหักภาษี"
});
renderBar(ctx.bar, 50);
ctx.legendA.textContent = "ความจำเป็น (50%): " + money(r.needs);
ctx.legendB.textContent = "สิ่งที่ต้องการ (30%) และเงินออม (20%): " + money(r.wants + r.savings);
ctx.bar.setAttribute("aria-label", "แถบแสดงความจำเป็นที่ 50% ของรายได้");
renderTable(ctx.breakBody, [
["รายได้ต่อเดือนหลังหักภาษี", money(r.income)],
["ความจำเป็น (50%)", money(r.needs)],
["สิ่งที่ต้องการ (30%)", money(r.wants)],
["เงินออม (20%)", money(r.savings)]
]);
}
};
ENGINES["credit-card-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "ยอดคงเหลือของบัตร" }, { id: "rate", label: "อัตราดอกเบี้ยรายปี" }, { id: "payment", label: "ค่างวดรายเดือน" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "ค่างวดรายเดือนต้องมากกว่า $0.00" };
var firstInterest = r.values.balance * r.values.rate / 100 / 12;
var res = cardPayoff(r.values.balance, r.values.rate, r.values.payment);
if (!res) return { state: "invalid", message: "การชำระเงินของคุณจำนวน " + money(r.values.payment) + " ไม่ครอบคลุมดอกเบี้ยรายเดือน " + money(firstInterest) + ", ดังนั้นยอดคงเหลือจึงไม่มีวันลดลง" };
return { state: "ok", balance: r.values.balance, rate: r.values.rate, payment: r.values.payment, months: res.months, interest: res.interest, totalPaid: res.totalPaid, lastPayment: res.lastPayment, firstInterest: firstInterest };
},
format: function (r) { return r.months + " เดือน " + money(r.interest) + " ดอกเบี้ย"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ยอดรวมที่จ่าย " + money(r.totalPaid) + " ชั่วโมงล่วงเวลาที่ " + r.months + " มากขึ้นต่อเดือน" + money(r.firstInterest) + "."
});
renderBar(ctx.bar, r.totalPaid > 0 ? r.balance / r.totalPaid * 100 : 0);
ctx.legendA.textContent = "ยอดคงเหลือของบัตร: " + money(r.balance);
ctx.legendB.textContent = "ดอกเบี้ยรวม: " + money(r.interest);
ctx.bar.setAttribute("aria-label", "แถบแสดงยอดคงเหลือของบัตร " + money(r.balance) + " จากจำนวนเงินวันนี้ " + money(r.totalPaid));
renderTable(ctx.breakBody, [
["เดือนที่จะเคลียร์บัตร", r.months + " เดือน"],
["ยอดรวมที่จ่าย", money(r.totalPaid)],
["ดอกเบี้ยรวม (ผลลัพธ์ของคุณ)", money(r.interest)],
["ดอกเบี้ยเดือนแรก", money(r.firstInterest)],
["ค่างวดสุดท้าย", money(r.lastPayment)]
]);
}
};
ENGINES["currency-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "rate", label: "อัตราแลกเปลี่ยน" }]);
if (!r.ok) return r;
return { state: "ok", amount: r.values.amount, rate: r.values.rate, converted: r.values.amount * r.values.rate };
},
format: function (r) { return fmtNum(r.converted, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 2),
sentenceText: fmtNum(r.amount, 2) + " ที่อัตรา " + fmtNum(r.rate, 2) + " แปลงเป็น " + fmtNum(r.converted, 2) + ". This site does not fetch live rates \u2014 the rate is the one you typed."
});
renderBar(ctx.bar, r.rate === 0 ? 0 : (r.rate >= 1 ? 100 / r.rate : r.rate * 100));
ctx.legendA.textContent = "จำนวนเงิน: " + fmtNum(r.amount, 2);
ctx.legendB.textContent = "จำนวนเงินที่แปลงแล้ว: " + fmtNum(r.converted, 2);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงิน " + fmtNum(r.amount, 2) + " เทียบกับจำนวนที่แปลงแล้ว " + fmtNum(r.converted, 2));
renderTable(ctx.breakBody, [
["จำนวนเงินที่จะแปลง", fmtNum(r.amount, 2)],
["อัตราแลกเปลี่ยน (คุณกรอกเอง)", fmtNum(r.rate, 2)],
["จำนวนเงินที่แปลงแล้ว (ผลลัพธ์ของคุณ)", fmtNum(r.converted, 2)],
["อัตรากลับ", r.rate > 0 ? fmtNum(1 / r.rate, 4) : "\u2014"],
["จำนวนเงินเดียวกันที่อัตรา 1.00", fmtNum(r.amount, 2)]
]);
}
};
ENGINES["debt-payoff"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "payment", label: "ค่างวดรายเดือนรวม" }, { id: "balance1", label: "ยอดคงเหลือหนี้ 1" }, { id: "rate1", label: "อัตราต่อปีหนี้ 1" }, { id: "balance2", label: "ยอดคงเหลือหนี้ 2" }, { id: "rate2", label: "อัตราต่อปีหนี้ 2" }, { id: "balance3", label: "ยอดคงเหลือหนี้ 3" }, { id: "rate3", label: "อัตราต่อปีหนี้ 3" }]);
if (!r.ok) return r;
if (r.values.payment === 0) return { state: "invalid", message: "ค่างวดรายเดือนต้องมากกว่า $0.00" };
var debts = [];
[1, 2, 3].forEach(function (i) {
if (r.values["balance" + i] > 0) debts.push({ balance: r.values["balance" + i], rate: r.values["rate" + i], label: "หนี้ " + i });
});
if (!debts.length) return { state: "invalid", message: "เพิ่มอย่างน้อยหนึ่งหนี้ที่มียอดคงเหลือมากกว่า $0.00" };
var firstInterest = 0, total = 0;
debts.forEach(function (d) { firstInterest += d.balance * d.rate / 100 / 12; total += d.balance; });
if (r.values.payment <= firstInterest) return { state: "invalid", message: "การชำระเงินของคุณจำนวน " + money(r.values.payment) + " ไม่ครอบคลุมดอกเบี้ยรายเดือน " + money(firstInterest) + ", ดังนั้นหนี้จึงไม่มีวันลดลง" };
var snowOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
var avalOrder = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
var snow = debtSim(r.values.payment, debts, snowOrder);
var aval = debtSim(r.values.payment, debts, avalOrder);
if (!snow || !aval) return { state: "invalid", message: "ค่างวดนี้ไม่เคยเคลียร์หนี้" };
var orderText = function (order) { return order.map(function (i) { return debts[i].label; }).join(", "); };
return { state: "ok", payment: r.values.payment, total: total, snow: snow, aval: aval, snowOrder: orderText(snowOrder), avalOrder: orderText(avalOrder) };
},
format: function (r) {
return "แบบ snowball: " + r.snow.months + " เดือน " + money(r.snow.interest) + " ดอกเบี้ย แบบ avalanche: " + r.aval.months + " เดือน " + money(r.aval.interest) + " ดอกเบี้ย";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "หนี้รวม " + money(r.total) + " ลำดับแบบ snowball: " + r.snowOrder + " ลำดับแบบ avalanche: " + r.avalOrder + "."
});
renderBar(ctx.bar, (r.total + r.aval.interest) > 0 ? r.total / (r.total + r.aval.interest) * 100 : 0);
ctx.legendA.textContent = "หนี้รวม: " + money(r.total);
ctx.legendB.textContent = "ดอกเบี้ยแบบ avalanche: " + money(r.aval.interest);
ctx.bar.setAttribute("aria-label", "แถบแสดงหนี้รวม " + money(r.total) + " จากราคาเต็ม ");
renderTable(ctx.breakBody, [
["หนี้รวม", money(r.total)],
["ค่างวดรายเดือน", money(r.payment)],
["เดือนแบบ snowball", r.snow.months + " เดือน"],
["ดอกเบี้ยแบบ snowball", money(r.snow.interest)],
["เดือนแบบ avalanche", r.aval.months + " เดือน"],
["ดอกเบี้ยแบบ avalanche", money(r.aval.interest)],
["ลำดับแบบ snowball", r.snowOrder],
["ลำดับแบบ avalanche", r.avalOrder]
]);
}
};
ENGINES["down-payment"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price", label: "ราคาบ้าน" }, { id: "percent", label: "เปอร์เซ็นต์เงินดาวน์", max: 100 }]);
if (!r.ok) return r;
return { state: "ok", price: r.values.price, percent: r.values.percent, deposit: r.values.price * r.values.percent / 100, loan: r.values.price * (1 - r.values.percent / 100) };
},
format: function (r) { return money(r.deposit); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.deposit),
sentenceText: "เงินดาวน์ " + money(r.deposit) + " ในเกณฑ์ถึง 100" + money(r.price) + " บ้านเหลือเงินกู้ " + money(r.loan) + "."
});
renderBar(ctx.bar, r.percent);
ctx.legendA.textContent = "เงินดาวน์: " + money(r.deposit);
ctx.legendB.textContent = "เงินกู้ที่เหลือให้กู้: " + money(r.loan);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินดาวน์ " + money(r.deposit) + " จากเงินก้อนที่คาดการณ์ " + money(r.price));
renderTable(ctx.breakBody, [
["ราคาบ้าน", money(r.price)],
["เปอร์เซ็นต์เงินดาวน์", fmtNum(r.percent, 2) + "%"],
["เงินดาวน์ (ผลลัพธ์ของคุณ)", money(r.deposit)],
["เงินกู้ที่เหลือให้กู้", money(r.loan)],
["เงินดาวน์ที่ 5%", money(r.price * 0.05)],
["เงินดาวน์ที่ 10%", money(r.price * 0.10)],
["เงินดาวน์ที่ 20%", money(r.price * 0.20)]
]);
}
};
ENGINES["fuel-vs-ev"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "miles", label: "ไมล์ที่ขับในหนึ่งปี" }, { id: "mpg", label: "ไมล์ต่อแกลลอน" }, { id: "fuel_price", label: "ราคาน้ำมันต่อแกลลอน" }, { id: "kwh_per_mile", label: "kWh ที่ใช้ต่อไมล์" }, { id: "elec_price", label: "ราคาไฟฟ้าต่อ kWh" }]);
if (!r.ok) return r;
if (r.values.mpg === 0) return { state: "zero", message: "Miles per gallon cannot be zero \u2014 the sum divides by it." };
var petrol = r.values.miles / r.values.mpg * r.values.fuel_price;
var ev = r.values.miles * r.values.kwh_per_mile * r.values.elec_price;
return { state: "ok", miles: r.values.miles, petrol: petrol, ev: ev };
},
format: function (r) { return "น้ำมัน: " + money(r.petrol) + " ต่อปี ไฟฟ้า: " + money(r.ev) + " ต่อปี"; },
render: function (ctx, r) {
var diff = Math.abs(r.petrol - r.ev);
var sentence;
if (r.miles === 0) sentence = "ที่ 0 ไมล์ต่อปี ทั้งสองมีค่าใช้จ่าย $0.00 ต่อปี";
else if (r.petrol < r.ev) sentence = "ค่าน้ำมันคือ " + money(diff) + " น้อยกว่าต่อปี น้ำมันเบนซินคือ " + money(r.petrol / r.miles) + " ต่อหน่วย" + money(r.ev / r.miles) + " ต่อไมล์ ไฟฟ้าคือ ";
else if (r.ev < r.petrol) sentence = "ค่าไฟฟ้าคือ " + money(diff) + " น้อยกว่าต่อปี น้ำมันเบนซินคือ " + money(r.petrol / r.miles) + " ต่อหน่วย" + money(r.ev / r.miles) + " ต่อไมล์ ไฟฟ้าคือ ";
else sentence = "ทั้งสองมีค่าใช้จ่ายต่อปีเท่ากัน";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sentence
});
var cheaper = Math.min(r.petrol, r.ev), dearer = Math.max(r.petrol, r.ev);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "น้ำมัน: " + money(r.petrol) + " ต่อปี";
ctx.legendB.textContent = "ไฟฟ้า: " + money(r.ev) + " ต่อปี";
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าใช้จ่ายรายปีที่ถูกกว่าเทียบกับที่แพงที่สุด");
renderTable(ctx.breakBody, [
["ค่าน้ำมันต่อปี", money(r.petrol)],
["ค่าไฟฟ้าต่อปี", money(r.ev)],
["ส่วนต่างต่อปี", money(diff)],
["ค่าน้ำมันต่อไมล์", r.miles > 0 ? money(r.petrol / r.miles) : "\u2014"],
["ค่าไฟฟ้า ต่อไมล์", r.miles > 0 ? money(r.ev / r.miles) : "\u2014"]
]);
}
};
ENGINES["gpa-grade"] = {
compute: function (inputs) {
var points = { A: 4, B: 3, C: 2, D: 1, F: 0 };
var courses = [];
for (var i = 1; i <= 4; i++) {
var grade = String(inputs["grade" + i] || "");
var cr = numVal(inputs["credits" + i], { label: "วิชา " + i + " หน่วยกิต", min: 0, max: 10 });
if (!cr.ok) return cr;
if (grade !== "" && !(grade in points)) return { state: "invalid", message: "วิชา " + i + " เกรดต้องเป็น A, B, C, D หรือ F" };
if (grade === "" && cr.value > 0) return { state: "invalid", message: "วิชา " + i + " has credits but no grade \u2014 choose a grade or set the credits to 0." };
if (grade !== "" && cr.value === 0) return { state: "invalid", message: "วิชา " + i + " has a grade but 0 credits \u2014 type the credit hours." };
if (grade !== "") courses.push({ grade: grade, credits: cr.value, points: points[grade] * cr.value });
}
if (!courses.length) return { state: "invalid", message: "เพิ่มอย่างน้อยหนึ่งวิชาที่มีเกรดและหน่วยกิต" };
var tp = 0, tc = 0;
courses.forEach(function (c) { tp += c.points; tc += c.credits; });
return { state: "ok", courses: courses, totalPoints: tp, totalCredits: tc, gpa: tp / tc };
},
format: function (r) { return fmtNum(r.gpa, 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.gpa, 2),
sentenceText: "คะแนนเกรดรวม " + fmtNum(r.totalPoints, 2) + " ชั่วโมงล่วงเวลาที่ " + r.totalCredits + " หน่วยกิต"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.gpa / 4 * 100)));
ctx.legendA.textContent = "GPA ของคุณ: " + fmtNum(r.gpa, 2);
ctx.legendB.textContent = "สูงสุดของเกณฑ์: 4.00";
ctx.bar.setAttribute("aria-label", "แถบแสดง GPA " + fmtNum(r.gpa, 2) + " จากวันเต็ม");
var rows = [["เครดิตทั้งหมด", "" + r.totalCredits], ["คะแนนเกรดรวม", fmtNum(r.totalPoints, 2)], ["GPA (ผลลัพธ์ของคุณ)", fmtNum(r.gpa, 2)]];
r.courses.forEach(function (c, i) {
rows.push(["วิชา " + (i + 1) + " (" + c.grade + ", " + c.credits + " หน่วยกิต)", fmtNum(c.points, 2) + " ซื้อใน "]);
});
renderTable(ctx.breakBody, rows);
}
};
ENGINES["house-affordability"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "income", label: "รายได้ต่อปี" }, { id: "deposit", label: "Deposit" }, { id: "debts", label: "ค่างวดหนี้รายเดือนอื่น ๆ" }, { id: "rate", label: "อัตราสินเชื่อบ้าน" }, { id: "years", label: "ระยะเวลาสินเชื่อบ้าน" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ระยะเวลาสินเชื่อบ้านไม่สามารถเป็นศูนย์ปีได้" };
var mp = r.values.income / 12 * 0.28 - r.values.debts;
if (mp <= 0) return { state: "invalid", message: "With these debts, no monthly payment fits the 28% rule \u2014 the largest payment is $0.00 or less. Lower your debts or raise your income." };
var rr = r.values.rate / 100 / 12, n = r.values.years * 12;
var loan = rr === 0 ? mp * n : mp * (1 - Math.pow(1 + rr, -n)) / rr;
return { state: "ok", income: r.values.income, deposit: r.values.deposit, debts: r.values.debts, rate: r.values.rate, years: r.values.years, payment: mp, loan: loan, price: loan + r.values.deposit };
},
format: function (r) { return money(r.price); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.price),
sentenceText: "ค่างวดรายเดือนที่มากที่สุด " + money(r.payment) + " หักออกแล้วเหลือ " + money(r.loan) + "; พร้อม " + money(r.deposit) + " เงินดาวน์ ราคาสูงสุดคือ " + money(r.price) + "."
});
renderBar(ctx.bar, r.price > 0 ? r.loan / r.price * 100 : 0);
ctx.legendA.textContent = "เงินกู้ที่ใหญ่ที่สุด: " + money(r.loan);
ctx.legendB.textContent = "เงินดาวน์: " + money(r.deposit);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินกู้ที่ใหญ่ที่สุด " + money(r.loan) + " จากราคาบ้าน " + money(r.price));
renderTable(ctx.breakBody, [
["รายได้ต่อเดือน", money(r.income / 12)],
["28% ของรายได้รายเดือน", money(r.income / 12 * 0.28)],
["ค่างวดรายเดือนที่มากที่สุด (หลังหนี้)", money(r.payment)],
["เงินกู้ที่ใหญ่ที่สุด", money(r.loan)],
["Deposit", money(r.deposit)],
["ราคาบ้านสูงสุด", money(r.price)]
]);
}
};
ENGINES["ideal-weight"] = {
compute: function (inputs) {
var sex = String(inputs.sex || "");
if (sex !== "male" && sex !== "female") return { state: "invalid", message: "เลือกชายหรือหญิง" };
var r = readAll(inputs, [{ id: "height", label: "Height", min: 100, max: 250 }]);
if (!r.ok) return r;
var m = r.values.height / 100;
var lo = 18.5 * m * m, hi = 24.9 * m * m;
var inch = r.values.height / 2.54;
var devine = (sex === "male" ? 50 : 45.5) + 2.3 * Math.max(0, inch - 60);
return { state: "ok", sex: sex, height: r.values.height, low: lo, high: hi, devine: devine };
},
format: function (r) { return fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " กก."; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ช่วงที่ดีต่อสุขภาพ " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " กก. (" + fmtNum(r.low * 2.20462, 1) + "\u2013" + fmtNum(r.high * 2.20462, 1) + " ปอนด์) น้ำหนักในอุดมคติแบบ Devine: " + fmtNum(r.devine, 1) + " กก."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.devine - r.low) / (r.high - r.low) * 100)));
ctx.legendA.textContent = "ช่วงที่ดีต่อสุขภาพ: " + fmtNum(r.low, 1) + "\u2013" + fmtNum(r.high, 1) + " กก.";
ctx.legendB.textContent = "น้ำหนักในอุดมคติแบบ Devine: " + fmtNum(r.devine, 1) + " กก.";
ctx.bar.setAttribute("aria-label", "แถบแสดงน้ำหนักในอุดมคติแบบ Devine ภายในช่วงที่ดีต่อสุขภาพ");
renderTable(ctx.breakBody, [
["น้ำหนักที่ดีต่อสุขภาพต่ำสุด", fmtNum(r.low, 1) + " กก."],
["น้ำหนักที่ดีต่อสุขภาพสูงสุด", fmtNum(r.high, 1) + " กก."],
["น้ำหนักที่ดีต่อสุขภาพต่ำสุด", fmtNum(r.low * 2.20462, 1) + " ปอนด์"],
["น้ำหนักที่ดีต่อสุขภาพสูงสุด", fmtNum(r.high * 2.20462, 1) + " ปอนด์"],
["น้ำหนักในอุดมคติแบบ Devine", fmtNum(r.devine, 1) + " กก."]
]);
}
};
ENGINES["inflation"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount", label: "Amount" }, { id: "years", label: "Years", max: 100 }, { id: "rate", label: "อัตราเงินเฟ้อรายปี" }]);
if (!r.ok) return r;
var adj = r.values.amount * Math.pow(1 + r.values.rate / 100, r.values.years);
return { state: "ok", amount: r.values.amount, years: r.values.years, rate: r.values.rate, adjusted: adj };
},
format: function (r) { return money(r.adjusted); },
render: function (ctx, r) {
var rise = r.adjusted - r.amount;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.adjusted),
sentenceText: r.amount === 0 ? "จำนวนเงิน $0.00 ยังคงเป็น $0.00 ไม่ว่าอัตราจะเป็นเท่าใด" :
money(r.amount) + " จาก " + r.years + " ปีที่แล้วที่ " + fmtNum(r.rate, 2) + "% ต่อปีคือ " + money(r.adjusted) + " today \u2014 a rise of " + money(rise) + " (" + fmtPct(rise / r.amount * 100) + ")."
});
renderBar(ctx.bar, r.adjusted > 0 ? r.amount / r.adjusted * 100 : 0);
ctx.legendA.textContent = "จำนวนเงินในอดีต: " + money(r.amount);
ctx.legendB.textContent = "จำนวนเงินวันนี้: " + money(r.adjusted);
ctx.bar.setAttribute("aria-label", "แถบแสดงจำนวนเงินในอดีต " + money(r.amount) + " ตลอด " + money(r.adjusted));
renderTable(ctx.breakBody, [
["จำนวนเงินในปีที่ผ่านมา", money(r.amount)],
["จำนวนเงินในเงินวันนี้ (ผลลัพธ์ของคุณ)", money(r.adjusted)],
["เพิ่มขึ้นเป็นดอลลาร์", money(rise)],
["เพิ่มขึ้นเป็นเปอร์เซ็นต์", r.amount === 0 ? "0.00%" : fmtPct(rise / r.amount * 100)],
["จำนวนเงินเดียวกันที่ 2% ต่อปี", money(r.amount * Math.pow(1.02, r.years))],
["จำนวนเงินเดียวกันที่ 5% ต่อปี", money(r.amount * Math.pow(1.05, r.years))]
]);
}
};
ENGINES["loan-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "amount_a", label: "จำนวนเงินกู้ A" }, { id: "rate_a", label: "อัตราเงินกู้ A" }, { id: "years_a", label: "ระยะเวลาเงินกู้ A" }, { id: "amount_b", label: "จำนวนเงินกู้ B" }, { id: "rate_b", label: "อัตราเงินกู้ B" }, { id: "years_b", label: "ระยะเวลาเงินกู้ B" }]);
if (!r.ok) return r;
if (r.values.years_a === 0 || r.values.years_b === 0) return { state: "zero", message: "ระยะเวลาเงินกู้ไม่สามารถเป็นศูนย์ปีได้" };
var pa = payMonthly(r.values.amount_a, r.values.rate_a, r.values.years_a * 12);
var pb = payMonthly(r.values.amount_b, r.values.rate_b, r.values.years_b * 12);
var ia = pa * r.values.years_a * 12 - r.values.amount_a;
var ib = pb * r.values.years_b * 12 - r.values.amount_b;
return { state: "ok", pa: pa, ia: ia, pb: pb, ib: ib, ta: pa * r.values.years_a * 12, tb: pb * r.values.years_b * 12 };
},
format: function (r) {
if (r.ia < r.ib) return "เงินกู้ A มีค่าใช้จ่าย " + money(r.ib - r.ia) + " น้อยกว่าในดอกเบี้ยรวม";
if (r.ib < r.ia) return "เงินกู้ A มีค่าใช้จ่าย " + money(r.ia - r.ib) + " ไมล์/ชม.";
return "เงินกู้ทั้งสองมีดอกเบี้ยรวมเท่ากัน";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "เงินกู้ A: " + money(r.pa) + " ต่อเดือน " + money(r.ia) + " ดอกเบี้ย เงินกู้ B: " + money(r.pb) + " ต่อเดือน " + money(r.ib) + " ดอกเบี้ย"
});
var cheaper = Math.min(r.ia, r.ib), dearer = Math.max(r.ia, r.ib);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "ดอกเบี้ยเงินกู้ที่ถูกกว่า: " + money(cheaper);
ctx.legendB.textContent = "ดอกเบี้ยเงินกู้ที่แพงที่สุด: " + money(dearer);
ctx.bar.setAttribute("aria-label", "แถบแสดงดอกเบี้ยรวมที่ถูกกว่า " + money(cheaper) + " เทียบกับที่แพงที่สุด " + money(dearer));
renderTable(ctx.breakBody, [
["ค่างวดรายเดือนเงินกู้ A", money(r.pa)],
["ดอกเบี้ยรวมเงินกู้ A", money(r.ia)],
["ยอดรวมที่จ่ายเงินกู้ A", money(r.ta)],
["ค่างวดรายเดือนเงินกู้ B", money(r.pb)],
["ดอกเบี้ยรวมเงินกู้ B", money(r.ib)],
["ยอดรวมที่จ่ายเงินกู้ B", money(r.tb)],
["ส่วนต่างในดอกเบี้ยรวม", money(Math.abs(r.ia - r.ib))]
]);
}
};
ENGINES["macro"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "calories", label: "แคลอรีรายวัน" },
{ id: "protein", label: "เปอร์เซ็นต์โปรตีน", max: 100 },
{ id: "carbs", label: "เปอร์เซ็นต์คาร์โบไฮเดรต", max: 100 },
{ id: "fat", label: "เปอร์เซ็นต์ไขมัน", max: 100 }]);
if (!r.ok) return r;
var sum = r.values.protein + r.values.carbs + r.values.fat;
if (sum !== 100) return { state: "invalid", message: "Protein, carbs and fat must add up to 100% \u2014 yours add up to " + fmtNum(sum, 2) + "%." };
var pr = roundHalfUp(r.values.calories * r.values.protein / 100 / 4, 0);
var ca = roundHalfUp(r.values.calories * r.values.carbs / 100 / 4, 0);
var fa = roundHalfUp(r.values.calories * r.values.fat / 100 / 9, 0);
return { state: "ok", calories: r.values.calories, protein: pr, carbs: ca, fat: fa };
},
format: function (r) { return "โปรตีน " + r.protein + " ก. คาร์โบไฮเดรต " + r.carbs + " ก. ไขมัน " + r.fat + " g"; },
render: function (ctx, r) {
var kcalP = r.protein * 4, kcalC = r.carbs * 4, kcalF = r.fat * 9, total = kcalP + kcalC + kcalF;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "โปรตีนให้ " + kcalP + " แคลอรี คาร์โบไฮเดรต " + kcalC + " และไขมัน " + kcalF + ", จากกรัมที่ปัดเศษแล้ว"
});
renderBar(ctx.bar, total > 0 ? kcalP / total * 100 : 0);
ctx.legendA.textContent = "แคลอรีโปรตีน: " + kcalP;
ctx.legendB.textContent = "แคลอรีคาร์โบไฮเดรตและไขมัน: " + (kcalC + kcalF);
ctx.bar.setAttribute("aria-label", "แถบแสดงแคลอรีโปรตีนจากยอดรวม");
renderTable(ctx.breakBody, [
["Protein", r.protein + " ก. (" + kcalP + " แคลอรี)"],
["Carbs", r.carbs + " ก. (" + kcalC + " แคลอรี)"],
["Fat", r.fat + " ก. (" + kcalF + " แคลอรี)"],
["ยอดรวมจากกรัมที่ปัดเศษแล้ว", total + " แคลอรี"]
]);
}
};
ENGINES["pace"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "distance", label: "Distance" }, { id: "time", label: "Time" }]);
if (!r.ok) return r;
if (r.values.distance === 0) return { state: "zero", message: "The distance cannot be zero \u2014 a pace over zero distance has no answer." };
var perKm = r.values.time / r.values.distance;
return { state: "ok", distance: r.values.distance, time: r.values.time, perKm: perKm, perMile: perKm * 1.60934 };
},
format: function (r) { return fmtPace(r.perKm) + " นาที/กม. " + fmtPace(r.perMile) + " นาที/ไมล์"; },
render: function (ctx, r) {
var hours = r.time / 60;
var kmh = hours > 0 ? r.distance / hours : 0;
var mph = kmh / 1.60934;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ความเร็ว " + fmtNum(kmh, 2) + " กม./ชม. (" + fmtNum(mph, 2) + " ต้องเป็นตัวเลข กรอกตัวเลขเท่านั้น ตัวอย่างเช่น 100" + fmtNum(r.distance, 2) + " กม. ใน " + fmtNum(r.time, 2) + " นาที"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, kmh / 20 * 100)));
ctx.legendA.textContent = "จังหวะต่อกม.: " + fmtPace(r.perKm) + " นาที/กม.";
ctx.legendB.textContent = "จังหวะต่อไมล์: " + fmtPace(r.perMile) + " นาที/ไมล์";
ctx.bar.setAttribute("aria-label", "แถบแสดงความเร็ว " + fmtNum(kmh, 2) + " กม./ชม. จาก 20 กม./ชม.");
renderTable(ctx.breakBody, [
["จังหวะต่อกิโลเมตร", fmtPace(r.perKm) + " นาที/กม."],
["จังหวะต่อไมล์", fmtPace(r.perMile) + " นาที/ไมล์"],
["Speed", fmtNum(kmh, 2) + " กม./ชม."],
["Speed", fmtNum(mph, 2) + " ไมล์/ชม.) ตลอด "],
["Distance", fmtNum(r.distance, 2) + " กม."],
["Time", fmtNum(r.time, 2) + " นาที"]
]);
}
};
ENGINES["pregnancy-due-date"] = {
compute: function (inputs) {
var raw = (inputs.lmp === null || inputs.lmp === undefined) ? "" : String(inputs.lmp).trim();
if (raw === "") return { state: "empty" };
var lmp = parseDate(raw);
if (!lmp) return { state: "invalid", message: "เลือกวันที่ถูกต้องสำหรับวันแรกของรอบเดือนสุดท้าย" };
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "invalid", message: "รอบเดือนสุดท้ายไม่สามารถเริ่มในอนาคตได้" };
var due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
var weeks = Math.floor((today.getTime() - lmp.getTime()) / (7 * 24 * 60 * 60 * 1000));
var trimester = weeks > 40 ? "เลยวันกำหนดคลอด" : weeks < 14 ? "First trimester (weeks 1\u201313)" : weeks < 28 ? "Second trimester (weeks 14\u201327)" : "Third trimester (weeks 28\u201340)";
return { state: "ok", lmp: lmp, due: due, weeks: weeks, trimester: trimester };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtDate(r.due),
sentenceText: "นั่นคือ 40 สัปดาห์จากวันแรกของรอบเดือนสุดท้าย คุณประมาณ " + r.weeks + " สัปดาห์ที่ตั้งครรภ์วันนี้"
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.weeks / 40 * 100)));
ctx.legendA.textContent = "สัปดาห์ที่ตั้งครรภ์: " + r.weeks;
ctx.legendB.textContent = "การตั้งครรภ์เต็มที่: 40 สัปดาห์";
ctx.bar.setAttribute("aria-label", "แถบแสดง " + r.weeks + " สัปดาห์จาก 40");
renderTable(ctx.breakBody, [
["วันกำหนดคลอดโดยประมาณ (ผลลัพธ์ของคุณ)", fmtDate(r.due)],
["สัปดาห์ของการตั้งครรภ์", r.weeks + " สัปดาห์"],
["Trimester", r.trimester],
["วันแรกของรอบเดือนสุดท้าย", fmtDate(r.lmp)]
]);
}
};
ENGINES["refinance-comparison"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "balance", label: "ยอดคงเหลือเงินกู้" }, { id: "current_rate", label: "อัตราปัจจุบัน" }, { id: "new_rate", label: "อัตราใหม่" }, { id: "years", label: "ระยะเวลาเงินกู้ใหม่" }, { id: "costs", label: "ค่าธรรมเนียมการรีไฟแนนซ์" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "ระยะเวลาเงินกู้ใหม่ไม่สามารถเป็นศูนย์ปีได้" };
var cp = payMonthly(r.values.balance, r.values.current_rate, r.values.years * 12);
var np = payMonthly(r.values.balance, r.values.new_rate, r.values.years * 12);
var s = cp - np;
return { state: "ok", balance: r.values.balance, years: r.values.years, costs: r.values.costs, oldPayment: cp, newPayment: np, saving: s, breakEven: s > 0 ? Math.ceil(r.values.costs / s) : null };
},
format: function (r) {
if (r.saving > 0) return "ประหยัด " + money(r.saving) + " ต่อเดือน";
if (r.saving < 0) return "ต้นทุน " + money(-r.saving) + " มากขึ้นในดอกเบี้ยรวม";
return "ไม่มีการเปลี่ยนแปลงในค่างวดรายเดือน";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "ค่างวดเก่า " + money(r.oldPayment) + ", ค่างวดใหม่ " + money(r.newPayment) + ". " +
(r.saving > 0 ? " " + money(r.costs) + " ค่าธรรมเนียมจ่ายคืนตัวเองใน " + r.breakEven + " เดือน ดอกเบี้ยเดือนแรก " :
r.saving < 0 ? "There is no break-even month \u2014 the new loan costs more every month." : "ค่างวดเท่ากัน")
});
renderBar(ctx.bar, r.saving > 0 && r.oldPayment > 0 ? r.saving / r.oldPayment * 100 : 0);
ctx.legendA.textContent = "เงินออมรายเดือน: " + money(Math.max(0, r.saving));
ctx.legendB.textContent = "ค่างวดรายเดือนเก่า: " + money(r.oldPayment);
ctx.bar.setAttribute("aria-label", "แถบแสดงเงินที่ประหยัดได้รายเดือน " + money(Math.max(0, r.saving)) + " เทียบกับค่างวดเก่า " + money(r.oldPayment));
renderTable(ctx.breakBody, [
["ค่างวดรายเดือนเก่า", money(r.oldPayment)],
["ค่างวดรายเดือนใหม่", money(r.newPayment)],
["เงินออมรายเดือน (ผลลัพธ์ของคุณ)", money(r.saving)],
["ค่าธรรมเนียมการรีไฟแนนซ์", money(r.costs)],
["เดือนคุ้มทุน", r.breakEven !== null ? r.breakEven + " เดือน" : "ไม่มีเดือนคุ้มทุน"],
["เงินที่ประหยัดได้ตลอดระยะเวลาเต็ม (หลังค่าธรรมเนียม)", money(r.saving * r.years * 12 - r.costs)]
]);
}
};
ENGINES["rent-vs-buy"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "rent", label: "ค่าเช่ารายเดือน" }, { id: "price", label: "ราคาบ้าน" }, { id: "deposit", label: "Deposit" }, { id: "rate", label: "อัตราสินเชื่อบ้าน" }, { id: "years", label: "ปีที่เปรียบเทียบ" }]);
if (!r.ok) return r;
if (r.values.years === 0) return { state: "zero", message: "จำนวนปีไม่สามารถเป็นศูนย์ได้" };
if (r.values.deposit > r.values.price) return { state: "invalid", message: "เงินดาวน์ไม่สามารถมากกว่าราคาบ้านได้" };
var loan = r.values.price - r.values.deposit;
var mp = payMonthly(loan, r.values.rate, 360);
var buy = r.values.deposit + mp * 12 * r.values.years;
var rentT = r.values.rent * 12 * r.values.years;
var be = r.values.rent > mp ? r.values.deposit / (12 * (r.values.rent - mp)) : null;
return { state: "ok", rent: r.values.rent, price: r.values.price, deposit: r.values.deposit, rate: r.values.rate, years: r.values.years, payment: mp, buying: buy, renting: rentT, breakEven: be };
},
format: function (r) {
if (r.buying < r.renting) return "การซื้อถูกกว่า " + money(r.renting - r.buying);
if (r.renting < r.buying) return "การเช่าถูกกว่า " + money(r.buying - r.renting);
return "ทั้งสองมีค่าใช้จ่ายเท่ากัน";
},
render: function (ctx, r) {
var cheaper = Math.min(r.buying, r.renting), dearer = Math.max(r.buying, r.renting);
var verdict = this.format(r);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "ค่าใช้จ่ายในการซื้อ " + money(r.buying) + " ชั่วโมงล่วงเวลาที่ " + r.years + " ปี การเช่าเสียค่าใช้จ่าย " + money(r.renting) + ". " +
(r.breakEven !== null ? "ยอดรวมทั้งสองเท่ากันหลังจากประมาณ " + fmtNum(r.breakEven, 2) + " ปี" : "ค่าเช่าต่ำกว่าค่างวดสินเชื่อบ้านรายเดือน ดังนั้นยอดรวมทั้งสองจึงไม่เท่ากันเลย")
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "ยอดรวมของทางเลือกที่ถูกกว่า: " + money(cheaper);
ctx.legendB.textContent = "ยอดรวมของทางเลือกที่แพงที่สุด: " + money(dearer);
ctx.bar.setAttribute("aria-label", "แถบแสดงยอดรวมที่ถูกกว่า " + money(cheaper) + " เทียบกับยอดรวมที่แพงที่สุด " + money(dearer));
renderTable(ctx.breakBody, [
["ค่างวดรายเดือนสินเชื่อบ้าน (ระยะเวลา 30 ปี)", money(r.payment)],
["ค่าใช้จ่ายรวมของการซื้อตลอด " + r.years + " ปี", money(r.buying)],
["ค่าใช้จ่ายรวมของการเช่าตลอด " + r.years + " ปี", money(r.renting)],
["Difference", money(Math.abs(r.buying - r.renting))],
["ปีคุ้มทุน", r.breakEven !== null ? "ประมาณ " + fmtNum(r.breakEven, 2) + " ปี" : "No break-even year \u2014 the rent is below the mortgage payment"]
]);
}
};
ENGINES["tip-tax-discount"] = {
compute: function (inputs) {
var r = readAll(inputs, [
{ id: "price", label: "Price" },
{ id: "discount", label: "เปอร์เซ็นต์ส่วนลด", max: 100 },
{ id: "tax", label: "เปอร์เซ็นต์ภาษี", max: 100 },
{ id: "tip", label: "เปอร์เซ็นต์ทิป", max: 100 }]);
if (!r.ok) return r;
var discd = r.values.price * (1 - r.values.discount / 100);
var taxAmt = discd * r.values.tax / 100;
var sub = discd + taxAmt;
var tipAmt = sub * r.values.tip / 100;
return { state: "ok", price: r.values.price, discount: r.values.discount, discountAmount: r.values.price - discd, discounted: discd, taxAmount: taxAmt, tipAmount: tipAmt, total: sub + tipAmt };
},
format: function (r) { return money(r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: money(r.total),
sentenceText: "หลัง " + money(r.discountAmount) + " ส่วนลด " + money(r.taxAmount) + " การทดสอบผ่าน" + money(r.tipAmount) + " ถึง " + money(r.total) + "."
});
renderBar(ctx.bar, r.price > 0 ? Math.max(0, Math.min(100, r.total / r.price * 100)) : 0);
ctx.legendA.textContent = "ยอดรวมสุดท้าย: " + money(r.total);
ctx.legendB.textContent = "ราคาก่อนส่วนลด: " + money(r.price);
ctx.bar.setAttribute("aria-label", "แถบแสดงยอดรวมสุดท้าย " + money(r.total) + " เทียบกับราคาเริ่มต้น " + money(r.price));
renderTable(ctx.breakBody, [
["ราคาก่อนส่วนลด", money(r.price)],
["ส่วนลด (" + fmtNum(r.discount, 2) + "%)", "\u2212" + money(r.discountAmount)],
["ราคาหลังส่วนลด", money(r.discounted)],
["Tax", money(r.taxAmount)],
["Tip", money(r.tipAmount)],
["ยอดรวมสุดท้าย (ผลลัพธ์ของคุณ)", money(r.total)]
]);
}
};
ENGINES["unit-converter"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "value", label: "Value" }]);
if (!r.ok) return r;
var cat = String(inputs.category || "");
var from = String(inputs.from || ""), to = String(inputs.to || "");
if (cat !== "temperature" && !(cat in UNIT_FACTORS)) return { state: "invalid", message: "เลือกสิ่งที่คุณกำลังแปลง: ความยาว น้ำหนัก ปริมาตร อุณหภูมิ พื้นที่ หรือความเร็ว" };
if (cat === "temperature") {
if (["\u00B0C", "\u00B0F", "K"].indexOf(from) === -1 || ["\u00B0C", "\u00B0F", "K"].indexOf(to) === -1) return { state: "invalid", message: "เลือกหน่วยอุณหภูมิ: เซลเซียส ฟาเรนไฮต์ หรือเคลวิน" };
var c;
if (from === "\u00B0C") c = r.values.value;
else if (from === "\u00B0F") c = (r.values.value - 32) * 5 / 9;
else c = r.values.value - 273.15;
var out;
if (to === "\u00B0C") out = c;
else if (to === "\u00B0F") out = c * 9 / 5 + 32;
else out = c + 273.15;
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: out, factor: null };
}
var factors = UNIT_FACTORS[cat];
if (!(from in factors) || !(to in factors)) return { state: "invalid", message: "เลือกหน่วยต้นทางและหน่วยปลายทางสำหรับ " + cat + "." };
return { state: "ok", value: r.values.value, category: cat, from: from, to: to, converted: r.values.value * factors[from] / factors[to], factor: factors[from] / factors[to] };
},
format: function (r) { return fmtNum(r.converted, 4) + " " + r.to; },
render: function (ctx, r) {
var rev = convertOneUnit(1, r.to, r.from, r.category);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.converted, 4) + " " + r.to,
sentenceText: fmtNum(r.value, 2) + " " + r.from + " คือ " + fmtNum(r.converted, 4) + " " + r.to + " ส่วนกลับคือ 1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from + "."
});
var share = r.value !== 0 ? Math.abs(r.converted / r.value) * 100 : 0;
renderBar(ctx.bar, Math.max(0, Math.min(100, share)));
ctx.legendA.textContent = "แปลงแล้ว: " + fmtNum(r.converted, 4) + " " + r.to;
ctx.legendB.textContent = "ต้นฉบับ: " + fmtNum(r.value, 2) + " " + r.from;
ctx.bar.setAttribute("aria-label", "แถบแสดงค่าที่แปลงแล้ว " + fmtNum(r.converted, 4) + " " + r.to);
var rows = [["ค่าที่แปลงแล้ว (ผลลัพธ์ของคุณ)", fmtNum(r.converted, 4) + " " + r.to]];
if (r.factor !== null) rows.push(["ตัวคูณการแปลง", "1 " + r.from + " = " + fmtNum(r.factor, 4) + " " + r.to]);
rows.push(["การแปลงกลับ", "1 " + r.to + " = " + fmtNum(rev, 4) + " " + r.from]);
renderTable(ctx.breakBody, rows);
},
init: function (ctx) {
var catEl = ctx.inputs.category, fromEl = ctx.inputs.from, toEl = ctx.inputs.to;
if (!catEl || !fromEl || !toEl) return;
var fill = function (sel, units, keep) {
while (sel.firstChild) sel.removeChild(sel.firstChild);
units.forEach(function (u) {
var o = document.createElement("option");
o.value = u[0]; o.textContent = u[1];
sel.appendChild(o);
});
var ok = false;
units.forEach(function (u) { if (u[0] === keep) ok = true; });
sel.value = ok ? keep : units[0][0];
};
var sync = function () {
var units = UNIT_OPTIONS[catEl.value] || UNIT_OPTIONS.length;
fill(fromEl, units, fromEl.value);
fill(toEl, units, toEl.value);
};
catEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
sync();
}
};
ENGINES["unit-price"] = {
compute: function (inputs) {
var r = readAll(inputs, [{ id: "price_a", label: "ราคาแพ็ก A" }, { id: "size_a", label: "ขนาดแพ็ก A" }, { id: "price_b", label: "ราคาแพ็ก B" }, { id: "size_b", label: "ขนาดแพ็ก B" }]);
if (!r.ok) return r;
if (r.values.size_a === 0 || r.values.size_b === 0) return { state: "zero", message: "A pack size cannot be zero \u2014 the sum divides by the size. Type a size above zero." };
return { state: "ok", ua: r.values.price_a / r.values.size_a, ub: r.values.price_b / r.values.size_b };
},
format: function (r) {
if (r.ua < r.ub) return "แพ็ก A คุ้มค่ากว่า";
if (r.ub < r.ua) return "แพ็ก B คุ้มค่ากว่า";
return "แพ็กทั้งสองมีราคาเท่ากัน";
},
render: function (ctx, r) {
var verdict = this.format(r);
var detail = r.ua < r.ub ? "แพ็ก A ประหยัด $" + fmtNum(r.ub - r.ua, 4) + " ต่อหน่วย " :
r.ub < r.ua ? "แพ็ก B ประหยัด $" + fmtNum(r.ua - r.ub, 4) + " ต่อหน่วย " : "แพ็กทั้งสองมีราคาต่อหน่วยเท่ากัน";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: verdict,
sentenceText: "แพ็ก A: $" + fmtNum(r.ua, 4) + " บวก " + fmtNum(r.ub, 4) + " ต่อหน่วย แพ็ก B: $" + detail
});
var cheaper = Math.min(r.ua, r.ub), dearer = Math.max(r.ua, r.ub);
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "แพ็กที่ถูกกว่า: $" + fmtNum(cheaper, 4) + " ต่อหน่วย";
ctx.legendB.textContent = "แพ็กที่แพงที่สุด: $" + fmtNum(dearer, 4) + " ต่อหน่วย";
ctx.bar.setAttribute("aria-label", "แถบแสดงราคาต่อหน่วยที่ถูกกว่าเทียบกับที่แพงที่สุด");
renderTable(ctx.breakBody, [
["ราคาต่อหน่วยแพ็ก A", "$" + fmtNum(r.ua, 4) + " ต่อหน่วย"],
["ราคาต่อหน่วยแพ็ก B", "$" + fmtNum(r.ub, 4) + " ต่อหน่วย"],
["ส่วนต่างต่อหน่วย", "$" + fmtNum(Math.abs(r.ua - r.ub), 4)],
["คุ้มค่ากว่า (ผลลัพธ์ของคุณ)", verdict]
]);
}
};
