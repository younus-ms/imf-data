
/* ============================================================================
   Section 1 — Prices, money and the exchange rate (1–13)
   ========================================================================== */
sec("prices", "الأسعار والنقود وسعر الصرف", "Prices, money and the exchange rate");

ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["التضخم في مصر: من كام لكام", "Inflation in Egypt: from where to where"],
  s: ["أول رقم منشور وآخر رقم، والفرق بينهم، ومتوسط الفترة.", "The first and last published values, the difference, and the period average."],
  ex: { what: ["بياخد أول سنة فيها تضخم منشور لمصر وآخر سنة، ويحسب الفرق بينهم ومتوسط الفترة كلها.",
               "It takes the first year with published inflation for Egypt and the last, and computes the difference and the average over the whole period."],
        ana: ["زي ما تتابع سعر كيلو اللحمة من سنة 2011 لليوم: المهم مش سعر النهاردة، لكن كام زاد في كل سنة في المتوسط.",
              "Like tracking the price of a kilo of meat from 2011 to today: what matters is not today's price but how much it rose each year on average."],
        why: ["عشان تعرف هل التضخم كان شاذ في سنة معينة ولا ده مستوى ثابت في الاقتصاد.",
              "So you can tell whether one year was an outlier or whether this is the economy's standing level."] },
  run: function () {
    var a = earliest("CPI_INFL", "EGY"), b = latest("CPI_INFL", "EGY");
    if (!a || !b) return none("لا توجد بيانات كافية.", "Not enough data.");
    var ys = years("CPI_INFL", "EGY"), sum = 0;
    ys.forEach(function (y) { sum += val("CPI_INFL", "EGY", y); });
    var avg = sum / ys.length;
    return {
      html: figs([[t("في " + a.y, "In " + a.y), fmt0(a.v, 1), "%", P("CPI_INFL", a.y)],
                  [t("في " + b.y, "In " + b.y), fmt0(b.v, 1), "%", P("CPI_INFL", b.y)],
                  [t("الفرق", "Change"), sgn(b.v - a.v, 1), t("نقطة مئوية", "pp"), a.y + "→" + b.y],
                  [t("متوسط الفترة", "Period average"), fmt0(avg, 1), "%", ys.length + " " + t("سنة", "years")]]),
      f: "average = Σ CPI_INFL(y) ÷ n = " + fmt0(sum, 1) + " ÷ " + ys.length + " = " + fmt0(avg, 2) + "%\nchange = CPI_INFL(" + b.y + ") − CPI_INFL(" + a.y + ") = " + fmt0(b.v, 1) + " − " + fmt0(a.v, 1) + " = " + sgn(b.v - a.v, 1) + " pp",
      as: t("السلسلة تبدأ من " + a.y + " في مجموعة CPI، فأي كلام عن «التسعينات» هنا غير مسنود بها؛ التحليل 47 بيستخدم سلسلة WEO الأطول.",
            "The series starts in " + a.y + " in the CPI dataset, so nothing here speaks about the 1990s; analysis 47 uses the longer WEO series for that."),
      cn: t("متوسط التضخم في مصر " + fmt0(avg, 1) + "% في السنة بين " + a.y + " و" + b.y + "، ووصل " + fmt0(b.v, 1) + "% في " + b.y + ". الفرق بين أول وآخر رقم " + sgn(b.v - a.v, 1) + " نقطة، لكن المتوسط هو اللي بيوصف الفترة، مش الرقمين.",
            "Egypt's inflation averaged " + fmt0(avg, 1) + "% a year between " + a.y + " and " + b.y + ", and stood at " + fmt0(b.v, 1) + "% in " + b.y + ". The gap between first and last is " + sgn(b.v - a.v, 1) + " points, but the average is what describes the period, not the two end points.")
    };
  }});

ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["أعلى سنة تضخم وأقل سنة", "The highest and lowest inflation years"],
  s: ["القمة والقاع في السلسلة المنشورة، وسنة كل واحد.", "The peak and the trough in the published series, with their years."],
  ex: { what: ["بيدور على أعلى قيمة وأقل قيمة في سلسلة تضخم مصر ويقول سنة كل واحدة.",
               "It finds the highest and lowest values in Egypt's inflation series and names the year of each."],
        ana: ["زي ما تدور على أحر يوم وأبرد يوم في سجل درجة الحرارة: الاتنين جزء من نفس السجل.",
              "Like finding the hottest and coldest day in a temperature log: both are part of the same record."],
        why: ["سنة القمة بتشرح قرارات كتير اتاخدت بعدها: تعويم، رفع فايدة، دعم. الرقم بيدلك على اللحظة.",
              "The peak year explains many decisions taken after it: devaluation, rate rises, subsidies. The number points you to the moment."] },
  run: function () {
    var ys = years("CPI_INFL", "EGY");
    if (ys.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var hi = null, lo = null;
    ys.forEach(function (y) {
      var v = val("CPI_INFL", "EGY", y);
      if (!hi || v > hi.v) hi = { y: y, v: v };
      if (!lo || v < lo.v) lo = { y: y, v: v };
    });
    var med = median(ys.map(function (y) { return val("CPI_INFL", "EGY", y); }));
    return {
      html: figs([[t("أعلى سنة", "Highest"), fmt0(hi.v, 1), "%", P("CPI_INFL", hi.y)],
                  [t("أقل سنة", "Lowest"), fmt0(lo.v, 1), "%", P("CPI_INFL", lo.y)],
                  [t("الوسيط", "Median"), fmt0(med, 1), "%", ys.length + " " + t("سنة", "years")],
                  [t("القمة ÷ القاع", "Peak ÷ trough"), fmt0(hi.v / Math.max(0.01, lo.v), 1), "×", t("محسوب", "computed")]]),
      f: "peak = max(CPI_INFL(y)) = " + fmt0(hi.v, 2) + "% in " + hi.y + "\ntrough = min(CPI_INFL(y)) = " + fmt0(lo.v, 2) + "% in " + lo.y,
      as: t("القمة والقاع قيم منشورة كما هي؛ الوسيط محسوب من نفس السلسلة.", "Peak and trough are published values as they are; the median is computed from the same series."),
      cn: t("أعلى تضخم في السلسلة كان " + fmt0(hi.v, 1) + "% سنة " + hi.y + "، وأقله " + fmt0(lo.v, 1) + "% سنة " + lo.y + ". الوسيط " + fmt0(med, 1) + "% أصدق وصفاً للمستوى المعتاد من الرقم الأخير.",
            "The highest inflation in the series was " + fmt0(hi.v, 1) + "% in " + hi.y + " and the lowest " + fmt0(lo.v, 1) + "% in " + lo.y + ". The median of " + fmt0(med, 1) + "% describes the usual level better than the latest figure.")
    };
  }});

ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["كام سنة عشناها فوق 10% وفوق 20%", "How many years above 10% and above 20%"],
  s: ["عدد السنوات اللي تعدّت حدين واضحين، وأسماؤها.", "The number of years above two clear thresholds, and their names."],
  ex: { what: ["بيعدّ السنوات اللي فيها التضخم أعلى من 10%، والسنوات اللي أعلى من 20%، وبيسمّيها.",
               "It counts the years when inflation was above 10%, and the years above 20%, and names them."],
        ana: ["زي ما تعدّ كام يوم في السنة كانت الحرارة فيه فوق 38: العدد بيقول حجم المشكلة، والأسماء بتقول إمتى.",
              "Like counting the days in a year the temperature passed 38: the count gives the size, the names give the timing."],
        why: ["الحدود هي اللي بتفرق بين تقلب عادي وتضخم بياكل المدخرات؛ 10% و20% حدود يستخدمها الناس في الكلام اليومي.",
              "Thresholds separate ordinary variation from inflation that eats savings; 10% and 20% are the lines people use in everyday talk."] },
  run: function () {
    var ys = years("CPI_INFL", "EGY");
    if (!ys.length) return none("لا توجد بيانات.", "No data.");
    var over10 = [], over20 = [];
    ys.forEach(function (y) { var v = val("CPI_INFL", "EGY", y); if (v > 10) over10.push(y); if (v > 20) over20.push(y); });
    return {
      html: figs([[t("سنوات فوق 10%", "Years above 10%"), String(over10.length), t("من " + ys.length, "of " + ys.length), over10.join(", ") || "—"],
                  [t("سنوات فوق 20%", "Years above 20%"), String(over20.length), t("من " + ys.length, "of " + ys.length), over20.join(", ") || "—"],
                  [t("النسبة", "Share"), fmt0((over10.length / ys.length) * 100, 0), "%", t("فوق 10%", "above 10%")]]),
      f: "count = |{ y : CPI_INFL(y) > threshold }|\n10%: " + over10.length + " of " + ys.length + " years\n20%: " + over20.length + " of " + ys.length + " years",
      as: t("الحدود اختيار هذا التحليل، ومش تعريف رسمي. سنة 2011 هي أول سنة في المجموعة.",
            "The thresholds are this analysis's choice, not an official definition. 2011 is the first year in the dataset."),
      cn: t("من " + ys.length + " سنة منشورة، " + over10.length + " سنة تعدّت 10% و" + over20.length + " سنة تعدّت 20%. يعني التضخم العالي مش استثناء نادر في الفترة دي، ده نمط متكرر.",
            "Of " + ys.length + " published years, " + over10.length + " passed 10% and " + over20.length + " passed 20%. High inflation is not a rare exception in this period; it is a recurring pattern.")
    };
  }});

ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["آخر خمس سنين مقابل الخمس اللي قبلهم", "The last five years against the five before"],
  s: ["متوسط التضخم في نافذتين متساويتين، والفرق بينهم.", "Average inflation in two equal windows, and the difference."],
  ex: { what: ["بيحسب متوسط التضخم في آخر 5 سنوات منشورة، ومتوسط الخمس سنوات اللي قبلهم، ويقارن.",
               "It computes average inflation over the last five published years and over the five before them, and compares."],
        ana: ["زي ما تقارن متوسط فاتورة الكهرباء في آخر 5 شهور بالخمسة اللي قبلهم.",
              "Like comparing your average electricity bill over the last five months with the five before."],
        why: ["النافذة المتساوية بتشيل أثر سنة واحدة شاذة، وبتوريك الاتجاه الحقيقي.",
              "Equal windows remove the effect of one odd year and show the real direction."] },
  run: function () {
    var ys = years("CPI_INFL", "EGY");
    if (ys.length < 10) return none("البيانات أقل من عشر سنوات.", "Fewer than ten years of data.");
    var last5 = ys.slice(-5), prev5 = ys.slice(-10, -5);
    function av(a) { var s = 0; a.forEach(function (y) { s += val("CPI_INFL", "EGY", y); }); return s / a.length; }
    var A = av(last5), B = av(prev5);
    return {
      html: figs([[t("آخر 5 سنوات", "Last 5 years"), fmt0(A, 1), "%", last5[0] + "–" + last5[4]],
                  [t("الخمس اللي قبلهم", "The 5 before"), fmt0(B, 1), "%", prev5[0] + "–" + prev5[4]],
                  [t("الفرق", "Difference"), sgn(A - B, 1), t("نقطة مئوية", "pp"), t("محسوب", "computed")]]),
      f: "avg(last 5) = Σ(" + last5.join(",") + ") ÷ 5 = " + fmt0(A, 2) + "%\navg(previous 5) = Σ(" + prev5.join(",") + ") ÷ 5 = " + fmt0(B, 2) + "%",
      as: t("النوافذ من السنوات المنشورة فقط، ومفيش أي ملء لسنة ناقصة.", "The windows use published years only, with no filling of a missing year."),
      cn: t("متوسط التضخم في آخر خمس سنوات " + fmt0(A, 1) + "% مقابل " + fmt0(B, 1) + "% في الخمس اللي قبلهم، فرق " + sgn(A - B, 1) + " نقطة. الاتجاه " + (A > B ? "صاعد" : "نازل") + " بمقياس هادئ يشيل ضوضاء سنة واحدة.",
            "Average inflation over the last five years was " + fmt0(A, 1) + "% against " + fmt0(B, 1) + "% in the five before, a gap of " + sgn(A - B, 1) + " points. The direction is " + (A > B ? "up" : "down") + " on a calm measure that removes single-year noise.")
    };
  }});

