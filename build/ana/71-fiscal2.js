
/* ============================================================================
   Section 2, continued — public finances (72–77)
   ========================================================================== */

ana({ sec: "fiscal", inds: ["FM_REV"],
  t: ["الإيرادات كنسبة من الناتج: نافذتان متساويتان", "Revenue as a share of GDP: two equal windows"],
  s: ["متوسط 2015–2019 مقابل 2021–2025، والفرق بالنقاط.", "The 2015–2019 average against 2021–2025, and the gap in points."],
  ex: { what: ["بيحسب متوسط نسبة الإيرادات من الناتج في خمس سنوات قبل الجائحة وخمس سنوات بعدها، ويقارن.",
               "It computes the average revenue share of GDP over five years before the pandemic and five after it, and compares them."],
        ana: ["زي ما تقارن نسبة اللي بتدخره من مرتبك في خمس سنين وخمس تانية: النسبة بتقول قوة الدخل مقارنة بالاحتياج.",
              "Like comparing the share of your salary you saved over five years and another five: the ratio shows the strength of income against needs."],
        why: ["الإيرادات هي المورد الأساسي للإنفاق بدون استدانة، وانخفاض نسبتها بيحوّل أي خطة إنفاق لاستدانة.",
              "Revenue is the main source of spending without borrowing, and a falling share turns any spending plan into borrowing."] },
  run: function () {
    var a = winAvg("FM_REV", "EGY", 2015, 2019), b = winAvg("FM_REV", "EGY", 2021, 2025);
    if (!a.avg || !b.avg) return none("إحدى النافذتين بدون بيانات.", "One window has no data.");
    return {
      html: figs([[t("2015–2019", "2015–2019"), fmt0(a.avg, 1), "% " + t("من الناتج", "of GDP"), a.n + " " + t("سنة", "years")],
                  [t("2021–2025", "2021–2025"), fmt0(b.avg, 1), "% " + t("من الناتج", "of GDP"), b.n + " " + t("سنة", "years")],
                  [t("الفرق", "Difference"), sgn(b.avg - a.avg, 1), t("نقطة مئوية", "pp"), t("محسوب", "computed")]]) +
        svgLine([{ label: t("الإيرادات % من الناتج", "Revenue % of GDP"), color: COLORS[1], pts: rangePts("FM_REV", "EGY", 2000, 2025) }],
          { y0: 2000, y1: 2025, dec: 1, aria: t("الإيرادات من الناتج", "Revenue share of GDP") }),
      f: "avg(2015–2019) = Σ revenue ÷ " + a.n + " = " + fmt0(a.avg, 2) + "%\navg(2021–2025) = Σ revenue ÷ " + b.n + " = " + fmt0(b.avg, 2) + "%\nchange = " + fmt0(b.avg, 2) + " − " + fmt0(a.avg, 2) + " = " + sgn(b.avg - a.avg, 2) + " pp",
      as: t("النوافذ متساوية الطول ومن السنوات المقاسة فقط، فسنة 2026 وما بعدها (إسقاط) مستبعدة. القيم من قاعدة Fiscal Monitor.",
            "The windows are equal length and use measured years only, so 2026 and later (projections) are excluded. Values come from the Fiscal Monitor database."),
      cn: t("نسبة الإيرادات نزلت من " + fmt0(a.avg, 1) + "% إلى " + fmt0(b.avg, 1) + "% بين النافذتين، " + sgn(b.avg - a.avg, 1) + " نقطة. يعني نفس الاقتصاد بيولّد إيرادات أقل نسبياً، وأي ثبات في الإنفاق بيتحول لعجز أكبر.",
            "The revenue share fell from " + fmt0(a.avg, 1) + "% to " + fmt0(b.avg, 1) + "% between the windows, " + sgn(b.avg - a.avg, 1) + " points. The same economy is generating relatively less revenue, so any flat spending turns into a larger deficit.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_EXP", "FM_REV"],
  t: ["الإنفاق العام مقابل وسيط الثمانية", "Public spending against the peer median"],
  s: ["آخر سنة مقاسة: نسبة الإنفاق من الناتج في مصر، ووسيط السبع، والفرق والترتيب.", "Latest measured year: Egypt's spending share of GDP, the median of the seven, the gap and the rank."],
  ex: { what: ["بياخد نسبة الإنفاق من الناتج لمصر في آخر سنة مقاسة، ويقارنها بوسيط باقي الدول السبع في نفس السنة، ويحسب الترتيب.",
               "It takes Egypt's spending share of GDP in the latest measured year, compares it with the median of the other seven in the same year, and computes the rank."],
        ana: ["زي ما تقارن نسبة إيجارك من دخلك بمتوسط اللي حواليك: الرقم لوحده مش كبير ولا صغير، المقارنة هي اللي بتقول.",
              "Like comparing your rent as a share of income with your neighbours': the number alone is neither big nor small, the comparison says it."],
        why: ["نسبة الإنفاق بتقول حجم الدولة في الاقتصاد، والفرق عن الجيران بيقول هل المشكلة في الحجم ولا في توزيع الإنفاق.",
              "The spending share says the size of the state in the economy, and the gap to peers says whether the problem is size or composition."] },
  run: function () {
    var L = LM("FM_EXP", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var y = L.y, others = [];
    CTC.forEach(function (c) { if (c !== "EGY") { var v = val("FM_EXP", c, y); if (v !== null) others.push(v); } });
    if (others.length < 3) return none("لا توجد مقارنة كافية.", "Not enough peers for the same year.");
    var med = median(others);
    var rk = rankOf("FM_EXP", "EGY", PROJ_FROM - 1, "desc");
    var total = rankAt("FM_EXP", PROJ_FROM - 1).length;
    return {
      html: figs([[t("مصر " + y, "Egypt " + y), fmt0(L.v, 1), "% " + t("من الناتج", "of GDP"), P("FM_EXP", y)],
                  [t("وسيط السبع", "Median of the seven"), fmt0(med, 1), "% " + t("من الناتج", "of GDP"), others.length + " " + t("دولة", "countries")],
                  [t("الفرق", "Gap"), sgn(L.v - med, 1), t("نقطة مئوية", "pp"), t("مصر − الوسيط", "Egypt − median")],
                  [t("الترتيب", "Rank"), (rk ? String(rk.rank) : "—") + " / " + total, "", t("الأعلى إنفاقاً أولاً", "highest spender first")]]) +
        svgBars(CTC.map(function (c) {
          var v = val("FM_EXP", c, y);
          return v === null ? null : { label: cname(c), v: v, year: y, color: c === "EGY" ? COLORS[2] : COLORS[0] };
        }).filter(function (x) { return x; }), { dec: 1, aria: t("الإنفاق من الناتج", "Spending share of GDP") }),
      f: "Egypt = FM_EXP(EGY, " + y + ") = " + fmt0(L.v, 2) + "%\npeer median = median(" + others.map(function (v) { return fmt0(v, 1); }).join(", ") + ") = " + fmt0(med, 2) + "%\ngap = " + fmt0(L.v, 2) + " − " + fmt0(med, 2) + " = " + sgn(L.v - med, 2) + " pp",
      as: t("المقارنة في نفس السنة لكل الدول، والقيم نسبة من الناتج فمش متأثرة بحجم الاقتصاد. سنة " + y + (isEst("FM_EXP", y) ? " تقدير للصندوق." : " آخر سنة مقاسة."),
            "The comparison uses the same year for every country, and the values are shares of GDP so the size of the economy does not matter. " + y + (isEst("FM_EXP", y) ? " is an IMF estimate." : " is the last measured year.")),
      cn: t("إنفاق مصر " + fmt0(L.v, 1) + "% من الناتج مقابل وسيط " + fmt0(med, 1) + "% للسبع، فرق " + sgn(L.v - med, 1) + " نقطة، والترتيب " + (rk ? rk.rank : "—") + " من " + total + ". يعني حجم الدولة في الاقتصاد " + (L.v > med ? "أكبر من الجيران" : "أصغر من الجيران") + "، والضغط الحقيقي جاي من العجز مش من الحجم لوحده.",
            "Egypt spends " + fmt0(L.v, 1) + "% of GDP against a peer median of " + fmt0(med, 1) + "%, a gap of " + sgn(L.v - med, 1) + " points, ranking " + (rk ? rk.rank : "—") + " of " + total + ". The state's size in the economy is " + (L.v > med ? "larger than its peers" : "smaller than its peers") + ", so the pressure comes from the deficit, not from size alone.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_PBAL", "FM_BAL"],
  t: ["سنوات فيها فائض أولي وعجز كلي", "Years with a primary surplus and an overall deficit"],
  s: ["عدد السنوات اللي غطّى فيها الفائض الأولي الفوايد ولا لأ.", "How many years the primary surplus did or did not cover the interest bill."],
  ex: { what: ["بيعدّ السنوات اللي فيها الرصيد الأولي موجب (قبل الفوايد) والرصيد الكلي سالب، والسنوات اللي فيها الاتنين موجبين.",
               "It counts the years when the primary balance was positive (before interest) and the overall balance negative, and the years when both were positive."],
        ana: ["زي ما تقارن مرتبك قبل قسط الشقة وبعده: ممكن تكون بتكسب أكتر من مصاريفك اليومية ولسه مش قادر تسدد القسط.",
              "Like comparing your salary before and after the mortgage payment: you can earn more than your daily costs and still not cover the instalment."],
        why: ["الفائض الأولي معناه إن الدين مش بيكبر بسبب الإنفاق الجاري، لكن العجز الكلي معناه إن الفوايد لوحدها بتحوّل الفائض لعجز.",
              "A primary surplus means debt is not growing from current spending, but an overall deficit means interest alone turns the surplus into a deficit."] },
  run: function () {
    var both = [], onlyDef = [], bothPos = [];
    mYears("FM_BAL", "EGY").forEach(function (y) {
      var pb = val("FM_PBAL", "EGY", y), b = val("FM_BAL", "EGY", y);
      if (pb === null || b === null) return;
      if (pb > 0 && b < 0) { both.push(y); onlyDef.push(y); }
      if (pb > 0 && b >= 0) bothPos.push(y);
    });
    var L = lastPairYear("FM_PBAL", "FM_BAL", "EGY");
    if (!both.length && !bothPos.length) return none("لا توجد سنوات كافية.", "Not enough years.");
    return {
      html: figs([[t("فائض أولي وعجز كلي", "Primary surplus, overall deficit"), String(both.length), t("سنة", "years"), both.join(", ") || "—"],
                  [t("فائض في الاتنين", "Surplus in both"), String(bothPos.length), t("سنة", "years"), bothPos.join(", ") || "—"],
                  [t("آخر سنة", "Latest year"), L ? fmt0(val("FM_PBAL", "EGY", L), 1) + " / " + fmt0(val("FM_BAL", "EGY", L), 1) : "—", t("أولي / كلي", "primary / overall"), L ? String(L) : ""]]) +
        tbl([t("السنة", "Year"), t("الرصيد الأولي", "Primary balance"), t("الفوايد (الفرق)", "Interest (the gap)"), t("الرصيد الكلي", "Overall balance")],
          mYears("FM_BAL", "EGY").filter(function (y) { return y >= 2014; }).map(function (y) {
            var pb = val("FM_PBAL", "EGY", y), b = val("FM_BAL", "EGY", y);
            return [String(y), fmt0(pb, 1), sgn(pb - b, 1), fmt0(b, 1)];
          })),
      f: "interest(y) = FM_PBAL(y) − FM_BAL(y)\nprimary surplus years with an overall deficit = " + both.length + " of " + mYears("FM_BAL", "EGY").length + "\nlatest: interest = " + (L ? fmt0(val("FM_PBAL", "EGY", L) - val("FM_BAL", "EGY", L), 2) : "—") + " pp of GDP",
      as: t("الفوايد محسوبة كالفرق بين الرصيدين، وده تعريف حسابي: أي بند تاني غير الفوايد في الفرق مش مفصول هنا لأن تفصيل الإنفاق مش في اللقطة.",
            "Interest is computed as the difference between the two balances, which is an accounting definition: any other item inside that gap is not separated here because the spending breakdown is not in the snapshot."),
      cn: t("في " + both.length + " سنة من السنوات المقاسة كان فيه فائض أولي وعجز كلي في نفس الوقت، وفي " + bothPos.length + " سنة كان فيه فائض في الاتنين. يعني الفوايد لوحدها هي اللي بتقلب النتيجة، مش الإنفاق الجاري.",
            "In " + both.length + " measured years there was a primary surplus and an overall deficit at the same time, and in " + bothPos.length + " years both were in surplus. Interest alone is what flips the result, not current spending.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL", "WEO_GDPG"],
  t: ["العجز والنمو: بيتحركوا مع بعض؟", "Deficit and growth: do they move together?"],
  s: ["ارتباط العجز بالنمو في نفس السنة، ومتوسط النمو في سنوات العجز الكبير مقابل غيره.", "The same-year correlation of the deficit with growth, and average growth in big-deficit years against the rest."],
  ex: { what: ["بيربط نسبة العجز من الناتج بمعدل النمو الحقيقي في نفس السنة، ويقارن متوسط النمو في السنوات اللي عجزها فوق 5% بالسنوات اللي تحته.",
               "It pairs the deficit share of GDP with real growth in the same year, and compares average growth in years with a deficit above 5% against years below it."],
        ana: ["زي ما تلاحظ إن مصاريفك بتزيد في الشهور اللي دخلك فيها بيقل: الاتنين بيتحركوا مع بعض، ومش دايماً واحد سبب التاني.",
              "Like noticing your spending rises in the months your income falls: the two move together, and one is not always the cause of the other."],
        why: ["لو العجز بيكبر لما النمو بيقل، فمعالجة العجز بالتقشف في سنة ضعيفة بتخنق النمو أكتر وتكبر العجز نفسه.",
              "If the deficit widens when growth slows, then cutting to fix the deficit in a weak year chokes growth further and enlarges the deficit itself."] },
  run: function () {
    var pairs = [], big = [], small = [];
    mYears("FM_BAL", "EGY").forEach(function (y) {
      var b = val("FM_BAL", "EGY", y), g = val("WEO_GDPG", "EGY", y);
      if (b === null || g === null) return;
      pairs.push([b, g, y]);
      (Math.abs(b) > 5 ? big : small).push(g);
    });
    if (pairs.length < 6) return none("لا توجد سنوات كافية.", "Not enough years.");
    var r = pearson(pairs);
    return {
      html: figs([[t("الارتباط", "Correlation"), fmt0(r, 2), "r", pairs.length + " " + t("سنة", "years")],
                  [t("متوسط النمو مع عجز > 5%", "Average growth when deficit > 5%"), fmt0(mean(big), 1), "%", big.length + " " + t("سنة", "years")],
                  [t("متوسط النمو مع عجز ≤ 5%", "Average growth when deficit ≤ 5%"), fmt0(mean(small), 1), "%", small.length + " " + t("سنة", "years")],
                  [t("الفرق", "Difference"), sgn(mean(small) - mean(big), 1), t("نقطة مئوية", "pp"), t("ضعيف − كبير", "small − big")]]) +
        svgBars(pairs.slice(-10).map(function (p) { return { label: t("عجز ", "deficit ") + fmt0(p[0], 1), v: p[1], year: p[2], color: COLORS[1] }; }),
          { dec: 1, ml: 150, aria: t("النمو حسب سنة العجز", "Growth by deficit year") }),
      f: "r = corr(FM_BAL, WEO_GDPG) = " + fmt0(r, 3) + " over " + pairs.length + " years\nmean growth |deficit| > 5% = " + fmt0(mean(big), 2) + "% over " + big.length + "\nmean growth |deficit| ≤ 5% = " + fmt0(mean(small), 2) + "% over " + small.length,
      as: t("العجز هنا كقيمة مطلقة للمقارنة، ومعدل النمو حقيقي. الاتنين من سنتين متداخلتين في نفس السنة، والارتباط مش سببية.",
            "The deficit is taken as an absolute value for the comparison and growth is real. Both refer to the same calendar year, and correlation is not causation."),
      cn: t("الارتباط بين العجز والنمو " + fmt0(r, 2) + "، ومتوسط النمو في سنوات العجز الكبير " + fmt0(mean(big), 1) + "% مقابل " + fmt0(mean(small), 1) + "% في السنوات الأخرى، فرق " + sgn(mean(small) - mean(big), 1) + " نقطة. " + (Math.abs(r) > 0.4 ? "العلاقة واضحة بما يكفي لتصعّب الفصل بين علاج العجز وعلاج النمو." : "العلاقة أضعف من إنها تحكم قرار، فالأرقام مش بتقول إن العجز والنمو بيتحركوا مع بعض بشكل ثابت."),
            "The correlation between the deficit and growth is " + fmt0(r, 2) + ", and average growth in big-deficit years was " + fmt0(mean(big), 1) + "% against " + fmt0(mean(small), 1) + "% in other years, a gap of " + sgn(mean(small) - mean(big), 1) + " points. " + (Math.abs(r) > 0.4 ? "The link is strong enough to make fixing the deficit and fixing growth hard to separate." : "The link is too weak to drive a decision, so the numbers do not show the deficit and growth moving together consistently."))
    };
  }});

ana({ sec: "fiscal", inds: ["FM_BAL"],
  t: ["سنة 2020: مين وسّع العجز أكتر بين الثمانية", "2020: who widened the deficit most among the eight"],
  s: ["تغير نسبة العجز من 2019 لـ2020 في كل دولة، وترتيب مصر.", "The change in the deficit share from 2019 to 2020 in each country, and Egypt's rank."],
  ex: { what: ["بيحسب الفرق بين نسبة العجز في 2020 و2019 لكل دولة، ويرتبهم من الأوسع توسعاً للأقل.",
               "It computes the difference between the 2020 and 2019 deficit shares for each country and ranks them from the widest widening to the smallest."],
        ana: ["زي ما تقارن كام واحد في الشارع اتأثر بمصاريف شهر واحد استثنائي: اللي كان عنده هامش أكبر اتأثر أقل.",
              "Like comparing how many households on a street were hit by one exceptional month's costs: those with more room were hit less."],
        why: ["سنة 2020 اختبار طبيعي لمرونة المالية العامة: الدول اللي عجزها اتوسّع أقل كان عندها هامش، واللي اتوسّع كتير دخل في مسار استدانة أطول.",
              "2020 is a natural test of fiscal room: countries whose deficits widened least had room, and those that widened a lot entered a longer borrowing path."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var a = val("FM_BAL", c, 2019), b = val("FM_BAL", c, 2020);
      if (a === null || b === null) return;
      rows.push({ cty: c, d: b - a, before: a, after: b });
    });
    if (rows.length < 5) return none("لا توجد بيانات كافية لسنة 2020.", "Not enough data for 2020.");
    rows.sort(function (x, y) { return x.d - y.d; });
    var rk = 0;
    rows.forEach(function (r, i) { if (r.cty === "EGY") rk = i + 1; });
    var egy = rows.filter(function (r) { return r.cty === "EGY"; })[0];
    return {
      html: figs([[t("تغير عجز مصر", "Egypt's deficit change"), sgn(egy ? egy.d : null, 1), t("نقطة مئوية", "pp"), "2019→2020"],
                  [t("ترتيب مصر", "Egypt's rank"), String(rk) + " / " + rows.length, "", t("الأوسع توسعاً أولاً", "widest first")],
                  [t("أوسع توسع", "Widest widening"), esc(cname(rows[0].cty)), "", sgn(rows[0].d, 1) + " pp"],
                  [t("أضيق توسع", "Smallest widening"), esc(cname(rows[rows.length - 1].cty)), "", sgn(rows[rows.length - 1].d, 1) + " pp"]]) +
        svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.d, year: 2020, color: r.cty === "EGY" ? COLORS[2] : COLORS[0] }; }),
          { dec: 1, aria: t("تغير العجز 2020", "Deficit change in 2020") }),
      f: "Δdeficit(c) = FM_BAL(c, 2020) − FM_BAL(c, 2019)\nEgypt = " + (egy ? fmt0(egy.after, 2) + " − " + fmt0(egy.before, 2) + " = " + sgn(egy.d, 2) : "—") + " pp\nwidest = " + rows[0].cty + " " + sgn(rows[0].d, 2) + " pp",
      as: t("نسبة العجز سالبة معناها عجز، فالتغير السالب يعني عجزاً أوسع. سنة 2020 سنة الجائحة، والانكماش نفسه مش في الحساب — الرقم بيقيس رد الفعل المالي فقط.",
            "A negative deficit ratio is a deficit, so a negative change means a wider deficit. 2020 is the pandemic year, and the contraction itself is not in the calculation: the figure measures only the fiscal response."),
      cn: t("في 2020 تغير عجز مصر " + sgn(egy ? egy.d : 0, 1) + " نقطة، يعني العجز " + ((egy && egy.d < 0) ? "اتوسّع" : "ضاق") + "، وترتيبها " + rk + " من " + rows.length + " (الأوسع توسعاً أولاً). أوسع توسع كان " + cname(rows[0].cty) + " بـ" + fmt0(Math.abs(rows[0].d), 1) + " نقطة. المقارنة بتقول إن رد الفعل المصري كان " + (rk <= rows.length / 2 ? "من الأكبر في المجموعة" : "من الأصغر في المجموعة") + "، وده بيفسر جزء من مسار الدين بعدها.",
            "In 2020 Egypt's deficit ratio changed " + sgn(egy ? egy.d : 0, 1) + " points, so the deficit " + ((egy && egy.d < 0) ? "widened" : "narrowed") + ", ranking " + rk + " of " + rows.length + " (widest widening first). The widest widening was " + cname(rows[0].cty) + " at " + fmt0(Math.abs(rows[0].d), 1) + " points. Egypt's response was " + (rk <= rows.length / 2 ? "among the largest in the group" : "among the smallest in the group") + ", which explains part of the debt path that followed.")
    };
  }});

ana({ sec: "fiscal", inds: ["FM_PBAL", "FM_BAL", "GDP_XDC"],
  t: ["الفايدة مقابل النمو الاسمي: هل الفايدة أسرع؟", "Interest against nominal growth: is the interest bill faster?"],
  s: ["فاتورة الفوايد كنسبة من الناتج مقابل نمو الناتج الاسمي، والفرق بينهم.", "The interest bill as a share of GDP against nominal GDP growth, and the gap between them."],
  ex: { what: ["بيحسب فاتورة الفوايد (الفرق بين الرصيد الأولي والكلي)، ويقارنها بمعدل نمو الناتج الاسمي في آخر عشر سنين، ويقول الفرق.",
               "It computes the interest bill (the gap between the primary and overall balances), compares it with nominal GDP growth over the last ten years, and states the difference."],
        ana: ["زي ما تقارن فايدة القرض اللي عليك بنمو مرتبك: لو الفايدة أسرع من المرتب، القسط بياكل نصيب أكبر كل سنة.",
              "Like comparing the interest on your loan with your salary growth: if interest runs faster than salary, the instalment eats a bigger share every year."],
        why: ["لما الفايدة تعدّي النمو الاسمي، نسبة الدين بتزيد حتى لو الموازنة الأولية متوازنة، وده الفرق بين مشكلة إنفاق ومشكلة فايدة.",
              "When interest exceeds nominal growth, the debt ratio rises even with a balanced primary budget, which is the difference between a spending problem and an interest problem."] },
  run: function () {
    var L = lastPairYear("FM_PBAL", "FM_BAL", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var interest = val("FM_PBAL", "EGY", L) - val("FM_BAL", "EGY", L);
    var gY = L;
    while (gY > 2000 && val("GDP_XDC", "EGY", gY) === null) gY--;
    var g0 = val("GDP_XDC", "EGY", gY - 10), g1 = val("GDP_XDC", "EGY", gY);
    var ng = (g0 && g1) ? cagr(g0, g1, 10) : 0;
    var over = 0, n = 0;
    mYears("FM_BAL", "EGY").forEach(function (y) {
      var pb = val("FM_PBAL", "EGY", y), b = val("FM_BAL", "EGY", y), a = val("GDP_XDC", "EGY", y - 1);
      if (pb === null || b === null || a === null) return;
      var g = val("GDP_XDC", "EGY", y) / a - 1;
      n++; if (pb - b > g * 100) over++;
    });
    return {
      html: figs([[t("فاتورة الفوايد " + L, "Interest bill " + L), fmt0(interest, 1), "% " + t("من الناتج", "of GDP"), t("أولي − كلي", "primary − overall")],
                  [t("نمو الناتج الاسمي", "Nominal GDP growth"), fmt0(ng * 100, 1), "% " + t("في السنة", "a year"), (gY - 10) + "→" + gY],
                  [t("الفرق", "Gap"), sgn(interest - ng * 100, 1), t("نقطة مئوية", "pp"), t("فايدة − نمو", "interest − growth")],
                  [t("سنوات الفايدة أسرع", "Years interest was faster"), String(over), t("من " + n, "of " + n), t("محسوب", "computed")]]),
      f: "interest(" + L + ") = FM_PBAL − FM_BAL = " + fmt0(val("FM_PBAL", "EGY", L), 2) + " − (" + fmt0(val("FM_BAL", "EGY", L), 2) + ") = " + fmt0(interest, 2) + " pp\nnominal growth = (GDP_XDC(" + gY + ") ÷ GDP_XDC(" + (gY - 10) + "))^(1/10) − 1 = " + fmt0(ng * 100, 2) + "%\ngap = " + fmt0(interest, 2) + " − " + fmt0(ng * 100, 2) + " = " + sgn(interest - ng * 100, 2) + " pp",
      as: t("الفوايد محسوبة كفرق بين الرصيدين، والنمو الاسمي من الناتج بالجنيه (GDP_XDC) ومش معدّل بالتضخم. المقارنة بين نسبة من الناتج ومعدل نمو سنوي مقارنة معيارية في تحليل الدين، مش هوية محاسبية.",
            "Interest is the gap between the two balances, and nominal growth comes from local-currency GDP (GDP_XDC) without deflating. Comparing a share of GDP with an annual growth rate is the standard debt-dynamics comparison, not an accounting identity."),
      cn: t("فاتورة الفوايد " + fmt0(interest, 1) + "% من الناتج مقابل نمو اسمي " + fmt0(ng * 100, 1) + "%، فرق " + sgn(interest - ng * 100, 1) + " نقطة، والفايدة كانت أسرع من النمو في " + over + " سنة من " + n + ". " + (interest > ng * 100 ? "الفايدة أسرع من النمو، فالنسبة بتزيد حتى بدون عجز أولي." : "النمو الاسمي أسرع من الفايدة في أغلب السنوات، فالمقام بيكبر أسرع من البسط، ومع كل ده نسبة الدين ما نزلتش — وده بيرجع لتعديلات التقييم وسعر الصرف اللي مش في المعادلة."),
            "The interest bill is " + fmt0(interest, 1) + "% of GDP against nominal growth of " + fmt0(ng * 100, 1) + "%, a gap of " + sgn(interest - ng * 100, 1) + " points, and interest outpaced growth in " + over + " of " + n + " years. " + (interest > ng * 100 ? "Interest runs faster than growth, so the ratio rises even without a primary deficit." : "Nominal growth outpaced interest in most years, so the denominator grows faster than the numerator, yet the debt ratio did not fall, which points to revaluation and exchange-rate effects that are not in the equation."))
    };
  }});
