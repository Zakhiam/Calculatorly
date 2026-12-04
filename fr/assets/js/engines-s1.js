ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "L'une des dates n'est pas une vraie date du calendrier. Choisissez les deux dates dans les cases du calendrier." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "La date de naissance doit être en 1900 ou après. Veuillez choisir une date ultérieure." };
if (asof < dob) return { state: "invalid", message: "La date de naissance est postérieure à la date de mesure. Choisissez une date de naissance antérieure ou égale à cette date." };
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
return r.years + (r.years === 1 ? " an, " : " ans, ") + r.months + (r.months === 1 ? " mois, " : " mois, ") + r.days + ((r.days === 0 || r.days === 1) ? " jour" : " jours");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " an, " : " ans, ") + r.months + (r.months === 1 ? " mois, " : " mois, ") + r.days + ((r.days === 0 || r.days === 1) ? " jour" : " jours");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Votre âge est " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " jours au total."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Âge : " + text;
ctx.legendB.textContent = "Jours totaux vécus : " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Barre montrant l'âge en années " + r.years + " sur une échelle de 100");
renderTable(ctx.breakBody, [
["Âge (votre résultat)", text],
["Mois totaux", fmtNum(r.totalMonths, 0)],
["Semaines totales", fmtNum(r.totalWeeks, 0)],
["Jours totaux", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prix de la voiture", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Taux d'intérêt", min: 0, max: 100 }, { id: "years", label: "Durée en années", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "L'apport ne peut pas dépasser le prix de la voiture. Veuillez réduire l'apport ou augmenter le prix." };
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
sentenceText: "Votre paiement mensuel est " + fmtNum(r.value, 2) + " pour un emprunt de " + fmtNum(r.borrowed, 2) +
" (une voiture au prix de " + fmtNum(r.price, 2) + " moins un apport de " + fmtNum(r.deposit, 2) + ") sur " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + " à " + fmtNum(r.rate, 2) + "% par an, dans votre propre monnaie."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Intérêts totaux : " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montant emprunté : " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts totaux " + fmtNum(r.interest, 2) + " sur le total payé " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Prix de la voiture", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Montant emprunté", fmtNum(r.borrowed, 2)],
["Paiement mensuel (votre résultat)", fmtNum(r.value, 2)],
["Intérêts totaux", fmtNum(r.interest, 2)],
["Total payé sur " + fmtNum(r.years, 0) + " ans", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "La taille en centimètres doit être entre 50 et 250. Veuillez saisir une taille dans cette plage." };
if (w < 10 || w > 400) return { state: "invalid", message: "Le poids en kilogrammes doit être entre 10 et 400. Veuillez saisir un poids dans cette plage." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "La taille en pouces doit être entre 20 et 100. Veuillez saisir une taille dans cette plage." };
if (w < 22 || w > 880) return { state: "invalid", message: "Le poids en livres doit être entre 22 et 880. Veuillez saisir un poids dans cette plage." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "un poids sain" : (bmi < 30) ? "overweight" : "obesity";
var hm = (units === "metric") ? h / 100 : h * 0.0254;
var low = 18.5 * hm * hm, high = 24.9 * hm * hm;
var unitW = (units === "metric") ? " kg" : " lb";
return { state: "ok", value: bmi, weight: w, height: h, units: units, cat: cat,
low: (units === "metric") ? low : low * 2.20462, high: (units === "metric") ? high : high * 2.20462, unitW: unitW };
},
format: function (r) { return fmtNum(r.value, 1); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 1),
sentenceText: "Votre IMC est " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "Votre IMC : " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Poids sain pour votre taille : " + fmtNum(r.low, 1) + " à " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Barre montrant votre IMC " + fmtNum(r.value, 1) + " sur une échelle de 40");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " dans")],
["IMC (votre résultat)", fmtNum(r.value, 1)],
["Category", r.cat],
["Plage de poids sain pour votre taille", fmtNum(r.low, 1) + " à " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Poids en kilogrammes", min: 30, max: 300 }, { id: "height", label: "Taille en centimètres", min: 100, max: 250 }, { id: "age", label: "Âge en années", min: 10, max: 100 }],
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
sentenceText: "Votre métabolisme de base (BMR) est d'environ " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR : " + fmtNum(r.value, 0) + " calories par jour";
ctx.legendB.textContent = "Besoin quotidien avec une activité légère : " + fmtNum(Math.round(r.value * 1.375), 0) + " calories";
ctx.bar.setAttribute("aria-label", "Barre montrant le BMR " + fmtNum(r.value, 0) + " sur une échelle de 3,000");
renderTable(ctx.breakBody, [
["BMR au repos (votre résultat)", fmtNum(r.value, 0) + " calories par jour"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " calories par jour"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " calories par jour"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " calories par jour"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Poids en kilogrammes", min: 30, max: 300 }, { id: "height", label: "Taille en centimètres", min: 100, max: 250 }, { id: "age", label: "Âge en années", min: 10, max: 100 }],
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
sentenceText: "Votre besoin calorique quotidien (TDEE) est d'environ " + fmtNum(r.value, 0) + " calories par jour. C'est votre dépense au repos de " +
fmtNum(r.bmr, 0) + " calories multipliées par un facteur d'activité de " + r.act + ". Ce n'est qu'un guide, pas un régime."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Calories quotidiennes (TDEE) : " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Dépense au repos (BMR) : " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Barre montrant les calories quotidiennes " + fmtNum(r.value, 0) + " sur une échelle de 4,000");
renderTable(ctx.breakBody, [
["Dépense au repos (BMR)", fmtNum(r.bmr, 0) + " calories par jour"],
["Facteur d'activité", String(r.act)],
["Calories quotidiennes, TDEE (votre résultat)", fmtNum(r.value, 0) + " calories par jour"],
["Pour perdre environ un demi-kilo par semaine", fmtNum(r.value - 500, 0) + " calories par jour"],
["Pour prendre du poids lentement", fmtNum(r.value + 500, 0) + " calories par jour"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0 }, { id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " croît jusqu'à " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") +
" à " + fmtNum(r.rate, 2) + "% par an, composés " + (r.n === 1 ? "une fois par an" : r.n + " fois par an") + ", dans votre propre monnaie."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Intérêts gagnés : " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montant de départ : " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts gagnés " + fmtNum(r.interest, 2) + " sur la valeur future " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Montant de départ", fmtNum(r.principal, 2)],
["Intérêts gagnés", fmtNum(r.interest, 2)],
["Valeur future (votre résultat)", fmtNum(r.value, 2)],
["Taux annuel effectif", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "L'une des dates n'est pas une vraie date du calendrier. Choisissez les deux dates dans les cases du calendrier." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Les deux dates doivent être entre 1900 et 2100. Veuillez choisir des dates dans cette plage." };
}
var g = readNums(v, [{ id: "days", label: "Nombre de jours", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " jour" : " jours"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " jour" : " jours");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " jours avant " : fmtNum(r.days, 0) + " jours après ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText: "Il y a " + betweenText + " entre " + fmtDateLong(r.start) + " et " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " est " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Jours entre les dates : " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Barre montrant " + betweenText + " sur une échelle d'un an");
renderTable(ctx.breakBody, [
["Jours entre les deux dates (votre résultat)", betweenText],
[fmtNum(r.days, 0) + " jours après " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " jours avant " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Le prix de vente est " + fmtNum(r.value, 2) + " après avoir épargné " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% de réduction sur le prix de " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Prix de vente : " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Vous économisez : " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant le prix de vente " + fmtNum(r.value, 2) + " sur le prix complet " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Prix complet", fmtNum(r.price, 2)],
["Remise (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Vous économisez", fmtNum(r.saved, 2)],
["Prix de vente (votre résultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Premier numérateur", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Premier dénominateur", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Deuxième numérateur", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Deuxième dénominateur", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Une fraction ne peut pas avoir zéro au dénominateur. Remplacez tout dénominateur nul par un autre nombre." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Les fractions nécessitent des nombres entiers au numérateur et au dénominateur. Saisissez des nombres entiers, par exemple 1 sur 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Vous ne pouvez pas diviser par une fraction valant zéro. Remplacez la deuxième fraction par une fraction différente de zéro." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (environ " + fmtNum(r.value, 2) + " en décimal)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Réponse : " + frac;
ctx.legendB.textContent = "En décimal : " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant la réponse " + frac + " en part de 1");
renderTable(ctx.breakBody, [
["Première fraction", r.n1 + "/" + r.d1],
["Deuxième fraction", r.n2 + "/" + r.d2],
["Réponse en fraction (votre résultat)", frac],
["Réponse en décimal", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("AUD", r.value) + " par an sur un salaire de " + fmtMoney("AUD", r.salary) +
", calculé sans déduction ni compensation demandée. La contribution Medicare n'est pas incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Seuil non imposable : A$18,200";
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("AUD", r.value) + " sur le salaire " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("AUD", r.salary)],
["Seuil non imposable", "A$18,200"],
["Impôt sur le revenu (votre résultat)", fmtMoney("AUD", r.value)],
["Impôt sur le revenu par mois", fmtMoney("AUD", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt fédéral sur le revenu est " + fmtMoney("CAD", r.value) + " par an sur un salaire de " + fmtMoney("CAD", r.salary) +
", après le crédit du montant personnel de base de " + fmtMoney("CAD", r.credit) + ". L'impôt provincial n'est pas inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt fédéral sur le revenu : " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Montant personnel de base : " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt fédéral sur le revenu " + fmtMoney("CAD", r.value) + " sur le salaire " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("CAD", r.salary)],
["Impôt sur les tranches, avant crédits", fmtMoney("CAD", r.gross)],
["Montant personnel de base", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Impôt fédéral sur le revenu (votre résultat)", fmtMoney("CAD", r.value)],
["Impôt fédéral par mois", fmtMoney("CAD", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }, { id: "code", label: "Numéro du code fiscal", min: 0, max: 9999 }],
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
sentenceText: "Votre impôt sur le revenu est " + fmtMoney("GBP", r.value) + " par an sur un salaire de " + fmtMoney("GBP", r.salary) +
", après un abattement personnel de " + fmtMoney("GBP", r.pa) + " sur le code fiscal " + fmtNum(r.code, 0) + "L. L'assurance nationale n'est pas incluse."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt sur le revenu : " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Revenu imposable : " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt sur le revenu " + fmtMoney("GBP", r.value) + " sur le salaire " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("GBP", r.salary)],
["Abattement personnel", "\u2212" + fmtMoney("GBP", r.pa)],
["Revenu imposable", fmtMoney("GBP", r.taxable)],
["Impôt sur le revenu (votre résultat)", fmtMoney("GBP", r.value)],
["Impôt sur le revenu par mois", fmtMoney("GBP", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre impôt fédéral sur le revenu est " + fmtMoney("USD", r.value) + " par an sur un salaire de " + fmtMoney("USD", r.salary) +
", après le " + fmtMoney("USD", r.ded) + " déduction standard. L'impôt d'État et le FICA ne sont pas inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Impôt fédéral sur le revenu : " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Revenu imposable : " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Barre montrant l'impôt fédéral sur le revenu " + fmtMoney("USD", r.value) + " sur le salaire " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("USD", r.salary)],
["Déduction standard", "\u2212" + fmtMoney("USD", r.ded)],
["Revenu imposable", fmtMoney("USD", r.taxable)],
["Impôt fédéral sur le revenu (votre résultat)", fmtMoney("USD", r.value)],
["Impôt fédéral par mois", fmtMoney("USD", r.monthly)],
["Taux d'imposition effectif", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Taux annuel nominal", min: 0, max: 100 }],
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
sentenceText: "Le rendement annuel (APY) est " + fmtPct(r.value) + " pour un taux nominal de " + fmtNum(r.rate, 2) +
"% par an composés " + (r.n === 1 ? "une fois par an" : r.n + " fois par an") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY : " + fmtPct(r.value);
ctx.legendB.textContent = "Taux nominal : " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Barre montrant le rendement annuel " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Taux annuel nominal", fmtPct(r.rate)],
["Fois composées par an", String(r.n)],
["Rendement annuel, APY (votre résultat)", fmtPct(r.value)],
["Ce que 100 deviennent en un an", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Montant du prêt", min: 0 }, { id: "rate", label: "Taux d'intérêt", min: 0, max: 100 }, { id: "years", label: "Durée en années", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Votre paiement mensuel est " + fmtNum(r.value, 2) + " pour un prêt de " + fmtNum(r.loan, 2) +
" sur " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + " à " + fmtNum(r.rate, 2) + "% par an, dans votre propre monnaie."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Intérêts totaux : " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montant emprunté : " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts totaux " + fmtNum(r.interest, 2) + " sur le total payé " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Montant emprunté", fmtNum(r.loan, 2)],
["Paiement mensuel (votre résultat)", fmtNum(r.value, 2)],
["Intérêts totaux", fmtNum(r.interest, 2)],
["Total payé sur " + fmtNum(r.years, 0) + " ans", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Montant du prêt", min: 0 }, { id: "rate", label: "Taux d'intérêt", min: 0, max: 100 }, { id: "years", label: "Durée en années", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Votre paiement mensuel est " + fmtMoney(cur, r.value) + " pour un prêt de " + fmtMoney(cur, r.loan) +
" sur " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + " à " + fmtNum(r.rate, 2) + "% par an."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Intérêts totaux : " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts totaux " + fmtMoney(cur, r.interest) + " sur le total payé " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Montant du prêt", fmtMoney(cur, r.loan)],
["Paiement mensuel (votre résultat)", fmtMoney(cur, r.value)],
["Intérêts totaux", fmtMoney(cur, r.interest)],
["Total payé sur " + fmtNum(r.years, 0) + " ans", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " augmentation" : (r.value < 0 ? " diminution" : " aucun changement");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "une augmentation" : (r.value < 0 ? "une diminution" : "aucun changement");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText: "De " + fmtNum(r.a, 2) + " à " + fmtNum(r.b, 2) + " est " + word + " de " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Nouvelle valeur : " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Mesuré par rapport à la plus grande des deux valeurs";
ctx.bar.setAttribute("aria-label", "Barre montrant la nouvelle valeur " + fmtNum(r.b, 2) + " par rapport à l'ancienne valeur " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Ancienne valeur", fmtNum(r.a, 2)],
["Nouvelle valeur", fmtNum(r.b, 2)],
["Différence (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Monnaie (votre résultat)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " est " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Votre résultat : " + fmtNum(part, 2);
ctx.legendB.textContent = "Le reste : " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant " + fmtNum(part, 2) + " sur " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1 % de " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10 % de " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% de " + fmtNum(r.b, 2) + " (votre résultat)", fmtNum(part, 2)],
["Ce qui reste (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Nombre entier", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Épargne actuelle", min: 0 }, { id: "monthly", label: "Épargne mensuelle", min: 0 }, { id: "rate", label: "Taux de croissance annuel prévu", min: 0, max: 100 }, { id: "years", label: "Années jusqu'à la retraite", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Votre épargne pourrait valoir " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") +
" s'ils croissent à " + fmtNum(r.rate, 2) + "% par an et vous économisez " + fmtNum(r.monthly, 2) +
" par mois, dans votre propre monnaie. Le taux de croissance est votre propre hypothèse, pas une promesse."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Croissance : " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Ce que vous versez : " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant la croissance " + fmtNum(r.growth, 2) + " sur le pot prévu " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Épargne actuelle", fmtNum(r.current, 2)],
["Épargne mensuelle", fmtNum(r.monthly, 2)],
["Total que vous versez", fmtNum(r.paid, 2)],
["Croissance à " + fmtNum(r.rate, 2) + "% par an", fmtNum(r.growth, 2)],
["Pot prévu (votre résultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }, { id: "hours", label: "Heures par semaine", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Semaines travaillées par an", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Votre taux horaire est " + fmtNum(r.value, 2) + " pour un salaire annuel de " + fmtNum(r.salary, 2) +
" à " + fmtNum(r.hours, 0) + " heures par semaine pour " + fmtNum(r.weeks, 0) + " semaines par an, dans votre propre monnaie."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Taux horaire : " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Heures par an : " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Barre montrant le taux horaire " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Salaire annuel", fmtNum(r.salary, 2)],
["Heures par semaine", fmtNum(r.hours, 0)],
["Semaines par an", fmtNum(r.weeks, 0)],
["Heures par an", fmtNum(r.hoursYear, 0)],
["Taux horaire (votre résultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Prix avant taxe", min: 0 }, { id: "rate", label: "Taux de taxe de vente", min: 0, max: 100 }],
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
sentenceText: "Le total à payer est " + fmtNum(r.value, 2) + ": le prix de " + fmtNum(r.price, 2) + " plus la taxe de vente de " +
fmtNum(r.tax, 2) + " à " + fmtNum(r.rate, 2) + "%, dans votre propre monnaie."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Taxe de vente : " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Prix avant taxe : " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant la taxe de vente " + fmtNum(r.tax, 2) + " sur le total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Prix avant taxe", fmtNum(r.price, 2)],
["Taux de taxe de vente", fmtNum(r.rate, 2) + "%"],
["Taxe de vente", fmtNum(r.tax, 2)],
["Total à payer (votre résultat)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Montant cible", min: 0, allowZero: false }, { id: "years", label: "Années à épargner", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }],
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
sentenceText: "Épargnez " + fmtNum(r.value, 2) + " par mois pour " + fmtNum(r.months, 0) + " mois pour atteindre " +
fmtNum(r.target, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + " à " + fmtNum(r.rate, 2) + "% par an, dans votre propre monnaie."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Vous versez : " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Les intérêts ajoutent : " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant ce que vous versez " + fmtNum(r.paid, 2) + " sur l'objectif " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Montant cible", fmtNum(r.target, 2)],
["Épargne mensuelle (votre résultat)", fmtNum(r.value, 2)],
["Mois d'épargne", fmtNum(r.months, 0)],
["Total que vous versez", fmtNum(r.paid, 2)],
["Intérêts gagnés en cours de route", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Cette somme est trop longue. Restez sous 200 caractères." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Cette somme ne peut pas être calculée : " + (e && e.message ? e.message : "vérifiez les parenthèses et les symboles.") + "Les angles sont en degrés, et % signifie pour cent (50 % font 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Cette somme est trop grande pour être affichée en nombre. Essayez des nombres plus petits." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Les angles sont en degrés, et la réponse est arrondie au demi-supérieur à 10 décimales."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Réponse : " + fmtSci(r.value);
ctx.legendB.textContent = "Somme : " + r.expr;
ctx.bar.setAttribute("aria-label", "Barre montrant la réponse " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Réponse (votre résultat)", fmtSci(r.value)],
["Réponse à 2 décimales", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0 }, { id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Le total est " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" d'intérêts simples à " + fmtNum(r.rate, 2) + "% par an pour " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + ", dans votre propre monnaie."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Intérêts gagnés : " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Montant de départ : " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts " + fmtNum(r.interest, 2) + " sur le total " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Montant de départ", fmtNum(r.principal, 2)],
["Intérêts simples", fmtNum(r.interest, 2)],
["Montant total (votre résultat)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "L'écart type nécessite au moins deux nombres. Saisissez deux nombres ou plus, séparés par des virgules." };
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
sentenceText: "L'écart type de vos " + r.nums.length + " nombres est " + fmtNum(r.value, 4) +
" (écart type de la population, calculé à partir de la moyenne de " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Écart type : " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Moyenne : " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Barre montrant l'écart type " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Nombre de chiffres", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Écart type (votre résultat)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("AUD", r.value) + " par an (" + fmtMoney("AUD", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("AUD", r.salary) + " après l'impôt sur le revenu et la contribution Medicare. Votre employeur paie aussi " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Impôt et contribution retirés : " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("AUD", r.value) + " sur le salaire " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("AUD", r.salary)],
["Impôt sur le revenu", "\u2212" + fmtMoney("AUD", r.tax)],
["Contribution Medicare (2 %)", "\u2212" + fmtMoney("AUD", r.levy)],
["Salaire net par an (votre résultat)", fmtMoney("AUD", r.value)],
["Salaire net par mois", fmtMoney("AUD", r.monthly)],
["Super payé par votre employeur (12 %, en plus)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("CAD", r.value) + " par an (" + fmtMoney("CAD", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("CAD", r.salary) + " après l'impôt fédéral sur le revenu, le RPC et l'AE. L'impôt provincial n'est pas inclus, et le Québec n'est pas couvert."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Impôt fédéral, RPC et AE retirés : " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("CAD", r.value) + " sur le salaire " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("CAD", r.salary)],
["Impôt fédéral sur le revenu", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["RPC2 (deuxième cotisation supplémentaire)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Assurance-emploi (AE)", "\u2212" + fmtMoney("CAD", r.ei)],
["Salaire net par an (votre résultat)", fmtMoney("CAD", r.value)],
["Salaire net par mois", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }, { id: "code", label: "Numéro du code fiscal", min: 0, max: 9999 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("GBP", r.value) + " par an (" + fmtMoney("GBP", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("GBP", r.salary) + " après l'impôt sur le revenu et l'assurance nationale, sur le code fiscal " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Impôt et assurance nationale retirés : " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("GBP", r.value) + " sur le salaire " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("GBP", r.salary)],
["Impôt sur le revenu", "\u2212" + fmtMoney("GBP", r.tax)],
["Assurance nationale (classe 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Salaire net par an (votre résultat)", fmtMoney("GBP", r.value)],
["Salaire net par mois", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Salaire annuel", min: 0 }],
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
sentenceText: "Votre salaire net est " + fmtMoney("USD", r.value) + " par an (" + fmtMoney("USD", r.monthly) +
" par mois) pour un salaire de " + fmtMoney("USD", r.salary) + " après l'impôt fédéral sur le revenu et le FICA. L'impôt d'État n'est pas inclus."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Salaire net : " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Impôt et FICA retirés : " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Barre montrant le salaire net " + fmtMoney("USD", r.value) + " sur le salaire " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Salaire brut", fmtMoney("USD", r.salary)],
["Impôt fédéral sur le revenu", "\u2212" + fmtMoney("USD", r.fed)],
["Sécurité sociale (6.2 %)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45 % plus 0.9 % supplémentaire si applicable)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Salaire net par an (votre résultat)", fmtMoney("USD", r.value)],
["Salaire net par mois", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "L'une des heures n'est pas valide. Les heures vont de 0 à 23 et les minutes de 0 à 59." };
var g = readNums(v, [{ id: "hours", label: "Heures à ajouter ou à soustraire", min: 0, max: 23 }, { id: "minutes", label: "Minutes à ajouter ou à soustraire", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "moins " : "plus ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Le temps entre " + fmtClock(r.start) + " et " + fmtClock(r.end) + " est " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " est " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Temps entre les deux heures : " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Barre montrant " + durText + " sur une journée complète");
renderTable(ctx.breakBody, [
["Temps entre les deux heures (votre résultat)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " moins " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Total de la facture", min: 0 }, { id: "tip", label: "Pourcentage de pourboire", min: 0, max: 100 }, { id: "people", label: "Nombre de personnes", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Chacun des " + fmtNum(r.people, 0) + " personnes paient " + fmtNum(r.value, 2) + ": la facture de " + fmtNum(r.bill, 2) +
" plus un pourboire de " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) font " + fmtNum(r.total, 2) + " au total, dans votre propre monnaie."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Chaque personne paie : " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Pourboire : " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant le pourboire " + fmtNum(r.tipAmt, 2) + " sur le total " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Pourboire (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Total à payer", fmtNum(r.total, 2)],
["Nombre de personnes", fmtNum(r.people, 0)],
["Chaque personne paie (votre résultat)", fmtNum(r.value, 2)],
["Pourboire par personne", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "Taux de TVA", min: 0, max: 100 }],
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
? "Le prix sans TVA est " + fmtNum(r.net, 2) + ": la TVA comprise dans " + fmtNum(r.gross, 2) + " à " + fmtNum(r.rate, 2) + "% font " + fmtNum(r.vat, 2) + "."
: "Le prix avec TVA est " + fmtNum(r.gross, 2) + ": TVA de " + fmtNum(r.vat, 2) + " à " + fmtNum(r.rate, 2) + "% sur " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "TVA : " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Prix net : " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant la TVA " + fmtNum(r.vat, 2) + " sur le prix brut " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Prix net (sans TVA)", fmtNum(r.net, 2)],
["TVA à " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Prix brut (TVA incluse)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " est " + fmtPct(r.value) + " de " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "La partie : " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Le reste du tout : " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Barre montrant " + fmtNum(r.a, 2) + " comme " + fmtPct(r.value) + " de " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Nombre entier", fmtNum(r.b, 2)],
["Part (votre résultat)", fmtPct(r.value)],
["Reste du tout (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};

ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Nombre d'actions", min: 0, allowZero: false }, { id: "price", label: "Prix de l'action", min: 0, allowZero: false }, { id: "div", label: "Dividende annuel par action", min: 0 }, { id: "divgrowth", label: "Croissance du dividende par an", min: -90, max: 100 }, { id: "pricegrowth", label: "Croissance du prix de l'action par an", min: -90, max: 100 }, { id: "years", label: "Années", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Taux d'impôt sur les dividendes", min: 0, max: 100 }],
          "Saisissez les actions, le prix, le dividende et les années et la projection apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "« Années » doit être un nombre entier d'années, car les dividendes ici sont versés une fois par an. Veuillez saisir un nombre entier." };
        }
        var reinvest = (v.reinvest || "reinvest") !== "cash";
        var startShares = shares, startPrice = price, startValue = shares * price;
        var totalDiv = 0, finalYearDiv = 0, rows = [];
        for (var y = 1; y <= years; y++) {
          var gross = shares * div;
          var net = gross * (1 - tax / 100);
          totalDiv += net;
          finalYearDiv = gross;
          if (reinvest) shares += net / price;
          rows.push({ year: y, gross: gross, net: net, sharesEnd: shares });
          div *= (1 + dg / 100);
          price *= (1 + pg / 100);
        }
        var endValue = shares * price;
        var yoc = startValue > 0 ? finalYearDiv / startValue * 100 : 0;
        return { state: "ok", value: endValue, startShares: startShares, startPrice: startPrice, startValue: startValue,
                 endShares: shares, endPrice: price, totalDiv: totalDiv, finalYearDiv: finalYearDiv, yoc: yoc,
                 years: years, reinvest: reinvest, tax: tax, rows: rows };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: fmtNum(r.startShares, 2) + " actions achetées pour " + fmtNum(r.startValue, 2) + " pourraient valoir " + fmtNum(r.value, 2) +
            " dans " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + ", en versant " + fmtNum(r.totalDiv, 2) +
            " de dividendes après impôt au fil du temps, dans votre propre devise. Les dividendes et les prix sont vos propres hypothèses, pas une promesse."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Croissance de la valeur : " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Valeur de départ : " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant la croissance de la valeur " + fmtNum(growth, 2) + " sur la valeur finale " + fmtNum(r.value, 2));
        var rows = [
          ["Valeur de départ (" + fmtNum(r.startShares, 2) + " actions à " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Total des dividendes reçus (après impôt)", fmtNum(r.totalDiv, 2)],
          ["Actions à la fin", fmtNum(r.endShares, 2)],
          ["Prix de l'action à la fin", fmtNum(r.endPrice, 2)],
          ["Valeur finale du portefeuille (votre résultat)", fmtNum(r.value, 2)],
          ["Revenu de dividendes de la dernière année (avant impôt)", fmtNum(r.finalYearDiv, 2)],
          ["Rendement sur coût (dividende de la dernière année ÷ valeur de départ)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Dividende de l'année " + row.year + " (après impôt)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Dividende annuel par action", min: 0 }, { id: "price", label: "Prix de l'action", min: 0, allowZero: false }],
          "Saisissez le dividende annuel par action et le prix de l'action et le rendement apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var div = g.values.div, price = g.values.price;
        var y = div / price * 100;
        return { state: "ok", value: y, div: div, price: price, yearly100: div * 100, monthly100: div * 100 / 12 };
      },
      format: function (r) { return fmtPct(r.value); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtPct(r.value),
          sentenceText: "Un dividende de " + fmtNum(r.div, 2) + " par an sur une action au prix de " + fmtNum(r.price, 2) +
            " donne un rendement du dividende de " + fmtPct(r.value) + ". Cent actions verseraient " + fmtNum(r.yearly100, 2) +
            " par an, environ " + fmtNum(r.monthly100, 2) + " par mois, dans votre propre devise."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Rendement du dividende : " + fmtPct(r.value);
        ctx.legendB.textContent = "Prix de l'action : " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant un rendement du dividende de " + fmtPct(r.value) + " sur une échelle jusqu'à 10%");
        var rows = [
          ["Dividende annuel par action", fmtNum(r.div, 2)],
          ["Prix de l'action", fmtNum(r.price, 2)],
          ["Rendement du dividende (votre résultat)", fmtPct(r.value)],
          ["Dividende annuel pour 100 actions", fmtNum(r.yearly100, 2)],
          ["Revenu mensuel moyen pour 100 actions", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Dividende par action nécessaire pour un rendement de " + target + "% à ce prix", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Montant du dividende", min: 0, allowZero: false }],
          "Saisissez le montant du dividende et choisissez le pays et les taux, et l'impôt apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var amount = g.values.amount;
        var country = (v.country || "us") === "ca" ? "ca" : "us";
        if (country === "us") {
          var rate = Number(v.usrate) || 0;
          var qualified = (v.ustype || "qualified") !== "nonqualified";
          var base = amount * rate / 100;
          var niit = (v.niit || "no") === "yes" ? amount * 0.038 : 0;
          var tax = base + niit;
          return { state: "ok", value: tax, country: country, amount: amount, tax: tax, after: amount - tax,
                   rate: rate, qualified: qualified, niit: niit };
        }
        var eligible = String(v.catype || "eligible") !== "noneligible";
        var crate = Number(v.carate) || 0;
        var factor = eligible ? 1.38 : 1.15;
        var taxable = amount * factor;
        var fed = taxable * crate / 100;
        var credit = taxable * (eligible ? 0.150198 : 0.090301);
        var net = Math.max(0, fed - credit);
        return { state: "ok", value: net, country: country, amount: amount, tax: net, after: amount - net,
                 eligible: eligible, crate: crate, taxable: taxable, fed: fed, credit: credit };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var rows;
        if (r.country === "us") {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "L'impôt fédéral américain sur un dividende " + (r.qualified ? "qualifié" : "non qualifié") + " de " + fmtNum(r.amount, 2) +
              " à " + fmtNum(r.rate, 2) + " %" + (r.niit > 0 ? ", plus l'impôt sur le revenu net d'investissement de 3.8 %," : "") +
              " est de " + fmtNum(r.tax, 2) + ", ce qui laisse " + fmtNum(r.after, 2) + " après impôt, en dollars américains. L'impôt d'État n'est pas inclus."
          });
          rows = [
            ["Montant du dividende", fmtNum(r.amount, 2)],
            ["Type de dividende", r.qualified ? "Qualifié" : "Non qualifié"],
            ["Taux fédéral choisi", fmtPct(r.rate)],
            ["Impôt fédéral à ce taux", fmtNum(r.amount * r.rate / 100, 2)],
            ["Impôt sur le revenu net d'investissement (3.8 %)", fmtNum(r.niit, 2)],
            ["Impôt fédéral total (votre résultat)", fmtNum(r.tax, 2)],
            ["Dividende restant après impôt", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "L'impôt fédéral canadien sur un dividende " + (r.eligible ? "admissible" : "non admissible") + " de " + fmtNum(r.amount, 2) +
              " à un taux marginal fédéral de " + fmtNum(r.crate, 2) + " % est de " + fmtNum(r.tax, 2) +
              " après le crédit d'impôt fédéral pour dividendes, ce qui laisse " + fmtNum(r.after, 2) + " après impôt fédéral, en dollars canadiens. L'impôt provincial et le crédit provincial ne sont pas inclus."
          });
          rows = [
            ["Montant du dividende", fmtNum(r.amount, 2)],
            ["Type de dividende", r.eligible ? "Admissible" : "Non admissible"],
            ["Montant majoré (imposable)", fmtNum(r.taxable, 2)],
            ["Impôt fédéral avant le crédit", fmtNum(r.fed, 2)],
            ["Crédit d'impôt fédéral pour dividendes", "−" + fmtNum(r.credit, 2)],
            ["Impôt fédéral net (votre résultat)", fmtNum(r.tax, 2)],
            ["Dividende restant après impôt fédéral", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Impôt : " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Vous gardez : " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant un impôt de " + fmtNum(r.tax, 2) + " sur le dividende de " + fmtNum(r.amount, 2));
        renderTable(ctx.breakBody, rows);
      },
      init: function (ctx) {
        var countryEl = ctx.inputs.country;
        if (!countryEl) return;
        var groups = { us: ["ustype", "usrate", "niit"], ca: ["catype", "carate"] };
        var sync = function () {
          var c = countryEl.value === "ca" ? "ca" : "us";
          ["us", "ca"].forEach(function (k) {
            groups[k].forEach(function (id) {
              var el = ctx.inputs[id];
              if (!el) return;
              var wrap = el.closest ? el.closest(".field") : null;
              if (wrap) wrap.style.display = (k === c) ? "" : "none";
            });
          });
        };
        countryEl.addEventListener("change", function () { sync(); if (ctx.rerender) ctx.rerender(); });
        sync();
      }
    };


    ENGINES["boat-loan"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Prix du bateau", min: 0, allowZero: false },
          { id: "down", label: "Apport initial", min: 0 },
          { id: "years", label: "Durée du prêt (années)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Taux d’intérêt (TAEG)", min: 0, max: 40 }
        ], "Saisissez le prix du bateau, l’apport, la durée et le taux et la mensualité apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "« Durée du prêt (années) » doit être un nombre entier d’années, comme 5 ou 10. Veuillez saisir un nombre entier." };
        if (down >= price) return { state: "invalid", message: "L’apport initial doit être inférieur au prix du bateau, sinon il ne reste rien à emprunter. Veuillez saisir un apport plus petit." };
        if (price > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var s = amortSchedule(loan, apr, years);
        var totalPayments = s.payment * years * 12;
        return { state: "ok", value: s.payment, price: price, down: down, loan: loan, years: years, apr: apr,
                 totalInterest: s.totalInterest, totalPayments: totalPayments, totalCost: down + totalPayments, yearly: s.yearly };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Emprunter " + fmtNum(r.loan, 2) + " sur " + r.years + pluralWord(r.years, " an", " ans") + " à " + fmtNum(r.apr, 2) + "% coûte " + fmtNum(r.value, 2) + " par mois. Les intérêts seuls s’élèvent à " + fmtNum(r.totalInterest, 2) + ", donc le bateau coûte " + fmtNum(r.totalCost, 2) + " tout compris, apport initial inclus."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Intérêts : " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Prêt remboursé : " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant que les intérêts représentent " + fmtNum(ipct, 1) + " pour cent de tout ce que vous payez au prêteur");
        var rows = [
          ["Prix du bateau", fmtNum(r.price, 2)],
          ["Apport initial", fmtNum(r.down, 2)],
          ["Montant emprunté", fmtNum(r.loan, 2)],
          ["Mensualité (votre résultat)", fmtNum(r.value, 2)],
          ["Intérêts totaux sur le prêt", fmtNum(r.totalInterest, 2)],
          ["Total de tous les paiements", fmtNum(r.totalPayments, 2)],
          ["Coût total, apport initial inclus", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Solde restant après l’année " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Montant d’achat", min: 0, allowZero: false },
          { id: "rate", label: "Taux d’intérêt", min: 0, max: 20 },
          { id: "years", label: "Années de détention", min: 0, allowZero: false, max: 30 }
        ], "Choisissez une série, saisissez le montant, le taux et la durée de détention du titre et la valeur apparaît ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "« Années de détention » doit être en demi-années entières (0,5, 1, 1,5, 2 …) car les intérêts des titres d’épargne sont ajoutés tous les six mois. Veuillez l’ajuster." };
        if (amount > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var value = amount * Math.pow(1 + rate / 200, per);
        var guaranteed = false;
        if (series === "ee" && years >= 20 && value < amount * 2) { value = amount * 2; guaranteed = true; }
        var redeem = value, penalty = 0;
        if (years < 5) {
          redeem = amount * Math.pow(1 + rate / 200, Math.max(0, per - 0.5));
          if (series === "ee" && years >= 20) redeem = value;
          penalty = value - redeem;
        }
        return { state: "ok", value: value, amount: amount, rate: rate, years: years, series: series,
                 interest: value - amount, redeem: redeem, penalty: penalty, guaranteed: guaranteed };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var name = r.series === "ee" ? "Series EE" : "Series I";
        var sentence = "Un titre " + fmtNum(r.amount, 2) + " " + name + " rapportant " + fmtNum(r.rate, 2) + "% vaudrait " + fmtNum(r.value, 2) + " après " + fmtSci(r.years) + pluralWord(r.years, " an", " ans") + " — " + fmtNum(r.interest, 2) + " de cela sont des intérêts.";
        if (r.guaranteed) sentence += " Le chiffre utilise la garantie du Trésor selon laquelle un titre Series EE vaut au moins le double de son prix d’achat à 20 ans, car le taux seul n’y suffit pas.";
        if (r.penalty > 0) sentence += " Un retrait avant 5 ans ferait perdre les 3 derniers mois d’intérêts, donnant " + fmtNum(r.redeem, 2) + " à la place.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Intérêts gagnés : " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Vous avez mis : " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant que les intérêts représentent " + fmtNum(ipct, 1) + " pour cent de la valeur du titre");
        var rows = [
          ["Série du titre", name],
          ["Montant d’achat", fmtNum(r.amount, 2)],
          ["Taux d’intérêt utilisé", fmtNum(r.rate, 2) + "%"],
          ["Années de détention", fmtSci(r.years)],
          ["Intérêts gagnés", fmtNum(r.interest, 2)],
          ["Valeur actuelle (votre résultat)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["Garantie de doublement à 20 ans appliquée", "Oui — valeur portée à " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Valeur en cas de retrait aujourd’hui (3 mois d’intérêts perdus)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Prix du logement", min: 0, allowZero: false },
          { id: "down", label: "Apport initial", min: 0 },
          { id: "income", label: "Revenu d’indépendant (moyenne sur 2 ans)", min: 0, allowZero: false },
          { id: "debts", label: "Dettes mensuelles", min: 0 },
          { id: "rate", label: "Taux d’intérêt", min: 0, max: 30 },
          { id: "years", label: "Durée du prêt (années)", min: 0, allowZero: false, max: 40 }
        ], "Saisissez le prix du logement, l’apport, votre revenu moyen d’indépendant, vos dettes, le taux et la durée et la mensualité et les ratios apparaissent ici — aucun bouton à presser.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "« Durée du prêt (années) » doit être un nombre entier d’années, comme 15 ou 30. Veuillez saisir un nombre entier." };
        if (down >= price) return { state: "invalid", message: "L’apport initial doit être inférieur au prix du logement, sinon il ne reste rien à emprunter. Veuillez saisir un apport plus petit." };
        if (price > LIMIT || income > LIMIT) return { state: "limit", message: LIMIT_MSG };
        var loan = price - down;
        var pmt = monthlyPayment(loan, rate, years);
        var mi = income / 12;
        var front = pmt / mi * 100, back = (pmt + debts) / mi * 100;
        var maxPmt = Math.min(0.28 * mi, 0.43 * mi - debts);
        if (maxPmt < 0) maxPmt = 0;
        var maxLoan = 0;
        if (maxPmt > 0) {
          if (rate === 0) maxLoan = maxPmt * years * 12;
          else { var mr = rate / 100 / 12, n = years * 12; maxLoan = maxPmt * (1 - Math.pow(1 + mr, -n)) / mr; }
        }
        return { state: "ok", value: pmt, price: price, down: down, loan: loan, income: income, debts: debts,
                 rate: rate, years: years, mi: mi, front: front, back: back, maxPmt: maxPmt,
                 maxLoan: maxLoan, maxPrice: maxLoan + down, within: pmt <= maxPmt + 1e-9 };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var verdict = r.within
          ? "Cette mensualité se situe dans les repères 28/43 que les prêteurs utilisent couramment."
          : "Cette mensualité est au-dessus des repères 28/43 que les prêteurs utilisent couramment — sur ces chiffres, la plus grande mensualité dans les repères est " + fmtNum(r.maxPmt, 2) + ", ce qui permet un logement autour de " + fmtNum(r.maxPrice, 2) + " avec votre apport initial.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "La mensualité sur " + fmtNum(r.loan, 2) + " à " + fmtNum(r.rate, 2) + "% sur " + r.years + " ans est de " + fmtNum(r.value, 2) + " par mois. Par rapport à un revenu mensuel moyen de " + fmtNum(r.mi, 2) + " cela donne un ratio initial de " + fmtNum(r.front, 2) + "% et un ratio total de " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Ratio total : " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Limite repère courante : 43 %";
        ctx.bar.setAttribute("aria-label", "Barre montrant le ratio total " + fmtNum(r.back, 2) + " pour cent par rapport à la limite repère de 43 pour cent");
        renderTable(ctx.breakBody, [
          ["Prix du logement", fmtNum(r.price, 2)],
          ["Apport initial", fmtNum(r.down, 2)],
          ["Montant emprunté", fmtNum(r.loan, 2)],
          ["Mensualité (votre résultat)", fmtNum(r.value, 2)],
          ["Revenu mensuel moyen (moyenne sur 2 ans ÷ 12)", fmtNum(r.mi, 2)],
          ["Ratio initial (mensualité seule)", fmtNum(r.front, 2) + "%"],
          ["Ratio total (mensualité + dettes)", fmtNum(r.back, 2) + "%"],
          ["Plus grande mensualité dans les repères 28/43", fmtNum(r.maxPmt, 2)],
          ["Logement le plus cher dans les repères (avec votre apport initial)", fmtNum(r.maxPrice, 2)],
          ["Dans les repères 28/43 ?", r.within ? "Oui" : "Non"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Saisissez une expression ci-dessus — par exemple 36/48, 7/4, 12:18 ou 2x+3x — et la forme simplifiée apparaît ici. Choisissez d’abord le type d’expression." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + " » n’est pas une fraction que cet outil peut lire. Utilisez la forme numérateur/dénominateur avec des nombres entiers, comme 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Le bas d’une fraction ne peut pas être 0 — la division par zéro n’a pas de réponse. Veuillez changer le nombre du bas." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Le plus grand commun diviseur de " + Math.abs(num) + " et " + den + " est " + d + ".");
          if (d > 1) steps.push("Divisez le haut et le bas par " + d + " : " + num + " ÷ " + d + " = " + rn + " et " + den + " ÷ " + d + " = " + rd + ".");
          else steps.push("Le haut et le bas ne partagent aucun facteur commun supérieur à 1, donc la fraction est déjà sous sa forme la plus simple.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Fraction";
          } else {
            kindLabel = "Nombre mixte";
            if (rd === 1) { result = String(rn); steps.push("Le bas divise le haut exactement, donc la réponse est le nombre entier " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Le haut est plus petit que le bas, donc cela reste une fraction propre : " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Divisez " + rn + " par " + rd + " : cela fait " + whole + " entier avec " + rem + " restant, donnant le nombre mixte " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + " » n’est pas un ratio que cet outil peut lire. Utilisez la forme a:b, comme 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + " » n’est pas un ratio que cet outil peut lire. Les deux côtés de a:b doivent être des nombres, comme 12:18." };
          if (b === 0) return { state: "invalid", message: "Le second nombre d’un ratio ne peut pas être 0. Veuillez le changer." };
          if (a < 0 || b < 0) return { state: "invalid", message: "Cet outil de ratio fonctionne avec des nombres positifs. Veuillez retirer le signe moins." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Multipliez les deux côtés par " + scale + " pour éliminer les décimales : " + ai + ":" + bi + ".");
          steps.push("Le plus grand commun diviseur de " + ai + " et " + bi + " est " + g2 + ".");
          if (g2 > 1) steps.push("Divisez les deux côtés par " + g2 + " : " + ai + " ÷ " + g2 + " = " + (ai / g2) + " et " + bi + " ÷ " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Ratio";
        } else {
          kindLabel = "Algèbre";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + " » n’est pas une fraction algébrique que cet outil peut lire. Utilisez la forme 6x/9 — un terme sur un nombre entier." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Le bas d’une fraction ne peut pas être 0. Veuillez le changer." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "Cet outil simplifie les coefficients entiers. Veuillez utiliser un nombre entier devant la variable." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Le plus grand commun diviseur de " + ci + " et " + dn + " est " + gg + ".");
            if (gg > 1) steps.push("Divisez le coefficient et le bas par " + gg + " : " + ci + " ÷ " + gg + " = " + (ci / gg) + " et " + dn + " ÷ " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + " » n’est pas une expression que cet outil peut lire. Utilisez des termes comme 2x+3x ou 10x-4x." };
            var groups = {}, order = [], bad = null;
            for (i = 0; i < tokens.length; i++) {
              var tk = tokens[i], sign = 1;
              if (tk.charAt(0) === "+") tk = tk.slice(1);
              else if (tk.charAt(0) === "-") { sign = -1; tk = tk.slice(1); }
              var mm = tk.match(/^(\d+(?:\.\d+)?)?([a-zA-Z]*)$/);
              if (!mm || (mm[1] === undefined && mm[2] === "")) { bad = tokens[i]; break; }
              var cf = mm[1] === undefined || mm[1] === "" ? 1 : parseFloat(mm[1]);
              var key = mm[2] || "";
              if (!(key in groups)) { groups[key] = 0; order.push(key); }
              groups[key] += sign * cf;
            }
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + " » n’est pas une expression que cet outil peut lire. Utilisez des termes simples comme 2x+3x, 10x-4x ou 3x+2y — une variable par terme, sans parenthèses ni puissances." };
            var keys = order.filter(function (k) { return Math.abs(groups[k]) > 1e-12; });
            keys.sort(function (x, y) { if (x === "") return 1; if (y === "") return -1; return x < y ? -1 : 1; });
            if (!keys.length) result = "0";
            else {
              result = keys.map(function (k, ix) {
                var c = groups[k], ac = Math.abs(c);
                var term = k === "" ? fmtSci(ac) : (ac === 1 ? k : fmtSci(ac) + k);
                if (ix === 0) return (c < 0 ? "-" : "") + term;
                return (c < 0 ? " - " : " + ") + term;
              }).join("");
            }
            var combined = order.filter(function (k) { return true; }).length;
            steps.push("Regroupez les termes semblables — les termes avec exactement la même partie variable.");
            steps.push("Additionnez les coefficients dans chaque groupe et gardez la partie variable inchangée.");
            if (keys.length < combined) steps.push("Les groupes dont la somme est zéro disparaissent complètement.");
          }
          barPct = 100;
        }
        return { state: "ok", value: result, result: result, steps: steps, barPct: barPct, kindLabel: kindLabel, typed: raw };
      },
      format: function (r) { return r.result; },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.result,
          sentenceText: r.typed + " se simplifie en " + r.result + ". Les étapes ci-dessous montrent exactement comment on y arrive — rien n’est arrondi ni caché."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Simplifié : " + r.result;
        ctx.legendB.textContent = "Vous avez saisi : " + r.typed;
        ctx.bar.setAttribute("aria-label", "Barre pour le résultat simplifié " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Étape " + (ix + 1), s]; });
        rows.push([r.kindLabel + " sous sa forme la plus simple (votre résultat)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };


ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0 }, { id: "contribution", label: "Versement annuel", min: 0 }, { id: "years", label: "Années", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Rendement annuel supposé de l'indice", min: -100, max: 100 }, { id: "cap", label: "Plafond", min: 0, max: 100 }, { id: "floor", label: "Plancher", min: 0, max: 100 }, { id: "participation", label: "Taux de participation", min: 0, max: 1000 }],
          "Saisissez le montant de départ, le versement annuel, les années et les règles de crédit et la valeur illustrée apparaît ici \u2014 sans bouton à presser.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Le plancher ne peut pas être au-dessus du plafond. Abaissez le plancher ou relevez le plafond et l'illustration apparaît ici." };
        var credited = Math.min(cap, Math.max(floor, idx * part / 100));
        var fullYears = Math.floor(years), frac = years - fullYears;
        var bal = p, paidIn = p, y;
        for (y = 0; y < fullYears; y++) { bal = bal * (1 + credited / 100) + contrib; paidIn += contrib; }
        if (frac > 0) { bal = bal * (1 + credited / 100 * frac) + contrib * frac; paidIn += contrib * frac; }
        return { state: "ok", value: bal, principal: p, contrib: contrib, years: years, credited: credited, paidIn: paidIn, growth: bal - paidIn };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Avec un taux crédité de " + fmtPct(r.credited) + " par an, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " par an atteint " + fmtNum(r.value, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") +
            ". Ceci est une illustration du fonctionnement du crédit indexé \u2014 pas un devis de police ni un conseil en assurance."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Croissance créditée : " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Argent que vous avez versé : " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant la croissance créditée " + fmtNum(r.growth, 2) + " sur la valeur finale " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Montant de départ", fmtNum(r.principal, 2)],
          ["Versements ajoutés", fmtNum(r.paidIn - r.principal, 2)],
          ["Total que vous avez versé", fmtNum(r.paidIn, 2)],
          ["Croissance créditée", fmtNum(r.growth, 2)],
          ["Taux crédité chaque année", fmtPct(r.credited)],
          ["Valeur finale (votre résultat)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Saisissez le montant cible et les chiffres que vous connaissez, choisissez ce qu'il faut trouver, et le chiffre manquant apparaît ici \u2014 sans bouton à presser.";
        var gF = readNums(v, [{ id: "futureValue", label: "Valeur future cible", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }, { id: "years", label: "Années", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0, allowZero: false }, { id: "years", label: "Années", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0, allowZero: false }, { id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Avec un taux de zéro, l'argent ne croît jamais, donc le temps ne peut pas être calculé. Saisissez un taux supérieur à zéro." };
        if (fv <= p) return { state: "invalid", message: "La cible n'est pas au-dessus du montant de départ, donc il n'y a pas de temps de croissance à calculer. Saisissez une cible au-dessus du montant de départ." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "une fois par an" : r.n + " fois par an";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Pour atteindre " + fmtNum(r.fv, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") + " à " + fmtPct(r.rate) +
            " par an, composé " + nText + ", vous devez commencer avec " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " atteint " + fmtNum(r.fv, 2) + " en " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") +
            " seulement si le taux annuel est de " + fmtPct(r.rate) + ", composé " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " a besoin de " + fmtNum(r.years, 2) + " ans pour atteindre " + fmtNum(r.fv, 2) + " à " + fmtPct(r.rate) +
            " par an, composé " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Montant de départ (votre résultat) : " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Valeur future cible : " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Barre montrant le montant de départ " + fmtNum(r.principal, 2) + " sur la valeur future cible " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Croissance nécessaire : " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Montant de départ : " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Barre montrant la croissance nécessaire " + fmtNum(r.fv - r.principal, 2) + " sur la valeur future cible " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Valeur future cible", fmtNum(r.fv, 2)],
          ["Montant de départ" + (r.mode === "principal" ? " (votre résultat)" : ""), fmtNum(r.principal, 2)],
          ["Taux annuel" + (r.mode === "rate" ? " (votre résultat)" : ""), fmtPct(r.rate)],
          ["Années" + (r.mode === "ans" ? " (votre résultat)" : ""), fmtNum(r.years, 2)],
          ["Capitalisation", r.n === 1 ? "Une fois par an" : r.n + " fois par an"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Montant de départ", min: 0 }, { id: "rate", label: "Taux d'intérêt annuel", min: 0, max: 100 }, { id: "years", label: "Années", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Montant retiré à chaque période", min: 0 }],
          "Saisissez le montant de départ, le taux annuel, les années et le montant que vous retirez et le solde restant apparaît ici \u2014 sans bouton à presser.");
        if (!g.ok) return g;
        var p = g.values.principal, rate = g.values.rate, years = g.values.years, w = g.values.withdrawal;
        var n = Number(v.times) || 12;
        var i = rate / 100 / n, periods = Math.round(n * years);
        var bal = p, totW = 0, totI = 0, depPeriod = 0, k, interest, taken;
        for (k = 1; k <= periods; k++) {
          interest = bal * i; bal += interest; totI += interest;
          taken = Math.min(w, bal); bal -= taken; totW += taken;
          if (bal <= 0) { bal = 0; depPeriod = k; break; }
        }
        return { state: "ok", value: bal, principal: p, rate: rate, years: years, n: n, withdrawal: w, totW: totW, totI: totI, depPeriod: depPeriod, periods: periods };
      },
      format: function (r) { return fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var freq = r.n === 1 ? "chaque année" : r.n === 2 ? "chaque semestre" : r.n === 4 ? "chaque trimestre" : r.n === 12 ? "chaque mois" : "chaque période";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " à " + fmtPct(r.rate) + " par an, en retirant " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", s'épuise en année " + Math.ceil(r.depPeriod / r.n) + " \u2014 après cela il ne reste rien à retirer. Au total vous avez retiré " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " à " + fmtPct(r.rate) + " par an, en retirant " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", laisse " + fmtNum(r.value, 2) + " après " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "an", "ans") +
            ". Vous avez retiré " + fmtNum(r.totW, 2) + " en cours de route.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Intérêts gagnés : " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Montant de départ : " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Barre montrant les intérêts gagnés " + fmtNum(r.totI, 2) + " face à un montant de départ de " + fmtNum(r.principal, 2));
        var rows = [
          ["Montant de départ", fmtNum(r.principal, 2)],
          ["Intérêts gagnés", fmtNum(r.totI, 2)],
          ["Total retiré", fmtNum(r.totW, 2)],
          ["Solde final (votre résultat)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["L'argent s'épuise", "Année " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Âge en années", min: 10, max: 100 }, { id: "weight", label: "Poids en kilogrammes", min: 30, max: 300 }, { id: "height", label: "Taille en centimètres", min: 100, max: 250 }],
          "Saisissez votre âge, votre poids et votre taille et votre âge métabolique apparaît ici \u2014 sans bouton à presser.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CMasse grasse\u201D doit être un pourcentage entre 1 et 70, ou la case doit rester vide. Vérifiez le chiffre et réessayez." };
        }
        var c = 10 * w + 6.25 * h + (sex === "female" ? -161 : 5);
        var bmr, method;
        if (bf !== null) { bmr = 370 + 21.6 * (w * (1 - bf / 100)); method = "katch"; }
        else { bmr = c - 5 * age; method = "msj"; }
        var rawAge = (c - bmr) / 5;
        var met = roundHalfUp(Math.max(10, Math.min(90, rawAge)), 0);
        return { state: "ok", value: met, bmr: bmr, age: age, sex: sex, bf: bf, method: method, weight: w, height: h };
      },
      format: function (r) { return fmtNum(r.value, 0); },
      render: function (ctx, r) {
        var diff = r.value - r.age;
        var diffText = diff === 0 ? "le même que votre âge réel" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " an " : " ans ") + (diff > 0 ? "de plus que votre âge réel" : "de moins que votre âge réel");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Votre dépense au repos (BMR) est d'environ " + fmtNum(r.bmr, 0) + " calories par jour. Sur la courbe d'âge de Mifflin-St Jeor, c'est la dépense d'une personne de " +
            fmtNum(r.value, 0) + " ans avec votre corpulence, donc votre âge métabolique est d'environ " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". C'est une estimation seulement, pas une mesure médicale."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Âge métabolique : " + fmtNum(r.value, 0) + " ans";
        ctx.legendB.textContent = "Votre âge réel : " + fmtNum(r.age, 0) + " ans";
        ctx.bar.setAttribute("aria-label", "Barre montrant l'âge métabolique " + fmtNum(r.value, 0) + " sur une échelle jusqu'à 90 ans");
        renderTable(ctx.breakBody, [
          ["Votre âge réel", fmtNum(r.age, 0) + " ans"],
          ["Dépense au repos (BMR)", fmtNum(r.bmr, 0) + " calories par jour"],
          ["Méthode BMR", r.method === "katch" ? "Katch-McArdle (utilise votre masse grasse)" : "Équation de Mifflin-St Jeor"],
          ["Âge métabolique (votre résultat)", fmtNum(r.value, 0) + " ans"],
          ["Comparé à votre âge réel", diff === 0 ? "Le même" : Math.abs(diff) + (Math.abs(diff) === 1 ? " an " : " ans ") + (diff > 0 ? "plus âgé" : "plus jeune")]
        ]);
      }
    };