ana({ sec: "prices", inds: ["FX"],
  t: ["الجنيه مقابل الدولار: من كام لكام", "The pound against the dollar: from where to where"],
  s: ["سعر الصرف في أول وآخر سنة، والزيادة الكلية ومتوسطها السنوي.", "The exchange rate in the first and last year, the total rise and its yearly average."],
  ex: { what: ["بياخد سعر الجنيه لكل دولار في أول وآخر سنة، ويحسب الزيادة الكلية ونصيب السنة الواحدة.",
               "It takes the pound-per-dollar rate in the first and last year and computes the total rise and the yearly share."],
        ana: ["زي ما تشوف سعر صرف عملة في بنك سنة 2010 والنهاردة: الرقم كبر، معناها إن الجنيه بقى يساوي أقل بالدولار.",
              "Like seeing a currency's bank rate in 2010 and today: the number grew, meaning the pound buys less of a dollar."],
        why: ["سعر الصرف بيحدد سعر كل حاجة مستوردة، وبيمر على كل بيت عن طريق السلع والأدوية والوقود.",
              "The exchange rate sets the price of everything imported and reaches every household through goods, medicine and fuel."] },
  run: function () {
    var a = earliest("FX", "EGY", 1990), b = latest("FX", "EGY");
    if (!a || !b) return none("لا توجد بيانات.", "No data.");
    var n = b.y - a.y, tot = (b.v / a.v - 1) * 100, cagr = Math.pow(b.v / a.v, 1 / n) - 1;
    return {
      html: figs([[t("سنة " + a.y, "Year " + a.y), fmt0(a.v, 2), t("جنيه/دولار", "EGP/USD"), P("FX", a.y)],
                  [t("سنة " + b.y, "Year " + b.y), fmt0(b.v, 2), t("جنيه/دولار", "EGP/USD"), P("FX", b.y)],
                  [t("الزيادة الكلية", "Total rise"), fmt0(tot, 0), "%", a.y + "→" + b.y],
                  [t("متوسط سنوي", "Per year"), fmt0(cagr * 100, 1), "%", "(" + b.y + "−" + a.y + ") = " + n + " " + t("سنة", "years")]]),
      f: "total = FX(" + b.y + ") ÷ FX(" + a.y + ") − 1 = " + fmt0(b.v, 2) + " ÷ " + fmt0(a.v, 2) + " − 1 = " + fmt0(tot / 100, 3) + "\nper year = (1 + total)^(1/" + n + ") − 1 = " + fmt0(cagr, 4),
      as: t("سعر الصرف هنا متوسط سنوي (PA_RT)، مش سعر نهاية السنة؛ سنين التعويم الحادة بتظهر في المتوسط أقل من قمتها اليومية.",
            "The rate here is the annual average (PA_RT), not the year-end rate; sharp devaluation years look smaller in an average than at their daily peak."),
      cn: t("الجنيه انتقل من " + fmt0(a.v, 2) + " لكل دولار سنة " + a.y + " إلى " + fmt0(b.v, 2) + " سنة " + b.y + "، أي " + fmt0(tot, 0) + "% زيادة في السعر، بمتوسط " + fmt0(cagr * 100, 1) + "% في السنة. ده فقدان قيمة الجنيه مقابل الدولار، ومش بالضرورة مقابل كل العملات.",
            "The pound moved from " + fmt0(a.v, 2) + " per dollar in " + a.y + " to " + fmt0(b.v, 2) + " in " + b.y + ", a " + fmt0(tot, 0) + "% rise in the price of a dollar, averaging " + fmt0(cagr * 100, 1) + "% a year. That is a loss of value against the dollar, not necessarily against every currency.")
    };
  }});

