
/* ============================================================================
   Section 4, continued — the external position (84–90)
   ========================================================================== */

ana({ sec: "external", inds: ["BOP_REMIT", "BOP_SERV", "BOP_FDI", "ITG_X"],
  t: ["تركّز مصادر النقد الأجنبي", "Concentration of foreign-exchange sources"],
  s: ["نصيب كل مصدر من أربعة مصادر، وعدد المصادر الفعلي، ومقارنة 2015 بالآن.", "Each of four sources' share, the effective number of sources, and 2015 against now."],
  ex: { what: ["بيجمع أربعة مصادر داخلة للعملة الصعبة (تحويلات، خدمات، استثمار أجنبي، صادرات سلع)، ويحسب نصيب كل واحد، ومؤشر تركّز من المربعات، ويحوّله لعدد مصادر فعلي.",
               "It adds four sources of hard currency (remittances, services, foreign investment, goods exports), computes each one's share, a sum-of-squares concentration index, and converts it into an effective number of sources."],
        ana: ["زي ما تحسب نسبة دخلك من شغل واحد مقابل شغل تاني: لو أغلب دخلك من مصدر واحد، بقيت معتمد عليه.",
              "Like working out what share of your income comes from one job against another: if most of it is from one source, you depend on it."],
        why: ["الاعتماد على مصدر واحد معناه إن أي صدمة فيه بتتحول لأزمة عملة، بينما التوزيع بيمتص الصدمة.",
              "Dependence on one source means a shock there becomes a currency crisis, while a spread absorbs the shock."] },
  run: function () {
    function mix(y) {
      var rm = val("BOP_REMIT", "EGY", y), sv = val("BOP_SERV", "EGY", y), fd = val("BOP_FDI", "EGY", y), ex = val("ITG_X", "EGY", y);
      if (rm === null || sv === null || fd === null || ex === null) return null;
      var parts = [{ k: t("التحويلات", "Remittances"), v: Math.max(0, rm) },
                   { k: t("الخدمات", "Services"), v: Math.max(0, sv) },
                   { k: t("الاستثمار الأجنبي", "Foreign investment"), v: Math.max(0, fd) },
                   { k: t("الصادرات السلعية", "Goods exports"), v: Math.max(0, ex) }];
      var tot = parts.reduce(function (s, p) { return s + p.v; }, 0);
      parts.forEach(function (p) { p.s = (p.v / tot) * 100; });
      parts.sort(function (a, b) { return b.s - a.s; });
      var h = hhi(parts.map(function (p) { return p.s / 100; }));
      return { parts: parts, tot: tot, hhi: h, eff: 1 / h };
    }
    var a = mix(2015), b = mix(2025) || mix(2024);
    if (!a || !b) return none("لا توجد بيانات كافية.", "Not enough data.");
    var yb = val("BOP_REMIT", "EGY", 2025) !== null ? 2025 : 2024;
    return {
      html: figs([[t("أكبر مصدر " + yb, "Largest source " + yb), esc(b.parts[0].k), fmt0(b.parts[0].s, 0) + "%", bn(b.parts[0].v) + " " + t("دولار", "USD")],
                  [t("المصادر الفعلية " + yb, "Effective sources " + yb), fmt0(b.eff, 2), t("من 4", "of 4"), "HHI " + fmt0(b.hhi, 3)],
                  [t("المصادر الفعلية 2015", "Effective sources 2015"), fmt0(a.eff, 2), t("من 4", "of 4"), "HHI " + fmt0(a.hhi, 3)],
                  [t("الإجمالي " + yb, "Total " + yb), bn(b.tot), t("دولار", "USD"), t("مقابل " + bn(a.tot) + " في 2015", "against " + bn(a.tot) + " in 2015")]]) +
        tbl([t("المصدر", "Source"), t("2015", "2015"), t(yb + "", yb + ""), t("التغير بالنقاط", "Change in points")],
          b.parts.map(function (p) {
            var old = a.parts.filter(function (q) { return q.k === p.k; })[0];
            return [p.k, old ? fmt0(old.s, 0) + "%" : "—", fmt0(p.s, 0) + "%", old ? sgn(p.s - old.s, 1) : "—"];
          })),
      f: "share(i) = source(i) ÷ Σ sources × 100\nHHI = Σ share(i)² = " + fmt0(b.hhi, 4) + "\neffective sources = 1 ÷ HHI = " + fmt0(b.eff, 2) + " of 4 in " + yb + ", " + fmt0(a.eff, 2) + " in 2015",
      as: t("الخدمات بتحسب بصافي الرصيد وبتتحسب صفر لو سالب، لأن السالب مش مصدر. التحويلات الشخصية والفدي والصادرات السلعية أرقام إجمالية موجبة. المصادر التانية (دخل الاستثمار، تحويلات رأس المال) مش في اللقطة.",
            "Services are counted on the net balance and set to zero when negative, because a negative is not a source. Remittances, FDI and goods exports are gross positive figures. Other sources (investment income, capital transfers) are not in the snapshot."),
      cn: t("في " + yb + " أكبر مصدر هو " + b.parts[0].k + " بنصيب " + fmt0(b.parts[0].s, 0) + "%، والعدد الفعلي للمصادر " + fmt0(b.eff, 2) + " من 4 مقابل " + fmt0(a.eff, 2) + " في 2015. " + (b.eff < a.eff ? "التركّز زاد: الاقتصاد بقى معتمد على عدد أقل من المصادر." : "التركّز قل: المصادر بقت أكثر توزيعاً."),
            "In " + yb + " the largest source is " + b.parts[0].k + " at " + fmt0(b.parts[0].s, 0) + "%, and the effective number of sources is " + fmt0(b.eff, 2) + " of 4 against " + fmt0(a.eff, 2) + " in 2015. " + (b.eff < a.eff ? "Concentration rose: the economy relies on fewer sources." : "Concentration fell: the sources are more spread."))
    };
  }});

