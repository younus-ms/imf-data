
/* ============================================================================
   Section 6, continued — across indicators (97–102)
   ========================================================================== */

ana({ sec: "cross", inds: ["WEO_GDP", "GDP_XDC", "FX"],
  t: ["الاقتصاد بيتقيّم بطريقتين: دولار WEO مقابل الناتج المحلي ÷ سعر الصرف", "The economy valued two ways: WEO dollars against local GDP over the exchange rate"],
  s: ["نفس الناتج من مصدرين، والفرق بينهم، وأوسع فجوة بين الثمانية.", "The same output from two sources, the gap between them, and the widest gap in the group."],
  ex: { what: ["بياخد الناتج بالدولار من WEO، ويقارنه بالناتج بالجنيه مقسوماً على سعر الصرف السنوي، ويحسب الفرق لكل دولة.",
               "It takes dollar GDP from the WEO and compares it with local-currency GDP divided by the annual exchange rate, computing the gap for each country."],
        ana: ["زي ما تحسب مرتبك بالدولار مرة بسعر البنك ومرة بسعر السوق: الرقم واحد، والنتيجة مختلفة، والفرق هو مصدر الحساب.",
              "Like converting your salary at the bank rate and at the market rate: one salary, two results, and the gap is the conversion method."],
        why: ["لو الرقمين مختلفين بنسبة كبيرة، فمقارنة نصيب الفرد أو الدين بالدولار بتتغير حسب المصدر، ولازم المصدر يتذكر مع الرقم.",
              "If the two differ materially, per-capita or debt comparisons in dollars change with the source, so the source has to travel with the number."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var y = null;
      mYears("WEO_GDP", c).forEach(function (yy2) {
        if (val("GDP_XDC", c, yy2) !== null && val("FX", c, yy2) !== null) y = yy2;
      });
      if (!y) return;
      var w = val("WEO_GDP", c, y), g = val("GDP_XDC", c, y), f = val("FX", c, y);
      if (w === null || g === null || !f) return;
      var implied = g / f;
      rows.push({ cty: c, y: y, weo: w, imp: implied, gap: (implied / w - 1) * 100 });
    });
    if (rows.length < 4) return none("لا توجد بيانات كافية.", "Not enough countries.");
    var egy = rows.filter(function (r) { return r.cty === "EGY"; })[0];
    var wide = rows.slice().sort(function (a, b) { return Math.abs(b.gap) - Math.abs(a.gap); })[0];
    return {
      html: figs([[t("مصر: WEO", "Egypt: WEO"), bn(egy.weo), t("دولار", "USD"), String(egy.y)],
                  [t("مصر: محلي ÷ سعر الصرف", "Egypt: local ÷ exchange rate"), bn(egy.imp), t("دولار", "USD"), String(egy.y)],
                  [t("الفرق", "Gap"), sgn(egy.gap, 1), "%", t("محسوب", "computed")],
                  [t("أوسع فجوة", "Widest gap"), esc(cname(wide.cty)), sgn(wide.gap, 1) + "%", String(wide.y)]]) +
        svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.gap, year: r.y, color: r.cty === "EGY" ? COLORS[2] : COLORS[0] }; }),
          { dec: 1, aria: t("فرق تقييم الناتج", "GDP valuation gap") }),
      f: "implied(y) = GDP_XDC(y) ÷ FX(y)\ngap = implied ÷ WEO_GDP − 1\nEgypt " + egy.y + ": " + fmt0(val("GDP_XDC", "EGY", egy.y) / 1e12, 3) + " trn EGP ÷ " + fmt0(val("FX", "EGY", egy.y), 2) + " = " + bn(egy.imp) + " vs " + bn(egy.weo) + " → " + sgn(egy.gap, 1) + "%",
      as: t("سعر الصرف هنا متوسط سنوي، وWEO بيستخدم تحويلاً خاصاً بيه ومعدلات نمو بالدولار. الفرق مش خطأ حسابي، لكنه فرق منهج ومصدر بيانات، وسنة كل دولة هي آخر سنة عندها المؤشرين.",
            "The exchange rate here is an annual average, and the WEO uses its own conversion and dollar growth rates. The gap is not an arithmetic error but a difference of method and data source, and each country's year is the latest with both indicators."),
      cn: t("ناتج مصر بالدولار " + bn(egy.weo) + " من WEO مقابل " + bn(egy.imp) + " من الناتج المحلي مقسوماً على سعر الصرف، فرق " + sgn(egy.gap, 1) + "%. يعني أي رقم بالدولار في التطبيق ده بيعتمد على المصدر، والفرق بين المصدرين في مصر " + fmt0(Math.abs(egy.gap), 0) + " نقطة مئوية كاملة.",
            "Egypt's dollar output is " + bn(egy.weo) + " from the WEO against " + bn(egy.imp) + " from local GDP over the exchange rate, a gap of " + sgn(egy.gap, 1) + "%. Any dollar figure in this app therefore depends on its source, and the gap between the two sources in Egypt is " + fmt0(Math.abs(egy.gap), 0) + " percentage points.")
    };
  }});