ana({ sec: "prices", inds: ["FX", "CPI_INFL"],
  t: ["هل فقدان الجنيه سبق الأسعار ولا لحقها؟", "Did the pound fall before prices or after?"],
  s: ["مقارنة نسبة انخفاض الجنيه بمعدل التضخم سنة بسنة، والفرق بينهم.", "Comparing the pound's fall with inflation year by year, and the gap between them."],
  ex: { what: ["لكل سنة، بيقارن نسبة زيادة سعر الدولار بالجنيه مع نسبة زيادة الأسعار، ويحسب الفرق.",
               "For each year it compares the rise in the pound price of a dollar with the rise in consumer prices, and computes the gap."],
        ana: ["زي ما تقارن زيادة سعر الدولار في السوق بزيادة سعر البضاعة: لو البضاعة زادت أكتر، يبقى السعر الحقيقي للبضاعة ارتفع مش بس بسبب الدولار.",
              "Like comparing the dollar's rise with the rise in a good's price: if the good rose more, its real price went up, not only because of the dollar."],
        why: ["الفرق بيفرق بين تضخم «مستورد» جاي من سعر الصرف وتضخم «محلي» جاي من الطلب والتكاليف.",
              "The gap separates imported inflation coming from the exchange rate from local inflation coming from demand and costs."] },
  run: function () {
    var pairs = pairYears("FX", "CPI_INFL", "EGY", PROJ_FROM - 1), rows = [], cum = 1;
    for (var i = 1; i < pairs.length; i++) {
      var d = (pairs[i][1] / pairs[i - 1][1] - 1) * 100, inf = pairs[i][2], gap = d - inf;
      cum *= (1 + d / 100) / (1 + inf / 100);
      rows.push([String(pairs[i][0]), fmt0(d, 1), fmt0(inf, 1), sgn(gap, 1)]);
    }
    if (!rows.length) return none("لا توجد سنوات مشتركة.", "No overlapping years.");
    var last = rows[rows.length - 1];
    var real = (cum - 1) * 100;
    return {
      html: figs([[t("آخر سنة", "Latest year"), last[0], "", t("من " + rows.length + " سنة مقارنة", "of " + rows.length + " compared years")],
                  [t("انخفاض الجنيه", "Pound's fall"), last[1], "%", t("سعر الدولار بالجنيه", "dollar price in pounds")],
                  [t("التضخم", "Inflation"), last[2], "%", t("متوسط سنوي", "annual average")],
                  [t("الفرق", "Gap"), last[3], t("نقطة", "pp"), t("سالب = الأسعار سبقت الدولار", "negative = prices outran the dollar")]]),
      f: "dep(y) = FX(y)/FX(y−1) − 1\nreal change = Π (1+dep) / (1+inflation) − 1 = " + fmt0(real / 100, 3) + "\nlast year gap = dep − inflation = " + last[1] + " − " + last[2] + " = " + last[3],
      as: t("المقارنة بتفترض إن سعر الصرف الرسمي هو سعر السوق، وإن سلة المستهلك فيها جزء مستورد. مش حساب سعر صرف حقيقي رسمي.",
            "The comparison assumes the official rate is the market rate and that the consumer basket has an imported share. It is not an official real exchange rate."),
      cn: t("على مدى " + rows.length + " سنة، الأسعار المحلية زادت " + (real > 0 ? "أكتر" : "أقل") + " من سعر الدولار بالجنيه بنسبة تراكمية " + fmt0(real, 0) + "%؛ في آخر سنة (" + last[0] + ") الفرق " + last[3] + " نقطة. ده وصف حسابي، ومش دليل على اتجاه السبب.",
            "Over " + rows.length + " years, local prices rose " + (real > 0 ? "more" : "less") + " than the pound price of a dollar by a cumulative " + fmt0(real, 0) + "%; in the latest year (" + last[0] + ") the gap was " + last[3] + " points. That is arithmetic, not evidence about which caused which.")
    };
  }});

