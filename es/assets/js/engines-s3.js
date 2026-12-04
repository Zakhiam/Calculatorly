ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La fecha de inicio es posterior a la fecha final." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " día laborable" : " días laborables"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Desde " + fmtDate(r.start) + " a " + fmtDate(r.end) + " hay " + r.total + " días en total, " + r.weekend + " de ellos días de fin de semana, quedan " + r.business + " días laborables."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Días laborables: " + r.business;
ctx.legendB.textContent = "Días de fin de semana: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Barra que muestra los días laborables sobre el total de días");
renderTable(ctx.breakBody, [
["Fecha de inicio", fmtDate(r.start)],
["Fecha final", fmtDate(r.end)],
["Días totales (ambos extremos contados)", "" + r.total],
["Días de fin de semana", "" + r.weekend],
["Días laborables (tu resultado)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Las longitudes deben ser mayores que cero." }],
["width", { min: 0, rangeMsg: "Las longitudes deben ser mayores que cero." }],
["depth", { min: 0, rangeMsg: "Las longitudes deben ser mayores que cero." }],
["waste", { min: 0, max: 100, rangeMsg: "El desperdicio debe estar entre 0% y 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Las longitudes deben ser mayores que cero." };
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
sentenceText: "La losa necesita " + fmtNum(r.withWaste, 2) + " m³ de hormigón con el desperdicio incluido, que son " + r.bags + " bolsas de 25 kg y pesa " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volumen a pedir: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volumen sin desperdicio: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Barra que muestra el volumen a pedir sobre 5 metros cúbicos");
renderTable(ctx.breakBody, [
["Volumen sin desperdicio", fmtNum(r.vol, 2) + " m³"],
["Volumen con desperdicio (tu resultado)", fmtNum(r.withWaste, 2) + " m³"],
["bolsas de 25 kg necesarias", "" + r.bags],
["Peso del hormigón", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Esa fecha no es válida. Usa el selector de fecha." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "La fecha objetivo está en el pasado." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " días, " + r.hours + " horas, " + r.minutes + " minutos, " + r.seconds + " segundos";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Hasta " + fmtDate(r.target) + " hay " + r.days + " días, " + r.hours + " horas, " + r.minutes + " minutos y " + r.seconds + " segundos restantes. Actualiza la página para actualizar el recuento."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Días restantes: " + r.days;
ctx.legendB.textContent = "Fecha objetivo: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Barra que muestra los días restantes sobre un año");
renderTable(ctx.breakBody, [
["Fecha objetivo", fmtDate(r.target)],
["Días restantes", "" + r.days],
["Semanas restantes", fmtNum(r.days / 7, 2)],
["Horas restantes en total", fmtNum(r.days * 24 + r.hours, 0)],
["Tiempo restante (tu resultado)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "Las tasas deben estar entre 0% y 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "Las tasas deben estar entre 0% y 100%." }],
["term", { min: 1, max: 50, rangeMsg: "El plazo debe estar entre 1 y 50 años." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Ambos préstamos cuestan lo mismo: $" + fmtNum(r.fixedTotal, 2) + " en total.";
if (r.fixedTotal < r.varTotal) return "La tasa fija es más barata por $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "La tasa variable es más barata por $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Costes fijos " + fmtMoney("USD", r.fixedTotal) + " en total y los costes variables " + fmtMoney("USD", r.varTotal) + " en total durante " + r.months + " meses, si la tasa variable nunca se mueve."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total fijo: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Total variable: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Barra que muestra el total más barato sobre el total más caro");
renderTable(ctx.breakBody, [
["Pago mensual fijo", fmtMoney("USD", r.fixedPay)],
["Pago mensual variable", fmtMoney("USD", r.varPay)],
["Coste total fijo", fmtMoney("USD", r.fixedTotal)],
["Coste total variable", fmtMoney("USD", r.varTotal)],
["Diferencia (tu resultado)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["costs", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["hours", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.hours === 0) return { state: "zero" };
var total = v.salary + v.costs;
return { state: "ok", salary: v.salary, costs: v.costs, hours: v.hours,
total: total, rate: total / v.hours };
},
format: function (r) { return fmtMoney("USD", r.rate) + " por hora"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para cubrir " + fmtMoney("USD", r.total) + " durante " + fmtNum(r.hours, 2) + " horas facturables, cobra " + fmtMoney("USD", r.rate) + " la hora."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Ingresos objetivo: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Costes del negocio: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Barra que muestra los ingresos objetivo sobre el total anual a cubrir");
renderTable(ctx.breakBody, [
["Ingresos anuales objetivo", fmtMoney("USD", r.salary)],
["Costes anuales del negocio", fmtMoney("USD", r.costs)],
["Total anual a cubrir", fmtMoney("USD", r.total)],
["Horas facturables", fmtNum(r.hours, 2)],
["Tarifa por hora (tu resultado)", fmtMoney("USD", r.rate) + " por hora"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["rate", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "La fecha de pago es anterior a la fecha de vencimiento, así que no se debe interés por demora." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " factura a " + fmtNum(r.rate, 2) + "% al año, pagado " + r.days + " días de retraso, debe " + fmtMoney("USD", r.interest) + " en intereses."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Días de retraso: " + r.days;
ctx.legendB.textContent = "Interés: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra que muestra los días de retraso sobre un año");
renderTable(ctx.breakBody, [
["Importe de la factura", fmtMoney("USD", r.amount)],
["Tasa anual de interés", fmtNum(r.rate, 2) + "%"],
["Días de retraso", "" + r.days],
["Interés adeudado (tu resultado)", fmtMoney("USD", r.interest)],
["Total a pagar (factura + interés)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["a_bonus", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["a_benefits", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["b_salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["b_bonus", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["b_benefits", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Ambas ofertas son iguales: $" + fmtNum(r.aTotal, 2) + " cada una.";
if (r.aTotal > r.bTotal) return "La oferta A es mejor por $" + fmtNum(r.aTotal - r.bTotal, 2);
return "La oferta B es mejor por $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "La oferta A vale $" + fmtNum(r.aTotal, 2) + " al año y la oferta B vale $" + fmtNum(r.bTotal, 2) + " al año."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Total de la oferta A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Total de la oferta B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra la mejor oferta sobre los dos totales");
renderTable(ctx.breakBody, [
["Oferta A: salario", fmtMoney("USD", r.a.a_salary)],
["Oferta A: bonificación + beneficios", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Total de la oferta A (tu resultado)", fmtMoney("USD", r.aTotal)],
["Oferta B: salario", fmtMoney("USD", r.b.b_salary)],
["Oferta B: bonificación + beneficios", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Total de la oferta B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["rate", { min: 0, max: 100, rangeMsg: "Las tasas deben estar entre 0% y 100%." }],
["term", { min: 1, max: 50, rangeMsg: "El plazo debe estar entre 1 y 50 años." }],
["extra", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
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
sentenceText: "Pagando " + fmtMoney("USD", r.extra) + " extra al mes ahorra " + fmtMoney("USD", r.saved) + " en intereses y termina el préstamo " + r.monthsSaved + " meses antes."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Interés ahorrado: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Interés sin pagos extra: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Barra que muestra el interés ahorrado sobre el interés sin pagos extra");
renderTable(ctx.breakBody, [
["Pago mensual normal", fmtMoney("USD", r.basePay)],
["Meses sin pagos extra", "" + r.baseMonths],
["Interés sin pagos extra", fmtMoney("USD", r.baseInterest)],
["Meses con pagos extra", "" + r.newMonths],
["Interés con pagos extra", fmtMoney("USD", r.newInterest)],
["Interés ahorrado (tu resultado)", fmtMoney("USD", r.saved)],
["Meses ahorrados", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["hours", { min: 0, max: 168, rangeMsg: "Las horas semanales deben estar entre 0 y 168." }]]);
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
sent = "En Australia, " + fmtNum(r.otHours, 2) + " horas extra pagan " + fmtMoney("USD", r.pay) + ": el primer " + fmtNum(first2, 2) + " horas a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") y el otro " + fmtNum(rest, 2) + " horas a " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "En Australia, " + fmtNum(r.otHours, 2) + " horas extra a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagan " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "En EE. UU., " + fmtNum(r.otHours, 2) + " horas extra a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagan " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Horas extra: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Horas ordinarias: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra las horas extra sobre las horas trabajadas");
renderTable(ctx.breakBody, [
["Tarifa por hora", fmtMoney("USD", r.rate)],
["Tasa de horas extra", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Horas totales trabajadas", fmtNum(r.hours, 2)],
["Horas ordinarias", fmtNum(r.ordinary, 2)],
["Horas extra", fmtNum(r.otHours, 2)],
["Paga de horas extra (tu resultado)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["coats", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["coverage", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["waste", { min: 0, max: 100, rangeMsg: "El desperdicio debe estar entre 0% y 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.coverage === 0) return { state: "zero" };
var litres = v.area * v.coats / v.coverage * (1 + v.waste / 100);
return { state: "ok", area: v.area, coats: v.coats, coverage: v.coverage,
litres: litres, perCoat: v.area / v.coverage,
tins: Math.ceil(litres / 5 - 1e-9) };
},
format: function (r) { return fmtNum(r.litres, 2) + " litros"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para " + fmtNum(r.area, 2) + " m² con " + fmtNum(r.coats, 2) + " capas que necesitas " + fmtNum(r.litres, 2) + " litros de pintura, que son " + r.tins + " latas de 5 litros."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Pintura necesaria: " + fmtNum(r.litres, 2) + " litros";
ctx.legendB.textContent = "Latas de 5 litros: " + r.tins;
ctx.bar.setAttribute("aria-label", "Barra que muestra los litros necesarios sobre 20 litros");
renderTable(ctx.breakBody, [
["Superficie de la pared", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Pintura para una mano", fmtNum(r.perCoat, 2) + " litros"],
["Pintura necesaria (tu resultado)", fmtNum(r.litres, 2) + " litros"],
["latas de 5 litros necesarias", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["weeks", { min: 0, max: 52, rangeMsg: "Las semanas de permiso deben estar entre 0 y 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "La tasa de pago no puede ser más del 100%." }]]);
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
sentenceText: "Paga semanal " + fmtMoney("USD", r.weekly) + " para " + fmtNum(r.weeks, 2) + " semanas a " + fmtNum(r.payRate, 2) + "% da " + fmtMoney("USD", r.total) + " para el permiso."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Paga del permiso: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Salario anual: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Barra que muestra la paga del permiso sobre el salario anual");
renderTable(ctx.breakBody, [
["Salario anual", fmtMoney("USD", r.salary)],
["Paga semanal", fmtMoney("USD", r.weekly)],
["Semanas de permiso", fmtNum(r.weeks, 2)],
["Tasa de pago", fmtNum(r.payRate, 2) + "%"],
["Paga total del permiso (tu resultado)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Esa contraseña tiene más de 128 caracteres, lo que no se puede comprobar aquí." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Muy débil" : (entropy < 36 ? "Débil" : (entropy < 60 ? "Aceptable" : (entropy < 80 ? "Fuerte" : "Muy fuerte")));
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
sentenceText: "Esta contraseña es " + r.band + " con " + r.bits + " bits de entropía. Solo se comprobó en tu navegador y nunca se envió a ningún sitio."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Fortaleza: " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "Longitud: " + r.length + " caracteres";
ctx.bar.setAttribute("aria-label", "Barra que muestra la entropía sobre 128 bits");
renderTable(ctx.breakBody, [
["Longitud de la contraseña", "" + r.length + " caracteres"],
["Letras minúsculas (a-z)", r.hasLower ? "Sí (+26)" : "No"],
["Letras mayúsculas (A-Z)", r.hasUpper ? "Sí (+26)" : "No"],
["Dígitos (0-9)", r.hasDigit ? "Sí (+10)" : "No"],
["Symbols", r.hasSymbol ? "Sí (+33)" : "No"],
["Tamaño del conjunto de caracteres", "" + r.pool],
["Entropía (tu resultado)", r.bits + " bits"],
["Tiempo estimado para descifrarla", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "El primer día del último periodo no puede estar en el futuro." };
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
sentenceText: "La fecha estimada del parto es " + fmtDate(r.due) + ", 280 días después del primer día del último periodo. Esto es solo una estimación, no un consejo médico."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Fecha prevista: " + fmtDate(r.due);
ctx.legendB.textContent = "Primer día del último periodo: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Barra que muestra las semanas transcurridas sobre 40 semanas");
renderTable(ctx.breakBody, [
["Primer día del último periodo", fmtDate(r.lmp)],
["ecografía de 12 semanas (aprox.)", fmtDate(r.scan12)],
["ecografía de 20 semanas (aprox.)", fmtDate(r.scan20)],
["Fin del primer trimestre (13 semanas, 6 días)", fmtDate(r.t1end)],
["Fin del segundo trimestre (27 semanas, 6 días)", fmtDate(r.t2end)],
["A término (37 semanas)", fmtDate(r.fullTerm)],
["Fecha estimada del parto (tu resultado)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["worked", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["year_days", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Los días trabajados no pueden ser más que los días laborables del año." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " días"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Con " + fmtNum(r.worked, 2) + " de " + fmtNum(r.yearDays, 2) + " días laborables completados, has ganado " + fmtNum(r.earned, 2) + " días de tu " + fmtNum(r.allowance, 2) + "-día de asignación."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Días ganados: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Días que aún faltan por ganar: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Barra que muestra los días ganados sobre la asignación anual");
renderTable(ctx.breakBody, [
["Asignación anual", fmtNum(r.allowance, 2) + " días"],
["Días laborables completados", fmtNum(r.worked, 2)],
["Días laborables del año", fmtNum(r.yearDays, 2)],
["Días ganados (tu resultado)", fmtNum(r.earned, 2) + " días"],
["Días que aún faltan por ganar", fmtNum(r.allowance - r.earned, 2) + " días"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "La edad debe estar entre 16 y 100." }],
["years", { min: 0, max: 60, rangeMsg: "Los años de servicio deben estar entre 0 y 60." }],
["weekly_pay", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "La indemnización legal por despido necesita al menos 2 años completos de servicio." };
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
sentenceText: fmtNum(r.weeks, 2) + " semanas de paga a " + fmtMoney("GBP", r.capped) + " al año da derecho a una indemnización legal por despido de " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Semanas de paga: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "Lo máximo que se puede conseguir: 30 semanas";
ctx.bar.setAttribute("aria-label", "Barra que muestra las semanas de paga sobre el máximo de 30 semanas");
renderTable(ctx.breakBody, [
["Años menores de 22 (0.5 semana cada uno)", "" + r.under22],
["Años de 22 a 40 años (1 semana cada uno)", "" + r.mid],
["Años de 41 años o más (1.5 semanas cada uno)", "" + r.over41],
["Semanas totales de paga", fmtNum(r.weeks, 2)],
["Paga semanal usada (con un máximo de £751.00)", fmtMoney("GBP", r.capped)],
["Indemnización legal por despido (tu resultado)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Reino Unido", "£", uk], ["EE. UU.", "$", us], ["Australia", "A$", au], ["Canadá", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "El " + fmtNum(r.salary, 2) + " en cada moneda, el Reino Unido deja £" + fmtNum(r.uk, 2) + ", EE. UU. deja $" + fmtNum(r.us, 2) + ", Australia deja A$" + fmtNum(r.au, 2) + " y Canadá deja C$" + fmtNum(r.ca, 2) + ". Esto es solo una estimación, no un consejo profesional."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Mejor sueldo neto: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Salario bruto: " + fmtNum(r.salary, 2) + " en cada moneda";
ctx.bar.setAttribute("aria-label", "Barra que muestra el mejor sueldo neto sobre el salario bruto");
renderTable(ctx.breakBody, [
["Sueldo neto del Reino Unido", "£" + fmtNum(r.uk, 2)],
["Sueldo neto de EE. UU.", "$" + fmtNum(r.us, 2)],
["Sueldo neto de Australia", "A$" + fmtNum(r.au, 2)],
["Sueldo neto de Canadá", "C$" + fmtNum(r.ca, 2)],
["Sueldo neto más alto (tu resultado)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["sacrifice", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "La cantidad sacrificada no puede ser mayor que el salario." };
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
sentenceText: "Sacrificando " + fmtMoney("AUD", r.sacrifice) + " ahorra " + fmtMoney("AUD", r.saved) + " en impuestos; el sueldo neto baja a " + fmtMoney("AUD", r.takeAfter) + " y " + fmtMoney("AUD", r.superIn) + " va al super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impuesto ahorrado: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Sacrificado: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto ahorrado sobre la cantidad sacrificada");
renderTable(ctx.breakBody, [
["Impuesto sobre el salario completo", fmtMoney("AUD", r.taxBefore)],
["Impuesto tras el sacrificio", fmtMoney("AUD", r.taxAfter)],
["Impuesto ahorrado (tu resultado)", fmtMoney("AUD", r.saved)],
["Sueldo neto antes", fmtMoney("AUD", r.takeBefore)],
["Sueldo neto después", fmtMoney("AUD", r.takeAfter)],
["Cantidad aportada al super (después del 15% de impuesto del fondo)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["sacrifice", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "La cantidad sacrificada no puede ser mayor que el salario." };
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
sentenceText: "Sacrificando " + fmtMoney("GBP", r.sacrifice) + " ahorra " + fmtMoney("GBP", r.saved) + " en impuestos y Seguro Nacional; el sueldo neto baja a " + fmtMoney("GBP", r.takeAfter) + " y " + fmtMoney("GBP", r.sacrifice) + " va a tu pensión."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Impuesto y Seguridad Social ahorrados: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Sacrificado: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra que muestra el ahorro sobre la cantidad sacrificada");
renderTable(ctx.breakBody, [
["Impuesto sobre la renta antes", fmtMoney("GBP", r.taxBefore)],
["Seguro Nacional antes", fmtMoney("GBP", r.niBefore)],
["Impuesto sobre la renta después", fmtMoney("GBP", r.taxAfter)],
["Seguro Nacional después", fmtMoney("GBP", r.niAfter)],
["Total ahorrado (tu resultado)", fmtMoney("GBP", r.saved)],
["Sueldo neto después", fmtMoney("GBP", r.takeAfter)],
["Cantidad destinada a la pensión", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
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
sentenceText: "En un " + fmtMoney("USD", r.price) + " compra en " + r.name + " el impuesto base sobre las ventas es " + fmtMoney("USD", r.tax) + ", así que el total es " + fmtMoney("USD", r.price + r.tax) + ". Los impuestos del condado y de la ciudad pueden añadir más."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Impuesto base sobre las ventas: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Precio antes de impuestos: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Barra que muestra el impuesto base sobre las ventas sobre el total a pagar");
renderTable(ctx.breakBody, [
["Precio antes de impuestos", fmtMoney("USD", r.price)],
["Tasa base en " + r.name, fmtNum(r.rate, 3) + "%"],
["Impuesto base sobre las ventas (tu resultado)", fmtMoney("USD", r.tax)],
["Total a pagar", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "Las tasas deben estar entre 0% y 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "Las tasas deben estar entre 0% y 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Los meses deben estar entre 1 y 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Ambas opciones son iguales: $" + fmtNum(r.loanSaved, 2) + " ganado de cualquier forma.";
if (r.loanSaved > r.savInt) return "Pagar el préstamo gana por $" + fmtNum(r.loanSaved - r.savInt, 2);
return "Ahorrar gana por $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Más de " + r.months + " meses, pagar el préstamo ahorra " + fmtMoney("USD", r.loanSaved) + " en intereses y el ahorro gana " + fmtMoney("USD", r.savInt) + " en intereses."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Interés del préstamo ahorrado: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Interés de ahorros ganado: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Barra que muestra la opción ganadora sobre las dos ganancias");
renderTable(ctx.breakBody, [
["Cantidad mensual", fmtMoney("USD", r.amount)],
["Meses comparados", "" + r.months],
["Interés del préstamo ahorrado", fmtMoney("USD", r.loanSaved)],
["Interés de ahorros ganado", fmtMoney("USD", r.savInt)],
["Ganador (tu resultado)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "Las horas no pueden ser negativas." }],
["day_rate", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["night_hours", { min: 0, rangeMsg: "Las horas no pueden ser negativas." }],
["night_rate", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["weekend_hours", { min: 0, rangeMsg: "Las horas no pueden ser negativas." }],
["weekend_rate", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }]]);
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
sentenceText: "Paga diurna " + fmtMoney("USD", r.day) + " + pago nocturno " + fmtMoney("USD", r.night) + " + pago de fin de semana " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " para el turno."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Paga diurna: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Paga nocturna + de fin de semana: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Barra que muestra la paga diurna sobre la paga total del turno");
renderTable(ctx.breakBody, [
["Paga diurna (" + fmtNum(r.v.day_hours, 2) + " horas)", fmtMoney("USD", r.day)],
["Paga nocturna (" + fmtNum(r.v.night_hours, 2) + " horas)", fmtMoney("USD", r.night)],
["Paga de fin de semana (" + fmtNum(r.v.weekend_hours, 2) + " horas)", fmtMoney("USD", r.weekend)],
["Paga total (tu resultado)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Esa hora de despertar no es válida. Usa horas y minutos." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Los minutos para quedarse dormido deben estar entre 0 y 120." }]]);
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
sentenceText: "Para despertarse a las " + r.wake + " después de 5 ciclos de sueño de 90 minutos, acuéstate a las " + r.bed[5] + ". Para 6 ciclos, acuéstate a las " + r.bed[6] + ", y para 4 ciclos a las " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Mejor hora de acostarse (5 ciclos, 7.5 horas): " + r.bed[5];
ctx.legendB.textContent = "6 ciclos (9 horas): " + r.bed[6] + "  |  4 ciclos (6 horas): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Barra que muestra 7.5 horas de sueño de 9 horas");
renderTable(ctx.breakBody, [
["Hora de despertar", r.wake],
["Minutos para quedarse dormido", "" + Math.round(r.fall)],
["Hora de acostarse para 6 ciclos (9 horas)", r.bed[6]],
["Hora de acostarse para 5 ciclos (7.5 horas, tu resultado)", r.bed[5]],
["Hora de acostarse para 4 ciclos (6 horas)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Los pasos deben estar entre 0 y 100,000 al día." }],
["weight", { min: 20, max: 300, rangeMsg: "El peso debe estar entre 20 y 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calorías"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " pasos a " + fmtNum(r.weight, 2) + " kg queman unos " + r.kcal + " calorías. Esto es solo una guía general, no un consejo médico."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calorías quemadas: " + r.kcal;
ctx.legendB.textContent = "Pasos: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Barra que muestra los pasos sobre 10,000 pasos");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Peso corporal", fmtNum(r.weight, 2) + " kg"],
["Calorías por 5,000 pasos", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calorías por 10,000 pasos", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calorías por 15,000 pasos", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calorías quemadas (tu resultado)", r.kcal + " calorías"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Esa no es una dirección IPv4 válida. Usa cuatro números de 0 a 255, separados por puntos." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Esa no es una dirección IPv4 válida. Usa cuatro números de 0 a 255, separados por puntos." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Esa no es una dirección IPv4 válida. Usa cuatro números de 0 a 255, separados por puntos." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "La longitud del prefijo debe ser de 0 a 32." }]]);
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
sentenceText: "Red " + ipText(r.network) + ", emisión " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " hosts utilizables."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Red: " + ipText(r.network);
ctx.legendB.textContent = "Difusión: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Barra que muestra la longitud del prefijo sobre 32 bits");
renderTable(ctx.breakBody, [
["Dirección indicada", r.ip],
["Máscara de subred", ipText(r.mask)],
["Dirección de red (tu resultado)", ipText(r.network) + "/" + r.prefix],
["Dirección de difusión", ipText(r.broadcast)],
["Primer host utilizable", ipText(r.first)],
["Último host utilizable", ipText(r.last)],
["Hosts utilizables", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Las cantidades no pueden ser negativas." }],
["tile_length", { min: 0, rangeMsg: "Las longitudes deben ser mayores que cero." }],
["tile_width", { min: 0, rangeMsg: "Las longitudes deben ser mayores que cero." }],
["waste", { min: 0, max: 100, rangeMsg: "El desperdicio debe estar entre 0% y 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " baldosas"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para " + fmtNum(r.area, 2) + " m² necesitas " + r.tiles + " azulejos, que son " + r.boxes + " cajas de 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Azulejos necesarios: " + r.tiles;
ctx.legendB.textContent = "Cajas de 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Barra que muestra los azulejos necesarios sobre 500 azulejos");
renderTable(ctx.breakBody, [
["Superficie del suelo", fmtNum(r.area, 2) + " m²"],
["Superficie de un azulejo", fmtNum(r.tileArea, 4) + " m²"],
["Azulejos sin desperdicio", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Azulejos necesarios (tu resultado)", "" + r.tiles],
["Cajas de 10 necesarias", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "El peso debe estar entre 20 y 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "La actividad debe estar entre 0 y 5 horas al día." }]]);
if (!n.ok) return n;
var v = n.values;
var litres = v.weight * 0.035 + v.activity * 0.4;
return { state: "ok", weight: v.weight, activity: v.activity, litres: litres,
base: v.weight * 0.035, extra: v.activity * 0.4 };
},
format: function (r) { return fmtNum(r.litres, 1) + " litros"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A las " + fmtNum(r.weight, 2) + " kg con " + fmtNum(r.activity, 2) + " horas activas, procura " + fmtNum(r.litres, 1) + " litros de agua al día. Esto es solo una guía general, no un consejo médico."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Ingesta diaria: " + fmtNum(r.litres, 1) + " litros";
ctx.legendB.textContent = "Guía: unos 4 litros al día como máximo";
ctx.bar.setAttribute("aria-label", "Barra que muestra la ingesta diaria sobre 4 litros");
renderTable(ctx.breakBody, [
["Cantidad base (35 ml por kg)", fmtNum(r.base, 2) + " litros"],
["Extra por actividad (400 ml por hora)", fmtNum(r.extra, 2) + " litros"],
["Ingesta diaria de agua (tu resultado)", fmtNum(r.litres, 1) + " litros"],
["En mililitros", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Los festivos no pueden ser negativos." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "La fecha de inicio es posterior a la fecha final." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Los festivos no pueden ser más que los días laborables del periodo." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " día laborable" : " días laborables"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Desde " + fmtDate(r.start) + " a " + fmtDate(r.end) + " hay " + r.business + " " + pluralWord(r.business, "día laborable", "días laborables") + ", y con " + r.holidays + " " + pluralWord(r.holidays, "día festivo", "días festivos") + " descontados quedan " + r.working + " " + pluralWord(r.working, "día laborable", "días laborables") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Días laborables: " + r.working;
ctx.legendB.textContent = "Días laborables antes de festivos: " + r.business;
ctx.bar.setAttribute("aria-label", "Barra que muestra los días laborables sobre los días hábiles");
renderTable(ctx.breakBody, [
["Fecha de inicio", fmtDate(r.start)],
["Fecha final", fmtDate(r.end)],
["Días totales (ambos extremos contados)", "" + r.total],
["Días de fin de semana", "" + r.weekend],
["Días laborables", "" + r.business],
["Días festivos", "" + r.holidays],
["Días laborables (tu resultado)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Edad del perro (años)", min: 0, allowZero: false, max: 30 }
        ], "Escribe la edad de tu perro en años y el equivalente en años humanos aparece aquí \u2014 sin botón que pulsar.");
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
          ? "Con la fórmula logarítmica, un perro de " + fmtSci(r.age) + " años tiene unos " + fmtNum(r.log, 0) + " en años humanos. La tabla de tamaños da " + fmtNum(r.table, 0) + " para un perro " + ({small: "pequeño", medium: "mediano", large: "grande"})[r.size] + ". La vieja regla de \u201Cmultiplicar por 7\u201D diría " + fmtNum(r.myth, 0) + " \u2014 es un mito, porque los perros atraviesan sus dos primeros años muy rápido y luego envejecen mucho más despacio."
          : "Un cachorro de " + fmtSci(r.age) + " años tiene unos " + fmtNum(r.table, 0) + " en años humanos según la tabla de tamaños (el primer año de vida de un perro equivale a unos 15 años humanos). La fórmula logarítmica solo se aplica desde el año 1. La vieja regla de \u201Cmultiplicar por 7\u201D diría " + fmtNum(r.myth, 0) + " \u2014 es un mito, porque los perros maduran mucho más rápido al principio.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " años humanos",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Años humanos: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Años del perro: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Barra que muestra " + fmtNum(r.value, 0) + " años humanos en una escala hasta 100");
        var rows = [
          ["Edad del perro", fmtSci(r.age) + pluralWord(r.age, " año", " años")],
          ["Años humanos, fórmula logarítmica (tu resultado)", r.log !== null ? fmtNum(r.log, 0) : "Se aplica desde el año 1"],
          ["Años humanos, tabla de tamaños \u2014 perro pequeño", fmtNum(r.small, 0)],
          ["Años humanos, tabla de tamaños \u2014 perro mediano", fmtNum(r.medium, 0)],
          ["Años humanos, tabla de tamaños \u2014 perro grande", fmtNum(r.large, 0)],
          ["La vieja regla de los 7 años (un mito)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Elige una fecha arriba y la fase lunar de esa noche aparece aquí \u2014 sin botón que pulsar." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Esa fecha no se pudo leer. Elige la fecha de nuevo." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Luna nueva", "Luna creciente", "Cuarto creciente", "Gibosa creciente", "Luna llena", "Gibosa menguante", "Cuarto menguante", "Luna menguante"];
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
          sentenceText: "El " + fmtFechaESMoon(r.date) + " la luna está en fase de " + r.name + ", con " + fmtNum(r.age, 1) + " días dentro de su ciclo de 29.53 días y un " + fmtNum(r.illum, 0) + "% de iluminación. La próxima luna nueva es el " + fmtFechaESMoon(r.nextNew) + " y la próxima luna llena es el " + fmtFechaESMoon(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Iluminada por el sol: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Edad de la luna: " + fmtNum(r.age, 1) + " días";
        ctx.bar.setAttribute("aria-label", "Barra que muestra el " + fmtNum(r.illum, 0) + " por ciento de la luna iluminada");
        renderTable(ctx.breakBody, [
          ["Fase lunar (tu resultado)", r.name],
          ["Iluminación", fmtNum(r.illum, 1) + "%"],
          ["Edad de la luna", fmtNum(r.age, 1) + " días"],
          ["Próxima luna nueva", fmtFechaESMoon(r.nextNew)],
          ["Próxima luna llena", fmtFechaESMoon(r.nextFull)],
          ["Fecha consultada", fmtFechaESMoon(r.date)]
        ]);
      }
    };


function fmtFechaESMoon(d) {
  var meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return d.getUTCDate() + " de " + meses[d.getUTCMonth()] + " de " + d.getUTCFullYear();
}