ana({ sec: "cross", inds: ["WEO_GDPPC", "WEO_GDPPC_XDC", "FX"],
  t: ["نفس الفرد بعملتين: الفجوة هي سعر الصرف", "The same person in two currencies: the gap is the exchange rate"],
  s: ["تغير نصيب الفرد بالجنيه مقابل بالدولار، وسعر الصرف الضمني مقابل الفعلي.", "The change in per-capita output in pounds against dollars, and the implied against the actual exchange rate."],
  ex: { what: ["بيقارن تغير نصيب الفرد بالجنيه بتغيره بالدولار على عشر سنين، ويستنتج منه سعر الصرف الضمني، ويقارنه بسعر الصرف الفعلي.",
               "It compares the ten-year change in per-capita output in pounds with the change in dollars, derives the implied exchange rate from the two, and compares it with the actual rate."],
        ana: ["زي ما تلاحظ إن مرتبك زاد 100% بالجنيه وزاد 20% بالدولار: الفرق بين الرقمين هو حركة العملة، مش تحسن إضافي.",
              "Like noticing your salary rose 100% in pounds and 20% in dollars: the difference between the two is the currency's move, not extra improvement."],
        why: ["الفصل بين ما جه من النمو الحقيقي وما جه من سعر الصرف هو أساس أي مقارنة دولية، والفرق بين الرقمين هو اللي بيتحس في الأسعار المستوردة.",
              "Separating what came from real growth and what from the exchange rate is the basis of any international comparison, and the gap is what shows up in imported prices."] },
  run: function () {
    var ys = mYears("WEO_GDPPC", "EGY");
    if (ys.length < 11) return none("لا توجد سنوات كافية.", "Not enough years.");
    var y1 = ys[ys.length - 1], y0 = y1 - 10;
    var u0 = val("WEO_GDPPC", "EGY", y0), u1 = val("WEO_GDPPC", "EGY", y1);
    var x0 = val("WEO_GDPPC_XDC", "EGY", y0), x1 = val("WEO_GDPPC_XDC", "EGY", y1);
    var f0 = val("FX", "EGY", y0), f1 = val("FX", "EGY", y1);
    if (u0 === null || u1 === null || x0 === null || x1 === null || !f0 || !f1) return none("البيانات ناقصة.", "Data are missing.");
    var chU = (u1 / u0 - 1) * 100, chX = (x1 / x0 - 1) * 100;
    var implied = (x1 / x0) / (u1 / u0);
    var actual = f1 / f0;
    return {
      html: figs([[t("بالجنيه", "In pounds"), sgn(chX, 0), "%", y0 + "→" + y1],
                  [t("بالدولار", "In dollars"), sgn(chU, 0), "%", y0 + "→" + y1],
                  [t("سعر الصرف الضمني", "Implied exchange rate"), fmt0(implied, 2), "×", t("من الرقمين", "from the two")],
                  [t("سعر الصرف الفعلي", "Actual exchange rate"), fmt0(actual, 2), "×", t("من بيانات الصرف", "from the FX series")],
                  [t("الفرق", "Gap"), sgn((implied / actual - 1) * 100, 1), "%", t("ضمني ÷ فعلي", "implied ÷ actual")]]) +
        svgLine([{ label: t("بالجنيه", "In pounds"), color: COLORS[1], pts: rangePts("WEO_GDPPC_XDC", "EGY", y0, y1).map(function (p) { return [p[0], p[1] === null ? null : p[1] / val("WEO_GDPPC_XDC", "EGY", y0) * 100]; }) },
                 { label: t("بالدولار", "In dollars"), color: COLORS[0], pts: rangePts("WEO_GDPPC", "EGY", y0, y1).map(function (p) { return [p[0], p[1] === null ? null : p[1] / val("WEO_GDPPC", "EGY", y0) * 100]; }) }],
          { y0: y0, y1: y1, dec: 0, aria: t("نصيب الفرد بعملتين", "Per-capita output in two currencies") }),
      f: "implied FX ratio = (GDPPC_XDC(" + y1 + ") ÷ GDPPC_XDC(" + y0 + ")) ÷ (GDPPC(" + y1 + ") ÷ GDPPC(" + y0 + "))\n= " + fmt0(x1 / x0, 3) + " ÷ " + fmt0(u1 / u0, 3) + " = " + fmt0(implied, 3) + "\nactual = FX(" + y1 + ") ÷ FX(" + y0 + ") = " + fmt0(f1, 2) + " ÷ " + fmt0(f0, 2) + " = " + fmt0(actual, 3) + "\ngap = " + sgn((implied / actual - 1) * 100, 1) + "%",
      as: t("السنتان من نفس المجموعة (WEO). أي فرق بين الضمني والفعلي بييجي من استخدام WEO لتحويل مختلف عن متوسط سعر الصرف السنوي.",
            "Both years come from the same dataset (WEO). Any gap between the implied and actual rates comes from the WEO using a conversion different from the annual average exchange rate."),
      cn: t("نصيب الفرد تغير " + sgn(chX, 0) + "% بالجنيه و" + sgn(chU, 0) + "% بالدولار في عشر سنين. الفرق بين الرقمين هو أثر سعر الصرف، والضمني يطابق الفعلي بفرق " + sgn((implied / actual - 1) * 100, 1) + "%، فالرقمين متسقين ومش متضاربين.",
            "Per-capita output changed " + sgn(chX, 0) + "% in pounds and " + sgn(chU, 0) + "% in dollars over ten years. The gap between the two is the exchange-rate effect, and the implied rate matches the actual one within " + sgn((implied / actual - 1) * 100, 1) + "%, so the two series are consistent rather than contradictory.")
    };
  }});