ana({ sec: "prices", inds: ["FX"],
  t: ["أكبر قفزة في سعر الدولار", "The biggest jump in the dollar's price"],
  s: ["أكبر تغير سنوي في سعر الصرف، وسنته.", "The largest single-year change in the exchange rate, and its year."],
  ex: { what: ["بيحسب تغير سعر الدولار بالجنيه كل سنة، ويطلع أكبر قفزة وأكبر هبوط.",
               "It computes the yearly change in the pound price of a dollar and finds the biggest jump and the biggest fall."],
        ana: ["زي ما تلاقي أكبر زيادة في فاتورة شهر واحد في سجل سنة كاملة.",
              "Like finding the biggest single-month jump in a year of bills."],
        why: ["سنين القفزات هي اللي فيها قرارات التعويم، وهي اللي بعدها بيتغير كل سعر في السوق.",
              "Jump years are the devaluation years, after which every price in the market adjusts."] },
  run: function () {
    var ys = years("FX", "EGY"), best = null, worst = null;
    for (var i = 1; i < ys.length; i++) {
      var d = (val("FX", "EGY", ys[i]) / val("FX", "EGY", ys[i - 1]) - 1) * 100;
      if (!best || d > best.d) best = { y: ys[i], d: d };
      if (!worst || d < worst.d) worst = { y: ys[i], d: d };
    }
    if (!best) return none("لا توجد بيانات.", "No data.");
    return {
      html: figs([[t("أكبر قفزة", "Biggest jump"), sgn(best.d, 1), "%", P("FX", best.y)],
                  [t("أكبر هبوط", "Biggest fall"), sgn(worst.d, 1), "%", P("FX", worst.y)],
                  [t("السعر قبل وبعد", "Before and after"), fmt0(val("FX", "EGY", best.y - 1), 2) + " → " + fmt0(val("FX", "EGY", best.y), 2), t("جنيه/دولار", "EGP/USD"), best.y - 1 + "→" + best.y]]),
      f: "change(y) = FX(y)/FX(y−1) − 1\nmax = " + fmt0(best.d / 100, 4) + " in " + best.y + "\nmin = " + fmt0(worst.d / 100, 4) + " in " + worst.y,
      as: t("لأن الأرقام متوسطات سنوية، القفزة اليومية داخل السنة كانت أكبر من الرقم ده في الغالب.",
            "Because these are annual averages, the intra-year daily jump was usually larger than this number."),
      cn: t("أكبر قفزة سنوية كانت في " + best.y + " بنسبة " + fmt0(best.d, 0) + "%، لما انتقل الدولار من " + fmt0(val("FX", "EGY", best.y - 1), 2) + " إلى " + fmt0(val("FX", "EGY", best.y), 2) + " جنيه في المتوسط. أي مقارنة بين سنتين قبل وبعد السنة دي لازم تاخد ده في الحسبان.",
            "The biggest annual jump was in " + best.y + " at " + fmt0(best.d, 0) + "%, when the dollar moved from " + fmt0(val("FX", "EGY", best.y - 1), 2) + " to " + fmt0(val("FX", "EGY", best.y), 2) + " pounds on average. Any comparison across that year has to allow for it.")
    };
  }});