ana({ sec: "external", inds: ["BOP_CAB", "BOP_GOODS", "BOP_SERV", "BOP_REMIT", "BOP_FDI"],
  t: ["تفكيك تحسّن الحساب الجاري من 2021 لـ2025", "Decomposing the current-account change from 2021 to 2025"],
  s: ["كل مكوّن: من كام لكام بالدولار، ومساهمته في تغير الحساب الجاري.", "Each component from where to where in dollars, and its contribution to the change in the current account."],
  ex: { what: ["بياخد تغير الحساب الجاري بين 2021 و2025، ويفككه لمكوّناته: السلع، الخدمات، التحويلات، الاستثمار الأجنبي، ويحسب الباقي اللي المكوّنات دي مش بتغطيه.",
               "It takes the change in the current account between 2021 and 2025, breaks it into components (goods, services, remittances, foreign investment), and computes what those components do not cover."],
        ana: ["زي ما تفكك تحسن رصيدك في البنك: كام جه من زيادة المرتب، كام من وقف مصروف، وكام مش معروف.",
              "Like breaking down an improvement in your bank balance: how much came from a raise, how much from cutting an expense, and how much is unexplained."],
        why: ["معرفة أي مكوّن عمل الفرق بتقول هل التحسن مستدام ولا نتيجة سنة واحدة في بند واحد.",
              "Knowing which component made the difference says whether the improvement is durable or the result of one year in one line."] },
  run: function () {
    var y0 = 2021, y1 = 2025;
    var keys = [["BOP_GOODS", t("ميزان السلع", "Goods balance")], ["BOP_SERV", t("ميزان الخدمات", "Services balance")],
                ["BOP_REMIT", t("التحويلات الشخصية", "Personal transfers")], ["BOP_FDI", t("الاستثمار الأجنبي", "Foreign investment")]];
    var cab0 = val("BOP_CAB", "EGY", y0), cab1 = val("BOP_CAB", "EGY", y1);
    if (cab0 === null || cab1 === null) return none("سنتا المقارنة غير مغطاتين.", "The two comparison years are not covered.");
    var rows = [], sum = 0;
    keys.forEach(function (k) {
      var a = val(k[0], "EGY", y0), b = val(k[0], "EGY", y1);
      if (a === null || b === null) return;
      rows.push({ k: k[1], a: a, b: b, d: b - a });
      sum += b - a;
    });
    var top = rows.slice().sort(function (x, z) { return z.d - x.d; })[0];
    var dCab = cab1 - cab0, resid = dCab - sum;
    return {
      html: figs([[t("الحساب الجاري 2021", "Current account 2021"), bn(cab0), t("دولار", "USD"), "2021"],
                  [t("الحساب الجاري 2025", "Current account 2025"), bn(cab1), t("دولار", "USD"), "2025"],
                  [t("التحسن", "Improvement"), sgn(dCab / 1e9, 1), t("مليار دولار", "bn USD"), t("محسوب", "computed")],
                  [t("الباقي", "Remainder"), sgn(resid / 1e9, 1), t("مليار دولار", "bn USD"), t("مكوّنات تانية", "other components")]]) +
        tbl([t("المكوّن", "Component"), "2021", "2025", t("التغير (مليار)", "Change (bn)")],
          rows.map(function (r) { return [r.k, bn(r.a), bn(r.b), sgn(r.d / 1e9, 1)]; })) +
        cap(t("الباقي هو الفرق بين تغير الحساب الجاري ومجموع المكوّنات الأربعة، وبيمثل بنود مش في اللقطة زي دخل الاستثمار والتحويلات الرأسمالية.",
              "The remainder is the change in the current account minus the four components, and represents lines not in the snapshot such as investment income and capital transfers.")),
      f: "ΔCAB = CAB(2025) − CAB(2021) = " + bn(cab1) + " − (" + bn(cab0) + ") = " + sgn(dCab / 1e9, 2) + " bn\nΣ components = " + sgn(sum / 1e9, 2) + " bn\nremainder = " + sgn(dCab / 1e9, 2) + " − " + sgn(sum / 1e9, 2) + " = " + sgn(resid / 1e9, 2) + " bn",
      as: t("المكوّنات الأربعة مش كل بنود الحساب الجاري، فمجموعهم مش لازم يساوي التغير الكلي. الأرقام إجمالية بالدولار الجاري، مش معدلة بالتضخم.",
            "The four components are not all current-account lines, so their sum need not equal the total change. The figures are nominal dollars, not inflation-adjusted."),
      cn: t("الحساب الجاري اتحسن " + fmt0(Math.abs(dCab) / 1e9, 1) + " مليار دولار بين 2021 و2025، والمكوّنات الأربعة بتفسر " + sgn(sum / 1e9, 1) + " مليار منها، والباقي " + sgn(resid / 1e9, 1) + ". أكبر مساهمة جه من " + top.k + " (" + sgn(top.d / 1e9, 1) + " مليار)، وميزان السلع تغير " + sgn(rows[0].d / 1e9, 1) + " مليار، فالتحسن مش جاي من التجارة السلعية.",
            "The current account improved by " + fmt0(Math.abs(dCab) / 1e9, 1) + " billion dollars between 2021 and 2025; the four components explain " + sgn(sum / 1e9, 1) + " billion of it and the rest is " + sgn(resid / 1e9, 1) + ". The largest contribution came from " + top.k + " (" + sgn(top.d / 1e9, 1) + " billion), while the goods balance moved " + sgn(rows[0].d / 1e9, 1) + " billion, so the improvement is not coming from goods trade.")
    };
  }});

