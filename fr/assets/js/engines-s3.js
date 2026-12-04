ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La date de début est postérieure à la date de fin." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + ((r.business === 0 || r.business === 1) ? " jour ouvré" : " jours ouvrés"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De " + fmtDate(r.start) + " à " + fmtDate(r.end) + " il y a " + r.total + " jours au total, " + r.weekend + " d'entre eux des jours de week-end, il reste " + r.business + " jours ouvrés."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Jours ouvrés : " + r.business;
ctx.legendB.textContent = "Jours de week-end : " + r.weekend;
ctx.bar.setAttribute("aria-label", "Barre montrant les jours ouvrés sur le nombre total de jours");
renderTable(ctx.breakBody, [
["Date de début", fmtDate(r.start)],
["Date de fin", fmtDate(r.end)],
["Jours totaux (les deux extrémités comptées)", "" + r.total],
["Jours de week-end", "" + r.weekend],
["Jours ouvrés (votre résultat)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Les longueurs doivent être supérieures à zéro." }],
["width", { min: 0, rangeMsg: "Les longueurs doivent être supérieures à zéro." }],
["depth", { min: 0, rangeMsg: "Les longueurs doivent être supérieures à zéro." }],
["waste", { min: 0, max: 100, rangeMsg: "Le gaspillage doit être entre 0 % et 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Les longueurs doivent être supérieures à zéro." };
var vol = v.length * v.width * v.depth;
var withWaste = vol * (1 + v.waste / 100);
return { state: "ok", vol: vol, withWaste: withWaste,
bags: Math.ceil(withWaste / 0.0125 - 1e-9), weight: withWaste * 2400 };
},
format: function (r) { return fmtNum(r.withWaste, 2) + " m³"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "La dalle nécessite " + fmtNum(r.withWaste, 2) + " m³ de béton avec le gaspillage inclus, soit " + r.bags + " sacs de 25 kg et pèse " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volume à commander : " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume sans gaspillage : " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Barre montrant le volume à commander sur 5 mètres cubes");
renderTable(ctx.breakBody, [
["Volume sans gaspillage", fmtNum(r.vol, 2) + " m³"],
["Volume avec gaspillage (votre résultat)", fmtNum(r.withWaste, 2) + " m³"],
["Sacs de 25 kg nécessaires", "" + r.bags],
["Poids du béton", fmtNum(r.weight, 2) + " kg"]
]);
}
};
ENGINES["countdown"] = {
compute: function (vals) {
var t = dateField(vals, "target");
if (!t.ok) return t;
var target = t.value;
var fromRaw = vals.from == null ? "" : String(vals.from).trim();
var from, fromMidnight;
if (fromRaw === "") {
var now = new Date();
from = now;
fromMidnight = false;
} else {
var f = parseDate(fromRaw);
if (!f) return { ok: false, state: "invalid", message: "Cette date n'est pas valide. Utilisez le sélecteur de date." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "La date cible est dans le passé." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " " + pluralWord(r.days, "jour", "jours") + ", " + r.hours + " " + pluralWord(r.hours, "heure", "heures") + ", " + r.minutes + " " + pluralWord(r.minutes, "minute", "minutes") + ", " + r.seconds + " " + pluralWord(r.seconds, "seconde", "secondes");
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Jusqu'à " + fmtDate(r.target) + " il y a " + r.days + " jours, " + r.hours + " heures, " + r.minutes + " minutes et " + r.seconds + " secondes restantes. Actualisez la page pour mettre à jour le compte."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Jours restants : " + r.days;
ctx.legendB.textContent = "Date cible : " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Barre montrant les jours restants sur une année");
renderTable(ctx.breakBody, [
["Date cible", fmtDate(r.target)],
["Jours restants", "" + r.days],
["Semaines restantes", fmtNum(r.days / 7, 2)],
["Heures restantes au total", fmtNum(r.days * 24 + r.hours, 0)],
["Temps restant (votre résultat)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Les taux doivent être entre 0 % et 100 %." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Les taux doivent être entre 0 % et 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "La durée doit être entre 1 et 50 ans." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var fPay = loanPayment(v.loan, v.fixed_rate / 100, months);
var vPay = loanPayment(v.loan, v.variable_rate / 100, months);
return { state: "ok", loan: v.loan, months: months,
fixedPay: fPay, varPay: vPay,
fixedTotal: fPay * months, varTotal: vPay * months };
},
format: function (r) {
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Les deux prêts coûtent le même montant : $" + fmtNum(r.fixedTotal, 2) + " au total.";
if (r.fixedTotal < r.varTotal) return "Le fixe est moins cher de $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "Le variable est moins cher de $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Coûts fixes " + fmtMoney("USD", r.fixedTotal) + " au total et les coûts variables " + fmtMoney("USD", r.varTotal) + " au total sur " + r.months + " mois, si le taux variable ne bouge jamais."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total fixe : " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Total variable : " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Barre montrant le total le moins cher sur le total le plus cher");
renderTable(ctx.breakBody, [
["Paiement mensuel fixe", fmtMoney("USD", r.fixedPay)],
["Paiement mensuel variable", fmtMoney("USD", r.varPay)],
["Coût total fixe", fmtMoney("USD", r.fixedTotal)],
["Coût total variable", fmtMoney("USD", r.varTotal)],
["Différence (votre résultat)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["costs", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["hours", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " de l'heure"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pour couvrir " + fmtMoney("USD", r.total) + " sur " + fmtNum(r.hours, 2) + " heures facturables, facturez " + fmtMoney("USD", r.rate) + " de l'heure."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Revenu cible : " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Coûts d'entreprise : " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Barre montrant le revenu cible sur le total annuel à couvrir");
renderTable(ctx.breakBody, [
["Revenu annuel cible", fmtMoney("USD", r.salary)],
["Coûts d'entreprise annuels", fmtMoney("USD", r.costs)],
["Total annuel à couvrir", fmtMoney("USD", r.total)],
["Heures facturables", fmtNum(r.hours, 2)],
["Taux horaire (votre résultat)", fmtMoney("USD", r.rate) + " de l'heure"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["rate", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "La date de paiement est antérieure à la date d'échéance, aucun intérêt de retard n'est donc dû." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " facture à " + fmtNum(r.rate, 2) + "% par an, payés " + r.days + " jours de retard, doit " + fmtMoney("USD", r.interest) + " d'intérêts."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Jours de retard : " + r.days;
ctx.legendB.textContent = "Intérêts : " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barre montrant les jours de retard sur une année");
renderTable(ctx.breakBody, [
["Montant de la facture", fmtMoney("USD", r.amount)],
["Taux d'intérêt annuel", fmtNum(r.rate, 2) + "%"],
["Jours de retard", "" + r.days],
["Intérêts dus (votre résultat)", fmtMoney("USD", r.interest)],
["Total à payer (facture + intérêts)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["a_bonus", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["a_benefits", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["b_salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["b_bonus", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["b_benefits", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Les deux offres sont égales : $" + fmtNum(r.aTotal, 2) + " chacune.";
if (r.aTotal > r.bTotal) return "L'offre A est meilleure de $" + fmtNum(r.aTotal - r.bTotal, 2);
return "L'offre B est meilleure de $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "L'offre A vaut $" + fmtNum(r.aTotal, 2) + " par an et l'offre B vaut $" + fmtNum(r.bTotal, 2) + " par an."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Total de l'offre A : $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Total de l'offre B : $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant la meilleure offre sur les deux totaux");
renderTable(ctx.breakBody, [
["Offre A : salaire", fmtMoney("USD", r.a.a_salary)],
["Offre A : prime + avantages", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Total de l'offre A (votre résultat)", fmtMoney("USD", r.aTotal)],
["Offre B : salaire", fmtMoney("USD", r.b.b_salary)],
["Offre B : prime + avantages", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Total de l'offre B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["rate", { min: 0, max: 100, rangeMsg: "Les taux doivent être entre 0 % et 100 %." }],
["term", { min: 1, max: 50, rangeMsg: "La durée doit être entre 1 et 50 ans." }],
["extra", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
var months = Math.round(v.term * 12);
var basePay = loanPayment(v.loan, v.rate / 100, months);
var base = simLoan(v.loan, v.rate / 100, basePay);
var over = simLoan(v.loan, v.rate / 100, basePay + v.extra);
return { state: "ok", loan: v.loan, rate: v.rate, term: v.term, extra: v.extra,
basePay: basePay, baseMonths: base.months, baseInterest: base.interest,
newMonths: over.months, newInterest: over.interest,
saved: base.interest - over.interest, monthsSaved: base.months - over.months };
},
format: function (r) { return fmtMoney("USD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "En payant " + fmtMoney("USD", r.extra) + " de plus par mois économisent " + fmtMoney("USD", r.saved) + " d'intérêts et termine le prêt " + r.monthsSaved + " mois plus tôt."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Intérêts économisés : " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Intérêts sans paiements supplémentaires : " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts économisés sur les intérêts sans paiements supplémentaires");
renderTable(ctx.breakBody, [
["Paiement mensuel normal", fmtMoney("USD", r.basePay)],
["Mois sans paiements supplémentaires", "" + r.baseMonths],
["Intérêts sans paiements supplémentaires", fmtMoney("USD", r.baseInterest)],
["Mois avec paiements supplémentaires", "" + r.newMonths],
["Intérêts avec paiements supplémentaires", fmtMoney("USD", r.newInterest)],
["Intérêts économisés (votre résultat)", fmtMoney("USD", r.saved)],
["Mois économisés", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["hours", { min: 0, max: 168, rangeMsg: "Les heures par semaine doivent être entre 0 et 168." }]]);
if (!n.ok) return n;
var v = n.values;
var country = vals.country || "us";
var otHours, pay;
if (country === "au") {
otHours = Math.max(0, v.hours - 38);
pay = Math.min(otHours, 2) * 1.5 * v.rate + Math.max(0, otHours - 2) * 2 * v.rate;
} else {
otHours = Math.max(0, v.hours - 40);
pay = otHours * 1.5 * v.rate;
}
return { state: "ok", country: country, rate: v.rate, hours: v.hours,
otHours: otHours, pay: pay, ordinary: Math.min(v.hours, country === "au" ? 38 : 40) };
},
format: function (r) { return fmtMoney("USD", r.pay); },
render: function (ctx, r) {
var otRate = 1.5 * r.rate;
var sent;
if (r.country === "au") {
var first2 = Math.min(r.otHours, 2), rest = Math.max(0, r.otHours - 2);
if (rest > 0) {
sent = "En Australie, " + fmtNum(r.otHours, 2) + " heures supplémentaires paient " + fmtMoney("USD", r.pay) + ": le premier " + fmtNum(first2, 2) + " heures à " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") et l'autre " + fmtNum(rest, 2) + " heures à " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "En Australie, " + fmtNum(r.otHours, 2) + " heures supplémentaires à " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") paient " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Aux États-Unis, " + fmtNum(r.otHours, 2) + " heures supplémentaires à " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") paient " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Heures supplémentaires : " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Heures ordinaires : " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les heures supplémentaires sur les heures travaillées");
renderTable(ctx.breakBody, [
["Taux horaire", fmtMoney("USD", r.rate)],
["Taux des heures supplémentaires", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Heures totales travaillées", fmtNum(r.hours, 2)],
["Heures ordinaires", fmtNum(r.ordinary, 2)],
["Heures supplémentaires", fmtNum(r.otHours, 2)],
["Salaire des heures supplémentaires (votre résultat)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["coats", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["coverage", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["waste", { min: 0, max: 100, rangeMsg: "Le gaspillage doit être entre 0 % et 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litres"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pour " + fmtNum(r.area, 2) + " m² avec " + fmtNum(r.coats, 2) + " couches dont vous avez besoin " + fmtNum(r.litres, 2) + " litres de peinture, soit " + r.tins + " boîtes de 5 litres."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Peinture nécessaire : " + fmtNum(r.litres, 2) + " litres";
ctx.legendB.textContent = "Boîtes de 5 litres : " + r.tins;
ctx.bar.setAttribute("aria-label", "Barre montrant les litres nécessaires sur 20 litres");
renderTable(ctx.breakBody, [
["Surface du mur", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Peinture pour une couche", fmtNum(r.perCoat, 2) + " litres"],
["Peinture nécessaire (votre résultat)", fmtNum(r.litres, 2) + " litres"],
["Boîtes de 5 litres nécessaires", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["weeks", { min: 0, max: 52, rangeMsg: "Les semaines de congé doivent être entre 0 et 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "Le taux de rémunération ne peut pas dépasser 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
var weekly = v.salary / 52;
var total = weekly * v.weeks * v.pay_rate / 100;
return { state: "ok", salary: v.salary, weeks: v.weeks, payRate: v.pay_rate,
weekly: weekly, total: total };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Salaire hebdomadaire " + fmtMoney("USD", r.weekly) + " pour " + fmtNum(r.weeks, 2) + " semaines à " + fmtNum(r.payRate, 2) + "% donnent " + fmtMoney("USD", r.total) + " pour le congé."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Indemnité de congé : " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Salaire annuel : " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Barre montrant l'indemnité de congé sur le salaire annuel");
renderTable(ctx.breakBody, [
["Salaire annuel", fmtMoney("USD", r.salary)],
["Salaire hebdomadaire", fmtMoney("USD", r.weekly)],
["Semaines de congé", fmtNum(r.weeks, 2)],
["Taux de rémunération", fmtNum(r.payRate, 2) + "%"],
["Indemnité totale de congé (votre résultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Ce mot de passe dépasse 128 caractères, ce qui ne peut pas être vérifié ici." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Très faible" : (entropy < 36 ? "Faible" : (entropy < 60 ? "Moyen" : (entropy < 80 ? "Fort" : "Très fort")));
var crackSec = Math.pow(2, entropy - 1) / 10000000000;
return { state: "ok", length: pw.length, pool: pool, bits: bits, band: band,
crackSec: crackSec, hasLower: hasLower, hasUpper: hasUpper,
hasDigit: hasDigit, hasSymbol: hasSymbol };
},
format: function (r) { return r.band + " (" + r.bits + " bits)"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ce mot de passe est " + r.band + " avec " + r.bits + " bits d'entropie. Il n'a été vérifié que dans votre navigateur et n'a jamais été envoyé ailleurs."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Force : " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "Longueur : " + r.length + " caractères";
ctx.bar.setAttribute("aria-label", "Barre montrant l'entropie sur 128 bits");
renderTable(ctx.breakBody, [
["Longueur du mot de passe", "" + r.length + " caractères"],
["Lettres minuscules (a-z)", r.hasLower ? "Oui (+26)" : "No"],
["Lettres majuscules (A-Z)", r.hasUpper ? "Oui (+26)" : "No"],
["Chiffres (0-9)", r.hasDigit ? "Oui (+10)" : "No"],
["Symbols", r.hasSymbol ? "Oui (+33)" : "No"],
["Taille du jeu de caractères", "" + r.pool],
["Entropie (votre résultat)", r.bits + " bits"],
["Temps estimé pour craquer", crackTimeText(r.crackSec)]
]);
}
};
ENGINES["pregnancy-planner"] = {
compute: function (vals) {
var d = needDates(vals, ["lmp"]);
if (!d.ok) return d;
var lmp = d.values.lmp;
var now = new Date();
var today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
if (lmp.getTime() > today.getTime()) return { state: "range", message: "Le premier jour des dernières règles ne peut pas être dans le futur." };
var due = addDays(lmp, 280);
return { state: "ok", lmp: lmp, due: due,
t1end: addDays(lmp, 97), t2end: addDays(lmp, 195),
scan12: addDays(lmp, 84), scan20: addDays(lmp, 140),
fullTerm: addDays(lmp, 259),
progress: Math.max(0, Math.min(100, daysBetween(lmp, today) / 280 * 100)) };
},
format: function (r) { return fmtDate(r.due); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "La date prévue estimée est " + fmtDate(r.due) + ", 280 jours après le premier jour des dernières règles. Ce n'est qu'une estimation, pas un avis médical."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Date prévue : " + fmtDate(r.due);
ctx.legendB.textContent = "Premier jour des dernières règles : " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Barre montrant les semaines écoulées sur 40 semaines");
renderTable(ctx.breakBody, [
["Premier jour des dernières règles", fmtDate(r.lmp)],
["Échographie de 12 semaines (environ)", fmtDate(r.scan12)],
["Échographie de 20 semaines (environ)", fmtDate(r.scan20)],
["Fin du premier trimestre (13 semaines, 6 jours)", fmtDate(r.t1end)],
["Fin du deuxième trimestre (27 semaines, 6 jours)", fmtDate(r.t2end)],
["À terme (37 semaines)", fmtDate(r.fullTerm)],
["Date prévue estimée (votre résultat)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["worked", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["year_days", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Les jours travaillés ne peuvent pas dépasser les jours ouvrés de l'année." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " jours"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Avec " + fmtNum(r.worked, 2) + " de " + fmtNum(r.yearDays, 2) + " jours ouvrés effectués, vous avez gagné " + fmtNum(r.earned, 2) + " jours de vos " + fmtNum(r.allowance, 2) + " jour(s) de congé."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Jours gagnés : " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Jours encore à gagner : " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les jours gagnés sur le congé annuel");
renderTable(ctx.breakBody, [
["Congé annuel", fmtNum(r.allowance, 2) + " jours"],
["Jours ouvrés effectués", fmtNum(r.worked, 2)],
["Jours ouvrés dans l'année", fmtNum(r.yearDays, 2)],
["Jours gagnés (votre résultat)", fmtNum(r.earned, 2) + " jours"],
["Jours encore à gagner", fmtNum(r.allowance - r.earned, 2) + " jours"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "L'âge doit être entre 16 et 100 ans." }],
["years", { min: 0, max: 60, rangeMsg: "Les années de service doivent être entre 0 et 60." }],
["weekly_pay", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "L'indemnité légale de licenciement nécessite au moins 2 années complètes de service." };
var yrs = Math.min(Math.floor(v.years), 20);
var weeks = 0, under22 = 0, mid = 0, over41 = 0;
for (var k = 0; k < yrs; k++) {
var a = Math.floor(v.age) - k;
if (a <= 22) { weeks += 0.5; under22++; }
else if (a <= 41) { weeks += 1; mid++; }
else { weeks += 1.5; over41++; }
}
var capped = Math.min(v.weekly_pay, 751);
return { state: "ok", age: v.age, years: v.years, weeklyPay: v.weekly_pay,
capped: capped, weeks: weeks, under22: under22, mid: mid, over41: over41,
total: weeks * capped };
},
format: function (r) { return fmtMoney("GBP", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.weeks, 2) + " semaines de salaire à " + fmtMoney("GBP", r.capped) + " par semaine donne une indemnité légale de licenciement de " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Semaines de salaire : " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Le maximum possible : 30 semaines";
ctx.bar.setAttribute("aria-label", "Barre montrant les semaines de salaire sur le maximum de 30 semaines");
renderTable(ctx.breakBody, [
["Années de moins de 22 ans (0.5 semaine chacune)", "" + r.under22],
["Années de 22 à 40 ans (1 semaine chacune)", "" + r.mid],
["Années de 41 ans ou plus (1.5 semaine chacune)", "" + r.over41],
["Semaines totales de salaire", fmtNum(r.weeks, 2)],
["Salaire hebdomadaire utilisé (plafonné à £751.00)", fmtMoney("GBP", r.capped)],
["Indemnité légale de licenciement (votre résultat)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Royaume-Uni", "£", uk], ["États-Unis", "$", us], ["Australie", "A$", au], ["Canada", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + " : " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Le " + fmtNum(r.salary, 2) + " dans chaque monnaie, le Royaume-Uni laisse £" + fmtNum(r.uk, 2) + ", les États-Unis laissent $" + fmtNum(r.us, 2) + ", l'Australie laisse A$" + fmtNum(r.au, 2) + " et le Canada laisse C$" + fmtNum(r.ca, 2) + ". Ce n'est qu'une estimation, pas un conseil professionnel."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Meilleur salaire net : " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Salaire brut : " + fmtNum(r.salary, 2) + " dans chaque monnaie";
ctx.bar.setAttribute("aria-label", "Barre montrant le meilleur salaire net sur le salaire brut");
renderTable(ctx.breakBody, [
["Salaire net au Royaume-Uni", "£" + fmtNum(r.uk, 2)],
["Salaire net aux États-Unis", "$" + fmtNum(r.us, 2)],
["Salaire net en Australie", "A$" + fmtNum(r.au, 2)],
["Salaire net au Canada", "C$" + fmtNum(r.ca, 2)],
["Salaire net le plus élevé (votre résultat)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["sacrifice", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Le montant sacrifié ne peut pas dépasser le salaire." };
var before = auTax(v.salary) + auLevy(v.salary);
var after = auTax(v.salary - v.sacrifice) + auLevy(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: before, taxAfter: after,
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after,
superIn: v.sacrifice * 0.85 };
},
format: function (r) { return fmtMoney("AUD", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sacrifice " + fmtMoney("AUD", r.sacrifice) + " économise " + fmtMoney("AUD", r.saved) + " d'impôt ; le salaire net tombe à " + fmtMoney("AUD", r.takeAfter) + " et " + fmtMoney("AUD", r.superIn) + " va dans le super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impôt économisé : " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Sacrifié : " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt économisé sur le montant sacrifié");
renderTable(ctx.breakBody, [
["Impôt sur le salaire complet", fmtMoney("AUD", r.taxBefore)],
["Impôt après le sacrifice", fmtMoney("AUD", r.taxAfter)],
["Impôt économisé (votre résultat)", fmtMoney("AUD", r.saved)],
["Salaire net avant", fmtMoney("AUD", r.takeBefore)],
["Salaire net après", fmtMoney("AUD", r.takeAfter)],
["Montant versé au super (après 15 % d'impôt du fonds)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["sacrifice", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "Le montant sacrifié ne peut pas dépasser le salaire." };
var before = ukTax(v.salary) + ukNI(v.salary);
var after = ukTax(v.salary - v.sacrifice) + ukNI(v.salary - v.sacrifice);
return { state: "ok", salary: v.salary, sacrifice: v.sacrifice,
saved: before - after, taxBefore: ukTax(v.salary), taxAfter: ukTax(v.salary - v.sacrifice),
niBefore: ukNI(v.salary), niAfter: ukNI(v.salary - v.sacrifice),
takeBefore: v.salary - before, takeAfter: (v.salary - v.sacrifice) - after };
},
format: function (r) { return fmtMoney("GBP", r.saved); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sacrifice " + fmtMoney("GBP", r.sacrifice) + " économise " + fmtMoney("GBP", r.saved) + " d'impôt et d'assurance nationale ; le salaire net tombe à " + fmtMoney("GBP", r.takeAfter) + " et " + fmtMoney("GBP", r.sacrifice) + " va dans votre retraite."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impôt et assurance nationale économisés : " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Sacrifié : " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barre montrant l'économie sur le montant sacrifié");
renderTable(ctx.breakBody, [
["Impôt sur le revenu avant", fmtMoney("GBP", r.taxBefore)],
["Assurance nationale avant", fmtMoney("GBP", r.niBefore)],
["Impôt sur le revenu après", fmtMoney("GBP", r.taxAfter)],
["Assurance nationale après", fmtMoney("GBP", r.niAfter)],
["Total économisé (votre résultat)", fmtMoney("GBP", r.saved)],
["Salaire net après", fmtMoney("GBP", r.takeAfter)],
["Montant versé à la retraite", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var entry = SALES_RATES[vals.state] || ["Unknown", 0];
var tax = n.values.price * entry[1] / 100;
return { state: "ok", price: n.values.price, name: entry[0], rate: entry[1], tax: tax };
},
format: function (r) { return fmtMoney("USD", r.tax); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sur un " + fmtMoney("USD", r.price) + " achat en " + r.name + " la taxe de vente de base est " + fmtMoney("USD", r.tax) + ", donc le total est " + fmtMoney("USD", r.price + r.tax) + ". Les taxes de comté et de ville peuvent ajouter davantage."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Taxe de vente de base : " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Prix avant taxe : " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Barre montrant la taxe de vente de base sur le total à payer");
renderTable(ctx.breakBody, [
["Prix avant taxe", fmtMoney("USD", r.price)],
["Taux de base en " + r.name, fmtNum(r.rate, 3) + "%"],
["Taxe de vente de base (votre résultat)", fmtMoney("USD", r.tax)],
["Total à payer", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Les taux doivent être entre 0 % et 100 %." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Les taux doivent être entre 0 % et 100 %." }],
["months", { min: 1, max: 600, rangeMsg: "Les mois doivent être entre 1 et 600." }]]);
if (!n.ok) return n;
var v = n.values;
var m = Math.round(v.months);
var loanSaved = v.amount * (v.loan_rate / 100 / 12) * m * (m - 1) / 2;
var iSav = v.savings_rate / 100 / 12;
var savInt = iSav === 0 ? 0 : v.amount * (Math.pow(1 + iSav, m) - 1) / iSav - v.amount * m;
return { state: "ok", amount: v.amount, months: m,
loanSaved: loanSaved, savInt: savInt };
},
format: function (r) {
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Les deux choix sont égaux : $" + fmtNum(r.loanSaved, 2) + " gagné dans les deux cas.";
if (r.loanSaved > r.savInt) return "Rembourser le prêt l'emporte de $" + fmtNum(r.loanSaved - r.savInt, 2);
return "L'épargne l'emporte de $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Sur " + r.months + " mois, rembourser le prêt économise " + fmtMoney("USD", r.loanSaved) + " d'intérêts et l'épargne rapporte " + fmtMoney("USD", r.savInt) + " d'intérêts."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Intérêts de prêt économisés : " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Intérêts d'épargne gagnés : " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Barre montrant le choix gagnant sur les deux gains");
renderTable(ctx.breakBody, [
["Montant mensuel", fmtMoney("USD", r.amount)],
["Mois comparés", "" + r.months],
["Intérêts de prêt économisés", fmtMoney("USD", r.loanSaved)],
["Intérêts d'épargne gagnés", fmtMoney("USD", r.savInt)],
["Gagnant (votre résultat)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Les heures ne peuvent pas être négatives." }],
["day_rate", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["night_hours", { min: 0, rangeMsg: "Les heures ne peuvent pas être négatives." }],
["night_rate", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["weekend_hours", { min: 0, rangeMsg: "Les heures ne peuvent pas être négatives." }],
["weekend_rate", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var v = n.values;
var day = v.day_hours * v.day_rate;
var night = v.night_hours * v.night_rate;
var wk = v.weekend_hours * v.weekend_rate;
return { state: "ok", day: day, night: night, weekend: wk,
total: day + night + wk, v: v };
},
format: function (r) { return fmtMoney("USD", r.total); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Salaire de jour " + fmtMoney("USD", r.day) + " + salaire de nuit " + fmtMoney("USD", r.night) + " + salaire de week-end " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " pour le quart de travail."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Salaire de jour : " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Salaire de nuit + week-end : " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire de jour sur le salaire total du quart");
renderTable(ctx.breakBody, [
["Salaire de jour (" + fmtNum(r.v.day_hours, 2) + " heures)", fmtMoney("USD", r.day)],
["Salaire de nuit (" + fmtNum(r.v.night_hours, 2) + " heures)", fmtMoney("USD", r.night)],
["Salaire de week-end (" + fmtNum(r.v.weekend_hours, 2) + " heures)", fmtMoney("USD", r.weekend)],
["Salaire total (votre résultat)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Cette heure de réveil n'est pas valide. Utilisez les heures et les minutes." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Les minutes pour s'endormir doivent être entre 0 et 120." }]]);
if (!n.ok) return n;
var fall = n.values.fall_asleep;
var bed = {};
[4, 5, 6].forEach(function (c) { bed[c] = fmtTime(wake - fall - c * 90); });
return { state: "ok", wake: raw, fall: fall, bed: bed };
},
format: function (r) { return r.bed[5]; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pour se réveiller à " + r.wake + " après 5 cycles de sommeil de 90 minutes, couchez-vous à " + r.bed[5] + ". Pour 6 cycles, couchez-vous à " + r.bed[6] + ", et pour 4 cycles à " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Meilleure heure de coucher (5 cycles, 7.5 heures) : " + r.bed[5];
ctx.legendB.textContent = "6 cycles (9 heures) : " + r.bed[6] + "  |  4 cycles (6 heures) : " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Barre montrant 7.5 heures de sommeil sur 9 heures");
renderTable(ctx.breakBody, [
["Heure de réveil", r.wake],
["Minutes pour s'endormir", "" + Math.round(r.fall)],
["Heure de coucher pour 6 cycles (9 heures)", r.bed[6]],
["Heure de coucher pour 5 cycles (7.5 heures, votre résultat)", r.bed[5]],
["Heure de coucher pour 4 cycles (6 heures)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Les pas doivent être entre 0 et 100,000 par jour." }],
["weight", { min: 20, max: 300, rangeMsg: "Le poids doit être entre 20 et 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calories"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " étapes à " + fmtNum(r.weight, 2) + " kg brûlent environ " + r.kcal + " calories. Ce n'est qu'un guide général, pas un avis médical."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calories brûlées : " + r.kcal;
ctx.legendB.textContent = "Pas : " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Barre montrant les pas sur 10,000 pas");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Poids corporel", fmtNum(r.weight, 2) + " kg"],
["Calories pour 5,000 pas", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calories pour 10,000 pas", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calories pour 15,000 pas", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calories brûlées (votre résultat)", r.kcal + " calories"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Ce n'est pas une adresse IPv4 valide. Utilisez quatre nombres de 0 à 255, séparés par des points." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Ce n'est pas une adresse IPv4 valide. Utilisez quatre nombres de 0 à 255, séparés par des points." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Ce n'est pas une adresse IPv4 valide. Utilisez quatre nombres de 0 à 255, séparés par des points." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "La longueur du préfixe doit être de 0 à 32." }]]);
if (!n.ok) return n;
var prefix = Math.floor(n.values.prefix);
var addr = ((nums[0] << 24) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
var mask = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
var network = (addr & mask) >>> 0;
var broadcast = (network | (~mask >>> 0)) >>> 0;
var hosts;
if (prefix === 32) hosts = 1;
else if (prefix === 31) hosts = 0;
else hosts = Math.pow(2, 32 - prefix) - 2;
return { state: "ok", ip: raw, prefix: prefix, addr: addr,
network: network, broadcast: broadcast, mask: mask, hosts: hosts,
first: hosts > 0 ? (network + 1) >>> 0 : network,
last: hosts > 0 ? (broadcast - 1) >>> 0 : broadcast };
},
format: function (r) { return ipText(r.network) + "/" + r.prefix; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Réseau " + ipText(r.network) + ", diffusion " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " hôtes utilisables."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Réseau : " + ipText(r.network);
ctx.legendB.textContent = "Diffusion : " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Barre montrant la longueur du préfixe sur 32 bits");
renderTable(ctx.breakBody, [
["Adresse indiquée", r.ip],
["Masque de sous-réseau", ipText(r.mask)],
["Adresse réseau (votre résultat)", ipText(r.network) + "/" + r.prefix],
["Adresse de diffusion", ipText(r.broadcast)],
["Premier hôte utilisable", ipText(r.first)],
["Dernier hôte utilisable", ipText(r.last)],
["Hôtes utilisables", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Les montants ne peuvent pas être négatifs." }],
["tile_length", { min: 0, rangeMsg: "Les longueurs doivent être supérieures à zéro." }],
["tile_width", { min: 0, rangeMsg: "Les longueurs doivent être supérieures à zéro." }],
["waste", { min: 0, max: 100, rangeMsg: "Le gaspillage doit être entre 0 % et 100 %." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " carreaux"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Pour " + fmtNum(r.area, 2) + " m², il vous faut " + r.tiles + " carreaux, soit " + r.boxes + " boîtes de 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Carreaux nécessaires : " + r.tiles;
ctx.legendB.textContent = "Boîtes de 10 : " + r.boxes;
ctx.bar.setAttribute("aria-label", "Barre montrant les carreaux nécessaires sur 500 carreaux");
renderTable(ctx.breakBody, [
["Surface au sol", fmtNum(r.area, 2) + " m²"],
["Surface d'un carreau", fmtNum(r.tileArea, 4) + " m²"],
["Carreaux sans gaspillage", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Carreaux nécessaires (votre résultat)", "" + r.tiles],
["Boîtes de 10 nécessaires", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "Le poids doit être entre 20 et 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "L'activité doit être entre 0 et 5 heures par jour." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litres"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "À " + fmtNum(r.weight, 2) + " kg avec " + fmtNum(r.activity, 2) + " heures actives, visez " + fmtNum(r.litres, 1) + " litres d'eau par jour. Ce n'est qu'un guide général, pas un avis médical."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Apport quotidien : " + fmtNum(r.litres, 1) + " litres";
ctx.legendB.textContent = "Guide : environ 4 litres par jour au maximum";
ctx.bar.setAttribute("aria-label", "Barre montrant l'apport quotidien sur 4 litres");
renderTable(ctx.breakBody, [
["Montant de base (35 ml par kg)", fmtNum(r.base, 2) + " litres"],
["Supplément pour l'activité (400 ml par heure)", fmtNum(r.extra, 2) + " litres"],
["Apport quotidien en eau (votre résultat)", fmtNum(r.litres, 1) + " litres"],
["En millilitres", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Les jours fériés ne peuvent pas être négatifs." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La date de début est postérieure à la date de fin." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Les jours fériés ne peuvent pas dépasser les jours ouvrés de la plage." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + ((r.working === 0 || r.working === 1) ? " jour ouvré" : " jours ouvrés"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De " + fmtDate(r.start) + " à " + fmtDate(r.end) + " il y a " + r.business + " " + pluralWord(r.business, "jour ouvré", "jours ouvrés") + ", et avec " + r.holidays + " " + pluralWord(r.holidays, "jour férié", "jours fériés") + " retirés, il y a " + r.working + " " + pluralWord(r.working, "jour ouvré", "jours ouvrés") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Jours ouvrés : " + r.working;
ctx.legendB.textContent = "Jours ouvrés avant les jours fériés : " + r.business;
ctx.bar.setAttribute("aria-label", "Barre montrant les jours ouvrés sur les jours ouvrables");
renderTable(ctx.breakBody, [
["Date de début", fmtDate(r.start)],
["Date de fin", fmtDate(r.end)],
["Jours totaux (les deux extrémités comptées)", "" + r.total],
["Jours de week-end", "" + r.weekend],
["Jours ouvrés", "" + r.business],
["Jours fériés", "" + r.holidays],
["Jours ouvrés (votre résultat)", "" + r.working]
]);
}
};

function fmtDateFrMoon(d) { var day = d.getUTCDate(); return (day === 1 ? "1er" : day) + " " + ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][d.getUTCMonth()] + " " + d.getUTCFullYear(); }

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Âge du chien (années)", min: 0, allowZero: false, max: 30 }
        ], "Saisissez l’âge de votre chien en années et l’équivalent en années humaines apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var age = g.values.age;
        function tableFor(sz) {
          if (age <= 1) return 15 * age;
          if (age <= 2) return 15 + 9 * (age - 1);
          var rate = sz === "small" ? 4 : sz === "large" ? 6 : 5;
          return 24 + rate * (age - 2);
        }
        var log = age >= 1 ? 16 * Math.log(age) + 31 : null;
        var table = tableFor(size);
        return { state: "ok", value: age >= 1 ? log : table, age: age, size: size, log: log, table: table,
                 small: tableFor("small"), medium: tableFor("medium"), large: tableFor("large"), myth: age * 7 };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var sentence = r.log !== null
          ? "Par la formule logarithmique, un chien de " + fmtSci(r.age) + " ans a environ " + fmtNum(r.log, 0) + " en années humaines. Le tableau des tailles donne " + fmtNum(r.table, 0) + " pour un chien " + ({small: "petit", medium: "moyen", large: "grand"})[r.size] + ". L’ancienne règle \u201Cmultiplier par 7\u201D dirait " + fmtNum(r.myth, 0) + " — c’est un mythe, car les chiens traversent leurs deux premières années très vite puis vieillissent beaucoup plus lentement."
          : "Un chiot de " + fmtSci(r.age) + " ans a environ " + fmtNum(r.table, 0) + " en années humaines selon le tableau des tailles (la première année de la vie d’un chien vaut environ 15 années humaines). La formule logarithmique ne s’applique qu’à partir de 1 an. L’ancienne règle « multiplier par 7 » dirait " + fmtNum(r.myth, 0) + " — c’est un mythe, car les chiens mûrissent bien plus vite que cela au début.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " années humaines",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Années humaines : " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Années de chien : " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Barre montrant " + fmtNum(r.value, 0) + " années humaines sur une échelle jusqu’à 100");
        var rows = [
          ["Âge du chien", fmtSci(r.age) + pluralWord(r.age, " an", " ans")],
          ["Années humaines, formule logarithmique (votre résultat)", r.log !== null ? fmtNum(r.log, 0) : "S’applique à partir de 1 an"],
          ["Années humaines, tableau des tailles — petit chien", fmtNum(r.small, 0)],
          ["Années humaines, tableau des tailles — chien moyen", fmtNum(r.medium, 0)],
          ["Années humaines, tableau des tailles — grand chien", fmtNum(r.large, 0)],
          ["L’ancienne règle des 7 ans (un mythe)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Choisissez une date ci-dessus et la phase de la lune pour cette nuit apparaît ici — aucun bouton à presser." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Cette date n’a pas pu être lue. Veuillez choisir la date à nouveau." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Nouvelle lune", "Premier croissant", "Premier quartier", "Gibbeuse croissante", "Pleine lune", "Gibbeuse décroissante", "Dernier quartier", "Dernier croissant"];
        var idx = Math.floor(((age + SYN / 16) % SYN) / (SYN / 8));
        var toNew = SYN - age;
        var toFull = ((SYN / 2 - age) % SYN + SYN) % SYN;
        return { state: "ok", value: names[idx], name: names[idx], age: age, illum: illum, date: date,
                 nextNew: addDays(date, Math.round(toNew)), nextFull: addDays(date, Math.round(toFull)),
                 toNew: toNew, toFull: toFull };
      },
      format: function (r) { return r.name; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.name,
          sentenceText: "Le " + fmtDateFrMoon(r.date) + " la lune est une " + r.name + ", " + fmtNum(r.age, 1) + " jours dans son cycle de 29,53 jours et " + fmtNum(r.illum, 0) + "% éclairée. La prochaine nouvelle lune est le " + fmtDateFrMoon(r.nextNew) + " et la prochaine pleine lune est le " + fmtDateFrMoon(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Éclairée par le soleil : " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Âge de la lune : " + fmtNum(r.age, 1) + " jours";
        ctx.bar.setAttribute("aria-label", "Barre montrant " + fmtNum(r.illum, 0) + " pour cent de la lune éclairée");
        renderTable(ctx.breakBody, [
          ["Phase de la lune (votre résultat)", r.name],
          ["Illumination", fmtNum(r.illum, 1) + "%"],
          ["Âge de la lune", fmtNum(r.age, 1) + " jours"],
          ["Prochaine nouvelle lune", fmtDateFrMoon(r.nextNew)],
          ["Prochaine pleine lune", fmtDateFrMoon(r.nextFull)],
          ["Date vérifiée", fmtDateFrMoon(r.date)]
        ]);
      }
    };