ana({ sec: "prices", inds: ["RES", "ITG_M"],
  t: ["الاحتياطيات بتغطي كام شهر واردات؟", "How many months of imports do reserves cover?"],
  s: ["الاحتياطيات مقسومة على متوسط فاتورة الواردات الشهرية، وآخر ثلاث سنوات.", "Reserves divided by the average monthly import bill, for the last three years."],
  ex: { what: ["بيقسم الاحتياطيات الرسمية بالدولار على متوسط الواردات الشهرية لنفس السنة، ويطلع عدد الشهور اللي تقدر تغطيها.",
               "It divides official reserves in dollars by that year's average monthly imports, giving the number of months they could cover."],
        ana: ["زي ما تقسم فلوس في الحساب على مصروفك الشهري: الناتج بيقول تقدر تعيش كام شهر من غير دخل.",
              "Like dividing your savings by your monthly spending: the result says how many months you can live without income."],
        why: ["تغطية الواردات هي المقياس الكلاسيكي لكفاية الاحتياطيات، والرقم أقل من 3 شهور بيقلق الأسواق.",
              "Import cover is the classic measure of reserve adequacy, and below three months worries markets."] },
  run: function () {
    var ys = years("RES", "EGY"), rows = [];
    ys.slice(-4).forEach(function (y) {
      var imp = val("ITG_M", "EGY", y);
      if (imp) rows.push([y, val("RES", "EGY", y), imp, val("RES", "EGY", y) / (imp / 12)]);
    });
    if (!rows.length) return none("لا توجد سنوات مشتركة.", "No overlapping years.");
    var last = rows[rows.length - 1];
    return {
      html: figs([[t("الاحتياطيات", "Reserves"), fmtMoney(last[1], false), "", P("RES", last[0])],
                  [t("واردات السنة", "Imports that year"), fmtMoney(last[2], false), "", P("ITG_M", last[0])],
                  [t("التغطية", "Cover"), fmt0(last[3], 1), t("شهر", "months"), t("محسوب", "computed")]]) +
        tbl([t("السنة", "Year"), t("الاحتياطيات (مليار $)", "Reserves (bn $)"), t("الواردات (مليار $)", "Imports (bn $)"), t("شهور التغطية", "Months of cover")],
          rows.map(function (r) { return [String(r[0]), fmt0(r[1] / 1e9, 2), fmt0(r[2] / 1e9, 1), fmt0(r[3], 1)]; })),
      f: "cover(y) = reserves(y) ÷ (imports(y) ÷ 12)\n" + last[0] + ": " + fmt0(last[1] / 1e9, 2) + " ÷ (" + fmt0(last[2] / 1e9, 1) + " ÷ 12) = " + fmt0(last[3], 2) + " months",
      as: t("الواردات من إحصاءات التجارة (CIF) شاملة كل السلع. التغطية الحقيقية تختلف لو حسبنا واردات الخدمات أو الديون قصيرة الأجل.",
            "Imports come from the trade statistics (CIF) and cover all goods. True adequacy would also weigh services imports and short-term debt."),
      cn: t("في " + last[0] + " كانت الاحتياطيات تغطي " + fmt0(last[3], 1) + " شهر واردات. الرقم مش حكم على الأمان، لكنه المقياس اللي بيتقال في كل تقرير عن مصر.",
            "In " + last[0] + " reserves covered " + fmt0(last[3], 1) + " months of imports. That is not a verdict on safety, but it is the measure every report on Egypt quotes.")
    };
  }});