ana({ sec: "external", inds: ["ITG_X", "ITG_M"],
  t: ["تغطية الصادرات للواردات: نافذتان", "Export cover of imports: two windows"],
  s: ["متوسط نسبة الصادرات للواردات في 2015–2019 مقابل 2021–2025.", "The average export-to-import ratio in 2015–2019 against 2021–2025."],
  ex: { what: ["بيحسب لكل سنة نسبة الصادرات للواردات، وياخد متوسط نافذتين متساويتين، ويقارن.",
               "It computes the export-to-import ratio each year, takes the average of two equal windows, and compares them."],
        ana: ["زي ما تقارن نسبة اللي بتصدره من مصنعك للخامات اللي بتشتريها: النسبة تحت 100% معناها إنك بتشتري أكتر مما بتبيع.",
              "Like comparing what your workshop sells with the raw materials it buys: below 100% means you buy more than you sell."],
        why: ["النسبة دي بتقول حجم الفجوة التجارية بدون أرقام كبيرة: 60% معناها إن كل 100 دولار واردات بتقابلها 60 دولار صادرات.",
              "The ratio states the trade gap without large numbers: 60% means every 100 dollars of imports meets 60 dollars of exports."] },
  run: function () {
    function win(y0, y1) {
      var a = [];
      for (var y = y0; y <= y1; y++) {
        var x = val("ITG_X", "EGY", y), m = val("ITG_M", "EGY", y);
        if (x !== null && m !== null && m > 0) a.push(x / m * 100);
      }
      return { avg: a.length ? mean(a) : null, n: a.length };
    }
    var A = win(2015, 2019), B = win(2021, 2025);
    if (!A.avg || !B.avg) return none("إحدى النافذتين بدون بيانات.", "One window has no data.");
    return {
      html: figs([[t("2015–2019", "2015–2019"), fmt0(A.avg, 1), "%", A.n + " " + t("سنة", "years")],
                  [t("2021–2025", "2021–2025"), fmt0(B.avg, 1), "%", B.n + " " + t("سنة", "years")],
                  [t("الفرق", "Difference"), sgn(B.avg - A.avg, 1), t("نقطة مئوية", "pp"), t("محسوب", "computed")],
                  [t("آخر سنة", "Latest year"), fmt0((val("ITG_X", "EGY", 2025) / val("ITG_M", "EGY", 2025)) * 100, 1), "%", "2025"]]) +
        svgLine([{ label: t("تغطية الصادرات", "Export cover"), color: COLORS[0], pts: rangePts("ITG_X", "EGY", 2010, 2025).map(function (p) {
          var m = val("ITG_M", "EGY", p[0]);
          return [p[0], (p[1] === null || !m) ? null : p[1] / m * 100];
        }) }], { y0: 2010, y1: 2025, dec: 1, aria: t("تغطية الصادرات للواردات", "Export cover of imports") }),
      f: "cover(y) = ITG_X(y) ÷ ITG_M(y) × 100\navg(2015–2019) = " + fmt0(A.avg, 2) + "%   avg(2021–2025) = " + fmt0(B.avg, 2) + "%\nchange = " + sgn(B.avg - A.avg, 2) + " pp",
      as: t("الصادرات FOB والواردات CIF، فالفرق فيه شحن وتأمين لصالح الواردات. النسبة بتقيس التغطية، مش التوازن التجاري بالمعنى المحاسبي.",
            "Exports are FOB and imports CIF, so the ratio carries freight and insurance against imports. It measures cover, not the trade balance in an accounting sense."),
      cn: t("تغطية الصادرات " + (B.avg > A.avg ? "زادت" : "نزلت") + " من " + fmt0(A.avg, 1) + "% إلى " + fmt0(B.avg, 1) + "% بين النافذتين، " + sgn(B.avg - A.avg, 1) + " نقطة. كل 100 دولار واردات بيقابلها " + fmt0(B.avg, 0) + " دولار صادرات، والباقي بيتغطى من مصادر تانية زي التحويلات والخدمات.",
            "Export cover " + (B.avg > A.avg ? "rose" : "fell") + " from " + fmt0(A.avg, 1) + "% to " + fmt0(B.avg, 1) + "% between the windows, " + sgn(B.avg - A.avg, 1) + " points. Every 100 dollars of imports now meets " + fmt0(B.avg, 0) + " dollars of exports, and the rest has to come from other sources such as remittances and services.")
    };
  }});

