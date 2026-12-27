
/* ============================================================================
   Section 6 — Across indicators, and forward (57–66)
   ========================================================================== */
sec("cross", "عبر المؤشرات وإلى الأمام", "Across indicators and forward");

ana({ sec: "cross", inds: ["CPI_INFL", "FX", "RES", "FM_BAL", "WEO_DEBT", "BOP_CAB", "WEO_GDPG", "WEO_UNEMP", "ITG_X", "BOP_REMIT"],
  t: ["بطاقة مصر: الموقع في عشرة مؤشرات", "Egypt's scorecard: position on ten indicators"],
  s: ["قيمة مصر ومركزها بين الثمانية في عشرة مؤشرات، مع اتجاه كل مؤشر.", "Egypt's value and rank among the eight on ten indicators, with each indicator's direction."],
  ex: { what: ["لكل مؤشر، بياخد آخر سنة مقاسة لمصر، ويحسب مركزها بين الدول الثمانية، ويقول هل الرقم الأعلى أفضل ولا أسوأ.",
               "For each indicator it takes Egypt's last measured value, computes its rank among the eight, and states whether a higher value is better or worse."],
        ana: ["زي كشف حالة واحد فيه عشر قياسات: كل قياس ليه اتجاهه، ومش كل ارتفاع علامة صح.",
              "Like a health check with ten measurements: each has its own direction, and not every rise is a good sign."],
        why: ["نظرة واحدة على عشر مؤشرات بتوريك إن الصورة مش كلها سيئة ولا كلها جيدة، ومين محتاج متابعة.",
              "One view of ten indicators shows the picture is neither all bad nor all good, and which need watching."] },
  run: function () {
    var list = [["CPI_INFL", "low"], ["FX", "low"], ["RES", "high"], ["FM_BAL", "high"], ["WEO_DEBT", "low"],
                ["BOP_CAB", "high"], ["WEO_GDPG", "high"], ["WEO_UNEMP", "low"], ["ITG_X", "high"], ["BOP_REMIT", "high"]];
    var rows = [], ranks = [];
    list.forEach(function (p) {
      var code = p[0], dir = p[1], L = LM(code, "EGY");
      if (!L) return;
      var rk = rankOf(code, "EGY", PROJ_FROM - 1, dir === "high" ? "desc" : "asc");
      var tot = rankAt(code, PROJ_FROM - 1).length;
      rows.push([esc(iname(code)) + '<div class="prov">' + nd(code) + "</div>",
        fmtV(code, L.v) + ' <span class="prov">' + esc(unitShort(code)) + "</span>",
        String(L.y), (dir === "high" ? t("الأعلى أفضل", "higher is better") : t("الأقل أفضل", "lower is better")),
        rk ? rk.rank + " / " + tot : "—"]);
      if (rk) ranks.push(rk.rank / tot);
    });
    return {
      html: tbl([t("المؤشر", "Indicator"), t("قيمة مصر", "Egypt's value"), t("السنة", "Year"), t("الاتجاه", "Direction"), t("المركز", "Rank")], rows) +
        figs([[t("متوسط المركز النسبي", "Average relative rank"), fmt0(mean(ranks), 2), "", t("0 = الأول، 1 = الأخير", "0 = first, 1 = last")],
              [t("مؤشرات في النص الأعلى", "Indicators in the better half"), String(ranks.filter(function (x) { return x <= 0.5; }).length), t("من " + ranks.length, "of " + ranks.length), ""]]),
      f: "rank = position among countries with a value at or before " + (PROJ_FROM - 1) + "\ndirection: 'high' ranks descending, 'low' ranks ascending\nrelative rank = rank ÷ number of countries",
      as: t("المركز محسوب من آخر سنة مقاسة لكل دولة، ومش من سنة موحدة. «الأقل أفضل» اختيار تحليلي للعجز والتضخم والبطالة والدين وسعر الصرف.",
            "The rank uses each country's last measured year, not one common year. “Lower is better” is an analytical choice for the deficit, inflation, unemployment, debt and the exchange rate."),
      cn: t("متوسط المركز النسبي لمصر " + fmt0(mean(ranks), 2) + "، أي إنها في " + (mean(ranks) < 0.5 ? "النص الأفضل" : "النص الأضعف") + " من المجموعة في المتوسط. الرقم مش تقييم شامل، لأنه بيعطي كل مؤشر نفس الوزن.",
            "Egypt's average relative rank is " + fmt0(mean(ranks), 2) + ", putting it in the " + (mean(ranks) < 0.5 ? "better" : "weaker") + " half of the group on average. That is not an overall rating, because it gives every indicator the same weight.")
    };
  }});

