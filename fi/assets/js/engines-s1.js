ENGINES["age"] = {
compute: function (v) {
var dobRaw = (v.dob || "").trim(), asofRaw = (v.asof || "").trim();
if (dobRaw === "" || asofRaw === "") {
return { state: "empty", message: "Pick your date of birth and the date to measure to, and your exact age appears here \u2014 no button to press." };
}
var dob = parseDate(dobRaw), asof = parseDate(asofRaw);
if (!dob || !asof) return { state: "invalid", message: "Toinen päivämääristä ei ole todellinen kalenteripäivämäärä. Valitse molemmat päivämäärät kalenteriruuduista." };
if (dob < new Date(Date.UTC(1900, 0, 1))) return { state: "invalid", message: "Syntymäpäivän on oltava vuonna 1900 tai myöhemmin. Valitse myöhempi päivämäärä." };
if (asof < dob) return { state: "invalid", message: "Syntymäpäivä on päivämäärän jälkeen, johon mittaat. Valitse syntymäpäivä kyseisenä päivänä tai sitä ennen." };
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
return r.years + (r.years === 1 ? " vuosi, " : " vuotta, ") + r.months + (r.months === 1 ? " kuukausi, " : " kuukautta, ") + r.days + (r.days === 1 ? " päivä" : " päivää");
},
render: function (ctx, r) {
var text = r.years + (r.years === 1 ? " vuosi, " : " vuotta, ") + r.months + (r.months === 1 ? " kuukausi, " : " kuukautta, ") + r.days + (r.days === 1 ? " päivä" : " päivää");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: text,
sentenceText: "Ikäsi on " + text + " \u2014 that is " + fmtNum(r.totalDays, 0) + " päivää yhteensä."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.years)));
ctx.legendA.textContent = "Ikä: " + text;
ctx.legendB.textContent = "Päiviä eletty yhteensä: " + fmtNum(r.totalDays, 0);
ctx.bar.setAttribute("aria-label", "Palkki näyttää iän vuosina " + r.years + " asteikolla 100:aan");
renderTable(ctx.breakBody, [
["Ikä (tuloksesi)", text],
["Kuukaudet yhteensä", fmtNum(r.totalMonths, 0)],
["Viikot yhteensä", fmtNum(r.totalWeeks, 0)],
["Päivien kokonaismäärä", fmtNum(r.totalDays, 0)]
]);
}
};
ENGINES["auto-loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Auton hinta", min: 0 }, { id: "deposit", label: "Deposit", min: 0 }, { id: "rate", label: "Korko", min: 0, max: 100 }, { id: "years", label: "Kausi vuosina", min: 0, allowZero: false, max: 10 }],
"Type the car price, deposit, interest rate and term and the monthly payment appears here \u2014 no button to press.");
if (!g.ok) return g;
var price = g.values.price, deposit = g.values.deposit, rate = g.values.rate, years = g.values.years;
if (deposit > price) {
return { state: "invalid", message: "Käsiraha ei voi olla suurempi kuin auton hinta. Laske käsirahaa tai nosta hintaa." };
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
sentenceText: "Kuukausimaksusi on " + fmtNum(r.value, 2) + " lainaamalla " + fmtNum(r.borrowed, 2) +
" (auto, jonka hinta on " + fmtNum(r.price, 2) + " miinus käsiraha " + fmtNum(r.deposit, 2) + ") " +
fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kokonaiskorko: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Lainattu summa: " + fmtNum(r.borrowed, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kokonaiskoron " + fmtNum(r.interest, 2) + " maksetusta kokonaissummasta " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Auton hinta", fmtNum(r.price, 2)],
["Deposit", "\u2212" + fmtNum(r.deposit, 2)],
["Lainattu summa", fmtNum(r.borrowed, 2)],
["Kuukausimaksu (tuloksesi)", fmtNum(r.value, 2)],
["Kokonaiskorko", fmtNum(r.interest, 2)],
["Maksettu yhteensä " + fmtNum(r.years, 0) + " vuotta", fmtNum(r.total, 2)]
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
if (h < 50 || h > 250) return { state: "invalid", message: "Pituuden senttimetreinä on oltava 50 ja 250 välillä. Kirjoita pituus kyseisellä alueella." };
if (w < 10 || w > 400) return { state: "invalid", message: "Painon kilogrammoina on oltava 10 ja 400 välillä. Kirjoita paino kyseisellä alueella." };
} else {
if (h < 20 || h > 100) return { state: "invalid", message: "Pituuden tuumina on oltava 20 ja 100 välillä. Kirjoita pituus kyseisellä alueella." };
if (w < 22 || w > 880) return { state: "invalid", message: "Painon paunoina on oltava 22 ja 880 välillä. Kirjoita paino kyseisellä alueella." };
}
var bmi = (units === "metric") ? w / Math.pow(h / 100, 2) : 703 * w / (h * h);
var cat = (bmi < 18.5) ? "underweight" : (bmi < 25) ? "terve paino" : (bmi < 30) ? "overweight" : "obesity";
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
sentenceText: "BMI:si on " + fmtNum(r.value, 1) + " (" + r.cat + "). BMI is a guide only \u2014 it does not measure body fat, muscle or health on its own."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 40 * 100)));
ctx.legendA.textContent = "BMI:si: " + fmtNum(r.value, 1);
ctx.legendB.textContent = "Terve paino pituudellesi: " + fmtNum(r.low, 1) + " " + fmtNum(r.high, 1) + r.unitW;
ctx.bar.setAttribute("aria-label", "Palkki näyttää BMI:si " + fmtNum(r.value, 1) + " asteikolla 40:een");
renderTable(ctx.breakBody, [
["Weight", fmtNum(r.weight, 1) + r.unitW],
["Height", fmtNum(r.height, 1) + (r.units === "metric" ? " cm" : " ")],
["BMI (tuloksesi)", fmtNum(r.value, 1)],
["Category", r.cat],
["Terve painoalue pituudellesi", fmtNum(r.low, 1) + " " + fmtNum(r.high, 1) + r.unitW]
]);
}
};
ENGINES["bmr"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Paino kilogrammoina", min: 30, max: 300 }, { id: "height", label: "Pituus senttimetreinä", min: 100, max: 250 }, { id: "age", label: "Ikä vuosina", min: 10, max: 100 }],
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
sentenceText: "Perusaineenvaihduntasi (BMR) on noin " + fmtNum(r.value, 0) + " calories a day \u2014 what your body burns at complete rest. Moving around and exercise burn more on top of this."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 3000 * 100)));
ctx.legendA.textContent = "BMR: " + fmtNum(r.value, 0) + " kaloria päivässä";
ctx.legendB.textContent = "Päivittäinen tarve kevyellä aktiivisuudella: " + fmtNum(Math.round(r.value * 1.375), 0) + " kaloria";
ctx.bar.setAttribute("aria-label", "Palkki näyttää BMR:n " + fmtNum(r.value, 0) + " asteikolla 3,000:een");
renderTable(ctx.breakBody, [
["BMR levossa (tuloksesi)", fmtNum(r.value, 0) + " kaloria päivässä"],
["Daily need, little exercise (BMR \u00d7 1.2)", fmtNum(Math.round(r.value * 1.2), 0) + " kaloria päivässä"],
["Daily need, light exercise (BMR \u00d7 1.375)", fmtNum(Math.round(r.value * 1.375), 0) + " kaloria päivässä"],
["Daily need, moderate exercise (BMR \u00d7 1.55)", fmtNum(Math.round(r.value * 1.55), 0) + " kaloria päivässä"]
]);
}
};
ENGINES["calorie-tdee"] = {
compute: function (v) {
var g = readNums(v, [{ id: "weight", label: "Paino kilogrammoina", min: 30, max: 300 }, { id: "height", label: "Pituus senttimetreinä", min: 100, max: 250 }, { id: "age", label: "Ikä vuosina", min: 10, max: 100 }],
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
sentenceText: "Päivittäinen kaloritarpeesi (TDEE) on noin " + fmtNum(r.value, 0) + " kaloria päivässä. Se on lepokulutuksesi " +
fmtNum(r.bmr, 0) + " kaloria kertaa aktiivisuuskerroin " + r.act + ". Se on vain ohje, ei ruokavaliosuunnitelma."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 4000 * 100)));
ctx.legendA.textContent = "Päivittäiset kalorit (TDEE): " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Lepokulutus (BMR): " + fmtNum(r.bmr, 0);
ctx.bar.setAttribute("aria-label", "Palkki näyttää päivittäiset kalorit " + fmtNum(r.value, 0) + " asteikolla 4,000:een");
renderTable(ctx.breakBody, [
["Lepokulutus (BMR)", fmtNum(r.bmr, 0) + " kaloria päivässä"],
["Aktiivisuuskerroin", String(r.act)],
["Päivittäiset kalorit, TDEE (tuloksesi)", fmtNum(r.value, 0) + " kaloria päivässä"],
["Pudottaaksesi noin puoli kiloa viikossa", fmtNum(r.value - 500, 0) + " kaloria päivässä"],
["Nostaaksesi painoa hitaasti", fmtNum(r.value + 500, 0) + " kaloria päivässä"]
]);
}
};
ENGINES["compound-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0 }, { id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: fmtNum(r.principal, 2) + " kasvaa " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") +
" " + fmtNum(r.rate, 2) + "% vuodessa, korkoa korolle " + (r.n === 1 ? "kerran vuodessa" : r.n + " kertaa vuodessa") + ", omassa valuutassasi."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Ansaittu korko: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Aloitussumma: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää ansaitun koron " + fmtNum(r.interest, 2) + " tulevasta arvosta " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Aloitussumma", fmtNum(r.principal, 2)],
["Ansaittu korko", fmtNum(r.interest, 2)],
["Tuleva arvo (tuloksesi)", fmtNum(r.value, 2)],
["Efektiivinen vuosikorko", fmtPct(r.eff)]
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
if (!start || !second) return { state: "invalid", message: "Toinen päivämääristä ei ole todellinen kalenteripäivämäärä. Valitse molemmat päivämäärät kalenteriruuduista." };
if (start.getUTCFullYear() < 1900 || start.getUTCFullYear() > 2100 || second.getUTCFullYear() < 1900 || second.getUTCFullYear() > 2100) {
return { state: "invalid", message: "Molempien päivämäärien on oltava vuosien 1900 ja 2100 välillä. Valitse päivämäärät kyseiseltä aikaväliltä." };
}
var g = readNums(v, [{ id: "days", label: "Päivien määrä", min: 0, max: 36500 }],
"Type the number of days as well, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var days = g.values.days;
var between = Math.round(Math.abs(second - start) / 86400000);
var dir = v.direction || "after";
var shifted = new Date(start.getTime() + (dir === "before" ? -days : days) * 86400000);
var other = new Date(start.getTime() + (dir === "before" ? days : -days) * 86400000);
return { state: "ok", value: between, start: start, second: second, days: days, dir: dir, shifted: shifted, other: other };
},
format: function (r) { return r.value + (r.value === 1 ? " päivä" : " päivää"); },
render: function (ctx, r) {
var betweenText = r.value + (r.value === 1 ? " päivä" : " päivää");
var shiftLabel = (r.dir === "before" ? fmtNum(r.days, 0) + " päivää ennen " : fmtNum(r.days, 0) + " päivää jälkeen ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: betweenText,
sentenceText:  betweenText + " välillä " + fmtDateLong(r.start) + " ja " + fmtDateLong(r.second) + ". " +
shiftLabel + fmtDateLong(r.start) + " " + fmtDateLong(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 365 * 100)));
ctx.legendA.textContent = "Päiviä päivämäärien välillä: " + betweenText;
ctx.legendB.textContent = shiftLabel + fmtDateLong(r.start) + ": " + fmtDateLong(r.shifted);
ctx.bar.setAttribute("aria-label", "Palkki näyttää " + betweenText + " asteikolla yhteen vuoteen");
renderTable(ctx.breakBody, [
["Päiviä kahden päivämäärän välillä (tuloksesi)", betweenText],
[fmtNum(r.days, 0) + " päivää jälkeen " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() + r.days * 86400000))],
[fmtNum(r.days, 0) + " päivää ennen " + fmtDateLong(r.start), fmtDateLong(new Date(r.start.getTime() - r.days * 86400000))]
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
sentenceText: "Myyntihinta on " + fmtNum(r.value, 2) + " säästämisen jälkeen " + fmtNum(r.saved, 2) +
" (" + fmtNum(r.pct, 2) + "% pois hinnasta " + fmtNum(r.price, 2) + ")."
});
renderBar(ctx.bar, r.price > 0 ? r.value / r.price * 100 : 0);
ctx.legendA.textContent = "Myyntihinta: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Säästät: " + fmtNum(r.saved, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää myyntihinnan " + fmtNum(r.value, 2) + " täydestä hinnasta " + fmtNum(r.price, 2));
renderTable(ctx.breakBody, [
["Täysi hinta", fmtNum(r.price, 2)],
["Alennus (" + fmtNum(r.pct, 2) + "%)", "\u2212" + fmtNum(r.saved, 2)],
["Säästät", fmtNum(r.saved, 2)],
["Myyntihinta (tuloksesi)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["fraction"] = {
compute: function (v) {
var g = readNums(v, [{ id: "n1", label: "Ensimmäinen yläluku", min: -LIMIT, max: LIMIT }, { id: "d1", label: "Ensimmäinen alaluku", min: -LIMIT, max: LIMIT }, { id: "n2", label: "Toinen yläluku", min: -LIMIT, max: LIMIT }, { id: "d2", label: "Toinen alaluku", min: -LIMIT, max: LIMIT }],
"Type both fractions and pick the operation, and the answer appears here \u2014 no button to press.");
if (!g.ok) return g;
var n1 = g.values.n1, d1 = g.values.d1, n2 = g.values.n2, d2 = g.values.d2;
if (d1 === 0 || d2 === 0) return { state: "invalid", message: "Murtoluvulla ei voi olla nollaa alhaalla. Muuta mikä tahansa nolla-alaluku toiseksi luvuksi." };
if (!Number.isInteger(n1) || !Number.isInteger(d1) || !Number.isInteger(n2) || !Number.isInteger(d2)) {
return { state: "invalid", message: "Murtoluvut tarvitsevat kokonaislukuja ylä- ja alapuolelle. Kirjoita kokonaislukuja, esimerkiksi 1 yli 2." };
}
var op = v.op || "add";
var num, den;
if (op === "add") { num = n1 * d2 + n2 * d1; den = d1 * d2; }
else if (op === "subtract") { num = n1 * d2 - n2 * d1; den = d1 * d2; }
else if (op === "multiply") { num = n1 * n2; den = d1 * d2; }
else {
if (n2 === 0) return { state: "invalid", message: "Et voi jakaa nollan arvoisella murtoluvulla. Muuta toinen murtoluku sellaiseksi, joka ei ole nolla." };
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
sentenceText: r.n1 + "/" + r.d1 + " " + opSym + " " + r.n2 + "/" + r.d2 + " = " + frac + " (noin " + fmtNum(r.value, 2) + " desimaalilukuna)."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value) * 100)));
ctx.legendA.textContent = "Vastaus: " + frac;
ctx.legendB.textContent = "Desimaalilukuna: " + fmtNum(r.value, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää vastauksen " + frac + " osuutena 1:stä");
renderTable(ctx.breakBody, [
["Ensimmäinen murtoluku", r.n1 + "/" + r.d1],
["Toinen murtoluku", r.n2 + "/" + r.d2],
["Vastaus murtolukuna (tuloksesi)", frac],
["Vastaus desimaalilukuna", fmtNum(r.value, 2)]
]);
}
};
ENGINES["income-tax-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("AUD", r.value) + " vuodessa palkasta " + fmtMoney("AUD", r.salary) +
", laskettuna ilman vähennyksiä tai hyvityksiä. Medicare-maksu ei sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Verovapaa raja: A$18,200";
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("AUD", r.value) + " palkasta " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("AUD", r.salary)],
["Verovapaa raja", "A$18,200"],
["Tulovero (tuloksesi)", fmtMoney("AUD", r.value)],
["Tulovero kuukaudessa", fmtMoney("AUD", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Liittovaltion tuloverosi on " + fmtMoney("CAD", r.value) + " vuodessa palkasta " + fmtMoney("CAD", r.salary) +
", perusmäärän hyvityksen jälkeen " + fmtMoney("CAD", r.credit) + ". Provinssivero ei sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Liittovaltion tulovero: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Perusmäärä: " + fmtMoney("CAD", r.bpa);
ctx.bar.setAttribute("aria-label", "Palkki näyttää liittovaltion tuloveron " + fmtMoney("CAD", r.value) + " palkasta " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("CAD", r.salary)],
["Vero portaista, ennen hyvityksiä", fmtMoney("CAD", r.gross)],
["Perusmäärä", fmtMoney("CAD", r.bpa)],
["Credit at 14% (basic personal amount \u00d7 14%)", "\u2212" + fmtMoney("CAD", r.credit)],
["Liittovaltion tulovero (tuloksesi)", fmtMoney("CAD", r.value)],
["Liittovaltion vero kuukaudessa", fmtMoney("CAD", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }, { id: "code", label: "Verokoodin numero", min: 0, max: 9999 }],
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
sentenceText: "Tuloverosi on " + fmtMoney("GBP", r.value) + " vuodessa palkasta " + fmtMoney("GBP", r.salary) +
", henkilökohtaisen verovapauden jälkeen " + fmtMoney("GBP", r.pa) + " verokoodilla " + fmtNum(r.code, 0) + "L. National Insurance ei sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Tulovero: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Verotettava tulo: " + fmtMoney("GBP", r.taxable);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuloveron " + fmtMoney("GBP", r.value) + " palkasta " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("GBP", r.salary)],
["Henkilökohtainen verovapaus", "\u2212" + fmtMoney("GBP", r.pa)],
["Verotettava tulo", fmtMoney("GBP", r.taxable)],
["Tulovero (tuloksesi)", fmtMoney("GBP", r.value)],
["Tulovero kuukaudessa", fmtMoney("GBP", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};
ENGINES["income-tax-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Liittovaltion tuloverosi on " + fmtMoney("USD", r.value) + " vuodessa palkasta " + fmtMoney("USD", r.salary) +
", jälkeen " + fmtMoney("USD", r.ded) + " vakiovähennys. Osavaltion vero ja FICA eivät sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Liittovaltion tulovero: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Verotettava tulo: " + fmtMoney("USD", r.taxable);
ctx.bar.setAttribute("aria-label", "Palkki näyttää liittovaltion tuloveron " + fmtMoney("USD", r.value) + " palkasta " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("USD", r.salary)],
["Vakiovähennys", "\u2212" + fmtMoney("USD", r.ded)],
["Verotettava tulo", fmtMoney("USD", r.taxable)],
["Liittovaltion tulovero (tuloksesi)", fmtMoney("USD", r.value)],
["Liittovaltion vero kuukaudessa", fmtMoney("USD", r.monthly)],
["Efektiivinen verokorko", fmtPct(r.eff)]
]);
}
};
ENGINES["interest-rate-apy"] = {
compute: function (v) {
var g = readNums(v, [{ id: "rate", label: "Nimellinen vuosikorko", min: 0, max: 100 }],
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
sentenceText: "Vuosituotto (APY) on " + fmtPct(r.value) + " nimelliskorolle " + fmtNum(r.rate, 2) +
"% vuodessa korkoa korolle " + (r.n === 1 ? "kerran vuodessa" : r.n + " kertaa vuodessa") + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "APY: " + fmtPct(r.value);
ctx.legendB.textContent = "Nimelliskorko: " + fmtPct(r.rate);
ctx.bar.setAttribute("aria-label", "Palkki näyttää vuosituoton " + fmtPct(r.value));
renderTable(ctx.breakBody, [
["Nimellinen vuosikorko", fmtPct(r.rate)],
["Kertaa korkoa korolle vuodessa", String(r.n)],
["Vuosituotto, APY (tuloksesi)", fmtPct(r.value)],
["Mihin 100 kasvaa vuodessa", fmtNum(r.grown, 2)]
]);
}
};
ENGINES["loan"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lainan summa", min: 0 }, { id: "rate", label: "Korko", min: 0, max: 100 }, { id: "years", label: "Kausi vuosina", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Kuukausimaksusi on " + fmtNum(r.value, 2) + " lainalle " + fmtNum(r.loan, 2) +
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kokonaiskorko: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Lainattu summa: " + fmtNum(r.loan, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kokonaiskoron " + fmtNum(r.interest, 2) + " maksetusta kokonaissummasta " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Lainattu summa", fmtNum(r.loan, 2)],
["Kuukausimaksu (tuloksesi)", fmtNum(r.value, 2)],
["Kokonaiskorko", fmtNum(r.interest, 2)],
["Maksettu yhteensä " + fmtNum(r.years, 0) + " vuotta", fmtNum(r.total, 2)]
]);
}
};
ENGINES["mortgage"] = {
compute: function (v) {
var g = readNums(v, [{ id: "loan", label: "Lainan summa", min: 0 }, { id: "rate", label: "Korko", min: 0, max: 100 }, { id: "years", label: "Kausi vuosina", min: 0, allowZero: false, max: 50 }],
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
sentenceText: "Kuukausimaksusi on " + fmtMoney(cur, r.value) + " lainalle " + fmtMoney(cur, r.loan) +
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " " + fmtNum(r.rate, 2) + "% vuodessa."
});
renderBar(ctx.bar, r.total > 0 ? r.interest / r.total * 100 : 0);
ctx.legendA.textContent = "Kokonaiskorko: " + fmtMoney(cur, r.interest);
ctx.legendB.textContent = note;
ctx.bar.setAttribute("aria-label", "Palkki näyttää kokonaiskoron " + fmtMoney(cur, r.interest) + " maksetusta kokonaissummasta " + fmtMoney(cur, r.total));
renderTable(ctx.breakBody, [
["Lainan summa", fmtMoney(cur, r.loan)],
["Kuukausimaksu (tuloksesi)", fmtMoney(cur, r.value)],
["Kokonaiskorko", fmtMoney(cur, r.interest)],
["Maksettu yhteensä " + fmtNum(r.years, 0) + " vuotta", fmtMoney(cur, r.total)]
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
var w = r.value > 0 ? " nousu" : (r.value < 0 ? " lasku" : " ei muutosta");
return (r.value >= 0 ? "+" : "") + fmtPct(r.value) + w;
},
render: function (ctx, r) {
var diff = r.b - r.a;
var word = r.value > 0 ? "nousu" : (r.value < 0 ? "lasku" : "ei muutosta");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: (r.value >= 0 ? "+" : "") + fmtPct(r.value),
sentenceText:  fmtNum(r.a, 2) + " " + fmtNum(r.b, 2) + " " + word + " " + fmtNum(Math.abs(r.value), 2) + "%."
});
var maxV = Math.max(Math.abs(r.a), Math.abs(r.b));
renderBar(ctx.bar, maxV > 0 ? Math.abs(r.b) / maxV * 100 : 0);
ctx.legendA.textContent = "Uusi arvo: " + fmtNum(r.b, 2);
ctx.legendB.textContent = "Mitattuna kahden arvon suurempaan verrattuna";
ctx.bar.setAttribute("aria-label", "Palkki näyttää uuden arvon " + fmtNum(r.b, 2) + " verrattuna vanhaan arvoon " + fmtNum(r.a, 2));
renderTable(ctx.breakBody, [
["Vanha arvo", fmtNum(r.a, 2)],
["Uusi arvo", fmtNum(r.b, 2)],
["Ero (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(diff, 2)],
["Muutos (tuloksesi)", (r.value >= 0 ? "+" : "") + fmtPct(r.value)]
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
sentenceText: fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " " + fmtNum(part, 2) + "."
});
var share = Math.abs(r.b) > 0 ? Math.max(0, Math.min(100, Math.abs(part) / Math.abs(r.b) * 100)) : 0;
renderBar(ctx.bar, share);
ctx.legendA.textContent = "Tuloksesi: " + fmtNum(part, 2);
ctx.legendB.textContent = "Loput: " + fmtNum(rest, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää " + fmtNum(part, 2) + " " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["1% " + fmtNum(r.b, 2), fmtNum(r.b / 100, 2)],
["10% " + fmtNum(r.b, 2), fmtNum(r.b / 10, 2)],
[fmtNum(r.a, 2) + "% " + fmtNum(r.b, 2) + " (tuloksesi)", fmtNum(part, 2)],
["Mitä on jäljellä (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(part, 2) + ")", fmtNum(rest, 2)],
["Kokonaisluku", fmtNum(r.b, 2)]
]);
}
};
ENGINES["retirement"] = {
compute: function (v) {
var g = readNums(v, [{ id: "current", label: "Nykyiset säästöt", min: 0 }, { id: "monthly", label: "Kuukausisäästö", min: 0 }, { id: "rate", label: "Vuosikasvukorko, jota odotat", min: 0, max: 100 }, { id: "years", label: "Vuodet eläkkeelle jäämiseen", min: 0, allowZero: false, max: 80 }],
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
sentenceText: "Säästösi voisivat olla arvoltaan " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") +
" jos ne kasvavat " + fmtNum(r.rate, 2) + "% vuodessa ja säästät " + fmtNum(r.monthly, 2) +
" kuukaudessa, omassa valuutassasi. Kasvukorko on oma oletuksesi, ei lupaus."
});
renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
ctx.legendA.textContent = "Kasvu: " + fmtNum(r.growth, 2);
ctx.legendB.textContent = "Mitä maksat sisään: " + fmtNum(r.paid, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää kasvun " + fmtNum(r.growth, 2) + " ennustetusta potista " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Nykyiset säästöt", fmtNum(r.current, 2)],
["Kuukausisäästö", fmtNum(r.monthly, 2)],
["Yhteensä maksat sisään", fmtNum(r.paid, 2)],
["Kasvu " + fmtNum(r.rate, 2) + "% vuodessa", fmtNum(r.growth, 2)],
["Ennustettu potti (tuloksesi)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["salary-to-hourly"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }, { id: "hours", label: "Tuntia viikossa", min: 0, allowZero: false, max: 168 }, { id: "weeks", label: "Tehdyt viikot vuodessa", min: 0, allowZero: false, max: 52 }],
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
sentenceText: "Tuntipalkkasi on " + fmtNum(r.value, 2) + " vuosipalkalle " + fmtNum(r.salary, 2) +
" " + fmtNum(r.hours, 0) + " tuntia viikossa " + fmtNum(r.weeks, 0) + " viikkoa vuodessa, omassa valuutassasi."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Tuntipalkka: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tuntia vuodessa: " + fmtNum(r.hoursYear, 0);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tuntipalkan " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Vuosipalkka", fmtNum(r.salary, 2)],
["Tuntia viikossa", fmtNum(r.hours, 0)],
["Viikkoa vuodessa", fmtNum(r.weeks, 0)],
["Tuntia vuodessa", fmtNum(r.hoursYear, 0)],
["Tuntipalkka (tuloksesi)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["sales-tax"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Hinta ennen veroa", min: 0 }, { id: "rate", label: "Myyntiverokorko", min: 0, max: 100 }],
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
sentenceText: "Maksettava kokonaissumma on " + fmtNum(r.value, 2) + ": hinta " + fmtNum(r.price, 2) + " plus myyntivero " +
fmtNum(r.tax, 2) + " " + fmtNum(r.rate, 2) + "%, omassa valuutassasi."
});
renderBar(ctx.bar, r.value > 0 ? r.tax / r.value * 100 : 0);
ctx.legendA.textContent = "Myyntivero: " + fmtNum(r.tax, 2);
ctx.legendB.textContent = "Hinta ennen veroa: " + fmtNum(r.price, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää myyntiveron " + fmtNum(r.tax, 2) + " kokonaissummasta " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Hinta ennen veroa", fmtNum(r.price, 2)],
["Myyntiverokorko", fmtNum(r.rate, 2) + "%"],
["Myyntivero", fmtNum(r.tax, 2)],
["Maksettava kokonaissumma (tuloksesi)", fmtNum(r.value, 2)]
]);
}
};
ENGINES["savings-goal"] = {
compute: function (v) {
var g = readNums(v, [{ id: "target", label: "Tavoitesumma", min: 0, allowZero: false }, { id: "years", label: "Säästövuodet", min: 0, allowZero: false, max: 100 }, { id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }],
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
sentenceText: "Säästä " + fmtNum(r.value, 2) + " kuukaudessa " + fmtNum(r.months, 0) + " kuukautta saavuttaa " +
fmtNum(r.target, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
});
renderBar(ctx.bar, r.target > 0 ? r.paid / r.target * 100 : 0);
ctx.legendA.textContent = "Maksat sisään: " + fmtNum(r.paid, 2);
ctx.legendB.textContent = "Korko lisää: " + fmtNum(r.interest, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää sen, mitä maksat sisään " + fmtNum(r.paid, 2) + " tavoitteesta " + fmtNum(r.target, 2));
renderTable(ctx.breakBody, [
["Tavoitesumma", fmtNum(r.target, 2)],
["Kuukausisäästö (tuloksesi)", fmtNum(r.value, 2)],
["Säästökuukaudet", fmtNum(r.months, 0)],
["Yhteensä maksat sisään", fmtNum(r.paid, 2)],
["Korko ansaittu matkalla", fmtNum(r.interest, 2)]
]);
}
};
ENGINES["scientific"] = {
compute: function (v) {
var raw = (v.expr || "").trim();
if (raw === "") {
return { state: "empty", message: "Type a sum, or tap the keys below, and the answer appears here \u2014 no button to press." };
}
if (raw.length > 200) return { state: "invalid", message: "Kyseinen summa on liian pitkä. Pidä se alle 200 merkkiä." };
var value;
try { value = evalExpr(raw); } catch (e) {
return { state: "invalid", message: "Kyseistä summaa ei voi laskea: " + (e && e.message ? e.message : "tarkista sulkeet ja symbolit.") + " Kulmat ovat asteina, ja % tarkoittaa prosenttia (50% on 0.5)." };
}
if (!isFinite(value)) return { state: "invalid", message: "Kyseinen summa on liian suuri näytettäväksi lukuna. Kokeile pienempiä lukuja." };
return { state: "ok", value: value, expr: raw };
},
format: function (r) { return fmtSci(r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtSci(r.value),
sentenceText: r.expr + " = " + fmtSci(r.value) + ". Kulmat ovat asteina, ja vastaus pyöristetään puolikkaasta ylöspäin 10 desimaaliin."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Vastaus: " + fmtSci(r.value);
ctx.legendB.textContent = "Summa: " + r.expr;
ctx.bar.setAttribute("aria-label", "Palkki näyttää vastauksen " + fmtSci(r.value));
renderTable(ctx.breakBody, [
["Sum", r.expr],
["Vastaus (tuloksesi)", fmtSci(r.value)],
["Vastaus 2 desimaaliin", fmtNum(r.value, 2)]
]);
}
};
ENGINES["simple-interest"] = {
compute: function (v) {
var g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0 }, { id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }, { id: "years", label: "Years", min: 0, allowZero: false, max: 100 }],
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
sentenceText: "Kokonaissumma on " + fmtNum(r.value, 2) + ": " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.interest, 2) +
" yksinkertaista korkoa " + fmtNum(r.rate, 2) + "% vuodessa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + ", omassa valuutassasi."
});
renderBar(ctx.bar, r.value > 0 ? r.interest / r.value * 100 : 0);
ctx.legendA.textContent = "Ansaittu korko: " + fmtNum(r.interest, 2);
ctx.legendB.textContent = "Aloitussumma: " + fmtNum(r.principal, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää koron " + fmtNum(r.interest, 2) + " kokonaissummasta " + fmtNum(r.value, 2));
renderTable(ctx.breakBody, [
["Aloitussumma", fmtNum(r.principal, 2)],
["Yksinkertainen korko", fmtNum(r.interest, 2)],
["Kokonaissumma (tuloksesi)", fmtNum(r.value, 2)]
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
if (parts.length < 2) return { state: "invalid", message: "Keskihajonta tarvitsee vähintään kaksi lukua. Kirjoita kaksi tai useampia lukuja pilkuilla erotettuna." };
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
sentenceText: "Keskihajonta " + r.nums.length + " lukua on " + fmtNum(r.value, 4) +
" (väestön keskihajonta, laskettuna keskiarvosta " + fmtNum(r.mean, 4) + ")."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Keskihajonta: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Keskiarvo: " + fmtNum(r.mean, 4);
ctx.bar.setAttribute("aria-label", "Palkki näyttää keskihajonnan " + fmtNum(r.value, 4));
renderTable(ctx.breakBody, [
["Kuinka monta lukua", String(r.nums.length)],
["Mean", fmtNum(r.mean, 4)],
["Variance", fmtNum(r.variance, 4)],
["Keskihajonta (tuloksesi)", fmtNum(r.value, 4)]
]);
}
};
ENGINES["take-home-pay-au"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("AUD", r.value) + " vuodessa (" + fmtMoney("AUD", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("AUD", r.salary) + " tuloveron ja Medicare-maksun jälkeen. Työnantajasi maksaa myös " +
fmtMoney("AUD", r.sup) + " of super on top of your salary \u2014 it is not taken out of your pay."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("AUD", r.value);
ctx.legendB.textContent = "Vero ja maksu pois otettuna: " + fmtMoney("AUD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("AUD", r.value) + " palkasta " + fmtMoney("AUD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("AUD", r.salary)],
["Tulovero", "\u2212" + fmtMoney("AUD", r.tax)],
["Medicare-maksu (2%)", "\u2212" + fmtMoney("AUD", r.levy)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("AUD", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("AUD", r.monthly)],
["Työnantajan maksama super (12%, päälle)", fmtMoney("AUD", r.sup)]
]);
}
};
ENGINES["take-home-pay-ca"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("CAD", r.value) + " vuodessa (" + fmtMoney("CAD", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("CAD", r.salary) + " liittovaltion tuloveron, CPP:n ja EI:n jälkeen. Provinssivero ei sisälly, eikä Quebec ole katettu."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("CAD", r.value);
ctx.legendB.textContent = "Liittovaltion vero, CPP ja EI pois otettuna: " + fmtMoney("CAD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("CAD", r.value) + " palkasta " + fmtMoney("CAD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("CAD", r.salary)],
["Liittovaltion tulovero", "\u2212" + fmtMoney("CAD", r.fed)],
["CPP", "\u2212" + fmtMoney("CAD", r.cpp.cpp)],
["CPP2 (toinen lisäosuus)", "\u2212" + fmtMoney("CAD", r.cpp.cpp2)],
["Employment Insurance (EI)", "\u2212" + fmtMoney("CAD", r.ei)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("CAD", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("CAD", r.monthly)]
]);
}
};
ENGINES["take-home-pay-uk"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }, { id: "code", label: "Verokoodin numero", min: 0, max: 9999 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("GBP", r.value) + " vuodessa (" + fmtMoney("GBP", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("GBP", r.salary) + " tuloveron ja National Insurance -maksun jälkeen, verokoodilla " + fmtNum(r.code, 0) + "L."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("GBP", r.value);
ctx.legendB.textContent = "Vero ja National Insurance pois otettuna: " + fmtMoney("GBP", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("GBP", r.value) + " palkasta " + fmtMoney("GBP", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("GBP", r.salary)],
["Tulovero", "\u2212" + fmtMoney("GBP", r.tax)],
["National Insurance (luokka 1)", "\u2212" + fmtMoney("GBP", r.ni)],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("GBP", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("GBP", r.monthly)]
]);
}
};
ENGINES["take-home-pay-us"] = {
compute: function (v) {
var g = readNums(v, [{ id: "salary", label: "Vuosipalkka", min: 0 }],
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
sentenceText: "Käteen jäävä palkkasi on " + fmtMoney("USD", r.value) + " vuodessa (" + fmtMoney("USD", r.monthly) +
" kuukaudessa) palkasta " + fmtMoney("USD", r.salary) + " liittovaltion tuloveron ja FICA:n jälkeen. Osavaltion vero ei sisälly."
});
renderBar(ctx.bar, r.salary > 0 ? r.value / r.salary * 100 : 0);
ctx.legendA.textContent = "Käteen jäävä palkka: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Vero ja FICA pois otettuna: " + fmtMoney("USD", r.salary - r.value);
ctx.bar.setAttribute("aria-label", "Palkki näyttää käteen jäävän palkan " + fmtMoney("USD", r.value) + " palkasta " + fmtMoney("USD", r.salary));
renderTable(ctx.breakBody, [
["Bruttopalkka", fmtMoney("USD", r.salary)],
["Liittovaltion tulovero", "\u2212" + fmtMoney("USD", r.fed)],
["Social Security (6.2%)", "\u2212" + fmtMoney("USD", r.fica.ss)],
["Medicare (1.45% plus ylimääräinen 0.9%, jos sovelletaan)", "\u2212" + fmtMoney("USD", cents(r.fica.med + r.fica.extra))],
["Käteen jäävä palkka vuodessa (tuloksesi)", fmtMoney("USD", r.value)],
["Käteen jäävä palkka kuukaudessa", fmtMoney("USD", r.monthly)]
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
if (start === null || end === null) return { state: "invalid", message: "Toinen ajoista ei ole kelvollinen. Tunnit ovat 0–23 ja minuutit 0–59." };
var g = readNums(v, [{ id: "hours", label: "Lisättävät tai vähennettävät tunnit", min: 0, max: 23 }, { id: "minutes", label: "Lisättävät tai vähennettävät minuutit", min: 0, max: 59 }],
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
var shiftLabel = (r.dir === "subtract" ? "miinus " : "plus ") + fmtDuration(r.addMin);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: durText,
sentenceText: "Aika välillä " + fmtClock(r.start) + " ja " + fmtClock(r.end) + " " + durText +
". " + fmtClock(r.start) + " " + shiftLabel + " " + fmtClock(r.shifted) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 1440 * 100)));
ctx.legendA.textContent = "Aika kahden ajan välillä: " + durText;
ctx.legendB.textContent = fmtClock(r.start) + " " + shiftLabel + ": " + fmtClock(r.shifted);
ctx.bar.setAttribute("aria-label", "Palkki näyttää " + durText + " koko päivästä");
renderTable(ctx.breakBody, [
["Aika kahden ajan välillä (tuloksesi)", durText],
[fmtClock(r.start) + " plus " + fmtDuration(r.addMin), fmtClock(r.start + r.addMin)],
[fmtClock(r.start) + " miinus " + fmtDuration(r.addMin), fmtClock(r.start - r.addMin)]
]);
}
};
ENGINES["tip-and-bill-split"] = {
compute: function (v) {
var g = readNums(v, [{ id: "bill", label: "Laskun kokonaissumma", min: 0 }, { id: "tip", label: "Tipin prosentti", min: 0, max: 100 }, { id: "people", label: "Henkilöiden määrä", min: 1, allowZero: false, max: 100 }],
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
sentenceText: "Jokainen " + fmtNum(r.people, 0) + " henkilöä maksaa " + fmtNum(r.value, 2) + ": lasku " + fmtNum(r.bill, 2) +
" plus tippi " + fmtNum(r.tipAmt, 2) + " (" + fmtNum(r.tipPct, 2) + "%) on " + fmtNum(r.total, 2) + " yhteensä, omassa valuutassasi."
});
renderBar(ctx.bar, r.total > 0 ? r.tipAmt / r.total * 100 : 0);
ctx.legendA.textContent = "Jokainen henkilö maksaa: " + fmtNum(r.value, 2);
ctx.legendB.textContent = "Tippi: " + fmtNum(r.tipAmt, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää tipin " + fmtNum(r.tipAmt, 2) + " kokonaissummasta " + fmtNum(r.total, 2));
renderTable(ctx.breakBody, [
["Bill", fmtNum(r.bill, 2)],
["Tippi (" + fmtNum(r.tipPct, 2) + "%)", fmtNum(r.tipAmt, 2)],
["Maksettava kokonaissumma", fmtNum(r.total, 2)],
["Henkilöiden määrä", fmtNum(r.people, 0)],
["Jokainen henkilö maksaa (tuloksesi)", fmtNum(r.value, 2)],
["Tippi henkilöä kohden", fmtNum(r.tipEach, 2)]
]);
}
};
ENGINES["vat"] = {
compute: function (v) {
var g = readNums(v, [{ id: "price", label: "Price", min: 0 }, { id: "rate", label: "ALV-korko", min: 0, max: 100 }],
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
? "Hinta ilman ALV:a on " + fmtNum(r.net, 2) + ": sisällä oleva ALV " + fmtNum(r.gross, 2) + " " + fmtNum(r.rate, 2) + "% " + fmtNum(r.vat, 2) + "."
: "Hinta ALV:n kanssa on " + fmtNum(r.gross, 2) + ": ALV " + fmtNum(r.vat, 2) + " " + fmtNum(r.rate, 2) + "% " + fmtNum(r.net, 2) + ".";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
});
renderBar(ctx.bar, r.gross > 0 ? r.vat / r.gross * 100 : 0);
ctx.legendA.textContent = "ALV: " + fmtNum(r.vat, 2);
ctx.legendB.textContent = "Nettohinta: " + fmtNum(r.net, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää ALV:n " + fmtNum(r.vat, 2) + " bruttohinnasta " + fmtNum(r.gross, 2));
renderTable(ctx.breakBody, [
["Nettohinta (ilman ALV:a)", fmtNum(r.net, 2)],
["ALV " + fmtNum(r.rate, 2) + "%", fmtNum(r.vat, 2)],
["Bruttohinta (ALV:n kanssa)", fmtNum(r.gross, 2)]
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
sentenceText: fmtNum(r.a, 2) + " " + fmtPct(r.value) + " " + fmtNum(r.b, 2) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, Math.abs(r.value))));
ctx.legendA.textContent = "Osa: " + fmtNum(r.a, 2) + " (" + fmtPct(r.value) + ")";
ctx.legendB.textContent = "Loput kokonaisuudesta: " + fmtNum(r.b - r.a, 2);
ctx.bar.setAttribute("aria-label", "Palkki näyttää " + fmtNum(r.a, 2) + " " + fmtPct(r.value) + " " + fmtNum(r.b, 2));
renderTable(ctx.breakBody, [
["Part", fmtNum(r.a, 2)],
["Kokonaisluku", fmtNum(r.b, 2)],
["Osuus (tuloksesi)", fmtPct(r.value)],
["Loput kokonaisuudesta (" + fmtNum(r.b, 2) + " \u2212 " + fmtNum(r.a, 2) + ")", fmtNum(r.b - r.a, 2)]
]);
}
};
ENGINES["dividend"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "shares", label: "Osakkeiden lukumäärä", min: 0, allowZero: false }, { id: "price", label: "Osakekurssi", min: 0, allowZero: false }, { id: "div", label: "Vuosiosinko osakkeelta", min: 0 }, { id: "divgrowth", label: "Osingon kasvu vuodessa", min: -90, max: 100 }, { id: "pricegrowth", label: "Kurssin kasvu vuodessa", min: -90, max: 100 }, { id: "years", label: "Vuotta", min: 0, allowZero: false, max: 50 }, { id: "tax", label: "Osinkoveroprosentti", min: 0, max: 100 }],
          "Syötä osakkeet, kurssi, osinko ja vuodet, ja ennuste näkyy tässä — painiketta ei tarvitse painaa.");
        if (!g.ok) return g;
        var shares = g.values.shares, price = g.values.price, div = g.values.div;
        var dg = g.values.divgrowth, pg = g.values.pricegrowth, years = g.values.years, tax = g.values.tax;
        if (years !== Math.floor(years)) {
          return { state: "invalid", message: "\"Vuotta\" on oltava kokonainen vuosimäärä, koska osingot maksetaan tässä kerran vuodessa. Syötä kokonaisluku." };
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
          sentenceText: fmtNum(r.startShares, 2) + " osaketta ostettuna hintaan " + fmtNum(r.startValue, 2) + " voisi olla arvoltaan " + fmtNum(r.value, 2) +
            " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " kuluttua, ja matkan varrella kertyi " + fmtNum(r.totalDiv, 2) +
            " osinkoja verojen jälkeen omassa valuutassasi. Osingot ja kurssit ovat omia oletuksiasi, eivät lupaus."
        });
        var growth = r.value - r.startValue;
        renderBar(ctx.bar, r.value > 0 ? Math.max(0, growth) / r.value * 100 : 0);
        ctx.legendA.textContent = "Arvon kasvu: " + fmtNum(growth, 2);
        ctx.legendB.textContent = "Aloitusarvo: " + fmtNum(r.startValue, 2);
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää arvon kasvun " + fmtNum(growth, 2) + " loppuarvosta " + fmtNum(r.value, 2));
        var rows = [
          ["Aloitusarvo (" + fmtNum(r.startShares, 2) + " osaketta hintaan " + fmtNum(r.startPrice, 2) + ")", fmtNum(r.startValue, 2)],
          ["Saadut osingot yhteensä (verojen jälkeen)", fmtNum(r.totalDiv, 2)],
          ["Osakkeet lopussa", fmtNum(r.endShares, 2)],
          ["Osakekurssi lopussa", fmtNum(r.endPrice, 2)],
          ["Salkun loppuarvo (tuloksesi)", fmtNum(r.value, 2)],
          ["Osinkotulo viimeisenä vuonna (ennen veroa)", fmtNum(r.finalYearDiv, 2)],
          ["Kustannustuotto (viimeisen vuoden osinko ÷ aloitusarvo)", fmtPct(r.yoc)]
        ];
        r.rows.forEach(function (row) {
          rows.push(["Vuosi " + row.year + " osinko (verojen jälkeen)", fmtNum(row.net, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-yield"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "div", label: "Vuosiosinko osakkeelta", min: 0 }, { id: "price", label: "Osakekurssi", min: 0, allowZero: false }],
          "Syötä vuosiosinko osakkeelta ja osakekurssi, ja tuotto näkyy tässä — painiketta ei tarvitse painaa.");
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
          sentenceText: "Osinko " + fmtNum(r.div, 2) + " vuodessa osakkeelta, jonka hinta on " + fmtNum(r.price, 2) +
            ", antaa osinkotuotoksi " + fmtPct(r.value) + ". Sata osaketta maksaisi " + fmtNum(r.yearly100, 2) +
            " vuodessa, noin " + fmtNum(r.monthly100, 2) + " kuukaudessa, omassa valuutassasi."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
        ctx.legendA.textContent = "Osinkotuotto: " + fmtPct(r.value);
        ctx.legendB.textContent = "Osakekurssi: " + fmtNum(r.price, 2);
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää osinkotuoton " + fmtPct(r.value) + " asteikolla 10%:iin asti");
        var rows = [
          ["Vuosiosinko osakkeelta", fmtNum(r.div, 2)],
          ["Osakekurssi", fmtNum(r.price, 2)],
          ["Osinkotuotto (tuloksesi)", fmtPct(r.value)],
          ["Vuosiosinko 100 osakkeesta", fmtNum(r.yearly100, 2)],
          ["Keskimääräinen kuukausitulo 100 osakkeesta", fmtNum(r.monthly100, 2)]
        ];
        [2, 4, 6, 8, 10].forEach(function (target) {
          rows.push(["Osinko osakkeelta, joka tarvitaan tuottoon " + target + "% tällä kurssilla", fmtNum(r.price * target / 100, 2)]);
        });
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["dividend-tax"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "amount", label: "Osinkosumma", min: 0, allowZero: false }],
          "Syötä osinkosumma ja valitse maa ja kannat, ja vero näkyy tässä — painiketta ei tarvitse painaa.");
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
            sentenceText: "Yhdysvaltain liittovaltion vero osingosta (tyyppi: " + fmtNum(r.amount, 2) + " " + (r.qualified ? "qualified" : "ei-kelpoinen") +
              ") verokannalla " + fmtNum(r.rate, 2) + "%" + (r.niit > 0 ? ", plus nettosijoitustulovero 3.8%," : "") +
              " on " + fmtNum(r.tax, 2) + ", joten jäljelle jää " + fmtNum(r.after, 2) + " verojen jälkeen Yhdysvaltain dollareina. Osavaltioveroa ei sisälly."
          });
          rows = [
            ["Osinkosumma", fmtNum(r.amount, 2)],
            ["Osinkotyyppi", r.qualified ? "Kelpoinen" : "Ei-kelpoinen"],
            ["Valitsemasi liittovaltion verokanta", fmtPct(r.rate)],
            ["Liittovaltion vero tuolla kannalla", fmtNum(r.amount * r.rate / 100, 2)],
            ["Nettosijoitustulovero (3.8%)", fmtNum(r.niit, 2)],
            ["Liittovaltion kokonaisvero (tuloksesi)", fmtNum(r.tax, 2)],
            ["Osinko, joka jää verojen jälkeen", fmtNum(r.after, 2)]
          ];
        } else {
          setResult({
            resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
            valid: true, resultText: fmtNum(r.tax, 2),
            sentenceText: "Kanadan liittovaltion vero osingosta (tyyppi: " + fmtNum(r.amount, 2) + " " + (r.eligible ? "eligible" : "ei-kelpoinen") +
              ") liittovaltion marginaaliverokannalla " + fmtNum(r.crate, 2) + "% on " + fmtNum(r.tax, 2) +
              " liittovaltion osinkoverohyvityksen jälkeen, joten jäljelle jää " + fmtNum(r.after, 2) + " liittovaltion veron jälkeen Kanadan dollareina. Maakuntaveroa ja maakunnallista hyvitystä ei sisälly."
          });
          rows = [
            ["Osinkosumma", fmtNum(r.amount, 2)],
            ["Osinkotyyppi", r.eligible ? "Kelpoinen" : "Ei-kelpoinen"],
            ["Korotettu (verotettava) summa", fmtNum(r.taxable, 2)],
            ["Liittovaltion vero ennen hyvitystä", fmtNum(r.fed, 2)],
            ["Liittovaltion osinkoverohyvitys", "\u2212" + fmtNum(r.credit, 2)],
            ["Liittovaltion nettovero (tuloksesi)", fmtNum(r.tax, 2)],
            ["Osinko, joka jää liittovaltion veron jälkeen", fmtNum(r.after, 2)]
          ];
        }
        renderBar(ctx.bar, r.amount > 0 ? r.tax / r.amount * 100 : 0);
        ctx.legendA.textContent = "Vero: " + fmtNum(r.tax, 2);
        ctx.legendB.textContent = "Sinulle jää: " + fmtNum(r.after, 2);
        ctx.bar.setAttribute("aria-label", "Palkki, joka näyttää veron " + fmtNum(r.tax, 2) + " osingosta " + fmtNum(r.amount, 2));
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
          { id: "price", label: "Veneen hinta", min: 0, allowZero: false },
          { id: "down", label: "K\u00e4siraha", min: 0 },
          { id: "years", label: "Laina-aika (vuotta)", min: 0, allowZero: false, max: 30 },
          { id: "apr", label: "Korko (APR)", min: 0, max: 40 }
        ], "Kirjoita veneen hinta, k\u00e4siraha, aika ja korko, niin kuukausimaksu ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, years = g.values.years, apr = g.values.apr;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201dLaina-aika (vuotta)\u201d on oltava kokonainen vuosim\u00e4\u00e4r\u00e4, kuten 5 tai 10. Sy\u00f6t\u00e4 kokonaisluku." };
        if (down >= price) return { state: "invalid", message: "K\u00e4sirahan on oltava pienempi kuin veneen hinta, tai lainattavaa ei j\u00e4\u00e4 mit\u00e4\u00e4n. Sy\u00f6t\u00e4 pienempi k\u00e4siraha." };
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
          sentenceText: "Lainataan " + fmtNum(r.loan, 2) + " over " + r.years + pluralWord(r.years, " vuosi", " vuotta") + " korolla " + fmtNum(r.apr, 2) + "% maksaa " + fmtNum(r.value, 2) + " kuukaudessa. Pelkk\u00e4 korko tulee olemaan " + fmtNum(r.totalInterest, 2) + ", joten vene maksaa " + fmtNum(r.totalCost, 2) + " kaikki mukaan lukien k\u00e4sirahasi."
        });
        var ipct = r.totalPayments > 0 ? r.totalInterest / r.totalPayments * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Korko: " + fmtNum(r.totalInterest, 2);
        ctx.legendB.textContent = "Laina maksettu takaisin: " + fmtNum(r.loan, 2);
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4, ett\u00e4 korko on " + fmtNum(ipct, 1) + " prosenttia kaikesta, mit\u00e4 maksat lainanantajalle");
        var rows = [
          ["Veneen hinta", fmtNum(r.price, 2)],
          ["K\u00e4siraha", fmtNum(r.down, 2)],
          ["Lainattu m\u00e4\u00e4r\u00e4", fmtNum(r.loan, 2)],
          ["Kuukausier\u00e4 (tuloksesi)", fmtNum(r.value, 2)],
          ["Kokonaiskorko lainan aikana", fmtNum(r.totalInterest, 2)],
          ["Kaikkien erien summa", fmtNum(r.totalPayments, 2)],
          ["Kokonaiskustannus k\u00e4siraha mukaan lukien", fmtNum(r.totalCost, 2)]
        ];
        r.yearly.forEach(function (y) { rows.push(["Saldo vuoden j\u00e4lkeen " + y.year, fmtNum(y.balance, 2)]); });
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["savings-bond"] = {
      compute: function (v) {
        var series = (v.series || "i") === "ee" ? "ee" : "i";
        var g = readNums(v, [
          { id: "amount", label: "Ostom\u00e4\u00e4r\u00e4", min: 0, allowZero: false },
          { id: "rate", label: "Korko", min: 0, max: 20 },
          { id: "years", label: "Pidetyt vuodet", min: 0, allowZero: false, max: 30 }
        ], "Valitse sarja, kirjoita m\u00e4\u00e4r\u00e4, korko ja kuinka kauan obligaatiota pidet\u00e4\u00e4n, niin arvo ilmestyy t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var amount = g.values.amount, rate = g.values.rate, years = g.values.years;
        var per = years * 2;
        if (Math.abs(per - Math.round(per)) > 1e-9) return { state: "invalid", message: "\u201dPid\u00e4tetyt vuodet\u201d on oltava kokonaisina puolivuosina (0.5, 1, 1.5, 2 \u2026), koska s\u00e4\u00e4st\u00f6obligaation korko lis\u00e4t\u00e4\u00e4n kuuden kuukauden v\u00e4lein. S\u00e4\u00e4d\u00e4 sit\u00e4." };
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
        var sentence = "A " + fmtNum(r.amount, 2) + " " + name + " obligaatio, joka ansaitsee " + fmtNum(r.rate, 2) + "% olisi arvoltaan " + fmtNum(r.value, 2) + " j\u00e4lkeen " + fmtSci(r.years) + pluralWord(r.years, " vuosi", " vuotta") + " \u2014 " + fmtNum(r.interest, 2) + " siit\u00e4 on korkoa.";
        if (r.guaranteed) sentence += " Luku k\u00e4ytt\u00e4\u00e4 valtiovarainministeri\u00f6n takuuta, ett\u00e4 Series EE -obligaatio on arvoltaan v\u00e4hint\u00e4\u00e4n kaksinkertainen ostohintaansa n\u00e4hden 20 vuoden kohdalla, koska pelkk\u00e4 korko ei vie sit\u00e4 sinne.";
        if (r.penalty > 0) sentence += " Ennen 5 vuotta lunastaminen menett\u00e4isi viimeisten 3 kuukauden koron, antaen " + fmtNum(r.redeem, 2) + " sen sijaan.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2), sentenceText: sentence
        });
        var ipct = r.value > 0 ? r.interest / r.value * 100 : 0;
        renderBar(ctx.bar, ipct);
        ctx.legendA.textContent = "Ansaittu korko: " + fmtNum(r.interest, 2);
        ctx.legendB.textContent = "Laitoit sis\u00e4\u00e4n: " + fmtNum(r.amount, 2);
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4, ett\u00e4 korko on " + fmtNum(ipct, 1) + " prosenttia obligaation arvosta");
        var rows = [
          ["Obligaatiosarja", name],
          ["Ostom\u00e4\u00e4r\u00e4", fmtNum(r.amount, 2)],
          ["K\u00e4ytetty korkoprosentti", fmtNum(r.rate, 2) + "%"],
          ["Pidetyt vuodet", fmtSci(r.years)],
          ["Ansaittu korko", fmtNum(r.interest, 2)],
          ["Nykyarvo (tuloksesi)", fmtNum(r.value, 2)]
        ];
        if (r.guaranteed) rows.push(["20 vuoden kaksinkertaistamistakuu sovellettu", "Kyll\u00e4 \u2014 arvo nostettu tasolle " + fmtNum(r.amount * 2, 2)]);
        if (r.penalty > 0) rows.push(["Arvo, jos lunastetaan t\u00e4n\u00e4\u00e4n (3 kuukauden korko menetetty)", fmtNum(r.redeem, 2)]);
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["self-employed-mortgage"] = {
      compute: function (v) {
        var g = readNums(v, [
          { id: "price", label: "Asunnon hinta", min: 0, allowZero: false },
          { id: "down", label: "K\u00e4siraha", min: 0 },
          { id: "income", label: "Yritt\u00e4j\u00e4tulot (2 vuoden keskiarvo)", min: 0, allowZero: false },
          { id: "debts", label: "Kuukausivelat", min: 0 },
          { id: "rate", label: "Korko", min: 0, max: 30 },
          { id: "years", label: "Laina-aika (vuotta)", min: 0, allowZero: false, max: 40 }
        ], "Kirjoita kodin hinta, k\u00e4siraha, keskim\u00e4\u00e4r\u00e4inen yritt\u00e4j\u00e4tulosi, velat, korko ja aika, niin maksu ja suhteet ilmestyv\u00e4t t\u00e4h\u00e4n \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var price = g.values.price, down = g.values.down, income = g.values.income, debts = g.values.debts, rate = g.values.rate, years = g.values.years;
        if (years !== Math.floor(years)) return { state: "invalid", message: "\u201dLaina-aika (vuotta)\u201d on oltava kokonainen vuosim\u00e4\u00e4r\u00e4, kuten 15 tai 30. Sy\u00f6t\u00e4 kokonaisluku." };
        if (down >= price) return { state: "invalid", message: "K\u00e4sirahan on oltava pienempi kuin kodin hinta, tai lainattavaa ei j\u00e4\u00e4 mit\u00e4\u00e4n. Sy\u00f6t\u00e4 pienempi k\u00e4siraha." };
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
          ? "Se maksu istuu 28/43-ohjeen sis\u00e4ll\u00e4, jota lainanantajat yleisesti k\u00e4ytt\u00e4v\u00e4t."
          : "Se maksu on yli 28/43-ohjeen, jota lainanantajat yleisesti k\u00e4ytt\u00e4v\u00e4t \u2014 n\u00e4ill\u00e4 luvuilla suurin maksu ohjeen sis\u00e4ll\u00e4 on " + fmtNum(r.maxPmt, 2) + ", mik\u00e4 tukee kotia noin " + fmtNum(r.maxPrice, 2) + " k\u00e4sirahallasi.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: "Maksu lainasta " + fmtNum(r.loan, 2) + " korolla " + fmtNum(r.rate, 2) + "% over " + r.years + " vuotta on " + fmtNum(r.value, 2) + " kuukaudessa. Keskim\u00e4\u00e4r\u00e4ist\u00e4 kuukausituloa vastaan, joka on " + fmtNum(r.mi, 2) + " se on etup\u00e4\u00e4n suhde " + fmtNum(r.front, 2) + "% ja takap\u00e4\u00e4n suhde " + fmtNum(r.back, 2) + "%. " + verdict
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.back / 43 * 100)));
        ctx.legendA.textContent = "Takap\u00e4\u00e4n suhde: " + fmtNum(r.back, 2) + "%";
        ctx.legendB.textContent = "Yleinen ohjeraja: 43%";
        ctx.bar.setAttribute("aria-label", "Palkki, joka n\u00e4ytt\u00e4\u00e4 takap\u00e4\u00e4n suhteen " + fmtNum(r.back, 2) + " prosenttia 43 prosentin ohjerajaa vastaan");
        renderTable(ctx.breakBody, [
          ["Asunnon hinta", fmtNum(r.price, 2)],
          ["K\u00e4siraha", fmtNum(r.down, 2)],
          ["Lainattu m\u00e4\u00e4r\u00e4", fmtNum(r.loan, 2)],
          ["Kuukausier\u00e4 (tuloksesi)", fmtNum(r.value, 2)],
          ["Keskim\u00e4\u00e4r\u00e4inen kuukausitulo (2 vuoden keskiarvo \u00f7 12)", fmtNum(r.mi, 2)],
          ["Etuosan suhdeluku (vain er\u00e4)", fmtNum(r.front, 2) + "%"],
          ["Takaosan suhdeluku (er\u00e4 + velat)", fmtNum(r.back, 2) + "%"],
          ["Suurin er\u00e4 28/43-ohjeen sis\u00e4ll\u00e4", fmtNum(r.maxPmt, 2)],
          ["Kallein asunto ohjeen sis\u00e4ll\u00e4 (k\u00e4sirahasi kanssa)", fmtNum(r.maxPrice, 2)],
          ["28/43-ohjeen sis\u00e4ll\u00e4?", r.within ? "Kyll\u00e4" : "Ei"]
        ]);
      }
    };

    ENGINES["simplify"] = {
      compute: function (v) {
        var mode = v.mode || "fraction";
        var raw = (v.expr == null ? "" : String(v.expr)).trim();
        if (raw === "") return { state: "empty", message: "Kirjoita lauseke yll\u00e4 \u2014 esimerkiksi 36/48, 7/4, 12:18 tai 2x+3x \u2014 niin sievennetty muoto ilmestyy t\u00e4h\u00e4n. Valitse ensin, millainen lauseke se on." };
        function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
        var result = null, steps = [], barPct = 100, kindLabel = "";
        var i, m;
        if (mode === "fraction" || mode === "mixed") {
          m = raw.match(/^(-?\d+)\s*\/\s*(\d+)$/);
          var single = raw.match(/^(-?\d+)$/);
          if (!m && !single) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole murto-osa, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. K\u00e4yt\u00e4 muotoa yl\u00e4/ala kokonaisluvuilla, kuten 36/48." };
          var num = single ? parseInt(single[1], 10) : parseInt(m[1], 10);
          var den = single ? 1 : parseInt(m[2], 10);
          if (den === 0) return { state: "invalid", message: "Murto-osan alaosa ei voi olla 0 \u2014 nollalla jakamisella ei ole vastausta. Vaihda alaosan lukua." };
          var d = gcd(num, den);
          var rn = num / d, rd = den / d;
          steps.push("Suurin yhteinen tekij\u00e4 luvuilla " + Math.abs(num) + " ja " + den + " is " + d + ".");
          if (d > 1) steps.push("Jaa yl\u00e4- ja alaosa luvulla " + d + ": " + num + " \u00F7 " + d + " = " + rn + " ja " + den + " \u00F7 " + d + " = " + rd + ".");
          else steps.push("Yl\u00e4- ja alaosalla ei ole yhteist\u00e4 tekij\u00e4\u00e4, joka olisi suurempi kuin 1, joten murto-osa on jo pienimmiss\u00e4 termeiss\u00e4\u00e4n.");
          if (mode === "fraction") {
            result = rd === 1 ? String(rn) : rn + "/" + rd;
            barPct = rd !== 0 ? Math.max(0, Math.min(100, rn / rd * 100)) : 100;
            kindLabel = "Murtoluku";
          } else {
            kindLabel = "Sekaluku";
            if (rd === 1) { result = String(rn); steps.push("Alaosa jakaa yl\u00e4osan t\u00e4sm\u00e4lleen, joten vastaus on kokonaisluku " + rn + "."); }
            else if (Math.abs(rn) < rd) { result = rn + "/" + rd; steps.push("Yl\u00e4osa on pienempi kuin alaosa, joten se pysyy aitona murto-osana: " + result + "."); }
            else {
              var whole = Math.trunc(rn / rd), rem = Math.abs(rn) % rd;
              result = whole + " " + rem + "/" + rd;
              steps.push("Jaa " + rn + " luvulla " + rd + ": se on " + whole + " kokonaista, ja " + rem + " j\u00e4ljelle, antaen sekaluvun " + result + ".");
              barPct = Math.max(0, Math.min(100, (rn / rd - Math.floor(rn / rd)) * 100));
            }
            if (mode === "mixed" && rd !== 1 && Math.abs(rn) >= rd) { /* bar set above */ }
            else if (mode === "mixed") barPct = Math.max(0, Math.min(100, rn / rd * 100));
          }
        } else if (mode === "ratio") {
          var parts = raw.split(":");
          if (parts.length !== 2) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole suhde, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. K\u00e4yt\u00e4 muotoa a:b, kuten 12:18." };
          var a = parseFloat(parts[0]), b = parseFloat(parts[1]);
          if (!/^-?\d+(\.\d+)?$/.test(String(parts[0]).trim()) || !/^-?\d+(\.\d+)?$/.test(String(parts[1]).trim()) || !isFinite(a) || !isFinite(b)) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole suhde, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. Molempien a:b:n puolien on oltava lukuja, kuten 12:18." };
          if (b === 0) return { state: "invalid", message: "Suhteen toinen luku ei voi olla 0. Vaihda sit\u00e4." };
          if (a < 0 || b < 0) return { state: "invalid", message: "T\u00e4m\u00e4 suhdety\u00f6kalu toimii positiivisilla luvuilla. Poista miinusmerkki." };
          var scale = 1;
          while ((Math.abs(a * scale - Math.round(a * scale)) > 1e-9 || Math.abs(b * scale - Math.round(b * scale)) > 1e-9) && scale < 1e6) scale *= 10;
          var ai = Math.round(a * scale), bi = Math.round(b * scale);
          var g2 = gcd(ai, bi);
          if (scale > 1) steps.push("Kerro molemmat puolet luvulla " + scale + " poistaaksesi desimaalit: " + ai + ":" + bi + ".");
          steps.push("Suurin yhteinen tekij\u00e4 luvuilla " + ai + " ja " + bi + " is " + g2 + ".");
          if (g2 > 1) steps.push("Jaa molemmat puolet luvulla " + g2 + ": " + ai + " \u00F7 " + g2 + " = " + (ai / g2) + " ja " + bi + " \u00F7 " + g2 + " = " + (bi / g2) + ".");
          result = (ai / g2) + ":" + (bi / g2);
          barPct = (ai + bi) > 0 ? ai / (ai + bi) * 100 : 100;
          kindLabel = "Suhdeluku";
        } else {
          kindLabel = "Algebra";
          var slash = raw.match(/^([+-]?[^\/]+)\/(\d+)$/);
          if (slash) {
            var tm = slash[1].trim().match(/^(\d+(?:\.\d+)?)?([a-zA-Z]+)$/);
            if (!tm) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole algebrallinen murto-osa, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. K\u00e4yt\u00e4 muotoa 6x/9 \u2014 termi kokonaisluvun p\u00e4\u00e4ll\u00e4." };
            var coef = tm[1] === undefined || tm[1] === "" ? 1 : parseFloat(tm[1]);
            var vars = tm[2], dn = parseInt(slash[2], 10);
            if (dn === 0) return { state: "invalid", message: "Murto-osan alaosa ei voi olla 0. Vaihda sit\u00e4." };
            if (Math.abs(coef - Math.round(coef)) > 1e-9) return { state: "invalid", message: "T\u00e4m\u00e4 ty\u00f6kalu sievent\u00e4\u00e4 kokonaislukukertoimia. K\u00e4yt\u00e4 kokonaislukua muuttujan edess\u00e4." };
            var ci = Math.round(coef), gg = gcd(ci, dn);
            steps.push("Suurin yhteinen tekij\u00e4 luvuilla " + ci + " ja " + dn + " is " + gg + ".");
            if (gg > 1) steps.push("Jaa kerroin ja alaosa luvulla " + gg + ": " + ci + " \u00F7 " + gg + " = " + (ci / gg) + " ja " + dn + " \u00F7 " + gg + " = " + (dn / gg) + ".");
            result = (dn / gg) === 1 ? (ci / gg) + vars : (ci / gg) + vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) !== 1) result = vars + "/" + (dn / gg);
            if ((ci / gg) === 1 && (dn / gg) === 1) result = vars;
          } else {
            var tokens = raw.replace(/\s+/g, "").match(/[+-]?[^+-]+/g);
            if (!tokens) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole lauseke, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. K\u00e4yt\u00e4 termej\u00e4 kuten 2x+3x tai 10x-4x." };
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
            if (bad !== null) return { state: "invalid", message: "\u201C" + raw + "\u201d ei ole lauseke, jonka t\u00e4m\u00e4 ty\u00f6kalu voi lukea. K\u00e4yt\u00e4 yksinkertaisia termej\u00e4 kuten 2x+3x, 10x-4x tai 3x+2y \u2014 yksi muuttuja per termi, ei sulkeita tai potensseja." };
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
            steps.push("Ryhmittele samanlaiset termit \u2014 termit, joilla on t\u00e4sm\u00e4lleen sama muuttujaosa.");
            steps.push("Lis\u00e4\u00e4 kertoimet jokaisen ryhm\u00e4n sis\u00e4ll\u00e4 ja pid\u00e4 muuttujaosa muuttumattomana.");
            if (keys.length < combined) steps.push("Ryhm\u00e4t, jotka summautuvat nollaan, putoavat kokonaan pois.");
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
          sentenceText: r.typed + " sievenee muotoon " + r.result + ". Alla olevat vaiheet n\u00e4ytt\u00e4v\u00e4t t\u00e4sm\u00e4lleen, miten se sinne p\u00e4\u00e4see \u2014 mit\u00e4\u00e4n ei py\u00f6ristet\u00e4 tai piiloteta."
        });
        renderBar(ctx.bar, r.barPct);
        ctx.legendA.textContent = "Sievennetty: " + r.result;
        ctx.legendB.textContent = "Kirjoitit: " + r.typed;
        ctx.bar.setAttribute("aria-label", "Palkki sievennetylle tulokselle " + r.result);
        var rows = r.steps.map(function (s, ix) { return ["Vaihe " + (ix + 1), s]; });
        rows.push([r.kindLabel + " pienimmiss\u00e4 termeiss\u00e4 (tuloksesi)", r.result]);
        renderTable(ctx.breakBody, rows);
      }
    };

