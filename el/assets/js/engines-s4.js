ENGINES["annuity"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Εφάπαξ ποσό δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Χρόνια του δόσεις πρέπει να είναι μεταξύ 1 και 50." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ετησίως επιτόκιο πρέπει να είναι μεταξύ 0% και 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Εφάπαξ ποσό του " + fmtMoney("USD", r.p) + " σε " + fmtNum(r.r, 2) + "% τον χρόνο πληρωμένος για " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + " δίνει " + fmtMoney("USD", r.value) + " τον μήνα."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Εφάπαξ ποσό: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Τόκος μέρος: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει εφάπαξ ποσό ως μερίδιο του σύνολο εισόδημα");
renderTable(ctx.breakBody, [
["Μηνιαίο εισόδημα", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Εφάπαξ ποσό", fmtMoney("USD", r.p)],
["Σύνολο εισόδημα", fmtMoney("USD", r.total)],
["Τόκος μέρος", fmtMoney("USD", r.interest)]
]);
}
};
ENGINES["binary-hex"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
var frm = parseInt((inputs.frm || "10").trim(), 10);
if ([2, 8, 10, 16].indexOf(frm) === -1) return { state: "error", message: "Επιλέξτε βάση από το λίστα: δυαδικό, οκταδικό, δεκαδικός ή δεκαεξαδικό." };
var re = { 2: /^[01]+$/, 8: /^[0-7]+$/, 10: /^[0-9]+$/, 16: /^[0-9a-fA-F]+$/ }[frm];
var name = { 2: "binary", 8: "octal", 10: "decimal", 16: "hexadecimal" }[frm];
var digits = { 2: "0 και 1 μόνο", 8: "0 σε 7 μόνο", 10: "0 σε 9 μόνο", 16: "0-9 και -F μόνο" }[frm];
if (!re.test(val)) return { state: "error", message: "Αυτό είναι δεν " + name + " αριθμός: " + name + " ψηφία είναι " + digits + "." };
if (val.length > 64) return { state: "error", message: "Που αριθμός έχει περισσότερο από 64 ψηφία. Πληκτρολογήστε αριθμός με έως 64 ψηφία." };
var value = parseInt(val, frm);
if (!isFinite(value)) return { state: "limit" };
if (value > LIMIT) return { state: "limit" };
return { state: "ok", value: value, frm: frm };
},
format: function (r) {
return r.value.toString(10) + " στο δεκαδικό = " + r.value.toString(2) + " στο δυαδικό, " + r.value.toString(8) + " στο οκταδικό, " + r.value.toString(16).toUpperCase() + " στο δεκαεξαδικό";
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
valid: true, resultText: dd + " στο δεκαδικό = " + b + " στο δυαδικό, " + o + " στο οκταδικό, " + h + " στο δεκαεξαδικό",
sentenceText: shown + " σε " + names[r.frm] + " είναι " + b + " στο δυαδικό, " + o + " στο οκταδικό και " + h + " στο δεκαεξαδικό."
});
renderBar(ctx.bar, b.length ? ones / b.length * 100 : 0);
ctx.legendA.textContent = "Αυτά στο δυαδικό φόρμα: " + ones + " του " + b.length + " bit";
ctx.legendB.textContent = "Μερίδιο του 1 bit στο δυαδικό φόρμα";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει μερίδιο του 1 bit στο δυαδικό φόρμα");
renderTable(ctx.breakBody, [
["Binary", b],
["Octal", o],
["Decimal", dd],
["Hexadecimal", h],
["Αριθμός του 1 bit", String(ones)]
]);
}
};
ENGINES["college-cost"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "t" }, { id: "l" }, { id: "y" }, { id: "a" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.t < 0 || v.l < 0 || v.a < 0) return { state: "error", message: "Κόστη και το βοήθεια δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.y < 1 || v.y > 10) return { state: "error", message: "Χρόνια του σπουδάζετε πρέπει να είναι μεταξύ 1 και 10." };
if (v.t + v.l - v.a < 0) return { state: "error", message: "Οικονομικός βοήθεια είναι περισσότερο από ετησίως δίδακτρα συν ζωή κόστη, ώστε το σύνολο θα ήταν παρακάτω μηδέν. Ελέγξτε βοήθεια αριθμός." };
var tt = v.t * v.y, lt = v.l * v.y, at = v.a * v.y;
return { state: "ok", value: tt + lt - at, t: v.t, l: v.l, y: v.y, a: v.a,
tt: tt, lt: lt, at: at };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Δίδακτρα του " + fmtMoney("USD", r.t) + " τον χρόνο και ζωή κόστη του " + fmtMoney("USD", r.l) + " τον χρόνο για " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + ", λιγότερο " + fmtMoney("USD", r.a) + " τον χρόνο του βοήθεια, έρχονται σε " + fmtMoney("USD", r.value) + " συνολικά."
});
renderBar(ctx.bar, (r.tt + r.lt) > 0 ? r.tt / (r.tt + r.lt) * 100 : 0);
ctx.legendA.textContent = "Δίδακτρα σύνολο: " + fmtMoney("USD", r.tt);
ctx.legendB.textContent = "Ζωή σύνολο: " + fmtMoney("USD", r.lt);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει δίδακτρα ως μερίδιο του δίδακτρα συν ζωή κόστη");
renderTable(ctx.breakBody, [
["Δίδακτρα σύνολο", fmtMoney("USD", r.tt)],
["Ζωή κόστη σύνολο", fmtMoney("USD", r.lt)],
["Βοήθεια σύνολο", fmtMoney("USD", r.at)],
["Συνολικό κόστος", fmtMoney("USD", r.value)]
]);
}
};
ENGINES["commission"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "s" }, { id: "r" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Το σύνολο πωλήσεις δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Προμήθεια επιτόκιο πρέπει να είναι μεταξύ 0% και 100%." };
return { state: "ok", value: v.s * v.r / 100, s: v.s, r: v.r };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Πωλήσεις του " + fmtMoney("USD", r.s) + " σε προμήθεια επιτόκιο του " + fmtNum(r.r, 2) + "% κερδίστε " + fmtMoney("USD", r.value) + " σε προμήθεια."
});
renderBar(ctx.bar, r.r);
ctx.legendA.textContent = "Προμήθεια: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Πωλήσεις: " + fmtMoney("USD", r.s);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει προμήθεια ως μερίδιο του πωλήσεις");
renderTable(ctx.breakBody, [
["Σύνολο πωλήσεις", fmtMoney("USD", r.s)],
["Προμήθεια επιτόκιο", fmtNum(r.r, 2) + "%"],
["Προμήθεια κερδήθηκε", fmtMoney("USD", r.value)],
["Προμήθεια ανά $1,000 του πωλήσεις", fmtMoney("USD", r.r * 10)]
]);
}
};
ENGINES["confidence-interval"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Επιλέξτε εμπιστοσύνη επίπεδο από το λίστα." };
var c = collectNums(inputs, [{ id: "m" }, { id: "s" }, { id: "n" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.n < 2) return { state: "error", message: "Μέγεθος δείγματος πρέπει να είναι τουλάχιστον 2. Δείγμα του ένα δεν μπορεί δώστε διάστημα εμπιστοσύνης." };
if (v.n > 1000000) return { state: "error", message: "Μέγεθος δείγματος πρέπει να είναι όχι περισσότερο από 1,000,000." };
if (v.s <= 0) return { state: "error", message: "Η τυπική απόκλιση πρέπει να είναι παραπάνω μηδέν." };
var z = Z_VALUES[conf];
var se = v.s / Math.sqrt(v.n);
var margin = z * se;
return { state: "ok", value: margin, m: v.m, s: v.s, n: v.n, conf: conf,
lo: v.m - margin, hi: v.m + margin, se: se, margin: margin };
},
format: function (r) { return fmtNum(r.lo, 4) + " σε " + fmtNum(r.hi, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.lo, 4) + " σε " + fmtNum(r.hi, 4),
sentenceText: "Με " + r.conf + "% εμπιστοσύνη, αληθινός μέση τιμή lies μεταξύ " + fmtNum(r.lo, 4) + " και " + fmtNum(r.hi, 4) + "."
});
renderBar(ctx.bar, r.m !== 0 ? Math.min(100, r.margin / Math.abs(r.m) * 100) : 0);
ctx.legendA.textContent = "Περιθώριο του σφάλμα: " + fmtNum(r.margin, 4);
ctx.legendB.textContent = "Περιθώριο ως μερίδιο του μέση τιμή";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει περιθώριο του σφάλμα ως μερίδιο του μέση τιμή");
renderTable(ctx.breakBody, [
["Μέση τιμή δείγματος", fmtNum(r.m, 4)],
["Τυπικός σφάλμα", fmtNum(r.se, 4)],
["Περιθώριο του σφάλμα", fmtNum(r.margin, 4)],
["Χαμηλότερο όριο", fmtNum(r.lo, 4)],
["Upper όριο", fmtNum(r.hi, 4)]
]);
}
};
ENGINES["dice-random"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "d" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.d < 1 || v.d > 100) return { state: "error", message: "Ο αριθμός των ζάρια πρέπει να είναι μεταξύ 1 και 100." };
if (v.s < 2 || v.s > 100) return { state: "error", message: "Πλευρές ανά ζάρι πρέπει να είναι μεταξύ 2 και 100." };
var rolls = [];
for (var i = 0; i < v.d; i++) {
var roll = secureRandomInt(v.s);
if (roll === null) return { state: "error", message: "Secure τυχαίος αριθμοί δεν είναι available σε αυτό πρόγραμμα περιήγησης, έτσι όχι ζάρια μπορεί να είναι rolled." };
rolls.push(roll + 1);
}
var total = 0;
rolls.forEach(function (x) { total += x; });
return { state: "ok", value: total, d: v.d, s: v.s, rolls: rolls, total: total };
},
format: function (r) { return "Σύνολο " + r.total; },
render: function (ctx, r) {
var mx = r.d * r.s;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: "Σύνολο " + r.total,
sentenceText: r.d + " " + pluralWord(r.d, "ζάρι", "ζάρια") + " rolled " + r.rolls.join(" και ") + ", για σύνολο του " + r.total + " από possible " + mx + "."
});
renderBar(ctx.bar, mx > 0 ? r.total / mx * 100 : 0);
ctx.legendA.textContent = "Σύνολο: " + r.total;
ctx.legendB.textContent = "Υψηλότερος possible: " + mx;
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το σύνολο έναντι υψηλότερος possible σύνολο");
var rows = r.rolls.map(function (roll, i) { return ["Ζάρι " + (i + 1), String(roll)]; });
rows.push(["Total", String(r.total)]);
rows.push(["Χαμηλότερος possible", String(r.d)]);
rows.push(["Υψηλότερος possible", String(mx)]);
renderTable(ctx.breakBody, rows);
}
};
ENGINES["exponent"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0 && v.b <= 0) return { state: "error", message: "0 αυξήθηκε σε μηδέν ή αρνητικό δύναμη δεν είναι ορισμένο." };
if (v.a < 0 && Math.floor(v.b) !== v.b) return { state: "error", message: "Αρνητικό βάση με δεκαδικός εκθέτης δεν είναι πραγματικό αριθμός." };
var val = Math.pow(v.a, v.b);
if (!isFinite(val)) return { state: "error", message: "Το αποτέλεσμα είναι επίσης μεγάλο σε δείξτε. Δοκιμάστε μικρότερο βάση ή εκθέτης." };
return { state: "ok", value: val, a: v.a, b: v.b };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: fmtNum(r.a, 2) + " υψωμένο στη δύναμη " + fmtNum(r.b, 2) + " είναι " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, r.value >= 0 ? Math.min(100, Math.abs(r.value)) : 0);
ctx.legendA.textContent = "Αποτέλεσμα: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Εμφανίζεται με ανώτατο όριο σε 100";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το αποτέλεσμα, με ανώτατο όριο σε 100");
renderTable(ctx.breakBody, [
["Base", fmtNum(r.a, 2)],
["Exponent", fmtNum(r.b, 2)],
["Result", fmtNum(r.value, 4)],
["Τετράγωνο του βάση", fmtNum(r.a * r.a, 4)],
["Τετραγωνική ρίζα του βάση", (r.a >= 0) ? fmtNum(Math.sqrt(r.a), 4) : "Δεν πραγματικό αριθμός"]
]);
}
};
ENGINES["future-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "p" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.p < 0) return { state: "error", message: "Το ποσό σήμερα δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ρυθμός ανάπτυξης πρέπει να είναι μεταξύ 0% και 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Χρόνια πρέπει να είναι μεταξύ 0 και 100." };
var fv = v.p * Math.pow(1 + v.r / 100, v.y);
if (!isFinite(fv)) return { state: "error", message: "Το αποτέλεσμα είναι επίσης μεγάλο σε δείξτε. Δοκιμάστε μικρότερο ποσό, επιτόκιο ή αριθμός ετών." };
return { state: "ok", value: fv, p: v.p, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.p) + " σε " + fmtNum(r.r, 2) + "% τον χρόνο για " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + " αυξάνεται σε " + fmtMoney("USD", r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.p / r.value * 100 : 0);
ctx.legendA.textContent = "Αρχικό ποσό: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Ανάπτυξη: " + fmtMoney("USD", r.value - r.p);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει αρχικό ποσό ως μερίδιο του μελλοντική αξία");
renderTable(ctx.breakBody, [
["Αρχικό ποσό", fmtMoney("USD", r.p)],
["Growth", fmtMoney("USD", r.value - r.p)],
["Μελλοντική αξία", fmtMoney("USD", r.value)],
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
if (!isFinite(v)) return { state: "error", message: "Κάθε μετρητά ροή πρέπει να είναι αριθμός. Ελέγξτε ροή που διαβάζει “" + t + "”." };
if (Math.abs(v) > LIMIT) return { state: "limit" };
flows.push(v);
}
if (flows.length < 2) return { state: "error", message: "Πληκτρολογήστε τουλάχιστον 2 μετρητά ροές: χρήματα επενδυμένο πρώτος, τότε χρήματα έρχεται πίσω." };
if (flows[0] >= 0) return { state: "error", message: "Το πρώτο μετρητά ροή είναι το χρήματα επενδυμένο, έτσι εισαγάγετε αυτό ως αρνητικό αριθμός." };
var hasPos = false, hasNeg = false;
flows.forEach(function (cf) { if (cf > 0) hasPos = true; if (cf < 0) hasNeg = true; });
if (!hasPos || !hasNeg) return { state: "error", message: "Μετρητά ροές ποτέ αλλαγή από αρνητικό σε θετικός, έτσι όχι εσωτερικός βαθμός απόδοσης exists." };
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
return { state: "error", message: "Όχι εσωτερικός βαθμός απόδοσης θα μπορούσε είναι found για αυτά μετρητά ροές." };
},
format: function (r) { return fmtNum(r.value, 4) + "%"; },
render: function (ctx, r) {
var totalIn = 0, totalOut = 0;
r.flows.forEach(function (cf) { if (cf > 0) totalIn += cf; else totalOut -= cf; });
var joined = r.flows.map(function (cf) { return fmtNum(cf, 2); }).join(", ");
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4) + "%",
sentenceText: "Μετρητά ροές " + joined + " δώστε εσωτερικός βαθμός απόδοσης του " + fmtNum(r.value, 4) + "% τον χρόνο."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
ctx.legendA.textContent = "Εσωτερικός βαθμός απόδοσης: " + fmtNum(r.value, 4) + "%";
ctx.legendB.textContent = "Καθαρός κέρδος: " + fmtMoney("USD", totalIn - totalOut);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το επιτόκιο του απόδοση, από 100%");
renderTable(ctx.breakBody, [
["Μετρητά ροές", joined],
["Χρήματα σε", fmtMoney("USD", totalIn)],
["Χρήματα έξω", fmtMoney("USD", totalOut)],
["Καθαρός κέρδος", fmtMoney("USD", totalIn - totalOut)],
["Εσωτερικός βαθμός απόδοσης", fmtNum(r.value, 4) + "%"]
]);
}
};
ENGINES["log"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.x <= 0) return { state: "error", message: "Ο αριθμός πρέπει να είναι παραπάνω μηδέν: όχι δύναμη του θετικός βάση μπορεί δώστε μηδέν ή αρνητικό αριθμός." };
if (v.b <= 0) return { state: "error", message: "Βάση πρέπει να είναι παραπάνω μηδέν." };
if (v.b === 1) return { state: "error", message: "Βάση πρέπει δεν είναι 1: 1 αυξήθηκε σε οποιοδήποτε δύναμη είναι πάντα 1, έτσι αυτό μπορεί ποτέ δώστε οποιοδήποτε άλλο αριθμός." };
return { state: "ok", value: Math.log(v.x) / Math.log(v.b), x: v.x, b: v.b };
},
format: function (r) { return fmtNum(r.value, 10); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 10),
sentenceText: "Λογάριθμος του " + fmtNum(r.x, 2) + " σε βάση " + fmtNum(r.b, 2) + " είναι " + fmtNum(r.value, 10) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, r.value / 10 * 100)));
ctx.legendA.textContent = "Λογάριθμος αποτέλεσμα: " + fmtNum(r.value, 10);
ctx.legendB.textContent = "Εμφανίζεται έναντι 10";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει λογάριθμος αποτέλεσμα έναντι 10");
renderTable(ctx.breakBody, [
["Number", fmtNum(r.x, 2)],
["Base", fmtNum(r.b, 2)],
["Φυσικός λογάριθμος του αριθμός", fmtNum(Math.log(r.x), 10)],
["Φυσικός λογάριθμος του βάση", fmtNum(Math.log(r.b), 10)],
["Λογάριθμος αποτέλεσμα", fmtNum(r.value, 10)]
]);
}
};
ENGINES["margin"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "p" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.p < 0) return { state: "error", message: "Το κόστος και το πώληση τιμή δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.p === 0) return { state: "zero", message: "Πώληση τιμή είναι μηδέν, ώστε το περιθώριο δεν μπορεί να είναι υπολογίστηκε έξω: άθροισμα διαιρεί από το πώληση τιμή, και διαιρώντας από μηδέν έχει όχι απάντηση." };
var profit = v.p - v.c;
return { state: "ok", value: profit / v.p * 100, c: v.c, p: v.p, profit: profit,
markup: (v.c !== 0) ? profit / v.c * 100 : null };
},
format: function (r) { return fmtNum(r.value, 2) + "% περιθώριο"; },
render: function (ctx, r) {
var sent = "Κόστος " + fmtMoney("USD", r.c) + " και τιμή " + fmtMoney("USD", r.p) + " δώστε κέρδος του " + fmtMoney("USD", r.profit) + ": περιθώριο του " + fmtNum(r.value, 2) + "%";
sent += (r.markup !== null) ? " και προσαύξηση του " + fmtNum(r.markup, 2) + "%."
: ". Προσαύξηση δεν είναι ορισμένο όταν το κόστος είναι μηδέν.";
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "% περιθώριο",
sentenceText: sent
});
renderBar(ctx.bar, r.p > 0 ? r.c / r.p * 100 : 0);
ctx.legendA.textContent = "Κόστος: " + fmtMoney("USD", r.c);
ctx.legendB.textContent = "Κέρδος: " + fmtMoney("USD", r.profit);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το κόστος ως μερίδιο του πώληση τιμή");
renderTable(ctx.breakBody, [
["Cost", fmtMoney("USD", r.c)],
["Πώληση τιμή", fmtMoney("USD", r.p)],
["Profit", fmtMoney("USD", r.profit)],
["Margin", fmtNum(r.value, 2) + "%"],
["Markup", (r.markup !== null) ? fmtNum(r.markup, 2) + "%" : "Δεν ορισμένο (κόστος είναι μηδέν)"]
]);
}
};
ENGINES["payback-period"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "i" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.i <= 0) return { state: "error", message: "Επένδυση πρέπει να είναι παραπάνω μηδέν." };
if (v.c <= 0) return { state: "error", message: "Ετησίως μετρητά ροή πρέπει να είναι παραπάνω μηδέν, ή επένδυση ποτέ πληρώνει για αυτό καθαυτό." };
var yrs = v.i / v.c;
var whole = Math.floor(yrs);
var months = Math.round((yrs - whole) * 12);
if (months === 12) { whole += 1; months = 0; }
var text = whole + " " + pluralWord(whole, "χρόνος", "χρόνια") + ", " + months + " " + pluralWord(months, "μήνας", "μήνες");
return { state: "ok", value: yrs, i: v.i, c: v.c, whole: whole, months: months, text: text };
},
format: function (r) { return r.text; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: r.text,
sentenceText: "Επένδυση του " + fmtMoney("USD", r.i) + " με " + fmtMoney("USD", r.c) + " έρχεται πίσω κάθε χρόνος πληρώνει για αυτό καθαυτό σε " + r.text + "."
});
renderBar(ctx.bar, Math.min(100, r.value / 10 * 100));
ctx.legendA.textContent = "Αποπληρωμή ώρα: " + r.text;
ctx.legendB.textContent = "Εμφανίζεται έναντι 10 χρόνια";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει αποπληρωμή ώρα έναντι 10 χρόνια");
renderTable(ctx.breakBody, [
["Investment", fmtMoney("USD", r.i)],
["Ετησίως μετρητά ροή", fmtMoney("USD", r.c)],
["Αποπληρωμή σε χρόνια", fmtNum(r.value, 2)],
["Years", String(r.whole)],
["Months", String(r.months)]
]);
}
};
ENGINES["pension-401k-ira"] = {
computeInputs: function (inputs) {
var country = (inputs.country || "").trim();
if (!PENSION_COUNTRIES[country]) return { state: "error", message: "Επιλέξτε χώρα από το λίστα." };
var c = collectNums(inputs, [{ id: "m" }, { id: "g" }, { id: "y" }, { id: "b" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.m < 0 || v.b < 0) return { state: "error", message: "Η μηνιαία δόση και το τρέχων αποταμίευση δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.y < 1 || v.y > 60) return { state: "error", message: "Χρόνια μέχρι συνταξιοδότηση πρέπει να είναι μεταξύ 1 και 60." };
if (v.g < 0 || v.g > 30) return { state: "error", message: "Ετήσια ανάπτυξη πρέπει να είναι μεταξύ 0% και 30%." };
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
sentenceText: "Με " + info.name + ", πληρώνοντας " + fmtMoney(sym, r.m) + " τον μήνα για " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + " σε " + fmtNum(r.g, 2) + "% ετήσια ανάπτυξη δίνει " + fmtMoney(sym, r.value) + "."
});
renderBar(ctx.bar, r.value > 0 ? r.paidIn / r.value * 100 : 0);
ctx.legendA.textContent = "Πληρωμένος σε: " + fmtMoney(sym, r.paidIn);
ctx.legendB.textContent = "Ανάπτυξη: " + fmtMoney(sym, r.growth);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει χρήματα πληρωμένος σε ως μερίδιο του προβλεπόμενο τιμή");
renderTable(ctx.breakBody, [
["Μηνιαία δόση", fmtMoney(sym, r.m)],
["Months", String(Math.round(r.n))],
["Σύνολο πληρωμένος σε", fmtMoney(sym, r.paidIn)],
["Growth", fmtMoney(sym, r.growth)],
["Προβλεπόμενο τιμή", fmtMoney(sym, r.value)],
["Σημείωση για το " + info.place, info.note]
]);
}
};
ENGINES["present-value"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "f" }, { id: "r" }, { id: "y" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.f < 0) return { state: "error", message: "Μέλλον ποσό δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Έκπτωση επιτόκιο πρέπει να είναι μεταξύ 0% και 100%." };
if (v.y < 0 || v.y > 100) return { state: "error", message: "Χρόνια πρέπει να είναι μεταξύ 0 και 100." };
var pv = v.f / Math.pow(1 + v.r / 100, v.y);
return { state: "ok", value: pv, f: v.f, r: v.r, y: v.y };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: fmtMoney("USD", r.f) + " σε " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + " σε έκπτωση επιτόκιο του " + fmtNum(r.r, 2) + "% τον χρόνο είναι αξίζει " + fmtMoney("USD", r.value) + " σήμερα."
});
renderBar(ctx.bar, r.f > 0 ? r.value / r.f * 100 : 0);
ctx.legendA.textContent = "Παρούσα αξία: " + fmtMoney("USD", r.value);
ctx.legendB.textContent = "Έκπτωση: " + fmtMoney("USD", r.f - r.value);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει παρούσα αξία ως μερίδιο του μέλλον ποσό");
renderTable(ctx.breakBody, [
["Μέλλον ποσό", fmtMoney("USD", r.f)],
["Discount", fmtMoney("USD", r.f - r.value)],
["Παρούσα αξία", fmtMoney("USD", r.value)],
["Years", String(r.y)]
]);
}
};
ENGINES["quadratic"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "a" }, { id: "b" }, { id: "c" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.a === 0) return { state: "error", message: "Το πρώτο αριθμός () είναι μηδέν, έτσι αυτό είναι δεν τετραγωνικός εξίσωση. Πληκτρολογήστε τιμή του αυτό είναι δεν μηδέν." };
var disc = v.b * v.b - 4 * v.a * v.c;
if (disc < 0) return { state: "error", message: "Όχι πραγματικό ρίζες: διακρίνουσα είναι " + fmtNum(disc, 4) + ", που είναι παρακάτω μηδέν, έτσι τετραγωνική ρίζα δεν είναι πραγματικό αριθμός και το curve ποτέ διασχίζει x-axis." };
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
if (r.repeated) return "x = " + fmtNum(r.r1, 4) + " (επαναλαμβανόμενο ρίζα)";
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
resultText = "x = " + fmtNum(r.r1, 4) + " (επαναλαμβανόμενο ρίζα)";
sent = "Για " + eq + ", διακρίνουσα είναι 0, έτσι υπάρχει ένα επαναλαμβανόμενο ρίζα: x = " + fmtNum(r.r1, 4) + ".";
} else {
resultText = "x = " + fmtNum(r.r1, 4) + ", x = " + fmtNum(r.r2, 4);
sent = "Για " + eq + ", ρίζες είναι x = " + fmtNum(r.r1, 4) + " και x = " + fmtNum(r.r2, 4) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sent
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.disc)));
ctx.legendA.textContent = "Διακρίνουσα: " + fmtNum(r.disc, 4);
ctx.legendB.textContent = "Εμφανίζεται με ανώτατο όριο σε 100";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει διακρίνουσα, με ανώτατο όριο σε 100");
renderTable(ctx.breakBody, [
["a", fmtNum(r.a, 2)],
["b", fmtNum(r.b, 2)],
["c", fmtNum(r.c, 2)],
["Discriminant", fmtNum(r.disc, 4)],
["Ρίζα 1", fmtNum(r.r1, 4)],
["Ρίζα 2", r.repeated ? "Ίδιο ρίζα (επαναλαμβανόμενο)" : fmtNum(r.r2, 4)]
]);
}
};
ENGINES["roi"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "c" }, { id: "v" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.c < 0 || v.v < 0) return { state: "error", message: "Ποσά δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.c === 0) return { state: "zero", message: "Το ποσό επενδυμένο είναι μηδέν, ώστε το απόδοση δεν μπορεί να είναι υπολογίστηκε έξω: άθροισμα διαιρεί από το ποσό που επενδύθηκε, και διαιρώντας από μηδέν έχει όχι απάντηση." };
return { state: "ok", value: (v.v - v.c) / v.c * 100, c: v.c, v: v.v, gain: v.v - v.c };
},
format: function (r) { return fmtNum(r.value, 2) + "%"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 2) + "%",
sentenceText: "Επενδύοντας " + fmtMoney("USD", r.c) + " και λαμβάνοντας " + fmtMoney("USD", r.v) + " είναι ένα " + (r.gain >= 0 ? "gain" : "loss") + " του " + fmtMoney("USD", Math.abs(r.gain)) + ", απόδοση του " + fmtNum(r.value, 2) + "%."
});
var mx = Math.max(r.c, r.v);
renderBar(ctx.bar, mx > 0 ? r.v / mx * 100 : 0);
ctx.legendA.textContent = "Ληφθέν: " + fmtMoney("USD", r.v);
ctx.legendB.textContent = "Επενδυμένο: " + fmtMoney("USD", r.c);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το ποσό ληφθέν έναντι μεγαλύτερο του δύο ποσά");
renderTable(ctx.breakBody, [
["Ποσό που επενδύθηκε", fmtMoney("USD", r.c)],
["Ποσό που λάβατε", fmtMoney("USD", r.v)],
["Κέρδος ή ζημία", fmtMoney("USD", r.gain)],
["Απόδοση επένδυσης", fmtNum(r.value, 2) + "%"]
]);
}
};
ENGINES["roman-numerals"] = {
computeInputs: function (inputs) {
var val = (inputs.val === null || inputs.val === undefined) ? "" : String(inputs.val).trim();
if (val === "") return { state: "empty" };
if (/^[0-9]+$/.test(val)) {
var n = parseInt(val, 10);
if (n < 1 || n > 3999) return { state: "error", message: "Ρωμαϊκοί αριθμοί καλύπτει 1 σε 3,999 μόνο. Πληκτρολογήστε αριθμός σε που εύρος." };
return { state: "ok", value: n, numeral: toRoman(n), fromNumeral: false };
}
if (/^[ivxlcdm]+$/i.test(val)) {
var up = val.toUpperCase();
var num = fromRoman(up);
if (num < 1 || num > 3999 || toRoman(num) !== up) return { state: "error", message: "Αυτό είναι δεν valid ρωμαϊκός αριθμός γραμμένο το πρότυπο τρόπος. Χρησιμοποιήστε γράμματα I, V, X, L, C, D και M, με το αφαίρεση κανόνας — για παράδειγμα, IV για 4, δεν IIII." };
return { state: "ok", value: num, numeral: up, fromNumeral: true };
}
return { state: "error", message: "Πληκτρολογήστε αριθμός από 1 σε 3,999, ή ρωμαϊκός αριθμός χρησιμοποιώντας γράμματα I, V, X, L, C, D και M." };
},
format: function (r) {
if (r.fromNumeral) return r.numeral + " = " + fmtNum(r.value, 0);
return fmtNum(r.value, 0) + " = " + r.numeral;
},
render: function (ctx, r) {
var resultText, sentenceText, rows;
if (r.fromNumeral) {
resultText = r.numeral + " = " + fmtNum(r.value, 0);
sentenceText = r.numeral + " ως αριθμός είναι " + fmtNum(r.value, 0) + ".";
rows = [["Ρωμαϊκός αριθμός", r.numeral], ["Number", fmtNum(r.value, 0)]].concat(romanRows(r.value));
} else {
resultText = fmtNum(r.value, 0) + " = " + r.numeral;
sentenceText = fmtNum(r.value, 0) + " σε ρωμαϊκοί αριθμοί είναι " + r.numeral + ".";
rows = [["Number", fmtNum(r.value, 0)], ["Ρωμαϊκός αριθμός", r.numeral]].concat(romanRows(r.value));
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: resultText, sentenceText: sentenceText
});
renderBar(ctx.bar, r.value / 3999 * 100);
ctx.legendA.textContent = "Αριθμός: " + fmtNum(r.value, 0);
ctx.legendB.textContent = "Εμφανίζεται έναντι 3,999, μεγαλύτερος ρωμαϊκός αριθμός εδώ";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει ο αριθμός έναντι 3,999");
renderTable(ctx.breakBody, rows);
}
};
ENGINES["sample-size"] = {
computeInputs: function (inputs) {
var conf = (inputs.conf || "").trim();
if (!Z_VALUES[conf]) return { state: "error", message: "Επιλέξτε εμπιστοσύνη επίπεδο από το λίστα." };
var c = collectNums(inputs, [{ id: "pop" }, { id: "e" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.pop < 10) return { state: "error", message: "Πληθυσμός πρέπει να είναι τουλάχιστον 10." };
if (v.pop > 1000000000) return { state: "error", message: "Πληθυσμός πρέπει να είναι όχι περισσότερο από 1,000,000,000." };
if (v.e < 1 || v.e > 50) return { state: "error", message: "Περιθώριο του σφάλμα πρέπει να είναι μεταξύ 1% και 50%." };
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
sentenceText: "Έρευνα " + r.value + " " + pluralWord(r.value, "άτομο", "άτομα") + " από πληθυσμός του " + fmtNum(r.pop, 0) + " σε πάρτε " + r.conf + "% εμπιστοσύνη επίπεδο με " + fmtNum(r.e, 2) + "% περιθώριο του σφάλμα."
});
renderBar(ctx.bar, Math.min(100, r.value / r.pop * 100));
ctx.legendA.textContent = "Δείγμα απαιτείται: " + r.value + " άνθρωποι";
ctx.legendB.textContent = "Δείγμα ως μερίδιο του πληθυσμός";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει δείγμα ως μερίδιο του πληθυσμός");
renderTable(ctx.breakBody, [
["Population", fmtNum(r.pop, 0)],
["Εμπιστοσύνη επίπεδο", r.conf + "%"],
["Περιθώριο του σφάλμα", fmtNum(r.e, 2) + "%"],
["Unadjusted μέγεθος", String(Math.ceil(r.n0))],
["Μέγεθος δείγματος απαιτείται", String(r.value)]
]);
}
};
ENGINES["slope"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "x1" }, { id: "y1" }, { id: "x2" }, { id: "y2" }]);
if (c.state !== "ok") return c;
var v = c.vals;
var dx = v.x2 - v.x1, dy = v.y2 - v.y1;
if (dx === 0) return { state: "error", message: "Δύο πόντοι έχετε το ίδιο x τιμή, ώστε το ευθεία είναι vertical και το κλίση δεν είναι ορισμένο." };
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
sentenceText: "Ευθεία μέσω (" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ") και (" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ") έχει κλίση του " + fmtNum(r.value, 4) + " και το εξίσωση " + eq + "."
});
renderBar(ctx.bar, Math.min(100, Math.abs(r.value) / 10 * 100));
ctx.legendA.textContent = "Κλίση: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Εμφανίζεται έναντι κλίση του 10";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει κλίση έναντι 10");
renderTable(ctx.breakBody, [
["Πόντος 1", "(" + fmtNum(r.x1, 2) + ", " + fmtNum(r.y1, 2) + ")"],
["Πόντος 2", "(" + fmtNum(r.x2, 2) + ", " + fmtNum(r.y2, 2) + ")"],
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
if (v.p < 0) return { state: "error", message: "Το δάνειο ποσό δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.y < 1 || v.y > 50) return { state: "error", message: "Το δάνειο διάρκεια πρέπει να είναι μεταξύ 1 και 50 χρόνια." };
if (v.r < 0 || v.r > 100) return { state: "error", message: "Ετησίως επιτόκιο πρέπει να είναι μεταξύ 0% και 100%." };
var pay = loanPaymentYears(v.p, v.r, v.y);
return { state: "ok", value: pay, p: v.p, r: v.r, y: v.y,
total: pay * v.y * 12, interest: pay * v.y * 12 - v.p };
},
format: function (r) { return fmtMoney("USD", r.value); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtMoney("USD", r.value),
sentenceText: "Δανεισμός " + fmtMoney("USD", r.p) + " σε " + fmtNum(r.r, 2) + "% τον χρόνο για " + r.y + " " + pluralWord(r.y, "χρόνο", "χρόνια") + " κόστη " + fmtMoney("USD", r.value) + " τον μήνα."
});
renderBar(ctx.bar, r.total > 0 ? r.p / r.total * 100 : 0);
ctx.legendA.textContent = "Ποσό δανείου: " + fmtMoney("USD", r.p);
ctx.legendB.textContent = "Τόκος: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει το δάνειο ποσό ως μερίδιο του σύνολο πληρωμένος");
renderTable(ctx.breakBody, [
["Μηνιαία δόση", fmtMoney("USD", r.value)],
["Months", String(Math.round(r.y * 12))],
["Ποσό δανείου", fmtMoney("USD", r.p)],
["Σύνολο πληρωμένος", fmtMoney("USD", r.total)],
["Συνολικοί τόκοι", fmtMoney("USD", r.interest)]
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
if (!pin) return { state: "error", message: "Πληκτρολογήστε είσοδος ώρα σε " + label + " ως HH:MM, με ώρες 00 σε 23 και λεπτά 00 σε 59." };
if (!pout) return { state: "error", message: "Πληκτρολογήστε έξοδος ώρα σε " + label + " ως HH:MM, με ώρες 00 σε 23 και λεπτά 00 σε 59." };
parsed.push({ label: label, inMin: pin.h * 60 + pin.m, outMin: pout.h * 60 + pout.m });
}
var c = collectNums(inputs, [{ id: "brk" }, { id: "rate" }]);
if (c.state !== "ok") return c;
var brk = c.vals.brk, rate = c.vals.rate;
if (brk < 0 || brk > 480) return { state: "error", message: "Απλήρωτος διάλειμμα πρέπει να είναι μεταξύ 0 και 480 λεπτά την ημέρα." };
if (rate < 0) return { state: "error", message: "Ωριαία αμοιβή επιτόκιο δεν μπορεί να είναι παρακάτω μηδέν." };
var rows = [], totalMin = 0;
for (var j = 0; j < parsed.length; j++) {
var day = parsed[j];
var mins;
if (day.outMin === day.inMin) {
mins = 0;
} else if (day.outMin < day.inMin) {
return { state: "error", message: "Έξοδος ώρα πρέπει να είναι μετά από είσοδος ώρα σε " + day.label + ". Βάρδιες που εκτέλεση παρελθόν μεσάνυχτα δεν είναι καλυμμένο εδώ." };
} else {
mins = day.outMin - day.inMin - brk;
if (mins < 0) return { state: "error", message: "Διάλειμμα είναι μεγαλύτερος από βάρδια σε " + day.label + ". Shorten διάλειμμα ή ελέγξτε ώρες." };
}
totalMin += mins;
rows.push([day.label, fmtNum(mins / 60, 2)]);
}
var totalH = totalMin / 60;
var overtime = Math.max(0, totalH - 40);
return { state: "ok", value: totalH, rows: rows, totalH: totalH,
overtime: overtime, rate: rate, pay: totalH * rate };
},
format: function (r) { return fmtNum(r.totalH, 2) + " ώρες"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.totalH, 2) + " ώρες",
sentenceText: "Αυτό εβδομάδα: " + fmtNum(r.totalH, 2) + " ώρες συνολικά, συμπεριλαμβανομένου " + fmtNum(r.overtime, 2) + " ώρες του υπερωρία, σε " + fmtMoney("USD", r.rate) + " an hour \u2014 pay " + fmtMoney("USD", r.pay) + "."
});
renderBar(ctx.bar, Math.min(100, r.totalH / 40 * 100));
ctx.legendA.textContent = "Σύνολο ώρες: " + fmtNum(r.totalH, 2);
ctx.legendB.textContent = "Ώρες έναντι 40 ωρών εβδομάδα";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει σύνολο ώρες έναντι 40 ωρών εβδομάδα");
renderTable(ctx.breakBody, r.rows.concat([
["Σύνολο ώρες", fmtNum(r.totalH, 2)],
["Ώρες υπερωρίας", fmtNum(r.overtime, 2)],
["Ωριαία αμοιβή", fmtMoney("USD", r.rate)],
["Σύνολο αμοιβή", fmtMoney("USD", r.pay)]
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
if (!dm) return { state: "error", message: "Επιλέξτε valid ημερομηνία." };
var y = +dm[1], mo = +dm[2], dd = +dm[3];
var check = new Date(Date.UTC(y, mo - 1, dd));
if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== dd)
return { state: "error", message: "Που ημερομηνία δεν υπάρχουν. Επιλέξτε πραγματικό ημερομηνία." };
if (y < 1900 || y > 2100) return { state: "error", message: "Ημερομηνίες πρέπει να είναι μεταξύ 1900 και 2100." };
var tm = parseHHMM(timeRaw);
if (!tm) return { state: "error", message: "Πληκτρολογήστε η ώρα ως HH:MM, με ώρες 00 σε 23 και λεπτά 00 σε 59 — για παράδειγμα, 14:00." };
var utc;
try {
utc = wallToUtc(y, mo, dd, tm.h, tm.m, fromTz);
} catch (e) {
return { state: "error", message: "Που ζώνη ώρας δεν είναι known σε αυτό πρόγραμμα περιήγησης." };
}
var dstParts, srcParts;
try {
dstParts = tzParts(toTz, utc);
srcParts = tzParts(fromTz, utc);
} catch (e2) {
return { state: "error", message: "Που ζώνη ώρας δεν είναι known σε αυτό πρόγραμμα περιήγησης." };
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
sentenceText: r.timeRaw + " σε " + r.srcDate + " σε " + r.fromTz + " είναι " + r.value + " σε " + r.dstDate + " σε " + r.toTz + " (" + fmtDiffMinutes(r.diff) + ")."
});
renderBar(ctx.bar, (r.hour + r.minute / 60) / 24 * 100);
ctx.legendA.textContent = "Ώρα σε " + r.toTz + ": " + r.value;
ctx.legendB.textContent = "Ώρα του ημέρα στο νέος ζώνη";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει η ώρα του ημέρα στο νέος ζώνη");
renderTable(ctx.breakBody, [
["Date", r.srcDate],
["Ώρα σε " + r.fromTz, r.timeRaw],
["Ώρα σε " + r.toTz, r.value],
["Difference", fmtDiffMinutes(r.diff)]
]);
}
};
ENGINES["z-score"] = {
computeInputs: function (inputs) {
var c = collectNums(inputs, [{ id: "v" }, { id: "m" }, { id: "s" }]);
if (c.state !== "ok") return c;
var v = c.vals;
if (v.s < 0) return { state: "error", message: "Η τυπική απόκλιση δεν μπορεί να είναι παρακάτω μηδέν." };
if (v.s === 0) return { state: "zero", message: "Η τυπική απόκλιση είναι μηδέν, ώστε το βαθμός z δεν μπορεί να είναι υπολογίστηκε έξω: άθροισμα διαιρεί από το τυπική απόκλιση, και διαιρώντας από μηδέν έχει όχι απάντηση." };
return { state: "ok", value: (v.v - v.m) / v.s, v: v.v, m: v.m, s: v.s };
},
format: function (r) { return fmtNum(r.value, 4); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: fmtNum(r.value, 4),
sentenceText: "Τιμή του " + fmtNum(r.v, 2) + " με μέση τιμή του " + fmtNum(r.m, 2) + " και τυπική απόκλιση του " + fmtNum(r.s, 2) + " έχει βαθμός z του " + fmtNum(r.value, 4) + "."
});
renderBar(ctx.bar, Math.max(0, Math.min(100, (r.value + 3) / 6 * 100)));
ctx.legendA.textContent = "Βαθμός z: " + fmtNum(r.value, 4);
ctx.legendB.textContent = "Εμφανίζεται σε κλίμακα από -3 σε +3";
ctx.bar.setAttribute("aria-label", "Η μπάρα δείχνει βαθμός z σε κλίμακα από -3 σε +3");
renderTable(ctx.breakBody, [
["Value", fmtNum(r.v, 2)],
["Mean", fmtNum(r.m, 2)],
["Τυπική απόκλιση", fmtNum(r.s, 2)],
["Διαφορά από το μέση τιμή", fmtNum(r.v - r.m, 2)],
["Z-score", fmtNum(r.value, 4)]
]);
}
};


    ENGINES["graph-shading"] = {
      compute: function (v) {
        var op = v.op || "gt";
        if (op !== "gt" && op !== "ge" && op !== "lt" && op !== "le") op = "gt";
        var g = readNums(v, [
          { id: "m", label: "Κλίση (m)", min: -50, max: 50 },
          { id: "b", label: "Τεταγμένη επί την αρχή (b)", min: -50, max: 50 }
        ], "Πληκτρολογήστε την κλίση και την τεταγμένη επί την αρχή, διαλέξτε το σύμβολο ανισότητας, και το γράφημα εμφανίζεται εδώ — χωρίς κουμπί για πάτημα.");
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
        var sideWord = r.above ? "πάνω" : "κάτω";
        var tpText = r.tp
          ? "Δοκιμάστε το σημείο (" + r.tp.x + ", " + r.tp.y + "): δίνει " + r.tp.y + " " + r.symbol + " " + fmtSci(r.tp.rhs) + ", που είναι " + (r.tp.sat ? "αληθές — άρα σκιάζεται η πλευρά που περιέχει το (" + r.tp.x + ", " + r.tp.y + ")." : "ψευδές — άρα σκιάζεται η πλευρά χωρίς το (" + r.tp.x + ", " + r.tp.y + ").")
          : "";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: r.ineq,
          sentenceText: "Σκιάστε " + sideWord + " από την " + (r.strict ? "διακεκομμένη" : "συνεχή") + " οριακή γραμμή y = " + r.ineq.slice(4) + ". " + tpText
        });
        if (ctx.legendA) ctx.legendA.textContent = "Σκιασμένη πλευρά: " + sideWord + " από τη γραμμή";
        if (ctx.legendB) ctx.legendB.textContent = "Όριο: " + (r.strict ? "διακεκομμένη (τα σημεία πάνω στη γραμμή δεν μετρούν)" : "συνεχής (τα σημεία πάνω στη γραμμή μετρούν)");
        renderTable(ctx.breakBody, [
          ["Ανισότητα (το αποτέλεσμά σας)", r.ineq],
          ["Οριακή γραμμή", "y = " + r.ineq.slice(4) + " — " + (r.strict ? "διακεκομμένη, επειδή το σύμβολο είναι αυστηρό" : "συνεχής, επειδή το σύμβολο περιλαμβάνει την ισότητα")],
          ["Σκιασμένη πλευρά", sideWord.charAt(0).toUpperCase() + sideWord.slice(1) + " από τη γραμμή"],
          ["Σημείο ελέγχου", r.tp ? "(" + r.tp.x + ", " + r.tp.y + ") \u2192 " + (r.tp.sat ? "αληθές, άρα σκιάζεται η πλευρά του" : "ψευδές, άρα σκιάζεται η άλλη πλευρά") : "\u2014"],
          ["Κλίση (m)", fmtSci(r.m)],
          ["Τεταγμένη επί την αρχή (b)", fmtSci(r.b)]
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
        if (raw === "") return { state: "empty", message: "Πληκτρολογήστε ένα ή περισσότερα σημεία παραπάνω — όπως 3,-2 ή πολλά χωρισμένα με ερωτηματικά, όπως 3,-2; 5,4 — και η αντανάκλαση εμφανίζεται εδώ. Χωρίς κουμπί για πάτημα." };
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
        if (bad !== null) return { state: "invalid", message: "\u201C" + bad + "\u201D δεν είναι σημείο που μπορεί να διαβάσει αυτό το εργαλείο. Γράψτε κάθε σημείο ως x,y με αριθμούς, και χωρίστε πολλά σημεία με ερωτηματικά." };
        if (!orig.length) return { state: "empty", message: "Πληκτρολογήστε ένα ή περισσότερα σημεία παραπάνω — όπως 3,-2 — και η αντανάκλαση εμφανίζεται εδώ." };
        function refl(p) {
          if (mode === "x") return [p[0], -p[1]];
          if (mode === "y") return [-p[0], p[1]];
          return [-p[0], -p[1]];
        }
        var reflPts = orig.map(refl);
        var modeLabel = mode === "x" ? "άξονας x" : mode === "y" ? "άξονας y" : "αρχή των αξόνων";
        var rule = mode === "x" ? "(x, y) \u2192 (x, \u2212y): η συντεταγμένη x μένει, η συντεταγμένη y αλλάζει πρόσημο."
          : mode === "y" ? "(x, y) \u2192 (\u2212x, y): η συντεταγμένη y μένει, η συντεταγμένη x αλλάζει πρόσημο."
          : "(x, y) \u2192 (\u2212x, \u2212y): και οι δύο συντεταγμένες αλλάζουν πρόσημο.";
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
          sentenceText: "Μετά την αντανάκλαση (" + r.modeLabel + "): " + r.value + ". Ο κανόνας είναι " + r.rule
        });
        if (ctx.legendA) ctx.legendA.textContent = "Γραμμή καθρέφτη: " + r.modeLabel;
        if (ctx.legendB) ctx.legendB.textContent = "Σημεία: " + r.orig.length;
        var rows = r.orig.map(function (p, ix) {
          return ["(" + fmtSci(p[0]) + ", " + fmtSci(p[1]) + ") μετά από αντανάκλαση (" + r.modeLabel + ")",
                  "(" + fmtSci(r.refl[ix][0]) + ", " + fmtSci(r.refl[ix][1]) + ")"];
        });
        rows.push(["Κανόνας", r.rule]);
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
          g2.fillText("γκρι = αρχικό, πράσινο = αντανάκλαση", 8, 16);
        }
      }
    };

