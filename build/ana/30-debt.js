
/* ============================================================================
   Section 3 — Debt (25–33)
   ========================================================================== */
sec("debt", "الدين", "Debt");

ana({ sec: "debt", inds: ["WEO_DEBT"],
  t: ["دين الحكومة: القمة وآخر رقم", "Government debt: the peak and the latest figure"],
  s: ["أعلى نسبة دين من الناتج، وآخر سنة مقاسة، والفرق بينهم.", "The highest debt ratio, the last measured year, and the gap between them."],
  ex: { what: ["بيدور على أعلى نسبة دين من الناتج في السلسلة المقاسة، ويقارنها بآخر سنة مقاسة.",
               "It finds the highest debt-to-GDP ratio in the measured series and compares it with the last measured year."],
        ana: ["زي ما تقارن أعلى رصيد وصل له حسابك بأقصى سحب على المكشوف: الرقم بيقول المسافة من الحافة.",
              "Like comparing the highest balance your account reached with the overdraft limit: the number shows the distance to the edge."],
        why: ["نسبة الدين من الناتج هي المقياس اللي بيحدد كلفة التمويل وقدرة الدولة على الاقتراض.",
              "The debt-to-GDP ratio is what sets financing cost and a state's room to borrow."] },
  run: function () {
    var ys = years("WEO_DEBT", "EGY").filter(function (y) { return y < PROJ_FROM; });
    if (ys.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var hi = null;
    ys.forEach(function (y) { var v = val("WEO_DEBT", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var L = LM("WEO_DEBT", "EGY"), first = { y: ys[0], v: val("WEO_DEBT", "EGY", ys[0]) };
    return {
      html: figs([[t("أول سنة مقاسة", "First measured"), fmt0(first.v, 1), "% " + t("من الناتج", "of GDP"), P("WEO_DEBT", first.y)],
                  [t("القمة", "Peak"), fmt0(hi.v, 1), "%", P("WEO_DEBT", hi.y)],
                  [t("آخر سنة مقاسة", "Last measured"), fmt0(L.v, 1), "%", P("WEO_DEBT", L.y)],
                  [t("الفرق عن القمة", "Gap to peak"), sgn(L.v - hi.v, 1), t("نقطة", "pp"), t("محسوب", "computed")]]),
      f: "peak = max WEO_DEBT(y), y < " + PROJ_FROM + "\npeak = " + fmt0(hi.v, 2) + "% (" + hi.y + ")\nlatest measured = " + fmt0(L.v, 2) + "% (" + L.y + ")",
      as: t("الدين هنا إجمالي دين الحكومة العامة كما في آفاق الاقتصاد العالمي، ومش صافي الأصول. سنة " + L.y + " تقدير للصندوق.",
            "Debt here is general government gross debt as in the World Economic Outlook, not net of assets. " + L.y + " is an IMF staff estimate."),
      cn: t("نسبة الدين وصلت قمتها " + fmt0(hi.v, 1) + "% سنة " + hi.y + "، وآخر رقم مقاس " + fmt0(L.v, 1) + "% سنة " + L.y + "، أي " + sgn(L.v - hi.v, 1) + " نقطة عن القمة. المسار بعد القمة هو اللي بيحدد إن كان التصحيح بدأ ولا لأ.",
            "The debt ratio peaked at " + fmt0(hi.v, 1) + "% in " + hi.y + ", and the last measured figure is " + fmt0(L.v, 1) + "% in " + L.y + ", " + sgn(L.v - hi.v, 1) + " points from the peak. The path after the peak is what says whether a correction has begun.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT"],
  t: ["مسار الدين في آخر عشر سنين", "The debt path over the last ten years"],
  s: ["التغير في نسبة الدين من الناتج خلال عشر سنوات، ومتوسطه السنوي.", "The change in the debt ratio over ten years and its yearly average."],
  ex: { what: ["بيقارن نسبة الدين قبل عشر سنين بنسبتها في آخر سنة مقاسة، ويقسم الفرق على عدد السنين.",
               "It compares the debt ratio ten years ago with the last measured year and divides the change by the number of years."],
        ana: ["زي ما تقيس سرعة تراكم الدين: مش المبلغ، لكن كم نقطة كل سنة.",
              "Like measuring the speed at which debt accumulates: not the amount, but points per year."],
        why: ["السرعة هي اللي بتقول هل المسار مستدام ولا محتاج تصحيح كبير.",
              "The speed is what says whether the path is sustainable or needs a large correction."] },
  run: function () {
    var L = LM("WEO_DEBT", "EGY"), a = L ? latest("WEO_DEBT", "EGY", L.y - 10) : null;
    if (!L || !a) return none("لا توجد بيانات كافية.", "Not enough data.");
    var n = L.y - a.y;
    return {
      html: figs([[t("سنة " + a.y, "Year " + a.y), fmt0(a.v, 1), "%", P("WEO_DEBT", a.y)],
                  [t("سنة " + L.y, "Year " + L.y), fmt0(L.v, 1), "%", P("WEO_DEBT", L.y)],
                  [t("التغير", "Change"), sgn(L.v - a.v, 1), t("نقطة", "pp"), n + " " + t("سنة", "years")],
                  [t("في السنة", "Per year"), sgn((L.v - a.v) / n, 2), t("نقطة", "pp"), t("متوسط", "average")]]),
      f: "change = " + fmt0(L.v, 2) + " − " + fmt0(a.v, 2) + " = " + sgn(L.v - a.v, 2) + " pp over " + n + " years\nper year = " + sgn((L.v - a.v) / n, 3) + " pp",
      as: t("المقارنة بين سنتين بنفس السلسلة. الدين إجمالي، فمش متأثر ببيع أصول.",
            "The comparison is between two years of the same series. Debt is gross, so asset sales do not reduce it."),
      cn: t("نسبة الدين تغيّرت " + sgn(L.v - a.v, 1) + " نقطة في " + n + " سنة، بمتوسط " + sgn((L.v - a.v) / n, 1) + " نقطة كل سنة. " + ((L.v - a.v) > 0 ? "الاتجاه صاعد، وده معناه إن العجز أكبر من أثر النمو في المتوسط." : "الاتجاه نازل، وده معناه إن النمو كان أكبر من العجز في المتوسط."),
            "The debt ratio moved " + sgn(L.v - a.v, 1) + " points over " + n + " years, averaging " + sgn((L.v - a.v) / n, 1) + " points a year. " + ((L.v - a.v) > 0 ? "The direction is up, meaning the deficit outran the growth effect on average." : "The direction is down, meaning growth outran the deficit on average."))
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT"],
  t: ["ترتيب مصر في الدين بين الثمانية", "Egypt's debt rank among the eight"],
  s: ["موقع نسبة الدين المصرية بين الدول الثمانية، كل دولة بآخر سنة مقاسة.", "Where Egypt's debt ratio sits among the eight, each at its last measured year."],
  ex: { what: ["بيرتب الدول من أعلى نسبة دين لأقلها في آخر سنة مقاسة لكل دولة.",
               "It ranks the countries from the highest debt ratio to the lowest at each country's last measured year."],
        ana: ["زي ما تقارن دين بيوت في نفس الشارع كنسبة من دخلها.",
              "Like comparing the debts of houses on one street as a share of their income."],
        why: ["الموقع في مجموعة بيقول هل الرقم شاذ ولا عادي بالنسبة لاقتصادات مشابهة.",
              "The position in a group says whether a figure is an outlier or normal for similar economies."] },
  run: function () {
    var rows = rankAt("WEO_DEBT", PROJ_FROM - 1);
    if (rows.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    return {
      html: figs([[t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", t("من الأعلى للأقل", "highest first")],
                  [t("دين مصر", "Egypt's debt"), fmt0(eg.v, 1), "%", P("WEO_DEBT", eg.y)],
                  [t("وسيط المجموعة", "Group median"), fmt0(median(rows.map(function (r) { return r.v; })), 1), "%", ""],
                  [t("الأعلى", "Highest"), fmt0(rows[0].v, 1), "%", cname(rows[0].cty) + " " + rows[0].y]]) +
        tbl([t("الدولة", "Country"), t("الدين % من الناتج", "Debt % of GDP"), t("السنة", "Year")], rows.map(function (r) { return [esc(cname(r.cty)), fmt0(r.v, 1), String(r.y)]; })),
      f: "rank = position of EGY in sort(WEO_DEBT desc)\nEGY = " + fmt0(eg.v, 2) + "% (" + eg.y + ") → " + eg.rank + " of " + rows.length,
      as: t("السنوات مختلفة بين الدول؛ المقارنة بآخر سنة مقاسة لكل دولة، ومفيش إسقاطات في الجدول.",
            "Years differ by country; the comparison uses each country's last measured year, and no projections enter the table."),
      cn: t("مصر في المركز " + eg.rank + " من " + rows.length + " بنسبة دين " + fmt0(eg.v, 1) + "% (" + eg.y + ")، ووسيط المجموعة " + fmt0(median(rows.map(function (r) { return r.v; })), 1) + "%. الفرق عن الوسيط هو اللي يستاهل المتابعة، مش الترتيب.",
            "Egypt ranks " + eg.rank + " of " + rows.length + " with debt at " + fmt0(eg.v, 1) + "% (" + eg.y + "), against a group median of " + fmt0(median(rows.map(function (r) { return r.v; })), 1) + "%. The gap to the median is what matters, not the rank.")
    };
  }});

ana({ sec: "debt", inds: ["GDD_GG", "WEO_DEBT"],
  t: ["قاعدتان لنفس الدين: GDD مقابل WEO", "Two databases, one debt: GDD against WEO"],
  s: ["نسبة الدين من مصدرين مختلفين لنفس السنة، والفرق بينهما.", "The debt ratio from two different sources for the same year, and the difference."],
  ex: { what: ["بياخد نسبة دين الحكومة من قاعدة الدين العالمي ومن آفاق الاقتصاد العالمي لنفس السنة ويحسب الفرق.",
               "It takes the government debt ratio from the Global Debt Database and from the World Economic Outlook for the same year and computes the gap."],
        ana: ["زي ما تسأل عن سعر شقة في نفس اليوم من سماسرة مختلفين: الفرق نفسه معلومة.",
              "Like asking two brokers the price of one flat on the same day: the difference is itself information."],
        why: ["لو الرقمين مختلفين، فمعناه إن «الدين» مش رقم واحد، والتعريف أو التغطية بتفرق.",
              "If the two differ, “debt” is not one number: definition or coverage makes a difference."] },
  run: function () {
    var ys = years("GDD_GG", "EGY"), best = null;
    ys.forEach(function (y) { var w = val("WEO_DEBT", "EGY", y); if (w !== null) best = { y: y, g: val("GDD_GG", "EGY", y), w: w }; });
    if (!best) return none("لا توجد سنة مشتركة بين القاعدتين.", "No year shared by the two databases.");
    return {
      html: figs([[t("السنة المشتركة", "Shared year"), String(best.y), "", ""],
                  [t("قاعدة الدين العالمي", "Global Debt Database"), fmt0(best.g, 1), "%", P("GDD_GG", best.y)],
                  [t("آفاق الاقتصاد العالمي", "World Economic Outlook"), fmt0(best.w, 1), "%", P("WEO_DEBT", best.y)],
                  [t("الفرق", "Difference"), sgn(best.w - best.g, 1), t("نقطة", "pp"), t("محسوب", "computed")]]),
      f: "difference = WEO(" + best.y + ") − GDD(" + best.y + ") = " + fmt0(best.w, 2) + " − " + fmt0(best.g, 2) + " = " + sgn(best.w - best.g, 2) + " pp",
      as: t("المجموعتان تبنيان الدين من مصادر مختلفة (GDD بيجمع فترات من مصادر متعددة، WEO بيستخدم بيانات الدولة في إطار المراجعة). الفرق مذكور كما هو.",
            "The two build debt from different sources (GDD stitches periods from several sources, WEO uses country data in the surveillance framework). The gap is reported as it is."),
      cn: t("في " + best.y + " الفرق بين القاعدتين " + sgn(best.w - best.g, 1) + " نقطة. التطبيق بيستخدم WEO للمقارنة بين الدول لأنه متاح للثمانية، وGDD للسلاسل الطويلة لمصر؛ والفرق بينهم مش خطأ في أحدهما بالضرورة.",
            "In " + best.y + " the gap between the two databases is " + sgn(best.w - best.g, 1) + " points. The app uses WEO for cross-country comparison because it covers all eight, and GDD for Egypt's long series; the difference is not necessarily an error in either.")
    };
  }});

ana({ sec: "debt", inds: ["GDD_PRIV"],
  t: ["دين القطاع الخاص: آخر رقم والتغير منذ 2010", "Private sector debt: latest and change since 2010"],
  s: ["ديون الأسر والشركات كنسبة من الناتج، وتغيرها.", "Household and corporate debt as a share of GDP, and its change."],
  ex: { what: ["بياخد دين القطاع الخاص (أوراق دين وقروض) كنسبة من الناتج في آخر سنة مقاسة، ويقارنه بسنة 2010.",
               "It takes private sector debt (debt securities and loans) as a share of GDP in the last measured year and compares it with 2010."],
        ana: ["زي ما تقارن أقساطك وأقساط جيرانك كنسبة من دخلكم: النسبة هي اللي بتحدد القدرة على السداد.",
              "Like comparing your loan instalments with a neighbour's as a share of your incomes: the ratio sets the ability to repay."],
        why: ["دين خاص كبير معناه إن أي رفع في الفايدة أو تباطؤ في النشاط بيضغط على الأسر والشركات، مش على الحكومة بس.",
              "Large private debt means a rate rise or a slowdown presses on households and firms, not only on the government."] },
  run: function () {
    var L = LM("GDD_PRIV", "EGY"), a = L ? latest("GDD_PRIV", "EGY", 2010) : null;
    if (!L) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("آخر سنة", "Latest"), fmt0(L.v, 1), "% " + t("من الناتج", "of GDP"), P("GDD_PRIV", L.y)],
                  [t("سنة " + (a ? a.y : "—"), "Year " + (a ? a.y : "—")), a ? fmt0(a.v, 1) : "—", "%", a ? P("GDD_PRIV", a.y) : ""],
                  [t("التغير", "Change"), a ? sgn(L.v - a.v, 1) : "—", t("نقطة", "pp"), t("محسوب", "computed")],
                  [t("نسبة الدين العام لنفس السنة", "Public debt, same year"), (function () { var w = val("WEO_DEBT", "EGY", L.y); return w === null ? "—" : fmt0(w, 1); })(), "%", P("WEO_DEBT", L.y)]]),
      f: "private debt(" + L.y + ") = " + fmt0(L.v, 2) + "% of GDP\nchange since " + (a ? a.y : "—") + " = " + (a ? sgn(L.v - a.v, 2) : "—") + " pp",
      as: t("القطاع الخاص هنا الأسر والشركات غير المالية؛ مفيش جمع بينه وبين دين الحكومة في رقم واحد لأنهم قطاعات مختلفة (الجمع ممكن، لكنه بيخفي مين المدين).",
            "The private sector here is households and non-financial companies; it is not added to government debt in a single figure because they are different borrowers (adding is possible, but it hides who owes)."),
      cn: t("دين القطاع الخاص " + fmt0(L.v, 1) + "% من الناتج سنة " + L.y + (a ? "، بتغير " + sgn(L.v - a.v, 1) + " نقطة عن " + a.y : "") + ". ده حمل على الأسر والشركات، ومستقل عن دين الحكومة.",
            "Private sector debt is " + fmt0(L.v, 1) + "% of GDP in " + L.y + (a ? ", a change of " + sgn(L.v - a.v, 1) + " points since " + a.y : "") + ". That is a burden on households and firms, separate from government debt.")
    };
  }});

ana({ sec: "debt", inds: ["GDD_PRIV", "WEO_DEBT"],
  t: ["إجمالي الدين على الاقتصاد: عام + خاص", "Total debt on the economy: public plus private"],
  s: ["مجموع دين الحكومة ودين القطاع الخاص لنفس السنة، مع تنبيه إنه مجموع قطاعين.", "Government debt plus private debt for the same year, flagged as a sum of two sectors."],
  ex: { what: ["بيجمع نسبة دين الحكومة ونسبة دين القطاع الخاص في نفس السنة، ويطلع المجموع.",
               "It adds the government debt ratio to the private debt ratio in the same year and reports the total."],
        ana: ["زي ما تجمع دين البيت ودين الشركة اللي بتملكها: الاتنين على نفس الشخص الاقتصادي، لكن مسؤوليتهم مختلفة.",
              "Like adding your household debt and your company's debt: both sit on the same economy, but the responsibility differs."],
        why: ["المجموع بيقول حجم الالتزامات الكلي على الاقتصاد، وهو مؤشر على الهشاشة في أوقات الأزمات.",
              "The total shows the overall claims on the economy, a signal of fragility in a crisis."] },
  run: function () {
    var ys = years("GDD_PRIV", "EGY"), pick = null;
    ys.forEach(function (y) { var w = val("WEO_DEBT", "EGY", y); if (w !== null && (!pick || y > pick.y)) pick = { y: y, p: val("GDD_PRIV", "EGY", y), w: w }; });
    if (!pick) return none("لا توجد سنة مشتركة.", "No shared year.");
    return {
      html: figs([[t("دين الحكومة", "Government debt"), fmt0(pick.w, 1), "%", P("WEO_DEBT", pick.y)],
                  [t("دين القطاع الخاص", "Private debt"), fmt0(pick.p, 1), "%", P("GDD_PRIV", pick.y)],
                  [t("المجموع", "Total"), fmt0(pick.w + pick.p, 1), "% " + t("من الناتج", "of GDP"), t("محسوب", "computed")],
                  [t("حصة الحكومة", "Government share"), fmt0((pick.w / (pick.w + pick.p)) * 100, 0), "%", t("من المجموع", "of the total")]]),
      f: "total = government(" + pick.y + ") + private(" + pick.y + ") = " + fmt0(pick.w, 2) + " + " + fmt0(pick.p, 2) + " = " + fmt0(pick.w + pick.p, 2) + "% of GDP",
      as: t("المجموع بيجمع قطاعين مختلفين من مصدرين مختلفين لنفس السنة؛ مفيش خصم للديون المتبادلة بينهم، فالمجموع تقدير أعلى من الصافي.",
            "The total adds two different sectors from two different sources for the same year; debts owed between them are not netted out, so the total is higher than a net measure."),
      cn: t("في " + pick.y + " إجمالي الدين على الاقتصاد المصري (حكومة + قطاع خاص) " + fmt0(pick.w + pick.p, 1) + "% من الناتج، الحكومة منها " + fmt0((pick.w / (pick.w + pick.p)) * 100, 0) + "%. الرقم مش دين الدولة اللي بيتقال في الأخبار؛ ده مجموع قطاعين.",
            "In " + pick.y + " total debt on the Egyptian economy (government plus private) was " + fmt0(pick.w + pick.p, 1) + "% of GDP, of which government was " + fmt0((pick.w / (pick.p + pick.w)) * 100, 0) + "%. That is not the state's debt as reported in the news; it is two sectors added.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "FM_BAL", "GDP_XDC"],
  t: ["ليه الدين بيتحرك؟ العجز مقابل النمو", "Why does debt move? Deficit against growth"],
  s: ["مقارنة التغير الفعلي في نسبة الدين بما تتوقعه معادلة العجز والنمو.", "Comparing the actual change in the debt ratio with what the deficit-and-growth equation predicts."],
  ex: { what: ["لكل سنة، بيحسب التغير الفعلي في نسبة الدين، ويحسب اللي المفروض يحصل من العجز ونمو الناتج، ويقارن.",
               "For each year it computes the actual change in the debt ratio and the change the deficit and nominal growth would imply, then compares them."],
        ana: ["زي ما تفرّق بين زيادة دينك بسبب مصروف جديد وزيادة بسبب فايدة أو تغير في سعر الصرف.",
              "Like separating a rise in your debt caused by new spending from one caused by interest or an exchange-rate move."],
        why: ["الباقي (الفرق) هو أثر سعر الصرف والتعديلات، وهو اللي بيشرح سنين قفز فيها الدين بدون عجز كبير.",
              "The residual is the effect of the exchange rate and adjustments, which explains years when debt jumped without a large deficit."] },
  run: function () {
    var ys = years("WEO_DEBT", "EGY").filter(function (y) { return y < PROJ_FROM; }), rows = [], sumRes = 0, n = 0;
    for (var i = 1; i < ys.length; i++) {
      var y = ys[i], d1 = val("WEO_DEBT", "EGY", y), d0 = val("WEO_DEBT", "EGY", y - 1);
      var def = val("FM_BAL", "EGY", y), g0 = val("GDP_XDC", "EGY", y - 1), g1 = val("GDP_XDC", "EGY", y);
      if (d1 === null || d0 === null || def === null || !g0 || !g1) continue;
      var g = g1 / g0 - 1, expected = (-def) - (g / (1 + g)) * d0, actual = d1 - d0, res = actual - expected;
      rows.push([String(y), fmt0(actual, 1), fmt0(expected, 1), sgn(res, 1), fmt0(g * 100, 1)]);
      sumRes += res; n++;
    }
    if (!rows.length) return none("لا توجد سنوات مشتركة كافية.", "Not enough overlapping years.");
    var last = rows[rows.length - 1];
    return {
      html: figs([[t("آخر سنة", "Latest year"), last[0], "", ""],
                  [t("التغير الفعلي", "Actual change"), last[1], t("نقطة", "pp"), t("من WEO_DEBT", "from WEO_DEBT")],
                  [t("المتوقع من العجز والنمو", "Implied by deficit and growth"), last[2], t("نقطة", "pp"), t("محسوب", "computed")],
                  [t("الباقي", "Residual"), last[3], t("نقطة", "pp"), t("سعر صرف وتعديلات", "FX and adjustments")]]) +
        tbl([t("السنة", "Year"), t("التغير الفعلي", "Actual change"), t("المتوقع", "Implied"), t("الباقي", "Residual"), t("نمو الناتج الاسمي %", "Nominal GDP growth %")], rows.slice(-10)),
      f: "implied(y) = (−FM_BAL(y)) − ( g/(1+g) ) × debt(y−1),  g = GDP_XDC(y)/GDP_XDC(y−1) − 1\nresidual = actual − implied\nlatest " + last[0] + ": actual " + last[1] + ", implied " + last[2] + ", residual " + last[3],
      as: t("المعادلة تقريب معياري: تفترض إن العجز هو المصدر الوحيد الجديد للدين، ومفيش تعديلات مخزون-تدفق. الباقي هو مجموع كل اللي المعادلة مش بتشوفه، وأهمه أثر سعر الصرف على الدين بالعملة الأجنبية.",
            "The equation is the standard approximation: it assumes the deficit is the only new source of debt and there are no stock-flow adjustments. The residual is everything the equation does not see, chiefly the exchange rate's effect on foreign-currency debt."),
      cn: t("في " + last[0] + " التغير الفعلي في نسبة الدين " + last[1] + " نقطة، والمعادلة كانت بتتوقع " + last[2] + " نقطة، والباقي " + last[3] + " نقطة. " + (Math.abs(Number(last[3].replace("−", "-"))) > 2 ? "الباقي كبير، وده في الغالب أثر سعر الصرف على الدين بالعملة الأجنبية." : "الباقي صغير، فالمعادلة بتشرح معظم الحركة."),
            "In " + last[0] + " the actual change in the debt ratio was " + last[1] + " points, the equation implied " + last[2] + " and the residual is " + last[3] + " points. " + (Math.abs(Number(last[3].replace("−", "-"))) > 2 ? "The residual is large, most likely the exchange rate's effect on foreign-currency debt." : "The residual is small, so the equation explains most of the movement."))
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "FM_BAL"],
  t: ["سنين نزل فيها الدين مع وجود عجز", "Years when debt fell despite a deficit"],
  s: ["عدد السنوات اللي انخفضت فيها نسبة الدين رغم عجز موجب.", "The number of years the debt ratio fell even though there was a deficit."],
  ex: { what: ["بيدور على السنوات اللي فيها نسبة الدين أقل من السنة اللي قبلها، والعجز في نفس السنة سالب (أي عجز).",
               "It finds the years when the debt ratio was lower than the year before while the deficit that year was negative (a deficit)."],
        ana: ["زي ما تقل دينك كنسبة من دخلك وانت لسه بتقترض، لأن دخلك كبر أسرع من القرض الجديد.",
              "Like seeing your debt shrink as a share of income while you still borrow, because income grew faster than the new loan."],
        why: ["ده بيوضح إن النمو الاقتصادي نفسه أداة لإدارة الدين، مش بس التقشف.",
              "It shows that growth itself is a debt-management tool, not only austerity."] },
  run: function () {
    var ys = years("WEO_DEBT", "EGY").filter(function (y) { return y < PROJ_FROM; }), hits = [];
    for (var i = 1; i < ys.length; i++) {
      var y = ys[i], d1 = val("WEO_DEBT", "EGY", y), d0 = val("WEO_DEBT", "EGY", y - 1), def = val("FM_BAL", "EGY", y);
      if (d1 !== null && d0 !== null && def !== null && d1 < d0 && def < 0) hits.push(y);
    }
    if (!ys.length) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("سنوات نزل فيها الدين مع عجز", "Years debt fell with a deficit"), String(hits.length), t("من " + (ys.length - 1) + " انتقال", "of " + (ys.length - 1) + " transitions"), hits.join(", ") || "—"]]),
      f: "condition: debt(y) < debt(y−1) AND FM_BAL(y) < 0\ncount = " + hits.length,
      as: t("الدين من WEO_DEBT والعجز من FM_BAL، ومصدران مختلفان ممكن يخلفوا سنة واحدة على الحدود.",
            "Debt is from WEO_DEBT and the deficit from FM_BAL; two sources can disagree by a year at the margin."),
      cn: t(hits.length ? "في " + hits.length + " سنة نزلت نسبة الدين رغم وجود عجز: " + hits.join(", ") + ". في السنين دي النمو الاسمي كان أسرع من العجز، فالمقام كبر أسرع من البسط."
                        : "مفيش سنة في السلسلة نزلت فيها نسبة الدين مع وجود عجز؛ كل انخفاض صاحبه فائض أو تعديل.",
            hits.length ? "In " + hits.length + " years the debt ratio fell despite a deficit: " + hits.join(", ") + ". In those years nominal growth outran the deficit, so the denominator grew faster than the numerator."
                        : "No year in the series saw the debt ratio fall while running a deficit; every fall came with a surplus or an adjustment.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "FM_BAL"],
  t: ["علاقة الدين بالعجز بين الثمانية", "Debt and deficit across the eight"],
  s: ["معامل ارتباط بين نسبة الدين والعجز في آخر سنة مقاسة لكل دولة.", "A correlation between the debt ratio and the deficit at each country's last measured year."],
  ex: { what: ["بيجمع نسبة الدين والعجز لكل دولة في آخر سنة مقاسة، ويحسب معامل ارتباط بيرسون بينهم.",
               "It collects each country's debt ratio and deficit in its last measured year and computes the Pearson correlation between them."],
        ana: ["زي ما تلاحظ إن البيوت اللي دينها أكبر مش بالضرورة هي اللي عجزها أكبر النهاردة: الدين نتيجة سنين، العجز نتيجة سنة.",
              "Like noticing that the most indebted households are not necessarily the ones with the biggest shortfall this month: debt is years of history, the deficit is one year."],
        why: ["فصل الاتنين مهم: العجز قرار سنوي، والدين مخزون تراكمي، والخلط بينهم بيلخبط النقاش.",
              "Separating them matters: the deficit is an annual decision, debt an accumulated stock, and mixing them muddles the debate."] },
  run: function () {
    var rows = rankAt("WEO_DEBT", PROJ_FROM - 1), pairs = [], pts = [];
    rows.forEach(function (r) {
      var b = latest("FM_BAL", "EGY" === r.cty ? "EGY" : r.cty, PROJ_FROM - 1);
      if (b) { pairs.push([r.v, b.v]); pts.push([r.cty, r.v, b.v, r.y, b.y]); }
    });
    var rr = pearson(pairs);
    if (rr === null) return none("لا توجد نقاط كافية.", "Not enough points.");
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), fmt0(rr, 2), "r", t("عدد الدول", "countries") + ": " + pairs.length],
                  [t("القوة", "Strength"), Math.abs(rr) > 0.6 ? t("قوي", "strong") : Math.abs(rr) > 0.3 ? t("متوسط", "moderate") : t("ضعيف", "weak"), "", ""]]) +
        tbl([t("الدولة", "Country"), t("الدين %", "Debt %"), t("السنة", "Year"), t("الرصيد %", "Balance %"), t("سنة الرصيد", "Balance year")],
          pts.map(function (p) { return [esc(cname(p[0])), fmt0(p[1], 1), String(p[3]), fmt0(p[2], 1), String(p[4])]; })),
      f: "r = Pearson(debt, deficit) over " + pairs.length + " countries = " + fmt0(rr, 3),
      as: t("نقطة واحدة لكل دولة، مش سلسلة زمنية. الارتباط بين ثماني نقاط حساس جداً لأي نقطة شاذة، ومش دليل سببية.",
            "One point per country, not a time series. A correlation over eight points is very sensitive to a single outlier and is not evidence of cause."),
      cn: t("الارتباط " + fmt0(rr, 2) + " بين نسبة الدين والعجز في المجموعة. " + (Math.abs(rr) > 0.6 ? "العلاقة قوية في هذه السنة، لكن السبب مش محدد بالاتجاه." : "العلاقة ضعيفة أو متوسطة، وده متوقع لأن الدين مخزون سنين والعجز تدفق سنة واحدة."),
            "The correlation is " + fmt0(rr, 2) + " between the debt ratio and the deficit in the group. " + (Math.abs(rr) > 0.6 ? "The relationship is strong in this year, but the direction of cause is not established." : "The relationship is weak or moderate, as expected since debt is a stock of years and the deficit a single year's flow."))
    };
  }});
