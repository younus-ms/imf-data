
/* ============================================================================
   Section 4 — The outside world: balance of payments and trade (34–46)
   ========================================================================== */
sec("external", "العلاقة بالخارج: ميزان المدفوعات والتجارة", "The outside world: balance of payments and trade");

ana({ sec: "external", inds: ["BOP_CAB"],
  t: ["الحساب الجاري: أحسن سنة وأسوأ سنة", "The current account: best and worst year"],
  s: ["أعلى رصيد وأقل رصيد بالدولار، وآخر سنة منشورة.", "The highest and lowest balances in dollars, and the latest published year."],
  ex: { what: ["بيدور على أعلى وأقل رصيد للحساب الجاري بالدولار في السلسلة، ويعرض آخر رقم.",
               "It finds the highest and lowest current account balance in dollars in the series and shows the latest figure."],
        ana: ["زي ما تشوف أحسن شهر وأسوأ شهر في رصيد حسابك البنكي.",
              "Like looking at the best and worst months in your bank balance."],
        why: ["الحساب الجاري بيقول هل البلد بيكسب من العالم أكتر مما بيصرف، ولا العكس.",
              "The current account says whether the country earns more from the world than it spends, or the reverse."] },
  run: function () {
    var ys = years("BOP_CAB", "EGY");
    if (ys.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var hi = null, lo = null;
    ys.forEach(function (y) { var v = val("BOP_CAB", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; if (!lo || v < lo.v) lo = { y: y, v: v }; });
    var L = latest("BOP_CAB", "EGY");
    return {
      html: figs([[t("أحسن سنة", "Best year"), fmtMoney(hi.v, false), "", P("BOP_CAB", hi.y)],
                  [t("أسوأ سنة", "Worst year"), fmtMoney(lo.v, false), "", P("BOP_CAB", lo.y)],
                  [t("آخر سنة", "Latest"), fmtMoney(L.v, false), "", P("BOP_CAB", L.y)],
                  [t("المدى", "Range"), fmtMoney(hi.v - lo.v, false), "", t("محسوب", "computed")]]),
      f: "best = max BOP_CAB(y) = " + fmt0(hi.v / 1e9, 2) + " bn (" + hi.y + ")\nworst = min BOP_CAB(y) = " + fmt0(lo.v / 1e9, 2) + " bn (" + lo.y + ")",
      as: t("بالدولار الاسمي بلا تعديل تضخم، فالمقارنة عبر العقود مش بأسعار ثابتة.",
            "In nominal dollars with no inflation adjustment, so the comparison across decades is not in constant prices."),
      cn: t("أحسن سنة للحساب الجاري كانت " + hi.y + " (" + fmtMoney(hi.v, false) + " مليار دولار) وأسوأ سنة " + lo.y + " (" + fmtMoney(lo.v, false) + " مليار). آخر رقم " + fmtMoney(L.v, false) + " مليار سنة " + L.y + ".",
            "The best current account year was " + hi.y + " (" + fmtMoney(hi.v, false) + " billion dollars) and the worst " + lo.y + " (" + fmtMoney(lo.v, false) + " billion). The latest figure is " + fmtMoney(L.v, false) + " billion in " + L.y + ".")
    };
  }});

ana({ sec: "external", inds: ["BOP_CAB", "WEO_GDP"],
  t: ["الحساب الجاري كنسبة من الناتج", "The current account as a share of GDP"],
  s: ["الرصيد بالدولار مقسوماً على الناتج بالدولار، ومتوسط خمس سنين.", "The dollar balance divided by dollar GDP, and a five-year average."],
  ex: { what: ["بيقسم رصيد الحساب الجاري بالدولار على الناتج المحلي بالدولار في نفس السنة، ويطلع النسبة.",
               "It divides the current account balance in dollars by GDP in dollars for the same year to get a ratio."],
        ana: ["زي ما تقيس فاتورة البيت بالنسبة لدخلك: نفس المبلغ بيفرق معناه لو دخلك صغير أو كبير.",
              "Like measuring a household bill against income: the same amount means different things at different incomes."],
        why: ["النسبة هي المقياس اللي بيتقارن بين الدول، والعجز فوق 4-5% من الناتج بيبقى مصدر قلق.",
              "The ratio is the comparable measure across countries, and a deficit above 4–5% of GDP becomes a worry."] },
  run: function () {
    var rows = [];
    years("BOP_CAB", "EGY").forEach(function (y) {
      var g = val("WEO_GDP", "EGY", y), c = val("BOP_CAB", "EGY", y);
      if (g && c !== null) rows.push([y, c, g, (c / g) * 100]);
    });
    if (rows.length < 5) return none("لا توجد سنوات مشتركة كافية.", "Not enough overlapping years.");
    var last = rows[rows.length - 1], last5 = rows.slice(-5), avg = mean(last5.map(function (r) { return r[3]; }));
    return {
      html: figs([[t("آخر سنة", "Latest"), fmt0(last[3], 1), "% " + t("من الناتج", "of GDP"), P("BOP_CAB", last[0]) + " ÷ " + P("WEO_GDP", last[0])],
                  [t("متوسط 5 سنوات", "5-year average"), fmt0(avg, 1), "%", last5[0][0] + "–" + last5[4][0]],
                  [t("الرصيد", "Balance"), fmtMoney(last[1], false), "", ""],
                  [t("الناتج", "GDP"), fmtMoney(last[2], false), "", ""]]) +
        tbl([t("السنة", "Year"), t("الرصيد (مليار $)", "Balance (bn $)"), t("الناتج (مليار $)", "GDP (bn $)"), t("النسبة %", "Ratio %")],
          rows.slice(-8).map(function (r) { return [String(r[0]), fmt0(r[1] / 1e9, 2), fmt0(r[2] / 1e9, 1), fmt0(r[3], 1)]; })),
      f: "ratio(y) = BOP_CAB(y) ÷ WEO_GDP(y) × 100\n" + last[0] + ": " + fmt0(last[1] / 1e9, 2) + " ÷ " + fmt0(last[2] / 1e9, 1) + " × 100 = " + fmt0(last[3], 2) + "%",
      as: t("المقام ناتج بالدولار من WEO، والبسط رصيد بالدولار من ميزان المدفوعات. التحويل بيتأثر بسعر الصرف، لأن الناتج بالدولار بيصغر لما الجنيه يضعف.",
            "The denominator is dollar GDP from WEO and the numerator a dollar balance from the balance of payments. The ratio is affected by the exchange rate, because dollar GDP shrinks when the pound weakens."),
      cn: t("الحساب الجاري " + fmt0(last[3], 1) + "% من الناتج في " + last[0] + "، ومتوسط الخمس سنوات " + fmt0(avg, 1) + "%. " + (Math.abs(avg) > 4 ? "المتوسط فوق 4%، وهو مستوى بيحتاج تمويل خارجي مستمر." : "المتوسط تحت 4% من الناتج."),
            "The current account was " + fmt0(last[3], 1) + "% of GDP in " + last[0] + ", with a five-year average of " + fmt0(avg, 1) + "%. " + (Math.abs(avg) > 4 ? "The average is above 4%, a level that needs continuous external financing." : "The average is below 4% of GDP."))
    };
  }});

ana({ sec: "external", inds: ["BOP_GOODS"],
  t: ["ميزان السلع: آخر رقم والتغير منذ 2015", "The goods balance: latest and change since 2015"],
  s: ["صافي تجارة السلع بالدولار، ومقارنته بعشر سنين سابقة.", "Net goods trade in dollars, compared with ten years earlier."],
  ex: { what: ["بياخد صافي ميزان السلع (صادرات ناقص واردات) في آخر سنة، ويقارنه بسنة 2015.",
               "It takes the net goods balance (exports minus imports) in the latest year and compares it with 2015."],
        ana: ["زي ما تقارن اللي بتبيعه واللي بتشتريه في شغلك: الفرق هو المكسب أو الخسارة.",
              "Like comparing what you sell and what you buy in your business: the difference is the gain or loss."],
        why: ["ميزان السلع هو أكبر بند في الحساب الجاري عادةً، وبيحدد حجم الضغط على العملة.",
              "The goods balance is usually the largest item in the current account and sets the pressure on the currency."] },
  run: function () {
    var L = latest("BOP_GOODS", "EGY"), a = latest("BOP_GOODS", "EGY", 2015);
    if (!L) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("آخر سنة", "Latest"), fmtMoney(L.v, false), "", P("BOP_GOODS", L.y)],
                  [t("سنة " + (a ? a.y : "—"), "Year " + (a ? a.y : "—")), a ? fmtMoney(a.v, false) : "—", "", a ? P("BOP_GOODS", a.y) : ""],
                  [t("التغير", "Change"), a ? fmtMoney(L.v - a.v, false) : "—", "", t("محسوب", "computed")],
                  [t("كأيام واردات", "In days of imports"), (function () { var m = val("ITG_M", "EGY", L.y); return m ? fmt0((Math.abs(L.v) / (m / 365)), 0) : "—"; })(), t("يوم", "days"), t("محسوب", "computed")]]),
      f: "balance = exports − imports (BOP basis)\nlatest " + fmt0(L.v / 1e9, 2) + " bn (" + L.y + ")\nchange since " + (a ? a.y : "—") + " = " + (a ? fmt0((L.v - a.v) / 1e9, 2) : "—") + " bn",
      as: t("ميزان السلع في ميزان المدفوعات مش مطابق تماماً لفرق الصادرات والواردات الجمركي (FOB مقابل CIF)؛ الفرق موضّح في التحليل 46.",
            "The balance-of-payments goods balance is not identical to the customs trade gap (FOB versus CIF); the difference is shown in analysis 46."),
      cn: t("ميزان السلع " + fmtMoney(L.v, false) + " مليار دولار في " + L.y + (a ? "، بتغير " + fmtMoney(L.v - a.v, false) + " مليار عن " + a.y : "") + ". العجز في السلع هو البند اللي بيعوّضه جزء كبير من الخدمات والتحويلات.",
            "The goods balance was " + fmtMoney(L.v, false) + " billion dollars in " + L.y + (a ? ", a change of " + fmtMoney(L.v - a.v, false) + " billion since " + a.y : "") + ". The goods deficit is the item that services and transfers partly offset.")
    };
  }});