ana({ sec: "cross", inds: ["FX", "CPI_INFL"],
  t: ["هل انخفاض الجنيه مرتبط بالتضخم سنة بسنة؟", "Is the pound's fall linked to inflation, year by year?"],
  s: ["معامل ارتباط بين نسبة انخفاض الجنيه والتضخم في نفس السنة.", "A correlation between the pound's yearly fall and inflation in the same year."],
  ex: { what: ["لكل سنة، بيحسب نسبة زيادة سعر الدولار بالجنيه والتضخم، ويحسب معامل الارتباط بينهم.",
               "For each year it computes the rise in the pound price of a dollar and inflation, then the correlation between them."],
        ana: ["زي ما تلاحظ إن الشهور اللي زاد فيها سعر الدولار كانت هي نفسها شهور غلاء: العلاقة موجودة، لكن الترتيب الزمني مش واضح.",
              "Like noticing that months when the dollar rose were the same months prices jumped: the link exists, but the timing is not clear."],
        why: ["الفهم ده بيفرق بين تضخم مستورد (بييجي مع الدولار) وتضخم محلي (بييجي من الطلب).",
              "This distinction separates imported inflation (arriving with the dollar) from local inflation (coming from demand)."] },
  run: function () {
    var pairs = pairYears("FX", "CPI_INFL", "EGY", PROJ_FROM - 1), xs = [], ys = [];
    for (var i = 1; i < pairs.length; i++) {
      var d = (pairs[i][1] / pairs[i - 1][1] - 1) * 100;
      xs.push(d); ys.push(pairs[i][2]);
    }
    var r = pearson(xs.map(function (x, i) { return [x, ys[i]]; }));
    if (r === null) return none("لا توجد نقاط كافية.", "Not enough points.");
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), fmt0(r, 2), "r", xs.length + " " + t("سنة", "years")],
                  [t("القوة", "Strength"), Math.abs(r) > 0.6 ? t("قوي", "strong") : Math.abs(r) > 0.3 ? t("متوسط", "moderate") : t("ضعيف", "weak"), "", ""],
                  [t("أكبر انخفاض", "Largest fall"), fmt0(Math.max.apply(null, xs), 0), "%", ""],
                  [t("متوسط الانخفاض", "Average fall"), fmt0(mean(xs), 1), "%", ""]]),
      f: "r = Pearson( ΔFX(y)/FX(y−1) , CPI_INFL(y) ) = " + fmt0(r, 3) + " over " + xs.length + " years",
      as: t("الارتباط في نفس السنة، ومش بيحدد هل الدولار سبق الأسعار ولا العكس. سنة كاملة كفترة مقارنة ممكن تخفي تأخر شهرين أو تلاتة.",
            "A same-year correlation; it does not establish whether the dollar moved before prices or after. A whole year as the comparison window can hide a two- or three-month lag."),
      cn: t("الارتباط " + fmt0(r, 2) + " بين انخفاض الجنيه والتضخم في نفس السنة. " + (r > 0.5 ? "العلاقة واضحة، وده يتفق مع فكرة إن جزء كبير من التضخم مستورد." : "العلاقة أضعف من المتوقع، وده معناه إن عوامل محلية بتلعب دور أكبر."),
            "The correlation between the pound's fall and inflation in the same year is " + fmt0(r, 2) + ". " + (r > 0.5 ? "The link is clear, consistent with a large imported component in inflation." : "The link is weaker than expected, meaning local factors play a bigger role."))
    };
  }});

