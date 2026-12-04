ENGINES["business-days"] = {
compute: function (vals) {
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "A data de início é posterior à data de fim." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
return { state: "ok", start: s, end: e, total: total,
business: business, weekend: total - business };
},
format: function (r) { return r.business + (r.business === 1 ? " dia útil" : " dias úteis"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De " + fmtDate(r.start) + " para " + fmtDate(r.end) + " há " + r.total + " dias no total, " + r.weekend + " deles dias de fim de semana, restando " + r.business + " dias úteis."
});
renderBar(ctx.bar, r.total > 0 ? r.business / r.total * 100 : 0);
ctx.legendA.textContent = "Dias úteis: " + r.business;
ctx.legendB.textContent = "Dias de fim de semana: " + r.weekend;
ctx.bar.setAttribute("aria-label", "Barra a mostrar os dias úteis do total de dias");
renderTable(ctx.breakBody, [
["Data de início", fmtDate(r.start)],
["Data de fim", fmtDate(r.end)],
["Dias totais (ambas as extremidades contadas)", "" + r.total],
["Dias de fim de semana", "" + r.weekend],
["Dias úteis (o seu resultado)", "" + r.business]
]);
}
};
ENGINES["concrete"] = {
compute: function (vals) {
var n = needNums(vals, [["length", { min: 0, rangeMsg: "Os comprimentos têm de ser superiores a zero." }],
["width", { min: 0, rangeMsg: "Os comprimentos têm de ser superiores a zero." }],
["depth", { min: 0, rangeMsg: "Os comprimentos têm de ser superiores a zero." }],
["waste", { min: 0, max: 100, rangeMsg: "O desperdício tem de estar entre 0% e 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.length === 0 || v.width === 0 || v.depth === 0) return { state: "range", message: "Os comprimentos têm de ser superiores a zero." };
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
sentenceText: "A laje precisa de " + fmtNum(r.withWaste, 2) + " m³ de betão com desperdício incluído, o que é " + r.bags + " sacos de 25 kg e pesa " + fmtNum(r.weight, 2) + " kg."
});
renderBar(ctx.bar, Math.min(100, r.withWaste / 5 * 100));
ctx.legendA.textContent = "Volume a encomendar: " + fmtNum(r.withWaste, 2) + " m³";
ctx.legendB.textContent = "Volume sem desperdício: " + fmtNum(r.vol, 2) + " m³";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o volume a encomendar de 5 metros cúbicos");
renderTable(ctx.breakBody, [
["Volume sem desperdício", fmtNum(r.vol, 2) + " m³"],
["Volume com desperdício (o seu resultado)", fmtNum(r.withWaste, 2) + " m³"],
["Sacos de 25 kg necessários", "" + r.bags],
["Peso do betão", fmtNum(r.weight, 2) + " kg"]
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
if (!f) return { ok: false, state: "invalid", message: "Essa data não é válida. Use o seletor de datas." };
from = f;
fromMidnight = true;
}
var diffMs = target.getTime() - from.getTime();
if (diffMs < 0) return { state: "range", message: "A data pretendida está no passado." };
var totalSec = Math.floor(diffMs / 1000);
var days = Math.floor(totalSec / 86400);
var hours = Math.floor((totalSec % 86400) / 3600);
var minutes = Math.floor((totalSec % 3600) / 60);
var seconds = totalSec % 60;
return { state: "ok", target: target, days: days, hours: hours,
minutes: minutes, seconds: seconds, fromMidnight: fromMidnight };
},
format: function (r) {
return r.days + " dias, " + r.hours + " horas, " + r.minutes + " minutos, " + r.seconds + " segundos";
},
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Até " + fmtDate(r.target) + " há " + r.days + " dias, " + r.hours + " horas, " + r.minutes + " minutos e " + r.seconds + " segundos restantes. Atualize a página para atualizar a contagem."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dias restantes: " + r.days;
ctx.legendB.textContent = "Data pretendida: " + fmtDate(r.target);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os dias restantes de um ano");
renderTable(ctx.breakBody, [
["Data pretendida", fmtDate(r.target)],
["Dias restantes", "" + r.days],
["Semanas restantes", fmtNum(r.days / 7, 2)],
["Horas restantes no total", fmtNum(r.days * 24 + r.hours, 0)],
["Tempo restante (o seu resultado)", this.format(r)]
]);
}
};
ENGINES["fixed-vs-variable-mortgage"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["fixed_rate", { min: 0, max: 100, rangeMsg: "As taxas têm de estar entre 0% e 100%." }],
["variable_rate", { min: 0, max: 100, rangeMsg: "As taxas têm de estar entre 0% e 100%." }],
["term", { min: 1, max: 50, rangeMsg: "O prazo tem de estar entre 1 e 50 anos." }]]);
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
if (Math.abs(r.fixedTotal - r.varTotal) < 0.005) return "Ambos os empréstimos custam o mesmo: $" + fmtNum(r.fixedTotal, 2) + " no total.";
if (r.fixedTotal < r.varTotal) return "A fixa é mais barata por $" + fmtNum(r.varTotal - r.fixedTotal, 2);
return "A variável é mais barata por $" + fmtNum(r.fixedTotal - r.varTotal, 2);
},
render: function (ctx, r) {
var cheaper = Math.min(r.fixedTotal, r.varTotal);
var dearer = Math.max(r.fixedTotal, r.varTotal);
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Custos fixos " + fmtMoney("USD", r.fixedTotal) + " no total e os custos variáveis " + fmtMoney("USD", r.varTotal) + " no total ao longo de " + r.months + " meses, se a taxa variável nunca mudar."
});
renderBar(ctx.bar, dearer > 0 ? cheaper / dearer * 100 : 0);
ctx.legendA.textContent = "Total fixo: " + fmtMoney("USD", r.fixedTotal);
ctx.legendB.textContent = "Total variável: " + fmtMoney("USD", r.varTotal);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o total mais barato do total mais caro");
renderTable(ctx.breakBody, [
["Pagamento mensal fixo", fmtMoney("USD", r.fixedPay)],
["Prestação mensal variável", fmtMoney("USD", r.varPay)],
["Custo total fixo", fmtMoney("USD", r.fixedTotal)],
["Custo total variável", fmtMoney("USD", r.varTotal)],
["Diferença (o seu resultado)", fmtMoney("USD", Math.abs(r.fixedTotal - r.varTotal))]
]);
}
};
ENGINES["freelance-rate"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["costs", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["hours", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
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
sentenceText: "Para cobrir " + fmtMoney("USD", r.total) + " ao longo de " + fmtNum(r.hours, 2) + " horas faturáveis, cobre " + fmtMoney("USD", r.rate) + " por hora."
});
renderBar(ctx.bar, r.total > 0 ? r.salary / r.total * 100 : 0);
ctx.legendA.textContent = "Rendimento pretendido: " + fmtMoney("USD", r.salary);
ctx.legendB.textContent = "Custos da empresa: " + fmtMoney("USD", r.costs);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o rendimento pretendido do total anual a cobrir");
renderTable(ctx.breakBody, [
["Rendimento anual pretendido", fmtMoney("USD", r.salary)],
["Custos anuais da empresa", fmtMoney("USD", r.costs)],
["Total anual a cobrir", fmtMoney("USD", r.total)],
["Horas faturáveis", fmtNum(r.hours, 2)],
["Taxa horária (o seu resultado)", fmtMoney("USD", r.rate) + " por hora"]
]);
}
};
ENGINES["invoice-late-payment"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["rate", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["due", "paid"]);
if (!d.ok) return d;
var v = n.values;
var days = daysBetween(d.values.due, d.values.paid);
if (days < 0) return { state: "range", message: "A data de pagamento é anterior à data de vencimento, por isso não há juros de mora devidos." };
var interest = v.amount * (v.rate / 100) * days / 365;
return { state: "ok", amount: v.amount, rate: v.rate, days: days, interest: interest };
},
format: function (r) { return fmtMoney("USD", r.interest); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A " + fmtMoney("USD", r.amount) + " fatura a " + fmtNum(r.rate, 2) + "% ao ano, pago " + r.days + " dias de atraso, deve " + fmtMoney("USD", r.interest) + " em juros."
});
renderBar(ctx.bar, Math.min(100, r.days / 365 * 100));
ctx.legendA.textContent = "Dias de atraso: " + r.days;
ctx.legendB.textContent = "Juros: " + fmtMoney("USD", r.interest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os dias de atraso de um ano");
renderTable(ctx.breakBody, [
["Montante da fatura", fmtMoney("USD", r.amount)],
["Taxa de juro anual", fmtNum(r.rate, 2) + "%"],
["Dias de atraso", "" + r.days],
["Juros devidos (o seu resultado)", fmtMoney("USD", r.interest)],
["Total a pagar (fatura + juros)", fmtMoney("USD", r.amount + r.interest)]
]);
}
};
ENGINES["job-offer-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["a_salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["a_bonus", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["a_benefits", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["b_salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["b_bonus", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["b_benefits", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var v = n.values;
var at = v.a_salary + v.a_bonus + v.a_benefits;
var bt = v.b_salary + v.b_bonus + v.b_benefits;
return { state: "ok", aTotal: at, bTotal: bt, a: v, b: v };
},
format: function (r) {
if (Math.abs(r.aTotal - r.bTotal) < 0.005) return "Ambas as ofertas são iguais: $" + fmtNum(r.aTotal, 2) + " cada.";
if (r.aTotal > r.bTotal) return "A Oferta A é melhor por $" + fmtNum(r.aTotal - r.bTotal, 2);
return "A Oferta B é melhor por $" + fmtNum(r.bTotal - r.aTotal, 2);
},
render: function (ctx, r) {
var better = Math.max(r.aTotal, r.bTotal);
var total = r.aTotal + r.bTotal;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "A Oferta A vale $" + fmtNum(r.aTotal, 2) + " por ano e a Oferta B vale $" + fmtNum(r.bTotal, 2) + " por ano."
});
renderBar(ctx.bar, total > 0 ? better / total * 100 : 0);
ctx.legendA.textContent = "Total da Oferta A: $" + fmtNum(r.aTotal, 2);
ctx.legendB.textContent = "Total da Oferta B: $" + fmtNum(r.bTotal, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a melhor oferta dos dois totais");
renderTable(ctx.breakBody, [
["Oferta A: salário", fmtMoney("USD", r.a.a_salary)],
["Oferta A: bónus + benefícios", fmtMoney("USD", r.a.a_bonus + r.a.a_benefits)],
["Total da Oferta A (o seu resultado)", fmtMoney("USD", r.aTotal)],
["Oferta B: salário", fmtMoney("USD", r.b.b_salary)],
["Oferta B: bónus + benefícios", fmtMoney("USD", r.b.b_bonus + r.b.b_benefits)],
["Total da Oferta B", fmtMoney("USD", r.bTotal)],
["Difference", fmtMoney("USD", Math.abs(r.aTotal - r.bTotal))]
]);
}
};
ENGINES["mortgage-overpayment"] = {
compute: function (vals) {
var n = needNums(vals, [["loan", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["rate", { min: 0, max: 100, rangeMsg: "As taxas têm de estar entre 0% e 100%." }],
["term", { min: 1, max: 50, rangeMsg: "O prazo tem de estar entre 1 e 50 anos." }],
["extra", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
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
sentenceText: "A pagar " + fmtMoney("USD", r.extra) + " extra por mês poupa " + fmtMoney("USD", r.saved) + " em juros e termina o empréstimo " + r.monthsSaved + " meses mais cedo."
});
renderBar(ctx.bar, r.baseInterest > 0 ? Math.min(100, r.saved / r.baseInterest * 100) : 0);
ctx.legendA.textContent = "Juros poupados: " + fmtMoney("USD", r.saved);
ctx.legendB.textContent = "Juros sem pagamentos extra: " + fmtMoney("USD", r.baseInterest);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os juros poupados dos juros sem pagamentos extra");
renderTable(ctx.breakBody, [
["Prestação mensal normal", fmtMoney("USD", r.basePay)],
["Meses sem pagamentos extra", "" + r.baseMonths],
["Juros sem pagamentos extra", fmtMoney("USD", r.baseInterest)],
["Meses com pagamentos extra", "" + r.newMonths],
["Juros com pagamentos extra", fmtMoney("USD", r.newInterest)],
["Juros poupados (o seu resultado)", fmtMoney("USD", r.saved)],
["Meses poupados", "" + r.monthsSaved]
]);
}
};
ENGINES["overtime"] = {
compute: function (vals) {
var n = needNums(vals, [["rate", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["hours", { min: 0, max: 168, rangeMsg: "As horas por semana têm de estar entre 0 e 168." }]]);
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
sent = "Na Austrália, " + fmtNum(r.otHours, 2) + " horas extraordinárias pagam " + fmtMoney("USD", r.pay) + ": o primeiro " + fmtNum(first2, 2) + " horas a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") e o outro " + fmtNum(rest, 2) + " horas a " + fmtMoney("USD", 2 * r.rate) + " an hour (2 \u00d7 " + fmtMoney("USD", r.rate) + ").";
} else {
sent = "Na Austrália, " + fmtNum(r.otHours, 2) + " horas extraordinárias a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagam " + fmtMoney("USD", r.pay) + ".";
}
} else {
sent = "Nos EUA, " + fmtNum(r.otHours, 2) + " horas extraordinárias a " + fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ") pagam " + fmtMoney("USD", r.pay) + ".";
}
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: sent
});
renderBar(ctx.bar, r.hours > 0 ? r.otHours / r.hours * 100 : 0);
ctx.legendA.textContent = "Horas extraordinárias: " + fmtNum(r.otHours, 2);
ctx.legendB.textContent = "Horas normais: " + fmtNum(r.ordinary, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as horas extraordinárias do total de horas trabalhadas");
renderTable(ctx.breakBody, [
["Taxa horária", fmtMoney("USD", r.rate)],
["Taxa de horas extraordinárias", fmtMoney("USD", otRate) + " an hour (1.5 \u00d7 " + fmtMoney("USD", r.rate) + ")"],
["Horas totais trabalhadas", fmtNum(r.hours, 2)],
["Horas normais", fmtNum(r.ordinary, 2)],
["Horas extraordinárias", fmtNum(r.otHours, 2)],
["Pagamento de horas extraordinárias (o seu resultado)", fmtMoney("USD", r.pay)]
]);
}
};
ENGINES["paint"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["coats", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["coverage", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["waste", { min: 0, max: 100, rangeMsg: "O desperdício tem de estar entre 0% e 100%." }]]);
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
sentenceText: "Para " + fmtNum(r.area, 2) + " m² com " + fmtNum(r.coats, 2) + " demãos de que precisa " + fmtNum(r.litres, 2) + " litros de tinta, o que é " + r.tins + " latas de 5 litros."
});
renderBar(ctx.bar, Math.min(100, r.litres / 20 * 100));
ctx.legendA.textContent = "Tinta necessária: " + fmtNum(r.litres, 2) + " litros";
ctx.legendB.textContent = "Latas de 5 litros: " + r.tins;
ctx.bar.setAttribute("aria-label", "Barra a mostrar os litros necessários de 20 litros");
renderTable(ctx.breakBody, [
["Área da parede", fmtNum(r.area, 2) + " m²"],
["Coats", fmtNum(r.coats, 2)],
["Tinta para uma demão", fmtNum(r.perCoat, 2) + " litros"],
["Tinta necessária (o seu resultado)", fmtNum(r.litres, 2) + " litros"],
["Latas de 5 litros necessárias", "" + r.tins]
]);
}
};
ENGINES["parental-leave-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["weeks", { min: 0, max: 52, rangeMsg: "As semanas de licença têm de estar entre 0 e 52." }],
["pay_rate", { min: 0, max: 100, rangeMsg: "A taxa de pagamento não pode ser superior a 100%." }]]);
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
sentenceText: "Pagamento semanal " + fmtMoney("USD", r.weekly) + " para " + fmtNum(r.weeks, 2) + " semanas a " + fmtNum(r.payRate, 2) + "% dá " + fmtMoney("USD", r.total) + " para a licença."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.total / r.salary * 100) : 0);
ctx.legendA.textContent = "Pagamento da licença: " + fmtMoney("USD", r.total);
ctx.legendB.textContent = "Salário anual: " + fmtMoney("USD", r.salary);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o pagamento da licença do salário anual");
renderTable(ctx.breakBody, [
["Salário anual", fmtMoney("USD", r.salary)],
["Pagamento semanal", fmtMoney("USD", r.weekly)],
["Semanas de licença", fmtNum(r.weeks, 2)],
["Taxa de pagamento", fmtNum(r.payRate, 2) + "%"],
["Pagamento total da licença (o seu resultado)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["password-strength"] = {
compute: function (vals) {
var pw = vals.password == null ? "" : String(vals.password);
if (pw === "") return { ok: false, state: "empty" };
if (pw.length > 128) return { state: "range", message: "Essa palavra-passe tem mais de 128 caracteres, o que não pode ser verificado aqui." };
var pool = 0, hasLower = false, hasUpper = false, hasDigit = false, hasSymbol = false;
if (/[a-z]/.test(pw)) { pool += 26; hasLower = true; }
if (/[A-Z]/.test(pw)) { pool += 26; hasUpper = true; }
if (/[0-9]/.test(pw)) { pool += 10; hasDigit = true; }
if (/[^a-zA-Z0-9]/.test(pw)) { pool += 33; hasSymbol = true; }
var entropy = pw.length * Math.log(pool) / Math.log(2);
var bits = wholeHalfUp(entropy);
var band = entropy < 28 ? "Muito fraca" : (entropy < 36 ? "Fraca" : (entropy < 60 ? "Razoável" : (entropy < 80 ? "Forte" : "Muito forte")));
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
sentenceText: "Esta palavra-passe é " + r.band + " com " + r.bits + " bits de entropia. Foi verificada apenas no seu navegador e nunca foi enviada para lado nenhum."
});
renderBar(ctx.bar, Math.min(100, r.bits / 128 * 100));
ctx.legendA.textContent = "Força: " + r.band + " (" + r.bits + " bits)";
ctx.legendB.textContent = "Comprimento: " + r.length + " caracteres";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a entropia de 128 bits");
renderTable(ctx.breakBody, [
["Comprimento da palavra-passe", "" + r.length + " caracteres"],
["Letras minúsculas (a-z)", r.hasLower ? "Sim (+26)" : "No"],
["Letras maiúsculas (A-Z)", r.hasUpper ? "Sim (+26)" : "No"],
["Algarismos (0-9)", r.hasDigit ? "Sim (+10)" : "No"],
["Symbols", r.hasSymbol ? "Sim (+33)" : "No"],
["Tamanho do conjunto de caracteres", "" + r.pool],
["Entropia (o seu resultado)", r.bits + " bits"],
["Tempo estimado para decifrar", crackTimeText(r.crackSec)]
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
if (lmp.getTime() > today.getTime()) return { state: "range", message: "O primeiro dia do último período não pode estar no futuro." };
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
sentenceText: "A data prevista estimada é " + fmtDate(r.due) + ", 280 dias após o primeiro dia do último período. Isto é apenas uma estimativa, não um conselho médico."
});
renderBar(ctx.bar, r.progress);
ctx.legendA.textContent = "Data prevista: " + fmtDate(r.due);
ctx.legendB.textContent = "Primeiro dia do último período: " + fmtDate(r.lmp);
ctx.bar.setAttribute("aria-label", "Barra a mostrar as semanas passadas de 40 semanas");
renderTable(ctx.breakBody, [
["Primeiro dia do último período", fmtDate(r.lmp)],
["Ecografia das 12 semanas (cerca de)", fmtDate(r.scan12)],
["Ecografia das 20 semanas (cerca de)", fmtDate(r.scan20)],
["Fim do primeiro trimestre (13 semanas, 6 dias)", fmtDate(r.t1end)],
["Fim do segundo trimestre (27 semanas, 6 dias)", fmtDate(r.t2end)],
["Termo completo (37 semanas)", fmtDate(r.fullTerm)],
["Data prevista estimada (o seu resultado)", fmtDate(r.due)]
]);
}
};
ENGINES["pto"] = {
compute: function (vals) {
var n = needNums(vals, [["allowance", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["worked", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["year_days", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.year_days === 0) return { state: "zero" };
if (v.worked > v.year_days) return { state: "range", message: "Os dias trabalhados não podem ser mais do que os dias úteis do ano." };
var earned = v.allowance * v.worked / v.year_days;
return { state: "ok", allowance: v.allowance, worked: v.worked,
yearDays: v.year_days, earned: earned };
},
format: function (r) { return fmtNum(r.earned, 2) + " dias"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Com " + fmtNum(r.worked, 2) + " de " + fmtNum(r.yearDays, 2) + " dias úteis feitos, já ganhou " + fmtNum(r.earned, 2) + " dias do seu " + fmtNum(r.allowance, 2) + "-dia de subsídio."
});
renderBar(ctx.bar, r.allowance > 0 ? r.earned / r.allowance * 100 : 0);
ctx.legendA.textContent = "Dias ganhos: " + fmtNum(r.earned, 2);
ctx.legendB.textContent = "Dias ainda por ganhar: " + fmtNum(r.allowance - r.earned, 2);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os dias ganhos do subsídio anual");
renderTable(ctx.breakBody, [
["Subsídio anual", fmtNum(r.allowance, 2) + " dias"],
["Dias úteis feitos", fmtNum(r.worked, 2)],
["Dias úteis no ano", fmtNum(r.yearDays, 2)],
["Dias ganhos (o seu resultado)", fmtNum(r.earned, 2) + " dias"],
["Dias ainda por ganhar", fmtNum(r.allowance - r.earned, 2) + " dias"]
]);
}
};
ENGINES["redundancy-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["age", { min: 16, max: 100, rangeMsg: "A idade tem de estar entre 16 e 100." }],
["years", { min: 0, max: 60, rangeMsg: "Os anos de serviço têm de estar entre 0 e 60." }],
["weekly_pay", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.years < 2) return { state: "range", message: "A indemnização legal por despedimento precisa de pelo menos 2 anos completos de serviço." };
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
sentenceText: fmtNum(r.weeks, 2) + " semanas de vencimento a " + fmtMoney("GBP", r.capped) + " por semana dá direito a indemnização legal por despedimento de " + fmtMoney("GBP", r.total) + "."
});
renderBar(ctx.bar, Math.min(100, r.weeks / 30 * 100));
ctx.legendA.textContent = "Semanas de vencimento: " + fmtNum(r.weeks, 2);
ctx.legendB.textContent = "O máximo que alguém pode obter: 30 semanas";
ctx.bar.setAttribute("aria-label", "Barra a mostrar as semanas de vencimento do máximo de 30 semanas");
renderTable(ctx.breakBody, [
["Anos com menos de 22 (0.5 semana cada)", "" + r.under22],
["Anos com 22 a 40 anos (1 semana cada)", "" + r.mid],
["Anos com 41 ou mais (1.5 semanas cada)", "" + r.over41],
["Semanas totais de vencimento", fmtNum(r.weeks, 2)],
["Pagamento semanal usado (limitado a £751.00)", fmtMoney("GBP", r.capped)],
["Indemnização legal por despedimento (o seu resultado)", fmtMoney("GBP", r.total)]
]);
}
};
ENGINES["salary-country-comparison"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var s = n.values.salary;
var uk = s - ukTax(s) - ukNI(s);
var us = s - usTax(s) - usFica(s).total;
var au = s - auTax(s) - auLevy(s);
var ca = s - caTax(s) - caCpp(s).total - caEi(s);
var rows = [["Reino Unido", "£", uk], ["EUA", "$", us], ["Austrália", "A$", au], ["Canadá", "C$", ca]];
var best = rows[0];
for (var i = 1; i < rows.length; i++) if (rows[i][2] > best[2]) best = rows[i];
return { state: "ok", salary: s, uk: uk, us: us, au: au, ca: ca, best: best };
},
format: function (r) { return r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Em " + fmtNum(r.salary, 2) + " em cada moeda, o Reino Unido deixa £" + fmtNum(r.uk, 2) + ", os EUA deixam $" + fmtNum(r.us, 2) + ", a Austrália deixa A$" + fmtNum(r.au, 2) + " e o Canadá deixa C$" + fmtNum(r.ca, 2) + ". Isto é apenas uma estimativa, não um conselho profissional."
});
renderBar(ctx.bar, r.salary > 0 ? Math.min(100, r.best[2] / r.salary * 100) : 0);
ctx.legendA.textContent = "Melhor valor líquido: " + r.best[0] + " " + r.best[1] + fmtNum(r.best[2], 2);
ctx.legendB.textContent = "Salário bruto: " + fmtNum(r.salary, 2) + " em cada moeda";
ctx.bar.setAttribute("aria-label", "Barra a mostrar o melhor salário líquido do salário bruto");
renderTable(ctx.breakBody, [
["Salário líquido no Reino Unido", "£" + fmtNum(r.uk, 2)],
["Salário líquido nos EUA", "$" + fmtNum(r.us, 2)],
["Salário líquido na Austrália", "A$" + fmtNum(r.au, 2)],
["Salário líquido no Canadá", "C$" + fmtNum(r.ca, 2)],
["Maior valor líquido (o seu resultado)", r.best[0] + ": " + r.best[1] + fmtNum(r.best[2], 2)]
]);
}
};
ENGINES["salary-sacrifice-au"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["sacrifice", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "O montante sacrificado não pode ser superior ao salário." };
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
sentenceText: "A sacrificar " + fmtMoney("AUD", r.sacrifice) + " poupa " + fmtMoney("AUD", r.saved) + " em impostos; o salário líquido cai para " + fmtMoney("AUD", r.takeAfter) + " e " + fmtMoney("AUD", r.superIn) + " vai para o super."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Imposto poupado: " + fmtMoney("AUD", r.saved);
ctx.legendB.textContent = "Sacrificado: " + fmtMoney("AUD", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto poupado do montante sacrificado");
renderTable(ctx.breakBody, [
["Imposto sobre o salário total", fmtMoney("AUD", r.taxBefore)],
["Imposto após o sacrifício", fmtMoney("AUD", r.taxAfter)],
["Imposto poupado (o seu resultado)", fmtMoney("AUD", r.saved)],
["Salário líquido antes", fmtMoney("AUD", r.takeBefore)],
["Salário líquido depois", fmtMoney("AUD", r.takeAfter)],
["Montante para o super (após 15% de imposto do fundo)", fmtMoney("AUD", r.superIn)]
]);
}
};
ENGINES["salary-sacrifice-uk"] = {
compute: function (vals) {
var n = needNums(vals, [["salary", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["sacrifice", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.sacrifice > v.salary) return { state: "range", message: "O montante sacrificado não pode ser superior ao salário." };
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
sentenceText: "A sacrificar " + fmtMoney("GBP", r.sacrifice) + " poupa " + fmtMoney("GBP", r.saved) + " em impostos e Segurança Social; o salário líquido cai para " + fmtMoney("GBP", r.takeAfter) + " e " + fmtMoney("GBP", r.sacrifice) + " vai para a sua pensão."
});
renderBar(ctx.bar, r.sacrifice > 0 ? Math.min(100, r.saved / r.sacrifice * 100) : 0);
ctx.legendA.textContent = "Imposto e Segurança Social poupados: " + fmtMoney("GBP", r.saved);
ctx.legendB.textContent = "Sacrificado: " + fmtMoney("GBP", r.sacrifice);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a poupança do montante sacrificado");
renderTable(ctx.breakBody, [
["Imposto sobre o rendimento antes", fmtMoney("GBP", r.taxBefore)],
["Segurança Social antes", fmtMoney("GBP", r.niBefore)],
["Imposto sobre o rendimento depois", fmtMoney("GBP", r.taxAfter)],
["Segurança Social depois", fmtMoney("GBP", r.niAfter)],
["Total poupado (o seu resultado)", fmtMoney("GBP", r.saved)],
["Salário líquido depois", fmtMoney("GBP", r.takeAfter)],
["Montante para a pensão", fmtMoney("GBP", r.sacrifice)]
]);
}
};
ENGINES["sales-tax-by-state"] = {
compute: function (vals) {
var n = needNums(vals, [["price", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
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
sentenceText: "Num " + fmtMoney("USD", r.price) + " compra em " + r.name + " o imposto base sobre vendas é " + fmtMoney("USD", r.tax) + ", por isso o total é " + fmtMoney("USD", r.price + r.tax) + ". O imposto do condado e da cidade pode acrescentar mais."
});
renderBar(ctx.bar, (r.price + r.tax) > 0 ? r.tax / (r.price + r.tax) * 100 : 0);
ctx.legendA.textContent = "Imposto base sobre vendas: " + fmtMoney("USD", r.tax);
ctx.legendB.textContent = "Preço antes de impostos: " + fmtMoney("USD", r.price);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o imposto base sobre vendas do total a pagar");
renderTable(ctx.breakBody, [
["Preço antes de impostos", fmtMoney("USD", r.price)],
["Taxa base em " + r.name, fmtNum(r.rate, 3) + "%"],
["Imposto base sobre vendas (o seu resultado)", fmtMoney("USD", r.tax)],
["Total a pagar", fmtMoney("USD", r.price + r.tax)]
]);
}
};
ENGINES["savings-vs-loan-payoff"] = {
compute: function (vals) {
var n = needNums(vals, [["amount", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["loan_rate", { min: 0, max: 100, rangeMsg: "As taxas têm de estar entre 0% e 100%." }],
["savings_rate", { min: 0, max: 100, rangeMsg: "As taxas têm de estar entre 0% e 100%." }],
["months", { min: 1, max: 600, rangeMsg: "Os meses têm de estar entre 1 e 600." }]]);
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
if (Math.abs(r.loanSaved - r.savInt) < 0.005) return "Ambas as escolhas são iguais: $" + fmtNum(r.loanSaved, 2) + " ganhos de qualquer forma.";
if (r.loanSaved > r.savInt) return "Pagar o empréstimo ganha por $" + fmtNum(r.loanSaved - r.savInt, 2);
return "A poupança ganha por $" + fmtNum(r.savInt - r.loanSaved, 2);
},
render: function (ctx, r) {
var winner = Math.max(r.loanSaved, r.savInt);
var total = r.loanSaved + r.savInt;
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Ao longo de " + r.months + " meses, pagar o empréstimo poupa " + fmtMoney("USD", r.loanSaved) + " em juros e a poupança rende " + fmtMoney("USD", r.savInt) + " em juros."
});
renderBar(ctx.bar, total > 0 ? winner / total * 100 : 0);
ctx.legendA.textContent = "Juros do empréstimo poupados: " + fmtMoney("USD", r.loanSaved);
ctx.legendB.textContent = "Juros ganhos das poupanças: " + fmtMoney("USD", r.savInt);
ctx.bar.setAttribute("aria-label", "Barra a mostrar a escolha vencedora dos dois ganhos");
renderTable(ctx.breakBody, [
["Montante mensal", fmtMoney("USD", r.amount)],
["Meses comparados", "" + r.months],
["Juros do empréstimo poupados", fmtMoney("USD", r.loanSaved)],
["Juros ganhos das poupanças", fmtMoney("USD", r.savInt)],
["Vencedor (o seu resultado)", this.format(r)]
]);
}
};
ENGINES["shift-pay"] = {
compute: function (vals) {
var n = needNums(vals, [["day_hours", { min: 0, rangeMsg: "As horas não podem ser negativas." }],
["day_rate", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["night_hours", { min: 0, rangeMsg: "As horas não podem ser negativas." }],
["night_rate", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["weekend_hours", { min: 0, rangeMsg: "As horas não podem ser negativas." }],
["weekend_rate", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }]]);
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
sentenceText: "Pagamento diurno " + fmtMoney("USD", r.day) + " + pagamento noturno " + fmtMoney("USD", r.night) + " + pagamento de fim de semana " + fmtMoney("USD", r.weekend) + " = " + fmtMoney("USD", r.total) + " para o turno."
});
renderBar(ctx.bar, r.total > 0 ? r.day / r.total * 100 : 0);
ctx.legendA.textContent = "Pagamento diurno: " + fmtMoney("USD", r.day);
ctx.legendB.textContent = "Pagamento noturno + de fim de semana: " + fmtMoney("USD", r.night + r.weekend);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o pagamento diurno do pagamento total do turno");
renderTable(ctx.breakBody, [
["Pagamento diurno (" + fmtNum(r.v.day_hours, 2) + " horas)", fmtMoney("USD", r.day)],
["Pagamento noturno (" + fmtNum(r.v.night_hours, 2) + " horas)", fmtMoney("USD", r.night)],
["Pagamento de fim de semana (" + fmtNum(r.v.weekend_hours, 2) + " horas)", fmtMoney("USD", r.weekend)],
["Pagamento total (o seu resultado)", fmtMoney("USD", r.total)]
]);
}
};
ENGINES["sleep"] = {
compute: function (vals) {
var raw = vals.wake == null ? "" : String(vals.wake).trim();
if (raw === "") return { ok: false, state: "empty" };
var wake = parseTime(raw);
if (wake === null) return { ok: false, state: "invalid", message: "Essa hora de acordar não é válida. Use horas e minutos." };
var n = needNums(vals, [["fall_asleep", { min: 0, max: 120, rangeMsg: "Os minutos para adormecer têm de estar entre 0 e 120." }]]);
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
sentenceText: "Para acordar às " + r.wake + " após 5 ciclos de sono de 90 minutos, deite-se às " + r.bed[5] + ". Para 6 ciclos, vá dormir às " + r.bed[6] + ", e durante 4 ciclos a " + r.bed[4] + "."
});
renderBar(ctx.bar, 7.5 / 9 * 100);
ctx.legendA.textContent = "Melhor hora de deitar (5 ciclos, 7.5 horas): " + r.bed[5];
ctx.legendB.textContent = "6 ciclos (9 horas): " + r.bed[6] + "  |  4 ciclos (6 horas): " + r.bed[4];
ctx.bar.setAttribute("aria-label", "Barra a mostrar 7.5 horas de sono de 9 horas");
renderTable(ctx.breakBody, [
["Hora de acordar", r.wake],
["Minutos para adormecer", "" + Math.round(r.fall)],
["Hora de deitar para 6 ciclos (9 horas)", r.bed[6]],
["Hora de deitar para 5 ciclos (7.5 horas, o seu resultado)", r.bed[5]],
["Hora de deitar para 4 ciclos (6 horas)", r.bed[4]]
]);
}
};
ENGINES["steps-to-calories"] = {
compute: function (vals) {
var n = needNums(vals, [["steps", { min: 0, max: 100000, rangeMsg: "Os passos têm de estar entre 0 e 100,000 por dia." }],
["weight", { min: 20, max: 300, rangeMsg: "O peso tem de estar entre 20 e 300 kg." }]]);
if (!n.ok) return n;
var v = n.values;
var kcal = wholeHalfUp(v.steps * 0.04 * v.weight / 70);
return { state: "ok", steps: v.steps, weight: v.weight, kcal: kcal };
},
format: function (r) { return r.kcal + " calorias"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: fmtNum(r.steps, 0) + " passos a " + fmtNum(r.weight, 2) + " kg queimam cerca de " + r.kcal + " calorias. Isto é apenas um guia geral, não um conselho médico."
});
renderBar(ctx.bar, Math.min(100, r.steps / 10000 * 100));
ctx.legendA.textContent = "Calorias queimadas: " + r.kcal;
ctx.legendB.textContent = "Passos: " + fmtNum(r.steps, 0);
ctx.bar.setAttribute("aria-label", "Barra a mostrar os passos de 10,000 passos");
renderTable(ctx.breakBody, [
["Steps", fmtNum(r.steps, 0)],
["Peso corporal", fmtNum(r.weight, 2) + " kg"],
["Calorias para 5,000 passos", "" + wholeHalfUp(5000 * 0.04 * r.weight / 70)],
["Calorias para 10,000 passos", "" + wholeHalfUp(10000 * 0.04 * r.weight / 70)],
["Calorias para 15,000 passos", "" + wholeHalfUp(15000 * 0.04 * r.weight / 70)],
["Calorias queimadas (o seu resultado)", r.kcal + " calorias"]
]);
}
};
ENGINES["subnet"] = {
compute: function (vals) {
var raw = vals.ip == null ? "" : String(vals.ip).trim();
if (raw === "") return { ok: false, state: "empty" };
var parts = raw.split(".");
if (parts.length !== 4) return { state: "invalid", message: "Isso não é um endereço IPv4 válido. Use quatro números de 0 a 255, separados por pontos." };
var nums = [];
for (var i = 0; i < 4; i++) {
if (!/^\d+$/.test(parts[i])) return { state: "invalid", message: "Isso não é um endereço IPv4 válido. Use quatro números de 0 a 255, separados por pontos." };
var p = Number(parts[i]);
if (p < 0 || p > 255) return { state: "invalid", message: "Isso não é um endereço IPv4 válido. Use quatro números de 0 a 255, separados por pontos." };
nums.push(p);
}
var n = needNums(vals, [["prefix", { min: 0, max: 32, rangeMsg: "O comprimento do prefixo tem de estar entre 0 e 32." }]]);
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
sentenceText: "Rede " + ipText(r.network) + ", transmissão " + ipText(r.broadcast) + ", " + fmtNum(r.hosts, 0) + " anfitriões utilizáveis."
});
renderBar(ctx.bar, r.prefix / 32 * 100);
ctx.legendA.textContent = "Rede: " + ipText(r.network);
ctx.legendB.textContent = "Broadcast: " + ipText(r.broadcast);
ctx.bar.setAttribute("aria-label", "Barra a mostrar o comprimento do prefixo de 32 bits");
renderTable(ctx.breakBody, [
["Morada indicada", r.ip],
["Máscara de sub-rede", ipText(r.mask)],
["Endereço de rede (o seu resultado)", ipText(r.network) + "/" + r.prefix],
["Endereço de broadcast", ipText(r.broadcast)],
["Primeiro anfitrião utilizável", ipText(r.first)],
["Último anfitrião utilizável", ipText(r.last)],
["Anfitriões utilizáveis", fmtNum(r.hosts, 0)]
]);
}
};
ENGINES["tile"] = {
compute: function (vals) {
var n = needNums(vals, [["area", { min: 0, rangeMsg: "Os montantes não podem ser negativos." }],
["tile_length", { min: 0, rangeMsg: "Os comprimentos têm de ser superiores a zero." }],
["tile_width", { min: 0, rangeMsg: "Os comprimentos têm de ser superiores a zero." }],
["waste", { min: 0, max: 100, rangeMsg: "O desperdício tem de estar entre 0% e 100%." }]]);
if (!n.ok) return n;
var v = n.values;
if (v.tile_length === 0 || v.tile_width === 0) return { state: "zero" };
var tileArea = v.tile_length * v.tile_width;
var tiles = Math.ceil(v.area / tileArea * (1 + v.waste / 100) - 1e-9);
return { state: "ok", area: v.area, tileArea: tileArea, tiles: tiles,
boxes: Math.ceil(tiles / 10 - 1e-9) };
},
format: function (r) { return r.tiles + " azulejos"; },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "Para " + fmtNum(r.area, 2) + " m² de que precisa " + r.tiles + " azulejos, o que é " + r.boxes + " caixas de 10."
});
renderBar(ctx.bar, Math.min(100, r.tiles / 500 * 100));
ctx.legendA.textContent = "Azulejos necessários: " + r.tiles;
ctx.legendB.textContent = "Caixas de 10: " + r.boxes;
ctx.bar.setAttribute("aria-label", "Barra a mostrar os azulejos necessários de 500 azulejos");
renderTable(ctx.breakBody, [
["Área do piso", fmtNum(r.area, 2) + " m²"],
["Área de um azulejo", fmtNum(r.tileArea, 4) + " m²"],
["Azulejos sem desperdício", "" + Math.ceil(r.area / r.tileArea - 1e-9)],
["Azulejos necessários (o seu resultado)", "" + r.tiles],
["Caixas de 10 necessárias", "" + r.boxes]
]);
}
};
ENGINES["water-intake"] = {
compute: function (vals) {
var n = needNums(vals, [["weight", { min: 20, max: 300, rangeMsg: "O peso tem de estar entre 20 e 300 kg." }],
["activity", { min: 0, max: 5, rangeMsg: "A atividade tem de estar entre 0 e 5 horas por dia." }]]);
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
sentenceText: "A " + fmtNum(r.weight, 2) + " kg com " + fmtNum(r.activity, 2) + " horas ativas, tente atingir " + fmtNum(r.litres, 1) + " litros de água por dia. Isto é apenas um guia geral, não um conselho médico."
});
renderBar(ctx.bar, Math.min(100, r.litres / 4 * 100));
ctx.legendA.textContent = "Ingestão diária: " + fmtNum(r.litres, 1) + " litros";
ctx.legendB.textContent = "Guia: cerca de 4 litros por dia no máximo";
ctx.bar.setAttribute("aria-label", "Barra a mostrar a ingestão diária de 4 litros");
renderTable(ctx.breakBody, [
["Montante base (35 ml por kg)", fmtNum(r.base, 2) + " litros"],
["Extra para atividade (400 ml por hora)", fmtNum(r.extra, 2) + " litros"],
["Ingestão diária de água (o seu resultado)", fmtNum(r.litres, 1) + " litros"],
["Em mililitros", fmtNum(r.litres * 1000, 0) + " ml"]
]);
}
};
ENGINES["working-days-between"] = {
compute: function (vals) {
var n = needNums(vals, [["holidays", { min: 0, rangeMsg: "Os feriados não podem ser negativos." }]]);
if (!n.ok) return n;
var d = needDates(vals, ["start", "end"]);
if (!d.ok) return d;
var s = d.values.start, e = d.values.end;
if (s.getTime() > e.getTime()) return { state: "range", message: "A data de início é posterior à data de fim." };
var total = daysBetween(s, e) + 1;
var business = businessDaysBetween(s, e);
var hol = Math.floor(n.values.holidays);
if (hol > business) return { state: "range", message: "Os feriados não podem ser mais do que os dias úteis do intervalo." };
return { state: "ok", start: s, end: e, total: total, business: business,
weekend: total - business, holidays: hol, working: business - hol };
},
format: function (r) { return r.working + (r.working === 1 ? " dia útil" : " dias úteis"); },
render: function (ctx, r) {
setResult({
resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
valid: true, resultText: this.format(r),
sentenceText: "De " + fmtDate(r.start) + " para " + fmtDate(r.end) + " há " + r.business + " " + pluralWord(r.business, "dia útil", "dias úteis") + ", e com " + r.holidays + " " + pluralWord(r.holidays, "feriado", "feriados") + " retirados, restam " + r.working + " " + pluralWord(r.working, "dia útil", "dias úteis") + "."
});
renderBar(ctx.bar, r.business > 0 ? r.working / r.business * 100 : 0);
ctx.legendA.textContent = "Dias úteis: " + r.working;
ctx.legendB.textContent = "Dias úteis antes dos feriados: " + r.business;
ctx.bar.setAttribute("aria-label", "Barra a mostrar os dias úteis dos dias de trabalho");
renderTable(ctx.breakBody, [
["Data de início", fmtDate(r.start)],
["Data de fim", fmtDate(r.end)],
["Dias totais (ambas as extremidades contadas)", "" + r.total],
["Dias de fim de semana", "" + r.weekend],
["Dias úteis", "" + r.business],
["Feriados", "" + r.holidays],
["Dias úteis (o seu resultado)", "" + r.working]
]);
}
};

    ENGINES["dog-age"] = {
      compute: function (v) {
        var size = v.size || "medium";
        if (size !== "small" && size !== "large") size = "medium";
        var g = readNums(v, [
          { id: "age", label: "Idade do cão (anos)", min: 0, allowZero: false, max: 30 }
        ], "Escreva a idade do seu cão em anos e o equivalente em anos humanos aparece aqui \u2014 sem botão para premir.");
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
          ? "Pela fórmula logarítmica, um cão de " + fmtSci(r.age) + " anos tem cerca de " + fmtNum(r.log, 0) + " em anos humanos. A tabela de tamanhos dá " + fmtNum(r.table, 0) + " para um cão " + ({small: "pequeno", medium: "médio", large: "grande"})[r.size] + ". A velha regra de \u201Cmultiplicar por 7\u201D diria " + fmtNum(r.myth, 0) + " \u2014 é um mito, porque os cães atravessam os dois primeiros anos muito depressa e depois envelhecem muito mais devagar."
          : "Um cachorro de " + fmtSci(r.age) + " anos tem cerca de " + fmtNum(r.table, 0) + " em anos humanos segundo a tabela de tamanhos (o primeiro ano de vida de um cão equivale a cerca de 15 anos humanos). A fórmula logarítmica só se aplica a partir do ano 1. A velha regra de \u201Cmultiplicar por 7\u201D diria " + fmtNum(r.myth, 0) + " \u2014 é um mito, porque os cães amadurecem muito mais depressa no início.";
        setResult({
          resultEl: ctx.result, sentenceEl: ctx.sentence, msgEl: ctx.msg, stampEl: ctx.stamp,
          valid: true, resultText: fmtNum(r.value, 0) + " anos humanos",
          sentenceText: sentence
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.value)));
        ctx.legendA.textContent = "Anos humanos: " + fmtNum(r.value, 0);
        ctx.legendB.textContent = "Anos do cão: " + fmtSci(r.age);
        ctx.bar.setAttribute("aria-label", "Barra que mostra " + fmtNum(r.value, 0) + " anos humanos numa escala até 100");
        var rows = [
          ["Idade do cão", fmtSci(r.age) + pluralWord(r.age, " ano", " anos")],
          ["Anos humanos, fórmula logarítmica (o seu resultado)", r.log !== null ? fmtNum(r.log, 0) : "Aplica-se a partir do ano 1"],
          ["Anos humanos, tabela de tamanhos \u2014 cão pequeno", fmtNum(r.small, 0)],
          ["Anos humanos, tabela de tamanhos \u2014 cão médio", fmtNum(r.medium, 0)],
          ["Anos humanos, tabela de tamanhos \u2014 cão grande", fmtNum(r.large, 0)],
          ["A velha regra dos 7 anos (um mito)", fmtNum(r.myth, 0)]
        ];
        renderTable(ctx.breakBody, rows);
      }
    };

    ENGINES["moon-phase"] = {
      compute: function (v) {
        var raw = v.date == null ? "" : String(v.date).trim();
        if (raw === "") return { state: "empty", message: "Escolha uma data acima e a fase da lua dessa noite aparece aqui \u2014 sem botão para premir." };
        var date = parseDate(raw);
        if (!date) return { state: "invalid", message: "Essa data não pôde ser lida. Escolha a data outra vez." };
        var SYN = 29.530588853;
        var epoch = Date.UTC(2000, 0, 6, 18, 14);
        var days = (date.getTime() - epoch) / 86400000;
        var age = ((days % SYN) + SYN) % SYN;
        var illum = (1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100;
        var names = ["Lua nova", "Lua crescente", "Quarto crescente", "Gibosa crescente", "Lua cheia", "Gibosa minguante", "Quarto minguante", "Lua minguante"];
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
          sentenceText: "Em " + fmtDatePtMoon(r.date) + " a lua está em fase de " + r.name + ", com " + fmtNum(r.age, 1) + " dias dentro do seu ciclo de 29.53 dias e " + fmtNum(r.illum, 0) + "% de iluminação. A próxima lua nova é em " + fmtDatePtMoon(r.nextNew) + " e a próxima lua cheia é em " + fmtDatePtMoon(r.nextFull) + "."
        });
        renderBar(ctx.bar, Math.max(0, Math.min(100, r.illum)));
        ctx.legendA.textContent = "Iluminada pelo sol: " + fmtNum(r.illum, 0) + "%";
        ctx.legendB.textContent = "Idade da lua: " + fmtNum(r.age, 1) + " dias";
        ctx.bar.setAttribute("aria-label", "Barra que mostra " + fmtNum(r.illum, 0) + " por cento da lua iluminada");
        renderTable(ctx.breakBody, [
          ["Fase da lua (o seu resultado)", r.name],
          ["Iluminação", fmtNum(r.illum, 1) + "%"],
          ["Idade da lua", fmtNum(r.age, 1) + " dias"],
          ["Próxima lua nova", fmtDatePtMoon(r.nextNew)],
          ["Próxima lua cheia", fmtDatePtMoon(r.nextFull)],
          ["Data consultada", fmtDatePtMoon(r.date)]
        ]);
      }
    };


function fmtDatePtMoon(d) {
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  return d.getUTCDate() + " de " + MESES[d.getUTCMonth()] + " de " + d.getUTCFullYear();
}