ENGINES["iul-compound-interest"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0 }, { id: "contribution", label: "Vuosittainen maksu", min: 0 }, { id: "years", label: "Vuotta", min: 0, allowZero: false, max: 100 }, { id: "index", label: "Oletettu vuosittainen indeksituotto", min: -100, max: 100 }, { id: "cap", label: "Katto", min: 0, max: 100 }, { id: "floor", label: "Alaraja", min: 0, max: 100 }, { id: "participation", label: "Osallistumisaste", min: 0, max: 1000 }],
          "Kirjoita aloitussumma, vuosittainen maksu, vuodet ja hyvityssäännöt, niin havainnollistettu arvo näkyy tässä \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var p = g.values.principal, contrib = g.values.contribution, years = g.values.years;
        var idx = g.values.index, cap = g.values.cap, floor = g.values.floor, part = g.values.participation;
        if (floor > cap) return { state: "invalid", message: "Alaraja ei voi olla katon yläpuolella. Laske alarajaa tai nosta kattoa, niin havainnollistus näkyy tässä." };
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
          sentenceText: "Kun hyvitetty korko on " + fmtPct(r.credited) + " vuodessa, " + fmtNum(r.principal, 2) + " plus " + fmtNum(r.contrib, 2) +
            " vuodessa kasvaa " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") +
            ". Tämä on havainnollistus siitä, miten indeksihyvitys toimii \u2014 ei vakuutustarjous eikä vakuutusneuvontaa."
        });
        renderBar(ctx.bar, r.value > 0 ? r.growth / r.value * 100 : 0);
        ctx.legendA.textContent = "Hyvitetty kasvu: " + fmtNum(r.growth, 2);
        ctx.legendB.textContent = "Raha, jonka olet laittanut sisään: " + fmtNum(r.paidIn, 2);
        ctx.bar.setAttribute("aria-label", "Palkki näyttää hyvitetyn kasvun " + fmtNum(r.growth, 2) + " lopullisesta arvosta " + fmtNum(r.value, 2));
        renderTable(ctx.breakBody, [
          ["Aloitussumma", fmtNum(r.principal, 2)],
          ["Lisätyt maksut", fmtNum(r.paidIn - r.principal, 2)],
          ["Yhteensä laitoit sisään", fmtNum(r.paidIn, 2)],
          ["Hyvitetty kasvu", fmtNum(r.growth, 2)],
          ["Hyvitetty korko vuosittain", fmtPct(r.credited)],
          ["Lopullinen arvo (tuloksesi)", fmtNum(r.value, 2)]
        ]);
      }
    };
