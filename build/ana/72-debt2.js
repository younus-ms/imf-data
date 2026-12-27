
/* ============================================================================
   Section 3, continued — debt (78–83)
   ========================================================================== */

ana({ sec: "debt", inds: ["WEO_DEBT", "WEO_GDP"],
  t: ["الدين بالدولار: من كام لكام", "The debt in dollars: from where to where"],
  s: ["الدين كنسبة من الناتج مضروباً في الناتج بالدولار، من 2015 لآخر سنة مقاسة.", "The debt ratio times dollar GDP, from 2015 to the latest measured year."],
  ex: { what: ["بيحوّل نسبة الدين من الناتج لمبلغ بالدولار بضربها في الناتج بالدولار، ويقارن 2015 بآخر سنة مقاسة، ويفصل كم من الزيادة جه من النسبة وكم من الناتج.",
               "It converts the debt ratio into a dollar amount by multiplying it by dollar GDP, compares 2015 with the latest measured year, and separates how much of the rise came from the ratio and how much from GDP."],
        ana: ["زي ما تحسب قيمة شقتك بالدولار مرة في 2015 ومرة النهاردة: السعر بالجنيه ممكن يزيد ونصيبه من دخلك يقل، والرقم بالدولار بيتحرك مع سعر الصرف كمان.",
              "Like valuing your flat in dollars once in 2015 and once today: the pound price can rise while its share of your income falls, and the dollar figure also moves with the exchange rate."],
        why: ["نسبة الدين بتخفي حجم المشكلة، والمبلغ بالدولار بيقول الحقيقة اللي بتتقاس بالعملة الصعبة، والاتنين مهمين لأغراض مختلفة.",
              "The debt ratio hides the size of the problem, and the dollar amount states what is measured in hard currency; both matter, for different purposes."] },
  run: function () {
    var t0 = 2015, L = LM("WEO_DEBT", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var r0 = val("WEO_DEBT", "EGY", t0), g0 = val("WEO_GDP", "EGY", t0);
    var r1 = val("WEO_DEBT", "EGY", L.y), g1 = val("WEO_GDP", "EGY", L.y);
    if (r0 === null || g0 === null || r1 === null || g1 === null) return none("سنة 2015 غير مغطاة.", "2015 is not covered.");
    var d0 = r0 / 100 * g0, d1 = r1 / 100 * g1;
    var gGrowth = g1 / g0 - 1, rChange = (r1 - r0) / 100;
    var fromRatio = (r1 - r0) / 100 * g0;
    var fromGdp = (r1 - r0) / 100 * (g1 - g0);
    var cross = r0 / 100 * (g1 - g0);
    return {
      html: figs([[t("الدين " + t0, "Debt " + t0), bn(d0), t("دولار", "USD"), fmt0(r0, 1) + "% × " + bn(g0)],
                  [t("الدين " + L.y, "Debt " + L.y), bn(d1), t("دولار", "USD"), fmt0(r1, 1) + "% × " + bn(g1)],
                  [t("التغير", "Change"), sgn((d1 / d0 - 1) * 100, 0), "%", (L.y - t0) + " " + t("سنة", "years")],
                  [t("تغير النسبة", "Ratio change"), sgn(r1 - r0, 1), t("نقطة مئوية", "pp"), t("من الناتج", "of GDP")]]) +
        svgLine([{ label: t("الدين بالدولار", "Debt in dollars"), color: COLORS[3], pts: rangePts("WEO_DEBT", "EGY", 2010, L.y).map(function (p) {
          var gv = val("WEO_GDP", "EGY", p[0]);
          return [p[0], (p[1] === null || gv === null) ? null : p[1] / 100 * gv / 1e9];
        }) }], { y0: 2010, y1: L.y, dec: 0, aria: t("الدين بالدولار", "Debt in dollars") }),
      f: "debt_usd(y) = WEO_DEBT(y) ÷ 100 × WEO_GDP(y)\n" + t0 + ": " + fmt0(r0, 1) + "% × " + bn(g0) + " = " + bn(d0) + "\n" + L.y + ": " + fmt0(r1, 1) + "% × " + bn(g1) + " = " + bn(d1) + "\nchange = " + bn(d1) + " ÷ " + bn(d0) + " − 1 = " + sgn((d1 / d0 - 1) * 100, 1) + "%",
      as: t("الناتج بالدولار من WEO، ونسبة الدين من نفس المجموعة، فالاتنين بنفس تعريف الصندوق. المبلغ بالدولار بيتحرك مع سعر الصرف، فالزيادة فيه مش كلها استدانة جديدة.",
            "Dollar GDP comes from the WEO and the debt ratio from the same dataset, so both use the IMF's definition. The dollar amount moves with the exchange rate, so not all of the increase is new borrowing."),
      cn: t("الدين بالدولار زاد من " + bn(d0) + " إلى " + bn(d1) + "، يعني " + sgn((d1 / d0 - 1) * 100, 0) + "% في " + (L.y - t0) + " سنة، في الوقت اللي نسبة الدين من الناتج " + (r1 > r0 ? "زادت " : "نزلت ") + fmt0(Math.abs(r1 - r0), 1) + " نقطة. الفرق بين الرقمين هو أثر سعر الصرف والناتج، مش استدانة إضافية.",
            "The debt in dollars rose from " + bn(d0) + " to " + bn(d1) + ", " + sgn((d1 / d0 - 1) * 100, 0) + "% over " + (L.y - t0) + " years, while the ratio to GDP " + (r1 > r0 ? "rose " : "fell ") + fmt0(Math.abs(r1 - r0), 1) + " points. The gap between the two figures is the exchange-rate and output effect, not extra borrowing.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "FM_BAL", "GDP_XDC"],
  t: ["تفكيك تغير نسبة الدين: العجز مقابل أثر النمو", "Decomposing the debt ratio: deficit against the growth effect"],
  s: ["آخر خمس سنوات مقاسة: كم من التغير جه من العجز وكم من النمو الاسمي وكم ما اتفسرش.", "The last five measured years: how much came from the deficit, from nominal growth, and what is left unexplained."],
  ex: { what: ["بيقسم تغير نسبة الدين لثلاث قطع: العجز مضافاً لسنة، وأثر النمو الاسمي اللي بيكبّر المقام، والباقي اللي المعادلة مش بتفسره.",
               "It splits the change in the debt ratio into three parts: the deficit added for the year, the nominal-growth effect that enlarges the denominator, and the remainder the equation does not explain."],
        ana: ["زي ما تفكك زيادة وزنك لسنة لسنة: كام جه من الأكل وكام جه من إن طولك زاد، والباقي مش معروف.",
              "Like breaking a year's weight gain into what came from eating and what from getting taller, with a remainder you cannot account for."],
        why: ["لو أغلب التغير من العجز، الحل مالي. لو أغلب التغير من النمو، الحل في الاقتصاد الحقيقي. التفكيك بيقول فين الضغط.",
              "If most of the change comes from the deficit, the fix is fiscal. If it comes from growth, the fix is in the real economy. The split says where the pressure is."] },
  run: function () {
    var ys = mYears("WEO_DEBT", "EGY");
    if (ys.length < 6) return none("لا توجد سنوات كافية.", "Not enough years.");
    var y1 = ys[ys.length - 1], y0 = y1 - 5;
    if (val("WEO_DEBT", "EGY", y0) === null) return none("سنة البداية غير مغطاة.", "The starting year is not covered.");
    var defSum = 0, growthSum = 0, rows = [];
    for (var y = y0 + 1; y <= y1; y++) {
      var sPrev = val("WEO_DEBT", "EGY", y - 1), sNow = val("WEO_DEBT", "EGY", y);
      var bal = val("FM_BAL", "EGY", y), g0 = val("GDP_XDC", "EGY", y - 1), g1 = val("GDP_XDC", "EGY", y);
      if (sPrev === null || sNow === null || bal === null || !g0 || !g1) continue;
      var g = g1 / g0 - 1;
      var dCon = (-bal) / (1 + g);
      var gCon = -(g / (1 + g)) * sPrev;
      defSum += dCon; growthSum += gCon;
      rows.push([String(y), fmt0(sPrev, 1), sgn(dCon, 1), sgn(gCon, 1), sgn(sNow - sPrev, 1)]);
    }
    var s0 = val("WEO_DEBT", "EGY", y0), sN = val("WEO_DEBT", "EGY", y1);
    var actual = sN - s0, resid = actual - defSum - growthSum;
    return {
      html: figs([[t("تغير النسبة", "Change in the ratio"), sgn(actual, 1), t("نقطة مئوية", "pp"), y0 + "→" + y1],
                  [t("من العجز", "From the deficit"), sgn(defSum, 1), t("نقطة مئوية", "pp"), t("مساهمة", "contribution")],
                  [t("من النمو الاسمي", "From nominal growth"), sgn(growthSum, 1), t("نقطة مئوية", "pp"), t("مساهمة", "contribution")],
                  [t("الباقي", "Remainder"), sgn(resid, 1), t("نقطة مئوية", "pp"), t("مش مفسر", "unexplained")]]) +
        tbl([t("السنة", "Year"), t("النسبة قبلها", "Ratio before"), t("أثر العجز", "Deficit effect"), t("أثر النمو", "Growth effect"), t("التغير الفعلي", "Actual change")], rows) +
        cap(t("أثر العجز موجب (بيزوّد الدين)، وأثر النمو سالب (بينقصه) لما النمو موجب. الباقي عادة تعديلات مخزون-تدفق وتغير سعر الصرف وإعادة تقييم، ومش مفصول في اللقطة.",
              "The deficit effect is positive (it adds to debt) and the growth effect is negative (it reduces debt) when growth is positive. The remainder is usually stock-flow adjustments, exchange-rate moves and revaluation, which the snapshot does not separate.")),
      f: "s(t) = s(t−1) + (−FM_BAL(t)) ÷ (1 + g(t)) − g(t) ÷ (1 + g(t)) × s(t−1)\ns(" + y0 + ") = " + fmt0(s0, 2) + "%   s(" + y1 + ") = " + fmt0(sN, 2) + "%   actual = " + sgn(actual, 2) + " pp\ndeficit part = " + sgn(defSum, 2) + "   growth part = " + sgn(growthSum, 2) + "   remainder = " + sgn(resid, 2),
      as: t("المعادلة تقريب قياسي لمسار الدين، وg هو نمو الناتج الاسمي بالجنيه. الباقي مش خطأ في الحساب: هو كل ما المعادلة مش بتشمله.",
            "The equation is the standard debt-dynamics approximation and g is nominal GDP growth in pounds. The remainder is not an arithmetic error: it is everything the equation does not include."),
      cn: t("في خمس سنوات، نسبة الدين تغيرت " + sgn(actual, 1) + " نقطة، منها " + sgn(defSum, 1) + " من العجز و" + sgn(growthSum, 1) + " من النمو الاسمي، وباقي " + sgn(resid, 1) + " نقطة. " + (Math.abs(resid) > Math.abs(actual) * 0.5 ? "الباقي كبير، فالمعادلة لوحدها مش كافية لتفسير المسار، وفيه عوامل تانية بتتحرك في نفس الوقت." : "العجز وأثر النمو بيفسروا أغلب الحركة، والباقي ثانوي."),
            "Over five years the debt ratio changed " + sgn(actual, 1) + " points, of which " + sgn(defSum, 1) + " from the deficit and " + sgn(growthSum, 1) + " from nominal growth, leaving " + sgn(resid, 1) + " points. " + (Math.abs(resid) > Math.abs(actual) * 0.5 ? "The remainder is large, so the equation alone cannot explain the path and other factors are moving at the same time." : "The deficit and the growth effect explain most of the movement, and the remainder is secondary."))
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "WEO_GDP", "WEO_GDPPC"],
  t: ["دين الحكومة لكل فرد بالدولار", "Government debt per person in dollars"],
  s: ["الدين بالدولار مقسوماً على عدد السكان المستنتج من الناتج ونصيب الفرد، ومقارنته بالثمانية.", "The dollar debt divided by the implied population, compared across the eight."],
  ex: { what: ["بيحوّل الدين لمبلغ بالدولار، ويقسمه على عدد السكان المستنتج من الناتج ونصيب الفرد، ويقارن مصر بالثمانية.",
               "It converts the debt into dollars, divides by the population implied by GDP and GDP per capita, and compares Egypt with the eight."],
        ana: ["زي ما تحسب نصيب كل فرد في العيلة من قرض العيلة: المبلغ الإجمالي بيقول حجم القرض، والنصيب بيقول الثقل الحقيقي على الشخص.",
              "Like working out each family member's share of the family loan: the total gives the size, the share gives the real weight on one person."],
        why: ["الدين كنسبة من الناتج بيتأثر بحجم الاقتصاد، والدين للفرد بيقرب المقارنة من الشخص، والاتنين بيرسموا صورة مختلفة.",
              "Debt as a share of GDP depends on the size of the economy, while debt per person brings the comparison closer to the individual, and the two draw a different picture."] },
  run: function () {
    var L = LM("WEO_DEBT", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var rows = [];
    CTC.forEach(function (c) {
      var r = val("WEO_DEBT", c, L.y), g = val("WEO_GDP", c, L.y), p = val("WEO_GDPPC", c, L.y);
      if (r === null || g === null || p === null || p <= 0) return;
      var pop = g / p;
      rows.push({ cty: c, per: r / 100 * g / pop });
    });
    if (rows.length < 4) return none("لا توجد مقارنة كافية.", "Not enough countries for the comparison.");
    rows.sort(function (a, b) { return b.per - a.per; });
    var egy = null, rank = 0;
    rows.forEach(function (r, i) { if (r.cty === "EGY") { egy = r; rank = i + 1; } });
    if (!egy) return none("مصر مش في المقارنة.", "Egypt is not in the comparison.");
    return {
      html: figs([[t("دين مصر للفرد", "Egypt's debt per person"), fmt0(egy.per, 0), t("دولار", "USD"), String(L.y)],
                  [t("الترتيب", "Rank"), rank + " / " + rows.length, "", t("الأعلى أولاً", "highest first")],
                  [t("الأعلى في المجموعة", "Highest in the group"), esc(cname(rows[0].cty)), "", fmt0(rows[0].per, 0) + " " + t("دولار", "USD")],
                  [t("وسيط الثمانية", "Median of the eight"), fmt0(median(rows.map(function (r) { return r.per; })), 0), t("دولار", "USD"), t("محسوب", "computed")]]) +
        svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.per, year: L.y, color: r.cty === "EGY" ? COLORS[2] : COLORS[0] }; }),
          { dec: 0, aria: t("دين الحكومة للفرد", "Government debt per person") }),
      f: "debt per person = WEO_DEBT ÷ 100 × WEO_GDP ÷ population\nEgypt: " + fmt0(val("WEO_DEBT", "EGY", L.y), 1) + "% × " + bn(val("WEO_GDP", "EGY", L.y)) + " ÷ " + fmt0(popOf("EGY", L.y) / 1e6, 1) + " m = " + fmt0(egy.per, 0) + " USD",
      as: t("عدد السكان مش مؤشر منشور في اللقطة، لكنه مستنتج من الناتج ونصيب الفرد، والاتنين من نفس المجموعة فالنسبة بينهم متسقة. الدين إجمالي وليس صافي أصول.",
            "Population is not a published indicator in the snapshot; it is inferred from GDP and GDP per capita, both from the same dataset, so their ratio is consistent. The debt is gross, not net of assets."),
      cn: t("نصيب الفرد من دين الحكومة في مصر " + fmt0(egy.per, 0) + " دولار سنة " + L.y + "، والترتيب " + rank + " من " + rows.length + "، ووسيط المجموعة " + fmt0(median(rows.map(function (r) { return r.per; })), 0) + " دولار. الرقم ده بيربط الدين بشخص، وبيوضح إن " + (rank <= rows.length / 2 ? "ثقل الدين في مصر أعلى من نصف المجموعة" : "ثقل الدين في مصر أقل من نصف المجموعة") + " بمقياس الفرد.",
            "Government debt per person in Egypt was " + fmt0(egy.per, 0) + " dollars in " + L.y + ", ranking " + rank + " of " + rows.length + ", with the group median at " + fmt0(median(rows.map(function (r) { return r.per; })), 0) + ". The figure ties the debt to a person and shows Egypt's burden is " + (rank <= rows.length / 2 ? "heavier than half the group" : "lighter than half the group") + " on that measure.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT"],
  t: ["سنوات فوق 80% و90% من الناتج", "Years above 80% and 90% of GDP"],
  s: ["عدد السنوات فوق حدّين، وأطول سلسلة فوق الحد الأدنى.", "The number of years above two thresholds, and the longest run above the lower one."],
  ex: { what: ["بيعدّ السنوات اللي فيها نسبة الدين تعدّت 80% و90% من الناتج منذ 1998، ويدور على أطول سلسلة متصلة فوق 80%.",
               "It counts the years the debt ratio passed 80% and 90% of GDP since 1998, and finds the longest unbroken run above 80%."],
        ana: ["زي ما تعدّ كام سنة قضيتها فوق حد معين من الضغط: العدد بيقول المدة، والسلسلة بتقول الاستمرارية.",
              "Like counting how many years you spent above a certain pressure level: the count gives the duration and the run gives the continuity."],
        why: ["الحدود دي بتستخدم في تقييم قدرة الدين على الاستدامة، والمدة فوق الحد بتقول إن المشكلة هيكلية مش سنة واحدة.",
              "These thresholds are used in assessing debt sustainability, and the time above them says the problem is structural, not a single year."] },
  run: function () {
    var ys = mYears("WEO_DEBT", "EGY");
    if (ys.length < 10) return none("لا توجد سنوات كافية.", "Not enough years.");
    var over80 = ys.filter(function (y) { return val("WEO_DEBT", "EGY", y) > 80; });
    var over90 = ys.filter(function (y) { return val("WEO_DEBT", "EGY", y) > 90; });
    var run = 0, best = 0, end = null;
    ys.forEach(function (y) {
      if (val("WEO_DEBT", "EGY", y) > 80) { run++; if (run > best) { best = run; end = y; } } else run = 0;
    });
    return {
      html: figs([[t("سنوات فوق 80%", "Years above 80%"), String(over80.length), t("من " + ys.length, "of " + ys.length), ys[0] + "–" + ys[ys.length - 1]],
                  [t("سنوات فوق 90%", "Years above 90%"), String(over90.length), t("من " + ys.length, "of " + ys.length), over90.length ? over90[0] + "–" + over90[over90.length - 1] : "—"],
                  [t("أطول سلسلة فوق 80%", "Longest run above 80%"), String(best), t("سنة", "years"), end ? (end - best + 1) + "–" + end : "—"],
                  [t("آخر نسبة", "Latest ratio"), fmt0(val("WEO_DEBT", "EGY", ys[ys.length - 1]), 1), "% " + t("من الناتج", "of GDP"), String(ys[ys.length - 1])]]) +
        svgLine([{ label: t("نسبة الدين", "Debt ratio"), color: COLORS[5], pts: rangePts("WEO_DEBT", "EGY", ys[0], ys[ys.length - 1]) }],
          { y0: ys[0], y1: ys[ys.length - 1], dec: 1, aria: t("نسبة الدين من الناتج", "Debt ratio to GDP") }),
      f: "count = |{ y : WEO_DEBT(y) > 80 }| = " + over80.length + " of " + ys.length + "\ncount > 90 = " + over90.length + "\nlongest run > 80 = " + best + (end ? " years, ending " + end : ""),
      as: t("الحدان 80% و90% اختيار تحليلي شائع في أدبيات الدين، ومش قاعدة رسمية. السنوات من 1998 لآخر سنة مقاسة، والإسقاطات مستبعدة.",
            "The 80% and 90% lines are a common choice in the debt literature, not an official rule. Years run from 1998 to the last measured year, with projections excluded."),
      cn: t("مصر قضت " + over80.length + " سنة من " + ys.length + " فوق 80% من الناتج، و" + over90.length + " سنة فوق 90%، وأطول سلسلة متصلة " + best + " سنة" + (end ? " انتهت في " + end : "") + ". المدة دي بتقول إن الدين مش حالة طارئة، وأن التصحيح محتاج سنين مش موازنة واحدة.",
            "Egypt spent " + over80.length + " of " + ys.length + " years above 80% of GDP and " + over90.length + " above 90%, with the longest unbroken run at " + best + " years" + (end ? ", ending in " + end : "") + ". That duration says the debt is not an emergency but a standing condition, and correcting it needs years, not one budget.")
    };
  }});

ana({ sec: "debt", inds: ["GDD_GG", "WEO_DEBT"],
  t: ["قاعدتان لنفس الدين في تركيا: أوسع فجوة", "Two databases on Turkey's debt: the widest gap"],
  s: ["الفرق بين GDD وWEO في تركيا سنة بسنة، وأكبر فرق وسنته.", "The GDD–WEO gap for Turkey year by year, with the largest gap and its year."],
  ex: { what: ["بياخد المؤشرين اللي بيقيسوا نفس الشيء (دين الحكومة كنسبة من الناتج) من قاعدتين مختلفتين في تركيا، ويحسب الفرق بينهم كل سنة.",
               "It takes the two indicators that measure the same thing (government debt as a share of GDP) from two different databases for Turkey, and computes the gap in each year."],
        ana: ["زي ما تلاقي نفس الفاتورة في تطبيقين بسعرين مختلفين: الفرق مش خطأ في الجمع، لكن تعريف مختلف للفاتورة.",
              "Like finding the same bill at two different totals in two apps: the difference is not arithmetic, it is a different definition of the bill."],
        why: ["لما قاعدتان رسميتان يقولوا رقمين مختلفين لنفس السنة، لازم تعرف مين بتستخدم قبل ما تبني عليه قراراً.",
              "When two official databases give different numbers for the same year, you have to know which one you are using before building a decision on it."] },
  run: function () {
    var rows = [];
    years("GDD_GG", "TUR").forEach(function (y) {
      var a = val("GDD_GG", "TUR", y), b = val("WEO_DEBT", "TUR", y);
      if (a === null || b === null) return;
      rows.push({ y: y, gdd: a, weo: b, d: b - a });
    });
    if (rows.length < 5) return none("لا توجد سنوات مشتركة.", "No shared years.");
    var worst = rows.slice().sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); })[0];
    var last = rows[rows.length - 1];
    var avg = mean(rows.map(function (r) { return Math.abs(r.d); }));
    return {
      html: figs([[t("عدد السنوات المشتركة", "Shared years"), String(rows.length), t("سنة", "years"), rows[0].y + "–" + last.y],
                  [t("أكبر فرق", "Largest gap"), sgn(worst.d, 1), t("نقطة مئوية", "pp"), String(worst.y)],
                  [t("متوسط الفرق المطلق", "Mean absolute gap"), fmt0(avg, 1), t("نقطة مئوية", "pp"), t("على كل السنوات", "over all years")],
                  [t("آخر سنة", "Latest year"), sgn(last.d, 1), t("نقطة مئوية", "pp"), String(last.y)]]) +
        tbl([t("السنة", "Year"), "GDD", "WEO", t("الفرق", "Gap")], rows.map(function (r) { return [String(r.y), fmt0(r.gdd, 1), fmt0(r.weo, 1), sgn(r.d, 1)]; })),
      f: "gap(y) = WEO_DEBT(TUR, y) − GDD_GG(TUR, y)\nlargest = " + fmt0(worst.weo, 2) + " − " + fmt0(worst.gdd, 2) + " = " + sgn(worst.d, 2) + " pp in " + worst.y + "\nmean |gap| = " + fmt0(avg, 2) + " pp over " + rows.length + " years",
      as: t("تركيا هي الدولة الوحيدة في اللقطة اللي عندها المؤشرين في نفس الوقت، فالمقارنة ممكنة فيها بس. الاتنين إجمالي دين حكومة كنسبة من الناتج لكن من مسحين مختلفين.",
            "Turkey is the only country in the snapshot with both indicators at once, so the comparison is possible there alone. Both are gross government debt as a share of GDP but from two different surveys."),
      cn: t("القاعدتان بتختلفوا في تركيا بمتوسط " + fmt0(avg, 1) + " نقطة، وأكبر فرق " + sgn(worst.d, 1) + " نقطة سنة " + worst.y + ". يعني رقم الدين مش رقم واحد، والاختيار بين المصدرين بيغيّر الاستنتاج، فلازم المصدر يتذكر مع الرقم.",
            "The two databases differ on Turkey by " + fmt0(avg, 1) + " points on average, with the widest gap at " + sgn(worst.d, 1) + " points in " + worst.y + ". The debt figure is not a single number: the choice of source changes the conclusion, so the source must travel with the number.")
    };
  }});

ana({ sec: "debt", inds: ["WEO_DEBT", "GDD_PRIV"],
  t: ["إجمالي الدين على الاقتصاد مقابل وسيط الثمانية", "Total debt on the economy against the peer median"],
  s: ["دين الحكومة + دين القطاع الخاص في أحدث سنة مشتركة، ومقارنتهم بالمجموعة.", "Government debt plus private debt in the latest shared year, compared with the group."],
  ex: { what: ["بيجمع دين الحكومة ودين القطاع الخاص كنسبة من الناتج، ويقارن مصر بباقي الدول في أحدث سنة عندها بيانات للاتنين.",
               "It adds government debt and private-sector debt as shares of GDP, and compares Egypt with the rest in the latest year where both exist."],
        ana: ["زي ما تجمع قرض البيت وقرض العربية وقروض الشغل لما تحسب الضغط الكلي على ميزانيتك، مش قرض واحد بس.",
              "Like adding the mortgage, the car loan and the business loans when you work out total pressure on your budget, not one loan alone."],
        why: ["الاقتصاد اللي دينه الحكومي عالي وقطاعه الخاص مش مدين أقل تعرضاً للأزمات من اقتصاد الدين فيه موزع. الإجمالي هو اللي بيتقاس.",
              "An economy with high public debt and little private borrowing is less exposed than one where debt is spread. The total is what gets measured."] },
  run: function () {
    var y = null, best = 0;
    for (var yy = 2024; yy >= 2010; yy--) {
      var cnt = 0;
      CTC.forEach(function (c) { if (val("WEO_DEBT", c, yy) !== null && val("GDD_PRIV", c, yy) !== null) cnt++; });
      if (cnt > best) { best = cnt; y = yy; }
    }
    if (!y || best < 4) return none("لا توجد سنة مشتركة كافية.", "No year with enough shared data.");
    var rows = [];
    CTC.forEach(function (c) {
      var a = val("WEO_DEBT", c, y), b = val("GDD_PRIV", c, y);
      if (a === null || b === null) return;
      rows.push({ cty: c, total: a + b, pub: a, priv: b });
    });
    rows.sort(function (a, b) { return b.total - a.total; });
    var egy = null, rank = 0;
    rows.forEach(function (r, i) { if (r.cty === "EGY") { egy = r; rank = i + 1; } });
    if (!egy) return none("مصر مش في السنة المشتركة.", "Egypt is not in the shared year.");
    var med = median(rows.filter(function (r) { return r.cty !== "EGY"; }).map(function (r) { return r.total; }));
    return {
      html: figs([[t("مصر: حكومي", "Egypt: public"), fmt0(egy.pub, 1), "%", String(y)],
                  [t("مصر: خاص", "Egypt: private"), fmt0(egy.priv, 1), "%", String(y)],
                  [t("الإجمالي", "Total"), fmt0(egy.total, 1), "% " + t("من الناتج", "of GDP"), t("الترتيب " + rank + " / " + rows.length, "rank " + rank + " / " + rows.length)],
                  [t("وسيط الباقي", "Median of the rest"), fmt0(med, 1), "% " + t("من الناتج", "of GDP"), t("الفرق", "gap") + " " + sgn(egy.total - med, 1)]]) +
        svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.total, year: y, color: r.cty === "EGY" ? COLORS[2] : COLORS[0] }; }),
          { dec: 1, aria: t("إجمالي الدين", "Total debt") }),
      f: "total = WEO_DEBT + GDD_PRIV\nEgypt = " + fmt0(egy.pub, 1) + " + " + fmt0(egy.priv, 1) + " = " + fmt0(egy.total, 1) + "% of GDP\npeer median = " + fmt0(med, 1) + "%   gap = " + sgn(egy.total - med, 1) + " pp",
      as: t("السنة " + y + " هي أحدث سنة فيها المؤشرين لأغلب الدول. دين الحكومة من WEO ودين القطاع الخاص من GDD، والاتنين إجمالي مش صافي.",
            y + " is the latest year with both indicators for most countries. Government debt comes from the WEO and private debt from the GDD, and both are gross rather than net."),
      cn: t("إجمالي الدين على الاقتصاد المصري " + fmt0(egy.total, 1) + "% من الناتج سنة " + y + " (" + fmt0(egy.pub, 1) + "% حكومي و" + fmt0(egy.priv, 1) + "% خاص)، مقابل وسيط " + fmt0(med, 1) + "% للباقي، وترتيب مصر " + rank + " من " + rows.length + ". التركيبة مهمة: " + (egy.pub > egy.priv ? "الدين الحكومي هو الأكبر، فالضغط مالي عام." : "دين القطاع الخاص هو الأكبر، فالضغط في الميزانيات الخاصة."),
            "Total debt on Egypt's economy was " + fmt0(egy.total, 1) + "% of GDP in " + y + " (" + fmt0(egy.pub, 1) + "% public and " + fmt0(egy.priv, 1) + "% private) against a peer median of " + fmt0(med, 1) + "%, ranking " + rank + " of " + rows.length + ". The mix matters: " + (egy.pub > egy.priv ? "public debt is the larger part, so the pressure is on the public budget." : "private debt is the larger part, so the pressure is on private balance sheets."))
    };
  }});