ana({ sec: "cross", inds: ["RES", "BOP_CAB"],
  t: ["الاحتياطي والحساب الجاري: بيتحركوا مع بعض؟", "Reserves and the current account: do they move together?"],
  s: ["التغير السنوي في الاحتياطيات مقابل رصيد الحساب الجاري.", "The yearly change in reserves against the current account balance."],
  ex: { what: ["بيحسب التغير السنوي في الاحتياطيات بالدولار، ويقارنه برصيد الحساب الجاري في نفس السنة.",
               "It computes the yearly change in reserves in dollars and compares it with that year's current account balance."],
        ana: ["زي ما تقارن التغير في رصيد حسابك البنكي بالفرق بين دخلك ومصروفك: الاتنين مرتبطين لكن مش متطابقين.",
              "Like comparing the change in your bank balance with the gap between income and spending: related but not identical."],
        why: ["العلاقة بتوضح إن الاحتياطي مش بيتغير بالحساب الجاري لوحده، لكن كمان بالتدفقات المالية والاقتراض.",
              "The link shows reserves do not move with the current account alone, but also with financial flows and borrowing."] },
  run: function () {
    var ys = years("RES", "EGY").filter(function (y) { return y >= 1990 && y < PROJ_FROM; }), pairs = [], rows = [];
    for (var i = 1; i < ys.length; i++) {
      var ca = val("BOP_CAB", "EGY", ys[i]);
      if (ca === null) continue;
      var d = val("RES", "EGY", ys[i]) - val("RES", "EGY", ys[i - 1]);
      pairs.push([ca / 1e9, d / 1e9]);
      rows.push([String(ys[i]), fmt0(ca / 1e9, 2), fmt0(d / 1e9, 2)]);
    }
    var r = pearson(pairs);
    if (r === null) return none("لا توجد نقاط كافية.", "Not enough points.");
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), fmt0(r, 2), "r", pairs.length + " " + t("سنة", "years")],
                  [t("القوة", "Strength"), Math.abs(r) > 0.6 ? t("قوي", "strong") : Math.abs(r) > 0.3 ? t("متوسط", "moderate") : t("ضعيف", "weak"), "", ""]]) +
        tbl([t("السنة", "Year"), t("الحساب الجاري (مليار $)", "Current account (bn $)"), t("تغير الاحتياطي (مليار $)", "Reserve change (bn $)")], rows.slice(-8)),
      f: "r = Pearson( BOP_CAB(y) , RES(y) − RES(y−1) ) = " + fmt0(r, 3) + " over " + pairs.length + " years",
      as: t("الاحتياطي بيتغير كمان بسبب الاقتراض الخارجي والتدفقات المالية وتغير أسعار الذهب والعملات، فمش متوقع ارتباط كامل.",
            "Reserves also move with external borrowing, financial flows and gold and currency valuations, so full correlation is not expected."),
      cn: t("الارتباط " + fmt0(r, 2) + " بين الحساب الجاري وتغير الاحتياطي. " + (r > 0.4 ? "العلاقة موجبة، فسنين العجز الكبير بتبان فيها ضغوط على الاحتياطي." : "العلاقة أضعف، وده معناه إن التمويل الخارجي كان بيعوّض الفرق في سنين كثيرة."),
            "The correlation between the current account and the change in reserves is " + fmt0(r, 2) + ". " + (r > 0.4 ? "The link is positive, so large deficit years show up as pressure on reserves." : "The link is weaker, meaning external financing covered the gap in many years."))
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL"],
  t: ["فين البيانات ناقصة؟", "Where are the data missing?"],
  s: ["عدد الخلايا الناقصة لكل دولة ولكل مؤشر في اللقطة.", "The number of missing cells per country and per indicator in the snapshot."],
  ex: { what: ["بيعدّ لكل دولة عدد المؤشرات اللي مش عندها بيانات، ولكل مؤشر عدد الدول الناقصة.",
               "It counts, per country, how many indicators have no data, and per indicator, how many countries are missing."],
        ana: ["زي ما تعرف أنهي ملفات ناقصة في أرشيف قبل ما تبدأ تبحث فيها.",
              "Like knowing which files are missing from an archive before you start searching it."],
        why: ["الفراغات بتحدد أي مقارنة ممكنة وأي مقارنة مش ممكنة، وبتفرق بين «صفر» و«مش معروف».",
              "Gaps determine which comparisons are possible and which are not, and separate “zero” from “unknown”."] },
  run: function () {
    var byC = CTC.map(function (c) {
      var n = CODES.filter(function (code) { return years(code, c).length === 0; }).length;
      return { c: c, n: n };
    });
    var byI = CODES.map(function (code) {
      var n = CTC.filter(function (c) { return years(code, c).length === 0; }).length;
      return { code: code, n: n };
    }).filter(function (x) { return x.n > 0; });
    var total = byC.reduce(function (a, b) { return a + b.n; }, 0);
    return {
      html: figs([[t("إجمالي الخلايا الناقصة", "Total missing country-indicator pairs"), String(total), t("من " + (CTC.length * CODES.length) + " تركيبة", "of " + (CTC.length * CODES.length) + " pairs"), ""],
                  [t("أكثر دولة ناقصة", "Country with most gaps"), String(byC.reduce(function (a, b) { return a.n > b.n ? a : b; }).n), t("مؤشر", "indicators"), cname(byC.reduce(function (a, b) { return a.n > b.n ? a : b; }).c)]]) +
        tbl([t("الدولة", "Country"), t("مؤشرات بلا بيانات", "Indicators with no data"), t("من", "of")],
        byC.map(function (x) { return [esc(cname(x.c)), String(x.n), String(CODES.length)]; })) +
        (byI.length ? tbl([t("المؤشر", "Indicator"), t("دول بلا بيانات", "Countries with no data"), t("من", "of")],
          byI.map(function (x) { return [esc(iname(x.code)), String(x.n), String(CTC.length)]; })) : note(t("كل المؤشرات موجودة لكل الدول.", "Every indicator exists for every country."))) +
        cap(t("الغياب هنا معناه إن المؤشر مش موجود للدولة في اللقطة، ومش معناه صفر. التحليلات بتتخطى الحالات دي وبتقول لما البيانات ماتكفيش.",
              "Absence here means the indicator is not available for that country in the snapshot, not that it is zero. The analyses skip those cases and say so when data are insufficient.")),
      f: "missing(country) = |{ indicator : years(indicator, country) = 0 }|\nmissing(indicator) = |{ country : years(indicator, country) = 0 }|",
      as: t("العدّ على مستوى المؤشر ككل، ومش على مستوى السنة؛ السنوات الناقصة داخل السلسلة معروضة في جدول التغطية في صفحة النظرة العامة.",
            "The count is at indicator level, not year level; missing years inside a series are shown in the coverage table on the overview screen."),
      cn: t("أكبر فجوة في اللقطة هي مؤشرات مش موجودة لدولة بالكامل (" + byC.reduce(function (a, b) { return a.n > b.n ? a : b; }).n + " مؤشر في أضعف دولة). أي مقارنة في التطبيق بتستخدم الدول اللي عندها رقم فقط، وبتقول عددهم.",
            "The largest gap in the snapshot is indicators entirely absent for a country (" + byC.reduce(function (a, b) { return a.n > b.n ? a : b; }).n + " indicators in the weakest country). Every comparison in the app uses only the countries with a value and states how many there are.")
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL"],
  t: ["آخر سنة مقاسة لكل مؤشر", "The last measured year for each indicator"],
  s: ["جدول بيقول لكل مؤشر آخر سنة مقاسة فيه لمصر، وأول سنة.", "A table of the first and last measured year for each indicator in Egypt."],
  ex: { what: ["لكل مؤشر، بيعرض أول وآخر سنة مقاسة لمصر، وعدد القيم، وآخر قيمة.",
               "For each indicator it shows Egypt's first and last measured year, the number of values, and the latest value."],
        ana: ["زي ما تعرف تاريخ آخر تحديث لكل ملف في مكتبك: مهم قبل ما تقارن.",
              "Like knowing the last update date of each file in your office: essential before comparing."],
        why: ["المقارنة بين مؤشر آخر سنة فيه 2024 ومؤشر آخر سنة فيه 2020 مش مقارنة عادلة، والجدول ده بيوضح الفرق.",
              "Comparing an indicator that ends in 2024 with one that ends in 2020 is not a fair comparison, and this table makes the difference visible."] },
  run: function () {
    var rows = CODES.map(function (code) {
      var cv = coverage(code, "EGY"), L = LM(code, "EGY");
      return [esc(iname(code)) + '<div class="prov">' + nd(code) + "</div>",
        cv.y0 === null ? "—" : String(cv.y0), L ? String(L.y) : "—", String(cv.n),
        L ? fmtV(code, L.v) + " " + esc(unitShort(code)) : "—",
        isProj(code, L ? L.y : 0) ? t("إسقاط", "projection") : (isEst(code, L ? L.y : 0) ? t("تقدير", "estimate") : t("مقاس", "measured"))];
    });
    var lastYears = {};
    CODES.forEach(function (c) { var L = LM(c, "EGY"); if (L) lastYears[L.y] = (lastYears[L.y] || 0) + 1; });
    var commonest = Object.keys(lastYears).sort(function (a, b) { return lastYears[b] - lastYears[a]; })[0];
    return {
      html: tbl([t("المؤشر", "Indicator"), t("أول سنة", "First year"), t("آخر سنة", "Last year"), t("عدد القيم", "Values"), t("آخر قيمة", "Latest value"), t("النوع", "Kind")], rows) +
        figs([[t("أكثر سنة شيوعاً كآخر سنة", "Most common last year"), String(commonest), t("مؤشر", "indicators"), String(lastYears[commonest]) + " / " + CODES.length]]),
      f: "last measured year per indicator: the latest year < " + PROJ_FROM + "\nkind = projection if the year is an IMF projection, estimate if it is a staff estimate, else measured",
      as: t("«آخر سنة» هي آخر سنة مقاسة، ومش آخر سنة في السلسلة لو السلسلة فيها إسقاطات.",
            "“Last year” is the last measured year, not the last year in the series when the series includes projections."),
      cn: t("آخر سنة مقاسة مش واحدة لكل المؤشرات؛ أكثر سنة شيوعاً هي " + commonest + " (" + lastYears[commonest] + " من " + CODES.length + " مؤشر). أي مقارنة بين مؤشرين لازم تراعي الفرق ده.",
            "The last measured year is not the same across indicators; the most common is " + commonest + " (" + lastYears[commonest] + " of " + CODES.length + " indicators). Any comparison between two indicators has to allow for that.")
    };
  }});