ana({ sec: "external", inds: ["BOP_SERV", "BOP_GOODS"],
  t: ["الخدمات بتغطي كام من عجز السلع؟", "How much of the goods deficit do services cover?"],
  s: ["نسبة فائض الخدمات إلى عجز السلع في آخر سنة.", "The services surplus as a share of the goods deficit in the latest year."],
  ex: { what: ["بيقسم فائض الخدمات على قيمة عجز السلع في نفس السنة، ويطلع النسبة.",
               "It divides the services surplus by the size of the goods deficit in the same year."],
        ana: ["زي ما تعوّض خسارة في تجارة بمكسب في خدمة تانية في نفس الشهر.",
              "Like covering a loss in one line of business with a gain in another in the same month."],
        why: ["قناة السويس والسياحة والنقل هي اللي بتخفف عجز السلع في مصر، ورقم التغطية بيقول قد إيه.",
              "The Suez Canal, tourism and transport are what soften Egypt's goods deficit, and the cover ratio says by how much."] },
  run: function () {
    var L = latest("BOP_SERV", "EGY"), g = L ? val("BOP_GOODS", "EGY", L.y) : null;
    if (!L || g === null) return none("لا توجد سنة مشتركة.", "No shared year.");
    var cover = g < 0 ? (L.v / Math.abs(g)) * 100 : null;
    return {
      html: figs([[t("فائض الخدمات", "Services surplus"), fmtMoney(L.v, false), "", P("BOP_SERV", L.y)],
                  [t("عجز السلع", "Goods deficit"), fmtMoney(g, false), "", P("BOP_GOODS", L.y)],
                  [t("نسبة التغطية", "Cover ratio"), cover === null ? "—" : fmt0(cover, 0), "%", t("محسوب", "computed")],
                  [t("الباقي", "Remainder"), fmtMoney(L.v + g, false), "", t("محسوب", "computed")]]),
      f: "cover = services ÷ |goods deficit| × 100 = " + fmt0(L.v / 1e9, 2) + " ÷ " + fmt0(Math.abs(g) / 1e9, 2) + " × 100 = " + (cover === null ? "—" : fmt0(cover, 1)) + "%",
      as: t("الاتنين من ميزان المدفوعات لنفس السنة، فالمقارنة داخل نفس الإطار المحاسبي.",
            "Both come from the balance of payments for the same year, so the comparison stays inside one accounting framework."),
      cn: t("الخدمات غطّت " + (cover === null ? "—" : fmt0(cover, 0) + "%") + " من عجز السلع في " + L.y + "، والباقي (" + fmtMoney(L.v + g, false) + " مليار دولار) بيتغطى من التحويلات والدخل أو من التمويل الخارجي.",
            "Services covered " + (cover === null ? "—" : fmt0(cover, 0) + "%") + " of the goods deficit in " + L.y + ", and the remainder (" + fmtMoney(L.v + g, false) + " billion dollars) is covered by transfers and income or by external financing.")
    };
  }});

