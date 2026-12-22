/* Madar building materials — simple: stock, movements, printed quote. */
(function () {
  "use strict";
  var KEY = "madar_materials_v1", LANG_KEY = "madar_lang";
  var lang = localStorage.getItem(LANG_KEY) || "ar";
  var T = {
    ar: {
      demoBar: "نسخة تجريبية — الأصناف والحركات بيانات تجريبية ومحفوظة في متصفحك فقط",
      brandSub: "مخازن مواد بناء",
      nav_items: "الأصناف", nav_move: "حركة", nav_quote: "عرض سعر",
      s_items: "الأصناف", s_move: "حركة", s_quote: "عرض",
      itemsTitle: "الأصناف", itemsSub: "كل صنف بوحدته وسعره والمتاح منه",
      lowTitle: "أصناف تحت الحد", lowNone: "مفيش صنف تحت الحد.",
      item: "الصنف", unit: "الوحدة", price: "سعر البيع", cost: "التكلفة", stock: "المتاح", min: "حد الطلب",
      moveTitle: "حركة المخزون", moveSub: "إضافة أو صرف صنف، والمخزون بيتحدث",
      type: "الحركة", in: "إضافة", out: "صرف", qty: "الكمية", note: "ملاحظة", date: "التاريخ",
      save: "احفظ الحركة", saved: "اتحفظ", recent: "آخر الحركات",
      quoteTitle: "عرض سعر", quoteSub: "اختار الأصناف والكميات، واطبع العرض",
      customer: "العميل", phone: "التليفون", newQuote: "عرض جديد", addLine: "+ صنف",
      subtotal: "قبل الضريبة", vat: "ضريبة ١٤٪", total: "الإجمالي", print: "اطبع العرض", printNow: "اطبع", back: "رجوع",
      quotes: "العروض", printTitle: "عرض سعر", validity: "العرض ساري ١٥ يوم",
      reset: "رجّع البيانات التجريبية", confirmReset: "هترجع البيانات من الأول؟",
      foot: "نسخة تجريبية من مَدار. البيانات في المتصفح ده بس.", required: "اختار الصنف والكمية",
      demoStamp: "نسخة تجريبية", thanks: "شكرًا لتعاملكم معنا.", notes: "ملاحظات"
    },
    en: {
      demoBar: "Demo — items and stock movements are sample data, stored in your browser only",
      brandSub: "Building materials",
      nav_items: "Items", nav_move: "Movement", nav_quote: "Quote",
      s_items: "Items", s_move: "Move", s_quote: "Quote",
      itemsTitle: "Items", itemsSub: "Every item with its unit, price and what is in stock",
      lowTitle: "Below minimum", lowNone: "Nothing below minimum.",
      item: "Item", unit: "Unit", price: "Sale price", cost: "Cost", stock: "In stock", min: "Minimum",
      moveTitle: "Stock movement", moveSub: "Add or issue stock, and the balance updates",
      type: "Movement", in: "In", out: "Out", qty: "Quantity", note: "Note", date: "Date",
      save: "Save movement", saved: "Saved", recent: "Recent movements",
      quoteTitle: "Quote", quoteSub: "Pick items and quantities, then print the quote",
      customer: "Customer", phone: "Phone", newQuote: "New quote", addLine: "+ item",
      subtotal: "Subtotal", vat: "VAT 14%", total: "Total", print: "Print quote", printNow: "Print", back: "Back",
      quotes: "Quotes", printTitle: "Quotation", validity: "Valid for 15 days",
      reset: "Reset demo data", confirmReset: "Reset the demo data?",
      foot: "A Madar demo. Data stays in this browser.", required: "Pick the item and quantity",
      demoStamp: "Demo copy", thanks: "Thank you for your business.", notes: "Notes"
    }
  };
  function t(k, v) { var s = (T[lang] && T[lang][k]) || T.ar[k] || k; if (v) Object.keys(v).forEach(function (x) { s = s.replace("{" + x + "}", v[x]); }); return s; }
  function pick(o, f) { return !o ? "" : (lang === "en" ? (o[f + "_en"] || o[f + "_ar"] || "") : (o[f + "_ar"] || o[f + "_en"] || "")); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 7); }
  function money(n) { var s = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n || 0)); return lang === "en" ? "EGP " + s : s + " ج.م"; }
  function todayISO() { return new Date().toISOString().slice(0, 10); }
  var MON_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtDate(iso) { var p = String(iso).split("-"); return p[2] + " " + (lang === "en" ? MON_EN[+p[1] - 1] : MON_AR[+p[1] - 1]); }

  var state;
  function load() { try { var r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {} return JSON.parse(JSON.stringify(window.SEED)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  state = load();
  function item(id) { return state.items.filter(function (i) { return i.id === id; })[0]; }
  var VAT = 0.14;

  var IC = {
    items: '<svg viewBox="0 0 24 24"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
    move: '<svg viewBox="0 0 24 24"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>',
    quote: '<svg viewBox="0 0 24 24"><path d="M6 3.5h9l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5A1.5 1.5 0 0 1 6.5 3.5z"/><path d="M14.5 3.5V8h4.5M8.5 13h7M8.5 17h4.5"/></svg>'
  };
  var NAV = ["items", "move", "quote"];
  function paintChrome(route) {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    document.getElementById("demoBar").textContent = t("demoBar");
    document.getElementById("brandName").textContent = lang === "en" ? "Madar" : "مَدار";
    document.getElementById("brandSub").textContent = t("brandSub");
    document.getElementById("langBtn").textContent = lang === "en" ? "عربي" : "EN";
    document.getElementById("coName").textContent = lang === "en" ? state.store_en : state.store_ar;
    document.getElementById("side").innerHTML = NAV.map(function (k) { return '<a href="#/' + k + '"' + (k === route ? ' aria-current="page"' : "") + ">" + IC[k] + "<span>" + t("nav_" + k) + "</span></a>"; }).join("");
    document.getElementById("tabbar").innerHTML = NAV.map(function (k) { return '<a href="#/' + k + '"' + (k === route ? ' aria-current="page"' : "") + ">" + IC[k] + "<span>" + t("s_" + k) + "</span></a>"; }).join("");
  }
  function head(title, sub, actions) { return '<div class="phead"><div><h1>' + title + '</h1><p class="sub">' + sub + "</p></div>" + (actions ? '<div class="btn-row">' + actions + "</div>" : "") + "</div>"; }

  function viewItems() {
    var low = state.items.filter(function (i) { return i.stock <= i.min; });
    var html = head(t("itemsTitle"), t("itemsSub"));
    html += low.length
      ? '<div class="card" style="margin-bottom:12px;border-color:#f3ddb7;background:#fdf8ee"><b>' + t("lowTitle") + "</b><div class=\"small\" style=\"margin-top:6px\">" + low.map(function (i) { return esc(pick(i, "name")) + " (" + i.stock + " " + esc(pick(i, "unit")) + ")"; }).join(" · ") + "</div></div>"
      : '<div class="card" style="margin-bottom:12px"><b>' + t("lowNone") + "</b></div>";
    html += '<div class="table-wrap"><table><thead><tr><th>' + t("item") + "</th><th>" + t("unit") + '</th><th class="num">' + t("price") + '</th><th class="num">' + t("stock") + '</th><th class="num">' + t("min") + "</th></tr></thead><tbody>" +
      state.items.map(function (i) {
        return "<tr><td><b>" + esc(pick(i, "name")) + "</b></td><td>" + esc(pick(i, "unit")) + '</td><td class="num">' + money(i.price) + '</td><td class="num"' + (i.stock <= i.min ? ' style="color:#b42318;font-weight:800"' : "") + ">" + i.stock + '</td><td class="num">' + i.min + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    html += '<p class="foot-note">' + t("foot") + ' · <button type="button" data-action="reset">' + t("reset") + "</button></p>";
    return html;
  }

  function viewMove() {
    var opts = state.items.map(function (i) { return '<option value="' + i.id + '">' + esc(pick(i, "name")) + " · " + esc(pick(i, "unit")) + "</option>"; }).join("");
    var html = head(t("moveTitle"), t("moveSub"));
    html += '<form id="fm"><div class="card"><div class="f2">' +
      '<label class="field"><span>' + t("item") + "</span><select name=\"itemId\">" + opts + "</select></label>" +
      '<label class="field"><span>' + t("type") + '</span><select name="type"><option value="in">' + t("in") + '</option><option value="out">' + t("out") + "</option></select></label></div>" +
      '<div class="f2"><label class="field"><span>' + t("qty") + '</span><input name="qty" type="number" min="1" step="1" value="1" required></label>' +
      '<label class="field"><span>' + t("date") + '</span><input name="date" type="date" value="' + todayISO() + '"></label></div>' +
      '<label class="field"><span>' + t("note") + '</span><input name="note"></label>' +
      '<button class="btn btn-primary btn-block" type="submit">' + t("save") + "</button></div></form>";
    var recent = state.movements.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 8);
    html += '<div class="section"><h2>' + t("recent") + '</h2><div class="rows">' + recent.map(function (m) {
      var it = item(m.itemId);
      return '<div class="row-card"><div class="who"><b>' + esc(it ? pick(it, "name") : "") + "</b><span>" + fmtDate(m.date) + " · " + esc(pick(m, "note")) + '</span></div><div class="end"><span class="pill ' + (m.type === "in" ? "p-green" : "p-amber") + '">' + t(m.type) + " " + m.qty + "</span></div></div>";
    }).join("") + "</div></div>";
    return html;
  }

  function viewQuote() {
    var html = head(t("quoteTitle"), t("quoteSub"));
    html += '<form id="fq"><div class="card">' +
      '<div class="f2"><label class="field"><span>' + t("customer") + '</span><input name="customer" required></label>' +
      '<label class="field"><span>' + t("phone") + '</span><input name="phone" inputmode="tel"></label></div>' +
      '<div class="lines" id="qlines"><div class="lines-head"><span>' + t("item") + "</span><span>" + t("qty") + "</span><span>" + t("price") + '</span><span></span></div>' + qLine() +
      '<button type="button" class="lines-add" data-action="add-line">' + t("addLine") + "</button></div>" +
      '<div class="totals" id="qtotals"></div>' +
      '<button class="btn btn-primary btn-block" type="submit" style="margin-top:10px">' + t("print") + "</button></div></form>";
    var qs = state.quotes.slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    html += '<div class="section"><h2>' + t("quotes") + '</h2><div class="rows">' + qs.map(function (q) {
      var sub = q.items.reduce(function (a, l) { return a + l.qty * l.price; }, 0);
      return '<div class="row-card"><div class="who"><b>' + esc(q.no) + " · " + esc(pick(q, "customer")) + "</b><span>" + fmtDate(q.date) + " · " + q.items.length + " " + t("item") + '</span></div><div class="end"><b class="amt mono">' + money(sub * (1 + VAT)) + '</b><a class="btn btn-sm btn-ghost" href="#/print/' + q.id + '">' + t("printNow") + "</a></div></div>";
    }).join("") + "</div></div>";
    return html;
  }
  function qLine() {
    var opts = state.items.map(function (i) { return '<option value="' + i.id + '">' + esc(pick(i, "name")) + "</option>"; }).join("");
    return '<div class="line" style="grid-template-columns:1fr 60px 80px 30px"><select name="item">' + opts + '</select><input name="qty" type="number" min="1" step="1" value="1"><input name="price" type="number" min="0" step="1" value="' + (state.items[0] ? state.items[0].price : 0) + '"><button type="button" class="rm" data-action="rm-line">✕</button></div>';
  }

  function viewPrint(id) {
    var q = state.quotes.filter(function (x) { return x.id === id; })[0];
    if (!q) return '<div class="empty">' + t("quotes") + '</div><p class="foot-note"><a href="#/quote">' + t("back") + "</a></p>";
    var sub = q.items.reduce(function (a, l) { return a + l.qty * l.price; }, 0);
    var vat = sub * VAT;
    var html = '<div class="no-print" style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-bottom:12px">' +
      '<a class="btn btn-sm btn-ghost" href="#/quote">‹ ' + t("back") + '</a><button class="btn btn-sm btn-primary" data-action="do-print">' + t("printNow") + "</button></div>";
    html += '<div class="print-doc"><div class="pd-head"><div><div class="pd-co">' + esc(lang === "en" ? state.store_en : state.store_ar) + '</div><div class="pd-meta">' + esc(q.phone || "") + "</div></div>" +
      '<div class="pd-title"><b>' + t("printTitle") + "</b><span>" + esc(q.no) + "</span></div></div>" +
      '<div class="pd-grid"><div><div class="pd-lab">' + t("customer") + "</div><b>" + esc(pick(q, "customer")) + '</b><div class="pd-meta">' + esc(q.phone || "") + "</div></div>" +
      '<div><div class="pd-lab">' + t("date") + "</div><b>" + fmtDate(q.date) + '</b><div class="pd-meta">' + t("validity") + "</div></div></div>" +
      '<table class="pd-table"><thead><tr><th>' + t("item") + '</th><th class="num">' + t("qty") + '</th><th class="num">' + t("price") + '</th><th class="num">' + t("total") + "</th></tr></thead><tbody>" +
      q.items.map(function (l) { var it = item(l.itemId); return "<tr><td>" + esc(it ? pick(it, "name") : "") + " <span class=\"pd-meta\">" + esc(it ? pick(it, "unit") : "") + '</span></td><td class="num">' + l.qty + '</td><td class="num">' + money(l.price) + '</td><td class="num">' + money(l.qty * l.price) + "</td></tr>"; }).join("") +
      "</tbody></table>" +
      '<div class="pd-totals"><div><span>' + t("subtotal") + '</span><b>' + money(sub) + "</b></div>" +
      "<div><span>" + t("vat") + '</span><b>' + money(vat) + "</b></div>" +
      '<div class="grand"><span>' + t("total") + '</span><b>' + money(sub + vat) + "</b></div></div>" +
      '<div class="pd-foot"><span>' + t("thanks") + '</span><span class="pd-stamp">' + t("demoStamp") + "</span></div></div>";
    return html;
  }

  function recalc() {
    var sub = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#qlines .line"), function (r) {
      var q = +r.querySelector('[name="qty"]').value || 0, p = +r.querySelector('[name="price"]').value || 0;
      sub += q * p;
    });
    var box = document.getElementById("qtotals");
    if (!box) return;
    box.innerHTML = "<div><span>" + t("subtotal") + '</span><b>' + money(sub) + "</b></div><div><span>" + t("vat") + '</span><b>' + money(sub * VAT) + '</b></div><div class="grand"><span>' + t("total") + "</span><b>" + money(sub * (1 + VAT)) + "</b></div>";
  }

  var routes = { items: viewItems, move: viewMove, quote: viewQuote, print: viewPrint };
  function currentRoute() { var p = (location.hash || "#/items").replace(/^#\/?/, "").split("/"); return { name: routes[p[0]] ? p[0] : "items", id: p[1] || "" }; }
  function render() { var r = currentRoute(); paintChrome(r.name); document.getElementById("app").innerHTML = routes[r.name](r.id); recalc(); }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]"); if (!el) return;
    var a = el.getAttribute("data-action");
    if (a === "do-print") { window.print(); return; }
    if (a === "reset") { if (confirm(t("confirmReset"))) { state = JSON.parse(JSON.stringify(window.SEED)); save(); render(); } return; }
    if (a === "add-line") { var host = document.getElementById("qlines"); var d = document.createElement("div"); d.innerHTML = qLine(); host.insertBefore(d.firstChild, host.querySelector(".lines-add")); recalc(); return; }
    if (a === "rm-line") { var row = el.closest(".line"); var w = row.parentNode; row.remove(); if (!w.querySelector(".line")) { var d2 = document.createElement("div"); d2.innerHTML = qLine(); w.insertBefore(d2.firstChild, w.querySelector(".lines-add")); } recalc(); return; }
  });
  document.addEventListener("input", function (e) { if (e.target.closest("#qlines")) recalc(); });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "fm") {
      e.preventDefault();
      var fd = new FormData(e.target);
      var it = item(fd.get("itemId"));
      var qty = +fd.get("qty") || 0;
      if (!it || qty <= 0) { alert(t("required")); return; }
      var note = (fd.get("note") || "").toString();
      state.movements.push({ id: uid("mv"), itemId: it.id, type: fd.get("type"), qty: qty, date: fd.get("date") || todayISO(), note_ar: note, note_en: note });
      it.stock = Math.max(0, it.stock + (fd.get("type") === "in" ? qty : -qty));
      save(); render(); return;
    }
    if (e.target.id === "fq") {
      e.preventDefault();
      var fd2 = new FormData(e.target);
      var lines = Array.prototype.map.call(document.querySelectorAll("#qlines .line"), function (r) {
        return { itemId: r.querySelector('[name="item"]').value, qty: +r.querySelector('[name="qty"]').value || 0, price: +r.querySelector('[name="price"]').value || 0 };
      }).filter(function (l) { return l.qty > 0; });
      if (!lines.length) { alert(t("required")); return; }
      var nums = state.quotes.map(function (q) { return +String(q.no).replace(/\D/g, ""); });
      var no = "QT-" + (Math.max.apply(null, nums.concat([310])) + 1);
      var cust = (fd2.get("customer") || "").toString().trim();
      var q = { id: uid("q"), no: no, customer_ar: cust, customer_en: cust, phone: (fd2.get("phone") || "").toString(), date: todayISO(), items: lines };
      state.quotes.push(q); save();
      location.hash = "#/print/" + q.id; render();
      return;
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.closest("#qlines") && e.target.name === "item") {
      var it = item(e.target.value);
      if (it) { e.target.parentNode.querySelector('[name="price"]').value = it.price; recalc(); }
    }
  });
  document.getElementById("langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem(LANG_KEY, lang); render(); });
  window.addEventListener("hashchange", render);
  render();
})();