ana({ sec: "cross", inds: ["WEO_DEBT", "FM_BAL", "GDP_XDC"],
  t: ["مسار الدين لو استمر العجز الحالي", "The debt path if the current deficit continues"],
  s: ["إسقاط حسابي لنسبة الدين بثبات العجز ونمو الناتج الاسمي التاريخي.", "An arithmetic projection of the debt ratio holding the deficit and historical nominal growth constant."],
  ex: { what: ["بياخد آخر نسبة دين مقاسة، وآخر عجز مقاس، ومتوسط نمو الناتج الاسمي، ويحسب المسار لخمس سنين.",
               "It takes the last measured debt ratio, the last measured deficit and average nominal GDP growth, and computes a five-year path."],
        ana: ["زي ما تحسب رصيد بطاقة الائتمان لو سددت الحد الأدنى كل شهر: الحساب واضح، والنتيجة مش وعد.",
              "Like working out a credit-card balance if you pay the minimum each month: the arithmetic is clear, the result is not a promise."],
        why: ["بيوضح إن استقرار الدين بيعتمد على الفرق بين العجز والنمو، ومش على العجز لوحده.",
              "It shows debt stability depends on the gap between the deficit and growth, not on the deficit alone."] },
  run: function () {
    var dL = LM("WEO_DEBT", "EGY"), bL = LM("FM_BAL", "EGY");
    var g = chg("GDP_XDC", "EGY", Math.max(1990, (dL ? dL.y : 2024) - 10), dL ? dL.y : 2024);
    if (!dL || !bL || !g.ok) return none("لا توجد بيانات كافية.", "Not enough data.");
    var def = Math.abs(bL.v) / 100, gr = g.cagr, d = dL.v, path = [[dL.y, d]], y = dL.y;
    for (var k = 0; k < 5; k++) { d = d + def * 100 - (gr / (1 + gr)) * d; y++; path.push([y, d]); }
    var end = path[path.length - 1];
    return {
      html: figs([[t("نقطة البداية", "Starting point"), fmt0(dL.v, 1), "% " + t("من الناتج", "of GDP"), String(dL.y)],
                  [t("العجز المفترض", "Assumed deficit"), fmt0(Math.abs(bL.v), 1), "% " + t("من الناتج", "of GDP"), String(bL.y)],
                  [t("النمو الاسمي المفترض", "Assumed nominal growth"), fmt0(gr * 100, 1), "%", "GDP_XDC"],
                  [t("بعد 5 سنوات", "In 5 years"), fmt0(end[1], 1), "%", String(end[0])]]) +
        svgLine([{ label: t("مسار الدين", "Debt path"), color: COLORS[1], pts: path }], { y0: dL.y, y1: end[0], dec: 1, aria: t("مسار الدين", "Debt path") }),
      f: "d(t) = d(t−1) + deficit − ( g/(1+g) ) × d(t−1)\nd(" + dL.y + ") = " + fmt0(dL.v, 1) + "%, deficit = " + fmt0(Math.abs(bL.v), 1) + "%, g = " + fmt0(gr * 100, 1) + "%\nd(" + end[0] + ") = " + fmt0(end[1], 1) + "%",
      as: t("افتراضات: العجز ثابت، النمو الاسمي ثابت عند متوسط عشر سنين، مفيش تعديلات مخزون-تدفق ولا أثر لسعر الصرف. ده حساب البرنامج، ومش إسقاط من صندوق النقد.",
            "Assumptions: constant deficit, nominal growth fixed at its ten-year average, no stock-flow adjustments and no exchange-rate effect. This is the app's arithmetic, not an IMF projection."),
      cn: t("لو العجز فضل " + fmt0(Math.abs(bL.v), 1) + "% والنمو الاسمي " + fmt0(gr * 100, 1) + "%، نسبة الدين توصل " + fmt0(end[1], 1) + "% سنة " + end[0] + " بدل " + fmt0(dL.v, 1) + "%. " + (end[1] > dL.v ? "المسار صاعد لأن العجز أكبر من أثر النمو." : "المسار نازل لأن النمو بيكبر المقام أسرع من العجز."),
            "If the deficit stays at " + fmt0(Math.abs(bL.v), 1) + "% and nominal growth at " + fmt0(gr * 100, 1) + "%, the debt ratio reaches " + fmt0(end[1], 1) + "% in " + end[0] + " instead of " + fmt0(dL.v, 1) + "%. " + (end[1] > dL.v ? "The path rises because the deficit exceeds the growth effect." : "The path falls because growth enlarges the denominator faster than the deficit adds to it."))
    };
  }});