ana({ sec: "external", inds: ["BOP_REMIT", "BOP_FDI"],
  t: ["أنهي مصدر أهدأ: التحويلات ولا الاستثمار الأجنبي؟", "Which inflow is steadier: remittances or foreign investment?"],
  s: ["معامل الاختلاف لكل واحد من 2010 لآخر سنة، ومقارنة الثبات.", "The coefficient of variation for each from 2010 to the latest year, and which is steadier."],
  ex: { what: ["بيحسب الانحراف المعياري مقسوماً على المتوسط لكل مصدر من 2010، ويقارن الرقمين.",
               "It computes the standard deviation divided by the mean for each source since 2010, and compares the two numbers."],
        ana: ["زي ما تقارن ثبات دخل من شغل ثابت بدخل من شغل بالمشاريع: الاتنين بيدخلوا فلوس، واحد منهم بس تعرف تحسب عليه.",
              "Like comparing a steady salary with project income: both bring money, but only one lets you plan."],
        why: ["المصدر الهادئ بيغطي عجز الحساب الجاري في السنوات الصعبة، والمصدر المتقلب بييجي بالظبط لما الأسواق مضطربة.",
              "A steady source covers the current-account gap in hard years, while a volatile one arrives exactly when markets are unsettled."] },
  run: function () {
    function cv(code) {
      var a = [];
      mYears(code, "EGY").forEach(function (y) { if (y >= 2010) a.push(val(code, "EGY", y)); });
      if (a.length < 5) return null;
      var m = mean(a), s = sd(a);
      return { cv: m ? s / Math.abs(m) : null, m: m, s: s, n: a.length };
    }
    var r = cv("BOP_REMIT"), f = cv("BOP_FDI");
    if (!r || !f) return none("لا توجد سنوات كافية.", "Not enough years.");
    return {
      html: figs([[t("متوسط التحويلات", "Mean remittances"), bn(r.m), t("دولار", "USD"), r.n + " " + t("سنة", "years")],
                  [t("معامل الاختلاف", "Coefficient of variation"), fmt0(r.cv, 2), "", t("التحويلات", "remittances")],
                  [t("متوسط الاستثمار الأجنبي", "Mean foreign investment"), bn(f.m), t("دولار", "USD"), f.n + " " + t("سنة", "years")],
                  [t("معامل الاختلاف", "Coefficient of variation"), fmt0(f.cv, 2), "", t("الاستثمار", "investment")]]) +
        svgLine([{ label: t("التحويلات", "Remittances"), color: COLORS[0], pts: rangePts("BOP_REMIT", "EGY", 2010, 2025) },
                 { label: t("الاستثمار الأجنبي", "Foreign investment"), color: COLORS[2], pts: rangePts("BOP_FDI", "EGY", 2010, 2025) }],
          { y0: 2010, y1: 2025, dec: 1, scale: 1e9, aria: t("مصدران للنقد الأجنبي", "Two sources of hard currency") }),
      f: "CV = standard deviation ÷ |mean|\nremittances: " + fmt0(r.s / 1e9, 2) + " ÷ " + fmt0(r.m / 1e9, 2) + " = " + fmt0(r.cv, 3) + "\nforeign investment: " + fmt0(f.s / 1e9, 2) + " ÷ " + fmt0(f.m / 1e9, 2) + " = " + fmt0(f.cv, 3),
      as: t("السنوات من 2010 لآخر سنة مقاسة. معامل الاختلاف بيقيس التقلب نسبةً للمتوسط، فمقارنة مصدرين بأحجام مختلفة ممكنة.",
            "Years run from 2010 to the last measured year. The coefficient of variation measures volatility relative to the mean, so sources of different size can be compared."),
      cn: t("التحويلات معامل اختلافها " + fmt0(r.cv, 2) + " والاستثمار الأجنبي " + fmt0(f.cv, 2) + "، يعني " + (r.cv < f.cv ? "التحويلات أهدأ وأقدر على تغطية العجز في السنوات الصعبة" : "الاستثمار الأجنبي أهدأ في الفترة دي، والتحويلات هي المتقلبة") + ". الفرق بين الرقمين " + fmt0(Math.abs(r.cv - f.cv), 2) + " وهو الفرق بين مصدر بيتحسب عليه ومصدر بييجي في الموجة.",
            "Remittances have a coefficient of variation of " + fmt0(r.cv, 2) + " against " + fmt0(f.cv, 2) + " for foreign investment, so " + (r.cv < f.cv ? "remittances are steadier and better able to cover the gap in hard years" : "foreign investment was steadier in this period and remittances are the volatile one") + ". The gap of " + fmt0(Math.abs(r.cv - f.cv), 2) + " separates a source you can plan on from one that arrives in waves.")
    };
  }});