ana({ sec: "external", inds: ["BOP_REMIT", "WEO_GDP"],
  t: ["التحويلات الشخصية: حجمها وأهميتها", "Personal transfers: size and weight"],
  s: ["آخر رقم، وأعلى سنة، ونسبتها من الناتج.", "The latest figure, the peak year, and the share of GDP."],
  ex: { what: ["بيعرض آخر قيمة للتحويلات الشخصية بالدولار، وأعلى قيمة، ونسبتها من الناتج.",
               "It shows the latest personal transfers in dollars, the highest value, and the share of GDP."],
        ana: ["زي ما تقيس فلوس المصريين في الخليج اللي بترجع للبيت كل شهر: مش تصدير، لكنها بتدخل عملة صعبة.",
              "Like measuring the money Egyptians abroad send home each month: not an export, but it brings in hard currency."],
        why: ["التحويلات بند مستقر نسبياً وبيغطي جزء من العجز، وأي تغير فيه بيظهر بسرعة في سعر الصرف.",
              "Remittances are a relatively stable item that covers part of the deficit, and a change shows quickly in the exchange rate."] },
  run: function () {
    var L = latest("BOP_REMIT", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var hi = null;
    years("BOP_REMIT", "EGY").forEach(function (y) { var v = val("BOP_REMIT", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var g = val("WEO_GDP", "EGY", L.y);
    return {
      html: figs([[t("آخر سنة", "Latest"), fmtMoney(L.v, false), "", P("BOP_REMIT", L.y)],
                  [t("أعلى سنة", "Peak year"), fmtMoney(hi.v, false), "", P("BOP_REMIT", hi.y)],
                  [t("من الناتج", "Of GDP"), g ? fmt0((L.v / g) * 100, 1) : "—", "%", g ? P("WEO_GDP", L.y) : ""],
                  [t("من الصادرات", "Of exports"), (function () { var x = val("ITG_X", "EGY", L.y); return x ? fmt0((L.v / x) * 100, 0) : "—"; })(), "%", t("محسوب", "computed")]]),
      f: "share of GDP = BOP_REMIT(y) ÷ WEO_GDP(y) × 100 = " + (g ? fmt0((L.v / g) * 100, 2) : "—") + "%\nshare of exports = BOP_REMIT(y) ÷ ITG_X(y) × 100",
      as: t("التحويلات الشخصية هي تعريف ميزان المدفوعات (D752)، مش كل الدخل الثانوي؛ في مصر هي أهم بند في الدخل الثانوي.",
            "Personal transfers are the balance-of-payments definition (D752), not all secondary income; in Egypt they are the largest secondary-income item."),
      cn: t("التحويلات الشخصية " + fmtMoney(L.v, false) + " مليار دولار في " + L.y + "، أي " + (g ? fmt0((L.v / g) * 100, 1) + "% من الناتج" : "—") + ". البند ده أكبر من أي مصدر تصديري واحد في الغالب، وبيتأثر بأسعار الفايدة وسعر الصرف في بلد الإقامة.",
            "Personal transfers were " + fmtMoney(L.v, false) + " billion dollars in " + L.y + ", or " + (g ? fmt0((L.v / g) * 100, 1) + "% of GDP" : "—") + ". That is usually larger than any single export line and is sensitive to interest rates and exchange rates where the senders live.")
    };
  }});

ana({ sec: "external", inds: ["BOP_REMIT", "BOP_GOODS"],
  t: ["التحويلات بتغطي كام من عجز السلع؟", "How much of the goods deficit do remittances cover?"],
  s: ["نسبة التحويلات الشخصية إلى عجز السلع في آخر سنة.", "Personal transfers as a share of the goods deficit in the latest year."],
  ex: { what: ["بيقسم التحويلات الشخصية على قيمة عجز السلع في نفس السنة.",
               "It divides personal transfers by the size of the goods deficit in the same year."],
        ana: ["زي ما تقيس نسبة ما يرسله أفراد الأسرة بالخارج لما ينقص في ميزانية البيت.",
              "Like measuring how much of a household shortfall family members abroad send back."],
        why: ["الرقم بيقول قد إيه الاقتصاد معتمد على تحويلات الأفراد لتغطية فاتورة الاستيراد.",
              "The number says how far the economy relies on individual transfers to cover the import bill."] },
  run: function () {
    var L = latest("BOP_REMIT", "EGY"), g = L ? val("BOP_GOODS", "EGY", L.y) : null;
    if (!L || g === null || g >= 0) return none("لا يوجد عجز سلع في آخر سنة مشتركة.", "No goods deficit in the latest shared year.");
    return {
      html: figs([[t("التحويلات", "Remittances"), fmtMoney(L.v, false), "", P("BOP_REMIT", L.y)],
                  [t("عجز السلع", "Goods deficit"), fmtMoney(g, false), "", P("BOP_GOODS", L.y)],
                  [t("نسبة التغطية", "Cover"), fmt0((L.v / Math.abs(g)) * 100, 0), "%", t("محسوب", "computed")],
                  [t("غير مغطى", "Uncovered"), fmtMoney(g + L.v, false), "", t("محسوب", "computed")]]),
      f: "cover = BOP_REMIT ÷ |BOP_GOODS| × 100 = " + fmt0(L.v / 1e9, 2) + " ÷ " + fmt0(Math.abs(g) / 1e9, 2) + " × 100 = " + fmt0((L.v / Math.abs(g)) * 100, 1) + "%",
      as: t("المقارنة بين بندين من نفس إطار ميزان المدفوعات، ومش بين التحويلات وكل الواردات.",
            "The comparison is between two items of the same balance-of-payments framework, not between remittances and all imports."),
      cn: t("التحويلات غطّت " + fmt0((L.v / Math.abs(g)) * 100, 0) + "% من عجز السلع في " + L.y + ". " + ((L.v / Math.abs(g)) > 0.8 ? "ده يعني إن سوق الصرف حساس جداً لأي تغير في التحويلات." : "الجزء الأكبر من العجز بيتغطى من بنود تانية."),
            "Remittances covered " + fmt0((L.v / Math.abs(g)) * 100, 0) + "% of the goods deficit in " + L.y + ". " + ((L.v / Math.abs(g)) > 0.8 ? "That makes the exchange market very sensitive to any change in remittances." : "Most of the deficit is covered by other items."))
    };
  }});

ana({ sec: "external", inds: ["BOP_FDI", "WEO_GDP"],
  t: ["الاستثمار الأجنبي المباشر: الحجم والدور", "Foreign direct investment: size and role"],
  s: ["صافي التدفق الداخل، ونسبته من الناتج، وأعلى سنة.", "Net inflows, their share of GDP, and the peak year."],
  ex: { what: ["بيعرض صافي تدفق الاستثمار الأجنبي المباشر بالدولار، ونسبته من الناتج، وأعلى سنة.",
               "It shows net FDI inflows in dollars, their share of GDP, and the peak year."],
        ana: ["زي ما تفرّق بين فلوس جار بيشتري شقة ليسكنها وفلوس مستثمر بيشتريها ليبيعها بعد سنة: الأول استثمار مباشر، التاني محفظة.",
              "Like telling apart a neighbour buying a flat to live in from an investor buying it to resell next year: the first is direct investment, the second portfolio."],
        why: ["الاستثمار المباشر تمويل مستقر نسبياً ومش بيرجع بسرعة، فبيقلل هشاشة التمويل الخارجي.",
              "Direct investment is relatively stable financing that does not leave quickly, so it reduces external-financing fragility."] },
  run: function () {
    var L = latest("BOP_FDI", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var hi = null;
    years("BOP_FDI", "EGY").forEach(function (y) { var v = val("BOP_FDI", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var g = val("WEO_GDP", "EGY", L.y), ca = val("BOP_CAB", "EGY", L.y);
    return {
      html: figs([[t("آخر سنة", "Latest"), fmtMoney(L.v, false), "", P("BOP_FDI", L.y)],
                  [t("أعلى سنة", "Peak"), fmtMoney(hi.v, false), "", P("BOP_FDI", hi.y)],
                  [t("من الناتج", "Of GDP"), g ? fmt0((L.v / g) * 100, 1) : "—", "%", g ? P("WEO_GDP", L.y) : ""],
                  [t("من عجز الحساب الجاري", "Of the CA deficit"), (ca !== null && ca < 0) ? fmt0((L.v / Math.abs(ca)) * 100, 0) : "—", "%", ca !== null ? t("محسوب", "computed") : ""]]),
      f: "share of GDP = FDI ÷ GDP × 100\nshare of CA deficit = FDI ÷ |BOP_CAB| × 100 = " + ((ca !== null && ca < 0) ? fmt0((L.v / Math.abs(ca)) * 100, 1) : "—") + "%",
      as: t("التدفق مأخوذ من جانب الالتزامات في ميزان المدفوعات، وهو ما يُسمى عادةً التدفق الداخل. مش صافي تراكم الأصول بالخارج.",
            "The flow is taken from the liabilities side of the balance of payments, which is normally called inward FDI. It is not the net accumulation of assets abroad."),
      cn: t("الاستثمار الأجنبي المباشر " + fmtMoney(L.v, false) + " مليار دولار في " + L.y + (ca !== null && ca < 0 ? "، أي " + fmt0((L.v / Math.abs(ca)) * 100, 0) + "% من عجز الحساب الجاري." : ".") + " الجزء المتبقي لازم يتغطى من ديون أو احتياطيات.",
            "Foreign direct investment was " + fmtMoney(L.v, false) + " billion dollars in " + L.y + (ca !== null && ca < 0 ? ", or " + fmt0((L.v / Math.abs(ca)) * 100, 0) + "% of the current account deficit." : ".") + " The rest has to be covered by debt or reserves.")
    };
  }});

ana({ sec: "external", inds: ["BOP_FDI", "BOP_REMIT", "BOP_CAB"],
  t: ["التمويل المستقر مقابل عجز الحساب الجاري", "Stable financing against the current account gap"],
  s: ["التحويلات والاستثمار المباشر معاً مقابل عجز الحساب الجاري.", "Remittances plus direct investment against the current account deficit."],
  ex: { what: ["بيجمع التحويلات الشخصية وصافي الاستثمار المباشر، ويقارنهم بعجز الحساب الجاري في نفس السنة.",
               "It adds personal transfers and net direct investment and compares the total with the current account deficit in the same year."],
        ana: ["زي ما تجمع الدخل الثابت (مرتب وحوالات) وتقارنه بالمصروف: لو غطّاه، محتاجش تقترض.",
              "Like adding steady income (salary and transfers) and comparing it with spending: if it covers the gap, you do not need to borrow."],
        why: ["الفرق بين البندين المستقرين والعجز بيقول قد إيه البلد محتاج تمويل بالدين أو بالاحتياطي.",
              "The gap between the stable items and the deficit says how much the country needs in debt or reserves."] },
  run: function () {
    var L = latest("BOP_CAB", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var r = val("BOP_REMIT", "EGY", L.y), f = val("BOP_FDI", "EGY", L.y);
    if (r === null || f === null) return none("لا توجد بيانات لنفس السنة.", "No data for the same year.");
    var need = L.v < 0 ? Math.abs(L.v) : 0, cover = need ? ((r + f) / need) * 100 : null;
    return {
      html: figs([[t("عجز الحساب الجاري", "CA deficit"), fmtMoney(need, false), "", P("BOP_CAB", L.y)],
                  [t("التحويلات + الاستثمار المباشر", "Remittances + FDI"), fmtMoney(r + f, false), "", P("BOP_REMIT", L.y) + " + " + P("BOP_FDI", L.y)],
                  [t("نسبة التغطية", "Cover"), cover === null ? "—" : fmt0(cover, 0), "%", t("محسوب", "computed")],
                  [t("الفجوة", "Gap"), fmtMoney(need - (r + f), false), "", t("تمويل بالدين أو الاحتياطي", "debt or reserves")]]),
      f: "cover = (remittances + FDI) ÷ |CA deficit| × 100 = (" + fmt0(r / 1e9, 2) + " + " + fmt0(f / 1e9, 2) + ") ÷ " + fmt0(need / 1e9, 2) + " × 100 = " + (cover === null ? "—" : fmt0(cover, 1)) + "%",
      as: t("التحويلات بند في الحساب الجاري نفسه، فالجمع هنا بيقيس تغطية البنود التانية للعجز وليس تمويله؛ الجزء اللي بيتغطى فعلاً بالتمويل هو الفجوة.",
            "Remittances are themselves a current-account item, so adding them here measures how far other items cover the deficit rather than how it is financed; what is actually financed is the gap."),
      cn: t("في " + L.y + " التحويلات والاستثمار المباشر مع بعض " + fmtMoney(r + f, false) + " مليار دولار مقابل عجز " + fmtMoney(need, false) + " مليار، فالفجوة " + fmtMoney(need - (r + f), false) + " مليار. الفجوة دي هي اللي بتتحول لدين خارجي أو سحب من الاحتياطي.",
            "In " + L.y + " remittances and direct investment together were " + fmtMoney(r + f, false) + " billion dollars against a deficit of " + fmtMoney(need, false) + " billion, leaving a gap of " + fmtMoney(need - (r + f), false) + " billion. That gap is what turns into external debt or a drawdown of reserves.")
    };
  }});

ana({ sec: "external", inds: ["ITG_X", "ITG_M"],
  t: ["الصادرات مقابل الواردات: عشر سنين", "Exports against imports: ten years"],
  s: ["نمو الصادرات والواردات، ونسبة الصادرات للواردات.", "Export and import growth, and the export-to-import ratio."],
  ex: { what: ["بيقارن قيمة الصادرات والواردات في آخر سنة مقاسة، ويحسب نمو كل واحد منذ عشر سنين، ونسبة تغطية الصادرات للواردات.",
               "It compares exports and imports in the latest year, computes each one's growth since ten years earlier, and the ratio of exports to imports."],
        ana: ["زي ما تقارن اللي بتبيعه واللي بتشتريه في دكان: لو اللي بتشتريه أكبر، الفرق لازم يتغطى من حتة تانية.",
              "Like comparing what you sell and buy in a shop: if purchases are larger, the gap must be covered elsewhere."],
        why: ["نسبة التغطية هي أبسط مقياس لتوازن التجارة، ونمو الصادرات بسرعة بيقلل الاعتماد على التمويل الخارجي.",
              "The cover ratio is the simplest trade-balance measure, and faster export growth reduces reliance on external financing."] },
  run: function () {
    var L = latest("ITG_M", "EGY"), xL = L ? val("ITG_X", "EGY", L.y) : null;
    if (!L || xL === null) return none("لا توجد بيانات.", "No data.");
    var m0 = latest("ITG_M", "EGY", L.y - 10), x0 = m0 ? val("ITG_X", "EGY", m0.y) : null;
    return {
      html: figs([[t("صادرات " + L.y, "Exports " + L.y), fmtMoney(xL, false), "", P("ITG_X", L.y)],
                  [t("واردات " + L.y, "Imports " + L.y), fmtMoney(L.v, false), "", P("ITG_M", L.y)],
                  [t("تغطية الصادرات", "Export cover"), fmt0((xL / L.v) * 100, 0), "%", t("محسوب", "computed")],
                  [t("نمو الصادرات 10 سنين", "Export growth 10y"), x0 ? sgn((xL / x0 - 1) * 100, 0) : "—", "%", x0 ? m0.y + "→" + L.y : ""]]) +
        (m0 ? figs([[t("نمو الواردات 10 سنين", "Import growth 10y"), sgn((L.v / m0.v - 1) * 100, 0), "%", m0.y + "→" + L.y]]) : ""),
      f: "export cover = ITG_X ÷ ITG_M × 100 = " + fmt0(xL / 1e9, 2) + " ÷ " + fmt0(L.v / 1e9, 2) + " × 100 = " + fmt0((xL / L.v) * 100, 1) + "%\ngrowth = value(" + L.y + ") ÷ value(" + (m0 ? m0.y : "—") + ") − 1",
      as: t("الواردات CIF والصادرات FOB، فالفرق بينهم مش مطابق تماماً لميزان السلع في ميزان المدفوعات.",
            "Imports are CIF and exports FOB, so their difference is not exactly the balance-of-payments goods balance."),
      cn: t("الصادرات تغطي " + fmt0((xL / L.v) * 100, 0) + "% من الواردات في " + L.y + ". " + (m0 ? "في عشر سنين الصادرات نمت " + sgn((xL / x0 - 1) * 100, 0) + "% والواردات " + sgn((L.v / m0.v - 1) * 100, 0) + "%." : "") + " الفرق بين المعدلين هو اللي بيحدد مسار العجز التجاري.",
            "Exports covered " + fmt0((xL / L.v) * 100, 0) + "% of imports in " + L.y + ". " + (m0 ? "Over ten years exports grew " + sgn((xL / x0 - 1) * 100, 0) + "% and imports " + sgn((L.v / m0.v - 1) * 100, 0) + "%." : "") + " The gap between those rates sets the trade deficit's path.")
    };
  }});

ana({ sec: "external", inds: ["ITG_X", "ITG_M", "WEO_GDP"],
  t: ["الانفتاح التجاري: التجارة كنسبة من الناتج", "Trade openness: trade as a share of GDP"],
  s: ["مجموع الصادرات والواردات مقسوماً على الناتج، ومقارنته بعشر سنين سابقة.", "Exports plus imports divided by GDP, compared with ten years earlier."],
  ex: { what: ["بيجمع الصادرات والواردات ويقسمهم على الناتج بالدولار في نفس السنة.",
               "It adds exports and imports and divides by dollar GDP in the same year."],
        ana: ["زي ما تقيس قد إيه شغلك بيعتمد على ناس برّه: نسبة التعاملات الخارجية من إجمالي النشاط.",
              "Like measuring how much your business depends on outsiders: external dealings as a share of total activity."],
        why: ["الانفتاح بيعني حساسية أكبر لتغير أسعار العالم وسعر الصرف، وفي نفس الوقت فرص أكبر.",
              "Openness means more sensitivity to world prices and the exchange rate, and also more opportunity."] },
  run: function () {
    var L = latest("ITG_M", "EGY"), x = L ? val("ITG_X", "EGY", L.y) : null, g = L ? val("WEO_GDP", "EGY", L.y) : null;
    if (!L || x === null || !g) return none("لا توجد سنة مشتركة.", "No shared year.");
    var now = ((x + L.v) / g) * 100;
    var m0 = latest("ITG_M", "EGY", L.y - 10), x0 = m0 ? val("ITG_X", "EGY", m0.y) : null, g0 = m0 ? val("WEO_GDP", "EGY", m0.y) : null;
    var then = (m0 && x0 !== null && g0) ? ((x0 + m0.v) / g0) * 100 : null;
    return {
      html: figs([[t("آخر سنة", "Latest"), fmt0(now, 1), "% " + t("من الناتج", "of GDP"), String(L.y)],
                  [t("قبل عشر سنين", "Ten years earlier"), then === null ? "—" : fmt0(then, 1), "%", m0 ? String(m0.y) : "—"],
                  [t("التغير", "Change"), then === null ? "—" : sgn(now - then, 1), t("نقطة", "pp"), t("محسوب", "computed")]]),
      f: "openness(y) = (exports(y) + imports(y)) ÷ GDP(y) × 100\n" + L.y + ": (" + fmt0(x / 1e9, 1) + " + " + fmt0(L.v / 1e9, 1) + ") ÷ " + fmt0(g / 1e9, 1) + " × 100 = " + fmt0(now, 1) + "%",
      as: t("الصادرات والواردات سلع فقط (مش خدمات)، والناتج بالدولار؛ فالنسبة أقل من مقياس الانفتاح اللي بيشمل الخدمات.",
            "Exports and imports are goods only (not services) and GDP is in dollars, so the ratio is lower than an openness measure that includes services."),
      cn: t("التجارة السلعية تساوي " + fmt0(now, 1) + "% من الناتج في " + L.y + (then === null ? "." : " مقابل " + fmt0(then, 1) + "% قبل عشر سنين.") + " الرقم بيقول حجم التعرض للعالم، ومش بيقول إن الانفتاح أحسن أو أسوأ.",
            "Goods trade equals " + fmt0(now, 1) + "% of GDP in " + L.y + (then === null ? "." : " against " + fmt0(then, 1) + "% ten years earlier.") + " The figure shows exposure to the world, not whether openness is better or worse.")
    };
  }});

ana({ sec: "external", inds: ["BOP_CAB", "WEO_GDP"],
  t: ["سنين العجز الكبير في الحساب الجاري", "Years with a large current account deficit"],
  s: ["عدد السنوات اللي تعدّى فيها العجز 5% من الناتج.", "The number of years the deficit exceeded 5% of GDP."],
  ex: { what: ["لكل سنة، بيحسب نسبة العجز من الناتج، ويعدّ السنوات اللي تعدّت 5%.",
               "For each year it computes the deficit as a share of GDP and counts the years above 5%."],
        ana: ["زي ما تعدّ الشهور اللي اضطريت فيها تقترض من برّه عشان تغطي مصاريفك.",
              "Like counting the months you had to borrow from outside to cover your spending."],
        why: ["العجز الكبير المتكرر معناه اعتماد مستمر على التمويل الخارجي، وسعر الصرف هو أول اللي بيتأثر.",
              "A large, repeated deficit means continuous reliance on external financing, and the exchange rate is the first to feel it."] },
  run: function () {
    var rows = [];
    years("BOP_CAB", "EGY").forEach(function (y) {
      var g = val("WEO_GDP", "EGY", y), c = val("BOP_CAB", "EGY", y);
      if (g && c !== null) rows.push({ y: y, r: (c / g) * 100 });
    });
    var big = rows.filter(function (r) { return r.r < -5; });
    if (!rows.length) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("سنوات فوق 5%", "Years above 5%"), String(big.length), t("من " + rows.length + " سنة", "of " + rows.length + " years"), big.map(function (r) { return r.y; }).join(", ") || "—"],
                  [t("أعمق سنة", "Deepest year"), fmt0(Math.min.apply(null, rows.map(function (r) { return r.r; })), 1), "%", String(rows.filter(function (r) { return r.r === Math.min.apply(null, rows.map(function (x) { return x.r; })); })[0].y)]]),
      f: "ratio(y) = BOP_CAB(y) ÷ WEO_GDP(y) × 100\ncount(ratio < −5) = " + big.length + " of " + rows.length,
      as: t("الحد 5% اختيار هذا التحليل. النسبة بتتأثر بسعر الصرف لأن الناتج بالدولار.",
            "The 5% line is this analysis's choice. The ratio is affected by the exchange rate because GDP is in dollars."),
      cn: t("العجز تعدّى 5% من الناتج في " + big.length + " سنة من " + rows.length + ". " + (big.length > rows.length * 0.4 ? "ده نمط هيكلي مش حادثة، ومعناه إن التمويل الخارجي جزء دائم من المعادلة." : "ده حدث في أقل من نصف السنوات."),
            "The deficit exceeded 5% of GDP in " + big.length + " of " + rows.length + " years. " + (big.length > rows.length * 0.4 ? "That is a structural pattern rather than an event, meaning external financing is a permanent part of the equation." : "That happened in fewer than half the years."))
    };
  }});

ana({ sec: "external", inds: ["BOP_CAB", "WEO_CA"],
  t: ["ميزان المدفوعات مقابل WEO: نفس الحساب الجاري؟", "BOP against WEO: the same current account?"],
  s: ["مقارنة نسبتين لنفس المفهوم من مجموعتين، وأكبر فرق بينهما.", "Comparing two ratios for the same concept from two datasets, and the largest gap."],
  ex: { what: ["بيحسب نسبة الحساب الجاري من الناتج من ميزان المدفوعات ومن WEO، ويقارن.",
               "It computes the current account share of GDP from the balance of payments and from WEO, and compares them."],
        ana: ["زي ما تقارن تقرير البنك بتقريرك الشخصي عن نفس الشهر: لو مختلفين، فيه بند أو توقيت مختلف.",
              "Like comparing the bank's statement with your own record of the same month: if they differ, an item or timing differs."],
        why: ["الفرق بيكشف إن فيه تحديثات أو تعريفات مختلفة، وهو مهم قبل الاستشهاد بأي رقم.",
              "The gap reveals different vintages or definitions, which matters before quoting either number."] },
  run: function () {
    var rows = [];
    years("BOP_CAB", "EGY").forEach(function (y) {
      var g = val("WEO_GDP", "EGY", y), c = val("BOP_CAB", "EGY", y), w = val("WEO_CA", "EGY", y);
      if (g && c !== null && w !== null) rows.push([y, (c / g) * 100, w, (c / g) * 100 - w]);
    });
    if (rows.length < 3) return none("لا توجد سنوات مشتركة كافية.", "Not enough overlapping years.");
    var last = rows[rows.length - 1], maxd = null;
    rows.forEach(function (r) { if (!maxd || Math.abs(r[3]) > Math.abs(maxd[3])) maxd = r; });
    return {
      html: figs([[t("آخر سنة", "Latest"), String(last[0]), "", ""],
                  [t("من ميزان المدفوعات", "From BOP"), fmt0(last[1], 1), "%", t("محسوب من BOP_CAB ÷ WEO_GDP", "computed from BOP_CAB ÷ WEO_GDP")],
                  [t("من WEO", "From WEO"), fmt0(last[2], 1), "%", P("WEO_CA", last[0])],
                  [t("أكبر فرق", "Largest gap"), sgn(maxd[3], 1), t("نقطة", "pp"), t("سنة ", "year ") + maxd[0]]]) +
        tbl([t("السنة", "Year"), t("BOP %", "BOP %"), t("WEO %", "WEO %"), t("الفرق", "Gap")],
          rows.slice(-8).map(function (r) { return [String(r[0]), fmt0(r[1], 1), fmt0(r[2], 1), sgn(r[3], 1)]; })),
      f: "bop_ratio(y) = BOP_CAB(y) ÷ WEO_GDP(y) × 100\ngap(y) = bop_ratio(y) − WEO_CA(y)",
      as: t("نسبة ميزان المدفوعات محسوبة هنا من رقمين، أما WEO_CA فنسبة منشورة. أي اختلاف في الناتج المستخدم أو في تحديث البيانات بيظهر في الفرق.",
            "The BOP ratio is computed here from two figures, while WEO_CA is a published ratio. Any difference in the GDP used or in data vintage shows up in the gap."),
      cn: t("في " + last[0] + " الفرق " + sgn(last[3], 1) + " نقطة، وأكبر فرق في السلسلة " + sgn(maxd[3], 1) + " نقطة سنة " + maxd[0] + ". الفرق عادةً صغير، والاتنين بيوصفوا نفس الظاهرة.",
            "In " + last[0] + " the gap is " + sgn(last[3], 1) + " points, and the largest in the series is " + sgn(maxd[3], 1) + " points in " + maxd[0] + ". The gap is usually small, and both describe the same phenomenon.")
    };
  }});

ana({ sec: "external", inds: ["BOP_GOODS", "ITG_X", "ITG_M"],
  t: ["ميزان السلع: ميزان المدفوعات مقابل بيانات التجارة", "Goods balance: BOP against trade statistics"],
  s: ["الفرق بين رصيد السلع في ميزان المدفوعات وفرق الصادرات والواردات.", "The gap between the BOP goods balance and the customs export-import difference."],
  ex: { what: ["بيحسب الصادرات ناقص الواردات من إحصاءات التجارة، ويقارنها بميزان السلع المنشور في ميزان المدفوعات.",
               "It computes exports minus imports from the trade statistics and compares that with the goods balance published in the balance of payments."],
        ana: ["زي ما تقارن وزن الشحنة في بوليصة الشحن بوزنها على الميزان في المخزن: الفرق طبيعي وله سبب معروف.",
              "Like comparing a shipment's declared weight with the warehouse scale: a difference is normal and has a known cause."],
        why: ["الفرق بيرجع أساساً إلى أن الواردات مسجلة CIF والصادرات FOB، وأيضاً إلى التوقيت والتغطية.",
              "The gap comes mainly from imports being recorded CIF and exports FOB, and also from timing and coverage."] },
  run: function () {
    var L = latest("BOP_GOODS", "EGY"), x = L ? val("ITG_X", "EGY", L.y) : null, m = L ? val("ITG_M", "EGY", L.y) : null;
    if (!L || x === null || m === null) return none("لا توجد سنة مشتركة.", "No shared year.");
    var trade = x - m, diff = L.v - trade;
    return {
      html: figs([[t("ميزان المدفوعات", "Balance of payments"), fmtMoney(L.v, false), "", P("BOP_GOODS", L.y)],
                  [t("صادرات − واردات", "Exports − imports"), fmtMoney(trade, false), "", P("ITG_X", L.y) + " − " + P("ITG_M", L.y)],
                  [t("الفرق", "Gap"), fmtMoney(diff, false), "", t("محسوب", "computed")],
                  [t("الفرق كنسبة", "Gap as a share"), fmt0((Math.abs(diff) / Math.abs(L.v)) * 100, 0), "%", t("من الرصيد", "of the balance")]]),
      f: "trade balance = exports − imports = " + fmt0(trade / 1e9, 2) + " bn\ngap = BOP goods − trade balance = " + fmt0(diff / 1e9, 2) + " bn",
      as: t("الفرق متوقع: الواردات في إحصاءات التجارة CIF (شاملة الشحن والتأمين) وفي ميزان المدفوعات البضاعة بتتسجل على أساس FOB، والشحن بيتسجل في الخدمات.",
            "The gap is expected: imports in trade statistics are CIF (freight and insurance included) while the balance of payments records goods on an FOB basis, with freight recorded in services."),
      cn: t("الفرق " + fmtMoney(diff, false) + " مليار دولار في " + L.y + "، وأغلب تفسيره فرق CIF/FOB. الرقم ده مش خطأ في أي من المصدرين، لكنه بيشرح ليه أرقام التجارة في الأخبار بتختلف عن أرقام ميزان المدفوعات.",
            "The gap is " + fmtMoney(diff, false) + " billion dollars in " + L.y + ", mostly explained by the CIF/FOB difference. It is not an error in either source, but it explains why trade figures in the news differ from balance-of-payments figures.")
    };
  }});