ana({ sec: "cross", inds: ["RES", "BOP_CAB"],
  t: ["مسار الاحتياطي لو استمر الحساب الجاري الحالي", "The reserves path if the current account stays put"],
  s: ["إسقاط حسابي: الاحتياطي زائد رصيد الحساب الجاري كل سنة، بلا تدفقات أخرى.", "Arithmetic: reserves plus the current account balance each year, with no other flows."],
  ex: { what: ["بياخد آخر احتياطي وآخر رصيد حساب جاري، ويفترض إن كل سنة بتضيف نفس الرصيد للاحتياطي.",
               "It takes the latest reserves and the latest current account balance and assumes each year adds the same balance to reserves."],
        ana: ["زي ما تحسب رصيد حسابك لو دخلك ومصروفك فضلوا زي الشهر الأخير: الحساب بسيط، والواقع مش بسيط.",
              "Like working out your bank balance if income and spending stayed as in the last month: simple arithmetic, a complex reality."],
        why: ["بيوضح حساسية الاحتياطي لعجز الحساب الجاري، وهو أوضح سبب لضغط سعر الصرف.",
              "It shows how sensitive reserves are to the current account deficit, the clearest driver of exchange-rate pressure."] },
  run: function () {
    var rL = latest("RES", "EGY"), cL = latest("BOP_CAB", "EGY");
    if (!rL || !cL) return none("لا توجد بيانات.", "No data.");
    var pts = [[rL.y, rL.v / 1e9]], v = rL.v / 1e9, y = rL.y;
    for (var k = 0; k < 5; k++) { v += cL.v / 1e9; y++; pts.push([y, v]); }
    var end = pts[pts.length - 1];
    return {
      html: figs([[t("الاحتياطي الآن", "Reserves now"), fmt0(rL.v / 1e9, 1), "", String(rL.y)],
                  [t("الحساب الجاري", "Current account"), fmt0(cL.v / 1e9, 2), "", String(cL.y)],
                  [t("بعد 5 سنوات", "In 5 years"), fmt0(end[1], 1), "", String(end[0])],
                  [t("سنوات قبل النفاد", "Years to zero"), cL.v < 0 ? fmt0(rL.v / Math.abs(cL.v), 1) : "—", t("سنة", "years"), t("لو مفيش تدفقات تانية", "if no other flows")]]) +
        svgLine([{ label: t("الاحتياطي", "Reserves"), color: COLORS[0], pts: pts }], { y0: rL.y, y1: end[0], dec: 1, aria: t("مسار الاحتياطي", "Reserves path") }),
      f: "reserves(t) = reserves(t−1) + current account(t)\nreserves(" + rL.y + ") = " + fmt0(rL.v / 1e9, 2) + " bn, CA = " + fmt0(cL.v / 1e9, 2) + " bn\nreserves(" + end[0] + ") = " + fmt0(end[1], 2) + " bn",
      as: t("افتراض غير واقعي عن قصد: بيفترض إن الحساب الجاري هو المصدر الوحيد لتغير الاحتياطي، وإنه ثابت. الواقع فيه اقتراض وتدفقات مالية واستثمار مباشر بتغيّر المسار.",
            "Deliberately unrealistic: it assumes the current account is the only source of reserve change and that it stays constant. In reality borrowing, financial flows and direct investment change the path."),
      cn: t("بالحساب ده، الاحتياطي يوصل " + fmt0(end[1], 1) + " مليار دولار بعد خمس سنين. الرقم مش تنبؤ؛ هو حد أدنى بيوضح إن العجز لو استمر من غير تمويل، الاحتياطي هو اللي بيدفع.",
            "On this arithmetic reserves reach " + fmt0(end[1], 1) + " billion dollars in five years. That is not a forecast; it is a floor showing that if the deficit continues without financing, reserves are what pays.")
    };
  }});