ana({ sec: "external", inds: ["BOP_FDI", "BOP_CAB"],
  t: ["الاستثمار الأجنبي كغطاء لعجز الحساب الجاري", "Foreign investment as cover for the current-account deficit"],
  s: ["نسبة الاستثمار الأجنبي لعجز الحساب الجاري كل سنة، وأحسن سنة وأسوأ سنة.", "Foreign investment as a share of the current-account deficit each year, with the best and worst years."],
  ex: { what: ["بيحسب نسبة الاستثمار الأجنبي المباشر لعجز الحساب الجاري في كل سنة، ويطلع أحسن وأسوأ سنة، وآخر نسبة.",
               "It computes foreign direct investment as a share of the current-account deficit each year, and finds the best and worst years and the latest ratio."],
        ana: ["زي ما تقارن اللي بتقترضه من مصدر طويل الأجل بالعجز اللي عندك: لو الغطاء كامل، مفيش ضغط على الاحتياطي.",
              "Like comparing long-term borrowing with your shortfall: if the cover is complete, reserves are not under pressure."],
        why: ["الاستثمار الأجنبي تمويل مستقر لأنه مش بيرجع في سنة، بعكس الاقتراض قصير الأجل. نسبته من العجز بتقول جودة التمويل.",
              "Foreign investment is stable financing because it does not leave in a year, unlike short-term borrowing. Its share of the deficit says the quality of financing."] },
  run: function () {
    var rows = [];
    mYears("BOP_CAB", "EGY").forEach(function (y) {
      if (y < 2015) return;
      var c = val("BOP_CAB", "EGY", y), f = val("BOP_FDI", "EGY", y);
      if (c === null || f === null || c >= 0) return;
      rows.push({ y: y, cover: (f / Math.abs(c)) * 100 });
    });
    if (rows.length < 4) return none("لا توجد سنوات كافية.", "Not enough years.");
    var best = rows.slice().sort(function (a, b) { return b.cover - a.cover; })[0];
    var worst = rows.slice().sort(function (a, b) { return a.cover - b.cover; })[0];
    var last = rows[rows.length - 1];
    return {
      html: figs([[t("آخر سنة", "Latest year"), fmt0(last.cover, 0), "%", String(last.y)],
                  [t("أحسن سنة", "Best year"), fmt0(best.cover, 0), "%", String(best.y)],
                  [t("أسوأ سنة", "Worst year"), fmt0(worst.cover, 0), "%", String(worst.y)],
                  [t("متوسط الفترة", "Period average"), fmt0(mean(rows.map(function (r) { return r.cover; })), 0), "%", rows.length + " " + t("سنة", "years")]]) +
        svgBars(rows.map(function (r) { return { label: String(r.y), v: r.cover, year: r.y, color: COLORS[1] }; }), { dec: 0, ml: 70, aria: t("تغطية الاستثمار الأجنبي", "Foreign investment cover") }),
      f: "cover(y) = BOP_FDI(y) ÷ |BOP_CAB(y)| × 100\n" + last.y + ": " + bn(val("BOP_FDI", "EGY", last.y)) + " ÷ " + bn(Math.abs(val("BOP_CAB", "EGY", last.y))) + " = " + fmt0(last.cover, 1) + "%\nbest " + best.y + " = " + fmt0(best.cover, 1) + "%   worst " + worst.y + " = " + fmt0(worst.cover, 1) + "%",
      as: t("السنوات اللي فيها الحساب الجاري فائض مستبعدة لأن القسمة على عجز مش ممكنة. النسبة فوق 100% معناها إن الاستثمار الأجنبي غطى العجز كله وفضل فايض.",
            "Years with a current-account surplus are excluded because there is no deficit to divide by. A ratio above 100% means foreign investment covered the whole deficit and more."),
      cn: t("الاستثمار الأجنبي غطى " + fmt0(last.cover, 0) + "% من عجز الحساب الجاري سنة " + last.y + "، ومتوسط الفترة " + fmt0(mean(rows.map(function (r) { return r.cover; })), 0) + "%، وأعلى تغطية كانت " + fmt0(best.cover, 0) + "% سنة " + best.y + ". " + (mean(rows.map(function (r) { return r.cover; })) < 60 ? "الغطاء أقل من ثلثي العجز في المتوسط، فالباقي بيتغطى بأدوات أقل استقراراً." : "الغطاء قوي في المتوسط، والعجز بيتغطى بتمويل طويل الأجل في أكتر من نصه."),
            "Foreign investment covered " + fmt0(last.cover, 0) + "% of the current-account deficit in " + last.y + ", the period average is " + fmt0(mean(rows.map(function (r) { return r.cover; })), 0) + "%, and the best cover was " + fmt0(best.cover, 0) + "% in " + best.y + ". " + (mean(rows.map(function (r) { return r.cover; })) < 60 ? "Cover averages under two thirds of the deficit, so the rest is financed with less stable instruments." : "Cover is strong on average, with long-term financing covering more than half the deficit."))
    };
  }});

