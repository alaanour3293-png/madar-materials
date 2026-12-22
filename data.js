/* Madar building-materials store demo — seeded stock, movements and quotes. */
(function () {
  function iso(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  window.SEED = {
    store_ar: "مخازن مَدار لمواد البناء", store_en: "Madar Building Materials",
    vat: 0.14,
    items: [
      { id: "it1", name_ar: "أسمنت بورتلاندي", name_en: "Portland cement", unit_ar: "شيكارة", unit_en: "bag", price: 95, cost: 78, stock: 240, min: 50 },
      { id: "it2", name_ar: "حديد تسليح ١٢ مم", name_en: "Rebar 12mm", unit_ar: "طن", unit_en: "ton", price: 38000, cost: 34500, stock: 6, min: 3 },
      { id: "it3", name_ar: "طوب طفلي", name_en: "Clay brick", unit_ar: "ألف طوبة", unit_en: "1000 pcs", price: 2400, cost: 1980, stock: 14, min: 5 },
      { id: "it4", name_ar: "رمل", name_en: "Sand", unit_ar: "متر مكعب", unit_en: "m3", price: 180, cost: 140, stock: 40, min: 10 },
      { id: "it5", name_ar: "بلوك أسمنتي ٢٠", name_en: "Cement block 20", unit_ar: "ألف بلوكة", unit_en: "1000 pcs", price: 3200, cost: 2700, stock: 3, min: 4 },
      { id: "it6", name_ar: "سيراميك أرضيات ٦٠×٦٠", name_en: "Floor tiles 60x60", unit_ar: "متر", unit_en: "m2", price: 145, cost: 112, stock: 320, min: 80 },
      { id: "it7", name_ar: "دهان بلاستيك ٢٠ لتر", name_en: "Plastic paint 20L", unit_ar: "بستلة", unit_en: "bucket", price: 1250, cost: 980, stock: 12, min: 4 },
      { id: "it8", name_ar: "مواسير بلاستيك ٤ بوصة", name_en: "PVC pipe 4in", unit_ar: "متر", unit_en: "m", price: 38, cost: 27, stock: 150, min: 40 }
    ],
    movements: [
      { id: "mv1", itemId: "it1", type: "in", qty: 100, date: iso(-2), note_ar: "توريد من المصنع", note_en: "Factory delivery" },
      { id: "mv2", itemId: "it1", type: "out", qty: 60, date: iso(-1), note_ar: "مشروع فيلا الحصري", note_en: "El Hosary villa" },
      { id: "mv3", itemId: "it6", type: "out", qty: 80, date: iso(0), note_ar: "شقة ٣ عمارات النرجس", note_en: "Narges flat" },
      { id: "mv4", itemId: "it5", type: "out", qty: 2, date: iso(0), note_ar: "مشروع سور مدرسة", note_en: "School wall" }
    ],
    quotes: [
      {
        id: "q1", no: "QT-311", customer_ar: "مقاولات النصر", customer_en: "Al Nasr Contracting", phone: "01001112233", date: iso(-1),
        items: [{ itemId: "it1", qty: 40, price: 95 }, { itemId: "it4", qty: 6, price: 180 }]
      },
      {
        id: "q2", no: "QT-312", customer_ar: "ورشة الحاج سيد", customer_en: "Hag Sayed workshop", phone: "01223334455", date: iso(0),
        items: [{ itemId: "it2", qty: 1, price: 38000 }]
      }
    ]
  };
})();
