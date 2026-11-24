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
fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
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
sentenceText: fmtNum(r.principal, 2) + " kasvaa " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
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
sentenceText: " " + betweenText + " välillä " + fmtDateLong(r.start) + " ja " + fmtDateLong(r.second) + ". " +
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
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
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
" " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% vuodessa."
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
sentenceText: " " + fmtNum(r.a, 2) + " " + fmtNum(r.b, 2) + " " + word + " " + fmtNum(Math.abs(r.value), 2) + "%."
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
sentenceText: "Säästösi voisivat olla arvoltaan " + fmtNum(r.value, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") +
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
fmtNum(r.target, 2) + " " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + " " + fmtNum(r.rate, 2) + "% vuodessa, omassa valuutassasi."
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
" yksinkertaista korkoa " + fmtNum(r.rate, 2) + "% vuodessa " + fmtNum(r.years, 0) + " " + pluralWord(r.years, "year", "years") + ", omassa valuutassasi."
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