ENGINES["reverse-compound-interest"] = {
      compute: function (v) {
        var mode = v.solve || "principal";
        var emptyMsg = "Kirjoita tavoitesumma ja tuntemasi luvut, valitse ratkaistava suure, niin puuttuva luku näkyy tässä \u2014 ei painettavaa painiketta.";
        var gF = readNums(v, [{ id: "futureValue", label: "Tavoiteltu tuleva arvo", min: 0, allowZero: false }], emptyMsg);
        if (!gF.ok) return gF;
        var fv = gF.values.futureValue;
        var n = Number(v.times) || 12;
        var p, rate, years, g;
        if (mode === "principal") {
          g = readNums(v, [{ id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }, { id: "years", label: "Vuotta", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          rate = g.values.rate; years = g.values.years;
          p = fv / Math.pow(1 + rate / 100 / n, n * years);
          return { state: "ok", mode: mode, value: p, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        if (mode === "rate") {
          g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0, allowZero: false }, { id: "years", label: "Vuotta", min: 0, allowZero: false, max: 100 }], emptyMsg);
          if (!g.ok) return g;
          p = g.values.principal; years = g.values.years;
          rate = n * (Math.pow(fv / p, 1 / (n * years)) - 1) * 100;
          return { state: "ok", mode: mode, value: rate, principal: p, rate: rate, years: years, fv: fv, n: n };
        }
        g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0, allowZero: false }, { id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }], emptyMsg);
        if (!g.ok) return g;
        p = g.values.principal; rate = g.values.rate;
        if (rate <= 0) return { state: "invalid", message: "Nollakorolla raha ei koskaan kasva, joten aikaa ei voi laskea. Syötä nollaa suurempi korko." };
        if (fv <= p) return { state: "invalid", message: "Tavoite ei ole aloitussummaa suurempi, joten laskettavaa kasviaikaa ei ole. Syötä aloitussummaa suurempi tavoite." };
        years = Math.log(fv / p) / (n * Math.log(1 + rate / 100 / n));
        return { state: "ok", mode: mode, value: years, principal: p, rate: rate, years: years, fv: fv, n: n };
      },
      format: function (r) { return r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2); },
      render: function (ctx, r) {
        var nText = r.n === 1 ? "kerran vuodessa" : r.n + " kertaa vuodessa";
        var sentence;
        if (r.mode === "principal") {
          sentence = "Jotta saavuttaisit " + fmtNum(r.fv, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") + " korolla " + fmtPct(r.rate) +
            " vuodessa, korkoa korolle " + nText + ", sinun on aloitettava summalla " + fmtNum(r.principal, 2) + ".";
        } else if (r.mode === "rate") {
          sentence = fmtNum(r.principal, 2) + " kasvaa " + fmtNum(r.fv, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") +
            " vain, jos vuosikorko on " + fmtPct(r.rate) + ", korkoa korolle " + nText + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " tarvitsee " + fmtNum(r.years, 2) + " vuotta kasvaakseen " + fmtNum(r.fv, 2) + " korolla " + fmtPct(r.rate) +
            " vuodessa, korkoa korolle " + nText + ".";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.mode === "rate" ? fmtPct(r.value) : fmtNum(r.value, 2),
          sentenceText: sentence
        });
        if (r.mode === "principal") {
          renderBar(ctx.bar, r.fv > 0 ? r.principal / r.fv * 100 : 0);
          ctx.legendA.textContent = "Aloitussumma (tuloksesi): " + fmtNum(r.principal, 2);
          ctx.legendB.textContent = "Tavoiteltu tuleva arvo: " + fmtNum(r.fv, 2);
          ctx.bar.setAttribute("aria-label", "Palkki näyttää aloitussumman " + fmtNum(r.principal, 2) + " tavoitellusta tulevasta arvosta " + fmtNum(r.fv, 2));
        } else {
          renderBar(ctx.bar, r.fv > 0 ? (r.fv - r.principal) / r.fv * 100 : 0);
          ctx.legendA.textContent = "Tarvittava kasvu: " + fmtNum(r.fv - r.principal, 2);
          ctx.legendB.textContent = "Aloitussumma: " + fmtNum(r.principal, 2);
          ctx.bar.setAttribute("aria-label", "Palkki näyttää tarvittavan kasvun " + fmtNum(r.fv - r.principal, 2) + " tavoitellusta tulevasta arvosta " + fmtNum(r.fv, 2));
        }
        renderTable(ctx.breakBody, [
          ["Tavoiteltu tuleva arvo", fmtNum(r.fv, 2)],
          ["Aloitussumma" + (r.mode === "principal" ? " (tuloksesi)" : ""), fmtNum(r.principal, 2)],
          ["Vuosikorko" + (r.mode === "rate" ? " (tuloksesi)" : ""), fmtPct(r.rate)],
          ["Vuotta" + (r.mode === "years" ? " (tuloksesi)" : ""), fmtNum(r.years, 2)],
          ["Koron laskenta", r.n === 1 ? "Kerran vuodessa" : r.n + " kertaa vuodessa"]
        ]);
      }
    };
