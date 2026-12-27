
/* ============================================================================
   Section 5, continued — growth and living standards (91–96)
   ========================================================================== */

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["الناتج الحقيقي المتراكم منذ 1980", "Real output accumulated since 1980"],
  s: ["مؤشر مبني من معدلات النمو نفسها، 1980 = 100، وآخر مستوى.", "An index built from the growth rates themselves, 1980 = 100, and the latest level."],
  ex: { what: ["بيركّب مؤشر للناتج من معدلات النمو السنوية المنشورة واحد ورا التاني، ويطلع المستوى الحالي ونسبة الزيادة الكلية.",
               "It chains the published annual growth rates into an output index, and reports the current level and the total increase."],
        ana: ["زي ما تتابع وزنك سنة بسنة وتطلع منه صورة كاملة بعد 45 سنة: كل سنة نسبة صغيرة، والمجموع هو اللي بيفرق.",
              "Like tracking your weight year by year to get the whole picture after 45 years: each year is a small percentage, and the total is what matters."],
        why: ["المعدل السنوي لوحده بيخفي التراكم. 4% في السنة لمدة 45 سنة مش 180%، ده أضعاف.",
              "The annual rate hides the compounding. Four percent a year for 45 years is not 180%, it is several times over."] },
  run: function () {
    var ys = mYears("WEO_GDPG", "EGY");
    if (ys.length < 20) return none("لا توجد سنوات كافية.", "Not enough years.");
    var idx = 100, pts = [[ys[0], 100]];
    for (var i = 1; i < ys.length; i++) {
      idx *= 1 + val("WEO_GDPG", "EGY", ys[i]) / 100;
      pts.push([ys[i], idx]);
    }
    var n = ys[ys.length - 1] - ys[0];
    var r = cagr(100, idx, n);
    return {
      html: figs([[t("المستوى " + ys[ys.length - 1], "Level " + ys[ys.length - 1]), fmt0(idx, 0), t("نقطة", "points"), ys[0] + " = 100"],
                  [t("الزيادة الكلية", "Total increase"), fmt0(idx - 100, 0), "%", n + " " + t("سنة", "years")],
                  [t("المعدل السنوي المركب", "Compound annual rate"), fmt0(r * 100, 1), "%", t("محسوب", "computed")],
                  [t("المضاعفة", "Multiple"), fmt0(idx / 100, 2), "×", t("منذ " + ys[0], "since " + ys[0])]]) +
        svgLine([{ label: t("الناتج الحقيقي", "Real output"), color: COLORS[0], pts: pts }], { y0: ys[0], y1: ys[ys.length - 1], dec: 0, aria: t("الناتج الحقيقي المتراكم", "Cumulative real output") }),
      f: "index(t) = index(t−1) × (1 + WEO_GDPG(t) ÷ 100)\nindex(" + ys[ys.length - 1] + ") = " + fmt0(idx, 1) + " with " + ys[0] + " = 100\ncompound rate = " + fmt0(idx, 1) + "^(1/" + n + ") − 1 = " + fmt0(r * 100, 2) + "%",
      as: t("المؤشر مبني من معدلات النمو المنشورة، مش من مستوى الناتج، فتراكم أخطاء التقريب ممكن. السنوات المقاسة فقط، والإسقاطات مستبعدة.",
            "The index is built from the published growth rates rather than the output level, so rounding errors accumulate. Measured years only; projections are excluded."),
      cn: t("الناتج الحقيقي بقى " + fmt0(idx / 100, 2) + " ضعف مستوى " + ys[0] + " بحلول " + ys[ys.length - 1] + "، يعني " + fmt0(idx - 100, 0) + "% زيادة تراكمية بمعدل " + fmt0(r * 100, 1) + "% في السنة. النمو السنوي الصغير هو اللي بيعمل الفرق الكبير لما يستمر.",
            "Real output reached " + fmt0(idx / 100, 2) + " times its " + ys[0] + " level by " + ys[ys.length - 1] + ", a cumulative " + fmt0(idx - 100, 0) + "% at " + fmt0(r * 100, 1) + "% a year. Small annual growth is what makes the large difference when it persists.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDP", "WEO_GDPPC", "WEO_GDPG"],
  t: ["نمو السكان المستنتج ونصيب الفرد", "Implied population growth and output per person"],
  s: ["عدد السكان من قسمة الناتج على نصيب الفرد، ونموه، والفرق بينه وبين نمو الناتج.", "Population from GDP divided by GDP per capita, its growth, and the gap with output growth."],
  ex: { what: ["بيستنتج عدد السكان من قسمة الناتج بالدولار على نصيب الفرد بالدولار، ويحسب نموه في فترات مختلفة، ويقارنه بنمو الناتج عشان يطلع نمو نصيب الفرد.",
               "It infers population by dividing dollar GDP by dollar GDP per capita, computes its growth over several periods, and compares it with output growth to get growth per person."],
        ana: ["زي ما تطرح الزيادة في عدد أفراد البيت من الزيادة في الدخل: لو الاتنين زادوا بنفس النسبة، كل واحد لسه زي ما هو.",
              "Like subtracting the rise in household members from the rise in income: if both grew at the same rate, each person is where they were."],
        why: ["نمو الناتج لوحده مش تحسن في المعيشة. الفرق بين نمو الناتج ونمو السكان هو اللي بيتحس فعلاً.",
              "Output growth alone is not a better living standard. The gap between output growth and population growth is what is actually felt."] },
  run: function () {
    var pop = {};
    years("WEO_GDP", "EGY").forEach(function (y) {
      if (y >= PROJ_FROM) return;
      var p = popOf("EGY", y);
      if (p) pop[y] = p;
    });
    var ys = Object.keys(pop).map(Number).sort(function (a, b) { return a - b; });
    if (ys.length < 10) return none("لا توجد سنوات كافية.", "Not enough years.");
    function per(a, b) { return (pop[b] && pop[a]) ? cagr(pop[a], pop[b], b - a) : null; }
    var g = {};
    years("WEO_GDP", "EGY").forEach(function (y) { if (y < PROJ_FROM) g[y] = val("WEO_GDP", "EGY", y); });
    var g0 = 2015, g1 = ys[ys.length - 1];
    var gdpG = cagr(g[g0], g[g1], g1 - g0);
    var popG = per(g0, g1);
    var pcG = cagr(pop[g0] ? g[g0] / pop[g0] : null, pop[g1] ? g[g1] / pop[g1] : null, g1 - g0);
    return {
      html: figs([[t("نمو السكان 1980–2000", "Population growth 1980–2000"), fmt0(per(1980, 2000) * 100, 2), "% " + t("في السنة", "a year"), t("محسوب", "computed")],
                  [t("نمو السكان 2010–2020", "Population growth 2010–2020"), fmt0(per(2010, 2020) * 100, 2), "% " + t("في السنة", "a year"), t("محسوب", "computed")],
                  [t("نمو السكان 2020–" + g1, "Population growth 2020–" + g1), fmt0(per(2020, g1) * 100, 2), "% " + t("في السنة", "a year"), t("محسوب", "computed")],
                  [t("نمو الناتج " + g0 + "–" + g1, "Output growth " + g0 + "–" + g1), fmt0(gdpG * 100, 2), "% " + t("في السنة", "a year"), t("بالدولار", "in dollars")],
                  [t("نمو نصيب الفرد", "Growth per person"), fmt0(pcG * 100, 2), "% " + t("في السنة", "a year"), t("محسوب", "computed")],
                  [t("عدد السكان " + g1, "Population " + g1), fmt0(pop[g1] / 1e6, 1), t("مليون", "million"), t("مستنتج", "inferred")]]) +
        svgLine([{ label: t("عدد السكان", "Population"), color: COLORS[3], pts: ys.map(function (y) { return [y, pop[y] / 1e6]; }) }],
          { y0: ys[0], y1: g1, dec: 1, aria: t("عدد السكان المستنتج", "Implied population") }),
      f: "population(y) = WEO_GDP(y) ÷ WEO_GDPPC(y)\npop growth " + g0 + "–" + g1 + " = (" + fmt0(pop[g1] / 1e6, 1) + " ÷ " + fmt0(pop[g0] / 1e6, 1) + ")^(1/" + (g1 - g0) + ") − 1 = " + fmt0(popG * 100, 2) + "%\noutput growth = " + fmt0(gdpG * 100, 2) + "%   per person = " + fmt0(pcG * 100, 2) + "%",
      as: t("عدد السكان مش مؤشر منشور، لكنه مستنتج من ناتج ونصيب فرد من نفس المجموعة. النمو بالدولار الجاري، فالتضخم وسعر الصرف داخلين في الرقم.",
            "Population is not a published indicator but is inferred from GDP and GDP per capita in the same dataset. Growth is in nominal dollars, so inflation and the exchange rate are inside the figure."),
      cn: t("عدد السكان المستنتج " + fmt0(pop[g1] / 1e6, 1) + " مليون سنة " + g1 + "، ونموه تباطأ من " + fmt0(per(1980, 2000) * 100, 2) + "% إلى " + fmt0(per(2020, g1) * 100, 2) + "% في السنة. الناتج بالدولار نما " + fmt0(gdpG * 100, 2) + "% ونصيب الفرد " + fmt0(pcG * 100, 2) + "%، يعني " + (pcG > 0 ? "الفرق بينهم لصالح الفرد" : "الفرق استهلكه نمو السكان والتضخم، ونصيب الفرد نزل") + ".",
            "Implied population is " + fmt0(pop[g1] / 1e6, 1) + " million in " + g1 + ", and its growth slowed from " + fmt0(per(1980, 2000) * 100, 2) + "% to " + fmt0(per(2020, g1) * 100, 2) + "% a year. Dollar output grew " + fmt0(gdpG * 100, 2) + "% and output per person " + fmt0(pcG * 100, 2) + "%, so " + (pcG > 0 ? "the gap between them favours the individual" : "population growth and inflation consumed the gap, and output per person fell") + ".")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["سنوات النمو السلبي: النصيب وأطول سلسلة", "Negative-growth years: the share and the longest run"],
  s: ["عدد سنوات الانكماش ونصيبها، وأطول سلسلة متصلة، وأسوأ سنة.", "The number and share of contraction years, the longest run, and the worst year."],
  ex: { what: ["بيعدّ السنوات اللي فيها النمو الحقيقي سالب، ونصيبها من كل السنوات المقاسة، ويدور على أطول سلسلة وأسوأ سنة.",
               "It counts the years with negative real growth, their share of all measured years, and finds the longest run and the worst year."],
        ana: ["زي ما تعدّ الشهور اللي دخل فيها مصنعك خسارة: العدد بيقول الاحتمال، والسلسلة بتقول مدة الأزمة.",
              "Like counting the months your workshop lost money: the count gives the probability, the run gives the length of the crisis."],
        why: ["احتمال الانكماش هو اللي بيحدد حجم الاحتياطي اللي محتاجه، ومدة السلسلة بتحدد قدرة المؤسسات على الصمود.",
              "The probability of contraction sets the buffer you need, and the length of the run sets how long institutions must hold."] },
  run: function () {
    var ys = mYears("WEO_GDPG", "EGY");
    if (ys.length < 20) return none("لا توجد سنوات كافية.", "Not enough years.");
    var neg = [], run = 0, best = 0, end = null, worst = null;
    ys.forEach(function (y) {
      var v = val("WEO_GDPG", "EGY", y);
      if (!worst || v < worst.v) worst = { y: y, v: v };
      if (v < 0) { neg.push(y); run++; if (run > best) { best = run; end = y; } } else run = 0;
    });
    return {
      html: figs([[t("سنوات انكماش", "Contraction years"), String(neg.length), t("من " + ys.length, "of " + ys.length), neg.join(", ") || "—"],
                  [t("النصيب", "Share"), fmt0(neg.length / ys.length * 100, 1), "%", t("من السنوات المقاسة", "of measured years")],
                  [t("أطول سلسلة", "Longest run"), String(best), t("سنة", "years"), end ? (end - best + 1) + "–" + end : "—"],
                  [t("أسوأ سنة", "Worst year"), fmt0(worst.v, 1), "%", String(worst.y)]]) +
        svgBars(ys.filter(function (y) { return val("WEO_GDPG", "EGY", y) < 0; }).map(function (y) {
          return { label: String(y), v: val("WEO_GDPG", "EGY", y), year: y, color: COLORS[5] };
        }), { dec: 1, ml: 70, aria: t("سنوات الانكماش", "Contraction years") }),
      f: "contraction years = |{ y : WEO_GDPG(y) < 0 }| = " + neg.length + " of " + ys.length + "\nshare = " + neg.length + " ÷ " + ys.length + " = " + fmt0(neg.length / ys.length * 100, 1) + "%\nworst = " + fmt0(worst.v, 2) + "% in " + worst.y,
      as: t("السنوات من " + ys[0] + " لآخر سنة مقاسة. النمو الحقيقي من WEO، والتقديرات (2025) مش داخلة لأنها مش قياس.",
            "Years run from " + ys[0] + " to the last measured year. Growth is real, from the WEO, and estimates (2025) are excluded because they are not measurements."),
      cn: t("مصر انكمشت في " + neg.length + " سنة من " + ys.length + " (" + fmt0(neg.length / ys.length * 100, 1) + "% من الفترة)، وأقل نمو سنة كان " + worst.y + " بـ" + fmt0(worst.v, 1) + "%" + (best ? "، وأطول سلسلة انكماش " + best + " سنة انتهت في " + end : "") + ". " + (neg.length === 0 ? "السلسلة المنشورة من " + ys[0] + " مافيهاش سنة انكماش واحدة، وده استثناء في المنطقة: أي كلام عن ركود في الفترة دي مش مسنود بالأرقام دي." : (neg.length < ys.length * 0.15 ? "الانكماش نادر في السلسلة، والفترة كلها نمو ضعيف مش انكماش." : "الانكماش مش استثناء نادر في السلسلة، لكنه مش متصل.")),
            "Egypt contracted in " + neg.length + " of " + ys.length + " years (" + fmt0(neg.length / ys.length * 100, 1) + "% of the period); the weakest year was " + worst.y + " at " + fmt0(worst.v, 1) + "%" + (best ? ", and the longest contraction run was " + best + " year(s), ending in " + end : "") + ". " + (neg.length === 0 ? "The published series since " + ys[0] + " contains no contraction year at all, which is unusual for the region: talk of recession in this period is not supported by these numbers." : (neg.length < ys.length * 0.15 ? "Contraction is rare in the series, and the period is one of weak growth rather than contraction." : "Contraction is not rare in the series, but it is not continuous.")))
    };
  }});

ana({ sec: "growth", inds: ["WEO_UNEMP", "WEO_GDPG"],
  t: ["معامل أوكن: نقطة نمو تقابلها كام نقطة بطالة", "Okun's coefficient: how much unemployment moves per point of growth"],
  s: ["ميل العلاقة بين النمو وتغير البطالة، والارتباط بينهم.", "The slope between growth and the change in unemployment, and their correlation."],
  ex: { what: ["بيربط تغير البطالة من سنة لسنة بمعدل النمو في نفس السنة، ويحسب الميل (كام نقطة بطالة لكل نقطة نمو) والارتباط.",
               "It pairs the year-on-year change in unemployment with that year's growth, and computes the slope (points of unemployment per point of growth) and the correlation."],
        ana: ["زي ما تلاحظ إن كل 10% زيادة في شغل المصنع بتنزّل البطالة في المنطقة نصف نقطة: ده ميل، مش قانون.",
              "Like noticing that every 10% more factory work cuts local unemployment by half a point: that is a slope, not a law."],
        why: ["الميل بيقول كام نمو محتاج الاقتصاد عشان ينزّل البطالة نقطة واحدة، وده الرقم اللي بيتحول لهدف سياسة.",
              "The slope says how much growth the economy needs to cut unemployment by one point, and that is the number policy targets convert from."] },
  run: function () {
    var pairs = [], ys = mYears("WEO_UNEMP", "EGY");
    for (var i = 1; i < ys.length; i++) {
      var g = val("WEO_GDPG", "EGY", ys[i]), u0 = val("WEO_UNEMP", "EGY", ys[i - 1]), u1 = val("WEO_UNEMP", "EGY", ys[i]);
      if (g === null || u0 === null || u1 === null) continue;
      pairs.push([g, u1 - u0]);
    }
    if (pairs.length < 8) return none("لا توجد أزواج كافية.", "Not enough pairs.");
    var slope = olsSlope(pairs), r = pearson(pairs);
    return {
      html: figs([[t("الميل", "Slope"), fmt0(slope, 2), t("نقطة بطالة لكل نقطة نمو", "pp of unemployment per pp of growth"), pairs.length + " " + t("سنة", "years")],
                  [t("الارتباط", "Correlation"), fmt0(r, 2), "r", t("محسوب", "computed")],
                  [t("النمو المطلوب لنقطة بطالة", "Growth needed for one point of unemployment"), slope ? fmt0(-1 / slope, 1) : "—", "%", t("حساب من الميل", "from the slope")],
                  [t("متوسط النمو في العينة", "Mean growth in the sample"), fmt0(mean(pairs.map(function (p) { return p[0]; })), 1), "%", t("مقاس", "measured")]]) +
        tbl([t("السنة", "Year"), t("النمو %", "Growth %"), t("تغير البطالة (نقطة)", "Change in unemployment (pp)")],
          ys.slice(1).map(function (y) {
            var g = val("WEO_GDPG", "EGY", y), u0 = val("WEO_UNEMP", "EGY", y - 1), u1 = val("WEO_UNEMP", "EGY", y);
            return [String(y), g === null ? "—" : fmt0(g, 1), (u0 === null || u1 === null) ? "—" : sgn(u1 - u0, 1)];
          })),
      f: "Δunemployment(y) = a + b × growth(y)\nb = " + fmt0(slope, 3) + " pp of unemployment per 1 pp of growth\nr = " + fmt0(r, 3) + " over " + pairs.length + " years\ngrowth for −1 pp of unemployment = −1 ÷ " + fmt0(slope, 3) + " = " + (slope ? fmt0(-1 / slope, 1) : "—") + "%",
      as: t("ميل انحدار خطي بسيط بدون ضوابط، على سنوات مقاسة فقط. العلاقة ممكن تتغير في الأزمات، والميل مش ثابت زمنياً ولا سببية.",
            "The slope is a simple linear regression with no controls, over measured years only. The relation can change in crises, and the slope is neither constant over time nor causal."),
      cn: t("كل نقطة نمو إضافية بتقابلها " + fmt0(slope, 2) + " نقطة في البطالة (بإشارة سالبة معناها البطالة بتنزل)، والارتباط " + fmt0(r, 2) + ". يعني تخفيض البطالة نقطة واحدة محتاج نمو " + (slope ? fmt0(-1 / slope, 1) : "—") + "% في السنة على هذه العلاقة. " + (Math.abs(r) < 0.4 ? "الارتباط ضعيف، فالرقم إشارة مش قاعدة." : "الارتباط قوي بما يكفي ليكون مرجعاً."),
            "Each extra point of growth corresponds to " + fmt0(slope, 2) + " points of unemployment (a negative sign means unemployment falls), with a correlation of " + fmt0(r, 2) + ". Cutting unemployment by one point needs about " + (slope ? fmt0(-1 / slope, 1) : "—") + "% growth a year on this relation. " + (Math.abs(r) < 0.4 ? "The correlation is weak, so the figure is a hint rather than a rule." : "The correlation is strong enough to serve as a reference."))
    };
  }});

ana({ sec: "growth", inds: ["WEO_UNEMP"],
  t: ["البطالة: سنين فوق 10% والقمة", "Unemployment: years above 10% and the peak"],
  s: ["عدد السنوات فوق 10%، والقمة، وآخر رقم مقاس.", "The number of years above 10%, the peak, and the latest measured figure."],
  ex: { what: ["بيعدّ السنوات اللي فيها البطالة فوق 10%، ويطلع أعلى سنة وآخر سنة مقاسة.",
               "It counts the years with unemployment above 10%, and reports the highest year and the latest measured figure."],
        ana: ["زي ما تعدّ كام سنة قضيتها بدون شغل كامل: العدد بيقول المدة، والذروة بتقول أسوأ لحظة.",
              "Like counting how many years you spent without full work: the count gives the duration, the peak gives the worst moment."],
        why: ["البطالة فوق 10% لمدة طويلة بتتحول لمشكلة مهارات وهجرة، مش مجرد رقم في سوق العمل.",
              "Unemployment above 10% for a long time becomes a skills and migration problem, not just a labour-market figure."] },
  run: function () {
    var ys = mYears("WEO_UNEMP", "EGY");
    if (ys.length < 10) return none("لا توجد سنوات كافية.", "Not enough years.");
    var over = ys.filter(function (y) { return val("WEO_UNEMP", "EGY", y) > 10; });
    var hi = null;
    ys.forEach(function (y) { var v = val("WEO_UNEMP", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var L = ys[ys.length - 1];
    var run = 0, best = 0, end = null;
    ys.forEach(function (y) { if (val("WEO_UNEMP", "EGY", y) > 10) { run++; if (run > best) { best = run; end = y; } } else run = 0; });
    return {
      html: figs([[t("سنوات فوق 10%", "Years above 10%"), String(over.length), t("من " + ys.length, "of " + ys.length), over.length ? over[0] + "–" + over[over.length - 1] : "—"],
                  [t("القمة", "Peak"), fmt0(hi.v, 1), "%", String(hi.y)],
                  [t("آخر سنة", "Latest year"), fmt0(val("WEO_UNEMP", "EGY", L), 1), "%", String(L)],
                  [t("أطول سلسلة فوق 10%", "Longest run above 10%"), String(best), t("سنة", "years"), end ? (end - best + 1) + "–" + end : "—"]]) +
        svgLine([{ label: t("البطالة", "Unemployment"), color: COLORS[2], pts: rangePts("WEO_UNEMP", "EGY", ys[0], L) }], { y0: ys[0], y1: L, dec: 1, aria: t("معدل البطالة", "Unemployment rate") }),
      f: "count = |{ y : WEO_UNEMP(y) > 10 }| = " + over.length + " of " + ys.length + "\npeak = " + fmt0(hi.v, 2) + "% in " + hi.y + "\nlatest measured = " + fmt0(val("WEO_UNEMP", "EGY", L), 2) + "% in " + L,
      as: t("البطالة هنا من WEO بنسبة من قوة العمل، ومش مقسمة بالسن أو النوع لأن التفصيل مش في اللقطة. آخر سنة مقاسة " + L + ".",
            "Unemployment here is the WEO rate as a share of the labour force, not split by age or gender because the detail is not in the snapshot. The last measured year is " + L + "."),
      cn: t("البطالة عدّت 10% في " + over.length + " سنة من " + ys.length + "، وأطول سلسلة " + best + " سنة، والقمة " + fmt0(hi.v, 1) + "% سنة " + hi.y + "، وآخر رقم " + fmt0(val("WEO_UNEMP", "EGY", L), 1) + "% سنة " + L + ". " + (val("WEO_UNEMP", "EGY", L) > 10 ? "المستوى ده مش حادثة، ده حالة مستمرة بتمتص أي صدمة في سوق العمل." : "الرقم الأخير نزل تحت 10%، فأطول سلسلة فوق الحد انتهت، والفرق بين القمة والآن هو التحسن اللي حصل في السوق."),
            "Unemployment was above 10% in " + over.length + " of " + ys.length + " years, with the longest run at " + best + " years, a peak of " + fmt0(hi.v, 1) + "% in " + hi.y + ", and " + fmt0(val("WEO_UNEMP", "EGY", L), 1) + "% in " + L + ". " + (val("WEO_UNEMP", "EGY", L) > 10 ? "That level is not an event but a standing condition that absorbs any labour-market shock." : "The latest figure is below 10%, so the long run above the threshold has ended, and the gap between peak and now is the improvement the market made."))
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPPC"],
  t: ["إمتى نصيب الفرد بيتضاعف بالمعدل الحالي؟", "When does output per person double at the current rate?"],
  s: ["معدل نمو نصيب الفرد بالدولار منذ 2000، وسنين المضاعفة، والسنة المتوقعة حسابياً.", "The growth rate of dollar GDP per person since 2000, the years to double, and the arithmetic year."],
  ex: { what: ["بيحسب المعدل المركب لنصيب الفرد بالدولار من 2000 لآخر سنة مقاسة، ويستخدمه في حساب سنين المضاعفة، ويطلع السنة.",
               "It computes the compound rate of dollar GDP per person from 2000 to the latest measured year, uses it to get the years to double, and reports the year."],
        ana: ["زي ما تحسب إمتى مدخراتك هتتضاعف بمعدل الفايدة الحالي: الحساب بسيط، والافتراض إن المعدل يفضل زي ما هو هو المشكلة.",
              "Like working out when your savings double at the current interest rate: the arithmetic is simple, and assuming the rate stays put is the hard part."],
        why: ["الرقم بيحوّل معدل مجرد لسنة يفهمها الناس، وده بيخلي مناقشة النمو ملموسة.",
              "The figure turns an abstract rate into a year people understand, which makes the growth argument concrete."] },
  run: function () {
    var ys = mYears("WEO_GDPPC", "EGY").filter(function (y) { return y >= 2000; });
    if (ys.length < 10) return none("لا توجد سنوات كافية.", "Not enough years.");
    var y0 = ys[0], y1 = ys[ys.length - 1];
    var v0 = val("WEO_GDPPC", "EGY", y0), v1 = val("WEO_GDPPC", "EGY", y1);
    var r = cagr(v0, v1, y1 - y0);
    var dbl = r > 0 ? Math.log(2) / Math.log(1 + r) : null;
    var target = dbl ? y1 + dbl : null;
    return {
      html: figs([[t("نصيب الفرد " + y0, "Per person " + y0), fmt0(v0, 0), t("دولار", "USD"), String(y0)],
                  [t("نصيب الفرد " + y1, "Per person " + y1), fmt0(v1, 0), t("دولار", "USD"), String(y1)],
                  [t("المعدل المركب", "Compound rate"), fmt0(r * 100, 2), "% " + t("في السنة", "a year"), (y1 - y0) + " " + t("سنة", "years")],
                  [t("سنين المضاعفة", "Years to double"), fmt0(dbl, 1), t("سنة", "years"), t("من " + y1, "from " + y1)],
                  [t("السنة الحسابية", "Arithmetic year"), target ? String(Math.round(target)) : "—", "", t("لو المعدل استمر", "if the rate holds")]]) +
        svgLine([{ label: t("نصيب الفرد", "Per person"), color: COLORS[1], pts: rangePts("WEO_GDPPC", "EGY", y0, y1) }], { y0: y0, y1: y1, dec: 0, aria: t("نصيب الفرد بالدولار", "GDP per person in dollars") }),
      f: "rate = (GDPPC(" + y1 + ") ÷ GDPPC(" + y0 + "))^(1/" + (y1 - y0) + ") − 1 = " + fmt0(r * 100, 3) + "%\nyears to double = ln2 ÷ ln(1 + r) = " + fmt0(dbl, 2) + "\nyear = " + y1 + " + " + fmt0(dbl, 2) + " = " + (target ? Math.round(target) : "—"),
      as: t("المعدل تاريخي بالدولار الجاري، فسعر الصرف والتضخم العالمي داخلين فيه. الحساب بيفترض استمرار نفس المعدل، وده افتراض صريح مش توقع.",
            "The rate is historical in nominal dollars, so the exchange rate and world inflation are inside it. The calculation assumes the same rate continues, which is an explicit assumption, not a forecast."),
      cn: t("نصيب الفرد بالدولار نما " + fmt0(r * 100, 2) + "% في السنة بين " + y0 + " و" + y1 + "، وبالمعدل ده بيتضاعف كل " + fmt0(dbl, 1) + " سنة، يعني سنة " + (target ? Math.round(target) : "—") + " حسابياً. " + (r < 0.02 ? "المعدل أقل من 2%، فالمضاعفة بعيدة، وأي صدمة في سعر الصرف بتأجلها أكتر." : "المعدل كافٍ للمضاعفة في أقل من 35 سنة لو استمر."),
            "Dollar output per person grew " + fmt0(r * 100, 2) + "% a year between " + y0 + " and " + y1 + ", which doubles every " + fmt0(dbl, 1) + " years, that is the year " + (target ? Math.round(target) : "—") + " arithmetically. " + (r < 0.02 ? "The rate is below 2%, so doubling is far off, and any exchange-rate shock pushes it further away." : "The rate would double it in under 35 years if it held."))
    };
  }});
