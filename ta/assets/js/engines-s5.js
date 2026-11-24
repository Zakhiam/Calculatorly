ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = nzTax(salary);
var acc = nzAcc(salary);
var take = cents(salary - tax - acc);
return { state: "ok", value: take, salary: salary, tax: tax, acc: acc, monthly: take / 12 };
},
format: function (r) { return fmtMoney("NZD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("NZD", r.value),
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("NZD", r.value) + " ஆண்டு (" + fmtMoney("NZD", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("NZD", r.salary) + " வருமான வரி மற்றும் ACC வருமானம் ஈட்டுபவர் வரிக்குப் பிறகு."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "வருமான வரி மற்றும் ACC வரி எடுக்கப்பட்டது: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("NZD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("NZD", r.salary)],
["வருமான வரி", "\u2212" + fmtMoney("NZD", r.tax)],
["ACC வருமானம் ஈட்டுபவர் வரி", "\u2212" + fmtMoney("NZD", r.acc)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("NZD", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = nzTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("NZD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("NZD", r.value),
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("NZD", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("NZD", r.salary) +
", எந்த கழிவுகளும் கோரப்படாமல் கணக்கிடப்பட்டது. ACC வரி சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "குறைந்தபட்ச விகிதம்: NZ$15,600-க்கு 10.5%";
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("NZD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("NZD", r.salary)],
["குறைந்தபட்ச வரி விகிதம்", "NZ$15,600-க்கு 10.5%"],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("NZD", r.value)],
["மாதம் வருமான வரி", fmtMoney("NZD", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = ieTax(salary);
var usc = ieUsc(salary);
var prsi = iePrsi(salary);
var take = cents(salary - tax - usc - prsi);
return { state: "ok", value: take, salary: salary, tax: tax, usc: usc, prsi: prsi, monthly: take / 12 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("EUR", r.value) + " ஆண்டு (" + fmtMoney("EUR", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary) + " வருமான வரி, Universal Social Charge மற்றும் PRSI-க்குப் பிறகு."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "வருமான வரி, USC மற்றும் PRSI எடுக்கப்பட்டது: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("EUR", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("EUR", r.salary)],
["வருமான வரி", "\u2212" + fmtMoney("EUR", r.tax)],
["Universal Social Charge (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("EUR", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = ieTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("EUR", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("EUR", r.salary) +
", நிலையான வரி கிரெடிட்டுகளுடன் கணக்கிடப்பட்டது. Universal Social Charge மற்றும் PRSI சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "வரி கிரெடிட்டுகள்: €4,000.00";
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("EUR", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("EUR", r.salary)],
["வரி கிரெடிட்டுகள்", "€4,000.00"],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("EUR", r.value)],
["மாதம் வருமான வரி", fmtMoney("EUR", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = deIncomeTax(salary);
var soli = deSoli(tax);
var soc = deSocial(salary);
var take = cents(salary - tax - soli - soc.total);
return { state: "ok", value: take, salary: salary, tax: tax, soli: soli, soc: soc, monthly: take / 12 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("EUR", r.value) + " ஆண்டு (" + fmtMoney("EUR", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary) + " வருமான வரி, ஒற்றுமை கூடுதல் கட்டணம் மற்றும் சமூக காப்பீட்டிற்குப் பிறகு, வரி வகுப்பு I-இல்."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "வருமான வரி, கூடுதல் கட்டணம் மற்றும் சமூக காப்பீடு எடுக்கப்பட்டது: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("EUR", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("EUR", r.salary)],
["வருமான வரி", "\u2212" + fmtMoney("EUR", r.tax)],
["ஒற்றுமை கூடுதல் கட்டணம்", "\u2212" + fmtMoney("EUR", r.soli)],
["சமூக காப்பீடு", "\u2212" + fmtMoney("EUR", r.soc.total)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("EUR", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = deIncomeTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("EUR", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("EUR", r.value),
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("EUR", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("EUR", r.salary) +
", அடிப்படை ஒதுக்கீடு மற்றும் வேலைச் செலவு ஒதுக்கீட்டிற்குப் பிறகு கணக்கிடப்பட்டது. சமூக காப்பீடு மற்றும் ஒற்றுமை கூடுதல் கட்டணம் சேர்க்கப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "வரி இல்லாத ஒதுக்கீடு: €12,348";
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("EUR", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("EUR", r.salary)],
["அடிப்படை ஒதுக்கீடு (Grundfreibetrag)", "€12,348"],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("EUR", r.value)],
["மாதம் வருமான வரி", fmtMoney("EUR", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the take-home pay appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var cpf = sgCpf(salary);
var tax = sgTax(salary);
var take = cents(salary - cpf - tax);
return { state: "ok", value: take, salary: salary, cpf: cpf, tax: tax, monthly: take / 12 };
},
format: function (r) { return fmtMoney("SGD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("SGD", r.value),
sentenceText: "உங்கள் கைக்கு வரும் சம்பளம் " + fmtMoney("SGD", r.value) + " ஆண்டு (" + fmtMoney("SGD", r.monthly) +
" மாதம்) சம்பளத்திலிருந்து " + fmtMoney("SGD", r.salary) + " உங்கள் CPF பங்களிப்பு மற்றும் வருமான வரிக்குப் பிறகு."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "கைக்கு வரும் சம்பளம்: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF மற்றும் வருமான வரி எடுக்கப்பட்டது: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "கைக்கு வரும் சம்பளத்தைக் காட்டும் பட்டை " + fmtMoney("SGD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("SGD", r.salary)],
["CPF பங்களிப்பு", "\u2212" + fmtMoney("SGD", r.cpf)],
["வருமான வரி", "\u2212" + fmtMoney("SGD", r.tax)],
["ஆண்டு கைக்கு வரும் சம்பளம் (உங்கள் முடிவு)", fmtMoney("SGD", r.value)],
["மாதம் கைக்கு வரும் சம்பளம்", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "ஆண்டு சம்பளம்", min: 0 }],
"Type the yearly salary and the income tax appears here \u2014 no button to press.");
if (!g.ok) return g;
var salary = g.values.salary;
var tax = sgTax(salary);
return { state: "ok", value: tax, salary: salary, monthly: tax / 12, eff: salary > 0 ? tax / salary * 100 : 0 };
},
format: function (r) { return fmtMoney("SGD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("SGD", r.value),
sentenceText: "உங்கள் வருமான வரி " + fmtMoney("SGD", r.value) + " ஆண்டு சம்பளத்தில் " + fmtMoney("SGD", r.salary) +
", உங்கள் வரி விதிக்கக்கூடிய வருமானத்தில் (சம்பளம் கழித்தல் CPF) கணக்கிடப்பட்டது. வேறு எந்த நிவாரணங்களும் கோரப்படவில்லை."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "வருமான வரி: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "வரி இல்லாத அடுக்கு: S$20,000-க்கு 0%";
ctx.bar.setAttribute("aria-label", "வருமான வரியைக் காட்டும் பட்டை " + fmtMoney("SGD", r.value) + " சம்பளத்திலிருந்து " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["மொத்த சம்பளம்", fmtMoney("SGD", r.salary)],
["முதல் அடுக்கு (0%)", "S$20,000"],
["வருமான வரி (உங்கள் முடிவு)", fmtMoney("SGD", r.value)],
["மாதம் வருமான வரி", fmtMoney("SGD", r.monthly)],
["பயனுள்ள வரி விகிதம்", fmtPct(r.eff)]
]);
}
};