ana({ sec: "external", inds: ["BOP_GOODS", "WEO_GDP", "WEO_GDPPC"],
  t: ["عجز السلع لكل فرد بالدولار", "The goods deficit per person in dollars"],
  s: ["عجز السلع مقسوماً على عدد السكان، من 2015 لآخر سنة.", "The goods deficit divided by the implied population, from 2015 to the latest year."],
  ex: { what: ["بيحوّل عجز السلع لمبلغ لكل فرد بقسمته على عدد السكان المستنتج، ويقارن 2015 بآخر سنة.",
               "It converts the goods deficit into an amount per person by dividing by implied population, and compares 2015 with the latest year."],
        ana: ["زي ما تحسب نصيب فرد من فاتورة البيت: الرقم الكلي كبير، والنصيب هو اللي بيتحس.",
              "Like working out one person's share of the household bill: the total is large, the share is what is felt."],
        why: ["عجز السلع بالدولار بيتأثر بحجم الاقتصاد، والنصيب للفرد بيقرب المقارنة من الشخص وبيشيل أثر حجم السكان.",
              "The goods deficit in dollars depends on the size of the economy, and the per-person figure brings the comparison closer to the individual and removes the effect of population size."] },
  run: function () {
    var y1 = 2025, y0 = 2015;
    var g1 = val("BOP_GOODS", "EGY", y1), g0 = val("BOP_GOODS", "EGY", y0);
    var p1 = popOf("EGY", y1), p0 = popOf("EGY", y0);
    if (g1 === null || g0 === null || !p1 || !p0) return none("لا توجد بيانات كافية.", "Not enough data.");
    var a = Math.abs(g0) / p0, b = Math.abs(g1) / p1;
    return {
      html: figs([[t("2015", "2015"), fmt0(a, 0), t("دولار للفرد", "USD per person"), bn(Math.abs(g0))],
                  [t("2025", "2025"), fmt0(b, 0), t("دولار للفرد", "USD per person"), bn(Math.abs(g1))],
                  [t("التغير", "Change"), sgn(b - a, 0), t("دولار", "USD"), sgn((b / a - 1) * 100, 0) + "%"],
                  [t("عدد السكان المستنتج", "Implied population"), fmt0(p1 / 1e6, 1), t("مليون", "million"), "2025"]]) +
        svgLine([{ label: t("عجز السلع للفرد", "Goods deficit per person"), color: COLORS[5], pts: rangePts("BOP_GOODS", "EGY", 2010, 2025).map(function (p) {
          var pp = popOf("EGY", p[0]);
          return [p[0], (p[1] === null || !pp) ? null : Math.abs(p[1]) / pp];
        }) }], { y0: 2010, y1: 2025, dec: 0, aria: t("عجز السلع للفرد", "Goods deficit per person") }),
      f: "per person(y) = |BOP_GOODS(y)| ÷ population(y)\n2015: " + bn(Math.abs(g0)) + " ÷ " + fmt0(p0 / 1e6, 1) + " m = " + fmt0(a, 1) + " USD\n2025: " + bn(Math.abs(g1)) + " ÷ " + fmt0(p1 / 1e6, 1) + " m = " + fmt0(b, 1) + " USD",
      as: t("عدد السكان مستنتج من الناتج بالدولار ونصيب الفرد بالدولار، والاتنين من WEO. عجز السلع من ميزان المدفوعات، ومش معدّل بالقوة الشرائية.",
            "Population is inferred from dollar GDP and dollar GDP per capita, both from the WEO. The goods deficit comes from the balance of payments and is not adjusted for purchasing power."),
      cn: t("عجز السلع لكل فرد زاد من " + fmt0(a, 0) + " دولار سنة 2015 لـ" + fmt0(b, 0) + " دولار سنة 2025، " + sgn((b / a - 1) * 100, 0) + "%. " + (b > a ? "الفجوة التجارية بقت أعمق للفرد، مش بس بالرقم الكلي اللي بيكبر مع الاقتصاد." : "الفجوة التجارية بقت أخف للفرد رغم كبر الرقم الكلي."),
            "The goods deficit per person rose from " + fmt0(a, 0) + " dollars in 2015 to " + fmt0(b, 0) + " in 2025, " + sgn((b / a - 1) * 100, 0) + "%. " + (b > a ? "The trade gap deepened per person, not only in the total that grows with the economy." : "The trade gap lightened per person even though the total grew."))
    };
  }});