ENGINES["compound-withdrawals"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "principal", label: "Aloitussumma", min: 0 }, { id: "rate", label: "Vuosittainen korko", min: 0, max: 100 }, { id: "years", label: "Vuotta", min: 0, allowZero: false, max: 100 }, { id: "withdrawal", label: "Kullakin jaksolla nostettava määrä", min: 0 }],
          "Kirjoita aloitussumma, vuosikorko, vuodet ja nostamasi määrä, niin jäljelle jäävä saldo näkyy tässä \u2014 ei painettavaa painiketta.");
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
        var freq = r.n === 1 ? "joka vuosi" : r.n === 2 ? "joka puolivuosi" : r.n === 4 ? "joka vuosineljännes" : r.n === 12 ? "joka kuukausi" : "joka jakso";
        var sentence;
        if (r.depPeriod > 0) {
          sentence = fmtNum(r.principal, 2) + " korolla " + fmtPct(r.rate) + " vuodessa, nostaen " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", loppuu vuonna " + Math.ceil(r.depPeriod / r.n) + " \u2014 sen jälkeen ei ole enää mitään nostettavaa. Yhteensä nostit " + fmtNum(r.totW, 2) + ".";
        } else {
          sentence = fmtNum(r.principal, 2) + " korolla " + fmtPct(r.rate) + " vuodessa, nostaen " + fmtNum(r.withdrawal, 2) + " " + freq +
            ", jättää jäljelle " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "vuosi", "vuotta") +
            ". Nostit " + fmtNum(r.totW, 2) + " matkan varrella.";
        }
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 2),
          sentenceText: sentence
        });
        renderBar(ctx.bar, (r.totI + r.principal) > 0 ? r.totI / (r.totI + r.principal) * 100 : 0);
        ctx.legendA.textContent = "Ansaittu korko: " + fmtNum(r.totI, 2);
        ctx.legendB.textContent = "Aloitussumma: " + fmtNum(r.principal, 2);
        ctx.bar.setAttribute("aria-label", "Palkki näyttää ansaitun koron " + fmtNum(r.totI, 2) + " aloitussummaan " + fmtNum(r.principal, 2));
        var rows = [
          ["Aloitussumma", fmtNum(r.principal, 2)],
          ["Ansaittu korko", fmtNum(r.totI, 2)],
          ["Yhteensä nostettu", fmtNum(r.totW, 2)],
          ["Loppusaldo (tuloksesi)", fmtNum(r.value, 2)]
        ];
        if (r.depPeriod > 0) rows.push(["Raha loppuu", "Vuosi " + Math.ceil(r.depPeriod / r.n)]);
        renderTable(ctx.breakBody, rows);
      }
    };
