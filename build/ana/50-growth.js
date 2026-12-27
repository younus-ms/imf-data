
/* ============================================================================
   Section 5 — Growth and living standards (47–56)
   ========================================================================== */
sec("growth", "النمو ومستوى المعيشة", "Growth and living standards");

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["النمو في كل عقد: متوسط عشر سنين", "Growth by decade: ten-year averages"],
  s: ["متوسط نمو الناتج الحقيقي في كل عقد من العقود المنشورة.", "Average real GDP growth in each published decade."],
  ex: { what: ["بيقسم السلسلة لعقود، ويحسب متوسط النمو الحقيقي في كل عقد.",
               "It splits the series into decades and averages real growth in each."],
        ana: ["زي ما تقارن متوسط درجاتك في كل سنة دراسية: الرقم السنوي بيتذبذب، والعقد بيبان فيه الاتجاه.",
              "Like comparing your average marks year by year at school: the yearly figure wobbles, the decade shows the direction."],
        why: ["مقارنة العقود بتفصل بين صدمة سنة وبين تغير في قدرة الاقتصاد على النمو.",
              "Comparing decades separates a one-year shock from a change in the economy's capacity to grow."] },
  run: function () {
    var ys = years("WEO_GDPG", "EGY").filter(function (y) { return y < PROJ_FROM; });
    if (ys.length < 20) return none("لا توجد بيانات كافية.", "Not enough data.");
    var decs = {};
    ys.forEach(function (y) { var d = Math.floor(y / 10) * 10; (decs[d] = decs[d] || []).push(val("WEO_GDPG", "EGY", y)); });
    var keys = Object.keys(decs).map(Number).sort();
    var rows = keys.map(function (d) { return [d + "–" + (d + 9), fmt0(mean(decs[d]), 1), String(decs[d].length), fmt0(sd(decs[d]) || 0, 1)]; });
    var avgs = keys.map(function (d) { return mean(decs[d]); });
    var best = keys[avgs.indexOf(Math.max.apply(null, avgs))], worst = keys[avgs.indexOf(Math.min.apply(null, avgs))];
    return {
      html: tbl([t("العقد", "Decade"), t("متوسط النمو %", "Average growth %"), t("عدد السنوات", "Years"), t("الانحراف المعياري", "Standard deviation")], rows) +
        figs([[t("أفضل عقد", "Best decade"), fmt0(Math.max.apply(null, avgs), 1), "%", best + "s"],
              [t("أضعف عقد", "Weakest decade"), fmt0(Math.min.apply(null, avgs), 1), "%", worst + "s"]]),
      f: "decade average = Σ NGDP_RPCH(y) ÷ n  for y in the decade, y < " + PROJ_FROM,
      as: t("عقود غير مكتملة (زي عقد 2020) متوسطة على السنوات المتاحة فقط، وده مذكور في عمود عدد السنوات. الإسقاطات مستبعدة.",
            "Incomplete decades (like the 2020s) are averaged over available years only, which the years column shows. Projections are excluded."),
      cn: t("أفضل عقد كان " + best + "s بمتوسط " + fmt0(Math.max.apply(null, avgs), 1) + "% في السنة، وأضعف عقد " + worst + "s بمتوسط " + fmt0(Math.min.apply(null, avgs), 1) + "%. مقارنة العقود بتوريك إن النمو مش ثابت، ومتوسط أي عقد مش وعد بالعقد الجاي.",
            "The best decade was the " + best + "s at an average of " + fmt0(Math.max.apply(null, avgs), 1) + "% a year, the weakest the " + worst + "s at " + fmt0(Math.min.apply(null, avgs), 1) + "%. Comparing decades shows growth is not constant, and one decade's average is no promise for the next.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["تقلب النمو: مصر مقابل الجيران", "Growth volatility: Egypt against the peers"],
  s: ["الانحراف المعياري للنمو في آخر 20 سنة مقاسة، لكل دولة.", "The standard deviation of growth over the last 20 measured years, per country."],
  ex: { what: ["بيحسب الانحراف المعياري لنمو الناتج لكل دولة في نفس النافذة الزمنية، ويرتبهم.",
               "It computes the standard deviation of GDP growth for each country in the same window and ranks them."],
        ana: ["زي ما تقارن ثبات دخل شخصين: الاتنين نفس المتوسط، لكن واحد مرتبه ثابت والتاني بيتقفش.",
              "Like comparing the stability of two incomes: same average, but one is steady and the other jumps."],
        why: ["التقلب بيكلف: قرارات استثمار أصعب، وتخطيط أصعب للأسر والشركات.",
              "Volatility costs: investment decisions get harder, and planning for households and firms too."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var ys = years("WEO_GDPG", c).filter(function (y) { return y < PROJ_FROM; }).slice(-20);
      var v = ys.map(function (y) { return val("WEO_GDPG", c, y); });
      if (v.length >= 10) rows.push({ c: c, sd: sd(v), avg: mean(v), n: v.length });
    });
    if (rows.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    rows.sort(function (a, b) { return a.sd - b.sd; });
    var eg = null;
    rows.forEach(function (r, i) { if (r.c === "EGY") eg = { r: r, rank: i + 1 }; });
    if (!eg) return none("لا يوجد رقم لمصر.", "No figure for Egypt.");
    return {
      html: figs([[t("تقلب مصر", "Egypt's volatility"), fmt0(eg.r.sd, 2), t("نقطة", "pp"), t("انحراف معياري", "std deviation")],
                  [t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", t("الأكثر ثباتاً أولاً", "most stable first")],
                  [t("الأكثر ثباتاً", "Most stable"), fmt0(rows[0].sd, 2), "", cname(rows[0].c)],
                  [t("الأكثر تقلباً", "Most volatile"), fmt0(rows[rows.length - 1].sd, 2), "", cname(rows[rows.length - 1].c)]]) +
        tbl([t("الدولة", "Country"), t("التقلب", "Volatility"), t("المتوسط", "Average"), t("سنوات", "Years")],
          rows.map(function (r) { return [esc(cname(r.c)), fmt0(r.sd, 2), fmt0(r.avg, 1), String(r.n)]; })),
      f: "volatility = std deviation of NGDP_RPCH over the last 20 measured years\nEGY = " + fmt0(eg.r.sd, 3) + " (average " + fmt0(eg.r.avg, 1) + "%)",
      as: t("الانحراف المعياري بيقيس تشتت الأرقام حول متوسطها، ومش بيقول إن التقلب مشكلة في حد ذاته. النافذة 20 سنة لكل دولة على حدة.",
            "The standard deviation measures dispersion around the mean and does not say volatility is a problem in itself. The window is each country's last 20 measured years."),
      cn: t("تقلب نمو مصر " + fmt0(eg.r.sd, 1) + " نقطة، وهي " + (eg.rank <= 2 ? "من الأكثر تقلباً" : eg.rank >= rows.length - 1 ? "من الأكثر ثباتاً" : "في وسط المجموعة") + ". المتوسط لوحده بيخفي الفرق بين اقتصاد مستقر واقتصاد بيتأرجح.",
            "Egypt's growth volatility is " + fmt0(eg.r.sd, 1) + " points, which puts it " + (eg.rank <= 2 ? "among the most volatile" : eg.rank >= rows.length - 1 ? "among the most stable" : "in the middle of the group") + ". The average alone hides the difference between a steady economy and one that swings.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["سنوات الانكماش", "Years of contraction"],
  s: ["عدد السنوات اللي انكمش فيها الناتج الحقيقي، وأسماؤها.", "The number of years real GDP shrank, and their names."],
  ex: { what: ["بيعدّ السنوات اللي فيها نمو الناتج الحقيقي سالب، ويسمّيها.",
               "It counts the years when real GDP growth was negative and names them."],
        ana: ["زي ما تعدّ الشهور اللي دخل البيت فيها قل عن الشهر اللي قبله.",
              "Like counting the months the household income fell below the month before."],
        why: ["سنوات الانكماش هي اللي بتزيد البطالة وتقلل الإيرادات وتضغط على الدين في نفس الوقت.",
              "Contraction years are when unemployment rises, revenue falls and debt pressure grows at the same time."] },
  run: function () {
    var ys = years("WEO_GDPG", "EGY").filter(function (y) { return y < PROJ_FROM; });
    var neg = ys.filter(function (y) { return val("WEO_GDPG", "EGY", y) < 0; });
    if (!ys.length) return none("لا توجد بيانات.", "No data.");
    var worst = null;
    ys.forEach(function (y) { var v = val("WEO_GDPG", "EGY", y); if (!worst || v < worst.v) worst = { y: y, v: v }; });
    return {
      html: figs([[t("سنوات انكماش", "Contraction years"), String(neg.length), t("من " + ys.length + " سنة", "of " + ys.length + " years"), neg.join(", ") || "—"],
                  [t("أسوأ سنة", "Worst year"), fmt0(worst.v, 1), "%", P("WEO_GDPG", worst.y)],
                  [t("متوسط سنوات النمو", "Average growth"), fmt0(mean(ys.map(function (y) { return val("WEO_GDPG", "EGY", y); })), 1), "%", t("كل السنوات المقاسة", "all measured years")]]),
      f: "count = |{ y : NGDP_RPCH(y) < 0 }| = " + neg.length + "\nworst = min NGDP_RPCH = " + fmt0(worst.v, 2) + "% (" + worst.y + ")",
      as: t("النمو الحقيقي بعد استبعاد أثر الأسعار، ومش بالناتج الاسمي. الإسقاطات مستبعدة.",
            "Real growth after removing price effects, not nominal GDP. Projections are excluded."),
      cn: t("الاقتصاد انكمش في " + neg.length + " سنة من " + ys.length + "، وأسوأ سنة كانت " + worst.y + " (" + fmt0(worst.v, 1) + "%). الانكماش مش استثناء نادر في السلسلة، وكل سنة انكماش بتتسجل في الدين والبطالة بعدها.",
            "The economy contracted in " + neg.length + " of " + ys.length + " years, worst in " + worst.y + " (" + fmt0(worst.v, 1) + "%). Contraction is not rare in this series, and every contraction year shows up in debt and unemployment afterwards.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPPC"],
  t: ["نصيب الفرد بالدولار: القمة والآن", "GDP per capita in dollars: the peak and now"],
  s: ["أعلى قيمة بالدولار، وآخر قيمة مقاسة، والفرق بينهم.", "The highest dollar value, the last measured value, and the gap."],
  ex: { what: ["بيدور على أعلى نصيب للفرد من الناتج بالدولار، ويقارنه بآخر سنة مقاسة.",
               "It finds the highest GDP per capita in dollars and compares it with the last measured year."],
        ana: ["زي ما تلاحظ إن مرتبك بالدولار نزل وانت لسه بتشتغل: الرقم بالدولار بيتأثر بسعر الصرف مش بالإنتاج بس.",
              "Like noticing your salary in dollars fell while you still work: the dollar figure is moved by the exchange rate, not only by output."],
        why: ["الفرق بين القمة والآن بالدولار هو أسرع طريقة لرؤية أثر تخفيض العملة على المقارنات الدولية.",
              "The gap between the peak and now in dollars is the quickest way to see the effect of devaluation on international comparisons."] },
  run: function () {
    var ys = years("WEO_GDPPC", "EGY").filter(function (y) { return y < PROJ_FROM; });
    if (ys.length < 5) return none("لا توجد بيانات كافية.", "Not enough data.");
    var hi = null;
    ys.forEach(function (y) { var v = val("WEO_GDPPC", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    var L = LM("WEO_GDPPC", "EGY");
    return {
      html: figs([[t("القمة", "Peak"), fmt0(hi.v, 0), "$", P("WEO_GDPPC", hi.y)],
                  [t("آخر سنة مقاسة", "Last measured"), fmt0(L.v, 0), "$", P("WEO_GDPPC", L.y)],
                  [t("الفرق عن القمة", "Gap to peak"), sgn(L.v - hi.v, 0), "$", t("محسوب", "computed")],
                  [t("النسبة", "Ratio"), fmt0((L.v / hi.v) * 100, 0), "%", t("من قيمة القمة", "of the peak")]]),
      f: "peak = max NGDPDPC(y) = " + fmt0(hi.v, 2) + " USD (" + hi.y + ")\nlatest = " + fmt0(L.v, 2) + " USD (" + L.y + ")\nratio = " + fmt0((L.v / hi.v) * 100, 1) + "%",
      as: t("بالدولار الجاري بلا تعديل تعادل قوة شرائية؛ جزء من الفرق سببه سعر الصرف وجزء سببه التضخم في الولايات المتحدة.",
            "In current dollars with no purchasing-power adjustment; part of the gap comes from the exchange rate and part from US inflation."),
      cn: t("نصيب الفرد بالدولار وصل قمته " + fmt0(hi.v, 0) + " دولار سنة " + hi.y + "، وآخر رقم مقاس " + fmt0(L.v, 0) + " دولار سنة " + L.y + "، أي " + fmt0((L.v / hi.v) * 100, 0) + "% من القمة. التحليل اللي بعده بيوضح إن ده مش بالضرورة انخفاض في الإنتاج.",
            "GDP per capita in dollars peaked at " + fmt0(hi.v, 0) + " in " + hi.y + " and the last measured figure is " + fmt0(L.v, 0) + " in " + L.y + ", which is " + fmt0((L.v / hi.v) * 100, 0) + "% of the peak. The next analysis shows this is not necessarily a fall in output.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPPC", "WEO_GDPPC_XDC"],
  t: ["نفس الفرد بعملتين: دولار مقابل جنيه", "The same person in two currencies: dollars against pounds"],
  s: ["تغير نصيب الفرد بالدولار وبالعملة المحلية خلال نفس الفترة.", "How per-capita GDP moved in dollars and in domestic currency over the same period."],
  ex: { what: ["بيحسب نسبة التغير في نصيب الفرد بالدولار، ونفس النسبة بالعملة المحلية، خلال نفس السنوات.",
               "It computes the percentage change in per-capita GDP in dollars and in domestic currency over the same years."],
        ana: ["زي ما تقارن مرتبك بالجنيه وبالدولار في نفس الفترة: واحد بيقيس قوتك الشرائية المحلية والتاني قيمتك بالخارج.",
              "Like comparing your salary in pounds and in dollars over the same period: one measures local purchasing power, the other your value abroad."],
        why: ["الفرق بين الرقمين هو أثر سعر الصرف بالضبط، وده اللي بيفسر إحساس «الاقتصاد بيكبر والمعيشة بتضيق».",
              "The gap between the two is exactly the exchange-rate effect, and it explains the feeling that the economy grows while living gets tighter."] },
  run: function () {
    var L = LM("WEO_GDPPC", "EGY"), X = L ? val("WEO_GDPPC_XDC", "EGY", L.y) : null;
    var a = L ? latest("WEO_GDPPC", "EGY", L.y - 10) : null, ax = a ? val("WEO_GDPPC_XDC", "EGY", a.y) : null;
    if (!L || X === null || !a || ax === null) return none("لا توجد بيانات كافية.", "Not enough data.");
    var usd = (L.v / a.v - 1) * 100, xdc = (X / ax - 1) * 100;
    return {
      html: figs([[t("بالدولار " + a.y + "→" + L.y, "In dollars " + a.y + "→" + L.y), sgn(usd, 0), "%", fmt0(a.v, 0) + " → " + fmt0(L.v, 0) + " $"],
                  [t("بالجنيه " + a.y + "→" + L.y, "In pounds " + a.y + "→" + L.y), sgn(xdc, 0), "%", fmt0(ax, 0) + " → " + fmt0(X, 0)],
                  [t("الفرق", "Gap"), sgn(xdc - usd, 0), t("نقطة", "pp"), t("أثر سعر الصرف", "exchange-rate effect")]]),
      f: "usd change = NGDPDPC(" + L.y + ") ÷ NGDPDPC(" + a.y + ") − 1 = " + fmt0(usd / 100, 3) + "\nlocal change = NGDPPC(" + L.y + ") ÷ NGDPPC(" + a.y + ") − 1 = " + fmt0(xdc / 100, 3) + "\ndifference = " + fmt0((xdc - usd) / 100, 3),
      as: t("التغير بالجنيه اسمي، فبيدخل فيه التضخم؛ التغير بالدولار بيدخل فيه سعر الصرف. مفيش تعديل تضخم في الاتنين.",
            "The pound change is nominal and includes inflation; the dollar change includes the exchange rate. Neither is inflation-adjusted."),
      cn: t("في عشر سنين نصيب الفرد بالجنيه تغيّر " + sgn(xdc, 0) + "% وبالدولار " + sgn(usd, 0) + "%. الفرق " + fmt0(Math.abs(xdc - usd), 0) + " نقطة هو أثر سعر الصرف والتضخم مع بعض، ومش معناه إن الإنتاج قل.",
            "Over ten years per-capita GDP moved " + sgn(xdc, 0) + "% in pounds and " + sgn(usd, 0) + "% in dollars. The " + fmt0(Math.abs(xdc - usd), 0) + "-point gap is the combined effect of the exchange rate and inflation, not a fall in output.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPPC"],
  t: ["ترتيب نصيب الفرد بين الثمانية", "Per-capita GDP rank among the eight"],
  s: ["موقع مصر في نصيب الفرد بالدولار، كل دولة بآخر سنة مقاسة.", "Where Egypt sits on dollar GDP per capita, each country at its last measured year."],
  ex: { what: ["بيرتب الدول الثمانية من أعلى نصيب للفرد لأقل، ويقول مركز مصر.",
               "It ranks the eight countries from the highest per-capita GDP to the lowest and reports Egypt's place."],
        ana: ["زي ترتيب دخل الأسر في عمارة: الرقم بيقول الموقع، ومش بيقول مستوى الخدمات ولا الأسعار.",
              "Like ranking household incomes in one building: the number gives position, not the level of services or prices."],
        why: ["نصيب الفرد بالدولار هو أكثر رقم بيتقارن بين الدول، وهو حساس لسعر الصرف جداً.",
              "Dollar GDP per capita is the most compared figure across countries, and it is very sensitive to the exchange rate."] },
  run: function () {
    var rows = rankAt("WEO_GDPPC", PROJ_FROM - 1);
    if (rows.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    return {
      html: figs([[t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", ""],
                  [t("نصيب الفرد", "Per capita"), fmt0(eg.v, 0), "$", P("WEO_GDPPC", eg.y)],
                  [t("الأعلى", "Highest"), fmt0(rows[0].v, 0), "$", cname(rows[0].cty)],
                  [t("الأقل", "Lowest"), fmt0(rows[rows.length - 1].v, 0), "$", cname(rows[rows.length - 1].cty)]]) +
        tbl([t("الدولة", "Country"), t("نصيب الفرد $", "GDP per capita $"), t("السنة", "Year")], rows.map(function (r) { return [esc(cname(r.cty)), fmt0(r.v, 0), String(r.y)]; })),
      f: "rank = position of EGY in sort(NGDPDPC desc)\nEGY = " + fmt0(eg.v, 0) + " USD (" + eg.y + ") → " + eg.rank + " of " + rows.length,
      as: t("بالدولار الجاري، بلا تعديل تعادل قوة شرائية؛ المقارنة بتعكس الأسعار المحلية وسعر الصرف، مش الإنتاجية فقط.",
            "In current dollars with no purchasing-power adjustment; the comparison reflects local prices and the exchange rate, not productivity alone."),
      cn: t("مصر في المركز " + eg.rank + " من " + rows.length + " بنصيب فرد " + fmt0(eg.v, 0) + " دولار (" + eg.y + "). الفرق عن الأعلى " + fmt0(rows[0].v - eg.v, 0) + " دولار، وده فرق في الأسعار والإنتاجية مع بعض.",
            "Egypt ranks " + eg.rank + " of " + rows.length + " with " + fmt0(eg.v, 0) + " dollars per person (" + eg.y + "). The gap to the top is " + fmt0(rows[0].v - eg.v, 0) + " dollars, a difference in both prices and productivity.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_UNEMP"],
  t: ["البطالة: من كام لكام", "Unemployment: from where to where"],
  s: ["أول رقم وآخر رقم، والقمة، والتغير.", "The first and last figures, the peak, and the change."],
  ex: { what: ["بيعرض أول وآخر رقم بطالة منشور لمصر، وأعلى رقم، والفرق بين الأول والآخر.",
               "It shows the first and last published unemployment figures for Egypt, the peak, and the change."],
        ana: ["زي ما تتابع نسبة اللي بيدوروا على شغل في العيلة: الرقم بيقول حجم المشكلة، مش سببها.",
              "Like following the share of your family looking for work: the number gives the size of the problem, not its cause."],
        why: ["البطالة هي الوجه اللي بيلمسه الناس من أي تباطؤ اقتصادي، وأي رقم عنها بيتناقش بسرعة.",
              "Unemployment is the face of any slowdown that people feel, and any number about it gets debated quickly."] },
  run: function () {
    var a = earliest("WEO_UNEMP", "EGY", 1990), b = LM("WEO_UNEMP", "EGY");
    if (!a || !b) return none("لا توجد بيانات.", "No data.");
    var hi = null;
    years("WEO_UNEMP", "EGY").forEach(function (y) { var v = val("WEO_UNEMP", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; });
    return {
      html: figs([[t("سنة " + a.y, "Year " + a.y), fmt0(a.v, 1), "%", P("WEO_UNEMP", a.y)],
                  [t("سنة " + b.y, "Year " + b.y), fmt0(b.v, 1), "%", P("WEO_UNEMP", b.y)],
                  [t("القمة", "Peak"), fmt0(hi.v, 1), "%", P("WEO_UNEMP", hi.y)],
                  [t("التغير", "Change"), sgn(b.v - a.v, 1), t("نقطة", "pp"), (b.y - a.y) + " " + t("سنة", "years")]]),
      f: "change = LUR(" + b.y + ") − LUR(" + a.y + ") = " + fmt0(b.v, 2) + " − " + fmt0(a.v, 2) + " = " + sgn(b.v - a.v, 2) + " pp",
      as: t("تعريف البطالة من WEO، وهو مبني على مسوحات القوى العاملة الوطنية؛ المقارنة بين الدول تقريبية لأن التعريفات تختلف.",
            "The unemployment definition comes from WEO and rests on national labour-force surveys; cross-country comparison is approximate because definitions differ."),
      cn: t("البطالة انتقلت من " + fmt0(a.v, 1) + "% سنة " + a.y + " إلى " + fmt0(b.v, 1) + "% سنة " + b.y + "، وقمتها " + fmt0(hi.v, 1) + "% سنة " + hi.y + ". الرقم مش بيقول جودة الوظائف ولا الأجور.",
            "Unemployment moved from " + fmt0(a.v, 1) + "% in " + a.y + " to " + fmt0(b.v, 1) + "% in " + b.y + ", peaking at " + fmt0(hi.v, 1) + "% in " + hi.y + ". The number says nothing about job quality or wages.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_UNEMP", "WEO_GDPG"],
  t: ["البطالة والنمو: هل بيتحركوا مع بعض؟", "Unemployment and growth: do they move together?"],
  s: ["معامل ارتباط بين نمو الناتج والبطالة في نفس السنة.", "A correlation between GDP growth and unemployment in the same year."],
  ex: { what: ["بيقارن نمو الناتج بالبطالة في نفس السنة عبر السلسلة، ويحسب معامل الارتباط.",
               "It pairs GDP growth with unemployment in the same year across the series and computes the correlation."],
        ana: ["زي ما تلاحظ إن الشهور اللي شغلك فيها كتر، كانت أقل قلقاً على المصاريف: العلاقة موجودة لكن مش بقوة واحدة.",
              "Like noticing that months with more work came with less worry about bills: the relationship exists but not at one strength."],
        why: ["العلاقة بين النمو والبطالة هي اللي بتحدد قد إيه النمو بيترجم لفرص عمل حقيقية.",
              "The growth-unemployment link determines how far growth turns into real jobs."] },
  run: function () {
    var pairs = [], rows = [];
    years("WEO_UNEMP", "EGY").forEach(function (y) {
      if (y >= PROJ_FROM) return;
      var g = val("WEO_GDPG", "EGY", y), u = val("WEO_UNEMP", "EGY", y);
      if (g !== null && u !== null) { pairs.push([g, u]); rows.push([String(y), fmt0(g, 1), fmt0(u, 1)]); }
    });
    var r = pearson(pairs);
    if (r === null) return none("لا توجد نقاط كافية.", "Not enough points.");
    return {
      html: figs([[t("معامل الارتباط", "Correlation"), fmt0(r, 2), "r", pairs.length + " " + t("سنة", "years")],
                  [t("القوة", "Strength"), Math.abs(r) > 0.6 ? t("قوي", "strong") : Math.abs(r) > 0.3 ? t("متوسط", "moderate") : t("ضعيف", "weak"), "", ""]]) +
        tbl([t("السنة", "Year"), t("نمو الناتج %", "GDP growth %"), t("البطالة %", "Unemployment %")], rows.slice(-10)),
      f: "r = Pearson(growth(y), unemployment(y)) = " + fmt0(r, 3) + " over " + pairs.length + " years",
      as: t("ارتباط بين سنتين من نفس السنة، ومش انحدار ولا تقدير لعلاقة سببية. قانون أوكن بيقيس حاجة أضيق بمعدلات مختلفة.",
            "A same-year correlation, not a regression and not an estimate of causation. Okun's law measures a narrower relationship with different coefficients."),
      cn: t("الارتباط " + fmt0(r, 2) + "، أي علاقة " + (Math.abs(r) > 0.6 ? "قوية" : Math.abs(r) > 0.3 ? "متوسطة" : "ضعيفة") + " بين النمو والبطالة في نفس السنة. " + (r < 0 ? "الإشارة سالبة زي المتوقع: نمو أعلى مع بطالة أقل." : "الإشارة موجبة، وده يعني إن العلاقة في مصر مش بالشكل البسيط المتوقع، وسببها غالباً إن النمو بيحصل في قطاعات مش كثيفة العمالة."),
            "The correlation is " + fmt0(r, 2) + ", a " + (Math.abs(r) > 0.6 ? "strong" : Math.abs(r) > 0.3 ? "moderate" : "weak") + " same-year link between growth and unemployment. " + (r < 0 ? "The sign is negative as expected: faster growth with lower unemployment." : "The sign is positive, meaning the link in Egypt is not the simple expected one, most likely because growth happens in sectors that are not labour-intensive."))
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPPC"],
  t: ["نصيب الفرد مقابل وسيط الجيران", "Per-capita GDP against the peer median"],
  s: ["نسبة نصيب الفرد المصري إلى وسيط الدول السبع في آخر سنة مقاسة.", "Egypt's per-capita GDP relative to the peer median in the last measured year."],
  ex: { what: ["بيقسم نصيب الفرد في مصر على وسيط نصيب الفرد في الدول السبع الأخرى لنفس السنة.",
               "It divides Egypt's per-capita GDP by the median of the seven other countries for the same year."],
        ana: ["زي ما تقارن مرتبك بمتوسط مرتبات اللي حواليك: النسبة بتقول موقعك، مش حالتك.",
              "Like comparing your salary with the median around you: the ratio gives your position, not your situation."],
        why: ["النسبة أوضح من الترتيب لأنها بتقول المسافة، والمسافة هي اللي بتتغير مع الوقت.",
              "The ratio is clearer than a rank because it gives distance, and distance is what changes over time."] },
  run: function () {
    var L = LM("WEO_GDPPC", "EGY");
    if (!L) return none("لا توجد بيانات.", "No data.");
    var med = peerMedian("WEO_GDPPC", L.y, "EGY");
    if (med === null) return none("لا توجد بيانات للجيران في نفس السنة.", "No peer data for the same year.");
    var L0 = latest("WEO_GDPPC", "EGY", L.y - 10), med0 = L0 ? peerMedian("WEO_GDPPC", L0.y, "EGY") : null;
    return {
      html: figs([[t("مصر", "Egypt"), fmt0(L.v, 0), "$", P("WEO_GDPPC", L.y)],
                  [t("وسيط الجيران", "Peer median"), fmt0(med, 0), "$", String(L.y)],
                  [t("النسبة", "Ratio"), fmt0(L.v / med, 2), "×", t("محسوب", "computed")],
                  [t("قبل عشر سنين", "Ten years earlier"), (L0 && med0) ? fmt0(L0.v / med0, 2) + "×" : "—", "", L0 ? String(L0.y) : "—"]]),
      f: "ratio = NGDPDPC(EGY) ÷ median(NGDPDPC of the 7 peers) = " + fmt0(L.v, 0) + " ÷ " + fmt0(med, 0) + " = " + fmt0(L.v / med, 3),
      as: t("الوسيط محسوب من الدول السبع اللي عندها رقم في نفس السنة، ومش من سنة موحدة لكل دولة.",
            "The median is computed from the seven peers with a value in the same year, not from each country's own latest year."),
      cn: t("نصيب الفرد في مصر " + fmt0(L.v / med, 2) + " من وسيط الجيران في " + L.y + (L0 && med0 ? "، مقابل " + fmt0(L0.v / med0, 2) + " قبل عشر سنين." : ".") + " النسبة دي بتتحرك بسعر الصرف كمان، مش بالإنتاج بس.",
            "Egypt's per-capita GDP is " + fmt0(L.v / med, 2) + " times the peer median in " + L.y + (L0 && med0 ? ", against " + fmt0(L0.v / med0, 2) + " ten years earlier." : ".") + " The ratio also moves with the exchange rate, not with output alone.")
    };
  }});

ana({ sec: "growth", inds: ["WEO_GDPG"],
  t: ["ترتيب النمو بين الثمانية (متوسط خمس سنين)", "Growth rank among the eight (five-year average)"],
  s: ["متوسط نمو آخر خمس سنوات مقاسة لكل دولة، وترتيب مصر.", "Each country's average growth over the last five measured years, and Egypt's rank."],
  ex: { what: ["بيحسب متوسط نمو الناتج في آخر خمس سنوات مقاسة لكل دولة، ويرتبهم.",
               "It computes each country's average GDP growth over its last five measured years and ranks them."],
        ana: ["زي ما تقارن سرعة نمو شركتين على خمس سنين بدل سنة واحدة.",
              "Like comparing two companies' growth over five years instead of one."],
        why: ["متوسط خمس سنين بيشيل أثر سنة واحدة، وبيقول مين بينمو بسرعة حقيقية.",
              "A five-year average removes single-year noise and shows who is growing at a real pace."] },
  run: function () {
    var rows = [];
    CTC.forEach(function (c) {
      var ys = years("WEO_GDPG", c).filter(function (y) { return y < PROJ_FROM; }).slice(-5);
      if (ys.length >= 3) rows.push({ c: c, v: mean(ys.map(function (y) { return val("WEO_GDPG", c, y); })), n: ys.length, y1: ys[ys.length - 1] });
    });
    rows.sort(function (a, b) { return b.v - a.v; });
    var eg = null;
    rows.forEach(function (r, i) { if (r.c === "EGY") eg = { r: r, rank: i + 1 }; });
    if (!eg) return none("لا توجد بيانات كافية.", "Not enough data.");
    return {
      html: figs([[t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", ""],
                  [t("متوسط مصر", "Egypt's average"), fmt0(eg.r.v, 1), "%", t("آخر 5 سنوات مقاسة", "last 5 measured years")],
                  [t("الأسرع", "Fastest"), fmt0(rows[0].v, 1), "%", cname(rows[0].c)],
                  [t("الأبطأ", "Slowest"), fmt0(rows[rows.length - 1].v, 1), "%", cname(rows[rows.length - 1].c)]]) +
        tbl([t("الدولة", "Country"), t("متوسط النمو %", "Average growth %"), t("سنوات", "Years"), t("آخر سنة", "Last year")],
          rows.map(function (r) { return [esc(cname(r.c)), fmt0(r.v, 1), String(r.n), String(r.y1)]; })),
      f: "average = mean of the last 5 measured NGDP_RPCH values per country\nEGY = " + fmt0(eg.r.v, 2) + "% → rank " + eg.rank,
      as: t("نوافذ كل دولة على حدة (آخر 5 سنوات مقاسة عندها)، فمش بالضرورة نفس السنوات.",
            "Each country's window is its own last five measured years, so they are not necessarily the same years."),
      cn: t("مصر في المركز " + eg.rank + " من " + rows.length + " بمتوسط نمو " + fmt0(eg.r.v, 1) + "% في آخر خمس سنوات مقاسة، مقابل " + fmt0(rows[0].v, 1) + "% في " + cname(rows[0].c) + ".",
            "Egypt ranks " + eg.rank + " of " + rows.length + " with average growth of " + fmt0(eg.r.v, 1) + "% over its last five measured years, against " + fmt0(rows[0].v, 1) + "% in " + cname(rows[0].c) + ".")
    };
  }});