ana({ sec: "external", inds: ["BOP_SERV", "WEO_GDP"],
  t: ["الخدمات كنسبة من الناتج: القمة والآن", "Services as a share of GDP: the peak and now"],
  s: ["أعلى سنة للخدمات كنسبة من الناتج، وآخر سنة، والفرق.", "The best year for services as a share of GDP, the latest year, and the gap."],
  ex: { what: ["بيقسم رصيد الخدمات على الناتج بالدولار في كل سنة، ويطلع القمة وآخر سنة والفرق.",
               "It divides the services balance by dollar GDP each year, and finds the peak, the latest year and the gap."],
        ana: ["زي ما تقيس نسبة دخل الشغل الإضافي من مرتبك الأساسي: النسبة بتقول دوره في الميزانية.",
              "Like measuring side income as a share of your salary: the ratio says its role in the budget."],
        why: ["الخدمات (سياحة ونقل واتصالات) هي اللي بتوازن عجز السلع في مصر، فنسبتها من الناتج بتقول قوة الحل.",
              "Services (tourism, transport, communications) are what offset Egypt's goods deficit, so their share of GDP says how strong that offset is."] },
  run: function () {
    var rows = [];
    mYears("BOP_SERV", "EGY").forEach(function (y) {
      var s = val("BOP_SERV", "EGY", y), g = val("WEO_GDP", "EGY", y);
      if (s === null || g === null || g <= 0) return;
      rows.push({ y: y, v: s / g * 100 });
    });
    if (rows.length < 8) return none("لا توجد سنوات كافية.", "Not enough years.");
    var hi = rows.slice().sort(function (a, b) { return b.v - a.v; })[0];
    var last = rows[rows.length - 1];
    var neg = rows.filter(function (r) { return r.v < 0; }).length;
    return {
      html: figs([[t("أعلى سنة", "Peak year"), fmt0(hi.v, 1), "% " + t("من الناتج", "of GDP"), String(hi.y)],
                  [t("آخر سنة", "Latest year"), fmt0(last.v, 1), "% " + t("من الناتج", "of GDP"), String(last.y)],
                  [t("الفرق عن القمة", "Gap to the peak"), sgn(last.v - hi.v, 1), t("نقطة مئوية", "pp"), t("محسوب", "computed")],
                  [t("سنوات رصيد سالب", "Years with a negative balance"), String(neg), t("من " + rows.length, "of " + rows.length), t("خدمات مستوردة أكتر", "more services imported")]]) +
        svgLine([{ label: t("الخدمات % من الناتج", "Services % of GDP"), color: COLORS[4], pts: rows.map(function (r) { return [r.y, r.v]; }) }],
          { y0: rows[0].y, y1: last.y, dec: 1, aria: t("رصيد الخدمات من الناتج", "Services balance share of GDP") }),
      f: "share(y) = BOP_SERV(y) ÷ WEO_GDP(y) × 100\npeak " + hi.y + " = " + bn(val("BOP_SERV", "EGY", hi.y)) + " ÷ " + bn(val("WEO_GDP", "EGY", hi.y)) + " = " + fmt0(hi.v, 2) + "%\nlatest " + last.y + " = " + fmt0(last.v, 2) + "%",
      as: t("الناتج بالدولار من WEO ورصيد الخدمات من ميزان المدفوعات، فالنسبة بتتأثر بسعر الصرف المستخدم في تحويل الناتج.",
            "Dollar GDP comes from the WEO and the services balance from the balance of payments, so the ratio is affected by the exchange rate used to convert GDP."),
      cn: t("أعلى نسبة للخدمات كانت " + fmt0(hi.v, 1) + "% من الناتج سنة " + hi.y + "، وآخر سنة " + fmt0(last.v, 1) + "% في " + last.y + "، بفرق " + sgn(last.v - hi.v, 1) + " نقطة. وفي " + neg + " سنة من " + rows.length + " كان الرصيد سالباً، يعني الخدمات كانت بتزوّد الضغط مش بتخففه.",
            "Services peaked at " + fmt0(hi.v, 1) + "% of GDP in " + hi.y + " and stood at " + fmt0(last.v, 1) + "% in " + last.y + ", a gap of " + sgn(last.v - hi.v, 1) + " points. In " + neg + " of " + rows.length + " years the balance was negative, so services added pressure rather than relieving it.")
    };
  }});