ana({ sec: "prices", inds: ["RES"],
  t: ["مسار الاحتياطيات: القمة والقاع", "The reserves path: peak and trough"],
  s: ["أعلى وأقل قيمة منذ 2010، وآخر رقم، والمسافة من القاع.", "The highest and lowest values since 2010, the latest, and the distance from the trough."],
  ex: { what: ["بيدور على أعلى وأقل قيمة للاحتياطيات في الفترة الحديثة، ويقارن آخر رقم بكل واحدة.",
               "It finds the highest and lowest reserves in the recent period and compares the latest figure with each."],
        ana: ["زي ما تتابع رصيد حساب بنكي عبر سنين: المهم الرصيد الحالي وعلاقته بأدنى نقطة وصلها.",
              "Like following a bank balance across years: what matters is the current balance and how far it is from the lowest point."],
        why: ["الاحتياطي هو الوسادة اللي بتحدد قدرة البلد على مواجهة صدمة في العملة أو في الأسعار.",
              "Reserves are the cushion that decides a country's ability to absorb a currency or price shock."] },
  run: function () {
    var ys = years("RES", "EGY").filter(function (y) { return y >= 2010; });
    if (ys.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var hi = null, lo = null;
    ys.forEach(function (y) { var v = val("RES", "EGY", y); if (!hi || v > hi.v) hi = { y: y, v: v }; if (!lo || v < lo.v) lo = { y: y, v: v }; });
    var last = latest("RES", "EGY");
    return {
      html: figs([[t("القمة", "Peak"), fmtMoney(hi.v, false), "", P("RES", hi.y)],
                  [t("القاع", "Trough"), fmtMoney(lo.v, false), "", P("RES", lo.y)],
                  [t("آخر رقم", "Latest"), fmtMoney(last.v, false), "", P("RES", last.y)],
                  [t("فوق القاع", "Above the trough"), fmtMoney(last.v - lo.v, false), "", t("محسوب", "computed")]]),
      f: "peak = max RES(y≥2010) = " + fmt0(hi.v / 1e9, 2) + " bn (" + hi.y + ")\ntrough = min RES(y≥2010) = " + fmt0(lo.v / 1e9, 2) + " bn (" + lo.y + ")\nlatest − trough = " + fmt0((last.v - lo.v) / 1e9, 2) + " bn",
      as: t("بالدولار الاسمي بلا تعديل تضخم؛ الاحتياطي بالدولار أصلاً فالمقارنة عبر السنين مش بأسعار ثابتة.",
            "In nominal dollars with no inflation adjustment; reserves are already in dollars, so the comparison across years is not in constant prices."),
      cn: t("الاحتياطيات وصلت " + fmtMoney(last.v, false) + " مليار دولار في " + last.y + "، أعلى من القاع (" + fmtMoney(lo.v, false) + " في " + lo.y + ") بـ" + fmtMoney(last.v - lo.v, false) + " مليار، وأقل من القمة (" + fmtMoney(hi.v, false) + " في " + hi.y + ") بـ" + fmtMoney(hi.v - last.v, false) + " مليار.",
            "Reserves stood at " + fmtMoney(last.v, false) + " billion dollars in " + last.y + ", " + fmtMoney(last.v - lo.v, false) + " billion above the trough of " + fmtMoney(lo.v, false) + " in " + lo.y + " and " + fmtMoney(hi.v - last.v, false) + " billion below the peak of " + fmtMoney(hi.v, false) + " in " + hi.y + ".")
    };
  }});

ana({ sec: "prices", inds: ["BM", "CPI_INFL"],
  t: ["النقد الواسع بيكبر أسرع من الأسعار؟", "Is broad money growing faster than prices?"],
  s: ["نمو عرض النقد الواسع مقابل التضخم، ومتوسط الفرق.", "Broad money growth against inflation, and the average gap."],
  ex: { what: ["بيحسب نمو عرض النقد الواسع كل سنة (من قيمة السنة السابقة) ويقارنه بالتضخم في نفس السنة.",
               "It computes broad money growth each year (from the previous year's value) and compares it with that year's inflation."],
        ana: ["زي ما تقارن كمية الفلوس المتداولة في السوق بأسعار البضائع: لو الفلوس زادت أكتر بكتير، الضغط على الأسعار بيزيد.",
              "Like comparing the amount of money circulating with the prices of goods: if money grows much faster, pressure on prices builds."],
        why: ["الفرق بين نمو النقد والتضخم بيفرق بين توسع نقدي حقيقي وتوسع بياكله التضخم.",
              "The gap between money growth and inflation separates real monetary expansion from expansion that inflation eats."] },
  run: function () {
    var ys = years("BM", "EGY").filter(function (y) { return y >= 2005; }), rows = [], gaps = [];
    for (var i = 1; i < ys.length; i++) {
      var g = (val("BM", "EGY", ys[i]) / val("BM", "EGY", ys[i - 1]) - 1) * 100;
      var inf = val("CPI_INFL", "EGY", ys[i]);
      if (inf === null) continue;
      rows.push([String(ys[i]), fmt0(g, 1), fmt0(inf, 1), sgn(g - inf, 1)]);
      gaps.push(g - inf);
    }
    if (!rows.length) return none("لا توجد سنوات مشتركة.", "No overlapping years.");
    var last = rows[rows.length - 1], avg = mean(gaps);
    return {
      html: figs([[t("آخر سنة", "Latest year"), last[0], "", ""],
                  [t("نمو النقد", "Money growth"), last[1], "%", P("BM", last[0])],
                  [t("التضخم", "Inflation"), last[2], "%", P("CPI_INFL", last[0])],
                  [t("متوسط الفرق", "Average gap"), sgn(avg, 1), t("نقطة", "pp"), rows.length + " " + t("سنة", "years")]]) +
        tbl([t("السنة", "Year"), t("نمو عرض النقد %", "Broad money growth %"), t("التضخم %", "Inflation %"), t("الفرق", "Gap")], rows.slice(-6)),
      f: "money growth(y) = BM(y)/BM(y−1) − 1\ngap(y) = money growth(y) − CPI_INFL(y)\naverage gap = " + fmt0(avg, 2) + " pp over " + rows.length + " years",
      as: t("عرض النقد بالعملة المحلية، والتضخم متوسط سنوي. الفرق مش تفسير سببي؛ ممكن يكون نمو حقيقي في النشاط.",
            "Broad money is in domestic currency and inflation is an annual average. The gap is not a causal explanation; it can reflect real growth in activity."),
      cn: t("متوسط الفرق بين نمو النقد والتضخم " + sgn(avg, 1) + " نقطة على مدى " + rows.length + " سنة. " + (avg > 0 ? "يعني النقد بينمو أسرع من الأسعار في المتوسط، وفيه توسع نقدي حقيقي مش مجرد تضخم." : "يعني الأسعار بتزيد أسرع من النقد، وهو نمط مختلف تماماً."),
            "The average gap between money growth and inflation is " + sgn(avg, 1) + " points over " + rows.length + " years. " + (avg > 0 ? "Money grew faster than prices on average, so some of the expansion is real rather than pure inflation." : "Prices rose faster than money, which is a different pattern altogether."))
    };
  }});

ana({ sec: "prices", inds: ["BM", "GDP_XDC"],
  t: ["عرض النقد كنسبة من الناتج", "Broad money as a share of GDP"],
  s: ["حجم النقد في الاقتصاد مقارنة بحجم الإنتاج، وآخر سنة.", "The size of money in the economy against output, latest year."],
  ex: { what: ["بيقسم عرض النقد الواسع بالعملة المحلية على الناتج المحلي بالعملة المحلية في نفس السنة.",
               "It divides broad money in domestic currency by GDP in domestic currency for the same year."],
        ana: ["زي ما تقيس كمية الفلوس في جيبك بالنسبة لدخلك الشهري: النسبة بتقول حجم الوسيلة مقارنة بالنشاط.",
              "Like measuring the cash in your pocket against your monthly income: the ratio sets the medium against activity."],
        why: ["النسبة بتوريك عمق القطاع المالي: نسبة عالية معناها نقد أكتر مقارنة بالإنتاج، ونسبة منخفضة معناها اقتصاد بيشتغل بنقد أقل.",
              "The ratio shows financial depth: a high one means more money relative to output, a low one an economy running on less money."] },
  run: function () {
    /* the latest year in which BOTH series carry a value: the two datasets end in different years */
    var common = years("BM", "EGY").filter(function (y) { return val("GDP_XDC", "EGY", y) !== null; });
    var yNow = common.length ? common[common.length - 1] : null;
    var L = yNow ? { y: yNow, v: val("BM", "EGY", yNow) } : null;
    var g = yNow ? val("GDP_XDC", "EGY", yNow) : null;
    var common0 = common.filter(function (y) { return y <= 2010; });
    var yOld = common0.length ? common0[common0.length - 1] : null;
    var old = yOld ? { y: yOld, v: val("BM", "EGY", yOld) } : null;
    if (!L || !g) return none("لا توجد سنة مشتركة بين المؤشرين.", "No year shared by both indicators.");
    var r = (L.v / g) * 100, r0 = old ? (old.v / val("GDP_XDC", "EGY", old.y)) * 100 : null;
    return {
      html: figs([[t("عرض النقد", "Broad money"), fmtMoney(L.v, false), t("مليار جنيه", "bn EGP"), P("BM", L.y)],
                  [t("الناتج", "GDP"), fmtMoney(g, false), t("مليار جنيه", "bn EGP"), P("GDP_XDC", L.y)],
                  [t("النسبة", "Ratio"), fmt0(r, 1), "%", t("محسوب", "computed")],
                  [t("سنة " + (old ? old.y : "—"), "Year " + (old ? old.y : "—")), r0 === null ? "—" : fmt0(r0, 1), "%", old ? P("BM", old.y) : ""]]),
      f: "ratio = BM(y) ÷ GDP_XDC(y) × 100\n" + L.y + ": " + fmt0(L.v / 1e9, 1) + " ÷ " + fmt0(g / 1e9, 1) + " × 100 = " + fmt0(r, 2) + "%",
      as: t("الاتنين بالعملة المحلية ونفس السنة، من مجموعتين مختلفتين (MFS وGDD)؛ الفرق في سنة الأساس ممكن يحرك النسبة نقطة أو اثنين.",
            "Both are in domestic currency for the same year, from two different datasets (MFS and GDD); a base-year difference can move the ratio by a point or two."),
      cn: t("عرض النقد الواسع يساوي " + fmt0(r, 1) + "% من الناتج سنة " + L.y + (r0 === null ? "." : "، مقابل " + fmt0(r0, 1) + "% سنة " + old.y + "، أي تغير " + sgn(r - r0, 1) + " نقطة.") + " النسبة وصف لحجم الوسيلة النقدية، ومش مقياس لكفاية الائتمان.",
            "Broad money equals " + fmt0(r, 1) + "% of GDP in " + L.y + (r0 === null ? "." : ", against " + fmt0(r0, 1) + "% in " + old.y + ", a change of " + sgn(r - r0, 1) + " points.") + " The ratio describes the size of the money stock, not the adequacy of credit.")
    };
  }});

ana({ sec: "prices", inds: ["CPI_INFL"],
  t: ["ترتيب مصر في التضخم بين الثمانية", "Egypt's inflation rank among the eight"],
  s: ["موقع مصر بين الدول الثمانية في آخر سنة متاحة لكل دولة.", "Where Egypt sits among the eight at each country's latest year."],
  ex: { what: ["بيرتب الدول الثمانية من أعلى تضخم لأقله، كل دولة بآخر سنة عندها، ويقول مركز مصر.",
               "It ranks the eight countries from highest to lowest inflation, each at its own latest year, and reports Egypt's place."],
        ana: ["زي ترتيب في مسابقة: المركز لوحده مش مهم، المهم المسافة بينك وبين اللي قبلك واللي بعدك.",
              "Like a race position: the place alone matters less than the distance to the runner ahead and behind."],
        why: ["مصر في مجموعة فيها اقتصادات مختلفة جداً، فموقعها بيقول حاجة عن حجم الضغط المحلي.",
              "Egypt sits in a group of very different economies, so its position says something about domestic pressure."] },
  run: function () {
    var rows = rankAt("CPI_INFL", PROJ_FROM - 1);
    if (rows.length < 3) return none("لا توجد بيانات كافية.", "Not enough data.");
    var eg = null;
    rows.forEach(function (r) { if (r.cty === "EGY") eg = r; });
    if (!eg) return none("لا يوجد رقم لمصر.", "No figure for Egypt.");
    return {
      html: figs([[t("مركز مصر", "Egypt's rank"), String(eg.rank) + " / " + rows.length, "", t("من الأعلى للأقل", "highest to lowest")],
                  [t("تضخم مصر", "Egypt's inflation"), fmt0(eg.v, 1), "%", P("CPI_INFL", eg.y)],
                  [t("الأعلى", "Highest"), fmt0(rows[0].v, 1), "%", cname(rows[0].cty) + " " + rows[0].y],
                  [t("الأقل", "Lowest"), fmt0(rows[rows.length - 1].v, 1), "%", cname(rows[rows.length - 1].cty) + " " + rows[rows.length - 1].y]]) +
        tbl([t("الدولة", "Country"), t("التضخم %", "Inflation %"), t("السنة", "Year")], rows.map(function (r) { return [esc(cname(r.cty)), fmt0(r.v, 1), String(r.y)]; })),
      f: "rank = position of EGY in sort(CPI_INFL desc)\nEGY = " + fmt0(eg.v, 2) + "% (" + eg.y + ") → rank " + eg.rank + " of " + rows.length,
      as: t("السنوات مختلفة بين الدول؛ المقارنة بآخر سنة متاحة لكل دولة وليست لسنة موحدة.",
            "The years differ by country; the comparison uses each country's latest available year, not one common year."),
      cn: t("مصر في المركز " + eg.rank + " من " + rows.length + " بتضخم " + fmt0(eg.v, 1) + "% (" + eg.y + ")، مقابل " + fmt0(rows[0].v, 1) + "% في " + cname(rows[0].cty) + " و" + fmt0(rows[rows.length - 1].v, 1) + "% في " + cname(rows[rows.length - 1].cty) + ". الفرق عن الوسيط هو الرقم اللي يستاهل المتابعة.",
            "Egypt ranks " + eg.rank + " of " + rows.length + " with inflation of " + fmt0(eg.v, 1) + "% (" + eg.y + "), against " + fmt0(rows[0].v, 1) + "% in " + cname(rows[0].cty) + " and " + fmt0(rows[rows.length - 1].v, 1) + "% in " + cname(rows[rows.length - 1].cty) + ". The gap to the median is the number worth tracking.")
    };
  }});

ana({ sec: "prices", inds: ["CPI_INFL", "WEO_INFL"],
  t: ["تضخم CPI مقابل تضخم الصندوق: نفس القصة؟", "CPI inflation against the IMF's own series: the same story?"],
  s: ["مقارنة سلسلتين لنفس المفهوم من مجموعتين مختلفتين، وأكبر فرق بينهما.", "Two series for the same concept from two datasets, and the biggest gap between them."],
  ex: { what: ["بياخد تضخم CPI (من مجموعة أسعار المستهلك) وتضخم WEO (من آفاق الاقتصاد العالمي) لنفس السنة، ويحسب الفرق.",
               "It takes CPI inflation (from the CPI dataset) and WEO inflation (from the World Economic Outlook) for the same year and computes the difference."],
        ana: ["زي ما تقارن سعر صرف في بنكين في نفس اليوم: لو مختلفين، تعرف إن فيه حاجة تستاهل السؤال.",
              "Like comparing the same exchange rate at two banks on the same day: if they differ, something deserves a question."],
        why: ["اتنين منشورين من نفس المؤسسة؛ الفرق بينهم بيوريك إن الرقم مش حقيقة واحدة، لكنه اختيار منهجي.",
              "Both are published by the same institution; the difference shows a number is a methodological choice, not a single fact."] },
  run: function () {
    var rows = pairYears("CPI_INFL", "WEO_INFL", "EGY", PROJ_FROM - 1);
    if (rows.length < 3) return none("لا توجد سنوات مشتركة كافية.", "Not enough overlapping years.");
    var maxd = null;
    rows.forEach(function (r) { var d = r[1] - r[2]; if (!maxd || Math.abs(d) > Math.abs(maxd.d)) maxd = { y: r[0], d: d, a: r[1], b: r[2] }; });
    var last = rows[rows.length - 1];
    return {
      html: figs([[t("آخر سنة مشتركة", "Latest shared year"), String(last[0]), "", ""],
                  [t("تضخم CPI", "CPI inflation"), fmt0(last[1], 1), "%", P("CPI_INFL", last[0])],
                  [t("تضخم WEO", "WEO inflation"), fmt0(last[2], 1), "%", P("WEO_INFL", last[0])],
                  [t("أكبر فرق", "Biggest gap"), sgn(maxd.d, 1), t("نقطة", "pp"), t("سنة ", "year ") + maxd.y]]) +
        tbl([t("السنة", "Year"), t("CPI %", "CPI %"), t("WEO %", "WEO %"), t("الفرق", "Gap")],
          rows.slice(-8).map(function (r) { return [String(r[0]), fmt0(r[1], 1), fmt0(r[2], 1), sgn(r[1] - r[2], 1)]; })),
      f: "gap(y) = CPI_INFL(y) − WEO_INFL(y)\nmax |gap| = " + fmt0(maxd.d, 2) + " pp in " + maxd.y,
      as: t("المجموعتان قد تستخدمان تعريفاً أو تغطية مختلفة (سنة الأساس، السلع المشمولة)؛ الفرق مذكور كما هو وليس خطأ يُصلَّح.",
            "The two datasets may use different definitions or coverage (base year, items included); the difference is reported as it is, not corrected."),
      cn: t("في آخر سنة مشتركة (" + last[0] + ") الفرق " + sgn(last[1] - last[2], 1) + " نقطة، وأكبر فرق في السلسلة " + sgn(maxd.d, 1) + " نقطة سنة " + maxd.y + ". الأرقام قريبة لكنها مش متطابقة، فالتطبيق بيستخدم CPI في التحليلات ويذكر ده.",
            "In the latest shared year (" + last[0] + ") the gap is " + sgn(last[1] - last[2], 1) + " points, and the biggest gap in the series is " + sgn(maxd.d, 1) + " points in " + maxd.y + ". The numbers are close but not identical, so the app uses CPI in its analyses and says so.")
    };
  }});