ana({ sec: "cross", inds: ["WEO_GDP"],
  t: ["مصر كنسبة من ناتج الثمانية: 1980 والآن", "Egypt's share of the eight's output: 1980 and now"],
  s: ["نصيب مصر من إجمالي ناتج المجموعة بالدولار، والتغير بالنقاط.", "Egypt's share of the group's total dollar output, and the change in points."],
  ex: { what: ["بيجمع ناتج الدول الثمانية بالدولار في سنتين، ويحسب نصيب مصر من الإجمالي في كل سنة، والفرق.",
               "It sums the eight countries' dollar output in two years, computes Egypt's share of the total in each, and the difference."],
        ana: ["زي ما تحسب نصيبك من إيراد الشركة اللي بتشتغل فيها: النسبة بتقول موقعك، والتغير بيقول إنت بتكبر أسرع ولا أبطأ من الشركة.",
              "Like working out your share of the revenue of the company you work for: the ratio gives your position, the change says whether you are growing faster or slower than the company."],
        why: ["النصيب بيقول هل الاقتصاد بيكبر أسرع من محيطه ولا لأ، وده الفرق بين نمو مطلق ونمو نسبي.",
              "The share says whether the economy grows faster than its neighbourhood, which is the difference between absolute and relative growth."] },
  run: function () {
    function total(y) {
      var s = 0, n = 0;
      CTC.forEach(function (c) { var v = val("WEO_GDP", c, y); if (v !== null) { s += v; n++; } });
      return { s: s, n: n };
    }
    var t0 = 1980, L = LM("WEO_GDP", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var a = total(t0), b = total(L.y);
    var e0 = val("WEO_GDP", "EGY", t0), e1 = val("WEO_GDP", "EGY", L.y);
    if (!a.s || !b.s || e0 === null || e1 === null) return none("البيانات ناقصة.", "Data are missing.");
    var s0 = e0 / a.s * 100, s1 = e1 / b.s * 100;
    var gE = cagr(e0, e1, L.y - t0), gT = cagr(a.s, b.s, L.y - t0);
    return {
      html: figs([[t("نصيب مصر " + t0, "Egypt's share " + t0), fmt0(s0, 1), "%", a.n + " " + t("دولة", "countries")],
                  [t("نصيب مصر " + L.y, "Egypt's share " + L.y), fmt0(s1, 1), "%", b.n + " " + t("دولة", "countries")],
                  [t("التغير", "Change"), sgn(s1 - s0, 1), t("نقطة مئوية", "pp"), (L.y - t0) + " " + t("سنة", "years")],
                  [t("نمو مصر مقابل المجموعة", "Egypt against the group"), fmt0(gE * 100, 1) + " / " + fmt0(gT * 100, 1), "% " + t("في السنة", "a year"), t("مركب", "compound")]]) +
        svgLine([{ label: t("نصيب مصر", "Egypt's share"), color: COLORS[2], pts: (function () {
          var pts = [];
          for (var y = t0; y <= L.y; y += 2) { var tt = total(y), ee = val("WEO_GDP", "EGY", y); if (tt.s && ee !== null) pts.push([y, ee / tt.s * 100]); }
          return pts;
        })() }], { y0: t0, y1: L.y, dec: 1, aria: t("نصيب مصر من المجموعة", "Egypt's share of the group") }),
      f: "share(y) = WEO_GDP(EGY, y) ÷ Σ WEO_GDP(c, y) × 100\n" + t0 + ": " + bn(e0) + " ÷ " + bn(a.s) + " = " + fmt0(s0, 2) + "%\n" + L.y + ": " + bn(e1) + " ÷ " + bn(b.s) + " = " + fmt0(s1, 2) + "%\nchange = " + sgn(s1 - s0, 2) + " pp",
      as: t("المجموعة هي الثمانية في اللقطة فقط، وليست المنطقة. الناتج بالدولار الجاري، فحركة سعر الصرف في أي دولة بتغيّر النصيب من غير تغير حقيقي.",
            "The group is the eight countries in the snapshot, not the region. Output is in current dollars, so an exchange-rate move in any country changes the share without a real change."),
      cn: t("نصيب مصر من ناتج المجموعة تغير من " + fmt0(s0, 1) + "% سنة " + t0 + " إلى " + fmt0(s1, 1) + "% سنة " + L.y + "، " + sgn(s1 - s0, 1) + " نقطة، مع نمو " + fmt0(gE * 100, 1) + "% لمصر مقابل " + fmt0(gT * 100, 1) + "% للمجموعة. " + (gE > gT ? "مصر كبرت أسرع من محيطها بالدولار." : "مصر كبرت أبطأ من محيطها بالدولار، فنصيبها قل."),
            "Egypt's share of the group's output moved from " + fmt0(s0, 1) + "% in " + t0 + " to " + fmt0(s1, 1) + "% in " + L.y + ", " + sgn(s1 - s0, 1) + " points, with Egypt growing " + fmt0(gE * 100, 1) + "% a year against " + fmt0(gT * 100, 1) + "% for the group. " + (gE > gT ? "Egypt grew faster than its neighbourhood in dollars." : "Egypt grew slower than its neighbourhood in dollars, so its share fell."))
    };
  }});

ana({ sec: "cross", inds: ["WEO_DEBT", "FM_BAL", "WEO_GDPG", "CPI_INFL"],
  t: ["قد إيه من كل مؤشر إسقاط مش قياس", "How much of each indicator is projection, not measurement"],
  s: ["نسبة سنوات الإسقاط في المؤشرات اللي فيها إسقاطات، وعددها.", "The share of projection years in the indicators that have them, and how many there are."],
  ex: { what: ["لكل مؤشر من مجموعات WEO وFM، بيحسب عدد سنوات 2026 وما بعدها كنسبة من كل سنواته، ويطلع المؤشرات الأكثر إسقاطاً.",
               "For each WEO and FM indicator it computes the 2026-and-later years as a share of all its years, and lists the most projection-heavy indicators."],
        ana: ["زي ما تفصل في تقرير الشركة بين الأرقام اللي حصلت والأرقام اللي متوقعة: لو خلطتهم، بتقرأ توقع كأنه حقيقة.",
              "Like separating what happened from what is expected in a company report: mix them and you read a forecast as fact."],
        why: ["أي تحليل بيستخدم سنة إسقاط كأنها قياس بيبقى غلط من الأساس، والفصل هنا بيحمي كل التحليلات التانية.",
              "Any analysis that uses a projection year as a measurement is wrong at the root, and separating them here protects every other analysis."] },
  run: function () {
    var rows = [];
    CODES.forEach(function (code) {
      var ys = years(code, "EGY");
      if (!ys.length) return;
      var proj = ys.filter(function (y) { return y >= PROJ_FROM; }).length;
      if (!proj) return;
      rows.push({ code: code, n: ys.length, proj: proj, share: proj / ys.length * 100, from: ys[0], to: ys[ys.length - 1] });
    });
    if (!rows.length) return none("لا توجد مؤشرات فيها إسقاطات.", "No indicator has projection years.");
    rows.sort(function (a, b) { return b.share - a.share; });
    var tot = 0, projTot = 0;
    rows.forEach(function (r) { tot += r.n; projTot += r.proj; });
    return {
      html: figs([[t("مؤشرات فيها إسقاطات", "Indicators with projections"), String(rows.length), t("من " + CODES.length, "of " + CODES.length), t("مؤشر", "indicators")],
                  [t("سنوات إسقاط", "Projection years"), String(projTot), t("من " + tot, "of " + tot), t("خلية", "cells")],
                  [t("النسبة", "Share"), fmt0(projTot / tot * 100, 1), "%", t("من بيانات هذه المؤشرات", "of these indicators' data")],
                  [t("أعلى مؤشر", "Most projection-heavy"), nd(rows[0].code), fmt0(rows[0].share, 0) + "%", rows[0].from + "–" + rows[0].to]]) +
        tbl([t("المؤشر", "Indicator"), t("سنوات", "Years"), t("منها إسقاط", "Of which projections"), t("النسبة", "Share"), t("آخر سنة", "Last year")],
          rows.map(function (r) { return [nd(r.code) + " " + esc(iname(r.code)), String(r.n), String(r.proj), fmt0(r.share, 0) + "%", String(r.to)]; })),
      f: "share = projection years ÷ all years\nprojection years = years ≥ " + PROJ_FROM + " in datasets " + PROJ_DS.join(", ") + "\ntotal = " + projTot + " ÷ " + tot + " = " + fmt0(projTot / tot * 100, 1) + "%",
      as: t("بداية الإسقاط " + PROJ_FROM + " محددة في اللقطة من تعريف المجموعات. سنة " + EST_FROM + " في نفس المجموعات تقدير للصندوق، ومحسوبة هنا ضمن المقاس لأنها ليست إسقاطاً لنفس السنوات.",
            "The projection start " + PROJ_FROM + " is fixed in the snapshot from the datasets' definition. " + EST_FROM + " in the same datasets is an IMF staff estimate, counted here inside the measured block because it is not a projection of the same years."),
      cn: t(projTot + " سنة من " + tot + " في المؤشرات دي إسقاط، يعني " + fmt0(projTot / tot * 100, 1) + "% من بياناتها. أعلى نسبة في " + rows[0].code + " (" + fmt0(rows[0].share, 0) + "%). أي تحليل بيستخدم سنة " + PROJ_FROM + " أو بعدها لازم يقول إنه بيتكلم عن إسقاط، والتحليلات هنا بتستخدم آخر سنة مقاسة.",
            projTot + " of " + tot + " years in these indicators are projections, " + fmt0(projTot / tot * 100, 1) + "% of their data. The highest share is " + rows[0].code + " (" + fmt0(rows[0].share, 0) + "%). Any analysis using " + PROJ_FROM + " or later must say it is speaking about a projection, and the analyses here use the last measured year.")
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL", "FX", "RES", "WEO_GDP"],
  t: ["تغطية البيانات لكل دولة: نسبة الخانات المملوءة", "Data coverage by country: the share of filled cells"],
  s: ["عدد الخلايا المملوءة لكل دولة، وعدد المؤشرات الغائبة تماماً، والترتيب.", "Filled cells per country, the number of indicators entirely absent, and the ranking."],
  ex: { what: ["بيعدّ لكل دولة كام قيمة موجودة في اللقطة عبر كل المؤشرات، وكام مؤشر غائب تماماً عنها، ويرتب الدول.",
               "For each country it counts the values present across all indicators, how many indicators are entirely absent, and ranks the countries."],
        ana: ["زي ما تفتح كشف بيانات وتشوف مين سلّم كل الخانات ومين سلّم نصها: الفراغ بيأثر على التحليل زي الرقم الغلط.",
              "Like opening a data sheet and seeing who filled every cell and who filled half: a blank damages the analysis as much as a wrong number."],
        why: ["المقارنات بين الدول بتضعف لو فيه دول ناقصة، والترتيب ده بيقول أي استنتاج دولي مسنود بأرقام كاملة وأي مش مسنود.",
              "Cross-country comparisons weaken where data are missing, and this ranking says which international conclusion rests on complete numbers and which does not."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var cells = 0, absent = 0, miss = 0;
      CODES.forEach(function (code) {
        var n = years(code, c).length;
        cells += n;
        if (!n) { absent++; miss++; }
      });
      rows.push({ cty: c, cells: cells, absent: absent });
    });
    rows.sort(function (a, b) { return b.cells - a.cells; });
    var egy = rows.filter(function (r) { return r.cty === "EGY"; })[0];
    var rank = rows.map(function (r) { return r.cty; }).indexOf("EGY") + 1;
    var maxCells = rows[0].cells;
    return {
      html: figs([[t("خلايا مصر", "Egypt's cells"), String(egy.cells), t("قيمة", "values"), t("الترتيب " + rank + " / " + rows.length, "rank " + rank + " / " + rows.length)],
                  [t("مؤشرات غائبة عن مصر", "Indicators absent for Egypt"), String(egy.absent), t("من " + CODES.length, "of " + CODES.length), t("مؤشر", "indicators")],
                  [t("أكمل دولة", "Most complete"), esc(cname(rows[0].cty)), String(rows[0].cells), t("قيمة", "values")],
                  [t("أقل دولة", "Least complete"), esc(cname(rows[rows.length - 1].cty)), String(rows[rows.length - 1].cells), t("قيمة", "values")]]) +
        svgBars(rows.map(function (r) { return { label: cname(r.cty), v: r.cells, year: t("قيمة", "values"), color: r.cty === "EGY" ? COLORS[2] : COLORS[0] }; }),
          { dec: 0, aria: t("تغطية البيانات", "Data coverage") }),
      f: "cells(c) = Σ over indicators years(indicator, c)\nEgypt = " + egy.cells + " of " + maxCells + " in the fullest country\nabsent indicators = " + egy.absent + " of " + CODES.length,
      as: t("العدد بيتأثر بطول السلسلة الزمنية لكل مؤشر، فدولة عندها مؤشرات من 1950 بتطلع أعلى. الرقم مؤشر على كثافة البيانات، مش على جودتها.",
            "The count depends on how long each series is, so a country with indicators back to 1950 comes out higher. The figure signals data density, not data quality."),
      cn: t("مصر عندها " + egy.cells + " قيمة في اللقطة، و" + egy.absent + " مؤشر غائب تماماً، وترتيبها " + rank + " من " + rows.length + " في الكثافة. " + (egy.absent ? "المؤشرات الغائبة بتحدد التحليلات اللي مش ممكن تتعمل لمصر مقارنة بغيرها." : "مفيش مؤشر غائب تماماً عن مصر، فكل التحليلات الأساسية ممكنة."),
            "Egypt has " + egy.cells + " values in the snapshot with " + egy.absent + " indicators entirely absent, ranking " + rank + " of " + rows.length + " on density. " + (egy.absent ? "The absent indicators mark the analyses that cannot be done for Egypt as they can for others." : "No indicator is entirely absent for Egypt, so every core analysis is possible."))
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL", "CPI_IX"],
  t: ["كسر السلسلة الليبية: رقم منشور مش انكماش", "Libya's series break: a published figure that is not deflation"],
  s: ["انخفاض مؤشر الأسعار الليبي سنة 2025 بسبب تغيير سنة الأساس، وأثره على الرقم المنشور.", "The fall in Libya's price index in 2025 from a base-year change, and its effect on the published figure."],
  ex: { what: ["بياخد مؤشر أسعار ليبيا قبل وبعد 2025، ويقارن الرقم المنشور بالتضخم اللي المؤشر بيقوله، ويبين إن الانخفاض جه من تغيير سنة الأساس.",
               "It takes Libya's price index before and after 2025, compares the published figure with what the index implies, and shows the fall came from a change of base year."],
        ana: ["زي ما تقيس طولك بشريط مقاسه من الأرض ومرة تانية بشريط مقاسه من كرسي: الرقم بيقل، وطولك ما قلش.",
              "Like measuring your height with a tape from the floor and then with one from a chair: the number falls, your height does not."],
        why: ["الرقم المنشور ده لو دخل تحليل بدون تعديل، بيطلع نتيجة عكس الواقع: تضخم سالب 66% في بلد كانت أسعاره بتزيد.",
              "If that published figure enters an analysis unadjusted, it produces the opposite of reality: minus 66% inflation in a country whose prices were rising."] },
  run: function () {
    var b = null;
    for (var i = 0; i < BREAKS.length; i++) if (BREAKS[i].cty === "LBY" && BREAKS[i].year === 2025) b = BREAKS[i];
    var ix24 = val("CPI_IX", "LBY", 2024), ix25 = val("CPI_IX", "LBY", 2025);
    var pub24 = val("CPI_INFL", "LBY", 2024), pub25 = val("CPI_INFL", "LBY", 2025);
    if (ix24 === null || ix25 === null || pub25 === null) return none("لا توجد بيانات كافية لليبيا.", "Not enough data for Libya.");
    var implied = (ix25 / ix24 - 1) * 100;
    var ratio = ix25 / ix24;
    return {
      html: figs([[t("المؤشر 2024", "Index 2024"), fmt0(ix24, 1), t("نقطة", "points"), "CPI_IX · LBY"],
                  [t("المؤشر 2025", "Index 2025"), fmt0(ix25, 1), t("نقطة", "points"), "CPI_IX · LBY"],
                  [t("نسبة المؤشر", "Index ratio"), fmt0(ratio, 4), "×", t("أقل من 60% = تغيير أساس", "below 60% = rebasing")],
                  [t("التضخم المنشور 2025", "Published inflation 2025"), fmt0(pub25, 1), "%", t("من CPI_INFL", "from CPI_INFL")],
                  [t("التضخم 2024", "Inflation 2024"), fmt0(pub24, 1), "%", t("للمقارنة", "for comparison")],
                  [t("الرقم لو كان قياساً", "Figure if it were a measurement"), t("غير صالح", "not valid"), "", t("مش انكماش", "not deflation")]]) +
        note(t("<b>المشكلة:</b> مؤشر أسعار ليبيا نزل من " + fmt0(ix24, 1) + " إلى " + fmt0(ix25, 1) + " بين سنتين، وده مش انخفاض أسعار، ده إعادة ترقيم على أساس جديد. الرقم المنشور للتضخم في 2025 (" + fmt0(pub25, 1) + "%) هو نتيجة حسابية لهذا التغيير، ومش بيوصف حركة أسعار.",
               "<b>The problem:</b> Libya's price index fell from " + fmt0(ix24, 1) + " to " + fmt0(ix25, 1) + " in one year, which is not a price fall but a renumbering on a new base. The published 2025 inflation figure (" + fmt0(pub25, 1) + "%) is arithmetic on that change and does not describe price movement."), "proj") +
        tbl([t("السنة", "Year"), t("المؤشر", "Index"), t("التضخم المنشور %", "Published inflation %")],
          [2022, 2023, 2024, 2025].map(function (y) { return [String(y), fmt0(val("CPI_IX", "LBY", y), 1), fmt0(val("CPI_INFL", "LBY", y), 1)]; })),
      f: "index ratio = CPI_IX(2025) ÷ CPI_IX(2024) = " + fmt0(ix25, 2) + " ÷ " + fmt0(ix24, 2) + " = " + fmt0(ratio, 4) + "\nimplied change = " + fmt0(ratio, 4) + " − 1 = " + fmt0(implied, 1) + "%\nbreak record: ratio " + (b ? fmt0(b.ratio, 4) : "—") + ", from " + (b ? fmt0(b.ix_from, 1) : "—") + " to " + (b ? fmt0(b.ix_to, 1) : "—"),
      as: t("الكسر محسوب آلياً في بناء اللقطة: أي هبوط في مؤشر الأسعار أكبر من 40% في سنة واحدة بيتعامل كتغيير سنة أساس. التحليلات التانية بتستبعد سنة الكسر من الترتيب والوسيط، لكن الرقم المنشور نفسه بيفضل في السلسلة.",
            "The break is detected automatically when the snapshot is built: any fall of more than 40% in the price index within one year is treated as a base-year change. The other analyses exclude the break year from ranking and medians, but the published figure itself stays in the series."),
      cn: t("التضخم الليبي المنشور سنة 2025 هو " + fmt0(pub25, 1) + "%، والسبب إن المؤشر اترقّم من جديد بنسبة " + fmt0(ratio, 2) + "، مش إن الأسعار نزلت. لو الرقم ده اتقرأ كقياس، هيطلع إن ليبيا عاشت انكماشاً سعرياً بأكثر من 66% في سنة، وده غلط. الصح إن سنة 2025 مش قابلة للمقارنة مع 2024 في سلسلة المؤشر.",
            "Libya's published 2025 inflation is " + fmt0(pub25, 1) + "%, because the index was renumbered by a factor of " + fmt0(ratio, 2) + ", not because prices fell. Read as a measurement, it says Libya had more than 66% price deflation in one year, which is wrong. The correct statement is that 2025 is not comparable with 2024 in the index series.")
    };
  }});
