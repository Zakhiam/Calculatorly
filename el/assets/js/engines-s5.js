ENGINES["take-home-pay-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("NZD", r.value) + " τον χρόνο (" + fmtMoney("NZD", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("NZD", r.salary) + " μετά από φόρος εισοδήματος και το εισφορά ACC εργαζομένων."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Φόρος εισοδήματος και ACC εισφορά αφαιρείται: " + fmtMoney("NZD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("NZD", r.value) + " από το μισθός " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("NZD", r.salary)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("NZD", r.tax)],
["Εισφορά ACC εργαζομένων", "\u2212" + fmtMoney("NZD", r.acc)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("NZD", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("NZD", r.monthly)]
]);
}
};

ENGINES["income-tax-nz"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("NZD", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("NZD", r.salary) +
", υπολογίστηκε έξω με όχι εκπτώσεις διεκδικήθηκε. ACC εισφορά δεν περιλαμβάνεται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("NZD", r.value);
ctx.legendB.textContent = "Χαμηλότερος επιτόκιο: 10.5% σε NZ$15,600";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("NZD", r.value) + " από το μισθός " + fmtMoney("NZD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("NZD", r.salary)],
["Χαμηλότερος φορολογικός συντελεστής", "10.5% σε NZ$15,600"],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("NZD", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("NZD", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("EUR", r.value) + " τον χρόνο (" + fmtMoney("EUR", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("EUR", r.salary) + " μετά από φόρος εισοδήματος, γενική κοινωνική εισφορά και PRSI."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Φόρος εισοδήματος, USC και PRSI αφαιρείται: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("EUR", r.value) + " από το μισθός " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("EUR", r.salary)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("EUR", r.tax)],
["Γενική κοινωνική εισφορά (USC)", "\u2212" + fmtMoney("EUR", r.usc)],
["PRSI", "\u2212" + fmtMoney("EUR", r.prsi)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("EUR", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-ie"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("EUR", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("EUR", r.salary) +
", υπολογίστηκε έξω με το τυπικός φόρος πιστωτικές μονάδες. Γενική κοινωνική εισφορά και PRSI δεν περιλαμβάνονται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Φόρος πιστωτικές μονάδες: €4,000.00";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("EUR", r.value) + " από το μισθός " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("EUR", r.salary)],
["Φόρος πιστωτικές μονάδες", "€4,000.00"],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("EUR", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("EUR", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("EUR", r.value) + " τον χρόνο (" + fmtMoney("EUR", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("EUR", r.salary) + " μετά από φόρος εισοδήματος, εισφορά αλληλεγγύης και κοινωνική ασφάλιση, σε φόρος τάξη I."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Φόρος εισοδήματος, surcharge και κοινωνική ασφάλιση αφαιρείται: " + fmtMoney("EUR", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("EUR", r.value) + " από το μισθός " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("EUR", r.salary)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("EUR", r.tax)],
["Εισφορά αλληλεγγύης", "\u2212" + fmtMoney("EUR", r.soli)],
["Κοινωνική ασφάλιση", "\u2212" + fmtMoney("EUR", r.soc.total)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("EUR", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("EUR", r.monthly)]
]);
}
};

ENGINES["income-tax-de"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("EUR", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("EUR", r.salary) +
", υπολογίστηκε έξω μετά από βασικός επίδομα και το εργασία-έξοδα επίδομα. Κοινωνική ασφάλιση και το εισφορά αλληλεγγύης δεν περιλαμβάνονται."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("EUR", r.value);
ctx.legendB.textContent = "Αφορολόγητο επίδομα: €12,348";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("EUR", r.value) + " από το μισθός " + fmtMoney("EUR", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("EUR", r.salary)],
["Βασικός επίδομα (Grundfreibetrag)", "€12,348"],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("EUR", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("EUR", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};

ENGINES["take-home-pay-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Ο καθαρός μισθός σας είναι " + fmtMoney("SGD", r.value) + " τον χρόνο (" + fmtMoney("SGD", r.monthly) +
" τον μήνα) από μισθός του " + fmtMoney("SGD", r.salary) + " μετά από σας εισφορά CPF και φόρος εισοδήματος."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Καθαρός μισθός: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "CPF και φόρος εισοδήματος αφαιρείται: " + fmtMoney("SGD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει καθαρός μισθός " + fmtMoney("SGD", r.value) + " από το μισθός " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("SGD", r.salary)],
["Εισφορά CPF", "\u2212" + fmtMoney("SGD", r.cpf)],
["Φόρος εισοδήματος", "\u2212" + fmtMoney("SGD", r.tax)],
["Καθαρός μισθός τον χρόνο (το αποτέλεσμά σας)", fmtMoney("SGD", r.value)],
["Καθαρός μισθός τον μήνα", fmtMoney("SGD", r.monthly)]
]);
}
};

ENGINES["income-tax-sg"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Ετησίως μισθός", min: 0 }],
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
sentenceText: "Το εισόδημά σας φόρος είναι " + fmtMoney("SGD", r.value) + " τον χρόνο σε μισθός του " + fmtMoney("SGD", r.salary) +
", υπολογίζεται από τα δικά σας φορολογητέο εισόδημα (μισθός λιγότερο CPF). Όχι άλλο reliefs είναι διεκδικήθηκε."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Φόρος εισοδήματος: " + fmtMoney("SGD", r.value);
ctx.legendB.textContent = "Αφορολόγητο κλίμακα: 0% σε S$20,000";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει φόρος εισοδήματος " + fmtMoney("SGD", r.value) + " από το μισθός " + fmtMoney("SGD", r.salary));
renderTable(ctx.breakBody, [
["Μικτός μισθός", fmtMoney("SGD", r.salary)],
["Πρώτος κλίμακα (0%)", "S$20,000"],
["Φόρος εισοδήματος (το αποτέλεσμά σας)", fmtMoney("SGD", r.value)],
["Φόρος εισοδήματος τον μήνα", fmtMoney("SGD", r.monthly)],
["Effective φορολογικός συντελεστής", fmtPct(r.eff)]
]);
}
};