ana({ sec: "cross", inds: ["WEO_GDPG", "WEO_INFL", "WEO_DEBT"],
  t: ["إسقاطات الصندوق نفسها: 2026–2031", "The IMF's own projections: 2026–2031"],
  s: ["ما يتوقعه صندوق النقد، مفصولاً صراحةً عن الأرقام المقاسة.", "What the IMF expects, kept explicitly separate from measured figures."],
  ex: { what: ["بيعرض قيم الصندوق للسنوات من 2026 لـ2031 في النمو والتضخم والدين، ويقارنها بآخر سنة مقاسة.",
               "It shows the IMF's values for 2026 to 2031 for growth, inflation and debt, and compares them with the last measured year."],
        ana: ["زي ما تقرا توقعات شركة عن أرباحها السنة الجاية: مفيدة، لكنها توقعات مش نتائج.",
              "Like reading a company's forecast of next year's profit: useful, but a forecast, not a result."],
        why: ["لأن الخلط بين إسقاط ورقم مقاس هو أشهر خطأ في قراءة البيانات، والفصل هنا صريح.",
              "Because mixing a projection with a measurement is the commonest error in reading data, and the separation here is explicit."] },
  run: function () {
    var rows = [];
    [2026, 2027, 2028, 2029, 2030, 2031].forEach(function (y) {
      var g = val("WEO_GDPG", "EGY", y), i = val("WEO_INFL", "EGY", y), d = val("WEO_DEBT", "EGY", y);
      if (g === null && i === null && d === null) return;
      rows.push([String(y), g === null ? "—" : fmt0(g, 1), i === null ? "—" : fmt0(i, 1), d === null ? "—" : fmt0(d, 1)]);
    });
    if (!rows.length) return none("لا توجد إسقاطات في اللقطة.", "No projections in the snapshot.");
    var last = LM("WEO_GDPG", "EGY"), lastI = LM("WEO_INFL", "EGY"), lastD = LM("WEO_DEBT", "EGY");
    return {
      html: figs([[t("آخر نمو مقاس", "Last measured growth"), last ? fmt0(last.v, 1) : "—", "%", last ? String(last.y) : ""],
                  [t("نمو 2031 (إسقاط)", "Growth 2031 (projection)"), val("WEO_GDPG", "EGY", 2031) === null ? "—" : fmt0(val("WEO_GDPG", "EGY", 2031), 1), "%", t("إسقاط", "projection")],
                  [t("دين 2031 (إسقاط)", "Debt 2031 (projection)"), val("WEO_DEBT", "EGY", 2031) === null ? "—" : fmt0(val("WEO_DEBT", "EGY", 2031), 1), "%", t("إسقاط", "projection")]]) +
        tbl([t("السنة", "Year"), t("النمو %", "Growth %"), t("التضخم %", "Inflation %"), t("الدين %", "Debt %")], rows),
      f: "values read directly from the WEO dataflow for years ≥ " + PROJ_FROM + "\nno transformation applied",
      as: t("القيم دي منشورة كإسقاطات من صندوق النقد (نسخة WEO بتاريخ " + (META.datasets["IMF.RES:WEO"] || {}).publication_date + ")، ومش حساب البرنامج. التطبيق بيعرضها كإسقاط ومش بيستخدمها في أي تحليل بيوصف الواقع.",
            "These values are published as IMF projections (WEO vintage " + (META.datasets["IMF.RES:WEO"] || {}).publication_date + "), not the app's arithmetic. The app shows them as projections and never uses them in an analysis that describes the present."),
      cn: t("الصندوق بيتوقع نمواً " + (val("WEO_GDPG", "EGY", 2031) === null ? "—" : fmt0(val("WEO_GDPG", "EGY", 2031), 1) + "%") + " سنة 2031 وديناً " + (val("WEO_DEBT", "EGY", 2031) === null ? "—" : fmt0(val("WEO_DEBT", "EGY", 2031), 1) + "%") + ". دي توقعات مؤسسة، ومش أرقام مقاسة، وبتتغير مع كل نسخة.",
            "The IMF projects growth of " + (val("WEO_GDPG", "EGY", 2031) === null ? "—" : fmt0(val("WEO_GDPG", "EGY", 2031), 1) + "%") + " in 2031 and debt of " + (val("WEO_DEBT", "EGY", 2031) === null ? "—" : fmt0(val("WEO_DEBT", "EGY", 2031), 1) + "%") + ". These are an institution's projections, not measurements, and they change with every vintage.")
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL", "WEO_DEBT", "BOP_CAB", "RES", "WEO_GDPPC"],
  t: ["مين اتحسن ومين اتأخر في عشر سنين", "What improved and what slipped over ten years"],
  s: ["لوحة بسيطة: اتجاه كل مؤشر خلال عشر سنين، مع الاتجاه المطلوب.", "A simple board: each indicator's ten-year direction, against the desired direction."],
  ex: { what: ["لكل مؤشر، بيقارن آخر قيمة مقاسة بقيمتها قبل عشر سنين، ويقول هل اتحسن ولا اتأخر حسب اتجاه المؤشر.",
               "For each indicator it compares the last measured value with the value ten years earlier and says whether it improved or slipped, given the indicator's direction."],
        ana: ["زي ما تعمل قايمة مراجعة سنوية: كل بند بتقارنه بالسنة اللي فاتت وتعرف هل انت أحسن ولا أسوأ فيه.",
              "Like an annual review list: each item compared with a year ago tells you whether you are better or worse on it."],
        why: ["الصورة الكلية بتوريك إن التقدم مش في كل حاجة، وإن بعض التحسن في رقم بيقابله تدهور في رقم تاني.",
              "The whole picture shows progress is not everywhere, and some gains come with losses elsewhere."] },
  run: function () {
    var list = [["CPI_INFL", "low"], ["WEO_DEBT", "low"], ["BOP_CAB", "high"], ["RES", "high"], ["WEO_GDPPC", "high"], ["WEO_UNEMP", "low"], ["ITG_X", "high"], ["BOP_REMIT", "high"]];
    var rows = [], good = 0, bad = 0;
    list.forEach(function (p) {
      var code = p[0], dir = p[1], L = LM(code, "EGY");
      if (!L) return;
      var a = latest(code, "EGY", L.y - 10);
      if (!a) return;
      var better = dir === "high" ? L.v > a.v : L.v < a.v;
      if (better) good++; else bad++;
      rows.push([esc(iname(code)) + '<div class="prov">' + nd(code) + "</div>",
        fmtV(code, a.v) + " (" + a.y + ")", fmtV(code, L.v) + " (" + L.y + ")",
        (dir === "high" ? t("أعلى أفضل", "higher better") : t("أقل أفضل", "lower better")),
        better ? '<span class="badge">' + t("اتحسن", "improved") + "</span>" : '<span class="badge missing">' + t("اتأخر", "slipped") + "</span>"]);
    });
    return {
      html: tbl([t("المؤشر", "Indicator"), t("قبل عشر سنين", "Ten years ago"), t("آخر سنة", "Latest"), t("الاتجاه", "Direction"), t("النتيجة", "Result")], rows) +
        figs([[t("اتحسن", "Improved"), String(good), t("مؤشر", "indicators"), ""], [t("اتأخر", "Slipped"), String(bad), t("مؤشر", "indicators"), ""]]),
      f: "better = (direction = high ? latest > tenYearsAgo : latest < tenYearsAgo)",
      as: t("اتجاه كل مؤشر اختيار تحليلي، مش حكم. الارتفاع في الدين والتضخم والبطالة بيتحسب تدهور، والارتفاع في الاحتياطي والصادرات والتحويلات بيتحسب تحسن.",
            "Each indicator's direction is an analytical choice, not a verdict. Rises in debt, inflation and unemployment count as deterioration; rises in reserves, exports and remittances count as improvement."),
      cn: t("في عشر سنين، " + good + " مؤشرات اتحسنت و" + bad + " اتأخرت. اللوحة دي مش تقييم اقتصادي، لكنها بتوريك إن الاتجاه مش واحد في كل حاجة، وإن أي جملة من نوع «الاقتصاد اتحسن» محتاجة تحديد المؤشر.",
            "Over ten years, " + good + " indicators improved and " + bad + " slipped. The board is not an economic assessment, but it shows the direction is not uniform, and that any statement like “the economy improved” needs an indicator named.")
    };
  }});

ana({ sec: "cross", inds: ["CPI_INFL", "WEO_DEBT", "BOP_CAB", "RES"],
  t: ["اللي البيانات مش بتقوله", "What the data do not say"],
  s: ["قائمة بالأسئلة اللي الأرقام دي مش قادرة تجاوبها، وليه.", "A list of questions these numbers cannot answer, and why."],
  ex: { what: ["بيعرض حدود اللقطة: اللي مش موجود فيها، واللي مش ممكن استنتاجه منها.",
               "It sets out the snapshot's limits: what is not in it and what cannot be inferred from it."],
        ana: ["زي ما تقول إن ترمومتر البيت بيقول الحرارة مش بيقول ليه البيت سخن: المقياس واحد، والتفسير حاجة تانية.",
              "Like saying a thermometer shows the temperature but not why the room is hot: measurement is one thing, explanation another."],
        why: ["معرفة الحدود بتمنع استخدام الرقم في غير مكانه، وده أهم من أي رقم إضافي.",
              "Knowing the limits stops a number being used where it does not belong, which matters more than one more figure."] },
  run: function () {
    var gaps = 0;
    CTC.forEach(function (c) { CODES.forEach(function (code) { if (years(code, c).length === 0) gaps++; }); });
    var items = [
      t("<b>مين السبب:</b> التطبيق بيقيس وبيربط، ومابيقولش إن حاجة سببت حاجة. ارتباط التضخم بسعر الصرف أو الدين بالعجز وصف للحركة، مش تفسير لها.",
        "<b>What caused what:</b> the app measures and relates; it does not say one thing caused another. The correlation of inflation with the exchange rate, or of debt with the deficit, describes movement, not explains it."),
      t("<b>التوزيع بين الناس:</b> الأرقام على مستوى الاقتصاد كله. متوسط التضخم مش بيقول مين أكتر تضرراً، ومتوسط النمو مش بيقول مين استفاد.",
        "<b>Who is affected:</b> the numbers are economy-wide. Average inflation does not say who was hurt most, and average growth does not say who gained."),
      t("<b>ما بعد " + PROJ_FROM + ":</b> قيم " + PROJ_FROM + " وما بعدها في مجموعتَي WEO وFM إسقاطات، ومجموعة CPI وBOP مابتغطيش السنوات دي. أي كلام عن المستقبل هنا حساب أو إسقاط منشور، ومفيش رقم مقاس.",
        "<b>After " + PROJ_FROM + ":</b> the " + PROJ_FROM + " values and later in the WEO and FM datasets are projections, and the CPI and BOP datasets do not cover those years. Anything about the future here is arithmetic or a published projection; there is no measurement."),
      t("<b>القطاعات والتفاصيل:</b> مفيش تفصيل قطاعي للناتج، ولا توزيع للضرائب، ولا تفصيل للدين بالعملة والأجل. الأرقام الكلية بتخفي كل ده.",
        "<b>Sectors and detail:</b> there is no sector breakdown of output, no tax incidence, and no currency or maturity split of the debt. The aggregates hide all of that."),
      t("<b>" + gaps + " خلية ناقصة:</b> " + gaps + " تركيبة (دولة × مؤشر) مش موجودة في اللقطة. التحليلات بتتخطاها، والغياب مش صفر.",
        "<b>" + gaps + " missing cells:</b> " + gaps + " country-indicator pairs are absent from the snapshot. The analyses skip them, and absence is not zero."),
      t("<b>الجودة والتوقيت:</b> الردود المنشورة بتتحدث بمواعيد مختلفة، وسنة واحدة ممكن تكون في قاعدة محدثة وفي قاعدة لأ. التواريخ في صفحة المصادر هي المرجع.",
        "<b>Quality and timing:</b> published responses update on different schedules, and one year can be revised in one database but not another. The dates on the sources screen are the reference.")
    ];
    return {
      html: '<ul class="plain">' + items.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        cap(t("كل نقطة هنا مبنية على فحص اللقطة نفسها: عدد الخلايا، وتواريخ المجموعات، والأعمدة الموجودة فعلاً.",
              "Each point rests on inspecting the snapshot itself: the cell count, the dataset dates, and the columns that actually exist.")),
      f: "missing cells = Σ over countries Σ over indicators [ years(indicator, country) = 0 ] = " + gaps,
      as: t("مفيش ادعاء إن اللقطة كاملة؛ هي مجموعة مؤشرات مختارة تغطي الأسعار والنقود والمالية العامة والدين والخارج والنمو.",
            "There is no claim that the snapshot is complete; it is a chosen set of indicators covering prices, money, public finance, debt, the external position and growth."),
      cn: t("أهم حد في اللقطة هو إن " + gaps + " تركيبة دولة-مؤشر مش موجودة، وإن أي رقم بعد " + PROJ_FROM + " في WEO وFM هو إسقاط. الاستخدام الآمن هو وصف الحاضر وربط الأرقام، مش التنبؤ.",
            "The main limit is that " + gaps + " country-indicator pairs are missing and that any post-" + PROJ_FROM + " number in WEO and FM is a projection. The safe use is describing the present and relating the figures, not forecasting.")
    };
  }});