ENGINES["metabolic-age"] = {
      compute: function (v) {
        var g = readNums(v, [{ id: "age", label: "Ikä vuosina", min: 10, max: 100 }, { id: "weight", label: "Paino kilogrammoina", min: 30, max: 300 }, { id: "height", label: "Pituus senttimetreinä", min: 100, max: 250 }],
          "Kirjoita ikäsi, painosi ja pituutesi, niin aineenvaihdunnallinen ikäsi näkyy tässä \u2014 ei painettavaa painiketta.");
        if (!g.ok) return g;
        var age = g.values.age, w = g.values.weight, h = g.values.height;
        var sex = v.sex || "male";
        var bfRaw = (v.bodyfat === undefined || v.bodyfat === null) ? "" : String(v.bodyfat).trim();
        var bf = null;
        if (bfRaw !== "") {
          bf = Number(bfRaw);
          if (!isFinite(bf) || bf < 1 || bf > 70) return { state: "invalid", message: "\u201CKehon rasva\u201D on oltava prosentti välillä 1 ja 70, tai ruutu on jätettävä tyhjäksi. Tarkista luku ja yritä uudelleen." };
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
        var diffText = diff === 0 ? "sama kuin todellinen ikäsi" :
          Math.abs(diff) + (Math.abs(diff) === 1 ? " vuosi " : " vuotta ") + (diff > 0 ? "vanhempi kuin todellinen ikäsi" : "nuorempi kuin todellinen ikäsi");
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0),
          sentenceText: "Lepoaineenvaihduntasi (BMR) on noin " + fmtNum(r.bmr, 0) + " kaloria päivässä. Mifflin-St Jeor -ikäkaavalla se vastaa henkilön kulutusta, joka on " +
            fmtNum(r.value, 0) + "-vuotias, jolla on sinun rakenteesi, joten aineenvaihdunnallinen ikäsi on noin " + fmtNum(r.value, 0) + " \u2014 " + diffText +
            ". Se on vain arvio, ei lääketieteellinen mittaus."
        });
        renderBar(ctx.bar, r.value / 90 * 100);
        ctx.legendA.textContent = "Aineenvaihdunnallinen ikä: " + fmtNum(r.value, 0) + " vuotta";
        ctx.legendB.textContent = "Todellinen ikäsi: " + fmtNum(r.age, 0) + " vuotta";
        ctx.bar.setAttribute("aria-label", "Palkki näyttää aineenvaihdunnallisen iän " + fmtNum(r.value, 0) + " asteikolla 90 vuoteen");
        renderTable(ctx.breakBody, [
          ["Todellinen ikäsi", fmtNum(r.age, 0) + " vuotta"],
          ["Lepoaineenvaihdunta (BMR)", fmtNum(r.bmr, 0) + " kaloria päivässä"],
          ["BMR-menetelmä", r.method === "katch" ? "Katch-McArdle (käyttää kehon rasvaasi)" : "Mifflin-St Jeor -yhtälö"],
          ["Aineenvaihdunnallinen ikä (tuloksesi)", fmtNum(r.value, 0) + " vuotta"],
          ["Verrattuna todelliseen ikääsi", diff === 0 ? "Sama" : Math.abs(diff) + (Math.abs(diff) === 1 ? " vuosi " : " vuotta ") + (diff > 0 ? "vanhempi" : "nuorempi")]
        ]);
      }
    };

